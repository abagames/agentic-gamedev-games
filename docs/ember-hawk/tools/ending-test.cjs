// 走行の終わり（SCREENS_DESIGN.md 7, 9）: 通常順を終えたときの退場・面の一覧・REVERSE OPEN（最初の1回だけ）、REVERSE で真のボスを壊したときの夕暮れの着陸と THE END、
// 逃げられたときは一覧だけ、GAME OVER、そのあと記録、タイトル。最初の選ぶ画面で STAGE ORDER が REVERSE で NEW。絵は shots/ending/ に。
// 面は走行の位置を書き換えて飛ばす（規則の外の確認だけ）。使い方: node tools/ending-test.cjs
const path = require('path'), fs = require('fs'), pw = require('playwright');
const R = path.resolve(__dirname, '..'), OUT = path.join(R, 'shots', 'ending');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 520, height: 700 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  let pass = 0, n = 0;
  const check = (name, ok, info) => { n++; if (ok) pass++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' … ' + JSON.stringify(info))); };
  const shot = async (name, t) => { await p.evaluate(t => { const P = window.__proto; P.setPaused(true); P.endAt(t); P.draw(); }, t); await p.waitForTimeout(150); const bx = await (await p.$('#cv')).boundingBox(); await p.screenshot({ path: path.join(OUT, name + '.png'), clip: bx }); return p.evaluate(() => window.__proto.endPhase && window.__proto.endPhase.k); };
  const menuOpen = async () => { for (let i = 0; i < 40 && !(await p.evaluate(() => !!window.__proto.menu)); i++) await p.waitForTimeout(100); };
  // a run from the choice, then to its last level and through it: each level's boss down at once
  const toEnd = async (bossLast, cont) => {
    await p.evaluate(() => { const P = window.__proto; P.setPaused(true); P.run.pos = 5; P.liveTicks(30); P.game.score = 300000; P.game.bossDone = P.cam[2]; P.game.bossResult = 'down'; P.liveTicks(300); });
    if (cont) await p.evaluate(() => { const P = window.__proto; P.run.lost = 120000; P.run.cont = 1; });
    return p.evaluate(b => { const P = window.__proto; P.liveTicks(30); P.game.bossDone = P.cam[2]; P.game.bossResult = b; P.liveTicks(300); return { state: P.game.state, all: P.game.allClear, lv: P.run.levels.map(r => r[0]), ph: P.endPhase && P.endPhase.k, rev: localStorage.getItem('ember-hawk-reverse'), revNew: P.run.revNew }; }, bossLast);
  };
  await p.goto('file://' + R + '/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);
  // normal order, first clear
  await p.focus('body'); await p.keyboard.press('Space'); await menuOpen(); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  let s = await toEnd('down', true);
  check('通常順の最後の面（艦隊）のあと ALL CLEAR、REVERSE が開き、最初の1回と覚える', s.state === 'result' && s.all && s.lv[s.lv.length - 1] === 'fleet' && s.rev === 'true' && s.revNew, s);
  const k1 = await shot('normal-fly', 1.1), k2 = await shot('normal-list', 6), k3 = await shot('normal-records', 13);
  s = await p.evaluate(() => { const P = window.__proto, L = P.run.levels; return { lost: L[L.length - 1][5], hid: true }; });
  check('通常: 退場（自機は場面から消え、HUD が描く）→ 面の一覧（REVERSE OPEN）→ 記録', k1 === 'fly' && k2 === 'list' && k3 === 'records', [k1, k2, k3]);
  { // 自機が去ったあと、規則は撃ち続けるが、その弾は描かれず音もしない（80-noland）
    const q = await p.evaluate(() => { const P = window.__proto; P.endAt(0.6); const n0 = P.sfx.log.length; P.liveTicks(40); P.draw(); return { heard: P.sfx.log.slice(n0).filter(e => e[1] === 'shot').length, fly: P.endPhase.k }; });
    check('自機が去ったあと、自機の弾の音はしない', q.heard === 0 && q.fly === 'fly', q);
  }
  check('コンティニューで失った点は面の一覧のために走行に残る（規則のハッシュには入らない）', s.lost === 120000, s);
  // a key goes on part by part; on the records it opens the choice: NEW by STAGE ORDER, REVERSE chosen
  await p.evaluate(() => { window.__proto.setPaused(false); window.__proto.endAt(0.7); });
  await p.keyboard.press('Space'); s = await p.evaluate(() => window.__proto.endPhase.k);
  const s2 = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 700)); return window.__proto.endPhase.k; });
  check('終わりの途中でキーを押すと次の部分へ（退場 → 一覧）', s === 'list' || s2 === 'list', [s, s2]);
  await p.evaluate(() => window.__proto.endAt(13)); await p.waitForTimeout(700); await p.keyboard.press('Space'); await menuOpen();
  s = await p.evaluate(() => ({ order: window.__proto.menu.order, newRev: window.__proto.menu.newRev, seen: localStorage.getItem('ember-hawk-reverse-seen') || localStorage.getItem('ember-hawk-reverseSeen') }));
  await p.evaluate(() => window.__proto.setPaused(true)); await p.evaluate(() => window.__proto.draw()); await p.waitForTimeout(200);
  { const bx = await (await p.$('#cv')).boundingBox(); await p.screenshot({ path: path.join(OUT, 'choice-new.png'), clip: bx }); }
  check('REVERSE が開いて最初の選ぶ画面: STAGE ORDER は REVERSE、NEW が点滅', s.order === 'reverse' && s.newRev, s);
  // REVERSE, the true boss destroyed
  await p.evaluate(() => window.__proto.setPaused(false)); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  s = await toEnd('down', false);
  check('REVERSE の最後（農地、真のボス）を壊すと ALL CLEAR（REVERSE OPEN は出さない）', s.state === 'result' && s.all && s.lv[s.lv.length - 1] === 'farmland' && !s.revNew, s);
  const t1 = await shot('true-fall', 1.5), t2 = await shot('true-fly', 3.2), t3 = await shot('true-end', 6), t4 = await shot('true-list', 14), t5 = await shot('true-records', 20);
  check('真のボスを壊したとき: 落下 → 自機の退場 → THE END → 一覧 → 記録（着陸の場面はない）', t1 === 'quiet' && t2 === 'fly' && t3 === 'theend' && t4 === 'list' && t5 === 'records', [t1, t2, t3, t4, t5]);
  s = await p.evaluate(() => { const P = window.__proto; P.endAt(32); P.setPaused(false); return P.endPhase.end; });
  // REVERSE, the true boss gone: no ending
  await p.evaluate(() => { window.__proto.endAt(20); }); await p.waitForTimeout(700); await p.keyboard.press('Space'); await menuOpen();
  s = await p.evaluate(() => ({ order: window.__proto.menu.order, newRev: window.__proto.menu.newRev }));
  check('2回目の選ぶ画面では NEW は出ない（順は前の選択のまま）', !s.newRev && s.order === 'reverse', s);
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  s = await toEnd('fled', false);
  const g0 = await shot('gone-fly', 1.6), g1 = await shot('gone-list', 5), g2 = await shot('gone-records', 13);
  check('真のボスに逃げられたとき: THE END なし、退場 → 一覧 → 記録', s.all && g0 === 'fly' && g1 === 'list' && g2 === 'records', [s, g0, g1, g2]);
  // GAME OVER
  await p.evaluate(() => { const P = window.__proto; P.setPaused(false); P.endAt(13); }); await p.waitForTimeout(700); await p.keyboard.press('Space'); await menuOpen(); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  s = await p.evaluate(() => { const P = window.__proto; P.setPaused(true); P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(130); if (P.game.state === 'cont') { P.answer(3); P.liveTicks(5); } return P.game.state; }); // the clears above gave credits: CONTINUE is asked and declined
  const o1 = await shot('over-head', 1), o2 = await shot('over-records', 5);
  check('GAME OVER（CONTINUE を断る）→ 記録', s === 'result' && o1 === 'head' && o2 === 'records', [s, o1, o2]);
  await p.evaluate(() => localStorage.clear());
  check('ページのエラーなし', errors.length === 0, errors);
  console.log(pass + ' / ' + n + '  絵: ' + OUT);
  await b.close(); process.exit(pass === n ? 0 : 1);
})();
