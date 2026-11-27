// node tests/probe-buy.cjs [seeds] [items] [waves] — what one more copy of an item is worth in a given state, without
// whole runs. The plain shopper plays each ship; at the shops after the listed waves its state is saved. From each
// saved state every item that could be bought is given free, the next wave is played by the same policy, and the
// wave is scored as coins earned minus the coins its lost hull would cost to repair (a death scores last). The same
// is done giving nothing, and with nothing but the ship nudged half a pixel: the spread of that null change is the
// noise floor, since a wave is chaotic and any change moves its outcome.
// Per item: in how many states it was the best gift, among the best three, worth more than the noise floor, and
// worse than nothing by more than the floor. An item that is the best in some states and harmful in others is
// situational (backlog A4); one that is never above the floor does nothing a wave can see.
const S = require('../core.js'), B = require('../bots.js');
const n = +process.argv[2] || 4, items = (process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : S.IKEYS), at = (process.argv[4] || '3,6,9,12,15').split(',').map(Number);
const OPT = (ship) => ({ greed: 10, hunt: ['leech', 'hive'], fit: true, ship });

function checkpoints(ship, seed) {
  const st = S.create(seed), pol = B.strong(seed, OPT(ship)), out = []; let last = '';
  while (!st.over && st.t < 60 * 60 * 40) {
    if (st.phase === 'shop' && last !== 'shop' && at.includes(st.wave)) out.push({ ship, seed, wave: st.wave, st: S.clone(st) });
    last = st.phase; S.step(st, pol(st));
  }
  return out;
}
function wave(cp, gift) {
  const st = S.clone(cp.st);
  if (gift === 'nudge') st.p.x += 0.5;
  else if (gift) { if (!S.itemOk(st, gift)) return null; st.items[gift] = (st.items[gift] || 0) + 1; S.derive(st); }
  const pol = B.strong(cp.seed, OPT(cp.ship)), e0 = st.stats.earned, hp0 = st.p.hp, w = st.wave;
  S.step(st, { act: { t: 'go' } });
  while (!st.over && st.phase === 'wave') S.step(st, pol(st));
  if (st.over && !st.clear) return { v: -1e9, dead: true };
  const per = S.repairCost(st) / Math.max(1, st.d.repairAmt);
  return { v: st.stats.earned - e0 - Math.max(0, hp0 - st.p.hp) * per, dead: false, w };
}

if (process.env.PROBE_CHILD) {
  const [ship, seed] = process.env.PROBE_CHILD.split('/').map(Number), res = [];
  for (const cp of checkpoints(ship, seed)) {
    const base = wave(cp, null), nudge = wave(cp, 'nudge'), r = { ship, seed, wave: cp.wave, base: base.v, nudge: nudge.v, gifts: {} };
    for (const k of items) { const g = wave(cp, k); if (g) r.gifts[k] = g.v; }
    res.push(r);
  }
  process.stdout.write(JSON.stringify(res));
} else {
  const { spawn } = require('child_process'), max = Math.max(1, require('os').cpus().length - 2), jobs = [], rows = [], t0 = Date.now();
  for (let ship = 0; ship < S.SHIPS.length; ship++) for (let seed = 1; seed <= n; seed++) jobs.push(ship + '/' + seed);
  let next = 0, live = 0;
  const done = () => {
    // noise floor: the spread of (nudged - base) over states where neither died
    const nd = rows.filter(r => r.base > -1e8 && r.nudge > -1e8).map(r => r.nudge - r.base), floor = 2 * Math.sqrt(nd.reduce((s, v) => s + v * v, 0) / Math.max(1, nd.length));
    const tab = Object.fromEntries(items.map(k => [k, { n: 0, best: 0, top3: 0, up: 0, down: 0, sum: 0, byWave: {} }]));
    for (const r of rows) {
      const ks = Object.keys(r.gifts), ranked = ks.slice().sort((a, b) => r.gifts[b] - r.gifts[a]);
      for (const k of ks) {
        const t = tab[k], dv = r.gifts[k] - r.base; t.n++;
        if (ranked[0] === k) t.best++; if (ranked.indexOf(k) < 3) t.top3++;
        if (dv > floor) t.up++; if (dv < -floor) t.down++;
        if (r.base > -1e8 && r.gifts[k] > -1e8) t.sum += dv;
        const bw = t.byWave[r.wave] = t.byWave[r.wave] || [0, 0]; bw[0]++; if (dv > floor) bw[1]++;
      }
    }
    if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ seeds: n, at, items, floor, rows }));
    console.log(`probe-buy: ${rows.length} saved states (${S.SHIPS.length} ships x ${n} seeds, after waves ${at.join(',')}); noise floor ±${floor.toFixed(0)} coins (twice the rms of a half-pixel nudge)`);
    console.log('item'.padEnd(10), 'states  best  top3  above floor  below floor  mean gain   above floor by wave');
    for (const [k, t] of Object.entries(tab).sort((a, b) => b[1].up / (b[1].n || 1) - a[1].up / (a[1].n || 1))) {
      const pc = (x) => (t.n ? (100 * x / t.n).toFixed(0) : '-').padStart(4) + '%';
      console.log(k.padEnd(10), String(t.n).padStart(6), pc(t.best), pc(t.top3), pc(t.up).padStart(12), pc(t.down).padStart(12), (t.n ? t.sum / t.n : 0).toFixed(0).padStart(10), '  ', Object.entries(t.byWave).map(([w, [a, b]]) => 'w' + w + ' ' + b + '/' + a).join('  '),
        t.best && t.down ? ' situational' : !t.up ? ' never above floor' : '');
    }
    console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s on ${max} processes)`);
  };
  const pump = () => {
    if (next >= jobs.length && !live) return done();
    while (live < max && next < jobs.length) {
      const j = jobs[next++]; let s = ''; live++;
      const ch = spawn(process.execPath, [__filename, String(n), items.join(','), at.join(',')], { env: { ...process.env, PROBE_CHILD: j } });
      ch.stdout.on('data', d => s += d); ch.stderr.on('data', d => process.stderr.write(d));
      ch.on('close', () => { rows.push(...JSON.parse(s)); live--; pump(); });
    }
  };
  pump();
}
