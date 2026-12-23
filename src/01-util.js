/* ---------- small helpers, saves, pixel font, sound ---------- */
const T = 16, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const num = (v, a, b, d) => (typeof v === 'number' && isFinite(v)) ? clamp(v, a, b) : d;
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const money = v => '$' + Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const mmss = t => { t = Math.max(0, Math.ceil(t)); return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); };
const RUDE = /F+U+C+K|SH[I1]T|B[I1]TCH|C+U+N+T|N[I1]GG|F[A4]GG?|D[I1]CK|C[O0]CK|PUSS|WH[O0]RE|SLUT|R[A4]PE|NAZI|P[O0]RN|P[E3]N[I1]S|S[E3]XX?Y?/;
const cleanName = v => { const s = String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9 ]/g, '').trim().slice(0, 8); return RUDE.test(s.replace(/ /g, '')) ? 'CREW' : s; };
const QS = new URLSearchParams(location.search);

/* ---------- saves (this browser only) ---------- */
const SAVE_KEY = 'heistcrew.v1';
const SAVE = { name: '', coins: 0, own: {}, outfit: 'classic', van: 'black', stock: { smoke: 1, key: 1 }, best: {}, daily: {}, stats: { jobs: 0, wins: 0, cash: 0, ghost: 0 }, set: { music: 1, sfx: 1, shake: 1 }, help: 0, pid: '' };
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  for (const k in SAVE) if (s[k] !== undefined && typeof s[k] === typeof SAVE[k]) SAVE[k] = (typeof s[k] === 'object') ? Object.assign(SAVE[k], s[k]) : s[k];
} catch (e) { }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { } }
if (!/^[a-z0-9]{8,12}$/.test(SAVE.pid)) { SAVE.pid = 'u' + Array.from({ length: 10 }, () => (Math.random() * 36 | 0).toString(36)).join(''); save(); }
if (!SAVE.name) { SAVE.name = ['ACE', 'BISHOP', 'COMET', 'DUKE', 'EMBER', 'FOX', 'GIZMO', 'JINX', 'MOXIE', 'PIXEL', 'ROOK', 'ZIGGY'][Math.random() * 12 | 0]; }

/* ---------- canvas helpers ---------- */
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; c.g = g; return c; }
/* Paint a sprite with r(x,y,w,h,color). outline = dark edge added around every solid pixel. */
function spr(w, h, fn, outline) {
  const c = mk(w, h), g = c.g;
  const r = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, ww | 0, hh | 0); };
  fn(r, g);
  if (!outline) return c;
  const src = g.getImageData(0, 0, w, h), d = src.data, o = mk(w, h);
  o.g.fillStyle = outline;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 40) continue;
    const at = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > 40;
    if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) o.g.fillRect(x, y, 1, 1);
  }
  o.g.drawImage(c, 0, 0);
  return o;
}
function flipX(c) { const o = mk(c.width, c.height); o.g.translate(c.width, 0); o.g.scale(-1, 1); o.g.drawImage(c, 0, 0); return o; }
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function shade(h, k) { const [r, g, b] = hexRgb(h), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }

/* ---------- 5x7 pixel font (column bytes) ---------- */
const FONT = {};
{
  const raw = {
    '!': '5F', '"': '070007', '#': '147F147F14', '$': '242A7F2A12', '%': '2313086462', '&': '3649562050', "'": '07', '(': '1C2241', ')': '41221C', '*': '2A1C1C2A', '+': '08083E0808', ',': '8060', '-': '080808', '.': '6060', '/': '2010080402',
    '0': '3E5149453E', '1': '427F40', '2': '7249494946', '3': '2141494D33', '4': '1814127F10', '5': '2745454539', '6': '3C4A494931', '7': '4121110907', '8': '3649494936', '9': '464949291E', ':': '3636', '<': '081422', '=': '14141414', '>': '221408', '?': '0201590906',
    A: '7C1211127C', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E41415173', H: '7F0808087F', I: '417F41', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F021C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '2649494932', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0304780403', Z: '6159494D43',
    '^': '081C7F7F1C08', '_': '404040', '|': '7F', '~': '0C1E3E7C3E1E0C'
  };
  for (const k in raw) { FONT[k] = raw[k].match(/../g).map(h => parseInt(h, 16)); }
  FONT[' '] = [0, 0, 0];
}
const glyphCache = new Map();
function glyphs(str, col) {                      // one cached strip per text + colour
  const key = col + '|' + str; let c = glyphCache.get(key);
  if (c) return c;
  if (glyphCache.size > 900) glyphCache.clear();
  let w = 0; for (const ch of str) w += (FONT[ch] || FONT['?']).length + 1;
  c = mk(Math.max(1, w - 1), 8); c.g.fillStyle = col; let x = 0;
  for (const ch of str) { const f = FONT[ch] || FONT['?']; for (let i = 0; i < f.length; i++) for (let b = 0; b < 8; b++) if (f[i] >> b & 1) c.g.fillRect(x + i, b, 1, 1); x += f.length + 1; }
  glyphCache.set(key, c); return c;
}
const textW = (s, k = 1) => { let w = 0; for (const ch of String(s).toUpperCase()) w += (FONT[ch] || FONT['?']).length + 1; return (w - 1) * k; };
function text(g, s, x, y, col = '#fff', k = 1, al = 'left', sh = '#05060f') {
  s = String(s).toUpperCase(); if (!s) return;
  const w = textW(s, k); x = Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x); y = Math.round(y);
  if (sh) g.drawImage(glyphs(s, sh), x + k, y + k, w, 8 * k);
  g.drawImage(glyphs(s, col), x, y, w, 8 * k);
}
function wrap(s, w) { const out = []; let l = ''; for (const p of String(s).split(' ')) { const n = l ? l + ' ' + p : p; if (textW(n) > w && l) { out.push(l); l = p; } else l = n; } if (l) out.push(l); return out; }

/* ---------- sound: everything is generated, no files ---------- */
const SND = { ac: null, master: null, mus: null, step: 0, next: 0, mood: 'menu', noise: null };
function audioOn() {
  if (SND.ac) { if (SND.ac.state === 'suspended') SND.ac.resume().catch(() => { }); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    const ac = SND.ac = new AC(); SND.master = ac.createGain(); SND.master.gain.value = 0.5; SND.master.connect(ac.destination);
    SND.mus = ac.createGain(); SND.mus.gain.value = 0.5; SND.mus.connect(SND.master);
    const b = SND.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    SND.next = ac.currentTime + 0.1;
  } catch (e) { SND.ac = null; }
}
function tone(f, dur, v = 0.1, type = 'square', slide = 0, at = 0, out) {
  const ac = SND.ac; if (!ac || (!out && !SAVE.set.sfx)) return;
  const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(Math.max(20, f), t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(out || SND.master); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(dur, v = 0.1, f = 2000, type = 'bandpass', at = 0, out) {
  const ac = SND.ac; if (!ac || (!out && !SAVE.set.sfx)) return;
  const t = at || ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter();
  s.buffer = SND.noise; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(q); q.connect(g); g.connect(out || SND.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const SFX = {
  move() { tone(520, 0.04, 0.05); }, ok() { tone(660, 0.07, 0.08); setTimeout(() => tone(990, 0.1, 0.08), 60); }, no() { tone(160, 0.16, 0.1, 'sawtooth', -60); },
  buy() { [660, 880, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.09), i * 70)); },
  loot() { tone(880, 0.06, 0.08); setTimeout(() => tone(1320, 0.12, 0.08), 50); }, drop() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.1, 0.07), i * 45)); },
  step() { hiss(0.03, 0.025, 500); }, run() { hiss(0.05, 0.07, 380); },
  alert() { tone(300, 0.12, 0.1, 'square', 500); }, spot() { tone(220, 0.35, 0.14, 'sawtooth', 700); },
  alarm() { tone(740, 0.3, 0.06, 'square', -240); }, cuff() { hiss(0.08, 0.2, 3000); setTimeout(() => hiss(0.08, 0.2, 2400), 90); setTimeout(() => tone(110, 0.5, 0.12, 'sawtooth', -50), 160); },
  free() { hiss(0.06, 0.15, 3600); setTimeout(() => tone(700, 0.15, 0.08, 'square', 400), 60); }, door() { hiss(0.07, 0.07, 700); }, unlock() { tone(500, 0.06, 0.08); setTimeout(() => tone(760, 0.14, 0.08), 70); },
  vault() { tone(70, 0.9, 0.3, 'sawtooth', 40); hiss(0.8, 0.14, 300); setTimeout(() => SFX.drop(), 500); }, tick() { tone(1500, 0.02, 0.05); }, good() { tone(1000, 0.06, 0.09); setTimeout(() => tone(1500, 0.08, 0.09), 40); },
  duck() { tone(900, 0.1, 0.12, 'triangle', 700); setTimeout(() => tone(1300, 0.14, 0.12, 'triangle', -700), 130); }, pop() { hiss(0.25, 0.25, 1400); tone(200, 0.2, 0.15, 'square', 900); }, smoke() { hiss(0.7, 0.18, 900); },
  black() { tone(900, 0.7, 0.12, 'sawtooth', -860); }, van() { tone(90, 0.7, 0.2, 'sawtooth', 60); hiss(0.4, 0.06, 500); }, honk() { tone(392, 0.16, 0.08); tone(494, 0.16, 0.08); },
  crash() { hiss(0.35, 0.3, 700, 'lowpass'); tone(90, 0.3, 0.2, 'sawtooth', -50); }, oil() { tone(300, 0.2, 0.1, 'triangle', -180); }, ping() { tone(1200, 0.09, 0.07, 'triangle'); setTimeout(() => tone(1600, 0.12, 0.06, 'triangle'), 70); },
  clack() { hiss(0.04, 0.05, 260, 'lowpass'); setTimeout(() => hiss(0.04, 0.04, 220, 'lowpass'), 90); }, whistle() { for (const f of [392, 494, 587]) { tone(f, 0.5, 0.035, 'triangle'); setTimeout(() => tone(f, 0.8, 0.035, 'triangle', -20), 560); } }, whoosh() { hiss(1.4, 0.22, 420, 'lowpass'); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.18, 0.1), i * 95)); }, lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 0.1, 'triangle'), i * 170)); }
};
/* A tiny step sequencer. Each mood has a tempo, bass line, lead and drum pattern (16 steps). */
const SONGS = {
  menu: { bpm: 96, bass: [40, 0, 0, 40, 0, 0, 43, 0, 45, 0, 0, 45, 0, 47, 0, 46], lead: [64, 0, 67, 0, 0, 71, 0, 0, 69, 0, 0, 67, 0, 0, 62, 0], hat: 'x.x.x.x.x.x.x.xx', kick: 'x.....x.x.......', snare: '....x.......x...' },
  sneak: { bpm: 84, bass: [40, 0, 0, 0, 0, 0, 40, 0, 39, 0, 0, 0, 0, 0, 43, 0], lead: [0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 75, 0, 0, 0, 0, 0], hat: 'x..x..x.x..x..x.', kick: 'x.........x.....', snare: '................' },
  loud: { bpm: 148, bass: [40, 40, 0, 40, 0, 40, 40, 0, 43, 43, 0, 43, 0, 42, 41, 0], lead: [76, 0, 79, 0, 76, 0, 75, 0, 76, 0, 83, 0, 82, 0, 79, 0], hat: 'x.x.x.x.x.x.x.x.', kick: 'x...x...x...x...', snare: '....x.......x..x' },
  chase: { bpm: 164, bass: [45, 45, 45, 0, 45, 45, 0, 45, 48, 48, 48, 0, 43, 43, 0, 43], lead: [81, 0, 84, 81, 0, 79, 0, 76, 79, 0, 81, 0, 84, 0, 86, 0], hat: 'xxxxxxxxxxxxxxxx', kick: 'x...x...x...x...', snare: '....x.......x...' }
};
function musicTick() {
  const ac = SND.ac; if (!ac || ac.state !== 'running') return;
  if (SND.next < ac.currentTime - 0.3) SND.next = ac.currentTime + 0.05;
  while (SND.next < ac.currentTime + 0.18) {
    const s = SONGS[SND.mood], i = SND.step % 16, bar = SND.step >> 4, t = SND.next, st = 60 / s.bpm / 4, f = n => 440 * 2 ** ((n - 69) / 12), up = (bar % 4 === 3) ? 2 : 0;
    if (SAVE.set.music) {
      if (s.bass[i]) tone(f(s.bass[i] + up), st * 1.8, 0.2, 'triangle', 0, t, SND.mus);
      if (s.lead[i] && (SND.mood !== 'sneak' || bar % 2)) tone(f(s.lead[i] + up), st * 2.2, 0.035, 'square', 0, t, SND.mus);
      if (s.hat[i] === 'x') hiss(0.03, 0.04, 7000, 'highpass', t, SND.mus);
      if (s.kick[i] === 'x') tone(120, 0.12, 0.3, 'sine', -80, t, SND.mus);
      if (s.snare[i] === 'x') hiss(0.1, 0.12, 1800, 'bandpass', t, SND.mus);
    }
    SND.step++; SND.next += st;
  }
}
