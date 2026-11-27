// node tests/modwave.cjs [seeds] [ships] [shoppers] — C6 (milestone 7): does a wave modifier change the best family on its
// wave? Each run plays with every modifier on (the campaign); at the start of each modifier's wave the state is forked
// and that one wave is played twice from the same state, with the modifier and without it, by the same shopper's
// movement (a fresh policy each arm). Per family: hull lost in the wave (a loss of the run counts the hull it had),
// coins earned in it. The best family on the wave is the one that loses least hull; ties go to coins.
// MOD=<id>[,<id>] limits the forks to those modifiers.
const A = require('./adapter.cjs'), S = require('../core.js');
const n = +process.argv[2] || 24, ships = (process.argv[3] || 'vector,cinder,ledger,needle,pedlar,spark').split(',');
const shoppers = (process.argv[4] || S.FKEYS.map(f => 'fam_' + f).join(',')).split(',');
const LV = +process.env.LV || 0, LAY = S.layoutOf(LV);   // LV=<level> (s18): that level's layout, the runs at that level
const want = process.env.MOD ? process.env.MOD.split(',') : null;
const waves = Object.entries(LAY).filter(([, id]) => !want || id.split('+').some(x => want.includes(x))).map(([w, id]) => [+w, id]);

function arm(st0, w, id, off, name, seed) {
  const st = S.clone(st0); if (off) for (const x of id.split('+')) st.off['mod_' + x] = true; S.startWave(st, w);
  const pol = A.policies[name].make(seed * 1000 + w), hp0 = st.p.hp, s0 = Object.assign({}, st.stats);
  while (st.phase === 'wave' && st.wave === w && !st.over) A.step(st, pol(st));
  return { lost: st.over ? hp0 : Math.max(0, hp0 - st.p.hp), dead: st.over ? 1 : 0, earned: st.stats.earned - s0.earned, hits: st.stats.hits - s0.hits, kills: st.stats.kills - s0.kills };
}

if (process.argv[5]) {
  const [ship, name] = process.argv[5].split('/'), out = {};
  for (const [w] of waves) out[w] = [];
  for (let seed = 1; seed <= n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed); let ap = false, last = 0;
    while (!A.ended(st)) {
      A.step(st, pol(st));
      if (!ap && st.ship >= 0) { ap = true; A.variants['ship_' + ship](st); if (LV) A.variants['level' + LV](st); }
      if (st.phase === 'wave' && st.wave !== last) {
        last = st.wave; const hit = waves.find(([w]) => w === st.wave);
        if (hit) out[hit[0]].push({ on: arm(st, hit[0], hit[1], false, name, seed), off: arm(st, hit[0], hit[1], true, name, seed) });
      }
    }
  }
  process.stdout.write(JSON.stringify({ ship, name, out }));
} else {
  const { spawn } = require('child_process'), cells = []; for (const ship of ships) for (const name of shoppers) cells.push(ship + '/' + name);
  const res = {}, max = Math.max(1, require('os').cpus().length - 2); let next = 0, live = 0;
  const stat = (rows, g) => { const k = rows.length; if (!k) return [NaN, NaN]; const m = rows.reduce((s, r) => s + g(r), 0) / k, v = rows.reduce((s, r) => s + (g(r) - m) ** 2, 0) / Math.max(1, k - 1); return [m, Math.sqrt(v / k)]; };
  const done = () => {
    const summary = {};
    for (const [w, id] of waves) {
      console.log(`\nWAVE ${w}: ${S.modFx(id).name} (${S.modFx(id).texts.join('; ')})`);
      summary[w + ' ' + id] = { changed: 0, ships: 0 };
      for (const ship of ships) {
        const row = shoppers.map(name => { const r = res[ship + '/' + name].out[w]; const off = stat(r, q => q.off.lost), on = stat(r, q => q.on.lost), d = stat(r, q => q.on.lost - q.off.lost), eo = stat(r, q => q.off.earned), en = stat(r, q => q.on.earned); return { name, k: r.length, off, on, d, eo, en, dead: [r.reduce((s, q) => s + q.off.dead, 0), r.reduce((s, q) => s + q.on.dead, 0)] }; });
        const ok = row.filter(r => r.k >= 4), best = (key, e) => ok.slice().sort((a, b) => a[key][0] - b[key][0] || b[e][0] - a[e][0])[0];
        const bo = ok.length ? best('off', 'eo') : null, bn = ok.length ? best('on', 'en') : null;
        console.log('  ' + ship.toUpperCase() + (bo ? `   best off ${bo.name.replace('fam_', '')}, on ${bn.name.replace('fam_', '')}${bo.name !== bn.name ? '   CHANGED' : ''}` : '   (too few runs reach it)'));
        if (bo) { summary[w + ' ' + id].ships++; if (bo.name !== bn.name) summary[w + ' ' + id].changed++; }
        for (const r of row) console.log('    ' + r.name.padEnd(12), ('n ' + r.k).padEnd(5), 'hull lost off', r.off[0].toFixed(2).padStart(5), 'on', r.on[0].toFixed(2).padStart(5), 'diff', ((r.d[0] >= 0 ? '+' : '') + r.d[0].toFixed(2)).padStart(6), '±' + r.d[1].toFixed(2), '  coins off', r.eo[0].toFixed(0).padStart(5), 'on', r.en[0].toFixed(0).padStart(5), '  lost runs', r.dead.join('/'));
      }
    }
    console.log('\nSUMMARY (ships where the best family on the wave changes, of ships with runs that reach it)');
    for (const k in summary) console.log('  ' + ('WAVE ' + k.split(' ')[0] + ' ' + S.modFx(k.split(' ')[1]).name).padEnd(28), summary[k].changed + '/' + summary[k].ships);
    if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ seeds: n, res }, null, 1));
  };
  const pump = () => { if (next >= cells.length && !live) return done(); while (live < max && next < cells.length) { const c = cells[next++], ch = spawn(process.execPath, [__filename, String(n), '-', '-', c], { env: process.env }); let buf = ''; live++; ch.stdout.on('data', d => buf += d); ch.stderr.on('data', d => process.stderr.write(d)); ch.on('close', () => { res[c] = JSON.parse(buf); live--; pump(); }); } };
  pump();
}
