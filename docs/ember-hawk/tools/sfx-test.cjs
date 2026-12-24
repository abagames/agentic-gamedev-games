// 効果音の検証（SOUND_DESIGN.md 6章）。3部に分けて確かめる。
//   A. 音のキット（Node で sfx.js を直接鳴らして測る）: 一覧がそろう / 長さの上限 / 出力の大きさ / 大・中・小の順 / ショットが小さい /
//      時代の質感で約4kHzより上が切れる / 被弾が爆発と違う音域 / ボスの撃破が連鎖と別の音 / 変化が別の音 / 同じ種なら同じ音 /
//      規則の乱数を使っていない / 同時発音の規則（8音、優先度で割り込む、間引き）
//   B. ゲームの中（ヘッドレス Chromium、音は出さずに鳴らした名前の記録を見る）: 自動操縦で第1面を通し、山場3とボス戦の同時発音を数える。
//      通しで起きなかった出来事は、その場面を作って起こし、その名前の音が1回鳴ることを確かめる。音を有効にしても素材が焼けてエラーが出ない
//   C. 規則が変わっていない: 51-bonus2 と同じ入力で進め、状態のハッシュが最後まで一致する
// 使い方: NODE_PATH=... node tools/sfx-test.cjs [--wav]   （--wav で reports/sfx/ に全部の音を WAV で書き出す）
// 結果: reports/sfx-test.json と標準出力
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const K = require(path.join(root, 'sfx.js'));
const SR = K.SYN, MASTER = K.MASTER;
const checks = [], info = {};
const check = (name, ok, val) => { checks.push([name, !!ok, val]); };

/* ---------- A. キット ---------- */
const EVENTS = ['explodeSmall', 'explodeMedium', 'dyingPop', 'explodeLarge', 'bossPart', 'bossChain', 'bossRumble', 'bossKill', 'chunkLand', 'splash', 'shot', 'shotHit', 'enemyFire',
  'playerDown', 'extend', 'warnBehind', 'warnNext', 'heavyShot', 'bossAppear', 'titleHit', 'start',
  'ringFire', 'burstFire', 'missileFire', 'shotFast', 'shotPower', 'shotBlock', 'shotCrit', 'uiMove', 'uiOk', 'uiBack'];
const SMALL = ['shot', 'shotFast', 'shotPower', 'shotHit', 'shotBlock', 'shotCrit']; // 連射で鳴り続ける音
const SCREEN_EVENTS = ['titleHit', 'start', 'uiMove', 'uiOk', 'uiBack']; // the title's (tools/screens-test.cjs checks that they sound); not in play
const CAP = { shot: 0.12, shotFast: 0.12, shotPower: 0.12, shotHit: 0.1, shotBlock: 0.1, shotCrit: 0.1, explodeLarge: 2.4, bossPart: 2.4, bossRumble: 2.8, bossKill: 4.5, bossAppear: 3.2, titleHit: 2.6 }; // そのほかの効果音は 1.4 秒、音型（jingle）は 1.6 秒まで
const capOf = n => CAP[n] || (K.PROG[n].kind === 'jingle' ? 1.6 : 1.4);
function hpEnergy(x, fc) { // fc より上の成分の割合（2段の高域通過）
  let a1 = 0, b1 = 0, a2 = 0, b2 = 0, eh = 0, et = 0;
  const run = (x, s) => { const g = Math.tan(Math.PI * fc / SR), k = 1.414, A1 = 1 / (1 + g * (g + k)), A2 = g * A1, A3 = g * A2; const v3 = x - s[1], v1 = A1 * s[0] + A2 * v3, v2 = s[1] + A2 * s[0] + A3 * v3; s[0] = 2 * v1 - s[0]; s[1] = 2 * v2 - s[1]; return x - k * v1 - v2; };
  const s1 = [0, 0], s2 = [0, 0];
  for (const v of x) { const h = run(run(v, s1), s2); eh += h * h; et += v * v; }
  return eh / et;
}
function lpEnergy(x, fc) { // fc より下の成分の割合
  return 1 - hpEnergy(x, fc);
}
function measure(n, era) {
  const p = K.PROG[n], x = K.bake(n, 0, era), g = p.gain * MASTER;
  let pk = 0, ex = 0, st = 0, acc = 0; const w = Math.floor(0.05 * SR);
  for (let i = 0; i < x.length; i++) { pk = Math.max(pk, Math.abs(x[i])); ex += x[i] * x[i]; acc += x[i] * x[i]; if (i >= w) acc -= x[i - w] * x[i - w]; if (i >= w - 1) st = Math.max(st, Math.sqrt(acc / w)); }
  return { len: x.length / SR, peak: pk * g, loud: st * g, exposure: ex / SR * g * g, hi: hpEnergy(x, 4200), mid: hpEnergy(x, 700), low: lpEnergy(x, 150) };
}
const M = {}, MR = {};
for (const n of K.names()) { M[n] = measure(n, true); MR[n] = measure(n, false); }
info.kit = Object.fromEntries(Object.entries(M).map(([n, m]) => [n, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, +v.toFixed(4)]))]));
const missing = EVENTS.filter(n => !K.PROG[n]);
check('A1 3章の出来事とタイトルにすべて音がある（31種）', missing.length === 0 && EVENTS.length === 31 && K.names().length === 31, missing);
const long = K.names().filter(n => M[n].len > capOf(n) + 1e-6).map(n => `${n} ${M[n].len.toFixed(2)}s`);
check('A2 長さが上限以内（効果音 1.4秒、ショット 0.12秒、撃ち込み 0.1秒、大爆発 2.4秒、轟き 2.8秒、ボス撃破 4.5秒、音型 1.6秒）', long.length === 0, long);
const loudest = Math.max(...K.names().map(n => M[n].peak)), quiet = K.names().filter(n => !SMALL.includes(n) && M[n].peak < 0.09);
check('A3 出力の大きさ: 一番大きい音が 0.5〜0.65（06 で全体を下げた）、ショットと撃ち込み以外で小さすぎる音（ピーク 0.09 未満）がない', loudest >= 0.5 && loudest <= 0.65 && quiet.length === 0, { loudest: +loudest.toFixed(2), quiet });
const ord = ['explodeSmall', 'explodeMedium', 'explodeLarge', 'bossKill'];
const ordOk = k => ord.every((n, i) => i === 0 || M[n][k] > M[ord[i - 1]][k]);
check('A4 爆発の小 < 中 < 大 < ボス撃破（音の量と低音の割合の両方）', ordOk('exposure') && ordOk('low'), ord.map(n => [n, +M[n].exposure.toFixed(4), +M[n].low.toFixed(2)]));
check('A5 ショットと撃ち込みは小さい（ピーク 0.1 以下、音の量は小爆発の 1/20 以下。機体ごとのショットと、効かない・残りわずかの撃ち込みも）', SMALL.every(n => M[n].peak <= 0.1 && M[n].exposure <= M.explodeSmall.exposure / 20), SMALL.map(n => [n, +M[n].peak.toFixed(3), +(M[n].exposure / M.explodeSmall.exposure).toFixed(3)]));
check('A5b 中型機の連鎖爆発の1発は中爆発より小さく短い（音の量が 1/3 以下）', M.dyingPop.exposure <= M.explodeMedium.exposure / 3 && M.dyingPop.len < M.explodeMedium.len, [+M.dyingPop.exposure.toFixed(4), +M.explodeMedium.exposure.toFixed(4)]);
const hiEra = Math.max(...K.names().map(n => M[n].hi)), hiRaw = Math.max(...K.names().map(n => MR[n].hi));
check('A6 時代の質感: 4.2kHz より上の成分がどの音でも 1% 未満（素のままでは多い）', hiEra < 0.01 && hiRaw > 0.05, { era: +hiEra.toFixed(4), raw: +hiRaw.toFixed(3) });
const boomMid = Math.max(...['explodeSmall', 'explodeMedium', 'explodeLarge', 'bossChain', 'bossKill'].map(n => M[n].mid));
check('A7 自機の破壊の音は爆発より高い音域（700Hz より上の割合が爆発のどれよりも大きい）', M.playerDown.mid > boomMid, [+M.playerDown.mid.toFixed(2), +boomMid.toFixed(2)]);
check('A8 自機の破壊は山場でも聞こえる大きさ（短い区間の大きさが大爆発の 0.8 倍以上）', M.playerDown.loud >= M.explodeLarge.loud * 0.8, [+M.playerDown.loud.toFixed(3), +M.explodeLarge.loud.toFixed(3)]);
check('A9 ボスの撃破は連鎖の1発と別の音（2倍以上長く、低音の割合が大きい）', M.bossKill.len >= 2 * M.bossChain.len && M.bossKill.low > M.bossChain.low, [M.bossKill.len, +M.bossKill.low.toFixed(2), M.bossChain.len, +M.bossChain.low.toFixed(2)]);
const same = [];
for (const n of K.names()) { const p = K.PROG[n]; if (p.vars < 2) continue; const a = K.bake(n, 0, true), b = K.bake(n, 1, true); let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); if (d / a.length < 1e-3) same.push(n); }
check('A10 変化が別の音になっている', same.length === 0, same);
{ // 発射の4種と撃ち込みの3種は、聞き分けられる音域の違いがある（音の重心 = 零交差の数で比べる）
  const zc = n => { const x = K.bake(n, 0, true); let z = 0; for (let i = 1; i < x.length; i++) if (x[i - 1] * x[i] < 0) z++; return z / 2 / (x.length / SR); };
  const diff = (a, b) => Math.max(zc(a), zc(b)) / Math.min(zc(a), zc(b));
  const rows = [['shot', 'shotFast'], ['shot', 'shotPower'], ['shotHit', 'shotBlock'], ['shotHit', 'shotCrit'], ['enemyFire', 'ringFire'], ['enemyFire', 'burstFire'], ['enemyFire', 'missileFire']].map(([a, b]) => [a, b, +diff(a, b).toFixed(2)]);
  check('A14 機体ごとのショット、撃ち込みの種類、発射の種類は、もとの音と音域が違う（零交差で 1.2 倍以上）', rows.every(r => r[2] >= 1.2), rows); }
{ const a = K.bake('explodeLarge', 2, true), b = K.bake('explodeLarge', 2, true); check('A11 同じ種なら同じ音（検証を繰り返せる）', a.every((v, i) => v === b[i])); }
{ const src = fs.readFileSync(path.join(root, 'sfx.js'), 'utf8'), main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
  const code = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const sec = code(main.slice(main.indexOf('/* ---------- sound ----------'), main.indexOf('/* ---------- models ----------')));
  const bad = (main.match(/sfx\([^;]*?\b(R|rnd)\(/g) || []);
  check('A12 効果音は規則の乱数を使わない（sfx.js、main.js の音の節、sfx( の引数に rnd / R がない）', !/\brnd\(/.test(code(src)) && !/\b(rnd|R)\(/.test(sec) && bad.length === 0, bad); }
{ // 同時発音の規則
  const mx = new K.Mixer(); let t = 0;
  for (let i = 0; i < 30; i++) { mx.emit(['explodeSmall', 'explodeMedium', 'shot', 'enemyFire', 'splash', 'chunkLand'][i % 6], t, {}); t += 0.013; }
  const v8 = mx.stats.maxVoices;
  const r1 = mx.emit('playerDown', t, {}), r2 = mx.emit('explodeLarge', t + 0.001, {});
  for (let i = 0; i < 8; i++) mx.emit('bossChain', t + 0.002 + i * 0.001, {});
  const gated = mx.stats.gated > 0;
  const mx2 = new K.Mixer(); for (const n of ['bossKill', 'playerDown', 'extend', 'warnBehind', 'bossAppear', 'warnNext', 'bossPart', 'bossRumble']) mx2.emit(n, 0, {});
  const r3 = mx2.emit('shot', 0.01, {});
  check('A13 同時発音: 8音を超えない / 満杯でも被弾と大爆発は低い音を止めて鳴る / 同じ音は間引かれる / 高い音で満杯なら低い音は鳴らない',
    v8 <= 8 && mx.stats.maxVoices <= 8 && r1 === 'steal' && r2 === 'steal' && gated && r3 === 'dropped', { v8, r1, r2, r3 });
}
if (process.argv.includes('--wav')) {
  const dir = path.join(root, 'reports', 'sfx'); fs.mkdirSync(dir, { recursive: true });
  const wav = (file, x, g) => { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), 44 + i * 2); fs.writeFileSync(file, b); };
  for (const n of K.names()) for (const era of [true, false]) wav(path.join(dir, `${n}-${era ? 'era' : 'raw'}.wav`), K.bake(n, 0, era), K.PROG[n].gain * MASTER);
  console.log('WAV: ' + dir);
}

/* ---------- B, C. ゲームの中 ---------- */
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];
const SECTIONS = [['山場3', 134, 170], ['ボス', 170, 240]]; // この2区間だけを数える
(async () => {
  const browser = await pw.chromium.launch({ args: ARGS });
  const errors = [];
  const open = async (file) => {
    const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/fonts\.g|Failed to load resource/.test(m.text())) errors.push(m.type() + ': ' + m.text()); });
    await page.goto('file://' + file); await page.waitForTimeout(600); await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
    return page;
  };
  const page = await open(path.join(root, 'index.html') + '?flat=1'); // the level as made: B9 and C1 look at rows and rules that the position's marks and factors change
  // B1: 自動操縦で通す（3つの種）
  const runs = [];
  for (const seed of [11, 23, 37]) {
    const r = await page.evaluate(seed => {
      const P = window.__proto; P.reset(seed); P.setLives && P.setLives(999);
      for (let i = 0; i < 260 && P.game.state !== 'result'; i++) P.step(60);
      P.step(30);
      return { log: P.sfx.log.slice(), stats: JSON.parse(JSON.stringify(P.sfx.stats)), boss: P.game.bossResult };
    }, seed);
    runs.push({ seed, ...r });
  }
  const seen = new Set(); for (const r of runs) for (const e of r.log) seen.add(e[1]);
  const per = runs.map(r => {
    const o = { seed: r.seed, boss: r.boss, maxVoices: r.stats.maxVoices, played: r.stats.played, gated: r.stats.gated, dropped: r.stats.dropped, stolen: r.stats.stolen };
    for (const [lab, a, b] of SECTIONS) {
      const L = r.log.filter(e => e[0] >= a && e[0] < b);
      o[lab] = { emitted: L.length, maxVoices: Math.max(0, ...L.map(e => e[3])), dropped: L.filter(e => e[2] === 'dropped').length,
        droppedHigh: L.filter(e => e[2] === 'dropped' && K.PROG[e[1]].prio <= 2).length, perSec: +(L.filter(e => e[2] !== 'gated').length / (b - a)).toFixed(1) };
    }
    o.byName = r.stats.playedByName; return o;
  });
  info.autopilot = per;
  check('B1 山場3とボス戦で同時発音が 8 を超えない', per.every(o => o.山場3.maxVoices <= 8 && o.ボス.maxVoices <= 8 && o.maxVoices <= 8), per.map(o => [o.seed, o.山場3.maxVoices, o.ボス.maxVoices]));
  check('B2 山場3とボス戦で優先度1〜2の音が同時発音のために捨てられていない', per.every(o => o.山場3.droppedHigh === 0 && o.ボス.droppedHigh === 0), per.map(o => [o.seed, o.山場3.droppedHigh, o.ボス.droppedHigh]));
  // B3: 場面を作って起こす。その刻みで、その名前の音がちょうど1回鳴る
  const forced = await page.evaluate(() => {
    const P = window.__proto, out = {};
    const count = (name, fn) => { const n0 = P.sfx.log.length; fn(); const L = P.sfx.log.slice(n0); out[name] = L.filter(e => e[1] === name).length; return L; };
    const find = pred => P.enemies.find(e => !e.dead && e.state === 0 && pred(e));
    const until = (pred, max = 3000) => { for (let i = 0; i < max && !pred(); i++) P.step(1); return pred(); };
    P.reset(11); P.setLives && P.setLives(999); P.setInput(0, 0);
    count('shot', () => P.step(1));
    P.step(10);
    count('playerDown', () => P.hitPlayer('bullet'));
    P.step(70);
    count('extend', () => P.score.add(P.score.EXTENDS[0]));
    until(() => find(e => e.type === 'f'));
    count('explodeSmall', () => P.kill(find(e => e.type === 'f')));
    P.warpTo(30);
    until(() => find(e => e.type === 't' && e.kind === 't'));
    count('explodeMedium', () => P.kill(find(e => e.type === 't' && e.kind === 't')));
    P.warpTo(46);
    until(() => find(e => e.type === 'b' && e.scr && e.scr[1] > 20));
    const b = find(e => e.type === 'b');
    { const n0 = P.sfx.log.length; P.kill(b); until(() => b.dead, 120); const L = P.sfx.log.slice(n0); out.explodeLarge = L.filter(e => e[1] === 'explodeLarge').length; out.bomberPops = L.filter(e => e[1] === 'dyingPop').length; }
    { const n0 = P.sfx.log.length; P.step(240); const L = P.sfx.log.slice(n0); out.chunkLandAfterBomber = L.filter(e => e[1] === 'chunkLand' || e[1] === 'splash').length; }
    P.warpTo(172);
    until(() => P.game.boss && P.game.boss.scr && P.game.boss.scr[1] > 20);
    const B = P.game.boss;
    count('bossPart', () => P.breakPart(B, 5));
    { const n0 = P.sfx.log.length; P.kill(B); out.bossRumble = P.sfx.log.slice(n0).filter(e => e[1] === 'bossRumble').length; until(() => B.dead, 400); const L = P.sfx.log.slice(n0);
      out.bossChain = L.filter(e => e[1] === 'bossChain' && e[2] !== 'gated').length; out.bossKill = L.filter(e => e[1] === 'bossKill').length; }
    { const n0 = P.sfx.log.length; until(() => P.game.state === 'result', 600); P.step(2); const L = P.sfx.log.slice(n0); out.resultSoundsDown = L.filter(e => /^jingle/.test(e[1])).length; }
    P.warpTo(214);
    { const n0 = P.sfx.log.length; until(() => P.game.state === 'result', 2000); P.step(2); const L = P.sfx.log.slice(n0); out.resultSoundsFled = L.filter(e => /^jingle/.test(e[1])).length; out.bossResult = P.game.bossResult; }
    { P.warpTo(150); const n0 = P.sfx.log.length; P.warpTo(171); out.warpSilent = P.sfx.log.length - n0; }
    { // 後方からの敵（80秒に6機）: ▲は来る順に1つずつ出る。音は1機目が2回の警告、2機目以降は1回ずつ
      P.warpTo(79); const n0 = P.sfx.log.length; let maxW = 0, shown = 0, prev = 0, order = true, lastX = null; const xs = [];
      for (let i = 0; i < 60 * 4; i++) { P.step(1); const w = P.vis().warn; maxW = Math.max(maxW, w.length); if (w.length > prev) xs.push(w[w.length - 1][0]); prev = w.length; }
      const L = P.sfx.log.slice(n0); out.warnFirst = L.filter(e => e[1] === 'warnBehind').length; out.warnNextN = L.filter(e => e[1] === 'warnNext').length; out.warnMaxShown = maxW; out.warnAppeared = xs.length;
    }
    P.clearInput();
    { P.loadLevel(2); P.reset(5); P.setLives(999); P.setInput(0, 0); const n0 = P.sfx.log.length; for (let i = 0; i < 2400 && !P.game.log.found.length; i++) P.step(1); P.step(90); out.heavyShot = P.sfx.log.slice(-600).filter(e => e[1] === 'heavyShot').length; P.clearInput(); P.loadLevel(0); P.reset(5); } // 探照灯につかまる（3番目の面）
    return out;
  });
  info.forced = forced;
  const once = ['shot', 'playerDown', 'extend', 'explodeSmall', 'explodeMedium', 'explodeLarge', 'bossPart', 'bossRumble', 'bossKill'];
  check('B3 場面を作って起こすと、その名前の音がちょうど1回鳴る（ショット、被弾2種、爆発の小中大、部位破壊、轟き、撃破）。結果画面ではジングルを鳴らさない（作者の判断）',
    once.every(n => forced[n] === 1) && forced.resultSoundsDown === 0 && forced.resultSoundsFled === 0 && forced.bossResult !== 'down', once.filter(n => forced[n] !== 1).map(n => [n, forced[n]]));
  check('B4 爆撃機とボスの連鎖爆発で連打の音が鳴り、ボスの連鎖は間引かれて 15〜40 発', forced.bomberPops >= 3 && forced.bossChain >= 15 && forced.bossChain <= 40, [forced.bomberPops, forced.bossChain]);
  check('B9 後方からの敵の▲は来る順に1つずつ出て（同時に2つまで）、音は1機目が2回の警告、2機目以降が1回ずつ', forced.warnFirst === 1 && forced.warnNextN === 5 && forced.warnAppeared === 6 && forced.warnMaxShown <= 2,
    [forced.warnFirst, forced.warnNextN, forced.warnAppeared, forced.warnMaxShown]);
  check('B5 途中の時刻へ飛ぶ早送りのあいだは何も鳴らさない', forced.warpSilent === 0, forced.warpSilent);
  const natural = ['shot', 'shotHit', 'dyingPop', 'enemyFire', 'explodeSmall', 'explodeMedium', 'explodeLarge', 'chunkLand', 'warnBehind', 'warnNext', 'playerDown', 'bossAppear'];
  const allSeen = new Set([...seen, ...Object.keys(forced).filter(k => forced[k] > 0)]); if (forced.chunkLandAfterBomber > 0) allSeen.add('chunkLand');
  check('B6 通しの自動操縦で、ふだんの出来事の音がすべて鳴る（敵弾、墜落、後方の警告、ボスの出現を含む）', natural.every(n => seen.has(n)), natural.filter(n => !seen.has(n)));
  // 全7面を自動操縦で通す（機体は順に変える）: 面のボスや敵だけが出す音もここで鳴る
  const lv = await page.evaluate(() => { const P = window.__proto, out = []; for (let l = 0; l < 7; l++) { P.loadShip(l % 3); P.loadLevel(l); P.reset(11); P.setLives(999); for (let i = 0; i < 300 && P.game.state !== 'result'; i++) P.step(60); out.push([...new Set(P.sfx.log.filter(e => e[2] !== 'gated' && e[2] !== 'dropped').map(e => e[1]))]); } P.loadShip(0); P.loadLevel(0); P.reset(5); return out; });
  for (const l of lv) for (const n of l) allSeen.add(n);
  check('B7b どの面でも、その機体のショットだけが鳴る', lv.every((l, i) => ['shot', 'shotFast', 'shotPower'].every((n, k) => l.includes(n) === (k === i % 3))), lv.map(l => l.filter(n => /^shot(Fast|Power)?$/.test(n))));
  check('B7 プレイの26種すべての音が、通しか場面を作ったときのどちらかで鳴った', EVENTS.filter(n => !SCREEN_EVENTS.includes(n)).every(n => allSeen.has(n)), EVENTS.filter(n => !SCREEN_EVENTS.includes(n) && !allSeen.has(n)));
  // B8: 音を有効にする: 素材が焼けて、遊べる
  await page.evaluate(() => window.__proto.reset(5));
  await page.evaluate(() => window.__proto.audioStart()); // sound is on from the start; a browser starts it at the first key press
  const ready = n => page.waitForFunction(n => window.__proto.sfx.baked >= n, n, { timeout: 15000, polling: 50 }).then(() => true, () => false);
  await ready(31);
  const on = await page.evaluate(() => { const P = window.__proto; P.step(600); return { baked: P.sfx.baked, played: P.sfx.stats.played }; });
  await page.evaluate(() => window.__proto.toggleEra()); await ready(31); // the texture's key was removed in 90
  const raw = await page.evaluate(() => { const P = window.__proto; P.step(300); return { era: P.sfx.era, baked: P.sfx.baked }; });
  check('B8 音を有効にすると31種の素材が焼け、素のままへの切り替え（O）でも焼けてエラーが出ない', on.baked === 31 && raw.baked === 31 && raw.era === false && errors.length === 0, { on, raw, errors: errors.slice(0, 3) });
  { // 最初のキーですぐ要る音（操作、ショット、撃ち込み）は、重い爆発より先に焼ける（短い順）
    const order = K.names().sort((a, b) => K.PROG[a].len - K.PROG[b].len), first = ['uiMove', 'uiOk', 'uiBack', ...SMALL], src = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
    check('B8b 操作音とショットと撃ち込みは、焼く順の先頭 14 種に入る', /KIT\.names\(\)\.sort\(\(a, b\) => KIT\.PROG\[a\]\.len - KIT\.PROG\[b\]\.len\)/.test(src) && first.every(n => order.indexOf(n) < 14), first.map(n => [n, order.indexOf(n)])); }
  // C: 51-bonus2 と規則が同じ
  const snap = path.join(root, 'snapshots', 'ember-hawk', '51-bonus2', 'index.html');
  const pageOld = await open(snap);
  // 連鎖と倍率を消したので得点は変わる。得点以外（時刻、自機、敵の位置・耐久・状態、敵弾、撃破数、被弾数）を1秒ごとに比べる
  const trace = async p => p.evaluate(() => {
    const P = window.__proto, hs = [], sc = [];
    const h = () => { const v = P.vis(), g = P.game; return JSON.stringify([P.cam, v.p, g.kills, g.hits, g.spawned, P.enemies.map(e => [e.x, e.z, e.hp, e.state]), v.eb.map(b => [b[0], b[1]])]); };
    for (const sd of [11, 41]) {
      P.reset(sd); P.setLives && P.setLives(999); // up to 150 s below: farmland's peak 3 was made lighter at 55-diff (152.5 s on)
      for (let i = 0; i < 150 && P.game.state !== 'result'; i++) { const ph = i % 8; P.setInput(ph < 2 ? -1 : ph < 4 ? 0.3 : ph < 6 ? 1 : -0.2, ph % 3 === 0 ? -0.6 : 0.5); P.step(60); hs.push(h()); }
      sc.push(P.game.score);
    }
    P.clearInput(); return { hs, sc };
  });
  const [tNew, tOld] = [await trace(page), await trace(pageOld)];
  const firstDiff = tNew.hs.findIndex((h, i) => h !== tOld.hs[i]);
  check('C1 得点以外の規則が 51-bonus2 と同じ（2つの種で第1面の 150 秒まで（山場 3 は 55-diff で軽くした）、1秒ごとの時刻・自機・敵・敵弾・撃破数・被弾数がすべて一致）', firstDiff < 0 && tNew.hs.length === tOld.hs.length, { seconds: tNew.hs.length, firstDiff });
  info.scoreWithoutMultiplier = { now: tNew.sc, before: tOld.sc };
  await browser.close();

  fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(root, 'reports', 'sfx-test.json'), JSON.stringify({ checks, info }, null, 1));
  console.log('音の測定（時代の質感あり。peak / loud は出力での大きさ、hi は 4.2kHz より上、mid は 700Hz より上、low は 150Hz より下の割合）');
  for (const [n, m] of Object.entries(M)) console.log(`  ${n.padEnd(14)} ${m.len.toFixed(2)}s  peak ${m.peak.toFixed(2)}  loud ${m.loud.toFixed(3)}  量 ${m.exposure.toFixed(4)}  hi ${m.hi.toFixed(4)}  mid ${m.mid.toFixed(2)}  low ${m.low.toFixed(2)}`);
  console.log('自動操縦の通し:');
  for (const o of per) console.log(`  種${o.seed} ボス=${o.boss} 鳴った ${o.played} 間引き ${o.gated} 捨てた ${o.dropped} 割り込み ${o.stolen} 最大同時 ${o.maxVoices} / 山場3 ${JSON.stringify(o.山場3)} / ボス ${JSON.stringify(o.ボス)}`);
  console.log('場面を作って起こした: ' + JSON.stringify(forced));
  for (const [n, ok, v] of checks) console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  ' + JSON.stringify(v)));
  process.exit(checks.every(c => c[1]) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
