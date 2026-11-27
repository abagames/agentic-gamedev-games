// node tests/families.cjs [seeds] [ships] [shoppers] — backlog D1, P6: every ship against every family's committed shopper
// (movement follows the loadout), the plain shopper and one with no preference. Per cell: clears, mean wave, how
// often the family's last effect was reached, unspent coins, dead offers. One process per cell.
// NOTRAITS=1: the same ships with their traits taken off (P6: a ship's traits should change its best family).
const A = require('./adapter.cjs'), S = require('../core.js');
const n = +process.argv[2] || 12, ships = (process.argv[3] || S.SHIPS.map(s => s.id).join(',')).split(','), pre = process.env.HUMAN ? 'humfam_' : 'fam_';
const shoppers = (process.argv[4] || S.FKEYS.map(f => pre + f).concat(process.env.HUMAN ? ['humanHunter'] : ['fitHunter', 'randomShop']).join(',')).split(',');
if (process.argv[5]) {
  const [ship, name] = process.argv[5].split('/'), rows = [], t0 = Date.now();   // VARIANT=<adapter variant>: applied with the ship (s20)
  const s0 = +process.env.SEED0 || 1;   // SEED0: the first seed (a cell split into chunks of seeds, s20)
  for (let seed = s0; seed < s0 + n; seed++) { const st = A.create(seed), pol = A.policies[name].make(seed); let ap = false, w10 = null; while (!A.ended(st)) { A.step(st, pol(st)); if (!w10 && st.wave >= 10 && st.phase === 'wave') { const f0 = name.replace(/^(hum)?fam_/, ''); w10 = { main: st.main, parts: st.d.fam[f0] || 0, th: (st.d.th && st.d.th[f0]) || 0, hp: st.p.hp }; } if (!ap && st.ship >= 0) { ap = true; A.variants['ship_' + ship](st); if (process.env.VARIANT) A.variants[process.env.VARIANT](st); if (process.env.NOTRAITS) { st.traits = []; S.derive(st); st.p.hp = st.d.maxhp; } } } rows.push({ w10, clear: st.clear, wave: st.wave, d: { th: st.d.th, fam: st.d.fam }, main: st.main, lateLeft: st.lateLeft, stats: { left: st.stats.left, shops: st.stats.shops, dead: st.stats.dead, offers: st.stats.offers, hits: st.stats.hits, bought: st.stats.bought, dmg: st.stats.dmg } }); }   // (only what is reported: whole end states of 48 runs ran a 7 GB machine out of memory, s20)
  const f = name.replace(/^(hum)?fam_/, ''), mean = (g) => rows.reduce((s, r) => s + g(r), 0) / n;
  const top = S.FKEYS.includes(f) ? rows.filter(r => r.d.th[f] >= 3).length : -1, mains = {}; for (const r of rows) mains[r.main] = (mains[r.main] || 0) + 1;
  const dmg = {}; let all = 0;
  for (const r of rows) for (const k in r.stats.dmg) { dmg[k] = (dmg[k] || 0) + r.stats.dmg[k]; all += r.stats.dmg[k]; }
  process.stdout.write(JSON.stringify({ ship, name, variant: process.env.VARIANT || 'base', seed0: s0, raw: process.env.RAW ? rows : undefined, secsPerSeed: (Date.now() - t0) / 1000 / n, clear: rows.filter(r => r.clear).length, wave: mean(r => r.clear ? 21 : r.wave), wses: rows.map(r => r.clear ? 21 : r.wave), top, unspent: mean(r => r.stats.left / (r.stats.shops || 1)), late: mean(r => r.lateLeft || 0), dead: 100 * mean(r => r.stats.dead) / (mean(r => r.stats.offers) || 1), hits: mean(r => r.stats.hits), bought: mean(r => r.stats.bought),
    main: Object.entries(mains).map(([k, v]) => k + ':' + v).join(' '), fams: S.FKEYS.map(k => mean(r => r.d.fam[k]).toFixed(1)).join('/'), dmg: Object.entries(dmg).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' ' + (100 * v / all).toFixed(0)).join(' ') }));
} else {
  const { spawn } = require('child_process'), cells = []; for (const ship of ships) for (const name of shoppers) cells.push(ship + '/' + name);
  const out = {}, max = +process.env.MAX || Math.max(1, require('os').cpus().length - 2); let next = 0, live = 0;
  const done = () => {
    for (const ship of ships) {
      console.log(ship.toUpperCase());
      for (const name of shoppers) { const r = out[ship + '/' + name]; console.log('  ' + name.padEnd(14), 'clear', (r.clear + '/' + n).padEnd(6), 'wave', r.wave.toFixed(1).padStart(5), 'top', (r.top < 0 ? '-' : r.top + '/' + n).padEnd(6), 'hits', r.hits.toFixed(0).padStart(3), 'bought', r.bought.toFixed(0).padStart(3), 'purse leaving a shop', r.unspent.toFixed(0).padStart(4), 'dead%', r.dead.toFixed(1).padStart(4), 'parts', r.fams, 'main', r.main, '| dmg%', r.dmg); }
    }
    if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ seeds: n, cells: out }, null, 1));
  };
  // CELLS=<dir>: each cell's result is saved there as it ends, and a cell already there is not run again (a long table
  // survives its process being killed; delete the directory when the rules change)
  const cdir = process.env.CELLS, cfile = (c) => require('path').join(cdir, c.replace('/', '--') + '-' + n + '.json');
  if (cdir) { require('fs').mkdirSync(cdir, { recursive: true }); for (const c of cells) if (require('fs').existsSync(cfile(c))) out[c] = JSON.parse(require('fs').readFileSync(cfile(c), 'utf8')); }
  const todo = cells.filter(c => !out[c]); let left = todo.length; console.error('cells to run', left, 'of', cells.length);
  const pump = () => { if (next >= todo.length && !live) return done(); while (live < max && next < todo.length) { const c = todo[next++], ch = spawn(process.execPath, [__filename, String(n), '-', '-', c], { env: process.env }); let s = ''; live++; ch.stdout.on('data', d => s += d); ch.stderr.on('data', d => process.stderr.write(d)); ch.on('close', () => { out[c] = JSON.parse(s); if (cdir) require('fs').writeFileSync(cfile(c), s); console.error('cell', c, 'done;', --left, 'left'); live--; pump(); }); } };
  pump();
}
