// 人の記録（tools/replay-dump.cjs の出力）に、ボットの性質を合わせ込む（閉ループ: 実際に飛ばした結果どうしを比べる）。
// 使い方: node tools/fit-bot.cjs <dump.json> <snapshot-dir> --base base.json --space space.json --n 60 --seeds 3 --out fit.json [--rng 1] [--jobs 6]
//   --part boss: ボス戦だけを比べ、base.boss の中の性質だけを変える（170秒までの動きは変わらない）。--refs: ボス戦の比較に使う、ほかの回の書き出し（平均する）
//   --base: 出発点の性質。--space: { 名前: [最小, 最大, 'int'?] }。--n 0 なら base だけを測る（--eval に [名前, …] で balance.cjs の段も測れる）
// 比べるもの: 1回のプレイの要約（被弾の時期、撃破率、縦位置と、状況ごとの縦位置、弾の近さ、横の動き、倒すまでの時間など）。
// 差は項目ごとの許し幅（SPEC の2番目。人の3回の記録のばらつきから決めた）で割り、2乗を 9 で頭打ちにして平均する（0 が一致）。
const fs = require('fs'), os = require('os'), path = require('path');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const [dumpF, snap] = a;
const SEC = [['intro', 0, 18], ['build', 18, 42], ['peak1', 42, 58], ['rest', 58, 72], ['build2', 72, 100], ['peak2', 100, 122], ['rest2', 122, 134], ['peak3', 134, 170], ['boss', 173, 210]];
// 名前: [許し幅, 重み]
const SPEC = { hitsEarly: [2, 1.5], hitsLate: [3, 1.5], contacts: [1.5, 1], killRate: [0.03, 2], krFighter: [0.04, 1], near24: [0.02, 2], near12: [0.008, 1], y10: [12, 1], y50: [15, 1], y90: [12, 1],
  yEnemy: [18, 1.5], yFan: [18, 1.5], yBehind: [18, 1.5], xSpeed: [10, 1], movX: [0.06, 1], still: [0.06, 1], press: [0.08, 1], idle: [0.08, 0.5], rev: [0.15, 1], ttkFighter: [0.12, 1], ttkBig: [2, 0.7], ttkGround: [0.35, 1], killDist: [10, 1], bossTime: [6, 1], xEdge: [0.05, 1], preFire: [0.05, 1.5], krBehind: [0.08, 0.7], krDive: [0.1, 0.5], hitsPeak3: [2.5, 1] };
// --part boss: ボス戦（出現の 4 秒後から撃破まで）だけを比べる。--space の名前は base.boss の中の性質
const SPEC_BOSS = { b_time: [4, 3], b_hits: [1, 2], b_y10: [12, 1], b_y50: [8, 1.5], b_y90: [10, 1], b_dx50: [6, 1.5], b_dx90: [12, 1], b_gap: [8, 1], b_near24: [0.04, 2], b_near12: [0.015, 1], b_movX: [0.05, 1.5], b_still: [0.06, 1.5], b_edge: [0.03, 1], b_parts: [0.5, 1], b_rev: [0.2, 0.7] };
for (const s of SEC) SPEC['y_' + s[0]] = [25, 0.5];
const SPEC_ALL = SPEC;
const MEASURE = String.raw`(function () { const rows = []; return {
  tick(v, inp) { let fan = 0, near = 1e9; for (const b of v.eb) { const dx = b[0] - v.p[0], dy = b[1] - v.p[1], d = Math.hypot(dx, dy); if (d < near) near = d; if (b[3] > 0 && dy < 0 && dy > -160 && Math.abs(dx) < 90) fan++; }
    const be = v.warn.length > 0 || v.en.some(e => e[8] && e[6] < -5), ahead = v.en.some(e => e[1] < v.p[1]);
    rows.push([v.t, v.p[0], v.p[1], inp[0], inp[1], near, be ? 2 : fan >= 5 ? 1 : fan === 0 && ahead ? 0 : 3, v.en.find(e => e[2] === 'B') || null]); },
  done(g) {
    const q = (a, f) => { if (!a.length) return null; a = a.slice().sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; }, med = a => q(a, 0.5), n = rows.length, y = rows.map(r => r[2]);
    const GRP = k => k === 'b' || k === 'gun' ? 'Big' : k === 't' || k === 'g' || k === 'h' ? 'Ground' : k === 'B' ? 'B' : 'Fighter', ttk = { Big: [], Ground: [], Fighter: [], B: [] };
    for (const k of g.log.kills) { const t = k[k.length - 2]; if (t !== null && ttk[GRP(k[1])]) ttk[GRP(k[1])].push(t); }
    const fe = g.log.enemies.filter(e => GRP(e[0]) === 'Fighter'), kd = g.log.kills.map(k => k[k.length - 1]).filter(x => x !== null && x !== undefined);
    let runs = [], idles = [], d0 = 0, run = 0, idle = 0, last = 0, rev = 0;
    for (const r of rows) { const d = Math.sign(r[3]); if (d === d0) run++; else { if (d0) runs.push(run); d0 = d; run = 1; } if (!d) idle++; else { if (idle) idles.push(idle); idle = 0; } if (d && last && d !== last) rev++; if (d) last = d; }
    const kr = n => { const e = g.log.enemies.filter(e => e[0] === n); return e.length ? e.filter(x => x[1]).length / e.length : null; };
    const o = { preFire: fe.filter(e => e[1] && !e[2]).length / Math.max(1, fe.length), krBehind: kr('behind'), krDive: kr('dive'), hitsPeak3: g.log.hitSrc.filter(h => h[0] >= 134 && h[0] < 174).length, hitsEarly: g.log.hitSrc.filter(h => h[0] < 110).length, hitsLate: g.log.hitSrc.filter(h => h[0] >= 110).length, hits: g.hits, contacts: g.log.contacts.length, score: g.score, killRate: g.kills / g.spawned, krFighter: fe.filter(e => e[1]).length / Math.max(1, fe.length),
      near24: rows.filter(r => r[5] < 24).length / n, near12: rows.filter(r => r[5] < 12).length / n, y10: q(y, 0.1), y50: q(y, 0.5), y90: q(y, 0.9),
      yEnemy: med(rows.filter(r => r[6] === 0 && r[0] < 170).map(r => r[2])), yFan: med(rows.filter(r => r[6] === 1 && r[0] < 170).map(r => r[2])), yBehind: med(rows.filter(r => r[6] === 2 && r[0] < 170).map(r => r[2])),
      xSpeed: rows.reduce((s, r) => s + Math.abs(r[3]), 0) / n * 60, movX: rows.filter(r => r[3]).length / n, still: rows.filter(r => !r[3] && !r[4]).length / n, press: (med(runs) || 0) / 60, idle: (med(idles) || 0) / 60, rev: rev / (n / 60),
      ttkFighter: med(ttk.Fighter), ttkBig: med(ttk.Big), ttkGround: med(ttk.Ground), killDist: med(kd), bossTime: g.bossDone ? g.bossDone - 170 : 45, xEdge: rows.filter(r => r[1] < 26 || r[1] > 214).length / n, boss: g.bossResult };
    for (const [nm, t0, t1] of ${JSON.stringify(SEC)}) o['y_' + nm] = med(rows.filter(r => r[0] >= t0 && r[0] < t1).map(r => r[2]));
    const B = rows.filter(r => r[0] >= 174 && r[0] < o.bossTime + 170), bn = B.length || 1, by = B.map(r => r[2]), bb = B.filter(r => r[7]); let bl = 0, brv = 0; for (const r of B) { const d = Math.sign(r[3]); if (d && bl && d !== bl) brv++; if (d) bl = d; }
    Object.assign(o, { b_time: o.bossTime, b_hits: g.log.hitSrc.filter(h => h[0] >= 174).length, b_y10: q(by, 0.1), b_y50: q(by, 0.5), b_y90: q(by, 0.9), b_dx50: med(bb.map(r => Math.abs(r[7][0] - r[1]))), b_dx90: q(bb.map(r => Math.abs(r[7][0] - r[1])), 0.9), b_gap: med(bb.map(r => r[2] - r[7][1])),
      b_near24: B.filter(r => r[5] < 24).length / bn, b_near12: B.filter(r => r[5] < 12).length / bn, b_movX: B.filter(r => r[3]).length / bn, b_still: B.filter(r => !r[3] && !r[4]).length / bn, b_edge: B.filter(r => r[1] < 26 || r[1] > 214).length / bn, b_parts: g.log.bossParts.length, b_rev: brv / (bn / 60) });
    o.hitT = g.log.hitSrc.map(h => Math.round(h[0])); return o;
  } }; })()`;
const dist = (o, ref, SPEC = SPEC_ALL) => { let s = 0, w = 0; for (const k in SPEC) { if (ref[k] === null || ref[k] === undefined) continue; const z = ((o[k] === null ? 1e9 : o[k]) - ref[k]) / SPEC[k][0]; s += Math.min(9, z * z) * SPEC[k][1]; w += SPEC[k][1]; } return s / w; };
const meanOf = rs => { const o = {}; for (const k of [...Object.keys(SPEC), ...Object.keys(SPEC_BOSS), 'hits', 'score']) { const v = rs.map(r => r[k]).filter(x => x !== null && x !== undefined); o[k] = v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; } return o; };
module.exports = { SPEC, SPEC_BOSS, MEASURE, dist, meanOf };
if (require.main === module) (async () => {
  const d = JSON.parse(fs.readFileSync(dumpF)), jobs = +opt('jobs', 6), nS = +opt('seeds', 3), N = +opt('n', 0);
  const seeds = opt('seedlist') ? opt('seedlist').split(',').map(Number) : [d.seed, 11, 23, 37, 41, 59, 67, 73].slice(0, nS);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fit-bot-'));
  for (const f of ['index.html', 'style.css', 'sfx.js', 'bgm.js', 'levels.js']) if (fs.existsSync(path.join(snap, f))) fs.copyFileSync(path.join(snap, f), path.join(work, f));
  // 音を焼く時間と描画を省く（規則には触れない）
  fs.writeFileSync(path.join(work, 'main.js'), fs.readFileSync(path.join(snap, 'main.js'), 'utf8').replace('window.__proto = {', 'window.__proto = { __tick: inp => tickOnce(inp),').replace("BGM.prebake('era'); bakeAll('era');", ''));
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pages = []; for (let i = 0; i < jobs; i++) { const p = await (await browser.newContext()).newPage(); await p.goto('file://' + path.join(work, 'index.html')); await p.waitForTimeout(500); await p.evaluate(() => { (window.__proto.setPaused ? window.__proto.setPaused(true) : document.getElementById('bPause').click()); window.requestAnimationFrame = () => 0; }); pages.push(p); }
  // 人: 書き出しからではなく、同じ測り方で測る（書き出しの行を流し込む）
  const ref = await pages[0].evaluate(({ src, d }) => { const m = (0, eval)(src); for (const r of d.rows) m.tick(r, r.inp); const k = d.kills; return m.done({ log: { kills: k, enemies: d.enemies, hitSrc: d.hits, contacts: d.contacts, bossParts: d.bossParts }, hits: d.hits.length, score: 0, kills: k.length, spawned: d.enemies.length, bossDone: (d.kills.find(k => k[1] === 'B') || [0])[0], bossResult: 'down' }); }, { src: MEASURE, d });
  // --whole: ほかの回（--refs）も含め、全部の回を --until 秒までで測って平均し、比べる相手にする
  if (opt('whole') !== undefined && opt('refs')) {
    const rs = []; for (const f of [dumpF, ...opt('refs').split(',')]) rs.push(await pages[0].evaluate(({ src, d, u }) => { const m = (0, eval)(src); for (const r of d.rows) if (r.t <= u) m.tick(r, r.inp); const k = d.kills.filter(k => k[0] <= u), h = d.hits.filter(h => h[0] <= u); return m.done({ log: { kills: k, enemies: d.enemies, hitSrc: h, contacts: d.contacts, bossParts: [] }, hits: h.length, score: 0, kills: d.kills.length, spawned: d.enemies.length, bossDone: 0, bossResult: '' }); }, { src: MEASURE, d: JSON.parse(fs.readFileSync(f)), u: +opt('until') }));
    const m = meanOf(rs); for (const k in SPEC) ref[k] = m[k]; ref.hits = m.hits; ref.y_boss = null; ref.bossTime = null; rs.forEach((x, i) => console.log('回', i + 1, '平均から', dist(x, ref).toFixed(3)));
  } else
  // ボス戦は短いので、ほかの回の記録も測って平均する（--refs a.json,b.json）
  if (opt('refs')) { const rs = [ref]; for (const f of opt('refs').split(',')) rs.push(await pages[0].evaluate(({ src, d }) => { const m = (0, eval)(src); for (const r of d.rows) m.tick(r, r.inp); const k = d.kills; return m.done({ log: { kills: k, enemies: d.enemies, hitSrc: d.hits, contacts: d.contacts, bossParts: d.bossParts }, hits: d.hits.length, score: 0, kills: k.length, spawned: d.enemies.length, bossDone: k.find(k => k[1] === 'B')[0], bossResult: 'down' }); }, { src: MEASURE, d: JSON.parse(fs.readFileSync(f)) })); const m = meanOf(rs); for (const k in SPEC_BOSS) ref[k] = m[k]; }
  const until = opt('until') === 'end' ? d.rows.length : opt('until') ? Math.round(+opt('until') * 60) : 1e9; // --until end: 記録の終わった刻みまでだけをボットにも遊ばせる（途中で終わった回と比べるとき）。秒を渡すとそこまで（--whole と併用）
  const runOne = (page, name, prof, seed) => page.evaluate(({ name, prof, seed, pol, src, until, lv }) => {
    const P = window.__proto; if (P.loadLevel && P.level.index !== lv) P.loadLevel(lv); P.reset(seed); P.setLives && P.setLives(999); const f = (0, eval)(pol)(name, prof), m = (0, eval)(src), q = x => Math.round(x * 16) / 16;
    for (let i = 0; i < Math.min(until, (P.levelCap + 1) * 60) && P.game.state !== 'result'; i++) { const v = P.vis(), b = f(v, i), l = Math.hypot(b.x, b.y) || 1, inp = [q(b.x / l * 170 / 60), q(b.y / l * 170 / 60), 0]; m.tick(v, inp); P.__tick(inp); }
    return m.done(P.game);
  }, { name, prof, seed, pol: POLICY_SRC, src: MEASURE, until, lv: d.level || 0 });
  const bossPart = opt('part') === 'boss', SP = bossPart ? SPEC_BOSS : SPEC;
  let busy = pages.slice(); const waiters = [];
  const take = () => busy.length ? Promise.resolve(busy.pop()) : new Promise(r => waiters.push(r)), give = p => { const w = waiters.shift(); if (w) w(p); else busy.push(p); };
  const evalProf = async (name, prof) => { const rs = await Promise.all(seeds.map(async s => { const p = await take(); try { return await runOne(p, name, prof, s); } finally { give(p); } })); const m = meanOf(rs); return { d: dist(m, ref, SP), m, rs }; };
  const show = (nm, r) => bossPart ? console.log(nm.padEnd(8), 'd', r.d.toFixed(3), Object.keys(SPEC_BOSS).map(k => k.slice(2) + ' ' + (+r.m[k]).toFixed(2)).join(' '), r.rs ? '逃がした ' + r.rs.filter(x => x.boss !== 'down').length + '/' + r.rs.length : '') : console.log(nm.padEnd(10), 'd', r.d.toFixed(3), '被弾', r.m.hits.toFixed(1), `(${r.m.hitsEarly.toFixed(1)}/${r.m.hitsLate.toFixed(1)})`, '撃破', r.m.killRate.toFixed(3), '近24', r.m.near24.toFixed(3), 'y', [r.m.y10, r.m.y50, r.m.y90].map(Math.round).join('/'), '状況y', [r.m.yEnemy, r.m.yFan, r.m.yBehind].map(Math.round).join('/'));
  show('人', { d: 0, m: Object.assign({ hits: ref.hits }, ref) });
  const out = { seeds, ref, results: [] };
  for (const n of (opt('eval', '') || '').split(',').filter(Boolean)) { const r = await evalProf(n, PROFILES[n]); show(n, r); out.results.push({ name: n, d: r.d, m: r.m, rs: r.rs }); }
  if (opt('base')) {
    const base = JSON.parse(fs.readFileSync(opt('base'))), space = opt('space') ? JSON.parse(fs.readFileSync(opt('space'))) : {}, keys = Object.keys(space);
    let sn = +opt('rng', 1); const rnd = () => { sn = (sn * 48271) % 2147483647; return sn / 2147483647; }; for (let i = 0; i < 20; i++) rnd();
    const mut = (p0, frac, k) => { const p = bossPart ? Object.assign({}, p0, p0.boss) : p0, o = Object.assign({}, p); for (const key of keys) if (rnd() < frac) { const [lo, hi, ty] = space[key], cur = o[key], g = (rnd() + rnd() + rnd() - 1.5) * k * (hi - lo); let x = k >= 1 ? lo + rnd() * (hi - lo) : cur + g; x = Math.min(hi, Math.max(lo, x)); o[key] = ty === 'int' ? Math.round(x) : +x.toFixed(4); } if (!bossPart) return o; const r = Object.assign({}, p0, { boss: {} }); for (const key of keys) r.boss[key] = o[key]; return r; };
    let pool = [{ p: base, r: await evalProf('base', base) }]; show('base', pool[0].r);
    // 進化的な探索: まず広く、のちに上位の近くを
    let done = 0; const worker = async () => { while (done < N) { const i = done++; const wide = i < N * +opt('wide', 0.35); const par = pool[Math.floor(rnd() * Math.min(pool.length, 5))].p, p = wide ? mut(base, 0.5, 0.5) : mut(par, 0.3, 0.25); const r = await evalProf('x', p); pool.push({ p, r }); pool.sort((x, y) => x.r.d - y.r.d); if (pool.length > 40) pool.pop(); if (pool[0].p === p) show('#' + i, r); } };
    await Promise.all(Array.from({ length: Math.max(1, Math.ceil(jobs / seeds.length) + 1) }, worker));
    const top = pool[0]; show('最良', top.r); out.best = { p: top.p, d: top.r.d, m: top.r.m, rs: top.r.rs };
    for (const k in SP) { const z = (top.r.m[k] - ref[k]) / SP[k][0]; if (ref[k] !== null && Math.abs(z) > 1.2) console.log('  外れ', k.padEnd(11), '人', (+ref[k]).toFixed(3), 'ボット', (+top.r.m[k]).toFixed(3), 'z', z.toFixed(1)); }
  }
  await browser.close(); fs.rmSync(work, { recursive: true, force: true });
  if (opt('out')) fs.writeFileSync(opt('out'), JSON.stringify(out, null, 1));
})();
