// node tests/field-frames.cjs [outdir] [runs] — field frames for outside readers (F1, F7, V3; presentation backlog).
// Each run (policy/seed, default three that reach the boss) is played in Node; from wave 15 its state is saved every
// 60 ticks with the inputs since. Three moments are picked per run by a rule fixed in advance: CROWD (waves 17 to 19,
// before the finale, no tough kind about to land and as many kinds a second before: the most kinds of tough enemy
// on the field, then the most enemies; so a pair a second apart shows behaviour, not arrival), BELL (wave 19, 4 ticks
// before its bell) and BOSS (wave 20, the most darts with the boss on the field). The page is given the state 120
// ticks before and plays the recorded inputs through its own step, so effects build up as in play. Neutral names in
// shuffled order; key.json (for the evaluator only) holds what each frame holds, read from the page's state.
const path = require('path'), fs = require('fs');
const A = require('./adapter.cjs'), S = require('../core.js');
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'evidence', 'readers'));
const RUNS = (process.argv[3] || 'fitHunter/3,fam_stream/1,hunter/7').split(',');
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '..'), path.join(__dirname, '..', '..', '..')] }));
const LEAD = 120;

function moments(name, seed) {
  const st = A.create(seed), pol = A.policies[name].make(seed), snaps = [], inputs = [];
  let crowd = null, bell = null, boss = null; const hist = [];
  const tough = () => new Set(st.enemies.filter(e => e.kind !== 'chaser' && !e.dead).map(e => e.kind)).size;
  const pick = (at) => { const s = snaps.filter(q => q.t <= at - LEAD).pop(); return s ? { json: s.json, inputs: inputs.slice(s.i, s.i + (at - s.t)) } : null; };
  while (!st.over) {
    if (st.phase === 'wave' && st.wave >= 15 && st.wt % 60 === 0) { snaps.push({ t: st.t, i: inputs.length, json: JSON.stringify(st) }); if (snaps.length > 6) snaps.shift(); }
    if (st.phase === 'wave' && st.wt % 30 === 0 && st.t > LEAD) {
      const tk = tough(), was = hist.length >= 2 ? hist[hist.length - 2] : -1; hist.push(tk);   // (the tough kinds two samples, 60 ticks, ago)
      if (st.wave >= 17 && st.wave <= 19 && st.wt < st.wlen * 0.7 && was >= tk && !st.warns.some(w => w.kind !== 'chaser')) { const k = tk * 10000 + st.enemies.length; if (!crowd || k > crowd.k) { const p = pick(st.t); if (p) crowd = { k, ...p }; } }
      if (st.wave === 20 && st.enemies.some(e => e.kind === 'boss')) { const k = st.enemies.filter(e => e.dart).length; if (!boss || k > boss.k) { const p = pick(st.t); if (p) boss = { k, ...p }; } }
    }
    if (st.phase === 'wave' && st.wave === 19 && st.wt === st.wlen - 4) { const p = pick(st.t); if (p) bell = { k: 0, ...p }; }
    const inp = pol(st); inputs.push(inp); A.step(st, inp);
  }
  return [['crowd', crowd], ['bell', bell], ['boss', boss]].filter(x => x[1]).map(([what, m]) => ({ run: name + '/' + seed, what, ...m }));
}
const holds = (st) => {
  const n = {}; for (const e of st.enemies) { if (e.dead) continue; const k = e.dart ? 'dart' : e.kind; n[k] = (n[k] || 0) + 1; }
  return { wave: st.wave, ship: { x: Math.round(st.p.x), y: Math.round(st.p.y), hp: st.p.hp }, enemies: n,
    lunge_lines: st.enemies.filter(e => e.kind === 'charger' && e.mode === 1).length, shards: st.shards.length,
    burrowing: (st.moles || []).length, tough_at: st.enemies.filter(e => !e.dead && e.kind !== 'chaser' && !e.dart).map(e => e.kind + '@' + Math.round(e.x) + ',' + Math.round(e.y)), turrets: st.posts.length, mines: st.mines.length, rings: (st.rings || []).length };
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const ms = []; for (const r of RUNS) { const [name, seed] = r.split('/'); ms.push(...moments(name, +seed)); console.error(r, 'picked', ms.length); }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 860 } });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3');
  const frames = [];
  for (const m of ms) {
    // PAIR=1: a frame a second before as well, saved beside it as -a (V3: behaviour from two frames)
    const cut = process.env.PAIR ? Math.max(1, m.inputs.length - 60) : m.inputs.length;
    let key = await p.evaluate(([json, inputs]) => { __test.replay(json, inputs); return JSON.stringify(__test.state); }, [m.json, m.inputs.slice(0, cut)]);
    const file = path.join(out, 'raw-' + frames.length + '.png');
    if (cut < m.inputs.length) { await p.waitForTimeout(150); await p.screenshot({ path: file.replace('.png', '-a.png') }); key = await p.evaluate((inputs) => { __test.more(inputs); return JSON.stringify(__test.state); }, m.inputs.slice(cut)); }
    await p.waitForTimeout(150); await p.screenshot({ path: file });
    frames.push({ file, run: m.run, what: m.what, key: holds(JSON.parse(key)) });
  }
  await b.close();
  const order = frames.map((f, i) => [(i * 7 + 3) % frames.length, f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const keyOut = order.map((f, i) => { const name = 'frame-' + String(i + 1).padStart(2, '0') + '.png'; fs.renameSync(f.file, path.join(out, name)); if (fs.existsSync(f.file.replace('.png', '-a.png'))) fs.renameSync(f.file.replace('.png', '-a.png'), path.join(out, name.replace('.png', '-a.png'))); return { frame: name, run: f.run, what: f.what, key: f.key }; });
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify(keyOut, null, 1));
  console.log(keyOut.map(k => k.frame + ' ' + k.run + ' ' + k.what + ' ' + JSON.stringify(k.key)).join('\n'));
})();
