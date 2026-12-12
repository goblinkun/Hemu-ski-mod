// Build a playable HEMU_WORLD from RidgeTide GeoJSON (real piste/lift centre-lines) + real DEM.
// node build_from_geojson.js --src ../ridgetide --out wanlong --name 万龙 --origin 1650
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { mosaic, sample } = require('./dem.js');

const DEG = 111320;
const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];

const SRC = path.resolve(args.src || 'd:/TreaPlayGround/ski/ridgetide');
const OUT = path.resolve('d:/TreaPlayGround/ski/' + (args.out || 'wanlong'));
const RADIUS = +(args.radius || 3600);
const CELLS_D = 720, CELLS_B = 640, SIZE_B = 40000;

const read = f => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
const pistesG = read(args.pistes || 'pistes_wl.geojson');
const liftsG = read(args.lifts || 'lifts_wl.geojson');
const stationsG = read(args.stations || 'stations.geojson');
const poiG = read(args.poi || 'poi.geojson');

// ---- centre of everything ----
let bb = [1e9, 1e9, -1e9, -1e9];
const walk = c => {
  if (typeof c[0] === 'number') { bb[0] = Math.min(bb[0], c[0]); bb[2] = Math.max(bb[2], c[0]); bb[1] = Math.min(bb[1], c[1]); bb[3] = Math.max(bb[3], c[1]); }
  else c.forEach(walk);
};
[...pistesG.features, ...liftsG.features].forEach(f => f.geometry && walk(f.geometry.coordinates));
const lon0 = +((bb[0] + bb[2]) / 2).toFixed(7), lat0 = +((bb[1] + bb[3]) / 2).toFixed(7);
const cos = Math.cos(lat0 * Math.PI / 180);
console.log(`centre ${lon0},${lat0}  extent ${((bb[2] - bb[0]) * DEG * cos / 1000).toFixed(2)} x ${((bb[3] - bb[1]) * DEG / 1000).toFixed(2)} km`);

// ---- project lon/lat -> game x/z  (x east, z south) ----
const P = ([lon, lat]) => [
  +((lon - lon0) * DEG * cos).toFixed(1),
  +(-(lat - lat0) * DEG).toFixed(1)
];

(async () => {
  const dLon = RADIUS / (DEG * cos), dLat = RADIUS / DEG;
  const mD = await mosaic(14, lon0 - dLon * 1.08, lat0 - dLat * 1.08, lon0 + dLon * 1.08, lat0 + dLat * 1.08);
  const mL = await mosaic(14, lon0 - dLon * 1.08, lat0 - dLat * 1.08, lon0 + dLon * 1.08, lat0 + dLat * 1.08); // same tile set, kept for clarity
  const mB = await mosaic(11, lon0 - SIZE_B / 2 / (DEG * cos), lat0 - SIZE_B / 2 / DEG, lon0 + SIZE_B / 2 / (DEG * cos), lat0 + SIZE_B / 2 / DEG);

  function grid(m, cells, size) {
    const n = cells + 1, out = new Float32Array(n * n);
    let mn = 1e9, mx = -1e9;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = -size / 2 + i * (size / cells), z = -size / 2 + j * (size / cells);
      const h = sample(m, lon0 + x / (DEG * cos), lat0 - z / DEG);
      out[j * n + i] = h; if (h < mn) mn = h; if (h > mx) mx = h;
    }
    return { a: out, n, mn, mx };
  }
  const gD = grid(mD, CELLS_D, 2 * RADIUS);
  const gB = grid(mB, CELLS_B, SIZE_B);
  const enc = g => {
    const buf = Buffer.alloc(g.n * g.n * 2), span = g.mx - g.mn || 1;
    for (let i = 0; i < g.a.length; i++)
      buf.writeUInt16LE(Math.max(0, Math.min(65535, Math.round((g.a[i] - g.mn) / span * 65535))), i * 2);
    return buf;
  };
  const bufD = enc(gD), bufB = enc(gB);
  const hAt = (x, z) => sample(mD, lon0 + x / (DEG * cos), lat0 - z / DEG);

  const DIFF = { easy: 'easy', novice: 'easy', intermediate: 'intermediate', advanced: 'advanced', expert: 'expert' };
  const LIFT = { gondola: 'gondola', chair_lift: 'chair_lift', magic_carpet: 'magic_carpet' };

  // ---- stations indexed by lift name ----
  const stByLift = {};
  for (const f of stationsG.features) {
    const p = f.properties, xy = P(f.geometry.coordinates);
    (stByLift[p.lift] = stByLift[p.lift] || {})[p.role] = { ...p, xy, lonlat: f.geometry.coordinates };
  }

  // ---- lifts ----
  const lifts = [];
  const stations = [];
  let liftIdx = 0;
  for (const f of liftsG.features) {
    liftIdx++;
    const p = f.properties;
    const name = (p.name || '').trim() || `${liftIdx}号索道`;
    const ends = f.geometry.coordinates.map(P);
    const ordered = ends.slice().sort((a, b) => hAt(a[0], a[1]) - hAt(b[0], b[1])); // bottom first
    const id = 'wl-' + (p.lid || 'L' + liftIdx);
    const st = stByLift[p.name] || stByLift[name] || {};
    const lows = [...(st.bottom ? [st.bottom] : []), ...(st.top ? [st.top] : [])];
    const stationIds = [];
    if (st.bottom) {
      const sid = 'wl-st-' + (p.lid || liftIdx) + '-low';
      stations.push({ id: sid, point: st.bottom.xy, lat: st.bottom.lonlat[1], lon: st.bottom.lonlat[0], version: 1, updatedAt: args.date || new Date().toISOString(), name: st.bottom.name, terminals: [{ liftId: id, end: 'lower' }] });
      stationIds.push(sid);
    }
    if (st.top) {
      const sid = 'wl-st-' + (p.lid || liftIdx) + '-top';
      stations.push({ id: sid, point: st.top.xy, lat: st.top.lonlat[1], lon: st.top.lonlat[0], version: 1, updatedAt: args.date || new Date().toISOString(), name: st.top.name, label: true, terminals: [{ liftId: id, end: 'upper' }] });
      stationIds.push(sid);
    }
    lifts.push({ id, name, en: (p.lid || '') + ' ' + name, type: LIFT[p.kind] || 'chair_lift', points: ordered, stationIds });
  }

  // ---- pistes ----
  const pistes = [];
  for (const f of pistesG.features) {
    const p = f.properties;
    let coords = f.geometry.type === 'LineString' ? f.geometry.coordinates
      : f.geometry.coordinates.slice().sort((a, b) => b.length - a.length)[0];
    let pts = coords.map(P);
    if (hAt(pts[0][0], pts[0][1]) < hAt(pts[pts.length - 1][0], pts[pts.length - 1][1])) pts = pts.slice().reverse();
    const num = (p.name.match(/^\s*(\d+)/) || [])[1];
    pistes.push({
      id: 'wl-' + p.id, name: p.name.trim(), en: p.name.trim(), ref: num ? 'W' + num : null,
      refAuthority: 'resort-2025', osmRef: null,
      aliases: [p.name.trim(), p.name.trim(), num ? 'W' + num : (p.id || '')],
      difficulty: DIFF[p.diff] || 'intermediate',
      points: pts,
      stats: { len_m: p.len_m, drop_m: p.drop_m, top_m: p.top_m, bot_m: p.bot_m, avg_pct: p.avg_pct, near_lift: p.near_lift }
    });
  }

  // ---- places / landmarks ----
  const poi = poiG.features.map(f => ({ ...f.properties, xy: P(f.geometry.coordinates), lonlat: f.geometry.coordinates }));
  const base = poi.find(x => x.cat === 'base') || poi[0];
  const summit = poi.find(x => x.cat === 'summit');
  const places = base ? [{
    id: 'wl-base', name: base.name, en: base.name,
    x: base.xy[0], z: base.xy[1],
    liftId: (lifts.find(l => base.name.includes(l.name.replace('号索道', '索'))) || lifts[0]).id,
    faceTo: [base.xy[0], base.xy[1] - 60]
  }] : [];
  const landmarks = summit ? [{
    id: 'wl-summit', kind: 'peak', name: summit.name, point: summit.xy,
    lat: summit.lonlat[1], lon: summit.lonlat[0], elevation: Math.round(summit.z || hAt(summit.xy[0], summit.xy[1])),
    version: 1, updatedAt: args.date || new Date().toISOString()
  }] : [];

  const world = {
    origin: { lon: lon0, lat: lat0 },
    elevationOrigin: +(args.origin || 1650),
    bounds: { minX: -RADIUS, maxX: RADIUS, minZ: -RADIUS, maxZ: RADIUS },
    detail: { file: 'detail-glo30.u16', size: 2 * RADIUS, cells: CELLS_D, center: [0, 0], min: +gD.mn.toFixed(6), max: +gD.mx.toFixed(6), encoding: 'uint16-le', sha256: crypto.createHash('sha256').update(bufD).digest('hex') },
    backdrop: { file: 'backdrop-glo30.u16', size: SIZE_B, cells: CELLS_B, center: [0, 0], min: +gB.mn.toFixed(6), max: +gB.mx.toFixed(6), encoding: 'uint16-le', sha256: crypto.createHash('sha256').update(bufB).digest('hex') },
    pistes, lifts, stations, places, landmarks,
    terrainSource: {
      name: '高程 · Copernicus GLO-30 / Terrarium（本地生成）', nameEn: 'Elevation · local build',
      url: 'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png',
      notice: 'Elevation from Terrarium (SRTM/Copernicus derived).'
    },
    routeSources: { osm: null, signs: 'RidgeTide wanlong geojson' },
    guides: []
  };

  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'detail-glo30.u16'), bufD);
  fs.writeFileSync(path.join(OUT, 'backdrop-glo30.u16'), bufB);
  fs.writeFileSync(path.join(OUT, 'world.json'), JSON.stringify(world, null, 1));
  fs.writeFileSync(path.join(OUT, 'dem.json'), JSON.stringify({ detail: bufD.toString('base64'), backdrop: bufB.toString('base64') }));

  const dmin = Math.min(...pistes.map(p => hAt(...p.points[p.points.length - 1])));
  console.log(JSON.stringify({
    pistes: pistes.length, lifts: lifts.length, stations: stations.length, places: places.length, landmarks: landmarks.length,
    detail: { min: +gD.mn.toFixed(0), max: +gD.mx.toFixed(0) }, backdrop: { min: +gB.mn.toFixed(0), max: +gB.mx.toFixed(0) },
    xRange: [Math.min(...pistes.flatMap(p => p.points.map(q => q[0]))), Math.max(...pistes.flatMap(p => p.points.map(q => q[0])))],
    zRange: [Math.min(...pistes.flatMap(p => p.points.map(q => q[1]))), Math.max(...pistes.flatMap(p => p.points.map(q => q[1])))],
    samplePiste: { name: pistes[0].name, ref: pistes[0].ref, diff: pistes[0].difficulty, pts: pistes[0].points.length, top: pistes[0].points[0], bottom: pistes[0].points.at(-1), hTop: Math.round(hAt(...pistes[0].points[0])), hBot: Math.round(hAt(...pistes[0].points.at(-1))) }
  }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
