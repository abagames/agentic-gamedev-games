// Places a person among bot profiles: replays the person's runs (tools/replay.js --json out.json gives the
// figures), drives each candidate bot on the same seed and start, and ranks the candidates by how close
// their figures come. Candidates: JSON array of makeBot profiles (with "keyboard": true for key taps).
//   node docs/dawn-line/tools/fit.js <person.json> [candidates.json] [--seeds N]
const path = require('path'), fs = require('fs');
const S = require(path.join(__dirname, '..', 'sim.js')), M = require('./metrics.js');
const args = process.argv.slice(2); const si = args.indexOf('--seeds'); const NS = si >= 0 ? +args.splice(si, 2)[1] : 8;
const person = JSON.parse(fs.readFileSync(args[0], 'utf8')).filter((r) => r.ok && !r.aborted && !r.bot);
const cands = args[1] ? JSON.parse(fs.readFileSync(args[1], 'utf8')) : [
  { tau: 0.18, noise: 0.15, model: 0.85, keyboard: true, kp: 4, kb: 0.3 },
  { tau: 0.25, noise: 0.25, model: 0.85, keyboard: true, kp: 4, kb: 0.3 },
  { tau: 0.35, noise: 0.35, model: 0.7, keyboard: true, kp: 4, kb: 0.3 },
];
const DT = 1 / 120;
function drive(prof, run, k) {
  const st = S.create({ seed: run.seed, zone: run.startZone ?? 0, startS: run.startS ?? 0, course: run.course ?? 0 });
  let bot = S.makeBot({ ...prof, seed: 100 + k }); if (prof.keyboard) bot = S.keyboard(bot);
  const m = M.tracker(S);
  while (st.alive && st.t < 3600) { const inp = bot(st, DT); S.step(st, inp, DT); m.step(st, inp, DT); st.events.length = 0; }
  return m.result(st);
}
// distance: zone reached (log scale), wall hits a minute per band, share of deep corners hit and drifted
function figs(P) {
  const f = { zone: Math.log(1 + P.zones.reduce((a, b) => a + b, 0) / P.zones.length) };
  P.bands.forEach((B, k) => { if (B.t > 20) { f['hpm' + k] = B.hits / B.t * 60; f['br' + k] = B.brakeT / B.t; f['wv' + k] = B.weave / B.gripT * 10; if (B.deep >= 3) { f['dh' + k] = B.deepHit / B.deep; f['dd' + k] = B.deepDrift / B.deep; } } });
  return f;
}
const W = { zone: 3, hpm: 0.5, dh: 2, dd: 1, br: 1, wv: 1 };
function dist(a, b) { let d = 0, n = 0; for (const k in a) if (k in b) { d += (W[k.replace(/\d/g, '')] || 1) * (a[k] - b[k]) ** 2; n++; } return Math.sqrt(d / Math.max(1, n)); }
const P = M.pool(person), fp = figs(P);
console.log(`person: ${person.length} runs, zones ${P.zones.join(' ')}\n  ${M.line(P)}\n`);
const out = cands.map((c) => {
  const runs = []; for (const r of person) for (let k = 0; k < NS; k++) runs.push(drive(c, r, k));
  const B = M.pool(runs); return { c, d: dist(fp, figs(B)), B };
}).sort((a, b) => a.d - b.d);
for (const o of out) console.log(`d ${o.d.toFixed(3)}  ${JSON.stringify(o.c)}\n  zones p50 ${o.B.zone} (${o.B.zones[0]}–${o.B.zones[o.B.zones.length - 1]})  ${M.line(o.B)}`);
