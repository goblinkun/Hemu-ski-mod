const fs = require('fs');
const { mosaic, sample, hillshadePNG, x2lon, y2lat, lat2y, lon2x, TILE } = require('./dem.js');

(async () => {
  const W = 117.33, E = 117.46, S = 40.775, N = 40.865;
  const m = await mosaic(13, W, S, E, N);
  console.log(`mosaic ${m.w}x${m.h} z=${m.z} lon ${m.lonW.toFixed(4)}..${m.lonE.toFixed(4)} lat ${m.latS.toFixed(4)}..${m.latN.toFixed(4)}`);
  let mn = 1e9, mx = -1e9, mnAt = null, mxAt = null;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = m.grid[y * m.w + x];
    if (v < mn) { mn = v; mnAt = [x, y]; }
    if (v > mx) { mx = v; mxAt = [x, y]; }
  }
  const toLL = ([x, y]) => [x2lon(m.x0 + x / TILE, m.z), y2lat(m.y0 + y / TILE, m.z)];
  console.log('min', mn.toFixed(0), toLL(mnAt).map(v => v.toFixed(5)).join(','));
  console.log('max', mx.toFixed(0), toLL(mxAt).map(v => v.toFixed(5)).join(','));
  const marks = [
    { lon: 117.3945, lat: 40.82569, name: '东营子村' },
  ];
  const hs = hillshadePNG(m, 1, marks);
  fs.writeFileSync('d:/TreaPlayGround/ski/probe_jsl.png', hs.png);
  console.log('wrote probe_jsl.png', m.w, 'x', m.h);
  // elevation at a few probes
  for (const [lon, lat, n] of [[117.3945, 40.82569, '东营子村'], [117.40, 40.81, 'valley-s'], [117.395, 40.80, 'valley-ss'], [117.41, 40.84, 'north']]) {
    console.log(n, sample(m, lon, lat).toFixed(0) + ' m');
  }
})();
