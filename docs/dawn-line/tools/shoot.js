// Screenshots + camera smoothness. Needs a local http server on :8765 serving the repository root.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'shots'));
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const shot = async (name) => { await page.screenshot({ path: `${out}/${name}.png` }); console.log('saved', name); };
  await page.goto(base); await page.waitForFunction(() => window.__dawn); await page.evaluate((course) => __dawn.debug({ course, bot: 0.08, zone: 8, start: true }), +(process.env.COURSE || 0)); await sleep(2500);
  const shots = (process.env.SHOTS || 'coast:0.4,highland:0.08,highland:0.3,highland:0.62,highland:0.93,bridge:0.12,bridge:0.5,city:0.15,city:0.55,canyon:0.35,canyon:0.82,lake:0.3').split(',');
  for (const sp of shots) {
    const [k, f] = sp.split(':');
    await page.evaluate(([k, f]) => { __dawn.warp(k, +f); for (let i = 0; i < 40; i++) __dawn.tick(1 / 60); }, [k, f]);
    await sleep(150); await shot(`${k}_${f}`);
  }
  // smoothness: fixed-step frames through a curvy stretch, record camera yaw/pitch/roll
  const m = await page.evaluate(() => {
    __dawn.calm = true; __dawn.warp('canyon', 0.3); const res = []; // no screen shake: measure the camera itself
    for (let i = 0; i < 600; i++) { __dawn.tick(1 / 60); const q = __dawn.cam.quaternion; const e = new __dawn.cam.rotation.constructor().setFromQuaternion(q, 'YXZ'); res.push([e.y, e.x, e.z]); }
    return res;
  });
  // raw: 2nd differences (turning hard also counts); hf: what is left after a 9-frame moving average
  // of them (judder: frame-to-frame kinks), the better test now that tight corners exist
  for (const [ax, name] of [[0, 'yaw'], [1, 'pitch'], [2, 'roll']]) {
    const s2 = []; for (let i = 2; i < m.length; i++) s2.push(m[i][ax] - 2 * m[i - 1][ax] + m[i - 2][ax]);
    const hf = s2.map((v, i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) if (s2[i + k] !== undefined) { s += s2[i + k]; n++; } return Math.abs(v - s / n); }).sort((a, b) => a - b);
    const d2 = s2.map(Math.abs).sort((a, b) => a - b);
    const q = (a, p) => (a[Math.min(a.length - 1, Math.floor(a.length * p))] * 1e4).toFixed(2);
    console.log(`${name}: raw p99 ${q(d2, .99)} max ${q(d2, 1)}   hf p99 ${q(hf, .99)} max ${q(hf, 1)}   (e-4 rad/frame²)`);
  }
  console.log('errors:', errors.length ? [...new Set(errors)].slice(0, 5) : 'none');
  await browser.close();
})();
