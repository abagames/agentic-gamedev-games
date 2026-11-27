// node tests/display.cjs — H2: the canvas at other window sizes and pixel densities (Chromium only). Fails if the canvas
// does not fill the window at the view's shape, holds fewer pixels than the screen shows (up to 2x), or does not follow
// a resize; on both renderers.
const path = require('path'), { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
(async () => {
  const b = await chromium.launch(), fails = [];
  for (const [w, h, dpr, r] of [[1280, 720, 1, ''], [1920, 1080, 2, ''], [800, 600, 1, ''], [1280, 720, 1.5, '&r=2d'], [2560, 1440, 2, '&r=2d']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3' + r); await p.waitForTimeout(400);
    await p.evaluate(() => __test.scenes.wave9()); await p.waitForTimeout(200);
    const check = async (W, H) => {
      const m = await p.evaluate(() => { const c = document.querySelector('canvas'), q = c.getBoundingClientRect(); return { cw: c.width, w: q.width, h: q.height, dpr: devicePixelRatio }; });
      const s = Math.min(W / 960, H / 700), want = Math.max(1, Math.min(2, Math.round(s * m.dpr * 4) / 4));
      const tag = `${W}x${H}@${dpr}${r}`;
      if (Math.abs(m.w - Math.floor(960 * s)) > 1 || Math.abs(m.h - Math.floor(700 * s)) > 1) fails.push(tag + ': canvas ' + m.w + 'x' + m.h);
      if (m.cw !== Math.round(960 * want)) fails.push(tag + ': ' + m.cw + ' pixels across, want ' + Math.round(960 * want));
      console.log(tag, 'css', Math.round(m.w) + 'x' + Math.round(m.h), 'pixels', m.cw);
    };
    await check(w, h);
    await p.setViewportSize({ width: Math.round(w * 0.7), height: Math.round(h * 0.8) }); await p.waitForTimeout(300);
    await check(Math.round(w * 0.7), Math.round(h * 0.8));
    if (errs.length) fails.push(w + 'x' + h + ': ' + errs.join('; '));
    await c.close();
  }
  await b.close();
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
  console.log('display ok');
})();
