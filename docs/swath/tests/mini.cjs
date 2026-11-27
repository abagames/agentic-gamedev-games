// node tests/mini.cjs [seeds] [policy,policy] [ship] — backlog C3: the bosses of waves 12 and 16. Per policy: runs
// that reach each, how many kill it, how long the fight takes (seconds from its arrival), and hits taken in that wave.
const A = require('./adapter.cjs'), S = require('../core.js');
const n = +process.argv[2] || 12, names = (process.argv[3] || 'fitHunter,human20').split(','), ship = process.argv[4];
for (const name of names) {
  const R = {};
  for (let seed = 1; seed <= n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let ap = false, b = null, t0 = 0, h0 = 0;
    while (!A.ended(st)) {
      A.step(st, pol(st));
      if (!ap && st.ship >= 0) { ap = true; if (ship) A.variants['ship_' + ship](st); }
      if (st.phase !== 'wave' || !S.C.MINI[st.wave]) { b = null; continue; }
      const r = R[st.wave] || (R[st.wave] = { reach: 0, kill: 0, secs: 0, hits: 0 });
      if (!b) { const e = st.enemies.find(q => q.kind === 'boss'); if (e) { b = e; t0 = st.t; h0 = st.stats.hits; r.reach++; } }
      else if (b.dead && !b.counted) { b.counted = true; r.kill++; r.secs += (st.t - t0) / 60; }
      if (b && !b.done && (st.sweep || b.dead)) { b.done = true; r.hits += st.stats.hits - h0; }
    }
  }
  console.log(name, Object.entries(R).map(([w, r]) => `w${w}: reached ${r.reach}/${n}, killed ${r.kill}, fight ${r.kill ? (r.secs / r.kill).toFixed(0) : '-'} s, hits from its arrival ${(r.hits / Math.max(1, r.reach)).toFixed(1)}`).join(' | '));
}
