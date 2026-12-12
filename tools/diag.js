const { mosaic, sample } = require('./dem.js');
(async () => {
  const lon0 = 117.3945, lat0 = 40.8150, R = 3600, DEG = 111320, cos = Math.cos(lat0 * Math.PI / 180);
  const dLon = R / (DEG * cos), dLat = R / DEG;
  const m = await mosaic(14, lon0 - dLon * 1.05, lat0 - dLat * 1.05, lon0 + dLon * 1.05, lat0 + dLat * 1.05);
  console.log('mosaic', m.w, m.h, 'z', m.z, 'lon', m.lonW.toFixed(4), m.lonE.toFixed(4), 'lat', m.latS.toFixed(4), m.latN.toFixed(4));
  // histogram + where the min is
  let mn = 1e9, mx = -1e9, mnAt = null, mxAt = null;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = m.grid[y * m.w + x];
    if (v < mn) { mn = v; mnAt = [x, y]; }
    if (v > mx) { mx = v; mxAt = [x, y]; }
  }
  console.log('min', mn.toFixed(0), mnAt, 'max', mx.toFixed(0), mxAt);
  // grid corners in lon/lat
  console.log('grid x range', -R, R, 'z range', -2100, 5100);
  for (const [x, z] of [[-3300, -2100], [3900, -2100], [-3300, 5100], [3900, 5100], [0, 1500]]) {
    const lon = lon0 + x / (DEG * cos), lat = lat0 - z / DEG;
    console.log(x, z, '->', lon.toFixed(4), lat.toFixed(4), sample(m, lon, lat).toFixed(0) + 'm');
  }
  // best peak inside bounds with a 400m+ drop in 2500m
  let best = null;
  for (let z = -1900; z <= 4800; z += 40) for (let x = -3100; x <= 3700; x += 40) {
    const lon = lon0 + x / (DEG * cos), lat = lat0 - z / DEG;
    const h = sample(m, lon, lat);
    if (!best || h > best.h) best = { x, z, h };
  }
  console.log('highest inside bounds', best);
})();
