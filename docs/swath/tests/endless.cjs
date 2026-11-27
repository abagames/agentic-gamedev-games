// node tests/endless.cjs [seeds] [policies] — C7: a policy that clears goes on past the boss; how far it gets, of what it dies.
// One child process per policy and seed, a line per seed as it ends. CAP (default 40): the run stops at this wave and
// is reported as held to the cap. The state at the clear is cached per policy and seed (evidence/endless-cache/), so
// endless rules can be tuned without replaying waves 1 to 20: delete the cache (or FRESH=1) whenever anything before
// the boss changes (tests/parity.cjs tells). A cached run makes the policy afresh at the clear.
const A = require('./adapter.cjs'), fs = require('fs'), path = require('path');
const CAP = +process.env.CAP || 40, dir = path.join(__dirname, '..', 'evidence', 'endless-cache');
if (process.argv[4]) {
  const [name, seed] = process.argv[4].split('/'), file = path.join(dir, name + '-' + seed + '.json');
  let st, pol = A.policies[name].make(+seed);
  if (!process.env.FRESH && fs.existsSync(file)) { st = JSON.parse(fs.readFileSync(file, 'utf8')); }
  else {
    st = A.create(+seed);
    while (!st.over) { A.step(st, pol(st)); if (st.t > 60 * 60 * 90) break; }
    fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(st));
  }
  if (!st.clear) { process.stdout.write(JSON.stringify({ name, seed, clear: false, wave: st.wave })); process.exit(0); }
  const clearT = st.t, t0 = Date.now(), per = [];
  A.step(st, { on: 1 });
  let w = st.wave, hp0 = st.p.hp, hits0 = st.stats.hits, wt0 = st.t;
  while (!st.over && st.wave < CAP) {
    A.step(st, pol(st));
    if (st.wave !== w) { per.push({ w, hp: hp0, hits: st.stats.hits - hits0, s: Math.round((st.t - wt0) / 60) }); w = st.wave; hp0 = st.p.hp; hits0 = st.stats.hits; wt0 = st.t; }
    if (st.t - clearT > 60 * 60 * 60) break;
  }
  if (st.over) per.push({ w, hp: hp0, hits: st.stats.hits - hits0, s: Math.round((st.t - wt0) / 60) });
  process.stdout.write(JSON.stringify({ name, seed, clear: true, lost: st.over ? st.wave : 0, capped: !st.over, mins: (st.t - clearT) / 3600, cpu: (Date.now() - t0) / 1000, cause: st.cause, maxhp: st.d.maxhp, per }));
} else {
  const n = +process.argv[2] || 8, names = (process.argv[3] || 'fam_stream,fitHunter,hunter').split(','), s0 = +process.env.SEED0 || 1;
  const { spawn } = require('child_process'), cells = [];
  for (const name of names) for (let s = s0; s < s0 + n; s++) cells.push(name + '/' + s);
  const out = {}, max = Math.max(1, require('os').cpus().length - 2); let next = 0, live = 0;
  const line = (r) => r.clear
    ? (r.capped ? 'HELD TO ' + CAP : 'lost in ' + r.lost + ' (' + (r.lost - 20) + ' past)') + ' after ' + r.mins.toFixed(1) + ' min, ' + r.cpu.toFixed(0) + ' s cpu, to ' + r.cause + ' | wave:hull-at-start/hits ' + r.per.map(p => p.w + ':' + p.hp + '/' + p.hits).join(' ')
    : 'did not clear (wave ' + r.wave + ')';
  const done = () => {
    console.log('--- summary (cap ' + CAP + ')');
    for (const name of names) {
      const rs = cells.filter(c => c.startsWith(name + '/')).map(c => out[c]), cl = rs.filter(r => r.clear);
      const past = cl.map(r => r.capped ? CAP - 20 + '+' : r.lost - 20);
      const med = cl.map(r => r.capped ? 99 : r.lost - 20).sort((a, b) => a - b)[Math.floor(cl.length / 2)];
      console.log(name.padEnd(12), 'cleared', cl.length + '/' + rs.length, '| waves past the boss', past.join(' '), '| median', med === 99 ? 'cap' : med, '| capped', cl.filter(r => r.capped).length, '| mean minutes past', (cl.reduce((s, r) => s + r.mins, 0) / (cl.length || 1)).toFixed(1));
    }
  };
  const pump = () => { if (next >= cells.length && !live) return done(); while (live < max && next < cells.length) { const c = cells[next++], ch = spawn(process.execPath, [__filename, '-', '-', c], { env: process.env }); let s = ''; live++; ch.stdout.on('data', d => s += d); ch.stderr.on('data', d => process.stderr.write(d)); ch.on('close', () => { try { out[c] = JSON.parse(s); console.log(c.padEnd(16), line(out[c])); } catch (e) { out[c] = { clear: false, wave: '?' }; console.log(c, 'failed', s.slice(0, 200)); } live--; pump(); }); } };
  pump();
}
