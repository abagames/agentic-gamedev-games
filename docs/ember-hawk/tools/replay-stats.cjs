// 人のプレイ記録と検証用ボットを、同じ版・同じ種で並べて、プレイの中身を比べる。
//
// 遊んだ版（スナップショット）には手を入れず、読み取り口だけを足した「分析用の写し」を一時フォルダに作る。
// 写しで全プレイのハッシュが一致することを先に確かめてから（規則が変わっていない保証）、刻みごとに測る。
//
// 使い方: node tools/replay-stats.cjs <review.zip> <snapshot-dir> [--policies human,precise] [--profiles path.json] [--until 秒] [--json out.json]
//   --until: 面の開始からその秒までだけを比べる（例: 170 でボスの前まで）。
//   --profiles: ボットの性質（PROFILES と同じ形）を上書きする JSON。合わせ込みの試行に使う。
//
// 測るもの（1回のプレイごと）:
//   スコア・撃破率・被弾（原因別、接触の数）・最大連鎖・ボスの結果と時間
//   自機の縦位置（平均と分布）、横の移動の速さ、入力が変わる頻度
//   撃破したときの敵との縦の距離（中央値）
//   際どさ: 最も近い敵弾が 12px / 24px 以内にあった時間の割合
const fs = require('fs'), os = require('os'), path = require('path');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs');

function readZip(file) {
  const buf = fs.readFileSync(file), out = {};
  let at = 0;
  while (at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) {
    const size = buf.readUInt32LE(at + 18), nameLen = buf.readUInt16LE(at + 26), extra = buf.readUInt16LE(at + 28);
    const name = buf.slice(at + 30, at + 30 + nameLen).toString('utf8'), start = at + 30 + nameLen + extra;
    out[name] = buf.slice(start, start + size).toString('utf8'); at = start + size;
  }
  return out;
}
const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i]; else (opt._ = opt._ || []).push(args[i]);
const [zipFile, snapDir] = opt._ || [];
if (!zipFile || !snapDir) { console.error('usage: node tools/replay-stats.cjs <review.zip> <snapshot-dir> [--policies human,precise] [--profiles p.json] [--json out.json]'); process.exit(2); }
const files = readZip(zipFile), session = JSON.parse(files['session.json']);
const snap = JSON.parse(fs.readFileSync(path.join(snapDir, 'SNAPSHOT.json'), 'utf8'));
if (session.build !== snap.label) { console.error(`記録は ${session.build}、版は ${snap.label}。遊んだ版で測る`); process.exit(1); }
const policies = (opt.policies || 'human,precise').split(',');
const untilTicks = opt.until ? Math.round(+opt.until * 60) : Infinity;
const profiles = Object.assign({}, PROFILES, opt.profiles ? JSON.parse(fs.readFileSync(opt.profiles, 'utf8')) : {});

// the instrumented copy: the same rules, plus a way to drive single ticks and read the player
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-stats-'));
for (const f of ['index.html', 'style.css', 'sfx.js', 'bgm.js', 'levels.js']) if (fs.existsSync(path.join(snapDir, f))) fs.copyFileSync(path.join(snapDir, f), path.join(work, f));
const src = fs.readFileSync(path.join(snapDir, 'main.js'), 'utf8');
if (!src.includes('window.__proto = {')) { console.error('main.js に __proto がない'); process.exit(1); }
fs.writeFileSync(path.join(work, 'main.js'), src.replace('window.__proto = {', 'window.__proto = { __tick: inp => tickOnce(inp), get __player() { return player; }, get __ebullets() { return ebullets; },'));

// per-tick probe, the same for a replayed person and for a bot
const PROBE = String.raw`(function () {
  const P = window.__proto, ys = [], near12 = [0], near24 = [0], st = { n: 0, dxs: 0, changes: 0, last: '', movX: 0, movY: 0, still: 0, dir: 0, run: 0, runs: [], idle: 0, idles: [], lastDir: 0, rev: 0 };
  return {
    tick(inp) {
      const p = P.__player, k = inp.join(',');
      if (k !== st.last) { st.changes++; st.last = k; }
      st.n++; st.dxs += Math.abs(inp[0]);
      // input shape: how long a sideways press lasts, how long the ship stays put sideways, how often it turns back
      const d = (inp[0] > 0) - (inp[0] < 0);
      if (d) st.movX++; if (inp[1]) st.movY++; if (!d && !inp[1]) st.still++;
      if (d === st.dir) st.run++; else { if (st.dir) st.runs.push(st.run); st.dir = d; st.run = 1; }
      if (!d) st.idle++; else { if (st.idle) st.idles.push(st.idle); st.idle = 0; }
      if (d && st.lastDir && d !== st.lastDir) st.rev++; if (d) st.lastDir = d;
      ys.push(p.sy);
      let m = 1e9; for (const b of P.__ebullets) { const d = Math.hypot(b.x - p.sx, b.y - p.sy); if (d < m) m = d; }
      if (m < 12) near12[0]++; if (m < 24) near24[0]++;
    },
    done() {
      const g = P.game, kd = g.log.kills.map(k => k[k.length - 1]).filter(v => v !== null && v !== undefined).sort((a, b) => a - b);
      const sorted = ys.slice().sort((a, b) => a - b), q = f => Math.round(sorted[Math.floor(f * (sorted.length - 1))]);
      // time from first on screen to the kill (median), and kill rate, by group: fighters / bombers and gunships / ground units
      const GRP = k => k === 'b' || k === 'gun' ? 'big' : k === 't' || k === 'g' || k === 'h' ? 'ground' : k === 'B' ? 'boss' : 'fighter';
      const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? +a[Math.floor(a.length / 2)].toFixed(2) : null; };
      const ttk = { fighter: [], big: [], ground: [] }; for (const k of g.log.kills) { const v = k[k.length - 2], gp = GRP(k[1]); if (v !== null && ttk[gp]) ttk[gp].push(v); }
      const seen = { fighter: [0, 0], big: [0, 0], ground: [0, 0] }; for (const e of g.log.enemies) { const gp = GRP(e[0]); if (seen[gp]) { seen[gp][1]++; if (e[1]) seen[gp][0]++; } }
      const kr = gp => seen[gp][1] ? +(seen[gp][0] / seen[gp][1]).toFixed(2) : null;
      const src = {}; for (const h of g.log.hitSrc) { const k = h[1] + (h[2] === 'body' ? '(接触)' : ''); src[k] = (src[k] || 0) + 1; }
      return { ticks: st.n, score: g.score, kills: g.kills, spawned: g.spawned, killRate: +(g.kills / g.spawned).toFixed(3), hits: g.hits, contacts: g.log.contacts.length,
        ttkFighter: med(ttk.fighter), ttkBig: med(ttk.big), ttkGround: med(ttk.ground), krFighter: kr('fighter'), krBig: kr('big'), krGround: kr('ground'),
        maxChain: g.maxChain ?? null, boss: g.bossResult || 'none', bossTime: g.bossDone ? +(g.bossDone - 170).toFixed(1) : null,
        yMean: Math.round(ys.reduce((a, b) => a + b, 0) / ys.length), y10: q(0.1), y50: q(0.5), y90: q(0.9),
        xSpeed: Math.round(st.dxs / st.n * 60), inputChangesPerS: +(st.changes / (st.n / 60)).toFixed(2),
        movX: +(st.movX / st.n).toFixed(3), movY: +(st.movY / st.n).toFixed(3), still: +(st.still / st.n).toFixed(3),
        pressS: (() => { const a = st.runs.slice().sort((x, y) => x - y); return a.length ? +(a[Math.floor(a.length / 2)] / 60).toFixed(2) : null; })(),
        idleS: (() => { const a = st.idles.slice().sort((x, y) => x - y); return a.length ? +(a[Math.floor(a.length / 2)] / 60).toFixed(2) : null; })(),
        revPerS: +(st.rev / (st.n / 60)).toFixed(2),
        killDist50: kd.length ? kd[Math.floor(kd.length / 2)] : null, near12: +(near12[0] / st.n).toFixed(3), near24: +(near24[0] / st.n).toFixed(3), hitSrc: src };
    } };
})()`;

(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.join(work, 'index.html'));
  await page.waitForTimeout(600); await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  const rows = [];
  for (const r of session.runs) {
    const rep = JSON.parse(files[r.replay]);
    if (!rep.ticks || !(rep.hashes || []).length) continue;
    // 1) the instrumented copy must still reproduce every hash
    const check = await page.evaluate(rep => window.__proto.replayRun(rep), rep);
    if (check.mismatch !== null) { console.log(`run ${r.run}: 分析用の写しでずれた（刻み ${check.mismatch}）。使わない`); continue; }
    // 2) the person, tick by tick
    const person = await page.evaluate(({ rep, probe, until }) => {
      const P = window.__proto, s0 = rep.seed, sd = s0 && typeof s0 === 'object' ? s0.seed : s0, warp = s0 && typeof s0 === 'object' ? s0.warp : 0;
      if (warp) return null; // runs started from the progress bar are left out of the comparison
      if (P.loadLevel) P.loadLevel(s0 && s0.level || 0); P.reset(sd); const pr = eval(probe); let k = 0, cur = [0, 0, 0];
      for (let t = 0; t < Math.min(rep.ticks, until); t++) {
        while (k < rep.inputs.length && rep.inputs[k][0] <= t) cur = rep.inputs[k++][1]; P.__tick(cur); pr.tick(cur);
      }
      return Object.assign(pr.done(), { hash: P.rulesHash() });
    }, { rep, probe: PROBE, until: untilTicks === Infinity ? 1e9 : untilTicks });
    if (!person) { console.log(`run ${r.run}: 進捗バーから始めた回なので比較から外す`); continue; }
    const seed = typeof rep.seed === 'object' ? rep.seed.seed : rep.seed;
    const row = { run: r.run, seed, summary: r.summary, person, bots: {} };
    // 3) the bots on the same seed, for as long as the level runs
    for (const name of policies) {
      const prof = profiles[name] || {};
      row.bots[name] = await page.evaluate(({ seed, name, prof, src, probe, until }) => {
        const P = window.__proto; P.reset(seed); P.setLives && P.setLives(999); const pol = (0, eval)(src)(name, prof), pr = eval(probe);
        for (let i = 0; i < Math.min((P.levelCap + 1) * 60, until) && P.game.state !== 'result'; i++) {
          const a = pol(P.vis(), i), l = Math.hypot(a.x, a.y) || 1, sp = 170 / 60, q = v => Math.round(v * 16) / 16;
          const inp = [q(a.x / l * sp), q(a.y / l * sp), a.bomb ? 1 : 0];
          P.__tick(inp); pr.tick(inp);
        }
        return pr.done();
      }, { seed, name, prof, src: POLICY_SRC, probe: PROBE, until: untilTicks === Infinity ? 1e9 : untilTicks });
    }
    rows.push(row);
  }
  await browser.close();
  fs.rmSync(work, { recursive: true, force: true });
  const keys = [['score', 'スコア'], ['killRate', '撃破率'], ['hits', '被弾'], ['contacts', 'うち接触'], ['maxChain', '最大連鎖'], ['boss', 'ボス'], ['bossTime', 'ボス撃破までの秒'],
    ['yMean', '縦位置の平均(px)'], ['y10', '縦位置 10%点'], ['y50', '縦位置 中央'], ['y90', '縦位置 90%点'], ['xSpeed', '横の移動 px/秒'], ['inputChangesPerS', '入力変化/秒'],
    ['movX', '横に動いている時間割合'], ['movY', '縦に動いている時間割合'], ['still', '完全に止まっている割合'],
    ['pressS', '横の押し続け 中央(秒)'], ['idleS', '横に止まる長さ 中央(秒)'], ['revPerS', '左右の切り返し/秒'],
    ['krFighter', '撃破率 戦闘機'], ['krBig', '撃破率 爆撃機・ガンシップ'], ['krGround', '撃破率 地上'],
    ['ttkFighter', '画面に入って倒すまで 戦闘機(秒)'], ['ttkBig', '同 爆撃機・ガンシップ(秒)'], ['ttkGround', '同 地上(秒)'],
    ['killDist50', '撃破時の縦距離 中央(px)'], ['near12', '敵弾12px以内の時間割合'], ['near24', '敵弾24px以内の時間割合']];
  for (const row of rows) {
    console.log(`\nrun ${row.run}（種 ${row.seed}）  ${row.summary}`);
    const cols = ['人', ...policies];
    console.log('  ' + '項目'.padEnd(22, '　') + cols.map(c => c.padStart(10)).join(''));
    for (const [k, label] of keys) console.log('  ' + label.padEnd(22, '　') + [row.person, ...policies.map(p => row.bots[p])].map(v => String(v[k]).padStart(10)).join(''));
    console.log('  被弾の原因: 人 ' + JSON.stringify(row.person.hitSrc));
    for (const p of policies) console.log(`              ${p} ` + JSON.stringify(row.bots[p].hitSrc));
  }
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  if (opt.json) { fs.mkdirSync(path.dirname(path.resolve(opt.json)), { recursive: true }); fs.writeFileSync(opt.json, JSON.stringify({ build: snap.label, profiles, rows }, null, 1)); console.log(`\n書き出し: ${opt.json}`); }
})();
