// node tests/parity.cjs — the same seed and policy give the same state hash in Chromium and in Node (what a replay relies on)
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const S = require('../core.js'), B = require('../bots.js');
const TICKS = 20000;
// (T1) two runs: the default start, and levels opened to 3 with level 3 picked (the start condition in the hash)
const RUNS = [{ seed: 11, start: undefined, level: undefined }, { seed: 12, start: { open: 3 }, level: 3 }];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1');
  await p.addScriptTag({ path: path.join(__dirname, '..', 'bots.js') });
  const out = [];
  for (const R of RUNS) {
    const st = S.create(R.seed, R.start), pol = B.strong(R.seed, { greed: 10, level: R.level });
    for (let i = 0; i < TICKS && !st.over; i++) S.step(st, pol(st));
    const r = await p.evaluate(([n, R]) => { const S = SWATH, st = S.create(R.seed, R.start), pol = SWATH_BOTS.strong(R.seed, { greed: 10, level: R.level }); for (let i = 0; i < n && !st.over; i++) S.step(st, pol(st)); return { h: S.hash(st), t: st.t, w: st.wave, open: st.start.open, level: st.level }; }, [TICKS, R]);
    if (r.h !== S.hash(st) || r.t !== st.t || r.open !== st.start.open) { console.error('parity FAILED', r, S.hash(st), st.t); process.exit(1); }
    out.push(r);
  }
  await b.close();
  console.log('parity ok', out);
})();
