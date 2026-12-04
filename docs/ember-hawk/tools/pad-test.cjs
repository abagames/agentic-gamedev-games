// ゲームパッド（91-gamepad）: navigator.getGamepads を差し替えた標準配置のパッドで、タイトル → 選ぶ画面（スティックと十字キーで機体、
// 下で行）→ A で走行 → スティックで自機が動く → Start で一時停止と再開 → 一時停止中の B でタイトル → CONTINUE の ←→ と A。
// 使い方: node tools/pad-test.cjs
const path = require('path'), pw = require('playwright');
const R = path.resolve(__dirname, '..');
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 600, height: 800 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
    const pad = { id: 'test pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null];
  });
  let pass = 0, n = 0;
  const check = (name, ok, info) => { n++; if (ok) pass++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' … ' + JSON.stringify(info))); };
  const S = () => p.evaluate(() => { const P = window.__proto; return { k: P.att.k, menu: !!P.menu, ship: P.menu && P.menu.ship, row: P.menu && P.menu.row, run: !!P.run, state: P.game.state, paused: P.paused, sx: P.player.sx }; });
  const until = async f => { for (let i = 0; i < 40; i++) { const s = await S(); if (f(s)) return s; await p.waitForTimeout(100); } return S(); };
  const frames = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))); // the game reads the pad once a frame, and headless frames are slow
  const btn = async (i, on) => { await p.evaluate(([i, on]) => { window.__pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, [i, on]); await frames(); };
  const press = async i => { await btn(i, true); await btn(i, false); };
  const axis = async (i, v) => { await p.evaluate(([i, v]) => { window.__pad.axes[i] = v; }, [i, v]); await frames(); };
  await p.goto('file://' + R + '/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await press(0); let s = await until(s => s.menu); check('タイトルで A を押すと選ぶ画面', s.menu && !s.run, s);
  await axis(0, 0.9); await axis(0, 0); s = await S(); check('左スティックの右で次の機体', s.ship === 1, s);
  await axis(0, 0.4); await axis(0, 0); s = await S(); check('スティックの小さな傾き（0.4）では動かない', s.ship === 1, s);
  await press(14); s = await S(); check('十字キーの左で前の機体', s.ship === 0, s);
  await press(13); s = await S(); const row1 = s.row; await press(12); s = await S(); check('十字キーの下と上で行が動く', row1 === 1 && s.row === 0, { row1, s });
  await press(0); s = await until(s => s.run && !s.menu); check('A で走行が始まる', s.run && !s.menu, s);
  await until(s => s.state === 'play');
  await p.evaluate(() => window.__proto.setPaused(true)); const x0 = (await S()).sx;
  await axis(0, -1); await p.evaluate(() => window.__proto.setPaused(false)); await p.waitForTimeout(600); await p.evaluate(() => window.__proto.setPaused(true));
  const x1 = (await S()).sx; await axis(0, 0); await p.evaluate(() => window.__proto.setPaused(false));
  check('左スティックで自機が左へ動く', x1 < x0 - 5, { x0, x1 });
  await press(9); s = await S(); check('走行中の Start で一時停止', s.paused, s);
  await press(9); s = await S(); check('もう一度 Start で再開', !s.paused && s.state === 'play', s);
  await press(9); await press(0); s = await S(); check('一時停止中の A で再開', !s.paused, s);
  await press(9); await press(1); s = await until(s => s.k === 'title' && !s.run); check('一時停止中の B で走行をやめてタイトルへ', s.k === 'title' && !s.run && !s.menu, s);
  // CONTINUE: ←→ で NO にして A → 終わり。もう一度は ← で YES に戻して A → 続行
  await press(9); s = await until(s => s.menu); check('タイトルで Start を押すと選ぶ画面', s.menu, s);
  // CONTINUE（ルールは止めて刻みで進める）: 最初の 1 秒を過ぎてから → で NO、← で YES に戻して A（NO なら終わり、YES なら残機 3 で続く）
  const st = await p.evaluate(() => { const P = window.__proto; P.setPaused(true); P.startRun({ seed: 4, ship: 0, order: 'normal', credits: 3 }); P.liveTicks(60); P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(200); return P.game.state; });
  await press(15); await press(14); await press(0);
  const c = await p.evaluate(() => { const P = window.__proto; P.liveTicks(2); return { state: P.game.state, lives: P.game.lives }; });
  check('CONTINUE: 十字キーで選び直して A で YES', st === 'cont' && c.state === 'play' && c.lives === 3, { st, c });
  await p.evaluate(() => localStorage.clear());
  check('ページのエラーなし', errors.length === 0, errors);
  console.log(pass + ' / ' + n);
  await b.close(); process.exit(pass === n ? 0 : 1);
})();
