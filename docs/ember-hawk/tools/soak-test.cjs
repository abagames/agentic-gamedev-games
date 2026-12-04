// 長時間の連続動作: タイトルの繰り返し（タイトル → デモ → 記録）を実時間で回し続け、メモリと内部の一覧の大きさが増え続けないかを見る
//   30 秒ごとに JS のヒープ（GC の後）、敵・破片・残骸・爆発・弾・得点表示の数、描画の 1 枠の時間を記録する
//   判定: 後半の平均ヒープが前半の平均の 1.25 倍を超えない、一覧が上限なく増えない、ページのエラーがない
// 使い方: node docs/ember-hawk/tools/soak-test.cjs [分=20]
const pw = require('playwright'), path = require('path'), fs = require('fs');
const R = path.resolve(__dirname, '..') + '/', MIN = +(process.argv[2] || 20);
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--js-flags=--expose-gc', '--enable-precise-memory-info'] });
  const p = await b.newPage({ viewport: { width: 520, height: 700 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + R + 'index.html', { timeout: 180000 });
  const rows = [], t0 = Date.now();
  while (Date.now() - t0 < MIN * 60000) {
    await p.waitForTimeout(30000);
    const r = await p.evaluate(() => { if (window.gc) window.gc(); const P = window.__proto, a = P.att || {}; const t = performance.now(); P.draw(); const ms = performance.now() - t;
      return { heap: Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10, en: P.enemies.length, ch: P.chunks.length, wr: P.wrecks.length, eb: P.bulletsRaw.length, sh: P.shots.length, pops: P.pops.length, scenes: P.sceneCount ? P.sceneCount() : -1, page: a.k || '', ms: +ms.toFixed(1) }; });
    r.min = +((Date.now() - t0) / 60000).toFixed(1); rows.push(r); console.log(JSON.stringify(r));
  }
  await b.close();
  const half = Math.floor(rows.length / 2), avg = a => a.reduce((s, r) => s + r.heap, 0) / a.length, h1 = avg(rows.slice(0, half)), h2 = avg(rows.slice(half));
  const peak = k => Math.max(...rows.map(r => r[k])), late = k => Math.max(...rows.slice(half).map(r => r[k])), early = k => Math.max(...rows.slice(0, half).map(r => r[k]));
  const grow = ['en', 'ch', 'wr', 'eb', 'pops'].filter(k => late(k) > 2 * Math.max(early(k), 20));
  const C = [['ヒープが増え続けない（後半 / 前半 ' + (h2 / h1).toFixed(2) + '）', h2 <= h1 * 1.25], ['一覧が上限なく増えない' + (grow.length ? '（' + grow.join(', ') + '）' : ''), !grow.length], ['ページのエラーなし', !errs.length, errs[0]]];
  fs.mkdirSync(R + 'reports', { recursive: true }); fs.writeFileSync(R + 'reports/soak-test-last.json', JSON.stringify({ rows, errs }, null, 1));
  console.log(`ヒープ 前半 ${h1.toFixed(1)} MB 後半 ${h2.toFixed(1)} MB、最大 ${peak('heap')} MB、描画 最大 ${peak('ms')} ms`);
  let ok = 0; for (const [n, pass, d] of C) { console.log((pass ? 'PASS ' : 'FAIL ') + n + (pass || !d ? '' : ' … ' + d)); ok += !!pass; }
  console.log(`${ok} / ${C.length}`); process.exit(ok === C.length ? 0 : 1);
})();
