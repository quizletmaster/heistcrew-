/* ---------- the train: scenery rushing past, tunnels, wheels, the engine ---------- */
const PINES = [0, 1, 2].map(n => spr(30, 44, r => { const h = 34 + n * 3, top = 40 - h; r(13, 36, 4, 7, '#4a3324'); for (let i = 0; i < 4; i++) { const y = top + 4 + i * (h / 5) | 0, w = 7 + i * 6, x = 15 - w / 2 | 0; for (let k = 0; k < 9; k++) { const ww = Math.max(2, w * (0.35 + k / 13)) | 0; r(15 - (ww >> 1), y + k, ww, 1, k > 5 ? '#1f4a3c' : '#2f6a50'); } r(15 - (w >> 2), y + 1, w >> 1, 2, '#eef4ff'); r(x + 1, y + 6, 4, 1, '#dfeaff'); } r(14, top + 1, 2, 4, '#eef4ff'); }, '#16302c'));
let _strip = null, _brick = null;
function trainStrip(h) {                                   // one long tile of night countryside, repeated for ever
  if (_strip) return _strip; const W = 960, c = _strip = mk(W, h), g = c.g, r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, hh | 0); if (x + w > W) g.fillRect(x - W | 0, y | 0, w | 0, hh | 0); }, R = rng(41);
  r(0, 0, W, h, '#bccbe8'); for (let i = 0; i < 260; i++) { const y = R() * h; r(R() * W, y, 14 + R() * 46, 1, R() < 0.5 ? '#d6e2f8' : '#a5b6d8'); }
  r(0, 70, W, 182, '#7f86a0'); r(0, 66, W, 4, '#dbe6fa'); for (let i = 0; i < 900; i++) r(R() * W, 72 + R() * 178, 5 + R() * 18, 1, ['#6d748e', '#9299b3', '#5f6680'][R() * 3 | 0]);
  for (let x = 0; x < W; x += 16) { r(x, 92, 7, 126, '#5a4334'); r(x, 92, 7, 2, '#7d6250'); r(x + 6, 92, 1, 126, '#3f2e24'); } for (const y of [108, 198]) { r(0, y, W, 5, '#4a5068'); r(0, y, W, 2, '#d6def0'); }
  r(0, 252, W, 56, '#4a4d66'); r(0, 250, W, 3, '#e6eefc'); r(0, 307, W, 4, '#e6eefc'); for (let i = 0; i < 240; i++) r(R() * W, 254 + R() * 52, 8 + R() * 22, 1, R() < 0.5 ? '#565a76' : '#3f425a'); for (let x = 0; x < W; x += 40) r(x, 283, 20, 2, '#e8d48a');
  const P = [...Array(26)].map((_, i) => [i * 37 + R() * 20, i % 5 ? 16 + R() * 14 : -14 + R() * 12, i]).concat([...Array(22)].map((_, i) => [i * 44 + R() * 24, 312 + R() * 34, i + 1])).sort((a, b) => a[1] - b[1]);
  for (const [x, y, n] of P) { const s = PINES[n % 3]; g.globalAlpha = 0.35; r(x + 4, y + 40, 24, 4, '#7d8cb4'); g.globalAlpha = 1; for (const o of [0, -W]) g.drawImage(s, x + o | 0, y | 0); }
  for (let x = 120; x < W; x += 320) { r(x, 20, 3, 48, '#4a3324'); r(x - 8, 24, 19, 2, '#4a3324'); r(x - 8, 22, 2, 2, '#dfeaff'); r(x + 9, 22, 2, 2, '#dfeaff'); }
  return c;
}
function brick(h) { if (_brick) return _brick; const c = _brick = mk(192, h), g = c.g, r = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); }; for (const [a, b] of [[0, 66], [310, h]]) { r(0, a, 192, b - a, '#4a4458'); for (let y = a; y < b; y += 8) for (let x = -8; x < 192; x += 16) { const o = (y / 8 & 1) * 8; r(x + o + 1, y + 1, 14, 6, hash(x * 3 + y) % 3 ? '#5a5368' : '#665e76'); r(x + o + 1, y + 1, 14, 1, '#776e88'); } } r(0, 62, 192, 5, '#2c2838'); r(0, 309, 192, 4, '#2c2838'); return c; }
function trainBack(g, W, H, w, t, cx, cy) {
  const h = w.H * T, s = trainStrip(h), k = ((t * TRAIN.v + cx) % s.width + s.width) % s.width; for (let x = -k; x < W; x += s.width) g.drawImage(s, x | 0, -cy);
  const tn = tunnelNow(w, t); if (!tn) return; const a = Math.max(0, tn[0] - cx), b = Math.min(W, tn[1] - cx); if (b <= a) return;
  g.save(); g.beginPath(); g.rect(a, 0, b - a, H); g.clip(); g.fillStyle = 'rgba(24,20,38,.7)'; g.fillRect(a, 66 - cy, b - a, 244); const q = brick(h); for (let x = tn[0] - cx + Math.floor((a - (tn[0] - cx)) / 192) * 192; x < b; x += 192) g.drawImage(q, x | 0, -cy); g.restore();
  for (const e of tn) { const x = e - cx | 0; if (x < -20 || x > W + 20) continue; g.fillStyle = INK; g.fillRect(x - 7, -cy, 14, h); g.fillStyle = '#8a8298'; g.fillRect(x - 6, -cy, 12, h); g.fillStyle = '#c4bdd2'; g.fillRect(x - 6, -cy, 3, h); g.fillStyle = '#4a4458'; for (let y = 0; y < h; y += 20) g.fillRect(x - 6, y - cy, 12, 1); }
}
function trainFront(g, W, H, w, t, cx, cy) {                // undercarriage, spinning wheels, couplings, smoke
  const y = 15 * T - cy; for (const [a, b] of w.def.cars.concat([[w.def.loco, w.def.loco + 8]])) {
    const x0 = a * T - cx, x1 = (b + 1) * T - cx; if (x1 < -20 || x0 > W + 20) continue; const top = b > 65 ? 14 * T - cy : y; g.fillStyle = '#161a2a'; g.fillRect(x0 + 4, top, x1 - x0 - 8, 7); g.fillStyle = '#39415e'; g.fillRect(x0 + 4, top, x1 - x0 - 8, 1);
    for (const o of [18, 40, x1 - x0 - 40, x1 - x0 - 18]) { const wx = x0 + o | 0, wy = top + 5; g.fillStyle = INK; g.fillRect(wx - 6, wy - 4, 12, 9); g.fillRect(wx - 4, wy - 6, 8, 13); g.fillStyle = '#6c7894'; g.fillRect(wx - 4, wy - 3, 8, 7); g.fillStyle = '#c9d2ea'; const s = (t * 30 + o | 0) & 1; g.fillRect(wx - (s ? 3 : 0), wy - (s ? 0 : 3), s ? 6 : 1, s ? 1 : 6); }
  }
  g.fillStyle = '#2a3148'; for (const x of [19, 36, 53, 66]) g.fillRect(x * T - cx, 7 * T + 8 - cy, 16, 6);
  const lx = w.def.loco * T + 92 - cx, ly = 8 * T - cy; if (lx > -400) for (let i = 0; i < 16; i++) { const k = (t * 0.55 + i / 16) % 1, s = 7 + k * 26 | 0; g.fillStyle = `rgba(214,222,242,${0.55 * (1 - k)})`; const x = lx - k * 360, yy = ly - 6 + Math.sin(i * 4 + k * 5) * 12 * k; g.fillRect(x - s / 2 | 0, yy - s / 2 + 2 | 0, s, s - 4); g.fillRect(x - s / 2 + 2 | 0, yy - s / 2 | 0, s - 4, s); }
}
function locoArt(g, x, r) {
  const y = 5 * T, h = 9 * T, L = 126; r(x, y, L, h, INK); r(x + L, y + 14, 12, h - 28, INK); r(x + L + 12, y + 30, 8, h - 60, INK);
  r(x + 1, y + 1, L - 1, h - 14, '#c2ccde'); r(x + L, y + 15, 11, h - 42, '#c2ccde'); r(x + L + 11, y + 31, 8, h - 74, '#aeb9d0'); r(x + 1, y + 1, L - 1, 2, '#eef3ff'); r(x + 1, y + h - 14, L - 1, 13, '#8a2f42'); r(x + L, y + h - 28, 11, 13, '#8a2f42'); r(x + 1, y + h - 14, L - 1, 1, '#c8506a'); r(x + 1, y + h - 4, L - 1, 3, '#4e1a28'); r(x + 1, y + h - 9, L - 1, 2, '#ffd23a');
  r(x + 10, y + 16, 60, h - 46, '#a3aec6'); for (let i = 0; i < 6; i++) { r(x + 14 + i * 9, y + 22, 5, h - 58, '#59637e'); r(x + 14 + i * 9, y + 22, 1, h - 58, '#39425a'); }
  r(x + 86, y + h / 2 - 10, 14, 14, INK); r(x + 88, y + h / 2 - 8, 10, 10, '#39425a'); r(x + 90, y + h / 2 - 6, 6, 6, '#11131f');
  r(x + 106, y + 18, 14, h - 50, INK); r(x + 107, y + 19, 12, h - 52, '#4f9ad0'); r(x + 107, y + 19, 4, h - 52, '#c8f0ff'); r(x + 107, y + h / 2 - 8, 12, 3, INK);
  r(x + L + 14, y + 36, 5, 10, '#fff0a0'); r(x + L + 14, y + h - 58, 5, 10, '#fff0a0');
}
function tunnelDark(L, H, w, t, cx) { const k = tunnelNow(w, t); if (!k) return; L.globalCompositeOperation = 'multiply'; L.fillStyle = '#6a5e86'; L.fillRect(k[0] - cx, 0, k[1] - k[0], H); L.globalCompositeOperation = 'source-over'; }
function tunnelLamps(L, W, w, t, cx, cy) {
  const k = tunnelNow(w, t), hx = (w.def.loco + 9) * T - cx; if (hx < W + 60 && hx > -300) { L.globalAlpha = 0.8; L.drawImage(blob('#fff2c0', 90), hx - 40, 9 * T - cy - 90); L.globalAlpha = 1; }
  if (!k) return; for (let x = k[0] + 70; x < k[1]; x += 210) { const X = x - cx; if (X < -90 || X > W + 90) continue; L.globalAlpha = 0.9; L.drawImage(blob('#ffa04a', 80), X - 80 | 0, 58 - cy - 80); L.drawImage(blob('#ffa04a', 80), X - 80 | 0, 316 - cy - 80); L.globalAlpha = 1; }
}
function snowfall(g, W, H, w, t, cx, cy) {
  const tn = tunnelNow(w, t); for (let i = 0; i < 115; i++) { const sp = 260 + (i % 7) * 60, x = ((RAIN[i][0] * (W + 40) - t * sp - cx) % (W + 40) + W + 40) % (W + 40) - 20, y = ((RAIN[i][1] * (H + 20) + t * (26 + i % 5 * 9) - cy) % (H + 20) + H + 20) % (H + 20) - 10, wx = x + cx, wy = y + cy, k = (wy / T | 0) * w.W + (wx / T | 0); if (tn && wx > tn[0] && wx < tn[1]) continue; if (wx >= 0 && wy >= 0 && wx < w.W * T && wy < w.H * T && (w.room[k] >= 0 || w.wall[k] || (wx > w.def.loco * T && wx < w.def.loco * T + 140 && wy > 80 && wy < 224))) continue; g.fillStyle = i % 3 ? '#e6eeffaa' : '#ffffff'; g.fillRect(x | 0, y | 0, i % 3 ? 5 : 2, i % 4 ? 1 : 2); }
}
