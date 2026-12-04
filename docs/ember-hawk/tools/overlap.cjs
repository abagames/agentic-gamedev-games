// 敵どうしの重なりと、地形に合わない場所の検査（全部の面に共通。LEVEL_AUTHORING.md §5）。
// 地上・水上の物（戦車、重戦車、砲台、隠れた砲、燃料、砲艇、離陸前の水上機・無人機）: 同じ2つが 0.5 秒以上続けて重ならない。
// 中型の空中機（爆撃機、ガンシップ、ヘリ、輸送機、大型ヘリ）: 同じ2つが 1.5 秒以上続けて重ならない。小型機の編隊・連結機・機雷は対象外。
// 地形: 船・水上機は水の上だけ、車両・砲台・燃料・無人機は水の上にいない（橋の上の戦車は道路なのでよい）。
// 重なり: 当たりの箱（hb）どうしの重なりが、小さいほうの 35% を超えること。画面に見えている間だけ数える。倒されていない状態を長く見るため、動かない自機でも測る。
// 使い方: node tools/overlap.cjs [--level N（省略時は全部）] [--seeds 4] [--page 版のフォルダ（保存した版を測る）]
const path = require('path'); let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs'), LEVELS = require('../levels.js'), a = process.argv, opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const N = +opt('seeds', 4), lvs = opt('level') === undefined ? LEVELS.map((_, i) => i) : [+opt('level')], LIM = { ground: 0.5, air: 1.5 };
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = []; let allOk = true;
  for (let i = 0; i < 6; i++) { const p = await b.newPage(); await p.goto('file://' + path.resolve(opt('page', path.join(__dirname, '..')), 'index.html')); await p.waitForTimeout(400); await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); pages.push(p); }
  for (const lv of lvs) {
    const jobs = [], R = []; for (const n of ['idle', 'human', 'you_s3']) for (let s = 0; s < N; s++) jobs.push([n, 601 + s]);
    await Promise.all(pages.map(async p => { let j; while ((j = jobs.shift())) { const [n, s] = j; R.push(await p.evaluate(({ lv, n, s, src, prof }) => {
      const P = window.__proto; P.loadLevel(lv); P.reset(s); P.setLives(999); const f = (0, eval)(src)(n, prof), bossT = P.level.bossT, run = new Map(), ids = new WeakMap(), out = [], land = {}; let id = 0;
      const G = new Set(['t', 'h', 'g', 'n', 'fuel', 'boat', 'lamp', 'flak', 'xfmr', 'sam', 'sled', 'ammo', 'sub', 'well', 'buggy', 'dest', 'barge', 'pt', 'aa']), A = new Set(['carr', 'ferry', 'moth', 'tilt', 'b', 'gun', 'heli', 'cargo', 'tandem', 'wing', 'blimp']), cls = e => G.has(e.kind) || (e.kind === 'sea' || e.kind === 'pop' || e.kind === 'ski' || e.kind === 'glide') && e.low ? 'ground' : A.has(e.kind) ? 'air' : null;
      for (let i = 0; i < bossT * 60 + 600; i++) {
        const c = f(P.vis(), i); P.setInput(c.x, c.y, 0); P.step(1); if (i % 3) continue;
        const E = P.enemies.filter(e => !e.dead && e.state === 0 && !e.hidden && e.sunkT === undefined && e.scr && e.scr[0] > -10 && e.scr[0] < 250 && e.scr[1] > 0 && e.scr[1] < 320 && cls(e)), now = new Set();
        for (const e of E) { const w = P.typeAt(e.x, e.z) === 3, water = e.kind === 'boat' || e.kind === 'dest' || e.kind === 'barge' || e.kind === 'pt' || e.kind === 'sea' || e.kind === 'sub'; if (cls(e) === 'ground' && w !== water) { const k = e.kind + ' ' + (P.cam[2] - e.t).toFixed(1) + '秒に出現'; land[k] = (land[k] || 0) + 0.05; } }
        for (let x = 0; x < E.length; x++) for (let y = x + 1; y < E.length; y++) { const p = E[x], q = E[y]; if (cls(p) !== cls(q)) continue;
          const ox = Math.min(p.scr[0] + p.hb[0], q.scr[0] + q.hb[0]) - Math.max(p.scr[0] - p.hb[0], q.scr[0] - q.hb[0]), oy = Math.min(p.scr[1] + p.hb[1], q.scr[1] + q.hb[1]) - Math.max(p.scr[1] - p.hb[1], q.scr[1] - q.hb[1]);
          if (ox <= 0 || oy <= 0 || ox * oy < 0.35 * 4 * Math.min(p.hb[0] * p.hb[1], q.hb[0] * q.hb[1])) continue;
          for (const e of [p, q]) if (!ids.has(e)) ids.set(e, ++id); const k = [ids.get(p), ids.get(q)].sort((u, v) => u - v).join('-'); now.add(k);
          const r = run.get(k) || { t0: P.cam[2], d: 0, c: cls(p), k: [p.kind, q.kind].sort().join('+') }; r.d += 0.05; run.set(k, r); }
        for (const [k, r] of run) if (!now.has(k)) { out.push(r); run.delete(k); }
      }
      out.push(...run.values()); P.clearInput(); return { n, s, out, land };
    }, { lv, n, s, src: POLICY_SRC, prof: PROFILES[n] })); } }));
    console.log(`\n== ${LEVELS[lv].id}（${R.length} 通し）`);
    for (const c of ['ground', 'air']) {
      const bad = R.flatMap(r => r.out.filter(o => o.c === c && o.d >= LIM[c]).map(o => Object.assign({ n: r.n }, o))), by = {}; for (const o of bad) { const k = `${Math.round(o.t0)}秒 ${o.k}`; (by[k] = by[k] || []).push(o.d); }
      const all = R.flatMap(r => r.out.filter(o => o.c === c)), mx = all.reduce((m, o) => Math.max(m, o.d), 0); if (bad.length) allOk = false;
      console.log(`${bad.length ? 'FAIL' : 'PASS'} ${c === 'ground' ? '地上・水上の物' : '中型の空中機'}: ${LIM[c]} 秒以上の重なり ${bad.length} 件（最長 ${mx.toFixed(1)} 秒）`);
      for (const [k, v] of Object.entries(by).sort((x, y) => Math.max(...y[1]) - Math.max(...x[1])).slice(0, 10)) console.log(`     ${k}: ${v.length} 件、最長 ${Math.max(...v).toFixed(1)} 秒`);
    }
    const L = {}; for (const r of R) for (const [k, v] of Object.entries(r.land)) if (v >= 0.2) L[k] = Math.max(L[k] || 0, v); const ks = Object.keys(L); if (ks.length) allOk = false;
    console.log(`${ks.length ? 'FAIL' : 'PASS'} 地形に合わない場所: ${ks.length} 件 ${ks.slice(0, 8).join('、')}`);
  }
  await b.close(); process.exit(allOk ? 0 : 1);
})();
