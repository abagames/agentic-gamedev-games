// 巻き戻し（92-rewind）の確認。
//  1. 規則: 7 面 × 機体で、途中のあちこちから最大 10 秒戻し、その刻みの状態ハッシュが元と一致するか。そこから同じ入力で進めて、戻す前と同じ状態に着くか
//  2. 記録: 巻き戻した走行の記録（review）が、最後に残った走行としてそのまま再生できるか
//  3. 画面: R 長押し、CONTINUE と GAME OVER からの巻き戻し、ランキングに載らない（載った行は取り消す）、SETTINGS の OFF
// 使い方: node tools/rewind-test.cjs [--quick]（--quick: 面と機体を減らす）
const path = require('path'), fs = require('fs'), pw = require('playwright');
const R = path.resolve(__dirname, '..'), OUT = path.join(R, 'shots', 'rewind'), QUICK = process.argv.includes('--quick');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let pass = 0, n = 0; const errors = [];
  const check = (name, ok, info) => { n++; if (ok) pass++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' … ' + JSON.stringify(info))); };
  const open = async q => { const c = await b.newContext({ viewport: { width: 520, height: 700 } }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto('file://' + R + '/index.html' + q); await p.waitForTimeout(1200); return p; };
  // 1. every level of both orders; the input is a function of the tick, so going on after a rewind gives the same input again
  const setup = p => p.evaluate(() => {
    const P = window.__proto; P.setPaused(true);
    window.inputAt = t => { const k = Math.floor(t / 23), h = Math.sin(k * 12.9898) * 43758.5453, a = (h - Math.floor(h)) * 6.283; P.setInput(k % 5 ? Math.cos(a) : 0, k % 5 ? Math.sin(a) : 0); };
    window.runCase = (order, from, ship, secs) => {
      P.startRun({ seed: 11 + from, ship, order, credits: 9, from }); P.setLives(9999);
      const pos = P.run.pos, level = P.level.id, H = [], W = P.rewindOf, bad = []; let t = 0, tries = 0, max = 0, sum = 0, cnt = 0, worst = 0;
      const go = to => { while (t < to && P.run.pos === pos && P.game.state === 'play') { inputAt(t); P.liveTicks(1); t++; const h = P.rulesHash(); if (H[t] === undefined) H[t] = h; else if (H[t] !== h) { bad.push(['after', t]); return false; } } return true; };
      for (let s = 7; s < secs; s += 13) {
        if (!go(s * 60) || P.run.pos !== pos || P.game.state !== 'play') break;
        const was = t; W.hold(); W.frame(0.2);
        const frames = 20 + (s * 37) % 230; // 1 to over 10 s back, a frame at a time
        for (let i = 0; i < frames; i++) { const a = performance.now(); W.frame(1 / 60); const d = performance.now() - a; sum += d; cnt++; if (d > worst) worst = d; if (P.rulesHash() !== H[t = was - (W.now.p0 - W.now.p)]) { bad.push(['at', was, t]); break; } }
        max = Math.max(max, was - t); W.release(); W.frame(1); tries++;
        if (W.now) bad.push(['still rewinding']); if (bad.length) break;
        go(was); if (bad.length) break;
      }
      return { level, tries, max, ticks: t, bad, ms: +(sum / cnt).toFixed(1), worst: +worst.toFixed(1) };
    };
  });
  // the cases are independent: a few pages at once, a quarter of the CPU's threads (the times printed are then only a guide; the last one, alone, is the measure)
  const jobs = []; for (const [order, froms] of [['normal', QUICK ? [0, 4] : [0, 1, 2, 3, 4, 5, 6]], ['reverse', [6]]]) for (const from of froms) for (const ship of QUICK || order === 'reverse' ? [1] : [from % 3, (from + 1) % 3]) jobs.push([order, from, ship]);
  const results = jobs.map(() => null); let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, require('os').cpus().length >> 2)) }, async () => { const p = await open(''); await setup(p); while (next < jobs.length) { const k = next++; results[k] = await p.evaluate(([o, f, s]) => runCase(o, f, s, 260), jobs[k]); } await p.context().close(); }));
  jobs.forEach(([order, , ship], k) => { const r = results[k]; check(`${order} ${r.level} 機体${ship}: ${r.tries} 回戻し（最大 ${(r.max / 60).toFixed(1)} 秒）、状態も続きも元と一致（1 コマ平均 ${r.ms} ms、最大 ${r.worst} ms）`, !r.bad.length && r.tries > 5 && r.max === 600, r); });
  const p = await open(''); await setup(p);
  const cost = await p.evaluate(() => { const P = window.__proto; P.startRun({ seed: 5, ship: 0, order: 'normal', credits: 1 }); P.setLives(9999); const a = []; for (let t = 0; t < 9000 && P.game.state === 'play'; t++) { inputAt(t); P.liveTicks(1); if (t % 30 === 0) { const x = performance.now(); P.rewindOf.remember(); a.push(performance.now() - x); } } a.sort((x, y) => x - y); return { median: +a[a.length >> 1].toFixed(2), p95: +a[Math.floor(a.length * 0.95)].toFixed(2), max: +a[a.length - 1].toFixed(2) }; });
  console.log('     状態を1回しまう時間 (ms、0.5 秒に 1 回):', JSON.stringify(cost));
  // 2. the recording
  const q = await open('?review=1');
  const rec = await q.evaluate(async () => {
    await REVIEW.ready; const P = window.__proto; P.setPaused(true); P.setInput(0, 0); localStorage.clear();
    P.reviewRun({ seed: 21, ship: 1, order: 'normal', credits: 4 });
    const W = P.rewindOf, inp = t => { const k = Math.floor(t / 17); P.setInput(Math.sin(k * 3.1), Math.sin(k * 1.7)); }; let t = 0;
    const back = f => { W.hold(); W.frame(0.2); for (let i = 0; i < f; i++) W.frame(1 / 60); W.release(); W.frame(1); };
    for (let k = 0; k < 6; k++) { for (let i = 0; i < 500 && P.game.state === 'play'; i++) { inp(t++); P.liveTicks(1); } back(30 + k * 25); t += 1000; }
    for (let i = 0; i < 20000 && P.game.state !== 'result'; i++) { inp(t++); if (P.game.state === 'cont') P.answer(3); P.liveTicks(1); }
    const r = JSON.parse(JSON.stringify(REVIEW.runs[REVIEW.runs.length - 1])); P.clearInput();
    const rep = P.replayRun(r); return { mismatch: rep.mismatch, checked: rep.checked, ticks: r.ticks, rewinds: r.rewinds.length, ended: r.ended, summary: r.summary };
  });
  check('巻き戻した走行の記録は、残った走行としてハッシュまで一致して再生できる', rec.mismatch === null && rec.checked > 5 && rec.rewinds === 6 && rec.ended && / rewinds=6/.test(rec.summary), rec);
  // 3. the screens, with real keys and frames
  const g = await open(''), shot = async name => { await g.evaluate(() => window.__proto.draw()); const bx = await (await g.$('#cv')).boundingBox(); await g.screenshot({ path: path.join(OUT, name + '.png'), clip: bx }); };
  const st = () => g.evaluate(() => { const P = window.__proto; return { t: P.cam[2], state: P.game.state, over: P.game.over, lives: P.game.lives, dead: P.playerState.dead, rew: P.run && P.run.rewinds, credits: P.run && P.run.credits, now: !!P.rewindOf.now, i: P.rewindOf.now && P.rewindOf.now.p0 - P.rewindOf.now.p }; });
  const until = async f => { for (let i = 0; i < 100; i++) { const s = await st(); if (f(s)) return s; await g.waitForTimeout(100); } return st(); };
  const table = () => g.evaluate(() => localStorage.getItem('ember-hawk-table-standard-normal'));
  const start = credits => g.evaluate(c => { const P = window.__proto; P.clearInput(); P.setPaused(true); localStorage.setItem('ember-hawk-table-standard-normal', '[[777,1,0]]'); P.reviewRun({ seed: 9, ship: 0, order: 'normal', credits: c }); P.liveTicks(900); }, credits);
  const hold = async (key, ticks) => { await g.keyboard.down(key); const s = await until(s => s.i >= ticks); return s; }, letGo = async key => { await g.keyboard.up(key); return until(s => !s.now); };
  await start(1); const t0 = (await st()).t; let s = await hold('KeyR', 120); await shot('play'); await letGo('KeyR'); await g.evaluate(() => window.__proto.setPaused(true)); s = await st();
  check('走行中（一時停止中でも）R 長押しで戻り、放すと続く', s.t < t0 - 1 && s.t > 3 && s.rew === 1 && s.state === 'play', { t0, s });
  await start(1); await g.keyboard.press('KeyR'); s = await until(s => !s.now); await g.evaluate(() => window.__proto.setPaused(true));
  check('R を短く押しただけなら戻らず、ランキングからも外れない', s.rew === 0, s);
  await start(3); await g.evaluate(() => { const P = window.__proto; P.setLives(1); P.liveTicks(60); P.hitPlayer('bullet'); P.liveTicks(300); }); s = await st(); await shot('continue'); const c0 = s;
  await hold('Backspace', 90); await letGo('Backspace'); s = await st(); await g.evaluate(() => window.__proto.setPaused(true));
  check('CONTINUE から戻る（クレジットは減らない）', c0.state === 'cont' && s.state === 'play' && s.lives === 1 && s.dead === 0 && s.credits === c0.credits && s.t < c0.t, { c0, s });
  await start(1); await g.evaluate(() => { const P = window.__proto; P.setLives(1); P.liveTicks(60); P.hitPlayer('bullet'); P.liveTicks(30); }); const o0 = await st(), tb = JSON.parse(await table()); await shot('gameover');
  await hold('KeyR', 90); await letGo('KeyR'); await g.evaluate(() => window.__proto.setPaused(true)); s = await st(); const ta = await table();
  check('GAME OVER から戻り、載っていた行は表から消える', o0.over && tb.length === 2 && s.state === 'play' && !s.over && ta === '[[777,1,0]]', { o0, tb, s, ta });
  await g.evaluate(() => { const P = window.__proto; P.setLives(1); P.liveTicks(60); P.hitPlayer('bullet'); P.liveTicks(300); }); s = await st(); await shot('records');
  check('巻き戻した走行は GAME OVER でも表に載らない', s.over && (await table()) === '[[777,1,0]]', { s, t: await table() });
  await g.evaluate(() => { window.__proto.setRewind(false); }); await start(1); await g.keyboard.down('KeyR'); await g.waitForTimeout(400); s = await st(); await g.keyboard.up('KeyR');
  const off = await g.evaluate(() => ({ keys: window.__proto.rewindOf.hist.keys.length, kept: localStorage.getItem('ember-hawk-rewind') }));
  check('SETTINGS で OFF にすると R は効かず、状態もしまわない。設定は残る', !s.now && off.keys === 0 && off.kept === 'false', { s, off });
  // the settings row, by keys
  await g.evaluate(() => localStorage.clear()); await g.reload(); await g.waitForTimeout(1500);
  await g.keyboard.press('Space'); for (let i = 0; i < 40 && !(await g.evaluate(() => !!window.__proto.menu)); i++) await g.waitForTimeout(100);
  await g.keyboard.press('ArrowDown'); await g.keyboard.press('Space'); for (let i = 0; i < 3; i++) await g.keyboard.press('ArrowDown'); await shot('settings');
  const on0 = await g.evaluate(() => window.__proto.rewindOf.on); await g.keyboard.press('ArrowRight'); const on1 = await g.evaluate(() => window.__proto.rewindOf.on);
  check('SETTINGS の REWIND は既定 ON、← → で OFF', on0 === true && on1 === false, { on0, on1 });
  // the button of a touch screen
  const h = await open('?touch=1'); const r = await h.evaluate(async () => {
    const P = window.__proto, cv = document.getElementById('cv'), bx = cv.getBoundingClientRect(), W = P.rewindOf; cv.setPointerCapture = () => {}; P.setPaused(true); P.reviewRun({ seed: 9, ship: 0, order: 'normal', credits: 1 }); P.liveTicks(600); P.setPaused(false);
    const ev = type => cv.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: bx.left + 12 * bx.width / 240, clientY: bx.top + 308 * bx.height / 320 }));
    ev('pointerdown'); const on = !!W.now; W.frame(0.2); for (let i = 0; i < 60; i++) W.frame(1 / 60); ev('pointerup'); const held = W.now && W.now.hold; W.frame(1); return { on, held, t: P.cam[2], rew: P.run.rewinds };
  }); await h.evaluate(() => { window.__proto.setPaused(false); window.__proto.draw(); }); { const bx = await (await h.$('#cv')).boundingBox(); await h.screenshot({ path: path.join(OUT, 'touch.png'), clip: bx }); }
  check('タッチ: 左下の << を押しているあいだ戻る', r.on && r.held === false && r.rew === 1 && r.t < 8, r);
  check('ページのエラーなし', errors.length === 0, errors);
  console.log(pass + ' / ' + n + '  画面: ' + OUT);
  await b.close(); process.exit(pass === n ? 0 : 1);
})();
