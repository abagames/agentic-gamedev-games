// node tests/screen.cjs [runs] [items] — judge many items in one measurement instead of one at a time.
// Every run draws, for each item under test, whether the shopper bans it, treats it as usual, or wants it at every
// chance (the levels of ban_ and want_), and draws the ship and the family the shopper commits to (none or one of
// five). One least-squares fit over all runs then gives each item's effect, wanted against banned, with its
// standard error: every run informs every item, where ban_/want_ spend a run on one. An item whose effect is
// within two standard errors of nothing goes to element.cjs (want_X against ban_X) for a closer look.
// Output: a table per item (effect on the wave reached and on clears, copies bought when usual and when wanted),
// and with OUT=file the raw runs as JSON. SEED0 moves the seeds (default 1000, apart from the 1..n of other tests).
const path = require('path');
const S = require('../core.js'), B = require('../bots.js');
const N = +process.argv[2] || 600, items = (process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : S.IKEYS), s0 = +process.env.SEED0 || 1000;
const FAMS = [null].concat(S.FKEYS);

function draw(i) {   // the run's factors, from its index alone
  let s = (i * 2654435761 + 12345) | 0; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // a quarter banned, a quarter preferred, the rest as usual: mild enough that the shopper stays near the plain one
  // (a first design wanted a third of all items at every chance; that shopper cleared 26% where the plain one clears 80%)
  const pref = {}; for (const k of items) { const u = r(); pref[k] = u < 0.25 ? -1 : u < 0.75 ? 0 : 1; }
  const ship = Math.floor(r() * S.SHIPS.length), fam = FAMS[Math.floor(r() * FAMS.length)];
  // SHIP=<index> and FAM=<family or none> hold those fixed (to compare with element.cjs, which uses VECTOR and the plain shopper)
  return { ship: process.env.SHIP !== undefined ? +process.env.SHIP : ship, fam: process.env.FAM !== undefined ? (process.env.FAM === 'none' ? null : process.env.FAM) : fam, pref };
}
function run(i) {
  const f = draw(i), seed = s0 + i, opt = { greed: 10, hunt: ['leech', 'hive'], fit: true, ship: f.ship, pref: f.pref };
  if (f.fam) opt.fam = f.fam;
  const st = S.create(seed), pol = B.strong(seed, opt);
  while (!st.over && st.t < 60 * 60 * 40) S.step(st, pol(st));
  const got = {}; for (const k of items) got[k] = st.items[k] || 0;
  return { i, ship: f.ship, fam: f.fam, pref: f.pref, wave: st.clear ? 21 : st.wave, clear: st.clear ? 1 : 0, got };
}

// least squares with standard errors (normal equations, Gauss-Jordan inverse; p is about 70)
function ols(X, y) {
  const n = X.length, p = X[0].length, A = Array.from({ length: p }, () => new Float64Array(2 * p));
  for (const row of X) for (let a = 0; a < p; a++) if (row[a]) for (let b = 0; b < p; b++) A[a][b] += row[a] * row[b];
  for (let a = 0; a < p; a++) A[a][p + a] = 1;
  for (let c = 0; c < p; c++) {
    let piv = c; for (let r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]]; const d = A[c][c]; if (Math.abs(d) < 1e-12) throw new Error('singular design');
    for (let k = 0; k < 2 * p; k++) A[c][k] /= d;
    for (let r = 0; r < p; r++) if (r !== c && A[r][c]) { const m = A[r][c]; for (let k = 0; k < 2 * p; k++) A[r][k] -= m * A[c][k]; }
  }
  const inv = A.map(r => r.slice(p)), xty = new Float64Array(p);
  for (let i = 0; i < n; i++) for (let a = 0; a < p; a++) xty[a] += X[i][a] * y[i];
  const beta = inv.map(r => r.reduce((s, v, a) => s + v * xty[a], 0));
  let rss = 0; for (let i = 0; i < n; i++) { const e = y[i] - X[i].reduce((s, v, a) => s + v * beta[a], 0); rss += e * e; }
  return { beta, inv, s2: rss / (n - p) };
}

function report(rows) {
  // columns: intercept, ships 1.., families 1.., then per item: banned, wanted (usual is the base)
  const cols = ['1'].concat(S.SHIPS.slice(1).map((s, j) => 'ship' + (j + 1)), S.FKEYS.map(f => 'fam_' + f)), at = {};
  for (const k of items) { at[k] = cols.length; cols.push(k + '-', k + '+'); }
  let X = rows.map(r => { const x = new Array(cols.length).fill(0); x[0] = 1; if (r.ship) x[r.ship] = 1; if (r.fam) x[S.SHIPS.length + S.FKEYS.indexOf(r.fam)] = 1;
    for (const k of items) { if (r.pref[k] < 0) x[at[k]] = 1; else if (r.pref[k] > 0) x[at[k] + 1] = 1; } return x; });
  // a ship or family held fixed leaves its column empty: drop the empty ones (the item columns keep their order)
  const keep = cols.map((c, j) => X.some(x => x[j])), shift = cols.map((c, j) => keep.slice(0, j).filter(Boolean).length);
  X = X.map(x => x.filter((v, j) => keep[j])); for (const k of items) at[k] = shift[at[k]];
  const fits = { wave: ols(X, rows.map(r => r.wave)), clear: ols(X, rows.map(r => r.clear)) };
  // usual is the base level, so an item's "banned" coefficient is minus what it is missed by, its "preferred" one
  // what preferring it adds
  const coef = (F, j, sign) => [sign * F.beta[j], Math.sqrt(F.s2 * F.inv[j][j])];
  const mean = (a) => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0;
  const call = (e, s) => e > 2 * s ? '+' : e < -2 * s ? '-' : '.';
  const out = items.map(k => {
    const [me, ms] = coef(fits.wave, at[k], -1), [mc, mcs] = coef(fits.clear, at[k], -1), [pe, ps] = coef(fits.wave, at[k] + 1, 1), [pc, pcs] = coef(fits.clear, at[k] + 1, 1);
    const usual = rows.filter(r => r.pref[k] === 0), pref = rows.filter(r => r.pref[k] > 0);
    return { k, me, ms, mc, mcs, pe, ps, pc, pcs, usual: mean(usual.map(r => r.got[k])), usualAny: mean(usual.map(r => r.got[k] > 0 ? 1 : 0)), pref: mean(pref.map(r => r.got[k])), verdict: call(me, ms) + call(pe, ps) };
  }).sort((a, b) => b.me - a.me);
  const all = rows.length, clr = mean(rows.map(r => r.clear)), wv = mean(rows.map(r => r.wave));
  const f = (e, s, pc) => ((e >= 0 ? '+' : '') + (pc ? (100 * e).toFixed(0) : e.toFixed(2)) + ' ±' + (pc ? (100 * s).toFixed(0) : s.toFixed(2)));
  console.log(`screen: ${all} runs, ${items.length} items; mean wave ${wv.toFixed(1)}, clears ${(100 * clr).toFixed(0)}%; residual sd ${Math.sqrt(fits.wave.s2).toFixed(2)} waves`);
  console.log('item'.padEnd(10), 'missed if banned: wave  clear%'.padEnd(32), 'gain if preferred: wave  clear%'.padEnd(32), 'copies usual (runs)  preferred', ' call');
  for (const o of out) console.log(o.k.padEnd(10), f(o.me, o.ms).padEnd(14), f(o.mc, o.mcs, 1).padEnd(17), f(o.pe, o.ps).padEnd(14), f(o.pc, o.pcs, 1).padEnd(17), o.usual.toFixed(2).padStart(6), ('(' + (100 * o.usualAny).toFixed(0) + '%)').padStart(7), o.pref.toFixed(2).padStart(9), '   ', o.verdict);
  console.log('call: first sign = missed if banned, second = gain if preferred; + or - beyond two standard errors, . within');
  return out;
}

if (process.env.SCREEN_CHILD) {
  const [a, b] = process.env.SCREEN_CHILD.split('-').map(Number), res = [];
  for (let i = a; i < b; i++) res.push(run(i));
  process.stdout.write(JSON.stringify(res));
} else {
  const { spawn } = require('child_process'), max = Math.max(1, require('os').cpus().length - 2), chunk = Math.ceil(N / (max * 3)), jobs = [];
  for (let a = 0; a < N; a += chunk) jobs.push([a, Math.min(N, a + chunk)]);
  const rows = [], t0 = Date.now(); let next = 0, live = 0;
  const pump = () => {
    if (next >= jobs.length && !live) {
      rows.sort((x, y) => x.i - y.i);
      if (process.env.OUT) require('fs').writeFileSync(process.env.OUT, JSON.stringify({ runs: N, items, seed0: s0, rows }));
      const out = report(rows);
      console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s on ${max} processes)`);
      return out;
    }
    while (live < max && next < jobs.length) {
      const [a, b] = jobs[next++]; let s = ''; live++;
      const ch = spawn(process.execPath, [__filename, String(N), items.join(',')], { env: { ...process.env, SCREEN_CHILD: a + '-' + b } });
      ch.stdout.on('data', d => s += d); ch.stderr.on('data', d => process.stderr.write(d));
      ch.on('close', () => { rows.push(...JSON.parse(s)); live--; pump(); });
    }
  };
  pump();
}
