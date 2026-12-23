/* ---------- painting the map once, light maps, and drawing the heist each frame ---------- */
const CARPET = { bank: ['#2f6a66', '#275a58', '#c89a4a'], casino: ['#5a2a78', '#4b2266', '#ff5fa8'], train: ['#2f4c70', '#284262', '#e0b85a'], museum: ['#7a2f3e', '#6a2735', '#e0b85a'], tower: ['#38506e', '#30455f', '#5fd0ff'], reserve: ['#6a2a26', '#5a2220', '#e0b03a'] };
function paintFloor(g, w, x, y, k, id) {
  const px = x * T, py = y * T, h = hash(x + ',' + y + id), r = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(px + a, py + b, c, d); };
  if (k === '_') return;
  if (k === 'P' || k === 'Y') { const c = k === 'P' ? '#7a8298' : '#666e86'; r(0, 0, 16, 16, c); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if ((a + b) & 1) { r(a * 4 + 1, b * 4 + 1, 2, 1, shade(c, 0.22)); r(a * 4 + 1, b * 4 + 2, 2, 1, shade(c, -0.25)); } if (k === 'Y') { r(0, 13, 16, 3, '#2a3148'); for (let i = 0; i < 4; i++) r(i * 4, 13, 2, 2, '#ffd23a'); r(0, 0, 16, 1, '#2a3148'); } else { r(0, 0, 1, 16, shade(c, -0.3)); r(15, 0, 1, 16, shade(c, -0.3)); } return; }
  if (k === 'M') { const a = (x + y) & 1; r(0, 0, 16, 16, a ? '#d9d3e2' : '#8f86a6'); r(0, 0, 16, 1, a ? '#f3eff8' : '#a79fbc'); r(0, 0, 1, 16, a ? '#f3eff8' : '#a79fbc'); if (h % 3 === 0) { for (let i = 0; i < 6; i++) r(3 + i, 11 - i, 1, 1, a ? '#bdb5cc' : '#776f8e'); } if (h % 5 === 1) r(9, 4, 4, 1, a ? '#c5bed4' : '#7d7494'); }
  else if (k === 'C') { const c = CARPET[id]; r(0, 0, 16, 16, c[0]); for (let i = 0; i < 8; i++) r((i * 5 + y * 3) % 16, i * 2, 2, 1, c[1]); if ((x + y) % 2 === 0) { r(7, 7, 2, 2, c[2] + '88'); r(8, 6, 1, 4, c[2] + '55'); r(6, 8, 4, 1, c[2] + '55'); } }
  else if (k === 'R') { r(0, 0, 16, 16, '#a02848'); r(0, 0, 16, 16, (x + y) & 1 ? '#8c2140' : '#a02848'); for (let i = 0; i < 8; i++) { r(i, 7 - i, 1, 1, '#c0683c'); r(15 - i, 7 - i, 1, 1, '#c0683c'); r(i, 8 + i, 1, 1, '#c0683c'); r(15 - i, 8 + i, 1, 1, '#c0683c'); } r(6, 6, 4, 4, '#e0a04a'); r(7, 7, 2, 2, '#a02848'); }
  else if (k === 'W') { for (let i = 0; i < 4; i++) { const c = ['#a86e42', '#9a633a', '#b27748', '#935d36'][(h >> i * 2) % 4]; r(0, i * 4, 16, 4, c); r(0, i * 4 + 3, 16, 1, '#6e4526'); r((h >> i) % 15, i * 4, 1, 3, '#6e4526'); } }
  else if (k === 'K') { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { r(a * 8, b * 8, 8, 8, (a + b) & 1 ? '#c6d4de' : '#8fb0c0'); r(a * 8, b * 8, 7, 1, '#e8f2f8'); } }
  else if (k === 'O') { r(0, 0, 16, 16, '#7b7f92'); for (let i = 0; i < 7; i++) r((h >> i) % 16, (h >> i + 5) % 16, 2, 1, i & 1 ? '#8b8fa3' : '#6b6f82'); if ((x % 4) === 0) r(0, 0, 1, 16, '#676b7d'); if ((y % 4) === 0) r(0, 0, 16, 1, '#676b7d'); }
  else if (k === 'V') { r(0, 0, 16, 16, '#9aa6c0'); r(0, 0, 16, 1, '#c6d0e6'); r(0, 0, 1, 16, '#c6d0e6'); r(15, 0, 1, 16, '#6c7894'); r(0, 15, 16, 1, '#6c7894'); for (const [a, b] of [[2, 2], [12, 2], [2, 12], [12, 12]]) { r(a, b, 2, 2, '#717d9a'); r(a, b, 1, 1, '#dbe4f6'); } r(6, 7, 4, 1, '#b4bfd8'); r(6, 9, 4, 1, '#b4bfd8'); }
  else if (k === '=') { r(0, 0, 16, 16, '#7d7f98'); r(0, 0, 16, 1, '#9597b0'); r(0, 0, 1, 16, '#6a6c84'); r(0, 15, 16, 1, '#5e6078'); if (h % 4 === 0) r(4, 6, 3, 1, '#6a6c84'); if (h % 7 === 0) r(9, 10, 2, 2, '#686a80'); }
  else if (k === '~') { r(0, 0, 16, 16, '#4a4d66'); for (let i = 0; i < 6; i++) r((h >> i) % 16, (h >> i + 6) % 16, 1, 1, i & 1 ? '#5a5d78' : '#3e4058'); if (y === w.front + 3) r(0, 0, 16, 2, '#9597b0'); if (y === w.front + 6 && x % 3) r(0, 7, 16, 2, '#e8d48a'); }
  else { r(0, 0, 16, 16, '#5d5f78'); for (let b = 0; b < 4; b++) { r(0, b * 4 + 3, 16, 1, '#4c4e66'); r((b & 1 ? 4 : 12), b * 4, 1, 3, '#4c4e66'); r((b & 1 ? 12 : 4) + (h >> b & 1), b * 4, 1, 3, '#4c4e66'); } if (h % 6 === 0) r(5, 4, 5, 3, '#686a84'); }
}
function paintMap(w) {
  const id = w.def.id, [face, cap, dk] = w.def.wall, c = mk(w.W * T, w.H * T), g = c.g, r = (x, y, ww, h, col) => { g.fillStyle = col; g.fillRect(x, y, ww, h); };
  const isW = (x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && (w.wall[y * w.W + x] > 0 || w.door[y * w.W + x] >= 0), solidW = (x, y) => x >= 0 && y >= 0 && x < w.W && y < w.H && w.wall[y * w.W + x] === 1;
  for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (!w.wall[y * w.W + x]) paintFloor(g, w, x, y, w.floor[y * w.W + x], id);
  // puddles, a crosswalk and a drain outside
  const R = rng(hash(id));
  if (!w.def.train) for (let i = 0; i < 26; i++) { const x = R() * w.W * T, y = R() * w.H * T, k = (y / T | 0) * w.W + (x / T | 0); if (w.room[k] >= 0 || w.wall[k]) continue; const a = 6 + R() * 12, b = 2 + R() * 3; for (let q = -b | 0; q <= b; q++) { const hw = a * Math.sqrt(Math.max(0, 1 - (q / b) ** 2)); const yy = y + q | 0, tk = i2 => { const t = (yy / T | 0) * w.W + (i2 / T | 0); return t >= 0 && t < w.N && w.room[t] < 0 && !w.wall[t] && w.door[t] < 0; }; if (tk(x - hw) && tk(x + hw)) { r(x - hw | 0, yy, hw * 2 | 0, 1, '#6f86b8aa'); if (q < 0) r(x - hw * 0.5 | 0, yy, hw * 0.6 | 0, 1, '#a9c4ee66'); } } }
  const front = w.doors.filter(d => d.ty === w.front); if (front.length && !w.def.train) { const fx = front[0].tx * T - 8; for (let k = 0; k < 4; k++) r(fx + k * 12, (w.front + 3) * T + 3, 7, 3 * T, '#c9cbe0aa'); r(fx + 2, (w.front + 1) * T, 44, 12, '#7a2f3e'); r(fx + 4, (w.front + 1) * T + 2, 40, 8, '#a8455a'); }
  // soft contact shadows, then walls
  for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) {
    const i = y * w.W + x; if (w.wall[i] || w.floor[i] === '_') continue;
    if (solidW(x, y - 1)) { r(x * T, y * T, T, 2, '#0a0c1c77'); r(x * T, y * T + 2, T, 2, '#0a0c1c44'); r(x * T, y * T + 4, T, 2, '#0a0c1c22'); }
    if (solidW(x - 1, y)) { r(x * T, y * T, 2, T, '#0a0c1c55'); r(x * T + 2, y * T, 1, T, '#0a0c1c2a'); }
    if (solidW(x + 1, y)) r(x * T + 14, y * T, 2, T, '#0a0c1c33');
  }
  for (const o of w.objs) r(o.x - 8, o.y - 4, 17, 5, '#0a0c1c55');
  const capL = shade(cap, 0.25), capD = shade(cap, -0.3);
  for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) {
    const i = y * w.W + x, k = w.wall[i], X = x * T, Y = y * T; if (!k) continue;
    const below = isW(x, y + 1), L = isW(x - 1, y), Rr = isW(x + 1, y);
    if (k === 2) {                                         // glass
      if (below || isW(x, y - 1) && !L) { const fl = [w.floor[i - 1], w.floor[i + 1]]; paintFloor(g, w, x, y, w.room[i - 1] >= 0 ? fl[0] : fl[1], id); r(X + 5, Y, 6, 16, '#4f86b0'); r(X + 6, Y, 2, 16, '#c8f0ff'); r(X + 4, Y, 1, 16, dk); r(X + 11, Y, 1, 16, dk); if (y % 2) r(X + 4, Y, 8, 1, dk); }
      else { r(X, Y, 16, 5, cap); r(X, Y, 16, 1, capL); r(X, Y + 5, 16, 11, '#3f7098'); r(X, Y + 5, 16, 1, '#c8f0ff'); r(X, Y + 13, 16, 3, dk); for (let q = 0; q < 6; q++) { r(X + 4 + q - (q >> 1), Y + 12 - q, 2, 1, '#a8dcf4'); } r(X, Y + 5, 1, 8, dk); }
      continue;
    }
    if (!below) {
      r(X, Y, 16, 5, cap); if (!isW(x, y - 1)) r(X, Y, 16, 1, capL); r(X, Y + 5, 16, 11, face); r(X, Y + 5, 16, 1, INK); r(X, Y + 6, 16, 1, shade(face, 0.35)); r(X, Y + 13, 16, 3, dk); r(X, Y + 13, 16, 1, shade(dk, 0.25)); r(X + 7, Y + 7, 1, 6, shade(face, -0.15)); r(X + 15, Y + 7, 1, 6, shade(face, -0.15));
      if (!L) { r(X, Y, 1, 16, capD); } if (!Rr) r(X + 15, Y, 1, 16, capD);
    } else { r(X, Y, 16, 16, cap); if (!isW(x, y - 1)) r(X, Y, 16, 1, capL); if (!L) { r(X, Y, 1, 16, capL); r(X + 1, Y, 1, 16, shade(cap, 0.1)); } if (!Rr) { r(X + 15, Y, 1, 16, capD); r(X + 14, Y, 1, 16, shade(cap, -0.12)); } if ((x * 3 + y) % 7 === 0) r(X + 6, Y + 7, 3, 1, shade(cap, -0.1)); }
  }
  // paintings, posters and notices along long bare walls
  for (let y = 1; y < w.H - 1; y++) for (let x = 1; x < w.W - 1; x++) { const i = y * w.W + x; if (!solidW(x, y) || isW(x, y + 1) || w.room[i + w.W] < 0) continue; const h = hash(x * 31 + y * 7 + id); if (h % 9 === 0 && !w.loot.some(l => l.i === i + w.W) && !w.cams.some(q => q.tx === x && q.ty === y)) { const q = h >> 5; r(x * T + 3, y * T + 6, 10, 7, INK); r(x * T + 4, y * T + 7, 8, 5, ['#d8784a', '#4a90c8', '#e0e0ec', '#5fae6a', '#c89a4a'][q % 5]); r(x * T + 5 + q % 3, y * T + 9, 4, 3, ['#ffe08a', '#1f3a5a', '#d8485a'][q % 3]); } }
  if (w.def.train) locoArt(g, w.def.loco * T, r);
  if (w.dino) dinoArt(g, w.def.dino[0] * T, w.def.dino[1] * T, r);
  return c;
}
function dinoArt(g, cx, cy, r) { r(cx - 50, cy - 2, 100, 20, '#4a3a5a'); r(cx - 50, cy - 2, 100, 3, '#8a7a9a'); r(cx - 50, cy + 15, 100, 3, '#2c2238'); }
const DINO = spr(110, 74, r => {
  const b = '#f0e8d4', d = '#b8a98a';
  const P = (x, y, w, h, c = b) => r(x, y, w, h, c);
  for (let i = 0; i < 13; i++) { const x = 6 + i * 4, y = 38 - Math.round(Math.sin(i / 13 * 2.2) * 8) + (i < 6 ? (6 - i) : 0); P(x, y, 4, 3 + (i > 5 ? 1 : 0)); P(x + 3, y + 1, 1, 2, d); if (i > 1) P(x + 1, y - 2, 1, 2); }       // tail to hip
  for (let i = 0; i < 8; i++) { const x = 56 + i * 3, y = 31 - i; P(x, y, 3, 4); P(x + 1, y - 2, 1, 2); }                       // back
  for (let i = 0; i < 7; i++) { const x = 57 + i * 3; P(x, 34 - i, 1, 13 - Math.abs(i - 3)); P(x + 1, 46 - i - Math.abs(i - 3), 1, 2, d); }  // ribs
  for (let i = 0; i < 6; i++) P(79 + i * 2, 22 - i * 3, 4, 4);                                                                  // neck
  P(88, 3, 17, 8); P(86, 5, 4, 7); P(98, 5, 9, 6); P(91, 5, 3, 3, INK); P(103, 6, 1, 1, INK); P(90, 13, 15, 3); for (let i = 0; i < 6; i++) { P(93 + i * 2, 11, 1, 2, '#fff'); } P(87, 10, 4, 5, d);   // skull
  P(50, 34, 9, 8); P(52, 41, 5, 12); P(50, 51, 4, 10); P(50, 60, 9, 3); P(44, 40, 4, 12, d); P(46, 50, 4, 11, d); P(45, 60, 9, 3, d);   // legs
  P(78, 34, 3, 6); P(80, 39, 5, 2); P(84, 40, 2, 3);                                                                             // tiny arm
  P(28, 48, 1, 16, '#6b5a7a'); P(70, 46, 1, 18, '#6b5a7a');
}, '#2c2238');

/* Light map: four samples per tile, each light blocked by walls, painted once per heist. */
function buildLight(w, tw) {
  const S = 4, cw = w.W * S, ch = w.H * S, R = new Float32Array(cw * ch), G = new Float32Array(cw * ch), B = new Float32Array(cw * ch), dim = tw === 1 ? 0.16 : 1;
  const inside = new Uint8Array(w.N); for (let i = 0; i < w.N; i++) inside[i] = w.room[i] >= 0 || (w.wall[i] && (w.room[i + w.W] >= 0 || w.room[i + 1] >= 0 || w.room[i - 1] >= 0)) ? 1 : 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const k = inside[(y / S | 0) * w.W + (x / S | 0)], i = y * cw + x; const q = k && tw === 1 ? 0.6 : 1; const o = w.def.train ? 1.75 : 1; R[i] = (k ? 58 : 66 * o) * q; G[i] = (k ? 60 : 74 * o) * q; B[i] = (k ? 96 : 122 * o) * q; }
  const wasOpen = w.doors.map(d => d.open); w.doors.forEach(d => d.open = false);
  const add = (lx, ly, col, pow, rad) => {
    const [cr, cg, cb] = hexRgb(col), x0 = Math.max(0, (lx - rad) / 4 | 0), x1 = Math.min(cw - 1, (lx + rad) / 4 | 0), y0 = Math.max(0, (ly - rad) / 4 | 0), y1 = Math.min(ch - 1, (ly + rad) / 4 | 0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x * 4 + 2, py = y * 4 + 2, d = hyp(px - lx, py - ly); if (d > rad) continue;
      let ty = py; const ti = (py / T | 0) * w.W + (px / T | 0); if (w.wall[ti] === 1 && !w.wall[ti + w.W]) ty = ((py / T | 0) + 1) * T + 1;     // wall faces catch the light of the floor in front
      if (cast(w, lx, ly, Math.atan2(ty - ly, px - lx), hyp(px - lx, ty - ly)) < hyp(px - lx, ty - ly) - 2.5) continue;
      const f = (1 - d / rad), k = f * f * (3 - 2 * f) * pow, i = y * cw + x; R[i] += cr * k; G[i] += cg * k; B[i] += cb * k;
    }
  };
  w.glows = [];
  for (const r of w.def.rooms) {
    const [rx, ry, rw, rh, , li, col] = r, nx = Math.max(1, Math.round(rw / 6.5)), ny = Math.max(1, Math.round(rh / 6.5));
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { let x = (rx + rw * (a + 0.5) / nx) * T, y = (ry + rh * (b + 0.5) / ny) * T; const i = (y / T | 0) * w.W + (x / T | 0); if (w.room[i] < 0) continue; if (w.sight[i]) y += T; add(x, y, col, li * 1.0 * dim, 104); }
  }
  for (const [x, y] of w.def.lamps) { add(x * T + 8, y * T + 14, '#ffc070', 0.95, 100); w.glows.push([x * T + 8, y * T - 12, '#ffd9a0', 20]); }
  for (const [x, y] of w.def.bulbs || []) add(x * T + 8, y * T + 2, '#ffd9a0', 0.8, 56);
  const [st, sc, sx, sy] = w.def.sign; add(sx * T + 8, (sy + 1) * T + 6, sc, 0.75, 110);
  for (const o of w.objs) { if (o.c === 's') add(o.x, o.y + 6, '#ff9ad0', 0.32 * (tw === 1 ? 0.7 : 1), 30); if (o.c === 'v' || o.c === 'T') add(o.x, o.y + 6, '#4affd8', 0.3, 32); if (o.c === 'w' || o.c === 'm') add(o.x, o.y + 6, '#8ad8ff', 0.3, 32); }
  for (const l of w.loot) if (l.c === 'J' || l.c === 'G') add(l.x, l.y, l.c === 'G' ? '#ffd23a' : '#ffffff', 0.3, 26);
  w.doors.forEach((d, i) => d.open = wasOpen[i]);
  const c = mk(cw, ch), im = c.g.createImageData(cw, ch); for (let i = 0; i < cw * ch; i++) { im.data[i * 4] = Math.min(255, R[i]); im.data[i * 4 + 1] = Math.min(255, G[i]); im.data[i * 4 + 2] = Math.min(255, B[i]); im.data[i * 4 + 3] = 255; }
  c.g.putImageData(im, 0, 0); return c;
}
const RAIN = Array.from({ length: 120 }, (_, i) => { const R = rng(i * 977 + 5); return [R(), R()]; }), blobs = {};
function blob(col, r) { const k = col + r; if (blobs[k]) return blobs[k]; const c = mk(r * 2, r * 2), g = c.g.createRadialGradient(r, r, 0, r, r, r), [a, b, d] = hexRgb(col); g.addColorStop(0, `rgba(${a},${b},${d},1)`); g.addColorStop(0.35, `rgba(${a},${b},${d},.45)`); g.addColorStop(0.7, `rgba(${a},${b},${d},.12)`); g.addColorStop(1, `rgba(${a},${b},${d},0)`); c.g.fillStyle = g; c.g.fillRect(0, 0, r * 2, r * 2); return blobs[k] = c; }
const lampPost = spr(12, 46, r => { r(5, 8, 2, 36, '#39415e'); r(3, 42, 6, 3, '#2a3148'); r(1, 3, 10, 5, '#4d5680'); r(2, 7, 8, 2, '#fff0c0'); }, INK);

const RD = { cam: { x: 0, y: 0 }, light: null, fog: null, map: null, lmap: null, shake: 0, parts: [], pops: [], W: 0, H: 0, rain: [] };
function setupRender(w, tw) { RD.w = w; RD.map = paintMap(w); RD.lmap = buildLight(w, tw); RD.parts = []; RD.pops = []; RD.known = {}; RD.cam.x = w.spawn.x; RD.cam.y = w.spawn.y; }
function burst(x, y, n, cols, sp = 60, life = 0.7, grav = 90) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.3 + Math.random()); RD.parts.push({ x, y, z: 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: 30 + Math.random() * 50, g: grav, t: life * (0.6 + Math.random() * 0.7), c: cols[Math.random() * cols.length | 0], s: Math.random() < 0.4 ? 2 : 1 }); } if (RD.parts.length > 260) RD.parts.splice(0, RD.parts.length - 260); }
function pop(x, y, s, col) { RD.pops.push({ x, y, s, col, t: 1.3 }); }

function doorDraw(g, d, cx, cy) {
  const x = d.tx * T - cx, y = d.ty * T - cy, r = (a, b, c, h, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, c, h); };
  const wood = d.type === '+', col = wood ? '#a5683e' : '#7f8cab', lt = wood ? '#cf9058' : '#b9c6e2', dk = wood ? '#5e3820' : '#4a5570', led = d.type === 'E' ? (d.un ? '#7dff9a' : '#ff4a5a') : null;
  if (d.type === 'V') {
    if (!d.vert) { r(-3, -4, 22, 20, INK); r(-2, -3, 20, 18, d.un ? '#161a2a' : '#8f9cbb'); if (!d.un) { r(-2, -3, 20, 2, '#d0dbf2'); r(1, 0, 14, 12, '#6c7894'); r(3, 1, 10, 10, '#aab6d2'); r(7, 2, 2, 8, '#ffd23a'); r(4, 5, 8, 2, '#ffd23a'); r(6, 4, 4, 4, '#e0a21c'); r(-1, 2, 1, 3, INK); r(-1, 9, 1, 3, INK); } else { r(16, -3, 5, 19, '#8f9cbb'); r(17, -3, 1, 19, '#d0dbf2'); r(16, 4, 5, 4, '#ffd23a'); } }
    else { r(3, -4, 11, 22, INK); r(4, -3, 9, 20, d.un ? '#161a2a' : '#8f9cbb'); if (!d.un) { r(4, -3, 2, 20, '#d0dbf2'); r(6, 4, 6, 7, '#ffd23a'); r(8, 6, 2, 3, '#a86f10'); } }
    return;
  }
  if (!d.vert) {
    if (d.open) { r(0, 0, 16, 5, '#1a1c2e'); r(0, 5, 2, 11, dk); r(14, 5, 2, 11, dk); r(2, 3, 3, 13, lt); r(4, 3, 1, 13, dk); }
    else { r(0, 0, 16, 16, dk); r(1, 1, 14, 4, shade(col, -0.2)); r(1, 5, 14, 10, col); r(1, 5, 14, 1, lt); r(3, 7, 4, 6, dk + '99'); r(9, 7, 4, 6, dk + '99'); r(12, 10, 2, 2, '#ffe08a'); if (!wood) { r(3, 7, 10, 3, '#9fe0ff'); r(4, 7, 3, 2, '#e6f8ff'); } }
    if (led) { r(15, 7, 3, 5, INK); r(16, 8, 1, 2, led); }
  } else {
    if (d.open) { r(5, 0, 6, 2, dk); r(5, 14, 6, 2, dk); r(1, 0, 11, 3, lt); r(1, 2, 11, 1, dk); }
    else { r(4, 0, 8, 16, dk); r(5, 0, 6, 16, col); r(5, 0, 2, 16, lt); r(8, 7, 2, 3, '#ffe08a'); }
    if (led) { r(5, -4, 6, 4, INK); r(7, -3, 2, 2, led); }
  }
}
function conePath(g, w, x, y, a, half, rng_, cx, cy) { g.beginPath(); g.moveTo(x - cx, y - cy); const n = 14; for (let i = 0; i <= n; i++) { const b = a - half + half * 2 * i / n, d = cast(w, x, y, b, rng_) + 1; g.lineTo(x + Math.cos(b) * d - cx, y + Math.sin(b) * d - cy); } g.closePath(); }

/* st: { S, me, folk: [everyone], guards: [smoothed], t, role } */
function drawHeist(g, W, H, st, dt) {
  const w = RD.w, S = st.S, me = st.me, now = st.t, role = st.role;
  if (!RD.light || RD.light.width !== W || RD.light.height !== H) { RD.light = mk(W, H); RD.fog = mk(Math.ceil(W / 2), Math.ceil(H / 2)); RD.fog.g.imageSmoothingEnabled = true; }
  RD.W = W; RD.H = H;
  const tx = me.x + Math.cos(me.a) * 16, ty = me.y - 8 + Math.sin(me.a) * 12;
  RD.cam.x = lerp(RD.cam.x, tx, Math.min(1, dt * 5)); RD.cam.y = lerp(RD.cam.y, ty, Math.min(1, dt * 5));
  const fit = (c, v, m) => m <= v ? (m - v) / 2 : clamp(c - v / 2, 0, m - v);
  let cx = Math.round(fit(RD.cam.x, W, w.W * T)), cy = Math.round(fit(RD.cam.y, H, w.H * T));
  if (RD.shake > 0) { RD.shake -= dt; if (SAVE.set.shake) { cx += Math.round((Math.random() - 0.5) * 5 * Math.min(1, RD.shake * 3)); cy += Math.round((Math.random() - 0.5) * 5 * Math.min(1, RD.shake * 3)); } }
  if (w.def.train && G.bump > 0) cy += 1;
  RD.cx = cx; RD.cy = cy;
  g.fillStyle = '#0a0c1a'; g.fillRect(0, 0, W, H);
  if (w.def.train) trainBack(g, W, H, w, now, cx, cy);
  g.drawImage(RD.map, -cx, -cy); if (w.def.train) trainFront(g, W, H, w, now, cx, cy);
  const on = (x, y, m = 40) => x > cx - m && y > cy - m && x < cx + W + m && y < cy + H + m;
  const eyeX = me.x, eyeY = me.y - 5, seen = (x, y) => me.van ? hyp(x - me.x, y - me.y) < 150 && los(w, eyeX, eyeY, x, y) : los(w, eyeX, eyeY, x, y);
  // laser bases
  for (const l of w.lasers) if (on(l.x, l.y)) { g.fillStyle = '#2a3148'; if (l.vert) g.fillRect(l.x - cx - 1, l.y - cy - 8, 2, 16); else g.fillRect(l.x - cx - 8, l.y - cy - 1, 16, 2); }
  // van spots: painted bays
  w.vans.forEach((v, i) => { if (w.def.train || !on(v.x, v.y, 60)) return; g.fillStyle = i === S.v ? '#ffe08a66' : '#ffffff22'; const x = v.x - cx, y = v.y - cy; g.fillRect(x - 36, y - 20, 72, 1); g.fillRect(x - 36, y + 18, 72, 1); g.fillRect(x - 36, y - 20, 1, 39); g.fillRect(x + 35, y - 20, 1, 39); });
  // everything that stands up, back to front
  const Q = [];
  for (const o of w.objs) if (on(o.x, o.y)) { const s = furn(o.c === 't' && w.def.train ? 'q' : o.c, o.v); Q.push([o.y - 1, () => g.drawImage(s, Math.round(o.x - s.width / 2) - cx, o.y - s.height + 1 - cy)]); }
  for (const d of w.doors) if (on(d.x, d.y)) Q.push([d.ty * T + (d.vert ? 15 : 12), () => doorDraw(g, d, cx, cy)]);
  if (w.dino && on(w.dino.x, w.dino.y, 80)) Q.push([w.dino.y - 6, () => g.drawImage(DINO, w.dino.x - 52 - cx, w.dino.y - 66 - cy)]);
  for (const [lx, ly] of w.def.lamps) { const x = lx * T + 8, y = ly * T + 14; if (on(x, y, 60)) Q.push([y, () => g.drawImage(lampPost, x - 6 - cx, y - 44 - cy)]); }
  for (const l of w.loot) { if (S.k[l.id] === '1' && l.c !== 'S' && !(l.c === 'J')) continue; if (!on(l.x, l.y)) continue; if (!RD.known[l.id]) { if (role === 'cracker' || los(w, eyeX, eyeY, l.x, l.y + (l.c === 'J' || l.c === 'S' ? 9 : 0)) || S.k[l.id] === '1') RD.known[l.id] = 1; else continue; } const gone = S.k[l.id] === '1', s = lootSprite(l); if (gone && l.paint) continue; const y = l.paint ? l.y - 8 : l.y + 8; Q.push([l.paint ? l.y - 9 : y - 1, () => { if (gone && l.c === 'J') { g.drawImage(s, 0, 15, 18, 13, l.x - 9 - cx, y - 12 - cy, 18, 13); return; } g.drawImage(s, l.x - (s.width >> 1) - cx, (l.paint ? y - 12 : y - s.height + 1) - cy); if (gone) { g.fillStyle = '#0b0d1c'; g.fillRect(l.x - 6 - cx, y - 18 - cy, 11, 13); } }]); }
  if (w.key && !S.ke && seen(w.key.x, w.key.y)) Q.push([w.key.y, () => g.drawImage(KEYCARD, w.key.x - 7 - cx, w.key.y - 6 - cy - (now * 2 % 2 | 0))]);
  for (const b of S.b) if (on(b[1], b[2])) Q.push([b[2], () => g.drawImage(sack[1], b[1] - 9 - cx, b[2] - 15 - cy)]);
  for (const d of st.ducks) Q.push([d.y, () => g.drawImage(DUCK, d.x - 7 - cx, d.y - 12 - cy - Math.abs(Math.sin(now * 9)) * 3 | 0)]);
  const v = w.vans[S.v], vk = st.van; let vx = v.x; const east = !!w.def.train; if (S.vt > 0) vx += S.vt * S.vt * (east ? -60 : 60);
  if (on(vx, v.y, 90)) Q.push([v.y + 14, () => { g.fillStyle = '#0a0c1c66'; g.fillRect(vx - 32 - cx | 0, v.y + 12 - cy, 64, 6); const lib = east ? ART.vans : ART.vanL; g.drawImage(lib[vk] || lib.black, vx - 33 - cx | 0, v.y - 25 - cy - (S.vt > 0 || east ? (now * 14 | 0) % 2 : 0)); }]);
  const hidden = [];
  for (const q of st.guards) {
    const vis = on(q.x, q.y) && seen(q.x, q.y - 5); q.vis = vis; if (!vis) { hidden.push(q); continue; }
    Q.push([q.y, () => { const f = q.mv ? 1 + (now * (q.st === 3 ? 11 : 6.5) + q.i | 0) % 4 : 0, s = person(q.cop ? 'cop' : 'guard', '#7a9bff', dirOf(q.a), f); g.fillStyle = '#0a0c1c66'; g.fillRect(q.x - 6 - cx | 0, q.y - cy - 1 | 0, 12, 4); g.drawImage(s, Math.round(q.x) - 10 - cx, Math.round(q.y) - 25 - cy); }]);
  }
  for (const p of st.folk) {
    if (p.van || p.hid) continue; if (!p.me && !on(p.x, p.y)) continue;
    Q.push([p.y + (p.me ? 0.1 : 0), () => {
      const f = p.mv && !p.cuff ? 1 + (now * (p.mv === 2 ? 12 : 8) | 0) % 4 : 0, x = Math.round(p.x) - cx, y = Math.round(p.y) - cy, up = dirOf(p.a) === 2, s = person(p.outfit, ROLES[p.ri].col, p.cuff ? 0 : dirOf(p.a), f), bag = p.load ? sack[p.load > 45 ? 2 : p.load > 18 ? 1 : 0] : null;
      g.fillStyle = '#0a0c1c66'; g.fillRect(x - 6, y - 1, 12, 4);
      const bx = x - 9 + (dirOf(p.a) === 1 ? -7 : dirOf(p.a) === 3 ? 7 : 0), by = y - 21;
      if (bag && !up) g.drawImage(bag, bx, by);
      if (p.cuff) { g.drawImage(s, 0, 0, 20, 20, x - 10, y - 20, 20, 20); g.fillStyle = '#c9d2ea'; g.fillRect(x - 3, y - 4, 7, 2); }
      else g.drawImage(s, x - 10, y - 25);
      if (bag && up) g.drawImage(bag, bx, by + 2);
    }]);
  }
  Q.sort((a, b) => a[0] - b[0]); for (const q of Q) q[1]();
  // particles sit in the lit world
  for (const p of RD.parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * 2 * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.4; p.vx *= 0.6; p.vy *= 0.6; } g.fillStyle = p.c; g.fillRect(p.x - cx | 0, p.y - p.z - cy | 0, p.s, p.s); } RD.parts = RD.parts.filter(p => p.t > 0);
  // smoke
  for (const s of S.sm) for (let i = 0; i < 16; i++) { const a = i * 2.4 + s[0], r = 6 + (i * 7 % 22), k = Math.min(1, s[2]), sz = (9 + (i % 4) * 3) * k; g.fillStyle = i % 3 ? '#8d94b4d0' : '#b9c0dcd0'; const x = s[0] + Math.cos(a + now * 0.3) * r - cx, y = s[1] - 8 + Math.sin(a + now * 0.3) * r * 0.75 - cy; g.fillRect(x - sz / 2 | 0, y - sz / 2 + 2 | 0, sz | 0, sz - 4 | 0); g.fillRect(x - sz / 2 + 2 | 0, y - sz / 2 | 0, sz - 4 | 0, sz | 0); }

  /* light */
  const L = RD.light.g; L.globalCompositeOperation = 'source-over'; L.fillStyle = w.def.train ? '#7382d2' : '#323868'; L.fillRect(0, 0, W, H); L.imageSmoothingEnabled = true; L.drawImage(RD.lmap, -cx, -cy, w.W * T, w.H * T); if (w.def.train) tunnelDark(L, H, w, now, cx); L.globalCompositeOperation = 'lighter'; if (w.def.train) tunnelLamps(L, W, w, now, cx, cy);
  const glow = (x, y, col, r, a = 1) => { L.globalAlpha = a; L.drawImage(blob(col, r), x - r - cx | 0, y - r - cy | 0); L.globalAlpha = 1; };
  if (S.al) { const k = 0.5 + 0.5 * Math.sin(now * 7); L.fillStyle = `rgba(150,10,24,${0.25 + k * 0.45})`; L.fillRect(0, 0, W, H); }
  for (const p of st.folk) if (!p.van && !p.hid) glow(p.x, p.y - 8, p.me ? '#8a92c8' : ROLES[p.ri].col, p.me ? 58 : 34, st.tw === 1 && p.me ? 0.95 : 0.5);
  if (S.vt <= 0) { const k = w.def.train ? -1 : 1; glow(v.x - 48 * k, v.y + 6, '#fff0b0', 44, 0.8); glow(v.x + 34 * k, v.y + 4, '#ff5a5a', 22, 0.7); }
  for (const q of st.guards) { if (q.st === 5) continue; if (!q.vis && role !== 'lookout') continue; L.save(); const gr0 = guardRange(w, now, q); conePath(L, w, q.x, q.y - 4, q.a, q.st === 3 ? 0.7 : VIEW.ga, gr0, cx, cy); const gr = L.createRadialGradient(q.x - cx, q.y - cy, 4, q.x - cx, q.y - cy, gr0); gr.addColorStop(0, 'rgba(255,240,190,.75)'); gr.addColorStop(0.7, 'rgba(255,225,150,.4)'); gr.addColorStop(1, 'rgba(255,220,140,.08)'); L.fillStyle = gr; L.fill(); L.restore(); }
  L.globalCompositeOperation = 'source-over';
  g.globalCompositeOperation = 'multiply'; g.drawImage(RD.light, 0, 0); g.globalCompositeOperation = 'source-over';

  /* glowing things that ignore the dark */
  const long = st.tw === 5;
  if (!S.la) for (const l of w.lasers) { if (!on(l.x, l.y)) continue; const lit = laserOn(l.g, now, long) && S.ca <= 0; if (!lit) { if ((now + l.g * 1.3) % 4 > 3.6 && (now * 16 | 0) & 1) { g.fillStyle = '#ff4a5a66'; if (l.vert) g.fillRect(l.x - cx, l.y - cy - 8, 1, 16); else g.fillRect(l.x - cx - 8, l.y - cy, 16, 1); } continue; } if (role !== 'hacker' && !seen(l.x, l.y)) continue; for (const [o, c] of [[4, '#ff2a4a22'], [2, '#ff2a4a66'], [0, '#ffb0b8']]) { g.fillStyle = c; if (l.vert) g.fillRect(l.x - cx - o, l.y - cy - 8, 1 + o * 2, 16); else g.fillRect(l.x - cx - 8, l.y - cy - o, 16, 1 + o * 2); } }
  w.cams.forEach((c, i) => {
    if (!on(c.x, c.y, 110)) return; const vis = role === 'hacker' || seen(c.x, c.y); if (!vis) return; const off = S.ca > 0, a = camAngle(c, now), det = S.c[i] || 0;
    if (!off) { conePath(g, w, c.x, c.y, a, VIEW.ca, VIEW.cr, cx, cy); g.fillStyle = det > 0 ? (now * 10 | 0) & 1 ? '#ff4a5a55' : '#ff4a5a33' : '#ff5a6a24'; g.fill(); g.strokeStyle = '#ff6a7a40'; g.stroke(); }
    const x = c.tx * T + 8 - cx, y = c.ty * T + 8 - cy; g.fillStyle = INK; g.fillRect(x - 4, y - 3, 9, 7); g.fillStyle = '#c9d2ea'; g.fillRect(x - 3, y - 2, 7, 5); g.fillStyle = '#3b4258'; g.fillRect(x + Math.round(Math.cos(a) * 3) - 1, y + Math.round(Math.sin(a) * 3), 3, 3); g.fillStyle = off ? '#39415e' : (now * 2 | 0) & 1 ? '#ff4a5a' : '#8a2030'; g.fillRect(x + 2, y - 2, 1, 1);
    if (det > 0) meter(g, x, y - 9, det / 100, '#ff4a5a');
  });
  // flashlight beams: drawn on top so they read on bright floors too
  for (const q of st.guards) { if (q.st === 5 || (!q.vis && role !== 'lookout') || !on(q.x, q.y, 130)) continue; const hot = q.st === 3 || q.det > 0.45; conePath(g, w, q.x, q.y - 4, q.a, q.st === 3 ? 0.7 : VIEW.ga, guardRange(w, now, q), cx, cy); g.fillStyle = hot ? '#ff7a3a33' : '#ffe25a2b'; g.fill(); g.strokeStyle = hot ? '#ff8a4a88' : '#ffe88a66'; g.stroke(); }
  const [sText, sCol, sx, sy] = w.def.sign, SX = sx * T + 8 - cx, SY = sy * T + 6 - cy; if (SX > -80 && SX < W + 80 && SY > -20 && SY < H + 20) { const tw = textW(sText) + 8; g.fillStyle = '#0b0d1cdd'; g.fillRect(SX - tw / 2 | 0, SY - 14, tw, 12); const fl = (now * 1.3 % 7) < 0.12; g.globalAlpha = 0.5; g.drawImage(blob(sCol, 40), SX - 60, SY - 32, 120, 48); g.globalAlpha = 1; text(g, sText, SX, SY - 11, fl ? '#555b77' : sCol, 1, 'center', null); }

  /* what you cannot see stays dark */
  if (!me.van) {
    const F = RD.fog.g, fw = RD.fog.width, fh = RD.fog.height; F.globalCompositeOperation = 'source-over'; F.clearRect(0, 0, fw, fh); F.fillStyle = 'rgba(8,10,28,.6)'; F.fillRect(0, 0, fw, fh); F.globalCompositeOperation = 'destination-out'; F.fillStyle = '#000'; F.beginPath();
    const n = 260, far = hyp(W, H); for (let i = 0; i <= n; i++) { const a = i / n * TAU, d = cast(w, eyeX, eyeY, a, far) + 15; F[i ? 'lineTo' : 'moveTo']((eyeX + Math.cos(a) * d - cx) / 2, (eyeY + Math.sin(a) * d - cy) / 2); } F.fill();
    g.imageSmoothingEnabled = true; g.drawImage(RD.fog, 0, 0, fw * 2, fh * 2); g.imageSmoothingEnabled = false;
  }
  // rain on everything outdoors, or snow whipping past the train
  if (w.def.train) snowfall(g, W, H, w, now, cx, cy); else {
  g.fillStyle = '#a9c0ff55'; const seedT = now * 420; for (let i = 0; i < 110; i++) { const wx = ((RAIN[i][0] * (W + 40) - now * 60 - cx) % (W + 40) + W + 40) % (W + 40) + cx - 20, wy = ((RAIN[i][1] * (H + 20) + seedT * (0.8 + (i % 5) * 0.08) - cy) % (H + 20) + H + 20) % (H + 20) + cy - 10, k = (wy / T | 0) * w.W + (wx / T | 0); if (wx < 0 || wy < 0 || wx >= w.W * T || wy >= w.H * T || (w.room[k] < 0 && !w.wall[k])) g.fillRect(wx - cx | 0, wy - cy | 0, 1, 5); } }

  /* role sight: shapes seen through walls */
  if (role === 'lookout') for (const q of hidden) if (on(q.x, q.y)) { const s = person(q.cop ? 'cop' : 'guard', '#7a9bff', dirOf(q.a), 0); g.globalAlpha = 0.75; g.drawImage(tint(s, '#ffd23a'), Math.round(q.x) - 10 - cx, Math.round(q.y) - 25 - cy); g.globalAlpha = 1; }
  if (role === 'cracker') for (const l of w.loot) if (S.k[l.id] !== '1' && on(l.x, l.y) && ((now * 1.5 + l.id * 0.37) % 1) < 0.6) { const x = l.x - cx, y = l.y - 4 - cy; g.fillStyle = '#ffb0a8'; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 3, 1, 7); g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); }
  for (const l of w.loot) if (l.c !== 'S' && S.k[l.id] !== '1' && role !== 'cracker' && on(l.x, l.y) && ((now + l.id * 0.61) % 2.6) < 0.16 && seen(l.x, l.y)) { g.fillStyle = '#fff'; g.fillRect(l.x + 3 - cx, l.y - 6 - cy, 1, 3); g.fillRect(l.x + 2 - cx, l.y - 5 - cy, 3, 1); }

  /* signs over heads */
  for (const q of st.guards) {
    if (!q.vis && role !== 'lookout') continue; if (!on(q.x, q.y)) continue; const x = Math.round(q.x) - cx, y = Math.round(q.y) - 34 - cy;
    if (q.st === 5) { for (let i = 0; i < 3; i++) { const a = now * 5 + i * 2.1; g.fillStyle = ['#ffd23a', '#58d8ff', '#ff7ad8'][i]; g.fillRect(x + Math.cos(a) * 8 | 0, y + 6 + Math.sin(a) * 3 | 0, 2, 2); } }
    else if (q.st === 3) { text(g, '!', x, y - 6 + ((now * 8 | 0) & 1), '#ff4a5a', 2, 'center'); }
    else if (q.det > 0.03) meter(g, x, y, q.det, q.det > 0.45 ? '#ff9a4a' : '#ffd23a');
    else if (q.st === 2 || q.st === 4 || q.st === 1) text(g, '?', x, y - 2, '#ffd23a', 1, 'center');
  }
  for (const p of st.folk) {
    if (p.van) continue; const x = Math.round(p.x) - cx, y = Math.round(p.y) - 33 - cy, col = ROLES[p.ri].col;
    if (!p.me || p.cuff) text(g, p.cuff ? 'CAUGHT' : p.name, x, y - 1, p.cuff ? (now * 4 | 0) & 1 ? '#ff6a5e' : '#fff' : col, 1, 'center');
    if (p.say && p.sayT > now) { const t = COMMS[p.say - 1] || '', tw = textW(t) + 8; g.fillStyle = INK; g.fillRect(x - tw / 2 - 1 | 0, y - 17, tw + 2, 14); g.fillStyle = col; g.fillRect(x - tw / 2 | 0, y - 16, tw, 12); g.fillRect(x - 1, y - 4, 3, 2); text(g, t, x, y - 14, INK, 1, 'center', null); }
    if (p.hid && !p.me) text(g, p.name, x, y + 6, col, 1, 'center');
  }
  for (const p of RD.pops) { p.t -= dt; p.y -= dt * 16; text(g, p.s, p.x - cx, p.y - cy, p.col, 1, 'center'); } RD.pops = RD.pops.filter(p => p.t > 0);
}
const tints = new Map();
function tint(s, col) { let c = tints.get(s); if (c) return c; c = mk(s.width, s.height); c.g.drawImage(s, 0, 0); c.g.globalCompositeOperation = 'source-in'; c.g.fillStyle = col; c.g.fillRect(0, 0, s.width, s.height); tints.set(s, c); return c; }
function meter(g, x, y, k, col) { g.fillStyle = INK; g.fillRect(x - 8, y, 16, 5); g.fillStyle = '#39415e'; g.fillRect(x - 7, y + 1, 14, 3); g.fillStyle = col; g.fillRect(x - 7, y + 1, Math.round(14 * clamp(k, 0, 1)), 3); }
function dirOf(a) { const k = Math.round(a / (Math.PI / 2)); return [1, 0, 3, 2][((k % 4) + 4) % 4]; }

/* ---------- chase drawing ---------- */
function drawChase(g, W, H, st) {
  const ch = st.ch, now = st.t, rw = Math.min(W * 0.62, 300), x0 = (W - rw) / 2 | 0, scroll = ch.t * ch.sp, vy = H * 0.6 | 0, X = f => x0 + f * rw;
  g.fillStyle = '#23274a'; g.fillRect(0, 0, W, H);
  // buildings either side, or snowy pines after the train job
  if (st.snow) { g.fillStyle = '#aebfe0'; g.fillRect(0, 0, W, H); for (let i = -1; i < 9; i++) for (const side of [0, 1]) { const seg = Math.floor(scroll / 46) - i, y = H - ((seg * 46 - scroll) + H * 0.4) - 46, h = hash(seg * 5 + side), n = Math.max(1, (x0 - 22) / 40 | 0); for (let k = 0; k <= n; k++) { const q = hash(h + k * 31); if (q % 5 === 0) continue; const px = (side ? x0 + rw + 24 : -14) + k * 38 + q % 14; g.drawImage(PINES[q % 3], px | 0, y + (q >> 4) % 20 | 0); } } }
  else for (const side of [0, 1]) for (let i = -1; i < 7; i++) { const seg = Math.floor(scroll / 90) - i, y = H - ((seg * 90 - scroll) + H * 0.4) - 90, h = hash(seg * 2 + side), bw = x0 - 22, bx = side ? x0 + rw + 22 : 0, c = ['#3a2f5e', '#2f3f6e', '#4a2f58', '#2c4a5e'][h % 4]; g.fillStyle = c; g.fillRect(bx, y | 0, bw, 86); g.fillStyle = shade(c, 0.18); g.fillRect(bx, y | 0, bw, 3); g.fillStyle = shade(c, -0.3); g.fillRect(bx, (y | 0) + 80, bw, 6); for (let a = 0; a < bw - 12; a += 14) for (let b = 0; b < 4; b++) { const l = hash(seg * 77 + a * 3 + b + side) % 5; g.fillStyle = l === 0 ? '#ffe08a' : l === 1 ? '#7ae0ff' : shade(c, -0.25); g.fillRect(bx + 6 + a, (y | 0) + 10 + b * 17, 7, 9); } if (h % 3 === 0 && bw > 60) { const nx = side ? bx + 4 : bw - 14, nc = ['#ff5fa8', '#7dff9a', '#58d8ff'][h % 7 % 3]; g.fillStyle = INK; g.fillRect(nx, (y | 0) + 12, 10, 50); g.fillStyle = nc; g.fillRect(nx + 2, (y | 0) + 14, 6, 46); g.fillStyle = INK; for (let q = 0; q < 5; q++) g.fillRect(nx + 3, (y | 0) + 18 + q * 9, 4, 4); } }
  g.fillStyle = '#7d7f98'; g.fillRect(x0 - 22, 0, 22, H); g.fillRect(x0 + rw, 0, 22, H); g.fillStyle = '#5e6078'; for (let y = -((-scroll) % 24 + 24) % 24; y < H + 24; y += 24) { const yy = (y + scroll % 24) | 0; g.fillRect(x0 - 22, yy, 22, 1); g.fillRect(x0 + rw, yy, 22, 1); }
  g.fillStyle = '#3c3f5a'; g.fillRect(x0, 0, rw, H); g.fillStyle = '#f0ecd8'; g.fillRect(x0 + 2, 0, 2, H); g.fillRect(x0 + rw - 4, 0, 2, H);
  g.fillStyle = '#c9cbe0'; for (let l = 1; l < 5; l++) for (let y = -40; y < H + 40; y += 40) g.fillRect(x0 + rw * l / 5 - 1 | 0, y + scroll % 40 | 0, 2, 18);
  for (let i = 0; i < 9; i++) { const y = ((i * 71 + scroll) % (H + 60)) - 30, x = x0 + 20 + (i * 137 % (rw - 60)); g.fillStyle = '#5a6a9a55'; g.fillRect(x | 0, y | 0, 26, 3); g.fillRect(x + 4 | 0, y + 3 | 0, 16, 1); }
  for (const o of ch.o) g.drawImage(ART.oil, X(o[0] / 1000) - 13 | 0, vy - o[1] - 9 | 0);
  const lights = [];
  for (const c of st.road) { const y = vy - CHASE.carY(c, { sp: ch.sp, t: ch.t }); if (y < -50 || y > H + 50) continue; if (c.k === 9) g.drawImage(ART.works, X(c.x) - 14 | 0, y - 13 | 0); else { g.fillStyle = '#0a0c1c66'; g.fillRect(X(c.x) - 11 | 0, y - 18 | 0, 26, 42); if (ch.h.includes(c.i)) { g.save(); g.translate(X(c.x) | 0, y | 0); g.rotate(0.5); g.drawImage(ART.carsTop[c.k], -14, -23); g.restore(); } else g.drawImage(ART.carsTop[c.k], X(c.x) - 14 | 0, y - 23 | 0); lights.push([X(c.x), y - 34, '#fff0b0', 20, 0.35], [X(c.x), y + 24, '#ff4a4a', 12, 0.4]); } }
  for (const c of st.cops) { const x = X(c.x), y = vy - c.y; g.save(); g.translate(x | 0, y | 0); if (c.st) g.rotate(now * 9); g.fillStyle = '#0a0c1c66'; g.fillRect(-11, -18, 26, 42); g.drawImage(ART.cop, -14, -23); g.restore(); lights.push([x - 5, y - 2, (now * 9 | 0) & 1 ? '#ff3a4a' : '#3a6aff', 34, 0.75], [x, y - 40, '#fff0b0', 24, 0.4]); }
  const x = X(st.vx), hurt = st.flash > 0 && (now * 16 | 0) & 1; g.fillStyle = '#0a0c1c66'; g.fillRect(x - 11 | 0, vy - 18, 26, 42); g.save(); g.translate(x | 0, vy + ((now * 13 | 0) & 1)); g.rotate(st.lean * 0.22); if (!hurt) g.drawImage(ART.vans[st.van + 'T'] || ART.vans.blackT, -14, -23); g.restore(); lights.push([x, vy - 44, '#fff6d0', 40, 0.55], [x, vy + 24, '#ff5a5a', 16, 0.5]);
  if (ch.hp < 4) for (let i = 0; i < (4 - ch.hp) * 4; i++) { const k = (now * 1.6 + i * 0.23) % 1; g.fillStyle = `rgba(150,155,185,${0.6 - k * 0.6})`; const s = 4 + k * 9 | 0; g.fillRect(x - s / 2 + Math.sin(i * 5) * 8 * k | 0, vy - 14 + k * 60 | 0, s, s); }
  g.fillStyle = 'rgba(14,16,48,.38)'; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b2b6ec'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; for (const [a, b, c, r, k] of lights) { g.globalAlpha = k; g.drawImage(blob(c, r), a - r | 0, b - r | 0); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const p of RD.parts) { p.t -= 1 / 60; p.x += p.vx / 60; p.y += p.vy / 60 + 2.4; g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, p.s + 1, p.s); } RD.parts = RD.parts.filter(p => p.t > 0);
  g.fillStyle = '#a9c0ff66'; for (let i = 0; i < 90; i++) g.fillRect(RAIN[i][0] * W | 0, (RAIN[i][1] * H + now * 520) % H | 0, 1, 7);
  RD.chaseVan = [x, vy];
}
