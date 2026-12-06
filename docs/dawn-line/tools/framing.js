// Ship framing vs speed: where the ship sits on screen (and how big it is) at each zone.
// Needs a :8765 server serving the repository root. Optional argv[2]: output dir for screenshots.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const out = process.argv[2] ? path.resolve(process.argv[2]) : null;
const zones = (process.env.ZONES || '0,10,20,30,45,60,75').split(',').map(Number);
(async () => {
  if (out) fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  console.log('zone   v m/s   fov   ship y (0 top..1 bottom): mean  min  max   ship width px  (bot tau .08, seed 3, 6 s at 60 fps)');
  for (const z of zones) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base); await p.waitForFunction(() => window.__dawn); await p.evaluate((zone) => __dawn.debug({ bot: 0.08, zone, start: true }), z); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const D = window.__dawn;
      for (let i = 0; i < 300; i++) D.tick(1 / 60); // countdown + settle
      const ys = []; let w = 0;
      const V = D.cam.position.constructor;
      for (let i = 0; i < 360; i++) {
        D.tick(1 / 60);
        const c = D.cam; c.updateMatrixWorld();
        const sp = D.ship.position.clone().project(c); ys.push((1 - sp.y) / 2);
        // ship width: project two points 1.5 m either side of the ship along the camera's right axis
        const right = new V().setFromMatrixColumn(c.matrixWorld, 0);
        const a = D.ship.position.clone().addScaledVector(right, -1.5).project(c), bb = D.ship.position.clone().addScaledVector(right, 1.5).project(c);
        w += Math.abs(bb.x - a.x) / 2 * 960;
      }
      const m = ys.reduce((s, y) => s + y, 0) / ys.length;
      return { v: D.st.v, fov: D.cam.fov, mean: m, min: Math.min(...ys), max: Math.max(...ys), w: w / 360, mode: D.mode };
    });
    console.log(String(z).padStart(4), r.v.toFixed(0).padStart(7), r.fov.toFixed(0).padStart(5), '   ', r.mean.toFixed(3), r.min.toFixed(3), r.max.toFixed(3), '   ', r.w.toFixed(1), r.mode);
    if (out) await p.screenshot({ path: `${out}/zone${z}.png`, timeout: 120000 });
    await p.close();
  }
  console.log('errors:', errs.length ? [...new Set(errs)].slice(0, 5) : 'none'); await b.close();
})();
