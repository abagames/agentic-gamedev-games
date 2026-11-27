// node tests/traits.cjs [seeds] [ships] [traits] [shoppers] — backlog P2: each trait given alone to a ship, against
// every family's committed shopper. A trait passes P2's bar when it moves one family against the others (its own
// part of the change, beyond twice its standard error), not when it lifts or sinks every family alike.
// One process per cell (ship x trait x shopper); OUT=file keeps the table as JSON.
// The no-trait baseline is kept in evidence/traits/baseline-<sources>.json at BASE seeds (default 48), keyed by a
// hash of core.js, bots.js and adapter.cjs: while those are unchanged, measuring one trait runs only that trait.
const fs = require('fs'), path = require('path');
const A = require('./adapter.cjs'), S = require('../core.js');
const n = +process.argv[2] || 24, ships = (process.argv[3] || 'anvil,needle').split(','), traits = (process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : S.TKEYS).filter(t => t !== 'none');
const shoppers = (process.argv[5] || S.FKEYS.map(f => 'fam_' + f).join(',')).split(','), BASE = +process.env.BASE || 48;
if (process.argv[6]) {
  // the baseline plays seeds 1.., a trait seeds TSEED+1.. (default 100): a second measurement with another TSEED is independent of the first
  const [ship, trait, name] = process.argv[6].split('/'), k = +process.argv[2], rows = [], s0 = trait === 'none' ? 0 : (process.env.TSEED !== undefined ? +process.env.TSEED : 100);
  for (let seed = s0 + 1; seed <= s0 + k; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let ap = false;
    while (!A.ended(st)) {
      A.step(st, pol(st));
      if (!ap && st.ship >= 0) { ap = true; if (ship !== 'vector') A.variants['ship_' + ship](st); if (trait !== 'none') { st.traits.push(trait); S.derive(st); st.p.hp = st.d.maxhp; } }
    }
    rows.push(st);
  }
  const mean = (g) => rows.reduce((s, r) => s + g(r), 0) / k;
  process.stdout.write(JSON.stringify({ ship, trait, name, clear: rows.filter(r => r.clear).length, wave: mean(r => r.clear ? 21 : r.wave), waves: rows.map(r => r.clear ? 21 : r.wave), hits: mean(r => r.stats.hits), bought: mean(r => r.stats.bought) }));
} else {
  // what the baseline depends on: how a run without traits plays. Each shopper plays 6000 ticks of seed 1 on each
  // ship and the states are hashed: editing a trait leaves this unchanged, changing a rule that reaches every run
  // does not
  let key = '';
  for (const ship of ships) for (const name of shoppers) { const st = A.create(1), pol = A.policies[name].make(1); let ap = false; for (let i = 0; i < 6000 && !A.ended(st); i++) { A.step(st, pol(st)); if (!ap && st.ship >= 0) { ap = true; if (ship !== 'vector') A.variants['ship_' + ship](st); } } key += S.hash(st); }
  let h = 2166136261; for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const dir = path.join(__dirname, '..', 'evidence', 'traits'), bfile = path.join(dir, 'baseline-' + (h >>> 0).toString(16) + '-' + BASE + '.json');
  const cached = fs.existsSync(bfile) ? JSON.parse(fs.readFileSync(bfile, 'utf8')) : {};
  const { spawn } = require('child_process'), cells = [], out = {};
  for (const ship of ships) for (const name of shoppers) { const c = ship + '/none/' + name; if (cached[c]) out[c] = cached[c]; else cells.push(c); }
  for (const ship of ships) for (const t of traits) for (const name of shoppers) cells.push(ship + '/' + t + '/' + name);
  const max = Math.max(1, require('os').cpus().length - 2), t0 = Date.now(); let next = 0, live = 0;
  const m = (a) => a.reduce((s, v) => s + v, 0) / a.length, v = (a) => { const q = m(a); return a.reduce((s, x) => s + (x - q) * (x - q), 0) / (a.length - 1); };
  const done = () => {
    fs.mkdirSync(dir, { recursive: true });
    const keep = Object.assign({}, cached); for (const c in out) if (c.includes('/none/')) keep[c] = out[c]; fs.writeFileSync(bfile, JSON.stringify(keep));
    const fams = shoppers.filter(s => s.startsWith('fam_')), verdict = {};
    for (const ship of ships) {
      const base = Object.fromEntries(shoppers.map(s => [s, out[ship + '/none/' + s].waves]));
      console.log(ship.toUpperCase() + ` (baseline ${BASE} seeds, traits ${n}; mean wave per shopper, 21 = cleared)`);
      console.log('  ' + 'none'.padEnd(12), shoppers.map(s => (s.replace('fam_', '') + ' ' + m(base[s]).toFixed(1)).padEnd(13)).join(''));
      for (const t of traits) {
        const d = {}, se = {};
        for (const s of shoppers) { const w = out[ship + '/' + t + '/' + s].waves; d[s] = m(w) - m(base[s]); se[s] = Math.sqrt(v(w) / w.length + v(base[s]) / base[s].length); }
        const avg = m(fams.map(f => d[f])), own = [];
        for (const f of fams) { const x = d[f] - avg, s = se[f] * Math.sqrt(1 - 1 / fams.length); if (Math.abs(x) > 2 * s) own.push(f.replace('fam_', '') + (x > 0 ? ' +' : ' ') + x.toFixed(1)); }
        const best = fams.slice().sort((a, b) => m(out[ship + '/' + t + '/' + b].waves) - m(out[ship + '/' + t + '/' + a].waves))[0].replace('fam_', '');
        verdict[t] = (verdict[t] || []).concat(own.length ? [ship + ': ' + own.join(', ')] : []);
        console.log('  ' + t.padEnd(12), shoppers.map(s => ((d[s] >= 0 ? '+' : '') + d[s].toFixed(1)).padEnd(13)).join(''), 'all', (avg >= 0 ? '+' : '') + avg.toFixed(1), '(se ' + m(fams.map(f => se[f])).toFixed(1) + ')', ' own part beyond 2 se:', own.length ? own.join(', ') : '-', ' best', best);
      }
    }
    console.log('verdict (P2: a family moved against the others on some ship):');
    for (const t of traits) console.log('  ' + t.padEnd(12), verdict[t].length ? 'PASS  ' + verdict[t].join('; ') : 'fail');
    if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ seeds: n, base: BASE, ships, traits: ['none'].concat(traits), shoppers, cells: out }, null, 1));
    console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s on ${max} processes; baseline ${Object.keys(cached).length ? 'reused from ' : 'written to '}${path.basename(bfile)})`);
  };
  const pump = () => {
    if (next >= cells.length && !live) return done();
    while (live < max && next < cells.length) {
      const c = cells[next++]; let s = ''; live++;
      const ch = spawn(process.execPath, [__filename, String(c.includes('/none/') ? BASE : n), '-', '-', '-', c], { env: process.env });
      ch.stdout.on('data', d => s += d); ch.stderr.on('data', d => process.stderr.write(d));
      ch.on('close', () => { out[c] = JSON.parse(s); live--; pump(); });
    }
  };
  pump();
}
