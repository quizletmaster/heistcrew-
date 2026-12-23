/* ---------- leaderboard ----------
   There is no score server. Every player keeps a copy of the board in their own browser, and copies are merged whenever
   players meet: in any online room, or on the leaderboard screen, where everyone looking at it swaps scores for a moment.
   Inside a Claude artifact there is also a shared database, so scores stay up even when nobody is online.
   Each player has one best score per board. Scores come from other people's browsers, so they are checked for sense,
   but a determined cheat could still fake one.
   Boards: "d20261223" is that day's daily job, and a map id ("bank") is that map's all-time record list. */
const BOARD = {
  own: [], seen: new Map(), live: new Map(), raw: new Map(), db: null, room: null, syncing: false, at: 0, met: 0, note: '', caps: {},
  KEY: 'heistcrew.board.v1',
  cap(k) {                                                   // the most money that board could possibly pay
    if (this.caps[k]) return this.caps[k]; const day = k[0] === 'd' && +k.slice(1); let v;
    if (day) { const j = dailyOf(day); v = buildWorld(MAPS[j.map], j.seed).total * (j.tw === 2 ? 1.4 : j.tw === 4 ? 1.25 : 1); }
    else { const m = MAPS.find(m => m.id === k); let n = 0; const w = buildWorld(m, 1); for (const l of w.loot) n += LOOT[l.c].hi; v = n + 6 * LOOT.$.hi; }
    return this.caps[k] = Math.ceil(v) + 50;
  },
  okKey(k) { if (typeof k !== 'string') return false; if (/^d\d{8}$/.test(k)) return [-2, -1, 0, 1].some(o => k === 'd' + dayKey(o)); return MAPS.some(m => m.id === k); },
  clean(a) {                                                 // [player, name, board, cash, seconds, quiet, difficulty, crew, outfit]
    if (!Array.isArray(a) || typeof a[0] !== 'string' || !/^[a-z0-9]{8,12}$/.test(a[0]) || !this.okKey(a[2])) return null;
    const c = num(a[3], 1, 1e7, 0) | 0, t = num(a[4], 0, 3600, 0) | 0; if (!c || c > this.cap(a[2]) || t < 30) return null;
    return { u: a[0], n: cleanName(a[1]) || 'CREW', k: a[2], c, t, q: a[5] ? 1 : 0, d: num(a[6], 0, 2, 0) | 0, p: num(a[7], 1, 4, 1) | 0, o: num(a[8], 0, OUTFITS.length - 1, 0) | 0 };
  },
  pack: e => [e.u, e.n, e.k, e.c, e.t, e.q, e.d, e.p, e.o],
  beats: (a, b) => a.c > b.c || (a.c === b.c && a.t < b.t),
  put(map, e) { const id = e.k + '/' + e.u, o = map.get(id); if (o && !this.beats(e, o)) { if (o.n !== e.n && o.c === e.c && o.t === e.t) o.n = e.n; return false; } map.set(id, e); return true; },
  load() { try { const L = JSON.parse(localStorage.getItem(this.KEY) || '[]'); if (Array.isArray(L)) for (const a of L.slice(0, 600)) { const e = this.clean(a); if (e) this.put(this.seen, e); } } catch (e) { } },
  store() { const by = {}; for (const e of this.seen.values()) (by[e.k] = by[e.k] || []).push(e); const out = []; for (const k in by) { by[k].sort((a, b) => this.beats(a, b) ? -1 : 1); by[k].forEach((e, i) => { if (i < 25 || e.u === SAVE.pid) out.push(this.pack(e)); else this.seen.delete(e.k + '/' + e.u); }); } try { localStorage.setItem(this.KEY, JSON.stringify(out)); } catch (e) { } },
  list(k) { const m = new Map(); for (const src of [this.seen, this.live]) for (const e of src.values()) if (e.k === k) this.put(m, Object.assign({}, e)); return [...m.values()].sort((a, b) => this.beats(a, b) ? -1 : 1); },
  submit(k, r, crew) {
    const e = this.clean([SAVE.pid, SAVE.name, k, r.cash, Math.max(30, r.t), r.quiet, r.diff, crew, OUTFITS.indexOf(SAVE.outfit)]); if (!e) return 0;
    if (this.put(this.seen, e)) { this.store(); this.upload(); } return this.list(k).findIndex(x => x.u === SAVE.pid) + 1;
  },
  share() {                                                  // what I pass on: my own scores, then the best I know of
    const out = [], had = new Set(), add = e => { const id = e.k + e.u; if (!had.has(id) && out.length < 42) { had.add(id); out.push(this.pack(e)); } }; const keys = ['d' + dayKey(), 'd' + dayKey(-1), ...MAPS.map(m => m.id)];
    const L = keys.map(k => this.list(k)); L.forEach(l => l.filter(e => e.u === SAVE.pid).forEach(add)); L.forEach((l, i) => l.slice(0, i < 2 ? 10 : 4).forEach(add)); return out.length ? out : null;
  },
  merge(bd) { if (!Array.isArray(bd)) return 0; let n = 0; for (const a of bd.slice(0, 60)) { const e = this.clean(a); if (e && e.u !== SAVE.pid && this.put(this.seen, e)) n++; } if (n) this.store(); return n; },
  take(id, bd) { if (!bd || this.raw.get(id) === bd) return false; this.raw.set(id, bd); if (this.raw.size > 60) this.raw.clear(); return this.merge(bd) > 0; },
  hear() { let n = 0; for (const q of NET.peers) if (!q.sameTab && q.presence && q.presence.bd && this.take(q.peer, q.presence.bd)) n = 1; if (n && G.state === 'lobby') netSend({ bd: this.share() }); },
  async sync() {
    if (this.syncing || this.room) return; if (inClaude) this.openDb(); this.syncing = true; this.note = ''; this.met = 0; const want = this.tok = {};
    try {
      const rooms = await getRooms(); if (!rooms) throw 0; const r = await rooms.join('hc-board'); if (this.tok !== want) { r.leave().catch(() => { }); return; }
      this.room = r; const who = new Set(), off = r.onPeers(c => { for (const q of c.peers) if (!q.sameTab && q.presence && q.presence.bk) { who.add(q.peer); if (q.presence.bd) this.take('b' + q.peer, q.presence.bd); } this.met = who.size; if (this.met) this.at = Date.now(); }); this.off = off;
      r.presence({ bk: 1, bd: this.share() }).catch(() => { }); await new Promise(z => setTimeout(z, 3500)); if (this.tok === want) { this.syncing = false; this.note = this.met ? '' : 'NOBODY ELSE IS ONLINE RIGHT NOW'; if (this.met && this.room === r) r.presence({ bd: this.share() }).catch(() => { }); }
    } catch (e) { if (this.tok === want) { this.syncing = false; this.note = 'COULD NOT CONNECT'; } }
  },
  close() { this.tok = null; this.syncing = false; const r = this.room; this.room = null; if (this.off) try { this.off(); } catch (e) { } this.off = null; if (r) r.leave().catch(() => { }); },
  status() { const n = new Set([...this.seen.values(), ...this.live.values()].map(e => e.u)).size; if (this.syncing && !inClaude) return 'SWAPPING SCORES WITH PLAYERS ONLINE NOW'; if (this.note && !this.dbUp) return this.note; if (this.met) return 'SWAPPED WITH ' + this.met + (this.met === 1 ? ' PLAYER' : ' PLAYERS') + ' JUST NOW'; return n ? 'SCORES FROM ' + n + (n === 1 ? ' PLAYER' : ' PLAYERS') : 'FINISH A JOB TO GET ON THE BOARD'; },

  /* the shared database, only inside Claude: one document per person, which only they (and the owner) can write */
  openDb() {
    if (this.dbP) return this.dbP; return this.dbP = (async () => {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')].map(p => Promise.resolve(p).catch(() => null))); if (!db) return;
      this.db = db; const id = user ? await user.id().catch(() => null) : null, can = user ? await user.can('data.write').catch(() => null) : null; if (id && can !== false) this.doc = db.doc('board/' + id);
      db.collection('board').limit(500).onSnapshot(s => { this.live.clear(); for (const d of s.docs) { const v = d.data() || {}; if (Array.isArray(v.e)) for (const a of v.e.slice(0, 20)) { const e = this.clean(a); if (e) this.put(this.live, e); } } if (!s.metadata.fromCache) this.dbUp = true; }, () => { this.dbUp = false; });
      this.upload();
    })().catch(() => { });
  },
  async upload() {
    if (!inClaude) return; if (!this.doc) { if (!this.dbP) this.openDb(); return; } if (this.busy) { this.again = true; return; } this.busy = true;
    const mine = [...this.seen.values()].filter(e => e.u === SAVE.pid).map(this.pack), sig = JSON.stringify(mine); try { if (mine.length && sig !== this.sent) { await this.doc.set({ e: mine, at: Date.now() }); this.sent = sig; } } catch (e) { if (e && e.code === 'invalid_argument') this.doc = null; } this.busy = false; if (this.again) { this.again = false; this.upload(); }
  }
};
