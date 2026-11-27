// node tests/intent-frames.cjs [outdir] [policy/seed] — scene triplets for gating-intent-legibility (F5: wave 1 to a
// newcomer). The policy plays in Node with its inputs recorded; scenes are sampled at a fixed interval of wave ticks
// (EVERY, from FIRST; N scenes), each as three frames: t - BACK, t, t + FWD. The page is given the state LEAD ticks
// before t - BACK and plays the recorded inputs through its own step, so effects are as in play; the page's state hash
// at each frame is checked against Node's (C2, C3). A control set is the same frames in grayscale with the reward
// concealed (?degrade=1: no shards, pickup ring, purse, multiplier or overdrive bar), made in a second page (2026-11-22:
// grayscale alone was read as well as the build, F5 round 1).
// Frames get neutral names in a shuffled order; key.json (evaluator only) says which is which.
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const A = require('./adapter.cjs'), S = require('../core.js');
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'evidence', 'f5'));
const [name, seed] = (process.argv[3] || 'human/1').split('/');
const FIRST = 240, EVERY = 240, N = 8, BACK = 30, FWD = 60, LEAD = 120;
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '..'), path.join(__dirname, '..', '..', '..')] }));

const st = A.create(+seed), pol = A.policies[name].make(+seed), inputs = [], states = {}, hashes = {};
let wt = 0; const want = []; for (let i = 0; i < N; i++) want.push(FIRST + i * EVERY);
const at = {};   // wave tick -> global tick
while (!st.over && Object.keys(at).length < N) {
  if (st.phase === 'wave') { if (want.includes(wt)) at[wt] = st.t; wt++; }
  inputs.push(pol(st)); A.step(st, inputs[inputs.length - 1]);
}
for (let i = 0; i <= FWD && !st.over; i++) { inputs.push(pol(st)); A.step(st, inputs[inputs.length - 1]); }   // the last scene's withheld frame needs its inputs too
const ts = want.filter(w => at[w] !== undefined).map(w => at[w]);
// a second pass records the states and hashes needed (the run is deterministic)
const need = new Set(); for (const t of ts) { need.add(t - BACK - LEAD); [t - BACK, t, t + FWD].forEach(x => need.add('h' + x)); }
const s2 = A.create(+seed); for (let i = 0; i <= Math.max(...ts) + FWD; i++) {
  if (need.has(s2.t)) states[s2.t] = JSON.stringify(s2);
  if (need.has('h' + s2.t)) hashes[s2.t] = S.hash(s2);
  if (i < inputs.length) A.step(s2, inputs[i]);
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), pages = {};
  for (const [k, extra] of [['real', ''], ['ctl', '&degrade=1']]) { pages[k] = await b.newPage({ viewport: { width: 1280, height: 860 } }); await pages[k].goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3' + extra); }
  const scenes = [];
  for (const t of ts) for (const kind of ['real', 'ctl']) {
    const p = pages[kind], t0 = t - BACK - LEAD, sc = { t, kind, frames: [], hashOk: true };
    await p.evaluate(([json, ins]) => __test.replay(json, ins), [states[t0], inputs.slice(t0, t - BACK)]);
    for (const [label, to] of [['a', t - BACK], ['b', t], ['c', t + FWD]]) {
      if (label !== 'a') await p.evaluate((ins) => __test.more(ins), inputs.slice(label === 'b' ? t - BACK : t, to));
      const h = await p.evaluate(() => window.SWATH.hash(__test.state));
      if (h !== hashes[to]) sc.hashOk = false;
      const f = path.join(out, `raw-${t}-${kind}-${label}.png`); await p.waitForTimeout(100); await p.screenshot({ path: f }); sc.frames.push(f);
    }
    scenes.push(sc);
  }
  await b.close();
  // neutral names: scene-01 .. for real and control, interleaved by a fixed shuffle
  const real = scenes.filter(s => s.kind === 'real'), ctl = scenes.filter(s => s.kind === 'ctl');
  const all = []; real.forEach((s, i) => { all.push({ s, control: false, i }); all.push({ s: ctl[i], control: true, i }); });
  const order = all.map((x, k) => [(k * 7 + 5) % all.length, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const key = [];
  order.forEach((x, k) => {
    const id = 'scene-' + String(k + 1).padStart(2, '0');
    ['a', 'b', 'c'].forEach((l, j) => {
      const dst = path.join(out, `${id}-${['1', '2', 'next'][j]}.png`);
      if (x.control) execFileSync('convert', [x.s.frames[j], '-colorspace', 'Gray', dst]); else fs.copyFileSync(x.s.frames[j], dst);
    });
    key.push({ id, tick: x.s.t, scene: x.i + 1, control: x.control, hashOk: x.s.hashOk });
  });
  for (const s of scenes) for (const f of s.frames) fs.unlinkSync(f);
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify({ policy: name, seed: +seed, FIRST, EVERY, N, BACK, FWD, LEAD, scenes: key }, null, 1));
  console.log(key.map(k => `${k.id} scene ${k.scene} t=${k.tick}${k.control ? ' CONTROL' : ''} hash ${k.hashOk ? 'ok' : 'MISMATCH'}`).join('\n'));
})();
