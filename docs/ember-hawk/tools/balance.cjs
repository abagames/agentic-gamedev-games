// 第1面のバランス・緩急の検証。
// ヘッドレス Chromium で index.html を開き、ゲームを種固定で 1/60 秒ずつ進めながら、
// 4 種類のプレイヤー（方針）で 180 秒を通しで遊ばせ、スコア・撃破率・被弾・緊張度の推移を比べる。
//
// 方針と実行プロファイル:
//   idle    : 何もしない（単調な基準）
//   sweep   : 左右に4秒周期で往復するだけ（単調な基準）
//   human   : human-limited。反応の遅れ 250ms、位置の読み違い ±4px、遠い弾の見落とし 30%、判断は 100ms ごと
//   precise : precise。human と同じ判断を、遅れ・誤差・見落としなしで 33ms ごとに行う
//   you_s1  : 作者の1回目のプレイ（01-review1、種1、0〜170秒）に合わせた段。横に約0.3秒ずつ押して止まる「タップ型」の動き、
//             反応の遅れ 133ms・見落とし 15%・位置の読み違い ±2px（REVISION_HISTORY.md）
//   you_s2  : 作者の 10-newmusic のプレイと本人の説明（前方で撃たれる前に倒す、扇状弾と後方の敵には下がる、終盤は混み合って避けきれない）に
//             合わせた段（style 'front'、値は tools/fit-bot.cjs の探索。REVISION_HISTORY.md）
//   you_s3  : you_s2 を、残機制の 11-lives の3回に合わせ直した段（より前で、より横に動く）
//   you_boss: you_s3 に、ボス戦だけ作者の 7 種のボス戦 23 回と本人の説明（攻撃の隙間に張り付く、扇状弾は近くで外側を抜ける、突進は見てから避ける）を合わせた段（tools/fit-boss.cjs）
//
// 使い方: node tools/balance.cjs [種の数=5]
// 結果: reports/balance.json と標準出力の要約
const path = require('path');
const fs = require('fs');
let pw;
try { pw = require('playwright-core'); } catch { pw = require('playwright'); }

const SEEDS = [11, 23, 37, 41, 59, 67, 73, 89, 97, 101].slice(0, +(process.argv[2] || 5) || 5);
const LEVEL = +((process.argv.join(' ').match(/--level (\d+)/) || [])[1] || 0);
const SECTIONS = require('../levels.js')[LEVEL].sections; // 区間は面のデータから読む（二重に持たない）

// ---- policies (run inside the page; must be self-contained) ----
const POLICY_SRC = String.raw`(function make(name, prof) {
  const XR = () => window.__proto.xr || [10, 230]; // the reach of the ship across the field (wider where the screen scrolls sideways)
  if (name === 'idle') return () => ({ x: 0, y: 0 });
  if (name === 'sweep') return (v) => ({ x: Math.sin(v.t * Math.PI / 2) >= 0 ? 1 : -1, y: 0 });
  if (prof.style === 'evade') return makeEvade(prof);
  if (prof.style === 'front') return makeFront(prof);
  // shared planner for human / precise
  let seedN = 1234567;
  const rand = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };
  const noise = a => (rand() * 2 - 1) * a;
  const hist = [];
  let held = { x: 0, y: 0 }, wait = 0;
  // 'tap' style state: ticks the ship has stayed put sideways, and ticks left of a committed sideways press
  let idleX = 0, commit = 0, lastDir = 0;
  const VAL = { f: 1, g: 2, t: 3, h: 6, b: 6, gun: 8, B: 10, boat: 4, n: 4, fuel: 3, snake: 1, heli: 4, sea: 2, pop: 2, cargo: 6, mine: 1, tandem: 8, gyro: 2, bat: 1, batl: 4, jet: 2, missile: 1, sam: 4, wing: 7, blimp: 7, lamp: 4, flak: 4, xfmr: 3, ski: 2, glide: 3, link: 3, lance: 2, swift: 1, tilt: 7, sled: 3, ammo: 4, sub: 6, orni: 2, sail: 1, spin: 5, scis: 2, clam: 4, moth: 7, buggy: 3, well: 2, cata: 2, hop: 4, ball: 3, broad: 5, zig: 1, tow: 4, tmine: 1, ferry: 7, dest: 7, barge: 4, pt: 3, cmdr: 5, disc: 1, tort: 2, split: 4, dart: 1, mimic: 3, beat: 2, carr: 7, aa: 3 };
  return (v, tick) => {
    hist.push(v); if (hist.length > 40) hist.shift();
    if (held.x) idleX = 0; else idleX++;
    if (commit > 0) commit--;
    if (wait-- > 0) return { x: held.x, y: held.y };
    wait = prof.every - 1;
    const s = hist[Math.max(0, hist.length - 1 - prof.delay)];
    const me = v.p; // own ship position is known without delay
    const ant = prof.delay / 60 * prof.anticipate;
    let eb = s.eb.map(b => [b[0] + noise(prof.noise) + b[2] * ant, b[1] + noise(prof.noise) + b[3] * ant, b[2], b[3]]);
    if (rand() < prof.lapse) eb = eb.filter(b => Math.hypot(b[0] - me[0], b[1] - me[1]) < 36);
    // air-enemy bodies are obstacles too (their extrapolated positions, read with the same delay and error)
    const bodies = s.en.filter(e => e[8]).map(e => [e[0] + noise(prof.noise) + e[5] * ant, e[1] + noise(prof.noise) + e[6] * ant, e[5], e[6], Math.max(e[4], e[7]) * 0.6 + 3]);
    // a warning chevron marks a column that a fighter from behind will come up through
    const warns = (s.warn || []).filter(w => w[1] < 0.6);
    // target: the most valuable enemy above us, discounted by horizontal distance
    let tx = 120, ty = 250, best = -1;
    for (const e of s.en) {
      if (e[1] > me[1] - 16 || e[1] < 0) continue;
      const sc = (VAL[e[2]] || 1) / (1 + Math.abs(e[0] - me[0]) / (prof.reach || 30));
      // close in under the target (the wide shot hits harder up close); the danger terms below keep it honest
      if (sc > best) { best = sc; tx = e[0] + e[3] * 0.25 + noise(prof.noise); ty = Math.min(285, Math.max(prof.yMin || 150, e[1] + prof.closeIn)); }
    }
    // choose the 8-way move whose 0.3 s future is least dangerous and closest to the goal
    let bestMove = { x: 0, y: 0 }, bestCost = 1e18;
    for (const mx of [-1, 0, 1]) for (const my of [-1, 0, 1]) {
      const l = Math.hypot(mx, my) || 1, sp = ((window.__proto.ship || { speed: 170 }).speed) / 60;
      let cost = 0;
      if (prof.style === 'tap') {
        // a person taps sideways in deliberate presses (~0.3 s), seldom stays put sideways for long, and moves vertically less
        if (commit > 0 && mx !== held.x) cost += prof.commitCost || 400;
        if (mx === 0 && idleX > (prof.idleMax || 16)) cost += prof.idleCost || 300;
        if (my !== 0) cost += prof.vCost || 0;
        if (my > 0) cost += prof.backCost || 0; // a person dodges sideways and keeps the forward position, rather than backing off
        if (mx && lastDir && mx === -lastDir) cost += prof.revCost || 0; // turning back costs a little: presses tend to continue the same way
      }
      const HZ = prof.horizon || 18, SAFE = prof.safe || 14;
      let minD = 1e9; // closest approach of any bullet along this move (used by the 'margin' style)
      for (let k = 3; k <= HZ; k += 3) {
        const px = Math.min(XR()[1], Math.max(XR()[0], me[0] + mx / l * sp * k)), py = Math.min(306, Math.max(40, me[1] + my / l * sp * k));
        for (const b of eb) {
          const bx = b[0] + b[2] / 60 * k, by = b[1] + b[3] / 60 * k, d = Math.hypot(bx - px, by - py);
          if (prof.margin) { if (d < minD) minD = d; }
          else if (d < SAFE) cost += (SAFE - d) * (SAFE - d) * (HZ + 2 - k);
        }
        for (const e of bodies) {
          const ex = e[0] + e[2] / 60 * k, ey = e[1] + e[3] / 60 * k, d = Math.hypot(ex - px, ey - py), r = e[4] + 8;
          if (d < r) cost += (r - d) * (r - d) * (HZ + 2 - k) * 2;
        }
        for (const w of warns) if (Math.abs(w[0] - px) < 14) cost += (14 - Math.abs(w[0] - px)) * 20;
        for (const q of (s.li || [])) { const d = Math.hypot(q[0] + q[2] / 60 * k - px, q[1] + q[3] / 60 * k - py); if (d < q[4] + 6) cost += (q[4] + 6 - d) * (prof.light === undefined ? 12 : prof.light); } for (const q of (s.wire || [])) { const dx = q[2] - q[0], dy = q[3] - q[1], y0 = q[1] + q[4] / 60 * k, tt = Math.max(0, Math.min(1, ((px - q[0]) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(px - q[0] - dx * tt, py - y0 - dy * tt); if (d < 18) cost += (18 - d) * (18 - d) * 4; } for (const q of (s.lane || [])) if (py > q[1] && Math.abs(q[0] - px) < 15) cost += (15 - Math.abs(q[0] - px)) * 18; for (const q of (s.fan || [])) { const da = Math.abs(Math.atan2(py - q[1], px - q[0]) - q[2]); if (da < q[3] + 0.08) cost += (q[3] + 0.08 - da) * 1500 * (prof.light === undefined ? 1 : prof.light / 12); }
        if (k === HZ) cost += (Math.abs(px - tx) * 3 + Math.abs(py - ty) * 1.5) * (prof.goalW || 1);
      }
      // 'margin' style: keep the closest approach of any bullet above SAFE, rather than summing every near bullet
      if (prof.margin && minD < SAFE) cost += (SAFE - minD) * (SAFE - minD) * 40;
      if (cost < bestCost) { bestCost = cost; bestMove = { x: mx, y: my }; }
    }
    if (prof.style === 'tap' && bestMove.x && bestMove.x !== held.x) commit = prof.press || 18;
    if (bestMove.x) lastDir = bestMove.x;
    held = bestMove;
    return { x: bestMove.x, y: bestMove.y };
  };
  // ---- 'front' style: the author's own description of their play ----
  // FRONT: hold a forward position and destroy enemies before they fire. BACK: when a fan (several bullets ahead, coming down) is
  // fired, drop back, and in a thick crowd go round wide from edge to edge. BEHIND: while fighters come up from below, drop back so
  // that they overtake, and shoot them from below. Moves are the deliberate presses of 'tap'. Attention is limited by the crowd:
  // the more there is to watch, the more often far bullets are missed and the later everything is seen.
  function makeFront(prof0) {
    const profB = Object.assign({}, prof0, prof0.boss); let prof = prof0; // prof0.boss: settings that differ while the boss is on screen
    const isBoss = k => k === 'B' || k === 'truef'; // the true boss is a kind of its own
    let seedN = prof0.seedN || 2468013;
    const rand = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };
    const noise = a => (rand() * 2 - 1) * a;
    const hist = [], VAL = Object.assign({ f: 1, g: 2, t: 3, h: 6, b: 6, gun: 8, B: 10, truef: 10, boat: 4, n: 4, fuel: 3, snake: 1, heli: 4, sea: 2, pop: 2, cargo: 6, mine: 1, tandem: 8, gyro: 2, bat: 1, batl: 4, jet: 2, missile: 1, sam: 4, wing: 7, blimp: 7, lamp: 4, flak: 4, xfmr: 3, ski: 2, glide: 3, link: 3, lance: 2, swift: 1, tilt: 7, sled: 3, ammo: 4, sub: 6, orni: 2, sail: 1, spin: 5, scis: 2, clam: 4, moth: 7, buggy: 3, well: 2, cata: 2, hop: 4, ball: 3, broad: 5, zig: 1, tow: 4, tmine: 1, ferry: 7, dest: 7, barge: 4, pt: 3, cmdr: 5, disc: 1, tort: 2, split: 4, dart: 1, mimic: 3, beat: 2, carr: 7, aa: 3 }, prof.val), SP = ((window.__proto.ship || { speed: 170 }).speed) / 60;
    let held = { x: 0, y: 0 }, wait = 0, idleX = 0, commit = 0, lastDir = 0, back = 0, sweep = 1, lastT = null;
    const missed = new Map(); // bullets not noticed yet, by birth line: keeps a miss for a while instead of redrawing it every decision
    return (v, tick) => {
      hist.push(v); if (hist.length > 60) hist.shift();
      if (held.x) idleX = 0; else idleX++;
      if (commit > 0) commit--;
      if (wait-- > 0) return { x: held.x, y: held.y };
      prof = v.en.some(e => isBoss(e[2]) && e[1] > 0) ? profB : prof0;
      wait = prof.every - 1;
      const me = v.p, load = Math.max(0, v.eb.length + 2 * v.en.length - prof.crowd0);
      const delay = Math.min(40, Math.round(prof.delay + prof.crowdDelay * load)), miss = Math.min(0.7, prof.lapse + prof.crowdMiss * load), nz = prof.noise + (prof.crowdNoise || 0) * load; // in a crowd the eye is later, misses more and judges positions more roughly
      const s = hist[Math.max(0, hist.length - 1 - delay)], ant = delay / 60 * prof.anticipate;
      // own velocity key of a bullet: direction and speed are constant, and so is the line it flies on
      const key = b => Math.round(b[2]) + ',' + Math.round(b[3]) + ',' + Math.round((b[0] * b[3] - b[1] * b[2]) / 40);
      const eb = [];
      for (const b of s.eb) {
        const d = Math.hypot(b[0] - me[0], b[1] - me[1]), k = key(b);
        let until = missed.get(k);
        if (until === undefined) { until = rand() < miss ? tick + Math.round(prof.missFor) : -1; missed.set(k, until); }
        if (until > tick && d > 36) continue;
        eb.push([b[0] + noise(nz) + b[2] * ant, b[1] + noise(nz) + b[3] * ant, b[2], b[3]]);
      }
      if (missed.size > 800) missed.clear();
      const bodies = (prof.bodyNow ? v : s).en.filter(e => e[8]).map(e => prof.bodyNow && isBoss(e[2]) ? [e[0], e[1], e[5], e[6], Math.max(e[4], e[7]) * 0.6 + 3] : [e[0] + noise(prof.noise) + e[5] * ant, e[1] + noise(prof.noise) + e[6] * ant, e[5], e[6], Math.max(e[4], e[7]) * 0.6 + 3]); // bodyNow: a boss's body is seen at once (a lunge is easy to see coming)
      const warns = (s.warn || []).filter(w => w[1] < 0.6);
      // what the situation calls for
      let fan = 0; for (const b of eb) { const dx = b[0] - me[0], dy = b[1] - me[1]; if (b[3] > 0 && dy < 0 && dy > -prof.fanY && Math.abs(dx) < 90) fan++; }
      // outW: a fan narrow enough where it reaches the ship (the ship is close to where it came from) is passed on its outside instead of backed away from
      let outX = null;
      if (prof.outW && fan >= prof.fanN) { let lo = 1e9, hi = -1e9; for (const b of eb) { const dy = b[1] - me[1]; if (b[3] > 20 && dy < 0 && dy > -prof.fanY && Math.abs(b[0] - me[0]) < 90) { const cx = b[0] + b[2] * (me[1] - b[1]) / b[3]; lo = Math.min(lo, cx); hi = Math.max(hi, cx); } }
        if (hi - lo < prof.outW && me[0] > lo - prof.outM && me[0] < hi + prof.outM) { const L = lo - prof.outM, Rr = hi + prof.outM, ok = x => x >= XR()[0] && x <= XR()[1]; outX = ok(L) && (me[0] - L < Rr - me[0] || !ok(Rr)) ? L : ok(Rr) ? Rr : null; } }
      if (fan >= prof.fanN && outX === null) back = tick + prof.backFor;
      let rising = 0; for (const e of bodies) if (e[3] < -20 && e[1] > me[1] - prof.riseGap) rising = Math.max(rising, e[1]);
      const behind = (s.warn || []).length > 0 || rising > 0, crowd = eb.length >= prof.sweepN;
      // target: worth, discounted by the sideways distance; a target once chosen is kept for a little while
      let tx = 120, ty = prof.yRest, best = -1, pick = null;
      for (const e of s.en) {
        if (e[1] > me[1] - 16 || e[1] < -4) continue;
        let sc = (VAL[e[2]] || 1) / (1 + Math.abs(e[0] - me[0]) / prof.reach);
        if (back < tick && e[8] && e[6] > 0) sc *= prof.fresh; // before it fires
        if (e[8] && e[6] < -5) sc *= prof.valBehind || 1;           // a fighter that has overtaken
        if (lastT && e[2] === lastT[0] && Math.abs(e[0] - lastT[1]) < 14 && Math.abs(e[1] - lastT[2]) < 24) sc *= prof.stick || 1; // stays with its target
        if (sc > best) { best = sc; pick = e; }
      }
      lastT = pick ? [pick[2], pick[0], pick[1]] : null;
      if (pick) { tx = pick[0] + pick[3] * 0.25 + (prof.lead || 0) * pick[5] * (me[1] - pick[1]) / 360 + noise(prof.noise); ty = Math.max(prof.yFront, Math.min(285, pick[1] + prof.gapFront)); }
      // lullN: at a boss, watch for a gap in its fire: few shells between the ship and the boss, close in under it; many, wait well back
      if (prof.lullN !== undefined) { const B = s.en.find(e => isBoss(e[2])); if (B) { let ahead = 0; for (const b of eb) if (b[1] < me[1] - 8 && b[1] > B[1] && Math.abs(b[0] - me[0]) < prof.lullW) ahead++; ty = ahead <= prof.lullN ? Math.max(prof.yFront, Math.min(285, B[1] + prof.clingGap)) : prof.yWait; } }
      if (back > tick) ty = Math.max(ty, Math.min(prof.yBack, pick ? pick[1] + prof.gapBack : prof.yBack));
      if (outX !== null) tx = outX;
      if (behind) ty = Math.max(ty, rising ? Math.min(prof.yBehind, Math.max(prof.yWarn, rising + prof.riseGap * 0.5)) : prof.yWarn);
      let sw = 0;
      if (crowd && prof.sweepW) { if (me[0] < 26) sweep = 1; else if (me[0] > 214) sweep = -1; sw = sweep; }
      let bestMove = { x: 0, y: 0 }, bestCost = 1e18;
      const HZ = prof.horizon, SAFE = prof.safe, STEP = 3;
      for (const mx of [-1, 0, 1]) for (const my of [-1, 0, 1]) {
        const l = Math.hypot(mx, my) || 1;
        let cost = 0;
        if (commit > 0 && mx !== held.x) cost += prof.commitCost;
        if (mx === 0 && idleX > prof.idleMax) cost += prof.idleCost;
        if (my !== 0) cost += prof.vCost;
        if (mx && lastDir && mx === -lastDir) cost += prof.revCost;
        for (let k = STEP; k <= HZ; k += STEP) {
          const kk = Math.min(k, prof.moveFor), px = Math.min(XR()[1], Math.max(XR()[0], me[0] + mx / l * SP * kk)), py = Math.min(306, Math.max(40, me[1] + my / l * SP * kk)), w = (HZ + 2 - k) * 18 / HZ;
          for (const b of eb) { const d = Math.hypot(b[0] + b[2] / 60 * k - px, b[1] + b[3] / 60 * k - py); if (d < SAFE) cost += (SAFE - d) * (SAFE - d) * w * prof.fear; }
          for (const e of bodies) { const d = Math.hypot(e[0] + e[2] / 60 * k - px, e[1] + e[3] / 60 * k - py), r = e[4] + prof.bodyR; if (d < r) cost += (r - d) * (r - d) * w * 2; }
          for (const q of warns) if (Math.abs(q[0] - px) < 14 && py > 200) cost += (14 - Math.abs(q[0] - px)) * 20;
          for (const q of (s.li || [])) { const d = Math.hypot(q[0] + q[2] / 60 * k - px, q[1] + q[3] / 60 * k - py); if (d < q[4] + 6) cost += (q[4] + 6 - d) * (prof.light === undefined ? 12 : prof.light); } for (const q of (s.wire || [])) { const dx = q[2] - q[0], dy = q[3] - q[1], y0 = q[1] + q[4] / 60 * k, tt = Math.max(0, Math.min(1, ((px - q[0]) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(px - q[0] - dx * tt, py - y0 - dy * tt); if (d < 18) cost += (18 - d) * (18 - d) * 4; } for (const q of (s.lane || [])) if (py > q[1] && Math.abs(q[0] - px) < 15) cost += (15 - Math.abs(q[0] - px)) * 18; for (const q of (s.fan || [])) { const da = Math.abs(Math.atan2(py - q[1], px - q[0]) - q[2]); if (da < q[3] + 0.08) cost += (q[3] + 0.08 - da) * 1500 * (prof.light === undefined ? 1 : prof.light / 12); }
        }
        const kk = Math.min(18, prof.moveFor), px = Math.min(XR()[1], Math.max(XR()[0], me[0] + mx / l * SP * kk)), py = Math.min(306, Math.max(40, me[1] + my / l * SP * kk));
        const tW = sw ? 1 - prof.sweepW : 1;
        cost += (Math.abs(px - tx) * 3 * tW + (sw ? Math.abs(px - (sw > 0 ? 226 : 14)) * 3 * prof.sweepW : 0) + Math.abs(py - ty) * prof.yW) * prof.goalW;
        if (cost < bestCost) { bestCost = cost; bestMove = { x: mx, y: my }; }
      }
      if (bestMove.x && bestMove.x !== held.x) commit = prof.press;
      if (bestMove.x) lastDir = bestMove.x;
      held = bestMove;
      return { x: bestMove.x, y: bestMove.y };
    };
  }
  // ---- 'evade' style: plan a dodge and an approach separately ----
  // Aim: tap sideways toward the target's column in deliberate presses and hold the forward position under it.
  // Dodge: when the path ahead (keep aiming for the next ~0.6 s) brings a bullet, an air body or a warned column too close,
  // pick one committed move (8 directions x 3 lengths, then stop) that keeps every threat farthest away, preferring
  // sideways or forward moves and ending near the target; carry it through, and re-plan only if it becomes unsafe.
  function makeEvade(prof) {
    let seedN = 7654321;
    const rand = () => { seedN = (seedN * 16807) % 2147483647; return seedN / 2147483647; };
    const noise = a => (rand() * 2 - 1) * a;
    const hist = [], VAL = { f: 1, g: 2, t: 3, h: 6, b: 6, gun: 8, B: 10 }, SP = ((window.__proto.ship || { speed: 170 }).speed) / 60;
    let plan = null, held = { x: 0, y: 0 }, wait = 0, press = 0;
    const H = prof.horizon || 36, TRIG = prof.trigger || 18, MARGIN = prof.safe || 26;
    // where the ship is after k ticks of: moving (mx,my) for dur ticks, then (ax,ay) toward the goal
    const pathAt = (me, mx, my, dur, k, goal) => {
      const l = Math.hypot(mx, my) || 1, a = Math.min(k, dur);
      let x = me[0] + mx / l * SP * a, y = me[1] + my / l * SP * a;
      if (k > dur && goal) { const r = k - dur, dx = goal[0] - x, dy = goal[1] - y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, SP * r); x += dx / d * m; y += dy / d * m; }
      return [Math.min(XR()[1], Math.max(XR()[0], x)), Math.min(306, Math.max(40, y))];
    };
    const clearance = (threats, warns, P) => { // smallest gap to any threat along a path P (P[k] for k = 0..H)
      let m = 1e9;
      for (let k = 1; k <= H; k += 2) {
        const p = P[k];
        for (const t of threats) { const d = Math.hypot(t[0] + t[2] / 60 * k - p[0], t[1] + t[3] / 60 * k - p[1]) - t[4]; if (d < m) m = d; }
        for (const w of warns) if (k / 60 > w[1] - 0.2 && k / 60 < w[1] + 0.4) { const d = Math.abs(w[0] - p[0]) - 14; if (d < m) m = d; } // a fighter comes up this column
      }
      return m;
    };
    return (v) => {
      hist.push(v); if (hist.length > 40) hist.shift();
      if (press > 0) press--;
      if (wait-- > 0) return { x: held.x, y: held.y };
      wait = prof.every - 1;
      const s = hist[Math.max(0, hist.length - 1 - prof.delay)], me = v.p, ant = prof.delay / 60 * prof.anticipate;
      let eb = s.eb.map(b => [b[0] + noise(prof.noise) + b[2] * ant, b[1] + noise(prof.noise) + b[3] * ant, b[2], b[3], 2]);
      if (rand() < prof.lapse) eb = eb.filter(b => Math.hypot(b[0] - me[0], b[1] - me[1]) < 36);
      const bodies = s.en.filter(e => e[8]).map(e => [e[0] + noise(prof.noise) + e[5] * ant, e[1] + noise(prof.noise) + e[6] * ant, e[5], e[6], Math.max(e[4], e[7]) * 0.6 + 4]);
      const threats = eb.concat(bodies), warns = s.warn || [];
      // target column and forward position
      let tx = 120, ty = prof.rest || 230, best = -1;
      for (const e of s.en) {
        if (e[1] > me[1] - 16 || e[1] < 0) continue;
        const sc = (VAL[e[2]] || 1) / (1 + Math.abs(e[0] - me[0]) / (prof.reach || 30));
        if (sc > best) { best = sc; tx = e[0] + e[3] * 0.25 + noise(prof.noise); ty = Math.min(285, Math.max(prof.yMin || 90, e[1] + prof.closeIn)); }
      }
      const goal = [tx, ty];
      // the aim move: sideways presses toward the column, vertical toward the forward position
      const aimMove = () => {
        let ax = 0; const dx = tx - me[0];
        if (press > 0 && held.x) ax = held.x; else if (Math.abs(dx) > (prof.deadX || 6)) { ax = Math.sign(dx); press = prof.press || 18; }
        const dy = ty - me[1], ay = Math.abs(dy) > (prof.deadY || 12) ? Math.sign(dy) : 0;
        return { x: ax, y: ay };
      };
      // keep a committed dodge while it stays safe
      if (plan) {
        plan.left -= prof.every;
        const P = []; for (let k = 0; k <= H; k++) P.push(pathAt(me, plan.x, plan.y, Math.max(0, plan.left), k, goal));
        if (plan.left > 0 && clearance(threats, warns, P) > (prof.abort || 6)) { held = { x: plan.x, y: plan.y }; return held; }
        plan = null;
      }
      const aim = aimMove();
      const Pa = []; for (let k = 0; k <= H; k++) Pa.push(pathAt(me, aim.x, aim.y, H, k, null));
      if (clearance(threats, warns, Pa) >= TRIG) { held = aim; return held; }
      // dodge: choose the committed move that keeps the most room, then the one ending nearest the target column
      let bestC = null;
      for (const mx of [-1, 0, 1]) for (const my of [-1, 0, 1]) for (const dur of [12, 20, 30]) {
        if (!mx && !my && dur > 12) continue;
        const P = []; for (let k = 0; k <= H; k++) P.push(pathAt(me, mx, my, (mx || my) ? dur : 0, k, goal));
        const c = Math.min(clearance(threats, warns, P), MARGIN);
        const end = P[H], score = c * 100 - Math.abs(end[0] - tx) * 0.5 - (my > 0 ? (prof.backCost || 150) : 0) - dur * 0.5;
        if (!bestC || score > bestC.score) bestC = { score, x: mx, y: my, left: (mx || my) ? dur : 0 };
      }
      plan = bestC.left > 0 ? bestC : null; press = 0;
      held = { x: bestC.x, y: bestC.y };
      return held;
    };
  }
})`;
const PROFILES = {
  idle: {}, sweep: {},
  human: { delay: 15, noise: 4, lapse: 0.3, every: 6, anticipate: 0.5, closeIn: 80 },
  precise: { delay: 0, noise: 0, lapse: 0, every: 2, anticipate: 0, closeIn: 70 },
  // rung fitted to the designer's first play (build 01-review1, session s1, seed 1, 0-170 s); see REVISION_HISTORY.md
  you_s1: { delay: 8, noise: 2, lapse: 0.15, every: 6, anticipate: 0.5, closeIn: 90, yMin: 90,
    style: 'tap', press: 18, idleMax: 16, idleCost: 300, commitCost: 400, vCost: 30, revCost: 150 },
  // rung fitted to the author's play of 10-newmusic (session s1, run 3) and to their own description of it; see REVISION_HISTORY.md
  you_s2: { style: 'front', delay: 5, noise: 2, lapse: 0.0326, every: 6, anticipate: 0.5, crowd0: 14, crowdDelay: 0.2248, crowdMiss: 0.0154, missFor: 36.9156, fanY: 175.1431, fanN: 8, backFor: 21, riseGap: 73.1463, sweepN: 13, sweepW: 0.5923, yRest: 73.8595, yFront: 61.1726, gapFront: 78.2387, gapBack: 202.0667, yBack: 284.5841, yBehind: 208.911, yWarn: 216.4809, reach: 53.3289, fresh: 2.3811, horizon: 22, safe: 22.2259, fear: 0.4649, bodyR: 6, moveFor: 13, yW: 3.9681, goalW: 2.1625, commitCost: 147.5943, idleMax: 15, idleCost: 325.456, vCost: 25.2665, revCost: 147.3549, press: 13, crowdNoise: 0.1846, lead: 0.2094, stick: 1, valBehind: 1.8187,
    boss: { sweepW: 0.0556, gapFront: 137.5244, gapBack: 137.0873, yBack: 258.6901, fanN: 9, backFor: 1, reach: 90, horizon: 27, safe: 22.0952, fear: 1.0368, moveFor: 12, yW: 3.3903, goalW: 2.161, idleMax: 19, idleCost: 395.4757, vCost: 33.6915, revCost: 187.2071, press: 6, commitCost: 111.5801, crowdMiss: 0.0289, crowdNoise: 0.1038, crowdDelay: 0.2543, crowd0: 12 } },
  // you_s2 refitted to the author's 3 runs of 11-lives (0 to 166 s), where a hit costs a ship and quick kills score; the boss settings are you_s2's
  you_s3: { style: 'front', delay: 4, noise: 2, lapse: 0.0053, every: 6, anticipate: 0.5, crowd0: 22, crowdDelay: 0.2688, crowdMiss: 0.025, missFor: 56.8452, fanY: 175.1692, fanN: 9, backFor: 23, riseGap: 87.2171, sweepN: 12, sweepW: 0.7392, yRest: 73.8595, yFront: 61.1726, gapFront: 94.3261, gapBack: 196.3148, yBack: 265.7464, yBehind: 200, yWarn: 203.202, reach: 58.6234, fresh: 2.7188, horizon: 22, safe: 23.8525, fear: 0.3447, bodyR: 6.4005, moveFor: 13, yW: 3.6351, goalW: 2.8509, commitCost: 237.4927, idleMax: 15, idleCost: 325.456, vCost: 0, revCost: 121.3268, press: 13, crowdNoise: 0.0573, lead: 0.0638, stick: 1, valBehind: 1.8187, boss: { sweepW: 0.0556, gapFront: 137.5244, gapBack: 137.0873, yBack: 258.6901, fanN: 9, backFor: 1, reach: 90, horizon: 27, safe: 22.0952, fear: 1.0368, moveFor: 12, yW: 3.3903, goalW: 2.161, idleMax: 19, idleCost: 395.4757, vCost: 33.6915, revCost: 187.2071, press: 6, commitCost: 111.5801, crowdMiss: 0.0289, crowdNoise: 0.1038, crowdDelay: 0.2543, crowd0: 12 } },
};
// you_s3 with boss settings fitted to the author's boss fights (tools/fit-boss.cjs: 23 fights of 7 bosses, builds 14-jungle3 to 64-earnest, the bot taking over
// the author's own state as each boss came) and to the author's description: close in under it in the gaps of its fire, pass a fan on its outside close in,
// see a lunge at once (lullN, outW, bodyNow). The rest of the run is you_s3's
PROFILES.you_boss = Object.assign({}, PROFILES.you_s3, { boss: {sweepW: 0.0556, gapFront: 122.9223, gapBack: 95.7159, yBack: 258.6901, fanN: 10, backFor: 1, reach: 90, horizon: 27, safe: 23.5201, fear: 0.2, moveFor: 12, yW: 4.1708, goalW: 1.6246, idleMax: 27, idleCost: 385.3842, vCost: 33.6915, revCost: 187.2071, press: 3, commitCost: 210.9941, crowdMiss: 0.0149, crowdNoise: 0.1038, crowdDelay: 0.3174, crowd0: 12, bodyNow: 1, outW: 37.1551, outM: 11.5605, fanY: 168.4084, lullN: 4, lullW: 59.3244, clingGap: 80.8884, yWait: 294.7928} });

// lives: undefined = 残機を無限にして通す（区間ごとの難しさを測る）。数を渡すと、その機数で普通に遊ぶ
async function runOne(page, name, seed, lives) {
  return page.evaluate(({ name, seed, prof, src, lives }) => {
    const P = window.__proto;
    P.reset(seed); P.setLives(lives || 999);
    const policy = (0, eval)(src)(name, prof);
    const ticks = Math.round((P.levelCap + 1) * 60);
    let inputs = 0, last = '';
    for (let i = 0; i < ticks; i++) {
      if (P.game.state === 'result') break;
      const a = policy(P.vis(), i);
      const k = a.x + ',' + a.y; if (k !== last) { inputs++; last = k; }
      P.setInput(a.x, a.y); P.step(1);
    }
    P.clearInput();
    const g = P.game;
    return { name, seed, score: g.score, kills: g.kills, spawned: g.spawned, escaped: g.escaped, hits: g.hits,
      inputChanges: inputs, log: g.log, boss: g.log.boss || [0, null], bossParts: g.log.bossParts.length };
  }, { name, seed, prof: PROFILES[name], src: POLICY_SRC, lives });
}

const mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
function sectionStats(run) {
  return SECTIONS.map(([label, t0, t1, kind]) => {
    const sec = run.log.sec.filter(r => r[0] > t0 && r[0] <= t1);
    return { label, kind, threat: mean(sec.map(r => r[2] + 0.5 * r[1])), bullets: mean(sec.map(r => r[2])), enemies: mean(sec.map(r => r[1])),
      hits: run.log.hits.filter(t => t >= t0 && t < t1).length, kills: run.log.kills.filter(k => k[0] >= t0 && k[0] < t1).length };
  });
}
function longestEmpty(run) {
  let best = 0, cur = 0;
  for (const r of run.log.sec) { if (r[0] > 170) break; if (r[1] === 0) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}

module.exports = { POLICY_SRC, PROFILES, SECTIONS, runOne };
if (require.main === module) (async () => {
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + (LEVEL ? '?lv=' + (LEVEL + 1) : ''));
  await page.waitForTimeout(600);
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  const runs = [];
  for (const name of Object.keys(PROFILES)) for (const seed of SEEDS) {
    const t0 = Date.now();
    const r = await runOne(page, name, seed);
    r.wallMs = Date.now() - t0;
    r.sections = sectionStats(r); r.longestEmpty = longestEmpty(r);
    runs.push(r);
    process.stderr.write(`${name} seed=${seed} score=${r.score} kill=${r.kills}/${r.spawned} hits=${r.hits} (${r.wallMs}ms)\n`);
  }
  await browser.close();

  const by = n => runs.filter(r => r.name === n);
  const band = (n, f) => { const v = by(n).map(f); return [Math.min(...v), Math.max(...v), +mean(v).toFixed(2)]; };
  const summary = {};
  for (const n of Object.keys(PROFILES)) summary[n] = {
    score: band(n, r => r.score), killRate: band(n, r => +(r.kills / r.spawned).toFixed(3)), hits: band(n, r => r.hits),
    longestEmpty: band(n, r => r.longestEmpty) };
  const ratio = (a, b) => +(summary[a].score[2] / Math.max(1, summary[b].score[2])).toFixed(2);
  const secAvg = n => SECTIONS.map((s, i) => ({ label: s[0], kind: s[3],
    threat: +mean(by(n).map(r => r.sections[i].threat)).toFixed(2), bullets: +mean(by(n).map(r => r.sections[i].bullets)).toFixed(2),
    enemies: +mean(by(n).map(r => r.sections[i].enemies)).toFixed(2), hits: +mean(by(n).map(r => r.sections[i].hits)).toFixed(2),
    kills: +mean(by(n).map(r => r.sections[i].kills)).toFixed(2) }));
  const human = secAvg('human');
  const peakT = mean(human.filter(s => s.kind === 'peak').map(s => s.threat)), restT = mean(human.filter(s => s.kind === 'rest').map(s => s.threat));
  const checks = {
    'precise / idle >= 2': [ratio('precise', 'idle'), ratio('precise', 'idle') >= 2],
    'precise / sweep >= 2': [ratio('precise', 'sweep'), ratio('precise', 'sweep') >= 2],
    'human 撃破率 55-85%': [summary.human.killRate[2], summary.human.killRate[2] >= 0.55 && summary.human.killRate[2] <= 0.85],
    '山場/休み 緊張度 >= 2.5': [+(peakT / Math.max(0.01, restT)).toFixed(2), peakT / Math.max(0.01, restT) >= 2.5],
    '休みの被弾 < 山場の被弾': [[+mean(human.filter(s => s.kind === 'rest').map(s => s.hits)).toFixed(2), +mean(human.filter(s => s.kind === 'peak').map(s => s.hits)).toFixed(2)],
      mean(human.filter(s => s.kind === 'rest').map(s => s.hits)) < mean(human.filter(s => s.kind === 'peak').map(s => s.hits))],
    '敵不在の最長 <= 4秒': [summary.human.longestEmpty[1], summary.human.longestEmpty[1] <= 4],
    '展開の被弾 <= 山場の被弾': [[+mean(human.filter(s => s.kind === 'build').map(s => s.hits)).toFixed(2), +mean(human.filter(s => s.kind === 'peak').map(s => s.hits)).toFixed(2)],
      mean(human.filter(s => s.kind === 'build').map(s => s.hits)) <= mean(human.filter(s => s.kind === 'peak').map(s => s.hits))],
  };
  const report = { popInOut: runs.map(r => [r.name, r.seed, r.log.popIn.length, r.log.popOut.length]), seeds: SEEDS, profiles: PROFILES, summary, sectionsHuman: human, sectionsPrecise: secAvg('precise'), checks, errors,
    perSecondHuman: by('human')[0].log.sec, runs: runs.map(({ log, ...r }) => ({ ...r, hitTimes: log.hits })) };
  fs.mkdirSync(path.resolve(__dirname, '..', 'reports'), { recursive: true });
  fs.writeFileSync(path.resolve(__dirname, '..', 'reports', 'balance.json'), JSON.stringify(report, null, 1));

  console.log('\n方針別（種 ' + SEEDS.length + ' 個の 最小 / 最大 / 平均）');
  for (const [n, s] of Object.entries(summary)) console.log(`  ${n.padEnd(8)} score ${s.score.join(' / ')}  撃破率 ${s.killRate.join(' / ')}  被弾 ${s.hits.join(' / ')}`);
  console.log('\n区間別（human の平均）  緊張度 = 敵弾数 + 敵数×0.5');
  for (const s of human) console.log(`  ${s.label.padEnd(4, '　')} ${s.kind.padEnd(5)} 緊張度 ${String(s.threat).padStart(5)}  弾 ${String(s.bullets).padStart(5)}  敵 ${String(s.enemies).padStart(4)}  撃破 ${String(s.kills).padStart(5)}  被弾 ${s.hits}`);
  console.log('\n判定');
  for (const [k, [v, ok]] of Object.entries(checks)) console.log(`  ${ok ? 'PASS' : 'FAIL'} ${k}: ${JSON.stringify(v)}`);
  // time to kill (from first on screen) and kills per minute, human
  const ttk = {}; for (const r of by('human')) for (const k of r.log.kills) { const v = k[k.length - 2]; if (v !== null) (ttk[k[1]] = ttk[k[1]] || []).push(v); }
  console.log('\n撃破時間（human、画面に入ってから。秒の平均）: ' + Object.entries(ttk).map(([k, v]) => `${k} ${mean(v).toFixed(2)}`).join('  ') +
    `   1分あたり撃破数 ${(mean(by('human').map(r => r.kills)) / 3).toFixed(1)}`);
  for (const n of ['human', 'precise', 'idle']) { const d = []; for (const r of by(n)) for (const k of r.log.kills) { const v = k[k.length - 1]; if (v !== null && v !== undefined) d.push(v); }
    console.log(`  撃破時の自機との縦の距離（${n}、px の平均 / 中央値）: ${mean(d).toFixed(0)} / ${d.sort((a, b) => a - b)[Math.floor(d.length / 2)]}`); }
  const patTable = {};
  for (const r of runs) if (r.name === 'human' || r.name === 'idle') {
    for (const e of r.log.enemies) { const k = r.name + ' ' + e[0], g = patTable[k] = patTable[k] || { n: 0, killed: 0, shots: 0, hits: 0 }; g.n++; g.killed += e[1]; g.shots += e[2]; }
    // hits are attributed at the moment of the hit (the shooter may already be gone)
    for (const h of r.log.hitSrc) { const k = r.name + ' ' + h[1]; if (patTable[k]) patTable[k].hits++; }
  }
  console.log('\n出方ごと（方針 出方: 数 / 撃破率 / 1機あたり弾 / 100機あたり被弾）');
  for (const [k, g] of Object.entries(patTable).sort()) console.log(`  ${k.padEnd(14)} ${String(g.n).padStart(5)}  ${(g.killed / g.n).toFixed(2)}  ${(g.shots / g.n).toFixed(2).padStart(6)}  ${(g.hits / g.n * 100).toFixed(1).padStart(6)}`);
  const contacts = mean(by('human').map(r => r.log.contacts.length));
  console.log(`  human の被弾のうち機体との接触: 平均 ${contacts.toFixed(1)} 回`);
  const secHits = {}; for (const r of by('human')) for (const h of r.log.hitSrc) { const sec = SECTIONS.find(s => h[0] >= s[1] && h[0] < s[2]); const k = (sec ? sec[0] : '?') + ' ' + h[1] + (h[2] === 'body' ? '(接触)' : ''); secHits[k] = (secHits[k] || 0) + 1 / by('human').length; }
  console.log('  human の区間別・原因別の被弾（1回の通しあたり）: ' + Object.entries(secHits).sort().map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' / '));
  report.patterns = patTable;
  fs.writeFileSync(path.resolve(__dirname, '..', 'reports', 'balance.json'), JSON.stringify(report, null, 1));
  for (const n of Object.keys(PROFILES)) { const rs = by(n), down = rs.filter(r => r.boss[0]);
    console.log(`  ボス（${n}）: 撃破 ${down.length}/${rs.length}、撃破までの秒 ${down.map(r => r.boss[1]).join(', ') || '—'}、壊した部位の平均 ${mean(rs.map(r => r.bossParts)).toFixed(1)}/4`); }
  const pops = runs.reduce((n, r) => n + r.log.popIn.length + r.log.popOut.length, 0);
  console.log(`  ${pops === 0 ? 'PASS' : 'FAIL'} 空の敵と影が画面内で出現・消滅した回数（全${runs.length}回の合計）: ${pops}`);
  // invariant: a living enemy on screen never jumps more than JUMP_PX (8 px) in one tick (main.js stepCheck)
  const jumps = runs.flatMap(r => r.log.jumps.map(j => [r.name, r.seed, ...j]));
  const maxStep = {}; for (const r of runs) for (const [k, v] of Object.entries(r.log.maxStep)) maxStep[k] = Math.max(maxStep[k] || 0, v);
  console.log('  1刻みの最大移動（px、全通しの最大）: ' + Object.entries(maxStep).sort().map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' / '));
  console.log(`  ${jumps.length === 0 ? 'PASS' : 'FAIL'} 画面内の生きた敵が1刻みで8pxを超えて飛ばない（全${runs.length}回の合計）: ${jumps.length}`);
  if (jumps.length) console.log('    ' + JSON.stringify(jumps.slice(0, 8)));
  if (errors.length) console.log('errors:', errors.slice(0, 5));
})();
