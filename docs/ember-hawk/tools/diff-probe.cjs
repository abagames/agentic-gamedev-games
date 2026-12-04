// 難しさの値を試す（META_DESIGN.md §7 step 4）: 面ごとに、位置・ならし・ボスの長さを与えて、残機無限で失う機（you_s2 と you_s3 の平均）、区間ごと、ボスの秒数を測る。
// 使い方: node docs/ember-hawk/tools/diff-probe.cjs '<JSON>' [種の数 12] [面 id,...]
//   JSON: { shipDiff: { 1: { fan: -1 } }, even: { farmland: { rate: 0.6, fan: -1 } }, bossHp: { jungle: 0.75 }, pos: { farmland: 0 } | 'own', order: 'normal', ship: 0 }
//   ボットは環境変数 BOTS（既定 you_s2,you_s3）。
//   pos を省くと各面は通常の順での自分の位置（POS_DIFF の値も掛かる）。levels.js の値はそのまま使い、JSON の値で上書きする
const R = require('path').resolve(__dirname, '..') + '/', pw = require('playwright'), { POLICY_SRC, PROFILES } = require(R + 'tools/balance.cjs'), LV = require(R + 'levels.js');
const BOTS = (process.env.BOTS || 'you_s2,you_s3').split(','), cfg = JSON.parse(process.argv[2] || '{}'), N = +(process.argv[3] || 12), ids = (process.argv[4] || LV.map(l => l.id).join(',')).split(',');
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = [];
  for (let i = 0; i < 10; i++) { const p = await b.newPage(); await p.goto('file://' + R + 'index.html?lv=1'); await p.waitForTimeout(300); await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); pages.push(p); }
  const jobs = [], out = {};
  for (const id of ids) for (const n of BOTS) for (let s = 0; s < N; s++) jobs.push([id, n, 300 + s]);
  await Promise.all(pages.map(async p => { let j; while ((j = jobs.shift())) { const [id, n, s] = j; const r = await p.evaluate(({ id, n, s, src, prof, cfg }) => {
    const P = window.__proto, li = window.LEVELS.findIndex(l => l.id === id); if (cfg.shipDiff) P.SHIPS.forEach((sh, i) => { if (cfg.shipDiff[i]) sh.diff = cfg.shipDiff[i]; }); P.loadShip(cfg.ship || 0); P.loadLevel(li);
    const L = P.level; if (cfg.even && cfg.even[id]) L.even = cfg.even[id]; if (cfg.bossHp && cfg.bossHp[id]) L.bossHp = cfg.bossHp[id];
    if (cfg.posDiff) for (const o of ['normal', 'reverse']) if (cfg.posDiff[o]) cfg.posDiff[o].forEach((f, i) => { const t = P.POS_DIFF[o][i]; for (const k of Object.keys(t)) delete t[k]; Object.assign(t, f); });
    P.setPos(cfg.pos && cfg.pos[id] !== undefined ? { order: cfg.order || 'normal', pos: cfg.pos[id] } : null);
    P.reset(s); P.setLives(999); const f = (0, eval)(src)(n, prof); let eb = 0, tk = 0;
    for (let i = 0; i < 330 * 60 && P.game.state === 'play'; i++) { const a = f(P.vis(), i); P.setInput(a.x, a.y, 0); P.step(1); if (i % 30 === 0) { eb += P.vis().eb.length; tk++; } }
    P.clearInput(); const g = P.game; return { t: P.cam[2], h: g.hits, hs: g.log.hitSrc.map(q => q[0]), hk: g.log.hitSrc, sc: g.score, eb: eb / tk, b: g.log.boss, d: P.diff };
  }, { id, n, s, src: POLICY_SRC, prof: PROFILES[n], cfg }); (out[id] = out[id] || Object.fromEntries(BOTS.map(b => [b, []])))[n].push(r); } }));
  const av = (a, f) => a.reduce((x, r) => x + f(r), 0) / a.length, se = (a, f) => { const m = av(a, f); return Math.sqrt(a.reduce((x, r) => x + (f(r) - m) ** 2, 0) / (a.length - 1) / a.length); };
  const res = {};
  for (const id of ids) {
    const o = out[id], L = LV.find(l => l.id === id), all = BOTS.flatMap(b => o[b]), secs = L.sections;
    const per = secs.map(s => av(all, r => r.hs.filter(t => t >= s[1] && t < s[2]).length)), bossT = L.bossT;
    const boss = av(all, r => r.hs.filter(t => t >= bossT).length), bs = all.filter(r => r.b), bsec = bs.length ? av(bs, r => r.b[1]) : 0, bdown = bs.filter(r => r.b[0]).length;
    res[id] = { per: Object.fromEntries(BOTS.map(b => [b, av(o[b], r => r.h)])), mean: av(all, r => r.h), se: se(all, r => r.h), boss, eb: av(all, r => r.eb), sc: av(all, r => r.sc), diff: all[0].d };
    console.log(id.padEnd(9), 'mean', res[id].mean.toFixed(2), '±' + res[id].se.toFixed(2), ' ' + BOTS.map(b => b + ' ' + res[id].per[b].toFixed(2)).join(' '), ' 区間', per.map(x => x.toFixed(1)).join(' '), ' ボス中', boss.toFixed(2), ' 弾', res[id].eb.toFixed(1), ' 点', (res[id].sc / 1000).toFixed(0) + 'k', ' ボス', bsec.toFixed(0) + 's', bdown + '/' + all.length, JSON.stringify(res[id].diff));
  }
  require('fs').writeFileSync(R + 'reports/diff-probe-last.json', JSON.stringify({ cfg, N, res, raw: out }));
  await b.close();
})();
