// 難しさの土台の検査（META_DESIGN.md §2, §3, §7 step 3）: eFire の印（扇か否か）、3 つの係数とその上限、扇の弾数、出現表の印、位置の記録。
// 係数がすべて 1 のとき STANDARD が前の版と同じことは same-rules が見る。使い方: node docs/ember-hawk/tools/diff-test.cjs
const fs = require('fs'), path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/';
const T = [];
// 静的: eFire は 108 か所、そのうち扇（fan / fanK を通るもの）は 31（真のボスの 7 か所: 扇 4、輪 2、幕 1）。新しく足したら、扇かどうかを決めてここの数を直す
{
  const src = fs.readFileSync(R + 'main.js', 'utf8'), calls = (src.match(/eFire\(/g) || []).length - 1, fans = (src.match(/of fanK?\(|of fanPlain\(/g) || []).length, ones = (src.match(/one\(\), eFire\(/g) || []).length;
  T.push(['eFire の呼び出しは 108、扇の印は 31、単発の狙い撃ちの印は 13（増えたら扇か単発かを決めて数を直す）', calls === 108 && fans === 31 && ones === 13, calls + ' / ' + fans + ' / ' + ones]);
  const L = require(R + 'levels.js'), CAR = { jungle: ['fuel', 'nests'], city: ['lamps'], snow: ['sleds'], desert: ['wells'], harbour: ['dest'], fleet: ['squad'] }, bad = [];
  for (const lv of L) for (const row of lv.script) { const m = row[row.length - 1]; if (m && typeof m === 'object' && !Array.isArray(m)) { if ((CAR[lv.id] || []).includes(row[1])) bad.push(lv.id + ' ' + row[0] + ' ' + row[1]); for (const k of Object.keys(m)) if (!['from', 'only', 'alt'].includes(k)) bad.push(lv.id + ' ' + row[0] + ' ' + k); for (const id of [...(m.only || []), ...Object.keys(m.alt || {})]) if (!['standard', 'fast', 'power'].includes(id)) bad.push(lv.id + ' ' + row[0] + ' ' + id); } }
  T.push(['出現表の印は仕掛けの担い手に付かず、印の名前と機種名が正しい', bad.length === 0, bad.join(', ') || '印 ' + L.reduce((n, lv) => n + lv.script.filter(r => { const m = r[r.length - 1]; return m && typeof m === 'object' && !Array.isArray(m); }).length, 0)]);
}
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errors = [];
  const p = await b.newPage(); p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.goto('file://' + R + 'index.html?lv=1'); await p.waitForTimeout(500);
  const o = await p.evaluate(() => {
    const P = window.__proto, o = {}, PD = P.POS_DIFF, SH = P.SHIPS, near = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
    P.setPaused(true); window.requestAnimationFrame = () => 0;
    const clear = () => { for (const k of ['normal', 'reverse']) PD[k].forEach(f => { for (const x of Object.keys(f)) delete f[x]; }); for (const s of SH) delete s.diff; P.setPos(null); };
    const saved = JSON.stringify(PD), savedEven = window.LEVELS.map(l => l.even);
    o.table = JSON.stringify(P.diff) === JSON.stringify({ speed: 1, rate: 0.55, hp: 1, fan: -1 }); // farmland on its own stands first in the normal order
    clear(); for (const l of window.LEVELS) delete l.even;
    o.ones = JSON.stringify(P.diff) === JSON.stringify({ speed: 1, rate: 1, hp: 1, fan: 0 });
    // 扇: +1 で両端に 1 発ずつ（外側の間隔で）、−1 で外の 2 発を除く（奇数は 1、偶数は 2 まで）
    PD.normal[0].fan = 1; P.setPos({ order: 'normal', pos: 0 });
    o.up = near(P.fanOf([-0.22, 0, 0.22]), [-0.44, -0.22, 0, 0.22, 0.44]) && near(P.fanOf([0]), [-0.2, 0, 0.2]) && near(P.fanOf([-0.1, 0.1]), [-0.3, -0.1, 0.1, 0.3]);
    PD.normal[0].fan = -1; P.setPos({ order: 'normal', pos: 0 });
    o.down = near(P.fanOf([-0.22, 0, 0.22]), [0]) && near(P.fanOf([-0.1, 0.1]), [-0.1, 0.1]) && near(P.fanOf([0]), [0]) && near(P.fanOf([-0.42, -0.14, 0.14, 0.42]), [-0.14, 0.14]);
    // 係数の掛け算と上限: 位置 × 機種 × 面のならし
    clear(); PD.normal[2].rate = 0.6; PD.normal[2].speed = 1.1; PD.normal[2].fan = 1; SH[0].diff = { rate: 0.5, fan: 2 }; P.setPos({ order: 'normal', pos: 2 });
    const d = P.diff; o.product = Math.abs(d.rate - 0.35) < 1e-12 && Math.abs(d.speed - 1.1) < 1e-12 && d.fan === 2 && d.hp === 1; o.productV = d;
    PD.normal[2].rate = 0.8; SH[0].diff = { rate: 0.9 }; P.setPos({ order: 'normal', pos: 2 }); o.product2 = Math.abs(P.diff.rate - 0.72) < 1e-12;
    // 扇を +1 にすると同じ入力で撃つ弾が増え、−1 で減る（農地 60 秒、同じ種）
    const shots = f => { clear(); PD.normal[0].fan = f; P.setPos({ order: 'normal', pos: 0 }); P.reset(3); P.setLives(999); const f0 = P.fired; for (let i = 0; i < 60; i++) { P.setInput(i % 2 ? 1 : -1, 0); P.step(60); } return P.fired - f0; };
    o.shots = [shots(-1), shots(0), shots(1)]; o.shotsOk = o.shots[0] < o.shots[1] && o.shots[1] < o.shots[2];
    // 位置は通し走行で面ごとに変わる: 2 面目で normal[1] の値になる
    clear(); PD.normal[1].rate = 0.7; P.startRun({ seed: 5, ship: 0, order: 'normal', credits: 1 }); const r0 = P.diff.rate;
    P.step(1); P.game.bossDone = P.cam[2]; P.game.bossResult = 'down'; P.step(4 * 60 + 2); o.runPos = r0 === 1 && P.run.pos === 1 && Math.abs(P.diff.rate - 0.7) < 1e-12;
    clear(); PD.reverse[0].rate = 0.6; P.startRun({ seed: 5, ship: 0, order: 'reverse', credits: 1 }); o.revPos = P.level.id === 'fleet' && Math.abs(P.diff.rate - 0.6) < 1e-12;
    P.reset(1); // 走行をやめて 1 面へ（RUN は reset で消える）
    // 出現表の印: from（その位置から出る）、only（その機種だけ）、alt（機種ごとの引数）
    clear(); P.loadLevel(0); const L0 = P.level.script, n0 = P.script.length, keep = L0.slice();
    L0.push([1.11, 'fighters', 3, 'v', 0, { from: 3 }], [1.22, 'fighters', 3, 'v', 0, { only: ['power'] }], [1.33, 'fighters', 3, 'v', 0, { alt: { fast: [1, 'line'] } }]);
    const has = t => P.script.includes(t);
    P.setPos({ order: 'normal', pos: 0 }); P.loadShip(0); const a = [has(1.11), has(1.22), has(1.33)];
    P.setPos({ order: 'normal', pos: 2 }); P.loadShip(2); const c = [has(1.11), has(1.22), has(1.33)];
    o.marks = JSON.stringify(a) === '[false,false,true]' && JSON.stringify(c) === '[true,true,true]';
    // alt: 高速機では 1 機の line になる（1.33 秒に出る数）
    const count = ship => { P.loadShip(ship); P.setPos({ order: 'normal', pos: 0 }); P.reset(2); P.setLives(999); P.setInput(0, 0); P.step(Math.round(1.2 * 60)); const s0 = P.game.spawned; P.step(10); return P.game.spawned - s0; };
    o.alt = [count(0), count(1)]; o.altOk = o.alt[0] > o.alt[1];
    L0.length = 0; L0.push(...keep); P.loadShip(0); clear(); P.loadLevel(0);
    // 1 面だけの記録に位置が残り、その位置で再生される
    P.setPos({ order: 'reverse', pos: 4 }); o.seedPos = JSON.stringify(P.runSeed(7));
    clear(); PD.reverse[4].rate = 0.6; P.setPos({ order: 'reverse', pos: 4 }); P.reset(7); const ins = []; for (let t = 0; t < 1200; t++) { const i = [(t >> 5) % 2 ? 1 : -1, 0, 0]; ins.push([t, i]); P.replayTick(i); } const h = P.rulesHash(), sd = P.runSeed(7);
    P.setPos(null); const rr = P.replayRun({ seed: sd, ticks: 1200, inputs: ins, hashes: [], end: { hash: h } });
    const hNo = (() => { P.setPos(null); P.reset(7); for (const [, i] of ins) P.replayTick(i); return P.rulesHash(); })();
    o.replayPos = rr.mismatch === null && hNo !== h; o.replayV = [rr.mismatch, h, hNo];
    clear(); const sv = JSON.parse(saved); for (const k of ['normal', 'reverse']) sv[k].forEach((f, i) => Object.assign(PD[k][i], f)); window.LEVELS.forEach((l, i) => { if (savedEven[i]) l.even = savedEven[i]; });
    return o;
  });
  T.push(['1 面だけの農地は通常の順の 1 番目の値（間隔 0.55、扇 −1）', o.table]);
  T.push(['係数がすべて 1 なら DIFF は今までどおり（1, 1, 1, 扇 0）', o.ones]);
  T.push(['扇 +1: 両端に 1 発ずつ外側の間隔で（1 発なら 3 発に）', o.up]);
  T.push(['扇 −1: 外の 2 発を除く（奇数は 1、偶数は 2 まで）', o.down]);
  T.push(['位置 × 機種 × 面のならしを掛け、レバーごとの上限で止める（間隔 0.6×0.5→0.35、扇 1+2→2）', o.product && o.product2, JSON.stringify(o.productV)]);
  T.push(['扇の段で撃つ弾の数が変わる（農地 60 秒、−1 / 0 / +1）', o.shotsOk, o.shots.join(' / ')]);
  T.push(['通し走行では面ごとに位置の値になる（2 面目、REVERSE の 1 面目）', o.runPos && o.revPos]);
  T.push(['出現表の印 from / only / alt が位置と機種で選ぶ', o.marks && o.altOk, JSON.stringify(o.alt)]);
  T.push(['1 面だけの記録に位置と順が残り、その位置で再生が一致する', o.seedPos === '{"seed":7,"side":16,"pos":4,"order":"reverse"}' && o.replayPos, o.seedPos + ' ' + JSON.stringify(o.replayV)]);
  // 機種ごとの撃ち方: 同じ場面で、扇と単発の撃ち方が機種で変わる
  const sh = await p.evaluate(() => {
    const P = window.__proto, o = {};
    const scene = ship => { P.loadShip(ship); P.loadLevel(0); P.reset(4); P.setLives(999); const cs = {}; let n = 0, fired = 0, pairs = 0; for (let i = 0; i < 60 * 70; i++) { P.setInput(Math.sin(i / 50), 0, 0); const f0 = P.fired; P.step(1); fired += P.fired - f0; const nw = P.bulletsRaw.filter(b => !b.seen); for (const b of nw) { b.seen = 1; cs[b.c] = (cs[b.c] || 0) + 1; n++; } for (const a of nw) for (const b of nw) { const ra = Math.hypot(b.vx, b.vy) / Math.hypot(a.vx, a.vy); if (a !== b && a.src === b.src && Math.abs(Math.atan2(a.vy, a.vx) - Math.atan2(b.vy, b.vx)) < 1e-6 && Math.abs(ra - 0.7) < 1e-6) pairs++; } } return { cs, n, fired, pairs }; };
    o.std = scene(0); o.fast = scene(1); o.power = scene(2); P.loadShip(0); P.loadLevel(0);
    return o;
  });
  const fs5 = sh.fast.cs[5] || 0, fs6 = sh.fast.cs[6] || 0;
  T.push(['STANDARD には速い弾（c5）も先回り撃ち（c6）もない', !sh.std.cs[5] && !sh.std.cs[6], JSON.stringify(sh.std.cs)]);
  T.push(['高速機: 扇は速い弾になり、先回り撃ちはない（81-diff で廃止）', fs5 > 10 && !fs6, JSON.stringify(sh.fast.cs)]);
  T.push(['強力機: 単発が同じ線上の速さの違う 2 発になる（0.7 倍の 2 発目）。STANDARD にはない', !sh.power.cs[5] && !sh.power.cs[6] && sh.power.pairs > 20 && sh.std.pairs === 0, sh.power.pairs + ' / ' + sh.std.pairs]);
  const rv = await p.evaluate(() => { const P = window.__proto, o = {}; P.loadShip(1); P.setPos({ order: 'reverse', pos: 6 }); o.fastRev = P.diff.fan; P.setPos({ order: 'normal', pos: 6 }); o.fastNorm = P.diff.fan; P.loadShip(0); P.setPos({ order: 'reverse', pos: 6 }); o.stdRev = P.diff.fan; P.setPos(null); return o; });
  T.push(['高速機は REVERSE でだけ扇 +1（ほかの機種と順には付かない）', rv.fastRev === 1 && rv.fastNorm === 0 && rv.stdRev === 0, JSON.stringify(rv)]);
  T.push(['ページのエラーなし', errors.length === 0, errors[0]]);
  for (const [n, ok, v] of T) console.log((ok ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' … ' + v : ''));
  console.log(T.filter(t => t[1]).length + ' / ' + T.length); await b.close(); process.exit(T.every(t => t[1]) ? 0 : 1);
})();
