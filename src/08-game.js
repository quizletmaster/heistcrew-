/* ---------- your side of the heist: input, moving, grabbing things, mini games, sound cues ---------- */
const G = { state: 'title', t: 0, W: 480, H: 270, touch: false, keys: {}, tap: {}, msg: '', msgT: 0, sel: { map: 0, diff: 0 }, role: 0, sim: null, run: null, S: null, w: null, solo: true, daily: false, hostGone: 0, ready: false, res: null, joinErr: '', busy: '', field: 'code', codeIn: '', edit: false, toast(s) { G.msg = s; G.msgT = 3; } };
const ME = { x: 0, y: 0, a: Math.PI / 2, mv: 0, hid: 0, rq: [], seq: 0, cd: [0, 0, 0, 0], hold: 0, tgt: null, mg: null, say: [0, 0], vx: 0.5, lean: 0, stepT: 0, noiseT: 0, trip: 0, pend: {}, slips: 0, swapT: 0, panel: false, map: false, oilT: 0, run: false };
const dayKey = (off = 0) => { const n = new Date(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + off); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function dailyOf(k) { const R = rng(k * 7 + 3); R(); return { key: k, map: R() * MAPS.length | 0, tw: 1 + (R() * (TWISTS.length - 1) | 0), seed: k, diff: 1 }; }
const TWIST_OF_DAY = () => dailyOf(dayKey());
function rolesOf(list) {                                  // nobody shares a role: first come, first served
  const used = new Set(), out = {}; for (const q of list) { let r = q.me ? G.role : num(q.p.rl, 0, 3, 0) | 0; if (used.has(r)) r = [0, 1, 2, 3].find(k => !used.has(k)); if (r == null) r = 0; used.add(r); out[q.id] = r; } return out;
}
const isHost = () => netList()[0].me;
const base = () => ({ bd: BOARD.share(), n: SAVE.name, o: SAVE.outfit, vn: SAVE.van, rl: G.role, rd: G.ready ? 1 : 0, sc: 'lobby', rid: null, bb: owns('bigbag') ? 1 : 0 });
function toLobby(solo, daily) { G.solo = solo; G.daily = !!daily; G.ready = false; G.sim = null; G.run = null; G.S = null; if (solo) netLeave(); NET.mine = Object.assign(NET.room ? NET.mine : { id: MYID, j: 1 }, base()); if (NET.room) netSend(Object.assign(base(), { run: null, S: null, p: null, rq: null, cm: null, vx: null })); go('lobby'); SND.mood = 'menu'; }
function hostStart() {
  const L = netList(), dl = TWIST_OF_DAY();
  const run = G.daily ? { rid: 'd' + Math.random().toString(36).slice(2, 8), map: dl.map, diff: dl.diff, seed: dl.seed, n: 1, tw: dl.tw, day: dl.key } : { rid: Math.random().toString(36).slice(2, 9), map: G.sel.map, diff: G.sel.diff, seed: Math.random() * 1e9 | 0, n: L.length, tw: 0 };
  begin(run, true);
}
const okRun = r => r && typeof r === 'object' && typeof r.rid === 'string' && r.rid.length < 12 && MAPS[r.map] && DIFFS[r.diff] && Number.isInteger(r.seed) && TWISTS[r.tw] ? r : null;
function begin(run, host) {
  G.role = rolesOf(netList())[MYID]; G.run = run; G.S = null; G.res = null; G.w = buildWorld(MAPS[run.map], run.seed); setupRender(G.w, run.tw);
  G.sim = host ? SIM.make(run) : null; G.isSim = host; G.gv = []; G.clock = 0; G.lastEv = -1; G.fv = {}; G.ducks = []; G.acc = 0; G.netT = 0; G.ended = 0; G.hostGone = 0; G.road = null; G.cv = {}; G.flash = 0; G.alarmT = 0; G.endCrew = null; ME.scr = 0; G.etaWas = 99; G.wasT = false; G.msgT = 0; G.ct = null; G.vx = null; G.cv = {};
  const k = Math.max(0, netList().findIndex(q => q.me)); const sp = G.w.spawnAt(k); Object.assign(ME, { x: sp.x, y: sp.y, stun: 0, a: -Math.PI / 2, mv: 0, hid: 0, rq: [], cd: [0, 0, 0, 0], hold: 0, tgt: null, mg: null, vx: 0.5, lean: 0, pend: {}, trip: 0, panel: false, map: false, oilT: 0, run: false, slips: netList().length === 1 ? [3, 1, 0][run.diff] : [1, 0, 0][run.diff] });
  if (host) G.S = SIM.snap(G.sim);
  const pos = { bd: null, p: [ME.x, ME.y, 0, 0, 0], rq: [], sc: 'play', rid: run.rid, rl: G.role, vx: null };
  netSend(host ? Object.assign(pos, { run, S: G.S }) : Object.assign(pos, { run: null, S: null })); if (!NET.room) Object.assign(NET.mine, pos);
  go('play'); SND.mood = 'sneak'; SND.step = 0; SFX.van();
}
/* Everyone in this heist, cleaned up, with my own live values for me. */
function folkNow() {
  const L = netList().filter(q => q.me ? G.run : q.p.sc === 'play' && q.p.rid === G.run.rid), roles = rolesOf(L), out = [];
  for (const q of L) {
    const p = q.p, sp = G.S && G.S.p && G.S.p[q.id], c = Array.isArray(sp) ? sp : [0, 0, 0, 0, 0, 0, 0], ri = roles[q.id];
    let f;
    if (q.me) f = { x: ME.x, y: ME.y, a: ME.a, mv: ME.mv, hid: ME.hid, vx: ME.vx, rq: ME.rq, keys: SAVE.stock.key + ME.slips, say: ME.say[1], sayT: ME.say[2] || 0, outfit: SAVE.outfit, name: SAVE.name, bigbag: owns('bigbag') };
    else {
      const P = Array.isArray(p.p) ? p.p : [0, 0, 0, 0, 0], W = G.w.W * T, H = G.w.H * T, v = G.fv[q.id] || (G.fv[q.id] = { x: num(P[0], 0, W, 0), y: num(P[1], 0, H, 0), a: 0, cm: null, sayT: 0 });
      const tx = num(P[0], 0, W, v.x), ty = num(P[1], 0, H, v.y), k = G.kf || 0.3; if (hyp(tx - v.x, ty - v.y) > 90) { v.x = tx; v.y = ty; } else { v.x = lerp(v.x, tx, k); v.y = lerp(v.y, ty, k); } v.a += angDiff(v.a, num(P[2], -99, 99, 0)) * k;
      if (Array.isArray(p.cm) && p.cm[0] !== v.cm) { if (v.cm != null || p.cm[0] === 1) { v.say = num(p.cm[1], 1, COMMS.length, 1) | 0; v.sayT = G.clock + 3; SFX.ping(); } v.cm = p.cm[0]; } else if (!p.cm && v.cm == null) v.cm = 0;
      f = { x: v.x, y: v.y, a: v.a, mv: num(P[3], 0, 2, 0) | 0, hid: P[4] ? 1 : 0, vx: num(p.vx, 0, 1, 0.5), rq: Array.isArray(p.rq) ? p.rq : [], keys: num(p.ky, 0, 9, 0), say: v.say, sayT: v.sayT, outfit: OUTFITS.includes(p.o) ? p.o : 'classic', name: cleanName(p.n) || 'CREW', bigbag: !!p.bb, tx, ty };
    }
    if (c[0]) { f.x = c[4]; f.y = c[5]; if (!q.me && G.fv[q.id]) { G.fv[q.id].x = f.x; G.fv[q.id].y = f.y; } }
    out.push(Object.assign(f, { id: q.id, me: q.me, ri, role: ROLES[ri].id, cuff: c[0], load: c[1], val: c[2], van: c[3], vn: q.p.vn }));
  }
  return out;
}
function okSnap(S) { return S && typeof S === 'object' && S.r === G.run.rid && Array.isArray(S.g) && S.g.length < 90 && S.g.every(Number.isFinite) && Array.isArray(S.c) && typeof S.u === 'string' && typeof S.k === 'string' && S.k.length === G.w.loot.length && S.u.length === G.w.doors.length && Array.isArray(S.b) && S.b.length < 80 && S.b.every(b => Array.isArray(b) && b.every(Number.isFinite)) && Array.isArray(S.sm) && S.sm.length < 20 && S.sm.every(b => Array.isArray(b) && b.every(Number.isFinite)) && Array.isArray(S.e) && S.e.every(Array.isArray) && S.p && typeof S.p === 'object' && G.w.vans[S.v] && Number.isFinite(S.t) && Number.isFinite(S.tm) && Number.isFinite(S.se) && (!S.ch || (Array.isArray(S.ch.c) && Array.isArray(S.ch.o) && Array.isArray(S.ch.h) && Number.isFinite(S.ch.t))); }
function req(kind, a, b) { ME.seq++; ME.rq = ME.rq.concat([[ME.seq, kind, a ?? 0, b ?? 0]]).slice(-10); G.netT = 0; }
const myS = () => (G.S && G.S.p[MYID]) || [0, 0, 0, 0, 0, 0, 0];

function playTick(dt) {
  G.kf = 1 - Math.exp(-dt * 13);
  const playing = netList().filter(q => q.me || (q.p.sc === 'play' && q.p.rid === G.run.rid)), boss = playing[0];
  // who runs the simulation right now?
  if (boss.me && !G.sim) { G.hostGone += dt; if (G.hostGone > 1.1 || !NET.room) { G.sim = SIM.revive(G.run, G.S); G.toast('YOU ARE NOW THE HOST'); netSend({ run: G.run }); } }
  else if (!boss.me) { G.hostGone = 0; if (G.sim) { G.sim = null; netSend({ S: null, run: null }); } if (okSnap(boss.p.S) && (!G.S || boss.p.S !== G.lastRaw)) { G.lastRaw = boss.p.S; G.S = boss.p.S; } }
  const folk = folkNow();
  if (G.sim) { G.acc = Math.min(G.acc + dt, 1.2); let n = 0; while (G.acc >= 1 / 30 && n++ < 40) { G.acc -= 1 / 30; SIM.tick(G.sim, 1 / 30, folk.map(f => f.me ? f : Object.assign({}, f, { x: f.tx, y: f.ty }))); } G.S = SIM.snap(G.sim); }
  const S = G.S; if (!S) return folk;
  G.clock = Math.abs(S.t - G.clock) > 0.6 ? S.t : G.clock + dt + (S.t - G.clock) * 0.06;
  // smooth guards between updates
  const n = S.g.length / 5; G.gv.length = Math.min(G.gv.length, n);
  for (let i = 0; i < n; i++) { const x = S.g[i * 5], y = S.g[i * 5 + 1], a = S.g[i * 5 + 2] / 50, st = S.g[i * 5 + 3]; let q = G.gv[i]; if (!q) q = G.gv[i] = { x, y, a, i, mt: 0 }; const d = hyp(x - q.x, y - q.y); q.mt = d > 0.6 ? 0.16 : Math.max(0, q.mt - dt); q.mv = q.mt > 0; if (d > 80) { q.x = x; q.y = y; } q.x = lerp(q.x, x, G.kf); q.y = lerp(q.y, y, G.kf); q.a += angDiff(q.a, a) * G.kf; q.st = st % 10; q.cop = st >= 10; q.det = S.g[i * 5 + 4] / 100; }
  refreshDoors(G.w, [...S.u].map(Number), G.gv, folk.filter(p => !p.cuff && !p.van));
  events(S, folk);
  if (S.ph === 'chase' || (S.ch && S.ph === 'over')) chaseMe(dt, S, folk); else if (S.ph === 'heist') heistMe(dt, S, folk);
  if (S.end) { if (!G.ended || folk.length >= (G.endCrew || []).length) G.endCrew = folk.map(f => ({ name: f.name, ri: f.ri, outfit: f.outfit, me: f.me, cuff: f.cuff, van: f.van })); G.ended += dt; if (G.ended > (S.end.win ? 1.1 : 1.6) && G.state === 'play') results(S); }
  // share my side
  G.netT -= dt; if (G.netT <= 0) { G.netT = 1 / 15; const P = { p: [Math.round(ME.x * 10) / 10, Math.round(ME.y * 10) / 10, Math.round(ME.a * 50) / 50, ME.mv, ME.hid], rq: ME.rq, rl: G.role, ky: SAVE.stock.key + ME.slips, cm: ME.say[0] ? [ME.say[0], ME.say[1]] : null, vx: S.ch ? Math.round(ME.vx * 1000) / 1000 : null }; if (G.sim) P.S = S; netSend(P); }
  return folk;
}
function events(S, folk) {
  const last = S.e.length ? S.e[S.e.length - 1][0] : 0; if (G.lastEv < 0) { G.lastEv = G.sim ? 0 : last; }
  for (const [id, k, x, y, who, v] of S.e) {
    if (id <= G.lastEv) continue; G.lastEv = id; const mine = who === MYID, near = hyp(x - ME.x, y - ME.y) < 260, nm = (folk.find(f => f.id === who) || {}).name || '';
    if (k === 'loot') { if (near) { SFX.loot(); pop(x, y - 20, money(v), '#ffe08a'); burst(x, y, 8, ['#ffd23a', '#8fe09a', '#fff']); } }
    else if (k === 'drop') { SFX.drop(); pop(x, y - 26, '+' + money(v), '#7dff9a'); burst(x, y, 16, ['#8fe09a', '#4aa35e', '#ffd23a']); }
    else if (k === 'alarm') { SFX.spot(); RD.shake = 0.6; G.toast({ laser: 'LASER TRIPPED! ', camera: 'CAUGHT ON CAMERA! ', guard: 'A GUARD CALLED IT IN! ', time: G.w.def.train ? 'THEY RADIOED AHEAD! ' : 'THE NIGHT SHIFT IS HERE! ' }[v] + 'ALARM!'); SND.mood = 'loud'; SND.step = 0; }
    else if (k === 'spot') { if (near) SFX.spot(); if (mine) RD.shake = 0.3; } else if (k === 'hm') { if (near) SFX.alert(); }
    else if (k === 'cuff') { SFX.cuff(); RD.shake = 0.5; if (mine) { ME.mg = null; ME.hold = 0; ME.panel = false; G.toast('YOU ARE CAUGHT!'); } else G.toast(nm + ' IS CAUGHT!'); }
    else if (k === 'free') { SFX.free(); burst(x, y, 10, ['#c9d2ea', '#fff']); } else if (k === 'unlock') { if (near) SFX.unlock(); pop(x, y - 16, 'UNLOCKED', '#7dff9a'); }
    else if (k === 'vault') { SFX.vault(); RD.shake = 0.5; burst(x, y, 24, ['#ffd23a', '#fff0a0', '#c9d2ea'], 90); G.toast('THE VAULT IS OPEN!'); }
    else if (k === 'hack') { SFX.ok(); G.toast('LASERS OFF. CAMERAS OFF FOR 30 SECONDS.'); } else if (k === 'key') { SFX.ok(); G.toast((mine ? 'YOU' : nm) + ' FOUND THE KEYCARD'); }
    else if (k === 'scrape') { SFX.crash(); if (mine) { RD.shake = 0.5; G.toast('TOO CLOSE TO THE TUNNEL WALL!'); } burst(x, y, 14, ['#ffd23a', '#fff', '#ff9a4a'], 90); }
    else if (k === 'black') { SFX.black(); G.toast('BLACKOUT!'); } else if (k === 'duck') { if (near) SFX.duck(); G.ducks.push({ x, y, t: 4 }); } else if (k === 'pop') { SFX.pop(); burst(x, y, 50, ['#ff6a5e', '#58d8ff', '#ffd23a', '#7dff9a', '#ff7ad8'], 130, 1.2); RD.shake = 0.25; }
    else if (k === 'smoke') SFX.smoke(); else if (k === 'van') { SFX.honk(); G.toast('THE VAN IS MOVING'); } else if (k === 'cop') { SFX.alert(); G.toast(G.w.def.train ? 'POLICE JUMPED ON AT THE BACK!' : 'POLICE ON SITE!'); } else if (k === 'in') SFX.door();
    else if (k === 'chase') { SFX.van(); SND.mood = 'chase'; SND.step = 0; RD.parts = []; ME.mg = null; ME.panel = ME.map = false; } else if (k === 'crash') { SFX.crash(); G.flash = 1; RD.shake = 0.4; const [cx, cy] = RD.chaseVan || [200, 150]; burst(cx, cy, 26, ['#8fe09a', '#4aa35e', '#ffd23a', '#fff'], 120, 1); if (v) { G.lossT = 1.2; G.loss = v; } }
    else if (k === 'spin') SFX.crash(); else if (k === 'oil') SFX.oil(); else if (k === 'win') SFX.win(); else if (k === 'lose') SFX.lose();
  }
  G.ducks = G.ducks.filter(d => (d.t -= 1 / 60) > 0);
}
const down = (...k) => k.some(c => G.keys[c]), hit = (...k) => k.some(c => G.tap[c]);
function stick() {
  let x = (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0), y = (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0);
  if (PAD.id != null) { const d = hyp(PAD.dx, PAD.dy); if (d > 5) { const m = Math.min(1, d / 24); x = PAD.dx / d * m; y = PAD.dy / d * m; } }
  const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } return [x, y];
}
function targets(S, folk) {
  const me = myS(), w = G.w, role = ROLES[G.role].id, out = [];
  if (me[0]) return SAVE.stock.key + ME.slips > 0 ? { k: 'slip', t: 2.4, label: 'SLIP THE CUFFS' } : null;
  if (me[3]) return { k: 'van', t: 0, label: 'GET OUT' };
  if (ME.hid) return { k: 'unhide', t: 0, label: 'STEP OUT' };
  const P = { x: ME.x, y: ME.y - 2 }, add = (o, r, t) => { const d = hyp(o.x - P.x, o.y - P.y); if (d < r) out.push(Object.assign({ d: d + (t.w || 0), x: o.x, y: o.y }, t)); };
  for (const f of folk) if (!f.me && f.cuff) add(f, 28, { k: 'free', id: f.id, t: 1.8, label: 'FREE ' + f.name, w: -20 });
  for (const l of w.loot) if (S.k[l.id] !== '1' && !(ME.pend[l.id] > G.t)) { const full = me[1] + l.w > SIM.cap({ role, bigbag: owns('bigbag') }), L = LOOT[l.c]; add(l, l.c === 'S' || l.c === 'J' ? 23 : 17, { k: l.c === 'S' ? 'safe' : 'loot', id: l.id, t: full ? 9e9 : L.t, full, label: full ? 'BAG IS FULL' : l.c === 'S' ? 'CRACK THE SAFE' : 'GRAB ' + L.n }); }
  for (const b of S.b) add({ x: b[1], y: b[2] }, 18, { k: 'bag', id: b[0], t: 0.3, label: 'PICK UP THE BAG' });
  if (w.key && !S.ke) add(w.key, 18, { k: 'key', t: 0.3, label: 'TAKE THE KEYCARD' });
  w.doors.forEach((d, i) => { if (d.un || d.open || d.type === '+') return; if (d.type === 'V') add(d, 25, { k: 'vault', id: i, label: 'CRACK THE VAULT', w: -4 }); else add(d, 23, { k: 'door', id: i, t: S.ke ? 0.4 : role === 'hacker' ? 0.8 : 5, label: S.ke ? 'USE THE KEYCARD' : role === 'hacker' ? 'HACK THE LOCK' : 'PICK THE LOCK (SLOW)' }); });
  for (const t of w.terms) if (!S.la || S.ca < 5) add(t, 25, { k: 'term', id: t.id, label: 'HACK THE TERMINAL' });
  for (const h of w.hides) add(h, 23, { k: 'hide', t: 0, id: h.id, label: 'HIDE', w: 7 });
  if (S.vt <= 0 && (S.se >= S.q || S.al)) add(w.vans[S.v], 42, { k: 'van', t: 0, label: 'GET IN THE VAN', w: 6 });
  return out.sort((a, b) => a.d - b.d)[0] || null;
}
function act(t) {
  const w = G.w;
  if (t.k === 'loot') { ME.pend[t.id] = G.t + 1.2; req('loot', t.id); } else if (t.k === 'bag') req('bag', t.id); else if (t.k === 'key') req('key'); else if (t.k === 'door') req('door', t.id); else if (t.k === 'free') req('free', t.id);
  else if (t.k === 'slip') { if (ME.slips > 0) ME.slips--; else { SAVE.stock.key--; save(); } req('slip'); }
  else if (t.k === 'van') { req('van'); ME.mv = 0; } else if (t.k === 'hide') { const h = w.hides[t.id]; ME.hid = 1; ME.back = [ME.x, ME.y]; ME.x = h.x; ME.y = h.y + 4; ME.mv = 0; SFX.door(); } else if (t.k === 'unhide') { ME.hid = 0; [ME.x, ME.y] = ME.back; SFX.door(); }
  else if (t.k === 'safe' || t.k === 'vault') { const pro = G.role === 2; ME.mg = { k: 'dial', t, n: 0, need: t.k === 'vault' ? (pro ? 3 : 5) : (pro ? 2 : 3), a: 0, dir: 1, half: pro ? 0.46 : 0.29, sp: pro ? 2.9 : 3.5, z: 1 + Math.random() * 4, bad: 0 }; SFX.tick(); }
  else if (t.k === 'term') { const n = G.role === 0 ? 4 : 7; ME.mg = { k: 'hack', t, i: 0, seq: Array.from({ length: n }, () => Math.random() * 4 | 0), bad: 0 }; SFX.tick(); }
}
function ability() {
  const S = G.S, r = G.role; if (ME.cd[r] > 0 || myS()[0] || myS()[3] || ME.hid) { SFX.no(); return; }
  if (r === 0) req('black'); else if (r === 1) { const a = ME.a, d = Math.max(10, Math.min(96, cast(G.w, ME.x, ME.y - 3, a, 100) - 10)); req('duck', Math.round(ME.x + Math.cos(a) * d), Math.round(ME.y + Math.sin(a) * d)); } else if (r === 2) req('pop');
  else { const near = G.w.vans.map((v, i) => [hyp(v.x - ME.x, v.y - ME.y), i]).sort((a, b) => a[0] - b[0])[0][1]; if (near === S.v) { G.toast('THE VAN IS ALREADY AT THE NEAREST SPOT'); SFX.no(); return; } req('call'); }
  ME.cd[r] = ROLES[r].cd;
}
function swap(r) { if (r === G.role || ME.swapT > 0 || myS()[0]) return; if (folkNow().some(f => !f.me && f.ri === r)) { G.toast(ROLES[r].name + ' IS TAKEN'); SFX.no(); return; } G.role = r; ME.swapT = 0.8; ME.mg = null; SFX.unlock(); burst(ME.x, ME.y, 12, [ROLES[r].col, '#fff']); G.netT = 0; }
function say(i) { ME.say = [ME.say[0] + 1, i + 1, G.clock + 3]; SFX.ping(); G.netT = 0; }
function heistMe(dt, S, folk) {
  const me = myS(), role = ROLES[G.role].id, w = G.w;
  for (let i = 0; i < 4; i++) ME.cd[i] = Math.max(0, ME.cd[i] - dt); ME.swapT = Math.max(0, ME.swapT - dt); ME.trip = Math.max(0, ME.trip - dt);
  if (S.al && !S.end) { G.alarmT -= dt; if (G.alarmT <= 0) { G.alarmT = 1.4; SFX.alarm(); } if (SND.mood !== 'loud') SND.mood = 'loud'; }
  if (hit('KeyM')) { ME.map = !ME.map; SFX.move(); } if (hit('KeyC')) { ME.panel = !ME.panel; SFX.move(); }
  if (ME.panel) { for (let i = 0; i < 6; i++) if (hit('Digit' + (i + 1))) { say(i); ME.panel = false; } } else for (let i = 0; i < 4; i++) if (hit('Digit' + (i + 1))) swap(i);
  if (me[0]) { ME.x = me[4]; ME.y = me[5]; ME.mv = 0; ME.hid = 0; ME.mg = null; }
  if (ME.mg) { miniGame(dt); ME.mv = 0; return; }
  if (w.def.train) trainMe(dt, w, me);
  const still = me[0] || me[3] || ME.hid || ME.stun > 0; let [sx, sy] = stick(); if (still) sx = sy = 0;
  const run = down('ShiftLeft', 'ShiftRight') || ME.run, moving = hyp(sx, sy) > 0.05, load = me[1] / SIM.cap({ role, bigbag: owns('bigbag') });
  if (moving) {
    const v = (run ? 104 : 62) * (role === 'driver' ? 1.13 : 1) * (1 - 0.3 * Math.min(1, load)); moveBody(w, ME, sx * v * dt, sy * v * dt, false); ME.a += angDiff(ME.a, Math.atan2(sy, sx)) * Math.min(1, dt * 14);
    ME.mv = run ? 2 : 1; ME.stepT -= dt; if (ME.stepT <= 0) { ME.stepT = run ? 0.2 : 0.34; run ? SFX.run() : SFX.step(); }
    if (run) { ME.noiseT -= dt; if (ME.noiseT <= 0) { ME.noiseT = 0.4; const r = owns('shoes') ? 34 : 68; if (G.gv.some(q => hyp(q.x - ME.x, q.y - ME.y) < 140)) req('noise', r); G.ring = { x: ME.x, y: ME.y, r, t: 0.4 }; } }
  } else ME.mv = 0;
  const i = (ME.y / T | 0) * w.W + (ME.x / T | 0), li = w.lasAt[i]; if (li >= 0 && !S.la && S.ca <= 0 && !ME.trip && !still) { const l = w.lasers[li]; if (laserOn(l.g, G.clock, G.run.tw === 5) && Math.abs(l.vert ? ME.x - l.x : ME.y - l.y) < 5) { ME.trip = 2.5; req('trip'); SFX.spot(); } }
  const t = targets(S, folk), key = t ? t.k + (t.id == null ? '' : t.id) : ''; if (key !== ME.tk) { ME.hold = 0; ME.tk = key; } ME.tgt = t;
  const pressed = hit('KeyE', 'Space', 'Enter', '_use'), held = down('KeyE', 'Space', 'Enter', '_use');
  if (t) { if (t.t > 0 && t.t < 1e9) { if (held && !(moving && t.t > 1)) { const was = ME.hold; ME.hold += dt; if ((was * 8 | 0) !== (ME.hold * 8 | 0)) SFX.tick(); if (ME.hold >= t.t) { ME.hold = 0; act(t); } } else ME.hold = 0; } else if (pressed) { if (t.full) { SFX.no(); G.toast('BAG IS FULL. DROP IT AT THE VAN.'); } else act(t); } }
  if (hit('KeyQ', '_abil')) ability();
  if (hit('KeyF', '_smoke')) { if (SAVE.stock.smoke > 0 && !still) { SAVE.stock.smoke--; save(); req('smoke'); } else { SFX.no(); if (!SAVE.stock.smoke) G.toast('NO SMOKE BOMBS. THE STORE HAS MORE.'); } }
}
function trainMe(dt, w, me) {                              // clacking rails, tunnel warnings, and the catwalk's one big danger
  ME.stun = Math.max(0, ME.stun - dt); const t = G.clock, eta = G.eta = tunnelEta(w, t, ME.x), inT = inTunnel(w, t, ME.x); if ((G.clackT = (G.clackT || 0) - dt) <= 0) { G.clackT = 0.95; SFX.clack(); if (SAVE.set.shake) G.bump = 0.08; }
  if (eta < 5 && !(G.etaWas < 5)) SFX.whistle(); G.etaWas = eta; if (inT && !G.wasT) SFX.whoosh(); G.wasT = inT; G.bump = Math.max(0, (G.bump || 0) - dt);
  if (inT && onCatwalk(w, ME.x, ME.y) && !me[0] && !me[3] && !(ME.scr > t)) { ME.scr = t + 3; ME.stun = 1.3; req('scrape'); }
}
function miniGame(dt) {
  const m = ME.mg, near = hyp(m.t.x - ME.x, m.t.y - ME.y) < 34, S = G.S; m.bad = Math.max(0, m.bad - dt);
  const done = m.t.k === 'safe' ? S.k[m.t.id] === '1' : m.t.k === 'vault' ? S.u[m.t.id] === '1' : false;
  if (!near || done || hit('Escape', 'KeyX', '_cancel')) { ME.mg = null; return; }
  if (m.k === 'dial') {
    if (hit('KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown')) { ME.mg = null; return; }
    m.a = (m.a + m.dir * m.sp * dt + TAU) % TAU;
    if (hit('KeyE', 'Space', 'Enter', '_use', '_tap')) {
      if (Math.abs(angDiff(m.a, m.z)) <= m.half + 0.05) { m.n++; m.dir *= -1; m.sp += 0.25; m.z = (m.z + 1.6 + Math.random() * 3) % TAU; SFX.good(); if (m.n >= m.need) { ME.mg = null; if (m.t.k === 'vault') req('door', m.t.id); else { ME.pend[m.t.id] = G.t + 1.2; req('loot', m.t.id); } } }
      else { m.bad = 0.35; m.n = Math.max(0, m.n - 1); SFX.no(); req('noise', 74); }
    }
  } else {
    if (hit('KeyE')) { ME.mg = null; return; }
    const k = hit('ArrowUp', 'KeyW', '_u') ? 0 : hit('ArrowRight', 'KeyD', '_r') ? 1 : hit('ArrowDown', 'KeyS', '_d') ? 2 : hit('ArrowLeft', 'KeyA', '_l') ? 3 : -1;
    if (k >= 0 && !(m.bad > 0.15)) { if (k === m.seq[m.i]) { m.i++; SFX.good(); if (m.i >= m.seq.length) { ME.mg = null; req('term', m.t.id); } } else { m.i = 0; m.bad = 0.45; SFX.no(); req('noise', 46); } }
  }
}
function chaseMe(dt, S, folk) {
  const ch = S.ch, mine = ch.dr === MYID; if (!G.road) G.road = CHASE.road(G.run.seed, ch.sp, ch.d);
  if (SND.mood !== 'chase') SND.mood = 'chase'; G.flash = Math.max(0, G.flash - dt); ME.oilT = Math.max(0, ME.oilT - dt); G.lossT = Math.max(0, (G.lossT || 0) - dt);
  const inV = myS()[3]; let [x] = stick();
  if (mine && !S.end) { ME.vx = clamp(ME.vx + x * dt * 0.72, 0.06, 0.94); ME.lean = lerp(ME.lean, x, Math.min(1, dt * 9)); G.vx = ME.vx; } else { const p = G.vx == null ? ch.x : G.vx; G.vx = lerp(p, ch.x, G.kf); ME.lean = lerp(ME.lean, clamp((ch.x - p) * 30, -1, 1), G.kf); ME.vx = ch.x; }
  if (inV && hit('KeyE', 'Space', 'Enter', 'KeyQ', '_use', '_abil') && ME.oilT <= 0 && !S.end) { ME.oilT = mine ? 2.6 : 1.7; req('oil', 0.5); }
  const ct = G.ct = G.ct == null || Math.abs(G.ct - ch.t) > 0.5 ? ch.t : G.ct + dt + (ch.t - G.ct) * 0.06; ch.ts = ct;
  const cv = {}; for (const c of ch.c) { const o = G.cv[c[0]] || { x: c[1] / 1000, y: c[2] }; o.x = lerp(o.x, c[1] / 1000, G.kf); o.y = lerp(o.y, c[2], G.kf); o.st = c[3]; cv[c[0]] = o; } G.cv = cv;
}
function results(S) {
  const e = S.end, D = DIFFS[G.run.diff], solo = netList().length === 1; let coins = e.win ? Math.round(e.cash / 200 * D.pay * (e.quiet ? 1.25 : 1)) : 15 + Math.round(S.se / 1500);
  const r = G.res = { win: e.win, why: String(e.why || '').slice(0, 40), cash: num(e.cash, 0, 9e6, 0), quiet: e.quiet, t: num(e.t, 0, 9999, 0), coins: 0, t0: G.t, map: G.run.map, diff: G.run.diff, crew: G.endCrew || [], lines: [] };
  coins = clamp(coins, 0, 6000); r.lines.push(['YOUR CUT', coins]);
  if (e.win && e.quiet) r.lines.push(['NO ALARM BONUS', 'INCLUDED']);
  if (G.run.day) { const k = TWIST_OF_DAY().key; if (SAVE.daily.key !== k) SAVE.daily = { key: k, best: 0, done: 0, streak: SAVE.daily.last === dayKey(-1) ? SAVE.daily.streak || 0 : 0, last: SAVE.daily.last }; if (e.win && !SAVE.daily.done) { SAVE.daily.done = 1; SAVE.daily.streak = (SAVE.daily.streak || 0) + 1; SAVE.daily.last = k; coins += 150; r.lines.push(['DAILY JOB BONUS', 150]); } if (r.cash > (SAVE.daily.best || 0)) SAVE.daily.best = r.cash; r.daily = 1; }
  if (e.win) { const id = MAPS[G.run.map].id + G.run.diff; r.rec = r.cash > (SAVE.best[id] || 0); if (r.rec) SAVE.best[id] = r.cash; SAVE.stats.wins++; SAVE.stats.cash += r.cash; if (e.quiet) SAVE.stats.ghost++; }
  if (e.win) { const crewN = Math.max(1, r.crew.length); r.rank = BOARD.submit(MAPS[r.map].id, r, crewN); if (G.run.day) r.dayRank = BOARD.submit('d' + G.run.day, r, 1); }
  SAVE.stats.jobs++; SAVE.coins += coins; r.coins = coins; save(); G.sim = null; netSend({ bd: BOARD.share(), sc: 'res', S: null, run: null, p: null, rq: null, vx: null }); SND.mood = 'menu'; go('result');
}
