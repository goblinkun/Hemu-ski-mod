// Turn any bbox of real terrain into the game's HEMU_WORLD format.
// Usage: node build_world.js --lon 117.3945 --lat 40.8150 --name 金山岭 --radius 3600
const fs = require('fs');
const crypto = require('crypto');
const { mosaic, sample } = require('./dem.js');

const DEG = 111320; // metres per degree, same constant the game uses

function parseArgs() {
  const a = process.argv.slice(2), o = {};
  for (let i = 0; i < a.length; i += 2) o[a[i].replace(/^--/, '')] = a[i + 1];
  return o;
}

// bilinear sample of the mosaic in lon/lat
function elevAt(m, lon, lat) { return sample(m, lon, lat); }

async function build({ lon0, lat0, name, en, radius, elevationOrigin }) {
  const cos = Math.cos(lat0 * Math.PI / 180);
  const km = (m) => m / DEG; // degrees per metre (lat)
  const dLon = radius / (DEG * cos), dLat = radius / DEG;

  // detail: 720 cells over 2*radius metres (10 m/cell at radius=3600)
  const cellsD = 720;
  const cellsB = 640;
  const sizeB = 40000;

  const zD = 14, zB = 11;
  const mD = await mosaic(zD, lon0 - dLon * 1.08, lat0 - dLat * 1.08, lon0 + dLon * 1.08, lat0 + dLat * 1.08);
  const mB = await mosaic(zB, lon0 - sizeB / 2 / (DEG * cos), lat0 - sizeB / 2 / DEG, lon0 + sizeB / 2 / (DEG * cos), lat0 + sizeB / 2 / DEG);

  function gridOver(m, cells, size, centerX, centerZ) {
    const n = cells + 1;
    const out = new Float32Array(n * n);
    let mn = 1e9, mx = -1e9;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = centerX - size / 2 + i * (size / cells);
        const z = centerZ - size / 2 + j * (size / cells);
        const lon = lon0 + x / (DEG * cos);
        const lat = lat0 - z / DEG;
        const h = elevAt(m, lon, lat);
        out[j * n + i] = h;
        if (h < mn) mn = h;
        if (h > mx) mx = h;
      }
    }
    return { a: out, n, mn, mx };
  }

  const gD = gridOver(mD, cellsD, 2 * radius, 0, 0); // detail tile centred on the origin
  const gB = gridOver(mB, cellsB, sizeB, 0, 0);

  function encode(g) {
    const buf = Buffer.alloc(g.n * g.n * 2);
    const span = g.mx - g.mn || 1;
    for (let i = 0; i < g.a.length; i++) {
      const q = Math.max(0, Math.min(65535, Math.round((g.a[i] - g.mn) / span * 65535)));
      buf.writeUInt16LE(q, i * 2);
    }
    return buf;
  }
  const bufD = encode(gD), bufB = encode(gB);
  const shaD = crypto.createHash('sha256').update(bufD).digest('hex');
  const shaB = crypto.createHash('sha256').update(bufB).digest('hex');

  // ---- fall-line piste ----
  const heightAt = (x, z) => {
    const lon = lon0 + x / (DEG * cos), lat = lat0 - z / DEG;
    return elevAt(mD, lon, lat);
  };
  // find summit: highest point within the playable square, kept 200 m from edges
  let best = { h: -1e9, x: 0, z: 0 };
  const lim = radius - 350;
  for (let z = -lim; z < lim; z += 25) {
    for (let x = -lim; x < lim; x += 25) {
      const h = heightAt(x, z);
      if (h > best.h) best = { h, x, z };
    }
  }
  const summit = best;
  const botTarget = gD.mn + (gD.mx - gD.mn) * 0.2;
  // gradient descent to the valley
  const pts = [[summit.x, summit.z]];
  let cur = [summit.x, summit.z];
  const step = 28;
  for (let k = 0; k < 200; k++) {
    const [x, z] = cur;
    const e = 12;
    const gx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e);
    const gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
    const g = Math.hypot(gx, gz);
    if (g < 0.04) break;
    // bias slightly toward straight down-hill but keep momentum
    const nx = x - gx / g * step, nz = z - gz / g * step;
    cur = [nx, nz];
    pts.push([+nx.toFixed(1), +nz.toFixed(1)]);
    if (heightAt(nx, nz) < botTarget) break;
    if (Math.abs(nx) > lim || Math.abs(nz) > lim) break;
  }
  // resample to ~30 evenly spaced points
  const simplified = [];
  const stride = Math.max(1, Math.floor(pts.length / 30));
  for (let i = 0; i < pts.length; i += stride) simplified.push(pts[i]);
  if (simplified[simplified.length - 1] !== pts[pts.length - 1]) simplified.push(pts[pts.length - 1]);
  const top = simplified[0], bottom = simplified[simplified.length - 1];
  const topH = heightAt(top[0], top[1]), botH = heightAt(bottom[0], bottom[1]);
  const len = simplified.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - simplified[i][0], p[1] - simplified[i][1]), 0);
  const grade = (topH - botH) / len;

  const pisteId = 'jsl-main';
  const liftId = 'jsl-lift-1';
  const world = {
    world: {
      origin: { lon: +lon0.toFixed(7), lat: +lat0.toFixed(7) },
      elevationOrigin: elevationOrigin ?? Math.round(botH / 50) * 50,
      bounds: { minX: -radius, maxX: radius, minZ: -radius, maxZ: radius },
      detail: { file: 'detail-glo30.u16', size: 2 * radius, cells: cellsD, center: [0, 0], min: +gD.mn.toFixed(6), max: +gD.mx.toFixed(6), encoding: 'uint16-le', sha256: shaD },
      backdrop: { file: 'backdrop-glo30.u16', size: sizeB, cells: cellsB, center: [0, 0], min: +gB.mn.toFixed(6), max: +gB.mx.toFixed(6), encoding: 'uint16-le', sha256: shaB },
      pistes: [{
        id: pisteId, name, en: en || name, ref: 'JSL-1', refAuthority: 'generated',
        difficulty: grade > 0.42 ? 'expert' : grade > 0.3 ? 'advanced' : grade > 0.2 ? 'intermediate' : 'easy',
        points: simplified, aliases: [name], osmRef: null
      }],
      lifts: [{ id: liftId, name: '主索道', en: 'Main Gondola', type: 'gondola', points: [bottom, top], stationIds: ['jsl-st-low', 'jsl-st-top'] }],
      places: [{ id: 'base', name: '山脚服务大厅', en: 'Base Lodge', x: bottom[0], z: bottom[1], liftId, faceTo: [bottom[0], bottom[1] - 60] }],
      stations: [
        { id: 'jsl-st-low', point: bottom, lat: +(lat0 - bottom[1] / DEG).toFixed(7), lon: +(lon0 + bottom[0] / (DEG * cos)).toFixed(7), version: 1, updatedAt: new Date().toISOString(), terminals: [{ liftId, end: 'lower' }] },
        { id: 'jsl-st-top', point: top, lat: +(lat0 - top[1] / DEG).toFixed(7), lon: +(lon0 + top[0] / (DEG * cos)).toFixed(7), version: 1, updatedAt: new Date().toISOString(), terminals: [{ liftId, end: 'upper' }] }
      ],
      landmarks: [{ id: 'summit', kind: 'peak', name: name + ' 主峰', point: top, lat: +(lat0 - top[1] / DEG).toFixed(7), lon: +(lon0 + top[0] / (DEG * cos)).toFixed(7), elevation: Math.round(topH), version: 1, updatedAt: new Date().toISOString() }],
      terrainSource: {
        name: '高程 · Copernicus GLO-30 / Terrarium 瓦片 (本地生成)', nameEn: 'Elevation · local build',
        url: 'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png',
        notice: 'Elevation from SRTM/Copernicus-derived Terrarium tiles. Terrain only — pistes/lifts in this build are auto-generated from the fall line, not surveyed.'
      },
      routeSources: { osm: null, signs: null },
      guides: []
    },
    dem: { detail: bufD.toString('base64'), backdrop: bufB.toString('base64') }
  };

  const outDir = 'd:/TreaPlayGround/ski/jinshanling';
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outDir + '/detail-glo30.u16', bufD);
  fs.writeFileSync(outDir + '/backdrop-glo30.u16', bufB);
  fs.writeFileSync(outDir + '/world.json', JSON.stringify(world.world, null, 1));
  fs.writeFileSync(outDir + '/dem.json', JSON.stringify(world.dem));
  fs.writeFileSync(outDir + '/summit.json', JSON.stringify({ summit, top, bottom, topH, botH, len, grade, piste: simplified }, null, 1));
  console.log(JSON.stringify({
    summitElev: Math.round(summit.h), summitXZ: summit, topElev: Math.round(topH), botElev: Math.round(botH),
    pisteMeters: Math.round(len), grade: +grade.toFixed(3), points: simplified.length,
    detail: { min: +gD.mn.toFixed(1), max: +gD.mx.toFixed(1), bytes: bufD.length },
    backdrop: { min: +gB.mn.toFixed(1), max: +gB.mx.toFixed(1), bytes: bufB.length }
  }, null, 1));
  return world;
}

if (require.main === module) {
  const o = parseArgs();
  build({
    lon0: +(o.lon || 117.3945), lat0: +(o.lat || 40.8150),
    name: o.name || '金山岭测试道', en: o.en || 'Test Run', radius: +(o.radius || 3600),
    elevationOrigin: o.origin ? +o.origin : undefined
  }).catch(e => { console.error(e); process.exit(1); });
}
module.exports = { build };
