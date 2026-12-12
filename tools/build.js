// Build a modded, runnable local copy of the ski game from deobfuscated sources.
// Usage: node tools/build.js <resortDir> [--port N]
//   <resortDir> : existing dir under ski/ that contains world.json + dem.json
//                 (e.g. wanlong / jinshanling). Defaults to "wanlong".
// It copies game/ assets, then OVERWRITES resort.js / home.js / index.html
// with deobfuscated + patched versions and drops in mod/ (real mode etc.).
const fs = require('fs');
const path = require('path');

const ROOT = 'd:/TreaPlayGround/ski';
const NAME = process.argv[2] || 'wanlong';
const SRC = ROOT + '/game';
const DEOB = ROOT + '/deob';
const OUT = ROOT + '/' + NAME;
fs.mkdirSync(OUT, { recursive: true });

function once(src, oldStr, newStr, label) {
  const n = src.split(oldStr).length - 1;
  if (n !== 1) {
    throw new Error(`[patch ${label}] expected exactly 1 match, found ${n}`);
  }
  return src.replace(oldStr, newStr);
}

// ---------- 1. copy all game assets (originals) ----------
function walk(dir, rel = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { fs.mkdirSync(path.join(OUT, r), { recursive: true }); walk(p, r); }
    else fs.copyFileSync(p, path.join(OUT, r));
  }
}
walk(SRC);

// keep the resort's own world/dem (game/ has none of these)
const world = fs.readFileSync(path.join(OUT, 'world.json'), 'utf8');
const dem = fs.readFileSync(path.join(OUT, 'dem.json'), 'utf8');

// ---------- 2. patch index.html ----------
let html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
// drop the "escape the iframe" redirect
html = html.replace(/<script>if\(window\.self===window\.top\)\{[^<]*<\/script>/g, '');
// drop the bilibili platform sdk
html = html.replace(/<script defer src="https:\/\/s1\.hdslb\.com\/bfs\/seed\/toy\/app\/sdk\/toy-sdk\.js"><\/script>/g, '');
// 本地版去掉雪票/作品墙：保留隐藏的按钮 DOM 供 integration.js 引用，但永不显示；
// 整个雪票面板不再输出。
html = once(html,
  '<button id="game-hub" class="home-icon"',
  '<button id="game-hub" class="home-icon" style="display:none!important"',
  'HTML hide gift entry');
const giftStart = html.indexOf('  <section id="game-hub-sheet"');
const giftEnd = html.indexOf('  <div id="fatal"', giftStart);
if (giftStart < 0 || giftEnd < 0) throw new Error('[patch HTML gift panel] markers not found');
html = html.slice(0, giftStart) + html.slice(giftEnd);
// unlock stub BEFORE home.js (home.js defines HemuToyAccess and reads XHS)
const unlockStub = '<script>self.XHS=self.XHS||{};self.XHS.unlocked=true;self.XHS.layout=function(){};</script>';
html = html.replace('<script src="./home.js"></script>', unlockStub + '<script src="./home.js"></script>');
// mod loader BEFORE resort.js (defines self.__ModTick / UI read by engine every frame)
html = html.replace('<script src="./resort.js"></script>', '<link rel="stylesheet" href="./mod/mod.css"><script src="./mod/mod.js"></script><script src="./resort.js"></script>');
// 一起滑：把联机服务地址指向本地 WebSocket（toy-ski.js 读取 localStorage > 内置配置）
// 必须放在 toy-ski.js 之前，否则首屏 fetchSummary 会先打到官方服务器。
const mpUrl = '<script>try{localStorage.setItem("hemu-toy.ski-server-url.v1",(location.protocol==="https:"?"wss:":"ws:")+"//"+(location.hostname||"127.0.0.1")+":4331");}catch(e){}</script>';
html = html.replace('<script defer src="./toy-ski.js"></script>', mpUrl + '<script defer src="./toy-ski.js"></script>');
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// ---------- 3. patch + write resort.js (engine) ----------
let resort = fs.readFileSync(path.join(DEOB, 'resort.deob.js'), 'utf8');

// R1: unlock every piste regardless of requiresUnlock / like/fav/coin gating
resort = once(resort,
  '        return !_0x2d5602.requiresUnlock || typeof self !== "undefined" && self.XHS?.unlocked === true;',
  '        return true; // MOD: unlock all pistes',
  'R1 unlock');

// R2: per-frame player hook -> expose state to mod.js + let mod force a crash
const hook = `        try {
          if (self.__ModTick) {
            self.__ModTick({ x: _0x3e7933[0], y: _0x3e7933[1], z: _0x3e7933[2], vx: _0x263dae[0], vz: _0x263dae[2], speed: _0x5aa7f9, crash: _0x9f0220.crash, mode: _0x49e7be.mode });
          }
          if (self.__ModForce) {
            _0x9f0220.crash = Math.max(_0x9f0220.crash, 0.9);
            _0x9f0220.leanV += (Math.random() - 0.5) * 6;
            try { _0x14c654.events.push({ type: "crash", v: self.__ModForce.v || 8, x: _0x3e7933[0], z: _0x3e7933[2], h: _0x3e7933[1], r: 1 }); } catch (_e) {}
            self.__ModForce = null;
          }
          // 倒地期间由 mod 保持 crash，让角色继续滑行减速；禁止原来的侧倾打转。
          const _0xmodDown = self.__ModDown;
          if (_0xmodDown && _0xmodDown.k > 0.001) {
            _0x9f0220.crash = Math.max(_0x9f0220.crash, 0.9 * _0xmodDown.k);
            _0x9f0220.lean = 0;
            _0x9f0220.leanV = 0;
          }
        } catch (_e) {}`;
resort = once(resort,
  '        _0x9f0220.brush = Math.max(0, _0x9f0220.brush - _0x4046e4 * 3);\n        _0x9f0220.crash = Math.max(0, _0x9f0220.crash - _0x4046e4);',
  '        _0x9f0220.brush = Math.max(0, _0x9f0220.brush - _0x4046e4 * 3);\n        _0x9f0220.crash = Math.max(0, _0x9f0220.crash - _0x4046e4);\n' + hook,
  'R2 player hook');

// R3: expose the game controller so mod.js can end the run (game over) / restart.
// NOTE: window.Director is set only inside `if (_0x20f664.on)` (Bilibili platform
// only), so __Ski must be assigned OUTSIDE that block to work in a local build.
resort = once(resort,
  '    if (_0x20f664.on) {\n      window.Director = _0x20f664;\n    }',
  '    if (_0x20f664.on) {\n      window.Director = _0x20f664;\n    }\n    try { window.__Ski = _0x26d750; window.__Trees = _0x11f37e; } catch (_e) {}',
  'R3 expose controller + world');

// R4: expose camera project() + terrain height() for 鱼雷 marker projection
resort = once(resort,
  '        const _0x946f15 = _0x4d867b(_0x6cdca, _0x554eb3.height, _0xdba241, _0x554eb3.data.bounds);',
  '        const _0x946f15 = _0x4d867b(_0x6cdca, _0x554eb3.height, _0xdba241, _0x554eb3.data.bounds);\n        try { self.__project = (_x, _y, _z) => _0x946f15.project([_x, _y, _z]); self.__height = (_x, _z) => _0x554eb3.height(_x, _z); } catch (_e) {}',
  'R4 expose project/height');

// R5: 无条件暴露多人桥（雪友渲染 API）。原版只在 platform==="toy" 时才挂到
// self.HemuMultiBridge，本地构建没有该标记，导致 mod.js 拿不到 applySnapshot。
resort = once(resort,
  '        self.HemuMultiBridge = _0x2970f8;\n      }',
  '        self.HemuMultiBridge = _0x2970f8;\n      }\n      if (typeof self !== "undefined") { try { self.HemuMultiBridge = _0x2970f8; } catch (_e) {} }',
  'R5 expose peer bridge');

// R6: 雪友（鱼雷）随机外观 —— 上衣/裤子/头盔各自随机色相 + 体型缩放。
// 引擎的雪人模型只有一份烘焙好的配色（`_0x357faf` 里的 `_0x53ca7a`），衣服颜色写死在
// fragment shader 常量里，peer 的 colorIdx 只用于 UI 小地图。这里借远端渲染时闲置的
// uniform 传配色：
//   M.p.xyz -> 上衣 / 裤子 / 头盔 的色相（本地玩家的 M.p 是袖口褶皱，远端本来就是 0）
//   M.s.w   -> 1 表示「这是远端雪友」，开启上面的配色；本地玩家为 0，画面行为不变
// 体型缩放直接乘在 poseRemote 的基向量上（与引擎自己的做法一致，见 26935 行）。

// R6a: shader 里加一个「保留明度、换色相」的取色函数
resort = once(resort,
  '${_0x4d74fb}\nfn frag(v: VOut) -> FOut {\n  var o: FOut;\n  var id: f32 = floor(v.mat.x + 0.5);',
  '${_0x4d74fb}\n' +
  '// MOD: 远端雪友的配色 —— 取原色的明度当亮度，套上给定色相\n' +
  'fn riderTint(c: vec3f, h: f32, s: f32) -> vec3f {\n' +
  '  let l: f32 = dot(c, vec3f(0.2990, 0.5870, 0.1140));\n' +
  '  let k: f32 = h * 6.28318530718;\n' +
  '  let t: vec3f = vec3f(cos(k), cos(k - 2.09439510239), cos(k - 4.18879020479)) * 0.5 + vec3f(0.5);\n' +
  '  let v: f32 = clamp(sqrt(max(l, 0.0)) * 0.78 + 0.06, 0.10, 0.88);\n' +
  '  return mix(vec3f(v), t * v * 1.75, s);\n' +
  '}\n' +
  'fn frag(v: VOut) -> FOut {\n  var o: FOut;\n  var id: f32 = floor(v.mat.x + 0.5);',
  'R6a rider tint fn');

// R6b: 远端标记 + 上衣（shellColor 会带到袖子和马甲上）
resort = once(resort,
  '  let christmas: f32 = M.s.z;\n  let shellColor: vec3f = mix(${_0xe1c8a2(_0x7a09db.jacket.alb)}, ${_0xe1c8a2(_0x7a09db.femaleShell.alb)}, woman);',
  '  let christmas: f32 = M.s.z;\n' +
  '  let rem: f32 = M.s.w; // MOD: 1 = 远端雪友\n' +
  '  let fld: vec4f = select(M.p, vec4f(0.0, 0.0, 0.0, 0.0), rem > 0.5);\n' +
  '  var shellColor: vec3f = mix(${_0xe1c8a2(_0x7a09db.jacket.alb)}, ${_0xe1c8a2(_0x7a09db.femaleShell.alb)}, woman);\n' +
  '  if (rem > 0.5) { shellColor = riderTint(shellColor, M.p.x, 0.76); }',
  'R6b jacket tint');

// R6c: 裤子
resort = once(resort,
  '    alb = mix(${_0xe1c8a2(_0x7a09db.riderPants.alb)}, ${_0xe1c8a2(_0x7a09db.femalePants.alb)}, woman);',
  '    alb = mix(${_0xe1c8a2(_0x7a09db.riderPants.alb)}, ${_0xe1c8a2(_0x7a09db.femalePants.alb)}, woman);\n' +
  '    if (rem > 0.5) { alb = riderTint(alb, M.p.y, 0.88); }',
  'R6c pants tint');

// R6d: 头盔
resort = once(resort,
  '    alb = ${_0xe1c8a2(_0x7a09db.riderHelmet.alb)};',
  '    alb = ${_0xe1c8a2(_0x7a09db.riderHelmet.alb)};\n' +
  '    if (rem > 0.5) { alb = riderTint(alb, M.p.z, 0.84); }',
  'R6d helmet tint');

// R6e/R6f: 褶皱参数改读 fld（远端的 M.p 已经变成配色，不能再当褶皱用）
resort = once(resort,
  'let elb: f32 = mix(M.p.x, M.p.y, sideR);',
  'let elb: f32 = mix(fld.x, fld.y, sideR);',
  'R6e sleeve fold');
resort = once(resort,
  'let kne: f32 = mix(M.p.z, M.p.w, sideR);',
  'let kne: f32 = mix(fld.z, fld.w, sideR);',
  'R6f knee fold');

// R6g/R6h: peer 记录接受并保存 look（成员更新 + 首次创建）
resort = once(resort,
  '            if (typeof _0x5576ac.female == "boolean") {\n              _0x40f84.female = _0x5576ac.female;\n            }',
  '            if (typeof _0x5576ac.female == "boolean") {\n              _0x40f84.female = _0x5576ac.female;\n            }\n            if (_0x5576ac.look) {\n              _0x40f84.look = _0x5576ac.look;\n            }',
  'R6g peer look update');
resort = once(resort,
  '            female: !!_0x5576ac?.female,',
  '            female: !!_0x5576ac?.female,\n            look: _0x5576ac?.look || null,',
  'R6h peer look init');

// R6i: 每帧摆姿势时把 look 交给渲染层
resort = once(resort,
  '            christmas: _0x303cf1.christmas,\n            speed: _0x303cf1.spd / 3.6\n          }, _0x1b95c1)) {',
  '            christmas: _0x303cf1.christmas,\n            speed: _0x303cf1.spd / 3.6,\n            look: _0x303cf1.look,\n            scale: _0x303cf1.look && +_0x303cf1.look.s > 0 ? +_0x303cf1.look.s : 1\n          }, _0x1b95c1)) {',
  'R6i pass look to pose');

// R6j: 体型缩放（乘在基向量上，等于以落脚点为中心整体缩放）
resort = once(resort,
  '        const _0x4908e1 = _0x51c3ea.fromBasis(_0x2313c2, _0x413550, _0x14fa9d, [_0x5288d6.pos[0] - _0x9eff3b[0], _0x5288d6.pos[1] - _0x9eff3b[1], _0x5288d6.pos[2] - _0x9eff3b[2]]);',
  '        const _0xmodK = _0x31eebd && +_0x31eebd.scale > 0 ? +_0x31eebd.scale : 1;\n' +
  '        const _0xmodD = _0x3d0969(+_0x31eebd?.look?.d || 0, 0, 1);\n' +
  '        const _0xmodC = Math.cos(_0xmodD * 1.42), _0xmodS = Math.sin(_0xmodD * 1.42);\n' +
  '        const _0xmodY = _0x462b44.mul(_0x462b44.add(_0x462b44.mul(_0x413550, _0xmodC), _0x462b44.mul(_0x14fa9d, _0xmodS)), _0xmodK);\n' +
  '        const _0xmodZ = _0x462b44.mul(_0x462b44.add(_0x462b44.mul(_0x413550, -_0xmodS), _0x462b44.mul(_0x14fa9d, _0xmodC)), _0xmodK);\n' +
  '        const _0x4908e1 = _0x51c3ea.fromBasis(_0x462b44.mul(_0x2313c2, _0xmodK), _0xmodY, _0xmodZ, [_0x5288d6.pos[0] - _0x9eff3b[0] + _0x413550[0] * 0.24 * _0xmodD, _0x5288d6.pos[1] - _0x9eff3b[1] + _0x413550[1] * 0.24 * _0xmodD, _0x5288d6.pos[2] - _0x9eff3b[2] + _0x413550[2] * 0.24 * _0xmodD]);',
  'R6j pose scale + prone');

// R6m: 倒地的雪友收腿，不做站立滑行姿势
resort = once(resort,
  '          _0x2ad025.crouch = _0x303cf1.crouch;',
  '          _0x2ad025.crouch = _0x303cf1.look?.d > 0.01 ? 0.82 : _0x303cf1.crouch;',
  'R6m prone peer crouch');

// R6k: 把 look 存到渲染槽上，供 drawRemote 用
resort = once(resort,
  '        _0x6200e.christmas = !!_0x31eebd?.christmas;',
  '        _0x6200e.christmas = !!_0x31eebd?.christmas;\n        _0x6200e.look = _0x31eebd?.look || null;',
  'R6k slot look');

// R6l: drawRemote 把色相塞进 uniform（p.xyz），并打开远端配色开关（s.w）
resort = once(resort,
  '        _0x57b62c[2] = _0x5512f8.christmas ? 1 : 0;\n        _0x57b62c[3] = 0;',
  '        _0x57b62c[2] = _0x5512f8.christmas ? 1 : 0;\n' +
  '        const _0xmodLook = _0x5512f8.look; // MOD: 远端配色\n' +
  '        _0x57b62c[3] = _0xmodLook ? 1 : 0;\n' +
  '        _0x5a4bb1[0] = _0xmodLook ? +_0xmodLook.j || 0 : 0;\n' +
  '        _0x5a4bb1[1] = _0xmodLook ? +_0xmodLook.p || 0 : 0;\n' +
  '        _0x5a4bb1[2] = _0xmodLook ? +_0xmodLook.h || 0 : 0;\n' +
  '        _0x5a4bb1[3] = 0;',
  'R6l remote uniform hues');

// R7a: 倒地时收起四肢、不再做原来的「双手上举来回转」叠加动作。
resort = once(resort,
  '        if (_0x2d2cac > 0.001) {\n          const _0x54fc33 = Math.sin(_0x2d2cac * 22) * _0x2d2cac;\n          _0x35813a.armL[1] += _0x2d2cac * 0.18 + _0x54fc33 * 0.05;\n          _0x35813a.armR[1] += _0x2d2cac * 0.18 - _0x54fc33 * 0.05;\n          _0x35813a.sep += _0x54fc33 * 0.25;\n        }',
  '        const _0xmodProne = _0x3d0969(self.__ModDown?.k || 0, 0, 1);\n' +
  '        if (_0xmodProne > 0.001) {\n' +
  '          _0x35813a.crouch = _0x557a11(_0x35813a.crouch, 0.86, _0xmodProne);\n' +
  '          _0x35813a.lean *= 1 - _0xmodProne;\n' +
  '          _0x35813a.swing *= 1 - _0xmodProne;\n' +
  '          _0x35813a.tilt *= 1 - _0xmodProne;\n' +
  '          _0x35813a.armL[0] = _0x557a11(_0x35813a.armL[0], -0.12, _0xmodProne);\n' +
  '          _0x35813a.armR[0] = _0x557a11(_0x35813a.armR[0], 0.12, _0xmodProne);\n' +
  '          _0x35813a.armL[1] = _0x557a11(_0x35813a.armL[1], -0.22, _0xmodProne);\n' +
  '          _0x35813a.armR[1] = _0x557a11(_0x35813a.armR[1], -0.22, _0xmodProne);\n' +
  '        } else if (_0x2d2cac > 0.001) {\n' +
  '          const _0x54fc33 = Math.sin(_0x2d2cac * 22) * _0x2d2cac;\n' +
  '          _0x35813a.armL[1] += _0x2d2cac * 0.18 + _0x54fc33 * 0.05;\n' +
  '          _0x35813a.armR[1] += _0x2d2cac * 0.18 - _0x54fc33 * 0.05;\n' +
  '          _0x35813a.sep += _0x54fc33 * 0.25;\n' +
  '        }',
  'R7a prone player pose');

// R7b: 把整个人绕身体横轴放倒，头朝前进方向、胸口朝雪面；稍微抬高避免穿进雪里。
resort = once(resort,
  '        const _0x5f3ce2 = _0x51c3ea.fromBasis(_0x33803d, _0x3cdbc7, _0x3bbe54, [_0x222cb8.pos[0] - _0x3367f7[0], _0x222cb8.pos[1] - _0x3367f7[1], _0x222cb8.pos[2] - _0x3367f7[2]]);',
  '        const _0xmodDownK = _0x3d0969(self.__ModDown?.k || 0, 0, 1);\n' +
  '        const _0xmodC = Math.cos(_0xmodDownK * 1.42), _0xmodS = Math.sin(_0xmodDownK * 1.42);\n' +
  '        const _0xmodY = _0x462b44.add(_0x462b44.mul(_0x3cdbc7, _0xmodC), _0x462b44.mul(_0x3bbe54, _0xmodS));\n' +
  '        const _0xmodZ = _0x462b44.add(_0x462b44.mul(_0x3cdbc7, -_0xmodS), _0x462b44.mul(_0x3bbe54, _0xmodC));\n' +
  '        const _0x5f3ce2 = _0x51c3ea.fromBasis(_0x33803d, _0xmodY, _0xmodZ, [_0x222cb8.pos[0] - _0x3367f7[0] + _0x3cdbc7[0] * 0.24 * _0xmodDownK, _0x222cb8.pos[1] - _0x3367f7[1] + _0x3cdbc7[1] * 0.24 * _0xmodDownK, _0x222cb8.pos[2] - _0x3367f7[2] + _0x3cdbc7[2] * 0.24 * _0xmodDownK]);',
  'R7b prone player root');

// R7c: 倒地/起身过程中屏蔽转向、跳跃、加速；空格只用于 mod 的连按蓄力。
resort = once(resort,
  '      _0x41066a.update(_0x4fa697);',
  '      _0x41066a.update(_0x4fa697);\n' +
  '      if (self.__ModDown && (self.__ModDown.active || self.__ModDown.k > 0.01)) {\n' +
  '        _0x41066a.u = 0;\n' +
  '        _0x41066a.jump = false;\n' +
  '        _0x41066a.tuck = false;\n' +
  '        _0x41066a.faT = 0;\n' +
  '        _0x41066a.brake = false;\n' +
  '      }',
  'R7c lock controls while down');

fs.writeFileSync(path.join(OUT, 'resort.js'),
  'self.HEMU_WORLD = {"world":' + world + ',"dem":' + dem + '};\n' +
  // 引擎 init 完会 delete self.HEMU_WORLD；mod.js 需要雪道中心线来刷鱼雷，
  // 所以在删除前先留一份引用。
  'try { self.__ModWorld = self.HEMU_WORLD; } catch (_e) {}\n' + resort);
console.log('resort.js (patched deob) written');

// ---------- 4. patch + write home.js (store / menu) ----------
let home = fs.readFileSync(path.join(DEOB, 'home.deob.js'), 'utf8');
// H1: HemuToyAccess.has() -> always true (unlocks gear, riders, backcountry, jump park)
home = once(home,
  '    const _0x393698 = _0x1d7c7b => !_0x1d7c7b || _0x54305e?.has(_0x1d7c7b) === !0;',
  '    const _0x393698 = _0x1d7c7b => true; // MOD: unlock all gear / riders / trails',
  'H1 home has()');
fs.writeFileSync(path.join(OUT, 'home.js'), home);
console.log('home.js (patched) written');

// ---------- 5. copy mod assets ----------
fs.mkdirSync(path.join(OUT, 'mod'), { recursive: true });
for (const f of fs.readdirSync(ROOT + '/mod')) {
  fs.copyFileSync(ROOT + '/mod/' + f, path.join(OUT, 'mod', f));
}
console.log('mod/ copied');
console.log('DONE ->', OUT);
