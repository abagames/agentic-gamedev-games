// node tests/families-best.cjs <merged.json> — per ship, the best family by mean wave (cleared = 21) with its standard
// error, the runner-up, and whether the lead holds: the paired per-seed difference (the same seeds for every shopper)
// against twice its standard error. Then the families that are best on how many ships, the ship's own bias family,
// and the ships whose best family is not their bias.
const fs = require('fs'), S = require('../core.js');
const cells = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).cells, by = {};
for (const c of Object.values(cells)) (by[c.ship] = by[c.ship] || []).push(c);
const count = {}, off = [], rows = [];
for (const sh of S.SHIPS) {
  const cs = (by[sh.id] || []).filter(c => c.seeds === 48); if (cs.length < 2) { rows.push(sh.name.padEnd(9) + ' incomplete (' + (by[sh.id] || []).length + ' cells)'); continue; }
  cs.sort((a, b) => b.wave - a.wave); const [a, b] = cs;
  const ix = (c) => Object.fromEntries(c.seedList.map((s, i) => [s, c.wses[i]])), A = ix(a), B = ix(b), d = a.seedList.map(s => A[s] - B[s]);
  const m = d.reduce((x, y) => x + y, 0) / d.length, se = Math.sqrt(d.reduce((x, y) => x + (y - m) ** 2, 0) / (d.length - 1) / d.length);
  const fam = (c) => c.name.replace('fam_', ''), held = m > 2 * se, bias = sh.bias[0] || '-';
  if (held) count[fam(a)] = (count[fam(a)] || 0) + 1; else count['(tie)'] = (count['(tie)'] || 0) + 1;
  if (held && bias !== '-' && fam(a) !== bias) off.push(sh.name + ' (' + bias + ' -> ' + fam(a) + ')');
  rows.push(sh.name.padEnd(9) + ' bias ' + bias.padEnd(6) + ' best ' + fam(a).padEnd(6) + a.wave.toFixed(1).padStart(5) + ' ±' + a.se.toFixed(1) + ' clears ' + String(a.clear).padStart(2) + '/48 | 2nd ' + fam(b).padEnd(6) + b.wave.toFixed(1).padStart(5) + ' | lead ' + m.toFixed(2) + ' ±' + se.toFixed(2) + (held ? '  HELD' : '  tie') + ' | all ' + cs.map(c => fam(c)[0].toUpperCase() + c.wave.toFixed(1)).join(' '));
}
console.log(rows.join('\n'));
console.log('\nbest family (lead > 2 SE):', Object.entries(count).map(([k, v]) => k + ' ' + v).join(', '));
console.log('best is not the ship\'s bias:', off.length ? off.join(', ') : 'none');
