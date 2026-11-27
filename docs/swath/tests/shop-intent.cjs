// node tests/shop-intent.cjs [outdir] — F5's first shop for gating-intent-legibility. Four runs of the `human` policy
// (VECTOR, seeds 1 to 4) are played to the first shop in Node; the page is given that state. Per run, three frames:
// 1, the shop as it opens; 2, the cursor walked to a card the purse can pay (a weapon already owned, so that buying
// it merges, and another kind of purchase, in turn); 3 (withheld), that card confirmed. The same frames with ?degrade=2 (what teaches the shop taken away) are the
// control. Neutral names, a fixed shuffle; key.json for the evaluator only (what each purchase did).
const path = require('path'), fs = require('fs');
const A = require('./adapter.cjs'), S = require('../core.js');
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'evidence', 'f5shop'));
const { chromium } = require(require.resolve('playwright', { paths: [path.join(__dirname, '..'), path.join(__dirname, '..', '..', '..')] }));
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function firstShop(seed) {
  const st = A.create(seed), pol = A.policies.human.make(seed);
  while (!A.ended(st) && st.phase !== 'shop') A.step(st, pol(st));
  return st.phase === 'shop' ? JSON.stringify(st) : null;
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), scenes = [];
  for (const [kind, q] of [['real', ''], ['ctl', '&degrade=2']]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 860 } });
    await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3' + q);
    for (const seed of SEEDS) {
      const json = firstShop(seed); if (!json) continue;
      await p.evaluate((json) => __test.replay(json, []), json);
      // walk the rules' cursor to (r, c) with nav steps, as a key would
      const walk = async (r, c) => { for (let i = 0; i < 30; i++) { const cur = await p.evaluate(() => __test.state.cur); const nav = cur.r !== r ? (cur.r < r ? 'd' : 'u') : cur.c !== c ? (cur.c < c ? 'r' : 'l') : null; if (!nav) return; await p.evaluate((nav) => __test.more([{ nav }]), nav); } };
      const s0 = await p.evaluate(() => JSON.parse(JSON.stringify(__test.state)));
      const pay = s0.shop.offers.map((x, i) => [x, i]).filter(([x]) => x.price <= s0.money);
      if (!pay.length) continue;
      const merge = pay.filter(([x]) => x.kind === 'weapon' && s0.weapons.some(w => w.k === x.id)), other = pay.filter(([x]) => !merge.includes(x));
      const want = (scenes.filter(q => q.kind === kind).length % 2 === 0 ? merge.concat(other) : other.concat(merge))[0][1];   // merges and other purchases in turn
      await p.evaluate(() => __test.advance(20)); const f1 = path.join(out, `raw-${kind}-${seed}-1.png`); await p.screenshot({ path: f1 });
      await walk(0, want); await p.evaluate(() => __test.advance(30));
      const f2 = path.join(out, `raw-${kind}-${seed}-2.png`); await p.screenshot({ path: f2 });
      const snap = () => p.evaluate(() => ({ money: __test.state.money, weapons: __test.state.weapons.map(w => w.k + w.tier), items: Object.keys(__test.state.items).filter(k => __test.state.items[k]) }));
      const before = await snap(); await p.evaluate(() => { __test.more([{ ok: 1 }]); __test.advance(10); }); const after = await snap();
      const f3 = path.join(out, `raw-${kind}-${seed}-3.png`); await p.screenshot({ path: f3 });
      const first = s0.shop.offers[want], second = { id: '-' };
      if (scenes.filter(q => q.kind === kind).length >= 4) { [f1, f2, f3].forEach(f => fs.unlinkSync(f)); continue; }
      scenes.push({ kind, seed, frames: [f1, f2, f3], first, second, before, after });
    }
    await p.close();
  }
  await b.close();
  const real = scenes.filter(s => s.kind === 'real'), ctl = scenes.filter(s => s.kind === 'ctl'), all = [];
  real.forEach((s, i) => { all.push({ s, control: false, i }); if (ctl[i]) all.push({ s: ctl[i], control: true, i }); });
  const order = all.map((x, k) => [(k * 5 + 3) % all.length, x]).sort((a, c) => a[0] - c[0]).map(x => x[1]), key = [];
  order.forEach((x, k) => { const id = 'shop-' + String(k + 1).padStart(2, '0');
    x.s.frames.forEach((f, j) => fs.renameSync(f, path.join(out, `${id}-${['1', '2', 'next'][j]}.png`)));
    key.push({ id, seed: x.s.seed, control: x.control, first: x.s.first, second: x.s.second, before: x.s.before, after: x.s.after }); });
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify(key, null, 1));
  console.log(key.map(k => `${k.id} seed ${k.seed}${k.control ? ' CONTROL' : ''}: bought ${k.first.id} (${k.before.weapons.join(',')} -> ${k.after.weapons.join(',')}; ${k.before.money} -> ${k.after.money})`).join('\n'));
})();
