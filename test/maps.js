// Checks every map: all loot, terminals, lockers, keys and guard points can be reached; prints an ASCII view.
const fs = require('fs'), vm = require('vm');
const ctx = { console, location: { search: '' }, URLSearchParams, localStorage: { getItem: () => null, setItem() { } }, window: {}, Math, document: {} }; vm.createContext(ctx);
const src = ['01-util', '02-data', '03-world', '04-sim'].map(f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8')).join('\n');
vm.runInContext(src + '\n;globalThis.X={MAPS,buildWorld,SIM,DIFFS,LOOT,T,findPath};', ctx);
const { MAPS, buildWorld, SIM, T } = ctx.X; let bad = 0;
for (const [mi, d] of MAPS.entries()) {
  const w = buildWorld(d, 5), W = w.W;
  if (process.argv[2]) for (let y = 0; y < w.H; y++) { let s = ''; for (let x = 0; x < W; x++) { const i = y * W + x, o = w.objs.find(o => o.tx === x && o.ty === y), l = w.loot.find(l => l.i === i); const r = Object.entries(w.routes).find(([k, a]) => a.some(p => p[0] === x && p[1] === y)); const cam = d.cams.find(c => c[0] === x && c[1] === y); s += cam ? 'C' : w.door[i] >= 0 ? w.doors[w.door[i]].type : w.wall[i] === 1 ? '#' : w.wall[i] === 2 ? '%' : l ? l.c : o ? o.c : r ? r[0] : w.lasAt[i] >= 0 ? 'L' : w.solid[i] ? 'X' : w.room[i] >= 0 ? '.' : ' '; } console.log(String(y).padStart(2), s); }
  const seen = new Uint8Array(w.N), st = [(w.spawn.y / T | 0) * W + (w.spawn.x / T | 0)]; seen[st[0]] = 1;
  while (st.length) { const c = st.pop(); for (const k of [1, -1, W, -W]) { const n = c + k; if (n < 0 || n >= w.N || seen[n] || w.solid[n] || Math.abs(n % W - c % W) > 1) continue; seen[n] = 1; st.push(n); } }
  const ok = i => seen[i] || [1, -1, W, -W].some(k => seen[i + k]);
  const chk = (n, a, f) => a.forEach(o => { if (!ok(f(o))) { bad++; console.log('UNREACHABLE', d.name, n, f(o) % W, f(o) / W | 0); } });
  chk('loot', w.loot, o => o.i); chk('hide', w.hides, o => o.i); chk('term', w.terms, o => o.i); chk('key', w.keys, o => (o.y / T | 0) * W + (o.x / T | 0)); for (const v of w.vans) { let hit = false; for (let i = 0; i < w.N && !hit; i++) if (seen[i] && Math.hypot(i % W * T + 8 - v.x, (i / W | 0) * T + 8 - v.y) < 38) hit = true; if (!hit) { bad++; console.log('VAN OUT OF REACH', d.name, v); } }
  for (const k in w.routes) for (const p of w.routes[k]) if (!seen[p[1] * W + p[0]]) { bad++; console.log('BAD ROUTE', d.name, k, p); }
  for (const c of d.cams) if (!w.wall[c[1] * W + c[0]]) { bad++; console.log('CAM NOT ON WALL', d.name, c); }
  for (const r of d.rooms) { const [x, y, rw, rh, , , , rows] = r; rows.forEach((s, k) => { if (s.length > rw || k >= rh) { bad++; console.log('ROW TOO BIG', d.name, r.slice(0, 4), k, s.length); } }); }
  for (const q of w.doors) { const v = !w.solid[q.i - 1] && !w.solid[q.i + 1], h = !w.solid[q.i - W] && !w.solid[q.i + W]; if (!v && !h) { bad++; console.log('BLOCKED DOOR', d.name, q.tx, q.ty); } }
  const s = SIM.make({ rid: 'x', map: mi, diff: 2, seed: 5, n: 1 }); const lt = {}; w.loot.forEach(l => lt[l.c] = (lt[l.c] || 0) + 1);
  // let guards patrol for a minute with nobody there
  const st0 = s.guards.map(g => 0); for (let i = 0; i < 1800; i++) { const b = s.guards.map(g => [g.x, g.y]); SIM.tick(s, 1 / 30, [{ id: 'a', x: w.spawn.x, y: w.spawn.y, mv: 0, rq: [] }]); s.guards.forEach((g, k) => { st0[k] += Math.hypot(g.x - b[k][0], g.y - b[k][1]); }); }
  console.log(d.name, 'total', w.total, 'quota solo', s.quota, JSON.stringify(lt), 'doors', w.doors.length, 'las', w.lasers.length, 'guards walked', st0.map(v => Math.round(v)).join(','), 'snap bytes', JSON.stringify(SIM.snap(s)).length, 'loud', s.loud);
}
console.log(bad ? bad + ' PROBLEMS' : 'ALL MAPS OK'); process.exit(bad ? 1 : 0);
