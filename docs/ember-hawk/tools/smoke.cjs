// EMBER HAWK のスモークテスト。
// ヘッドレス Chromium（SwiftShader の WebGL2）で index.html を開き、第1面（ボス戦まで、最長310秒）をゲーム内時間で最後まで進める。
// 次を確かめる。
//   コンソールエラーが出ない / 6種の敵（戦闘機・爆撃機・ガンシップ・戦車・重戦車・砲台）が出る /
//   爆発の粒子と残骸が生まれる / スコアが入る / 180秒で結果画面が出る / 道路の縦の区間が川岸から離れている /
//   途中の時刻（108秒）へ飛ぶと、その時刻に敵がいる状態で始まる /
//   空の敵は本体も影も画面の外で出現し、画面の外へ出てから消える
// 使い方: node tools/smoke.cjs   （playwright-core または playwright が解決できること）
const path = require('path');
let pw;
try { pw = require('playwright-core'); } catch { pw = require('playwright'); }

const LEVEL = +((process.argv.join(' ').match(/--level (\d+)/) || [])[1] || 0), QUERY = LEVEL ? '?lv=' + (LEVEL + 1) : '', WARP_T = 108; // --level 1 で2番目の面
const KINDS = [['f', 'b', 'gun', 't', 'g', 'h', 'B'], ['snake', 'heli', 'sea', 'pop', 'cargo', 'mine', 'tandem', 'boat', 'n', 'fuel', 'B'], ['gyro', 'bat', 'batl', 'jet', 'missile', 'sam', 'wing', 'blimp', 'lamp', 'flak', 'xfmr', 't', 'B'], ['ski', 'glide', 'link', 'lance', 'swift', 'tilt', 'sled', 'ammo', 'sub', 'g', 'B'], ['orni', 'sail', 'spin', 'scis', 'clam', 'moth', 'well', 'buggy', 'g', 'B'], ['cata', 'hop', 'ball', 'broad', 'zig', 'tow', 'tmine', 'ferry', 'dest', 'barge', 'pt', 'g', 'B'], ['cmdr', 'disc', 'tort', 'split', 'dart', 'mimic', 'beat', 'carr', 'aa', 'g', 'B']][LEVEL];
(async () => {
  const browser = await pw.chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => {
    const t = m.text();
    // Google Fonts はオフライン環境だと読めないので除外する
    if ((m.type() === 'error' || m.type() === 'warning') && !/fonts\.g|Failed to load resource/.test(t)) errors.push(m.type() + ': ' + t);
  });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + QUERY);
  await page.waitForTimeout(800);
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  await page.evaluate(() => { window.__proto.reset(11); window.__proto.setLives(999); }); // 残機で途中で終わらないように

  const stats = { maxParticles: 0, maxWrecks: 0, maxInstances: 0, kinds: new Set() };
  for (let i = 0; i < 320; i++) {
    const s = await page.evaluate(i => {
      const p = window.__proto;
      if (p.game.state === 'result') return null;
      p.step(60);
      return { en: p.enemies.map(e => e.kind), np: p.np, wr: p.wrecks, ni: p.sceneCount() };
    }, i);
    if (!s) break;
    stats.maxParticles = Math.max(stats.maxParticles, s.np);
    stats.maxWrecks = Math.max(stats.maxWrecks, s.wr);
    stats.maxInstances = Math.max(stats.maxInstances, s.ni);
    s.en.forEach(t => stats.kinds.add(t));
  }
  const g = await page.evaluate(() => { const g = window.__proto.game; return { state: g.state, score: g.score, kills: g.kills, spawned: g.spawned, popIn: g.log.popIn, popOut: g.log.popOut, jumps: g.log.jumps }; });
  const resultShown = await page.evaluate(() => { return window.__proto.game.state === 'result'; });
  // high score: a whole run flown by the autopilot does not count, one flown by input does
  const hiDemo = await page.evaluate(() => window.__proto.hi);
  const hiRun = await page.evaluate(() => { const P = window.__proto; P.reset(11); P.setLives(999); P.setInput(0, 0); for (let i = 0; i < 320 && P.game.state !== 'result'; i++) P.step(60); P.clearInput(); return { state: P.game.state, score: P.game.score, hi: P.hi, stored: Number(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('ember-hawk-hi')))) }; });
  const limits = await page.evaluate(() => window.__proto.limits);
  const roadViolations = await page.evaluate(() => window.__proto.roadRiverViolations().length);
  const warp = await page.evaluate(() => { const P = window.__proto; P.warpTo(108); return { t: P.cam[2], en: P.enemies.length, practice: !!P.game.practice }; });
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  await page.waitForTimeout(1500);
  const shot = path.resolve(__dirname, '..', 'smoke.png');
  await page.screenshot({ path: shot });
  // nothing but the game screen is on the page; the progress bar is a development aid (the tools show it: its key was removed in 90)
  const plain = await page.evaluate(() => ({ canvases: document.querySelectorAll('canvas').length, bar: document.getElementById('prog').hidden, text: document.body.innerText.trim(), scroll: document.documentElement.scrollHeight <= innerHeight }));
  const barShown = await page.evaluate(() => { const P = window.__proto; P.toggleProg(); const on = !document.getElementById('prog').hidden; P.toggleProg(); return on; });
  // attract: the review's download key (N) and a lone Shift do not start a run; an arrow does, from the beginning, and the run stays the person's without input
  const at = {};
  await page.evaluate(() => { const P = window.__proto; P.setPaused(true); P.reset(11); P.step(600); });
  await page.keyboard.press('KeyN'); await page.keyboard.press('Shift');
  at.dev = await page.evaluate(() => { const P = window.__proto; return P.attract && P.cam[2] > 9 && P.demoRun; });
  await page.keyboard.press('ArrowLeft'); for (let i = 0; i < 30 && !(await page.evaluate(() => !!window.__proto.menu)); i++) await page.waitForTimeout(100); /* on the title PRESS START blinks 0.5 s before the choice */ at.menu = await page.evaluate(() => window.__proto.attract && !window.__proto.run && !!window.__proto.menu); await page.keyboard.press('Space');
  at.start = await page.evaluate(() => { const P = window.__proto; P.setPaused(true); return !P.attract && P.cam[2] < 2 && !P.demoRun; });
  await page.waitForTimeout(5300);
  at.idle = await page.evaluate(() => { const P = window.__proto; const x = P.vis().p[0]; P.liveTicks(600); return !P.demoRun && (P.game.hits > 0 || Math.abs(P.vis().p[0] - x) < 0.01) && P.cam[2] > 9; });
  at.back = await page.evaluate(() => { const P = window.__proto; for (let i = 0; i < 320 && P.game.state !== 'result'; i++) P.liveTicks(60); const s = P.game.state, kept = P.run ? true : P.hi >= P.game.score; P.liveTicks(750); /* a run's end: GAME OVER, the records, the title after 12 s */ return s === 'result' && kept && P.attract && P.game.state === 'play'; });
  const box = await page.locator('#cv').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); for (let i = 0; i < 30 && !(await page.evaluate(() => !!window.__proto.menu)); i++) await page.waitForTimeout(100); /* on the title PRESS SPACE blinks 0.5 s before the choice */ await page.mouse.click(box.x + box.width / 2, box.y + box.height * 299 / 320); // the prompt's row starts (78-touch: the ship's middle does nothing)
  at.click = await page.evaluate(() => { const P = window.__proto; P.setPaused(true); return !P.attract && P.cam[2] < 2; });
  // a tall narrow window: the game fills the width
  await page.setViewportSize({ width: 420, height: 860 });
  for (let i = 0; i < 30 && (await page.evaluate(() => document.getElementById('cv').getBoundingClientRect().width)) > 420; i++) await page.waitForTimeout(100); // the resize reaches a busy page late
  const portrait = await page.evaluate(() => ({ w: document.getElementById('cv').getBoundingClientRect().width }));
  await browser.close();

  const checks = [
    ['コンソールエラーなし', errors.length === 0],
    ['7種の敵（ボスを含む）が出現', KINDS.every(k => stats.kinds.has(k))],
    ['爆発の粒子が生まれる', stats.maxParticles > 500],
    ['粒子と描画箱が上限に届かない（エフェクトが欠けない）', stats.maxParticles < limits.maxp * 0.9 && stats.maxInstances < limits.maxi * 0.9],
    ['残骸が地上に残る', stats.maxWrecks > 100],
    ['スコアが入る', g.score > 0 && g.kills > 0],
    ['ボスのあと結果画面が出る', g.state === 'result' && resultShown],
    ['道路が川岸に近づきすぎない', roadViolations === 0],
    ['空の敵と影が画面の中で突然出たり消えたりしない', g.popIn.length === 0 && g.popOut.length === 0],
    ['画面内の生きた敵が1刻みで8pxを超えて飛ばない', g.jumps.length === 0],
    ['最高点: 自動操縦の回は残らず、操作した回は残る', hiDemo === 0 && hiRun.state === 'result' && hiRun.score > 0 && hiRun.hi === hiRun.score && hiRun.stored === hiRun.score],
    ['ページにはゲーム画面だけが出る（進捗バーは V で出す）', plain.canvases === 2 && plain.bar && plain.text === '' && plain.scroll && barShown],
    ['DEMO 中は N（記録のダウンロード）と Shift だけでは始まらず、矢印とクリックで最初から始まる。始めた回は操作しなくても自動操縦にならず、結果のあと DEMO に戻る', Object.values(at).every(Boolean), at],
    ['縦長の窓でゲームが幅いっぱいになる', portrait.w > 300 && portrait.w <= 420],
    ['進捗バーから途中の時刻へ飛べる', Math.abs(warp.t - 108) < 0.1 && warp.en > 0 && warp.practice],
  ];
  for (const [name, ok, info] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + name + (!ok && info ? ' ' + JSON.stringify(info) : ''));
  console.log(`スコア ${g.score} / 撃破 ${g.kills}/${g.spawned} / 最大粒子数 ${stats.maxParticles}（上限 ${limits.maxp}） / 最大描画箱 ${stats.maxInstances}（上限 ${limits.maxi}） / 最大残骸ボクセル ${stats.maxWrecks}`);
  console.log('スクリーンショット: ' + shot);
  if (g.jumps.length) console.log('飛んだ敵:', JSON.stringify(g.jumps.slice(0, 8)));
  if (g.popIn.length || g.popOut.length) console.log('画面内で出現:', JSON.stringify(g.popIn.slice(0, 8)), ' 画面内で消滅:', JSON.stringify(g.popOut.slice(0, 8)));
  if (errors.length) console.log(errors.slice(0, 10).join('\n'));
  process.exit(checks.every(c => c[1]) ? 0 : 1);
})();
