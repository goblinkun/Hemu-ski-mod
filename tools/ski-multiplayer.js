// 本地「一起滑」联机服务端：HTTP API + 原生 WebSocket（无第三方依赖）。
//   node tools/ski-multiplayer.js [--port 4331] [--host 0.0.0.0]
// 实现 toy-ski.js 使用的协议：
//   HTTP  GET  /api/ski/summary   -> 在线人数 + 频道列表
//   HTTP  POST /api/ski/auth      -> 发放 playerId / wsTicket
//   WS    /hemu?ticket=...        -> hello/ping/join_channel/join_room/state/emote/...
// 由 tools/server.js 复用（startSkiServer），也可单独运行用于调试。
const http = require('http');
const crypto = require('crypto');

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

// 与官方一致的频道布局（本地版：没人连时就是 0 人）
const CHANNEL_DEFS = [
  { id: 'ch-1', name: '禾木1线 · 粉雪大厅', en: 'Channel 1 · Powder Hall', cap: 16 },
  { id: 'ch-2', name: '禾木2线 · 云霄畅滑', en: 'Channel 2 · Cloud Peak', cap: 16 },
  { id: 'ch-3', name: '禾木3线 · 林海野雪', en: 'Channel 3 · Taiga Glades', cap: 16 }
];

// 表情表：必须与 toy-ski.js 里的定义一致，客户端按 code 反查 icon/文案展示
const EMOTES = [
  { code: 'powder', icon: '❄️', zh: '粉雪太爽了', en: 'Deep powder!' },
  { code: 'wait', icon: '⛷️', zh: '等等我', en: 'Wait up!' },
  { code: 'go', icon: '🔥', zh: '冲冲冲', en: 'Send it!' },
  { code: 'nice', icon: '👏', zh: '滑得漂亮', en: 'Clean line!' },
  { code: 'photo', icon: '📸', zh: '来拍张合照', en: 'Group photo!' },
  { code: 'follow', icon: '⛰️', zh: '跟我走这条道', en: 'Follow my line!' }
];
const EMOTE_BY_CODE = new Map(EMOTES.map(e => [e.code, e]));

const COLORS = 8; // 客户端 colorIdx 只用于取色，范围 0..7
const SNAP_INTERVAL = 100; // ms，约 10Hz 推送快照
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function shortId(str) {
  return crypto.createHash('sha1').update(String(str)).digest('hex').slice(0, 12);
}
function newRoomCode(taken) {
  for (let i = 0; i < 200; i++) {
    let code = '';
    for (let j = 0; j < 4; j++) {
      code += ROOM_CODE_ALPHABET[crypto.randomInt(ROOM_CODE_ALPHABET.length)];
    }
    if (!taken.has(code)) return code;
  }
  return 'R' + Date.now().toString(36).slice(-4).toUpperCase();
}
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

// ---------- 房间/玩家状态 ----------
function createState() {
  const rooms = new Map();
  for (const c of CHANNEL_DEFS) {
    rooms.set(c.id, {
      kind: 'channel', id: c.id, name: c.name, en: c.en, cap: c.cap,
      hostId: '', mode: 'free',
      trail: { trailKind: 'free', trailId: '', trailName: '自由滑行', trailRef: 'FREE' },
      members: new Map(), dirty: new Set(), race: null, raceTimer: null, raceTick: null
    });
  }
  return { rooms, conns: new Set() };
}

function channelsPublic(state) {
  return CHANNEL_DEFS.map(c => {
    const r = state.rooms.get(c.id);
    return { id: c.id, name: c.name, en: c.en, count: r ? r.members.size : 0, cap: c.cap };
  });
}
function onlineCount(state) {
  let n = 0;
  for (const conn of state.conns) if (conn.playerId) n++;
  return n;
}
function memberPublic(m) {
  return {
    id: m.id, name: m.name, colorIdx: m.colorIdx,
    board: m.board, female: m.female, ready: !!m.ready, host: m.id === m.hostIdHint
  };
}
function roomPublic(room) {
  const members = [...room.members.values()].map(m => ({
    id: m.id, name: m.name, colorIdx: m.colorIdx,
    board: m.board, female: m.female, ready: !!m.ready, host: m.id === room.hostId
  }));
  return {
    kind: room.kind, id: room.id, name: room.name, en: room.en, cap: room.cap,
    hostId: room.hostId || '', mode: room.mode || 'free',
    trail: room.trail,
    members,
    race: room.race
      ? { state: room.race.state, raceId: room.race.raceId, standings: room.race.standings }
      : { state: 'idle', standings: [] }
  };
}

function send(conn, obj) {
  if (!conn.alive) return;
  try { conn.sendText(JSON.stringify(obj)); } catch (e) { conn.destroy(); }
}
function broadcast(room, obj, exceptId) {
  for (const m of room.members.values()) {
    if (m.id === exceptId) continue;
    if (m.conn && m.conn.alive) send(m.conn, obj);
  }
}
function roomStateToAll(room) {
  const payload = { t: 'room_state', room: roomPublic(room) };
  for (const m of room.members.values()) if (m.conn) send(m.conn, payload);
}

function snapshotEntry(m) {
  const st = m.st || {};
  return [
    m.id,
    num(st.x), num(st.y), num(st.z),
    num(st.vx), num(st.vy), num(st.vz),
    num(st.yaw), num(st.lean), num(st.edge),
    num(st.crouch) || 0.21,
    (num(st.flags) | 0) & 255,
    num(st.spd), num(st.prog),
    typeof st.loc === 'string' ? st.loc : '',
    typeof st.pisteId === 'string' ? st.pisteId : ''
  ];
}

// ---------- 加入/离开房间 ----------
function leaveRoom(state, conn) {
  const room = conn.roomId ? state.rooms.get(conn.roomId) : null;
  if (!room || !room.members.has(conn.playerId)) { conn.roomId = ''; return; }
  room.members.delete(conn.playerId);
  room.dirty.delete(conn.playerId);
  if (room.race && room.race.state !== 'idle') endRace(room, 'aborted');
  broadcast(room, { t: 'member_left', id: conn.playerId });
  if (room.hostId === conn.playerId) {
    const next = room.members.values().next().value;
    room.hostId = next ? next.id : '';
  }
  conn.roomId = '';
  roomStateToAll(room);
}

function joinRoom(state, conn, room) {
  if (conn.roomId === room.id) {
    send(conn, { t: 'room_joined', room: roomPublic(room) });
    return;
  }
  leaveRoom(state, conn);
  if (room.cap > 0 && room.members.size >= room.cap) {
    send(conn, { t: 'error', code: 'room_full', msg: '这个频道已经满员了，换一个试试。' });
    return;
  }
  const member = {
    id: conn.playerId,
    name: conn.name || '雪友',
    colorIdx: room.members.size % COLORS,
    board: conn.board === 'snowboard' ? 'snowboard' : 'ski',
    female: !!conn.female,
    ready: false,
    conn,
    st: null
  };
  room.members.set(member.id, member);
  if (!room.hostId) room.hostId = member.id;
  conn.roomId = room.id;
  send(conn, { t: 'room_joined', room: roomPublic(room) });
  broadcast(room, { t: 'member_joined', member: memberPublic(member) }, member.id);
  roomStateToAll(room);

  // 新加入者立刻收到其他人当前位置，不用等下一次移动
  const others = [];
  for (const m of room.members.values()) if (m.id !== member.id && m.st) others.push(snapshotEntry(m));
  if (others.length) send(conn, { t: 'snap', r: others });
}

// ---------- 竞速 ----------
function computeStandings(room) {
  const list = [...room.members.values()].map(m => {
    const prev = (room.race.standings.find(s => s.id === m.id)) || { finished: false, seconds: 0 };
    return {
      id: m.id,
      name: m.name,
      progress: m.st ? num(m.st.prog) : 0,
      finished: !!prev.finished,
      seconds: prev.seconds || 0
    };
  });
  list.sort((a, b) => {
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (a.finished && b.finished) return a.seconds - b.seconds;
    return b.progress - a.progress;
  });
  return list.map((s, i) => ({ ...s, rank: i + 1 }));
}
function endRace(room, stateName) {
  if (room.raceTick) { clearInterval(room.raceTick); room.raceTick = null; }
  if (room.raceTimer) { clearTimeout(room.raceTimer); room.raceTimer = null; }
  if (!room.race) return;
  room.race.state = stateName;
  if (stateName === 'done') {
    room.race.standings = computeStandings(room);
    broadcast(room, {
      t: 'race_result', raceId: room.race.raceId,
      trail: room.race.trail, standings: room.race.standings
    });
  }
}

// ---------- 消息分发 ----------
function handleMessage(state, conn, msg) {
  if (!msg || typeof msg !== 'object' || typeof msg.t !== 'string') return;

  // ping 不需要 hello
  if (msg.t === 'ping') {
    send(conn, { t: 'pong', c: num(msg.c), s: Date.now() });
    return;
  }

  if (msg.t === 'hello') {
    const token = typeof msg.token === 'string' && /^[A-Za-z0-9_-]{6,80}$/.test(msg.token)
      ? msg.token : 'ski_' + crypto.randomBytes(10).toString('hex');
    if (!conn.playerId) {
      conn.playerId = shortId(token);
      conn.token = token;
    }
    conn.name = String(msg.name || '雪友').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 16) || '雪友';
    conn.board = msg.board === 'snowboard' ? 'snowboard' : 'ski';
    conn.female = !!msg.female;
    // 若已在房间里（重连同名），同步资料
    const room = conn.roomId ? state.rooms.get(conn.roomId) : null;
    if (room) {
      const m = room.members.get(conn.playerId);
      if (m) { m.name = conn.name; m.board = conn.board; m.female = conn.female; roomStateToAll(room); }
    }
    send(conn, {
      t: 'welcome',
      playerId: conn.playerId,
      online: onlineCount(state),
      channels: channelsPublic(state),
      emotes: EMOTES,
      serverNow: Date.now()
    });
    return;
  }

  if (!conn.playerId) { send(conn, { t: 'error', code: 'no_hello', msg: '请先发送 hello。' }); return; }

  if (msg.t === 'update_profile' || msg.t === 'profile') {
    if (typeof msg.name === 'string') {
      conn.name = msg.name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 16) || conn.name;
    }
    if (msg.board === 'ski' || msg.board === 'snowboard') conn.board = msg.board;
    if (typeof msg.female === 'boolean') conn.female = msg.female;
    const room = conn.roomId ? state.rooms.get(conn.roomId) : null;
    if (room) {
      const m = room.members.get(conn.playerId);
      if (m) { m.name = conn.name; m.board = conn.board; m.female = conn.female; roomStateToAll(room); }
    }
    return;
  }

  if (msg.t === 'list_channels') {
    send(conn, { t: 'channels', online: onlineCount(state), channels: channelsPublic(state) });
    return;
  }

  if (msg.t === 'quick_join') {
    let best = null;
    for (const c of CHANNEL_DEFS) {
      const r = state.rooms.get(c.id);
      if (!r) continue;
      if (r.cap > 0 && r.members.size >= r.cap) continue;
      if (!best || r.members.size < best.members.size) best = r;
    }
    if (best) joinRoom(state, conn, best);
    else send(conn, { t: 'error', code: 'all_full', msg: '所有频道都满了。' });
    return;
  }

  if (msg.t === 'join_channel') {
    const r = state.rooms.get(String(msg.channelId || ''));
    if (!r || r.kind !== 'channel') { send(conn, { t: 'error', code: 'no_channel', msg: '频道不存在。' }); return; }
    joinRoom(state, conn, r);
    return;
  }

  if (msg.t === 'join_room') {
    const code = String(msg.code || '').trim().toUpperCase();
    const r = state.rooms.get(code);
    if (!r || r.kind !== 'room') {
      send(conn, { t: 'error', code: 'no_room', msg: '房间码不存在，或房间已关闭。' });
      return;
    }
    joinRoom(state, conn, r);
    return;
  }

  if (msg.t === 'create_room') {
    const code = newRoomCode(state.rooms);
    const room = {
      kind: 'room', id: code, name: '好友房 ' + code, en: 'Room ' + code, cap: 8,
      hostId: '', mode: msg.mode === 'race' ? 'race' : 'free',
      trail: msg.trail && typeof msg.trail === 'object' ? {
        trailKind: String(msg.trail.trailKind || 'free'),
        trailId: String(msg.trail.trailId || ''),
        trailName: String(msg.trail.trailName || '自由滑行'),
        trailRef: String(msg.trail.trailRef || 'FREE')
      } : { trailKind: 'free', trailId: '', trailName: '自由滑行', trailRef: 'FREE' },
      members: new Map(), dirty: new Set(), race: null, raceTimer: null, raceTick: null
    };
    state.rooms.set(code, room);
    joinRoom(state, conn, room);
    // 房间列表变化，通知所有在大厅的人
    const chans = { t: 'channels', online: onlineCount(state), channels: channelsPublic(state) };
    for (const c of state.conns) if (!c.roomId) send(c, chans);
    return;
  }

  if (msg.t === 'leave_room') {
    leaveRoom(state, conn);
    send(conn, { t: 'room_left', online: onlineCount(state), channels: channelsPublic(state) });
    return;
  }

  const room = conn.roomId ? state.rooms.get(conn.roomId) : null;
  if (!room) { send(conn, { t: 'error', code: 'not_in_room', msg: '你还没有进入频道。' }); return; }
  const me = room.members.get(conn.playerId);
  if (!me) return;

  if (msg.t === 'state') {
    me.st = {
      x: num(msg.x), y: num(msg.y), z: num(msg.z),
      vx: num(msg.vx), vy: num(msg.vy), vz: num(msg.vz),
      yaw: num(msg.yaw), lean: num(msg.lean), edge: num(msg.edge),
      crouch: num(msg.crouch), flags: num(msg.flags), spd: num(msg.spd),
      prog: num(msg.prog),
      loc: typeof msg.loc === 'string' ? msg.loc.slice(0, 40) : '',
      pisteId: typeof msg.pisteId === 'string' ? msg.pisteId.slice(0, 40) : ''
    };
    room.dirty.add(me.id);
    return;
  }

  if (msg.t === 'emote') {
    const e = EMOTE_BY_CODE.get(String(msg.code || ''));
    if (!e) return;
    broadcast(room, {
      t: 'emote', from: me.id, name: me.name,
      code: e.code, icon: e.icon, zh: e.zh, en: e.en
    });
    return;
  }

  if (msg.t === 'beacon') {
    broadcast(room, {
      t: 'beacon', from: me.id, name: me.name,
      x: num(msg.x), y: num(msg.y), z: num(msg.z), yaw: num(msg.yaw),
      loc: typeof msg.loc === 'string' ? msg.loc.slice(0, 40) : ''
    });
    return;
  }

  if (msg.t === 'ready') {
    me.ready = !!msg.ready;
    roomStateToAll(room);
    return;
  }

  if (msg.t === 'set_room_config') {
    if (room.kind !== 'room' || room.hostId !== me.id) return;
    if (msg.mode === 'free' || msg.mode === 'race') room.mode = msg.mode;
    if (msg.trail && typeof msg.trail === 'object') {
      room.trail = {
        trailKind: String(msg.trail.trailKind || 'free'),
        trailId: String(msg.trail.trailId || ''),
        trailName: String(msg.trail.trailName || '自由滑行'),
        trailRef: String(msg.trail.trailRef || 'FREE')
      };
    }
    roomStateToAll(room);
    return;
  }

  if (msg.t === 'start_race') {
    if (room.kind !== 'room' || room.hostId !== me.id) {
      send(conn, { t: 'error', code: 'not_host', msg: '只有房主可以发车。' });
      return;
    }
    if (room.race && room.race.state !== 'idle' && room.race.state !== 'done') return;
    const trail = msg.trail && typeof msg.trail === 'object' ? {
      trailKind: String(msg.trail.trailKind || room.trail.trailKind),
      trailId: String(msg.trail.trailId || room.trail.trailId),
      trailName: String(msg.trail.trailName || room.trail.trailName),
      trailRef: String(msg.trail.trailRef || room.trail.trailRef)
    } : room.trail;
    const raceId = 'r' + crypto.randomBytes(4).toString('hex');
    const startAt = Date.now() + 3000;
    room.race = { raceId, state: 'countdown', trail, startAt, standings: [] };
    room.mode = 'race';
    room.trail = trail;
    for (const m of room.members.values()) m.ready = false;
    broadcast(room, { t: 'race_countdown', raceId, trail, startAt });
    roomStateToAll(room);
    room.raceTimer = setTimeout(() => {
      if (!room.race || room.race.raceId !== raceId) return;
      room.race.state = 'running';
      broadcast(room, { t: 'race_go', raceId, startAt: Date.now() });
      room.raceTick = setInterval(() => {
        if (!room.race || room.race.raceId !== raceId || room.race.state !== 'running') return;
        room.race.standings = computeStandings(room);
        broadcast(room, { t: 'race_update', raceId, standings: room.race.standings });
      }, 500);
      // 5 分钟兜底，避免房间卡在 running
      setTimeout(() => { if (room.race && room.race.raceId === raceId && room.race.state === 'running') endRace(room, 'done'); }, 300000);
    }, 3000);
    return;
  }

  if (msg.t === 'race_finish') {
    if (!room.race || room.race.raceId !== String(msg.raceId || '') || room.race.state !== 'running') return;
    room.race.standings = computeStandings(room);
    const row = room.race.standings.find(s => s.id === me.id);
    if (row && !row.finished) {
      row.finished = true;
      row.seconds = Math.max(0, num(msg.seconds));
    }
    room.race.standings = computeStandings(room);
    broadcast(room, { t: 'race_update', raceId: room.race.raceId, standings: room.race.standings });
    if (room.race.standings.every(s => s.finished)) endRace(room, 'done');
    return;
  }

  if (msg.t === 'reset_race') {
    if (room.kind !== 'room' || room.hostId !== me.id) return;
    endRace(room, 'idle');
    room.race = null;
    roomStateToAll(room);
    return;
  }
}

function attachConnection(state, conn) {
  state.conns.add(conn);
  conn.onMessage = raw => {
    let msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    try { handleMessage(state, conn, msg); } catch (e) { console.error('[ski-mp] handler', e); }
  };
  conn.onClose = () => {
    state.conns.delete(conn);
    if (conn.playerId) leaveRoom(state, conn);
    const chans = { t: 'channels', online: onlineCount(state), channels: channelsPublic(state) };
    for (const c of state.conns) if (!c.roomId) send(c, chans);
  };
}

// ---------- 极简 WebSocket（RFC6455，文本帧） ----------
function wsAccept(key) {
  return crypto.createHash('sha1').update(key + GUID).digest('base64');
}
function makeConn(socket) {
  let buf = Buffer.alloc(0);
  let frag = [];
  const conn = {
    alive: true,
    playerId: '', token: '', name: '', board: 'ski', female: false, roomId: '',
    sendText(str) {
      const payload = Buffer.from(str, 'utf8');
      const len = payload.length;
      let head;
      if (len < 126) head = Buffer.from([0x81, len]);
      else if (len < 65536) {
        head = Buffer.alloc(4); head[0] = 0x81; head[1] = 126; head.writeUInt16BE(len, 2);
      } else {
        head = Buffer.alloc(10); head[0] = 0x81; head[1] = 127; head.writeBigUInt64BE(BigInt(len), 2);
      }
      socket.write(Buffer.concat([head, payload]));
    },
    close(code = 1000, reason = '') {
      if (!conn.alive) return;
      const r = Buffer.from(reason, 'utf8');
      const body = Buffer.alloc(2 + r.length);
      body.writeUInt16BE(code, 0); r.copy(body, 2);
      try {
        const head = Buffer.from([0x88, body.length]);
        socket.write(Buffer.concat([head, body]));
      } catch (e) {}
      conn.destroy();
    },
    destroy() {
      if (!conn.alive) return;
      conn.alive = false;
      try { socket.destroy(); } catch (e) {}
      if (conn.onClose) { const f = conn.onClose; conn.onClose = null; f(); }
    },
    onMessage: null,
    onClose: null
  };

  function handleFrame(opcode, payload) {
    if (opcode === 0x8) { conn.close(1000, ''); return; }
    if (opcode === 0x9) { // ping -> pong
      const head = Buffer.from([0x8a, payload.length]);
      try { socket.write(Buffer.concat([head, payload])); } catch (e) {}
      return;
    }
    if (opcode === 0xa) return;
    if (opcode === 0x1 || opcode === 0x0) {
      frag.push(payload);
      if (opcode === 0x1 || frag.length === 1) {
        // 单帧直接派发；分片则等 fin（简化：每次都尝试解析）
      }
      const raw = Buffer.concat(frag).toString('utf8');
      if (conn.onMessage) conn.onMessage(raw);
      frag = [];
    }
  }

  socket.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]);
    if (buf.length > 2 * 1024 * 1024) { conn.destroy(); return; }
    while (buf.length >= 2) {
      const b0 = buf[0], b1 = buf[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let off = 2;
      if (len === 126) {
        if (buf.length < 4) return;
        len = buf.readUInt16BE(2); off = 4;
      } else if (len === 127) {
        if (buf.length < 10) return;
        const big = buf.readBigUInt64BE(2);
        if (big > 2097152n) { conn.destroy(); return; }
        len = Number(big); off = 10;
      }
      const maskLen = masked ? 4 : 0;
      if (buf.length < off + maskLen + len) return;
      let payload = buf.subarray(off + maskLen, off + maskLen + len);
      if (masked) {
        const mask = buf.subarray(off, off + maskLen);
        payload = Buffer.from(payload);
        for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i & 3];
      }
      buf = buf.subarray(off + maskLen + len);
      handleFrame(opcode, payload);
    }
  });
  socket.on('close', () => conn.destroy());
  socket.on('error', () => conn.destroy());
  return conn;
}

// ---------- HTTP API ----------
function readBody(req, limit = 64 * 1024) {
  return new Promise(resolve => {
    let data = '';
    req.on('data', c => {
      data += c;
      if (data.length > limit) { req.destroy(); resolve(''); }
    });
    req.on('end', () => resolve(data));
    req.on('error', () => resolve(''));
  });
}
function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function startSkiServer({ port = 4331, host = '0.0.0.0', log = console.log } = {}) {
  const state = createState();

  const server = http.createServer(async (req, res) => {
    const url = (req.url || '/').split('?')[0];

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
      });
      res.end();
      return;
    }

    if (url === '/api/ski/summary' && req.method === 'GET') {
      json(res, 200, {
        ok: true,
        service: 'hemu-toy-ski-local',
        online: onlineCount(state),
        channels: channelsPublic(state),
        privateRooms: [...state.rooms.values()].filter(r => r.kind === 'room').length,
        maxOnline: 2000,
        serverNow: Date.now()
      });
      return;
    }

    if (url === '/api/ski/auth' && req.method === 'POST') {
      const body = await readBody(req);
      let payload = {};
      try { payload = JSON.parse(body || '{}'); } catch (e) {}
      const seed = payload.sessionToken || payload.identityToken || payload.devToken;
      if (!seed || typeof seed !== 'string') {
        json(res, 400, { ok: false, code: 'auth_failed', msg: '缺少身份令牌。' });
        return;
      }
      // 本地服务不做 B 站鉴权：任何令牌都换成本地 playerId
      json(res, 200, { ok: true, playerId: shortId(seed), wsTicket: shortId(seed + Date.now()) });
      return;
    }

    if (url === '/health') { json(res, 200, { ok: true, online: onlineCount(state) }); return; }

    json(res, 404, { ok: false, code: 'not_found' });
  });

  // WebSocket 升级：接受任意路径（客户端会带 /hemu?ticket=...）
  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key || String(req.headers.upgrade || '').toLowerCase() !== 'websocket') {
      socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
      socket.destroy();
      return;
    }
    socket.setNoDelay(true);
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      'Sec-WebSocket-Accept: ' + wsAccept(key) + '\r\n\r\n'
    );
    attachConnection(state, makeConn(socket));
  });

  // 快照广播循环：把各房间本周期内移动过的玩家打包成 snap
  const snapTimer = setInterval(() => {
    for (const room of state.rooms.values()) {
      if (room.dirty.size === 0) continue;
      const arr = [];
      for (const id of room.dirty) {
        const m = room.members.get(id);
        if (m && m.st) arr.push(snapshotEntry(m));
      }
      room.dirty.clear();
      if (arr.length) broadcast(room, { t: 'snap', r: arr });
    }
  }, SNAP_INTERVAL);

  // 心跳：清理僵死连接
  const pingTimer = setInterval(() => {
    for (const c of state.conns) if (!c.alive) state.conns.delete(c);
  }, 15000);

  server.listen(port, host, () => {
    log(`ski multiplayer on ws://${host === '0.0.0.0' ? '127.0.0.1' : host}:${port}/hemu  (local)`);
  });

  return {
    server,
    state,
    stats: () => ({ online: onlineCount(state), channels: channelsPublic(state) }),
    close() {
      clearInterval(snapTimer);
      clearInterval(pingTimer);
      for (const c of state.conns) c.close(1001, 'server shutdown');
      for (const room of state.rooms.values()) {
        if (room.raceTick) clearInterval(room.raceTick);
        if (room.raceTimer) clearTimeout(room.raceTimer);
      }
      return new Promise(resolve => {
        let settled = false;
        const finish = () => { if (!settled) { settled = true; resolve(); } };
        server.close(finish);
        // keep-alive 的 HTTP 连接会让 close 一直等，强制断开
        if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
        setTimeout(finish, 800);
      });
    }
  };
}

module.exports = { startSkiServer };

// 单独运行：node tools/ski-multiplayer.js --port 4331
if (require.main === module) {
  const args = process.argv.slice(2);
  let port = 4331, host = '0.0.0.0';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--port') port = +args[++i];
    else if (args[i] === '--host') host = args[++i];
  }
  const srv = startSkiServer({ port, host });
  const shutdown = () => srv.close().then(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
