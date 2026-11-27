// node tests/remap.cjs — I5 in the browser: OPTIONS > CONTROLS > CHANGE KEYS AND BUTTONS. A key bound, a key already
// bound elsewhere swapped, the fixed keys and the review kit's download key refused, Esc cancelling; the bindings kept
// across a reload (with the review kit attached, which refuses a game key that collides with its own) and used in play;
// a pad button bound by pressing it; the stick's dead zone; RESET TO DEFAULTS. Frame to evidence/input/remap.png.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const URL0 = 'file://' + path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, '..', 'evidence', 'input'); fs.mkdirSync(OUT, { recursive: true });
const must = (c, m) => { if (!c) throw new Error(m); };
const PAD = () => {
  const btn = () => ({ pressed: false, touched: false, value: 0 });
  window.__pad = { id: 'test pad', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) };
  navigator.getGamepads = () => [window.__pad, null, null, null];
};
(async () => {
  const b = await chromium.launch(), errs = [], c = await b.newContext({ viewport: { width: 960, height: 700 } }), p = await c.newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(PAD);
  await p.goto(URL0 + '?manual=1&seed=5&review=1');
  const T = (f, a) => p.evaluate(f, a), adv = (n) => T((n) => __test.advance(n), n);
  const key = async (k, n) => { for (let i = 0; i < (n || 1); i++) { await p.keyboard.press(k); await adv(1); } };
  const btn = async (i) => { await T((i) => { const x = __pad.buttons[i]; x.pressed = true; x.value = 1; }, i); await adv(2); await T((i) => { const x = __pad.buttons[i]; x.pressed = false; x.value = 0; }, i); await adv(2); };
  const opt = () => T(() => __test.opt), menus = () => T(() => __test.menus.join(','));
  const toRemap = async () => { await key('ArrowDown'); await key('Enter'); await key('ArrowDown', 6); await key('Enter'); await key('Enter'); must(await menus() === 'options,controls,remap', 'remap: the screen did not open: ' + await menus()); };

  await toRemap();
  await key('Enter'); await key('KeyI'); must((await opt()).bind.u === 'KeyI', 'remap: MOVE UP not bound to I');
  await key('Enter'); await key('KeyN'); must((await opt()).bind.u === 'KeyI', 'remap: the download key N was taken');
  await key('ArrowLeft'); must((await opt()).bind.u === 'KeyI', 'remap: an arrow was taken');
  await key('Escape'); must(await menus() === 'options,controls,remap', 'remap: Esc while waiting left the screen instead of cancelling');
  await key('ArrowDown', 4); await key('Enter'); await key('KeyX');   // CONFIRM onto BACK's key: they swap
  { const o = await opt(); must(o.bind.ok === 'KeyX' && o.bind.back === 'KeyZ', 'remap: a taken key did not swap: ' + JSON.stringify(o.bind)); }
  await key('Enter'); await btn(3); must((await opt()).pbind.ok === 3, 'remap: the pad button TOP not bound to CONFIRM');   // (the cursor is still on CONFIRM)
  await key('ArrowDown', 4); { const d0 = (await opt()).dead; await key('ArrowRight', 2); must((await opt()).dead === d0 + 2, 'remap: the dead zone did not change'); }
  await p.screenshot({ path: path.join(OUT, 'remap.png') });

  // kept across a reload, with the review kit attached; and used: X confirms, I flies up, the pad's TOP confirms
  await p.reload(); await T(() => REVIEW.ready);
  { const o = await opt(); must(o.bind.u === 'KeyI' && o.bind.ok === 'KeyX' && o.pbind.ok === 3 && o.dead === 6, 'remap: bindings lost on reload: ' + JSON.stringify(o)); }
  await key('KeyX'); must(await T(() => __test.state && __test.state.phase) === 'ship', 'remap: X did not confirm START');
  await adv(20); await btn(3); await adv(2); must(await T(() => __test.state.phase) === 'wave', 'remap: the pad TOP did not pick the ship');
  await adv(20); const y0 = await T(() => __test.state.p.y); await p.keyboard.down('KeyI'); await adv(40); await p.keyboard.up('KeyI');
  must(await T(() => __test.state.p.y) < y0 - 30, 'remap: I did not fly the ship up');
  await key('Escape'); await key('ArrowDown', 3); await key('Enter'); await key('ArrowRight'); await key('Enter');   // quit
  // RESET TO DEFAULTS
  await toRemap(); await key('ArrowDown', 9); await key('Enter');
  { const o = await opt(); must(o.bind.u === 'KeyW' && o.bind.ok === 'KeyZ' && o.bind.back === 'KeyX' && o.pbind.ok === 0 && o.dead === 4, 'remap: RESET did not restore: ' + JSON.stringify(o)); }
  must(!errs.length, 'page errors: ' + errs.join(' | '));
  await b.close(); console.log('remap ok (bind, swap, refusals, cancel, reload, play, pad, dead zone, reset)');
})().catch(e => { console.error('remap FAIL', e.message); process.exit(1); });
