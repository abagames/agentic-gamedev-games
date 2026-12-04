// 通し走行をたくさん（順 × 機体 × ボット × 種）。クレジットは無限にして「要ったコンティニュー」を数え、8 クレジットで通る割合（コンティニュー 7 回以下）を出す。
// 値はゲームを書き換えずに試せる: '<JSON>' = { pos: { reverse: [{rate,speed,fan},…] }, boss: { reverse: […] }, ship: { 1: { diff: {…}, diffRev: {…}, bossDiff: {…} } }, cap: { speed: [0.75, 1.6] } }
// 使い方: node docs/ember-hawk/tools/run-batch.cjs [順 reverse|normal|both] [機体 0,1,2] [ボット you_boss,you_s3] [種の数 8] ['<JSON>']
// 出力 reports/run-batch-last.json。面ごとの失った機（コンティニュー込み）、要ったコンティニュー、8 クレジットで通る割合
const path = require('path'), fs = require('fs'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/', { POLICY_SRC, PROFILES } = require('./balance.cjs');
const [ordA = 'reverse', shipA = '0,1,2', botA = 'you_boss,you_s3', nA = '8', cfgA = '{}'] = process.argv.slice(2);
const orders = ordA === 'both' ? ['normal', 'reverse'] : [ordA], ships = shipA.split(',').map(Number), bots = botA.split(','), N = +nA, cfg = JSON.parse(cfgA);
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = [];
  for (let i = 0; i < +(process.env.PAGES || 10); i++) { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + R + 'index.html', { timeout: 180000 }); await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); pages.push(p); } // one after another: each page bakes music as it opens
  const jobs = []; for (const o of orders) for (const sh of ships) for (const bot of bots) for (let s = 0; s < N; s++) jobs.push([o, sh, bot, 1 + s]);
  const out = [], total = jobs.length; let done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async p => { let j; while ((j = jobs.shift())) { const [order, ship, bot, seed] = j; const r = await p.evaluate(({ src, prof, bot, ship, order, seed, cfg }) => {
    const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0;
    const put = (t, v) => { for (const k of Object.keys(t)) delete t[k]; Object.assign(t, v); };
    if (cfg.pos) for (const o of Object.keys(cfg.pos)) cfg.pos[o].forEach((v, i) => put(P.POS_DIFF[o][i], v));
    if (cfg.boss) for (const o of Object.keys(cfg.boss)) cfg.boss[o].forEach((v, i) => put(P.BOSS_DIFF[o][i], v));
    if (cfg.ship) for (const i of Object.keys(cfg.ship)) Object.assign(P.SHIPS[i], cfg.ship[i]);
    if (cfg.cap) Object.assign(P.DIFF_CAP, cfg.cap);
    P.startRun({ seed, ship, order, credits: 99 }); const f = (0, eval)(src)(bot, prof); let T = 0;
    while (P.game.state !== 'result' && T < 60 * 60 * 45) { const sp = P.ship.speed / 60, a = P.game.state === 'cont' ? null : f(P.vis(), T), l = a ? Math.hypot(a.x, a.y) || 1 : 1; P.replayTick(a ? [Math.round(a.x / l * sp * 16) / 16, Math.round(a.y / l * sp * 16) / 16, 0] : [0, 0, T % 90 === 89 ? 2 : 0]); T++; }
    return { cont: P.run.cont, all: !!P.game.allClear, levels: P.run.levels.map(l => [l[0], l[2], l[3]]), score: P.game.score + P.run.lost, min: T / 3600 };
  }, { src: POLICY_SRC, prof: PROFILES[bot], bot, ship, order, seed, cfg }); out.push({ order, ship, bot, seed, ...r }); done++; if (done % 10 === 0) process.stderr.write(done + '/' + total + ' ' + Math.round((Date.now() - t0) / 1000) + 's\n'); } }));
  await b.close();
  const av = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), NAMES = ['STANDARD', 'FALCON', 'CONDOR'];
  for (const o of orders) { console.log('== ' + o);
    for (const sh of ships) for (const bot of bots) {
      const rs = out.filter(r => r.order === o && r.ship === sh && r.bot === bot), ids = rs[0].levels.map(l => l[0]);
      const per = ids.map(id => av(rs.map(r => (r.levels.find(l => l[0] === id) || [0, 0])[1])));
      const conts = rs.map(r => r.cont).sort((a, c) => a - c), pass8 = rs.filter(r => r.cont <= 7).length / rs.length;
      console.log(NAMES[sh].padEnd(9), bot.padEnd(9), '続け 平均', av(conts).toFixed(1), '中央', conts[conts.length >> 1], '[' + conts.join(',') + ']', ' 8クレ', Math.round(pass8 * 100) + '%', ' 失う', per.reduce((x, y) => x + y, 0).toFixed(1), '(' + ids.map((id, i) => id.slice(0, 4) + ' ' + per[i].toFixed(1)).join(' ') + ')');
    } }
  fs.mkdirSync(R + 'reports', { recursive: true }); fs.writeFileSync(R + 'reports/run-batch-last.json', JSON.stringify({ cfg, out }));
})();
