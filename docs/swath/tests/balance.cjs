// node tests/balance.cjs [seeds] [policies] — wave reached, score, shards and cause per policy
const A = require('./adapter.cjs');
const n = +process.argv[2] || 4, names = (process.argv[3] || 'idle,circle,greedy,fleer,human,strong').split(',');
const s0 = +process.env.SEED0 || 1;
for (const name of names) {
  const rows = [];
  for (let seed = s0; seed < s0 + n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed), t0 = Date.now();
    let hpAt = '';
    let lastWave = 0;
    while (!A.ended(st)) { A.step(st, pol(st)); if (process.env.TRACE && st.sweep === 1) hpAt += `(left${st.left})`; if (st.wave !== lastWave) { lastWave = st.wave; if (process.env.TRACE) hpAt += ` w${st.wave}:hp${st.p.hp}/$${st.stats.got}/[${st.weapons.map(w => w.k[0] + w.tier).join('')}]`; } }
    rows.push({ w: st.clear ? 'CLR' : st.wave, hp: st.p.hp, score: st.score, got: st.stats.got, drop: st.stats.dropped, hits: st.stats.hits, cause: st.cause || '-', best: Math.floor(st.best), t: Math.round(st.t / 60), ms: Date.now() - t0, wp: st.weapons.map(w => w.k[0] + w.tier).join(''), items: Object.keys(st.items).length, b: st.stats.bought + '/' + st.repairs + '/' + st.money });
    if (process.env.TRACE) console.log(name, seed, hpAt);
  }
  console.log(name.padEnd(12), 'wave', rows.map(r => r.w).join(' '), '| hp', rows.map(r => r.hp).join(' '), '| score', rows.map(r => r.score).join(' '), '| got/drop', rows.map(r => r.got + '/' + r.drop).join(' '), '| hits', rows.map(r => r.hits).join(' '), '| xbest', rows.map(r => r.best).join(' '), '| cause', rows.map(r => r.cause).join(','), '| bought/repairs/unspent', rows.map(r => r.b).join(' '), '| ms', rows.map(r => r.ms).join(' '));
}
