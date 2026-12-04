// 真のボス（本気の要塞）の検査（TRUE_BOSS_DESIGN.md）。使い方: node docs/ember-hawk/tools/trueboss-test.cjs
//   ?trueboss=1 でボスだけ / 重さのある動き / 炎と推力の一致 / 段階ごとの動き / 突進の列と機体の当たり / 3 機種で倒せる / 画面の外から撃たない・長く黙らない /
//   録画の再生が一致する / REVERSE の農地で要塞の代わりに出て、面の打ち切りで終わらず、倒せば走行が終わる / 通常の順の農地は元の要塞で、見た目は同じ / 音楽
const path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/', { POLICY_SRC, PROFILES } = require('./balance.cjs');
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [], T = [];
  const open = async q => { const p = await b.newPage({ viewport: { width: 540, height: 720 } }); p.on('pageerror', e => errors.push(e.message)); await p.goto('file://' + R + 'index.html' + q); await p.waitForTimeout(600); await p.evaluate(() => { localStorage.clear(); window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); return p; };
  // 1. ボスだけ: 2.5 秒で出て、ほかの敵は出ない。重さのある動き、炎と動きの一致、段階ごとの動き、突進
  let p = await open('?trueboss=1');
  const a = await p.evaluate(() => {
    const P = window.__proto, o = {}; P.reset(5); P.setLives(999);
    const boss = () => P.game.boss && P.game.boss.truef ? P.game.boss : null, still = (x = 120, y = 290) => { P.player.inv = 9; P.setPlayer(x, y); P.replayTick([0, 0, 0]); };
    P.step(150); o.before = !boss(); P.step(10); o.at = !!boss(); o.alone = P.game.spawned === 1; o.seed = JSON.stringify(P.runSeed(5));
    const e = boss(); for (let i = 0; i < 60 * 10 && !e.in; i++) still(); o.entered = e.in;
    const C = P.TRUEF, dt = 1 / 60, seen = { 1: {}, 2: {}, 3: {} }, lunges = [], rings = { 1: 0, 2: 0, 3: 0 }; let acc = 0, jerk = 0, vel = 0, jets = 0, n = 0, pa = [e.ax, e.ay];
    for (const ph of [1, 2, 3]) {
      for (let i = 0; i < 60 * 25; i++) {
        const m0 = e.mv; still(i % 400 < 200 ? 80 : 160);
        if (ph > 1) { e.parts[5].dead = e.parts[6].dead = true; } e.hp = Math.min(e.hp, e.max * [1, 0.6, 0.3][ph - 1]);
        const k = e.phase >= 3 ? 1.3 : 1, am = C.amax * k; n++;
        // 重さ: 加速度に上限があり、その変化もゆっくり。速さにも上限
        if (Math.abs(e.ax) > am + 1e-6 || Math.abs(e.ay) > am + 1e-6) acc++;
        if (Math.abs(e.ax - pa[0]) > am / C.jerkT * dt + 1e-6 || Math.abs(e.ay - pa[1]) > am / C.jerkT * dt + 1e-6) { jerk++; (o.jk = o.jk || []).push([e.phase, e.mv.k, +(e.ax - pa[0]).toFixed(3), +(e.ay - pa[1]).toFixed(3), +(am / C.jerkT * dt).toFixed(3)]); }
        if (Math.abs(e.vx) > C.vmax * k * 1.05 || Math.abs(e.vy) > C.vmax * k * 1.05) vel++; pa = [e.ax, e.ay];
        // 炎は推力そのもの: 前へ押すときだけ主機が伸び、後ろへは機首、横へは押す向きと逆の翼端
        const J = P.truefJets(e), ey = Math.abs(e.ay) > 1e-3, ex = Math.abs(e.ax) > 1e-3; if (!(e.surge > 0) && (ey && ((J.main > C.idle + 1e-9) !== (e.ay > 0) || (J.nose > 0) !== (e.ay < 0)) || ex && ((J.left > 0) !== (e.ax > 0) || (J.right > 0) !== (e.ax < 0)))) { jets++; (o.jbad = o.jbad || []).push([e.mv.k, e.surge, e.ax, e.ay, J.main, J.nose, J.left, J.right].map(v => typeof v === 'number' ? +v.toFixed(3) : v)); }
        const m = e.mv; if (m.k !== 'hold' && m.k !== 'enter' && m.k !== 'change') seen[e.phase][m.k] = 1;
        for (const b of P.bulletsRaw) if (!b.seenR) { b.seenR = 1; if (b.c === 3) rings[e.phase]++; }
        if (m !== m0 && m.k === 'lunge') lunges.push({ cx: m.cx, ship: P.player.sx, low: 0, m });
        if (m !== m0 && m.k === 'change' && m0.k === 'lunge') for (const l of lunges) if (l.m === m0) l.cut = true; // a change of phase breaks off a lunge
        for (const l of lunges) if (l.m === e.mv) l.low = Math.max(l.low, e.py);
      }
    }
    o.weight = { n, acc, jerk, vel, jets }; o.seen = seen; o.rings = rings; o.lunges = lunges.filter(l => !l.cut).map(l => [Math.round(l.cx), Math.round(l.ship), Math.round(l.low)]);
    // 突進: その列の自機に機体が当たる
    P.reset(6); P.setLives(999); for (let i = 0; i < 60 * 8; i++) still(); const f = boss(); f.parts[5].dead = f.parts[6].dead = true; f.hp = f.max * 0.3; // a fresh one, before it would leave
    let got = 0; const h0 = P.game.hits;
    for (let i = 0; i < 60 * 40 && !got; i++) { const m = f.mv; if (m.k === 'lunge' && m.st === 0) { for (let k = 0; k < 60 * 6 && f.mv === m; k++) { P.player.inv = P.game.hits > h0 ? 9 : 0; P.setPlayer(m.cx, 200); P.replayTick([0, 0, 0]); } got = 1; } else still(); }
    o.lungeHit = P.game.hits > h0;
    P.reset(7); P.setLives(999); for (let i = 0; i < 60 * 8; i++) still(); const g = boss(); const ch = { at70: 0, still: 1, fired: 0, surge: 0 };
    for (let i = 0; i < 60 * 3; i++) { g.hp = g.max * 0.72; still(); } const p1 = g.phase; g.hp = g.max * 0.69; still(); ch.at70 = p1 === 1 && g.phase === 2;
    for (let i = 0; i < 60 * 5 && g.mv.k === 'change'; i++) { const n0 = P.bulletsRaw.length, nb = P.bulletsRaw.filter(b => b.src === g).length; still(); if (g.surge > 0) { ch.surge++; const J = P.truefJets(g); if (Math.hypot(g.vx, g.vy) > 10 || Math.min(J.main, J.nose, J.left, J.right) <= 0) { ch.still = 0; ch.why = ch.why || [+g.surge.toFixed(3), Math.round(g.vx), Math.round(g.vy), J]; } } if (P.bulletsRaw.filter(b => b.src === g).length > nb) ch.fired++; }
    o.change = ch;
    return o;
  });
  T.push(['?trueboss=1: 2.5 秒で真のボスだけが出る。録画の種に trueboss が残る', a.before && a.at && a.alone && /"trueboss":1/.test(a.seed), JSON.stringify([a.before, a.at, a.alone, a.seed])]);
  T.push(['上から入ってきて、止まってから撃ち始める', a.entered]);
  T.push(['重さ: 加速度と速さに上限があり、加速度はゆっくり変わる', a.weight.acc === 0 && a.weight.jerk === 0 && a.weight.vel === 0, JSON.stringify(a.weight) + ' ' + JSON.stringify(a.jk || [])]);
  T.push(['炎と動きの一致: 主機・機首・左右の翼端の炎は、その向きの推力があるときだけ出る', a.weight.jets === 0, JSON.stringify(a.weight) + ' ' + JSON.stringify(a.jbad || [])]);
  T.push(['段階の変わり目（体力 70% で段階 2）: 止まって全部の噴射口を 1 秒噴かせ（動かない）、その間は撃たない', a.change.at70 && a.change.surge > 50 && a.change.still && a.change.fired === 0, JSON.stringify(a.change)]);
  T.push(['輪は段階 1 だけ（段階 2 は幕と扇、段階 3 は絞り込む斉射）', a.rings[1] > 0 && a.rings[2] === 0 && a.rings[3] === 0, JSON.stringify(a.rings)]);
  T.push(['段階 1 は横移動だけ。段階 2・3 で突進が加わる', a.seen[1].shift && !a.seen[1].lunge && a.seen[2].lunge && a.seen[3].lunge, JSON.stringify(a.seen)]);
  T.push(['突進: 選んだときの自機の列へ、画面の下の方まで来る。その列の自機に機体が当たる', a.lunges.length >= 3 && a.lunges.every(([cx, sx, low]) => Math.abs(cx - Math.max(64, Math.min(176, sx))) < 1 && low > 160) && a.lungeHit, JSON.stringify(a.lunges.slice(0, 5)) + ' hit ' + a.lungeHit]);
  await p.close();
  // 2. 3 機種でボットが倒せる、画面の外から撃たない、長く黙らない、録画の再生が一致する
  for (const ship of [1, 2, 3]) {
    p = await open('?trueboss=1&ship=' + ship);
    const r = await p.evaluate(({ src, prof }) => {
      const P = window.__proto, f = (0, eval)(src)('you_s3', prof), q = v => Math.round(v * 16) / 16;
      // 録画と再生: 残機は変えずに 40 秒
      P.reset(8); const ins = [], hs = []; let cur = null, T = 0;
      while (T < 60 * 40 && P.game.state === 'play') { const sp = P.ship.speed / 60, a = f(P.vis(), T), l = Math.hypot(a.x, a.y) || 1, inp = [q(a.x / l * sp), q(a.y / l * sp), 0], k = JSON.stringify(inp); if (k !== cur) { ins.push([T, inp]); cur = k; } P.replayTick(inp); T++; if (T % 60 === 0) hs.push([T, P.rulesHash()]); }
      const rep = { seed: P.runSeed(8), ticks: T, inputs: ins, hashes: hs, end: { hash: P.rulesHash() } }, rr = P.replayRun(rep), replay = rr.mismatch === null ? rr.checked : 'ずれ ' + rr.mismatch;
      // 倒せるか: 残機を増やして最後まで
      P.reset(3); P.setLives(999); T = 0; let last = 0, silent = 0, off = 0; const seen = new WeakSet();
      while (!P.game.bossDone && T < 60 * 110) {
        const sp = P.ship.speed / 60, a = f(P.vis(), T), l = Math.hypot(a.x, a.y) || 1; P.replayTick([q(a.x / l * sp), q(a.y / l * sp), 0]); T++;
        const e = P.game.boss; let fresh = 0; for (const s of P.bulletsRaw) if (!seen.has(s)) { seen.add(s); fresh++; if (s.x < -16 - 4 || s.x > 240 + 16 + 4 || s.y < -4) off++; }
        if (e && e.truef && e.in && e.state === 0 && !e.fleeing && e.mv.k !== 'change') { if (fresh) last = T; else silent = Math.max(silent, (T - last) / 60); } else last = T;
      }
      return { res: P.game.bossResult, t: +(T / 60).toFixed(1), lost: P.game.hits, silent: +silent.toFixed(2), off, replay };
    }, { src: POLICY_SRC, prof: PROFILES.you_s3 });
    T.push([`機種 ${ship}: you_s3 が倒す（110 秒まで）、画面の外から撃たない、2.5 秒より長く黙らない、再生が一致する`, r.res === 'down' && r.off === 0 && r.silent < 2.5 && typeof r.replay === 'number', JSON.stringify(r)]);
    await p.close();
  }
  // 3. REVERSE の農地: 要塞の代わりに出る。面の打ち切りで終わらず、倒せば走行が終わる。通常の順の農地は元の要塞で、見た目は同じ
  p = await open('');
  const c = await p.evaluate(() => {
    const P = window.__proto, o = {}, look = e => e.model.length + ':' + [...new Set(e.model.map(v => v.c.join(',')))].sort().join('|');
    const finish = () => { P.step(1); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; P.step(4 * 60 + 2); };
    const toBoss = () => { for (let i = 0; i < 60 * 200 && !(P.game.boss && P.game.boss.state === 0); i++) P.step(1); return P.game.boss; };
    P.startRun({ seed: 4, ship: 0, order: 'reverse', credits: 8 }); P.setLives(999);
    for (let i = 0; i < 6; i++) finish(); o.farm = P.level.id === 'farmland';
    const e = toBoss(); o.came = !!(e && e.truef); o.one = P.game.boss === e; const lookT = e && look(e);
    o.cap = P.levelCap; const t1 = P.levelCap + 2; for (let i = 0; i < Math.ceil((t1 - P.vis().t) * 60); i++) P.replayTick([0, 0, 0]); o.capKept = P.game.state === 'play' && !e.dead;
    P.kill(e); P.step(60 * 9); o.end = P.game.state === 'result' && P.game.allClear; o.trueLog = !!P.game.log.trueBoss;
    P.startRun({ seed: 4, ship: 0, order: 'normal', credits: 8 }); P.setLives(999); const g = toBoss(); o.normalPlain = !!g && !g.truef; o.sameLook = !!g && look(g) === lookT;
    return o;
  });
  T.push(['REVERSE の 7 面目（農地）で、要塞の代わりに真のボスが出る。面の打ち切り時刻では終わらない', c.farm && c.came && c.one && c.capKept, JSON.stringify(c)]);
  T.push(['真のボスを倒すと走行が終わる（全面クリア）', c.end && c.trueLog]);
  T.push(['通常の順の農地は元の要塞。真のボスと見た目（ボクセルと色）が同じ', c.normalPlain && c.sameLook]);
  // 音楽: 真のボスは final、REVERSE の艦隊のボスは boss（通常の順の艦隊は final のまま）
  p = await open('?trueboss=1'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(200); // leave the demo: nothing plays there since 73-quiet
  const m = await p.evaluate(() => {
    const P = window.__proto, o = {}; P.reset(2); P.setLives(999); P.step(120); o.before = P.bgmWant().song; P.step(60 * 5); o.during = P.bgmWant().song;
    const farmSong = () => { P.startRun({ seed: 2, ship: 0, order: 'reverse', credits: 8 }); P.setLives(999); for (let i = 0; i < 6; i++) { P.step(1); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; P.step(4 * 60 + 2); } for (let i = 0; i < 60 * 230 && !(P.game.boss && P.game.boss.state === 0); i++) P.step(1); P.step(60 * 5); return P.level.id + ':' + P.bgmWant().song; };
    const fleetSong = order => { P.startRun({ seed: 2, ship: 0, order, credits: 8 }); P.setLives(999); if (order === 'normal') { for (let i = 0; i < 6; i++) { P.step(1); const g = P.game; g.bossDone = P.cam[2]; g.bossResult = 'down'; P.step(4 * 60 + 2); } } for (let i = 0; i < 60 * 230 && !(P.game.boss && P.game.boss.state === 0); i++) P.step(1); P.step(60 * 5); return P.level.id + ':' + P.bgmWant().song; };
    o.farmRev = farmSong(); o.fleetRev = fleetSong('reverse'); o.fleetNorm = fleetSong('normal');
    return o;
  });
  T.push(['音楽: 真のボスは final（?trueboss=1 では出る前は無音、REVERSE の農地でも final）、REVERSE の艦隊のボスは boss、通常の順の艦隊は final', m.before === null && m.during === 'final' && m.farmRev === 'farmland:final' && m.fleetRev === 'fleet:boss' && m.fleetNorm === 'fleet:final', JSON.stringify(m)]);
  await p.close();
  T.push(['ページのエラーなし', errors.length === 0, errors[0]]);
  for (const [n, ok, v] of T) console.log((ok ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' … ' + v : ''));
  console.log(T.filter(t => t[1]).length + ' / ' + T.length);
  await b.close(); process.exit(T.every(t => t[1]) ? 0 : 1);
})();
