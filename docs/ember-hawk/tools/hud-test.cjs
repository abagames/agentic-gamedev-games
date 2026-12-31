// 画面の読みやすさ: 要所の場面を状態を置いて作り、HUD が描いた文字・表示の矩形（描いた順）を記録して、
// auditing-game-screen-readability の check-screen-frames.mjs で重なり・はみ出し・小ささ・短さを調べる。絵は shots/hud/
//   矩形は hudText / hudIcon / ボスの体力 / 一時停止ボタンが描くときに記録したもの（手で書いた一覧ではない）
//   しきい値: minScale 1.43（縦持ちのスマートフォン 360 x 640 で fit() が付ける倍率）、ほかは既定
//   既知の指摘（REVISION_HISTORY.md の 87-hudcheck で残すと決めたもの。下の known）は除き、新しい指摘、ページのエラー、チェッカーの異常があれば終了コード 1
// 使い方: node docs/ember-hawk/tools/hud-test.cjs            場面を作り直して調べる
//         node docs/ember-hawk/tools/hud-test.cjs --recheck  前回の reports/hud-manifest.json を調べ直すだけ
const pw = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const R = path.resolve(__dirname, '..') + '/', OUT = R + 'shots/hud/', CHECK = process.env.HUD_CHECK ||
  (base => path.join(base, fs.readdirSync(base).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).pop(), 'skills/auditing-game-screen-readability/scripts/check-screen-frames.mjs'))(path.join(process.env.HOME, '.claude/plugins/cache/agentic-gamedev-skills/game-prototype-refiner')) /* the newest one installed */;
const W = 240, H = 320, POP_MS = 500;
const MF = R + 'reports/hud-manifest.json';
// 既知の重なり: 場面 | 下 | 上（# のあとの描いた順は除いて比べる）
const KNOWN_OVERLAP = new Set(['card-with-pops|text:600|text:STAGE 1', 'card-with-pops|text:1350 X4|text:FARMLAND', 'pause-with-pop|text:600|text:PAUSE', 'stage-clear|text:10000|text:STAGE CLEAR']);
const bare = id => id.replace(/#\d+$/, '');
function known(f, e) {
  if (f.check === 'small') return (e.glyphH === 7 && (e.kind === 'text' || bare(e.id) === 'indicator:ship')) || (e.glyphH === 3 && bare(e.id) === 'indicator:boss-bar'); // 画面そのものの細かさ（5 × 7 の文字、残機）と、体力バーの太さ
  if (f.check === 'brief') return e.group === 'pop' && e.visibleMs === POP_MS && e.chars <= 7; // 得点の表示は 0.5 秒
  if (f.check === 'overlap') return KNOWN_OVERLAP.has([f.frame, bare(f.id), bare(f.detail.replace(/^with /, ''))].join('|'));
  return false;
}
// チェッカーにかけ、既知の指摘を除く。新しい指摘もチェッカーの異常もなければ true
function judge() {
  let out = ''; try { out = execFileSync('node', [CHECK, MF], { encoding: 'utf8' }); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); } // 指摘があると終了コード 1 で終わる
  const lines = out.trim().split('\n'), fails = lines.filter(l => l.startsWith('FAIL ')), last = lines[lines.length - 1];
  const n = /^no findings/.test(last) ? 0 : +(/^(\d+) finding\(s\)/.exec(last) || [])[1];
  if (n !== fails.length) { console.log('チェッカーの異常:\n' + out.trim()); return false; }
  const m = JSON.parse(fs.readFileSync(MF, 'utf8')), fresh = [];
  for (const l of fails) {
    const [check, frame, id, detail] = l.slice(5).split(' | '), e = m.frames.find(f => f.id === frame).elements.find(e => e.id === id);
    if (!known({ check, frame, id, detail }, e)) fresh.push(l);
  }
  console.log(lines.filter(l => !l.startsWith('FAIL ')).join('\n'));
  console.log(`既知の指摘 ${fails.length - fresh.length} 件、新しい指摘 ${fresh.length} 件`);
  for (const l of fresh) console.log(l);
  return !fresh.length;
}
if (process.argv.includes('--recheck')) process.exit(judge() ? 0 : 1);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const frames = [], errs = [];
  const page = async q => { const p = await b.newPage({ viewport: { width: 520, height: 700 } }); p.on('pageerror', e => errs.push(String(e))); await p.goto('file://' + R + 'index.html' + q, { timeout: 180000 }); await p.waitForTimeout(500); return p; };
  // 枠の進みを止め、予約ずみの 1 枠が済むまで待つ（待たないと、その枠が記録のあとに描き直し、絵と記録がずれる）
  const freeze = p => p.evaluate(() => { const raf = window.__raf = window.__raf || window.requestAnimationFrame.bind(window); window.requestAnimationFrame = () => 0; window.__proto.setPaused(true); return new Promise(ok => raf(() => raf(() => ok()))); });
  const grab = async (p, id, how, pause = false) => {
    // 枠の進みは止めてある（requestAnimationFrame を空に）ので、一時停止を外して描く（走行中の setPaused は PAUSE と出るため）
    const recs = await p.evaluate(pause => { const P = window.__proto; P.setPaused(pause); P.hudRec(true); P.draw(); const r = P.hudRecs; P.hudRec(false); P.setPaused(true); return r; }, pause);
    const bx = await (await p.$('#cv')).boundingBox(); await p.screenshot({ path: OUT + id + '.png', clip: bx });
    frames.push({ id, how, recs });
  };
  // 走行の中の場面: 選ぶ画面から始める（デモの自動操縦を外す）
  const runPage = async (q = '') => {
    const p = await page('?' + q); const menu = () => p.evaluate(() => !!window.__proto.menu);
    await p.focus('body'); await p.keyboard.press('Space'); for (let i = 0; i < 40 && !(await menu()); i++) await p.waitForTimeout(100);
    await p.keyboard.press('Space'); for (let i = 0; i < 40 && (await menu()); i++) await p.waitForTimeout(100);
    if (await menu()) throw new Error('走行が始まらない'); await p.waitForTimeout(300);
    await freeze(p); await p.evaluate(() => window.__proto.setLives(999)); return p;
  };
  const placed = new Set();
  const pop = (p, list) => (list.forEach(q => placed.add(q[2])), p.evaluate(list => { const P = window.__proto, t = P.cam[2]; for (const [x, y, s, mul, big] of list) P.pops.push({ x: x + P.camX, y, s, mul, t, big: !!big }); }, list));

  // 1 面のはじめ: 面のカードと、その上に出る得点
  let p = await runPage();
  await p.evaluate(() => window.__proto.step(30)); await pop(p, [[120, 120, '600', 2], [120, 134, '1350 X4', 4, 4]]);
  await grab(p, 'card-with-pops', 'run start, 0.5 s in; two pops placed on the card');
  // 2 HUD がいちばん込む: 残機 8、1UP、7 桁のスコア、STAGE、ボスの体力、画面上端に寄せた得点（y は 28 に止まる）
  await p.evaluate(() => { const P = window.__proto; P.step(60 * 4); P.game.score = 9999990; P.setLives(10); P.game.log.extends.push(P.cam[2]); });
  await p.evaluate(() => { const P = window.__proto; for (let i = 0; i < 60 * 240 && !(P.game.boss && P.cam[2] > P.level.bossT + 2); i++) { P.setLives(10); P.step(1); } });
  await p.evaluate(() => { const P = window.__proto; P.game.log.extends.push(P.cam[2]); });
  await pop(p, [[20, 10, '800', 2], [120, 12, '2400 X3', 4, 3], [228, 30, '1200', 3]]); await p.evaluate(() => { window.__proto.game.score = 9999990; });
  await grab(p, 'hud-full-boss-pops', 'level 1 boss on, lives 10, 1UP, score 9,999,990; pops at the top edge');
  // 3 得点が画面の端に出る
  await pop(p, [[-40, 160, '400', 2], [W + 40, 200, '900', 3], [120, H + 40, '1350 X4', 4, 4]]);
  await grab(p, 'pops-edges', 'pops placed past the left, right and bottom edges');
  // 4 一時停止（得点が残っている）
  await p.evaluate(() => { window.__proto.pops.length = 0; });
  await pop(p, [[120, 150, '600', 2]]);
  await grab(p, 'pause-with-pop', 'paused in a run, a pop placed on PAUSE', true);
  // 5 ボスを落とした: STAGE CLEAR と、残った得点
  await p.evaluate(() => { const P = window.__proto; P.pops.length = 0; P.kill(P.game.boss); for (let i = 0; i < 900 && !(P.game.bossDone && P.cam[2] > P.game.bossDone + 1.3); i++) P.step(1); });
  await pop(p, [[120, 120, '10000', 4, 1]]);
  await grab(p, 'stage-clear', 'boss killed, 1.3 s after it is done (the banner); a big pop placed on it');
  await p.close();
  // 6 CONTINUE（死んだときに得点が残っている）
  p = await runPage();
  await p.evaluate(() => { const P = window.__proto; P.step(60 * 20); P.setLives(1); P.run.credits = 3; });
  await pop(p, [[120, 140, '1500', 3]]);
  await p.evaluate(() => { const P = window.__proto; P.hitPlayer('test'); for (let i = 0; i < 600 && P.game.state !== 'cont'; i++) P.step(1); });
  await grab(p, 'continue', 'last ship lost with credits; a pop alive at the death');
  await p.close();
  // 7 タッチ: 一時停止ボタンの上の得点
  p = await runPage('touch=1');
  await p.evaluate(() => window.__proto.step(60 * 5)); await pop(p, [[226, 312, '400', 2], [120, 300, '1500', 3]]);
  await grab(p, 'touch-button-pops', 'touch, 5 s in; pops placed at the lower right');
  await p.close();
  // 8 デモ
  p = await page(''); await p.waitForTimeout(9000);
  await freeze(p); await grab(p, 'demo', 'the title loop, 9 s on (demo or title)');
  await p.close();
  await b.close();

  const placedAll = placed; const els = f => f.recs.map((r, i) => {
    const e = { id: `${r.kind}:${r.id}#${i}`, kind: r.kind, rect: r.rect, glyphH: r.glyphH, z: r.z, fg: hex(r.col), bg: [8, 9, 13] };
    if (r.kind === 'text' && placedAll.has(r.id) && r.rect[1] !== 6) { e.visibleMs = r.glyphH === 10 ? POP_MS * 2 : POP_MS; e.chars = r.id.length; e.group = 'pop'; } // 置いた得点の表示: 0.5 秒（大きいものは 1 秒）
    return e;
  });
  const manifest = { viewport: { w: W, h: H }, minScale: 1.43, frames: frames.map(f => ({ id: f.id, elements: els(f) })) };
  fs.mkdirSync(R + 'reports', { recursive: true }); fs.writeFileSync(MF, JSON.stringify(manifest, null, 1));
  for (const f of frames) console.log(`${f.id.padEnd(20)} ${f.recs.length} 個  ${f.how}`);
  if (errs.length) console.log('ページのエラー: ' + errs[0]);
  process.exitCode = judge() && !errs.length ? 0 : 1;
})();
function hex(c) { const m = /^#(..)(..)(..)$/.exec(c || ''); return m ? [1, 2, 3].map(i => parseInt(m[i], 16)) : undefined; }
