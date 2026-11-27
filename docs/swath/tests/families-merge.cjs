// node tests/families-merge.cjs <dir> [OUT=file.json] — the families table from a job list's outputs (tests/jobs.cjs):
// every <dir>/*.out written by `RAW=1 SEED0=k families.cjs n - - ship/shopper` (a chunk of seeds of one cell). Chunks of a
// cell are joined seed by seed; a cell with seeds missing is reported as incomplete, not averaged.
const fs = require('fs'), path = require('path'), S = require('../core.js');
const dir = process.argv[2], cells = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.out'))) {
  const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (!r.raw) continue;
  const k = r.ship + '/' + r.name; (cells[k] = cells[k] || { ship: r.ship, name: r.name, rows: [], seeds: [] });
  r.raw.forEach((row, i) => { cells[k].rows.push(row); cells[k].seeds.push(r.seed0 + i); });
}
const out = {}, ships = [...new Set(Object.values(cells).map(c => c.ship))];
for (const ship of ships) {
  console.log(ship.toUpperCase());
  for (const c of Object.values(cells).filter(c => c.ship === ship)) {
    const rows = c.rows, n = rows.length, mean = (g) => rows.reduce((s, r) => s + g(r), 0) / n, f = c.name.replace(/^(hum)?fam_/, '');
    const waves = rows.map(r => r.clear ? 21 : r.wave), m = mean(r => r.clear ? 21 : r.wave), se = Math.sqrt(waves.reduce((s, w) => s + (w - m) ** 2, 0) / (n - 1) / n);
    const mains = {}; for (const r of rows) mains[r.main] = (mains[r.main] || 0) + 1;
    const dmg = {}; let all = 0; for (const r of rows) for (const k in r.stats.dmg) { dmg[k] = (dmg[k] || 0) + r.stats.dmg[k]; all += r.stats.dmg[k]; }
    const o = out[c.ship + '/' + c.name] = { ship, name: c.name, seeds: n, seedList: c.seeds, clear: rows.filter(r => r.clear).length, wave: m, se, wses: waves,
      top: S.FKEYS.includes(f) ? rows.filter(r => r.d.th[f] >= 3).length : -1, hits: mean(r => r.stats.hits), bought: mean(r => r.stats.bought),
      unspent: mean(r => r.stats.left / (r.stats.shops || 1)), dead: 100 * mean(r => r.stats.dead) / (mean(r => r.stats.offers) || 1),
      main: Object.entries(mains).map(([k, v]) => k + ':' + v).join(' '), fams: S.FKEYS.map(k => mean(r => r.d.fam[k]).toFixed(1)).join('/'),
      dmg: Object.entries(dmg).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + (100 * v / all).toFixed(0)).join(' ') };
    console.log('  ' + c.name.padEnd(14), 'seeds', String(n).padStart(3), 'clear', (o.clear + '/' + n).padEnd(6), 'wave', m.toFixed(1).padStart(5), '±' + se.toFixed(2), 'top', (o.top < 0 ? '-' : o.top + '/' + n).padEnd(6), 'hits', o.hits.toFixed(0).padStart(3), 'dead%', o.dead.toFixed(1).padStart(4), 'parts', o.fams, 'main', o.main, '| dmg%', o.dmg);
  }
}
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ cells: out }, null, 1));
