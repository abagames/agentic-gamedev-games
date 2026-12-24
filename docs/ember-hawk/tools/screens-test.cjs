// 画面まわり（SCREENS_DESIGN.md）の確認: タイトル → DEMO → RECORDS → タイトルの循環、DEMO の面と機体の巡回、キーで選ぶ画面、Esc でタイトル。
// 画面の絵を shots/screens/ に保存する（HUD のキャンバスとゲーム画面を重ねたもの）。使い方: node tools/screens-test.cjs
const path = require('path'), fs = require('fs'), pw = require('playwright');
const R = path.resolve(__dirname, '..'), OUT = path.join(R, 'shots', 'screens');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 520, height: 700 } }), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  let pass = 0, n = 0;
  const check = (name, ok, info) => { n++; if (ok) pass++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || info === undefined ? '' : ' … ' + JSON.stringify(info))); };
  // a screenshot in software drawing can take longer than a screen lasts: the loop is held while it is taken
  const shot = async name => { await p.evaluate(() => window.__proto.holdAtt(true)); const el = await p.$('#cv'); const bx = await el.boundingBox(); await p.screenshot({ path: path.join(OUT, name + '.png'), clip: bx }); await p.evaluate(() => window.__proto.holdAtt(false)); };
  const st = () => p.evaluate(() => { const P = window.__proto; return { k: P.att.k, attract: P.attract, menu: !!P.menu, pick: P.demoPick, t: P.cam[2], state: P.game.state }; });
  const back = ms => p.evaluate(ms => { window.__proto.att.t = performance.now() - ms; }, ms); // as if this long had passed in the present screen
  // as if ms had passed in the present screen, then wait (up to 10 s of slow headless frames) for the screen want
  const to = async (ms, want) => { await back(ms); for (let i = 0; i < 50 && (await st()).k !== want; i++) await p.waitForTimeout(200); await p.waitForTimeout(150); return st(); };
  await p.goto('file://' + R + '/index.html');
  await p.evaluate(() => localStorage.clear());
  await p.reload(); await p.waitForTimeout(1500);
  let s = await st();
  check('開くとタイトル（自動操縦が後ろで飛ぶ）', s.k === 'title' && s.attract && !s.menu, s);
  s = await p.evaluate(() => ({ want: window.__proto.bgm.want.song, sec: window.__proto.bgm.want.sec }));
  check('タイトルと DEMO では曲を鳴らさない', s.want === null && s.sec === 'デモ', s);
  await shot('title');
  s = await p.evaluate(() => window.__proto.sfx.log.map(e => e[1]));
  check('タイトルのロゴが着地すると重い一打（titleHit）', s.includes('titleHit'), s.slice(-5));
  for (const [el, name] of [[300, 'title-ship'], [600, 'title-drop'], [800, 'title-flash'], [4200, 'title-glint'], [2400, 'title-still']]) { await p.evaluate(el => window.__proto.holdAtt(true, el), el); await p.waitForTimeout(150); const bx = await (await p.$('#cv')).boundingBox(); await p.screenshot({ path: path.join(OUT, name + '.png'), clip: bx }); }
  await p.evaluate(() => window.__proto.holdAtt(false));
  s = await to(8100, 'demo');
  check('8 秒でタイトルから DEMO、最初は農地を EMBER HAWK で最初から', s.k === 'demo' && s.pick[0] === 0 && s.pick[1] === 0 && s.t < 3, s);
  await shot('demo');
  s = await to(30100, 'records');
  check('30 秒で DEMO から RECORDS', s.k === 'records', s);
  await shot('records');
  s = await to(9100, 'title');
  check('3 ページ（REVERSE が開くまで）でタイトルへ', s.k === 'title', s);
  // 面を2つクリア済みにすると、DEMO はその面も回り、機体も替わる
  await p.evaluate(() => { localStorage.setItem('ember-hawk-cleared', JSON.stringify(['farmland', 'snow'])); localStorage.setItem('ember-hawk-table-standard-normal', JSON.stringify([[812300, 5, 0], [455000, 3, 1]])); });
  const picks = [];
  for (let i = 0; i < 6; i++) { picks.push((await to(8100, 'demo')).pick.join(':')); await to(30100, 'records'); await to(9100, 'title'); }
  check('DEMO は到達した面（農地・雪原・その次の密林）を回り、機体も毎回替わる', new Set(picks.map(x => x.split(':')[0])).size === 3 && picks.every((x, i) => !i || x.split(':')[1] !== picks[i - 1].split(':')[1]), picks);
  await to(8100, 'demo'); await to(30100, 'records');
  await shot('records-rows');
  s = await st();
  await p.keyboard.press('Space'); await p.waitForTimeout(400); s = await st();
  check('RECORDS 中のキーで選ぶ画面', s.menu, s);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); s = await st();
  check('選ぶ画面で Esc はタイトルへ', !s.menu && s.k === 'title', s);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); const s0 = await st(), heard = await p.evaluate(() => window.__proto.sfx.log.slice(-12).map(e => e[1]));
  for (let i = 0; i < 20 && !(await st()).menu; i++) await p.waitForTimeout(100); s = await st();
  check('タイトルで矢印キー: 決定音（start）、PRESS SPACE が速く点滅してから選ぶ画面', !s0.menu && heard.includes('start') && s.menu, { s0, heard, s });
  // 選ぶ画面: 機体を大きく描いて撃たせる、→ で機体、↓ で SETTINGS、設定は残る、ERASE RECORDS は確かめてから消す
  await p.waitForTimeout(500); await shot('choice'); // the choice is open (the arrow key above)
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500); await shot('choice-falcon');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); await shot('choice-condor');
  s = await p.evaluate(() => { const m = window.__proto.menu; return { ship: m.ship, shots: m.shots.length }; });
  check('→ で機体が替わり、その機体の弾が画面を昇る', s.ship === 2 && s.shots > 0, s);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  s = await p.evaluate(() => ({ page: window.__proto.menu.page }));
  check('REVERSE が開くまでは ↓ ひとつで SETTINGS、Space で設定の画面', s.page === 'set', s);
  { const ui = () => p.evaluate(() => window.__proto.sfx.log.filter(e => /^ui/.test(e[1])).map(e => e[1])), press = async k => { const a = (await ui()).length; await p.keyboard.press(k); await p.waitForTimeout(150); return (await ui()).slice(a).join(); };
    const got = [await press('ArrowDown'), await press('ArrowUp'), await press('Escape'), await press('Space'), await press('KeyQ')]; // 設定の中で ↓ ↑、戻る、もう一度開く、何も変わらないキー
    check('画面の操作音: 動く・動く・戻る・決める、何も変わらないキーは鳴らない', got.join('|') === 'uiMove|uiMove|uiBack|uiOk|', got);
    await p.evaluate(() => { window.__proto.menu.srow = 0; }); }
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space'); await p.waitForTimeout(300); await shot('settings');
  s = await p.evaluate(() => ({ sound: localStorage.getItem('ember-hawk-sound'), music: localStorage.getItem('ember-hawk-music'), on: window.__proto.bgm.on }));
  check('SOUND と MUSIC を切るとブラウザに残る', s.sound === 'false' && s.music === 'false' && s.on === false, s);
  // FULL SCREEN（86）: 選ぶとすぐ全画面に入り、もう一度で出る。値の表示が今の状態に合う
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space'); await p.waitForTimeout(400);
  const fs1 = await p.evaluate(() => ({ row: window.__proto.menu.srow, full: !!document.fullscreenElement })); await shot('settings-full');
  await p.keyboard.press('Space'); await p.waitForTimeout(400);
  const fs2 = await p.evaluate(() => !!document.fullscreenElement);
  check('FULL SCREEN は SOUND・MUSIC の次で、選ぶと全画面に入り、もう一度で出る', fs1.row === 2 && fs1.full && !fs2, { fs1, fs2 });
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space'); await p.waitForTimeout(200); await shot('settings-erase'); // past REWIND (92)
  await p.keyboard.press('Space'); s = await p.evaluate(() => localStorage.getItem('ember-hawk-table-standard-normal'));
  check('ERASE RECORDS は既定が NO（Space だけでは消えない）', !!s, s);
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Space'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Space');
  s = await p.evaluate(() => ({ t: localStorage.getItem('ember-hawk-table-standard-normal'), c: localStorage.getItem('ember-hawk-cleared'), sound: localStorage.getItem('ember-hawk-sound') }));
  check('YES で表と初クリアが消え、設定は残る', !s.t && !s.c && s.sound === 'false', s);
  await p.reload(); await p.waitForTimeout(1200);
  s = await p.evaluate(() => ({ on: window.__proto.bgm.on }));
  check('開き直しても MUSIC OFF のまま', s.on === false, s);
  // 走行: 面の始めの札、追加機の 1UP、P で PAUSE
  await p.keyboard.press('Space'); for (let i = 0; i < 20 && !(await st()).menu; i++) await p.waitForTimeout(100); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  await p.evaluate(() => window.__proto.setPaused(true)); await shot('run-card');
  s = await p.evaluate(() => ({ run: !!window.__proto.run, t: window.__proto.cam[2] }));
  check('選ぶ画面から走行、時間は 3 秒前（面の札が出ている）', s.run && s.t < 3, s);
  s = await p.evaluate(() => { window.__proto.setSound(true); window.__proto.setMusic(true); return window.__proto.bgm.want.song; }); // SOUND and MUSIC were turned off above
  check('走行では曲が鳴る（MUSIC ON）', !!s, s);
  await p.evaluate(() => { const P = window.__proto; P.liveTicks(200); P.game.log.extends.push(P.cam[2]); P.draw(); }); await shot('run-1up');
  await p.evaluate(() => window.__proto.setPaused(false)); await p.keyboard.press('KeyP'); await p.waitForTimeout(400); await shot('run-pause');
  await p.keyboard.press('KeyP');
  // キーの決まり（76-keys）: 走行中の R は何もしない、P のあと Esc でタイトル。CONTINUE は ←→ で選び（YES が先）、Z / Space で決める、X で即 NO
  s = await p.evaluate(() => window.__proto.cam[2]); await p.keyboard.press('KeyR'); await p.waitForTimeout(300);
  let s3 = await p.evaluate(() => ({ run: !!window.__proto.run, t: window.__proto.cam[2], menu: !!window.__proto.menu }));
  check('走行中の R では始め直さない', s3.run && !s3.menu && s3.t >= s, { before: s, s3 });
  s3 = await p.evaluate(() => { const P = window.__proto; P.setPaused(true); P.startRun({ seed: 4, ship: 0, order: 'normal', credits: 3 }); P.liveTicks(60); P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(130); return P.game.state; });
  check('（CONTINUE が出ている）', s3 === 'cont', s3);
  await p.keyboard.press('ArrowRight'); await p.evaluate(() => window.__proto.draw()); await shot('cont-no');
  { // the HUD shows the choice at once (79-contsel: it waited for the count's next second)
    const px = () => p.evaluate(() => { const c = document.getElementById('hudcv').getContext('2d').getImageData(0, 198, 240, 12).data; let h = 0; for (let i = 0; i < c.length; i += 4) h = (h * 31 + c[i] + c[i + 1] * 7 + c[i + 2] * 13) >>> 0; return h; });
    await p.evaluate(() => window.__proto.setPaused(false)); await p.waitForTimeout(150); const h0 = await px(); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(120); const h1 = await px(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(120); const h2 = await px(); await p.evaluate(() => window.__proto.setPaused(true));
    check('CONTINUE: ←→ で YES / NO の表示がすぐ替わる（数の次の秒を待たない）', h1 !== h0 && h2 === h0, [h0, h1, h2]);
  }
  await p.keyboard.press('KeyZ'); s3 = await p.evaluate(() => { const P = window.__proto; P.liveTicks(2); return { state: P.game.state, over: P.game.over }; });
  check('CONTINUE: → で NO を選び Z で決めると GAME OVER', s3.state === 'result' && s3.over, s3);
  await p.evaluate(() => { const P = window.__proto; P.startRun({ seed: 5, ship: 0, order: 'normal', credits: 3 }); P.liveTicks(60); P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(130); });
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Space'); s3 = await p.evaluate(() => { const P = window.__proto; P.liveTicks(2); return { state: P.game.state, cont: P.run.cont }; });
  check('CONTINUE: ←← で YES に戻り Space で続ける', s3.state === 'play' && s3.cont === 1, s3);
  await p.evaluate(() => { const P = window.__proto; P.setLives(1); P.hitPlayer('bullet'); P.liveTicks(130); }); await p.keyboard.press('KeyX');
  s3 = await p.evaluate(() => { const P = window.__proto; P.liveTicks(2); return { state: P.game.state, over: P.game.over }; });
  check('CONTINUE: X ですぐ NO', s3.state === 'result' && s3.over, s3);
  await p.evaluate(() => { const P = window.__proto; P.startRun({ seed: 6, ship: 0, order: 'normal', credits: 3 }); P.liveTicks(30); P.setPaused(false); });
  await p.keyboard.press('KeyP'); await p.waitForTimeout(200); await shot('run-pause-esc'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); s3 = await st();
  check('P で止めて Esc でタイトルへ（走行はやめたとして記録）', s3.k === 'title' && s3.attract && !s3.menu && !(await p.evaluate(() => !!window.__proto.run)), s3);
  await p.keyboard.press('KeyX'); await p.waitForTimeout(200); s3 = await st();
  for (let i = 0; i < 20 && !(await st()).menu; i++) await p.waitForTimeout(100); const s4 = await st(); if (s4.menu) await p.keyboard.press('KeyX'); await p.waitForTimeout(200); const s5 = await st();
  check('選ぶ画面で X は戻る（Esc と同じ）', s4.menu && !s5.menu && s5.k === 'title', { s4, s5 });
  // HI は最後に選んだ機体と順の表の1位（選ぶ画面では選んでいる機体と順の）（77-hi）
  s3 = await p.evaluate(() => { localStorage.setItem('ember-hawk-table-standard-normal', JSON.stringify([[500000, 7, 0]])); localStorage.setItem('ember-hawk-table-fast-normal', JSON.stringify([[300000, 4, 0]])); localStorage.setItem('ember-hawk-table-fast-reverse', JSON.stringify([[900000, 7, 0]])); localStorage.setItem('ember-hawk-ship', '1'); localStorage.setItem('ember-hawk-order', '"normal"'); return window.__proto.bestHi(); });
  await p.keyboard.press('Space'); for (let i = 0; i < 20 && !(await st()).menu; i++) await p.waitForTimeout(100);
  await p.keyboard.press('ArrowLeft'); const s6 = await p.evaluate(() => window.__proto.bestHi()); await p.keyboard.press('Escape');
  check('HI: 最後に選んだ GALE FALCON・NORMAL の 300000（全表の最高 900000 ではない）、選ぶ画面で EMBER HAWK にすると 500000', s3 === 300000 && s6 === 500000, [s3, s6]);
  await p.evaluate(() => localStorage.clear());
  // REVERSE を開いた状態で、ページを開いてすぐ REVERSE を始めても、最初の面（艦隊）の曲が始めから鳴る（73-quiet では約 9 秒鳴らなかった）
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ember-hawk-reverse', 'true'); }); await p.reload(); await p.waitForTimeout(1500);
  await p.keyboard.press('Space'); for (let i = 0; i < 30 && !(await st()).menu; i++) await p.waitForTimeout(100);
  await p.keyboard.press('Space'); // the first choice after REVERSE opened has REVERSE chosen already (75-endings)
  let seg = null; for (let i = 0; i < 40 && !seg; i++) { await p.waitForTimeout(250); seg = await p.evaluate(() => { const P = window.__proto, e = P.bgm.log.find(x => x[1] === 'seg'); return e ? { t: +P.cam[2].toFixed(1), lv: P.level.id, order: P.run && P.run.order, song: e[2], seg: e[3], cur: P.bgm.cur } : null; }); }
  check('ページを開いてすぐ REVERSE を始めても、艦隊の曲が面の始めから鳴る', seg && seg.order === 'reverse' && seg.song === 'fleet' && seg.t < 1.5, seg);
  await p.evaluate(() => localStorage.clear());
  check('ページのエラーなし', errors.length === 0, errors);
  console.log(pass + ' / ' + n + '  画面: ' + OUT);
  await b.close(); process.exit(pass === n ? 0 : 1);
})();
