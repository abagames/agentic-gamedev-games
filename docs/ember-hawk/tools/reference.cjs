// 面の難しさを、どの面でも同じ物差しで測る（基準は1面。LEVEL_AUTHORING.md「同じ難度」）。
// 残機を無限にして通し、区間ごとに: 1分あたりの失った機数 / 敵弾24px以内の時間 / 撃破率（その区間で出た分）/ 敵弾の数。別に、3機で普通に遊んだときの到達も測る。
// 使い方: node tools/reference.cjs [--level 0] [--seeds 20] [--policies human,you_s2,you_s3,precise] [--from 141 --to 172（この範囲の死因も出す）] [--out file.json]
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs'), LEVELS = require('../levels.js');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const lv = +opt('level', 0), N = +opt('seeds', 20), pols = opt('policies', 'human,you_s2,you_s3,precise').split(','), SEC = LEVELS[lv].sections, from = +opt('from', 0), to = +opt('to', 0);
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = [];
  for (let i = 0; i < 10; i++) { const p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(400); await p.evaluate(lv => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; window.__proto.loadLevel(lv); }, lv); pages.push(p); }
  const jobs = [], R = {}; for (const L of [999, 3]) for (const n of pols) for (let s = 0; s < N; s++) jobs.push([n, 5001 + s, L]);
  await Promise.all(pages.map(async p => { let j; while ((j = jobs.shift())) { const [n, s, L] = j; const r = await p.evaluate(({ n, s, L, src, prof }) => {
    const P = window.__proto; P.reset(s); P.setLives(L); const f = (0, eval)(src)(n, prof), tick = [];
    for (let i = 0; i < (P.levelCap + 1) * 60 && P.game.state !== 'result'; i++) { const v = P.vis(), c = f(v, i); if (i % 6 === 0) { let m = 1e9; for (const q of v.eb) m = Math.min(m, Math.hypot(q[0] - v.p[0], q[1] - v.p[1])); tick.push([v.t, v.inv < 0 ? 0 : m < 24 ? 1 : 0, v.eb.length]); } P.setInput(c.x, c.y, 0); P.step(1); }
    P.clearInput(); const g = P.game; return { t: P.cam[2], tick, hits: g.log.hitSrc, kills: g.log.kills.map(k => k[0]), score: g.score, ext: g.log.extends, res: g.bossResult, over: g.over, killRate: g.kills / g.spawned, spawned: g.spawned };
  }, { n, s, L, src: POLICY_SRC, prof: PROFILES[n] }); (R[n + '/' + L] = R[n + '/' + L] || []).push(r); } }));
  await b.close();
  const med = x => { x = x.slice().sort((p, q) => p - q); return x[x.length >> 1]; }, out = { level: LEVELS[lv].id, seeds: N, policies: {} };
  for (const n of pols) {
    const A = R[n + '/999'], G = R[n + '/3'], o = out.policies[n] = { sections: {} };
    console.log(`\n== ${n}（${N} 種）`);
    console.log('区間'.padEnd(8, '　') + '失う機数/分  24px以内  撃破数  敵弾');
    for (const [name, t0, t1] of SEC) { const run = A.map(r => Math.max(0, Math.min(t1, r.t) - t0)), min = run.reduce((x, y) => x + y, 0) / 60, d = A.reduce((x, r) => x + r.hits.filter(h => h[0] >= t0 && h[0] < t1).length, 0), tk = A.flatMap(r => r.tick.filter(q => q[0] >= t0 && q[0] < t1));
      const z = o.sections[name] = { deathsPerMin: +(d / min).toFixed(2), near24: +(tk.reduce((x, q) => x + q[1], 0) / tk.length).toFixed(3), kills: +(A.reduce((x, r) => x + r.kills.filter(k => k >= t0 && k < t1).length, 0) / N).toFixed(1), bullets: +(tk.reduce((x, q) => x + q[2], 0) / tk.length).toFixed(1) };
      console.log(name.padEnd(8, '　') + String(z.deathsPerMin).padStart(8) + (100 * z.near24).toFixed(1).padStart(10) + '%' + String(z.kills).padStart(8) + String(z.bullets).padStart(8)); }
    const mins = A.reduce((x, r) => x + r.t, 0) / 60; Object.assign(o, { deaths: med(A.map(r => r.hits.length)), deathsRange: [Math.min(...A.map(r => r.hits.length)), Math.max(...A.map(r => r.hits.length))], deathsPerMin: +(A.reduce((x, r) => x + r.hits.length, 0) / mins).toFixed(2), near24: +(A.flatMap(r => r.tick).reduce((x, q) => x + q[1], 0) / A.flatMap(r => r.tick).length).toFixed(3), killRate: +(A.reduce((x, r) => x + r.killRate, 0) / N).toFixed(3), score: med(A.map(r => r.score)), bossDown: A.filter(r => r.res === 'down').length, cleared3: G.filter(r => r.res === 'down').length, over3: med(G.map(r => r.t)), score3: med(G.map(r => r.score)), ext3: med(G.map(r => r.ext.length)) });
    console.log(`通し: 失う機数 中央 ${o.deaths}（${o.deathsRange.join('〜')}）、${o.deathsPerMin}/分 / 24px以内 ${(100 * o.near24).toFixed(1)}% / 撃破率 ${o.killRate} / 得点 ${o.score} / ボス撃破 ${o.bossDown}/${N}`);
    console.log(`3機で遊ぶ: クリア ${o.cleared3}/${N}、終わった時刻 中央 ${o.over3.toFixed(0)} 秒、得点 ${o.score3}、エクステンド ${o.ext3}`);
    if (to) { const c = {}; let k = 0; for (const r of A) for (const h of r.hits) if (h[0] >= from && h[0] < to) { k++; const q = h[1] + (h[2] === 'body' ? '(接触)' : ''); c[q] = (c[q] || 0) + 1; } console.log(`${from}〜${to} 秒で失った機数 ${(k / N).toFixed(1)}: ` + Object.entries(c).sort((x, y) => y[1] - x[1]).map(([q, v]) => `${q} ${(v / N).toFixed(2)}`).join('、')); }
  }
  if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(out, null, 1));
})();
