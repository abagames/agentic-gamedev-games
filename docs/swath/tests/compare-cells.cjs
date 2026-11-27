// node tests/compare-cells.cjs <baseDir> <newDir> — two job-list runs of families cells (RAW=1 chunks, tests/jobs.cjs),
// compared cell by cell on the seeds both hold: mean wave (cleared = 21) before and after, the paired per-seed
// difference with its standard error, clears, and the clear rate of runs whose committed family reached its third
// effect (a build that came together) against runs whose did not. Where the new run recorded the build at wave 10
// (w10), the same split is also made among runs alive at wave 10, by whether the family was MAIN with 4 parts then.
const fs = require('fs'), path = require('path');
const load = (dir) => { const cells = {}; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.out'))) { const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (!r.raw) continue; const k = r.ship + '/' + r.name; cells[k] = cells[k] || {}; r.raw.forEach((row, i) => { cells[k][r.seed0 + i] = row; }); } return cells; };
const [A, B] = [load(process.argv[2]), load(process.argv[3])];
const W = (r) => r.clear ? 21 : r.wave, fam = (k) => k.split('/fam_')[1];
const built = (r, f) => r.main === f && r.d.th[f] >= 3;
const pct = (a, n) => n ? Math.round(100 * a / n) + '% of ' + n : '-';
for (const k of Object.keys(B).sort()) {
  if (!A[k]) continue; const f = fam(k), seeds = Object.keys(B[k]).filter(s => A[k][s]);
  const d = seeds.map(s => W(B[k][s]) - W(A[k][s])), m = d.reduce((x, y) => x + y, 0) / d.length, se = Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / (d.length - 1) / d.length);
  const mean = (C) => seeds.reduce((x, s) => x + W(C[k][s]), 0) / seeds.length, clr = (C) => seeds.filter(s => C[k][s].clear).length;
  const split = (C) => { const b = seeds.filter(s => built(C[k][s], f)), n = seeds.filter(s => !built(C[k][s], f)); return 'built ' + pct(b.filter(s => C[k][s].clear).length, b.length) + ', not ' + pct(n.filter(s => C[k][s].clear).length, n.length); };
  let w10 = ''; const al = seeds.filter(s => B[k][s].w10); if (al.length) { const g = al.filter(s => B[k][s].w10.main === f && B[k][s].w10.parts >= 4), h = al.filter(s => !(B[k][s].w10.main === f && B[k][s].w10.parts >= 4)); w10 = ' | alive at 10: ' + al.length + ', MAIN 4+ then ' + pct(g.filter(s => B[k][s].clear).length, g.length) + ' clear, else ' + pct(h.filter(s => B[k][s].clear).length, h.length); }
  console.log(k.padEnd(22), mean(A).toFixed(1).padStart(5), '->', mean(B).toFixed(1).padStart(5), (m >= 0 ? '+' : '') + m.toFixed(2), '±' + se.toFixed(2), '| clears', clr(A), '->', clr(B), '| now:', split(B) + w10);
}
