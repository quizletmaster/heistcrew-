/* ---------- pixel art, all drawn in code ---------- */
const INK = '#0b0d1c', SKIN = '#f2c49b';
/* People are 20 x 28 with their feet at y 26. dir: 0 down, 1 right, 2 up, 3 left. frame: 0 stand, 1-4 walk. */
const charCache = new Map();
function person(kind, col, dir, frame) {
  const key = kind + col + dir + frame; let c = charCache.get(key); if (c) return c;
  if (dir === 3) { c = flipX(person(kind, col, 1, frame)); charCache.set(key, c); return c; }
  const dk = shade(col, -0.35), lt = shade(col, 0.3);
  c = spr(20, 28, r => {
    const walk = frame > 0, a = frame === 1 ? 1 : frame === 3 ? -1 : 0, bob = walk && a ? -1 : 0, y = bob, side = dir === 1, up = dir === 2;
    const S = {
      classic: { leg: '#2b2f4a', legD: '#1e2136', shoe: '#11131f', top: col, topD: dk, topL: lt, arm: col, armD: dk, hand: '#1a1c2c' },
      tux: { leg: '#1b1c28', legD: '#12131c', shoe: '#3b2a22', top: '#242636', topD: '#171824', topL: '#3a3d55', arm: '#242636', armD: '#171824', hand: '#f4f4ff' },
      panda: { leg: '#1f2230', legD: '#151722', shoe: '#11131f', top: '#f3f3ef', topD: '#c9cad3', topL: '#ffffff', arm: '#23263a', armD: '#171927', hand: '#11131f' },
      robot: { leg: '#6d7690', legD: '#525a72', shoe: '#363c50', top: '#a3adc4', topD: '#78829c', topL: '#cfd7ea', arm: '#8a94ae', armD: '#66708a', hand: '#3b4258' },
      astro: { leg: '#e8ecf6', legD: '#b9c0d4', shoe: '#6b7390', top: '#f4f6fc', topD: '#bfc6da', topL: '#ffffff', arm: '#e8ecf6', armD: '#b3bbd0', hand: col },
      gold: { leg: '#e0a21c', legD: '#a86f10', shoe: '#7c4f0b', top: '#ffce3a', topD: '#c98a16', topL: '#fff0a0', arm: '#f2b628', armD: '#b87a12', hand: '#fff0a0' },
      guard: { leg: '#26335e', legD: '#1a2444', shoe: '#10131f', top: '#3f5a9e', topD: '#2c4078', topL: '#5d7cc8', arm: '#3f5a9e', armD: '#2c4078', hand: SKIN },
      cop: { leg: '#1c2030', legD: '#131622', shoe: '#0c0e16', top: '#2c3247', topD: '#1d2131', topL: '#454d6b', arm: '#2c3247', armD: '#1d2131', hand: '#11131f' }
    }[kind];
    // legs
    if (side) { const k = frame === 1 ? 3 : frame === 3 ? -3 : 0; r(8 - k, 20, 4, 5, S.legD); r(8 - k, 25, 5, 2, S.shoe); r(8 + k, 20, 4, 5, S.leg); r(8 + k, 25, 5, 2, S.shoe); }
    else { const l = a === 1 ? -2 : 0, q = a === -1 ? -2 : 0; r(6, 20, 3, 5 + l, S.leg); r(11, 20, 3, 5 + q, S.legD); r(6, 25 + l, 3, 2, S.shoe); r(11, 25 + q, 3, 2, S.shoe); }
    // body and arms
    if (side) {
      r(7, 13 + y, 7, 8, S.top); r(7, 13 + y, 2, 8, S.topD); r(12, 14 + y, 1, 5, S.topL);
      const k = a * 2; r(9 - k, 14 + y, 3, 5, S.armD); r(9 - k, 19 + y, 3, 2, S.hand);
    } else {
      r(5, 13 + y, 10, 8, S.top); r(13, 14 + y, 2, 7, S.topD); r(5, 13 + y, 2, 5, S.topL);
      r(3, 14 + y + a, 2, 5, S.arm); r(3, 19 + y + a, 2, 2, S.hand); r(15, 14 + y - a, 2, 5, S.armD); r(15, 19 + y - a, 2, 2, S.hand);
    }
    const hx = side ? 6 : 5, F = (x, yy, w, h, k) => r(x, yy + y, w, h, k);
    if (kind === 'classic') {
      F(hx, 5, 10, 8, '#23263a'); F(hx + 8, 6, 2, 7, '#181a29');
      if (!up) { const e = side ? 4 : 0; F(hx + 1 + e, 7, side ? 5 : 8, 3, SKIN); if (side) { F(hx + 7, 7, 2, 3, '#fff'); F(hx + 8, 8, 1, 2, INK); } else { F(hx + 1, 7, 3, 3, '#fff'); F(hx + 6, 7, 3, 3, '#fff'); F(hx + 2, 8, 2, 2, INK); F(hx + 6, 8, 2, 2, INK); } }
      F(hx, 2, 10, 4, dk); F(hx + 1, 1, 8, 1, dk); F(hx, 5, 10, 1, lt); F(hx + 1, 2, 3, 2, col); F(hx + 4, 0, 2, 1, lt);
      if (!side && !up) { F(9, 13, 2, 4, dk); F(8, 14, 1, 3, '#fff'); F(11, 14, 1, 3, '#fff'); F(7, 18, 6, 2, dk); }
      if (up) { F(7, 13, 6, 3, dk); }
    } else if (kind === 'tux') {
      F(hx, 4, 10, 9, SKIN); F(hx + 8, 5, 2, 8, '#d99f77'); F(hx, 2, 10, 4, '#4a2f22'); F(hx + 1, 1, 8, 1, '#4a2f22'); F(hx + 2, 2, 5, 1, '#7a5238');
      if (up) F(hx, 3, 10, 7, '#4a2f22');
      else if (side) { F(hx, 3, 3, 7, '#4a2f22'); F(hx + 3, 7, 7, 3, INK); F(hx + 7, 8, 2, 1, '#fff'); }
      else { F(hx, 7, 10, 3, INK); F(hx + 2, 8, 2, 1, '#fff'); F(hx + 6, 8, 2, 1, '#fff'); F(hx + 3, 11, 4, 1, '#b56a55'); F(8, 13, 4, 7, '#f4f4ff'); F(8, 13, 4, 2, col); F(9, 14, 2, 1, dk); F(9, 17, 1, 1, INK); }
    } else if (kind === 'panda') {
      F(hx, 3, 10, 10, '#f3f3ef'); F(hx + 8, 5, 2, 8, '#cfd0d8'); F(hx - 1, 1, 4, 4, '#1b1d2b'); F(hx + 7, 1, 4, 4, '#1b1d2b');
      if (!up) { if (side) { F(hx + 6, 6, 3, 4, '#1b1d2b'); F(hx + 7, 7, 1, 1, '#fff'); F(hx + 9, 9, 1, 2, '#1b1d2b'); } else { F(hx + 1, 6, 3, 4, '#1b1d2b'); F(hx + 6, 6, 3, 4, '#1b1d2b'); F(hx + 2, 7, 1, 1, '#fff'); F(hx + 7, 7, 1, 1, '#fff'); F(hx + 4, 9, 2, 2, '#1b1d2b'); } }
      F(hx, 12, 10, 2, col); F(hx + 6, 13, 3, 4, dk);
    } else if (kind === 'robot') {
      F(hx, 3, 10, 10, '#a3adc4'); F(hx + 8, 4, 2, 9, '#78829c'); F(hx, 3, 10, 1, '#dfe6f5'); F(hx + 4, 0, 2, 3, '#78829c'); F(hx + 4, 0, 2, 1, col);
      if (!up) { F(side ? hx + 4 : hx + 1, 6, side ? 6 : 8, 4, '#12141f'); F(side ? hx + 7 : hx + 2, 7, 2, 2, col); if (!side) { F(hx + 6, 7, 2, 2, col); F(hx + 3, 11, 4, 1, '#525a72'); F(8, 15, 4, 3, '#12141f'); F(8, 15, 2, 1, col); F(10, 17, 2, 1, '#ffd23a'); } } else { F(hx + 2, 6, 6, 4, '#78829c'); F(hx + 3, 7, 1, 2, '#12141f'); F(hx + 6, 7, 1, 2, '#12141f'); }
    } else if (kind === 'astro') {
      F(hx - 1, 2, 12, 11, '#f4f6fc'); F(hx, 1, 10, 1, '#f4f6fc'); F(hx + 9, 3, 2, 10, '#bfc6da');
      if (!up) { const x = side ? hx + 3 : hx + 1, ww = side ? 8 : 8; F(x, 4, ww, 7, '#1d3f78'); F(x, 4, ww, 2, '#3d7fd0'); F(x + 1, 5, 2, 2, '#d9f1ff'); F(x + ww - 2, 9, 1, 1, '#7fc4ff'); }
      if (!side) { if (up) { F(6, 13, 8, 7, '#c5ccdf'); F(7, 14, 6, 4, col); } else { F(7, 15, 6, 3, '#5b6484'); F(8, 16, 1, 1, col); F(10, 16, 1, 1, '#ff6a5e'); } }
    } else if (kind === 'gold') {
      F(hx, 4, 10, 9, '#ffce3a'); F(hx + 8, 5, 2, 8, '#c98a16'); F(hx, 2, 10, 3, '#fff0a0'); F(hx, 1, 2, 2, '#ffce3a'); F(hx + 4, 0, 2, 2, '#ffce3a'); F(hx + 8, 1, 2, 2, '#ffce3a'); F(hx + 4, 2, 2, 2, col);
      if (!up) { if (side) { F(hx + 6, 7, 3, 2, INK); F(hx + 7, 7, 1, 1, '#fff'); } else { F(hx + 2, 7, 2, 2, INK); F(hx + 6, 7, 2, 2, INK); F(hx + 3, 11, 4, 1, '#a86f10'); F(hx + 1, 5, 1, 3, '#fffbe0'); F(9, 14, 2, 4, '#fff0a0'); } }
    } else {                                            // guards and police
      const cop = kind === 'cop', cap = cop ? '#3a4360' : '#26335e';
      F(hx, 5, 10, 8, SKIN); F(hx + 8, 6, 2, 7, '#d99f77');
      if (up) F(hx, 5, 10, 5, '#5a3a28'); else if (side) { F(hx, 6, 3, 4, '#5a3a28'); F(hx + 7, 7, 1, 2, INK); F(hx + 6, 10, 4, 1, '#5a3a28'); } else { F(hx + 2, 7, 1, 2, INK); F(hx + 7, 7, 1, 2, INK); F(hx + 3, 10, 4, 1, '#5a3a28'); }
      F(hx - 1, 1, 12, 4, cap); F(hx, 0, 10, 1, cap); F(hx - 1, 1, 12, 1, shade(cap, 0.25)); if (!up) { F(side ? hx + 5 : hx, 5, side ? 7 : 10, 1, INK); F(side ? hx + 8 : hx + 4, 2, 2, 2, '#ffd23a'); }
      if (!side && !up) { F(12, 14, 2, 2, '#ffd23a'); F(9, 13, 2, 5, INK); } r(side ? 7 : 5, 19 + y, side ? 7 : 10, 1, INK); if (!up) r(side ? 11 : 9, 19 + y, 2, 1, '#ffd23a');
    }
  }, INK);
  charCache.set(key, c); return c;
}
const sack = [0, 1, 2].map(n => spr(18, 18, r => { const w = 8 + n * 3, x = 9 - w / 2, y = 15 - (7 + n * 2); r(x, y + 1, w, 6 + n * 2, '#b08a56'); r(x + 1, y, w - 2, 8 + n * 2, '#b08a56'); r(x + w - 3, y + 2, 2, 5 + n * 2, '#7d5f38'); r(x + 1, y + 1, 2, 3, '#d7b27c'); r(7, y - 2, 4, 2, '#8d6d42'); r(8, y + 3, 2, 3 + n, '#2f7a45'); }, INK));

/* ---------- furniture: 16 wide, taller than a tile, standing on its bottom edge ---------- */
const FURN = {
  n: h => spr(18, 22, r => { r(1, 6, 16, 8, '#8a5b3a'); r(1, 6, 16, 2, '#b07a50'); r(1, 14, 16, 6, '#5e3b27'); r(3, 15, 5, 4, '#74492f'); r(10, 15, 5, 4, '#74492f'); r(5, 1, 8, 6, '#1c2033'); r(6, 2, 6, 4, ['#58d8ff', '#7dff9a', '#ffd23a', '#58d8ff'][h]); r(8, 7, 2, 1, '#444b66'); r(13, 9, 3, 3, '#f2f2ff'); r(4, 10, 6, 2, '#c9cfe6'); }, INK),
  k: h => spr(18, 20, r => { r(1, 4, 16, 6, '#d8b98a'); r(1, 4, 16, 1, '#fbe6c0'); r(1, 10, 16, 8, '#7a4b32'); r(1, 10, 16, 1, '#4d2d1e'); r(3, 12, 12, 5, '#935d3f'); if (h === 1) { r(6, 0, 5, 5, '#39415e'); r(7, 1, 3, 2, '#7dff9a'); } if (h === 3) { r(5, 5, 4, 2, '#fff'); r(11, 3, 2, 3, '#5fd0ff'); } }),
  r: h => spr(18, 32, r => { r(1, 1, 16, 29, '#5a3c2a'); r(2, 2, 14, 26, '#38241a'); for (let i = 0; i < 4; i++) { const y = 3 + i * 6; let x = 3; const c = ['#c8504a', '#4a90c8', '#d8b84a', '#5fae6a', '#9a6ac0', '#e0e0ec']; for (let k = 0; x < 15; k++) { const w = 1 + ((k + i + h) % 3 ? 1 : 0); r(x, y + ((k * 3 + h) % 2), w, 4, c[(k * 5 + i * 3 + h) % 6]); x += w + ((k + h) % 4 === 3 ? 1 : 0); } r(2, y + 4, 14, 1, '#7d573d'); } r(1, 28, 16, 2, '#7d573d'); }, INK),
  t: h => spr(18, 20, r => { r(1, 3, 16, 11, '#1f7a4c'); r(1, 3, 16, 1, '#c89a4a'); r(1, 13, 16, 2, '#c89a4a'); r(3, 15, 2, 4, '#5e3b27'); r(13, 15, 2, 4, '#5e3b27'); r(4 + h, 6, 3, 4, '#fff'); r(5 + h, 7, 1, 1, '#ff4a4a'); r(10, 8, 3, 2, '#ff5a5a'); r(10, 7, 3, 1, '#ffd23a'); r(8, 11, 2, 1, '#58a8ff'); }, INK),
  q: h => spr(18, 22, r => { r(1, 5, 16, 10, '#f1ecf6'); r(1, 5, 16, 1, '#ffffff'); r(1, 13, 16, 4, '#c9c1d8'); for (let i = 0; i < 4; i++) r(2 + i * 4, 15, 2, 2, '#f1ecf6'); r(3, 17, 2, 3, '#5e3b27'); r(13, 17, 2, 3, '#5e3b27'); r(8, 2, 2, 5, '#ffd23a'); r(8, 0, 2, 2, '#fff0a0'); r(3, 8, 4, 3, '#a9b4d0'); r(4, 9, 2, 1, h & 1 ? '#c8504a' : '#5fae4a'); r(11, 8, 4, 3, '#a9b4d0'); r(12, 9, 2, 1, h & 1 ? '#e0a21c' : '#c8504a'); }, INK),
  s: h => spr(18, 30, r => { const c = ['#e0457a', '#4a7ae0', '#e0a03a', '#8a4ae0'][h]; r(2, 2, 14, 26, c); r(2, 2, 3, 26, shade(c, 0.3)); r(13, 2, 3, 26, shade(c, -0.3)); r(4, 0, 10, 3, '#ffe08a'); r(4, 8, 10, 7, '#10121e'); r(5, 9, 2, 5, '#fff'); r(8, 9, 2, 5, '#ffd23a'); r(11, 9, 2, 5, '#fff'); r(5, 11, 2, 1, '#ff4a4a'); r(11, 11, 2, 1, '#4ac86a'); r(4, 17, 10, 3, '#2a2d44'); r(5, 18, 2, 1, '#ff6a5e'); r(9, 18, 2, 1, '#7dff9a'); r(5, 23, 8, 3, '#10121e'); r(16, 8, 1, 6, '#c9cfe6'); r(16, 6, 2, 2, '#ff4a4a'); }, INK),
  u: h => spr(18, 20, r => { const c = ['#a8455a', '#456aa8', '#a8455a', '#6a45a8'][h & 1]; r(1, 3, 16, 6, shade(c, -0.15)); r(1, 3, 16, 2, shade(c, 0.25)); r(1, 9, 16, 6, c); r(1, 15, 16, 3, shade(c, -0.4)); r(8, 9, 1, 6, shade(c, -0.3)); r(2, 10, 5, 1, shade(c, 0.2)); r(10, 10, 5, 1, shade(c, 0.2)); }, INK),
  p: h => spr(20, 28, r => { r(6, 19, 8, 7, '#b5623c'); r(6, 19, 8, 2, '#d98456'); r(12, 21, 2, 5, '#8a4428'); const g = ['#2f8a50', '#46b06a', '#256e40']; for (const [x, y, w, k] of [[8, 6, 4, 0], [3, 9, 6, 1], [11, 8, 6, 0], [5, 13, 10, 2], [2, 14, 5, 0], [13, 13, 5, 1], [7, 3, 5, 1], [9, 10, 4, 1]]) { r(x, y, w, 4, g[k]); r(x + 1, y - 1, w - 2, 1, g[(k + 1) % 3]); } }, INK),
  i: h => spr(18, 34, r => { r(3, 26, 12, 6, '#8a8298'); r(3, 26, 12, 2, '#c4bdd2'); if (h % 2) { r(5, 10, 8, 16, '#cfc8dc'); r(11, 10, 2, 16, '#978fa8'); r(6, 3, 6, 7, '#dcd6e6'); r(10, 4, 2, 6, '#a29ab2'); r(3, 12, 2, 7, '#bdb6cc'); r(13, 11, 2, 4, '#978fa8'); r(14, 7, 2, 5, '#bdb6cc'); r(7, 6, 1, 1, '#5a5468'); r(9, 6, 1, 1, '#5a5468'); } else { r(6, 6, 6, 20, '#d6d0e0'); r(10, 6, 2, 20, '#978fa8'); r(4, 3, 10, 4, '#e6e1ee'); r(4, 3, 10, 1, '#fff'); r(7, 9, 1, 15, '#b4adc4'); } }, INK),
  z: h => spr(18, 22, r => { r(1, 4, 16, 16, '#a8753f'); r(1, 4, 16, 5, '#cf9a5c'); r(1, 9, 16, 1, '#6b4522'); r(2, 11, 14, 1, '#7d5429'); r(2, 17, 14, 1, '#7d5429'); r(3, 10, 2, 9, '#8a5f30'); r(13, 10, 2, 9, '#8a5f30'); if (h & 1) { r(7, 12, 4, 4, '#e04a4a'); r(8, 13, 2, 2, '#fff'); } }, INK),
  x: h => spr(18, 24, r => { r(2, 13, 14, 9, '#6a4a86'); r(2, 13, 14, 2, '#9a76ba'); r(3, 3, 12, 10, '#24405a'); r(3, 3, 12, 1, '#c8f0ff'); r(3, 3, 1, 10, '#86c4e0'); r(14, 3, 1, 10, '#5a90ac'); [() => { r(7, 7, 4, 6, '#d8784a'); r(8, 5, 2, 2, '#b05a34'); }, () => { r(6, 9, 6, 3, '#d8d0c0'); r(8, 6, 3, 3, '#f0e8d8'); }, () => { r(6, 6, 2, 7, '#c0c8d8'); r(10, 6, 2, 7, '#c0c8d8'); r(6, 6, 6, 2, '#e8eefa'); }, () => { r(7, 8, 5, 4, '#5fae8a'); r(8, 6, 3, 2, '#7fd0aa'); }][h](); r(5, 4, 1, 5, '#ffffff'); }, INK),
  m: h => spr(18, 32, r => { r(2, 2, 14, 28, '#4a7ab8'); r(2, 2, 14, 5, '#2f5a94'); r(4, 3, 10, 2, '#ffe08a'); r(4, 9, 10, 7, '#10121e'); r(5, 10, 8, 5, '#58d8ff'); r(6, 11, 5, 1, '#fff'); r(4, 18, 6, 4, '#d5dcef'); r(12, 18, 2, 2, '#7dff9a'); r(5, 25, 8, 2, '#10121e'); r(14, 2, 2, 28, '#2f5a94'); }, INK),
  w: h => spr(18, 32, r => { r(2, 2, 14, 28, '#d8455a'); r(2, 2, 3, 28, '#f07a8a'); r(5, 5, 8, 15, '#141726'); const c = ['#ffd23a', '#58d8ff', '#7dff9a', '#ff9a4a']; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) r(6 + x * 2 + (x > 0 ? x - 1 : 0), 6 + y * 5, 2, 3, c[(x + y + h) % 4]); r(14, 8, 1, 4, '#ffe08a'); r(5, 23, 8, 3, '#141726'); }, INK),
  v: h => spr(18, 32, r => { r(1, 1, 16, 29, '#2a3148'); r(2, 2, 14, 26, '#161a2a'); for (let i = 0; i < 6; i++) { r(3, 3 + i * 4, 12, 3, '#333c58'); r(4, 4 + i * 4, 1, 1, i % 2 ? '#7dff9a' : '#58d8ff'); r(6, 4 + i * 4, 1, 1, (i + h) % 3 ? '#7dff9a' : '#ff6a5e'); r(9, 4 + i * 4, 5, 1, '#1b2134'); } r(1, 1, 2, 29, '#434d6e'); }, INK),
  T: h => spr(20, 28, r => { r(1, 13, 18, 13, '#39415e'); r(1, 13, 18, 2, '#5b668c'); r(3, 1, 14, 11, '#1a1e30'); r(4, 2, 12, 9, '#0c3a34'); r(5, 3, 6, 1, '#2fe6c8'); r(5, 5, 9, 1, '#2fe6c8'); r(5, 7, 4, 1, '#2fe6c8'); r(5, 9, 7, 1, '#2fe6c8'); r(3, 16, 14, 3, '#1a1e30'); for (let i = 0; i < 6; i++) r(4 + i * 2, 17, 1, 1, '#c9cfe6'); r(15, 21, 2, 2, '#ff6a5e'); }, INK),
  H: h => spr(18, 34, r => { r(1, 1, 16, 31, '#5f7494'); r(1, 1, 16, 2, '#8fa8cc'); r(9, 2, 1, 30, '#33415a'); r(15, 2, 2, 30, '#465874'); for (const x of [3, 11]) { r(x, 6, 4, 1, '#33415a'); r(x, 8, 4, 1, '#33415a'); r(x, 10, 4, 1, '#33415a'); } r(7, 17, 1, 4, '#dfe8fa'); r(11, 17, 1, 4, '#dfe8fa'); }, INK)
};
const furnCache = {};
const furn = (c, v) => furnCache[c + v] || (furnCache[c + v] = FURN[c](v));

/* ---------- loot ---------- */
const lootCache = {};
function lootSprite(l) {
  const k = l.c + (l.paint ? 'p' : '') + l.v; if (lootCache[k]) return lootCache[k];
  const v = l.v, gem = ['#ff4a7a', '#4ad0ff', '#7dff7a', '#ffb03a', '#c07aff', '#ffffff'][v];
  return lootCache[k] = l.c === '$' ? spr(16, 14, r => { for (const [x, y] of [[1, 6], [7, 7], [4, 2]]) { r(x, y, 8, 5, '#4aa35e'); r(x, y, 8, 2, '#8fe09a'); r(x + 3, y, 2, 5, '#f4f0d8'); r(x, y + 4, 8, 1, '#2c6e3e'); } }, INK)
    : l.c === 'G' ? spr(18, 18, r => { const b = (x, y) => { r(x, y, 7, 4, '#e8a51e'); r(x + 1, y - 1, 6, 2, '#fff0a0'); r(x, y + 3, 7, 1, '#a86f10'); }; b(1, 11); b(9, 11); b(5, 7); r(1, 15, 15, 2, '#6b4522'); }, INK)
      : l.c === 'S' ? spr(18, 26, r => { r(1, 3, 16, 20, '#6b7590'); r(1, 3, 16, 2, '#a9b4d0'); r(14, 4, 3, 19, '#49526b'); r(3, 7, 11, 13, '#535d78'); r(3, 7, 11, 1, '#39425a'); r(5, 10, 6, 6, '#c9d2ea'); r(6, 9, 4, 8, '#c9d2ea'); r(7, 11, 2, 4, '#2a3148'); r(12, 11, 1, 5, '#ffd23a'); r(3, 23, 3, 1, '#2a3148'); r(12, 23, 3, 1, '#2a3148'); }, INK)
        : l.paint ? spr(18, 14, r => { r(1, 1, 16, 12, '#c89a4a'); r(1, 1, 16, 1, '#ffe08a'); r(3, 3, 12, 8, ['#2f5a94', '#a8455a', '#1f7a4c', '#4a2f78', '#d8784a', '#24405a'][v]); r(3, 8, 12, 3, ['#4aa35e', '#ffd9a0', '#8fe09a', '#ff7ad8', '#7a2f3a', '#ffd23a'][v]); r(5 + v, 4, 3, 3, ['#ffe08a', '#fff', '#ffd23a', '#fff', '#fff0a0', '#ff6a5e'][v]); r(9 - v % 3, 7, 2, 3, INK); }, INK)
          : spr(18, 28, r => { r(3, 17, 12, 9, '#7a4a5e'); r(3, 17, 12, 2, '#b07a90'); r(2, 15, 14, 2, '#d8c8a0'); r(4, 13, 10, 2, '#5a2f42'); if (v % 3 === 0) { r(6, 6, 6, 6, gem); r(7, 5, 4, 1, shade(gem, 0.5)); r(7, 6, 2, 3, '#fff'); r(7, 12, 4, 1, shade(gem, -0.3)); } else if (v % 3 === 1) { r(5, 8, 8, 4, '#ffd23a'); r(5, 5, 2, 3, '#ffd23a'); r(8, 4, 2, 4, '#ffd23a'); r(11, 5, 2, 3, '#ffd23a'); r(8, 9, 2, 2, gem); r(5, 11, 8, 1, '#c98a16'); } else { r(6, 3, 6, 5, '#ffd23a'); r(8, 8, 2, 3, '#c98a16'); r(6, 11, 6, 2, '#ffd23a'); r(4, 4, 2, 3, '#c98a16'); r(12, 4, 2, 3, '#c98a16'); r(7, 4, 2, 2, '#fff0a0'); } }, INK);
}
const KEYCARD = spr(14, 12, r => { r(1, 2, 12, 8, '#f4f4ff'); r(1, 2, 12, 2, '#ff6a5e'); r(3, 5, 3, 3, '#7a9bff'); r(8, 6, 4, 1, '#8a90a8'); }, INK);
const DUCK = spr(14, 14, r => { r(3, 6, 8, 6, '#ffd23a'); r(5, 2, 6, 6, '#ffd23a'); r(10, 5, 3, 2, '#ff8a3a'); r(8, 4, 1, 1, INK); r(3, 7, 3, 2, '#e0a21c'); r(4, 11, 7, 1, '#c98a16'); }, INK);

/* ---------- vans and cars ---------- */
const VANC = { black: ['#343a56', '#4d5680', '#20243a'], taco: ['#ffb03a', '#ffd98a', '#c9701e'], flame: ['#a82438', '#d8485a', '#6a1424'] };
const vanSide = id => spr(66, 44, r => {
  const [c, l, d] = VANC[id] || VANC.black;
  r(3, 6, 50, 26, c); r(53, 14, 9, 18, c); r(52, 9, 5, 6, c); r(3, 6, 50, 7, l); r(3, 13, 50, 1, d); r(3, 28, 60, 5, d); r(50, 13, 9, 8, '#9fe0ff'); r(51, 14, 3, 6, '#e6f8ff'); r(40, 14, 8, 8, '#9fe0ff'); r(41, 15, 2, 6, '#e6f8ff'); r(48, 13, 1, 16, d); r(38, 14, 1, 16, d); r(4, 14, 1, 16, d); r(44, 25, 3, 1, '#10121e');
  r(60, 24, 3, 4, '#fff0a0'); r(2, 24, 2, 5, '#ff4a4a'); r(60, 30, 4, 3, '#8a90a8'); r(1, 30, 3, 3, '#8a90a8');
  if (id === 'taco') { r(8, 14, 26, 11, '#fff3d6'); r(8, 14, 26, 3, '#e04a4a'); for (let i = 0; i < 4; i++) r(11 + i * 6, 14, 3, 3, '#fff'); r(14, 19, 14, 5, '#e0a21c'); r(15, 18, 12, 2, '#5fae4a'); r(16, 18, 2, 1, '#ff4a4a'); r(22, 18, 2, 1, '#ff4a4a'); }
  else if (id === 'flame') { for (const [x, y, w, h, k] of [[34, 22, 24, 6, '#ffb03a'], [26, 20, 14, 5, '#ff7a2a'], [18, 24, 18, 4, '#ff7a2a'], [40, 24, 18, 4, '#fff0a0'], [12, 22, 8, 3, '#ff7a2a'], [30, 25, 12, 3, '#ffb03a'], [46, 20, 10, 4, '#ff7a2a']]) r(x, y, w, h, k); }
  else { r(10, 19, 24, 2, '#2fe6c8'); r(12, 22, 16, 1, '#5b668c'); }
  for (const x of [11, 45]) { r(x, 28, 11, 11, '#10121e'); r(x + 1, 27, 9, 13, '#10121e'); r(x + 3, 31, 5, 5, '#8a90a8'); r(x + 4, 32, 3, 3, '#dfe6f5'); }
}, INK);
const carTop = (c, kind) => spr(28, 46, r => {
  const l = shade(c, 0.3), d = shade(c, -0.35);
  for (const [x, y] of [[2, 8], [23, 8], [2, 32], [23, 32]]) r(x, y, 3, 8, '#10121e');
  r(4, 3, 20, 40, c); r(6, 1, 16, 44, c); r(4, 4, 3, 38, l); r(21, 4, 3, 38, d);
  if (kind === 'van') { r(6, 5, 16, 6, '#9fe0ff'); r(7, 6, 6, 3, '#e6f8ff'); r(7, 13, 14, 27, l); r(8, 14, 12, 25, c); r(13, 14, 2, 25, d); r(6, 2, 4, 2, '#fff0a0'); r(18, 2, 4, 2, '#fff0a0'); r(6, 42, 4, 2, '#ff4a4a'); r(18, 42, 4, 2, '#ff4a4a'); }
  else { r(7, 11, 14, 7, '#9fe0ff'); r(8, 12, 5, 4, '#e6f8ff'); r(7, 31, 14, 5, '#5a90ac'); r(8, 18, 12, 13, shade(c, 0.15)); r(5, 2, 4, 2, '#fff0a0'); r(19, 2, 4, 2, '#fff0a0'); r(5, 42, 4, 2, '#ff4a4a'); r(19, 42, 4, 2, '#ff4a4a'); if (kind === 'cop') { r(4, 14, 3, 18, '#f4f6fc'); r(21, 14, 3, 18, '#f4f6fc'); r(8, 22, 6, 4, '#ff4a5a'); r(14, 22, 6, 4, '#4a7aff'); } if (kind === 'taxi') { r(10, 23, 8, 4, '#10121e'); r(11, 24, 6, 2, '#fff'); } }
}, INK);
const ART = { vans: {}, carsTop: [], built: false };
function buildArt() {
  for (const id of VANS) { ART.vans[id] = vanSide(id); ART.vans[id + 'T'] = carTop(VANC[id][0], 'van'); }
  ART.vanL = {}; for (const id of VANS) ART.vanL[id] = flipX(ART.vans[id]);
  ART.carsTop = ['#c8504a', '#4a90c8', '#e0e0ec', '#5fae6a', '#ffc83a'].map((c, i) => carTop(c, i === 4 ? 'taxi' : 'car')); ART.cop = carTop('#23283c', 'cop');
  ART.works = spr(28, 26, r => { r(2, 8, 24, 8, '#f4f6fc'); for (let i = 0; i < 4; i++) r(2 + i * 6, 8, 3, 8, '#ff6a3a'); r(4, 16, 3, 8, '#8a90a8'); r(21, 16, 3, 8, '#8a90a8'); r(4, 3, 4, 4, '#ffb03a'); r(20, 3, 4, 4, '#ffb03a'); r(2, 8, 24, 1, '#fff'); }, INK);
  ART.oil = spr(26, 18, r => { r(5, 4, 16, 10, '#1a1230'); r(3, 6, 20, 6, '#1a1230'); r(8, 6, 7, 2, '#6a4ad0'); r(12, 9, 6, 2, '#2fa0c8'); r(6, 10, 4, 1, '#c84aa0'); });
}
/* Ability and item icons, 16 x 16 */
const ICON = {
  hacker: spr(16, 16, r => { r(2, 3, 12, 8, '#1a1e30'); r(3, 4, 10, 6, '#0c5a50'); r(4, 5, 4, 1, '#2fe6c8'); r(4, 7, 6, 1, '#2fe6c8'); r(6, 11, 4, 2, '#5b668c'); r(4, 13, 8, 1, '#8a94ae'); }, INK),
  lookout: DUCK, cracker: spr(16, 16, r => { r(3, 9, 6, 5, '#ff6a5e'); r(4, 7, 5, 3, '#ff9a8e'); r(6, 5, 4, 3, '#ffd23a'); for (const [x, y, c] of [[11, 2, '#58d8ff'], [8, 1, '#7dff9a'], [13, 6, '#ff7ad8'], [11, 8, '#ffd23a'], [5, 2, '#ff7ad8'], [13, 11, '#58d8ff']]) r(x, y, 2, 2, c); }, INK),
  driver: spr(16, 16, r => { r(3, 2, 10, 12, '#2a3148'); r(2, 3, 12, 10, '#2a3148'); r(5, 4, 6, 3, '#9fb2e0'); r(4, 9, 3, 3, '#9fb2e0'); r(9, 9, 3, 3, '#9fb2e0'); r(6, 6, 4, 4, '#7a9bff'); }, INK),
  smoke: spr(16, 16, r => { r(5, 5, 7, 9, '#5b668c'); r(5, 5, 2, 9, '#8a94ae'); r(6, 3, 4, 2, '#c9cfe6'); r(5, 8, 7, 2, '#ffd23a'); r(10, 1, 2, 2, '#ffffff'); }, INK),
  key: spr(16, 16, r => { r(2, 5, 6, 6, '#ffd23a'); r(4, 7, 2, 2, INK); r(8, 7, 6, 2, '#ffd23a'); r(11, 9, 1, 2, '#e0a21c'); r(13, 9, 1, 3, '#e0a21c'); }, INK),
  shoes: spr(16, 16, r => { r(3, 5, 5, 7, '#58d8ff'); r(3, 9, 11, 3, '#58d8ff'); r(8, 8, 4, 1, '#fff'); r(2, 12, 12, 2, '#fff'); r(4, 6, 2, 2, '#c8f0ff'); }, INK),
  bigbag: spr(16, 16, r => { r(2, 6, 12, 8, '#b08a56'); r(3, 5, 10, 1, '#b08a56'); r(5, 2, 6, 3, '#7d5f38'); r(6, 3, 4, 2, '#0000'); r(7, 8, 2, 4, '#2f7a45'); r(3, 7, 2, 4, '#d7b27c'); }, INK),
  coin: spr(12, 12, r => { r(3, 1, 6, 10, '#ffd23a'); r(1, 3, 10, 6, '#ffd23a'); r(2, 2, 8, 8, '#ffd23a'); r(3, 3, 2, 5, '#fff0a0'); r(6, 3, 1, 6, '#c98a16'); r(8, 4, 2, 5, '#e0a21c'); }, INK)
};
