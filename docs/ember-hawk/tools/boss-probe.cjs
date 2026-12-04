// The bosses alone: each level is jumped to just before its boss (warpTo), at its place in the order, and a bot fights it with endless ships.
// Ships lost while the boss is on, seconds to destroy it, how many got away. Values can be tried without changing main.js / levels.js.
// Usage: node docs/ember-hawk/tools/boss-probe.cjs '<JSON>' [seeds 12]
//   JSON: { order: 'normal' | 'reverse', ships: [0, 1, 2], levels: ['farmland', ...], bossDiff: [{ rate, fan, speed } x 7 positions], bossShip: { id: { standard|fast|power: {...} } }, bossHp: { id: k }, shipBoss: [{...} x 3 ships] }
//   The bot is BOT (environment, default you_boss). Prints a row per level: each ship's ships lost and seconds, and the mean.
const R = require('path').resolve(__dirname, '..') + '/', pw = require('playwright'), { POLICY_SRC, PROFILES } = require(R + 'tools/balance.cjs');
const cfg = JSON.parse(process.argv[2] || '{}'), N = +(process.argv[3] || 12), BOT = process.env.BOT || 'you_boss', order = cfg.order || 'normal';
const ORDER = ['farmland', 'snow', 'jungle', 'city', 'desert', 'harbour', 'fleet'], seq = order === 'reverse' ? ORDER.slice().reverse() : ORDER;
const ships = cfg.ships || [0, 1, 2], ids = cfg.levels || seq;
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pages = [];
  for (let i = 0; i < 10; i++) { const p = await b.newPage(); await p.goto('file://' + R + 'index.html?lv=1'); await p.waitForTimeout(300); await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); pages.push(p); }
  const jobs = [], out = {};
  for (const id of ids) for (const sh of ships) for (let s = 0; s < N; s++) jobs.push([id, sh, (+process.env.SEED0 || 500) + s]);
  await Promise.all(pages.map(async p => { let j; while ((j = jobs.shift())) { const [id, sh, s] = j; const r = await p.evaluate(({ id, sh, s, src, prof, cfg, order, pos }) => {
    const P = window.__proto, li = window.LEVELS.findIndex(l => l.id === id);
    if (cfg.bossDiff) cfg.bossDiff.forEach((f, i) => { const t = P.BOSS_DIFF[order][i]; for (const k of Object.keys(t)) delete t[k]; Object.assign(t, f); });
    if (cfg.shipBoss) P.SHIPS.forEach((x, i) => { x.bossDiff = cfg.shipBoss[i] || {}; });
    P.loadShip(sh); P.loadLevel(li); const L = P.level;
    if (cfg.bossShip && cfg.bossShip[id]) L.bossShip = cfg.bossShip[id]; if (cfg.bossHp && cfg.bossHp[id]) L.bossHp = cfg.bossHp[id];
    P.setPos({ order, pos }); P.reset(s); P.setLives(999); P.warpTo(L.bossT - 4, true); P.setLives(999);
    const f = (0, eval)(src)('x', prof); let on = null, end = null;
    for (let i = 0; i < 200 * 60 && P.game.state === 'play'; i++) { const a = f(P.vis(), i); P.setInput(a.x, a.y, 0); P.step(1); const B = P.game.boss; if (B && on === null) on = P.cam[2]; if (P.game.log.boss) { end = P.game.log.boss; break; } }
    P.clearInput(); const t0 = L.bossT; return { h: P.game.log.hitSrc.filter(q => q[0] >= t0).length, b: end, diff: Object.assign({}, P.diff) };
  }, { id, sh, s, src: POLICY_SRC, prof: PROFILES[BOT], cfg, order, pos: seq.indexOf(id) }); ((out[id] = out[id] || {})[sh] = out[id][sh] || []).push(r); } }));
  const av = (a, f) => a.reduce((x, r) => x + f(r), 0) / a.length, res = {};
  for (const id of ids) {
    const row = ships.map(sh => { const a = out[id][sh], down = a.filter(r => r.b && r.b[0]); return { lost: av(a, r => r.h), secs: down.length ? av(down, r => r.b[1]) : null, away: a.length - down.length }; });
    res[id] = { mean: av(row, r => r.lost), row };
    console.log(id.padEnd(9), 'pos', seq.indexOf(id) + 1, ' mean', res[id].mean.toFixed(2), ' ', row.map((r, i) => ['HAWK', 'FALCON', 'CONDOR'][ships[i]] + ' ' + r.lost.toFixed(2) + ' (' + (r.secs === null ? '—' : r.secs.toFixed(0)) + 's' + (r.away ? ', away ' + r.away : '') + ')').join('  '));
  }
  require('fs').mkdirSync(R + 'reports', { recursive: true }); require('fs').writeFileSync(R + 'reports/boss-probe-last.json', JSON.stringify({ cfg, N, BOT, res }));
  await b.close();
})();
