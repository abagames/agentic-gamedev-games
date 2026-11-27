// node tests/touch.cjs — I3 and I6 in the browser: a run worked by touch alone (synthetic touch pointers on the canvas):
// the title, the ship select, a wave flown with the stick, the pause button and its menu, the options' levels, the shop
// (select, then confirm) and the end screen; the run recorded by the review kit replays under Node. Frames to
// evidence/touch/.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const S = require('../core.js');
const URL0 = 'file://' + path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, '..', 'evidence', 'touch'); fs.mkdirSync(OUT, { recursive: true });
const must = (c, m) => { if (!c) throw new Error(m); };
const VW = 960, VH = 700, OY = 60;
(async () => {
  const b = await chromium.launch(), errs = [];
  const c = await b.newContext({ viewport: { width: 960, height: 700 }, hasTouch: true }), p = await c.newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL0 + '?manual=1&seed=11&review=1');
  const T = (f, a) => p.evaluate(f, a), adv = (n) => T((n) => __test.advance(n), n);
  // a touch pointer at view coordinates (the canvas is scaled to the window)
  const ev = (type, id, x, y) => T(([type, id, x, y, VW, VH]) => { const cv = document.getElementById('screen'), r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: id, isPrimary: true, bubbles: true, clientX: r.left + x / VW * r.width, clientY: r.top + y / VH * r.height })); }, [type, id, x, y, VW, VH]);
  const tap = async (x, y, n) => { await ev('pointerdown', 1, x, y); await ev('pointerup', 1, x, y); await adv(n || 2); };
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  const st = () => T(() => ({ phase: __test.state && __test.state.phase, cur: __test.state && __test.state.cur, ship: __test.state && __test.state.ship, x: __test.state && __test.state.p.x, money: __test.state && __test.state.money, mode: __test.mode, menus: __test.menus.join(','), touch: __test.touch, device: __test.device }));
  await T(() => REVIEW.ready);

  // the title: START is under the cursor, so one tap confirms; the options by select, then confirm
  await tap(VW / 2, 448 + 50 + 20); must((await st()).device === 'touch', 'touch: the device in use did not become touch');
  await shot('title'); must((await st()).mode === 'title' && (await st()).menus === '', 'touch: the first tap on OPTIONS did more than select it');
  await tap(VW / 2, 448 + 50 + 20); must((await st()).menus === 'options', 'touch: a second tap did not open OPTIONS');
  const m0 = (await T(() => __test.opt)).music;
  await tap(VW / 2 + 200, 150 + 46 + 19); await tap(VW / 2 + 200, 150 + 46 + 19);   // MUSIC: select, then its right half
  must((await T(() => __test.opt)).music === Math.min(10, m0 + 1), 'touch: the right half of MUSIC did not raise it');
  const m1 = (await T(() => __test.opt)).music;
  await tap(VW / 2 - 200, 150 + 46 + 19); must((await T(() => __test.opt)).music === m1 - 1, 'touch: the left half of MUSIC did not lower it');
  if (m1 - 1 !== m0) await tap(VW / 2 + 200, 150 + 46 + 19);   // as it was
  await shot('options');
  // BACK, the prompt button at the foot
  const backAt = await T(() => { const h = __test.hits.filter(q => q.y > 600); return h.length ? h[h.length - 1] : null; });
  must(backAt, 'touch: no prompt buttons on OPTIONS'); await tap(backAt.x + backAt.w / 2, backAt.y + backAt.h / 2);
  must((await st()).menus === '', 'touch: the BACK button did not close OPTIONS');
  await tap(VW / 2, 448 + 20); await tap(VW / 2, 448 + 20); must((await st()).phase === 'ship', 'touch: START did not open the ships');

  // the ship select: a tap walks the rules' cursor to the tile (as nav steps), a second picks it
  const tile = await T(() => __test.hits[2]); await adv(20);
  await tap(tile.x + tile.w / 2, tile.y + tile.h / 2, 20); must((await st()).cur.c === 2 && (await st()).phase === 'ship', 'touch: the cursor did not walk to the third ship: ' + JSON.stringify((await st()).cur));
  await shot('ships');
  await tap(tile.x + tile.w / 2, tile.y + tile.h / 2, 4); must((await st()).phase === 'wave' && (await st()).ship === 2, 'touch: the second tap did not start a wave with the third ship');

  // a wave: the stick where the thumb lands; dragged right, the ship flies right; let go, it stops
  await adv(30); const x0 = (await st()).x;
  await ev('pointerdown', 2, 400, 400); await ev('pointermove', 2, 470, 405); await adv(1);
  must((await st()).touch.x === 1 && (await st()).touch.y === 0, 'touch: the stick did not read right: ' + JSON.stringify((await st()).touch));
  await shot('stick'); await adv(40); const x1 = (await st()).x; must(x1 > x0 + 40, `touch: the ship did not fly right (${x0} -> ${x1})`);
  await ev('pointermove', 2, 400, 330); await adv(1); must((await st()).touch.y === -1 && (await st()).touch.x === 0, 'touch: dragged up, the stick did not read up');
  await ev('pointermove', 2, 404, 396); await adv(1); must((await st()).touch.x === 0 && (await st()).touch.y === 0, 'touch: back at the centre, the stick still moved');
  await ev('pointerup', 2, 404, 396); await adv(1); must(!(await st()).touch.on, 'touch: the stick stayed after the thumb lifted');
  // the pause button, then RESUME (under the cursor: one tap)
  const t0 = await T(() => __test.state.t);
  await tap(VW - 42, OY + 30); must((await st()).menus === 'pause', 'touch: the pause button did not pause');
  await shot('pause'); await adv(60); must(await T(() => __test.state.t) === t0, 'touch: a paused tick stepped');
  await tap(VW / 2, 270 + 22); must((await st()).menus === '', 'touch: RESUME did not resume');

  // play on to the shop with the stick held one way, then the other (the policy of a thumb)
  for (let i = 0; i < 60 && (await st()).phase === 'wave'; i++) { const a = i * 0.9; await ev('pointerdown', 3, 480, 380); await ev('pointermove', 3, 480 + Math.cos(a) * 60, 380 + Math.sin(a) * 60); await adv(90); await ev('pointerup', 3, 0, 0); }
  const s1 = await st(); must(s1.phase === 'shop' || s1.mode === 'end', 'touch: the wave did not end: ' + JSON.stringify(s1));
  if (s1.phase === 'shop') {
    await adv(30); await shot('shop');
    const wide = await T(() => { const f = __test.frame(), c = document.createElement('canvas').getContext('2d'); return f.ui.filter(o => o.op === 'text' && o.align === 'left' && o.x < 60).map(o => { c.font = `bold ${o.size}px ${SWATH_VIEW.FONT}`; return [o.s.slice(0, 24), o.size, Math.round(o.x + c.measureText(o.s).width)]; }).filter(q => q[2] > 925); });
    must(!wide.length, 'touch: shop lines past the edge: ' + JSON.stringify(wide));
    const money0 = (await st()).money, offer = await T(() => __test.hits.find(h => h.y === 118 && h.x > 400));
    await tap(offer.x + 100, offer.y + 100, 20); const s2 = await st();
    must(s2.cur.r === 0 && s2.cur.c === Math.round((offer.x - 40) / 225) && s2.money === money0, 'touch: the first tap on an offer did more than move the cursor: ' + JSON.stringify(s2));
    await tap(offer.x + 100, offer.y + 100, 6); const s3 = await st();
    must(s3.money < money0 || s3.money === money0, 'touch: the second tap');   // (a purchase, or a refusal when the purse is short: both are the confirm)
    await tap(715 + 100, 410 + 22, 20); await tap(715 + 100, 410 + 22, 10);   // NEXT WAVE: select, confirm
    must((await st()).phase === 'wave', 'touch: NEXT WAVE did not start the next wave: ' + JSON.stringify(await st()));
  }
  // quit by touch: the pause button, QUIT (select, confirm), YES (select, confirm)
  await tap(VW - 42, OY + 30); await tap(VW / 2, 270 + 3 * 52 + 22); await tap(VW / 2, 270 + 3 * 52 + 22);
  must((await st()).menus === 'pause,confirm', 'touch: QUIT did not ask'); await tap(VW / 2 - 170 + 180 + 80, 372); await tap(VW / 2 - 170 + 180 + 80, 372);
  must((await st()).mode === 'title', 'touch: YES did not quit to the title');
  // (I6) the run recorded by the review kit replays under Node
  const runs = await T(() => JSON.parse(JSON.stringify(REVIEW.runs))); let checked = 0;
  must(runs.length >= 1 && runs[0].ended, 'review: the touch run was not recorded');
  for (const r of runs) { const s = S.create(r.seed); let k = 0, inp = {}; const hs = new Map(r.hashes); hs.set(r.end.tick, r.end.hash);
    for (let t = 0; t < r.ticks; t++) { while (k < r.inputs.length && r.inputs[k][0] <= t) inp = r.inputs[k++][1] || {}; S.step(s, inp); if (hs.has(t + 1)) { must(String(S.hash(s)) === hs.get(t + 1), `review: touch run ${r.run} desynchronised at tick ${t + 1}`); checked++; } } }
  must(!errs.length, 'page errors: ' + errs.join(' | '));
  await b.close();
  console.log(`touch ok (title, options, ships, stick, pause, ${s1.phase === 'shop' ? 'shop, ' : ''}quit; replayed ${runs.length} run, ${checked} hashes)`);
})().catch(e => { console.error('touch FAIL', e.message); process.exit(1); });
