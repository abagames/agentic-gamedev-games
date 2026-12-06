// Deep corner look: warps before the Nth signature corner (N = env CORNER, default 0) after 2 km and lets the
// in-game bot (__dawn.debug bot 0.08) drive it; saves frames on the approach, at 1/3 and 2/3 of the corner and after it.
// Needs a :8765 server serving the repository root. node docs/dawn-line/tools/corner.js <outdir>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'shots'));
const nth = +(process.env.CORNER || 0), seed = +(process.env.SEED || 3);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base); await p.waitForFunction(() => window.__dawn); await p.evaluate((seed) => __dawn.debug({ seed, bot: 0.08, start: true }), seed); await p.waitForTimeout(1500);
  const ft = await p.evaluate((nth) => { const D = __dawn; D.calm = true; for (let i = 0; i < 250; i++) D.tick(1 / 60);
    const fs = D.st.track.scenes.flatMap((s) => s.feats || []).filter((f) => f.i0 * 5 > 2000);
    const f = fs[nth]; D.warpTo(f.i0 * 5 - 250);
    // arrive at the zone (speed) the corner was sized for, not the one a warp leaves you in
    const S = window.DawnSim, z = Math.round(S.expectedZone(f.i0 * 5)); D.st.zone = z; D.st.baseV = S.zoneSpeed(z); return { ...f, zone: z }; }, nth);
  console.log('corner', ft);
  const marks = [[-120, 'a_approach'], [(ft.i1 - ft.i0) * 5 / 3, 'b_third'], [(ft.i1 - ft.i0) * 10 / 3, 'c_two_thirds'], [(ft.i1 - ft.i0) * 5 + 80, 'd_after']];
  for (const [ds, name] of marks) {
    const r = await p.evaluate((sT) => { const D = __dawn; let k = 0; while (D.st.s < sT && D.mode === 'run' && k++ < 3000) D.tick(1 / 60); const st = D.st;
      return { mode: D.mode, drift: st.drift, hits: st.stats.hits, slide: st.stats.slideT.toFixed(2), drifts: st.stats.drifts, clean: st.stats.cleanDrifts }; }, ft.i0 * 5 + ds);
    await p.screenshot({ path: `${out}/corner_${name}.png`, timeout: 120000 }); console.log(name, JSON.stringify(r));
  }
  console.log('errors:', errs.length ? [...new Set(errs)].slice(0, 5) : 'none'); await b.close();
})();
