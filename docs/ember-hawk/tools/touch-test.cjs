// タッチの画面（スマホを模した Chromium）での操作（78-touch）: タップで選ぶ画面、機体の真ん中では始まらず TAP TO START の行で始まる、
// 右下の II で一時停止、RESUME / TITLE、ページが隠れると一時停止、CONTINUE の左半分で YES、走行の終わりはタップで進む。絵は shots/touch/。
// 使い方: node tools/touch-test.cjs
const path = require('path'), fs = require('fs'), pw = require('playwright');
const R = path.resolve(__dirname, '..'), OUT = path.join(R, 'shots', 'touch');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 700 } }), p = await ctx.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  let pass = 0, n = 0;
  const check = (name, ok, info) => { n++; if (ok) pass++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' … ' + JSON.stringify(info))); };
  let bx; const tap = async (x, y) => { await p.touchscreen.tap(bx.x + x * bx.width / 240, bx.y + y * bx.height / 320); await p.waitForTimeout(150); }; // in the HUD's 240x320 dots
  const shot = async name => { await p.evaluate(() => window.__proto.holdAtt(true)); await p.screenshot({ path: path.join(OUT, name + '.png'), clip: bx }); await p.evaluate(() => window.__proto.holdAtt(false)); };
  const S = () => p.evaluate(() => { const P = window.__proto; return { k: P.att.k, menu: !!P.menu, ship: P.menu && P.menu.ship, run: !!P.run, state: P.game.state, paused: P.paused, ph: P.endPhase && P.endPhase.k, touch: P.touch }; });
  const until = async f => { for (let i = 0; i < 40; i++) { const s = await S(); if (f(s)) return s; await p.waitForTimeout(100); } return S(); };
  await p.goto('file://' + R + '/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  bx = await (await p.$('#cv')).boundingBox();
  let s = await S(); check('タッチの画面と判定される', s.touch === true, s);
  await p.evaluate(() => window.__proto.holdAtt(true, 2400)); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'title.png'), clip: bx }); await p.evaluate(() => window.__proto.holdAtt(false));
  await tap(120, 200); s = await until(s => s.menu); check('タイトルをタップで選ぶ画面', s.menu, s);
  await tap(120, 100); s = await S(); check('機体の真ん中をタップしても始まらない', s.menu && !s.run, s);
  await tap(210, 100); s = await S(); check('右3分の1のタップで次の機体', s.menu && s.ship === 1, s);
  await tap(30, 100); await shot('choice');
  await tap(120, 299); s = await until(s => s.run); check('TAP TO START の行をタップで走行', s.run && !s.menu, s);
  await p.waitForTimeout(400); await shot('play');
  await tap(226, 306); s = await S(); check('右下の II で一時停止', s.paused, s);
  await shot('pause');
  await tap(120, 100); s = await S(); check('一時停止中、RESUME 以外のタップでは再開しない（自機が飛び出さない）', s.paused, s);
  await tap(120, 185); s = await S(); check('RESUME をタップで再開', !s.paused && s.state === 'play', s);
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  s = await S(); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  check('ページが隠れると一時停止（タブの切り替え、通知、画面のロック）', s.paused, s);
  await tap(120, 207); s = await until(s => s.k === 'title' && !s.run); check('一時停止で TITLE をタップするとタイトルへ', s.k === 'title' && !s.run && !s.menu, s);
  // CONTINUE: 左半分で YES
  await tap(120, 200); await until(s => s.menu); await tap(120, 299); await until(s => s.run);
  s = await p.evaluate(() => { const P = window.__proto; P.setPaused(true); P.startRun({ seed: 4, ship: 0, order: 'normal', credits: 3 }); P.liveTicks(60); P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(130); return P.game.state; });
  await tap(60, 203); s = await p.evaluate(() => { const P = window.__proto; P.liveTicks(2); return { state: P.game.state, cont: P.run.cont }; });
  check('CONTINUE: 左半分のタップで YES', s.state === 'play' && s.cont === 1, s);
  // 走行の終わり: タップで次の部分、記録でタップすると選ぶ画面
  await p.evaluate(() => { const P = window.__proto; P.run.pos = 6; P.liveTicks(30); P.game.bossDone = P.cam[2]; P.game.bossResult = 'down'; P.liveTicks(300); P.endAt(1); });
  const a = (await S()).ph; await tap(120, 160); const b2 = (await S()).ph;
  await p.evaluate(() => window.__proto.endAt(13)); await p.waitForTimeout(200); await shot('records'); await tap(120, 160); s = await until(s => s.menu);
  check('走行の終わり: タップで退場 → 一覧、記録でタップすると選ぶ画面', a === 'fly' && b2 === 'list' && s.menu, { a, b2, s });
  await p.evaluate(() => localStorage.clear());
  check('ページのエラーなし', errors.length === 0, errors);
  console.log(pass + ' / ' + n + '  絵: ' + OUT);
  await b.close(); process.exit(pass === n ? 0 : 1);
})();
