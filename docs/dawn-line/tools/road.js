// Is the road there? Steps along the course and reports every place where a stretch of road from 10 samples behind the
// ship to 60 ahead (300 m) is not built or not shown. (The deep route shows and hides whole chunks as it goes from one
// world to the next; a chunk hidden too early leaves the ship over nothing.)
// node docs/dawn-line/tools/road.js   (SEED, COURSE, FROM, TO in samples, STEP env; needs a server, see AGENTS.md)
const { chromium } = require('playwright');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html', E = (k, d) => +(process.env[k] || d);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 160, height: 90 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(base); await p.waitForFunction(() => window.__dawn);
  const r = await p.evaluate(([seed, course, from, to, step]) => {
    const D = __dawn; D.paused = true; D.calm = true; D.debug({ seed, course, bot: 0.08, zone: 30, start: true }); for (let i = 0; i < 40; i++) D.tick(0.1);
    const bad = []; let n = 0, prev = '';
    D.warpTo(from * 5); for (let k = 0; k < 4; k++) D.tick(1 / 60);
    for (let i = from; i < to; i += step) {
      D.st.s = i * 5; D.tick(1 / 60); // moved on, not warped: the world is built as in a run, not from nothing each time
      const s = Math.floor(D.st.s / 5), miss = []; for (let c = Math.floor(Math.max(0, s - 10) / 50); c <= Math.floor((s + 60) / 50); c++) { const g = D.world.chunks.get(c); if (!g || !g.visible) miss.push(c + (g ? ' hidden' : ' missing')); }
      n++; const sc = D.track.scenes[D.track.segs[s].sc]; if (miss.length) bad.push(`${sc.kind} (lap ${sc.lap}) sample ${s - sc.start}: chunk ${miss.join(', ')}`);
    }
    return { n, bad };
  }, [E('SEED', 3), E('COURSE', 0), E('FROM', 0), E('TO', 9000), E('STEP', 8)]);
  console.log(`seed ${E('SEED', 3)} samples ${E('FROM', 0)}-${E('TO', 9000)}: ${r.n} places, road not shown at ${r.bad.length}`); r.bad.slice(0, 12).forEach((x) => console.log('  ', x)); await b.close();
})();
