// 通し走行の検査（面の順、持ち越し、追加機、コンティニュー、クレジット、REVERSE、表、録画と再生）。使い方: node docs/ember-hawk/tools/run-test.cjs
const path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/', { POLICY_SRC, PROFILES } = require('./balance.cjs');
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [], C = [];
  const p = await b.newPage({ viewport: { width: 540, height: 720 } }); p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + R + 'index.html'); await p.waitForTimeout(600); await p.evaluate(() => { localStorage.clear(); window.__proto.setPaused(true); });
  const r = await p.evaluate(({ src, prof }) => {
    const P = window.__proto, o = {}, S = P.score;
    // 面を早く終える: ボスを済んだことにして 4 秒進める（runMark と次の面への移り）
    const finish = () => { P.step(1); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; P.step(4 * 60 + 2); };
    P.startRun({ seed: 77, ship: 1, order: 'normal', credits: 3 });
    o.first = P.level.id === 'farmland' && P.ship.id === 'fast' && P.run.pos === 0;
    o.ext0 = P.game.nextExtend === 150000;
    P.score.add(150000); o.ext1 = P.game.lives === 4;
    const ids = []; let carried = true; ids.push(P.level.id);
    for (let i = 0; i < 6; i++) { const sc = P.game.score, lv = P.game.lives; finish(); ids.push(P.level.id); if (P.game.score < sc || P.game.lives !== lv || P.cam[2] > 1) carried = false; }
    o.order = ids.join() === 'farmland,snow,jungle,city,desert,harbour,fleet'; o.carried = carried;
    P.score.add(1750000 - P.game.score); o.ext5 = P.game.extends === 5; P.score.add(2000000); o.ext6 = P.game.extends === 5;
    finish(); o.allClear = P.game.state === 'result' && P.game.allClear && / all=1/.test(P.summaryLine());
    o.notKept = localStorage.getItem('ember-hawk-cleared') === null && localStorage.getItem('ember-hawk-reverse') === null; // 試験と再生はブラウザに残さない
    // コンティニュー
    const toCont = () => { P.startRun({ seed: 5, ship: 0, order: 'normal', credits: 3 }); P.setLives(1); P.step(30); P.score.add(20000); P.hitPlayer('bullet'); P.step(1); };
    toCont(); o.cont = P.game.state === 'cont';
    { const h = P.cam[2]; P.answer(2); P.step(1); P.setInput(0, 0); P.step(20); o.firstSecond = P.game.state === 'cont' && P.cam[2] === h; }
    P.step(40); P.answer(2); P.step(1); o.yes = P.game.state === 'play' && P.run.credits === 1 && P.run.cont === 1 && P.game.lives === 3 && P.game.score === 0 && P.game.nextExtend === 150000;
    P.step(200); P.setLives(1); P.hitPlayer('bullet'); P.step(70); P.answer(3); P.step(1); o.no = P.game.state === 'result' && P.game.over;
    toCont(); P.setInput(0, 0); P.step(10 * 60 + 5); o.timeout = P.game.state === 'result' && P.game.over;
    P.startRun({ seed: 5, ship: 0, order: 'normal', credits: 1 }); P.setLives(1); P.step(30); P.hitPlayer('bullet'); P.step(2); o.noCredit = P.game.state === 'result' && P.game.over;
    // REVERSE
    P.startRun({ seed: 9, ship: 2, order: 'reverse', credits: 8 }); const rv = [P.level.id]; finish(); rv.push(P.level.id); o.reverse = rv.join() === 'fleet,harbour' && P.ship.id === 'power';
    // 録画と再生: 面の移り、コンティニューの答えを含む
    P.startRun({ seed: 123, ship: 0, order: 'normal', credits: 2 }); const ins = [], hs = []; let last = null; const t0 = 0;
    const tick = (inp, k) => { for (let i = 0; i < k; i++) { const t = ins.length ? ins[ins.length - 1][2] + 1 : 0; } };
    const rec = (x, y, c, n) => { for (let i = 0; i < n; i++) { if (c) P.answer(c); else P.setInput(x, y); P.step(1); } };
    // 入力を記録するため、本物の記録の形を自分で作る
    const inputs = [], hashes = []; let T = 0, cur = null;
    const step = inp => { const k = JSON.stringify(inp); if (k !== cur) { inputs.push([T, inp]); cur = k; } P.replayTick(inp); T++; if (T % 60 === 0) hashes.push([T, P.rulesHash()]); };
    P.startRun({ seed: 123, ship: 0, order: 'normal', credits: 2 });
    for (let i = 0; i < 600; i++) step([i % 90 < 45 ? 2.8125 : -2.8125, 0, 0]);
    step([0, 0, 0]); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; for (let i = 0; i < 300; i++) step([0, 0, 0]);
    o.recLevel = P.level.id === 'snow';
    P.setLives(1); P.hitPlayer('bullet'); for (let i = 0; i < 70; i++) step([0, 0, 0]); step([0, 0, 2]); for (let i = 0; i < 300; i++) step([2.8125, 0, 0]);
    // 上の 2 か所（ボスを済ませた、撃たれた）は入力でなく手で起こしたので、再生では同じことを起こせない。代わりに: 手を加えない走行で比べる
    const plain = () => { const ins = [], hs = []; let T = 0, cur = null; P.startRun({ seed: 321, ship: 1, order: 'normal', credits: 5 });
      const f = (0, eval)(src)('you_s3', prof), sp = 215 / 60, q = v => Math.round(v * 16) / 16;
      // until the first continue the ship stands still (since 55-diff the bot needs none on farmland)
      for (let i = 0; i < 60 * 420 && !(P.run.pos >= 1 && P.cam[2] > 10); i++) { const a = f(P.vis(), i), l = Math.hypot(a.x, a.y) || 1; const idle = P.run.cont === 0 && P.run.pos === 0; const inp = P.game.state === 'cont' ? [0, 0, i % 120 === 119 ? 2 : 0] : idle ? [0, 0, 0] : [q(a.x / l * sp), q(a.y / l * sp), 0]; const k = JSON.stringify(inp); if (k !== cur) { ins.push([T, inp]); cur = k; } P.replayTick(inp); T++; if (T % 60 === 0) hs.push([T, P.rulesHash()]); if (P.game.state === 'result') break; }
      return { seed: { seed: 321, run: 'normal', ship: 1, credits: 5 }, ticks: T, inputs: ins, hashes: hs, cont: P.run.cont, end: { hash: P.rulesHash() } }; };
    const rep = plain(); o.plainCont = rep.cont; const rr = P.replayRun(rep); o.replay = rr.mismatch === null && rr.checked > 30 && rep.cont >= 1 && rr.run.levels.length >= 1; o.replayRun = rr.run;
    return o;
  }, { src: POLICY_SRC, prof: PROFILES.you_s3 });
  const T = [['1 面目は農地、選んだ機種', r.first], ['追加機は 15 万点から', r.ext0 && r.ext1], ['面の順は農地 → 雪原 → … → 艦隊', r.order], ['面を越えても得点と残機を持ち越し、時間は 0 から', r.carried],
    ['追加機は 5 回まで（135 万点が最後）', r.ext5 && r.ext6], ['7 面目のあとは ALL CLEAR', r.allClear], ['試験の走行はブラウザに何も残さない', r.notKept],
    ['残機 0 でクレジットがあれば CONTINUE で止まる', r.cont], ['最初の 1 秒は答えを受けず、時間も進まない', r.firstSecond], ['続ける（3 クレジットで始めて 2 回目）: クレジット −1、残機 3、得点 0、追加機の表は初めから', r.yes],
    ['やめる: GAME OVER', r.no], ['10 秒待てば GAME OVER', r.timeout], ['クレジット 1（走行が使う 1 枚だけ）なら聞かずに GAME OVER', r.noCredit], ['REVERSE は艦隊から、機種も選んだもの', r.reverse],
    ['走行の記録で、面の移りもコンティニューの答えも再生が一致', r.replay, JSON.stringify([r.plainCont, r.replayRun])]];
  // 本物の操作: DEMO → 機種を選ぶ → 走行。ブラウザに残るもの
  await p.evaluate(() => { localStorage.clear(); window.__proto.clearInput(); }); await p.reload(); await p.waitForTimeout(600); await p.evaluate(() => window.__proto.setPaused(true));
  await p.focus('body'); await p.keyboard.press('ArrowDown'); for (let i = 0; i < 30 && !(await p.evaluate(() => !!window.__proto.menu)); i++) await p.waitForTimeout(100); /* on the title PRESS START blinks 0.5 s before the choice */ await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown');
  const m = await p.evaluate(() => ({ run: !!window.__proto.run, row: window.__proto.menu.row, order: window.__proto.menu.order })); await p.keyboard.press('ArrowUp'); await p.screenshot({ path: R + 'shots/run-menu.png' });
  await p.keyboard.press('Space'); await p.evaluate(() => window.__proto.setPaused(true));
  const live = await p.evaluate(() => { const P = window.__proto; const o = { ship: P.ship.id, order: P.run && P.run.order, credits: P.run && P.run.credits0 }; P.liveTicks(1); P.game.bossDone = P.cam[2]; P.game.bossResult = 'down'; P.liveTicks(90); o.banner = true; return o; });
  await p.waitForTimeout(300); await p.screenshot({ path: R + 'shots/run-clear.png' });
  const bake = await p.evaluate(() => { const P = window.__proto, t0 = performance.now(); let n = 0, worst = 0; while (!P.baked('snow') && n < 3000) { const t = performance.now(); P.bakeAhead(); worst = Math.max(worst, performance.now() - t); n++; } return { snow: P.baked('snow'), n, worst, jungle: P.baked('jungle') }; });
  const after = await p.evaluate(() => { const P = window.__proto; P.liveTicks(200); return { lv: P.level.id, cleared: localStorage.getItem('ember-hawk-cleared') }; });
  await p.evaluate(() => { const P = window.__proto; P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(80); }); await p.waitForTimeout(300); await p.screenshot({ path: R + 'shots/run-cont.png' });
  await p.keyboard.press('Escape'); await p.evaluate(() => window.__proto.liveTicks(200)); await p.waitForTimeout(300); await p.screenshot({ path: R + 'shots/run-over.png' });
  const end = await p.evaluate(() => ({ state: window.__proto.game.state, table: localStorage.getItem('ember-hawk-table-fast-normal'), credits: JSON.parse(localStorage.getItem('ember-hawk-cleared') || '[]').length }));
  await p.keyboard.press('Space'); const back = await p.evaluate(() => ({ run: !!window.__proto.run }));
  T.push(['DEMO でキー → 選ぶ画面（走行はまだ始まらない）、REVERSE が開くまで ↓ は SETTINGS の行へ（順の行はない）', !m.run && m.row === 1 && m.order === 'normal', JSON.stringify(m)], ['→ で GALE FALCON、Space で走行、クレジットはブラウザの数', live.ship === 'fast' && live.order === 'normal' && live.credits === 1],
    ['面を越えると、その面はクリア済みとしてブラウザに残る', after.lv === 'snow' && after.cleared === '["farmland"]'], ['GAME OVER で表に 1 行（GALE FALCON・通常）', end.state === 'result' && /^\[\[\d+,2,0\]\]$/.test(end.table || ''), end.table],
    ['結果のあと Space で選ぶ画面', !back.run]);
  T.push(['走行中に次の面の曲を少しずつ焼く（1 回 3 ms ほど、焼く区切りの最長は 30 ms ほど、次の次はまだ）', bake.snow && !bake.jungle && bake.worst < 40, JSON.stringify(bake)]);
  const shk = await p.evaluate(() => { const P = window.__proto; P.startRun({ seed: 3, ship: 0, order: 'normal', credits: 3 }); P.step(120); P.setLives(1); P.hitPlayer('bullet'); for (let i = 0; i < 200 && P.game.state !== 'cont'; i++) P.step(1); const at = P.game.state; P.step(30); return { at, shake: P.shakeT }; });
  T.push(['CONTINUE の間は画面が揺れない（失ったときの揺れは止まる）', shk.at === 'cont' && shk.shake <= 0, JSON.stringify(shk)]);
  T.push(['ページのエラーなし', errors.length === 0, errors[0]]);
  let bad = 0; for (const [n, ok, v] of T) { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || v === undefined ? '' : ' … ' + v)); }
  await b.close(); console.log(T.length - bad + ' / ' + T.length); process.exit(bad ? 1 : 0);
})();
