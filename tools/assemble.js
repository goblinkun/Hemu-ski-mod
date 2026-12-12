// Assemble a runnable local copy of the game with our own HEMU_WORLD.
const fs = require('fs');
const path = require('path');

const SRC = 'd:/TreaPlayGround/ski/game';
const OUT = 'd:/TreaPlayGround/ski/' + (process.argv[2] || 'jinshanling');
fs.mkdirSync(OUT, { recursive: true });

// 1. copy every asset
function walk(dir, rel = '') {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name), r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { fs.mkdirSync(path.join(OUT, r), { recursive: true }); walk(p, r); }
    else if (!/\.(u16|png)$/.test(e.name) || rel === '') fs.copyFileSync(p, path.join(OUT, r));
  }
}
walk(SRC);

// 2. patch index.html: drop the "escape the iframe" redirect and the platform SDK
let html = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
html = html.replace(/<script>if\(window\.self===window\.top\)\{[^<]*<\/script>/g, '');
html = html.replace(/<script defer src="https:\/\/s1\.hdslb\.com\/bfs\/seed\/toy\/app\/sdk\/toy-sdk\.js"><\/script>/g, '');
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// 3. rebuild resort.js with our world
const raw = fs.readFileSync(path.join(SRC, 'resort.js'), 'utf8');
const codeAt = raw.indexOf('function _0x44db');
const code = raw.slice(codeAt);
const world = fs.readFileSync(path.join(OUT, 'world.json'), 'utf8');
const dem = fs.readFileSync(path.join(OUT, 'dem.json'), 'utf8');
fs.writeFileSync(path.join(OUT, 'resort.js'), 'self.HEMU_WORLD = {"world":' + world + ',"dem":' + dem + '};\n' + code);

const st = fs.statSync(path.join(OUT, 'resort.js'));
console.log('resort.js written', (st.size / 1048576).toFixed(2), 'MB');
