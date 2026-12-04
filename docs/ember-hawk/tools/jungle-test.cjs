// 密林の河川の仕掛けの検査（隠れた砲、燃料、砲艇、ボス、面の指定）。使い方: node tools/jungle-test.cjs
const path = require('path'); let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 540, height: 720 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?lv=2&flat=1'); await p.waitForTimeout(600); await p.evaluate(() => window.__proto.setPaused(true));
  const r = await p.evaluate(() => {
    const P = window.__proto, o = { level: P.level.id };
    // 隠れた砲: 隠れている間は、撃たない・当たらない・ボットに見えない。姿を現してから最初の弾まで 1.1 秒以上
    let shotsHidden = 0, hitHidden = 0, seenHidden = 0, minTell = 99, outs = 0, burnFire = 0, n = 0;
    for (const seed of [1, 2, 3]) { P.reset(seed); P.setLives(999); const st = new Map();
      for (let i = 0; i < 9500; i++) {
        P.setInput(Math.sin(i / 70) >= 0 ? 1 : -1, i % 400 < 200 ? -0.4 : 0.4); P.step(1);
        for (const e of P.enemies) { if (e.kind !== 'n') continue; let s = st.get(e); if (!s) { s = { hp: e.hp, shots: 0, out: null, first: null }; st.set(e, s); n++; }
          if (e.hidden) { if ((e.shots || 0) > 0) shotsHidden++; if (e.hp < s.hp) hitHidden++; s.hp = e.hp; }
          else { if (s.out === null) { s.out = P.cam[2]; outs++; s.burnt = e.burnT > 0; } if (s.first === null && (e.shots || 0) > 0) { s.first = P.cam[2]; minTell = Math.min(minTell, s.first - s.out); if (e.burnT > 0) burnFire++; } } }
        const hid = P.enemies.filter(e => e.kind === 'n' && e.hidden && e.scr); for (const v of P.vis().en) for (const h of hid) if (v[2] === 'n' && Math.hypot(v[0] - h.scr[0], v[1] - h.scr[1]) < 1) seenHidden++;
      } }
    Object.assign(o, { n, outs, shotsHidden, hitHidden, seenHidden, minTell, burnFire });
    // 燃料: 壊すと近くの隠れた砲が現れ、傷つき、火のうちは撃たない
    P.reset(4); P.setLives(999); P.setInput(0, 0); let f = null, near = null; for (let i = 0; i < 2400 && !near; i++) { P.step(1); f = P.enemies.find(e => e.kind === 'fuel' && !e.dead && e.scr && e.scr[1] > 5); near = f && P.enemies.find(e => e.kind === 'n' && e.hidden && Math.hypot(e.x - f.x, e.z - f.z) < 7.5); }
    if (near) { P.kill(f); P.step(15); o.burnOut = !near.hidden; const h = near.hp; P.step(60); o.burnHurt = near.hp < h; o.burnQuiet = !(near.shots > 0); }
    // 砲艇は水の上
    let off = 0, boats = 0, lean = 0, wrong = 0; P.reset(5); P.setLives(999); for (let i = 0; i < 9000; i++) { P.step(1); if (i % 10 === 0) for (const e of P.enemies) if (e.kind === 'boat' && !e.dead) { boats++; if (P.typeAt(e.x, e.z) !== 3) off++; const fx = -Math.sin(e.yaw); if (e.state === 0 && Math.abs(e.wvx) > 0.8 && Math.abs(fx) > 0.03) { lean++; if (Math.sign(fx) !== Math.sign(e.wvx)) wrong++; } } } o.boats = boats; o.off = off; o.lean = lean; o.wrong = wrong;
    // ボス: 途中から飛んでも出る、体当たりにならない、部位が壊れて得点になる、撃破で終わる
    P.warpTo(172); P.setLives(999); const B = P.enemies.find(e => e.kind === 'B'); o.boss = !!B && !!B.boat; { let w = 0, k = 0; for (let i = 0; i < 400; i++) { P.step(1); const fx = -Math.sin(B.yaw), fz = -Math.cos(B.yaw); if (B.state === 0) { k++; if (Math.sign(fz) !== Math.sign(B.wvz) || (Math.abs(B.wvx) > 0.8 && Math.sign(fx) !== Math.sign(B.wvx))) w++; } } o.bossWay = k > 100 && w < k * 0.05; } o.noBody = P.vis().en.filter(e => e[2] === 'B').every(e => e[8] === 0);
    P.step(120); const s0 = P.game.score; P.breakPart(B, 5); o.part = P.game.score > s0 && B.parts[5].dead; B.hp = 1; P.kill(B); for (let i = 0; i < 600 && P.game.state !== 'result'; i++) P.step(1); o.end = P.game.bossResult === 'down' && P.game.state === 'result';
    // 同じ入力なら同じ結果。1面に替えて戻しても同じ
    const run = () => { P.reset(9); for (let i = 0; i < 30; i++) { P.setInput(i % 2 ? 1 : -1, 0); P.step(60); } return P.rulesHash(); }, a = run(); o.same = a === run(); P.loadLevel(0); P.reset(9); P.step(60); P.loadLevel(1); o.swap = a === run(); P.clearInput(); return o;
  });
  await b.close();
  const C = [['?lv=2 で密林の面が開く', r.level === 'jungle'], ['隠れている間は撃たない', r.shotsHidden === 0 && r.n > 24], ['隠れている間は傷つかない', r.hitHidden === 0], ['隠れている間は画面から読み取れない（ボットに見えない）', r.seenHidden === 0], ['姿を現してから最初の弾まで 1.1 秒以上', r.outs > 24 && r.minTell >= 1.05], ['炎の中では撃たない', r.burnFire === 0], ['燃料を壊すと近くの隠れた砲が現れ、傷つき、撃たない', r.burnOut && r.burnHurt && r.burnQuiet],
    ['砲艇はいつも水の上', r.boats > 500 && r.off === 0], ['砲艇の船首は進む向きに振れる（逆は 5% 未満、切り返しの途中だけ）', r.lean > 200 && r.wrong < r.lean * 0.05], ['ボスは途中から飛んでも出て、体当たりにならない', r.boss && r.noBody], ['ボスの船首は進む向き（前後と左右）', r.bossWay], ['部位の破壊が得点になり、撃破で終わる', r.part && r.end], ['同じ入力なら同じ結果、面を替えて戻しても同じ', r.same && r.swap], ['ページのエラーなし', !errors.length]];
  for (const [n, ok] of C) console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!C.every(c => c[1])) console.log(JSON.stringify(r), errors.slice(0, 3)); process.exit(C.every(c => c[1]) ? 0 : 1);
})();
