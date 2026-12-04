// 3 機種の検査（速さ、武装、記録、再生）。使い方: node docs/ember-hawk/tools/ship-test.cjs
const path = require('path'); const pw = require('playwright'); const R = path.resolve(__dirname, '..') + '/';
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [], C = [];
  const open = async q => { const p = await b.newPage({ viewport: { width: 540, height: 720 } }); p.on('pageerror', e => errors.push(e.stack || e.message)); await p.goto('file://' + R + 'index.html' + (q ? q + '&lv=1' : '?lv=1')); await p.waitForTimeout(500); await p.evaluate(() => window.__proto.setPaused(true)); return p; };
  for (const i of [0, 1, 2]) {
    const p = await open(i ? '?ship=' + (i + 1) : '');
    const id = await p.evaluate(() => window.__proto.ship.id); C.push([`?ship=${i + 1} で ${['standard', 'fast', 'power'][i]}`, id === ['standard', 'fast', 'power'][i]]);
    // キー（本物の入力）: 軸ごとに機種の速さ、斜めは 1.4 倍
    const speed = await p.evaluate(() => window.__proto.ship.speed), tick = Math.round(speed / 60 * 16) / 16;
    await p.focus('body'); await p.keyboard.press('ArrowLeft'); await p.evaluate(() => window.__proto.setPaused(true));
    const pos = () => p.evaluate(() => window.__proto.vis().p.slice());
    await p.evaluate(() => window.__proto.setPlayer(120, 200)); await p.keyboard.down('ArrowRight'); await p.keyboard.down('ArrowUp'); let a = await pos(); await p.evaluate(() => window.__proto.liveTicks(10)); let z = await pos(); await p.keyboard.up('ArrowRight'); await p.keyboard.up('ArrowUp');
    C.push([`${id}: キーは軸ごとに ${tick} px/刻み`, Math.abs(z[0] - a[0] - 10 * tick) < 1e-6 && Math.abs(a[1] - z[1] - 10 * tick) < 1e-6, z[0] - a[0]]);
    // ドラッグ: 大きく引いても同じ上限。着いたら止まる
    const cv = await p.locator('#cv').boundingBox(); await p.evaluate(() => window.__proto.setPlayer(60, 250)); await p.mouse.move(cv.x + cv.width * 0.3, cv.y + cv.height * 0.8); await p.mouse.down(); await p.mouse.move(cv.x + cv.width * 0.7, cv.y + cv.height * 0.5);
    const d = []; let last = await pos(); for (let k = 0; k < 120; k++) { await p.evaluate(() => window.__proto.liveTicks(1)); const q = await pos(); d.push(Math.max(Math.abs(q[0] - last[0]), Math.abs(q[1] - last[1]))); last = q; }
    await p.mouse.up(); C.push([`${id}: ドラッグも同じ上限、着いたら止まる`, Math.max(...d) <= tick + 1e-6 && Math.max(...d) >= tick - 1e-6 && d[119] === 0, Math.max(...d)]);
    const r = await p.evaluate(() => {
      const P = window.__proto, o = {}, G = P.ship.guns; P.loadLevel(0); P.reset(5); P.setLives(99); P.setInput(0, 0); let over = false, seen = G.map(() => 0), max = G.map(() => 0);
      for (let i = 0; i < 600; i++) { P.step(1); G.forEach((g, k) => { const n = P.shots.filter(q => q.g === k).length; if (n > g.max) over = true; max[k] = Math.max(max[k], n); seen[k] += n; }); }
      o.capOk = !over; o.max = max; o.all = seen.every(n => n > 0);
      const st = P.shots.filter(q => G[q.g].s.every(([, a]) => a === 0)); o.straight = st.every(q => q.vx === 0);
      P.clearInput(); return o;
    });
    C.push([`${id}: どの砲も撃ち、画面の数の上限を守る`, r.capOk && r.all, JSON.stringify(r.max)]); C.push([`${id}: 直進砲は横へ流れない`, r.straight]);
    const h = await p.evaluate(() => { const P = window.__proto, one = () => { P.reset(21); P.setLives(99); const o = []; for (let i = 0; i < 40; i++) { P.setInput(i % 4 < 2 ? 1 : -1, i % 3 ? 0.3 : -0.3); P.step(60); o.push(P.rulesHash()); } P.clearInput(); return o.join(); }; return [one(), one()]; });
    C.push([`${id}: 同じ種と入力で同じ結果`, h[0] === h[1]]);
    // 壊れた自機の破片・影・残りの描画で落ちない
    await p.evaluate(() => { const P = window.__proto; P.reset(3); P.setLives(5); P.step(60); P.hitPlayer('bullet'); P.step(30); }); await p.waitForTimeout(200);
    await p.evaluate(() => { const P = window.__proto; P.reset(5); P.setLives(99); P.warpTo(44); P.setInput(0, -.05); P.step(30); P.setLives(3); P.clearInput(); }); await p.waitForTimeout(900);
    await p.screenshot({ path: R + `shots/ship-${id}.png` });
    const s = await p.evaluate(() => { const P = window.__proto; P.replayRun({ seed: 5, ticks: 60, inputs: [], hashes: [] }); const a = P.ship.id; P.replayRun({ seed: { seed: 5, ship: 2 }, ticks: 60, inputs: [], hashes: [] }); return [a, P.ship.id, P.summaryLine()]; });
    C.push([`${id}: 機種の無い記録は STANDARD、有る記録はその機種で再生`, s[0] === 'standard' && s[1] === 'power' && / ship=power /.test(s[2])]);
    await p.close();
  }
  C.push(['ページのエラーなし', errors.length === 0, errors[0]]); let bad = 0; for (const [n, ok, v] of C) { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || v === undefined ? '' : ' … ' + v)); } await b.close(); console.log(C.length - bad + ' / ' + C.length); process.exit(bad ? 1 : 0);
})();
