/* ---------- the heist itself ----------
   One player's browser (the host) runs this. Everyone moves their own character and sends requests;
   the host decides what happens and shares a small snapshot about 15 times a second.
   Guard states: 0 patrol, 1 suspicious, 2 checking something out, 3 chasing, 4 searching, 5 dazed. */
const SIM = {
  make(run) {
    const def = MAPS[run.map], D = DIFFS[run.diff], tw = run.tw || 0, w = buildWorld(def, run.seed), R = rng(run.seed ^ 77);
    const crew = clamp(run.n || 1, 1, 4), mult = tw === 2 ? 1.4 : tw === 4 ? 1.25 : 1;
    const s = {
      run, w, D, tw, mult, t: 0, tm: Math.round(def.time * D.time * (tw === 4 ? 0.7 : 1)), loud: 0, loudIn: 0, camOff: 0, lasOff: 0, van: 0, vanT: 0, sec: 0, key: 0, ph: 'heist', go: 0,
      quota: Math.round(w.total * mult * (0.2 + 0.055 * crew) * D.quota / 1000) * 1000, un: new Array(w.doors.length).fill(0), taken: new Array(w.loot.length).fill(0), cd: w.cams.map(() => 0), bags: [], bagId: 1, smokes: [], ev: [], evId: 1, pl: {}, guards: [], cops: 0, copT: 8, ch: null, end: null, R
    };
    'abcdef'.split('').filter(k => w.routes[k]).slice(0, D.guards).forEach(k => {
      let rest = w.routes[k].slice(), cur = rest.splice(R() * rest.length | 0, 1)[0]; const route = [cur];
      while (rest.length) { rest.sort((a, b) => hyp(a[0] - cur[0], a[1] - cur[1]) - hyp(b[0] - cur[0], b[1] - cur[1])); cur = rest.shift(); route.push(cur); }
      s.guards.push(SIM.guard(route[0][0] * T + 8, route[0][1] * T + 9, route, 0));
    });
    return s;
  },
  guard(x, y, route, cop) { return { x, y, a: Math.PI / 2, st: 0, det: 0, route, ri: 0, path: null, pi: 0, wait: 0.5, tx: x, ty: y, cop, lost: 0, stun: 0, rep: 0, radio: 0, look: 0, tgt: null }; },
  ev(s, type, x = 0, y = 0, who = '', v = 0) { s.ev.push([s.evId++, type, Math.round(x), Math.round(y), who, v]); if (s.ev.length > 12) s.ev.shift(); },
  noise(s, x, y, r) {
    if (s.tw === 3) r *= 1.8;
    for (const g of s.guards) { if (g.st === 3 || g.st === 5) continue; const d = hyp(g.x - x, g.y - y), rr = los(s.w, g.x, g.y - 6, x, y) ? r : r * 0.62; if (d < rr) SIM.goto(s, g, x, y, 2); }
  },
  goto(s, g, x, y, st) { g.st = st; g.path = findPath(s.w, g.x, g.y, x, y); g.pi = 0; g.wait = st === 2 ? 0.35 : 0; g.look = 0; if (!g.path) { g.st = 0; } },
  alarm(s, why, x, y) { if (s.loud) return; s.loud = 1; s.tm = clamp(s.tm, s.D.loud - 25, s.D.loud); SIM.ev(s, 'alarm', x, y, '', why); },
  load(s, id) { return s.pl[id] || (s.pl[id] = { cuff: 0, load: 0, val: 0, van: 0, seq: 0, safe: 3, x: 0, y: 0, key: 0 }); },
  cap: p => Math.round(60 * (p.role === 'driver' ? 1.5 : 1) * (p.bigbag ? 1.4 : 1)),

  /* folk: [{id, x, y, mv (0 still 1 walk 2 run), hid, role, rq, keys, ...}] */
  tick(s, dt, folk) {
    if (s.end) return;
    s.t += dt;
    for (const id in s.pl) if (!folk.some(p => p.id === id)) { const q = s.pl[id]; if (q.load) s.bags.push([s.bagId++, Math.round(q.x), Math.round(q.y), q.val, q.load]); delete s.pl[id]; }
    for (const p of folk) SIM.requests(s, p);
    if (s.ph === 'chase') { CHASE.tick(s, dt, folk); return; }
    const w = s.w, act = [];
    for (const p of folk) {
      const q = SIM.load(s, p.id); q.safe = Math.max(0, q.safe - dt); q.key = p.keys | 0;
      if (!q.cuff) { q.x = p.x; q.y = p.y; if (!q.van) act.push(p); }
    }
    refreshDoors(w, s.un, s.guards, act);
    s.camOff = Math.max(0, s.camOff - dt); s.vanT = Math.max(0, s.vanT - dt);
    s.smokes = s.smokes.filter(k => (k[2] -= dt) > 0);
    for (const g of s.guards) SIM.brain(s, g, dt, act);
    SIM.cameras(s, dt, act);
    // loot into the van, then the timer, reinforcements and the getaway
    const v = w.vans[s.van];
    if (!s.vanT) for (const p of act) { const q = s.pl[p.id]; if (q.load && near2(p, v, 40)) { s.sec += q.val; SIM.ev(s, 'drop', p.x, p.y, p.id, q.val); q.load = q.val = 0; } }
    s.tm -= dt;
    if (s.loudIn > 0 && (s.loudIn -= dt) <= 0) SIM.alarm(s, 'guard', 0, 0);
    if (s.loud) { s.copT -= dt; if (s.copT <= 0 && s.cops < 1 + s.run.diff) { s.copT = s.D.cop; s.cops++; const far = w.vans.map((q, i) => [Math.min(...act.map(p => hyp(p.x - q.x, p.y - q.y)), 9e9), i]).sort((a, b) => b[0] - a[0])[0][1], q = w.vans[far]; const all = Object.values(w.routes).flat(), at = w.copAt(q), c = SIM.guard(at.x, at.y, [0, 1, 2, 3].map(() => all[s.R() * all.length | 0]), 1); s.guards.push(c); if (act.length) { const p = act[s.R() * act.length | 0]; SIM.goto(s, c, p.x, p.y, 2); } SIM.ev(s, 'cop', q.x, q.y); } }
    const inV = folk.filter(p => s.pl[p.id].van), cuffed = folk.filter(p => s.pl[p.id].cuff);
    if (folk.length && cuffed.length === folk.length && !cuffed.some(p => s.pl[p.id].key > 0)) return SIM.finish(s, 0, 'EVERYONE GOT CAUGHT');
    if (inV.length && !act.length && s.sec >= s.quota && !s.vanT) { s.go += dt; if (s.go > (cuffed.length ? 6 : 2.2)) return CHASE.start(s, inV); } else s.go = 0;
    if (s.tm <= 0) {
      if (!s.loud) { SIM.alarm(s, 'time', 0, 0); }
      else if (inV.length && s.sec >= s.quota) return CHASE.start(s, inV);
      else return SIM.finish(s, 0, s.sec >= s.quota ? 'NOBODY MADE IT TO THE VAN' : 'OUT OF TIME');
    }
  },
  requests(s, p) {
    const q = SIM.load(s, p.id), w = s.w;
    for (const r of p.rq || []) {
      if (!Array.isArray(r) || !(r[0] > q.seq)) continue; q.seq = r[0];
      const [, k, a, b] = r;
      if (s.ph === 'chase') { if (k === 'oil') CHASE.drop(s, p, num(a, 0, 1, 0.5)); continue; }
      const ok = !q.cuff && !q.van;
      if (k === 'loot' && ok) { const l = w.loot[a]; if (l && !s.taken[a] && near2(p, l, 46)) { if (q.load + l.w <= SIM.cap(p)) { s.taken[a] = 1; q.load += l.w; q.val += Math.round(l.val * s.mult); SIM.ev(s, 'loot', l.x, l.y, p.id, Math.round(l.val * s.mult)); } } }
      else if (k === 'bag' && ok) { const i = s.bags.findIndex(g => g[0] === a); if (i >= 0) { const g = s.bags[i]; s.bags.splice(i, 1); q.load += g[4]; q.val += g[3]; SIM.ev(s, 'loot', g[1], g[2], p.id, g[3]); } }
      else if (k === 'door' && ok) { const d = w.doors[a]; if (d && !s.un[a]) { s.un[a] = 1; d.un = true; SIM.ev(s, d.type === 'V' ? 'vault' : 'unlock', d.x, d.y, p.id); if (d.type === 'V') SIM.noise(s, d.x, d.y, 90); } }
      else if (k === 'term' && ok) { s.camOff = Math.max(s.camOff, 30); s.lasOff = 1; const t = w.terms[a]; if (t) SIM.ev(s, 'hack', t.x, t.y, p.id); }
      else if (k === 'key' && ok && !s.key && w.key) { s.key = 1; SIM.ev(s, 'key', w.key.x, w.key.y, p.id); }
      else if (k === 'van' && !q.cuff) { if (q.van) q.van = 0; else if (!s.vanT && near2(p, w.vans[s.van], 44)) { q.van = 1; SIM.ev(s, 'in', p.x, p.y, p.id); } }
      else if (k === 'free' && ok) { const m = s.pl[a]; if (m && m.cuff && near2(p, m, 40)) { m.cuff = 0; m.safe = 4; SIM.ev(s, 'free', m.x, m.y, a); } }
      else if (k === 'slip' && q.cuff) { q.cuff = 0; q.safe = 4; SIM.ev(s, 'free', q.x, q.y, p.id); }
      else if (k === 'noise' && ok) SIM.noise(s, p.x, p.y, num(a, 0, 140, 0));
      else if (k === 'trip' && ok && !s.lasOff && !s.camOff) SIM.alarm(s, 'laser', p.x, p.y);
      else if (k === 'scrape' && ok) { if (q.load) { s.bags.push([s.bagId++, Math.round(p.x), Math.round(p.y), q.val, q.load]); q.load = q.val = 0; } SIM.noise(s, p.x, p.y, 80); SIM.ev(s, 'scrape', p.x, p.y, p.id); }
      else if (k === 'smoke' && ok) { s.smokes.push([Math.round(p.x), Math.round(p.y), 8]); if (s.smokes.length > 10) s.smokes.shift(); SIM.ev(s, 'smoke', p.x, p.y, p.id); }
      else if (k === 'black') { s.camOff = Math.max(s.camOff, 8); SIM.ev(s, 'black', p.x, p.y, p.id); }
      else if (k === 'duck') { const x = num(a, 0, w.W * T, p.x), y = num(b, 0, w.H * T, p.y); SIM.ev(s, 'duck', x, y, p.id); for (const g of s.guards) if (g.st !== 3 && g.st !== 5 && hyp(g.x - x, g.y - y) < 150) SIM.goto(s, g, x, y, 2); }
      else if (k === 'pop') { SIM.ev(s, 'pop', p.x, p.y, p.id); for (const g of s.guards) if (hyp(g.x - p.x, g.y - p.y) < 62) { g.st = 5; g.stun = 5; g.det = 0; g.radio = 0; g.path = null; } if (!s.guards.some(g => g.radio > 0)) s.loudIn = 0; }
      else if (k === 'call') { const n = w.vans.map((v, i) => [hyp(v.x - p.x, v.y - p.y), i]).sort((x, y) => x[0] - y[0])[0][1]; if (n !== s.van && !Object.values(s.pl).some(o => o.van)) { s.van = n; s.vanT = 2.4; SIM.ev(s, 'van', w.vans[n].x, w.vans[n].y, p.id); } }
    }
  },
  brain(s, g, dt, act) {
    const w = s.w;
    if (g.st === 5) { g.stun -= dt; if (g.stun <= 0) { g.st = 4; g.look = 0; g.wait = 2; } return; }
    // eyes
    let best = null, bd = 1e9, gain = 0; const chasing = g.st === 3, range = (chasing ? 170 : VIEW.gr) * (inTunnel(w, s.t, g.x) ? 0.55 : 1), half = chasing ? 1.2 : VIEW.ga;
    for (const p of act) {
      const q = s.pl[p.id]; if (q.safe > 0 || p.hid) continue;
      const out = w.room[(p.y / T | 0) * w.W + (p.x / T | 0)] < 0; if (out && !s.loud && !chasing) continue;
      const dx = p.x - g.x, dy = p.y - g.y, d = hyp(dx, dy); if (d > range) continue;
      const touch = d < 15 && p.mv > 0; if (!touch && Math.abs(angDiff(g.a, Math.atan2(dy, dx))) > half) continue;
      if (!los(w, g.x, g.y - 5, p.x, p.y - 5, s.smokes)) continue;
      if (d < bd) { bd = d; best = p; gain = (d < 34 ? 3.4 : lerp(2.1, 0.62, d / VIEW.gr)) * (p.mv === 2 ? 1.35 : p.mv ? 1 : 0.7) * (p.role === 'lookout' ? 0.7 : 1); }
    }
    if (best) {
      g.det = Math.min(1, g.det + gain * dt * s.D.det); g.tgt = best.id; g.sx = best.x; g.sy = best.y; g.lost = 0;
      if (g.det >= 1 && g.st !== 3) { g.st = 3; g.rep = 0; g.path = null; g.radio = s.loud ? 0 : 1.7; if (!s.loud && s.loudIn <= 0) s.loudIn = 1.7; SIM.ev(s, 'spot', g.x, g.y, best.id); }
      else if (g.det > 0.45 && g.st !== 3 && g.st !== 1) { g.st = 1; g.wait = 0.8; g.path = null; SIM.ev(s, 'hm', g.x, g.y); }
    } else { g.det = Math.max(0, g.det - dt * (g.st === 3 ? 0.1 : 0.4)); g.lost += dt; }
    if (g.radio > 0) g.radio -= dt;
    // legs
    let sp = 34;
    if (g.st === 1) { const k = Math.atan2(g.sy - g.y, g.sx - g.x); g.a += angDiff(g.a, k) * Math.min(1, dt * 7); g.wait -= dt; if (g.wait <= 0) SIM.goto(s, g, g.sx, g.sy, 2); return; }
    if (g.st === 3) {
      sp = s.D.chase + (g.cop ? 4 : 0); g.rep -= dt;
      const p = act.find(q => q.id === g.tgt);
      if (g.lost > 2.6 || !p) { SIM.goto(s, g, g.sx, g.sy, 4); g.wait = 0; return; }
      if (g.lost < 0.6) { g.sx = p.x; g.sy = p.y; }
      if (hyp(p.x - g.x, p.y - g.y) < 12 && !p.hid && s.pl[p.id].safe <= 0) {
        const q = s.pl[p.id]; q.cuff = 1; q.x = Math.round(p.x); q.y = Math.round(p.y);
        if (q.load) { s.bags.push([s.bagId++, q.x, q.y + 6, q.val, q.load]); q.load = q.val = 0; }
        SIM.ev(s, 'cuff', p.x, p.y, p.id); g.st = 4; g.path = null; g.look = 0; g.wait = 3.5; g.det = 0; return;
      }
      if (g.rep <= 0 || !g.path) { g.rep = 0.3; g.path = findPath(w, g.x, g.y, g.sx, g.sy); g.pi = 0; }
    } else if (g.st === 2) { sp = 56; if (g.wait > 0) { g.wait -= dt; const k = g.path && g.path[g.path.length - 1]; if (k) g.a += angDiff(g.a, Math.atan2(k[1] - g.y, k[0] - g.x)) * Math.min(1, dt * 6); return; } }
    else if (g.st === 4) sp = 52;
    if (g.path && g.pi < g.path.length) {
      const [px, py] = g.path[g.pi], dx = px - g.x, dy = py - g.y, d = hyp(dx, dy);
      if (d < 3.5) { g.pi++; g.stuck = 0; }
      else { const ox = g.x, oy = g.y; moveBody(w, g, dx / d * sp * dt, dy / d * sp * dt, true); g.a += angDiff(g.a, Math.atan2(dy, dx)) * Math.min(1, dt * 9); g.stuck = hyp(g.x - ox, g.y - oy) < sp * dt * 0.2 ? (g.stuck || 0) + dt : 0; if (g.stuck > 0.7) { g.stuck = 0; g.path = null; if (g.st === 0) g.ri++; } }
      return;
    }
    // arrived: look about, then go back to work
    if (g.st === 2 || g.st === 4) { g.look += dt; g.a += Math.sin(g.look * 2.3) * dt * 2.4; if (g.look > (g.st === 2 ? 2.8 : 3.4)) { if (s.loud && act.length && s.R() < s.D.hunt) { const p = act[s.R() * act.length | 0]; SIM.goto(s, g, p.x + (s.R() - 0.5) * 70, p.y + (s.R() - 0.5) * 70, 2); if (g.st === 0) g.st = 4; g.look = 0; } else { g.st = 0; g.path = null; g.wait = 0; } } return; }
    if (g.st === 0) {
      if (g.wait > 0) { g.wait -= dt; g.a += Math.sin(s.t * 1.7 + g.ri) * dt * 1.1; return; }
      g.ri = (g.ri + 1) % g.route.length; const [tx, ty] = g.route[g.ri]; g.path = findPath(w, g.x, g.y, tx * T + 8, ty * T + 9); g.pi = 0; g.wait = g.route.length > 1 ? 0.7 + s.R() * 1.4 : 2;
    }
  },
  cameras(s, dt, act) {
    if (s.camOff > 0) { s.cd = s.cd.map(() => 0); return; }
    s.w.cams.forEach((c, i) => {
      const a = camAngle(c, s.t); let see = 0;
      for (const p of act) { if (p.hid || s.pl[p.id].safe > 0) continue; const dx = p.x - c.x, dy = p.y - 4 - c.y, d = hyp(dx, dy); if (d < VIEW.cr && Math.abs(angDiff(a, Math.atan2(dy, dx))) < VIEW.ca && los(s.w, c.x, c.y, p.x, p.y - 4, s.smokes)) see = Math.max(see, lerp(1.5, 0.75, d / VIEW.cr)); }
      const was = s.cd[i]; s.cd[i] = clamp(was + (see ? see * s.D.det : -0.7) * dt, 0, 1);
      if (was < 0.12 && s.cd[i] >= 0.12 && see) SIM.ev(s, 'hm', c.x, c.y);
      if (s.cd[i] >= 1) SIM.alarm(s, 'camera', c.x, c.y);
    });
  },
  finish(s, win, why) { s.end = { win, why, cash: win ? Math.round(s.sec) : 0, quiet: s.loud ? 0 : 1, t: Math.round(s.t), hp: s.ch ? s.ch.hp : 0 }; s.ph = 'over'; SIM.ev(s, win ? 'win' : 'lose'); },

  snap(s) {
    const g = []; for (const q of s.guards) g.push(Math.round(q.x), Math.round(q.y), Math.round(q.a * 50) % 314, q.st + (q.cop ? 10 : 0), Math.round(q.det * 100));
    const p = {}; for (const id in s.pl) { const q = s.pl[id]; p[id] = [q.cuff, q.load, q.val, q.van, Math.round(q.x), Math.round(q.y), q.seq]; }
    return { r: s.run.rid, ph: s.ph, t: Math.round(s.t * 100) / 100, tm: Math.round(s.tm * 10) / 10, al: s.loud, li: s.loudIn > 0 ? 1 : 0, g, c: s.cd.map(v => Math.round(v * 100)), u: s.un.join(''), k: s.taken.join(''), b: s.bags.map(b => b.slice()), ca: Math.round(s.camOff * 10) / 10, la: s.lasOff, v: s.van, vt: Math.round(s.vanT * 10) / 10, se: s.sec, q: s.quota, ke: s.key, p, sm: s.smokes.map(k => [k[0], k[1], Math.round(k[2] * 10) / 10]), e: s.ev.map(e => e.slice()), go: Math.round(s.go * 10) / 10, ch: s.ch ? CHASE.snap(s.ch) : null, end: s.end };
  },
  /* The host left: rebuild a running heist from the last snapshot so someone else can carry on. */
  revive(run, S) {
    const s = SIM.make(run); if (!S || S.r !== run.rid) return s;
    Object.assign(s, { t: S.t, tm: S.tm, loud: S.al, camOff: S.ca, lasOff: S.la, van: S.v, vanT: S.vt, sec: S.se, key: S.ke, ph: S.ph, un: [...S.u].map(Number), taken: [...S.k].map(Number), bags: S.b.map(b => b.slice()), smokes: S.sm.map(b => b.slice()), end: S.end, bagId: 500 + (Math.random() * 1e4 | 0) });
    s.ev = S.e.map(e => e.slice()); s.evId = (S.e.length ? S.e[S.e.length - 1][0] : 0) + 1;
    for (const id in S.p) { const q = S.p[id]; s.pl[id] = { cuff: q[0], load: q[1], val: q[2], van: q[3], x: q[4], y: q[5], seq: q[6], safe: 1, key: 0 }; }
    const n = S.g.length / 5; while (s.guards.length < n) { const all = Object.values(s.w.routes).flat(); s.guards.push(SIM.guard(0, 0, [0, 1, 2, 3].map(() => all[s.R() * all.length | 0]), 1)); s.cops++; }
    s.guards.forEach((g, i) => { if (i < n) { g.x = S.g[i * 5]; g.y = S.g[i * 5 + 1]; g.a = S.g[i * 5 + 2] / 50; g.st = S.g[i * 5 + 3] % 10; if (g.st === 3 || g.st === 1) g.st = 4; g.stun = 2; g.det = S.g[i * 5 + 4] / 100; } });
    s.w.doors.forEach((d, i) => { d.un = !!s.un[i]; });
    if (S.ch) s.ch = CHASE.revive(run, S.ch);
    return s;
  }
};

/* ---------- the getaway: a road, traffic, police cars, and a van full of money ----------
   x runs 0-1 across the road; y is distance ahead of the van. Traffic comes from the seed, so every screen agrees. */
const CHASE = {
  start(s, inV) {
    const lvl = s.run.diff, dur = (s.loud ? 34 : 22) + lvl * 4;
    s.ph = 'chase'; s.ch = { t: 0, dur, x: 0.5, hp: 5, cops: [], oil: [], cd: 2.2, n: 0, hit: [], inv: 2.5, max: (s.loud ? 2 : 1) + lvl, sp: 210 + lvl * 26, cars: CHASE.road(s.run.seed, 210 + lvl * 26, dur), drv: '', lost: 0 };
    const d = inV.find(p => p.role === 'driver') || inV[0]; s.ch.drv = d.id; s.end = null; SIM.ev(s, 'chase');
  },
  road(seed, sp, dur) { const R = rng(seed ^ 0xCA5), out = []; for (let d = 420, i = 0; d < sp * dur; d += 92 + R() * 88, i++) { const l = R() * 5 | 0; out.push({ i, d, x: 0.1 + l * 0.2, k: R() < 0.24 ? 9 : R() * 5 | 0 }); if (R() < 0.45) { const m = (l + 2 + (R() * 2 | 0)) % 5; out.push({ i: ++i, d: d + R() * 26, x: 0.1 + m * 0.2, k: R() * 5 | 0 }); } } return out; },
  carY: (c, ch) => c.d - ch.sp * ch.t * (c.k === 9 ? 1 : 0.62),       // roadworks stand still, traffic rolls along slowly
  drop(s, p, x) { const ch = s.ch; ch.oil.push({ x: ch.x, y: -26, t: 6 }); SIM.ev(s, 'oil', 0, 0, p.id); },
  tick(s, dt, folk) {
    const ch = s.ch; ch.t += dt; ch.inv = Math.max(0, ch.inv - dt);
    let d = folk.find(p => p.id === ch.drv); if (!d) { d = folk.find(p => s.pl[p.id] && s.pl[p.id].van) || folk[0]; if (d) ch.drv = d.id; }
    if (d && typeof d.vx === 'number') ch.x = clamp(d.vx, 0.05, 0.95);
    const hurt = (why) => { if (ch.inv > 0) return; ch.hp--; ch.inv = 1.4; const loss = Math.round(s.sec * 0.07); s.sec -= loss; ch.lost += loss; SIM.ev(s, 'crash', 0, 0, '', loss); if (ch.hp <= 0) { s.sec = Math.round(s.sec * 0.25); SIM.finish(s, 0, 'THE VAN GAVE UP'); } };
    for (const c of ch.cars) { if (ch.hit.includes(c.i)) continue; const y = CHASE.carY(c, ch); if (y < 34 && y > -34 && Math.abs(c.x - ch.x) < 0.105) { ch.hit.push(c.i); if (ch.hit.length > 14) ch.hit.shift(); hurt('car'); } }
    ch.cd -= dt; if (ch.cd <= 0 && ch.cops.length < ch.max && ch.t < ch.dur - 5) { ch.cd = 3.4; ch.cops.push({ id: ch.n++, x: s.R() < 0.5 ? 0.12 : 0.88, y: -170, st: 0, t: 0 }); }
    for (const o of ch.oil) { o.y -= ch.sp * dt * 0.75; o.t -= dt; } ch.oil = ch.oil.filter(o => o.t > 0 && o.y > -260);
    for (const c of ch.cops) {
      c.t += dt;
      if (c.st === 1) { c.y -= 190 * dt; continue; }
      const lunge = (c.t % 5.2) > 3.2; c.y += ((lunge ? -6 : -82) - c.y) * Math.min(1, dt * (lunge ? 1.5 : 1.1)); c.x += clamp(ch.x - c.x + (lunge ? 0 : Math.sin(c.t * 1.3 + c.id * 2) * 0.16), -0.3, 0.3) * dt * (lunge ? 1.9 : 1.3);
      for (const o of ch.oil) if (Math.abs(o.y - c.y) < 17 && Math.abs(o.x - c.x) < 0.085) { c.st = 1; o.t = 0; SIM.ev(s, 'spin', 0, 0); break; }
      if (!c.st) for (const q of ch.cars) { const y = CHASE.carY(q, ch); if (Math.abs(y - c.y) < 26 && Math.abs(q.x - c.x) < 0.085) { c.st = 1; SIM.ev(s, 'spin', 0, 0); break; } }
      if (!c.st && c.y > -30 && Math.abs(c.x - ch.x) < 0.1) { hurt('cop'); c.y = -95; c.t = 0; }
      for (const q of ch.cops) if (q !== c && !q.st && Math.abs(q.y - c.y) < 30 && Math.abs(q.x - c.x) < 0.1) c.x += (c.x < q.x ? -1 : 1) * dt * 0.4;
    }
    ch.cops = ch.cops.filter(c => c.y > -260);
    if (!s.end && ch.t >= ch.dur) SIM.finish(s, 1, 'CLEAN GETAWAY');
  },
  snap: c => ({ t: Math.round(c.t * 100) / 100, d: c.dur, x: Math.round(c.x * 1000) / 1000, hp: c.hp, sp: c.sp, dr: c.drv, mx: c.max, c: c.cops.map(q => [q.id, Math.round(q.x * 1000), Math.round(q.y), q.st]), o: c.oil.map(q => [Math.round(q.x * 1000), Math.round(q.y)]), h: c.hit.slice(), l: c.lost }),
  revive(run, S) { return { t: S.t, dur: S.d, x: S.x, hp: S.hp, sp: S.sp, drv: S.dr, max: S.mx, cops: S.c.map(q => ({ id: q[0], x: q[1] / 1000, y: q[2], st: q[3], t: 0 })), oil: S.o.map(q => ({ x: q[0] / 1000, y: q[1], t: 3 })), hit: S.h.slice(), lost: S.l, cd: 2, n: 100, inv: 1.5, cars: CHASE.road(run.seed, S.sp, S.d) }; }
};
