// Tiny static server for the local ski game + local multiplayer.
//   node tools/server.js [--dir wanlong] [--port 8850] [--mp-port 4331] [--open]
// Features:
//   - kills any process already bound to --port before starting (clean start)
//   - writes a PID file next to the served dir: <dir>/server.pid
//   - POST/GET /__shutdown terminates this server (used by the in-app 退出 button)
//   - also serves the local 一起滑 WebSocket multiplayer on --mp-port
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { startSkiServer } = require('./ski-multiplayer');

const args = process.argv.slice(2);
let dir = 'wanlong', port = 8850, open = false, mpPort = 4331;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir') dir = args[++i];
  else if (args[i] === '--port') port = +args[++i];
  else if (args[i] === '--mp-port') mpPort = +args[++i];
  else if (args[i] === '--open') open = true;
}
const ROOT = path.resolve(__dirname, '..');
const SERVE = path.join(ROOT, dir);
const PID_FILE = path.join(SERVE, 'server.pid');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.u16': 'application/octet-stream', '.woff': 'font/woff', '.woff2': 'font/woff2'
};

// 只清理「上次由本脚本启动」的进程（读 pid 文件并确认仍存活），
// 不再按端口盲杀，避免误伤用户自己的其他任务。
function stopOwnPrevious() {
  if (!fs.existsSync(PID_FILE)) return;
  let old = NaN;
  try { old = parseInt(fs.readFileSync(PID_FILE, 'utf8'), 10); } catch (e) {}
  if (old && old !== process.pid) {
    try {
      process.kill(old, 0);   // 存活才动手
      process.kill(old);
      console.log(`stopped previous instance (pid ${old})`);
    } catch (e) { /* 已退出 */ }
  }
  try { fs.unlinkSync(PID_FILE); } catch (e) {}
}

function portBusy(p) {
  try {
    const out = execSync(
      `powershell -NoProfile -Command "(Get-NetTCPConnection -LocalPort ${p} -State Listen -ErrorAction SilentlyContinue | Measure-Object).Count"`,
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
    return parseInt(String(out).trim(), 10) > 0;
  } catch (e) { return false; }
}

stopOwnPrevious();
const busy = [port, mpPort].filter(p => p > 0 && portBusy(p));
if (busy.length) {
  console.error(`端口 ${busy.join(' / ')} 已被其他程序占用，为避免误杀已中止启动。`);
  console.error('请先关闭占用者，或用 --port / --mp-port 换一个端口。');
  process.exit(1);
}
try { fs.writeFileSync(PID_FILE, String(process.pid)); } catch (e) {}

// 本地联机服务（一起滑）：与静态服务同进程启停
let mp = null;
if (mpPort > 0) {
  try {
    mp = startSkiServer({ port: mpPort, host: '0.0.0.0', log: (m) => console.log(m) });
  } catch (e) {
    console.error('multiplayer server failed:', e.message);
  }
}

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  try { fs.unlinkSync(PID_FILE); } catch (e) {}
  // 兜底：无论子服务是否干净关闭，1.5s 内一定退出，不留残留进程
  const guard = setTimeout(() => process.exit(0), 1500);
  if (guard.unref) guard.unref();
  const done = () => process.exit(0);
  if (mp) mp.close().then(done).catch(done);
  else done();
}

const server = http.createServer((req, res) => {
  if (req.url === '/__shutdown') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('shutting down');
    setTimeout(shutdown, 120);
    return;
  }
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.join(SERVE, urlPath);
  if (!file.startsWith(SERVE)) { res.writeHead(403); res.end('forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`serving ${dir} on http://127.0.0.1:${port}  (pid ${process.pid})`);
  console.log(`local 一起滑 multiplayer: ws://127.0.0.1:${mpPort}/hemu`);
  if (open) {
    const { exec } = require('child_process');
    exec(`cmd /c start "" "http://127.0.0.1:${port}"`);
  }
});
