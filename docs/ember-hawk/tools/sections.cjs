// 第1面を human 方針で通しプレイし、各区間の中ほどの画面を shots/ に保存する（ビジュアル展開の確認用）。
// 使い方: node tools/sections.cjs [種=11]
const path = require('path');
const fs = require('fs');
let pw;
try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES, SECTIONS } = require('./balance.cjs');
const seed = +(process.argv[2] || 11);
(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForTimeout(600);
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  await page.evaluate(({ seed, src, prof }) => { window.__pol = (0, eval)(src)('human', prof); window.__tick = 0; window.__proto.reset(seed); }, { seed, src: POLICY_SRC, prof: PROFILES.human });
  const out = path.resolve(__dirname, '..', 'shots'); fs.mkdirSync(out, { recursive: true });
  for (const [label, t0, t1] of SECTIONS) {
    const target = (t0 + t1) / 2;
    await page.evaluate(target => {
      const P = window.__proto;
      while (P.game && window.__proto.cam[2] < target) { const a = window.__pol(P.vis(), window.__tick++); P.setInput(a.x, a.y); P.step(1); }
    }, target);
    await page.waitForTimeout(400);
    const file = path.join(out, `${String(Math.round(target)).padStart(3, '0')}_${label}.png`);
    await page.locator('#stage').screenshot({ path: file });
    console.log(file);
  }
  await browser.close();
})();
