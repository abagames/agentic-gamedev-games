// アドレスからの走行の検査（?level=N、?order=reverse、その両方）: 始まる面と位置、そこから最後まで続くこと、REVERSE の農地のあとの真のボス、
// ブラウザに何も残さないこと、R で同じ面から始め直すこと、途中から始めた走行の録画が再生で一致すること。使い方: node docs/ember-hawk/tools/url-run-test.cjs
const path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/';
const NORMAL = ['farmland', 'snow', 'jungle', 'city', 'desert', 'harbour', 'fleet'], REV = NORMAL.slice().reverse();
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [], C = [];
  const open = async q => {
    const p = await b.newPage({ viewport: { width: 540, height: 720 } }); p.on('pageerror', e => errors.push(q + ': ' + e.message));
    await p.goto('file://' + R + 'index.html' + q); await p.waitForTimeout(500);
    await p.evaluate(() => { localStorage.clear(); window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; });
    await p.focus('body'); await p.keyboard.press('Space'); return p;
  };
  // 面を早く終える: ボスを済んだことにして 4 秒進める（run-test と同じ）
  const walk = p => p.evaluate(() => {
    const P = window.__proto, r = P.run, o = { at: r && { order: r.order, pos: r.pos, from: r.from, live: r.live, ship: P.ship.id, level: P.level.id, cam: P.cam[2] } }, ids = [P.level.id];
    for (let i = 0; i < 8 && P.game.state !== 'result'; i++) { P.step(1); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; P.step(4 * 60 + 2); if (P.game.state !== 'result') ids.push(P.level.id); }
    o.ids = ids; o.all = P.game.state === 'result' && !!P.game.allClear;
    o.kept = ['cleared', 'reverse', 'table-' + P.ship.id + '-' + (r ? r.order : 'normal')].filter(k => localStorage.getItem('ember-hawk-' + k) !== null);
    return o;
  });
  for (const order of ['normal', 'reverse']) {
    const bad = [];
    for (let n = 1; n <= 7; n++) {
      const p = await open(`?level=${n}${order === 'reverse' ? '&order=reverse' : ''}&ship=2`), o = await walk(p), list = order === 'reverse' ? REV : NORMAL;
      const from = list.indexOf(NORMAL[n - 1]), want = list.slice(from);
      const ok = o.at && o.at.order === order && o.at.pos === from && o.at.level === NORMAL[n - 1] && o.at.ship === 'fast' && o.at.live === false && o.ids.join() === want.join() && o.all && !o.kept.length;
      if (!ok) bad.push(n + ' ' + JSON.stringify(o));
      await p.close();
    }
    C.push([`${order === 'reverse' ? '?level=N&order=reverse' : '?level=N'}（N=1〜7）: その面から${order === 'reverse' ? ' REVERSE の順で' : ''}始まり、選んだ機種で最後まで続き、ブラウザに何も残さない`, !bad.length, bad.join(' | ')]);
  }
  { const p = await open('?order=reverse'), o = await walk(p); C.push(['?order=reverse だけで REVERSE を 1 面目（艦隊）から', o.at && o.at.order === 'reverse' && o.at.pos === 0 && o.at.level === 'fleet' && o.ids.join() === REV.join(), JSON.stringify(o.at)]); await p.close(); }
  { // REVERSE の農地（level=1&order=reverse）のボスは真のボス
    const p = await open('?level=1&order=reverse'); const r = await p.evaluate(() => { const P = window.__proto; P.setLives(999); for (let i = 0; i < 60 * 400 && !P.game.boss; i++) P.step(1); const B = P.game.boss; return { pos: P.run.pos, truef: !!(B && B.truef) }; });
    C.push(['?level=1&order=reverse: REVERSE の 7 面目、ボスは真のボス', r.pos === 6 && r.truef, JSON.stringify(r)]); await p.close();
  }
  { // R: 同じ面から、新しい種で
    const p = await open('?level=4'); const a = await p.evaluate(() => ({ seed: window.__proto.run.seed0, pos: window.__proto.run.pos })); await p.evaluate(() => window.__proto.step(120));
    await p.keyboard.press('KeyP'); await p.keyboard.press('Escape'); await p.keyboard.press('Space'); for (let i = 0; i < 30 && !(await p.evaluate(() => window.__proto.run && window.__proto.cam[2] < 0.1)); i++) await p.waitForTimeout(100); // P, Esc: the title; a key: the same level again (R no longer, 76-keys)
    const c = await p.evaluate(() => ({ seed: window.__proto.run.seed0, pos: window.__proto.run.pos, t: window.__proto.cam[2], lv: window.__proto.level.id }));
    C.push(['P、Esc でタイトル、キーで同じ面（都市）から始め直す（種は新しく）', c.pos === 3 && a.pos === 3 && c.lv === 'city' && c.t < 0.1 && c.seed !== a.seed, JSON.stringify([a, c])]);
    // 途中から始めた走行の録画: 種に from が入り、再生が一致する（面の移りを含む）
    const r = await p.evaluate(() => {
      const P = window.__proto, inputs = [], hashes = []; let T = 0, cur = null;
      P.startRun({ seed: 4242, ship: 2, order: 'reverse', credits: 3, from: 4 });
      const sd = JSON.parse(JSON.stringify(P.reviewSeed ? P.reviewSeed() : { seed: 4242, run: 'reverse', ship: 2, credits: 3, from: 4 }));
      const step = inp => { const k = JSON.stringify(inp); if (k !== cur) { inputs.push([T, inp]); cur = k; } P.replayTick(inp); T++; if (T % 60 === 0) hashes.push([T, P.rulesHash()]); };
      for (let i = 0; i < 60 * 200 && P.run.pos === 4; i++) step([i % 90 < 45 ? 2.8125 : -2.8125, 0, i % 600 === 599 ? 2 : 0]);
      const lv = P.level.id; for (let i = 0; i < 600; i++) step([0, 0, 0]);
      const rr = P.replayRun({ seed: sd, ticks: T, inputs, hashes, end: { hash: P.rulesHash() } });
      return { sd, lv, start: 'jungle', mismatch: rr.mismatch, checked: rr.checked, pos: rr.run && rr.run.pos };
    });
    C.push(['途中から（REVERSE の 5 面目、密林）の走行の録画は再生が一致し、面の移りも再現する', r.mismatch === null && r.checked > 30, JSON.stringify(r)]);
    await p.close();
  }
  { // ?lv=N は今までどおりその面だけ（走行なし）
    const p = await open('?lv=4'); const r = await p.evaluate(() => ({ run: !!window.__proto.run, lv: window.__proto.level.id })); C.push(['?lv=4 は雪原だけ（走行にならない）', !r.run && r.lv === 'snow', JSON.stringify(r)]); await p.close();
  }
  C.push(['ページのエラーなし', !errors.length, errors.slice(0, 3).join(' | ')]);
  for (const [n, ok, d] of C) console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || !d ? '' : '  ' + d));
  console.log(C.filter(c => c[1]).length + ' / ' + C.length);
  await b.close(); process.exit(C.every(c => c[1]) ? 0 : 1);
})();
