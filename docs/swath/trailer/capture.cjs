// node capture.cjs <build> <replay.json> <segments.json> <framesdir> : plays a recorded run through the page's own
// loop (display frames, hit-stops included) and saves the canvas for each segment [name, from, to] in rules ticks.
// A segment named 'title' (from = -1) is the title screen after the run, `to` display frames long.
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: [path.resolve(__dirname, '../../..')] }));
const [build, rep, segf, outdir] = process.argv.slice(2).map(p => path.resolve(p));
const r = JSON.parse(fs.readFileSync(rep, 'utf8')), segs = JSON.parse(fs.readFileSync(segf, 'utf8'));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 700 }, deviceScaleFactor: 1.5, locale: 'en-US' });
  p.on('pageerror', e => console.error('PAGEERROR', e.message));
  await p.goto('file://' + path.join(build, 'index.html') + '?manual=1&seed=' + r.seed);
  await p.waitForTimeout(500);
  console.error('renderer', await p.evaluate(() => __test.renderer), 'lang', await p.evaluate(() => window.SWATH_LANG.lang));
  await p.evaluate((r) => { window.R = r; window.I = 0; window.J = 0; window.CUR = {}; window.SRC = () => { while (J < R.inputs.length && R.inputs[J][0] <= I) CUR = R.inputs[J++][1]; I++; return CUR; }; __test.setSeed(R.seed); __test.start(); }, r);
  // LOG=file: every SFX.play and SFX.music call, by segment and display frame; NOSHOT=1: no screenshots
  const LOG = process.env.LOG, NOSHOT = process.env.NOSHOT === '1';
  if (LOG) await p.evaluate(() => { window.SLOG = {}; window.SEG = null; window.FR = 0; const S = window.SFX, play = S.play.bind(S), music = S.music.bind(S);
    S.play = (name, arg, pan) => { if (SEG) (SLOG[SEG] = SLOG[SEG] || []).push([FR, name, arg === undefined ? null : arg, pan === undefined ? null : pan]); play(name, arg, pan); };
    S.music = (st) => { if (SEG) (SLOG[SEG] = SLOG[SEG] || []).push([FR, '@music', JSON.parse(JSON.stringify(st))]); music(st); }; });
  const cv = p.locator('#screen');
  for (const [name, from, to] of segs) {
    const dir = path.join(outdir, name); if (!NOSHOT) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
    if (name.startsWith('title')) await p.evaluate(() => __test.setMode('title'));
    else { const at = await p.evaluate((from) => { let n = 0; while (I < from && n++ < 1e6) __test.frameWith(SRC, false); return { I, hash: SWATH.hash(__test.state) }; }, from);
      const want = r.hashes.find(h => h[0] === at.I); console.error(name, 'at', at.I, want ? (want[1] === at.hash ? 'hash ok' : 'HASH MISMATCH') : ''); }
    let f = 0;
    while (name.startsWith('title') ? f < to : (await p.evaluate(() => I)) < to || (to >= r.ticks && f < (to - from) + 160)) {
      await p.evaluate(([seg, f]) => { window.SEG = seg; window.FR = f; __test.frameWith(SRC, true); window.SEG = null; }, [name, f]);
      if (!NOSHOT) await cv.screenshot({ path: path.join(dir, String(f).padStart(5, '0') + '.png') });
      f++;
    }
    console.error(name, f, 'frames');
  }
  if (LOG) fs.writeFileSync(LOG, JSON.stringify(await p.evaluate(() => SLOG)));
  await b.close();
})();
