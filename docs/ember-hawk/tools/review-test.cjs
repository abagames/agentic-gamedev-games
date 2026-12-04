// レビュー記録の自己テスト: 記録 → ダウンロード → 再生 → ハッシュ照合 が通しで働くかを確かめる。
// 今の版を一時スナップショットにして ?review=1 で開き、本物のキー入力・マウスのドラッグ・やり直し（R）・
// 進捗バーからの途中開始で遊び、N で zip を落とし、tools/replay.cjs で全プレイが一致するかを見る。
// 使い方: node tools/review-test.cjs
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const root = path.resolve(__dirname, '..'), LEVEL = +((process.argv.join(' ').match(/--level (\d+)/) || [])[1] || 0), SHIP = +((process.argv.join(' ').match(/--ship (\d+)/) || [])[1] || 0); // --ship 1: 高速、2: 強力
const m = /const BUILD = '([^']+)', SLUG = '([^']+)'/.exec(fs.readFileSync(path.join(root, 'main.js'), 'utf8'));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'review-test-')), snap = path.join(work, m[2], m[1]);
fs.mkdirSync(path.join(snap, 'review'), { recursive: true });
for (const f of ['index.html', 'main.js', 'levels.js', 'sfx.js', 'bgm.js', 'style.css', 'review/review.js']) fs.copyFileSync(path.join(root, f), path.join(snap, f));
fs.writeFileSync(path.join(snap, 'SNAPSHOT.json'), JSON.stringify({ slug: m[2], label: m[1], created: new Date().toISOString(), test: true }));

(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1100, height: 760 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.join(snap, 'index.html') + '?review=1' + (LEVEL ? '&lv=' + (LEVEL + 1) + '&level=' + (LEVEL + 1) : '') + (SHIP && LEVEL ? '&ship=' + (SHIP + 1) : ''));
  await page.waitForTimeout(800);
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead; // the live loop stays out of the way; ticks below go through the same recorded path
  const ticks = n => page.evaluate(n => window.__proto.liveTicks(n), n);
  // run 1: keys, then a drag, then quit with R. Sound is switched on midway: it must not change the rules
  await page.focus('body');
  // sound is on from the start and begins with the first key press (here P twice: pause off and on again, so the live loop stays out of the way)
  await page.keyboard.press('KeyP'); await page.keyboard.press('KeyP');
  // the autopilot flies first and is not recorded; the first arrow key starts run 1 (and lifts the pause, so it is set again)
  const before = await page.evaluate(() => { window.__proto.liveTicks(120); return { runs: window.REVIEW.runs.length, demo: window.__proto.demoRun }; });
  // without ?level the first key opens the choice: the ship by ←→, Space starts (with ?level a level on its own starts at once)
  let chosen = false; const choose = async () => { if (LEVEL) return; for (let i = 0; i < 30 && !(await page.evaluate(() => !!window.__proto.menu)); i++) await page.waitForTimeout(100); /* on the title PRESS START blinks 0.5 s first */ if (!chosen) for (let i = 0; i < SHIP; i++) await page.keyboard.press('ArrowRight'); chosen = true; await page.keyboard.press('Space'); await page.evaluate(() => window.__proto.setPaused(true)); }; // the choice is remembered for the next run
  await page.keyboard.press('ArrowLeft'); await page.evaluate(() => window.__proto.setPaused(true)); await choose();
  for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) { await page.keyboard.down(k); await ticks(70); await page.keyboard.up(k); await ticks(20); }
  const cv = await page.locator('#cv').boundingBox();
  await page.mouse.move(cv.x + cv.width / 2, cv.y + cv.height * 0.8); await page.mouse.down();
  for (let i = 0; i < 12; i++) { await page.mouse.move(cv.x + cv.width * (0.3 + 0.04 * i), cv.y + cv.height * (0.8 - 0.02 * i)); await ticks(15); }
  await page.mouse.up(); await ticks(60);
  await page.keyboard.press('Escape'); await page.evaluate(() => window.__proto.setPaused(true)); await page.keyboard.press('Space'); await choose(); // paused, Esc leaves the run for the title (R no longer does, 76-keys)
  // run 2: a little play, then jump near the end from the progress bar and play until the result
  await page.keyboard.down('ArrowRight'); await ticks(90); await page.keyboard.up('ArrowRight');
  await page.evaluate(() => window.__proto.toggleProg()); // the progress bar is hidden (its key was removed in 90)
  const bar = await page.locator('#progTrack').boundingBox();
  await page.mouse.click(bar.x + bar.width * (LEVEL ? 0.985 : 226 / 230), bar.y + 2);
  // run 3 (the jump starts a new run): play to the result screen
  await page.keyboard.down('ArrowLeft');
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__proto.game.state === 'result')); i++) await ticks(60);
  await page.keyboard.up('ArrowLeft');
  const state = await page.evaluate(() => ({ state: window.__proto.game.state, runs: window.REVIEW.runs.map(r => [r.run, r.ticks, r.ended, r.abandoned, r.summary]) }));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('KeyN')]);
  const zip = path.join(work, await dl.suggestedFilename()); await dl.saveAs(zip);
  await browser.close();
  console.log('記録した回:', JSON.stringify(state.runs));
  let out = '';
  try { out = execFileSync('node', [path.join(__dirname, 'replay.cjs'), zip, snap], { encoding: 'utf8' }); console.log(out); }
  catch (e) { console.log(e.stdout); console.log('FAIL 再生がずれたか、使えない回がある'); process.exit(1); }
  const checks = [
    ['ページのエラーなし', errors.length === 0],
    ['始める前の DEMO は記録されない', before.runs === 0 && before.demo === true],
    ['記録に面の番号が残る（1面は種だけ）', LEVEL ? (out.match(new RegExp('"level":' + LEVEL, 'g')) || []).length >= 3 : !/level"/.test(out)],
    ['記録に機種が残る（' + (LEVEL ? '1 面だけなら STANDARD は残さない' : '通し走行は機種と順とクレジットを残す') + '）', LEVEL ? (SHIP ? (out.match(new RegExp('"ship":' + SHIP, 'g')) || []).length >= 3 : !/"ship"/.test(out)) : (out.match(new RegExp('"run":"normal","ship":' + SHIP + ',"credits":1', 'g')) || []).length === 2],
    ['種は 1 固定でない（開くたびに変わる）', !/seed 1 /.test(out)],
    ['3回記録された（やり直しと途中開始で区切られる）', state.runs.length === 3],
    ['最後の回は結果画面まで進んで終わった', state.state === 'result' && state.runs[2][2] && !state.runs[2][3]],
    ['全プレイが再生でハッシュ一致（音を有効にした回を含む）', !/ずれ/.test(out) && (out.match(/一致/g) || []).length === 3],
  ];
  for (const [n, ok] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + n);
  if (errors.length) console.log(errors.slice(0, 5));
  fs.rmSync(work, { recursive: true, force: true });
  process.exit(checks.every(c => c[1]) ? 0 : 1);
})();
