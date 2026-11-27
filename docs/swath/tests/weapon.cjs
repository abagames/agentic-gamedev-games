// node tests/weapon.cjs <seeds> <policy@variant,...> [waves] — a weapon judged without the shop: the first waves with
// no purchases (the shop is left at once), per wave: damage dealt, kills, enemies left at the bell, hits, shard share.
const A = require('./adapter.cjs'), S = require('../core.js');
const n = +process.argv[2] || 6, cells = (process.argv[3] || 'hunter').split(','), W = +process.argv[4] || 5;
for (const cell of cells) {
  const [name, v] = cell.split('@'), acc = [];
  for (let seed = 1; seed <= n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let applied = false, w = 0, base = null, dead = 0;
    const tot = (s) => Object.values(s.stats.dmg).reduce((a, b) => a + b, 0);
    const snap = () => ({ d: tot(st), k: st.stats.kills, h: st.stats.hits, g: st.stats.got, dr: st.stats.dropped });
    const close = () => { if (!base) return; const r = acc[w] || (acc[w] = { n: 0, d: 0, k: 0, h: 0, g: 0, dr: 0, left: 0, died: 0 }), s = snap(); r.n++; r.d += s.d - base.d; r.k += s.k - base.k; r.h += s.h - base.h; r.g += s.g - base.g; r.dr += s.dr - base.dr; r.left += st.left; if (st.over && !st.clear) r.died++; };
    while (!st.over && st.wave <= W) {
      const hp = st.p.hp;
      A.step(st, st.phase === 'shop' ? { act: { t: 'go' } } : pol(st));
      if (process.env.NOHURT && st.ship >= 0) { if (st.p.hp < hp || st.p.hp <= 0) st.p.hp = st.d.maxhp; if (st.over && !st.clear) { st.over = false; st.phase = 'wave'; st.cause = null; } }
      if (!applied && st.ship >= 0) { applied = true; if (v) for (const q of v.split('+')) A.variants[q](st, seed); }
      if (st.phase === 'wave' && st.wave !== w) { close(); w = st.wave; base = snap(); st.left = 0; }
    }
    if (st.over) close();
  }
  if (process.env.TOTAL) { let d = 0; for (let w = 1; w <= W; w++) if (acc[w]) d += acc[w].d / acc[w].n; console.log(cell.padEnd(44), 'damage over waves 1-' + W, d.toFixed(0)); continue; }
  console.log(cell);
  for (let w = 1; w <= W; w++) { const r = acc[w]; if (r) console.log('  w' + w, 'runs', r.n, 'dmg', (r.d / r.n).toFixed(0).padStart(6), 'kills', (r.k / r.n).toFixed(0).padStart(4), 'left', (r.left / r.n).toFixed(0).padStart(4), 'hits', (r.h / r.n).toFixed(1), 'got%', (100 * r.g / (r.dr || 1)).toFixed(0), 'died', r.died); }
}
