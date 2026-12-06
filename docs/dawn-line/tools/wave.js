// Class-change wave: starts a run at zone 4 with the in-game bot, lets the zone tick over to 5 (a new class),
// and saves frames at set times after the change. node docs/dawn-line/tools/wave.js <outdir>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'shots'));
const TIMES = (process.env.TIMES || '0.15,0.35,0.5,0.8,1.6').split(',').map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base); await p.waitForFunction(() => window.__dawn); await p.evaluate(() => __dawn.debug({ zone: 4, bot: 0.08, start: true })); await p.waitForTimeout(1500);
  await p.evaluate(() => { const D = __dawn; D.calm = true; D.paused = true; for (let i = 0; i < 250; i++) D.tick(1 / 60); D.setZoneTime(9.5); });
  let t = 0;
  // run until the class change, then on to each time
  await p.evaluate(() => { const D = __dawn; let k = 0; const z = D.st.zone; while (D.st.zone === z && k++ < 200) D.tick(1 / 60); });
  for (const T of TIMES) {
    await p.evaluate((n) => { for (let i = 0; i < n; i++) __dawn.tick(1 / 60); }, Math.round((T - t) * 60)); t = T;
    await p.screenshot({ path: `${out}/wave_${T.toFixed(2)}.png`, timeout: 120000 });
    console.log(T, JSON.stringify(await p.evaluate(() => __dawn.wave)));
  }
  console.log('frames', TIMES.join(' '), 'errors:', errs.length ? errs.slice(0, 3) : 'none'); await b.close();
})();
