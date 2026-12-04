// 得点と表示の突き合わせ: ボットで全面・全機体を遊び、刻みごとに「スコアの増え」と「その刻みに出た得点表示（ポップ）」を比べる
//   A 表示された点の合計がスコアの増えを超えない（点の入らない表示がない）
//   B 倍率つき（×2 以上）の撃破があった刻みには表示が出ている（倍率の見えない加点がない）
//   C 表示のない加点のうち大きいもの（1,000 点以上）を一覧にする（設計で黙って入る点か、表示の付け忘れか）
// 使い方: node docs/ember-hawk/tools/score-test.cjs [seeds=2]
const pw = require('playwright'), path = require('path'), fs = require('fs');
const R = path.resolve(__dirname, '..') + '/', { POLICY_SRC, PROFILES } = require('./balance.cjs');
const SEEDS = +(process.argv[2] || 2), LV = [1, 2, 3, 4, 5, 6, 7];
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const all = { over: [], unshownMul: [], bigSilent: {}, ticks: 0, pops: 0, mulKills: 0, runs: 0, score: 0, shown: 0 };
  for (const lv of LV) for (const ship of [0, 1, 2]) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + R + 'index.html?lv=' + lv + '&ship=' + (ship + 1), { timeout: 180000 });
    const r = await p.evaluate(({ src, prof, SEEDS }) => {
      const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0;
      const o = { over: [], unshownMul: [], bigSilent: {}, ticks: 0, pops: 0, mulKills: 0, runs: 0, score: 0, shown: 0, level: P.level.id };
      const val = s => { const m = /^(\d+)(?: X(\d+))?$/.exec(s); return m ? +m[1] * (+m[2] || 1) : NaN; };
      for (let sd = 1; sd <= SEEDS; sd++) {
        P.reset(sd); P.setLives(999); const f = (0, eval)(src)('you_s3', prof), seen = new Set(P.pops);
        let s0 = P.game.score, m0 = P.game.log.mul.slice(2).reduce((a, x) => a + x, 0); o.runs++;
        for (let i = 0; i < 260 * 60 && P.game.state === 'play'; i++) {
          const a = f(P.vis(), i); P.setInput(a.x, a.y, 0); P.step(1); o.ticks++;
          const fresh = P.pops.filter(q => !seen.has(q)); for (const q of fresh) seen.add(q);
          const d = P.game.score - s0, shown = fresh.reduce((a, q) => a + val(q.s), 0), m1 = P.game.log.mul.slice(2).reduce((a, x) => a + x, 0);
          o.pops += fresh.length; o.shown += shown; o.score += d;
          if (shown > d) o.over.push({ t: +P.cam[2].toFixed(2), d, pops: fresh.map(q => q.s) });
          if (m1 > m0) { o.mulKills += m1 - m0; if (!fresh.length) o.unshownMul.push({ t: +P.cam[2].toFixed(2), d }); }
          if (d - shown >= 1000) { const k = String(d - shown); o.bigSilent[k] = (o.bigSilent[k] || 0) + 1; }
          s0 = P.game.score; m0 = m1;
        }
      }
      return o;
    }, { src: POLICY_SRC, prof: PROFILES.you_s3, SEEDS });
    for (const k of ['ticks', 'pops', 'mulKills', 'runs', 'score', 'shown']) all[k] += r[k];
    for (const x of r.over) all.over.push({ level: r.level, ship, ...x });
    for (const x of r.unshownMul) all.unshownMul.push({ level: r.level, ship, ...x });
    for (const [k, n] of Object.entries(r.bigSilent)) { const key = r.level + ' ' + k; all.bigSilent[key] = (all.bigSilent[key] || 0) + n; }
    if (errs.length) all.over.push({ level: r.level, ship, error: errs[0] });
    console.log(`${r.level.padEnd(9)} ship ${ship}  表示 ${r.pops}  倍率つき撃破 ${r.mulKills}  表示なし ${r.unshownMul.length}  超過 ${r.over.length}`);
    await p.close();
  }
  await b.close();
  const C = [
    ['A 表示された点がスコアの増えを超えない', all.over.length === 0, all.over.slice(0, 6)],
    ['B 倍率つきの撃破には表示が出る', all.unshownMul.length === 0, all.unshownMul.slice(0, 6)],
  ];
  fs.mkdirSync(R + 'reports', { recursive: true }); fs.writeFileSync(R + 'reports/score-test-last.json', JSON.stringify(all, null, 1));
  console.log(`\n${all.runs} 走行、得点 ${all.score}、うち表示された点 ${all.shown}（${(100 * all.shown / all.score).toFixed(1)}%）`);
  console.log('C 表示のない 1,000 点以上の加点（面 点: 回数）: ' + (Object.entries(all.bigSilent).map(([k, n]) => k + ': ' + n).join(', ') || 'なし'));
  let ok = 0; for (const [n, pass, d] of C) { console.log((pass ? 'PASS ' : 'FAIL ') + n + (pass ? '' : ' … ' + JSON.stringify(d))); ok += pass; }
  console.log(`${ok} / ${C.length}`); process.exit(ok === C.length ? 0 : 1);
})();
