// node tests/browser.cjs [2d] — loads the page headless (with `2d`: on the Canvas 2D fallback renderer) and plays through it with real key presses:
// title, ship select, a wave, shop (buy, lock, repair, reroll, next), death, restart (menus and the pad: tests/input.cjs). Fails on any page error.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3' + (process.argv[2] === '2d' ? '&r=2d' : ''));
  const want = process.argv[2] === '2d' ? 'canvas2d' : 'webgl2';
  if (await p.evaluate(() => __test.renderer) !== want) throw new Error('renderer is ' + await p.evaluate(() => __test.renderer) + ', expected ' + want);
  const T = (f) => p.evaluate(f), adv = (n) => p.evaluate((n) => __test.advance(n), n);
  const must = (c, m) => { if (!c) throw new Error(m); };
  await p.keyboard.press('Enter');
  must(await T(() => __test.mode) === 'play' && await T(() => __test.state.phase) === 'ship', 'Enter did not open ship select');
  await adv(20); await p.keyboard.press('ArrowRight'); await adv(2);
  must(await T(() => __test.state.cur.c) === 1, 'cursor did not move');
  await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.phase) === 'wave' && await T(() => __test.state.ship) === 1, 'ship not picked');
  // movement
  const x0 = await T(() => __test.state.p.x);
  await p.keyboard.down('KeyD'); await adv(30); await p.keyboard.up('KeyD');
  must(await T(() => __test.state.p.x) > x0 + 60, 'D did not move right');
  // survive the wave with a little help, collect, reach the shop
  await T(() => { __test.state.p.hp = 99; }); 
  for (let i = 0; i < 40 && await T(() => __test.state.phase) === 'wave'; i++) { await p.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await adv(60); await p.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight'); }
  let ph = await T(() => __test.state.phase);
  must(ph === 'shop', 'wave did not end: ' + ph);
  must(await T(() => __test.state.stats.got) > 0, 'no shard collected');
  must(await T(() => __test.state.phase) === 'shop', 'no shop');
  await T(() => { __test.state.money = 200; }); await adv(25);
  const bought0 = await T(() => __test.state.stats.bought);
  await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.stats.bought) === bought0 + 1, 'buy failed');
  await T(() => { __test.state.money = 500; });
  await p.keyboard.press('ArrowDown'); await adv(2); await p.keyboard.press('ArrowRight'); await adv(2); await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.shop.offers[1].locked) === true, 'lock failed');
  await p.keyboard.press('ArrowDown'); await adv(2); await p.keyboard.press('ArrowLeft'); await adv(2);
  must(await T(() => __test.state.cur.r) === 2 && await T(() => __test.state.cur.c) === 0, 'cursor not on repair');
  await T(() => { __test.state.p.hp = 3; }); await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.repairs) === 1 && await T(() => __test.state.p.hp) === 7, 'repair failed');
  await p.keyboard.press('ArrowRight'); await adv(2); await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.stats.rerolls) === 1, 'reroll failed');
  await T(() => { const s = __test.state; s.items.over = 1; s.items.pierce = 1; SWATH.derive(s); s.money = 500; });
  await p.keyboard.press('ArrowRight'); await adv(2); await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.deep) >= 1 && await T(() => __test.state.main) !== null, 'deepen failed: deep ' + await T(() => __test.state.deep) + ', stats.deepened ' + await T(() => __test.state.stats.deepened));
  await p.keyboard.press('ArrowRight'); await adv(2); await p.keyboard.press('Enter'); await adv(2);
  must(await T(() => __test.state.phase) === 'wave' && await T(() => __test.state.wave) === 2, 'next wave failed');
  must(await T(() => __test.state.shop.offers[1].locked) === true, 'lock lost');
  // death and restart
  await T(() => { __test.state.p.hp = 1; }); 
  // (a ship that survives the wave reaches a shop: leave it by its NEXT WAVE button until a wave ends the run)
  for (let i = 0; i < 120 && await T(() => __test.mode) === 'play'; i++) {
    if (await T(() => __test.state.phase) === 'shop') { await T(() => { const s = __test.state; s.cur.r = 2; s.cur.c = 3; s.p.hp = 1; }); await p.keyboard.press('Enter'); }
    await adv(60); }
  must(await T(() => __test.mode) === 'end', 'did not die');
  const line = await T(() => __test.last); must(/^RUN v1 build=\S+ progress=\d+ score=\d+ time=\d+ fail=\w+:1$/.test(line), 'summary: ' + line);
  // (K2) the end screen is a row of choices: AGAIN, OTHER SHIP, TITLE; the cursor is kept for the next end screen
  await adv(60); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await adv(1); must(await T(() => __test.mode) === 'title', 'no return to title');
  await p.keyboard.press('Enter'); must(await T(() => __test.mode) === 'play', 'restart failed');
  // C7: at a clear Enter goes on past the boss (the shop, then wave 21); Esc ends the run
  await T(() => __test.scenes.cleared()); must(await T(() => __test.mode) === 'end' && await T(() => __test.state.clear), 'cleared scene did not end in a clear');
  await p.keyboard.press('Enter'); await adv(3);
  must(await T(() => __test.mode) === 'play' && await T(() => __test.state.phase) === 'shop' && await T(() => __test.state.endless), 'Enter at the clear did not go on: ' + await T(() => __test.mode) + ' ' + await T(() => __test.state.phase));
  await T(() => { const st = __test.state; st.cur = { r: 2, c: 3 }; }); await adv(25); await p.keyboard.press('Enter'); await adv(3);
  must(await T(() => __test.state.wave) === 21 && await T(() => __test.state.phase) === 'wave', 'no wave 21');
  await T(() => { __test.state.p.hp = 1; __test.state.p.inv = 0; }); for (let i = 0; i < 40 && await T(() => __test.mode) === 'play'; i++) await adv(60);
  must(await T(() => __test.mode) === 'end' && /progress=21 /.test(await T(() => __test.last)), 'endless loss not ended: ' + await T(() => __test.last));
  await adv(60); await p.keyboard.press('Enter'); await adv(1); must(await T(() => __test.mode) === 'title', 'endless end: no return to title');
  await T(() => __test.scenes.cleared()); await adv(60); await p.keyboard.press('Escape'); await adv(1); must(await T(() => __test.mode) === 'title' && !await T(() => __test.state.endless), 'Esc at the clear did not end the run');
  // every scene draws
  const out = path.join(__dirname, '..', 'evidence'); fs.mkdirSync(out, { recursive: true });
  for (const name of await T(() => Object.keys(__test.scenes))) { await p.evaluate((n) => __test.scenes[n](), name); await p.screenshot({ path: path.join(out, name + '.png') }); }
  // a lost WebGL context must leave a playable page: the Canvas 2D renderer takes over on a fresh canvas
  if (want === 'webgl2') {
    await T(() => { document.getElementById('screen').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); });
    await p.waitForFunction(() => __test.renderer === 'canvas2d', null, { timeout: 5000 });
    await p.evaluate(() => __test.scenes.wave9()); await p.screenshot({ path: path.join(out, 'fallback.png') });
    must(await T(() => getComputedStyle(document.getElementById('screen')).cursor) === 'none', 'the replacement canvas lost its style');
  }
  if (errs.length) throw new Error('page errors: ' + errs.join('\n'));
  console.log('browser ok', want, line);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
