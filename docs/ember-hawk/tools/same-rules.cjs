// 保存した版と手元のコードで、同じ入力の規則の状態が全面で一致するか（キーと同じ速さの入力、STANDARD）。使い方: node tools/same-rules.cjs 51-bonus2（版の代わりに絶対パスのディレクトリも可）
const path = require('path'), R = path.resolve(__dirname, '..') + '/', pw = require('playwright'), V = process.argv[2];
if (!V) { console.log('版の名前が要る'); process.exit(2); }
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  const run = async (dir, lv) => { const p = await b.newPage(); await p.goto('file://' + dir + 'index.html?lv=' + lv + '&level=' + lv); await p.waitForTimeout(500); const r = await p.evaluate(() => { const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0; P.reset(9); P.setLives(999); const h = []; for (let i = 0; i < 230; i++) { P.setInput(i % 2 ? 1 : -1, i % 7 < 3 ? 0.4 : -0.4); P.step(60); h.push(P.rulesHash()); } return h; }); await p.close(); return r; };
  for (let lv = 1; lv <= 7; lv++) { const x = await run(V.startsWith('/') ? V.replace(/\/?$/, '/') : R + 'snapshots/ember-hawk/' + V + '/', lv), y = await run(R, lv), i = x.findIndex((h, k) => h !== y[k]); console.log((i < 0 ? 'PASS' : 'FAIL') + ' 面 ' + lv + (i < 0 ? '' : '（' + (i + 1) + ' 秒から違う）')); if (i >= 0) bad++; }
  await b.close(); process.exit(bad ? 1 : 0);
})();
