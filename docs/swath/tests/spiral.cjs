// node tests/spiral.cjs [seeds] [policy[,policy]] — backlog C5, the hit spiral: is a hit more likely in the 5 seconds
// after a hit than in any other 5 seconds of wave time? Per policy: hits, the rate of hits per 5 s of wave time
// overall, the rate in the 5 s after a hit (counting hits after the first one's invulnerability), and their ratio.
// A ratio near 1 means no spiral; the bar is that the second hit is no more likely than the first.
// HITMULT=x: the same with a hit taking x of the multiplier (1: nothing), to tell a spiral from danger that clusters.
const A = require('./adapter.cjs');
const n = +process.argv[2] || 8, names = (process.argv[3] || 'fitHunter,human20').split(',');
const W = 300;   // 5 s
if (process.env.HITMULT) require('../core.js').STATS.hitMult[0] = +process.env.HITMULT;   // a counterfactual: what a hit takes of the multiplier
for (const name of names) {
  let hits = 0, waveT = 0, after = 0, afterT = 0;
  for (let seed = 1; seed <= n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let h0 = 0, last = -1e9;
    while (!A.ended(st)) {
      A.step(st, pol(st));
      if (st.phase !== 'wave' || st.sweep) { h0 = st.stats.hits; continue; }
      waveT++;
      if (st.t - last < W) afterT++;
      if (st.stats.hits > h0) {
        hits++; if (st.t - last < W) after++;
        last = st.t; h0 = st.stats.hits;
      }
    }
  }
  const base = hits / (waveT / W), post = after / Math.max(1, afterT / W);
  console.log(name.padEnd(12), 'hits', String(hits).padStart(4), 'per 5 s', base.toFixed(3), 'per 5 s after a hit', post.toFixed(3), 'ratio', (post / (base || 1)).toFixed(2));
}
