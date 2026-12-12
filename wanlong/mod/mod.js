/* hemu-ski local mod
 * - 真实模式 (real mode): crashes injure you; severe injury ends the run.
 * - 鱼雷 NPCs: 滑雪俚语——不会滑、重心后坐把自己交给重力的玩家。
 *   从坡上方刷出，沿滚落线直冲不会转弯、越滑越快、接近时会大叫，
 *   显示在左下角雷达上；撞上会受伤（并把他们撞倒）。
 * - unlocks: handled by engine patches + index.html stub (all pistes, gear,
 *   riders, backcountry and jump park are open without 点赞/收藏/投币).
 * - in-app "退出" button POSTs /__shutdown to the local server.
 *
 * Engine globals provided by patches in resort.deob.js:
 *   self.__ModTick(state)   called every frame: {x,y,z,vx,vz,speed,crash,mode}
 *   self.__ModForce = {v}   set to force a player crash (consumed next frame)
 *   window.__Ski            game controller: {lost, toTop, go, ...}
 */
(function () {
  "use strict";
  var LS_KEY = "hemu_mod_real";
  var realMode = localStorage.getItem(LS_KEY) === "1" ||
    /[?&]real=1/.test(location.search);

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  // ---- UI ----
  var panel = el("div", "hemu-mod-panel");
  var btnReal = el("button", "hemu-mod-btn", "真实模式：关");
  var LS_CROWD = "hemu_mod_crowd";
  var CROWD_MULT = [0.3, 1, 2, 4];
  var CROWD_NAME = ["安静", "正常", "拥挤", "人山人海"];
  var crowdIdx = parseInt(localStorage.getItem(LS_CROWD) || "1", 10);
  if (!(crowdIdx >= 0 && crowdIdx < CROWD_MULT.length)) crowdIdx = 1;
  var btnCrowd = el("button", "hemu-mod-btn", "拥挤度：" + CROWD_NAME[crowdIdx]);
  var bar = el("div", "hemu-mod-injury",
    '<div class="hm-label">受伤</div><div class="hm-track"><div class="hm-fill"></div></div><div class="hm-pct">0%</div>');
  bar.style.display = "none";
  var btnExit = el("button", "hemu-mod-btn hemu-mod-exit", "退出");
  panel.appendChild(btnReal);
  panel.appendChild(btnCrowd);
  panel.appendChild(bar);
  panel.appendChild(btnExit);
  document.documentElement.appendChild(panel);
  btnCrowd.addEventListener("click", function () {
    crowdIdx = (crowdIdx + 1) % CROWD_MULT.length;
    localStorage.setItem(LS_CROWD, String(crowdIdx));
    btnCrowd.textContent = "拥挤度：" + CROWD_NAME[crowdIdx];
    recomputeCrowd();
  });

  var canvas = document.createElement("canvas");
  canvas.className = "hemu-mod-canvas";
  canvas.width = 200; canvas.height = 200;
  document.documentElement.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  // ---- audio: 鱼雷大叫 (程序化合成，无需音频素材) ----
  var actx = null, screamMaster = null;
  function ensureAudio() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return; }
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      screamMaster = actx.createGain();
      screamMaster.gain.value = 0.5;
      screamMaster.connect(actx.destination);
    } catch (e) { actx = null; }
  }
  // 浏览器要求用户手势后才能发声：首次点击/触摸时解锁
  document.addEventListener("pointerdown", ensureAudio, { once: true });
  var dbg = { screams: 0, down: down, npcHits: 0, playerHits: 0 };
  try { window.__ModDbg = dbg; } catch (e) {}
  function scream(vol) {
    if (!actx || actx.state !== "running" || vol <= 0) return;
    dbg.screams++;
    var t = actx.currentTime;
    var dur = 0.6 + Math.random() * 0.5;
    var buf = actx.createBuffer(1, (actx.sampleRate * dur) | 0, actx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    var src = actx.createBufferSource();
    src.buffer = buf;
    var bp = actx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(850 + Math.random() * 500, t);
    bp.frequency.exponentialRampToValueAtTime(320, t + dur);
    bp.Q.value = 7;
    var g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.04, vol), t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(screamMaster);
    src.start(t); src.stop(t + dur + 0.05);
  }

  var gameOver = el("div", "hemu-mod-over",
    '<div class="hm-box"><div class="hm-title">受伤过重</div><div class="hm-sub">本次滑行已结束</div><button class="hemu-mod-btn">重新开始</button></div>');
  gameOver.style.display = "none";
  document.documentElement.appendChild(gameOver);

  // ---- 倒地滑行：连按空格蓄力站起 ----
  // k 同时驱动引擎的倒地姿态和 crash 减速；active=false 且 k>0 表示正在起身。
  var down = { active: false, k: 0, charge: 0, taps: 0 };
  try { self.__ModDown = down; } catch (e) {}
  var downPanel = el("div", "hemu-mod-down",
    '<div class="hm-down-title">倒地滑行</div><div class="hm-down-sub">快速连按 <kbd>空格</kbd> 蓄力站起</div><div class="hm-down-track"><div class="hm-down-fill"></div></div><div class="hm-down-pct">0%</div>');
  downPanel.style.display = "none";
  document.documentElement.appendChild(downPanel);

  function paintDown() {
    var show = realMode && !ended && (down.active || down.k > 0.02);
    downPanel.style.display = show ? "block" : "none";
    if (!show) return;
    var pct = Math.round(down.charge * 100);
    downPanel.querySelector(".hm-down-title").textContent = down.active ? "倒地滑行" : "正在站起…";
    downPanel.querySelector(".hm-down-fill").style.width = pct + "%";
    downPanel.querySelector(".hm-down-pct").textContent = down.active ? pct + "%" : "起身";
  }
  function clearDown() {
    down.active = false; down.k = 0; down.charge = 0; down.taps = 0;
    paintDown();
  }
  function knockDown() {
    if (!realMode || !runActive || ended || down.active || down.k > 0.05) return;
    down.active = true;
    down.charge = 0;
    down.k = Math.max(down.k, 0.12);
    paintDown();
  }
  function updateDown(dt) {
    if (down.active) {
      down.k = Math.min(1, down.k + dt * 5);
      // 连按太慢会少量漏气；六次快速点击即可蓄满。
      down.charge = Math.max(0, down.charge - dt * 0.055);
    } else if (down.k > 0) {
      down.k = Math.max(0, down.k - dt * 3.4);
      if (down.k === 0) down.charge = 0;
    }
    paintDown();
  }
  window.addEventListener("keydown", function (e) {
    if (!down.active || e.code !== "Space") return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    down.taps++;
    down.charge = Math.min(1, down.charge + 0.18);
    if (down.charge >= 1) down.active = false;
    paintDown();
  }, true);

  function paintReal() {
    btnReal.textContent = "真实模式：" + (realMode ? "开" : "关");
    btnReal.classList.toggle("on", realMode);
    canvas.style.display = realMode ? "block" : "none";
  }
  paintReal();

  btnReal.addEventListener("click", function () {
    realMode = !realMode;
    localStorage.setItem(LS_KEY, realMode ? "1" : "0");
    ensureAudio();
    paintReal();
    if (!realMode) { resetRun(); bar.style.display = "none"; }
  });
  btnExit.addEventListener("click", function () {
    btnExit.disabled = true;
    btnExit.textContent = "正在退出…";
    fetch("/__shutdown", { method: "POST" }).then(function () {
      btnExit.textContent = "已关闭，可关闭此页";
      try { window.close(); } catch (e) {}
    }).catch(function () {
      btnExit.textContent = "退出失败，请用 stop 脚本";
    });
  });
  gameOver.querySelector("button").addEventListener("click", function () {
    gameOver.style.display = "none";
    try { window.__Ski && window.__Ski.toTop && window.__Ski.toTop(); } catch (e) {}
    ended = false;
  });

  // ---- real-mode state ----
  var MAX = 100;
  var injury = 0;
  var ended = false;
  var lastCrash = 0;
  var runActive = false;
  var injected = 0;       // frames to ignore crash rising-edge (self-inflicted)
  var npcs = [];
  var COLLIDE_R = 4.0;    // metres
  var pH = 0;             // smoothed player heading (world angle)
  var haveHeading = false;
  var lastHitT = 0;       // injury cooldown (ms) — dedup across crash sources
  var nearestTree = null; // nearest tree this frame, shown on radar
  var lastTickMs = 0;
  // 调试用：查看当前鱼雷状态
  try {
    window.__Torps = function () {
      return {
        crowd: crowdWant,
        crowdIdx: crowdIdx,
        pistes: PISTES.length,
        list: npcs.map(function (n) {
          return { id: n.id, x: Math.round(n.x), z: Math.round(n.z), s: Math.round(n.s || 0), alive: n.alive, crashed: !!n.crashed, downT: +(n.downT || 0).toFixed(2), lookD: +(n.look?.d || 0).toFixed(2), diff: PISTES[n.p] ? PISTES[n.p].diff : "" };
        })
      };
    };
  } catch (e) {}

  function resetRun() {
    injury = 0; ended = false; lastCrash = 0; lastHitT = 0; nearestTree = null;
    npcs = []; haveHeading = false; lastTickMs = 0;
    crowdWant = 0; nextCountMs = 0; membersDirty = true; CANDIDATES = [];
    clearDown();
    try { removeNpcs(); } catch (e) {}
    updateInjuryUI();
  }
  function updateInjuryUI() {
    var pct = Math.max(0, Math.min(100, Math.round(injury)));
    bar.querySelector(".hm-fill").style.width = pct + "%";
    bar.querySelector(".hm-pct").textContent = pct + "%";
    var fill = bar.querySelector(".hm-fill");
    fill.style.background = pct > 66 ? "#e23b3b" : pct > 33 ? "#e2a23b" : "#3be27a";
  }
  // apply injury with a 600ms cooldown so one collision can't double-count
  // (engine crash-field rising-edge 与 树/鱼雷主动判定可能在同一帧触发)
  function hurt(amount) {
    var now = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    if (now - lastHitT < 600) return false;
    lastHitT = now;
    injury += amount;
    updateInjuryUI();
    if (injury >= MAX) gameOverRun();
    return true;
  }

  function gameOverRun() {
    if (ended) return;
    ended = true;
    clearDown();
    try { window.__Ski && window.__Ski.lost && window.__Ski.lost(); } catch (e) {}
    setTimeout(function () {
      var s = document.getElementById("pause-s"), t = document.getElementById("pause-t");
      if (s) s.textContent = "受伤过重";
      if (t) t.textContent = "本次滑行结束，点一下重新上山";
    }, 60);
    setTimeout(function () { gameOver.style.display = "flex"; }, 400);
  }

  // ---- 鱼雷：按雪道难度密度，随机刷在雪道各处（不跟随玩家） ----
  // 坐标取自 world.json 的雪道中心线；渲染交给引擎 HemuMultiBridge，
  // y 由引擎自动吸附地形高度。
  var bridge = null;
  var TORP_PREFIX = "torp_";
  var npcSeq = 0;
  var PISTES = [];
  var crowdWant = 0;
  var nextCountMs = 0;
  var membersDirty = true;
  var DENSITY = { beginner: 100, intermediate: 50, advanced: 25, expert: 12 };

  function difficultyOf(p) {
    var d = String(p.difficulty || p.diff || p.grade || "").toLowerCase();
    if (/begin|novice|easy|绿|初/.test(d)) return "beginner";
    if (/inter|blue|中/.test(d)) return "intermediate";
    if (/adv|black|red|高/.test(d)) return "advanced";
    if (/expert|double|双黑/.test(d)) return "expert";
    return "intermediate";
  }

  function samplePolyline(pts, cum, s, total) {
    if (s <= 0) s = 0;
    if (s >= total) s = total - 0.01;
    var lo = 0, hi = cum.length - 1;
    while (lo + 1 < hi) { var mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    var segLen = (cum[lo + 1] - cum[lo]) || 1;
    var f = (s - cum[lo]) / segLen;
    var ax = pts[lo][0], az = pts[lo][1], bx = pts[lo + 1][0], bz = pts[lo + 1][1];
    return { x: ax + (bx - ax) * f, z: az + (bz - az) * f, yaw: Math.atan2(bx - ax, bz - az) };
  }

  function buildPistes() {
    if (PISTES.length) return;
    // 引擎 init 之后会把 window.HEMU_WORLD 删掉，因此 resort.js 里另留了一份
    // __ModWorld 引用（见 build.js）；两个都试。
    var g = (typeof window !== "undefined") ? (window.HEMU_WORLD || window.__ModWorld) : null;
    var w = (g && g.world) || null;
    var list = (w && w.pistes) || [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var raw = p.points || p.pts || p.path || [];
      if (!raw || raw.length < 2) continue;
      var cum = [0], total = 0;
      for (var j = 1; j < raw.length; j++) {
        total += Math.hypot(raw[j][0] - raw[j - 1][0], raw[j][1] - raw[j - 1][1]);
        cum.push(total);
      }
      if (total < 80) continue;

      // 控制点可能很稀疏，重采样成每 10m 一点，便于准确统计「附近雪道长度」
      var step = 10, n = Math.max(2, Math.ceil(total / step));
      var dPts = [], dCum = [];
      for (var k = 0; k <= n; k++) {
        var s = (k / n) * total;
        var q = samplePolyline(raw, cum, s, total);
        dPts.push([q.x, q.z]);
        dCum.push(s);
      }

      var diff = difficultyOf(p);
      PISTES.push({
        pts: dPts, cum: dCum, len: total, diff: diff,
        density: DENSITY[diff] != null ? DENSITY[diff] : 25
      });
    }
  }

  function pointAt(piste, s) {
    return samplePolyline(piste.pts, piste.cum, s, piste.len);
  }

  // 每 2 秒重算：只保留玩家附近那段雪道，按「长度 × 难度密度 × 拥挤度」算目标人数
  var CANDIDATES = [];
  function recomputeCrowd(px, pz) {
    buildPistes();
    var band = 180, want = 0;
    CANDIDATES = [];
    for (var i = 0; i < PISTES.length; i++) {
      var p = PISTES[i], pts = p.pts, cum = p.cum;
      var sMin = Infinity, sMax = -Infinity, dMin = Infinity;
      for (var j = 0; j < pts.length; j++) {
        var dj = Math.hypot(pts[j][0] - px, pts[j][1] - pz);
        if (dj < dMin) dMin = dj;
        if (dj <= band) {
          if (cum[j] < sMin) sMin = cum[j];
          if (cum[j] > sMax) sMax = cum[j];
        }
      }
      if (sMax < 0 || (sMax - sMin) < 20) continue;
      CANDIDATES.push({ p: i, s0: sMin, s1: sMax, d: dMin });
    }
    // 按「玩家所在（最近）那条雪道」的难度密度算总量：初级 100 / 中级 50 / 高级 25 人每公里
    var primary = -1, best = Infinity;
    for (var k = 0; k < CANDIDATES.length; k++) {
      if (CANDIDATES[k].d < best) { best = CANDIDATES[k].d; primary = k; }
    }
    if (primary >= 0) {
      var pc = CANDIDATES[primary];
      want = ((pc.s1 - pc.s0) / 1000) * PISTES[pc.p].density * CROWD_MULT[crowdIdx];
    }
    crowdWant = Math.max(0, Math.min(40, Math.round(want)));
  }

  function bridgeApi() {
    var b = (typeof window !== "undefined") ? window.HemuMultiBridge : null;
    if (b && b.applySnapshot) { bridge = b; return b; }
    return null;
  }

  // 随机外观：性别 / 板型 / 上衣·裤子·头盔各自随机色相 / 体型 ±25%
  // (look 由引擎 R6 补丁消费：j/p/h 是色相 0..1，s 是整体缩放)
  function randomLook(n) {
    n.colorIdx = (Math.random() * 8) | 0;
    n.female = Math.random() < 0.42;
    n.board = Math.random() < 0.78 ? "snowboard" : "ski";
    n.look = {
      j: Math.round(Math.random() * 100) / 100,
      p: Math.round(Math.random() * 100) / 100,
      h: Math.round(Math.random() * 100) / 100,
      s: Math.round((0.76 + Math.random() * 0.48) * 100) / 100,
      d: 0
    };
    n.nm = (n.female ? "雪妞" : "雪友") + (1 + ((Math.random() * 98) | 0));
  }

  // 在玩家附近那段雪道上随机取点（保证一定在附近雪道上）
  function respawnNpc(n, px, pz) {
    buildPistes();
    if (!CANDIDATES.length) { n.alive = false; n.downT = 1.5; return false; }
    var weights = [], wsum = 0, i;
    for (i = 0; i < CANDIDATES.length; i++) {
      var c = CANDIDATES[i];
      var w = (c.s1 - c.s0) * PISTES[c.p].density;
      weights.push(w); wsum += w;
    }
    for (var tries = 0; tries < 12; tries++) {
      var r = Math.random() * wsum, pick = 0;
      for (i = 0; i < CANDIDATES.length; i++) { r -= weights[i]; if (r <= 0) { pick = i; break; } }
      var cand = CANDIDATES[pick];
      var p = PISTES[cand.p];
      var s = cand.s0 + Math.random() * Math.max(1, cand.s1 - cand.s0);
      var pt = pointAt(p, s);
      var d = Math.hypot(pt.x - px, pt.z - pz);
      if (d < 14) continue;               // 别刷在玩家身上
      n.p = cand.p; n.s = s;
      n.lat = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random() * 7);
      n.speed = 8 + Math.random() * 11;
      n.alive = true; n.downT = 0; n.nextScream = 0;
      n.crashed = false; n.hitCd = 0;
      n.x = pt.x; n.z = pt.z; n.yaw = pt.yaw;
      randomLook(n);
      return true;
    }
    n.alive = false; n.downT = 1.5;
    return false;
  }

  // 鱼雷被撞倒后不消失：贴着雪面继续减速滑行，片刻后自己站起。
  function knockNpc(n, other) {
    n.crashed = true;
    n.downT = 1.5 + Math.random() * 0.9;
    n.hitCd = n.downT + 1.1;
    var otherSpeed = other && other.speed || n.speed;
    n.speed = Math.max(1.2, Math.min(n.speed, otherSpeed) * 0.42);
    if (n.look) n.look.d = Math.max(n.look.d || 0, 0.12);
    membersDirty = true;
  }

  // 把鱼雷同步进引擎雪友列表（保留真实联机玩家）
  function syncMembers() {
    var b = bridgeApi();
    if (!b || !b.setMembers) return;
    var list = [];
    var peers = (b.listPeers && b.listPeers()) || [];
    for (var i = 0; i < peers.length; i++) {
      var p = peers[i];
      if (!p || !p.id || p.id.indexOf(TORP_PREFIX) === 0) continue;
      list.push({ id: p.id, name: p.name, colorIdx: p.colorIdx, board: p.board ? "snowboard" : "ski", female: !!p.female });
    }
    for (var j = 0; j < npcs.length; j++) {
      var n = npcs[j];
      if (!n.alive) continue;
      list.push({ id: n.id, name: n.nm || "雪友", colorIdx: n.colorIdx || 0, board: n.board || "snowboard", female: !!n.female, look: n.look });
    }
    b.setMembers(list, "");
    membersDirty = false;
  }

  function removeNpcs() {
    var b = bridgeApi();
    if (b && b.removePeer) for (var i = 0; i < npcs.length; i++) b.removePeer(npcs[i].id);
    npcs = [];
  }

  // radar: player-relative, player heading points up
  function drawRadar(px, pz) {
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, R = W / 2 - 6;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 6.2832);
    ctx.fillStyle = "rgba(10,18,26,0.55)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.stroke();
    // rings
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.66, 0, 6.2832);
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.33, 0, 6.2832);
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    // cross
    ctx.beginPath();
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    // label
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("鱼雷雷达", cx, 13);

    var scale = R / 180; // 180 m radar radius
    var cosA = Math.cos(-pH), sinA = Math.sin(-pH);
    for (var i = 0; i < npcs.length; i++) {
      var n = npcs[i];
      var dx = n.x - px, dz = n.z - pz;
      var rx = dx * cosA - dz * sinA;
      var rz = dx * sinA + dz * cosA;
      var d = Math.hypot(rx, rz);
      if (d > R) { rx = rx / d * R; rz = rz / d * R; }
      var sx = cx + rx, sy = cy + rz; // radar: +rz = down on screen = behind
      ctx.beginPath();
      ctx.arc(sx, sy, n.alive ? 4 : 2.5, 0, 6.2832);
      ctx.fillStyle = n.crashed ? "#ffb14d" : n.alive ? "#ff4d4d" : "#888";
      ctx.fill();
    }
    // nearest tree (brown blip)
    if (nearestTree) {
      var tdx = nearestTree.x - px, tdz = nearestTree.z - pz;
      var rx = tdx * cosA - tdz * sinA;
      var rz = tdx * sinA + tdz * cosA;
      var d = Math.hypot(rx, rz);
      if (d > R) { rx = rx / d * R; rz = rz / d * R; }
      ctx.beginPath();
      ctx.arc(cx + rx, cy + rz, 3.5, 0, 6.2832);
      ctx.fillStyle = "#c8a16a";
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // player (center) pointing up
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx - 5, cy + 5);
    ctx.lineTo(cx + 5, cy + 5);
    ctx.closePath();
    ctx.fillStyle = "#3be2a0";
    ctx.fill();
    ctx.restore();
  }

  // ---- per-frame callback from engine ----
  self.__ModTick = function (s) {
    // smooth player heading from velocity
    var sp = Math.hypot(s.vx, s.vz);
    if (sp > 1.5) {
      var h = Math.atan2(s.vx, s.vz);
      if (!haveHeading) { pH = h; haveHeading = true; }
      else {
        var d = h - pH;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        pH += d * 0.08;
      }
    }

    if (!realMode) { lastCrash = s.crash; drawRadar(s.x, s.z); return; }

    var inRun = s.mode === "run";
    if (inRun && !runActive) {
      resetRun();
      runActive = true;
      bar.style.display = "";
    } else if (!inRun && runActive) {
      runActive = false;
      clearDown();
      removeNpcs();
      crowdWant = 0;
      bar.style.display = "none";
    }
    if (!inRun || ended) {
      if (npcs.length) removeNpcs();
      crowdWant = 0;
      lastCrash = s.crash; drawRadar(s.x, s.z); return;
    }

    // generic crash (jump wipeout / rock / hard tree) -> injury, cooldown-deduped
    if (s.crash > 0.5 && lastCrash <= 0.2) {
      var impact = Math.max(4, s.speed || 5);
      if (hurt(6 + impact * 1.1)) knockDown();
    }
    lastCrash = s.crash;

    // tree collision: query nearest tree directly so hard AND soft trees hurt.
    // (engine only crashes on hard trees; soft marker trees only rustle.)
    nearestTree = null;
    if (window.__Trees && typeof window.__Trees.nearTree === "function") {
      var t = {};
      window.__Trees.nearTree(s.x, s.z, t);
      if (t.ok) {
        nearestTree = t;
        var tdx = t.x - s.x, tdz = t.z - s.z;
        var tdist = Math.hypot(tdx, tdz);
        var vl2 = Math.hypot(s.vx, s.vz) || 1;
        var toward = (s.vx * tdx + s.vz * tdz) / vl2; // >0 = moving into it
        var hitR = 0.9 + (t.r || 1) * 0.5;
        if ((tdist < hitR && toward > 1.5) || tdist < 0.6) {
          var rel = Math.abs(toward) + (t.r || 1);
          if (hurt(14 + rel * 1.8)) {
            self.__ModForce = { v: Math.max(7, rel) };
            knockDown();
          }
        }
      }
    }

    var nowMs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
    var sp0 = Math.hypot(s.vx, s.vz);
    var b = bridgeApi();
    var dt = Math.min(0.05, Math.max(0.001, (nowMs - (lastTickMs || nowMs)) / 1000));
    lastTickMs = nowMs;
    updateDown(dt);

    // 每 2 秒按「雪道长度 × 难度密度 × 拥挤度」重算目标数量
    if (nowMs > nextCountMs) { nextCountMs = nowMs + 2000; recomputeCrowd(s.x, s.z); }

    // 逐步补齐（每帧最多 2 个，避免卡顿）
    for (var add = 0; add < 2 && npcs.length < crowdWant; add++) {
      var nn = { id: TORP_PREFIX + (npcSeq++), x: 0, z: 0, alive: false, downT: 0 };
      if (!respawnNpc(nn, s.x, s.z)) break;
      npcs.push(nn);
      membersDirty = true;
    }
    while (npcs.length > crowdWant) {
      var far = npcs.pop();
      if (b && b.removePeer) b.removePeer(far.id);
      membersDirty = true;
    }

    var rows = [];
    for (var i = 0; i < npcs.length; i++) {
      var n = npcs[i];
      if (!n.alive) {
        n.downT -= dt;
        if (n.downT <= 0) { respawnNpc(n, s.x, s.z); membersDirty = true; }
        continue;
      }
      // 沿雪道中心线继续下滑（不会转弯）；倒地时仍滑动，但快速减速。
      n.hitCd = Math.max(0, (n.hitCd || 0) - dt);
      if (n.crashed) {
        n.downT -= dt;
        n.speed = Math.max(0, n.speed - 7 * dt);
        if (n.downT <= 0) {
          n.crashed = false;
          n.hitCd = 1.2;
          n.speed = 8 + Math.random() * 11;
        }
      }
      n.s += n.speed * dt;
      var pst = PISTES[n.p];
      if (!pst || n.s >= pst.len - 3) { respawnNpc(n, s.x, s.z); membersDirty = true; continue; }
      var pt = pointAt(pst, n.s);
      var perp = pt.yaw + Math.PI / 2;
      n.x = pt.x + Math.cos(perp) * n.lat;
      n.z = pt.z + Math.sin(perp) * n.lat;
      n.yaw = pt.yaw;
      if (n.look) {
        var downTarget = n.crashed ? 1 : 0;
        n.look.d = (n.look.d || 0) + (downTarget - (n.look.d || 0)) * Math.min(1, dt * 10);
      }

      var dx = n.x - s.x, dz = n.z - s.z;
      var dist = Math.hypot(dx, dz);
      if (dist > 330) { respawnNpc(n, s.x, s.z); membersDirty = true; continue; }

      // 接近大叫
      if (!n.crashed && dist < 45 && n.speed > 5 && nowMs > (n.nextScream || 0)) {
        scream(Math.min(1, 1 - dist / 45) * 0.6);
        n.nextScream = nowMs + 700 + Math.random() * 600;
      }
      // 撞上玩家：双方倒地，玩家需要连按空格站起，鱼雷留在原地滑行。
      if (!n.crashed && dist < COLLIDE_R) {
        var relSpd = Math.abs(sp0 - n.speed) + n.speed * 0.6;
        if (relSpd > 6 || dist < 2.2) {
          if (hurt(8 + relSpd * 0.8)) {
            self.__ModForce = { v: Math.max(6, relSpd) };
            knockDown();
          }
          knockNpc(n);
          dbg.playerHits++;
        }
      }

      // 交给引擎渲染：y 传 0，引擎按地形高度吸附
      // flags: 16 = 单板, 32 = 女性（假）—— 与 applySnapshot 的位定义一致
      if (b && b.applySnapshot) {
        var flags = (n.board === "snowboard" ? 16 : 0) | (n.female ? 32 : 0);
        rows.push([
          n.id, n.x, 0, n.z,
          Math.cos(n.yaw) * n.speed, 0, Math.sin(n.yaw) * n.speed,
          Math.PI - n.yaw, 0, 0, 0.72,
          flags, n.speed * 3.6, 0, "", ""
        ]);
      }
    }

    // 鱼雷之间也会相撞：同向追尾或横向挤碰都会让双方倒地，冷却后再判定，
    // 避免两个重叠的模型每帧重复触发。40 个 NPC 也只有 780 次距离检查。
    for (var ai = 0; ai < npcs.length; ai++) {
      var a = npcs[ai];
      if (!a.alive || a.hitCd > 0) continue;
      for (var bi = ai + 1; bi < npcs.length; bi++) {
        var c = npcs[bi];
        if (!c.alive || c.hitCd > 0) continue;
        var cdx = a.x - c.x, cdz = a.z - c.z;
        if (Math.abs(cdx) > 2.4 || Math.abs(cdz) > 2.4) continue;
        var cd = Math.hypot(cdx, cdz);
        if (cd >= 2.4) continue;
        var rvx = Math.cos(a.yaw) * a.speed - Math.cos(c.yaw) * c.speed;
        var rvz = Math.sin(a.yaw) * a.speed - Math.sin(c.yaw) * c.speed;
        if (Math.hypot(rvx, rvz) <= 1.2 && cd >= 1.1) continue;
        // 稍微向两侧错开，起身后不会仍叠在一起。
        var side = (a.lat || 0) <= (c.lat || 0) ? -1 : 1;
        a.lat += side * 1.2; c.lat -= side * 1.2;
        knockNpc(a, c); knockNpc(c, a);
        dbg.npcHits++;
        break;
      }
    }
    if (b && b.applySnapshot && rows.length) {
      try { b.applySnapshot(rows, ""); } catch (e) {}
    }
    if (membersDirty && b && b.setMembers) syncMembers();

    drawRadar(s.x, s.z);
  };
})();
