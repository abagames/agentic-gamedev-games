// Long-run soak: bot drives ~45 km; prints per-tick cost, segs, heap, errors. Needs a :8765 server serving the repository root.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html'); await p.waitForFunction(() => window.__dawn); await p.evaluate((course) => __dawn.debug({ course, bot: 0.08, zone: 10, start: true }), +(process.env.COURSE || 0)); await p.waitForTimeout(1500);
  for (let k = 0; k < 4; k++) {
    const r = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 900; i++) __dawn.tick(1 / 15); const s = __dawn.st;
      return { ms: ((performance.now() - t0) / 900).toFixed(1), km: (s.s / 1000).toFixed(1), zone: s.zone, mode: __dawn.mode, segs: s.track.segs.length, heapMB: performance.memory ? (performance.memory.usedJSHeapSize / 1e6).toFixed(0) : '?' }; });
    console.log(JSON.stringify(r));
  }
  console.log('errors:', errs.length ? [...new Set(errs)].slice(0, 5) : 'none'); await b.close();
})();
