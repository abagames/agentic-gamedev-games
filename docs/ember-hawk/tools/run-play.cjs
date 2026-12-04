// ボットに通し走行を 1 回させる（7 面、残機・追加機・コンティニューは本物のとおり）。面ごとの得点・失った機・ボス・時間と、録画の再生が一致するか。
// 使い方: node docs/ember-hawk/tools/run-play.cjs [ボット you_s3] [機種 0-2] [順 normal|reverse] [クレジット 8] [種 1]
const path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/', { POLICY_SRC, PROFILES } = require('./balance.cjs');
const [bot = 'you_s3', ship = 0, order = 'normal', credits = 8, seed = 1] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + R + 'index.html'); await p.waitForTimeout(500);
  const r = await p.evaluate(({ src, prof, bot, ship, order, credits, seed }) => {
    const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0;
    P.startRun({ seed, ship, order, credits }); const f = (0, eval)(src)(bot, prof), q = v => Math.round(v * 16) / 16, ins = [], hs = []; let T = 0, cur = null, lost = 0, lv = P.level.id; const per = [];
    const t0 = performance.now();
    while (P.game.state !== 'result' && T < 60 * 60 * 40) {
      const sp = P.ship.speed / 60, a = P.game.state === 'cont' ? null : f(P.vis(), T), l = a ? Math.hypot(a.x, a.y) || 1 : 1;
      const inp = a ? [q(a.x / l * sp), q(a.y / l * sp), 0] : [0, 0, T % 90 === 89 ? 2 : 0];
      const k = JSON.stringify(inp); if (k !== cur) { ins.push([T, inp]); cur = k; } P.replayTick(inp); T++; if (T % 60 === 0) hs.push([T, P.rulesHash()]);
    }
    const ms = performance.now() - t0, run = P.run, sum = P.summaryLine();
    const rep = { seed: { seed, run: order, ship, credits }, ticks: T, inputs: ins, hashes: hs, end: { hash: P.rulesHash() } };
    const rr = P.replayRun(rep);
    return { sum, levels: run.levels, cont: run.cont, min: T / 3600, ms, replay: rr.mismatch === null ? '一致（' + rr.checked + '）' : 'ずれ ' + rr.mismatch };
  }, { src: POLICY_SRC, prof: PROFILES[bot], bot, ship: +ship, order, credits: +credits, seed: +seed });
  console.log(r.sum); for (const l of r.levels) console.log('  ', l.join(' ')); console.log('続けた', r.cont, '分', r.min.toFixed(1), '再生', r.replay, '計算', (r.ms / 1000).toFixed(0) + 's', errors.length ? 'ERR ' + errors[0] : '');
  await b.close();
})();
