// SWATH — page: input, drawing, feedback. The rules live in core.js; nothing here changes them.
(function () {
  'use strict';
  const S = window.SWATH, C = S.C;
  const BUILD = 'pace';
  const V = window.SWATH_VIEW, COL = V.COL, VW = V.VW, VH = V.VH, OY = V.OY, MID = '#9aa5c8';   // MID: secondary text on cards, a step brighter than COL.dim (S11-7)
  const q = new URLSearchParams(location.search);
  const DEGRADE = q.get('degrade') === '1', DEGRADE2 = q.get('degrade') === '2';   // (F5) a test control only: the reward and its readouts not drawn (shards, pickup ring, purse, multiplier, overdrive); address bar only
  // the renderer: WebGL2 where the browser has it, Canvas 2D where it does not, when ?r=2d asks, or if the context is lost
  let cv = document.getElementById('screen'), view = null;
  function plain() { if (view) { const c = cv.cloneNode(false); cv.replaceWith(c); cv = c; } view = V.canvas2d(cv, { mark }); }
  if (q.get('r') !== '2d' && V.webgl2) { try { view = V.webgl2(cv, { mark, bloom: q.get('bloom') !== '0' }); } catch (e) { console.warn('webgl2 renderer failed: ' + e.message); view = { failed: true }; } }
  // (H2) the canvas fills the window at the view's shape, and holds as many pixels as the screen shows there (up to 2x)
  function fit() {
    const s = Math.min(innerWidth / VW, innerHeight / VH), k = Math.max(1, Math.min(2, Math.round(s * (devicePixelRatio || 1) * 4) / 4));
    cv.style.width = Math.floor(VW * s) + 'px'; cv.style.height = Math.floor(VH * s) + 'px';
    if (cv.width !== Math.round(VW * k)) { cv.width = Math.round(VW * k); cv.height = Math.round(VH * k); }
  }
  addEventListener('resize', fit);
  const plain0 = plain; plain = function () { plain0(); fit(); };
  if (!view || view.failed) plain(); else cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); plain(); });
  fit();
  const TIERS = ['', 'I', 'II', 'III', 'IV', 'V'];
  // (V4) which family's accent a part's fire takes: its MAIN family when it is one of its own, otherwise its first.
  // Fire from an effect rather than a weapon is named by the effect's family. A presentation table, read only here.
  const SRC_FAM = { crater: 'blast', spill: 'blast', detonate: 'blast', shatter: 'blast', frag: 'blast', gild: 'hoard', burst: 'blast', echo: 'blast', surge: 'hoard', toll: 'hoard', reactive: 'blast', garrison: 'field', spark: 'stream' };
  function famOf(k) { if (SRC_FAM[k]) return SRC_FAM[k]; const P = S.WEAPONS[k] || S.ITEMS[k]; if (!P) return 'stream'; return st && st.main && P.tags.includes(st.main) ? st.main : P.tags[0]; }
  function famIdx(k) { return S.FKEYS.indexOf(famOf(k)); }
  function famCol(k) { return COL.fam[famIdx(k)]; }

  // ---- state
  let onward = null, st = null, mode = 'title', seed = (Date.now() % 1000000) | 0, lastLine = '', hi = 0, tEnd = 0, menuAt = 0, phaseWas = '';
  // (T2) everything that outlives a run is one versioned save (save.js): best score, levels opened, records, settings
  const SV = window.SWATH_SAVE;
  let store = null; try { store = window.localStorage; } catch (e) { /* storage optional */ }
  const save = SV.open(store || { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); } }, location.pathname, C.LEVELS);
  if (save.from === 'refused') console.warn('save refused (' + save.note + '): playing on a fresh save, nothing written');
  const keep = () => SV.write(store, save);
  hi = save.save.hi;
  // N2 and G3 (from the save): the ships open and each ship's highest level. ?levels=n opens levels to n on every ship
  // and ?ships=n opens n ships, for this page only (tests, a look)
  const QLV = q.get('levels') ? +q.get('levels') : 0, QSH = q.get('ships') ? +q.get('ships') : 0;
  // (G3) the ships open: the first six, and each one opened by its own achievement (unlocks.js)
  const U = window.SWATH_UNLOCKS, IDX = Object.fromEntries(S.SHIPS.map((sh, i) => [sh.id, i]));
  const isOpen = (i) => i < QSH || SV.shipOpen(save.save, S.SHIPS[i].id, i, U.FIRST);
  const shipsN = () => S.SHIPS.filter((_, i) => isOpen(i)).length;
  const ZERO = Object.assign(U.track(S).f, { wset: [], wtags: [] });
  // (s23) a ship opens the moment its achievement holds, not only at the run's end (PEDLAR's "to wave 15 without a
  // repair" was met and then lost to a later repair); a small notice at the foot of the field says so
  function unlockNow() {
    if (PERF || mode !== 'play' || !st || st.ship < 0) return;
    const shut = S.SHIPS.filter((sh, i) => !isOpen(i)).map(sh => sh.id); if (!shut.length) return;
    const f = fx.track.now(st); let moved = false;   // (s23 audit) the best towards each shut ship, kept as the run goes (a later repair, say, no longer hides it)
    for (const id of shut) { const v = U.BY[id].prog(f)[0]; if (v > (save.save.prog[id] || 0)) { save.save.prog[id] = v; moved = true; } }
    const got = shut.filter(id => U.BY[id].test(f)); if (!got.length) { if (moved && st.t % 600 === 0) keep(); return; }
    for (const id of got) { save.save.unlocks[id] = 1; fx.toasts.push({ id, at: fx.frame }); (fx.opened = fx.opened || []).push(id); if (st.phase === 'wave') (fx.later = fx.later || []).push(id); }   // (s24) met in a wave: shown again in the shop after it, where it can be read
    keep(); SFX.play('unlock');
  }   // a run with nothing done: each condition's target
  const lvOf = (i) => Math.max(QLV, SV.levelOf(save.save, S.SHIPS[i].id, C.LEVELS));
  // G2 (milestone 6, for A7's weakest ships: a record of its own is a reason to pick a ship that is not the strongest):
  // per ship and level, the highest wave, the clears, the best score. One versioned key; drawing only, never in the hash
  let rec = save.save.rec;
  const recOf = (i, lv) => rec[S.SHIPS[i].id + ':' + lv] || null;
  if (q.get('seed')) seed = +q.get('seed');
  const held = new Set(), queue = [];
  const PERF = q.get('perf') === '1' ? { i: 0, on: false, done: false, copied: false, run: null, out: [], t0: 0, sec: null } : null;
  const fx = { parts: [], frags: [], ghosts: [], rings: [], lines: [], flash: 0, shake: 0, multPop: 0, banner: null, notes: [], hits: new Map(), frame: 0, idle: 0, stop: 0, white: 0, multHit: 0, shopNew: null, pulse: 0, streak: 0, tickKills: 0, named: new Set() };

  // ---- settings (K4, S9): remembered in this browser under one versioned key
  // (I5) bind: the rebindable letter keys (arrows, Enter, Space, Esc and Backspace always work, so no binding can lock a
  // player out); pbind: the pad's buttons on the standard mapping; dead: the stick's dead zone, 0 to 10
  const BIND0 = { u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD', ok: 'KeyZ', back: 'KeyX', pause: 'KeyP', mute: 'KeyM' }, PBIND0 = { ok: 0, back: 1, pause: 9 };
  const opt = { music: 10, fx: 10, shake: 2, vib: 1, mute: 0, full: 0, bind: Object.assign({}, BIND0), pbind: Object.assign({}, PBIND0), dead: 4 };
  Object.assign(opt, save.save.opt);
  opt.bind = Object.assign({}, BIND0, opt.bind); opt.pbind = Object.assign({}, PBIND0, opt.pbind);
  // (2026-11-24) the language: opt.lang once chosen in OPTIONS, until then the browser's (lang.js); ?lang=ja|en for tests.
  // Drawing only: explanations are translated at the places they are drawn (tr, fm, the prompts), names stay English
  const LG = window.SWATH_LANG, tr = LG.t, fm = LG.f;
  LG.set(q.get('lang') || opt.lang || LG.auto());
  function saveOpt() { save.save.opt = JSON.parse(JSON.stringify(opt)); keep(); }
  // (T2) a save brought in (import) or emptied (reset): records, levels, best score and unlocks; the settings stay as they are
  function adopt(sv) { sv.opt = JSON.parse(JSON.stringify(opt)); save.save = sv; hi = sv.hi; rec = sv.rec; keep(); }
  function applyOpt() { SFX.levels(opt.music, opt.fx); SFX.muted = !!opt.mute; }
  applyOpt();
  const SHAKE = [0, 0.5, 1];
  function setFull(on) {
    opt.full = on ? 1 : 0; saveOpt();
    const refused = () => { fx.fullNo = fx.frame; opt.full = 0; saveOpt(); };
    try {
      if (on && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => { try { navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(['Escape']); } catch (e) { /* Esc then leaves full screen too */ } }, refused);
      else if (!on && document.fullscreenElement) document.exitFullscreen();
    } catch (e) { refused(); }
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && opt.full) { opt.full = 0; saveOpt(); } });

  // ---- menus (K2, K4, I4): a stack over the screen; while one is open over a run, the run is paused (no rules step)
  const menus = [], curs = { title: 0, options: 0, end: 0, lost: 0, controls: 0 };   // each screen's cursor, kept (K2)
  const paused = () => mode === 'play' && menus.length > 0;
  function openPause() { if (menus.length) return; menus.push({ kind: 'pause', c: 0 }); held.clear(); SFX.play('nav'); }   // (pause opens on RESUME each time, for safety; it keeps its place while open)
  function closeTop() { menus.pop(); }
  // a run left before its end (quit, restart, back to the title) is ended for the review kit with its line, marked quit
  function runLine(extra) { return `RUN v1 build=${BUILD} progress=${st.endless ? st.wave : st.clear ? 21 : st.wave} score=${st.score} time=${Math.floor(st.t / 60)}` + (st.cause ? ` fail=${st.cause}:1` : '') + (extra ? ' ' + extra : ''); }
  function endRun() { if (st && mode === 'play' && !st.over) { lastLine = runLine('quit=1'); console.log(lastLine); window.REVIEW && REVIEW.runEnd(lastLine); } }
  function toTitle() { menus.length = 0; mode = 'title'; onward = null; }
  // (I4) restart with the same ship at the same level: a new run whose first input picks them (so it replays)
  function again(ship, level) { start(); queue.length = 0; queue.push({ start: startNow(), save: saveTag(), act: { level: Math.min(level, lvOf(ship)), i: ship } }); }
  const ask = (q, yes, sub) => menus.push({ kind: 'confirm', c: 0, q, yes, sub });
  function titleMenu() { return { key: 'title', items: [{ label: 'START', ok: () => start() }, { label: 'OPTIONS', ok: () => menus.push({ kind: 'options', c: curs.options }) }, { label: 'RECORDS', ok: () => menus.push({ kind: 'records', c: 0 }) }] }; }   // (N2, U1) RECORDS after OPTIONS, so the keys to OPTIONS stay
  function endMenu() {
    if (onward) return { key: 'end', items: [{ label: 'GO ON PAST THE BOSS', ok: () => { onward = null; fx.boom = fx.gone = null; mode = 'play'; queue.length = 0; queue.push({ on: 1 }); } },
      { label: 'END THE RUN', ok: () => { window.REVIEW && REVIEW.runEnd(onward); toTitle(); }, back: true }] };
    const sh = st.ship, lv = st.level;
    return { key: 'lost', items: [{ label: 'AGAIN: ' + S.SHIPS[sh].name + (lv ? ' LEVEL ' + lv : ''), ok: () => again(sh, lv) }, { label: 'OTHER SHIP', ok: () => start() }, { label: 'TITLE', ok: () => toTitle(), back: true }] };
  }
  function itemsOf(m) {
    if (m.kind === 'pause') return [{ label: 'RESUME', ok: closeTop }, { label: 'RESTART: ' + S.SHIPS[st.ship].name + (st.level ? ' LEVEL ' + st.level : ''), ok: () => ask('RESTART THIS RUN?', () => { const sh = st.ship, lv = st.level; endRun(); menus.length = 0; again(sh, lv); }) },
      { label: 'OPTIONS', ok: () => menus.push({ kind: 'options', c: curs.options }) }, { label: 'QUIT TO TITLE', ok: () => ask('QUIT THIS RUN?', () => { endRun(); toTitle(); }) }];
    if (m.kind === 'confirm') return [{ label: 'NO', ok: closeTop }, { label: 'YES', ok: () => m.yes() }];
    if (m.kind === 'save') return [   // (T2)
      { label: 'EXPORT TO A FILE', ok: exportSave },
      { label: 'IMPORT FROM A FILE', ok: () => menus.push({ kind: 'import', c: 0, err: null }) },
      { label: 'RESET RECORDS AND LEVELS', ok: () => ask('RESET RECORDS AND LEVELS?', () => { adopt(SV.reset(save.save)); menus.pop(); saveSay('RECORDS AND LEVELS RESET'); }, 'YOUR SETTINGS STAY') },
      { label: 'BACK', ok: closeTop }];
    if (m.kind === 'import' || m.kind === 'records') return [{ label: 'BACK', ok: closeTop }];
    if (m.kind === 'controls') return [{ label: 'CHANGE KEYS AND BUTTONS', ok: () => menus.push({ kind: 'remap', c: 0 }) }, { label: 'BACK', ok: closeTop }];
    if (m.kind === 'remap') {   // (I5)
      const row = (id, label, pad) => ({ label, val: m.listen === id ? ((fx.frame >> 4) & 1 ? tr(pad ? 'PRESS A KEY OR BUTTON' : 'PRESS A KEY') : '') : keyName(opt.bind[id]) + (pad ? '    PAD ' + padName(opt.pbind[id]) : ''), ok: () => { m.listen = id; m.pad = !!pad; held.clear(); } });
      return [row('u', 'MOVE UP'), row('d', 'MOVE DOWN'), row('l', 'MOVE LEFT'), row('r', 'MOVE RIGHT'), row('ok', 'CONFIRM', 1), row('back', 'BACK', 1), row('pause', 'PAUSE', 1), row('mute', 'SOUND ON / OFF'),
        { label: 'STICK DEAD ZONE', pips: opt.dead, side: (s2) => { const v = Math.max(0, Math.min(10, opt.dead + s2)); if (v === opt.dead) return false; opt.dead = v; saveOpt(); } },
        { label: 'RESET TO DEFAULTS', ok: () => { opt.bind = Object.assign({}, BIND0); opt.pbind = Object.assign({}, PBIND0); opt.dead = 4; saveOpt(); rebind(); } },
        { label: 'BACK', ok: closeTop }];
    }
    // options
    const tog = (k) => () => { opt[k] = opt[k] ? 0 : 1; saveOpt(); applyOpt(); };
    const langSwap = () => { opt.lang = LG.lang === 'ja' ? 'en' : 'ja'; LG.set(opt.lang); saveOpt(); };
    const lvl = (k, label) => ({ label, pips: opt[k], side: (s) => { const v = Math.max(0, Math.min(10, opt[k] + s)); if (v === opt[k]) return false; opt[k] = v; saveOpt(); applyOpt(); if (k === 'fx') SFX.play('pick'); } });
    return [
      { label: 'SOUND', val: opt.mute ? 'OFF' : 'ON', side: tog('mute'), ok: tog('mute') },
      lvl('music', 'MUSIC'), lvl('fx', 'EFFECTS'),
      { label: 'SCREEN SHAKE', val: ['OFF', 'HALF', 'FULL'][opt.shake], side: (s) => { const v = Math.max(0, Math.min(2, opt.shake + s)); if (v === opt.shake) return false; opt.shake = v; saveOpt(); } },
      { label: 'VIBRATION', val: opt.vib ? 'ON' : 'OFF', side: tog('vib'), ok: tog('vib') },
      { label: 'FULL SCREEN', val: document.fullscreenElement ? 'ON' : 'OFF', side: () => setFull(!document.fullscreenElement), ok: () => setFull(!document.fullscreenElement) },
      { label: 'CONTROLS', ok: () => menus.push({ kind: 'controls', c: 0 }) },
    ].concat(mode === 'title' ? [{ label: 'SAVE', ok: () => menus.push({ kind: 'save', c: 0 }) }] : [], [   // (T2) not over a run
      { label: 'LANGUAGE', val: LG.lang === 'ja' ? '日本語' : 'ENGLISH', side: langSwap, ok: langSwap },   // (2026-11-24) after SAVE, so the keys to CONTROLS and SAVE stay
      { label: 'BACK', ok: closeTop },
    ]);
  }
  // (T2) the save's file: downloaded (no dialog: K1), and its text copied as well, so it can be pasted on the other side
  const saveSay = (s2) => { fx.saveNote = { s: s2, at: fx.frame }; };
  function exportSave() {
    const text = SV.exportText(save.save, BUILD), d = new Date(), z = (n) => String(n).padStart(2, '0');
    const name = `swath-save-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`;
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); saveSay('SAVED AS ' + name.toUpperCase()); }
    catch (e) { saveSay('THE BROWSER REFUSED THE FILE'); }
    try { navigator.clipboard && navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* optional */ }
    fx.lastExport = text;   // (tests)
  }
  // (T2) import: the file dropped on the window, or its text pasted (no file picker: K1); a confirm shows what it holds
  function importText(text) {
    const m = menus[menus.length - 1]; if (!m || m.kind !== 'import') return;
    const r = SV.parse(text, C.LEVELS);
    if (!r.save) { m.err = r.refused; SFX.play('deny'); return; }
    const k = SV.sum(r.save); SFX.play('pick');
    ask('REPLACE YOUR SAVE?', () => { adopt(r.save); menus.length = Math.max(0, menus.length - 2); saveSay('SAVE IMPORTED'); },
      `IT HOLDS ${k.opened} LEVEL${k.opened === 1 ? '' : 'S'} OPEN, ${k.kept} RECORD${k.kept === 1 ? '' : 'S'} OVER ${k.ships} SHIP${k.ships === 1 ? '' : 'S'}, HIGH ${k.hi}; YOUR SETTINGS STAY`);
  }
  addEventListener('paste', (e) => { const m = menus[menus.length - 1]; if (!m || m.kind !== 'import') return; e.preventDefault(); importText((e.clipboardData && e.clipboardData.getData('text')) || ''); });
  addEventListener('dragover', (e) => e.preventDefault());   // (K1) a file dropped anywhere never opens in the tab
  addEventListener('drop', (e) => { e.preventDefault(); const m = menus[menus.length - 1]; if (!m || m.kind !== 'import') return; const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return; if (f.size > 4e6) { m.err = 'TOO LARGE FOR A SAVE'; SFX.play('deny'); return; } f.text().then(importText, () => { m.err = 'THE FILE COULD NOT BE READ'; SFX.play('deny'); }); });
  // (I5) the remap screen waiting for a key or a button. Esc or Backspace (or any button on a row a pad cannot take)
  // cancels; a fixed key or the recording key is refused; a key or button already bound elsewhere swaps with it
  const remapTop = () => { const m = menus[menus.length - 1]; return m && m.kind === 'remap' && m.listen ? m : null; };
  function listenKey(e) {
    const m = remapTop(); if (!m) return false; e.preventDefault(); if (e.repeat) return true;
    if (e.code === 'Escape' || e.code === 'Backspace') { m.listen = null; SFX.play('nav'); return true; }
    if (FIXED.includes(e.code) || e.code === DL) { SFX.play('deny'); return true; }
    const B = opt.bind, id = m.listen, other = Object.keys(B).find(k => k !== id && B[k] === e.code); if (other) B[other] = B[id];
    B[id] = e.code; m.listen = null; saveOpt(); rebind(); SFX.play('pick'); return true;
  }
  function listenPad(fresh) {
    const m = remapTop(); if (!m) return false; const i = fresh.findIndex((v, k) => v && (k < 12 || k > 15)); if (i < 0) return true;
    if (!m.pad) { m.listen = null; SFX.play('nav'); return true; }
    const P = opt.pbind, id = m.listen, other = Object.keys(P).find(k => k !== id && P[k] === i); if (other) P[other] = P[id];
    P[id] = i; m.listen = null; saveOpt(); SFX.play('pick'); return true;
  }
  const keyName = (c) => c.startsWith('Key') ? c.slice(3) : c.startsWith('Digit') ? c.slice(5) : c.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toUpperCase();
  const padName = (i) => ['BOTTOM', 'RIGHT', 'LEFT', 'TOP', 'L1', 'R1', 'L2', 'R2', 'SELECT', 'START', 'L STICK', 'R STICK'][i] || 'BUTTON ' + i;
  function menuPress(m, a) {
    if (m.listen) { if (a === 'back' || a === 'pause') { m.listen = null; SFX.play('nav'); } return; }
    const L = itemsOf(m), it = L[m.c];
    if (a === 'u' || a === 'd' || (m.kind === 'confirm' && (a === 'l' || a === 'r'))) { if (L.length > 1) { m.c = (m.c + L.length + (a === 'd' || a === 'r' ? 1 : -1)) % L.length; if (curs[m.kind] !== undefined) curs[m.kind] = m.c; SFX.play('nav'); } return; }
    if (a === 'l' || a === 'r') { if (it.side && it.side(a === 'r' ? 1 : -1) !== false) SFX.play('nav'); else SFX.play('deny'); return; }
    if (a === 'ok') { if (it.ok) { SFX.play('pick'); it.ok(); } return; }
    if (a === 'back' || a === 'pause') { SFX.play('nav'); closeTop(); }
  }
  function listPress(M, a) {
    const L = M.items; let c = Math.min(curs[M.key], L.length - 1);
    if ('udlr'.includes(a)) { c = (c + L.length + (a === 'd' || a === 'r' ? 1 : -1)) % L.length; curs[M.key] = c; SFX.play('nav'); return; }
    if (a === 'ok') { SFX.play('pick'); L[c].ok(); return; }
    if (a === 'back') { const b = L.find(x => x.back); if (b) { SFX.play('nav'); b.ok(); } }
  }

  const FIXED = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Space', 'Escape', 'Backspace'], DL = 'KeyN';   // (DL: the review kit's download key, never bound)
  let KEYS = [], MOVE = {}, NAV = {}, OK = [];
  function rebind() {   // (I5) the key tables from the bindings
    const B = opt.bind;
    MOVE = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], [B.l]: [-1, 0], [B.r]: [1, 0], [B.u]: [0, -1], [B.d]: [0, 1] };
    NAV = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', [B.l]: 'l', [B.r]: 'r', [B.u]: 'u', [B.d]: 'd' };
    OK = ['Enter', 'Space', B.ok]; KEYS = [...new Set(FIXED.concat(Object.values(B)))];
  }
  rebind();
  window.REVIEW && REVIEW.attach({ slug: 'swath', build: BUILD, level: 'replay', key: 'KeyN', used: KEYS, hash: () => S.hash(st) });

  function freshFx() { fx.frags = []; fx.ghosts = []; fx.slow = 0; fx.lean = 0; fx.ang = undefined; fx.px = undefined; fx.named = new Set(); fx.hitBy = {}; fx.locked = new Set(); fx.parts.length = 0; fx.rings.length = 0; fx.lines.length = 0; fx.banner = null; fx.notes.length = 0; fx.hits.clear(); fx.pulse = 0; fx.streak = 0; fx.stop = 0; fx.shake = 0; fx.flash = 0; fx.outro = 0; fx.boom = null; fx.gone = null; }
  const startNow = () => S.startOf({ own: S.SHIPS.map((_, i) => isOpen(i) ? 1 : 0), lv: S.SHIPS.map((_, i) => lvOf(i)) });   // T1: what a run starts with from outside it (N2, G3: the ships open, each ship's levels)
  const saveTag = () => save.key + '@' + SV.VERSION + (save.writable ? '' : ':' + save.from);   // (T2) which save a run was started from, in its first input (the rules ignore it; a replay names it)
  function start() {
    fx.news = null; fx.track = U.track(S); fx.toasts = []; fx.opened = []; fx.later = [];
    SFX.init(); if (mode === 'attract') endDemo();
    st = S.create(seed); mode = 'play'; queue.length = 0; phaseWas = 'ship'; menuAt = 0; freshFx();
    follow(true);
    window.REVIEW && REVIEW.runStart({ seed });
    queue.push({ start: startNow(), save: saveTag() });   // T1: the run's start condition, as its first input (the review kit records the seed and the inputs only), so a recorded run replays and names it
    seed = (seed * 48271 + 11) % 2147483647 % 1000000;
  }

  // ---- input (I1): keyboard and pad read in one place. Each produces the rules' movement in a wave and the menu
  // actions everywhere else: u d l r (directions), ok, back, pause, mute. Whichever device was touched last is "the
  // device in use" (K3): the prompts on every screen show its keys or buttons.
  let device = 'key', order = [], rep = { d: null, t: 0 }, fullTried = false;
  const inWave = () => mode === 'play' && st && st.phase === 'wave' && !menus.length;
  function keyAct(code) {
    if (NAV[code]) return NAV[code];
    if (OK.includes(code)) return 'ok';
    if (code === opt.bind.mute) return 'mute';
    if (code === opt.bind.pause) return 'pause';
    if (code === 'Escape') return inWave() ? 'pause' : 'back';   // Esc pauses a wave and is "back" everywhere else
    if (code === 'Backspace' || code === opt.bind.back) return 'back';
    return null;
  }
  addEventListener('keydown', (e) => {
    if (KEYS.includes(e.code)) e.preventDefault();
    if (PERF) { perfKey(e); return; }
    if (listenKey(e)) return;   // (I5) the remap screen is waiting for a key
    if (e.code !== 'KeyN') device = 'key';
    SFX.init(); if (opt.full && !fullTried) { fullTried = true; setFull(true); }   // full screen is remembered: taken again on the first key
    if (MOVE[e.code]) { held.add(e.code); order = order.filter(k => k !== e.code); order.push(e.code); }
    if (e.repeat) return;   // held directions repeat on the game's own clock (pollInput), the same for every device
    const a = keyAct(e.code); if (!a) return;
    if (NAV[e.code]) rep = { d: a, t: 0, key: true };
    press(a);
  });
  addEventListener('keyup', (e) => held.delete(e.code));
  addEventListener('pointerdown', (e) => { SFX.init(); if (e.pointerType === 'touch') { touchDown(e); return; } if (mode === 'attract') press('ok'); });   // (K5) a click starts the sound too (the browser's rule)
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') touchMove(e); });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') touchUp(e); });
  addEventListener('pointercancel', (e) => { if (e.pointerType === 'touch') touchUp(e); });

  // (I3) touch, input only. In a wave a stick appears where the thumb lands: eight directions, a dead zone with two
  // edges and sectors that hold past their edge (as the pad's), following the thumb when it is dragged far. Elsewhere a
  // tap works the elements the cursor visits: the first tap moves the cursor there, a tap on the element under the
  // cursor confirms (one grammar with keys and pad, K2; and no purchase or sale from a stray tap). On the shop and the
  // ship select the cursor is the rules' own, so a tap is turned into the same nav steps a key would make (tapGoal),
  // and a touch run records and replays as any other.
  const touch = { id: null, ox: 0, oy: 0, px: 0, py: 0, x: 0, y: 0, sec: -1 };
  let hits = [], tapGoal = null, tapPt = { x: 0, y: 0 };
  function hit(x, y, w, h, fn) { hits.push({ x, y, w, h, fn }); }
  function toView(e) { const r = document.getElementById('screen').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH }; }
  function touchDown(e) {
    device = 'touch'; fx.idle = 0; const p = toView(e); tapPt = p;
    if (mode === 'attract') { press('ok'); return; }
    { const m = remapTop(); if (m) { m.listen = null; SFX.play('nav'); return; } }
    for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) { h.fn(); return; } }
    if (inWave() && touch.id === null) Object.assign(touch, { id: e.pointerId, ox: p.x, oy: p.y, px: p.x, py: p.y, x: 0, y: 0, sec: -1 });
  }
  function touchMove(e) {
    if (e.pointerId !== touch.id) return; const p = toView(e); touch.px = p.x; touch.py = p.y;
    let dx = p.x - touch.ox, dy = p.y - touch.oy, m = Math.hypot(dx, dy);
    if (m > 70) { touch.ox = p.x - dx / m * 70; touch.oy = p.y - dy / m * 70; dx = p.x - touch.ox; dy = p.y - touch.oy; m = 70; }   // the stick follows a thumb dragged past its rim
    if (m < (touch.sec >= 0 ? 10 : 16)) touch.sec = -1;
    else { const a = Math.atan2(dy, dx), sct = ((Math.round(a / Q) % 8) + 8) % 8;
      if (touch.sec < 0) touch.sec = sct; else { let d = Math.abs(a - touch.sec * Q); if (d > Math.PI) d = 2 * Math.PI - d; if (d > Q / 2 + 0.14) touch.sec = sct; } }
    touch.x = touch.sec >= 0 ? Math.round(Math.cos(touch.sec * Q)) : 0; touch.y = touch.sec >= 0 ? Math.round(Math.sin(touch.sec * Q)) : 0;
  }
  function touchUp(e) { if (e.pointerId === touch.id) Object.assign(touch, { id: null, x: 0, y: 0, sec: -1 }); }
  // a tap on a page menu's item (title, end screen, pause, options, confirm): select, then confirm; a level row is set by
  // which half of it was tapped
  function tapList(get, set, i, confirm, side) { if (get() !== i) { set(i); SFX.play('nav'); return; } if (side) side(); else confirm(); }
  // a tap on an element of the shop or the ship select: the rules' cursor is walked there, then confirmed on a second tap
  function goal(r, c) { if (st.cur.r === r && st.cur.c === c && !tapGoal) press('ok'); else tapGoal = { r, c, n: 0 }; }
  function goalLevel(l) { if (st.cur.r === 1 && st.level === l && !tapGoal) press('ok'); else if (l <= S.lvTop(st, st.cur.c)) tapGoal = { lvl: l, n: 0 }; else SFX.play('deny'); }
  function stepGoal() {
    const g = tapGoal, c = st.cur;
    if (++g.n > 40 || (st.phase !== 'shop' && st.phase !== 'ship')) { tapGoal = null; return; }
    if (g.lvl !== undefined) { if (c.r !== 1 || st.level === g.lvl) tapGoal = null; else queue.push({ nav: st.level < g.lvl ? 'r' : 'l' }); return; }
    if (st.phase === 'ship' && c.r === 1 && g.r === 0) queue.push({ back: 1 });
    else if (c.r !== g.r) queue.push({ nav: c.r < g.r ? 'd' : 'u' });
    else if (c.c !== g.c) queue.push({ nav: c.c < g.c ? 'r' : 'l' });
    else tapGoal = null;
  }
  addEventListener('contextmenu', (e) => e.preventDefault());   // (K1) nothing of the browser shows
  addEventListener('selectstart', (e) => e.preventDefault());
  addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

  // (I2) the pad: the first one connected; standard mapping (0 south: confirm, 1 east: back, 9 start: pause, 12 to 15 the
  // d-pad). The left stick gives eight directions: a dead zone with two edges (in at 0.4, out at 0.28) and sectors that
  // hold until the stick is 8 degrees past their edge, so a thumb resting on a boundary does not flicker.
  const pad = { on: false, g: null, x: 0, y: 0, sec: -1, btn: {} }, Q = Math.PI / 4;
  function readPad() {
    let g = null; try { for (const q of (navigator.getGamepads ? navigator.getGamepads() : [])) if (q && q.connected) { g = q; break; } } catch (e) { /* no pad API */ }
    if (!g) { if (pad.on) { pad.on = false; pad.g = null; pad.x = pad.y = 0; pad.sec = -1; pad.btn = {}; autoPause(); } return; }
    pad.on = true; pad.g = g;
    const b = (i) => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5));
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0, m = Math.hypot(ax, ay);
    const dz = 0.2 + 0.05 * opt.dead;   // (I5) the dead zone: 0.4 by default, out at 70% of it
    if (m < (pad.sec >= 0 ? dz * 0.7 : dz)) pad.sec = -1;
    else { const a = Math.atan2(ay, ax), s = ((Math.round(a / Q) % 8) + 8) % 8;
      if (pad.sec < 0) pad.sec = s; else { let d = Math.abs(a - pad.sec * Q); if (d > Math.PI) d = 2 * Math.PI - d; if (d > Q / 2 + 0.14) pad.sec = s; } }
    let x = 0, y = 0;
    if (pad.sec >= 0) { x = Math.round(Math.cos(pad.sec * Q)); y = Math.round(Math.sin(pad.sec * Q)); }
    if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1;
    if ((x || y) && !(pad.x || pad.y)) device = 'pad';
    pad.x = x; pad.y = y;
    const raw = g.buttons.map((_, i) => b(i)), fresh = raw.map((v, i) => v && !(pad.raw || [])[i]); pad.raw = raw;
    const now = { ok: b(opt.pbind.ok), back: b(opt.pbind.back), pause: b(opt.pbind.pause) };
    if (listenPad(fresh)) { pad.btn = { ok: b(opt.pbind.ok), back: b(opt.pbind.back), pause: b(opt.pbind.pause) }; return; }   // (as now bound: the button just bound, still held, is not a press)   // (I5) the remap screen is waiting for a button
    for (const k in now) { if (now[k] && !pad.btn[k]) { device = 'pad'; press(k); } pad.btn[k] = now[k]; }
  }
  // the direction held now (the last key pressed that is still down, else the pad), for menus: a press when it starts on
  // the pad (keys press on keydown), then a repeat after 16 ticks and every 5 after
  function heldDir() {
    for (let i = order.length - 1; i >= 0; i--) if (held.has(order[i])) return [NAV[order[i]], true];
    if (pad.x || pad.y) return [pad.y ? (pad.y < 0 ? 'u' : 'd') : (pad.x < 0 ? 'l' : 'r'), false];
    return [null, false];
  }
  // A direction still held when the screen changes (a wave ends into the shop, a menu opens) does nothing until it is
  // let go: steering at the bell must not run the shop's cursor.
  let screenWas = '';
  function pollInput() {
    readPad();
    const [d, key] = heldDir(), scr = mode + (st ? st.phase : '') + menus.length;
    if (scr !== screenWas) { screenWas = scr; rep = { d, t: 0, stale: !!d }; return; }
    if (d !== rep.d) { if (d && !key) press(d); rep = { d, t: 0 }; }
    else if (d && !rep.stale && ++rep.t >= 16 && (rep.t - 16) % 5 === 0) press(d);
  }
  // (I2) the hit and the bell on the pad's motors, where it has them and the option is on
  function rumble(ms, s, w) {
    if (!opt.vib || device !== 'pad' || !pad.g || mode === 'attract') return; const v = pad.g.vibrationActuator;
    try { if (v && v.playEffect) v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: s, weakMagnitude: w }).catch(() => { }); } catch (e) { /* none */ }
  }
  // (I4, S9) the tab hidden or the window losing focus pauses a wave, and the sound stops with it
  function autoPause() { if (inWave() && !PERF) openPause(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { held.clear(); autoPause(); SFX.hold(true); } else SFX.hold(!document.hasFocus()); });
  addEventListener('blur', () => { held.clear(); Object.assign(touch, { id: null, x: 0, y: 0, sec: -1 }); autoPause(); SFX.hold(true); });
  addEventListener('focus', () => { if (!document.hidden) SFX.hold(false); });

  // ---- what an action does, screen by screen (K2: one grammar: directions move a cursor, ok confirms, back goes back)
  function press(a) {
    if (a === 'mute') { opt.mute = opt.mute ? 0 : 1; saveOpt(); applyOpt(); return; }
    SFX.init(); fx.idle = 0;
    if (mode === 'attract') { endDemo(); return; }   // (F4) any press ends the attract run (to the title); the press does nothing else. (K5) the first key, click or touch also starts the sound, and acts as it would on that screen: no start-up card (the person, 2026-11-24)
    if (menus.length) return menuPress(menus[menus.length - 1], a);
    if (mode === 'title') { if (a === 'pause') a = 'ok'; return listPress(titleMenu(), a); }
    if (mode === 'end') { if (tEnd > 45) listPress(endMenu(), a === 'pause' ? 'ok' : a); return; }
    if (mode !== 'play') return;
    if (st.phase === 'wave') { if (a === 'pause') openPause(); return; }
    if (st.phase === 'shop' && (a === 'pause' || a === 'back')) { openPause(); return; }   // the shop has nothing behind it: back is the run's menu
    if (st.phase === 'ship') {
      if (a === 'pause') return;
      if (a === 'back') { if (st.cur.r === 1) queue.push({ back: 1 }); else { endRun('quit'); toTitle(); SFX.play('nav'); } return; }   // (s18) back to the ships; from the ships, back to the title
      if (st.cur.r === 1 && a === 'r' && st.level >= S.lvTop(st, st.cur.c)) { SFX.play('deny'); return; }   // a level not yet opened
      if (st.cur.r === 0 && a === 'ok' && !S.shipOpen(st, st.cur.c)) { SFX.play('deny'); return; }   // (G3) a ship not yet open
    }
    if ('udlr'.includes(a)) queue.push({ nav: a });
    else if (a === 'ok' && fx.frame - menuAt > 18) queue.push({ ok: 1 });
  }

  // ---- (F4) the attract loop. After 10 s on the title with nothing pressed, a simulated player (bots.js: the strong
  // policy, movement fitted to its loadout, the plain shopper) plays one wave of a run of its own, to the bell. The
  // run is played on ahead out of sight while the title waits, so the wave shown is a later one, with a build in hand
  // and a crowd to read. Its field is silent (the music goes on); any press ends it. Nothing of it reaches the review
  // kit, the records, the best score or the levels opened. Ships and waves taken in turn.
  const DEMO = [[0, 6], [20, 9], [5, 12], [3, 7], [9, 10], [1, 5]], B = window.SWATH_BOTS, ATTRACT = q.get('manual') !== '1' || q.get('attract') === '1';
  let demo = null, demoN = 0;
  function prepDemo() {
    if (!B) return;
    if (!demo) { const [ship, wave] = DEMO[demoN % DEMO.length]; demo = { st: S.create(4100 + demoN * 37), bot: B.strong(31 + demoN, { greed: 10, hunt: ['leech', 'hive', 'sapper', 'dome'], fit: true, ship: Math.min(ship, S.SHIPS.length - 1) }), wave, ready: false, t: 0 }; }
    for (let i = 0; i < 90 && !demo.ready; i++) {
      S.step(demo.st, demo.bot(demo.st));
      if (demo.st.over) { demo = null; demoN++; return; }   // lost before the wave it was to show: the next in turn
      if (demo.st.phase === 'wave' && demo.st.wave >= demo.wave) demo.ready = true;
    }
  }
  function startDemo() {
    st = demo.st; mode = 'attract'; menus.length = 0; SFX.quiet = true; freshFx(); follow(true);
    for (const e of st.events) react(e);   // the wave's first tick: its banner
  }
  function demoStep() {
    S.step(st, demo.bot(st)); for (const e of st.events) react(e); demo.t++;
    if (st.over && !demo.end) demo.end = demo.t;
    if (st.phase === 'shop' || (demo.end && demo.t - demo.end > 150) || demo.t > 4200) endDemo();
  }
  function endDemo() { SFX.quiet = false; demo = null; demoN++; st = null; mode = 'title'; fx.idle = 0; freshFx(); }
  function demoUi() {
    const y = OY + C.H - 15; rect(0, OY + C.H - 30, VW, 30, '#03040a', 0.6);
    text('SWATH', 24, y + 1, 20, COL.ship);
    text('DEMO', 124, y + 1, 16, COL.gold, 'left', 0.6 + 0.4 * Math.cos(fx.frame * 0.08)); text(S.SHIPS[st.ship].name + (st.level ? '   LEVEL ' + st.level : ''), 186, y + 1, 13, MID);
    prompts([['ok', 'PLAY']], VW - 24, y, 'right');
  }

  // ---- (K5) screens give way to one another with a wipe: the new screen uncovered left to right behind a bright
  // edge, in 14 frames, with a soft sweep. Not where a cut is the point: the end of a run (the death is the cut; the
  // end screen then fades in) and the pause (it must answer at once). Only in the live loop (test frames have none).
  const scrKey = () => mode === 'play' ? 'play:' + st.phase : mode;
  function watchScreen() {
    const k = scrKey(); if (k === fx.scrWas) return;
    if (fx.scrWas !== undefined && k !== 'end') { fx.wipeAt = fx.frame; SFX.play('wipe'); }
    fx.scrWas = k;
  }
  function wipeUi() {
    if (fx.wipeAt === undefined) return; const k = (fx.frame - fx.wipeAt) / 14; if (k >= 1 || k < 0) return;
    const e = VW * (1 - (1 - k) * (1 - k)); rect(e, 0, VW - e + 1, VH, '#020309', 1); rect(e - 3, 0, 3, VH, COL.ship, 0.8 * (1 - k));
  }

  // ---- rules tick and the feedback it produces
  // what the music follows: where in the run we are, how far into the wave, the multiplier against the overdrive mark
  function musicState() {
    if (paused()) { const m = musicIn(); m.low = true; m.pause = true; return m; }   // (I4, S8) paused: the music goes on, lower, behind a closed filter
    return musicIn();
  }
  function musicIn() {
    if (mode === 'attract') return { mode: 'attract' };
    if (mode === 'title' || !st) return { mode: 'title' };
    if (mode === 'end') return { mode: 'end', win: !!st.clear };
    if (fx.outro) return { mode: 'outro' };   // (s28) the boss's fall: the music cut, the fall and the jingle heard alone
    if (st.phase !== 'wave') return { mode: st.phase === 'shop' ? 'shop' : 'ship' };
    if (st.sweep > 0) return { mode: 'sweep' };
    return { mode: 'wave', wave: st.wave, boss: st.boss, k: st.boss ? 0.6 : st.wt / st.wlen, r: st.mult / (S.odNeed(st.wave) * st.d.odMark), od: st.od, low: st.p.hp <= 3, fam: st.main ? S.FKEYS.indexOf(st.main) : -1, lv: st.main ? st.d.th[st.main] : 0 };   // (S11) the MAIN family and how many of its effects are on
  }
  function tick(over) {
    fx.frame++; SFX.music(musicState());
    if (mode !== 'play') { if (mode === 'end') tEnd++; return; }
    if (fx.outro) { outro(); return; }
    let input = {};
    if (over) input = over;
    else if (st.phase === 'wave') {
      let x = 0, y = 0;
      for (const k of held) { x += MOVE[k][0]; y += MOVE[k][1]; }
      if (!x && !y) { x = pad.x; y = pad.y; }   // (I2) the pad, when no key is held
      if (!x && !y) { x = touch.x; y = touch.y; }   // (I3) the touch stick
      if (x) input.x = x > 0 ? 1 : -1;
      if (y) input.y = y > 0 ? 1 : -1;
    } else { if (!queue.length && tapGoal) stepGoal(); if (queue.length) input = queue.shift(); }
    S.step(st, input);
    window.REVIEW && REVIEW.step(input);
    if (fx.track) { fx.track.step(st); if (st.t % 30 === 0 || st.over) unlockNow(); }   // (G3) the run watched for the ships' achievements; (s23) checked as it goes
    fx.tickKills = 0;
    for (const e of st.events) react(e);
    if (st.phase === 'wave') for (const q of st.enemies) if (q.kind === 'charger') { const on = q.mode === 1 && q.mt > S.CH.lock && !q.dead; if (on && !fx.locked.has(q.id)) { fx.locked.add(q.id); SFX.play('lockon', 0, panX(q.x)); } else if (!on && q.mode !== 1) fx.locked.delete(q.id); }   // (S6) its line has just locked (no event: derived here, once per aim)
    if (st.phase === 'wave' && !st.over && st.p.hp <= 3 && fx.frame % (st.p.hp <= 1 ? 32 : 56) === 0) SFX.play('low');   // the last hull points have a heartbeat
    if (fx.tickKills >= 8) fx.shake = Math.max(fx.shake, Math.min(7, 2 + fx.tickKills / 6));   // a crowd going at once is felt
    if (st.phase !== phaseWas) { phaseWas = st.phase; queue.length = 0; menuAt = fx.frame; if (st.phase === 'shop' && fx.later && fx.later.length) { fx.later.forEach((id, i) => fx.toasts.push({ id, at: fx.frame + 20 + 240 * i })); fx.later = [];   /* one after another: the shop has room for one */ } }
    if (st.over && !fx.outro) finish();
  }
  // (s28) the boss's fall plays out before the end screen: the rules are over (no step, no replay input), only the
  // effects go on. The final blow; five blasts across the hull; the fall, whose ring takes what is left on the field;
  // the jingle, its last chord landing as RUN COMPLETE comes up
  const OUTRO = { blasts: [10, 18, 26, 34, 42], fall: 54, jingle: 96, end: 132 };
  function outro() {
    const f = fx.outro++, b = fx.boom || { x: st.p.x, y: st.p.y, r: 40, fx: 1, fy: 0 }, i = OUTRO.blasts.indexOf(f);
    if (i >= 0) { const a = i * 2.4 + 0.7, d = b.r * (0.35 + 0.12 * i), x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d, c = i & 1 ? '#ffffff' : COL.boss;
      SFX.play('bossblast', i, panX(x)); burst(x, y, c, 18, 5); fx.rings.push({ x, y, r: 6, to: 46 + 8 * i, life: 1, color: c }); fx.shake = Math.max(fx.shake, 7 + i); rumble(90, 0.6, 0.4); }
    if (f === OUTRO.fall) { SFX.play('bossdown', 0, panX(b.x)); burst(b.x, b.y, COL.boss, 80, 9); burst(b.x, b.y, '#ffffff', 30, 12); frags(b.x, b.y, b.r, SIDES.boss, COL.boss);
      fx.rings.push({ x: b.x, y: b.y, r: 20, to: 420, life: 1, color: COL.boss }, { x: b.x, y: b.y, r: b.r, to: 240, life: 1, color: '#ffffff' }); fx.shake = 24; fx.white = 1; rumble(450, 1, 0.8); fx.gone = new Set(); }
    if (f > OUTRO.fall && fx.gone) { const R = 20 + 24 * (f - OUTRO.fall); let n = 0;   // the ring's own speed: what it passes goes with it
      for (const e of st.enemies) if (!e.dead && !fx.gone.has(e.id) && Math.hypot(e.x - b.x, e.y - b.y) < R) { fx.gone.add(e.id); if (n++ < 24 && fx.parts.length < 1300) burst(e.x, e.y, e.small || e.kind === 'chaser' ? COL.chaser : COL[e.kind] || COL.dim, e.kind === 'chaser' ? 3 : 8, 4); } }
    if (f === OUTRO.jingle) SFX.play('clear');
    if (f >= OUTRO.end) { fx.outro = 0; finish(); }
  }
  function finish() {
    {
      mode = 'end'; tEnd = 0;
      if (st.score > hi && !PERF) { hi = st.score; save.save.hi = hi; }
      if (!PERF) { const k = S.SHIPS[st.ship].id + ':' + st.level, r = rec[k] || { w: 0, c: 0, s: 0 }, w = st.endless ? st.wave : st.clear ? C.WAVES + 1 : st.wave;   // (C7) lost past the boss in wave n: n (21 is a clear)
        fx.recNew = w > r.w || st.score > r.s; r.w = Math.max(r.w, w); r.c += st.clear && !st.endless ? 1 : 0; r.s = Math.max(r.s, st.score); rec[k] = r;
        keep(); }
      // (G3) the ships whose achievement this run met open; (N2) a clear opens this ship's next level (from the record above)
      if (!PERF && fx.track) { const l0 = lvOf(st.ship), got = SV.unlockRun(save.save, fx.track.end(st), U.COND, IDX, U.FIRST);   // (the end: the progress kept, and anything the last ticks met)
        keep(); fx.news = { ships: [...new Set((fx.opened || []).concat(got))], level: lvOf(st.ship) > l0 ? lvOf(st.ship) : 0 }; }
      lastLine = `RUN v1 build=${BUILD} progress=${st.endless ? st.wave : st.clear ? 21 : st.wave} score=${st.score} time=${Math.floor(st.t / 60)}` + (st.cause ? ` fail=${st.cause}:1` : '');
      console.log(lastLine);
      if (st.clear && !st.endless && !PERF) onward = lastLine;   // C7: ended by the person's choice on the end screen
      else window.REVIEW && REVIEW.runEnd(lastLine);
    }
  }
  function burst(x, y, color, n, sp) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random()); fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, k: 0.03 + Math.random() * 0.03, color }); }
  }
  function react(e) {
    switch (e.type) {
      case 'fire': SFX.play('fire', e.k); break;   // (S7) the weapon picks its voice (F5's spray of sparks at the shot's start removed: the person read it as an attack of its own)
      case 'hit': fx.hits.set(e.id, 4); break;
      case 'spawn': case 'shop': case 'onward': break;   // none: the spawn ring is the telegraph; the shop is announced by the bell before it
      case 'block': SFX.play('block'); burst(e.x, e.y, COL.shield, 2, 2); break;
      case 'kill': if (e.kind === 'boss' && st.clear && !st.endless) { const q = st.enemies.find(o => o.kind === 'boss' && !o.mini); fx.boom = { x: e.x, y: e.y, r: e.r, fx: q ? q.fx : 1, fy: q ? q.fy : 0 }; } else {   // (s28) the final boss: its fall is the outro's (the clear event)
        fx.tickKills++; fx.streak = Math.min(40, fx.streak + 1); fx.pulse = Math.min(1, fx.pulse + 0.06); SFX.play(TOUGH[e.kind] && !e.small ? (e.kind === 'hive' ? 'hive' : 'down') : 'kill', fx.streak);
        burst(e.x, e.y, COL[e.kind], e.kind === 'boss' ? 80 : e.kind === 'hive' ? 30 : e.kind === 'chaser' || e.kind === 'dart' ? 3 : 6 + (e.r >> 1), e.kind === 'boss' ? 9 : e.kind === 'hive' ? 6 : 4);
        // a tough one down is an event of its own: a ring in its colour (a hive, which would have kept breeding, a larger one)
        if ((TOUGH[e.kind] && !e.small) || e.kind === 'boss') frags(e.x, e.y, e.r, SIDES[e.kind] || 6, COL[e.kind]);   // (V5) its outline breaks apart
        if (TOUGH[e.kind] && !e.small) { fx.rings.push({ x: e.x, y: e.y, r: e.r, to: e.kind === 'hive' ? 110 : e.r * 3.2, life: e.kind === 'hive' ? 1 : 0.8, color: COL[e.kind] }); if (e.kind === 'hive') fx.shake = Math.max(fx.shake, 6); }
        if (e.kind === 'boss') { fx.rings.push({ x: e.x, y: e.y, r: 20, to: 420, life: 1, color: COL.boss }); fx.shake = 24; } } break;
      case 'vanish': if (e.bell) burst(e.x, e.y, COL[e.kind] || COL.dim, 4, 6); else burst(e.x, e.y, COL.dim, 3, 2); break;
      case 'shard': SFX.play('shard', st.mult); fx.multPop = 1; break;
      case 'fade': if (fx.parts.length < 1200) burst(e.x, e.y, '#6b5a1e', 1, 1.2); break;   // a shard lost: one dim spark, so losing them is seen and never loud
      case 'dash': SFX.play('dash', 0, panX(e.x)); fx.rings.push({ x: e.x, y: e.y, r: 26, to: 6, life: 0.7, color: COL.hot }); break;   // a lunge leaving: a ring closing on where it left from
      case 'blast': if (e.src === 'surge' || e.src === 'toll') { if (e.src === 'toll') SFX.play('surge'); fx.rings.push({ x: e.x, y: e.y, r: 14, to: e.r, life: 1, color: famCol(e.src) }); } else if (e.src === 'echo') { fx.rings.push({ x: e.x, y: e.y, r: e.r * 0.5, to: e.r, life: 0.6, color: famCol('echo') }); } else if (e.small || e.src === 'shatter') { if (fx.rings.length < 60)   // (SHATTER's blasts come many a second: drawn and heard as bursts)
        fx.rings.push({ x: e.x, y: e.y, r: 6, to: e.r, life: 0.45, color: famCol(e.src) }); } else { const c = famCol(e.src); SFX.play('blast'); fx.rings.push({ x: e.x, y: e.y, r: e.r * 0.3, to: e.r, life: 1, color: c }, { x: e.x, y: e.y, r: e.r * 0.1, to: e.r * 0.6, life: 0.8, color: c }); } break;   // two rings, not a filled disc: a disc of light hides what stands in it (F7)
        // (a chain of small bursts is kept brief and few, or it reads as one white smear)
      case 'hurt': fx.hitBy[e.cause] = (fx.hitBy[e.cause] || 0) + 1; SFX.play('hurt', 0, panX(e.ex)); rumble(140, 0.9, 0.5); fx.flash = 1; fx.shake = 12; fx.multHit = 1; fx.rings.push({ x: e.x, y: e.y, r: 10, to: C.SHOCK_R, life: 1, color: '#ffffff' }); burst(e.x, e.y, COL.ship, 14, 5);
        // what hit you and from where (M1): play stops for a moment, two rings close on where the attacker was, a stroke
        // in its colour runs from there through the ship, and its name stands beside it the first time that kind hits
        // the ship in a run (S14-2, the person on 25-m3: after that the rings and the stroke say enough)
        { const dx = e.x - e.ex, dy = e.y - e.ey, n = Math.hypot(dx, dy) || 1, col = COL[e.cause] || COL.hot;
          fx.stop = 10; if (st.p.hp === 1 && !st.over) { fx.stop = 16; fx.slow = 40; }   // (M2) the last hull point: a longer stop, then the rules at half speed for 40 frames
          fx.rings.push({ x: e.ex, y: e.ey, r: 60, to: 16, life: 1, color: col }, { x: e.ex, y: e.ey, r: 34, to: 16, life: 1, color: '#ffffff' });
          fx.lines.push({ x1: e.ex, y1: e.ey, x2: e.x + dx / n * 30, y2: e.y + dy / n * 30, color: col, life: 1 });
          if (!fx.named.has(e.cause)) { fx.named.add(e.cause); note(NAMES[e.cause] || e.cause.toUpperCase(), col, e.ex, e.ey); } }
        break;
      case 'windup': { const q = byId(e.id); SFX.play('windup', 0, q ? panX(q.x) : 0); } break;
      case 'snap': SFX.play('snap'); fx.lines.push({ x1: e.x, y1: e.y, x2: e.x2, y2: e.y2, color: '#ffffff', life: 0.5 }); burst(e.x, e.y, famCol('leash'), 6, 3); break;   // (milestone 4) a LEASH line past its reach
      case 'sting': SFX.play('sting'); burst(e.x, e.y, COL.fam[2], 4, 3); break;   // PERIMETER
      case 'spines': SFX.play('spines'); fx.rings.push({ x: e.x, y: e.y, r: 12, to: 60, life: 0.3, color: COL.urchin }); break;   // (milestone 6) an URCHIN's spines thrown (Z5: its traps): a ring going out with them
      case 'vortex': SFX.play('vortex'); fx.rings.push({ x: e.x, y: e.y, r: e.r, to: e.r * 0.25, life: 0.6, color: famCol('vortex') }); break;   // VORTEX: it draws in (0.6 s), then its blast
      case 'glass': if (e.up) fx.glassUp = fx.frame; else { fx.glassUp = 0; burst(e.x, e.y, COL.fam[3], 6 + 4 * e.n, 5); fx.rings.push({ x: e.x, y: e.y, r: 12, to: 30 + 12 * e.n, life: 1, color: COL.fam[3] }); } break;   // GLASS CORE: growth shown on the HUD; a hit that takes it shatters outward, larger the more it took
      case 'guard': SFX.play('guard'); fx.rings.push({ x: st.p.x, y: st.p.y, r: 16, to: 44, life: 1, color: COL.fam[3] }); burst(e.x, e.y, COL.fam[3], 8, 4); break;   // the guard took it: the ship's own ring breaks outward
      case 'surge': SFX.play('surge'); break;                                                                                 // (the ring itself is the blast above, in gold)
      case 'garrison': SFX.play('post'); fx.rings.push({ x: e.x, y: e.y, r: 26, to: 9, life: 0.8, color: COL.fam[2] }); break;   // a turret set down: a ring closing on it
      case 'deepen': SFX.play(e.up ? 'merge' : 'buy'); fx.shopNew = { at: fx.frame, slot: -1, all: false }; break;
      case 'launch': SFX.play('launch', 0, panX(e.x)); break;
      case 'eat': SFX.play('eat'); burst(e.x, e.y, COL.gold, 2, 2); break;
      case 'shrug': SFX.play('shrug'); fx.rings.push({ x: e.x, y: e.y, r: e.r + 2, to: e.r + 10, life: 0.6, color: COL.shield }); break;   // a blast that did nothing: the dome flashes its shell
      case 'mark': SFX.play('mark'); break;   // a borer has marked where the ship is (the ring on the floor is drawn from the state)
      case 'erupt': if (!st.events.some(x => x.type === 'hurt')) SFX.play('erupt'); burst(e.x, e.y, COL.borer, 14, 5); fx.rings.push({ x: e.x, y: e.y, r: 8, to: e.r + 18, life: 0.8, color: COL.borer }); fx.shake = Math.max(fx.shake, 5); break;   // up out of the floor
      case 'dig': burst(e.x, e.y, COL.borer, 5, 2); break;   // going under: a few sparks, no sound (it would come every few seconds)
      case 'cast': SFX.play('cast'); fx.lines.push({ x1: e.ex, y1: e.ey, x2: e.x, y2: e.y, color: COL.loom, life: 0.6 }); break;   // a loom casts its ring round the ship: a thread from it to the ring's centre
      case 'mend': SFX.play('mend'); fx.rings.push({ x: e.x, y: e.y, r: 30, to: 10, life: 0.7, color: COL.plus }); note('+1 HULL', COL.plus); break;   // GRAZE or NO DOCK mended a point of hull
      case 'throw': SFX.play('throw'); break;   // a sapper throws a trap (the mark where it lands is drawn from the state)
      case 'land': if (!e.u) SFX.play('land'); fx.rings.push({ x: e.x, y: e.y, r: 4, to: 22, life: 0.6, color: e.u ? COL.urchin : COL.sapper }); break;   // (Z5) an URCHIN's in its colour and silent: its death's `spines` already says they are coming (three clicks at once ducked wave 19's texture)
      case 'soak': SFX.play('soak'); burst(e.x, e.y, COL.shield, 3, 2); break;   // S13-3: the floor's fire spent on a SAPPER's shield (the shield is drawn from the state)
      case 'pop': SFX.play('pop'); burst(e.x, e.y, e.u ? COL.urchin : COL.sapper, 8, 3); fx.rings.push({ x: e.x, y: e.y, r: 8, to: e.r, life: 0.5, color: e.u ? COL.urchin : COL.sapper }, { x: e.x, y: e.y, r: e.r, to: e.r + 4, life: 0.35, color: '#ffffff' }); break;   // S13-1: a trap's time is up: a small blast its own size (a hit inside it is 'hurt')
      case 'trap': burst(e.x, e.y, e.u ? COL.urchin : COL.sapper, 12, 4); fx.rings.push({ x: e.x, y: e.y, r: 6, to: 36, life: 0.8, color: e.u ? COL.urchin : COL.sapper }); break;   // a trap goes off under the ship (the hit itself is 'hurt')
      case 'dodge': burst(e.x, e.y, COL.hound, 2, 2); break;   // a hound sidesteps a shot: a flick of sparks, no sound (it happens often)
      case 'sap': SFX.play('sap'); burst(e.x, e.y, COL.shot, 8, 3); fx.rings.push({ x: e.x, y: e.y, r: 6, to: 34, life: 1, color: COL.sapper }); break;   // a turret or mine of yours taken apart
      case 'full': SFX.play('full'); fx.rings.push({ x: e.x, y: e.y, r: 8, to: 40, life: 1, color: COL.gold }); break;
      case 'escape': SFX.play('escape'); fx.rings.push({ x: e.x, y: e.y, r: 10, to: 70, life: 1, color: COL.leech }); note(e.n + ' SHARDS CARRIED OFF', COL.minus); break;
      case 'brood': SFX.play('launch', 0, panX(e.x)); fx.rings.push({ x: e.x, y: e.y, r: 20, to: 46, life: 0.8, color: COL.hive }); break;
      case 'od': if (e.on) { SFX.play('od'); note('OVERDRIVE', COL.gold); fx.rings.push({ x: st.p.x, y: st.p.y, r: 10, to: 90, life: 1, color: COL.gold }); }
        else if (st.phase === 'wave' && !st.sweep) { SFX.play('odoff'); note('OVERDRIVE LOST', COL.minus); fx.rings.push({ x: st.p.x, y: st.p.y, r: 90, to: 12, life: 1, color: '#8a6f1c' }); }   // lost: the same ring closing, dimmer
        break;
      case 'stun': SFX.play('stun'); stopFor(e.wall ? 10 : 6); fx.shake = e.wall ? 14 : 6; burst(e.x, e.y, COL.shield, 24, 6); break;
      case 'wave': SFX.play('wave', { w: e.n, boss: st.boss }); fx.banner = e.mod ? { text: 'WAVE ' + e.n + ': ' + S.modFx(e.mod).name, sub: tr(S.modFx(e.mod).texts[0]), sub2: tr(S.modFx(e.mod).texts[1] || ''), c2: 'text', life: 1.8 } : { text: e.n === C.WAVES ? 'FINAL WAVE' : 'WAVE ' + e.n, life: 1 }; break;   // (C6) a modifier's wave names it and says what it does
      case 'sweep': SFX.play('sweep'); SFX.play('bell'); rumble(260, 0.5, 0.9);
        fx.banner = { text: 'WAVE ' + e.n + ' HELD', sub: e.kills + ' DOWN    ' + (e.kills / e.secs).toFixed(1) + ' PER SECOND' + (e.left ? '    ' + e.left + ' SWEPT AWAY' : ''), sub2: e.cache ? 'BOUNTY ' + e.bounty + ' ON THE FIELD: GO AND GET IT' : '', life: 1 };
        // the whole field goes at once: the largest effect in the game, for surviving the heaviest moment
        fx.rings.push({ x: st.p.x, y: st.p.y, r: 20, to: 1100, life: 1, color: '#ffffff' }, { x: st.p.x, y: st.p.y, r: 10, to: 700, life: 1, color: COL.ship });
        fx.white = 1; fx.shake = Math.min(22, 8 + e.left / 12); fx.pulse = 1; stopFor(12); break;   // (M2) the bell holds the field still for a moment before it goes
      case 'bossphase': SFX.play('bossphase'); { const b = st.enemies.find(x => x.kind === 'boss'); if (b) fx.rings.push({ x: b.x, y: b.y, r: b.r, to: 320, life: 1, color: COL.boss }, { x: b.x, y: b.y, r: b.r, to: 200, life: 1, color: COL.boss }); fx.shake = Math.max(fx.shake, 10); } break;
      case 'nav': SFX.play('nav'); break;
      case 'pick': SFX.play('pick'); break;
      // (S3) each shop act has its own sound: a purchase rings up, a repair mends, a sale rings down, a reroll shuffles
      case 'buy': SFX.play(e.id === 'repair' ? 'repair' : 'buy'); fx.shopNew = { at: fx.frame, slot: e.id !== 'repair' ? st.cur.c : -1, all: false }; break;
      case 'sell': SFX.play('sell'); fx.shopNew = { at: fx.frame, slot: -1, all: false }; break;
      case 'reroll': SFX.play('reroll'); fx.shopNew = { at: fx.frame, slot: -1, all: true }; break;
      case 'merge': SFX.play('merge'); fx.shopNew = { at: fx.frame, slot: st.cur.c, all: false, merge: true }; break;
      case 'deny': SFX.play('deny'); break;
      case 'lock': SFX.play('lock'); break;
      case 'over': SFX.play('over'); fx.shake = 20; rumble(420, 1, 1); break;
      case 'clear': SFX.play('bossbreak', 0, panX(fx.boom ? fx.boom.x : undefined)); if (!st.endless) { fx.outro = 1; fx.white = 1; fx.shake = 10; rumble(200, 1, 0.6); } break;   // (s28) the final blow; the fall plays out (outro), the jingle with it
    }
  }
  const TOUGH = { urchin: 1, phalanx: 1, loom: 1, charger: 1, launcher: 1, leech: 1, hive: 1, splitter: 1, bulwark: 1, sapper: 1, dome: 1, borer: 1, hound: 1 };
  const NAMES = { urchin: 'URCHIN', phalanx: 'PHALANX', loom: 'LOOM', trap: 'TRAP', chaser: 'CHASER', dart: 'DART', charger: 'CHARGER', launcher: 'LAUNCHER', leech: 'LEECH', sapper: 'SAPPER', dome: 'DOME', borer: 'BORER', hound: 'HOUND', hive: 'HIVE', splitter: 'SPLITTER', bulwark: 'BULWARK', boss: 'THE BOSS' };
  // (S6) a sound placed left or right by where it happened, against the ship
  const panX = (x) => st && x !== undefined ? Math.max(-1, Math.min(1, (x - st.p.x) / 220))   /* (s19: 360 was too narrow to notice) */ : 0;
  const byId = (id) => st && st.enemies.find(q => q.id === id);
  // (M2) a hit-stop only where a count cannot make it constant (the boss's stun, the bell; the last hull point above), and
  // never twice in two seconds
  // (V5) a tough kind's outline in pieces: the edges of a polygon with its number of sides, at its size, flying apart and turning
  const SIDES = { charger: 3, hound: 3, launcher: 4, splitter: 4, bulwark: 4, phalanx: 4, leech: 5, sapper: 5, hive: 6, borer: 6, loom: 6, dome: 8, urchin: 8, boss: 6 };
  function frags(x, y, r, n, col) { if (fx.frags.length > 160) return; const a0 = Math.random() * 6.2832;
    for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * 6.2832 / n, mr = r * Math.cos(Math.PI / n), v = 1.2 + Math.random() * 1.8 + r / 30;
      fx.frags.push({ x: x + Math.cos(a) * mr, y: y + Math.sin(a) * mr, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ang: a + 1.5708, va: (Math.random() - 0.5) * 0.25, h: r * Math.sin(Math.PI / n), col, life: 1 }); } }
  function stopFor(n) { if (fx.frame - (fx.stopAt === undefined ? -1e9 : fx.stopAt) < 120) return; fx.stop = Math.max(fx.stop, n); fx.stopAt = fx.frame; }
  function bannerLife(b) { if (b.life0 !== undefined) return b.life0; const L = Math.max(...[b.text, b.sub, b.sub2].map(x => (x || '').length)), need = 0.094 + (400 + 50 * L) / 16.67 * 0.011; if (b.life < need) b.life = need; return (b.life0 = b.life); }
  function note(text, color, x, y) { fx.notes.unshift({ text, color, life: 1, x, y, k: Math.min(0.014, 0.933 / ((400 + 50 * text.length) / 16.67)) });   // (K6) a long note lives longer (0.4 s and 50 ms a letter readable)
    if (fx.notes.length > 3) fx.notes.length = 3; }
  function age() {
    // (M3) the ship banks into a turn (its width narrows by the turn rate) and leaves a short thrust trail at speed
    if (st && st.p && (mode === 'play' || mode === 'attract')) { const p = st.p, ang = Math.atan2(p.fy, p.fx); let da = ang - (fx.ang === undefined ? ang : fx.ang); da -= Math.round(da / 6.2832) * 6.2832;
      fx.lean = (fx.lean || 0) * 0.85 + Math.max(-1, Math.min(1, da * 6)) * 0.15; fx.ang = ang;
      const v = fx.px === undefined ? 0 : Math.hypot(p.x - fx.px, p.y - fx.py); fx.px = p.x; fx.py = p.y;
      if (st.phase === 'wave' && v > 0.8 && v < 40 && fx.parts.length < 1300 && (fx.frame & 1)) { const j = (Math.random() - 0.5) * 0.8; fx.parts.push({ x: p.x - p.fx * 9, y: p.y - p.fy * 9, vx: -p.fx * 1.6 - p.fy * j, vy: -p.fy * 1.6 + p.fx * j, life: 0.55, k: 0.07, color: COL.ship }); } }
    for (const p of fx.parts) { p.x += p.vx; p.y += p.vy; p.vx *= 0.93; p.vy *= 0.93; p.life -= p.k; }
    fx.parts = fx.parts.filter(p => p.life > 0);
    if (fx.parts.length > 1400) fx.parts.splice(0, fx.parts.length - 1400);
    follow(false);
    { const want = st && st.od && st.phase === 'wave' && !st.sweep ? 1 : 0; fx.odT = (fx.odT || 0) + (want - (fx.odT || 0)) * (want ? 0.12 : 0.06); }   // (V2) the lattice's amber comes on in about half a second and drains in one
    fx.pulse *= 0.94; if (fx.frame % 6 === 0 && fx.streak > 0) fx.streak--;
    for (const n of fx.notes) n.life -= n.k || 0.014; fx.notes = fx.notes.filter(n => n.life > 0);
    for (const l of fx.lines) l.life -= 0.045; fx.lines = fx.lines.filter(l => l.life > 0);
    for (const q of fx.frags) { q.x += q.vx; q.y += q.vy; q.vx *= 0.94; q.vy *= 0.94; q.ang += q.va; q.life -= 0.035; } fx.frags = fx.frags.filter(q => q.life > 0);
    // (V5) a lunge leaves afterimages: the charger's and the boss's body, fading where it was a moment ago
    for (const q of fx.ghosts) q.life -= 0.12; fx.ghosts = fx.ghosts.filter(q => q.life > 0);
    if (st && st.enemies && (fx.frame & 1) && fx.ghosts.length < 60) for (const e of st.enemies) if ((e.kind === 'charger' && e.mode === 2) || (e.kind === 'boss' && e.mode === 'dash')) fx.ghosts.push({ kind: e.kind, x: e.x, y: e.y, fx: e.fx, fy: e.fy, r: e.r, life: 1 });
    for (const r of fx.rings) r.life -= 0.06;
    fx.rings = fx.rings.filter(r => r.life > 0);
    for (const [k, v] of fx.hits) { if (v <= 1) fx.hits.delete(k); else fx.hits.set(k, v - 1); }
    if (fx.flash > 0) fx.flash -= 0.07;
    if (fx.white > 0) fx.white -= 0.08;
    if (fx.multHit > 0) fx.multHit -= 0.03;
    if (fx.shake > 0) fx.shake -= 1;
    if (fx.multPop > 0) fx.multPop -= 0.12;
    // (K6) a banner stays readable for 0.4 s and 50 ms a letter of its longest line (F6's reading rule): a long one lives longer
    if (fx.banner) bannerLife(fx.banner);
    if (fx.banner && (fx.banner.life -= 0.011) <= 0) fx.banner = null;
  }

  // ---- the frame description: everything below says what is on screen and draws nothing (render.js does)
  let ui = [], lastFrame = null;
  // damage by source in the last wave (A8): the run's totals as the wave began, kept here (the rules keep only totals)
  let dmgMark = { wave: -1, at: {} };
  const SRC = { burst: 'BURSTS', echo: 'AFTERSHOCK', link: 'CROSSLINK', frag: 'FRAGMENTS', surge: 'SURGE', gild: 'GILDED', reactive: 'REACTIVE HULL', guard: 'GUARD' };
  function dmgLine() {
    const now = st.stats.dmg, last = dmgMark.wave === st.wave, d = {}; let all = 0;
    for (const k in now) { const v = now[k] - (last ? dmgMark.at[k] || 0 : 0); if (v > 0) { d[k] = v; all += v; } }
    if (!all) return '';
    const top = Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => (S.WEAPONS[k] ? S.WEAPONS[k].name : SRC[k] || k.toUpperCase()) + ' ' + Math.round(100 * v / all) + '%');
    return (last ? 'DAMAGE IN WAVE ' + st.wave + ':  ' : 'DAMAGE THIS RUN:  ') + top.join('   ');
  }
  let uiA = 1;   // (K5) a screen fading in draws its text and cards at this share
  function textW(maxW, s, x, y, size, col, align) { text(s, x, y, fitSize(s, size, maxW), col, align); }
  // the largest size, in half-pixel steps, at which s fits maxW (widths are measured: small sizes round each glyph's advance up, so a size scaled in proportion still overran)
  function fitSize(s, size, maxW, min) { let z = size; while (z > (min || 8) && tw(s, z) > maxW) z -= 0.5; return z; }   // (U3) a line that would run past maxW is set smaller
  function text(s, x, y, size, col, align, a) { ui.push({ op: 'text', s, x, y, size, col, align: align || 'left', a: (a === undefined ? 1 : a) * uiA }); }
  function rect(x, y, w, h, col, a) { ui.push({ op: 'rect', x, y, w, h, col, a: (a === undefined ? 1 : a) * uiA }); }
  function box(x, y, w, h, col, lw, a) { ui.push({ op: 'box', x, y, w, h, col, lw, a: (a === undefined ? 1 : a) * uiA }); }
  function gem(x, y, w, h, a, add) { ui.push({ op: 'poly', pts: [x, y - (h || 8), x + (w || 6), y, x, y + (h || 8), x - (w || 6), y], col: COL.gold, a: a === undefined ? 1 : a, add: !!add }); }
  function wrap(s, max) { if (CJK.test(s)) return wrapJa(s, max); const out = []; let line = ''; for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); } if (line) out.push(line); return out; }
  // (2026-11-24) Japanese has no spaces to break at: max is in the face's letters, a Japanese character counts as wide as
  // it is drawn; a run of Latin letters or digits stays whole; closing marks never begin a line, opening ones never end one
  const CJK = /[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/, NOHEAD = /^[、。，．）」』！？：；ー・%）]/, NOTAIL = /[（「『]$/;
  function wrapJa(s, max) {
    const k = tw('漢', 20) / tw('M', 20) || 1.7, out = []; let line = '', w = 0;
    for (const t of s.match(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]|[^\s\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]+|\s+/g) || []) {
      const tw2 = CJK.test(t) ? k : t.length;
      if (line && w + tw2 > max && !/^\s+$/.test(t) && !NOHEAD.test(t)) {
        let carry = ''; if (NOTAIL.test(line)) { carry = line.slice(-1); line = line.slice(0, -1); }
        out.push(line.trimEnd()); line = carry; w = carry ? k : 0;
      }
      if (!line && /^\s+$/.test(t)) continue;
      line += t; w += tw2;
    }
    if (line.trim()) out.push(line.trimEnd()); return out;
  }
  // the camera (presentation only): the field is shown a little enlarged around the ship and follows it, running a little past the walls.
  // The rules know nothing of it; ?zoom=1 shows the whole field as before.
  const ZOOM = Math.max(1, Math.min(2, +q.get('zoom') || 1.25)), cam = { x: 0, y: 0, set: false };
  function follow(snap) {
    if (!st) return;
    const vw = C.W / ZOOM, vh = C.H / ZOOM, M = ZOOM > 1 ? 56 : 0;   // the view runs M past a wall, so the wall is seen with nothing beyond it
    const tx = Math.max(-M, Math.min(C.W - vw + M, st.p.x - vw / 2)), ty = Math.max(-M, Math.min(C.H - vh + M, st.p.y - vh / 2));
    if (snap || !cam.set) { cam.x = tx; cam.y = ty; cam.set = true; } else { cam.x += (tx - cam.x) * 0.12; cam.y += (ty - cam.y) * 0.12; }
  }
  const paler = {};
  function pale(c) { return paler[c] || (paler[c] = '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.6).toString(16).padStart(2, '0'); }).join('')); }
  const mk = (w) => ({ w, n: 0, a: new Float32Array(w * 256) });
  function room(P) { if ((P.n + 1) * P.w > P.a.length) { const b = new Float32Array(P.a.length * 2); b.set(P.a); P.a = b; } return P.n++ * P.w; }
  const PK = { shards: mk(3), n: mk(5), d: mk(5), h: mk(5), bullets: mk(6) };

  function arenaFrame() {
    const p = st.p, d = st.d, blink = (fx.frame & 4) !== 0, wave = st.phase === 'wave';
    const F = { w: C.W, h: C.H, t: fx.frame, sx: 0, sy: 0, pulse: fx.pulse, od: fx.odT || 0, flash: fx.flash, white: fx.white, cam: { x: cam.x, y: cam.y, z: ZOOM } };
    if (fx.shake > 0 && !paused()) { const k = SHAKE[opt.shake]; F.sx = (Math.random() - 0.5) * fx.shake * k; F.sy = (Math.random() - 0.5) * fx.shake * k; }   // (K4) the person's screen shake
    F.warns = st.warns.map(w => { const k = w.t / C.WARN_T; return { kind: w.kind, x: w.x, y: w.y, r: (w.kind === 'boss' ? 50 : 10) + k * 16, a: 0.35 + 0.5 * (1 - Math.min(1, k)), col: COL[w.kind] }; });
    // shards blink when about to go
    // the bell's cache (large shards, worth CACHE_V each) is drawn on its own, larger
    { const P = PK.shards; P.n = 0; F.cache = []; if (!DEGRADE) for (const s of st.shards) { const k = s.life / s.max; if (!s.pull && k < 0.3 && (fx.frame >> 2) & 1) continue; if (s.v) { F.cache.push({ x: s.x, y: s.y, a: s.pull ? 1 : 0.6 + 0.4 * k }); continue; } const i = room(P), a = P.a; a[i] = s.x; a[i + 1] = s.y; a[i + 2] = s.pull ? 1 : 0.55 + 0.45 * k; } F.shards = P; }
    { const f = famIdx('mine'); F.mines = st.mines.map(m => ({ x: m.x, y: m.y, a: m.arm > 0 ? 0.4 : 0.9, f })); }
    // SAPPER's traps (S11-10): spikes in its colour; thrown, a mark where it will land (s17: a ring closing on it over
    // the flight, which is 1 s: a ship standing still could not see the old 0.5 s one in a crowd); landed, dim with a ring closing
    // as it arms; armed, bright; in its last second (S13-1) it blinks fast and a ring the size of its blast closes on it
    F.traps = (st.traps || []).map(q => q.fly > 0 ? { x: q.x, y: q.y - Math.sin((1 - q.fly / S.SA.fly) * 3.1416) * 36, tx: q.tx, ty: q.ty, a: 0.8, k: 1, fly: q.fly / S.SA.fly, col: q.u ? COL.urchin : COL.sapper }
      : { x: q.x, y: q.y, a: q.arm > 0 ? 0.45 : q.life < S.SA.warn && (fx.frame & 2) ? 0.35 : 1, k: q.arm / S.SA.arm, fly: 0, w: q.arm > 0 ? 0 : Math.max(0, 1 - q.life / S.SA.warn), R: S.SA.boom, col: q.u ? COL.urchin : COL.sapper });   // (Z5) an URCHIN's trap in its colour
    PK.n.n = PK.d.n = PK.h.n = 0; F.fodder = { n: PK.n, d: PK.d, h: PK.h }; F.tough = []; F.lunges = [];
    for (const q of fx.ghosts) F.tough.push({ kind: q.kind, x: q.x, y: q.y, fx: q.fx, fy: q.fy, r: q.r, a: q.life * 0.3, col: COL[q.kind], base: COL[q.kind], jx: 0, jy: 0, p: 0, q: 0, s: '', w: 0 });
    if (fx.outro && fx.boom && fx.outro <= OUTRO.fall) { const b = fx.boom, k = fx.outro / OUTRO.fall, j = 7 * k;   // (s28) the boss breaking up: shaking harder, flashing white, swelling, until it goes
      F.tough.push({ kind: 'boss', x: b.x + (Math.random() - 0.5) * j, y: b.y + (Math.random() - 0.5) * j, fx: b.fx, fy: b.fy, r: b.r * (1 + 0.1 * k), a: 1, col: (fx.frame & (k > 0.6 ? 2 : 4)) ? '#ffffff' : COL.boss, base: COL.boss, jx: 0, jy: 0, p: 0, q: 0, s: '', w: 0 }); }
    for (const e of st.enemies) {
      if (fx.boom && (e.dead || (fx.gone && fx.gone.has(e.id)))) continue;   // (s28) the fallen boss is drawn by the outro; what its ring took is gone
      const hit = fx.hits.has(e.id);
      if (e.kind === 'chaser') { const P = hit ? PK.h : e.dart ? PK.d : PK.n, i = room(P), a = P.a; a[i] = e.x; a[i + 1] = e.y; a[i + 2] = e.fx; a[i + 3] = e.fy; a[i + 4] = e.r; continue; }
      const own = e.small ? COL.chaser : COL[e.kind], base = hit ? pale(own) : own;   // a hit lightens a body and keeps its colour: the kind must stay readable
      const o = { kind: e.kind, x: e.x, y: e.y, fx: e.fx, fy: e.fy, r: e.r, a: e.born > 0 ? 0.5 : 1, col: base, base, jx: 0, jy: 0, p: 0, q: 0, s: '', w: e.ward > 0 ? 1 : 0 };   // w: warded on arrival (S11-1), drawn shut in a ring
      if (e.kind === 'charger') { if (e.mode === 1) { o.jx = (Math.random() - 0.5) * 2.5; o.jy = (Math.random() - 0.5) * 2.5; } else if (e.mode === 2) o.s = 'tail'; }
      else if (e.kind === 'launcher') { if (e.mt < 30) o.p = (30 - e.mt) / 30; }
      else if (e.kind === 'leech') { if (e.flee && blink) o.col = '#ffffff'; if (e.eaten > 0) o.p = Math.min(e.r - 2, 2 + e.eaten * 0.28); }
      else if (e.kind === 'hive') o.p = 1 - Math.max(0, e.mt) / 150;
      else if (e.kind === 'dome') { o.p = S.domeOpen(st, e) ? 1 : 0; if (Math.hypot(e.x - st.p.x, e.y - st.p.y) < S.DO.open + e.r + 160) o.q = S.DO.open; }   // the shell split open: it can be hurt; near, the reach it opens within
      else if (e.kind === 'sapper') { if (e.sht !== undefined) o.q = Math.max(0, 1 - (st.t - e.sht) / S.SA.plant); }   // S13-3: its shield, bright as it takes a hit, fading after
      else if (e.kind === 'borer') { if (e.mt < 30) o.a = 0.35 + 0.65 * e.mt / 30; }   // sinking back under
      else if (e.kind === 'urchin') { o.fx = Math.cos(e.rot || 0); o.fy = Math.sin(e.rot || 0); }   // (milestone 6) drawn turned as its spines point: where they will fly
      else if (e.kind === 'boss') { if (e.mode === 'stun') { o.s = 'stun'; if (blink) o.col = '#ffffff'; } }
      F.tough.push(o);
      if (e.kind === 'sapper' && e.tx !== undefined) F.lunges.push({ kind: 'sap', x1: e.x, y1: e.y, x2: e.tx, y2: e.ty, locked: false, w: 1.5, col: COL.sapper, a: 0.55 });   // what it is going for
      if ((e.kind === 'charger' && e.mode === 1) || (e.kind === 'boss' && e.mode === 'wind')) {
        const len = e.kind === 'boss' ? S.BO.dashSp * S.BO.dash : S.CH.dashSp * S.CH.dash, locked = e.mt > (e.kind === 'boss' ? S.BO.lock : S.CH.lock);
        F.lunges.push({ kind: e.kind, x1: e.x, y1: e.y, x2: e.x + e.fx * len, y2: e.y + e.fy * len, locked, w: locked ? e.r * 0.5 : 2, col: COL[e.kind] });
      }
    }
    // LOOM's rings (S11-4): segments round the circle in its colour, leaving out the gap; shown dashed and faint until
    // they close, then solid, brighter as they near the ship's centre
    for (const q of st.loops || []) {
      const on = q.t > S.LO.tele, n = 40, cg = Math.cos(S.LO.arc);
      for (let j = 0; j < n; j++) { const a0 = j * 6.2832 / n, a1 = (j + 1) * 6.2832 / n, am = (a0 + a1) / 2; if (Math.cos(am) * q.gx + Math.sin(am) * q.gy > cg) continue;
        const x1 = q.x + Math.cos(a0) * q.R, y1 = q.y + Math.sin(a0) * q.R, x2 = q.x + Math.cos(a1) * q.R, y2 = q.y + Math.sin(a1) * q.R;
        F.lunges.push({ kind: 'loop', x1, y1, x2, y2, locked: true, w: on ? 9 : 6, col: COL.bg, a: 0.8 });   // (s17) a dark band under it, so it reads across a crowd
        F.lunges.push({ kind: 'loop', x1, y1, x2, y2, locked: on, w: on ? 4 : 2.5, col: COL.loom, a: on ? 1 : 0.5 + 0.4 * q.t / S.LO.tele }); }
      // the gap's two ends, marked
      for (const sg of [-1, 1]) { const a = Math.atan2(q.gy, q.gx) + sg * S.LO.arc, c = Math.cos(a), s2 = Math.sin(a); F.lunges.push({ kind: 'loop', x1: q.x + c * (q.R - 9), y1: q.y + s2 * (q.R - 9), x2: q.x + c * (q.R + 9), y2: q.y + s2 * (q.R + 9), locked: true, w: 2.5, col: COL.loom, a: 0.9 }); }
    }
    { const f = famIdx('bramble'), fc = famIdx('crater'); F.thorns = (st.thorns || []).map(q => ({ x: q.x, y: q.y, r: q.r, a: Math.min(1, q.life / 60) * (0.55 + 0.25 * ((q.t % C.THORN_T) < 3 ? 1 : 0)), f: q.cr ? fc : f })); }   // (CRATER's in the BLAST accent)   // BRAMBLE: brighter on the tick it cuts
    { const f = famIdx('post'), g = famIdx('garrison'), cf = famIdx('cairn'); const pr = st.d && st.d.th.field >= 1 ? C.PATROL_R * C.PATROL_R : -1; F.posts = st.posts.map(q => ({ x: q.x, y: q.y, range: q.range, f: q.fix === 'c' ? cf : q.fix ? g : f, c: q.fix === 'c' ? 1 : 0, p: (q.x - st.p.x) * (q.x - st.p.x) + (q.y - st.p.y) * (q.y - st.p.y) < pr ? 1 : 0 })); }   // p: in GARRISON's patrol (s26)   // (milestone 6: a CAIRN in its own accent; its shards are drawn where it holds them)
    // (milestone 6) PALISADE: each wall a thick bar in its accent, fading in its last second, with a post at each end
    // (and three stakes across it, as on its card: CROSSLINK's beams are bars of the same accent)
    { const col = famCol('palisade'); for (const q of st.fences || []) { const a = Math.min(1, q.life / 60), dx = q.x1 - q.x0, dy = q.y1 - q.y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * 8, ny = dx / l * 8; F.lunges.push({ kind: 'link', x1: q.x0, y1: q.y0, x2: q.x1, y2: q.y1, locked: true, w: 4, col, a: 0.85 * a });
      for (const k of [0, 0.5, 1]) { const cx = q.x0 + dx * k, cy = q.y0 + dy * k; F.lunges.push({ kind: 'link', x1: cx - nx, y1: cy - ny, x2: cx + nx, y2: cy + ny, locked: true, w: 2.5, col, a: 0.85 * a }); } } }
    // (milestone 4) LEASH: each stake, and its line to the ship, brighter and thicker as it nears its reach (where it drags
    // its stake; S15-2); white near its reach only with SNAP, where it snaps
    { const f = famIdx('leash'), col = COL.fam[f]; F.stakes = (st.stakes || []).map(q => ({ x: q.x, y: q.y, f, a: Math.min(1, q.life / 40) }));
      for (const q of st.stakes || []) { const k = Math.min(1, Math.hypot(st.p.x - q.x, st.p.y - q.y) / q.reach); F.lunges.push({ kind: 'link', x1: q.x, y1: q.y, x2: st.p.x, y2: st.p.y, locked: true, w: 1.5 + 1.5 * k, col: k > 0.85 && st.d.tr.snap ? '#ffffff' : col, a: Math.min(1, q.life / 40) * (0.45 + 0.45 * k) }); } }
    for (const [x1, y1, x2, y2] of S.links(st)) F.lunges.push({ kind: 'link', x1, y1, x2, y2, locked: true, w: 2.5, col: COL.fam[2], a: 0.5 + 0.25 * Math.sin(fx.frame * 0.5) });   // CROSSLINK: the beams
    { const P = PK.bullets; P.n = 0; for (const b of st.bullets) { const i = room(P), a = P.a; a[i] = b.x; a[i + 1] = b.y; a[i + 2] = b.vx; a[i + 3] = b.vy; a[i + 4] = b.k === 'lance' || b.k === 'anchor' || b.k === 'rampart' ? 1 : b.k === 'glaive' ? 2 : 0; a[i + 5] = famIdx(b.k); } F.bullets = P; }
    // FLARE (s18): where each bolt will burst, if nothing stops it first: the blast's size, solid (MORTAR's is dashed), a cross in it; k grows as the bolt nears
    F.flares = []; for (const b of st.bullets) if (b.flare) F.flares.push({ x: Math.max(2, Math.min(C.W - 2, b.x + b.vx * b.life)), y: Math.max(2, Math.min(C.H - 2, b.y + b.vy * b.life)), R: b.flare, k: 1 - b.life / (b.max || 1), f: famIdx('flare') });   // [4]: 1 a heavy bolt, white; 2 a glaive, a turning cross
    { const f = famIdx('mortar'); F.shells = st.shells.map(s => { const k = 1 - s.t / s.max; return { f, tx: s.x, ty: s.y, rad: s.rad, x: s.x0 + (s.x - s.x0) * k, y: s.y0 + (s.y - s.y0) * k - Math.sin(k * 3.1416) * 40 }; }); }
    F.rings = fx.rings.map(r => ({ x: r.x, y: r.y, rad: r.r + (r.to - r.r) * (1 - r.life), a: r.life, col: r.color, fill: !!r.fill }));
    // BORER under the floor: a small dashed ring on the move; marked, a ring where the ship was, filling as it comes up,
    // and a ring closing on it (s9)
    for (const m of st.moles || []) {
      if (m.mode === 1) { const k = m.mt / S.BU.rise; F.rings.push({ x: m.tx, y: m.ty, rad: S.BU.zone, a: 0.3 + 0.45 * (1 - k), col: COL.borer, fill: true }); F.rings.push({ x: m.tx, y: m.ty, rad: S.BU.zone + 46 * k, a: 0.9, col: COL.borer, fill: false }); }   // (s24) the zone it will burn, filling as it comes up   // (solid: a dashed ring read as a spawn about to land on the ship)
      // the mound it pushes up as it goes, and a trail of spoil behind it: solid, where a spawn ring is dashed and still
      F.rings.push({ x: m.x, y: m.y, rad: 7, a: 0.8, col: COL.borer, fill: true });
      for (let j = 1; j <= 3; j++) F.rings.push({ x: m.x - m.fx * 11 * j, y: m.y - m.fy * 11 * j, rad: 3.2 - 0.6 * j, a: 0.7 - 0.15 * j, col: COL.borer, fill: true });
    }
    // (s24) the ground a BORER came up through burns: a filled ring of its colour, a flickering edge, fading out at its end
    for (const q of st.burns || []) { const k = q.life / S.BU.burn, a = Math.min(1, q.life / 20); F.rings.push({ x: q.x, y: q.y, rad: S.BU.zone, a: 0.28 * a, col: COL.borer, fill: true }); F.rings.push({ x: q.x, y: q.y, rad: S.BU.zone - 3 * ((fx.frame >> 2) & 1), a: (0.6 + 0.3 * k) * a, col: COL.borer, fill: false }); }
    if (wave && d && d.th.edge >= 1 && p.guard <= 0) F.rings.push({ x: p.x, y: p.y, rad: 15, a: 0.95, col: COL.fam[3], fill: false });   // GUARD ready: a ring worn close
    if (wave && d && d.th.edge >= 2) F.rings.push({ x: p.x, y: p.y, rad: d.fx.near, a: 0.22, col: COL.fam[3], fill: false });                  // POINT BLANK: the ring it holds in
    F.parts = fx.parts;
    F.ship = null;
    if (wave || mode === 'end' || fx.outro) {
      const blades = [];
      for (const w of st.weapons) if (w.k === 'blades') { const n = S.WEAPONS.blades.count[w.tier]; for (let i = 0; i < n; i++) blades.push(w.a + i * 6.2832 / n); }
      F.ship = { id: S.SHIPS[st.ship].id, x: p.x, y: p.y, fx: p.fx, fy: p.fy, reach: DEGRADE ? 0.01 : C.PICK * d.pick, orbit: S.WEAPONS.blades.orbit, blades, bf: famIdx('blades'), od: st.od && wave ? 0.5 + 0.3 * Math.sin(fx.frame * 0.4) : 0,
        show: !(p.inv > 0 && (fx.frame >> 2) & 1) && !(mode === 'end' && !st.clear), lean: fx.lean || 0,
        aim: wave && d.heading ? Math.max(0, ...st.weapons.map(w => S.WEAPONS[w.k].sp ? (S.WEAPONS[w.k].range || 0) * d.range : 0)) : 0 };   // (M3) lean while turning; BOWSPRIT: the line the guns fire along
    }
    const boss = st.enemies.find(e => e.kind === 'boss');
    F.boss = boss && !fx.boom ? Math.max(0, boss.hp / boss.max) : -1;
    F.banner = fx.banner && wave && !paused() ? { text: fx.banner.text, size: fitSize(fx.banner.text, 44, 920), sub: fx.banner.sub, sub2: fx.banner.sub2, c2: fx.banner.c2, a: Math.min(1, fx.banner.life * 2.5) * 0.85 } : null;
    F.notes = wave ? fx.notes.map((n, i) => n.x !== undefined ? { text: n.text, x: Math.max(50, Math.min(C.W - 50, (n.x - cam.x) * ZOOM)), y: Math.max(16, (n.y - cam.y) * ZOOM - 30), col: n.color, a: Math.min(1, n.life * 3), size: 16 }
      : { text: n.text, x: (p.x - cam.x) * ZOOM, y: Math.max(20 + i * 17, (p.y - cam.y) * ZOOM - 40 - i * 17 - (1 - n.life) * 10), col: n.color, a: Math.min(1, n.life * 3), size: 14 }) : [];
    for (const q of fx.frags) { const c = Math.cos(q.ang) * q.h, s2 = Math.sin(q.ang) * q.h; F.lunges.push({ kind: 'struck', x1: q.x - c, y1: q.y - s2, x2: q.x + c, y2: q.y + s2, locked: true, w: 2, col: q.col, a: q.life }); }
    for (const l of fx.lines) F.lunges.push({ kind: 'struck', x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2, locked: true, w: 3.5, col: l.color, a: l.life });
    // hull at its last points: the frame of the view pulses, faster on the last one
    F.low = wave && p.hp <= 3 ? (0.35 + 0.35 * Math.sin(fx.frame * (p.hp <= 1 ? 0.5 : 0.25))) : 0;
    // what matters outside the view (V7): the tough kinds, their spawn rings and the boss, as a mark on the edge toward them
    F.cues = [];
    { const vw = C.W / ZOOM, vh = C.H / ZOOM, cx = cam.x + vw / 2, cy = cam.y + vh / 2, m = 12 / ZOOM;
      const cue = (x, y, col, s, a) => { if (F.cues.length >= 28 || (x >= cam.x && x <= cam.x + vw && y >= cam.y && y <= cam.y + vh)) return;
        const ex = Math.max(cam.x + m, Math.min(cam.x + vw - m, x)), ey = Math.max(cam.y + m, Math.min(cam.y + vh - m, y)), d = Math.hypot(x - ex, y - ey);
        F.cues.push({ x: (ex - cam.x) * ZOOM, y: (ey - cam.y) * ZOOM, ang: Math.atan2(y - cy, x - cx), col, s: s * Math.max(0.7, 1 - d / 500), a }); };
      if (ZOOM > 1 && wave) {
        for (const e of st.enemies) { if (e.kind === 'boss') cue(e.x, e.y, COL.boss, 13, 1); else if (e.kind === 'charger' && e.mode === 1) cue(e.x, e.y, COL.charger, 11, (fx.frame >> 2) & 1 ? 1 : 0.45); else if (TOUGH[e.kind] && !e.small) cue(e.x, e.y, COL[e.kind], 7, 0.6); }
        for (const w of st.warns) if (w.kind !== 'chaser') cue(w.x, w.y, COL[w.kind], 6, 0.35 + 0.3 * ((fx.frame >> 3) & 1));
      } }
    return F;
  }
  // (U3) widths measured in the face itself: Azeret is a little wider than the 0.6 em the old estimates assumed
  const TM = document.createElement('canvas').getContext('2d'), TW = new Map();
  if (window.SWATH_FONT) window.SWATH_FONT.then(() => TW.clear(), () => { });   // (a width measured before the face had loaded was the fallback's, and stayed: the shop's lines ran off the edge on touch)
  function tw(s, size) { const k = size + '|' + s; let w = TW.get(k); if (w === undefined) { TM.font = `bold ${size}px ${V.FONT}`; w = TM.measureText(String(s)).width; if (TW.size > 4000) TW.clear(); TW.set(k, w); } return w; }
  // (s23) a ship opened mid-run: a small card at the foot of the field on the right, five seconds, newest lowest; the
  // end screen names it again
  function toastUi() {
    const T = 300; fx.toasts = (fx.toasts || []).filter(q => fx.frame - q.at < T); if (st.phase === 'ship') return;
    // (s24) in a wave above the build line at the foot; in the shop right of the WEAPONS row, clear of the run's figures
    const shop = st.phase === 'shop', R = shop ? 920 : VW - 16, B = shop ? 548 : VH - 30;
    const a0 = uiA; fx.toasts.filter(q => fx.frame >= q.at).slice(shop ? -1 : -3).forEach((q, k, L) => {
      const age = fx.frame - q.at, a = Math.min(1, age / 10, (T - age) / 30), say = U.BY[q.id].say, w = Math.max(tw('SHIP OPEN: ' + S.SHIPS[IDX[q.id]].name, 13), tw(say, 10)) + 24;
      const x = R - w, y = B - 44 * (L.length - k) + 6;
      uiA = a; rect(x, y, w, 38, '#0a1020', 0.92); box(x + 0.5, y + 0.5, w - 1, 37, COL.plus, 1);
      text('SHIP OPEN: ' + S.SHIPS[IDX[q.id]].name, x + 12, y + 13, 13, COL.plus); text(say, x + 12, y + 28, 10, COL.dim); uiA = a0;
    });
  }
  function hudUi() {
    const p = st.p, d = st.d;
    if (st.phase === 'ship') return;   // (K6: no run yet, so no HUD strip either: an outside reader took the empty bar for an unused one)
    rect(0, 0, VW, OY, '#080a14');   // (F6 leftovers) no run yet: no score, multiplier, purse or an empty HULL
    text('SCORE', 24, 14, 12, COL.dim); text(String(st.score), 24, 37, 24, COL.text);   // (K6: the HUD keeps 24 px from the picture's edges)
    // multiplier: the number everything is scaled by
    const m = Math.floor(st.mult), ms = 30 + fx.multPop * 8;
    if (!DEGRADE) text('x' + m, 300, 32, ms, fx.multHit > 0 && (fx.frame >> 2) & 1 ? COL.hot : COL.gold, 'center');   // a hit halves it: it flashes red
    if (st.wave && !DEGRADE) { const need = S.odNeed(st.wave) * (st.d ? st.d.odMark : 1), k = Math.min(1, st.mult / need); rect(232, 52, 136, 5, '#3a3010'); rect(232, 52, 136 * k, 5, st.od ? ((fx.frame >> 2) & 1 ? '#ffffff' : COL.gold) : '#b08a1c'); if (st.od) text('OVERDRIVE', 376, 54, 11, COL.gold); else text('OVERDRIVE AT x' + Math.ceil(need), 226, 54.5, 10, COL.dim, 'right'); }   // (K6: the reader could not name "x134": the bar is named, the mark is where it fills)
    // wave and its clock
    text(st.wave ? (st.wave > C.WAVES ? `WAVE ${st.wave}  PAST THE BOSS` : `WAVE ${st.wave}/${C.WAVES}`) + (st.level ? `  LEVEL ${st.level}` : '') : '', 480, 20, 16, st.level ? COL.minus : COL.text, 'center');
    if (st.phase === 'wave' && !st.boss) { const k = st.sweep ? 0 : 1 - st.wt / st.wlen; rect(410, 38, 140, 6, '#1b2440'); rect(410, 38, 140 * k, 6, COL.text); }
    if (st.phase === 'wave' && st.mod) text(S.modFx(st.mod).name, 480, 56, 12, COL.minus, 'center');   // (C6) this wave's modifier, while it lasts
    // shards held
    if (!DEGRADE) { gem(632, 22); text(String(st.money), 646, 22, 20, COL.gold); }
    // hull
    text('HULL', 762, 16, 12, COL.dim);
    if (d && S.endHit(st.wave)) text('EACH HIT -' + (d.hitCost + S.endHit(st.wave)), 804, 16, 12, COL.minus);   // (C7) past the boss a hit costs more, said beside the hull it takes
    if (d) { const n = d.maxhp, w = Math.min(12, Math.floor(170 / n)); for (let i = 0; i < n; i++) rect(762 + i * w, 30, w - 2, 16, i < p.hp ? (p.hp <= 3 ? COL.hot : COL.ship) : '#1b2440'); }
    if (d && st.items.glass) { const g = Math.min(C.GLASS_MAX, st.glassN || 0), fl = fx.glassUp && fx.frame - fx.glassUp < 60; text('GLASS', 762, 56, 11, COL.fam[3], 'left', 0.9); for (let i = 0; i < C.GLASS_MAX; i++) rect(806 + i * 14, 50, 10, 8, i < g ? (fl && i === g - 1 ? COL.gold : COL.fam[3]) : '#1b2440'); text('+' + Math.round(100 * (0.5 + C.GLASS_STEP * g)) + '%', 866, 56, 11, COL.fam[3], 'left', 0.9); }   // GLASS CORE: its steps (2026-11-24)
    // weapons in play
    if (st.phase === 'wave' && mode !== 'attract') { let x = 24; for (const w of st.weapons) { const s = S.WEAPONS[w.k].name + ' ' + TIERS[w.tier]; text(s, x, OY + C.H - 14, 12, famCol(w.k), 'left', 0.7); x += tw(s, 12) + 16; }
      if (device === 'touch' && inWave()) { const bx = VW - 64, by = OY + 12; rect(bx, by, 44, 36, '#0c1226', 0.8); box(bx + 0.5, by + 0.5, 43, 35, COL.text, 1.2); rect(bx + 15, by + 10, 4, 16, COL.text); rect(bx + 25, by + 10, 4, 16, COL.text); hit(bx - 8, by - 8, 60, 52, () => openPause()); }   // (I3) pause on touch
      if (touch.id !== null && inWave()) { ui.push({ op: 'ring', x: touch.ox, y: touch.oy, r: 70, col: COL.text, lw: 1.5, a: 0.35 }); dot(touch.px, touch.py, 16, COL.text); ui[ui.length - 1].a = 0.45; }   // the stick: its rim and the thumb
      if (st.main && d.th[st.main]) text(S.FAMS[st.main].name + ' ' + d.fam[st.main] + ': ' + S.FAMS[st.main].th.slice(0, d.th[st.main]).map(q => q[0]).join(' / '), VW - 24, OY + C.H - 14, 12, COL.fam[S.FKEYS.indexOf(st.main)], 'right', 0.8); }
  }
  function card(x, y, w, h, on, color) { rect(x, y, w, h, '#080b18', 0.94); box(x + 0.5, y + 0.5, w, h, on ? '#ffffff' : (color || COL.edge), on ? 3 : 1.5, on || !color ? 1 : 0.55); if (on) brackets(x, y, w, h); }   // (an accent frame at half strength: outside reader, four frames read as selected)
  // (K6, F6 leftovers) the cursor: the white frame and four corners standing off it, so no accent frame (a weapon's
  // family, a kept offer, DEEPEN's gold) can be taken for it
  function brackets(x, y, w, h) { const o = h < 70 ? 4 : 6, L = Math.min(14, h / 3); for (const [cx, cy, sx, sy] of [[x - o, y - o, 1, 1], [x + w + o, y - o, -1, 1], [x - o, y + h + o, 1, -1], [x + w + o, y + h + o, -1, -1]]) { rect(Math.min(cx, cx + sx * L), sy > 0 ? cy : cy - 2, L, 2, '#ffffff'); rect(sx > 0 ? cx : cx - 2, Math.min(cy, cy + sy * L), 2, L, '#ffffff'); } }
  function veil() { rect(0, OY, VW, VH - OY, '#03040a', 0.82); }
  function shipUi() {
    veil(); text(st.cur.r === 1 ? 'CHOOSE A LEVEL' : 'CHOOSE A SHIP', VW / 2, 110, 32, COL.text, 'center');
    // (milestone 1) twelve ships: a strip of tiles, silhouette and name, and one panel for the ship under the cursor,
    // made from its row (P4). The strip wraps to a second line past twelve.
    const N = S.SHIPS.length, PER = Math.min(C.SHIP_COLS, N), TW = Math.floor((880 - (PER - 1) * 6) / PER), X0 = (VW - (PER * TW + (PER - 1) * 6)) / 2;
    const ROWS = Math.ceil(N / PER), RP = ROWS > 2 ? 64 : 84, TH = RP - 8;   // (milestone 6: three rows of 14 in a shorter pitch, so the panel keeps its room)
    const sel = st.cur.c;   // the ship stays chosen while the cursor is on the rows below
    S.SHIPS.forEach((sh, i) => {
      const x = X0 + (i % PER) * (TW + 6), y = 136 + Math.floor(i / PER) * RP, on = st.cur.c === i && st.cur.r === 0, pick = i === sel, shut = !S.shipOpen(st, i);
      card(x, y, TW, TH, on, shut ? '#1a2034' : pick && !on ? COL.dim : null); hit(x, y, TW, TH, () => goal(0, i));   // (I3); (G3) a ship not yet open: dark, as an unopened level
      ui.push({ op: 'ship', id: sh.id, x: x + TW / 2, y: y + TH * 0.42, s: ROWS > 2 ? 1.0 : 1.45, rot: -1.5708, col: shut ? '#2a3350' : pick ? COL.ship : COL.dim, a: 1 });
      text(sh.name, x + TW / 2, y + TH - 12, 10, shut ? '#2a3350' : pick ? '#fff' : COL.dim, 'center');
      const r = recOf(i, st.level); if (r) rect(x + 6, y + TH - 5, TW - 12, 2, r.c ? COL.gold : COL.dim, r.c ? 0.9 : 0.5);   // G2: cleared here (gold), flown here (dim)
    });
    { const sh = S.SHIPS[sel], y = 136 + ROWS * RP + 4, x = 40, W = 880, H = 300 - (ROWS - 1) * RP;
      card(x, y, W, H, false);
      { const P = V.shipPts(sh.id, 1); let n = 0, t = 0; for (let i = 0; i < P.length; i += 2) { n = Math.max(n, P[i]); t = Math.max(t, -P[i]); }   // (K6) the large ship fits between the panel's top and its name: long ones a little smaller, each centred on its length
        const k = Math.min(5, (H - 52) / (n + t)); ui.push({ op: 'ship', id: sh.id, x: x + 110, y: y + 8 + ((H - 52) - (n + t) * k) / 2 + n * k, s: k, rot: -1.5708, col: COL.ship, a: 1 }); }
      text(sh.name, x + 110, y + H - 30, 24, '#fff', 'center');
      let yy = y + 26; const tx = x + 230, WR = LG.lang === 'ja' ? 77 : 80;   // (Japanese fills its lines to the end: a little short of the panel's edge)
      const put = (s, col, size) => { if (s) wrap(s, WR).forEach(l => { text(l, tx, yy, size || 13, col); yy += (size || 13) + 5; }); };
      put(tr(sh.build), COL.text, 15); yy += 8;
      const c = S.shipCard(sh);
      put(c.plus.filter(s => !s.includes(':')).map(tr).join(' / '), COL.plus);
      for (const s of c.plus.filter(s => s.includes(':'))) put(tr(s), COL.plus);
      for (const s of c.trade) put(tr(s), COL.text);
      if (c.minus.length) { put(c.minus.filter(s => !s.includes(':')).map(tr).join(' / '), COL.minus); for (const s of c.minus.filter(s => s.includes(':'))) put(tr(s), COL.minus); }
      yy = Math.max(yy + 8, y + H - 44);
      put(fm('STARTS: {0}', sh.start.split(',').map(k => S.WEAPONS[k].name).join(' + ')), COL.dim, 12);
      if (!S.shipOpen(st, sel)) { const c = U.BY[sh.id], t = c ? c.prog(ZERO) : [0, 1], b = save.save.prog[sh.id] || 0;   // (G3) its achievement, and the best so far
        { const t = fm('OPENS WHEN: {0}', c ? tr(c.say) : '?'); text(t, VW / 2, y + H + 16, fitSize(t, 13, VW - 60), COL.minus, 'center'); }
        text(`BEST ${Math.floor(b).toLocaleString('en-US')}${t[2] || ''} OF ${t[1].toLocaleString('en-US')}${t[2] || ''}`, x + W - 16, y + H - 34, 14, COL.minus, 'right'); }
      else { const r = recOf(sel, st.level); text(r ? `LEVEL ${st.level}: BEST ${r.w > C.WAVES + 1 ? 'CLEAR +' + (r.w - C.WAVES - 1) : r.w > C.WAVES ? 'CLEAR' : 'WAVE ' + r.w}   CLEARS ${r.c}   SCORE ${r.s}` : `LEVEL ${st.level}: NOT YET FLOWN`, x + W - 16, y + H - 14, 12, r && r.c ? COL.gold : COL.dim, 'right'); }
      put(sh.bias.length ? fm('SHOP LEANS TO {0}', sh.bias.map(f => S.FAMS[f].name).join(tr(' AND '))) : tr('SHOP LEANS TO NOTHING'), COL.dim, 12);
    }
    // C2, s18: the level is a step of its own after the ship: tiles 0 to 5 like the ships' (the unopened dark), the
    // chosen level's terms and modified waves, this ship's record on each tile
    if (st.cur.r === 1) {
      const n = C.LEVELS + 1, LW = 56, gap = 10, X = (VW - (n * LW + (n - 1) * gap)) / 2, Y = 512, top = S.lvTop(st, st.cur.c);   // (N2) this ship's levels
      text('LEVEL', X - 24, Y + 33, 16, '#fff', 'right');
      for (let l = 0; l < n; l++) {
        const x = X + l * (LW + gap), open = l <= top, on = l === st.level;
        card(x, Y, LW, 44, on, open ? null : '#1a2034'); hit(x, Y, LW, 44, () => goalLevel(l));
        text(String(l), x + LW / 2, Y + 30, 20, on ? COL.gold : open ? COL.text : '#2a3350', 'center');
        const r = open && recOf(sel, l); if (r) rect(x + 6, Y + 39, LW - 12, 2, r.c ? COL.gold : COL.dim, r.c ? 0.9 : 0.5);   // G2: this ship cleared it (gold), flew it (dim)
      }
      const l = st.level, L = S.layoutOf(l);
      { const t = l ? fm('ADDS: {0}', tr(C.LV_SAY[l])) + (l > 1 ? tr(' (AND ALL BELOW)') : '') + fm('   KINDS AS TOUGH AS {0} WAVES LATER', (C.LV_RAMP * l).toFixed(1)) : tr(C.LV_SAY[0]); text(t, VW / 2, 578, fitSize(t, 13, VW - 60), COL.text, 'center'); }   // N1: the level's one condition, and the toughness step
      wrap(fm('MODIFIED WAVES:  {0}', Object.keys(L).map(w => w + ' ' + S.modFx(L[w]).name).join('   ')), 100).forEach((t, k) => text(t, VW / 2, 597 + 14 * k, 12, COL.minus, 'center'));
      prompts([['moveX', 'LEVEL'], ['ok', 'GO'], ['back', 'BACK TO THE SHIPS']], VW / 2, 650);
      return;
    }
    if (S.lvTop(st, st.cur.c) > 0) text(fm('PICK A SHIP, THEN THE LEVEL (0 TO {0})', S.lvTop(st, st.cur.c)), VW / 2, 540, 14, '#fff', 'center');
    text(tr('YOU ONLY MOVE: WEAPONS FIRE THEMSELVES'), VW / 2, 580, 14, COL.text, 'center');
    text(tr('GOLD SHARDS FADE: THEY ARE YOUR MULTIPLIER AND YOUR MONEY'), VW / 2, 606, 14, COL.gold, 'center');
    prompts([['move', 'CHOOSE'], ['ok', 'PICK'], ['back', 'TITLE']], VW / 2, 650);
  }
  function shopUi() {
    veil();
    const cur = st.cur, sh = st.shop;
    text('SHOP', 40, 92, 24, COL.text); text(`BEFORE WAVE ${st.wave + 1}`, 120, 94, 13, COL.dim);
    gem(330, 92, 8, 10); text(String(st.money), 346, 92, 24, COL.gold); text(`HULL ${st.p.hp}/${st.d.maxhp}`, 470, 94, 16, st.p.hp * 2 <= st.d.maxhp ? COL.hot : COL.ship);
    sh.offers.forEach((o, i) => {
      const x = 40 + i * 225, y = 118, on = cur.r === 0 && cur.c === i;
      const W = o.kind === 'weapon' ? S.WEAPONS[o.id] : null, I = W ? null : S.ITEMS[o.id];
      // S11-7 (s11, the person and the outside reader): a weapon is told from an item at a glance. A weapon card is
      // framed and headed in its family's accent, with its tier as pips; an item card stays plain
      const acc = COL.fam[S.FKEYS.indexOf((W || I).tags.includes(st.main) ? st.main : (W || I).tags[0])];
      card(x, y, 205, 236, on, o.locked ? COL.gold : W ? acc : null); hit(x, y, 205, 236, () => goal(0, i));   // (I3)
      if (W) { rect(x + 2, y + 2, 201, 30, acc, 0.3); rect(x + 2, y + 31, 201, 1.5, acc, 0.8); if (on) box(x + 4.5, y + 4.5, 196, 227, acc, 1.5); }   // (selected: the white frame outside, the accent kept inside)
      if (fx.shopNew && fx.frame - fx.shopNew.at < 50 && (fx.shopNew.all ? !o.locked : fx.shopNew.slot === i)) { const k = 1 - (fx.frame - fx.shopNew.at) / 50; box(x - 2, y - 2, 209, 240, '#ffffff', 4, k); rect(x + 80, y - 9, 45, 17, '#ffffff', 0.4 + 0.6 * k); text('NEW', x + 102, y, 12, '#080b18', 'center', 0.4 + 0.6 * k); }   // (F6 leftovers: NEW sat on the family names, "BLAST + HOARD" read as "HOMRD")
      // a merge is the larger purchase: the weapons row answers in gold (below), and the slot's frame opens outward
      if (fx.shopNew && fx.shopNew.merge && fx.frame - fx.shopNew.at < 40 && fx.shopNew.slot === i) { const k = (fx.frame - fx.shopNew.at) / 40; box(x - 2 - 14 * k, y - 2 - 14 * k, 209 + 28 * k, 240 + 28 * k, COL.gold, 3, 1 - k); }
      if (W) text('WEAPON ' + TIERS[o.tier], x + 12, y + 18, 13, '#ffffff');   // (the reader did not read tier pips: the numeral, in white)
      else text('ITEM', x + 12, y + 18, 13, COL.text);
      const tags = (W || I).tags, isNew = W ? !st.weapons.some(w => w.k === o.id) : !st.items[o.id], would = famAfter(tags, isNew);
      { let z = 12; const room = 181 - tw(W ? 'WEAPON ' + TIERS[o.tier] : 'ITEM', 13) - 8; while (z > 10 && tags.reduce((a, f) => a + tw(S.FAMS[f].name, z), 0) + 16 * (tags.length - 1) > room) z--;   // (K6: WEAPON III and two families ran together)
        let tx = x + 193; for (let j = tags.length - 1; j >= 0; j--) { const f = tags[j], nm = S.FAMS[f].name, w = tw(nm, z);   // (V4) each family in its accent; the MAIN one underlined in gold
          text(nm, tx, y + 18, z, COL.fam[S.FKEYS.indexOf(f)], 'right'); if (f === st.main) rect(tx - w, y + 26, w, 2, COL.gold);
          tx -= w; if (j) { text('+', tx - 4, y + 18, z, MID, 'right'); tx -= 16; } } }   // (K6: dim on the accent band was under 3:1)
      { const nm = (W || I).name; text(nm, x + 12, y + 46, fitSize(nm, 19, 128), '#fff'); }   // long names shrink to leave the icon its room
      let yy = y + 78;
      if (W) {
        { const wt = tr(W.text), tight = wrap(wt, 21).length > 4;   // (U3, F6: LEASH's six lines pushed its slot line into the price; a long text is set a step smaller)
          wrap(wt, tight ? 23 : 21).forEach(l => { text(l, x + 12, yy, tight ? 12 : 13, COL.plus); yy += tight ? 15 : 17; }); }
        { const n = W.count[o.tier]; text(n + ' ' + W.unit + (n > 1 ? 'S' : ''), x + 12, yy + 6, 16, '#fff'); yy += 22; }
        { const g = fm('GROWS WITH {0}', tr(W.grows)); text(g, x + 12, yy, fitSize(g, 11, 181), MID); yy += 16; }   // (long ones shrink to stay on the card)
        const fit = S.weaponFit(st, o.id, o.tier);
        text(fit === 'merge' ? fm('MERGES INTO {0}', TIERS[o.tier + 1]) : tr(fit === 'slot' ? 'TAKES A SLOT' : 'NO FREE SLOT'), x + 12, yy, 13, fit === 'merge' ? COL.gold : fit ? MID : COL.minus);
      } else {
        // each line starts with the glyph its badge on the icon uses, so the badge is learnt from the text (S11-7)
        const ic = V.ITEM_ICON[o.id] || [];
        // a condition (the icon's top-left badge) leads the plus line, ahead of the stat it raises: the badge is learnt there too
        const cx0 = ic[2] ? 14 : 0; if (ic[2]) ui.push({ op: 'glyph', g: ic[2], x: x + 19, y: yy, s: 6, col: COL.text });
        ui.push({ op: 'glyph', g: ic[0], x: x + 19 + cx0, y: yy, s: 7, col: COL.plus }); wrap(tr(I.plus), (ic[2] ? 17 : 19) - (LG.lang === 'ja' ? 3 : 0)).forEach(l => { text(l, x + 32 + cx0, yy, 13, COL.plus); yy += 17; }); yy += 8;
        ui.push({ op: 'glyph', g: ic[1], x: x + 19, y: yy, s: 7, col: COL.minus }); wrap(tr(I.minus), 19).forEach(l => { text(l, x + 32, yy, 13, COL.minus); yy += 17; });
        if (st.items[o.id]) text('OWNED x' + st.items[o.id], x + 146, y + 215, 12, MID, 'right');
      }
      // what buying it does to the family (gold) under the card's own lines, never over them (RAMPART's ran into its slot line)
      // (S11-7: one line at 11 px cut most of these off; at 10 px a line holds 27 letters and a second fits above the price)
      if (would) { const y0 = Math.max(yy + (W ? 20 : 4), y + 166);
        if (y0 > y + 197) { const L = wrap(would, 16); (L.length > 2 ? [L[0], L[1].replace(/ *\/? *$/, '') + ' ...'] : L).forEach((l, j) => text(l, x + 92, y + 209 + j * 12, 10, COL.gold)); }   // (s20, F6: a long card leaves no room above the price; the note goes beside it)
        else { const L = wrap(would, 27), room = Math.max(1, Math.floor((y + 197 - y0) / 12) + 1);
        (L.length > room ? L.slice(0, room - 1).concat([L[room - 1].replace(/ *\/? *$/, '') + ' ...']) : L).forEach((l, j) => text(l, x + 12, y0 + j * 12, 10, COL.gold)); } }
      ui.push({ op: 'icon', id: o.id, kind: o.kind, fam: COL.fam[S.FKEYS.indexOf(tags.includes(st.main) ? st.main : tags[0])], x: x + 176, y: y + 55, s: 15 });   // (K6: a condition badge at y + 50 touched the family names: TRACER, CALTROPS, LONG SHOT)
      gem(x + 20, y + 214);
      text(String(o.price), x + 34, y + 215, 20, o.price <= st.money ? COL.gold : COL.minus);
    });
    // under each card: keep it for the next shop (S15-1: BAN removed; KEEP takes the card's width)
    // (F6 leftovers: KEEP read as a disabled button; four CANNOT KEEP boxes looked like dead controls) a box that is ticked
    if (st.d.lock) sh.offers.forEach((o, i) => {
      const x = 40 + i * 225, on = cur.r === 1 && cur.c === i;
      card(x, 364, 205, 30, on, o.locked ? COL.gold : null); hit(x, 364, 205, 30, () => goal(1, i));
      box(x + 70.5, 372.5, 14, 14, o.locked ? COL.gold : COL.text, 1.5); if (o.locked) rect(x + 74, 376, 8, 8, COL.gold);
      text(o.locked ? 'KEPT' : 'KEEP', x + 92, 380, 13, o.locked ? COL.gold : COL.text);
    });
    else text(tr('THIS SHIP CANNOT KEEP OFFERS: WHAT IS NOT BOUGHT IS GONE AT THE NEXT WAVE'), VW / 2, 380, 12, MID, 'center');
    const rc = S.rerollCost(st), pc = S.repairCost(st), full = st.p.hp >= st.d.maxhp;
    const low = st.p.hp * 2 <= st.d.maxhp;   // (REPAIR's frame no longer flashes red when low: F6 leftovers, read as an error; its words go red)
    for (let k = 0; k < 4; k++) hit(40 + 225 * k, 410, 205, 44, () => goal(2, k));   // (I3) REPAIR, REROLL, DEEPEN, NEXT WAVE
    card(40, 410, 205, 44, cur.r === 2 && cur.c === 0); text(full ? 'HULL IS FULL' : `REPAIR +${st.d.repairAmt}`, 54, 433, 14, full ? COL.dim : low ? COL.hot : COL.text); if (!full) { gem(176, 433); text(String(pc), 188, 433, 16, pc <= st.money ? COL.gold : COL.minus); }
    card(265, 410, 205, 44, cur.r === 2 && cur.c === 1); text('REROLL', 279, 433, 14, COL.text); gem(401, 433); text(String(rc), 413, 433, 16, rc <= st.money ? COL.gold : COL.minus);
    // DEEPEN: one more part of the MAIN family, always on sale
    // (15: it buys the parts up to the next change and names that change; at every bound it is off the shelf)
    // (M2, after s12: at every bound it sells a part past the bounds, at a price doubling with each, PAST_MAX at most)
    { const dc = S.deepCost(st), past = S.deepPast(st), k = S.deepStep(st) || past, on = cur.r === 2 && cur.c === 2; card(490, 410, 205, 44, on, k ? COL.gold : null);
      if (k) { const w = [...new Set(S.deepWhat(st))]; let say = w[0]; if (LG.lang === 'ja') say = tr(say); else if (say.length > 25 || w.length > 1) say = say.replace(/^SWITCHES ON /, 'ON: '); if (w.length > 1) say = fm('{0}  +{1} MORE', say, w.length - 1);   // (F6 leftovers: "SWITCHES ON CROSSFIRE ..." was cut; the whole list stands under the shop when the cursor is here)
        text((past ? 'PAST THE LIMIT ' + (st.past + 1) + '/' + C.PAST_MAX : 'DEEPEN ' + S.FAMS[st.main].name), 504, 427, past ? 12 : 14, COL.gold); gem(642, 430); text(String(dc), 654, 430, 16, dc <= st.money ? COL.gold : COL.minus); text(say, 504, 445, 11, COL.text); }
      else text(st.main ? (st.past >= C.PAST_MAX ? 'DEEPEN: PAST EVERY LIMIT' : 'DEEPEN: ALL AT THEIR LIMIT') : 'DEEPEN', 504, st.main ? 433 : 427, 13, COL.dim); if (!st.main) text(tr('NEEDS A MAIN FAMILY FIRST'), 504, 445, 11, MID); }   // (K6: "NO MAIN YET" read as broken; it says what opens it)
    card(715, 410, 205, 44, cur.r === 2 && cur.c === 3); text('NEXT WAVE  >', 817, 433, 16, '#fff', 'center');   // (B1's COINS KEPT line under it removed, s26: not needed)
    // (C6) the next wave's modifier, to buy for, in place of the standing note on prices
    { const m = st.wave < C.WAVES || st.endless ? S.modOf(st, st.wave + 1) : null, hit = st.endless && S.endHit(st.wave + 1) > S.endHit(st.wave) ? S.endHit(st.wave + 1) : 0;
      const lines = []; if (m) { const M = S.modFx(m); lines.push([M.name, 16]); for (const t of M.texts) lines.push([tr(t), 12]); }
      if (hit) { const a = st.d.hitCost + hit, b = st.d.hitCost + S.endHit(st.wave); lines.push([m ? fm('AND EACH HIT COSTS {0} HULL (NOW {1})', a, b) : fm('NEXT WAVE: {0}', fm('EACH HIT COSTS {0} HULL (NOW {1})', a, b)), m ? 12 : 16]); }   // (C7) past the boss, when a hit is about to cost more
      if (m && lines.length) lines[0][0] = fm('NEXT WAVE: {0}', lines[0][0]);
      if (lines.length) { let y = 82 - 16 * Math.max(0, lines.length - 2); for (const [t, z] of lines) { textW(330, t, 920, y, z, COL.minus, 'right'); y += z === 16 ? 18 : 14; } }   // (the lines end clear of the cards)
      else textW(330, tr('PRICES RISE WITH THE WAVE AND WITH COPIES OWNED'), 920, 94, 12, COL.dim, 'right'); }   // (DEAR is 0 since 20: a purchase no longer raises all prices)
    // what you carry
    text(`WEAPONS ${st.weapons.length}/${st.d.slots}`, 40, 484, 12, COL.dim);
    prompts([['ok', 'BUY / CHOOSE'], ['back', 'MENU']], 920, 482, 'right');   // (K3)
    for (let i = 0; i < st.d.slots; i++) {
      const w = st.weapons[i], x = 40 + i * 150, on = cur.r === 3 && cur.c === i;
      card(x, 498, 138, 46, on); hit(x, 498, 138, 46, () => goal(3, i));
      if (fx.shopNew && fx.shopNew.merge && fx.frame - fx.shopNew.at < 50) box(x - 2, 496, 142, 50, COL.gold, 3, 1 - (fx.frame - fx.shopNew.at) / 50);
      if (w) { text(S.WEAPONS[w.k].name + ' ' + TIERS[w.tier], x + 69, 514, 14, famCol(w.k), 'center'); text(on ? 'SELL FOR ' + Math.floor(C.WPRICE[w.tier] / 2) : '', x + 69, 533, 11, COL.gold, 'center'); }
      else text('EMPTY', x + 69, 521, 12, COL.dim, 'center');
    }
    // the build: parts of each family, the MAIN one and what it has switched on, and what the card under the cursor would do
    S.FKEYS.forEach((f, i) => {
      const x = 40 + i * 180, n = st.d.fam[f], main = st.main === f, lv = st.d.th[f], next = C.FAM_AT[Math.min(2, main ? lv : 0)];
      text(S.FAMS[f].name, x, 562, 13, n ? COL.fam[i] : COL.dim);   // (V4) the family's accent; MAIN is said by the gold pips
      // six pips in three pairs: an effect at the end of each pair (2, 4, 6 parts); the count says the rest (A8: outside
      // readers took single pips for levels and could not read "+2" or "1/3")
      for (let k = 0; k < 6; k++) rect(x + 56 + k * 7, 556, 5, 11, k < n ? (main ? COL.gold : st.main ? COL.dim : COL.text) : '#1b2440');
      // (K6: "3 MAIN", "4 HELD", "2 OFF" were not read; the pips give the count, the words what it means)
      if (main) text('MAIN', x + 104, 562, 10, COL.gold);   // (the other families' pips go dim once a MAIN exists: their effects are off)
    });
    // what the MAIN family has on (gold), the next effect and how many parts it is away, the last one; or that all are on
    if (st.main) { const T = S.FAMS[st.main].th, lv = st.d.th[st.main], n = st.d.fam[st.main]; let x = 40;
      // (A8, two rounds of outside readers: "+2 PARTS: X" read as a bonus; "4: X" read as "at pip 4"; nothing said
      // which effects were on)
      const line = T.map((q, k) => k < lv ? [(k ? '' : 'ON: ') + q[0] + ' ' + tr(q[2](st.d.fx)), COL.gold] : k === lv ? [fm('NEXT AT {0} PARTS: {1}', C.FAM_AT[k], q[0]), COL.text] : [fm('AT {0} PARTS: {1}', C.FAM_AT[k], q[0]), COL.dim]);
      if (lv >= 3) line.push([tr('ALL 3 ON: MORE PARTS GROW THEM'), COL.dim]);
      for (const [sx, col] of line) { text(sx, x, 581, 12, col); x += tw(sx, 12) + 22; } }
    else textW(880, tr('TWO PARTS OF ONE FAMILY MAKE IT YOUR MAIN FAMILY; ITS EFFECTS COME AT 2, 4 AND 6 PARTS AND GROW WITH EVERY PART AFTER'), 40, 581, 12, COL.dim);
    if (cur.r === 2 && cur.c === 2 && S.deepPast(st)) textW(880, fm('ONE {0} PART PAST THE LIMIT (PRICE DOUBLES EACH TIME):  {1}', S.FAMS[st.main].name, S.deepWhat(st).map(tr).join(' / ')), 40, 602, 12, COL.gold);
    else if (cur.r === 2 && cur.c === 2 && S.deepStep(st)) { const k = S.deepStep(st); textW(880, k > 1 ? fm('{0} MORE {1} PARTS:  {2}', k, S.FAMS[st.main].name, S.deepWhat(st).map(tr).join(' / ')) : fm('ONE MORE {0} PART:  {1}', S.FAMS[st.main].name, S.deepWhat(st).map(tr).join(' / ')), 40, 602, 12, COL.gold); }
    { const o = cur.r === 0 ? sh.offers[cur.c] : cur.r === 1 ? sh.offers[cur.c >> 1] : null;
      if (o) { const tags = (o.kind === 'weapon' ? S.WEAPONS[o.id] : S.ITEMS[o.id]).tags, f = tags.includes(st.main) ? st.main : tags[0], lv = f === st.main ? st.d.th[f] : 0, q = S.FAMS[f].th[Math.min(2, lv)];
        if (st.held && f !== st.main) textW(880, fm("{0} IS HELD AS YOUR MAIN FAMILY: THIS PART WORKS, {1}'S EFFECTS STAY OFF", S.FAMS[st.main].name, S.FAMS[f].name), 40, 602, 12, COL.dim);
        else if (lv >= 3) textW(880, fm('{0}: EVERY FURTHER PART MAKES ITS EFFECTS LARGER', S.FAMS[f].name), 40, 602, 12, COL.text);
        else textW(880, fm('THIS CARD IS {0}: AT {1} PARTS, {2}: {3}', S.FAMS[f].name, C.FAM_AT[Math.min(2, lv)], q[0], tr(q[1])), 40, 602, 12, COL.text); } }   // (K6: "EDGE 2  GUARD" in the endless shop read as EDGE held at 2 with an empty meter)
    const own = S.IKEYS.filter(k => st.items[k]).map(k => S.ITEMS[k].name + (st.items[k] > 1 ? ' x' + st.items[k] : ''));
    text('ITEMS', 40, 624, 12, COL.dim);
    const il = wrap(own.join(' / ') || '-', 118); il.forEach((l, i) => text(l, 92, 624 + i * 16, 12, COL.text));
    const dy = Math.max(660, 624 + il.length * 16 + 4); { const l = dmgLine(); if (l) text(l, 40, dy, 12, COL.shot); }
    { text('SHIP', 40, dy + 20, 12, COL.dim); let x = 92; const pc = (v) => Math.round(v * 100) + '%';   // (F6 leftovers: one dim line read as debug print)
      for (const [k, v] of [['HULL', st.p.hp + '/' + st.d.maxhp], ['DAMAGE', pc(st.d.dmg)], ['FIRE RATE', pc(st.d.rate)], ['SPEED', pc(st.d.speed)], ['RANGE', pc(st.d.range)], ['BLAST', pc(st.d.blast)], ['REACH', pc(st.d.pick)], ['SHARD LIFE', pc(st.d.life)]]) {
        text(k, x, dy + 20, 11, COL.dim); x += tw(k, 11) + 5; text(v, x, dy + 20, 12, COL.text); x += tw(v, 12) + 14; } }
    // (F5, first shop) a test control only: what teaches the shop taken away (card texts and icons, the slot and merge
    // notes, NEW, the weapons row, the build lines); names, prices, purse and the buttons kept. Address bar only
    if (DEGRADE2) ui = ui.filter(o => !((o.op === 'text' || o.op === 'glyph' || o.op === 'icon') && ((o.y > 160 && o.y < 320) || o.y > 470)) && !(o.op === 'text' && o.s === 'NEW') && !(o.op === 'rect' && o.col === '#ffffff' && o.w === 45) && !(o.op === 'box' && ((o.col === '#ffffff' && o.lw === 4) || (o.col === COL.gold && o.lw === 3))));   // (the cursor's frame and corners stay)
  }
  // what buying a card with these tags would do to the build, in words (or nothing)
  function famAfter(tags, isNew) {
    if (!isNew) return '';
    const d = st.d;
    for (const f of tags) {
      const n = d.fam[f] + 1;
      if (f === st.main) { const lv = S.famLevel(n), T = S.FAMS[f].th; if (lv > d.th[f]) return fm('SWITCHES ON {0}', T[lv - 1][0]); const x1 = S.famFx(n, st.past), up = sizesSay(T.slice(0, lv).filter(q => q[2](x1) !== q[2](d.fx)).map(q => [q[0], tr(q[2](x1))])); if (up) return fm('THEN {0}', up); }   // (outside reader, 2026-11-22: the card's 35% against the build line's 32% read as a contradiction: it is what the part would make it)
      else if (!st.held && n >= C.FAM_AT[0] && (!st.main || n > d.fam[st.main])) return fm('MAKES {0} YOUR MAIN FAMILY', S.FAMS[f].name) + (st.main ? fm(': {0} GOES OFF', S.FAMS[st.main].name) : '');
    }
    return '';
  }
  // effects whose sizes read the same are named together (VOLATILE and CHAIN both say BURSTS 28%): S11-7's cut-off lines
  function sizesSay(pairs) { const by = new Map(); for (const [nm, v] of pairs) by.set(v, (by.get(v) ? by.get(v) + ', ' : '') + nm); return [...by].map(([v, nm]) => nm + ': ' + v).join(' / '); }
  function endUi() {
    // (K5) the death or the boss's fall is the cut; the result comes up over the field after it, the veil first, then
    // the text. (F6 leftovers) the veil ends darker than the shop's, so the wreck does not show through the result
    rect(0, OY, VW, VH - OY, '#03040a', 0.92 * Math.min(1, tEnd / 30)); uiA = Math.max(0, Math.min(1, (tEnd - 16) / 22));
    text(st.clear ? 'RUN COMPLETE' : 'SHIP LOST', VW / 2, 220, 44, st.clear ? COL.gold : COL.hot, 'center');
    text(st.endless ? `ALL 20 WAVES HELD, THEN ${st.wave - C.WAVES - 1} PAST THE BOSS` : st.clear ? 'ALL 20 WAVES HELD' : `REACHED WAVE ${st.wave} OF ${C.WAVES}`, VW / 2, 280, 20, COL.text, 'center');
    text(st.stats.kills + ' ENEMIES DESTROYED', VW / 2, 424, 14, MID, 'center');   // (K6: "n DOWN" was not read)
    text('SCORE ' + st.score, VW / 2, 340, 30, '#fff', 'center');
    if (st.stats.coinPts) text(`INCLUDES ${st.money} COINS LEFT x ${C.COIN_PTS} = ${st.stats.coinPts}`, VW / 2, 366, 14, COL.gold, 'center');   // M3 (S11-5): coins kept become score
    text(`BEST MULTIPLIER x${Math.floor(st.best)}     HIGH ${hi}`, VW / 2, 390, 14, COL.dim, 'center');
    if (fx.recNew) text(`${S.SHIPS[st.ship].name}'S BEST AT LEVEL ${st.level}`, VW / 2, 512, 14, COL.gold, 'center');   // G2
    if (fx.news) {   // (N2) the level this clear opened; (G3) the ships this run opened, each with the achievement that opened it
      const L = []; if (fx.news.level) L.push([fm('LEVEL {0} IS OPEN: {1}', st.level + 1, tr(C.LV_SAY[st.level + 1])), COL.minus]);
      const sh = fx.news.ships, k = Math.min(sh.length, 3 - L.length);
      sh.slice(0, k).forEach((id, q) => L.push([fm('NEW SHIP: {0} ({1})', S.SHIPS[IDX[id]].name, tr(U.BY[id].say)) + (q === k - 1 && sh.length > k ? fm('   AND {0} MORE', sh.length - k) : ''), COL.plus]));
      L.forEach(([t, col], q) => text(t, VW / 2, 446 + 20 * q, fitSize(t, 14, VW - 60), col, 'center'));
    }
    summaryUi();
    if (tEnd > 45) { const M = endMenu(), L = M.items, c = Math.min(curs[M.key], L.length - 1), w = L.length > 2 ? 250 : 300, x0 = VW / 2 - (L.length * w + (L.length - 1) * 12) / 2;   // (K2) the end screen's choices, as cards
      L.forEach((it, i) => { const x = x0 + i * (w + 12); card(x, 626, w, 36, i === c); hit(x, 626, w, 36, () => tapList(() => Math.min(curs[M.key], L.length - 1), (k) => { curs[M.key] = k; }, i, () => press('ok'))); text(it.label, x + w / 2, 645, 14, i === c ? '#ffffff' : COL.text, 'center'); });
      prompts([['moveX', 'CHOOSE'], ['ok', 'CONFIRM']], VW / 2, 682); }
    uiA = 1;
  }
  // F4: the run summary under the result: the build, damage by source, where the hull went, what became of the shards
  function summaryUi() {
    const fit = (parts, max) => { let line = ''; for (const q of parts) { const t = line ? line + '   ' + q : q; if (t.length > max) return line + '   ...'; line = t; } return line; };
    const rows = [];
    const ws = st.weapons.map(w => (S.WEAPONS[w.k] ? S.WEAPONS[w.k].name : w.k.toUpperCase()) + ' ' + TIERS[w.tier]);
    rows.push(['BUILD', fit(ws.concat(st.main ? [S.FAMS[st.main].name + ' ' + st.d.fam[st.main] + ' MAIN'] : []), 80)]);
    const dm = st.stats.dmg, all = Object.values(dm).reduce((a, b) => a + b, 0) || 1;
    rows.push(['DAMAGE', fit(Object.entries(dm).sort((a, b) => b[1] - a[1]).filter(([, v]) => v / all >= 0.02).map(([k, v]) => (S.WEAPONS[k] ? S.WEAPONS[k].name : k.toUpperCase()) + ' ' + Math.round(100 * v / all) + '%'), 80)]);
    const hb = Object.entries(fx.hitBy || {}).sort((a, b) => b[1] - a[1]);
    rows.push(['HULL LOST TO', hb.length ? fit(hb.map(([k, v]) => (NAMES[k] || k.toUpperCase()) + ' ' + v), 80) : 'NOTHING']);
    rows.push(['SHARDS', `TAKEN ${st.stats.got}   FADED ${st.stats.faded}   CARRIED OFF ${st.stats.stolen}`]);
    rows.forEach(([k, v], i) => { text(k, 300, 548 + 20 * i, 12, COL.dim, 'right'); text(v, 314, 548 + 20 * i, 12, COL.text); });
  }
  function soundOffMark(x, y) {   // a speaker with a cross: the sound has not started yet
    ui.push({ op: 'poly', pts: [x - 10, y - 4, x - 5, y - 4, x + 1, y - 10, x + 1, y + 10, x - 5, y + 4, x - 10, y + 4], col: COL.dim, a: 1 });
    for (const sgn of [1, -1]) ui.push({ op: 'poly', pts: [x + 6, y - 6 * sgn, x + 8, y - 8 * sgn, x + 18, y + 2 * sgn + 4 * sgn, x + 16, y + 8 * sgn], col: COL.minus, a: 1 });
  }
  // (title, 2026-11-24) the logo is cut, not printed: chasers stand in the letters' lines, the ship crosses under them,
  // its fire takes them left to right, each leaves a shard that fades as on the field, and the letters are the swath
  // it cut, drawn in the ship's own lines. Played each time the title is reached (after the wipe). Drawing only.
  const LOGO = (() => {
    const G = { S: [[4, 0, 1, 0, 0, 1, 0, 2, 1, 3, 3, 3, 4, 4, 4, 5, 3, 6, 0, 6]], W: [[0, 0, 1, 6, 2, 2.5, 3, 6, 4, 0]], A: [[0, 6, 2, 0, 4, 6], [0.67, 4, 3.33, 4]], T: [[0, 0, 4, 0], [2, 0, 2, 6]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]] };
    const U = 22, GAP = 30, LW = 4 * U, x0 = VW / 2 - (5 * LW + 4 * GAP) / 2, y0 = 132, segs = [], foes = [];
    [...'SWATH'].forEach((c, li) => { for (const q of G[c]) {
      for (let k = 0; k + 2 < q.length; k += 2) {
        const ax = x0 + li * (LW + GAP) + q[k] * U, ay = y0 + q[k + 1] * U, bx = x0 + li * (LW + GAP) + q[k + 2] * U, by = y0 + q[k + 3] * U, l = Math.hypot(bx - ax, by - ay);
        const n = Math.max(1, Math.round(l / 6)); for (let j = 0; j < n; j++) segs.push(ax + (bx - ax) * j / n, ay + (by - ay) * j / n, ax + (bx - ax) * (j + 1) / n, ay + (by - ay) * (j + 1) / n);
        const m = Math.max(1, Math.round(l / 18)); for (let j = 0; j <= m; j++) { const x = ax + (bx - ax) * j / m, y = ay + (by - ay) * j / m; if (!foes.some(f => Math.hypot(f.x - x, f.y - y) < 9)) foes.push({ x, y }); }
      } } });
    const SY = y0 + 6 * U + 70, SV = 5.2, LEAD = 46, shipX = (t) => -40 + SV * t;   // the ship's pass under the letters
    foes.forEach((f, i) => { f.tk = Math.ceil((f.x - LEAD + 40) / SV); f.ph = i * 2.39; });
    return { segs, foes, SY, shipX, cut: (t) => shipX(t) + LEAD, end: Math.ceil((VW + 80) / SV) };
  })();
  function logoUi() {
    const t = fx.titleAt === undefined ? 1e9 : fx.frame - fx.titleAt, L = LOGO, cut = L.cut(t), sx = L.shipX(t), sw = [], hot = [];
    for (let i = 0; i < L.segs.length; i += 4) { const mx = (L.segs[i] + L.segs[i + 2]) / 2; if (mx > cut) continue; for (let j = 0; j < 4; j++) sw.push(L.segs[i + j]); if (mx > cut - 90) for (let j = 0; j < 4; j++) hot.push(L.segs[i + j]); }
    if (sw.length) { ui.push({ op: 'segs', s: sw, col: COL.ship, lw: 16, a: 0.16 }); ui.push({ op: 'segs', s: sw, col: COL.ship, lw: 6, a: 1 }); }   // a wide faint swath under a bright line
    if (hot.length) ui.push({ op: 'segs', s: hot, col: '#ffffff', lw: 2.5, a: 0.75 });   // the edge just cut
    const fade = Math.max(0, Math.min(1, (t + 14) / 24));
    for (const f of L.foes) {
      const d = t - f.tk;
      if (d < 0) { const x = f.x + Math.sin(fx.frame * 0.05 + f.ph) * 2, y = f.y + Math.cos(fx.frame * 0.043 + f.ph) * 2, r = 7, c = Math.cos(f.ph), s2 = Math.sin(f.ph);   // a chaser, as on the field
        ui.push({ op: 'pline', pts: [x + c * r * 1.25, y + s2 * r * 1.25, x - c * r * 0.8 - s2 * r * 0.85, y - s2 * r * 0.8 + c * r * 0.85, x - c * r * 0.8 + s2 * r * 0.85, y - s2 * r * 0.8 - c * r * 0.85], col: COL.chaser, lw: 1.8, a: fade });
        if (d > -6 && sx > -20) ui.push({ op: 'pline', pts: [sx + 12, L.SY, f.x, f.y], close: false, col: COL.shot, lw: 2, a: 0.8 }); continue; }
      if (d < 12) ui.push({ op: 'ring', x: f.x, y: f.y, r: 4 + 18 * d / 12, col: COL.chaser, lw: 2, a: 1 - d / 12 });
      if (d < 210) gem(f.x, f.y, 6, 8, d < 150 ? 1 : 1 - (d - 150) / 60);   // its shard, gone in 3.5 s as on the field
    }
    if (sx > -40 && sx < VW + 40) ui.push({ op: 'ship', id: S.SHIPS[0].id, x: sx, y: L.SY, s: 1.6, rot: 0, col: COL.ship, a: 1 });
  }
  function titleUi() {
    ui.push({ op: 'lattice', w: VW, h: VH, a: 1 });
    logoUi();
    text('20 WAVES   /   MOVE ONLY   /   GATHER WHAT YOUR GUNS LEAVE', VW / 2, 400, 16, COL.text, 'center');
    { const M = titleMenu(), c = curs.title; M.items.forEach((it, i) => { const y = 444 + i * 46;   /* (three items since RECORDS: 46 a row, so HIGH clears them) */ card(VW / 2 - 130, y, 260, 40, i === c && !menus.length); hit(VW / 2 - 130, y, 260, 40, () => tapList(() => curs.title, (k) => { curs.title = k; }, i, () => press('ok'))); text(it.label, VW / 2, y + 21, 20, i === c ? '#ffffff' : COL.text, 'center'); }); }   // (K2)
    if (hi) text('HIGH ' + hi, VW / 2, 604, 14, COL.gold, 'center');
    if (!menus.length) prompts([['moveY', 'CHOOSE'], ['ok', 'CONFIRM']], VW / 2, 640);
    if (ac0() && !SFX.running && !opt.mute) { soundOffMark(VW - 90, 36); if (device === 'pad') text(tr('A KEY OR A CLICK STARTS THE SOUND'), VW - 114, 37, 12, COL.dim, 'right'); }
  }
  // ---- prompts (K3): the device in use, drawn in the game's own lines. Keys are caps with their name; the pad is drawn
  // as its shape with the button meant lit (a diamond of four face buttons, the bottom one to confirm, the right one to
  // go back; a small bar for start; a cross for the d-pad), so no maker's lettering is assumed.
  const KEYCAP = { ok: 'ENTER', back: 'ESC', pause: 'ESC', mute: 'M' };
  const ac0 = () => ATTRACT;   // (the sound mark is left out of test frames, where no sound runs)
  function cap(s, x, y) { const w = tw(s, 11) + 12; rect(x, y - 10, w, 20, '#0c1226'); box(x + 0.5, y - 9.5, w - 1, 19, COL.text, 1.2); text(s, x + w / 2, y + 1, 11, COL.text, 'center'); return w; }
  function dot(x, y, r, col) { const p = []; for (let i = 0; i < 8; i++) { const a = i * Q + Q / 2; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } ui.push({ op: 'poly', pts: p, col, a: 1 }); }
  function glyphOf(kind, x, y, dev) {
    if ((dev || device) === 'key') {
      if (kind === 'move') { const k = 13; for (const [dx, dy, r] of [[1, 0, -1.5708], [0, 1, 3.1416], [1, 1, 1.5708], [2, 1, 0]]) { const cx = x + dx * (k + 2) + k / 2, cy = y - 7 + dy * (k + 2) - k / 2 + 6;   // four arrow caps
          box(cx - k / 2 + 0.5, cy - k / 2 + 0.5, k - 1, k - 1, COL.text, 1); const c = Math.cos(r), s2 = Math.sin(r); ui.push({ op: 'poly', pts: [cx + c * 4, cy + s2 * 4, cx - c * 3 - s2 * 3, cy - s2 * 3 + c * 3, cx - c * 3 + s2 * 3, cy - s2 * 3 - c * 3], col: COL.text, a: 1 }); }
        return 3 * (k + 2); }
      if (kind === 'moveX' || kind === 'moveY') { const k = 13, rs = kind === 'moveX' ? [3.1416, 0] : [-1.5708, 1.5708];   // (K6) a menu on one axis shows that axis only: two caps in a row
        rs.forEach((r, i) => { const cx = x + i * (k + 2) + k / 2, cy = y; box(cx - k / 2 + 0.5, cy - k / 2 + 0.5, k - 1, k - 1, COL.text, 1); const c = Math.cos(r), s2 = Math.sin(r); ui.push({ op: 'poly', pts: [cx + c * 4, cy + s2 * 4, cx - c * 3 - s2 * 3, cy - s2 * 3 + c * 3, cx - c * 3 + s2 * 3, cy - s2 * 3 - c * 3], col: COL.text, a: 1 }); });
        return 2 * (k + 2); }
      return cap(kind === 'mute' ? keyName(opt.bind.mute) : KEYCAP[kind] || kind, x, y);
    }
    if (kind === 'move') { const c = x + 11; rect(c - 4, y - 11, 8, 22, COL.text); rect(c - 11, y - 4, 22, 8, COL.text); rect(c - 2, y - 2, 4, 4, '#0c1226'); return 22; }   // the d-pad
    if (kind === 'moveX' || kind === 'moveY') { const c = x + 11, h = kind === 'moveX';   // (K6) the d-pad with the arms in use lit, the others dim
      const V2 = () => rect(c - 4, y - 11, 8, 22, h ? COL.dim : '#ffffff'), H2 = () => rect(c - 11, y - 4, 22, 8, h ? '#ffffff' : COL.dim); if (h) { V2(); H2(); } else { H2(); V2(); } rect(c - 2, y - 2, 4, 4, '#0c1226'); return 22; }
    if (kind === 'pause') { if (opt.pbind.pause !== 9) return cap('PAD ' + padName(opt.pbind.pause), x, y); box(x + 0.5, y - 6.5, 21, 13, COL.text, 1.2); for (const dy of [-3, 0, 3]) rect(x + 6, y + dy - 0.6, 10, 1.3, COL.text); return 22; }   // start
    { const bi = opt.pbind[kind]; if (bi > 3) return cap('PAD ' + padName(bi), x, y);   // (I5) a binding off the face buttons is named
      [[x + 23, y, 1], [x + 13, y + 8.5, 0], [x + 3, y, 2], [x + 13, y - 8.5, 3]].forEach(([bx, by, i]) => { const on = bi === i; dot(bx, by, on ? 5.5 : 3.4, on ? '#ffffff' : COL.dim); }); }   // right, bottom, left, top (an outside reader found them small)
    return 28;
  }
  // a row of [action, words] pairs, centred on cx (or ending at cx with align 'right')
  function prompts(list, cx, y, align) {
    list = list.map(([k, s2]) => [k, LG.p(s2)]);   // (2026-11-24) the words, in the language
    if (device === 'touch') {   // (I3) on touch the prompts are the buttons: each word in a frame, tapped to act; directions are the elements themselves
      const L = list.filter(([k]) => !k.startsWith('move')), ws = L.map(([, s2]) => tw(s2, 13) + 28), gap = 16, total = ws.reduce((a, b) => a + b, 0) + gap * Math.max(0, L.length - 1);
      let x = align === 'right' ? cx - total : cx - total / 2;
      L.forEach(([k, s2], i) => { rect(x, y - 15, ws[i], 30, '#0c1226'); box(x + 0.5, y - 14.5, ws[i] - 1, 29, COL.text, 1.2); text(s2, x + ws[i] / 2, y + 1, 13, COL.text, 'center'); hit(x, y - 15, ws[i], 30, () => press(k)); x += ws[i] + gap; });
      return;
    }
    const sz = 13, gap = 26, ws = list.map(([k, s]) => { const save = ui.length, w = glyphOf(k, 0, -999); ui.length = save; return w + 8 + tw(s, sz); });
    const total = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
    let x = align === 'right' ? cx - total : cx - total / 2;
    list.forEach(([k, s], i) => { const w = glyphOf(k, x, y); text(s, x + w + 8, y + 1, sz, COL.dim); x += ws[i] + gap; });
  }
  // a menu: cards one under another, the cursor's in white (the ship tiles' grammar); an item may carry a value or pips
  function menuList(L, c, x, y, w, h, m) {
    L.forEach((it, i) => {
      const yy = y + i * (h + 8), on = i === c;
      card(x, yy, w, h, on);
      if (m) hit(x, yy, w, h, () => tapList(() => m.c, (k) => { m.c = k; if (curs[m.kind] !== undefined) curs[m.kind] = k; }, i, () => menuPress(m, 'ok'), it.pips !== undefined || (it.side && !it.ok) ? () => menuPress(m, tapPt.x > x + w / 2 ? 'r' : 'l') : null));   // (I3)
      text(it.label, x + 18, yy + h / 2 + 1, 16, on ? '#ffffff' : COL.text);
      if (it.pips !== undefined) { for (let k = 0; k < 10; k++) rect(x + w - 196 + k * 17, yy + h / 2 - 7, 12, 14, k < it.pips ? (on ? COL.gold : '#b08a1c') : '#1b2440'); if (on) { text('<', x + w - 212, yy + h / 2 + 1, 16, COL.dim, 'center'); text('>', x + w - 12, yy + h / 2 + 1, 16, COL.dim, 'center'); } }
      else if (it.val !== undefined) { text(it.val, x + w - 110, yy + h / 2 + 1, fitSize(it.val, 16, 200), it.val === 'OFF' ? COL.dim : COL.gold, 'center'); if (on && it.side) { text('<', x + w - 170, yy + h / 2 + 1, 16, COL.dim, 'center'); text('>', x + w - 50, yy + h / 2 + 1, 16, COL.dim, 'center'); } }
    });
  }
  function overlayUi() {
    const m = menus[menus.length - 1];
    hits = [];   // (I3) nothing under a menu can be tapped
    rect(0, 0, VW, VH, '#03040a', mode === 'title' ? 0.5 : 0.82);
    if (m.kind === 'pause') {
      text('PAUSED', VW / 2, 190, 44, COL.ship, 'center');
      text(st.phase === 'wave' ? `WAVE ${st.wave}` + (st.level ? `  LEVEL ${st.level}` : '') + `   SCORE ${st.score}` : `SHOP BEFORE WAVE ${st.wave + 1}`, VW / 2, 232, 14, COL.dim, 'center');
      menuList(itemsOf(m), m.c, VW / 2 - 200, 270, 400, 44, m);
      prompts([['moveY', 'CHOOSE'], ['ok', 'CONFIRM'], ['back', 'RESUME']], VW / 2, 640);
    } else if (m.kind === 'confirm') {
      text(m.q, VW / 2, 280, 32, COL.minus, 'center');
      { const t = tr(m.sub || 'THE RUN SO FAR IS KEPT AS IT ENDED'); text(t, VW / 2, 316, fitSize(t, 13, VW - 80), COL.dim, 'center'); }
      itemsOf(m).forEach((it, i) => { const x = VW / 2 - 170 + i * 180; card(x, 350, 160, 44, i === m.c); hit(x, 350, 160, 44, () => tapList(() => m.c, (k) => { m.c = k; }, i, () => menuPress(m, 'ok'))); text(it.label, x + 80, 373, 16, i === m.c ? '#ffffff' : COL.text, 'center'); });
      prompts([['moveX', 'CHOOSE'], ['ok', 'CONFIRM'], ['back', 'NO']], VW / 2, 640);
    } else if (m.kind === 'options') {
      text('OPTIONS', VW / 2, 120, 32, COL.ship, 'center');
      menuList(itemsOf(m), m.c, VW / 2 - 260, 150, 520, 38, m);   // (ten rows since LANGUAGE: 46 a row)
      if (fx.fullNo !== undefined && fx.frame - fx.fullNo < 180) text(tr('THE BROWSER REFUSED FULL SCREEN: PRESS CONFIRM ON THE KEYBOARD'), VW / 2, 620, 13, COL.minus, 'center');
      prompts([['move', 'CHOOSE / CHANGE'], ['ok', 'CONFIRM'], ['back', 'BACK']], VW / 2, 640);
    } else if (m.kind === 'records') {   // (N2, G2, U1) per ship: open or not, the highest level cleared, the best wave; the marks
      text('RECORDS', VW / 2, 78, 32, COL.ship, 'center');
      const N = S.SHIPS.length, open = shipsN(), COLS = 3, PER = Math.ceil(N / COLS), CW = 290, X0 = (VW - COLS * CW) / 2;
      text(`SHIPS OPEN ${open} OF ${N}`, VW / 2, 108, 14, COL.text, 'center');
      S.SHIPS.forEach((sh, i) => {
        const x = X0 + Math.floor(i / PER) * CW, y = 136 + (i % PER) * 24, shut = !isOpen(i);
        let top = -1, best = 0; for (let l = 0; l <= C.LEVELS; l++) { const r = recOf(i, l); if (r) { if (r.c) top = l; best = Math.max(best, r.w); } }
        text(sh.name, x + 8, y, 13, shut ? '#2a3350' : '#fff');
        text(shut ? 'NOT YET OPEN' : top >= 0 ? 'CLEARED LEVEL ' + top : best ? 'BEST WAVE ' + Math.min(best, C.WAVES) : '-', x + 112, y, 12, shut ? '#2a3350' : top >= 0 ? COL.gold : COL.dim);
      });
      menuList(itemsOf(m), m.c, VW / 2 - 120, 560, 240, 40, m); prompts([['back', 'BACK']], VW / 2, 640);
    } else if (m.kind === 'save' || m.kind === 'import') {   // (T2)
      const k = SV.sum(save.save);
      text(m.kind === 'save' ? 'SAVE' : 'IMPORT A SAVE', VW / 2, 120, 32, COL.ship, 'center');
      text(`${k.opened} LEVEL${k.opened === 1 ? '' : 'S'} OPEN   ${k.kept} RECORD${k.kept === 1 ? '' : 'S'} OVER ${k.ships} SHIP${k.ships === 1 ? '' : 'S'}   ${k.clears} CLEAR${k.clears === 1 ? '' : 'S'}   HIGH ${k.hi}`, VW / 2, 160, 14, COL.text, 'center');
      text(tr(save.slot === 'play' ? 'KEPT IN THIS BROWSER FOR THE PLAY BUILDS' : 'KEPT IN THIS BROWSER'), VW / 2, 184, 12, COL.dim, 'center');
      if (!save.writable) text(save.from === 'refused' ? 'THE SAVE HERE IS ' + save.note + ': NOTHING IS WRITTEN OVER IT' : tr('THIS BROWSER KEEPS NOTHING: RECORDS LAST UNTIL THE PAGE CLOSES'), VW / 2, 206, 13, COL.minus, 'center');
      if (m.kind === 'save') { menuList(itemsOf(m), m.c, VW / 2 - 220, 240, 440, 44, m); prompts([['moveY', 'CHOOSE'], ['ok', 'CONFIRM'], ['back', 'BACK']], VW / 2, 640); }
      else {
        text(tr('DROP A SAVE FILE ON THIS WINDOW'), VW / 2, 300, 20, '#ffffff', 'center');
        text(tr('OR PASTE ITS TEXT (CTRL+V)'), VW / 2, 332, 16, COL.text, 'center');
        if (m.err) text(m.err, VW / 2, 380, 16, COL.minus, 'center');
        menuList(itemsOf(m), m.c, VW / 2 - 120, 430, 240, 44, m); prompts([['back', 'BACK']], VW / 2, 640);
      }
      if (fx.saveNote && fx.frame - fx.saveNote.at < 240) text(fx.saveNote.s, VW / 2, 600, 13, COL.gold, 'center');
    } else if (m.kind === 'remap') {   // (I5)
      text('CHANGE CONTROLS', VW / 2, 98, 32, COL.ship, 'center');
      text(tr('ARROWS, ENTER, SPACE, ESC AND BACKSPACE ALWAYS WORK; N IS THE RECORDING KEY'), VW / 2, 128, 12, COL.dim, 'center');
      menuList(itemsOf(m), m.c, VW / 2 - 280, 146, 560, 34, m);
      if (m.listen) prompts([['back', 'CANCEL']], VW / 2, 640); else prompts([['moveY', 'CHOOSE'], ['ok', 'CHANGE'], ['back', 'BACK']], VW / 2, 640);
    } else if (m.kind === 'controls') {
      text('CONTROLS', VW / 2, 120, 32, COL.ship, 'center');
      text(tr('KEYBOARD'), 520, 172, 13, COL.dim, 'center'); text(tr('PAD'), 760, 172, 13, COL.dim, 'center');
      const B = opt.bind, rows = [['MOVE', 'move', [[B.u, B.l, B.d, B.r].map(keyName).join('')], 'STICK OR'], ['CONFIRM', 'ok', ['SPACE', keyName(B.ok)]], ['BACK', 'back', ['BACKSPACE', keyName(B.back)]], ['PAUSE', 'pause', [keyName(B.pause)]], ['SOUND ON / OFF', 'mute', []]];   // (I5) as bound
      rows.forEach(([name, k, more, padPre], i) => {
        const y = 214 + i * 50; text(tr(name), 200, y, 16, COL.text);
        let x = 420; x += glyphOf(k, x, y, 'key') + 8; for (const s of more) { text('/', x + 2, y + 1, 12, COL.dim); x += 14; x += cap(s, x, y) + 6; }
        if (k === 'mute') text('-', 760, y + 1, 14, COL.dim, 'center');
        else { let px = 735; if (padPre) { text(tr(padPre), px - 8, y + 1, 12, COL.dim, 'right'); } glyphOf(k, px, y, 'pad'); }
      });
      text(tr('IN A WAVE, ESC PAUSES; EVERYWHERE ELSE IT GOES BACK'), VW / 2, 480, 13, COL.dim, 'center');
      text(tr('TOUCH: DRAG ANYWHERE TO FLY; TAP TO CHOOSE, TAP AGAIN TO CONFIRM'), VW / 2, 502, 13, COL.dim, 'center');   // (I3)
      menuList(itemsOf(m), m.c, VW / 2 - 170, 530, 340, 40, m);
      prompts([['ok', 'CONFIRM'], ['back', 'BACK']], VW / 2, 640);
    }
  }
  function show(arena) { lastFrame = { arena, ui }; mark('describe'); view.draw(lastFrame); }
  function draw() {
    ui = []; hits = [];
    if (mode === 'title' || !st) { if (menus.length) { ui.push({ op: 'lattice', w: VW, h: VH, a: 1 }); overlayUi(); } else titleUi(); wipeUi(); return show(null); }   // (a menu from the title stands alone on the lattice)
    if (st.phase === 'wave' && dmgMark.wave !== st.wave) dmgMark = { wave: st.wave, at: Object.assign({}, st.stats.dmg) };
    const arena = arenaFrame(); hudUi();
    if (mode === 'attract') demoUi(); else if (mode === 'end') endUi(); else if (st.phase === 'ship') shipUi(); else if (st.phase === 'shop') shopUi();
    if (mode === 'play') toastUi();
    if (menus.length) overlayUi();
    wipeUi();
    show(arena);
  }
  // the frame as JSON (for the readability audit and for comparing renderers): packed lists opened out, particles counted
  function frameJson() {
    if (!lastFrame) return null;
    const open = (P, names) => { const out = []; for (let i = 0; i < P.n; i++) { const o = {}; names.forEach((k, j) => { o[k] = +P.a[i * P.w + j].toFixed(2); }); out.push(o); } return out; };
    const A = lastFrame.arena, five = ['x', 'y', 'fx', 'fy', 'r'];
    return JSON.parse(JSON.stringify({ ui: lastFrame.ui, arena: A && Object.assign({}, A, { shards: open(A.shards, ['x', 'y', 'a']), bullets: open(A.bullets, ['x', 'y', 'vx', 'vy', 'lance']),
      fodder: { n: open(A.fodder.n, five), d: open(A.fodder.d, five), h: open(A.fodder.h, five) }, parts: A.parts.length }) }));
  }

  // ---- ?perf=1: frame time in the three heaviest scenes (backlog H1). A development tool: it plays no recorded run,
  // keeps the hull full so the scene lasts, and writes no best score.
  function mark(name) { if (!PERF || !PERF.sec) return; const t = performance.now(); PERF.sec[name] = (PERF.sec[name] || 0) + t - PERF.t0; PERF.t0 = t; }
  const wig = (i) => ({ x: i % 260 < 130 ? 1 : -1, y: i % 180 < 90 ? 1 : -1 });
  function perfSetup(wave, weapons, items, pre) {
    start(); run(1, () => ({ act: { i: 0 } }));
    st.weapons = weapons.map(([k, tier]) => ({ k, tier, cd: 0, a: 0 })); Object.assign(st.items, items); S.derive(st);
    st.p.hp = 1e6; st.mult = 300; S.startWave(st, wave);
    for (let i = 0, n = pre(); i < n; i++) { S.step(st, wig(i)); st.p.hp = 1e6; for (const e of st.events) react(e); age(); }
  }
  // builds chosen by trying them under Node: a hull that cannot break buries a weak ship in thousands of enemies, which no run reaches
  // (s11: the bell's old build, PULSE and POST, had fallen behind the waves and held 4,900 at the bell; the rules then
  // took 50 to 300 ms a tick and the screen stood still. Both wave-19 scenes now use the build that holds about 900)
  const LATE_W = [['pulse', 5], ['scatter', 5], ['lance', 5], ['mortar', 5]], LATE = { caliber: 8, over: 10, pierce: 2, magnet: 1, split: 1 };
  const PERF_SCENES = [
    { name: 'wave19', ticks: 600, setup: () => perfSetup(19, LATE_W, LATE, () => Math.floor(st.wlen * 0.55)) },
    { name: 'bell', ticks: 260, setup: () => perfSetup(19, LATE_W, LATE, () => st.wlen - 150) },
    { name: 'boss', ticks: 600, setup: () => perfSetup(20, [['pulse', 3], ['scatter', 2]], { caliber: 3 }, () => 1500) },
  ];
  function perfStat(a) { const s = a.slice().sort((x, y) => x - y), n = s.length || 1; return { mean: s.reduce((x, y) => x + y, 0) / n, mid: s[n >> 1] || 0, p95: s[Math.floor(n * 0.95)] || 0, max: s[n - 1] || 0 }; }
  function perfLoop(t) {
    const P = PERF;
    if (P.i >= PERF_SCENES.length) return perfReport();
    const sc = PERF_SCENES[P.i];
    if (!P.run) {
      sc.setup(); P.run = { n: 0, f: 0, dt: [], rules: [], draw: [], sec: {}, peak: { enemies: 0, bullets: 0, shards: 0, particles: 0, rings: 0 }, left: 0 };
      prev = t; acc = 0; draw(); return requestAnimationFrame(perfLoop);
    }
    const R = P.run, dt = t - prev; prev = t; acc += Math.min(100, dt);
    const a = performance.now();
    while (acc >= 1000 / 60 && R.n < sc.ticks && mode === 'play') {
      tick(wig(R.n)); st.p.hp = 1e6; age(); R.n++; acc -= 1000 / 60;
      for (const e of st.events) if (e.type === 'sweep') R.left = e.left;
      const k = R.peak; k.enemies = Math.max(k.enemies, st.enemies.length); k.bullets = Math.max(k.bullets, st.bullets.length); k.shards = Math.max(k.shards, st.shards.length); k.particles = Math.max(k.particles, fx.parts.length); k.rings = Math.max(k.rings, fx.rings.length);
    }
    const b = performance.now();
    if (++R.f > 3) P.sec = R.sec;                    // the first frames after a scene is built are not counted
    P.t0 = b; draw(); const c = performance.now(); P.sec = null;
    if (R.f > 3) { R.dt.push(dt); R.rules.push(b - a); R.draw.push(c - b); }
    if (R.n >= sc.ticks || mode !== 'play') {
      const dts = perfStat(R.dt), n = R.dt.length || 1;
      P.out.push({ scene: sc.name, frames: R.dt.length, interval: dts, late: R.dt.filter(x => x > dts.mid * 1.5).length, rules: perfStat(R.rules), draw: perfStat(R.draw),
        sections: Object.entries(R.sec).map(([k, v]) => [k, v / n]).sort((x, y) => y[1] - x[1]), peak: R.peak, left: R.left });
      P.run = null; P.i++;
    }
    requestAnimationFrame(perfLoop);
  }
  function perfLines() {
    const f = (x) => x.toFixed(2);
    return PERF.out.map(o => `PERF v1 build=${BUILD} renderer=${view.name} scene=${o.scene} frames=${o.frames} interval=${f(o.interval.mean)}/${f(o.interval.p95)}/${f(o.interval.max)} late=${o.late} rules=${f(o.rules.mean)}/${f(o.rules.p95)}/${f(o.rules.max)} draw=${f(o.draw.mean)}/${f(o.draw.p95)}/${f(o.draw.max)}`
      + ` peak=${Object.entries(o.peak).map(([k, v]) => k + ':' + v).join(',')}${o.left ? ' swept=' + o.left : ''} sections=${o.sections.map(([k, v]) => k + ':' + f(v)).join(',')}`)
      .concat(`PERF v1 screen=${cv.clientWidth}x${cv.clientHeight} dpr=${devicePixelRatio} agent=${navigator.userAgent}`);
  }
  function perfReport() {
    const P = PERF, f = (x) => x.toFixed(1).padStart(6);
    P.done = true; mode = 'title'; st = null;
    for (const l of perfLines()) console.log(l);
    ui = [];
    text('FRAME TIME, MILLISECONDS   (MEAN / 95% / WORST)', 40, 40, 18, COL.text); text('build ' + BUILD, 920, 40, 12, COL.dim, 'right');
    P.out.forEach((o, i) => {
      const y = 90 + i * 180;
      text(o.scene.toUpperCase(), 40, y, 22, COL.gold); text(`${o.frames} FRAMES   ${o.late} LATE`, 200, y, 14, o.late ? COL.minus : COL.dim);
      text(`${o.peak.enemies} ENEMIES  ${o.peak.bullets} BULLETS  ${o.peak.shards} SHARDS  ${o.peak.particles} PARTICLES` + (o.left ? `  ${o.left} SWEPT` : ''), 920, y, 12, COL.dim, 'right');
      [['FRAME TO FRAME', o.interval], ['RULES', o.rules], ['DRAWING', o.draw]].forEach(([n, s], j) => { text(n, 40, y + 32 + j * 24, 14, COL.dim); text(f(s.mean) + f(s.p95) + f(s.max), 200, y + 32 + j * 24, 16, COL.text); });
      text('DRAWING BY PART (MEAN)', 480, y + 32, 12, COL.dim);
      o.sections.slice(0, 8).forEach(([k, v], j) => text(k.toUpperCase().padEnd(10) + v.toFixed(2).padStart(6), 480 + (j >> 2) * 220, y + 54 + (j & 3) * 19, 14, j ? COL.text : COL.minus));
    });
    text(P.copied ? 'COPIED. PASTE IT INTO THE CHAT.' : 'C: COPY THE FIGURES   (ALSO IN THE CONSOLE)', VW / 2, 660, 16, P.copied ? COL.gold : COL.text, 'center');
    show(null);
  }
  function perfPrompt() {
    ui = [];
    text('FRAME TIME TEST', VW / 2, 260, 40, COL.ship, 'center');
    text('THREE SCENES, ABOUT 25 SECONDS. THE GAME PLAYS ITSELF.', VW / 2, 330, 16, COL.text, 'center');
    text('KEEP THIS TAB IN FRONT AND AT THE SIZE YOU PLAY AT.', VW / 2, 358, 16, COL.text, 'center');
    text('ENTER', VW / 2, 440, 20, '#fff', 'center');
    show(null);
  }
  function perfKey(e) {
    const P = PERF;
    if (!P.on && OK.includes(e.code)) { P.on = true; SFX.init(); requestAnimationFrame(perfLoop); }
    else if (P.done && e.code === 'KeyC') {
      const s = perfLines().join('\n'), ok = () => { P.copied = true; perfReport(); };
      try { navigator.clipboard.writeText(s).then(ok, () => { }); } catch (err) { /* the console has them */ }
    }
  }

  // ---- loop: fixed 60 Hz rules, drawn every frame. Input is read on the same clock; paused ticks are not rules steps (I4)
  function frameStep(stops) {
    pollInput();
    if (mode === 'attract') { fx.frame++; SFX.music(musicState()); if (stops && fx.stop > 0) fx.stop--; else { fx.stop = 0; demoStep(); } age(); return; }
    if (mode === 'title') { if (!fx.onTitle) { fx.onTitle = true; fx.titleAt = fx.frame + 14; } } else fx.onTitle = false;   // (title) the logo's pass starts once the wipe has gone by
    if (mode === 'title' && !menus.length && ATTRACT && !PERF) { if (++fx.idle > 60) prepDemo(); if (fx.idle > 600 && demo && demo.ready) startDemo(); } else fx.idle = 0;
    if (paused()) { fx.frame++; SFX.music(musicState()); return; }
    if (stops && fx.stop > 0 && mode === 'play') { fx.stop--; fx.frame++; SFX.music(musicState()); age(); }
    else if (stops && fx.slow > 0 && mode === 'play' && (fx.slow-- & 1)) { fx.frame++; SFX.music(musicState()); age(); }   // (M2) half speed: every other frame takes no rules step
    else { fx.stop = 0; tick(); age(); }
  }
  let prev = 0, acc = 0;
  function loop(t) {
    acc += Math.min(100, t - prev); prev = t;
    // a hit stops the rules for a moment (fx.stop): effects go on, so what hit you can be read
    while (acc >= 1000 / 60) { frameStep(true); acc -= 1000 / 60; }
    watchScreen(); draw();
    requestAnimationFrame(loop);
  }
  if (PERF) perfPrompt(); else if (q.get('manual') !== '1') requestAnimationFrame((t) => { prev = t; loop(t); }); else draw();

  // ---- test hooks
  function scene(fn) { return () => { start(); fn(); draw(); }; }
  function run(n, f) { for (let i = 0; i < n; i++) { S.step(st, f ? f(i) : {}); for (const e of st.events) react(e); age(); } }
  function famScene(weapons, items, wave) {
    run(1, () => ({ act: { i: 0 } })); st.weapons = weapons.map(([k, tier]) => ({ k, tier, cd: 0, a: 0 })); Object.assign(st.items, items); S.derive(st);
    st.p.hp = 40; st.d.maxhp = 40; st.mult = 400; S.startWave(st, wave); run(700, (i) => { st.mult = Math.max(st.mult, 300); return { x: i % 260 < 130 ? 1 : -1, y: i % 180 < 90 ? 1 : -1 }; }); st.p.inv = 0;
  }
  window.__test = {
    save: () => JSON.parse(JSON.stringify({ save: save.save, slot: save.slot, key: save.key, from: save.from, writable: save.writable, note: save.note || null, opened: lvOf(0), ships: shipsN(), hi })), exported: () => fx.lastExport || null, toasts: () => (fx.toasts || []).map(q => q.id), menuItems: () => menus.length ? itemsOf(menus[menus.length - 1]).map(i => i.label) : [], importText: (t) => importText(t),   // (T2)
    // a saved state, then the recorded inputs played through the page's own step (effects build up as in play): frames for outside readers
    replay(json, inputs) { start(); const v = JSON.parse(json); for (const k of Object.keys(st)) delete st[k]; Object.assign(st, v); mode = 'play'; run(inputs.length, (i) => inputs[i]); draw(); },
    // F6: the frame just drawn as the screen-readability manifest wants it: every text and filled rectangle of the UI
    // layer, in canvas pixels, in draw order (from the same list the renderer draws; opaque = drawn at 0.9 or more)
    uiElements() {
      if (!lastFrame) return null; const cv = document.getElementById('screen'), k = cv.width / VW, ky = cv.height / VH;
      const m = document.createElement('canvas').getContext('2d'), rgb = (c) => { if (!c || c[0] !== '#') return undefined; const h = c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
      const els = [];
      // (K6) each text's background: the panels drawn under it, laid over the field's dark in order (glare not counted)
      const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), under = (x, y, z) => { let bg = rgb(COL.bg); lastFrame.ui.forEach((r, i) => { if (i < z && r.op === 'rect' && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && rgb(r.col)) bg = mix(bg, rgb(r.col), Math.min(1, r.a)); }); return bg; };
      lastFrame.ui.forEach((o, z) => {
        if (o.op === 'text' && o.s && o.a > 0.2) { m.font = `bold ${o.size}px ${V.FONT}`; const w = m.measureText(String(o.s)).width, x = o.align === 'center' ? o.x - w / 2 : o.align === 'right' ? o.x - w : o.x;
          els.push({ id: 'text:' + String(o.s).slice(0, 40) + '@' + Math.round(o.x) + ',' + Math.round(o.y), kind: 'text', rect: [x * k, (o.y - o.size * 0.5) * ky, w * k, o.size * ky], glyphH: o.size * 0.72 * ky, fg: rgb(o.col), bg: under(x + w / 2, o.y, z), z }); }
        else if (o.op === 'rect' && o.w * o.h > 400) els.push({ id: 'panel:' + Math.round(o.x) + ',' + Math.round(o.y) + ',' + Math.round(o.w) + 'x' + Math.round(o.h), kind: 'panel', rect: [o.x * k, o.y * ky, o.w * k, o.h * ky], opaque: o.a >= 0.9, z });
      });
      // (K6) the field's own text: banners and notes, drawn by the renderer under the UI layer (z -1)
      const A = lastFrame.arena, put = (str, x, y, size, col, ms) => { m.font = `bold ${size}px ${V.FONT}`; const w = m.measureText(str).width; els.push({ id: 'field:' + str.slice(0, 40) + '@' + Math.round(x) + ',' + Math.round(y), kind: 'text', rect: [(x - w / 2) * k, (y - size * 0.5) * ky, w * k, size * ky], glyphH: size * 0.72 * ky, fg: rgb(col), bg: rgb(COL.bg), visibleMs: Math.round(ms), chars: str.length, z: -1 }); };
      // how long each stays readable (alpha over 0.2), from its life and its rate: a banner 0.011 a frame, readable above 0.094; a note its own rate, above 0.067
      if (A && A.banner && A.banner.a > 0.2 && fx.banner) { const b = A.banner, ms = (bannerLife(fx.banner) - 0.094) / 0.011 * 16.67; put(b.text, A.w / 2, OY + 150, b.size || 44, COL.text, ms); if (b.sub) put(b.sub, A.w / 2, OY + 196, 18, COL.text, ms); if (b.sub2) put(b.sub2, A.w / 2, OY + 224, 18, b.c2 ? COL[b.c2] : COL.gold, ms); }
      if (A) (A.notes || []).forEach((n, i) => { const q = fx.notes[i]; if (n.a > 0.2 && q) put(n.text, n.x, OY + n.y, n.size, n.col, (1 - 0.067) / (q.k || 0.014) * 16.67); });
      return { elements: els };
    },
    more(inputs) { run(inputs.length, (i) => inputs[i]); draw(); },
    get perf() { return PERF && PERF.done ? { out: PERF.out, lines: perfLines() } : null; },
    // one of the frame-time scenes, run at once without drawing each tick (the sound-level test listens to it)
    perfScene(name, ticks) { const sc = PERF_SCENES.find(x => x.name === name); sc.setup(); const t0 = st.t; for (let i = 0; i < (ticks || sc.ticks) && mode === 'play'; i++) { tick(wig(i)); st.p.hp = 1e6; age(); } draw(); return { t0, t1: st.t }; },
    frame() { const f = frameJson(); if (f) f.elements = this.uiElements().elements; return f; },   // (F6: with the manifest elements for tools/shots.mjs)
    get renderer() { return view.name; }, get music() { return musicState(); }, get quiet() { return SFX.quiet; }, get wipe() { return fx.wipeAt === undefined ? -1 : fx.frame - fx.wipeAt; },
    get state() { return st; }, get mode() { return mode; }, get last() { return lastLine; },
    get hits() { return hits.map(h => ({ x: h.x, y: h.y, w: h.w, h: h.h })); }, get touch() { return { x: touch.x, y: touch.y, on: touch.id !== null, goal: !!tapGoal }; }, get menuTop() { const m = menus[menus.length - 1]; return m ? { kind: m.kind, c: m.c, listen: m.listen || null } : null; },
    odTint(v) { fx.odT = v; draw(); },   // (V2, a reader's pair) the lattice's overdrive amber set by hand, drawing only
    tickWith(input) { tick(input); },   // (s24) a recorded input through the live loop's own step (toasts, unlocks, effects)
    start, advance(n) { for (let i = 0; i < n; i++) frameStep(false); draw(); },
    get paused() { return paused(); }, get menus() { return menus.map(m => m.kind); }, get device() { return device; }, get pad() { return { on: pad.on, x: pad.x, y: pad.y, sec: pad.sec }; }, get opt() { return Object.assign({}, opt); },
    scenes: {
      title: () => { mode = 'title'; draw(); },
      // (F4) an attract run: played on ahead to its wave, then 15 s of it (fx.frame moves so effects age as in play)
      attract: () => { if (mode === 'attract') endDemo(); mode = 'title'; demo = null; while (!(demo && demo.ready)) prepDemo(); startDemo(); for (let i = 0; i < 900 && mode === 'attract'; i++) { fx.frame++; demoStep(); age(); } draw(); },
      ship: scene(() => { }),
      // (K6) the field's text in the manifest: a modifier wave's banner, and notes stacked by the ship
      banner: scene(() => { run(1, () => ({ act: { i: 0 } })); run(30); react({ type: 'wave', n: 9, mod: 'iron+stampede' }); }),
      notes: scene(() => { run(1, () => ({ act: { i: 0 } })); run(60); note('OVERDRIVE', COL.gold); note('+1 HULL', COL.plus); note('3 SHARDS CARRIED OFF', COL.minus); note('DART', COL.dart, st.p.x + 60, st.p.y - 20); note('CHARGER', COL.charger, st.p.x - 70, st.p.y + 30); }),
      wave1: scene(() => { run(1, () => ({ ok: 1 })); run(420, (i) => ({ x: i % 240 < 120 ? 1 : -1 })); }),
      wave9: scene(() => { run(1, () => ({ act: { i: 0 } })); st.weapons[0].tier = 2; st.weapons.push({ k: 'blades', tier: 2, cd: 0, a: 0 }, { k: 'mortar', tier: 1, cd: 0, a: 0 }, { k: 'mine', tier: 1, cd: 0, a: 0 }); st.items.caliber = 2; S.derive(st); st.p.hp = 20; st.d.maxhp = 20; S.startWave(st, 9); run(560, (i) => ({ x: i % 300 < 150 ? 1 : -1, y: i % 200 < 100 ? 1 : -1 })); st.p.inv = 0; }),

      shop: scene(() => { run(1, () => ({ act: { i: 1 } })); st.money = 260; st.items.magnet = 1; st.items.pierce = 1; st.items.over = 2; S.derive(st); st.p.hp = 5; st.wave = 6; S.openShop(st); st.shop.offers[1].locked = true; }),
      boss: scene(() => { run(1, () => ({ act: { i: 2 } })); st.items.caliber = 2; S.derive(st); st.p.hp = 30; st.d.maxhp = 30; S.startWave(st, 20); run(520, (i) => ({ x: i % 300 < 150 ? 1 : -1 })); st.p.hp = 6; st.d.maxhp = 6; }),
      wave16: scene(() => { run(1, () => ({ act: { i: 0 } })); st.weapons = [{ k: 'pulse', tier: 3, cd: 0, a: 0 }, { k: 'scatter', tier: 2, cd: 0, a: 0 }, { k: 'lance', tier: 2, cd: 0, a: 0 }, { k: 'mortar', tier: 2, cd: 0, a: 0 }]; st.items.caliber = 5; st.items.over = 5; st.items.pierce = 2; S.derive(st); st.p.hp = 40; st.d.maxhp = 40; st.mult = 400; S.startWave(st, 16); run(900, (i) => ({ x: i % 260 < 130 ? 1 : -1, y: i % 180 < 90 ? 1 : -1 })); st.p.inv = 0; }),
      bell: scene(() => { run(1, () => ({ act: { i: 0 } })); st.weapons[0].tier = 4; st.items.caliber = 4; st.items.over = 3; S.derive(st); st.p.hp = 40; st.d.maxhp = 40; S.startWave(st, 12); run(st.wlen - 2, (i) => ({ x: i % 260 < 130 ? 1 : -1, y: i % 180 < 90 ? 1 : -1 })); st.p.hp = 40; fx.parts.length = 0; run(8); }),
      wave13: scene(() => { run(1, () => ({ act: { i: 0 } })); st.weapons = [{ k: 'pulse', tier: 3, cd: 0, a: 0 }, { k: 'post', tier: 2, cd: 0, a: 0 }, { k: 'mortar', tier: 2, cd: 0, a: 0 }]; st.items.caliber = 3; st.items.over = 3; st.items.homing = 1; S.derive(st); st.p.hp = 40; st.d.maxhp = 40; S.startWave(st, 13); run(1100, (i) => ({ x: i % 260 < 130 ? 1 : -1, y: i % 180 < 90 ? 1 : -1 })); st.p.inv = 0; }),
      // the build layer: a shop with a MAIN family, and one wave for each family's effects
      shopBuild: scene(() => { run(1, () => ({ act: { i: 0 } })); st.weapons = [{ k: 'pulse', tier: 2, cd: 0, a: 0 }, { k: 'mortar', tier: 2, cd: 0, a: 0 }, { k: 'mine', tier: 1, cd: 0, a: 0 }]; st.items.caliber = 2; st.items.payload = 1; st.items.over = 1; st.items.magnet = 1; S.derive(st); st.money = 640; st.p.hp = 7; st.wave = 8; S.openShop(st); }),
      famField: scene(() => famScene([['pulse', 2], ['post', 3], ['mine', 2]], { plate: 1, depot: 1, snare: 1, mend: 1 }, 10)),
      famEdge: scene(() => { famScene([['blades', 3], ['scatter', 2]], { thrust: 2, choke: 1, glass: 1, reactive: 1 }, 10); st.glassN = 2; S.derive(st); }),   // (GLASS CORE's steps on the HUD)
      famHoard: scene(() => { famScene([['pulse', 3]], { magnet: 1, amber: 1, bait: 1, keel: 1, reactor: 1, prism: 1 }, 10); }),
      famStream: scene(() => famScene([['pulse', 3], ['lance', 2]], { over: 2, pierce: 1, split: 1, barrel: 1 }, 10)),
      famBlast: scene(() => famScene([['mortar', 3], ['mine', 2]], { caliber: 2, payload: 1, frag: 1, fuse: 1 }, 10)),
      over: scene(() => { run(1, () => ({ ok: 1 })); run(3000); tick(); tEnd = 60; }),
      // C7: the boss just fell; the end screen offers to go on
      // C7: the shop before an endless wave that brings a modifier and a dearer hit; an endless wave's HUD
      endlessShop: scene(() => { run(1, () => ({ act: { i: 0 } })); st.endless = true; st.money = 900; st.p.hp = 30; st.d.maxhp = 40; st.wave = 25; S.openShop(st); }),
      endless: scene(() => { run(1, () => ({ act: { i: 0 } })); st.endless = true; st.items.caliber = 4; st.items.over = 3; S.derive(st); st.p.hp = 40; st.d.maxhp = 40; S.startWave(st, 27); run(600, (i) => ({ x: i % 260 < 130 ? 1 : -1 })); }),
      cleared: scene(() => { run(1, () => ({ act: { i: 0 } })); st.money = 300; S.startWave(st, 20); run(200); const b = st.enemies.find(e => e.kind === 'boss'); if (b) { b.mode = 'stun'; b.ward = 0; st.events = []; S.damage(st, b, 1e9, b.x, b.y, 'pulse'); } for (const e of st.events) react(e); tick(); while (fx.outro) tick(); tEnd = 60; }),
      // (s28) the boss's fall, n frames after the final blow (0 to OUTRO.end)
      bossFall: (n) => { start(); run(1, () => ({ act: { i: 0 } })); st.money = 300; S.startWave(st, 20); run(200); const b = st.enemies.find(e => e.kind === 'boss'); if (b) { b.mode = 'stun'; b.ward = 0; st.events = []; S.damage(st, b, 1e9, b.x, b.y, 'pulse'); } for (const e of st.events) react(e); tick(); for (let i = 0; i < n && fx.outro; i++) { tick(); age(); } draw(); },
    },
  };
})();
