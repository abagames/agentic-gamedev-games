// node tests/perf.cjs [gl] — runs the page's ?perf=1 frame-time test headless and prints its lines.
// Headless Chromium draws in software: the times say nothing about a real machine. What this checks is that the
// three scenes reach the counts the backlog names (700+ enemies, 400+ swept by the bell, the boss with escorts; none past 1,500; the boss
// now fights inside a full wave of some 1,000).
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?perf=1' + (process.argv[2] ? '&r=' + process.argv[2] : ''));
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => window.__test.perf, null, { timeout: 180000 });
  const r = await p.evaluate(() => window.__test.perf);
  for (const l of r.lines) console.log(l);
  await p.screenshot({ path: path.join(__dirname, '..', 'evidence', 'perf.png') });
  const by = Object.fromEntries(r.out.map(o => [o.scene, o]));
  const must = (c, m) => { if (!c) throw new Error(m); };
  must(by.wave19.peak.enemies >= 700, 'wave19 scene below 700 enemies: ' + by.wave19.peak.enemies);
  must(by.bell.left >= 400, 'bell swept fewer than 400: ' + by.bell.left);
  must(by.boss.peak.enemies >= 40, 'boss scene has no escorts');
  // (s11) and not past what a run holds: a scene whose build falls behind the waves buries the ship in thousands and
  // measures a game nobody plays (the bell held 4,900 and stood the screen still)
  for (const o of r.out) must(o.peak.enemies <= 1500, o.scene + ' scene past 1,500 enemies: ' + o.peak.enemies);
  if (errs.length) throw new Error('page errors: ' + errs.join('\n'));
  console.log('perf scenes ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
