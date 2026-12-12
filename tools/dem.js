// Minimal terrarium DEM toolkit: fetch tiles, decode PNG, sample elevation, render hillshade.
const zlib = require('zlib');

function crcTable() {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
}
const TBL = crcTable();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = TBL[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))
  ]);
}
function decodePNG(buf) {
  let p = 8, w = 0, h = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p); const type = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len); p += 12 + len;
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bitDepth = data[8]; colorType = data[9]; interlace = data[12]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
  }
  if (bitDepth !== 8 || interlace !== 0) throw new Error('unsupported png');
  const ch = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const out = Buffer.alloc(stride * h);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= ch ? cur[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0;
      let v = line[x];
      if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      cur[x] = v & 0xff;
    }
    cur.copy(out, y * stride); prev = cur;
  }
  return { w, h, ch, data: out };
}

const TILE = 256;
async function fetchTile(z, x, y) {
  const url = `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${z}/${x}/${y}.png`;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('http ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i === 3) throw e; await new Promise(s => setTimeout(s, 600 * (i + 1))); }
  }
}
// slippy tile math
function lon2x(lon, z) { return (lon + 180) / 360 * Math.pow(2, z); }
function lat2y(lat, z) { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z); }
function x2lon(x, z) { return x / Math.pow(2, z) * 360 - 180; }
function y2lat(y, z) { const n = Math.PI - 2 * Math.PI * y / Math.pow(2, z); return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); }

// mosaic of tiles covering bbox [w,s,e,n] at zoom z -> {grid, w,h, lon0,lat0, lon1,lat1}
async function mosaic(z, W, S, E, N) {
  const x0 = Math.floor(lon2x(W, z)), x1 = Math.floor(lon2x(E, z));
  const y0 = Math.floor(lat2y(N, z)), y1 = Math.floor(lat2y(S, z));
  const nx = x1 - x0 + 1, ny = y1 - y0 + 1;
  const w = nx * TILE, h = ny * TILE;
  const grid = new Float32Array(w * h);
  for (let ty = 0; ty < ny; ty++) {
    for (let tx = 0; tx < nx; tx++) {
      const png = await fetchTile(z, x0 + tx, y0 + ty);
      const img = decodePNG(png);
      for (let y = 0; y < TILE; y++) {
        for (let x = 0; x < TILE; x++) {
          const i = (y * img.w + x) * img.ch;
          const R = img.data[i], G = img.data[i + 1], B = img.data[i + 2];
          grid[(ty * TILE + y) * w + tx * TILE + x] = R * 256 + G + B / 256 - 32768;
        }
      }
    }
  }
  return { z, grid, w, h, x0, y0, lonW: x2lon(x0, z), lonE: x2lon(x0 + nx, z), latN: y2lat(y0, z), latS: y2lat(y0 + ny, z) };
}
function sample(m, lon, lat) {
  const x = lon2x(lon, m.z) * TILE - m.x0 * TILE;
  const y = lat2y(lat, m.z) * TILE - m.y0 * TILE;
  const xi = Math.max(0, Math.min(m.w - 2, Math.floor(x))), yi = Math.max(0, Math.min(m.h - 2, Math.floor(y)));
  const fx = x - xi, fy = y - yi;
  const g = (a, b) => m.grid[b * m.w + a];
  const h00 = g(xi, yi), h10 = g(xi + 1, yi), h01 = g(xi, yi + 1), h11 = g(xi + 1, yi + 1);
  return h00 * (1 - fx) * (1 - fy) + h10 * fx * (1 - fy) + h01 * (1 - fx) * fy + h11 * fx * fy;
}
function hillshadePNG(m, scale, marks = []) {
  const w = m.w, h = m.h;
  const rgb = Buffer.alloc(w * h * 3);
  const cell = 156543.03392 * Math.cos((m.latN + m.latS) / 2 * Math.PI / 180) / Math.pow(2, m.z) / scale;
  let mn = 1e9, mx = -1e9;
  for (const v of m.grid) { if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const xl = m.grid[y * w + Math.max(0, x - 1)], xr = m.grid[y * w + Math.min(w - 1, x + 1)];
    const yu = m.grid[Math.max(0, y - 1) * w + x], yd = m.grid[Math.min(h - 1, y + 1) * w + x];
    const dzdx = (xr - xl) / (2 * cell), dzdy = (yd - yu) / (2 * cell);
    const nx = -dzdx, ny = -dzdy, nz = 1, len = Math.hypot(nx, ny, nz);
    let sh = (nx * -0.5 + ny * -0.6 + nz * 0.62) / (len * Math.hypot(0.5, 0.6, 0.62));
    sh = Math.max(0, Math.min(1, sh * 1.3));
    const t = (m.grid[i] - mn) / Math.max(1, mx - mn);
    let r, g2, b;
    if (t < 0.4) { const u = t / 0.4; r = 70 + 50 * u; g2 = 115 + 55 * u; b = 85 - 20 * u; }
    else if (t < 0.75) { const u = (t - 0.4) / 0.35; r = 120 + 60 * u; g2 = 170 - 30 * u; b = 65 - 25 * u; }
    else { const u = (t - 0.75) / 0.25; r = 180 + 68 * u; g2 = 140 + 110 * u; b = 40 + 210 * u; }
    const f = 0.42 + 0.58 * sh;
    rgb[i * 3] = Math.min(255, r * f); rgb[i * 3 + 1] = Math.min(255, g2 * f); rgb[i * 3 + 2] = Math.min(255, b * f);
  }
  for (const mk of marks) {
    const x = Math.round(lon2x(mk.lon, m.z) * TILE - m.x0 * TILE), y = Math.round(lat2y(mk.lat, m.z) * TILE - m.y0 * TILE);
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      if (Math.abs(dx) + Math.abs(dy) > 7) continue;
      const i = (yy * w + xx) * 3; rgb[i] = 255; rgb[i + 1] = 30; rgb[i + 2] = 30;
    }
  }
  return { png: encodePNG(w, h, rgb), mn, mx };
}
module.exports = { mosaic, sample, hillshadePNG, encodePNG, lon2x, lat2y, x2lon, y2lat, TILE };
