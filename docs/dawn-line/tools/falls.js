// Waterfalls: for each fall of the first canyon, drive (the in-game bot) from LEAD m before it and report how
// much of the approach it is on screen (lip and foot inside the view); save one frame at the best moment.
// node docs/dawn-line/tools/falls.js <outdir>
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'shots'));
const LEAD = +(process.env.LEAD || 900), N = +(process.env.N || 0), SEED = +(process.env.SEED || 3);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base); await p.waitForFunction(() => window.__dawn); await p.evaluate((seed) => __dawn.debug({ seed, bot: 0.08, zone: 8, start: true }), SEED); await p.waitForTimeout(1500);
  const falls = await p.evaluate((N) => { const D = __dawn; D.calm = true; D.paused = true; for (let i = 0; i < 250; i++) D.tick(1 / 60);
    D.warp('canyon', 0, N); const sc = D.track.scenes.find((s) => s.start * 5 <= D.st.s + 1 && s.end * 5 > D.st.s);
    return sc.objs.map((o, k) => ({ ...o, k })).filter((o) => o.type === "fall"); }, N);
  for (const f of falls) {
    const res = await p.evaluate(([f, LEAD]) => {
      const D = __dawn; D.warpTo(f.i * 5 - LEAD);
      const at = D.fallAt(f), cam = D.cam; let seen = 0, n = 0, best = null;
      const proj = (q) => { const v = cam.position.clone(); v.set(q[0], q[1], q[2]); v.project(cam); return v; };
      while (D.st.s < f.i * 5 - 60 && D.mode === 'run' && n < 2000) {
        for (let k = 0; k < 6; k++) D.tick(1 / 60); n++;
        cam.updateMatrixWorld(); const a = proj(at.lip), c = proj(at.foot);
        const inView = (v) => v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1;
        if (inView(a) || inView(c)) { seen++; const sc = Math.abs(a.x) + (a.y > 1 ? 1 : 0); if (!best || sc < best.sc) best = { sc, s: D.st.s }; }
      }
      return { frames: n, seen, best, big: !!f.big, lat: f.lat, w: f.w, h: f.h };
    }, [f, LEAD]);
    console.log(`fall ${f.k}${f.big ? ' (big)' : ''} lat ${f.lat.toFixed(0)}: on screen ${res.seen}/${res.frames} of the last ${LEAD} m`);
    if (res.best) {
      await p.evaluate(([f, s]) => { const D = __dawn; D.warpTo(s - 150); while (D.st.s < s) D.tick(1 / 60); }, [f, res.best.s]);
      await p.screenshot({ path: `${out}/fall_${f.k}.png`, timeout: 120000 });
    }
  }
  console.log('errors:', errs.length ? errs.slice(0, 3) : 'none'); await b.close();
})();
