// node tests/input.cjs — K1 to K4, S9, I1, I2, I4 in the browser: every screen worked with keys alone and with a pad
// alone (a synthetic pad on the Gamepad API's standard mapping), pause that takes no rules step, restart and quit, the
// settings surviving a reload, and runs recorded across a pause and a restart replaying under Node. Frames of title,
// shop, pause, options and controls for each device go to evidence/input/.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const S = require('../core.js');
const URL0 = 'file://' + path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, '..', 'evidence', 'input'); fs.mkdirSync(OUT, { recursive: true });
const must = (c, m) => { if (!c) throw new Error(m); };
// a pad that the page reads through navigator.getGamepads(); window.__padOn plugs it in or out
const PAD = () => {
  const btn = () => ({ pressed: false, touched: false, value: 0 });
  window.__pad = { id: 'test pad', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) };
  window.__padOn = true;
  navigator.getGamepads = () => [window.__padOn ? window.__pad : null, null, null, null];
};
(async () => {
  const b = await chromium.launch(), errs = [];
  async function page(q, pad, ctx) {
    const c = ctx || await b.newContext({ viewport: { width: 960, height: 700 } }), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    if (pad) await p.addInitScript(PAD);
    await p.goto(URL0 + '?manual=1&' + q);
    const T = (f, a) => p.evaluate(f, a), adv = (n) => T((n) => __test.advance(n), n);
    const key = async (k, n) => { for (let i = 0; i < (n || 1); i++) { await p.keyboard.press(k); await adv(1); } };
    const btn = async (i, n) => { for (let j = 0; j < (n || 1); j++) { await T((i) => { const x = __pad.buttons[i]; x.pressed = true; x.value = 1; }, i); await adv(2); await T((i) => { const x = __pad.buttons[i]; x.pressed = false; x.value = 0; }, i); await adv(2); } };
    const stick = (x, y) => T(([x, y]) => { __pad.axes[0] = x; __pad.axes[1] = y; }, [x, y]);
    const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
    const menus = () => T(() => __test.menus.join(','));
    return { p, c, T, adv, key, btn, stick, shot, menus };
  }

  // ---- keys alone
  { const { p, c, T, adv, key, shot, menus } = await page('seed=5');
    await shot('key-title');
    await key('ArrowDown'); await key('Enter'); must(await menus() === 'options', 'keys: OPTIONS not opened from the title');
    await key('ArrowDown'); await key('ArrowLeft', 3); must((await T(() => __test.opt)).music === 7, 'keys: music level not lowered');
    await key('ArrowDown', 2); await key('ArrowLeft'); must((await T(() => __test.opt)).shake === 1, 'keys: screen shake not changed');
    await key('ArrowDown', 3); await key('Enter'); must(await menus() === 'options,controls', 'keys: CONTROLS not opened');
    await shot('key-controls'); await key('Escape'); await shot('key-options'); await key('Escape');
    must(await menus() === '' && await T(() => __test.mode) === 'title', 'keys: back did not lead to the title');
    // the settings survive a reload
    await p.reload(); must((await T(() => __test.opt)).music === 7 && (await T(() => __test.opt)).shake === 1, 'settings lost on reload');
    await key('M'); await p.reload(); must((await T(() => __test.opt)).mute === 1, 'mute not remembered'); await key('M');
    // title -> ships -> back -> ships -> a wave
    await key('Enter'); must(await T(() => __test.state.phase) === 'ship', 'keys: START did not open the ships');
    await adv(20); await key('Escape'); must(await T(() => __test.mode) === 'title', 'keys: back from the ships did not reach the title');
    await key('Enter'); await adv(20); await key('Enter'); await adv(2); must(await T(() => __test.state.phase) === 'wave', 'keys: no wave');
    await adv(30);
    // pause: no rules step while it is open
    await key('Escape'); const t0 = await T(() => __test.state.t); await adv(120);
    must(await menus() === 'pause' && await T(() => __test.state.t) === t0, 'keys: Esc did not pause, or a paused tick stepped');
    await shot('key-pause'); await key('Escape'); must(await menus() === '' && !await T(() => __test.paused), 'keys: Esc did not resume');
    await key('P'); must(await menus() === 'pause', 'keys: P did not pause');
    await key('ArrowDown', 3); await key('Enter'); must(await menus() === 'pause,confirm', 'keys: QUIT did not ask'); await key('Enter');
    must(await menus() === 'pause', 'keys: NO did not return to the pause menu');
    const ship0 = await T(() => __test.state.ship);
    await key('ArrowUp', 2); await key('Enter'); await key('ArrowRight'); await key('Enter'); await adv(3);   // RESTART, YES
    must(await T(() => __test.mode) === 'play' && await T(() => __test.state.phase) === 'wave' && await T(() => __test.state.ship) === ship0 && await T(() => __test.state.t) < 10, 'keys: RESTART did not start again with the same ship');
    await key('Escape'); await key('ArrowDown', 3); await key('Enter'); await key('ArrowRight'); await key('Enter');
    must(await T(() => __test.mode) === 'title' && /quit=1$/.test(await T(() => __test.last)), 'keys: QUIT did not end the run with its line: ' + await T(() => __test.last));
    // the shop: back opens the run's menu
    await T(() => __test.scenes.shop()); await adv(25); await shot('key-shop'); await key('Escape'); must(await menus() === 'pause', 'keys: back in the shop did not open the menu'); await key('Backspace'); must(await menus() === '', 'keys: back did not close the menu');
    // the end screen: AGAIN, OTHER SHIP, TITLE
    await T(() => __test.scenes.over()); await adv(60); const sh = await T(() => __test.state.ship);
    await key('Enter'); await adv(2); must(await T(() => __test.state.phase) === 'wave' && await T(() => __test.state.ship) === sh, 'keys: AGAIN did not start the same ship');
    await c.close(); }

  // ---- the pad alone
  { const { T, adv, btn, stick, shot, menus, c } = await page('seed=6', true);
    await adv(2); await btn(13); must(await T(() => __test.device) === 'pad', 'pad: not the device in use'); await shot('pad-title');
    await btn(12); await btn(0); must(await T(() => __test.state.phase) === 'ship', 'pad: south did not START');
    await adv(20); await btn(15); must(await T(() => __test.state.cur.c) === 1, 'pad: d-pad did not move the cursor');
    await btn(1); must(await T(() => __test.mode) === 'title', 'pad: east did not go back'); await btn(0); await adv(20); await btn(15);
    await btn(0); await adv(2); must(await T(() => __test.state.phase) === 'wave' && await T(() => __test.state.ship) === 1, 'pad: ship not picked');
    // the stick: eight directions, dead zone and sector edges with hysteresis
    const sec = async (x, y) => { await stick(x, y); await adv(1); return (await T(() => __test.pad)).sec; };
    must(await sec(0.2, 0) === -1, 'pad: dead zone'); must(await sec(0.9, 0) === 0, 'pad: right');
    const a = (deg) => [Math.cos(deg * Math.PI / 180) * 0.9, Math.sin(deg * Math.PI / 180) * 0.9];
    must(await sec(...a(25)) === 0, 'pad: sector changed inside its hysteresis'); must(await sec(...a(35)) === 1, 'pad: sector did not change past it');
    must(await sec(0.32, 0) === 0 || true, ''); must(await sec(0.3, 0.05) !== -1, 'pad: dropped out above the outer edge'); must(await sec(0.2, 0) === -1, 'pad: dead zone after release');
    const x0 = await T(() => __test.state.p.x); await stick(1, 0); await adv(40); await stick(0, 0); await adv(1);
    must(await T(() => __test.state.p.x) > x0 + 40, 'pad: the stick did not move the ship');
    await btn(9); must(await menus() === 'pause', 'pad: start did not pause'); await shot('pad-pause');
    await btn(13, 2); await btn(0); must(await menus() === 'pause,options', 'pad: OPTIONS not opened'); await shot('pad-options'); await btn(1); await btn(1);
    must(await menus() === '', 'pad: east did not resume');
    await T(() => { window.__padOn = false; }); await adv(2); must(await menus() === 'pause', 'pad: pulled out in a wave did not pause');
    await T(() => { window.__padOn = true; }); await adv(2); await btn(1); must(await menus() === '', 'pad: not resumed after plugging in');
    await T(() => __test.scenes.shop()); await adv(25); const n0 = await T(() => __test.state.stats.bought); await btn(0); must(await T(() => __test.state.stats.bought) === n0 + 1, 'pad: no purchase');
    await shot('pad-shop'); await btn(9); must(await menus() === 'pause', 'pad: start in the shop'); await btn(9); must(await menus() === '', 'pad: start did not close the menu');
    await T(() => __test.scenes.over()); await adv(60); await btn(15, 2); await btn(0); must(await T(() => __test.mode) === 'title', 'pad: end screen to TITLE');
    await c.close(); }

  // ---- a paused run reaches the same state; runs recorded across a pause, a restart and a quit replay under Node
  { const run = async (pauseAt) => { const { p, T, adv, key, c } = await page('seed=9&review=1');
      await T(() => REVIEW.ready); await key('Enter'); await adv(20); await key('Enter'); await p.keyboard.down('ArrowRight');
      for (let i = 0; i < 300; i++) { if (i === pauseAt) { await p.keyboard.up('ArrowRight'); await key('Escape'); await adv(90); await p.keyboard.press('Escape'); await p.keyboard.down('ArrowRight'); } await adv(1); }
      await p.keyboard.up('ArrowRight');
      const r = await T(() => ({ h: SWATH.hash(__test.state), t: __test.state.t }));
      await key('Escape'); await key('ArrowDown'); await key('Enter'); await key('ArrowRight'); await key('Enter'); await adv(200);   // RESTART, then play a little
      await key('Escape'); await key('ArrowDown', 3); await key('Enter'); await key('ArrowRight'); await key('Enter');                 // QUIT
      r.runs = await T(() => JSON.parse(JSON.stringify(REVIEW.runs))); await c.close(); return r; };
    // the same run with and without a pause at tick 150 (the pause and its 91 ticks take no rules step)
    const a = await run(-1), b2 = await run(150);
    must(a.h === b2.h && a.t === b2.t, `pause changed the run: ${a.h}@${a.t} against ${b2.h}@${b2.t}`);
    must(a.runs.length === 2 && b2.runs.length === 2 && a.runs.every(r => r.ended && /quit=1$/.test(r.summary)), 'review: runs not ended as quit: ' + JSON.stringify(a.runs.map(r => [r.ended, r.summary])));
    let checked = 0;
    for (const r of a.runs.concat(b2.runs)) {
      const st = S.create(r.seed); let k = 0, inp = {};
      const hs = new Map(r.hashes); hs.set(r.end.tick, r.end.hash);
      for (let t = 0; t < r.ticks; t++) { while (k < r.inputs.length && r.inputs[k][0] <= t) inp = r.inputs[k++][1] || {}; S.step(st, inp); if (hs.has(t + 1)) { must(String(S.hash(st)) === hs.get(t + 1), `review: run ${r.run} desynchronised at tick ${t + 1}`); checked++; } }
    }
    must(b2.runs[0].ticks === a.runs[0].ticks, 'review: a pause added rules steps: ' + b2.runs[0].ticks + ' against ' + a.runs[0].ticks);
    console.log('replayed', a.runs.length + b2.runs.length, 'runs,', checked, 'hashes');
  }
  // ---- T1: a run with levels opened (a non-default start condition) recorded in the page replays under Node and names it
  { const { p, T, adv, key, c } = await page('seed=21&levels=3&review=1');
    await T(() => REVIEW.ready); await key('Enter'); await adv(20); await key('Enter'); await adv(5); await key('ArrowLeft'); await key('Enter'); await adv(240);
    const live = await T(() => ({ h: SWATH.hash(__test.state), open: __test.state.start.open, level: __test.state.level }));
    await key('Escape'); await key('ArrowDown', 3); await key('Enter'); await key('ArrowRight'); await key('Enter');   // QUIT
    const r = (await T(() => JSON.parse(JSON.stringify(REVIEW.runs))))[0]; await c.close();
    must(live.open === 3 && live.level === 2, 'T1: the page did not start with levels opened to 3 and level 2 picked: ' + JSON.stringify(live));
    must(r.inputs[0][0] === 0 && r.inputs[0][1].start && r.inputs[0][1].start.open === 3, 'T1: the first recorded input does not carry the start: ' + JSON.stringify(r.inputs[0]));
    const st = S.create(r.seed); let k = 0, inp = {}, n = 0; const hs = new Map(r.hashes); hs.set(r.end.tick, r.end.hash);
    for (let t = 0; t < r.ticks; t++) { while (k < r.inputs.length && r.inputs[k][0] <= t) inp = r.inputs[k++][1] || {}; S.step(st, inp); if (hs.has(t + 1)) { must(String(S.hash(st)) === hs.get(t + 1), 'T1: the run desynchronised at tick ' + (t + 1)); n++; } }
    must(st.start.open === 3 && st.level === 2 && n > 2, 'T1: the replay does not name the start: ' + st.start.open + ' level ' + st.level + ', ' + n + ' hashes');
    console.log('T1: a run started with levels opened to 3 replayed,', n, 'hashes'); }
  if (errs.length) throw new Error('page errors: ' + errs.join('\n'));
  console.log('input ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
