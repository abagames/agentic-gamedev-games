// node tests/shop-frames.cjs [outdir] — backlog A8: shop frames for an outside reader, sampled by a rule fixed in
// advance (four shoppers, seed 1, VECTOR; the shop as it opens after waves 2, 5 and 9), and a degraded control
// (the wave-5 frames with the family readout and DEEPEN's label blacked out). Writes the PNGs under neutral names
// in shuffled order, and key.json (what each frame shows: MAIN family, its parts, the next threshold) for the
// evaluator only. The page gets the saved state through window.__test (scene 'shop', then the state replaced).
const path = require('path'), fs = require('fs');
const A = require('./adapter.cjs'), S = require('../core.js');
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'evidence', 'a8'));
const POLS = ['fitHunter', 'fam_blast', 'fam_field', 'fam_hoard'], AT = [2, 5, 9], CONTROL_AT = 5;
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '..'), path.join(__dirname, '..', '..', '..')] }));

function shopStates() {
  const res = [];
  for (const name of POLS) {
    const st = A.create(1), pol = A.policies[name].make(1); let last = '';
    while (!A.ended(st)) {
      if (st.phase === 'shop' && last !== 'shop' && AT.includes(st.wave)) res.push({ name, wave: st.wave, st: S.clone(st) });
      last = st.phase; A.step(st, pol(st));
    }
  }
  return res;
}
function key(st) {
  const f = st.main, n = f ? st.d.fam[f] : 0, next = S.C.FAM_AT.find(t => t > n);
  const lead = S.FKEYS.slice().sort((a, b) => st.d.fam[b] - st.d.fam[a])[0];
  return { main: f ? S.FAMS[f].name : null, held: st.held, parts: n, level: f ? S.famLevel(n) : 0,
    next: f ? (next ? { at: next, more: next - n, effect: S.FAMS[f].th[S.C.FAM_AT.indexOf(next)][0] } : 'all three effects on; every part makes them larger') : { lead: S.FAMS[lead].name, parts: st.d.fam[lead], more: S.C.FAM_AT[0] - st.d.fam[lead] } };
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const shots = shopStates(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 860 } });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3');
  const frames = [];
  for (const s of shots) for (const control of s.wave === CONTROL_AT ? [false, true] : [false]) {
    await p.evaluate((json) => { __test.scenes.shop(); const st = __test.state, v = JSON.parse(json); for (const k of Object.keys(st)) delete st[k]; Object.assign(st, v); __test.advance(0); }, JSON.stringify(s.st));
    await p.waitForTimeout(150);
    const file = path.join(out, 'raw-' + frames.length + '.png');
    await p.screenshot({ path: file });
    frames.push({ file, policy: s.name, wave: s.wave, control, key: key(s.st) });
  }
  await b.close();
  // control: black out the family readout (gauges, effects, the HELD sentence) and the DEEPEN button with a second pass
  const b2 = await chromium.launch(), q = await b2.newPage({ viewport: { width: 1280, height: 860 } });
  for (const f of frames.filter(x => x.control)) {
    const data = fs.readFileSync(f.file).toString('base64');
    await q.setContent(`<body style="margin:0;background:#000"><div style="position:relative;width:1280px;height:860px"><img src="data:image/png;base64,${data}" style="position:absolute;left:0;top:0">
      <div style="position:absolute;left:190px;top:626px;width:930px;height:70px;background:#05070c"></div>
      <div style="position:absolute;left:648px;top:488px;width:210px;height:50px;background:#05070c"></div></div></body>`);
    await q.screenshot({ path: f.file, clip: { x: 0, y: 0, width: 1280, height: 860 } });
  }
  await b2.close();
  // neutral names, shuffled by a fixed rule
  const order = frames.map((f, i) => [(i * 7 + 3) % frames.length, f]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const keyOut = order.map((f, i) => { const name = 'frame-' + String(i + 1).padStart(2, '0') + '.png'; fs.renameSync(f.file, path.join(out, name)); return { frame: name, policy: f.policy, wave: f.wave, control: f.control, key: f.key }; });
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify(keyOut, null, 1));
  console.log(keyOut.map(k => k.frame + ' ' + k.policy + ' w' + k.wave + (k.control ? ' CONTROL' : '') + ' ' + JSON.stringify(k.key)).join('\n'));
})();
