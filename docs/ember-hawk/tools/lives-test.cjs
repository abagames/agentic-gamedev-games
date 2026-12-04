// 残機・無敵・エクステンド・速さの得点の検査。使い方: node tools/lives-test.cjs（playwright が要る）
const path = require('path'); let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 700, height: 860 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(600); await p.evaluate(() => window.__proto.setPaused(true));
  const r = await p.evaluate(() => {
    const P = window.__proto, o = {}, S = P.score, live = () => P.enemies.filter(e => !e.dead && e.state === 0);
    const clear = () => { P.reset(3); P.setInput(0, 0); };
    // 1機失う → 1秒いない → 下中央に戻る → 2.5秒無敵 → また当たる
    clear(); P.step(30); P.setInput(-1, -1); P.step(40); const before = P.vis().p.slice(); P.setInput(0, 0);
    P.hitPlayer('bullet'); o.lost = P.game.lives === S.START_LIVES - 1 && P.vis().inv === -1;
    P.setInput(1, 0); P.step(30); o.noMove = P.vis().p[0] === before[0]; P.setInput(0, 0);
    P.step(Math.round(S.DEAD_T * 60) - 30 + 1); const v = P.vis(); o.back = Math.abs(v.p[0] - 120) < 0.01 && Math.abs(v.p[1] - 262) < 0.01 && v.inv > S.SAFE_T - 0.1;
    // 無敵の間は当たらない: 動かずに山場まで通し、被弾の間隔がどれも「いない時間 ＋ 無敵」以上
    clear(); P.setLives(999); P.step(60 * 100); const H = P.game.log.hits; let gap = 99; for (let i = 1; i < H.length; i++) gap = Math.min(gap, H[i] - H[i - 1]); o.hits = H.length; o.gap = gap; o.invKeeps = H.length > 10 && gap >= S.DEAD_T + S.SAFE_T - 0.05;
    // 残機0でゲームオーバー: 結果画面、得点は増えず、曲は止まる
    clear(); P.setLives(1); P.step(30); P.hitPlayer('body'); o.over = P.game.over && P.game.state === 'result' && P.game.lives === 0; { P.step(60); let n = 0; for (let i = 0; i < 180; i++) { P.step(1); if (P.shots.length) n++; } o.silent = n === 0; }
    const sc = P.game.score; P.score.add(1000); P.step(120); o.frozen = P.game.score === sc; o.music = P.bgm.want.song === null;
    P.reset(4); o.restart = P.game.lives === S.START_LIVES && !P.game.over && P.game.score === 0 && P.vis().inv === 0;
    // エクステンド: 決めた点で1機ずつ。1度に2つ越えても両方
    clear(); P.score.add(S.EXTENDS[0] - 10); const l0 = P.game.lives; P.score.add(10); o.ext1 = P.game.lives === l0 + 1; P.score.add(10); o.ext1once = P.game.lives === l0 + 1;
    P.score.add(S.EXTENDS[1] + S.EXTEND_EVERY - P.game.score); o.ext3 = P.game.lives === l0 + 3 && P.game.nextExtend === S.EXTENDS[1] + 2 * S.EXTEND_EVERY;
    // 速さの得点: 同じ敵を、出てすぐ・遅く倒す
    const kill = wait => { clear(); P.setLives(999); let e = null; for (let i = 0; i < 400 && !e; i++) { P.step(1); e = live().find(e => e.kind === 'f' && e.onT !== undefined); } e.onT = P.vis().t - wait; e.seen = true; const s = P.game.score; P.kill(e); return P.game.score - s; };
    const T = 0.31; o.mul = [0, T * 1.3, T * 2, T * 4].map(kill); o.mulOk = o.mul.join() === '400,300,200,100';
    // 耐久が上がると、許される時間も延びる
    o.hpTime = S.fastTime({ kind: 'b', hp0: 120 }) > S.fastTime({ kind: 'b', hp0: 60 });
    // ボスを壊したあとは当たらない
    clear(); P.setLives(3); P.warpTo(180); P.setLives(3); const B = P.enemies.find(e => e.kind === 'B'); B.hp = 1; P.kill(B); for (let i = 0; i < 400 && !P.game.bossDone; i++) P.step(1); const h = P.game.lives; P.step(200); o.safeAfterBoss = P.game.lives === h && P.game.bossResult === 'down';
    // 撃破した瞬間から、崩れている間も当たらない（弾を自機に重ね続ける）。撃破しなければ同じ重ね方で当たる（対照）
    const over = (lv, kill) => { P.loadLevel(lv); P.reset(4); P.setLives(99); P.setInput(0, 0); P.warpTo(P.level.bossT + 10); P.setLives(99); for (let i = 0; i < 900; i++) { P.setPlayer(12, 300); P.step(1); const v = P.vis(); if (v.inv === 0 && v.eb.length > 6 && P.game.boss.state === 0) break; } if (kill) P.kill(P.game.boss); const h0 = P.game.hits; let n = 0; for (let i = 0; i < 400 && P.game.state !== 'result'; i++) { const v = P.vis(), e = v.eb.find(e => e[0] > 14 && e[0] < 226 && e[1] > 44 && e[1] < 300); if (e && v.inv === 0) { P.setPlayer(e[0] + e[2] / 60, e[1] + e[3] / 60); n++; } P.step(1); } return [n, P.game.hits - h0]; };
    o.after = [0, 1].map(lv => [over(lv, false), over(lv, true)]); o.safeAtOnce = o.after.every(([no, yes]) => no[1] > 0 && yes[0] > 20 && yes[1] === 0); P.loadLevel(0);
    // 同じ種・同じ入力なら、死んでも同じ結果
    const run = () => { P.reset(77); const hs = []; for (let i = 0; i < 60 && P.game.state !== 'result'; i++) { P.setInput(i % 4 < 2 ? 1 : -1, 0); P.step(60); hs.push(P.rulesHash()); } return [hs.join(), P.game.lives, P.game.hits]; };
    const a = run(), c = run(); o.same = a[0] === c[0]; o.died = a[2]; P.clearInput(); return o;
  });
  // 画面: 残機の絵、得点、GAME OVER
  await p.evaluate(() => { const P = window.__proto; P.reset(5); P.setInput(0, -0.3); P.step(170); P.clearInput(); P.setInput(0, 0); }); await p.waitForTimeout(700); await p.screenshot({ path: path.resolve(__dirname, '..', 'shots', 'lives-play.png') });
  await p.evaluate(() => { const P = window.__proto; P.setLives(1); P.hitPlayer('bullet'); P.step(20); }); await p.waitForTimeout(700); await p.screenshot({ path: path.resolve(__dirname, '..', 'shots', 'lives-over.png') });
  // 点数は敵弾を隠さない: 弾の真上に点数を重ねて、HUD の画素を見る
  await p.evaluate(() => window.__proto.setPaused(false)); await p.waitForTimeout(200);
  const cut = await p.evaluate(async () => {
    const P = window.__proto; P.setPaused(true); P.reset(8); P.setLives(999); P.setInput(0, 0); for (let i = 0; i < 4000 && P.vis().eb.filter(b => b[1] > 60 && b[1] < 220 && b[0] > 30 && b[0] < 210).length < 1; i++) P.step(1);
    const e = P.vis().eb.find(b => b[1] > 60 && b[1] < 220 && b[0] > 30 && b[0] < 210), hx = document.getElementById('hudcv').getContext('2d'), alpha = (x, y, w, h) => { const d = hx.getImageData(x, y, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
    P.pops.length = 0; P.pops.push({ x: e[0], y: e[1] + 1, s: '8888', mul: 4, t: P.vis().t }); await new Promise(r => setTimeout(r, 1500));
    return { on: alpha(Math.round(e[0]) - 2, Math.round(e[1]) - 2, 5, 5), around: alpha(Math.round(e[0]) - 14, Math.round(e[1]) - 6, 28, 12) };
  });
  await b.close();
  const C = [['被弾で1機減り、自機が消える', r.lost], ['いない間は動かない', r.noMove], ['1秒後に下中央へ、無敵で戻る', r.back], ['無敵の間は減らない', r.invKeeps], ['残機0でゲームオーバー', r.over], ['ゲームオーバーの後は撃たない', r.silent], ['ゲームオーバーのあと得点は増えない', r.frozen], ['ゲームオーバーで曲が止まる', r.music], ['やり直しで残機が戻る', r.restart],
    ['エクステンドは決めた点で1回だけ', r.ext1 && r.ext1once], ['一度に2つ越えても両方増える', r.ext3], ['速く倒すほど高得点（4・3・2・1倍）', r.mulOk], ['耐久が高いほど許される時間が長い', r.hpTime], ['ボスを壊したあとは当たらない', r.safeAfterBoss], ['撃破した瞬間から、崩れている間も当たらない（両面。撃破しなければ当たる）', r.safeAtOnce], ['同じ入力なら同じ結果（死んだあとも）', r.same && r.died > 0], ['点数は敵弾を隠さない', cut.on === 0 && cut.around > 20], ['ページのエラーなし', !errors.length]];
  for (const [n, ok] of C) console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!C.every(c => c[1])) console.log(JSON.stringify(r), JSON.stringify(cut), errors.slice(0, 4));
  process.exit(C.every(c => c[1]) ? 0 : 1);
})();
