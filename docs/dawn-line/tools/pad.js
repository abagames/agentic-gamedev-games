// Speed pad look: warps AHEAD metres (default 60) before a pad on the coast and saves one frame to argv[2].
// Needs a :8765 server serving the repository root. Example: AHEAD=180 node docs/dawn-line/tools/pad.js /tmp/pad.png
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
 const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs=[]; p.on('pageerror', e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8765/docs/dawn-line/index.html'); await p.waitForFunction(() => window.__dawn); await p.evaluate(() => __dawn.debug({ zone: 2, start: true })); await p.waitForTimeout(1500);
 const r = await p.evaluate(() => { const D = __dawn; for (let i = 0; i < 250; i++) D.tick(1/60); D.calm = true;
   const g = D.st.track.segs; let i = Math.floor(D.st.s/5) + 200; while (!g[i].pad) i++; D.warpTo(i * 5 - (+(new URLSearchParams(location.search).get("ahead")) || 60)); D.nudge(g[i].pad.x, 0); for (let k = 0; k < 3; k++) D.tick(1/60); return { i, x: g[i].pad.x }; });
 console.log(r); await p.waitForTimeout(200); await p.screenshot({ path: process.argv[2] });
 console.log('errors', errs); await b.close(); })();
