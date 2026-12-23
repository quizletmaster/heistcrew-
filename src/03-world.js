/* ---------- building a map from its room list, plus sight, movement and path finding ---------- */
const SOLID = 'nkrtsupizxmwvTHS', TALL = 'rsvwmH';
function buildWorld(def, seed) {
  const W = def.W, H = def.H, N = W * H, R = rng(seed);
  const w = { def, W, H, N, floor: new Array(N).fill('q'), solid: new Uint8Array(N), sight: new Uint8Array(N), wall: new Uint8Array(N), room: new Int16Array(N).fill(-1), door: new Int16Array(N).fill(-1), doors: [], loot: [], hides: [], terms: [], keys: [], lasers: [], lasAt: new Int16Array(N).fill(-1), cams: [], objs: [], routes: {}, vans: def.vans.map(v => ({ x: v[0] * T + 8, y: v[1] * T + 8 })) };
  const ix = (x, y) => y * W + x; w.ix = ix;
  let front = 0; for (const r of def.rooms) front = Math.max(front, r[1] + r[3]);
  w.front = front;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) w.floor[ix(x, y)] = def.train ? '_' : y > front + 2 ? '~' : y > front ? '=' : 'q';
  const wall = (x, y, k) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = ix(x, y); w.wall[i] = k; w.solid[i] = 1; w.sight[i] = k === 1 ? 1 : 0; };
  const chars = []; if (def.train) w.solid.fill(1);
  def.rooms.forEach((r, n) => {
    const [rx, ry, rw, rh, fl, , , rows, , force] = r;
    for (let y = ry - 1; y <= ry + rh; y++) for (let x = rx - 1; x <= rx + rw; x++) {
      const i = ix(x, y), edge = x < rx || y < ry || x >= rx + rw || y >= ry + rh;
      if (edge) { if (w.room[i] < 0 || force) { wall(x, y, 1); w.room[i] = -1; } }
      else { w.wall[i] = 0; w.solid[i] = 0; w.sight[i] = 0; w.room[i] = n; w.floor[i] = fl; }
    }
    rows.forEach((s, y) => [...s].forEach((c, x) => { if (c !== ' ' && x < rw && y < rh) chars.push([c, rx + x, ry + y]); }));
  });
  for (const [dx, dy, dw, dh, ch] of def.decks || []) for (let y = dy; y < dy + dh; y++) for (let x = dx; x < dx + dw; x++) { const i = ix(x, y); if (!w.wall[i] && w.room[i] < 0 && w.floor[i] !== 'P') { w.solid[i] = 0; w.floor[i] = ch; } }
  const addDoor = (x, y, type) => {
    const i = ix(x, y); w.wall[i] = 0; w.solid[i] = 0; w.sight[i] = 0; w.door[i] = w.doors.length;
    const vert = !w.wall[ix(x - 1, y)] && w.door[ix(x - 1, y)] < 0;       // set properly after all doors exist
    w.doors.push({ i, tx: x, ty: y, x: x * T + 8, y: y * T + 8, type, vert });
    const f = [[x, y + 1], [x, y - 1], [x + 1, y], [x - 1, y]].map(p => ix(...p)).find(j => w.room[j] >= 0); w.floor[i] = f != null ? w.floor[f] : 'O'; w.room[i] = f != null ? w.room[f] : -1;
  };
  for (const r of def.rooms) for (const d of (r[8] || '').split(' ').filter(Boolean)) {
    const o = parseInt(d.slice(1), 10), s = d[0], ty = d[d.length - 1];
    addDoor(...(s === 'n' ? [r[0] + o, r[1] - 1] : s === 's' ? [r[0] + o, r[1] + r[3]] : s === 'w' ? [r[0] - 1, r[1] + o] : [r[0] + r[2], r[1] + o]), ty);
  }
  for (const [px, py, s0] of def.put || []) {
    const v = s0[0] === '|', s = v ? s0.slice(1) : s0;
    [...s].forEach((c, k) => { const x = v ? px : px + k, y = v ? py + k : py; if (c === '%') wall(x, y, 2); else if (c === '+') addDoor(x, y, '+'); else { const i = ix(x, y); w.wall[i] = 0; w.sight[i] = 0; w.solid[i] = 0; w.floor[i] = w.floor[ix(x, y - 1)]; w.room[i] = w.room[ix(x, y - 1)]; chars.push([c, x, y]); } });
  }
  for (const d of w.doors) d.vert = !(w.solid[d.i - 1] || w.door[d.i - 1] >= 0) || !(w.solid[d.i + 1] || w.door[d.i + 1] >= 0);
  if (def.dino) { const [dx, dy] = def.dino; w.dino = { x: dx * T, y: dy * T + 22 }; for (let x = dx - 3; x <= dx + 2; x++) { const i = ix(x, dy); w.solid[i] = 1; } }
  for (const [c, x, y] of chars) {
    const i = ix(x, y), px = x * T + 8, py = y * T + 8, above = w.wall[ix(x, y - 1)] === 1;
    if (c >= 'a' && c <= 'f') { (w.routes[c] = w.routes[c] || []).push([x, y]); continue; }
    if (c === 'L') { w.lasAt[i] = 0; w.lasers.push({ i, x: px, y: py, tx: x, ty: y, g: -1 }); continue; }
    if (c === 'K') { w.keys.push({ x: px, y: py }); continue; }
    if (LOOT[c]) {
      const gone = c === '$' && R() < 0.18, L = LOOT[c], val = Math.round((L.lo + (L.hi - L.lo) * R()) / 100) * 100, paint = c === 'J' && above;
      if (gone) continue;
      if (c === 'S' || (c === 'J' && !paint)) w.solid[i] = 1;
      w.loot.push({ id: w.loot.length, c, i, x: px, y: py, val, w: L.w, paint, v: R() * 6 | 0 }); continue;
    }
    if (SOLID.includes(c)) w.solid[i] = 1;
    if (TALL.includes(c)) w.sight[i] = 1;
    if (c === 'H') w.hides.push({ id: w.hides.length, x: px, y: py, i });
    if (c === 'T') w.terms.push({ id: w.terms.length, x: px, y: py, i });
    w.objs.push({ c, tx: x, ty: y, x: px, y: y * T + T, v: (x * 7 + y * 13) % 4, l: false });
  }
  // laser gates: touching laser tiles blink together
  const las = new Map(w.lasers.map(l => [l.i, l])); let g = 0;
  for (const l of w.lasers) { if (l.g >= 0) continue; const st = [l]; l.g = g; while (st.length) { const a = st.pop(); for (const d of [1, -1, W, -W]) { const b = las.get(a.i + d); if (b && b.g < 0) { b.g = g; st.push(b); } } } g++; }
  w.lasGroups = g; w.lasers.forEach((l, k) => { w.lasAt[l.i] = k; });
  for (const l of w.lasers) l.vert = !!(las.get(l.i - W) || las.get(l.i + W));
  const ANG = { s: Math.PI / 2, n: -Math.PI / 2, e: 0, w: Math.PI };
  w.cams = def.cams.map((c, k) => { const a = ANG[c[2]]; return { x: c[0] * T + 8 + Math.cos(a) * 9, y: c[1] * T + 8 + Math.sin(a) * 9, a, ph: k * 1.7, tx: c[0], ty: c[1] }; });
  w.key = w.keys.length ? w.keys[R() * w.keys.length | 0] : null;
  w.total = w.loot.reduce((a, l) => a + l.val, 0);
  const sp = def.spawn; w.spawn = sp ? { x: sp[0] * T + 8, y: sp[1] * T + 9 } : { x: w.vans[0].x + 34, y: w.vans[0].y - 22 };
  w.spawnAt = k => sp ? { x: w.spawn.x, y: w.spawn.y + [0, 16, -16, 32][k % 4] } : { x: w.spawn.x + k * 16, y: w.spawn.y - (k % 2) * 8 };
  w.copAt = v => def.cops ? { x: def.cops[0] * T + 8, y: def.cops[1] * T + 9 } : { x: v.x + 20, y: v.y - 20 };
  return w;
}

/* The live part of the world every player shares comes from the host's snapshot S. */
const near2 = (a, b, r) => { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy < r * r; };
function refreshDoors(w, unlocked, guards, folk) {        // which doors stand open right now
  for (const d of w.doors) {
    const un = unlocked[w.door[d.i]];
    let open = d.type === 'V' ? !!un : false;
    if (d.type !== 'V') {
      for (const g of guards) if (g.st !== 5 && near2(g, d, 17)) { open = true; break; }
      if (!open && (d.type === '+' || un)) for (const p of folk) if (near2(p, d, 17)) { open = true; break; }
    }
    d.un = !!un; d.open = open;
  }
}
const doorPass = (d, guard) => d.type === '+' || d.un || d.open || (guard && d.type === 'E');
function blockedAt(w, x, y, guard) { const tx = x / T | 0, ty = y / T | 0; if (x < 0 || y < 0 || tx >= w.W || ty >= w.H) return true; const i = ty * w.W + tx; if (w.solid[i]) return true; const d = w.door[i]; return d >= 0 && !doorPass(w.doors[d], guard); }
function bodyHits(w, x, y, guard) { return blockedAt(w, x - 4, y - 4, guard) || blockedAt(w, x + 4, y - 4, guard) || blockedAt(w, x - 4, y + 2, guard) || blockedAt(w, x + 4, y + 2, guard); }
function moveBody(w, o, dx, dy, guard) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3));
  for (let k = 0; k < n; k++) {
    const sx = dx / n, sy = dy / n;
    if (sx) { if (!bodyHits(w, o.x + sx, o.y, guard)) o.x += sx; else if (!sy) for (const q of [-1, 1]) if (!bodyHits(w, o.x + sx, o.y + q * 6, guard) && !bodyHits(w, o.x, o.y + q, guard)) { o.y += q * Math.abs(sx) * 0.8; break; } }
    if (sy) { if (!bodyHits(w, o.x, o.y + sy, guard)) o.y += sy; else if (!sx) for (const q of [-1, 1]) if (!bodyHits(w, o.x + q * 6, o.y + sy, guard) && !bodyHits(w, o.x + q, o.y, guard)) { o.x += q * Math.abs(sy) * 0.8; break; } }
  }
}
const sightStop = (w, i) => { if (w.sight[i]) return true; const d = w.door[i]; return d >= 0 && !w.doors[d].open; };
/* Walk a ray tile by tile; returns how far it gets before something solid to the eye. */
function cast(w, x, y, a, max) {
  const dx = Math.cos(a), dy = Math.sin(a); let tx = Math.floor(x / T), ty = Math.floor(y / T);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ix = Math.abs(T / (dx || 1e-9)), iy = Math.abs(T / (dy || 1e-9));
  let nx = Math.abs(((dx > 0 ? (tx + 1) * T : tx * T) - x) / (dx || 1e-9)), ny = Math.abs(((dy > 0 ? (ty + 1) * T : ty * T) - y) / (dy || 1e-9)), d = 0;
  while (d < max) {
    if (nx < ny) { d = nx; nx += ix; tx += sx; } else { d = ny; ny += iy; ty += sy; }
    if (tx < 0 || ty < 0 || tx >= w.W || ty >= w.H) return Math.min(d, max);
    if (sightStop(w, ty * w.W + tx)) return Math.min(d, max);
  }
  return max;
}
function los(w, x0, y0, x1, y1, smokes) {
  const dx = x1 - x0, dy = y1 - y0, d = hyp(dx, dy); if (d < 2) return true;
  if (smokes) for (const s of smokes) { const k = clamp(((s[0] - x0) * dx + (s[1] - y0) * dy) / (d * d), 0, 1); if (hyp(x0 + dx * k - s[0], y0 + dy * k - s[1]) < 24) return false; }
  return cast(w, x0, y0, Math.atan2(dy, dx), d) >= d - 1;
}
/* Breadth-first path over tiles for guards, then straightened so they do not walk like chess rooks. */
const _q = [], _from = new Map();
function findPath(w, x0, y0, x1, y1) {
  const W = w.W, s = (y0 / T | 0) * W + (x0 / T | 0); let e = clamp(y1 / T | 0, 0, w.H - 1) * W + clamp(x1 / T | 0, 0, W - 1);
  const ok = i => { if (w.solid[i]) return false; const d = w.door[i]; return d < 0 || w.doors[d].type !== 'V' || w.doors[d].un; };
  if (!ok(e)) { const c = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1].map(d => e + d).filter(i => i >= 0 && i < w.N && ok(i)); if (!c.length) return null; e = c.sort((a, b) => hyp(a % W * T + 8 - x0, (a / W | 0) * T + 8 - y0) - hyp(b % W * T + 8 - x0, (b / W | 0) * T + 8 - y0))[0]; }
  if (s === e) return [[x1, y1]];
  const prev = new Int32Array(w.N).fill(-1); prev[s] = s; let q = [s], h = 0;
  while (h < q.length) {
    const c = q[h++]; if (c === e) break; const cx = c % W;
    for (const d of [1, -1, W, -W]) { const n = c + d; if (n < 0 || n >= w.N || prev[n] >= 0 || (d === 1 && cx === W - 1) || (d === -1 && cx === 0) || !ok(n)) continue; prev[n] = c; q.push(n); }
  }
  if (prev[e] < 0) return null;
  const pts = []; for (let c = e; c !== s; c = prev[c]) pts.push([c % W * T + 8, (c / W | 0) * T + 9]);
  pts.reverse(); const out = []; let x = x0, y = y0, k = 0;
  while (k < pts.length) { let b = k; for (let j = Math.min(pts.length - 1, k + 9); j > k; j--) if (clearWalk(w, x, y, pts[j][0], pts[j][1])) { b = j; break; } out.push(pts[b]); [x, y] = pts[b]; k = b + 1; }
  return out;
}
function clearWalk(w, x0, y0, x1, y1) { const d = hyp(x1 - x0, y1 - y0), n = Math.ceil(d / 5); for (let i = 1; i <= n; i++) if (bodyHits(w, lerp(x0, x1, i / n), lerp(y0, y1, i / n), true)) return false; return true; }
const camAngle = (c, t) => c.a + Math.sin(t * 0.55 + c.ph) * 0.85;
const laserOn = (g, t, long) => ((t + g * 1.3) % 4) < (long ? 3.1 : 2.5);
const VIEW = { gr: 112, ga: 0.56, cr: 104, ca: 0.42 };           // guard and camera sight: range, half angle

/* The train: a tunnel slides along it from the engine to the back. Everyone works it out from the shared clock. */
const TRAIN = { v: 300, first: 17, every: 36, len: 1500 };
function tunnelNow(w, t) { if (!w.def.train) return null; const n = Math.floor((t - TRAIN.first) / TRAIN.every); if (n < 0) return null; const l = w.W * T - (t - TRAIN.first - n * TRAIN.every) * TRAIN.v; return l + TRAIN.len < -60 ? null : [l, l + TRAIN.len]; }
const inTunnel = (w, t, x) => { const k = tunnelNow(w, t); return !!k && x > k[0] && x < k[1]; };
function tunnelEta(w, t, x) { if (!w.def.train) return 99; const d = (w.W * T - x) / TRAIN.v, n = Math.max(0, Math.ceil((t - TRAIN.first - d) / TRAIN.every)); return TRAIN.first + n * TRAIN.every + d - t; }
const guardRange = (w, t, g) => VIEW.gr * (inTunnel(w, t, g.x) ? 0.55 : 1);
const onCatwalk = (w, x, y) => w.floor[(y / T | 0) * w.W + (x / T | 0)] === 'Y';
