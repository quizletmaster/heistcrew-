/* ---------- playing together ----------
   Everyone in a room keeps one small object up to date and can read everybody else's. Two ways to carry it:
   - inside a Claude artifact: the page's own "room" feature
   - anywhere else (GitHub Pages, a downloaded copy): PeerJS. The first player in a room becomes the hub, everyone
     else connects straight to them, and if the hub leaves the next player takes over.
   Whatever arrives from other players is treated as untrusted and cleaned before use. */
const NET = { room: null, code: '', peers: [], busy: false, pub: false, mine: {}, unsub: null, sent: 0 };
const inClaude = !!(window.claude && typeof window.claude.use === 'function') && !QS.get('peerhost');
let roomApi = null;
function getRooms() {
  if (!roomApi) {
    roomApi = inClaude ? Promise.race([Promise.resolve(window.claude.use('room')).catch(() => null), new Promise(r => setTimeout(() => r(null), 15000))]) : loadPeer().then(P => P ? { join: n => peerRoom(P, n) } : null);
    roomApi.then(r => { if (!r) roomApi = null; });
  }
  return roomApi;
}
function loadPeer() {
  return new Promise(res => {
    if (window.Peer) return res(window.Peer);
    const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(window.Peer || null); s.onerror = next; document.head.appendChild(s); };
    add('peerjs.min.js', () => add('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js', () => res(null)));
    setTimeout(() => res(window.Peer || null), 12000);
  });
}
function peerRoom(Peer, name) {
  const conf = { debug: 0 }; if (QS.get('peerhost')) Object.assign(conf, { host: QS.get('peerhost'), port: +QS.get('peerport') || 9000, path: '/', secure: false });
  const hubId = 'heistcrew-v1-' + name, crowd = name === 'hc-board' ? 24 : 5, conns = new Map(), members = new Map(), subs = new Set();
  let peer = null, me = '', hub = false, link = null, left = false, mine = {}, outT = null, allT = null, snap = [], dirty = false;
  const tell = () => { snap = [...members].map(([id, p]) => ({ peer: id, sameTab: id === me, isMe: id === me, presence: p })); for (const f of subs) try { f({ peers: snap }); } catch (e) { } };
  const safe = v => { try { return v && typeof v === 'object' && !Array.isArray(v) && JSON.stringify(v).length < 6000 ? v : {}; } catch (e) { return {}; } };
  const cast_ = () => { if (allT) { dirty = true; return; } const m = [...members]; for (const c of conns.values()) if (c.open) try { c.send({ t: 'all', m }); } catch (e) { } allT = setTimeout(() => { allT = null; if (dirty) { dirty = false; cast_(); } }, 50); };
  const push = () => { members.set(me, mine); if (hub) { tell(); cast_(); return; } if (outT) return; outT = setTimeout(() => { outT = null; if (link && link.open) try { link.send({ t: 'p', p: mine }); } catch (e) { } }, 45); };
  const start = () => new Promise((ok, bad) => {
    if (left) return bad(new Error('left'));
    const h = new Peer(hubId, conf); let done = false;
    h.on('open', id => {
      done = true; peer = h; me = id; hub = true; link = null; members.clear(); members.set(me, mine); tell();
      h.on('connection', c => {
        c.on('open', () => { if (conns.size >= crowd) { try { c.close(); } catch (e) { } return; } conns.set(c.peer, c); cast_(); });
        c.on('data', d => { if (d && d.t === 'p' && conns.has(c.peer)) { members.set(c.peer, safe(d.p)); tell(); cast_(); } });
        const gone = () => { if (conns.delete(c.peer)) { members.delete(c.peer); tell(); cast_(); } }; c.on('close', gone); c.on('error', gone);
      });
      h.on('disconnected', () => { if (!left) try { h.reconnect(); } catch (e) { } }); ok();
    });
    h.on('error', e => {
      if (done) return; done = true; try { h.destroy(); } catch (x) { }
      if (!e || e.type !== 'unavailable-id') return bad(e || new Error('net'));
      const p = new Peer(conf); let up = false; const fail = er => { if (up) return; up = true; try { p.destroy(); } catch (x) { } if (er && er.type === 'peer-unavailable') setTimeout(() => start().then(ok, bad), 300 + Math.random() * 900); else bad(er || new Error('net')); };
      p.on('open', id => {
        const c = p.connect(hubId, { reliable: true });
        c.on('open', () => { up = true; peer = p; me = id; hub = false; link = c; members.clear(); members.set(me, mine); c.send({ t: 'p', p: mine }); tell(); ok(); });
        c.on('data', d => { if (d && d.t === 'all' && Array.isArray(d.m)) { members.clear(); for (const e of d.m.slice(0, crowd + 2)) if (Array.isArray(e) && typeof e[0] === 'string') members.set(e[0], e[0] === me ? mine : safe(e[1])); members.set(me, mine); tell(); } });
        c.on('close', () => { if (left || !up) return; link = null; try { p.destroy(); } catch (x) { } setTimeout(() => start().catch(() => { }), 150 + Math.random() * 900); });
        setTimeout(() => fail({ type: 'peer-unavailable' }), 9000);
      });
      p.on('error', fail);
    });
  });
  // if the hub's browser simply vanishes, WebRTC can take a while to notice: ping by silence
  const api = {
    presence(p) { mine = Object.assign({}, mine, p); for (const k in mine) if (mine[k] === null) delete mine[k]; if (me) push(); return Promise.resolve(); }, peers: () => snap,
    onPeers(f) { subs.add(f); setTimeout(() => f({ peers: snap }), 0); return () => subs.delete(f); }, hub: () => hub,
    leave() { left = true; subs.clear(); for (const c of conns.values()) try { c.close(); } catch (e) { } if (link) try { link.close(); } catch (e) { } const p = peer; setTimeout(() => { try { p && p.destroy(); } catch (e) { } }, 120); return Promise.resolve(); }
  };
  return Promise.race([start().then(() => api), new Promise((_, r) => setTimeout(() => r({ code: 'timeout' }), 24000))]);
}
const MYID = 'p' + Math.random().toString(36).slice(2, 10);
const CODE_CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ', newCode = () => Array.from({ length: 4 }, () => CODE_CH[Math.random() * CODE_CH.length | 0]).join('');
function netSend(p) { Object.assign(NET.mine, p); if (NET.room) NET.room.presence(p).catch(() => { }); }
/* Everyone's cleaned state, me included, oldest first. The oldest member is the host. */
function netList() {
  if (!NET.room) return [{ id: MYID, me: true, j: 0, p: NET.mine }];
  const out = [], ids = new Set();
  for (const q of NET.peers) { const p = q.presence || {}, me = !!q.sameTab; const id = me ? MYID : typeof p.id === 'string' ? p.id.replace(/[^a-z0-9]/g, '').slice(0, 10) : ''; if (!id || ids.has(id) || (!me && id === MYID)) continue; ids.add(id); out.push({ id, me, j: num(me ? NET.mine.j : p.j, 0, 1e15, 9e14), p: me ? NET.mine : p }); }
  if (!ids.has(MYID)) out.push({ id: MYID, me: true, j: NET.mine.j || 9e14, p: NET.mine });
  return out.sort((a, b) => a.j - b.j || (a.id < b.id ? -1 : 1));
}
async function netJoin(code, base) {
  const rooms = await getRooms(); if (!rooms) throw { code: 'offline' };
  netLeave();
  const r = await rooms.join('hc-' + code.toLowerCase());
  NET.room = r; NET.code = code; NET.peers = r.peers() || []; NET.mine = {};
  NET.unsub = r.onPeers(c => { NET.peers = c.peers; }, () => { G.toast('CONNECTION LOST'); });
  netSend(Object.assign({ id: MYID, j: Date.now() + 1e11 }, base));
  await new Promise(res => setTimeout(res, 1100));                         // let the others appear, then queue up behind them
  let mx = 0; for (const q of NET.peers) if (!q.sameTab && q.presence) mx = Math.max(mx, num(q.presence.j, 0, 5e13, 0));
  netSend({ j: mx ? mx + 1 + Math.random() : Date.now() });
}
function netLeave() { const r = NET.room; NET.room = null; if (NET.unsub) try { NET.unsub(); } catch (e) { } NET.unsub = null; NET.peers = []; NET.code = ''; if (r) r.leave().catch(() => { }); }
