// A bot's boss fights fitted to the author's, over every boss the author has fought (closed loop: the bot fights the same fights).
// Each case is one recorded run that reached a boss: the author's own inputs are replayed up to the tick the boss came on screen,
// so the bot takes over the very same state (the same boss, ship, lives and shells), and from there fights it with endless ships.
// Compared over the fight (4 s after it came, to its end: destroyed, gone, or the author's last ship): how fast the boss is hurt,
// hits a minute, where the ship flies (height, the gap below the boss, sideways from it), shells near, how it moves.
// Usage: node tools/fit-boss.cjs <cases.json> [--eval you_s3,...] [--base base.json --space space.json --n 60] [--reps 2] [--jobs 8] [--out fit.json]
//   cases.json (the fit of you_boss: tools/boss-cases.json; the recordings are local): [{ "zip": "playtests/.../x.zip", "snap": "snapshots/ember-hawk/<build>", "run": 1, "boss": 1 }] (paths from docs/ember-hawk/; boss: the nth boss of the run)
//   --by kind: the distance is taken for each kind of boss (the cases' "kind") and averaged, so that no boss is matched only on the average of all
//   --base: a profile (balance.cjs's form); only the settings in --space (names inside base.boss) change: the rest of the run is untouched.
const fs = require('fs'), os = require('os'), path = require('path');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs');
const ROOT = path.resolve(__dirname, '..'), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
// name: [tolerance, weight]
const SPEC = { b_dmg: [0.0025, 3], b_hitpm: [0.8, 2], b_y10: [12, 1], b_y50: [10, 1.5], b_y90: [12, 1], b_gap: [12, 1.5], b_dx50: [6, 1.5], b_dx90: [12, 1],
  b_near24: [0.04, 2], b_near12: [0.015, 1], b_movX: [0.06, 1.5], b_still: [0.06, 1.5], b_edge: [0.04, 1], b_rev: [0.25, 0.7] };
const unzip = f => { const buf = fs.readFileSync(f), o = {}; for (let at = 0; at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50;) { const size = buf.readUInt32LE(at + 18), nl = buf.readUInt16LE(at + 26), ex = buf.readUInt16LE(at + 28), s = at + 30 + nl + ex; o[buf.slice(at + 30, at + 30 + nl).toString()] = buf.slice(s, s + size).toString(); at = s + size; } return o; };
// in the page: replay to the boss, then measure the fight (the author's inputs, or a bot's)
const PAGE_SRC = String.raw`(function () {
  const P = window.__proto, G = () => P.__g();
  const toBoss = (rep, nth) => { // replays the author's inputs until the nth boss of the run is on screen; returns that tick
    P.replayRun(Object.assign({}, rep, { ticks: 0, hashes: [], end: null })); let k = 0, cur = [0, 0, 0]; const seen = new Set();
    for (let t = 0; t < rep.ticks; t++) { while (k < rep.inputs.length && rep.inputs[k][0] <= t) cur = rep.inputs[k++][1]; P.__tick(cur); const e = G().boss; if (e && !seen.has(e) && e.state === 0 && e.scr && e.scr[1] > 10 && e.in !== false) { seen.add(e); if (seen.size === nth) return { t: t + 1, k, cur }; } }
    return null; };
  const fight = (inputAt, maxT) => { // from the boss's coming: rows of the fight, until it ends or maxT ticks
    const rows = []; let e = G().boss, h0 = P.game.hits, w0 = null, end = null;
    for (let t = 0; t < maxT; t++) {
      const v = P.vis(), inp = inputAt(v, t); if (inp === null) break;
      if (t === 240) w0 = { hp: e.hp / e.max, hits: P.game.hits };
      if (t >= 240) { let near = 1e9; for (const b of v.eb) { const d = Math.hypot(b[0] - v.p[0], b[1] - v.p[1]); if (d < near) near = d; } rows.push([v.p[0], v.p[1], Math.sign(inp[0]), Math.sign(inp[1]), near, e.scr ? e.scr[0] : null, e.scr ? e.scr[1] : null]); }
      P.__tick(inp);
      const g = G(); if (e.dead || e.state !== 0 || g.gone || g.boss !== e) { end = e.dead || e.state !== 0 ? 'down' : 'gone'; break; }
      if (P.game.state === 'result' || P.game.lives < 0) { end = 'over'; break; }
    }
    if (!w0) return null;
    const n = rows.length || 1, q = (x, f) => { if (!x.length) return null; x = x.slice().sort((p, r) => p - r); return x[Math.floor(f * (x.length - 1))]; }, y = rows.map(r => r[1]), wb = rows.filter(r => r[5] !== null);
    let rev = 0, last = 0; for (const r of rows) { if (r[2] && last && r[2] !== last) rev++; if (r[2]) last = r[2]; }
    return { end, secs: n / 60, b_dmg: (w0.hp - e.hp / e.max) / (n / 60), b_hitpm: (P.game.hits - w0.hits) / (n / 60) * 60, b_y10: q(y, 0.1), b_y50: q(y, 0.5), b_y90: q(y, 0.9),
      b_gap: q(wb.map(r => r[1] - r[6]), 0.5), b_dx50: q(wb.map(r => Math.abs(r[0] - r[5])), 0.5), b_dx90: q(wb.map(r => Math.abs(r[0] - r[5])), 0.9),
      b_near24: rows.filter(r => r[4] < 24).length / n, b_near12: rows.filter(r => r[4] < 12).length / n, b_movX: rows.filter(r => r[2]).length / n, b_still: rows.filter(r => !r[2] && !r[3]).length / n,
      b_edge: rows.filter(r => r[0] < 26 || r[0] > 214).length / n, b_rev: rev / (n / 60) };
  };
  return {
    author(rep, nth) { const s = toBoss(rep, nth); if (!s) return null; let k = s.k, cur = s.cur; const t0 = s.t;
      return fight((v, t) => { const T = t0 + t; if (T >= rep.ticks) return null; while (k < rep.inputs.length && rep.inputs[k][0] <= T) cur = rep.inputs[k++][1]; return cur; }, 1e9); },
    bot(rep, nth, pol, name, prof, maxT) { const s = toBoss(rep, nth); if (!s) return null; P.setLives(999); const f = (0, eval)(pol)(name, prof), q = x => Math.round(x * 16) / 16;
      return fight((v, t) => { const b = f(v, s.t + t), l = Math.hypot(b.x, b.y) || 1, sp = (v.sp || 170) / 60; return [q(b.x / l * sp), q(b.y / l * sp), 0]; }, maxT); },
  }; })()`;
const dist = (o, ref) => { let s = 0, w = 0; for (const k in SPEC) { if (ref[k] === null || ref[k] === undefined) continue; const z = ((o[k] === null || o[k] === undefined ? 1e9 : o[k]) - ref[k]) / SPEC[k][0]; s += Math.min(9, z * z) * SPEC[k][1]; w += SPEC[k][1]; } return s / w; };
const meanOf = rs => { const o = {}; for (const k of Object.keys(SPEC)) { const v = rs.map(r => r && r[k]).filter(x => x !== null && x !== undefined); o[k] = v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; } return o; };
module.exports = { SPEC, dist, meanOf };
if (require.main === module) (async () => {
  const cases = JSON.parse(fs.readFileSync(a[0])), reps = +opt('reps', 2), N = +opt('n', 0), maxT = Math.round(+opt('max', 100) * 60);
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), works = [];
  // one page per case (each on its own build); sound baking and drawing are left out (the rules are not touched)
  const C = [];
  for (const c of cases) {
    const snap = path.resolve(ROOT, c.snap), F = unzip(path.resolve(ROOT, c.zip)), ses = JSON.parse(F['session.json']), rep = JSON.parse(F[ses.runs.find(r => r.run === c.run).replay]);
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-boss-')); works.push(work);
    for (const f of fs.readdirSync(snap)) if (/\.(html|css|js)$/.test(f)) fs.copyFileSync(path.join(snap, f), path.join(work, f));
    fs.writeFileSync(path.join(work, 'main.js'), fs.readFileSync(path.join(snap, 'main.js'), 'utf8').replace('window.__proto = {', 'window.__proto = { __tick: inp => tickOnce(inp), __g: () => ({ boss: game.boss, gone: !!game.boss && !enemies.includes(game.boss) }),').replace(/BGM\.prebake\([^;]*\); bakeAll\('era'\);/, ''));
    const p = await (await browser.newContext()).newPage(); await p.goto('file://' + path.join(work, 'index.html')); await p.waitForTimeout(500);
    await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; });
    const ref = await p.evaluate(({ src, rep, nth }) => (0, eval)(src).author(rep, nth), { src: PAGE_SRC, rep, nth: c.boss || 1 });
    if (!ref) { console.log('ボスに届いていない', c.zip, c.run); await p.close(); continue; }
    C.push({ c, p, rep, ref, label: c.label || path.basename(c.snap) + ' r' + c.run + (c.boss > 1 ? ' b' + c.boss : '') });
  }
  const ref = meanOf(C.map(x => x.ref)), byKind = opt('by') === 'kind', kinds = [...new Set(C.map(x => x.c.kind))], refK = Object.fromEntries(kinds.map(k => [k, meanOf(C.filter(x => x.c.kind === k).map(x => x.ref))]));
  const fmt = m => Object.keys(SPEC).map(k => k.slice(2) + ' ' + (m[k] === null ? '—' : (+m[k]).toFixed(k === 'b_dmg' ? 4 : 2))).join(' ');
  console.log('人'.padEnd(8), fmt(ref)); for (const x of C) console.log('  ', x.label.padEnd(16), x.ref.end, x.ref.secs.toFixed(0) + 's', 'dmg', x.ref.b_dmg.toFixed(4), 'hit/min', x.ref.b_hitpm.toFixed(2), 'gap', x.ref.b_gap, 'near24', x.ref.b_near24.toFixed(2));
  // all cases at once, each page one case at a time
  const evalProf = async (name, prof) => {
    const rs = await Promise.all(C.map(async x => { const o = []; for (let r = 0; r < reps; r++) o.push(await x.p.evaluate(({ src, rep, nth, pol, name, prof, maxT }) => (0, eval)(src).bot(rep, nth, pol, name, prof, maxT), { src: PAGE_SRC, rep: x.rep, nth: x.c.boss || 1, pol: POLICY_SRC, name, prof: Object.assign({}, prof, { seedN: 2468013 + r * 7919 }), maxT })); return o; }));
    const per = rs.map(o => meanOf(o)), m = meanOf(per); return { d: byKind ? kinds.reduce((t, k) => t + dist(meanOf(per.filter((_, i) => C[i].c.kind === k)), refK[k]), 0) / kinds.length : dist(m, ref), m, per, rs };
  };
  const show = (nm, r) => console.log(nm.padEnd(8), 'd', r.d.toFixed(3), fmt(r.m));
  const out = { cases, ref, perCase: C.map(x => ({ label: x.label, ref: x.ref })), results: [] };
  const detail = r => C.forEach((x, i) => console.log('    ', x.label.padEnd(16), 'dmg', (+r.per[i].b_dmg).toFixed(4), '人', x.ref.b_dmg.toFixed(4), ' hit/min', (+r.per[i].b_hitpm).toFixed(2), '人', x.ref.b_hitpm.toFixed(2), ' gap', (+r.per[i].b_gap).toFixed(0), '人', x.ref.b_gap));
  for (const n of (opt('eval', '') || '').split(',').filter(Boolean)) { const r = await evalProf(n, PROFILES[n]); show(n, r); detail(r); out.results.push({ name: n, d: r.d, m: r.m, per: r.per }); }
  if (opt('base')) {
    const base = JSON.parse(fs.readFileSync(opt('base'))), space = opt('space') ? JSON.parse(fs.readFileSync(opt('space'))) : {}, keys = Object.keys(space);
    let sn = +opt('rng', 1); const rnd = () => { sn = (sn * 48271) % 2147483647; return sn / 2147483647; }; for (let i = 0; i < 20; i++) rnd();
    const mut = (p0, frac, k) => { const b = Object.assign({}, p0.boss); for (const key of keys) if (rnd() < frac) { const [lo, hi, ty] = space[key], cur = b[key] !== undefined ? b[key] : p0[key] !== undefined ? p0[key] : (lo + hi) / 2, g = (rnd() + rnd() + rnd() - 1.5) * k * (hi - lo); let x = Math.min(hi, Math.max(lo, cur + g)); b[key] = ty === 'int' ? Math.round(x) : +x.toFixed(4); } return Object.assign({}, p0, { boss: b }); };
    let pool = [{ p: base, r: await evalProf('base', base) }]; show('base', pool[0].r);
    for (let i = 0; i < N; i++) { const wide = i < N * 0.35, par = pool[Math.floor(rnd() * Math.min(pool.length, 5))].p, p = wide ? mut(base, 0.5, 0.5) : mut(par, 0.3, 0.25), r = await evalProf('x', p); pool.push({ p, r }); pool.sort((x, y) => x.r.d - y.r.d); if (pool.length > 30) pool.pop(); if (pool[0].p === p) show('#' + i, r); }
    const top = pool[0]; show('最良', top.r); detail(top.r); out.best = { p: top.p, d: top.r.d, m: top.r.m, per: top.r.per };
    for (const k in SPEC) { const z = (top.r.m[k] - ref[k]) / SPEC[k][0]; if (ref[k] !== null && Math.abs(z) > 1.2) console.log('  外れ', k.padEnd(9), '人', (+ref[k]).toFixed(4), 'ボット', (+top.r.m[k]).toFixed(4), 'z', z.toFixed(1)); }
  }
  await browser.close(); for (const w of works) fs.rmSync(w, { recursive: true, force: true });
  if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(out, null, 1));
})();
