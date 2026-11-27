// node tests/waves.cjs [seeds] [policy] — per wave: hits taken, enemies left at the bell, share of shards collected, seconds
const A = require('./adapter.cjs');
const n = +process.argv[2] || 6, [name, variant] = (process.argv[3] || 'strong').split('@');   // policy or policy@variant
const W = [];
for (let seed = 1; seed <= n; seed++) {
  const st = A.create(seed), pol = A.policies[name].make(seed); let applied = false;
  let w = 0, h0 = 0, g0 = 0, d0 = 0, t0 = 0, k0 = 0, o0 = 0, w0 = 0, b0 = 0;
  const close = () => { if (!w) return; const r = W[w] || (W[w] = { n: 0, hits: 0, left: 0, got: 0, drop: 0, t: 0, died: 0, causes: {}, kills: 0, od: 0, wt: 0, buys: 0, lv: 0 }); r.n++; r.kills += st.stats.kills - k0; r.od += st.stats.odTicks - o0; r.wt += st.stats.waveTicks - w0; r.buys += st.stats.bought - b0; r.lv += st.money; r.hp = (r.hp || 0) + st.p.hp; r.mh = (r.mh || 0) + st.d.maxhp; r.hits += st.stats.hits - h0; r.left += st.left; r.got += st.stats.got - g0; r.drop += st.stats.dropped - d0; r.t += (st.t - t0) / 60; if (st.over && !st.clear && st.wave === w) { r.died++; r.causes[st.cause] = (r.causes[st.cause] || 0) + 1; } };
  while (!A.ended(st)) {
    A.step(st, pol(st));
    if (!applied && st.ship >= 0) { applied = true; if (variant) A.variants[variant](st, seed); }
    if (st.wave !== w) { const cur = st.wave; st.wave = w; close(); st.wave = cur; w = cur; h0 = st.stats.hits; g0 = st.stats.got; d0 = st.stats.dropped; t0 = st.t; st.left = 0; k0 = st.stats.kills; o0 = st.stats.odTicks; w0 = st.stats.waveTicks; b0 = st.stats.bought; }
  }
  close();
}
console.log(name);
for (let w = 1; w < W.length; w++) { const r = W[w]; if (r) console.log(String(w).padStart(2), 'runs', r.n, 'hits', (r.hits / r.n).toFixed(1), 'left', (r.left / r.n).toFixed(0), 'got%', (100 * r.got / (r.drop || 1)).toFixed(0), 'shards', (r.got / r.n).toFixed(0), 'kills/s', (r.kills / (r.wt / 60 || 1)).toFixed(1), 'od%', (100 * r.od / (r.wt || 1)).toFixed(0), 'buys', (r.buys / r.n).toFixed(1), 'purse', (r.lv / r.n).toFixed(0), 'hull', (r.hp / r.n).toFixed(0) + '/' + (r.mh / r.n).toFixed(0), 'sec', (r.t / r.n).toFixed(0), 'died', r.died, JSON.stringify(r.causes)); }
