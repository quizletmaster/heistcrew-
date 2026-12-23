/* ---------- screen size, input events, main loop ---------- */
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d', { alpha: false });
function fit() {
  const dpr = window.devicePixelRatio || 1, dw = Math.max(200, innerWidth * dpr), dh = Math.max(150, innerHeight * dpr), s = Math.max(1, Math.min(Math.floor(dh / 236), Math.floor(dw / 424))) || 1;
  let W = Math.ceil(dw / s), H = Math.ceil(dh / s), css = s / dpr; const need = Math.max(424 / W, 236 / H); if (need > 1) { W = Math.ceil(W * need); H = Math.ceil(H * need); css /= need; }     // tiny windows: shrink instead of cutting off buttons
  G.W = W; G.H = H; G.scale = css; if (cvs.width !== W || cvs.height !== H) { cvs.width = W; cvs.height = H; } cvs.style.width = W * css + 'px'; cvs.style.height = H * css + 'px'; ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200));
const USED = /^(Arrow|Space|Tab|Backspace|Enter|Key[WASDEQFCMX]|Digit)/;
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (USED.test(e.code)) e.preventDefault(); if (!e.repeat) G.tap[e.code] = 1; else if (e.code === 'Backspace') G.tap[e.code] = 1; G.keys[e.code] = 1; if (G.touch && !/^_/.test(e.code)) G.touch = false; audioOn(); });
addEventListener('keyup', e => { delete G.keys[e.code]; }); addEventListener('blur', () => { G.keys = {}; PAD.id = null; PAD.dx = PAD.dy = 0; });
const pos = e => { const r = cvs.getBoundingClientRect(); return { x: (e.clientX - r.left) / G.scale, y: (e.clientY - r.top) / G.scale }; }, held = new Map();
cvs.addEventListener('pointerdown', e => {
  e.preventDefault(); try { cvs.setPointerCapture(e.pointerId); } catch (x) { } const p = pos(e); PTR.touch = e.pointerType !== 'mouse'; if (PTR.touch) G.touch = true; else if (e.pointerType === 'mouse') G.touch = false; PTR.x = p.x; PTR.y = p.y; PTR.down = p; UI.kb = false; audioOn();
  if (G.state === 'play' && G.touch) { for (const id in TB) { const b = TB[id]; if (hyp(p.x - b.x, p.y - b.y) < b.r + 6) { held.set(e.pointerId, id); G.keys[id] = 1; G.tap[id] = 1; if (id === '_run') { ME.run = !ME.run; SFX.move(); } if (id === '_crew') ME.panel = !ME.panel; if (id === '_map') ME.map = !ME.map; return; } } if (!ME.panel && !ME.mg && p.x < G.W * 0.55 && p.y > 40 && PAD.id == null) { PAD.id = e.pointerId; PAD.ox = p.x; PAD.oy = p.y; PAD.dx = PAD.dy = 0; } else if (ME.mg && ME.mg.k === 'dial' && hyp(p.x - G.W / 2, p.y - G.H / 2) < 60) G.tap._tap = 1; }
  else if (G.state === 'play' && ME.mg && ME.mg.k === 'dial') G.tap._tap = 1;
});
cvs.addEventListener('pointermove', e => { const p = pos(e); if (e.pointerId === PAD.id) { PAD.dx = p.x - PAD.ox; PAD.dy = p.y - PAD.oy; const d = hyp(PAD.dx, PAD.dy); if (d > 34) { PAD.ox += PAD.dx * (1 - 34 / d); PAD.oy += PAD.dy * (1 - 34 / d); PAD.dx *= 34 / d; PAD.dy *= 34 / d; } return; } PTR.x = p.x; PTR.y = p.y; if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) UI.kb = false; });
const up = e => { const p = pos(e); if (held.has(e.pointerId)) { delete G.keys[held.get(e.pointerId)]; held.delete(e.pointerId); PTR.down = null; audioOn(); return; } if (e.pointerId === PAD.id) { PAD.id = null; PAD.dx = PAD.dy = 0; PTR.down = null; return; } if (PTR.down && e.type === 'pointerup') PTR.click = { x: p.x, y: p.y, x0: PTR.down.x, y0: PTR.down.y }; PTR.down = null; if (PTR.touch) { PTR.x = PTR.y = -99; } audioOn(); };
cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up); cvs.addEventListener('contextmenu', e => e.preventDefault());

let last = performance.now(), folkL = [];
function step(now, draw) {
  if (NET.room) BOARD.hear();
  const dt = clamp((now - last) / 1000, 0, draw ? 0.1 : 1.1); last = now; G.t += dt; G.msgT = Math.max(0, G.msgT - dt); musicTick();
  if (G.state === 'play') { if (G.tap2) { G.tap[G.tap2] = 1; G.tap2 = null; } if (hit('Escape') && !ME.mg) { if (ME.map || ME.panel) ME.map = ME.panel = false; else G.quit = !G.quit; } folkL = playTick(dt); }
  else if (NET.room && G.state === 'lobby' && !draw) { G.hb = (G.hb || 0) + 1; }
  if (!draw) { G.tap = {}; return; }
  const g = ctx, W = G.W, H = G.H; UI.prev = UI.list; UI.list = []; UI.block = false; if (G.state !== 'play' || G.quit || ME.panel) uiKeys(); else UI.enter = false;
  if (G.state === 'play') {
    const S = G.S; if (!S) { drawCity(g, W, H, G.t, 1); text(g, 'JOINING THE JOB...', W / 2, H / 2, C.hi, 2, 'center'); if (btn(g, 'q', W / 2 - 40, H / 2 + 30, 80, 20, 'LEAVE')) quitJob(); }
    else {
      const chase = S.ch && S.ph !== 'heist', drv = folkL.find(f => f.id === (S.ch && S.ch.dr)); let vn = drv ? (drv.me ? SAVE.van : drv.vn) : 'black'; if (!chase) { const h = netList()[0]; vn = h.me ? SAVE.van : h.p.vn; } if (!VANS.includes(vn)) vn = 'black';
      if (chase) { g.save(); if (RD.shake > 0 && SAVE.set.shake) g.translate((Math.random() - 0.5) * 5 | 0, (Math.random() - 0.5) * 5 | 0); drawChase(g, W, H, { ch: Object.assign({}, S.ch, { t: G.ct || S.ch.t }), t: G.t, road: G.road || [], cops: Object.values(G.cv), vx: G.vx == null ? 0.5 : G.vx, lean: ME.lean, van: vn, flash: G.flash, snow: !!G.w.def.train }); g.restore(); RD.shake = Math.max(0, RD.shake - dt); }
      else { const me = folkL.find(f => f.me) || { x: ME.x, y: ME.y, a: 0 }; me.x = ME.x; me.y = ME.y; me.a = ME.a; const a = Object.assign({}, S, {}); drawHeist(g, W, H, { S: a, me, folk: folkL, guards: G.gv, t: G.clock, role: ROLES[G.role].id, tw: G.run.tw, van: vn, ducks: G.ducks }, dt); if (ME.hid) { g.fillStyle = 'rgba(6,8,22,.45)'; g.fillRect(0, 0, W, H); text(g, 'HIDING', W / 2, H / 2 - 60, C.hi, 2, 'center'); } }
      UI.block = !!G.quit; hud(g, W, H, folkL); UI.block = false;
      if (S.end && !chase) { g.fillStyle = 'rgba(40,6,18,.5)'; g.fillRect(0, 0, W, H); text(g, 'BUSTED!', W / 2, H / 2 - 24, C.red, 5, 'center'); text(g, S.end.why, W / 2, H / 2 + 20, '#fff', 1, 'center'); }
      if (G.quit) { panel(g, W / 2 - 90, H / 2 - 38, 180, 76, '#151a38', C.hi); text(g, 'LEAVE THIS JOB?', W / 2, H / 2 - 28, '#fff', 1, 'center'); text(g, NET.room ? 'THE CREW CARRIES ON WITHOUT YOU.' : 'YOU KEEP YOUR COINS.', W / 2, H / 2 - 15, C.dim, 1, 'center'); if (btn(g, 'stay', W / 2 - 82, H / 2 + 6, 80, 22, 'KEEP PLAYING', { col: C.green })) G.quit = false; if (btn(g, 'leave', W / 2 + 2, H / 2 + 6, 80, 22, 'LEAVE', { col: C.red })) quitJob(); }
      else if (G.touch && !ME.panel && !ME.map && btn(g, 'pause', (G.bw || 128) + 10, 7, 22, 20, 'II')) G.quit = true;
    }
  } else { G.quit = false; SCREENS[G.state](g, W, H, G.t); }
  if (G.msgT > 0) { const ls = wrap(G.msg, W - 40), tw = Math.max(...ls.map(l => textW(l))) + 18, y = G.state === 'play' ? (ME.mg ? H / 2 + 74 | 0 : 66) : H - 20 - ls.length * 10; g.globalAlpha = Math.min(1, G.msgT * 2); panel(g, W / 2 - tw / 2, y, tw, 7 + ls.length * 10, '#1b2042', C.gold); ls.forEach((l, i) => text(g, l, W / 2, y + 5 + i * 10, '#fff', 1, 'center')); g.globalAlpha = 1; }
  if (H > W * 1.05 && PTR.touch) text(g, 'TURN YOUR SCREEN SIDEWAYS FOR A BIGGER VIEW', W / 2, H - 10, C.gold, 1, 'center');
  PTR.click = null; G.tap = {};
}
function quitJob() { G.quit = false; G.sim = null; G.run = null; netLeave(); go('title'); }
function frame(now) { requestAnimationFrame(frame); try { step(now, true); } catch (e) { G.err = e; if (!G.errs) { G.errs = 1; console.error(e); } G.tap = {}; PTR.click = null; } }
/* A hidden tab stops drawing, but the host's guards must keep moving for everyone else: a tiny worker keeps time. */
function tickHidden() { if (document.hidden && NET.room) try { step(performance.now(), false); } catch (e) { } }
try { const wk = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }))); wk.onmessage = tickHidden; wk.onerror = () => { }; } catch (e) { setInterval(tickHidden, 250); }
addEventListener('pagehide', () => netLeave());
buildArt(); BOARD.load(); if (inClaude) BOARD.openDb(); fit(); NET.mine = Object.assign({ id: MYID, j: 1 }, base()); requestAnimationFrame(frame);
