// node tests/element.cjs <seeds> <policy,policy> [variant,variant]  — the same policies and seeds with an element switched
// on, off or forced (adapter.variants), to judge one element at a time: clears, mean wave, median score, hits, shard share.
const A = require('./adapter.cjs');
const s0 = +process.env.SEED0 || 1, n = +process.argv[2] || 8, pols = (process.argv[3] || 'human20,strong10').split(','), vars = (process.argv[4] || 'base').split(',');
// a policy written policy@variant is run on that variant only
const cells = []; for (const name of pols) if (name.includes('@')) cells.push([name.split('@')[1], name.split('@')[0]]); else for (const v of vars) cells.push([v, name]);
if (cells.length > 1) {
  // one process per cell, as many at a time as there are cores to spare; printed in the order asked for
  const { spawn } = require('child_process'), max = Math.max(1, require('os').cpus().length - 2), out = cells.map(() => null);
  let next = 0, shown = 0, live = 0;
  const pump = () => {
    while (shown < cells.length && out[shown] !== null && out[shown].done) process.stdout.write(out[shown++].s);
    while (live < max && next < cells.length) {
      const i = next++, c = spawn(process.execPath, [__filename, String(n), cells[i][1], cells[i][0]], { env: process.env }); out[i] = { s: '', done: false }; live++;
      c.stdout.on('data', d => out[i].s += d); c.stderr.on('data', d => out[i].s += d); c.on('close', () => { out[i].done = true; live--; pump(); });
    }
  };
  pump();
} else for (const v of vars) for (const name of pols) {
  const rows = [];
  for (let seed = s0; seed < s0 + n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let applied = false;
    while (!A.ended(st)) { A.step(st, pol(st)); if (!applied && st.ship >= 0) { applied = true; if (v !== 'base') A.variants[v](st, seed); } }
    rows.push(st);
  }
  const med = (f) => { const a = rows.map(f).sort((x, y) => x - y); return a[a.length >> 1]; }, mean = (f) => rows.reduce((s, r) => s + f(r), 0) / rows.length;
  const extra = A.elementStats ? A.elementStats(rows) : '';
  console.log(v.padEnd(14), name.padEnd(12), 'clear', (rows.filter(r => r.clear).length + '/' + n).padEnd(6), 'wave', mean(r => r.clear ? 21 : r.wave).toFixed(1).padStart(5), 'score med', String(med(r => r.score)).padStart(11), 'hits', mean(r => r.stats.hits).toFixed(0).padStart(3), 'got%', (100 * mean(r => r.stats.got / (r.stats.dropped || 1))).toFixed(0), extra);
}
