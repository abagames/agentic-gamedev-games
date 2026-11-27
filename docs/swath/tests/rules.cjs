// node tests/rules.cjs — the rules, checked one mechanic at a time on arranged states.
const S = require('../core.js'), B = require('../bots.js'), C = S.C;
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exitCode = 1; } };
const run = (ship) => { const st = S.create(7); S.step(st, { act: { i: ship || 0 } }); return st; };
const quiet = (st) => { st.spawns = []; st.warns = []; st.enemies = []; return st; };
const foe = (st, kind, x, y, hp) => { const id = st.nid; st.warns.push({ x, y, kind, t: 1 }); S.step(st, {}); const e = st.enemies.find(q => q.id === id) || { dead: true }; if (hp) e.hp = e.max = hp; e.sp = 0; e.x = x; e.y = y; e.ward = 0; return e; };   // (arranged unwarded: the S11-1 ward has its own checks)   // (set where asked: a spawn ring near the ship slides away)   // (dead: it did not outlive its first tick)
const steps = (st, k, inp) => { for (let i = 0; i < k; i++) S.step(st, inp || {}); };
const clone = (st) => S.clone(st);
const gun = (k, tier) => [{ k, tier: tier || 1, cd: 0, a: 0 }];

// determinism, and the campaign is the same for every seed
{
  ok([1, 1.5, 2, 3, 7.9, 100, 4000.5, 0.3].every(x => Math.abs(S.log2(x) - Math.log2(x)) < 1e-9), 'log2 from arithmetic matches the engine to 1e-9');
  const a = S.create(5), b = S.create(5), c = S.create(99), pa = B.strong(5), pb = B.strong(5);
  for (let i = 0; i < 4000; i++) { S.step(a, pa(a)); S.step(b, pb(b)); }
  ok(S.hash(a) === S.hash(b), 'same seed, same inputs, same hash');
  S.step(c, { act: { i: 0 } }); const d = run(0);
  ok(JSON.stringify(c.spawns) === JSON.stringify(d.spawns) && c.spawns.length >= 50, 'wave 1 layout identical across seeds');
  S.startWave(c, 14); S.startWave(d, 14);
  ok(JSON.stringify(c.spawns) === JSON.stringify(d.spawns), 'wave 14 layout identical across seeds');
  ok(S.WAVE_DEFS.length === 20, '20 waves');
  const kinds = new Set(); for (const w of S.WAVE_DEFS) for (let g = 1; g < w.length; g++) kinds.add(w[g][0]);
  ok(kinds.size === 15, 'fourteen enemy kinds and the boss in the campaign: ' + [...kinds].join(' '));
  const first = {}; S.WAVE_DEFS.forEach((w, i) => { for (let g = 1; g < w.length; g++) if (!(w[g][0] in first)) first[w[g][0]] = i + 1; });
  const intro = Object.values(first).sort((a, b) => a - b); ok(intro.every((v, i) => i === 0 || v !== intro[i - 1]), 'no wave introduces two new kinds: ' + JSON.stringify(first));
  // Z8: the swarm's pace starts at 90% of the old curve and meets it on wave 20; past 20 as before; the tough kinds untouched
  { const C = S.C, old = (w) => 1 + C.SP_RAMP * (w - 1), pace = (off, w, kind) => { const q = S.create(3); S.step(q, { act: { i: 0 } }); Object.assign(q.off, off); q.wave = w; q.mod = null; const e = S.spawnEnemy(q, kind, 300, 300); return e.sp; };
    const b = S.ENEMIES.chaser.sp, ok1 = Math.abs(pace({}, 1, 'chaser') - 0.9 * b) < 1e-9, ok20 = Math.abs(pace({}, 20, 'chaser') - b * old(20)) < 1e-9, ok22 = Math.abs(pace({}, 22, 'chaser') - pace({ oldPace: true }, 22, 'chaser')) < 1e-9;
    const rise = [1, 2, 5, 10, 15, 19, 20].map(w => pace({}, w, 'chaser')), even = Math.abs((rise[1] - rise[0]) - (rise[6] - rise[5])) < 1e-9;
    ok(ok1 && ok20 && ok22 && even && rise.every((v, i) => !i || v > rise[i - 1]), 'Z8: the swarm at 90% on wave 1, rising evenly to the old pace on 20, as before past it: ' + rise.map(v => v.toFixed(2)).join(' '));
    ok(Math.abs(pace({ oldPace: true }, 5, 'chaser') - b * old(5)) < 1e-9 && Math.abs(pace({}, 5, 'charger') - pace({ oldPace: true }, 5, 'charger')) < 1e-9, 'Z8: oldPace the old curve; the tough kinds unchanged'); }
  // Z7: the debut table, each kind 1 to 3 waves sooner in the same order, done by wave 15; the old one behind st.off.oldDebut
  ok(JSON.stringify(first) === JSON.stringify(S.FIRST) && Object.entries({ charger: 2, launcher: 3, leech: 4, splitter: 5, sapper: 6, bulwark: 7, dome: 8, hive: 9, hound: 10, borer: 11, boss: 12, loom: 13, urchin: 14, phalanx: 15 }).every(([k, w]) => S.FIRST[k] === w), 'Z7: the debut table ' + JSON.stringify(S.FIRST));
  ok(Object.entries({ charger: 3, launcher: 5, leech: 6, splitter: 7, sapper: 8, bulwark: 9, dome: 10, hive: 11, hound: 13, borer: 14, loom: 15, urchin: 16, phalanx: 17 }).every(([k, w]) => S.FIRST0[k] === w), 'Z7: the old table kept for the comparison');
  { const order = (f) => Object.keys(f).filter(k => k !== 'chaser' && k !== 'boss').sort((x, y) => f[x] - f[y]).join(); ok(order(S.FIRST) === order(S.FIRST0), 'Z7: the same order: ' + order(S.FIRST)); }
  { const L = (q) => q.wlen, sp = (off, w) => { const q = S.create(5); S.step(q, { act: { i: 0 } }); Object.assign(q.off, off); S.startWave(q, w); return q; };
    for (const w of [2, 6, 10, 14, 15]) { const q = sp({}, w), deb = Object.keys(S.FIRST).find(k => S.FIRST[k] === w), tough = q.spawns.filter(e => e.kind !== 'chaser' && e.kind !== 'boss');
      const firstT = Math.min(...tough.filter(e => e.kind === deb).map(e => e.t)), early = tough.filter(e => e.kind !== deb && e.t < S.SPOT.rest * L(q)).length;
      ok(firstT === Math.floor(S.SPOT.first * L(q)) && early === 0 && tough.some(e => e.kind !== deb) === (w !== 2), 'Z7 spotlight: wave ' + w + '\'s ' + deb + ' first at ' + firstT + ', no other tough kind before ' + Math.round(S.SPOT.rest * L(q)) + ' (' + early + ')'); }
    const n = sp({ noSpot: true }, 14), o = sp({ oldDebut: true }, 14), o16 = sp({ oldDebut: true }, 16), y = sp({}, 14);
    ok(n.spawns.some(e => e.kind !== 'chaser' && e.kind !== 'urchin' && e.t < S.SPOT.rest * n.wlen) && n.spawns.length === y.spawns.length, 'Z7: without the spotlight the other kinds come early, as many');
    ok(!o.spawns.some(e => e.kind === 'urchin') && o16.spawns.some(e => e.kind === 'urchin') && o16.spawns.some(e => e.kind !== 'chaser' && e.kind !== 'urchin' && e.kind !== 'boss' && e.t < S.SPOT.rest * o16.wlen), 'Z7: oldDebut plays the old tables, no spotlight');
    const l = sp({}, 19), lo = sp({ oldDebut: true }, 19); ok(JSON.stringify(l.spawns) === JSON.stringify(lo.spawns), 'Z7: wave 19 unchanged'); }
  const n1 = d.spawns.length; S.startWave(d, 1); const w1 = d.spawns.length; S.startWave(d, 19);
  ok(d.spawns.length > w1 * 15, 'the swarm grows: wave 19 has ' + d.spawns.length + ' against ' + w1);
  ok(!('ebullets' in d), 'there are no enemy bullets in the state');
  for (const w of [1, 8, 19]) {
    S.startWave(d, w); const q = [0, 0, 0, 0]; for (const s of d.spawns) q[Math.min(3, Math.floor(4 * s.t / d.wlen))]++;
    ok(q[3] > q[0] && q[3] >= q[1] && d.spawns[0].t < 30 && Math.max(...d.spawns.map(s => s.t)) > d.wlen - 100, 'wave ' + w + ' opens at once and builds to its end: ' + q.join(' '));
  }
  let worst = 0, at = 0;
  for (let w = 1; w < 20; w++) { S.startWave(d, w); const ts = d.spawns.map(s => s.t); let g = ts[0]; for (let i = 1; i < ts.length; i++) g = Math.max(g, ts[i] - ts[i - 1]); if (g > worst) { worst = g; at = w; } }
  ok(worst <= 240, 'no wave goes 4 seconds without a new pack: worst ' + (worst / 60).toFixed(1) + ' s in wave ' + at);
}
{ // S14-1: the ship select's keys follow its grid
  const st = S.create(3), K = S.C.SHIP_COLS, go = (nav) => S.step(st, { nav });
  st.cur.c = 3; go('d'); ok(st.cur.r === 0 && st.cur.c === 3 + K, 'S14-1: down from ship 3 lands on the ship below');
  const rows = Math.ceil(S.SHIPS.length / K), last = 3 + (rows - 1) * K;   // (milestone 6: three rows)
  for (let r = 2; r < rows; r++) go('d');
  ok(st.cur.r === 0 && st.cur.c === last, 'S14-1: down again to the last ship row, same column');
  go('d'); ok(st.cur.r === 0 && st.cur.c === last, 'S14-1: down from the last ship row stays (the level is a step of its own, s18)');
  for (let r = 1; r < rows; r++) go('u'); ok(st.cur.r === 0 && st.cur.c === 3, 'S14-1: up again to the top row');
  go('u'); ok(st.cur.r === 0 && st.cur.c === 3, 'S14-1: up from the top row stays');
  st.cur.c = K - 1; go('r'); ok(st.cur.c === K, 'S14-1: right from the end of a row goes on to the next row (reading order)');
  go('l'); ok(st.cur.c === K - 1, 'S14-1: left back');
  ok(st.phase === 'ship', 'S14-1: moving picks nothing');
}
{ const st = S.create(3); S.step(st, { act: { level: 2 } }); ok(st.phase === 'ship' && st.level === 2, 'S11-6: an act with only a level sets it and leaves the ship select open');
  S.step(st, { act: { i: 1 } }); ok(st.phase === 'wave' && st.level === 2 && st.ship === 1, 'S11-6: the run then starts on that level'); }
// movement only; weapons fire themselves
{
  const st = quiet(run()); const x = st.p.x; steps(st, 10, { x: 1 });
  ok(Math.abs(st.p.x - x - 10 * C.PSPEED) < 1e-9, 'moves at ship speed');
  const e = foe(st, 'chaser', st.p.x + 120, st.p.y, 100); steps(st, 60);
  ok(e.hp < 100, 'the gun fires and hits with no input');
}
// shards: multiplier, money, experience; they fade; the multiplier decays
{
  const st = quiet(run()); const e = foe(st, 'bulwark', st.p.x + 200, st.p.y, 1); e.fx = 1; e.fy = 0;   // back turned
  steps(st, 80);
  ok(st.enemies.length === 0 && st.shards.length === 5, 'a kill drops its shards: ' + st.shards.length);
  ok(st.score === 60, 'kill scores base x multiplier 1: ' + st.score);
  const life = st.shards[0].life; steps(st, 30); ok(st.shards[0].life === life - 30, 'shards age');
  for (const s of st.shards) { s.x = st.p.x + 20; s.y = st.p.y; }
  steps(st, 12);
  ok(st.money === 5 && st.stats.got === 5, 'collected shards are money');
  ok(st.mult > 5.5 && st.mult < 6, 'each shard adds 1 to the multiplier: ' + st.mult);
  const m = st.mult; steps(st, 120); ok(st.mult < m - 1, 'the multiplier decays with time');
  st.mult = 7.5; foe(st, 'chaser', st.p.x + 100, st.p.y, 0.5); steps(st, 30);
  ok(st.score === 60 + 10 * 7, 'a later kill is scaled by the multiplier: ' + st.score);
  st.shards = [{ x: 50, y: 50, vx: 0, vy: 0, life: 3, max: 300, pull: false }]; steps(st, 4);
  ok(st.shards.length === 0 && st.stats.faded >= 1, 'an uncollected shard fades');
  ok(!('xp' in st) && !('lvl' in st) && !S.UPS, 'there are no ship levels (st.level is the difficulty level, C2): a shard is multiplier and money, nothing else');
  st.p.hp = 5; st.shards = [{ x: st.p.x, y: st.p.y, vx: 0, vy: 0, life: 99, max: 300, pull: false }]; steps(st, 2);
  ok(st.p.hp === 5, 'collecting never repairs the hull');
}
// a hit costs hull and half the multiplier
{
  const st = quiet(run()); st.weapons = []; st.mult = 40; const hp = st.p.hp; foe(st, 'chaser', st.p.x, st.p.y); steps(st, 2);
  ok(st.p.hp === hp - 1 && st.mult > 19 && st.mult < 20.1, 'hit: -1 hull and the multiplier halved: ' + st.mult.toFixed(1));
}
// where shards come from shifts with the waves
{
  const drops = (w, kind, n) => { const st = run(); S.startWave(st, w); st.spawns = []; st.weapons = []; for (let i = 0; i < n; i++) foe(st, kind, 100 + (i % 20) * 36, 100 + Math.floor(i / 20) * 44, 0.01); st.bullets = []; for (const e of st.enemies) { e.fx = 1; e.fy = 0; } for (const e of st.enemies) st.bullets.push({ x: e.x - 4, y: e.y, vx: 2, vy: 0, dmg: 1e9, life: 4, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); steps(st, 3); return st.stats.dropped / n; };
  const c1 = drops(1, 'chaser', 100), c15 = drops(15, 'chaser', 100), b1 = drops(1, 'bulwark', 20), b15 = drops(15, 'bulwark', 20);
  ok(c1 === 1 && c15 > 0.35 && c15 < 0.68, 'a chaser always drops in wave 1, about half the time in wave 15: ' + c15);
  ok(b1 === 5 && b15 > 20, 'a bulwark drops 5 in wave 1 and far more in wave 15: ' + b15);
}
// overdrive: a multiplier above the wave's mark speeds the guns
{
  const shots = (mult) => { const st = quiet(run()); foe(st, 'chaser', st.p.x + 100, st.p.y, 1e6); let k = 0; for (let i = 0; i < 240; i++) { st.mult = mult; S.step(st, {}); k += st.events.filter(e => e.type === 'fire').length; } return [k, st.od]; };
  const [a, oa] = shots(1), [b, ob] = shots(S.odNeed(1) + 5);
  ok(!oa && ob && b > a * 1.2, 'overdrive fires faster: ' + a + ' -> ' + b);
}
// the leech takes shards and leaves with them unless it is killed; the hive breeds until it is destroyed
{
  let st = quiet(run()); st.weapons = []; const e = foe(st, 'leech', 200, 200); e.sp = 3;
  for (let i = 0; i < 5; i++) st.shards.push({ x: 260 + i * 30, y: 200, vx: 0, vy: 0, life: 200, max: 200, pull: false });
  steps(st, 70); ok(e.eaten === 5 && st.shards.length === 0 && st.stats.faded === 0, 'a leech eats the shards it reaches: ' + e.eaten);
  e.hp = 0.01; st.bullets.push({ x: e.x - 4, y: e.y, vx: 2, vy: 0, dmg: 1, life: 4, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); steps(st, 2);
  ok(st.shards.length === 5 && st.enemies.length === 0, 'killed, it gives back exactly what it took');
  // SAPPER (A6): goes for the floor, takes a turret or a mine apart on contact, does not set a mine off, and with no
  // floor closes slowly on the ship
  { const q = quiet(run()); q.weapons = []; q.p.x = 800; q.p.y = 500; q.posts = [{ x: 200, y: 300, cd: 1e6, dmg: 0, range: 1, fix: false, sow: 1e6 }]; q.mines = [{ x: 600, y: 100, arm: 0, life: 1e6, rad: 50, dmg: 50 }];
    const sa = foe(q, 'sapper', 150, 300, 1e6); sa.sp = 2; const x0 = sa.x; steps(q, 3);
    ok(sa.x > x0 && Math.abs(sa.y - 300) < 1, 'SAPPER: makes for the nearest turret, not the ship');
    steps(q, 40); const evs = []; ok(q.posts.length === 0, 'SAPPER: and takes it apart on contact');
    sa.x = 590; sa.y = 100; sa.mt = 0; let sapped = false; for (let i = 0; i < 20 && !sapped; i++) { S.step(q, {}); sapped = q.events.some(e => e.type === 'sap'); }
    ok(q.mines.length === 0 && sa.hp === 1e6 && sa.sh > 0, 'S13-3: a mine goes off under a SAPPER and is spent; its shield takes the blast');
    sa.mt = 0; sa.sh = 0; const d0 = Math.hypot(q.p.x - sa.x, q.p.y - sa.y); steps(q, 30); const d1 = Math.hypot(q.p.x - sa.x, q.p.y - sa.y);
    ok(d0 - d1 > 30 * 2 * 0.5 && d0 - d1 < 30 * 2 * 0.7, 'SAPPER: with no floor it closes on the ship at 60% of its pace: ' + (d0 - d1).toFixed(1)); }
  // C3: the boss comes early in waves 12 and 16, smaller; killing it does not end the run; at the bell it leaves
  { const q = quiet(run()); q.weapons = []; q.p.hp = 1e6; q.d.maxhp = 1e6; S.startWave(q, 12); let b = null;
    for (let i = 0; i < q.wlen && !b; i++) { S.step(q, {}); q.p.hp = 1e6; b = q.enemies.find(e => e.kind === 'boss'); }
    ok(b && b.mini && b.max === S.C.MINI[12] && b.r === S.C.MINI_R, 'wave 12: a smaller boss arrives, health ' + (b && b.max));
    ok(b.ward > 0 && b.mode === 'stalk', 'S11-1: it arrives warded');
    { const t = S.clone(q), m = t.enemies.find(e => e.kind === 'boss'); let n = 0; while (m.ward > 0 && n++ < 700) { S.step(t, {}); t.p.hp = 1e6; } ok(m.ward === 0 && m.mode === 'stun', 'S11-1: its ward ends when its first lunge has left it stunned (' + n + ' ticks)'); }
    const sh0 = q.shards.length; b.hp = 0.01; b.ward = 0; q.bullets.push({ x: b.x - b.r - 6, y: b.y, vx: 6, vy: 0, dmg: 5, life: 10, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); b.mode = 'stun'; steps(q, 3);
    ok(b.dead && !q.over && !q.clear && q.shards.length > sh0 + 40, 'killed, it pays in shards and the run goes on: ' + (q.shards.length - sh0));
    const r = quiet(run()); r.weapons = []; S.startWave(r, 16); let c = null; for (let i = 0; i < r.wlen && !c; i++) { S.step(r, {}); r.p.hp = 1e6; c = r.enemies.find(e => e.kind === 'boss'); }
    ok(c && c.max === S.C.MINI[16], 'wave 16: again, health ' + (c && c.max));
    for (let i = 0; i < r.wlen + 10 && r.phase === 'wave' && !r.sweep; i++) { S.step(r, {}); r.p.hp = 1e6; }
    ok(!r.enemies.some(e => e.kind === 'boss') && !r.over, 'still standing at the bell, it leaves'); }
  // DOME (s8 rework): shut, nothing hurts it; within DO.open of the ship it is open; it keeps its distance and breeds
  { const q = quiet(run()); q.weapons = []; q.p.x = 100; q.p.y = 100; const dm = foe(q, 'dome', 600, 400, 100);
    q.shells.push({ x0: 0, y0: 0, x: dm.x, y: dm.y, t: 1, max: 1, dmg: 50, rad: 40 }); steps(q, 2);
    q.bullets.push({ x: dm.x - 20, y: dm.y, vx: 6, vy: 0, dmg: 5, life: 10, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); steps(q, 4);
    ok(dm.hp === 100 && !S.domeOpen(q, dm), 'DOME: shut, a blast and a bullet do nothing');
    q.p.x = dm.x - 100; q.p.y = dm.y; ok(S.domeOpen(q, dm), 'DOME: with the ship within ' + S.DO.open + ' it is open');
    q.bullets.push({ x: dm.x - 20, y: dm.y, vx: 6, vy: 0, dmg: 5, life: 10, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); S.step(q, {}); S.step(q, {});
    ok(dm.hp < 100, 'DOME: open, a bullet does: ' + dm.hp);
    const r = quiet(run()); r.weapons = []; r.p.x = 400; r.p.y = 320; const d2 = foe(r, 'dome', 550, 320, 1e6); d2.sp = 1.3; const x0 = d2.x; steps(r, 30);
    ok(d2.x > x0, 'DOME: it backs away from a ship nearer than ' + S.DO.near);
    steps(r, S.DO.brood); ok(r.enemies.filter(e => e.dart).length >= S.DO.n, 'DOME: and throws ' + S.DO.n + ' darts every ' + S.DO.brood + ' ticks'); }
  // E4: the arenas were removed (2026-11-21); the run has no arena field
  { const o = run(); ok(o.arena === undefined && S.C.ARENAS === undefined && S.C.PILLARS === undefined, 'one arena: the open floor'); }
  // C2: levels
  // N1: each level one named condition on top of those below; no percentages
  { const LA = (id) => S.C.LV_ORDER.indexOf(id) + 1, SO = LA('soon'), FI = LA('finale'), BE = LA('bell');
    ok([...S.C.LV_ORDER].sort().join() === 'bell,double,finale,mods,soon' && S.C.LV_SAY.slice(1).every((t, i) => t === S.C.LV_TEXT[S.C.LV_ORDER[i]]), 'N1: each condition on one level, named in its order');
    const at = (l, w) => { const q = S.create(7); S.step(q, { act: { i: 0, level: l } }); S.startWave(q, w); return q; };
    const kinds = (q) => [...new Set(q.spawns.map(e => e.kind))].sort().join();
    ok(S.C.LV_SAY.length === S.C.LEVELS + 1 && S.C.LV_SAY.every(t => typeof t === 'string' && t.length > 8), 'N1: a named condition for every level');
    ok(S.C.LV_FINALE === 0 && S.C.LV_RAMP > 0 && S.C.LV_SPEED === 0 && S.C.LV_BOSS === 0, 'N1: of the percentages only the toughness step stays');
    const a = at(SO - 1, 1), b = at(SO, 1); ok(!kinds(a).includes('charger') && kinds(b).includes('charger'), 'N1 (soon, Z7): wave 1 has wave 2\'s charger: ' + kinds(b));
    const a6 = at(SO - 1, 6), b6 = at(SO, 6); ok(kinds(b6).includes('splitter') && !kinds(a6).includes('splitter') && b6.spawns.filter(e => e.kind === 'chaser').length === a6.spawns.filter(e => e.kind === 'chaser').length, 'N1 (soon): wave 6 has a later wave\'s tough kinds, its own chasers');
    const b10 = at(SO, 10), b12 = at(SO, 12); ok(!kinds(b10).includes('boss') && kinds(b12).includes('boss'), 'N1 (soon): the mini bosses stay on their waves');
    ok(kinds(at(SO, 18)) === kinds(at(0, 19)).replace('boss,', '') || kinds(at(SO, 18)) === kinds(at(0, 19)), 'N1 (soon): wave 18 takes wave 19\'s kinds, no further');
    // (the mini bosses keep their waves and are left out of the count: a kind brought sooner may meet one, and every kind
    // has been met by then, as the levels open only after a clear)
    const first = {}; for (let w = 1; w < S.C.WAVES; w++) for (const k of kinds(at(SO, w)).split(',')) if (k !== 'boss' && k !== 'chaser' && !(k in first)) first[k] = w;
    const intro = Object.values(first).sort((x, y) => x - y); ok(intro.every((v, i) => i === 0 || v !== intro[i - 1]), 'N1 (soon): still no wave introduces two new kinds: ' + JSON.stringify(first));
    const fin = (q) => q.spawns.filter(e => e.kind === 'chaser').map(e => e.t).sort((x, y) => y - x);
    const f2 = at(FI - 1, 10), f3 = at(FI, 10), fa = (q) => { const L = q.wlen; return q.spawns.filter(e => e.t < 0.7 * L).length; };
    ok(fa(f3) > fa(f2) && f3.spawns.length === f2.spawns.length, 'N1 (finale): the finales come earlier (spawns before 70% of wave 10: ' + fa(f2) + ' -> ' + fa(f3) + '), as many');
    const e0 = foe(quiet(at(0, 10)), 'splitter', 300, 300), e5 = foe(quiet(at(5, 10)), 'splitter', 300, 300); ok(e5.max > e0.max * 1.2 && Math.abs(e5.sp - e0.sp) < 1e-9, 'N1: a kind tougher at level 5 (as ' + (5 * S.C.LV_RAMP) + ' waves later), no faster: ' + e0.max.toFixed(1) + ' -> ' + e5.max.toFixed(1));
    ok(S.repairCost(at(5, 10)) === S.repairCost(at(0, 10)), 'N1: prices the same at every level (s10)');
    const bell = (l) => { const q = quiet(at(l, 3)); q.p.x = 700; q.p.y = 500; q.shards.push({ x: 100, y: 100, vx: 0, vy: 0, v: 5, life: 600 }); q.wt = q.wlen - 1; S.step(q, {}); return [q.sweep > 0, q.shards.filter(s => s.x === 100 && s.y === 100).length]; };
    { const b4 = bell(BE - 1), b5 = bell(BE); ok(b4[0] && b5[0] && b4[1] === 1 && b5[1] === 0, JSON.stringify([b4, b5]) + ' ' + 'N1 (bell): the bell takes the shards on the floor (the level below keeps them)'); } }
  { const m = S.create(7); m.cur.c = S.SHIPS.length - 1; S.step(m, { start: { open: 3 } }); S.step(m, { ok: 1 }); ok(m.phase === 'ship' && m.cur.r === 1 && m.level === 3, 'ship select (s18): OK on a ship goes to the level step when a level is open');
    S.step(m, { nav: 'r' }); ok(m.level === 3, 'ship select (s18): no further than the highest opened'); S.step(m, { nav: 'l' }); S.step(m, { nav: 'l' }); ok(m.level === 1, 'ship select (s18): left and right along the levels');
    S.step(m, { back: 1 }); ok(m.cur.r === 0 && m.phase === 'ship' && m.cur.c === S.SHIPS.length - 1, 'ship select (s18): back returns to the ships, the same ship');
    S.step(m, { ok: 1 }); S.step(m, { ok: 1 }); ok(m.level === 1 && m.ship === S.SHIPS.length - 1 && m.phase === 'wave', 'ship select (s18): OK on the level starts the run');
    const z = S.create(7); z.cur.c = 2; S.step(z, { ok: 1 }); ok(z.phase === 'wave' && z.ship === 2 && z.level === 0, 'ship select (s18): no level open, OK on a ship starts at once');
    const y = S.create(7); S.step(y, { act: { open: 5, level: 4 } }); S.step(y, { act: { i: 5 } }); ok(y.phase === 'wave' && y.ship === 5 && y.level === 4, 'ship select: an act picks at once (the policies, replays)'); }
  // T1: a run's start condition is in the state and the hash, by create or by the first input only
  { const a = S.create(7, { open: 3 }), b = S.create(7), c = S.create(7);
    ok(a.start.open === 3 && a.open === 3 && a.level === 3 && b.start.open === 0 && b.level === 0, 'T1: create(seed, start) holds the levels opened; the ship select starts on the highest');
    ok(S.hash(a) !== S.hash(b), 'T1: the start condition is in the hash');
    S.step(a, {}); S.step(b, { start: { open: 3 } }); ok(S.hash(a) === S.hash(b) && b.start.open === 3, 'T1: the first input carrying a start equals create(seed, start)');
    S.step(c, {}); S.step(c, { start: { open: 3 } }); ok(c.start.open === 0 && c.open === 0, 'T1: a start after the first step is refused');
    ok(S.create(1, { open: 99 }).start.open === S.C.LEVELS && S.create(1, { open: -2 }).start.open === 0 && S.create(1, { open: 'x' }).start.open === 0, 'T1: the levels opened bounded to 0 to C.LEVELS');
    const d = S.create(7); S.step(d, { act: { open: 5, level: 4 } }); ok(d.open === 0, 'T1: act.open (before 39) no longer opens levels'); }
  // N2, G3: the start names the ships open and each ship's levels; a ship not open is never picked
  { const lv = S.SHIPS.map((_, i) => i === 2 ? 3 : 0), a = S.create(7, { ships: 6, lv }), N = S.SHIPS.length;
    ok(a.start.ships === 6 && a.start.lv[2] === 3 && a.start.open === 3 && S.lvTop(a, 2) === 3 && S.lvTop(a, 0) === 0, 'N2: each ship its own levels');
    ok(S.create(7).start.ships === N && S.create(7).start.lv === null && S.hash(S.create(7)) === S.hash(S.create(7, {})), 'G3: the default start opens every ship (the policies, the tools)');
    ok(S.hash(a) !== S.hash(S.create(7, { ships: 6 })) && S.hash(S.create(7, { ships: 6 })) !== S.hash(S.create(7)), 'G3, N2: ships and levels in the hash');
    const b = S.create(7, { ships: 6, lv }); b.cur.c = 6; S.step(b, { ok: 1 }); ok(b.phase === 'ship' && b.cur.r === 0, 'G3: OK on a ship not open does nothing');
    S.step(b, { act: { i: 10 } }); ok(b.phase === 'ship', 'G3: an act cannot pick a ship not open either');
    const c = S.create(7, { ships: 6, lv }); c.cur.c = 0; S.step(c, { ok: 1 }); ok(c.phase === 'wave' && c.level === 0, 'N2: a ship with no level open starts at once at level 0 (another ship has level 3)');
    const e = S.create(7, { ships: 6, lv }); e.cur.c = 2; S.step(e, { ok: 1 }); ok(e.cur.r === 1 && e.level === 3, 'N2: the level step for a ship with levels, on its highest');
    S.step(e, { nav: 'r' }); ok(e.level === 3, 'N2: no further than that ship\'s highest');
    ok(S.create(1, { ships: 99 }).start.ships === N && S.create(1, { ships: 0 }).start.ships >= 1 && S.create(1, { lv: [9, -1] }).start.lv[0] === S.C.LEVELS, 'G3, N2: bounded'); }
  // E1: the five weapons added in 20
  { const q = quiet(run()); q.weapons = gun('glaive', 1); q.p.x = 300; q.p.y = 320; const e = foe(q, 'hive', 420, 320, 1e6); const h0 = e.hp; let hits = 0, back = false;
    for (let i = 0; i < 80; i++) { const b = q.bullets.find(x => x.k === 'glaive'); const h = e.hp; S.step(q, {}); if (e.hp < h) hits++; if (b && b.ret < 0) back = true; q.weapons[0].cd = 999; }
    ok(back && hits >= 2 && !q.bullets.some(x => x.k === 'glaive'), 'GLAIVE: thrown, it comes back and cuts both ways, and is caught: hits ' + hits); }
  { const dm = (still) => { const q = quiet(run()); q.weapons = gun('anchor', 1); q.p.still = still; const e = foe(q, 'hive', q.p.x + 100, q.p.y, 1e6); for (let i = 0; i < 30; i++) S.step(q, still ? {} : { x: (i & 1) ? 1 : -1 }); return 1e6 - e.hp; };
    const a = dm(0), b = dm(500); ok(b > a * 3, 'ANCHOR: standing still it hits about four times as hard: ' + a.toFixed(1) + ' -> ' + b.toFixed(1)); }
  { const q = quiet(run()); q.weapons = gun('rampart', 1); q.p.x = 480; q.p.y = 320; const e = foe(q, 'hive', 60, 320, 1e6); let x0 = null, burst = null;
    for (let i = 0; i < 20 && !burst; i++) { S.step(q, {}); const b = q.bullets.find(x => x.k === 'rampart'); if (b && x0 === null) x0 = b.x - b.vx; burst = q.events.find(x => x.type === 'blast' && x.src === 'rampart'); }
    ok((x0 !== null && x0 < 1) || (burst && burst.x < e.x), 'RAMPART: the bolt comes from the wall nearest its target');
    ok(burst && e.hp < 1e6, 'RAMPART: and bursts on it'); }
  { const dm = (mult) => { const q = quiet(run()); q.weapons = gun('censer', 1); q.mult = mult; const e = foe(q, 'hive', q.p.x + 100, q.p.y, 1e6); for (let i = 0; i < 30; i++) { q.mult = mult; S.step(q, {}); } return 1e6 - e.hp; };
    ok(dm(200) > dm(1) * 3, 'CENSER: it grows with the multiplier'); }
  { const q = quiet(run()); q.weapons = gun('toll', 1); q.weapons[0].at = 0; const e = foe(q, 'hive', q.p.x + 50, q.p.y, 1e6); q.sg = S.WEAPONS.toll.count[1] - 1; S.step(q, {}); ok(e.hp === 1e6, 'TOLL: nothing before its count of shards');
    q.sg++; S.step(q, {}); ok(e.hp < 1e6 && q.events.some(x => x.type === 'blast' && x.src === 'toll'), 'TOLL: a ring round the ship when the count is reached'); }
  // HOUND (A6): straight at the ship, nearly as fast as it flies
  { const q = quiet(run()); q.weapons = []; q.wave = 13; const e = foe(q, 'hound', q.p.x + 300, q.p.y); e.sp = C.PSPEED * 0.96; const d0 = e.x - q.p.x; steps(q, 30, { x: -1 });
    ok(e.x - q.p.x > d0 && e.x - q.p.x < d0 + 30, 'HOUND: a VECTOR flying away keeps ahead of it, only just: ' + d0 + ' -> ' + (e.x - q.p.x).toFixed(0)); }
  // BORER (s9): under the floor nothing reaches it; near the ship it marks the ship's spot and comes up there
  { const q = quiet(run()); q.weapons = []; q.p.x = 480; q.p.y = 320; q.p.inv = 0; const id = q.nid; q.warns.push({ x: 150, y: 320, kind: 'borer', t: 1 }); S.step(q, {});
    const m = q.moles.find(e => e.id === id);
    ok(m && !q.enemies.some(e => e.id === id), 'BORER: it goes straight under the floor (not among the enemies)');
    q.shells.push({ x0: 0, y0: 0, x: m.x, y: m.y, t: 1, max: 1, dmg: 50, rad: 60 }); steps(q, 2); ok(m.hp === m.max, 'BORER: under the floor a blast does nothing');
    let marked = null; for (let i = 0; i < 600 && !marked; i++) { S.step(q, {}); if (m.mode === 1) marked = { x: m.tx, y: m.ty, t: m.mt }; }
    ok(marked && Math.hypot(marked.x - q.p.x, marked.y - q.p.y) < 1, 'BORER: within ' + S.BU.lock + ' it marks where the ship is');
    const hp0 = q.p.hp; let hurt = null; for (let i = 0; i < S.BU.rise + 2 && !hurt; i++) { S.step(q, {}); hurt = q.events.find(e => e.type === 'hurt'); }
    ok(hurt && hurt.cause === 'borer' && q.p.hp < hp0 && q.enemies.includes(m), 'BORER: a ship still standing there is hit as it comes up');
    const r = quiet(run()); r.weapons = []; r.p.x = 480; r.p.y = 320; const id2 = r.nid; r.warns.push({ x: 300, y: 320, kind: 'borer', t: 1 }); S.step(r, {});
    const m2 = r.moles.find(e => e.id === id2); for (let i = 0; i < 600 && m2.mode !== 1; i++) S.step(r, {});
    const hp1 = r.p.hp; for (let i = 0; i < S.BU.rise + 2; i++) S.step(r, { y: 1 });
    ok(r.p.hp === hp1 && r.enemies.includes(m2), 'BORER: a ship that moved off is not hit, and it stands in the open');
    r.p.y = 100; r.bullets.push({ x: m2.x - 20, y: m2.y, vx: 6, vy: 0, dmg: 1, life: 10, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }); const h2 = m2.hp; steps(r, 4);
    ok(m2.hp < h2, 'BORER: up, it can be hurt');
    steps(r, S.BU.up); ok(!r.enemies.some(e => e.id === id2) && r.moles.some(e => e.id === id2), 'BORER: alive after ' + S.BU.up + ' ticks it goes under again');
    // (s24) it marks where the ship is heading, half a second on; the ground it comes up through burns for two seconds
    { const a = quiet(run()); a.weapons = []; a.p.x = 300; a.p.y = 320; a.p.inv = 0; const ia = a.nid; a.warns.push({ x: 150, y: 320, kind: 'borer', t: 1 }); S.step(a, {});
      const ma = a.moles.find(e => e.id === ia); let mk = null;
      for (let i = 0; i < 600 && !mk; i++) { S.step(a, { y: i % 60 < 30 ? 1 : -1 }); if (ma.mode === 1) mk = { tx: ma.tx, ty: ma.ty, px: a.p.x, py: a.p.y, mx: a.p.mx, my: a.p.my }; }
      ok(mk && Math.abs(mk.ty - (mk.py + mk.my * S.BU.lead)) < 1 && Math.abs(mk.my) > 1, 'BORER (s24): it marks where the moving ship will be ' + S.BU.lead + ' ticks on: ' + JSON.stringify(mk));
      let up = false; for (let i = 0; i < S.BU.rise + 2 && !up; i++) { S.step(a, {}); up = a.events.some(e => e.type === 'erupt'); }
      ok(up && a.burns.length === 1, 'BORER (s24): coming up, it leaves a burning zone');
      a.p.x = a.burns[0].x + S.BU.zone - 2; a.p.y = a.burns[0].y; a.p.inv = 0; const h3 = a.p.hp; S.step(a, {});
      ok(a.p.hp < h3 && a.events.some(e => e.type === 'hurt' && e.cause === 'borer'), 'BORER (s24): a ship inside the zone is hurt');
      a.p.x += 2 * S.BU.zone; a.p.inv = 0; steps(a, 3); const z = a.burns[0]; a.p.inv = 0; a.p.x = z.x + S.BU.zone + S.C.PR + 2; const h4 = a.p.hp; S.step(a, {}); ok(a.p.hp === h4, 'BORER (s24): just outside the zone, not hurt');
      steps(a, S.BU.burn); ok(a.burns.length === 0, 'BORER (s24): the zone is gone after ' + S.BU.burn + ' ticks');
      a.burns.push({ x: 100, y: 100, life: 50 }); S.startWave(a, a.wave + 1); ok(a.burns.length === 0, 'BORER (s24): a new wave starts with no zone'); }
    r.wt = r.wlen - 1; S.step(r, {}); ok(r.moles.length === 0, 'BORER: the bell takes those under the floor too'); }
  st = quiet(run()); st.weapons = []; const f = foe(st, 'leech', 60, 300); f.sp = 3; f.eaten = S.LE.full - 1; st.shards.push({ x: 80, y: 300, vx: 0, vy: 0, life: 200, max: 200, pull: false }); steps(st, 12);
  ok(f.flee, 'full, it turns for the wall'); steps(st, 40); ok(st.enemies.length === 0 && st.stats.stolen === S.LE.full, 'and is gone with them: ' + st.stats.stolen);
  st = quiet(run()); st.weapons = []; const h = foe(st, 'hive', 150, 150); const x0 = h.x; steps(st, S.HV.first + 2);
  ok(st.enemies.filter(q => q.kind === 'chaser').length === S.HV.brood && h.x === x0, 'a hive stays put and breeds chasers');
  const gap1 = h.mt; h.mode = 1200; h.mt = 1; steps(st, 2); ok(h.mt < gap1, 'and breeds faster the longer it lives: ' + gap1 + ' -> ' + h.mt);
}
// POST: a turret stays where the ship was
{
  const st = quiet(run()); st.weapons = gun('post'); const e = foe(st, 'chaser', 700, 500, 1e6); st.weapons[0].cd = 0; S.step(st, {});
  ok(st.posts.length === 1 && st.posts[0].x === st.p.x, 'POST leaves a turret at the ship');
  const px = st.posts[0].x; steps(st, 60, { x: -1 }); ok(st.posts[0].x === px && st.p.x < px - 100, 'it stays when the ship leaves');
  e.x = px + 150; e.y = st.posts[0].y; steps(st, 40); ok(e.hp < 1e6 && st.stats.dmg.post > 0, 'and fires on what comes near it');
  st.weapons[0].cd = 0; S.step(st, {}); ok(st.posts.length === 1, 'tier I keeps one turret: the old one is replaced');
}
// the shield stops bullets from the front only; blasts ignore it
{
  const st = quiet(run()); const e = foe(st, 'bulwark', st.p.x + 150, st.p.y, 50); steps(st, 90);
  ok(e.hp === 50, 'bullets into the curved front are stopped');
  e.fx = 1; e.fy = 0; steps(st, 60); ok(e.hp < 50, 'bullets into the back land');
  const s2 = quiet(run()); s2.weapons = gun('mortar'); const e2 = foe(s2, 'bulwark', s2.p.x + 150, s2.p.y, 50); steps(s2, 90);
  ok(e2.hp < 50, 'a mortar blast ignores the shield');
}
// what the enemies do: every one of them attacks by touch
{
  let st = quiet(run()); let e = foe(st, 'chaser', 100, 100); e.sp = 2; const d0 = Math.hypot(e.x - st.p.x, e.y - st.p.y); steps(st, 20);
  ok(Math.hypot(e.x - st.p.x, e.y - st.p.y) < d0 - 30 || st.enemies.length === 0, 'chaser closes in');
  st = quiet(run()); st.weapons = []; e = foe(st, 'charger', st.p.x + 200, st.p.y); steps(st, 2);
  ok(e.mode === 1, 'charger stops to aim inside its range'); steps(st, S.CH.wind + 2); ok(e.mode === 2, 'then lunges');
  const hp = st.p.hp; steps(st, 30); ok(st.p.hp === hp - 1 && st.p.inv > 0, 'standing on the line costs 1 hull and grants a moment of safety');
  st = quiet(run()); st.weapons = []; e = foe(st, 'launcher', st.p.x + 300, st.p.y); e.mt = 1; steps(st, 2);
  const dart = st.enemies.find(q => q.dart);
  ok(dart && dart.kind === 'chaser' && st.enemies.length === 2, 'launcher throws a dart, a body and not a bullet');
  const hp2 = st.p.hp; steps(st, 120); ok(st.p.hp === hp2 - 1 && !st.enemies.some(q => q.dart && q.id === dart.id), 'a dart that lands costs 1 hull and is spent');
  st = quiet(run()); e = foe(st, 'launcher', st.p.x + 300, st.p.y, 1e6); e.mt = 1; steps(st, 40);
  ok(st.stats.kills >= 1 && st.shards.length === 0 && st.score === 0 && st.mult === 1, 'a dart shot down gives nothing');
  st = quiet(run()); st.weapons = gun('mortar', 3); e = foe(st, 'splitter', st.p.x + 200, st.p.y, 1); steps(st, 45);
  ok(st.enemies.filter(q => q.kind === 'chaser' && q.small).length === 3, 'splitter bursts into three chasers that outlive the blast');
  { const q = quiet(run()); const sp = foe(q, 'splitter', q.p.x + 300, q.p.y, 1); q.weapons = []; S.damage(q, sp, 5, sp.x, sp.y, 'pulse');
    const kids = q.enemies.filter(c => c.small && !c.dead); const k0 = kids.map(c => c.hp); S.blast(q, sp.x, sp.y, 200, 99, false, 'mortar');
    ok(kids.length === 3 && kids.every((c, i) => !c.dead && c.hp === k0[i] && c.ward === S.SPLIT.ward), 'S11-2: a SPLITTER\'s children cannot be hurt as they are born (a blast on the spot leaves them whole)');
    steps(q, S.SPLIT.fly + 1); const far = kids.map(c => Math.hypot(c.x - sp.x, c.y - sp.y));
    ok(far.every(d => d > 35), 'S11-2: they are thrown clear of the body: ' + far.map(d => d.toFixed(0)).join(' '));
    steps(q, S.SPLIT.ward); S.damage(q, kids[0], 5, 0, 0, 'pulse'); ok(kids[0].dead, 'S11-2: and can be hurt once landed'); }
  { const q = quiet(run()); q.weapons = []; q.warns.push({ x: q.p.x + 280, y: q.p.y, kind: 'charger', t: 1 }); S.step(q, {}); const c = q.enemies.find(e => e.kind === 'charger');
    ok(c && c.ward === S.WARD.charger - 1, 'S11-1: a charger arrives warded');
    const h = c.hp; S.damage(q, c, 99, c.x, c.y, 'pulse'); ok(!c.dead && c.hp === h && q.events.some(v => v.type === 'shrug'), 'S11-1: warded, nothing hurts it, and the hit is shrugged off');
    let lunged = false, t = 0; while (t++ < 200 && c.ward > 0) { S.step(q, {}); if (c.mode === 2) lunged = true; q.p.hp = 99; }
    ok(lunged && c.ward === 0, 'S11-1: the ward ends when its first lunge ends (' + t + ' ticks)'); S.damage(q, c, 1e9, c.x, c.y, 'pulse'); ok(c.dead, 'S11-1: then it can be killed'); }
  { const q = quiet(run()); q.weapons = []; q.warns.push({ x: q.p.x + 400, y: q.p.y, kind: 'launcher', t: 1 }); S.step(q, {}); const l = q.enemies.find(e => e.kind === 'launcher');
    let t = 0; while (t++ < 300 && l.ward > 0) S.step(q, {}); ok(l.ward === 0 && q.enemies.some(e => e.dart), 'S11-1: a launcher is warded until its first dart (' + t + ' ticks)'); }
  { const q = quiet(run()); q.weapons = []; q.warns.push({ x: q.p.x + 500, y: q.p.y + 300, kind: 'hound', t: 1 }); S.step(q, {}); const h = q.enemies.find(e => e.kind === 'hound');
    ok(h.ward === 0 && !S.WARD.hound && !S.WARD.sapper && !S.WARD.leech, 'S11-9 to 11: the hound, sapper and leech arrive open');
    q.warns.push({ x: q.p.x + 400, y: q.p.y, kind: 'bulwark', t: 1 }); S.step(q, {}); ok(q.enemies.find(e => e.kind === 'bulwark').ward === 0, 'S11-1: kinds with no act to protect arrive open (bulwark)'); }
  // S11-9 HOUND: a bullet coming at it sends it across the bullet's line; a blast still reaches it
  { const q = quiet(run()); q.weapons = []; q.wave = 13; const h = foe(q, 'hound', q.p.x + 300, q.p.y, 1e6); h.sp = C.PSPEED * 0.96;
    const y0 = h.y; q.bullets.push({ x: q.p.x + 200, y: q.p.y, vx: 10, vy: 0, dmg: 1, life: 30, max: 30, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' });
    steps(q, 2); const moved = Math.abs(h.y - y0); steps(q, 6);
    ok(q.events.length >= 0 && h.dodges >= 1 && Math.abs(h.y - y0) > 20, 'S11-9: under fire a HOUND moves across the line of the shot: ' + (h.y - y0).toFixed(1) + ' (after 2 ticks ' + moved.toFixed(1) + ')');
    const q2 = quiet(run()); q2.weapons = []; const h2 = foe(q2, 'hound', q2.p.x + 300, q2.p.y, 1e6); h2.sp = C.PSPEED * 0.96; const y2 = h2.y; steps(q2, 8);
    ok(Math.abs(h2.y - y2) < 0.5 && !h2.dodges, 'S11-9: not under fire it runs straight');
    S.step(q, {}); const hp = h.hp; S.blast(q, h.x, h.y, 40, 5, false, 'mortar');   // (the grid is scratch shared by states: step q first)
    ok(h.hp < hp, 'S11-9: a blast still reaches it'); }
  // S11-10 SAPPER: the floor never hurts it; with no floor it throws traps where the ship is heading; they outlive it
  { const q = quiet(run()); q.weapons = []; const sa = foe(q, 'sapper', q.p.x + 200, q.p.y, 50); sa.sp = 0;
    let soaks = 0; for (const src of ['post', 'mine', 'link', 'bramble']) { q.t += 20; S.damage(q, sa, 10, sa.x, sa.y, src); soaks += q.events.filter(v => v.type === 'soak').length; q.events.length = 0; }
    ok(sa.hp === 50 && sa.sh === S.SA.plant && soaks === 4, 'S13-3: turrets, mines, links and thorns do not hurt a SAPPER; each raises its shield (' + soaks + ' soaks)');
    sa.sh = 0; q.posts = [{ x: q.p.x + 120, y: q.p.y, cd: 0, dmg: 5, range: 400, fix: false, sow: 1e6 }]; sa.mt = 1e6; let sk = false; for (let i = 0; i < 40 && !sk; i++) { S.step(q, {}); sk = sa.sh > 0; }
    ok(sa.hp === 50 && sk && q.stats.postShots > 0, 'S13-3: a turret fires at a SAPPER, and the shot is spent on its shield');
    q.posts = []; q.bullets = []; sa.mt = 0; sa.sp = 1.5; const sx = sa.x, sy = sa.y; steps(q, S.SA.plant - 2); ok(Math.hypot(sa.x - sx, sa.y - sy) < 0.01, 'S13-3: shielding, it stands still');
    steps(q, 6); ok(Math.hypot(sa.x - sx, sa.y - sy) > 1, 'S13-3: and walks on when the shield is down');
    S.damage(q, sa, 10, sa.x, sa.y, 'post'); const x2 = sa.x, y2 = sa.y; steps(q, 10); ok(sa.hp === 50 && sa.sh === 0 && Math.hypot(sa.x - x2, sa.y - y2) > 1, 'S13-3: hit again soon after, the shield takes it but it does not stop again');
    steps(q, S.SA.walk); S.damage(q, sa, 10, sa.x, sa.y, 'post'); ok(sa.sh === S.SA.plant, 'S13-3: after walking ' + S.SA.walk + ' ticks it plants again'); sa.sp = 0; sa.sh = 0;
    S.damage(q, sa, 10, sa.x, sa.y, 'pulse'); ok(sa.hp === 40, 'S11-10: the ship\'s own guns do hurt it');
    sa.mt = 0; sa.x = q.p.x + 200; sa.y = q.p.y; sa.thrown = 0; q.traps = []; sa.lay = S.SA.first - 1; let thrown = null; for (let i = 0; i < 5 && !thrown; i++) { S.step(q, { x: 1 }); thrown = q.events.find(v => v.type === 'throw'); }
    ok(thrown && q.traps.length === 1 && thrown.tx > q.p.x + 40, 'S11-10: with no floor it throws a trap ahead of the moving ship: ' + (thrown ? (thrown.tx - q.p.x).toFixed(0) : '-'));
    sa.hp = 0.001; S.damage(q, sa, 1, sa.x, sa.y, 'pulse'); ok(sa.dead && q.traps.length === 1, 'S11-10: its trap outlives it');
    ok(S.SA.fly >= 60, 's17: a trap flies a full second before it lands (a ship standing still sees it coming)');
    const tp = q.traps[0]; steps(q, S.SA.fly + 1); ok(tp.fly === 0 && tp.arm > 0, 'S11-10: the trap lands and arms');
    q.p.x = tp.x; q.p.y = tp.y; q.p.inv = 0; const hp0 = q.p.hp; S.step(q, {}); ok(q.p.hp === hp0, 'S11-10: unarmed, it does not hurt');
    q.p.x = tp.x + 200; steps(q, S.SA.arm); q.p.inv = 0; q.p.x = tp.x; q.p.y = tp.y; const hp1 = q.p.hp; S.step(q, {}); ok(q.p.hp < hp1 && q.traps.length === 0 && q.events.some(v => v.type === 'trap'), 'S11-10: armed, it hurts the ship that touches it and is spent');
    // S13-1: a trap lives SA.life ticks once armed, then goes off: a ship inside its blast is hurt once, one outside is not
    { const t = quiet(run()); t.weapons = []; t.p.x = 300; t.p.y = 300;
      t.traps = [{ x: 400, y: 300, x0: 400, y0: 300, tx: 400, ty: 300, fly: 0, arm: 0, life: S.SA.life, by: -1 }];
      t.p.x = 400 + S.SA.r + S.C.PR + 15; steps(t, S.SA.life - 1); ok(t.traps.length === 1, 'S13-1: a trap is still there one tick before its time');
      t.p.inv = 0; const h0 = t.p.hp; S.step(t, {}); const pop = t.events.find(v => v.type === 'pop');
      ok(!t.traps.length && pop && pop.r === S.SA.boom && t.p.hp < h0, 'S13-1: at its time it goes off, and a ship within ' + S.SA.boom + ' of it is hurt (' + (h0 - t.p.hp) + ')');
      const u = quiet(run()); u.weapons = []; u.traps = [{ x: 400, y: 300, x0: 400, y0: 300, tx: 400, ty: 300, fly: 0, arm: 0, life: 1, by: -1 }]; u.p.x = 400 + S.SA.boom + S.C.PR + 2; u.p.y = 300; u.p.inv = 0; const h1 = u.p.hp; S.step(u, {});
      ok(u.p.hp === h1 && u.events.some(v => v.type === 'pop') && !u.traps.length, 'S13-1: a ship just outside the blast is not hurt, and the trap is gone');
      ok(S.SA.life <= 300 && S.SA.warn < S.SA.life, 'S13-1: a trap lasts ' + (S.SA.life / 60).toFixed(1) + ' s, the last ' + (S.SA.warn / 60).toFixed(1) + ' s a warning'); }
    // bounds: per sapper and on the field
    const r = quiet(run()); r.weapons = []; r.p.inv = 1e6; const s2 = foe(r, 'sapper', r.p.x + 200, r.p.y, 1e6); s2.sp = 0; steps(r, S.SA.first + S.SA.gap * 6);
    ok(r.traps.length === S.SA.per && s2.thrown >= 6, 'S11-10: at most ' + S.SA.per + ' traps of one sapper (' + r.traps.length + ' of ' + s2.thrown + ' thrown)');
    for (let i = 0; i < 6; i++) { const z = foe(r, 'sapper', r.p.x - 200 + i * 60, r.p.y - 200, 1e6); z.sp = 0; } steps(r, S.SA.first + S.SA.gap * 4);
    ok(r.traps.length === S.SA.cap, 'S11-10: at most ' + S.SA.cap + ' on the field: ' + r.traps.length);
    r.wt = r.wlen; S.step(r, {}); ok(r.traps.length === 0, 'S11-10: the bell takes them');
    // a floor out: it goes for the floor and throws nothing
    const f = quiet(run()); f.weapons = []; f.posts = [{ x: f.p.x - 300, y: f.p.y, cd: 1e6, dmg: 0, range: 1, fix: false, sow: 1e6 }]; const s3 = foe(f, 'sapper', f.p.x + 200, f.p.y, 1e6); s3.sp = 1; steps(f, 120);
    ok(!f.traps.length, 'S11-10: while the ship has a floor out it throws no trap'); }
  // S11-4 LOOM: it keeps its distance and casts a ring round the ship that closes, gap toward it; the ring outlives it
  { const q = quiet(run()); q.weapons = []; q.p.inv = 0; const l = foe(q, 'loom', q.p.x + 300, q.p.y, 1e6); l.sp = 1.4; let cast = null;
    for (let i = 0; i < S.LO.first + 5 && !cast; i++) { S.step(q, {}); cast = q.events.find(v => v.type === 'cast'); }
    ok(cast && q.loops.length === 1 && Math.abs(q.loops[0].x - q.p.x) < 1 && q.loops[0].gx > 0.9, 'S11-4: a LOOM casts a ring round the ship, its gap toward the loom');
    const ring = q.loops[0]; S.step(q, {}); ok(q.loops.length === 1, 'S11-4: one ring of its own at a time');
    l.hp = 0.001; S.damage(q, l, 1, l.x, l.y, 'pulse'); ok(l.dead && q.loops.length === 1, 'S11-4: the ring outlives the loom');
    // standing still in the middle: the ring closes on the ship and hurts it
    const a = S.clone(q), hp0 = a.p.hp; let t = 0; while (t++ < 400 && a.p.hp === hp0) { S.step(a, {}); a.p.x = ring.x; a.p.y = ring.y; }
    ok(a.p.hp < hp0 && a.loops.length === 0 && t > S.LO.tele + 100, 'S11-4: a ship that stays inside is hurt when the ring reaches it (' + t + ' ticks), and the ring is spent');
    // leaving through the gap: no hit
    const b = S.clone(q), hp1 = b.p.hp; for (let i = 0; i < 150; i++) S.step(b, { x: 1 }); ok(b.p.hp === hp1, 'S11-4: leaving through the gap costs nothing');
    // leaving the other way once it closes: hurt
    const c = S.clone(q), hp2 = c.p.hp; steps(c, S.LO.tele); for (let i = 0; i < 150 && c.p.hp === hp2; i++) S.step(c, { x: -1 }); ok(c.p.hp < hp2, 'S11-4: crossing it away from the gap hurts');
    // telegraph: crossing it while it is only shown costs nothing
    const d = S.clone(q); d.loops[0].t = 0; d.loops[0].R = 30; const hp3 = d.p.hp; for (let i = 0; i < 12; i++) S.step(d, { x: -1 }); ok(d.p.hp === hp3, 'S11-4: while it is only shown it does not hurt');
    q.wt = q.wlen; S.step(q, {}); ok(q.loops.length === 0, 'S11-4: the bell takes the rings');
    const r = quiet(run()); r.weapons = []; r.p.inv = 1e9; for (let i = 0; i < 9; i++) { const z = foe(r, 'loom', 100 + i * 90, 80, 1e6); z.sp = 0; } steps(r, S.LO.first + 10);
    ok(r.loops.length === 1, 'S11-4: never a second ring round a ship already inside one: ' + r.loops.length);
    let most = 0; for (let i = 0; i < 300; i++) { r.p.x = 120 + (i * 37) % 720; r.p.y = 200 + (i * 53) % 400; S.step(r, {}); most = Math.max(most, r.loops.length); }
    ok(most <= S.LO.cap && most > 1, 'S11-4: at most ' + S.LO.cap + ' rings on the field: ' + most); }
  // S11-11 LEECH: it goes for the shard far from the ship, and keeps away from the ship
  { const q = quiet(run()); q.weapons = []; q.p.x = 400; q.p.y = 300; const l = foe(q, 'leech', 600, 300); l.sp = 3;
    q.shards.push({ x: 560, y: 300, vx: 0, vy: 0, life: 900, max: 900, pull: false }, { x: 900, y: 300, vx: 0, vy: 0, life: 900, max: 900, pull: false });
    steps(q, 3); ok(l.x > 600, 'S11-11: a LEECH goes for the shard far from the ship, not the one nearest itself');
    const r = quiet(run()); r.weapons = []; r.p.x = 400; r.p.y = 300; const m = foe(r, 'leech', 500, 300); m.sp = 3; const d0 = m.x - r.p.x; steps(r, 10);
    ok(m.x - r.p.x > d0 + 20, 'S11-11: within ' + S.LE.shy + ' of the ship it backs away: ' + d0 + ' -> ' + (m.x - r.p.x).toFixed(0));
    m.sp = 99; const x0 = m.x; S.step(r, {}); ok(m.x - x0 <= C.PSPEED * S.LE.back + 1e-9, 'S11-11: backing off it is slower than a plain hull, however fast it is'); }
  st = run(); S.startWave(st, 19); st.spawns = [];
  const c19 = foe(st, 'chaser', 50, 50), b19 = foe(st, 'bulwark', 60, 600);
  ok(c19.max < 30 && b19.max > 300, 'late fodder stays light, the tough kinds grow: ' + c19.max.toFixed(1) + ' / ' + b19.max.toFixed(0));
}
// a tier adds projectiles
{
  const fired = (k, tier) => { const st = quiet(run()); st.weapons = gun(k, tier); foe(st, 'chaser', st.p.x + 100, st.p.y, 1e6); foe(st, 'chaser', st.p.x - 140, st.p.y, 1e6); foe(st, 'chaser', st.p.x, st.p.y + 160, 1e6); st.bullets = []; st.mines = []; st.shells = []; st.weapons[0].cd = 0; S.step(st, {}); return st; };
  ok(fired('pulse', 1).bullets.length === 1 && fired('pulse', 3).bullets.length === 3 && fired('pulse', 5).bullets.length === 5, 'PULSE: 1, 3 and 5 barrels');
  ok(fired('scatter', 1).bullets.length === 6 && fired('scatter', 3).bullets.length === 12, 'SCATTER: 6 and 12 pellets');
  const l2 = fired('lance', 2).bullets; ok(l2.length === 2 && l2[0].vy !== l2[1].vy, 'LANCE II: two bolts at two targets');
  ok(fired('mortar', 3).shells.length === 3, 'MORTAR III: three shells at separate crowds');
  ok(fired('mine', 2).mines.length === 2, 'MINE II: two mines');
  ok(S.WEAPONS.blades.count[3] === 4, 'BLADES III: four blades');
}
// bullet behaviour and aim
{
  const far = (items) => { const st = quiet(run()); Object.assign(st.items, items); S.derive(st); const a = foe(st, 'chaser', st.p.x + 60, st.p.y, 500), b = foe(st, 'chaser', st.p.x - 245, st.p.y, 400); steps(st, 70); return [a, b, st]; };
  let [a, b] = far({}); ok(a.hp < 500 && b.hp === 400, 'PULSE aims at the nearest');
  [a, b] = far({ far: 1 }); ok(a.hp === 500 && b.hp < 400, 'FAR SIGHT aims at the farthest');
  [a, b] = far({ weak: 1 }); ok(a.hp === 500 && b.hp < 400, 'CULLER aims at the weakest');
  let st; [a, b, st] = far({ head: 1 }); ok(a.hp === 500 && b.hp === 400 && st.p.fy === -1, 'BOWSPRIT fires along the heading, not at a target');
  st = quiet(run()); st.items.pierce = 1; S.derive(st); a = foe(st, 'chaser', st.p.x + 80, st.p.y, 500); b = foe(st, 'chaser', st.p.x + 130, st.p.y, 500); steps(st, 40);
  ok(a.hp < 500 && b.hp < 500, 'PIERCER carries a bullet through to the second');
  st = quiet(run()); a = foe(st, 'chaser', st.p.x + 80, st.p.y, 500); b = foe(st, 'chaser', st.p.x + 130, st.p.y, 500); steps(st, 40);
  ok(a.hp < 500 && b.hp === 500, 'without it the first stops the bullet');
  st = quiet(run()); st.items.split = 1; S.derive(st); a = foe(st, 'chaser', st.p.x + 80, st.p.y, 500); b = foe(st, 'chaser', st.p.x + 125, st.p.y + 24, 500); steps(st, 40);
  ok(b.hp < 500, 'SPLITTER children hit a neighbour');
  const dmg0 = run().d.dmg; for (const k of ['split', 'pierce', 'bounce', 'homing']) { const q = run(); q.items[k] = 1; S.derive(q); ok(q.d.dmg === dmg0, k + ' does not pay in damage'); }
  st = quiet(run()); st.items.bounce = 1; S.derive(st); st.p.x = 60; a = foe(st, 'chaser', 20, st.p.y, 1e6); a.r = 2; st.bullets.push({ x: 30, y: 100, vx: -9, vy: 0, dmg: 1, life: 30, pierce: 0, bounce: 2, split: 0, last: 0, k: 'pulse' }); steps(st, 5);
  ok(st.bullets.some(q => q.vx > 0 && q.y === 100), 'RICOCHET turns a bullet at the wall');
}
// shop: four offers, buy, merge, slots, lock, reroll, sell; every item states a minus
{
  for (const k of S.IKEYS) ok(S.ITEMS[k].minus && S.ITEMS[k].plus, 'item has a plus and a minus: ' + k);
  const st = quiet(run(1)); st.money = 2000; st.wave = 3; S.openShop(st);
  ok(st.shop.offers.length === 4 && st.phase === 'shop', 'four offers');
  st.shop.offers[0] = { kind: 'weapon', id: 'pulse', tier: 1, price: 10, locked: false, sold: false };
  S.step(st, { act: { t: 'buy', i: 0 } });
  ok(st.weapons.length === 2 && st.weapons.some(w => w.k === 'pulse' && w.tier === 2) && st.money === 1990, 'same kind and tier merge into the next tier');
  st.shop.offers[1] = { kind: 'weapon', id: 'lance', tier: 1, price: 10, locked: false, sold: false };
  S.step(st, { act: { t: 'lock', i: 1 } }); ok(st.shop.offers[1].locked, 'lock');
  const c1 = S.rerollCost(st); S.step(st, { act: { t: 'reroll' } }); const c2 = S.rerollCost(st);
  ok(c2 > c1 && st.money === 1990 - c1, 'reroll costs, and costs more each time');
  ok(st.shop.offers[1].id === 'lance' && st.shop.offers[1].locked, 'a locked offer survives a reroll');
  S.step(st, { act: { t: 'go' } }); ok(st.phase === 'wave' && st.wave === 4, 'next wave');
  quiet(st); st.sweep = 1; S.step(st, {});
  ok(st.phase === 'shop' && st.shop.offers[1].id === 'lance' && st.shop.rerolls === 0, 'a locked offer is still there next shop, reroll price reset');
  st.weapons = ['pulse', 'scatter', 'lance', 'mine', 'mortar'].map(k => ({ k, tier: 1, cd: 0, a: 0 }));
  st.shop.offers[0] = { kind: 'weapon', id: 'blades', tier: 1, price: 1, locked: false, sold: false };
  S.step(st, { act: { t: 'buy', i: 0 } }); ok(st.weapons.length === 5 && st.shop.offers[0].id === 'blades', 'no free slot, no merge: refused');
  const m = st.money; S.step(st, { act: { t: 'sell', i: 0 } }); ok(st.weapons.length === 4 && st.money === m + Math.floor(C.WPRICE[1] / 2), 'sell frees a slot for half price');
  st.shop.offers[2] = { kind: 'item', id: 'plate', tier: 0, price: 5, locked: false, sold: false }; const hp = st.d.maxhp, sp = st.d.speed;
  S.step(st, { act: { t: 'buy', i: 2 } }); ok(st.d.maxhp === hp + 3 && st.d.speed < sp, 'an item applies its plus and its minus');
  // the cursor reaches the same actions
  st.cur = { r: 0, c: 0 }; S.step(st, { nav: 'd' }); ok(st.cur.r === 1, 'cursor down to locks'); S.step(st, { nav: 'd' }); S.step(st, { nav: 'r' }); ok(st.cur.r === 2 && st.cur.c === 1, 'cursor on reroll');
  const v = quiet(run(0)); v.money = 50; S.openShop(v); S.step(v, { act: { t: 'lock', i: 0 } }); ok(!v.shop.offers[0].locked, 'VECTOR cannot lock');
  v.cur = { r: 0, c: 0 }; S.step(v, { nav: 'd' }); ok(v.cur.r === 2, 'S15-1: its cursor skips the KEEP row it cannot use');
  ok(S.SHIPS.length === 42 && run(2).d.slots === 2 && run(1).d.speed < 1 && run(3).d.slots === 3 && run(4).d.maxhp === 12, 'forty-two ships; the first five each constrained');
  { const w = quiet(run(3)); w.money = 1e5; w.wave = 8; S.openShop(w); let ok2 = true; for (let i = 0; i < 40; i++) { S.step(w, { act: { t: 'reroll' } }); if (w.shop.offers.some(o => o.kind === 'weapon' && !S.WEAPONS[o.id].tags.includes('field'))) ok2 = false; }
    ok(ok2 && w.weapons[0].k === 'post' && w.d.floor === 1, 'WARDEN: only FIELD weapons on its shelf, one turret more per POST'); }
  { const r = quiet(run(4)); ok(r.weapons[0].k === 'blades' && Math.abs(r.d.speed - 1.05) < 1e-9 && r.d.tr.brawler && r.d.tr.graze && r.d.range < 0.71, 'RAZOR: BRAWLER (close work hits harder, range -30%) and GRAZE');
    r.p.hp = 5; r.grz = 0; const e0 = (x) => ({ id: 1, kind: 'chaser', x: r.p.x + x, y: r.p.y, r: 9, hp: 1, max: 1, small: false, dart: false, eaten: 0 });
    for (let i = 0; i < C.GRAZE_N - 1; i++) S.damage(r, e0(50), 9, 0, 0, 'blades'); ok(r.p.hp === 5, 'GRAZE: ' + (C.GRAZE_N - 1) + ' close kills mend nothing');
    S.damage(r, e0(300), 9, 0, 0, 'blades'); ok(r.p.hp === 5, 'GRAZE: a far kill does not count');
    S.damage(r, e0(50), 9, 0, 0, 'blades'); ok(r.p.hp === 6 && r.events.some(v => v.type === 'mend'), 'GRAZE: the ' + C.GRAZE_N + 'th close kill mends one hull');
    r.p.hp = r.d.maxhp; r.grz = C.GRAZE_N - 1; S.damage(r, e0(50), 9, 0, 0, 'blades'); ok(r.p.hp === r.d.maxhp, 'GRAZE: never past the hull\'s most');
    r.p.hp = 2; r.mendW = 0; for (let i = 0; i < C.GRAZE_N * 6; i++) S.damage(r, e0(50), 9, 0, 0, 'blades'); ok(r.p.hp === 2 + C.GRAZE_WAVE, 'GRAZE: ' + C.GRAZE_WAVE + ' hull a wave at most: ' + r.p.hp);
    S.startWave(r, r.wave + 1); r.p.hp = 2; for (let i = 0; i < C.GRAZE_N; i++) S.damage(r, e0(50), 9, 0, 0, 'blades'); ok(r.p.hp === 3, 'GRAZE: the count starts again each wave'); }
  // S11-8: a sideways ship's conversion counts as a part of the family it leads to
  { const f = quiet(run(S.SHIPS.findIndex(x => x.id === 'flint'))); ok(f.d.fam.blast === 1 && f.d.fam.stream === 1, 'S11-8: FLINT starts with one STREAM part (PULSE) and one BLAST part (SHATTER)');
    const l = quiet(run(S.SHIPS.findIndex(x => x.id === 'ledger'))); ok(l.d.fam.hoard === 1 && l.d.fam.field === 1, 'S11-8: LEDGER starts with a FIELD part (POST) and a HOARD part (FREELANCE)');
    ok(S.shipCard(S.SHIPS.find(x => x.id === 'harrow')).trade.some(t => t.includes('COUNTS AS A FIELD PART')), 'S11-8: the ship card says so'); }
  const rcs = [0, 1, 2].map(i => { const q = run(i); q.wave = 3; return S.repairCost(q); }); ok(Math.abs(rcs[1] * 2 - rcs[0]) <= 1, 'ANVIL repairs at half price: ' + rcs.join(' '));
  ok(run(2).d.odMark < 1 && run(2).d.odRate > run(0).d.odRate, 'NEEDLE reaches overdrive earlier and it is stronger');
  const cap = run(0); cap.items.magnet = 2; cap.items.amber = 2; S.derive(cap);
  ok(cap.d.pick <= C.PICK_CAP && cap.d.life <= C.LIFE_CAP && S.ITEMS.magnet.max === 2 && S.ITEMS.amber.max === 2, 'pickup reach and shard life are bounded');
  // the shop is the only growth: a bought slot refills, prices climb with every purchase and every copy, repair is always there
  const q = quiet(run(0)); q.money = 1e6; q.wave = 5; S.openShop(q);
  const put = (id) => { q.shop.offers[0] = { kind: 'item', id, tier: 0, price: S.itemPrice(q, id), locked: false, sold: false }; return q.shop.offers[0].price; };
  const p1 = put('over'); S.step(q, { act: { t: 'buy', i: 0 } });
  ok(q.items.over === 1 && q.shop.offers.length === 4 && q.shop.offers.every(o => o && o.price > 0), 'a bought slot is refilled at once');
  const p2 = put('over'); ok(p2 > p1 * 1.3, 'the next copy costs more: ' + p1 + ' -> ' + p2);
  const other1 = S.itemPrice(q, 'plate'); for (let i = 0; i < 9; i++) { put('over'); S.step(q, { act: { t: 'buy', i: 0 } }); }
  ok(q.items.over === 10 && q.d.rate > 2.9, 'OVERCLOCK has no cap: ten copies, fire rate x' + q.d.rate.toFixed(1));
  ok(S.itemPrice(q, 'plate') === other1, 'and a purchase leaves the price of everything else alone (B3, from 20): ' + other1 + ' -> ' + S.itemPrice(q, 'plate'));
  ok(q.d.maxhp === 1 && q.p.hp === 1, 'its minus is paid in hull, down to the last point');
  put('plate'); S.step(q, { act: { t: 'buy', i: 0 } }); q.p.hp = 1; const rc = S.repairCost(q), m0 = q.money; S.step(q, { act: { t: 'repair' } });
  ok(q.p.hp === Math.min(q.d.maxhp, 1 + C.REPAIR) && q.money === m0 - rc && S.repairCost(q) > rc, 'repair is always on sale and costs more each time');
  q.p.hp = q.d.maxhp; const m1 = q.money; S.step(q, { act: { t: 'repair' } }); ok(q.money === m1, 'a full hull cannot be repaired');
  const g = quiet(run(0)); g.money = 1e6; S.openShop(g); for (const tier of [1, 2, 3, 4]) { g.shop.offers[0] = { kind: 'weapon', id: 'pulse', tier, price: 1, locked: false, sold: false }; S.step(g, { act: { t: 'buy', i: 0 } }); }
  ok(g.weapons.length === 1 && g.weapons[0].tier === 5, 'merging runs to tier V: ' + g.weapons.map(w => w.tier).join(','));
}
// the run ends: hull gone, or the boss down
{
  let st = quiet(run()); st.weapons = []; st.p.hp = 1; foe(st, 'chaser', st.p.x, st.p.y); steps(st, 3);
  ok(st.over && !st.clear && st.cause === 'chaser' && st.phase === 'over', 'no hull: over');
  st = run(); S.startWave(st, 20); st.spawns = []; st.weapons = []; steps(st, 115); const boss = st.enemies.find(e => e.kind === 'boss');
  ok(boss && st.boss, 'wave 20 is the boss');
  ok(S.shielded(boss), 'its front is shielded while it stalks'); 
  boss.mode = 'stalk'; boss.mt = 59; st.p.hp = 99; S.step(st, {});
  const ring = st.enemies.filter(e => e.dart);
  ok(ring.length === S.BO.ringN && ring.every(e => e.fly > 0 && e.hp > 0), 'it throws a ring of darts that can be shot down, not bullets');
  boss.mode = 'stun'; ok(!S.shielded(boss), 'and it is open while stunned');
  st.weapons = gun('mortar', 3); boss.hp = 1; boss.mt = 0; steps(st, 60);
  ok(st.over && st.clear && st.phase === 'clear', 'boss down: cleared');
  st = quiet(run()); foe(st, 'chaser', 50, 50); st.wt = st.wlen - 1; S.step(st, {});
  const sw = st.events.find(e => e.type === 'sweep');
  ok(st.sweep > 0 && st.enemies.length === 0 && sw && sw.kills === st.wk && sw.left === 1, 'the bell clears the field and reports the count');
  ok(st.shards.every(q => q.v) && st.score === 0 && st.stats.kills === 0, 'what the bell sweeps away leaves no shards of its own and no score');
  // BELL CACHE (B2): the bounty is laid on the field as large shards, not paid
  const want = Math.round((C.BOUNTY + C.BOUNTY_STEP) * 1.5);
  ok(sw.bounty === want && st.money === 0 && st.shards.length === Math.ceil(want / C.CACHE_V) && st.shards.reduce((a, q) => a + q.v, 0) === want, 'the bounty (half as much again for VECTOR: ' + want + ') lies on the field as ' + st.shards.length + ' shards, not in the purse');
  ok(st.sweep >= C.CACHE_T && st.shards.every(q => q.x >= 40 && q.x <= C.W - 40 && q.y >= 40 && q.y <= C.H - 40), 'the empty field stays open for the cache, and the cache lies inside the field');
  { const g = clone(st); for (const q of g.shards) q.pull = true; const m = g.stats.got, mult = g.mult; steps(g, 40); ok(g.money === want && g.stats.got === m && g.stats.cacheGot === want && g.mult >= mult + Math.ceil(want / C.CACHE_V) - 1, 'gathered, the cache pays the bounty in full; it is not counted as kills\' shards'); }
  { const g = clone(st); g.p.x = 5; g.p.y = 5; for (const q of g.shards) { q.x = C.W - 50; q.y = C.H - 50; } steps(g, C.CACHE_T + 5); ok(g.phase === 'shop' && g.money === 0, 'left lying, the cache is gone when the shop opens'); }
}
// nothing appears on top of the ship (session s4)
{
  let worst = 1e9;
  for (const [px, py] of [[480, 320], [10, 10], [950, 630], [10, 320], [480, 632], [200, 20]]) for (const [ox, oy] of [[0, 0], [30, 0], [-60, 40], [0, -100], [120, 80]]) {
    const st = quiet(run()); st.weapons = []; st.p.x = px; st.p.y = py; st.warns.push({ x: Math.max(16, Math.min(C.W - 16, px + ox)), y: Math.max(16, Math.min(C.H - 16, py + oy)), kind: 'chaser', t: 2 });
    S.step(st, {}); const w = { x: st.warns[0].x, y: st.warns[0].y }; S.step(st, {}); const e = st.events.find(q => q.type === 'spawn');
    const d = Math.hypot(e.x - st.p.x, e.y - st.p.y); if (d < worst) worst = d;
    ok(e.x === w.x && e.y === w.y && e.x >= 16 && e.x <= C.W - 16 && e.y >= 16 && e.y <= C.H - 16, 'it appears where its ring was, inside the field');
  }
  ok(worst > C.CLEAR - 1, 'a spawn ring the ship stands in slides away: nothing appears nearer than ' + C.CLEAR + ' (least ' + worst.toFixed(1) + ')');
  const st = quiet(run()); st.weapons = []; st.warns.push({ x: 100, y: 100, kind: 'chaser', t: 2 }); steps(st, 2); const e = st.events.find(q => q.type === 'spawn'); ok(e.x === 100 && e.y === 100, 'a ring away from the ship does not move');
}
// ---- the build layer: families, the MAIN family, effects, the stat table, the shop that serves a plan
const build = (ship, weapons, items) => { const st = quiet(run(ship)); st.weapons = weapons.map(([k, t]) => ({ k, tier: t || 1, cd: 0, a: 0 })); Object.assign(st.items, items || {}); S.derive(st); return st; };
const bullet = (st, x, y, vx, dmg) => st.bullets.push({ x, y, vx, vy: 0, dmg, life: 9, max: 9, close: 0, ft: st.d.th.stream >= 1 ? st.d.fx.through : 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' });
// GLASS CORE (2026-11-24): a wave ended without a hit adds GLASS_STEP to its +50%, GLASS_MAX steps at most; a hit takes them all
{ const g = build(0, [['pulse', 1]], { glass: 1 }), endW = (w) => { S.startWave(g, w); g.enemies = []; g.spawns = []; g.sweep = 1; S.step(g, {}); };
  S.startWave(g, 2); const d0 = g.d.dmg; g.enemies = []; g.spawns = []; g.sweep = 1; S.step(g, {});
  ok(g.glassN === 1 && g.phase === 'shop' && Math.abs(g.d.dmg / d0 - (1.5 + C.GLASS_STEP) / 1.5) < 1e-9 && g.events.some(e => e.type === 'glass' && e.up), 'GLASS CORE: a wave without a hit adds a step (x' + (g.d.dmg / d0).toFixed(3) + ')');
  for (let w = 3; w < 3 + C.GLASS_MAX + 2; w++) endW(w);
  ok(g.glassN === C.GLASS_MAX && Math.abs(g.d.dmg / d0 - (1.5 + C.GLASS_STEP * C.GLASS_MAX) / 1.5) < 1e-9, 'GLASS CORE: at most ' + C.GLASS_MAX + ' steps (' + g.glassN + ')');
  S.startWave(g, 12); g.enemies = []; g.spawns = []; g.p.inv = 0; const hp = g.p.hp; S.hurt(g, 'chaser');
  ok(g.glassN === 0 && Math.abs(g.d.dmg - d0) < 1e-9 && hp - g.p.hp === 2 && g.events.some(e => e.type === 'glass' && !e.up && e.n === C.GLASS_MAX), 'GLASS CORE: a hit costs 2 hull and every step');
  g.sweep = 1; S.step(g, {}); ok(g.glassN === 0, 'GLASS CORE: the wave of the hit adds nothing');
  const v = build(0, [['pulse', 1]], {}); S.startWave(v, 2); ok(v.glassClean === undefined, 'GLASS CORE: a run without it carries none of its state (the hash is unchanged)'); }
{
  for (const k of S.WKEYS) ok(S.WEAPONS[k].tags.length >= 1 && S.WEAPONS[k].tags.length <= 2 && S.WEAPONS[k].tags.every(t => S.FAMS[t]) && S.WEAPONS[k].grows, 'weapon has one or two families and a stat it grows with: ' + k);
  for (const k of S.IKEYS) ok(S.ITEMS[k].tags.length >= 1 && S.ITEMS[k].tags.length <= 2 && S.ITEMS[k].tags.every(t => S.FAMS[t]), 'item has one or two families: ' + k);
  for (const f of S.FKEYS) { const n = S.WKEYS.filter(k => S.WEAPONS[k].tags.includes(f)).length + S.IKEYS.filter(k => S.ITEMS[k].tags.includes(f)).length; ok(n >= 7 && S.FAMS[f].th.length === 3, f + ' has parts enough for its three effects: ' + n); }
  ok(!S.ITEMS.burst, 'VOLATILE is no longer an item');
  // counting: different kinds, not copies
  let st = build(0, [['pulse'], ['pulse', 2]], { over: 5 });
  ok(st.d.fam.stream === 2 && st.main === 'stream' && st.d.th.stream === 1, 'two parts of a family make it MAIN and switch on its first effect; copies do not count: ' + st.d.fam.stream);
  st = build(0, [['pulse']], { caliber: 1, hot: 1 });
  ok(st.main === 'blast' && st.d.th.blast === 1 && st.d.th.stream === 0, 'only the MAIN family is on');
  st.items.over = 1; st.items.pierce = 1; S.derive(st);
  ok(st.main === 'stream' && st.d.th.blast === 0 && st.d.th.stream === 1 && !st.held, 'before it is held, MAIN goes to a family with strictly more parts');
  st = build(0, [['mortar']], { caliber: 1, hot: 1, payload: 1 });
  ok(st.main === 'blast' && st.held && st.d.th.blast === 2, 'four parts: the second effect, and the family is held');
  for (const k of ['over', 'pierce', 'split', 'bounce', 'homing', 'barrel']) st.items[k] = 1; S.derive(st);
  ok(st.main === 'blast' && st.d.fam.stream > st.d.fam.blast && st.d.th.stream === 0, 'held: it stays MAIN whatever is bought afterwards');
  st.items.fuse = 1; st.items.frag = 1; S.derive(st); ok(st.d.th.blast === 3, 'six parts: the third effect');
  // DEEPEN: a part of MAIN bought outright, always on sale, dearer each time
  st = quiet(run(0)); st.money = 1e5; st.wave = 6; S.openShop(st); const m0 = st.money; S.step(st, { act: { t: 'deepen' } });
  ok(st.deep === 0 && st.money === m0, 'nothing to deepen before there is a MAIN family');
  st.items.magnet = 1; st.items.amber = 1; S.derive(st); const c1 = S.deepCost(st); S.step(st, { act: { t: 'deepen' } }); const c2 = S.deepCost(st);
  ok(st.main === 'hoard' && st.deep === 1 && st.d.fam.hoard === 3 && st.money === m0 - c1 && c2 > c1 * 1.2, 'DEEPEN adds a part to MAIN and the next costs more: ' + c1 + ' -> ' + c2);
  S.step(st, { act: { t: 'deepen' } }); ok(st.d.fam.hoard === 4 && st.held && st.d.th.hoard === 2, 'it can carry the family to its next effect');
  st.cur = { r: 2, c: 2 }; st.money = 1e12; S.step(st, { ok: 1 }); ok(st.deep === 3, 'the cursor reaches it');
  // (15) every DEEPEN changes what the readout says, and buys as many parts as that takes, each part priced as before
  { let moved = true, n = 0, multi = 0, priced = true; st.money = 1e12;
    while (S.deepStep(st) && n < 60) { const k = S.deepStep(st), d0 = st.deep, say = JSON.stringify(st.d.fx) + st.d.th.hoard, c = S.deepCost(st), m = st.money;
      let p = 0; for (let j = 0; j < k; j++) p += Math.pow(C.DEEP_UP, d0 + j); if (c !== Math.round(C.DEEP * p * (1 + C.INFL * (st.wave - 1)))) priced = false;
      S.step(st, { act: { t: 'deepen' } }); n++; if (k > 1) multi++;
      if (st.deep !== d0 + k || st.money !== m - c || S.deepWhat === undefined) moved = false;
      if (JSON.stringify(st.d.fx) + st.d.th.hoard === say) moved = false; }
    ok(moved && priced && n > 5, 'HOARD: each of ' + n + ' DEEPENs moved something (' + multi + ' bought more than one part), priced part by part');
    // M2 (S11-5): at every bound DEEPEN sells parts past the limit, each moving every size, at a price doubling, PAST_MAX at most
    ok(S.deepStep(st) === 0 && S.deepPast(st) && S.deepWhat(st).length > 0 && S.deepCost(st) === Math.round(C.PAST * (1 + C.INFL * (st.wave - 1))), 'M2: at every bound DEEPEN sells a part past the limit (' + st.d.fam.hoard + ' parts): ' + S.deepWhat(st).join(' / '));
    let pastOk = true, dbl = true, c0 = S.deepCost(st);
    for (let i = 0; i < C.PAST_MAX; i++) { const fx0 = JSON.stringify(st.d.fx), m = st.money, c = S.deepCost(st); if (i && c !== c0 * 2 && Math.abs(c - c0 * 2) > 1) dbl = false; c0 = c;
      S.step(st, { act: { t: 'deepen' } }); if (st.past !== i + 1 || st.money !== m - c || JSON.stringify(st.d.fx) === fx0) pastOk = false; }
    ok(pastOk && dbl, 'M2: each part past the limit moves the sizes, and costs twice the last');
    const m = st.money, fx8 = JSON.stringify(st.d.fx); S.step(st, { act: { t: 'deepen' } });
    ok(!S.deepPast(st) && S.deepCost(st) === Infinity && st.money === m && st.past === C.PAST_MAX && JSON.stringify(st.d.fx) === fx8 && S.deepWhat(st).length === 0, 'M2: past ' + C.PAST_MAX + ' parts DEEPEN is off the shelf');
    // every size has an outer bound: with the parts and the past at their most nothing runs away
    { const big = S.famFx(400, 400), top = S.famFx(400, C.PAST_MAX);
      ok(JSON.stringify(big) === JSON.stringify(top) && big.through <= 16 && big.garrison <= C.GAR_MAX + C.PAST_MAX && big.surge <= 360 && big.burst <= C.BURST_MAX + 0.025 * C.PAST_MAX + 0.01 && big.echo <= 1.41 && big.guard >= 30 && big.sow >= 30 && big.guardKill >= 2 && big.gild <= 6 && big.lode <= 6, 'M2: every size has an outer bound: ' + JSON.stringify(big)); }
    // M3: coins kept become score when the run ends
    { const q = quiet(run()); q.weapons = []; q.money = 123; q.p.hp = 1; q.p.inv = 0; const sc = q.score; const h = foe(q, 'chaser', q.p.x, q.p.y); h.sp = 0; steps(q, 3);
      ok(q.over && q.score === sc + 123 * C.COIN_PTS && q.stats.coinPts === 123 * C.COIN_PTS, 'M3: a lost run adds ' + C.COIN_PTS + ' a coin left to the score'); } }
  { const s2 = build(0, [['pulse'], ['lance']], { over: 1, pierce: 1, split: 1 }); s2.money = 1e6; s2.wave = 12; S.openShop(s2);
    const n0 = s2.d.fam.stream, k = S.deepStep(s2), what = S.deepWhat(s2);
    ok(s2.main === 'stream' && n0 === 5 && k === 1 && what[0] === 'SWITCHES ON STORM', 'STREAM at 5 parts: one part, and it says what it switches on: ' + what);
    S.step(s2, { act: { t: 'deepen' } }); const k2 = S.deepStep(s2), w2 = S.deepWhat(s2);
    ok(s2.d.fam.stream === 6 && k2 === 2 && w2.join() === "ON PAST 4 KILLS,2 BEHIND", 'at 6 a single part moves nothing, so DEEPEN buys two: ' + k2 + ' ' + w2); }
  ok(!S.IKEYS.some(k => S.ITEMS[k].crest), 'there are no crest cards');
  // every further part makes the effects larger, and every size is bounded
  { const a = S.famFx(6), b = S.famFx(7), c = S.famFx(9), z = S.famFx(500), y = S.famFx(5000);
    ok(b.burst > a.burst && b.echo > a.echo && b.sow < a.sow && b.guard < a.guard && b.near > a.near && b.guardKill < a.guardKill && b.surge > a.surge && b.gild > a.gild && b.lode > a.lode && b.link > a.link, 'a seventh part enlarges ten of the fourteen sizes');
    ok(S.famFx(11).storm > a.storm && S.famFx(8).back > a.back && S.famFx(8).through > a.through && S.famFx(8).garrison > a.garrison, 'and the other four within five parts');
    ok(JSON.stringify(z) === JSON.stringify(y) && z.burst <= C.BURST_MAX && z.storm <= 4 && z.garrison <= C.GAR_MAX && z.guardKill >= 6 && z.sow >= 60, 'every size has a bound: ' + JSON.stringify(z)); }
  ok(st.d.fx.surge === S.famFx(st.d.fam.hoard, st.past).surge && st.d.fx.surge > S.famFx(6).surge, 'what DEEPEN added counts toward it');
  // the stat table
  for (const k in S.STATS) { const [b, lo, hi] = S.STATS[k]; ok(lo <= b && b <= hi, 'stat base inside its bounds: ' + k); }
  st = build(0, [['pulse']], { plate: 60 }); ok(st.d.maxhp === S.STATS.maxhp[2] && st.d.speed === S.STATS.speed[1], 'derived stats are held to their bounds: hull ' + st.d.maxhp + ', speed ' + st.d.speed);
  st = build(0, [['pulse']], { magnet: 2, amber: 2, bait: 3, payload: 4, choke: 3, depot: 3, lode: 2 });
  ok(Object.keys(S.STATS).every(k => st.d[k] >= S.STATS[k][1] && st.d[k] <= S.STATS[k][2]), 'every derived stat lies inside its bounds');
  ok(S.SHIPS.every(sh => Object.keys(sh.base).every(k => k in S.STATS) && sh.bias.every(f => S.FAMS[f])), 'a ship is a row of base stats and a shop bias');
}
// STREAM
{
  let st = build(0, [], { over: 1, pierce: 1 }); st.items.pierce = 0; st.items.barrel = 1; S.derive(st);
  let a = foe(st, 'chaser', 300, 100, 1), b = foe(st, 'chaser', 330, 100, 50); bullet(st, 280, 100, 8, 5); steps(st, 8);
  ok(st.stats.kills === 1 && b.hp < 50, 'FOLLOW-THROUGH: a bullet that kills flies on into the next');
  st = build(0, [], {}); a = foe(st, 'chaser', 300, 100, 1); b = foe(st, 'chaser', 330, 100, 50); bullet(st, 280, 100, 8, 5); steps(st, 8);
  ok(st.stats.kills === 1 && b.hp === 50, 'without it the kill spends the bullet');
  const shots = (items) => { const q = build(0, [['pulse', 4]], items); foe(q, 'chaser', q.p.x + 100, q.p.y, 1e6); foe(q, 'chaser', q.p.x, q.p.y + 150, 1e6); q.bullets = []; q.weapons[0].cd = 0; S.step(q, {}); return q.bullets; };
  ok(shots({}).length === 4, 'PULSE IV alone: four bullets');
  const cf = shots({ over: 1, pierce: 1, split: 1 }); ok(cf.length === 5 && cf.some(q => q.vx < 0), 'CROSSFIRE: one more, straight behind the aim');
  const stm = shots({ over: 1, pierce: 1, split: 1, bounce: 1, barrel: 1 }); ok(stm.length === 7 && stm.some(q => q.vy > 5), 'STORM: half the barrels again at a second target: ' + stm.length);
}
// BLAST
{
  const line = (weapons, items, src) => { const st = build(0, weapons, items); st.weapons = []; for (let i = 0; i < 6; i++) foe(st, 'chaser', 200 + i * 22, 100, 1); return st; };
  let st = line([['mortar']], { caliber: 1 }); bullet(st, 190, 100, 5, 5); steps(st, 3);
  ok(st.d.th.blast === 1 && st.stats.kills === 1 && st.enemies.every(q => q.hp === 1), 'VOLATILE: a bullet kill does not burst');
  st = line([['mortar']], { caliber: 1 }); st.shells.push({ x0: 0, y0: 0, x: 200, y: 100, t: 1, max: 1, dmg: 1, rad: 8 }); steps(st, 2);
  ok(st.stats.kills === 1 && Math.abs(st.enemies[0].hp - (1 - C.BURST0 - 2 * C.BURST_N)) < 1e-9 && st.enemies[4].hp === 1, 'VOLATILE: a blast kill bursts, BURST0 + 2 BURST_N of the victim to its neighbours with two parts: ' + st.enemies.map(q => q.hp).join(' '));
  st = line([['mortar']], { caliber: 1, hot: 1, payload: 1 }); const r0 = st.d.blast; bullet(st, 190, 100, 5, 5); steps(st, 3);
  ok(st.d.th.blast === 2 && st.stats.kills === 1 && Math.abs(st.enemies[0].hp - (1 - C.BURST0 - 4 * C.BURST_N)) < 1e-9, 'CHAIN: every weapon kill bursts: ' + st.enemies[0].hp);
  bullet(st, 212, 100, 5, 5); steps(st, 3); ok(st.stats.kills === 2 && st.enemies.length === 4, 'a burst never sets off another: ' + st.stats.kills + ' down of 6');
  st = build(0, [['mortar']], { caliber: 1, hot: 1, payload: 1, fuse: 1, reactive: 1 }); st.weapons = []; const e = foe(st, 'bulwark', 400, 300, 100);
  st.shells.push({ x0: 0, y0: 0, x: 400, y: 300, t: 1, max: 1, dmg: 10, rad: 30 }); steps(st, 2); ok(e.hp === 90 && st.echo.length === 1, 'AFTERSHOCK: a blast leaves an echo');
  steps(st, 30); ok(Math.abs(e.hp - (90 - 10 * C.ECHO0)) < 1e-9 && st.echo.length === 0, 'which goes off once more at ECHO0, and is the end of it: ' + e.hp);
  st = build(0, [['mortar']], { frag: 1 }); st.weapons = []; st.shells.push({ x0: 0, y0: 0, x: 400, y: 300, t: 1, max: 1, dmg: 10, rad: 30 }); steps(st, 2);
  ok(st.bullets.length === 0, 'FRAGMENTS: outside overdrive a blast throws nothing');
  st = build(0, [['mortar']], { frag: 1 }); st.weapons = []; st.mult = 1e6; st.shells.push({ x0: 0, y0: 0, x: 400, y: 300, t: 1, max: 1, dmg: 10, rad: 30 }); steps(st, 2);
  ok(st.od && st.bullets.length === 8 && st.bullets.every(q => q.k === 'frag'), 'FRAGMENTS: in overdrive a blast throws eight bullets');
  // (A4) items whose size is the state of the run
  { const q = build(0, [['mortar']], { payload: 1 }); ok(q.d.maxhp === 9 && q.d.blast === 1, 'PAYLOAD: at full hull, nothing (and one hull less)');
    q.p.hp = 5; S.derive(q); ok(Math.abs(q.d.blast - 1.4) < 1e-9, 'PAYLOAD: four hull missing, blasts 40% wider');
    q.p.hp = 1; S.derive(q); ok(Math.abs(q.d.blast - 1.8) < 1e-9, 'PAYLOAD: and never more than 80%');
    const g = build(0, [['pulse']], { grudge: 1 }); const d0 = g.d.dmg; g.p.hp = 5; S.derive(g); ok(Math.abs(g.d.dmg / d0 - 1.4) < 1e-9 && g.d.repairPrice === 1.5, 'GRUDGE: +8% damage a missing hull point; repairs 50% dearer');
    const h = build(0, [['pulse']], { grudge: 1 }); h.p.hp = 5; S.derive(h); h.money = 1e5; S.openShop(h); const dd = h.d.dmg; S.step(h, { act: { t: 'repair' } }); ok(h.p.hp === 9 && h.d.dmg < dd, 'GRUDGE: a repair takes the damage back at once: ' + dd.toFixed(2) + ' -> ' + h.d.dmg.toFixed(2));
    const r2 = build(0, [['pulse']], { rack: 1 }), r4 = build(0, [['pulse'], ['lance'], ['mortar'], ['mine']], { rack: 1 }), r0 = build(0, [['pulse']], {});
    ok(Math.abs(r2.d.rate / r0.d.rate - 1.9) < 1e-9 && r4.d.rate === build(0, [['pulse'], ['lance'], ['mortar'], ['mine']], {}).d.rate && Math.abs(r2.d.dmg / r0.d.dmg - 0.9) < 1e-9, 'EMPTY RACK: +30% fire rate per empty slot (three: x1.9), nothing with every slot full, -10% damage'); }
  ok(build(0, [['mortar']], { fuse: 1 }).d.fuse === 0.5, 'SHORT FUSE halves the wait');
  st = build(0, [], { reactive: 1 }); const hp = st.p.hp; const near = foe(st, 'chaser', st.p.x + 60, st.p.y, 3); foe(st, 'chaser', st.p.x, st.p.y); steps(st, 2);
  ok(st.p.hp === hp - 1 && near.dead, 'REACTIVE HULL: a hit sets off a blast round the ship');
}
// FIELD
{
  let st = build(0, [['mine']], { plate: 1 }); foe(st, 'chaser', 100, 100, 1e6); st.weapons = []; S.step(st, {});
  ok(st.posts.length === 1 && st.posts[0].fix, 'GARRISON: a turret is left where the ship is');
  { const q = st.posts[0], e = foe(st, 'chaser', q.x + 60, q.y, 1e6); q.cd = 0; const n0 = st.bullets.length; S.step(st, {}); const b = st.bullets.filter(x => x.k === 'post').pop();
    ok(st.d.th.field >= 1 && b && Math.abs(b.dmg - q.dmg * (1 + st.d.fx.turret)) < 1e-9 && st.d.fx.turret > 0, 'GARRISON: with FIELD MAIN a turret hits TURRET_N harder per part (' + (b && b.dmg) + ' from ' + q.dmg + ')'); e.dead = true; st.enemies = st.enemies.filter(x => !x.dead); st.bullets = []; }
  ok(S.famFx(6).turret === 6 * C.TURRET_N && S.famFx(400).turret === C.TURRET_MAX, 'GARRISON: the turret bonus grows with the parts and is bounded');
  for (let i = 0; i < 4; i++) { st.gar = 1; st.p.x += 50; S.step(st, {}); } ok(st.posts.length === C.GAR0 + 1 && S.famFx(6).garrison === C.GAR0 + 3 && S.famFx(40).garrison === C.GAR_MAX, 'with two parts the newest GAR0 + 1 stand; GAR0 + 3 with six parts; GAR_MAX at most: ' + st.posts.length);
  ok(S.links(st).length === 0, 'no beams before the second effect');
  st = build(0, [['mine'], ['post']], { plate: 1, mend: 1 }); st.weapons = []; st.gar = 1e6;
  st.posts = [{ x: 300, y: 300, cd: 1e6, dmg: 1, range: 100, fix: true, sow: 1e6 }, { x: 500, y: 300, cd: 1e6, dmg: 1, range: 100, fix: true, sow: 1e6 }];
  const e = foe(st, 'chaser', 400, 302, 1e6), far = foe(st, 'chaser', 400, 380, 1e6); steps(st, 3);
  ok(S.links(st).length === 1 && e.hp < 1e6 && far.hp === 1e6 && st.stats.dmg.link > 0, 'CROSSLINK: the beam between two turrets cuts what stands in it and nothing else');
  st.posts[1].x = 300 + C.LINK + 40; ok(S.links(st).length === 0, 'turrets too far apart are not joined');
  st = build(0, [['mine'], ['post']], { plate: 1, mend: 1, depot: 1, snare: 1 }); st.weapons = []; st.gar = 1e6; foe(st, 'chaser', 900, 600, 1e6);
  st.posts = [{ x: 300, y: 300, cd: 1e6, dmg: 1, range: 100, fix: true, sow: 1 }]; S.step(st, {});
  ok(st.d.th.field === 3 && st.mines.length === 1 && st.mines[0].x === 300, 'SOWER: a turret lays a mine at its foot');
  // DEPOT, SNARE, BEACON
  st = build(0, [['post']], { depot: 2 }); foe(st, 'chaser', 700, 500, 1e6); for (let i = 0; i < 5; i++) { st.weapons[0].cd = 0; st.p.x += 20; S.step(st, {}); }
  ok(st.posts.filter(q => !q.fix).length === 3, 'DEPOT: POST I keeps one turret more per DEPOT: ' + st.posts.filter(q => !q.fix).length);
  st = build(0, [['mine']], { depot: 1 }); foe(st, 'chaser', 700, 500, 1e6); st.mines = []; st.weapons[0].cd = 0; S.step(st, {}); ok(st.mines.length === 2, 'and MINE I lays one mine more');
  const walk = (items) => { const q = build(0, [], items); q.posts = [{ x: 200, y: 200, cd: 1e6, dmg: 1, range: 10, fix: true, sow: 1e6 }]; const c = foe(q, 'chaser', 200, 240, 1e6); c.sp = 2; const d0 = Math.hypot(c.x - q.p.x, c.y - q.p.y); steps(q, 10); return d0 - Math.hypot(c.x - q.p.x, c.y - q.p.y); };
  ok(Math.abs(walk({ snare: 1 }) / walk({}) - 0.7) < 0.02, 'SNARE: an enemy near a turret is 30% slower');
  { const a = build(0, [], { beacon: 1 }), b = build(0, [], {}); ok(Math.abs(a.d.speed / b.d.speed - 0.94) < 1e-9, 'BEACON: -6% speed');
    const shot = (items, n) => { const q = build(0, [['mortar']], items); q.weapons = []; q.mines = []; for (let i = 0; i < n; i++) q.mines.push({ x: 40 + i * 2, y: 40, arm: 1e6, life: 1e6, rad: 1, dmg: 0 }); const e = foe(q, 'bulwark', 400, 300, 1000); q.bullets = []; q.shells.push({ x0: 0, y0: 0, x: 400, y: 300, t: 1, max: 1, dmg: 10, rad: 30 }); steps(q, 2); return 1000 - e.hp; };
    ok(Math.abs(shot({ beacon: 1 }, 5) / shot({}, 5) - 1.3) < 1e-6 && Math.abs(shot({ beacon: 1 }, 30) / shot({}, 30) - 1.6) < 1e-6 && shot({ beacon: 1 }, 0) === shot({}, 0), 'BEACON: +6% damage a mine on the floor (5: x1.3), at most +60%, nothing on bare ground: ' + [shot({ beacon: 1 }, 5), shot({}, 5), shot({ beacon: 1 }, 30), shot({}, 30), shot({ beacon: 1 }, 0), shot({}, 0)]); }
  { const q = build(0, [['pulse']], { prism: 1 }), r = build(0, [['pulse']], {}); q.mult = r.mult = 20; q.weapons = r.weapons = []; steps(q, 60); steps(r, 60);
    ok(q.d.odMark === r.d.odMark && !q.od && Math.abs((20 - q.mult) / (20 - r.mult) - 1.3) < 0.03, 'PRISM: the mark is not raised; out of overdrive the multiplier fades 30% faster'); }
}
// EDGE
{
  let st = build(0, [], { thrust: 1, choke: 1 }); const hp = st.p.hp; foe(st, 'chaser', st.p.x, st.p.y); steps(st, 2);
  ok(st.d.th.edge === 1 && st.p.hp === hp && st.stats.kills === 1 && st.p.guard > 0, 'GUARD: a chaser that touches the ship dies instead');
  steps(st, C.GUARD_INV); foe(st, 'chaser', st.p.x, st.p.y); steps(st, 2); ok(st.p.hp === hp - 1, 'and the next one, past GUARD_INV and before the guard is back, lands');
  { // (Z1) two chasers touching on the same tick: the guard takes one, its GUARD_INV ticks the other
    const two = (old) => { const q = build(0, [], { thrust: 1, choke: 1 }); q.off.oldGuard = old; const h = q.p.hp; for (let i = 0; i < 2; i++) q.warns.push({ x: q.p.x + (i ? 3 : -3), y: q.p.y, kind: 'chaser', t: 1 }); steps(q, 1); const es = q.enemies.filter(e => e.kind === 'chaser'); es.forEach((e, i) => { e.sp = 0; e.ward = 0; e.x = q.p.x + (i ? 3 : -3); e.y = q.p.y; }); if (es.length !== 2) return -1; steps(q, 3); return h - q.p.hp; };
    ok(two(false) === 0 && two(true) === 1, 'Z1: two chasers on the same tick take no hull (the old rule took one): ' + [two(false), two(true)]); }
  st = build(0, [], { thrust: 1, choke: 1 }); foe(st, 'bulwark', st.p.x, st.p.y); steps(st, 2); ok(st.p.hp === st.d.maxhp - 1, 'the guard does not stop a tough kind');
  const hitAt = (items, dx) => { const q = build(0, [], items); const e = foe(q, 'bulwark', q.p.x + dx, q.p.y, 100); e.fx = 1; e.fy = 0; bullet(q, e.x - 30, e.y, 8, 10); steps(q, 6); return 100 - e.hp; };
  ok(hitAt({ thrust: 1, choke: 1, glass: 1, weak: 1 }, 80) === 2 * hitAt({ thrust: 1, choke: 1, glass: 1, weak: 1 }, 300), 'POINT BLANK: inside the ring a hit counts double');
  st = build(0, [], { thrust: 1, choke: 1, glass: 1, weak: 1, reactive: 1, snare: 1 }); st.p.guard = 200; const e = foe(st, 'chaser', st.p.x + 60, st.p.y, 1); bullet(st, e.x - 20, e.y, 8, 5); steps(st, 4);
  ok(st.d.th.edge === 3 && st.p.guard <= C.GUARD_KILL && st.shards.every(q => q.pull) && st.stats.got + st.shards.length === 1, 'BLOOD GUARD: a kill inside the ring brings the guard back and pulls its shards in');
  const cl = (items, k) => { const q = build(0, [[k]], items); const e2 = foe(q, 'bulwark', q.p.x + 40, q.p.y, 1e6); e2.fx = 1; e2.fy = 0; steps(q, 90); return 1e6 - e2.hp; };
  ok(cl({ choke: 1 }, 'pulse') > cl({}, 'pulse') * 1.3, 'CHOKE: bullets hit harder up close');
  ok(cl({ thrust: 2 }, 'blades') > cl({}, 'blades') * 1.3, 'BLADES grow with ship speed');
  const lance = (items) => { const q = build(0, [['lance']], items); const e2 = foe(q, 'bulwark', q.p.x + 200, q.p.y, 1e6); e2.fx = 1; e2.fy = 0; steps(q, 120); return 1e6 - e2.hp; };
  ok(lance({ barrel: 2 }) > lance({}) * 1.4, 'LANCE grows with gun range');
}
// HOARD
{
  let st = build(0, [], { magnet: 1, amber: 1 }); st.weapons = []; const c = foe(st, 'chaser', st.p.x + 100, st.p.y), far = foe(st, 'chaser', st.p.x + 300, st.p.y);
  st.mult = 1e4; S.step(st, {});
  ok(st.od && c.dead && !far.dead && st.stats.dmg.surge > 0, 'SURGE: in overdrive a ring takes the chasers round the ship');
  const k0 = st.stats.kills; foe(st, 'chaser', st.p.x + 100, st.p.y); steps(st, 40); ok(st.stats.kills === k0, 'not again at once');
  { const q = build(0, [], { magnet: 1, amber: 1 }); q.weapons = []; const c2 = foe(q, 'chaser', q.p.x + 100, q.p.y), far2 = foe(q, 'chaser', q.p.x + 300, q.p.y);
    for (let i = 0; i < C.SURGE_N - 1; i++) q.shards.push({ x: q.p.x + 3, y: q.p.y, vx: 0, vy: 0, life: 99, max: 99, pull: false }); steps(q, 3); ok(!q.od && !c2.dead && q.stats.got === C.SURGE_N - 1, 'outside overdrive: no ring before ' + C.SURGE_N + ' shards');
    q.shards.push({ x: q.p.x + 3, y: q.p.y, vx: 0, vy: 0, life: 99, max: 99, pull: false }); steps(q, 3); ok(!q.od && c2.dead && !far2.dead && q.sg === 0, 'SURGE: the ' + C.SURGE_N + 'th shard taken sends the ring out without overdrive'); }
  { const q = build(0, [], { magnet: 1, amber: 1, keel: 1, bait: 1 }); q.weapons = []; foe(q, 'bulwark', q.p.x + 200, q.p.y, 1e6); q.bullets = [];
    for (let i = 0; i < 6; i++) { q.shards = [{ x: q.p.x + 3, y: q.p.y, vx: 0, vy: 0, life: 99, max: 99, pull: false }]; steps(q, 2); }
    ok(!q.od && q.bullets.filter(b => b.k === 'gild').length === 2, 'GILDED: outside overdrive every third shard fires a bolt: ' + q.bullets.length); }
  st.mult = 1e4; steps(st, C.SURGE_CD); ok(st.stats.kills === k0 + 1, 'but on its beat while overdrive lasts');
  st = build(0, [], { magnet: 1, amber: 1, keel: 1, bait: 1 }); st.weapons = []; st.mult = 1e4; S.step(st, {}); foe(st, 'bulwark', st.p.x + 200, st.p.y, 1e6);
  st.shards = [{ x: st.p.x + 5, y: st.p.y, vx: 0, vy: 0, life: 99, max: 99, pull: false }]; st.bullets = []; steps(st, 2);
  ok(st.d.th.hoard === 2 && st.bullets.length === 1 && st.bullets[0].k === 'gild', 'GILDED: a shard taken in overdrive fires a bolt');
  const drops = (items, od) => { const q = build(0, [], items); q.weapons = []; const e = foe(q, 'bulwark', 300, 300, 1); e.fx = 1; e.fy = 0; if (od) { q.mult = 1e4; S.step(q, {}); q.mult = 1e4; } bullet(q, 280, 300, 8, 5); steps(q, 4); return q.stats.dropped; };
  const six = { magnet: 1, amber: 1, keel: 1, bait: 1, reactor: 1, prism: 1 };
  ok(drops(six, true) >= 2 * drops(six, false) - 1 && drops(six, false) >= 5, 'MOTHERLODE: in overdrive a tough kind drops double: ' + drops(six, false) + ' -> ' + drops(six, true));
  const take = (items) => { const q = build(0, [], items); q.weapons = []; q.mult = 1e4; S.step(q, {}); q.mult = 1e4; q.shards = [{ x: q.p.x + 5, y: q.p.y, vx: 0, vy: 0, life: 99, max: 99, pull: false }]; steps(q, 2); return q.mult; };
  ok(Math.abs(take({ prism: 1 }) - take({}) - 1) < 0.01, 'PRISM: a shard taken in overdrive adds 2');
  ok(build(0, [], { lode: 1 }).d.dropTough === 1.5 && build(0, [], { lode: 1 }).d.dropFodder === 0.75, 'LODE moves the shards from the chasers to the tough kinds');
}
// the shop serves a plan: no dead offers, it leans
{
  let dead = 0, all = 0, tagged = { own: 0, n: 0 };
  for (let seed = 1; seed <= 100; seed++) {   // (milestone 5: 100 seeds, not 30; at 30 the lean read 1.48x, at 200 1.59x)
    const st = quiet(S.create(seed)); S.step(st, { act: { i: 2 } }); st.weapons = [{ k: 'pulse', tier: 5, cd: 0, a: 0 }, { k: 'post', tier: 5, cd: 0, a: 0 }]; st.items.magnet = 1; st.items.amber = 1; st.items.keel = 1; S.derive(st); st.wave = 17; st.money = 1e6;
    for (let k = 0; k < 6; k++) { S.openShop(st); for (const o of st.shop.offers) { all++; if (o.kind === 'weapon' ? !S.weaponFit(st, o.id, o.tier) : !S.itemOk(st, o.id)) dead++; if (o.kind === 'item') { tagged.n++; if (S.ITEMS[o.id].tags.includes('hoard')) tagged.own++; } } S.step(st, { act: { t: 'buy', i: k % 4 } }); for (const o of st.shop.offers) { all++; if (o.kind === 'weapon' ? !S.weaponFit(st, o.id, o.tier) : !S.itemOk(st, o.id)) dead++; } }
  }
  ok(dead === 0, 'two slots, both weapons at tier V (session s3): no offer that cannot be bought, of ' + all);
  const share = S.IKEYS.filter(k => S.ITEMS[k].tags.includes('hoard')).length / S.IKEYS.length;
  ok(tagged.own / tagged.n > share * 1.5, 'the shop leans toward the ship\'s family and the parts owned: ' + (100 * tagged.own / tagged.n).toFixed(0) + '% HOARD against ' + (100 * share).toFixed(0) + '% of the cards');
  { const st = quiet(run(0)); st.money = 500; st.wave = 4; S.openShop(st); const m = st.money; S.step(st, { act: { t: 'ban', i: 0 } });
    ok(st.money === m && st.bans === undefined && S.banCost === undefined, 'S15-1: no BAN (an old ban action does nothing)'); }
  // a purchase that makes another card unbuyable replaces it
  const r = quiet(run(2)); r.money = 1e5; r.wave = 5; S.openShop(r);
  r.shop.offers[0] = { kind: 'weapon', id: 'lance', tier: 1, price: 1, locked: false, sold: false }; r.shop.offers[1] = { kind: 'weapon', id: 'mine', tier: 1, price: 1, locked: false, sold: false };
  S.step(r, { act: { t: 'buy', i: 0 } }); ok(r.weapons.length === 2 && !(r.shop.offers[1].kind === 'weapon' && r.shop.offers[1].id === 'mine'), 'the last slot taken: the other new weapon on the shelf is replaced');
}
// C8: the boss fights inside a full wave; REACTOR's minus acts only in overdrive (session s6)
{
  const st = run(0); S.startWave(st, 19); const k19 = new Set(st.spawns.map(q => q.kind)), n19 = st.spawns.length;
  S.startWave(st, 20); const mix = st.spawns.filter(q => q.kind !== 'chaser' || q.t >= C.BOSS_MIX_AT), first = Math.min(...st.spawns.filter(q => q.kind !== 'chaser').map(q => q.t));
  ok([...k19].every(k => st.spawns.some(q => q.kind === k)) && first >= C.BOSS_MIX_AT, 'wave 20 carries every kind of wave 19, from tick ' + first);
  const cyc = st.spawns.filter(q => q.t >= C.BOSS_MIX_AT && q.t < C.BOSS_MIX_AT + 45 * 60 && q.kind !== 'chaser').length, w19 = (() => { S.startWave(st, 19); return st.spawns.filter(q => q.kind !== 'chaser').length; })();
  ok(Math.abs(cyc - w19 * C.BOSS_MIX) <= w19 * 0.15 + 2, 'one boss-wave cycle holds about ' + C.BOSS_MIX + ' of wave 19\'s tough kinds: ' + cyc + ' against ' + w19);
  const a = run(0); S.startWave(a, 20); const b = run(0); S.startWave(b, 20); ok(JSON.stringify(a.spawns) === JSON.stringify(b.spawns), 'the boss wave\'s layout is the same every run');
  const r = quiet(run(0)); r.items.reactor = 1; S.derive(r); const e = foe(r, 'chaser', r.p.x + 300, r.p.y, 1000); e.sp = 2; r.weapons = []; const x0 = e.x; r.mult = 1; steps(r, 10); const calm = x0 - e.x;
  const o = quiet(run(0)); o.items.reactor = 1; S.derive(o); const e2 = foe(o, 'chaser', o.p.x + 300, o.p.y, 1000); e2.sp = 2; o.weapons = []; const x2 = e2.x; o.mult = 1e6; steps(o, 10); const fast = x2 - e2.x;
  ok(Math.abs(fast / calm - 1.1) < 0.02 && o.d.odMark === r.d.odMark, 'REACTOR: enemies 10% faster in overdrive only, the mark unchanged: ' + (fast / calm).toFixed(3));
}
// traits (backlog P2): each one on the plain ship, against the same state without it
{
  const T = (traits, ship) => { const st = quiet(run(ship)); st.traits = traits; S.derive(st); st.p.hp = st.d.maxhp; S.derive(st); return st; };
  ok(S.TKEYS.length >= 15 && S.TKEYS.every(k => S.TRAITS[k].name && S.TRAITS[k].text && ['restrict', 'convert', 'switch', 'shop'].includes(S.TRAITS[k].kind)), S.TKEYS.length + ' traits, each with its name, text and kind');
  // P4: a ship is a row; its traits exist, its card comes from the row, and the present ships keep the numbers they had
  ok(S.SHIPS.every(sh => sh.traits.every(t => S.TRAITS[t]) && sh.build && S.shipCard(sh).plus.length && S.shipCard(sh).minus.length), 'every ship row names real traits and a build, and its card has a plus and a minus');
  { const [v, a, n] = [0, 1, 2].map(i => run(i).d); ok(v.bounty === 1.5 && v.lock === 0 && a.repairPrice === 0.5 && n.odMark === 0.7 && n.odRate === 1.45, 'the ships\' own parameters, now traits, are the numbers they were'); }
  const shop = (st, money) => { st.money = money || 5000; st.wave = 6; S.openShop(st); return st; };
  const take = (st) => { st.shards.push({ x: st.p.x, y: st.p.y, vx: 0, vy: 0, life: 100, max: 100, pull: true }); steps(st, 1); };
  const hit = (traits, setup) => { const st = T(traits); st.weapons = gun('pulse'); if (setup) setup(st); const e = foe(st, 'chaser', st.p.x + 100, st.p.y, 1000), h0 = e.hp; st.bullets = []; steps(st, 90); return h0 - e.hp; };
  // restrict
  { const st = shop(T(['fieldonly'])); let bad = 0, w = 0; for (let i = 0; i < 200; i++) { S.step(st, { act: { t: 'reroll' } }); st.money = 5000; st.shop.rerolls = 0; for (const o of st.shop.offers) if (o.kind === 'weapon') { w++; if (!S.WEAPONS[o.id].tags.includes('field')) bad++; } }
    ok(w > 20 && bad === 0, 'FIELDWORK: ' + w + ' weapons offered, all FIELD'); }
  { const st = shop(T(['norepair'])); st.p.hp = 2; const m = st.money; S.step(st, { act: { t: 'repair' } }); ok(S.repairCost(st) === Infinity && st.money === m && st.p.hp === 2, 'NO DOCK: no repair at any price');
    const w = T(['norepair']); w.p.hp = 5; w.stats.got = 48; take(w); ok(w.p.hp === 5, 'NO DOCK: the 49th shard mends nothing'); take(w); ok(w.p.hp === 6, 'NO DOCK: the 50th mends 1 hull');
    w.mendW = C.MEND_WAVE; w.stats.got = 98; take(w); take(w); ok(w.p.hp === 6, 'NO DOCK: ' + C.MEND_WAVE + ' a wave at most'); }
  // convert
  { const a = T([]), b = T(['spare']); ok(Math.abs(b.d.rate - a.d.rate * (1 + 0.3 * (b.d.slots - 1))) < 1e-9, 'LIGHT LOAD: +30% fire rate per empty slot (3 empty on VECTOR): ' + b.d.rate.toFixed(2));
    b.weapons.push(...gun('lance'), ...gun('mine'), ...gun('mortar')); S.derive(b); ok(Math.abs(b.d.rate - a.d.rate) < 1e-9, 'LIGHT LOAD: nothing when the slots are full'); }
  { const st = T(['wound']); ok(st.d.blast === 1, 'WOUNDED: nothing at full hull'); st.p.hp -= 5; S.derive(st); ok(Math.abs(st.d.blast - 1.3) < 1e-9, 'WOUNDED: 5 hull missing, blasts 30% wider');
    const h = T(['wound']); foe(h, 'chaser', h.p.x + 4, h.p.y); steps(h, 1); ok(h.stats.hits === 1 && Math.abs(h.d.blast - 1.06) < 1e-9, 'WOUNDED: a hit widens the blasts at once');
    const c = T(['wound']); c.items.plate = 10; S.derive(c); c.p.hp = 1; S.derive(c); ok(Math.abs(c.d.blast - 1.6) < 1e-9, 'WOUNDED: bounded at 60%');
    const r = shop(T(['wound'])); r.p.hp -= 4; S.derive(r); S.step(r, { act: { t: 'repair' } }); ok(r.d.blast === 1, 'WOUNDED: a repair narrows them again'); }
  { const st = T(['hull']); st.items.plate = 2; S.derive(st); ok(st.d.maxhp === 10 && Math.abs(st.d.speed - 0.95 * 0.95 * 1.18) < 1e-9, 'STRIPPED: PLATING x2 is speed, not hull: ' + st.d.speed.toFixed(3)); }
  { const st = T(['purse']); st.money = 300; S.derive(st); ok(Math.abs(st.d.pick - 1.3) < 1e-9, 'MISER: 300 coins, pickup reach +30%'); st.money = 9999; S.derive(st); ok(Math.abs(st.d.pick - 1.6) < 1e-9, 'MISER: bounded at 60%');
    const sh = shop(T(['purse']), 200); S.step(sh, { act: { t: 'go' } }); ok(Math.abs(sh.d.pick - 1.2) < 1e-9, 'MISER: the reach is set from the coins kept as the wave starts'); }
  { const st = T(['swift']); st.items.thrust = 2; S.derive(st); ok(Math.abs(st.d.dmg - 1.2 * 1.2) < 1e-9, 'SLIPSTREAM: damage is speed squared'); }
  { const shots = (traits) => { const st = T(traits); st.weapons = gun('pulse'); foe(st, 'chaser', st.p.x + 200, st.p.y, 1000); st.bullets = []; st.weapons[0].cd = 0; steps(st, 1); return st.bullets.length; };
    ok(shots([]) === 1 && shots(['twin']) === 2 && T(['twin']).d.dmg === 0.8, 'TWIN BORE: one more bullet per shot, -20% damage'); }
  { const a = hit([]), b = hit(['demolition']); ok(a > 0 && Math.abs(b / a - 0.7) < 0.01 && T(['demolition']).d.blast === 1.4, 'DEMOLITION: bullets 30% weaker, blasts 40% wider: ' + a.toFixed(1) + ' against ' + b.toFixed(1)); }
  { const st = T(['foundry']); ok(st.d.floor === 1 && st.d.slots === 3, 'FOUNDRY: +1 turret and mine, one slot fewer'); }
  { const a = hit([]), b = hit(['brawler']); ok(a > 0 && Math.abs(b / a - 1.5) < 0.01 && Math.abs(T(['brawler']).d.range - 0.7) < 1e-9, 'BRAWLER: +50% within 110, range -30%: ' + a.toFixed(1) + ' against ' + b.toFixed(1));
    const far0 = (() => { const st = T(['brawler']); st.weapons = gun('pulse'); st.items.barrel = 4; S.derive(st); const e = foe(st, 'chaser', st.p.x + 200, st.p.y, 1000), h0 = e.hp; st.bullets = []; steps(st, 90); return h0 - e.hp; })();
    const base = (() => { const st = T([]); st.weapons = gun('pulse'); st.items.barrel = 4; S.derive(st); const e = foe(st, 'chaser', st.p.x + 200, st.p.y, 1000), h0 = e.hp; st.bullets = []; steps(st, 90); return h0 - e.hp; })();
    ok(far0 > 0 && Math.abs(far0 / base - 1) < 0.01, 'BRAWLER: nothing extra at 200'); }
  // (milestone 1) the sideways ships' conversions
  { const st = T(['shatter']); st.weapons = gun('pulse'); const e = foe(st, 'chaser', st.p.x + 100, st.p.y, 1), f = foe(st, 'chaser', st.p.x + 100, st.p.y + 30, 1000); st.bullets = []; st.weapons[0].cd = 0;
    const log = []; for (let i = 0; i < 40 && !log.some(v => v.type === 'blast'); i++) { S.step(st, {}); log.push(...st.events); }
    const b = log.find(v => v.type === 'blast'); ok(e.dead && b && b.src === 'shatter' && Math.abs(b.r - C.SHATTER_R) < 1e-9 && f.hp < 1000, 'SHATTER: a bullet\'s kill sets off a blast that hurts what is near');
    ok(Math.abs(T(['shatter']).d.dmg - 0.85) < 1e-9, 'SHATTER: -15% damage');
    const m = T(['shatter']); m.weapons = gun('mortar'); const g = foe(m, 'chaser', m.p.x + 150, m.p.y, 1); m.weapons[0].cd = 0; let sh = 0; for (let i = 0; i < 120; i++) { S.step(m, {}); sh += m.events.filter(v => v.type === 'blast' && v.src === 'shatter').length; }
    ok(g.dead && sh === 0, 'SHATTER: a blast\'s kill does not shatter (no bullet)');
    // its bound: at most SHQ_MAX blasts a tick (the push is refused past it), and a shatter's own kills never shatter (above)
  }
  { const st = T(['outpost']); st.weapons = gun('pulse'); const e = foe(st, 'chaser', st.p.x + 60, st.p.y, 1); st.bullets = []; st.weapons[0].cd = 0; steps(st, 20);
    ok(e.dead && st.mines.length === 1, 'OUTPOST: a kill within 110 leaves a mine');
    const e2 = foe(st, 'chaser', st.p.x + 60, st.p.y + 20, 1); steps(st, 10); ok(e2.dead && st.mines.length === 1, 'OUTPOST: one a second at most');
    const far = T(['outpost']); far.weapons = gun('pulse'); const e3 = foe(far, 'chaser', far.p.x + 220, far.p.y, 1); far.bullets = []; far.weapons[0].cd = 0; steps(far, 30); ok(e3.dead && far.mines.length === 0, 'OUTPOST: nothing for a kill at 220'); }
  { const st = T(['short']); ok(Math.abs(st.d.range - 0.6) < 1e-9 && Math.abs(st.d.rate - 1.5) < 1e-9, 'SHORT BARREL: range -40%, fire rate +50%'); }
  { const drops = (traits, w) => { const st = T(traits); st.weapons = gun(w); const e = foe(st, 'charger', st.p.x + 150, st.p.y, 0.001); st.shards = []; st.bullets = []; st.weapons[0].cd = 0; for (let i = 0; i < 90 && !e.dead; i++) S.step(st, {}); return st.shards; };
    const a = drops([], 'mortar'), b = drops(['spoil'], 'mortar'), c = drops(['spoil'], 'pulse');
    ok(a.length > 0 && b.length >= 2 * a.length - 1 && b[0].max === Math.round(a[0].max / 2), 'SPOILS: a blast\'s kill drops twice the shards, at half their life: ' + a.length + ' / ' + b.length);
    ok(c.length <= a.length + 1 && c[0].max === a[0].max, 'SPOILS: a bullet\'s kill drops as usual'); }
  { const st = T(['coinfire']); const r0 = st.d.rate; for (let i = 0; i < 25; i++) take(st); ok(Math.abs(st.d.rate - r0 * 1.06) < 1e-9, 'COIN FIRE: 25 shards this wave, +6% fire rate: ' + (st.d.rate / r0).toFixed(3));
    for (let i = 0; i < 300; i++) take(st); ok(Math.abs(st.d.rate - r0 * 1.6) < 1e-9, 'COIN FIRE: bounded at +60%');
    S.startWave(st, st.wave + 1); ok(Math.abs(st.d.rate - r0) < 1e-9, 'COIN FIRE: a new wave starts from nothing'); }
  // (milestone 1) the items and the weapon added with ships 6 to 12
  { const fired = (items, setup) => { const st = T([]); st.weapons = gun('pulse'); Object.assign(st.items, items); S.derive(st); if (setup) setup(st); st.weapons[0].cd = 0; foe(st, 'chaser', st.p.x + 300, st.p.y, 1e6); st.bullets = []; let n = 0; for (let i = 0; i < 240; i++) { S.step(st, {}); n += st.events.filter(v => v.type === 'fire').length; } return n; };
    const a = fired({}), b = fired({ tracer: 1 }), c = fired({ tracer: 1 }, (st) => { foe(st, 'bulwark', st.p.x + 60, st.p.y, 1e6); });
    ok(b > a * 1.3 && Math.abs(c - a) <= 1, 'TRACER: +40% fire rate with nothing within 150, none with something there: ' + a + ' / ' + b + ' / ' + c);
    const n0 = fired({ nest: 1 }), n1 = fired({ nest: 1 }, (st) => { st.posts.push({ x: st.p.x + 40, y: st.p.y, cd: 1e9, dmg: 0, range: 0, fix: true, sow: 1e9 }); });
    ok(Math.abs(n0 - a) <= 1 && n1 > a * 1.3, 'NEST: +40% fire rate beside a turret only: ' + n0 + ' / ' + n1); }
  { const st = T([]); st.items.hollow = 1; S.derive(st); const e = foe(st, 'chaser', st.p.x + 300, st.p.y, 100); S.damage(st, e, 10, e.x, e.y, 'pulse'); const h1 = e.hp; S.damage(st, e, 10, e.x, e.y, 'pulse');
    ok(Math.abs(100 - h1 - 15) < 1e-6 && Math.abs(h1 - e.hp - 10) < 1e-6, 'HOLLOW POINT: +50% on the first wound only'); }
  { const st = T([]); st.items.spur = 1; S.derive(st); const e = foe(st, 'chaser', st.p.x + 300, st.p.y, 100); st.p.still = 0; S.damage(st, e, 10, e.x, e.y, 'pulse'); const h1 = e.hp; st.p.still = 5; S.damage(st, e, 10, e.x, e.y, 'pulse');
    ok(Math.abs(100 - h1 - 14) < 1e-6 && Math.abs(h1 - e.hp - 7) < 1e-6, 'SPUR: +40% moving, -30% still'); }
  { const sh = shop(T([]), 450); sh.items.powder = 1; S.derive(sh); S.step(sh, { act: { t: 'go' } }); ok(Math.abs(sh.d.blast - 1.2) < 1e-9, 'POWDER: 450 coins kept, blasts 20% wider: ' + sh.d.blast);
    const s2 = shop(T([]), 5000); s2.items.powder = 1; S.step(s2, { act: { t: 'go' } }); ok(Math.abs(s2.d.blast - 1.4) < 1e-9, 'POWDER: bounded at 40%'); }
  { const st = T([]); st.items.scrap = 1; S.derive(st); st.mines.push({ x: 300, y: 300, arm: 0, life: 99, dmg: 1, rad: 40 }); foe(st, 'chaser', 302, 300, 1e6); st.shards = []; steps(st, 1);
    ok(st.mines.length === 0 && st.shards.length >= 1, 'SCRAP: a mine that goes off drops a shard'); }
  { const st = T([]); st.items.tally = 1; S.derive(st); const d0 = st.d.dmg; for (let i = 0; i < 20; i++) take(st); ok(Math.abs(st.d.dmg - d0 * 1.05) < 1e-9, 'TALLY: 20 shards this wave, +5% damage');
    for (let i = 0; i < 400; i++) take(st); ok(Math.abs(st.d.dmg - d0 * 1.5) < 1e-9, 'TALLY: bounded at +50%'); S.startWave(st, st.wave + 1); ok(Math.abs(st.d.dmg - d0) < 1e-9, 'TALLY: a new wave starts from nothing'); }
  { const st = T([]); st.items.greed = 1; S.derive(st); st.mult = 1; const m0 = st.money; take(st); const one = st.money - m0; st.mult = 1e4; steps(st, 2); const m1 = st.money; take(st);
    ok(one === 1 && st.money - m1 === 2, 'GREED: a shard pays 2 in overdrive, 1 out of it'); }
  { const st = T([]); st.weapons = gun('coffer'); st.money = 0; foe(st, 'chaser', st.p.x + 100, st.p.y, 1e6); st.bullets = []; st.weapons[0].cd = 0; steps(st, 30); ok(st.bullets.length === 0, 'COFFER: an empty purse does not fire');
    st.money = 10; steps(st, 30); ok(st.bullets.length > 0 && st.money < 10 && st.money === 10 - st.stats.coffer, 'COFFER: a coin a volley');
    const hitBy = (money) => { const q = T([]); q.weapons = gun('coffer'); q.money = money; const e = foe(q, 'chaser', q.p.x + 100, q.p.y, 1e6), h0 = e.hp; q.bullets = []; q.weapons[0].cd = 0; for (let i = 0; i < 60 && e.hp === h0; i++) S.step(q, {}); return h0 - e.hp; };
    const lo = hitBy(5), hi = hitBy(5000); ok(hi > lo * 1.9 && hi < lo * 2.01, 'COFFER: twice as hard with a full purse, no more: ' + lo.toFixed(2) + ' / ' + hi.toFixed(2)); }
  // (milestone 1, second batch)
  { const st = T([]); st.weapons = gun('arc'); const a = foe(st, 'chaser', st.p.x + 120, st.p.y, 1e6), b = foe(st, 'chaser', st.p.x + 200, st.p.y + 40, 1e6), c = foe(st, 'chaser', st.p.x + 260, st.p.y + 110, 1e6), far = foe(st, 'chaser', st.p.x - 300, st.p.y - 200, 1e6);
    st.bullets = []; st.weapons[0].cd = 0; st.weapons[0].tier = 1; for (let i = 0; i < 70; i++) S.step(st, {});
    ok(a.hp < a.max && b.hp < b.max && c.hp < c.max && far.hp === far.max, 'ARC: the bolt jumps from body to body (two jumps at tier I), not to one out of reach');
    const q = T([]); q.weapons = gun('arc'); const z = [0, 1, 2, 3, 4, 5].map(i => foe(q, 'chaser', q.p.x + 120 + i * 60, q.p.y, 1e6)); q.bullets = []; q.weapons[0].cd = 99; const W = S.WEAPONS.arc;
    q.bullets.push({ x: q.p.x, y: q.p.y, vx: 13, vy: 0, dmg: 1, life: 60, max: 60, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'arc', jump: 2 }); for (let i = 0; i < 80; i++) S.step(q, {});
    ok(z.filter(e => e.hp < e.max).length === 3, 'ARC: a bolt with 2 jumps hits 3 bodies and no more: ' + z.filter(e => e.hp < e.max).length); }
  { const st = T([]); st.weapons = gun('bramble'); const e = foe(st, 'chaser', st.p.x + 300, st.p.y, 1e6); st.weapons[0].cd = 0; steps(st, 2);
    ok(st.thorns.length >= 1 && st.thorns.every(q => Math.abs(q.x - st.p.x) < 1e-9), 'BRAMBLE: a patch where the ship is'); const pt = st.thorns[0], h = foe(st, 'bulwark', pt.x + 20, pt.y, 1e6); h.sp = 0; const h0 = h.hp; steps(st, 30); ok(h.hp < h0, 'BRAMBLE: it cuts what stands in it');
    st.weapons[0].cd = 0; for (let i = 0; i < 5; i++) { st.weapons[0].cd = 0; S.step(st, {}); st.p.x += 30; } ok(st.thorns.length <= S.WEAPONS.bramble.count[1], 'BRAMBLE: at most count[tier] patches stand: ' + st.thorns.length);
    const o = T([]); o.thorns.push({ x: 100, y: 100, r: 50, dmg: 1, life: 3, t: 0 }); steps(o, 4); ok(o.thorns.length === 0, 'BRAMBLE: a patch withers'); }
  { const st = T([]); st.items.tinder = 1; S.derive(st); ok(Math.abs(st.d.small - 1.4) < 1e-9 && Math.abs(st.d.rate - 0.9) < 1e-9, 'TINDER: small blasts 40% wider, -10% fire rate');
    const f = T(['shatter']); f.items.tinder = 1; S.derive(f); f.shq.push({ x: 300, y: 300 }); steps(f, 1); const b = f.events.find(v => v.type === 'blast' && v.src === 'shatter'); ok(b && Math.abs(b.r - C.SHATTER_R * 1.4) < 1e-6, 'TINDER: a shatter is 40% wider'); }
  { const boom = (near, items) => { const st = T([]); Object.assign(st.items, items); S.derive(st); const x = near ? st.p.x + 60 : st.p.x + 300; st.mines.push({ x, y: st.p.y, arm: 0, life: 99, dmg: 10, rad: 40 }); foe(st, 'chaser', x + 2, st.p.y, 1e6); steps(st, 1); const b = st.events.find(v => v.type === 'blast' && v.src === 'mine'); return b ? st.stats.dmg.mine : -1; };
    ok(Math.abs(boom(true, { caltrops: 1 }) / boom(true, {}) - 1.5) < 0.01 && Math.abs(boom(false, { caltrops: 1 }) / boom(false, {}) - 1) < 0.01, 'CALTROPS: a mine within 110 hits 50% harder, one further off as before'); }
  { const fired = (still) => { const st = T([]); st.weapons = gun('pulse'); st.items.strafe = 1; S.derive(st); foe(st, 'chaser', st.p.x + 300, st.p.y, 1e6); st.bullets = []; st.weapons[0].cd = 0; let n = 0; for (let i = 0; i < 240; i++) { S.step(st, still ? {} : { x: i % 120 < 60 ? 1 : -1 }); n += st.events.filter(v => v.type === 'fire').length; } return n; };
    const a = fired(true), b = fired(false); ok(b > a * 1.4, 'STRAFE: faster fire moving than still: ' + a + ' / ' + b); }
  // switch
  { const st = T(['frozen']); st.shards.push({ x: 50, y: 50, vx: 0, vy: 0, life: 3, max: 3, pull: false }); steps(st, 30); ok(st.shards.length === 1 && st.shards[0].life === 3, 'FROZEN: a shard does not fade');
    st.wt = st.wlen; steps(st, 1); ok(st.shards.every(q => q.v) && st.sweep > 0, 'FROZEN: the bell takes them all (what lies there after it is the cache)'); }
  { const st = T(['nobounty']); const m = st.money; st.wt = st.wlen; steps(st, 1); ok(st.money === m, 'FREELANCE: no bounty at the bell');
    const p = T(['nobounty']); p.posts.push({ x: 100, y: 100, cd: 99, dmg: 1, range: 1, fix: false, sow: 999 }, { x: 140, y: 100, cd: 99, dmg: 1, range: 1, fix: false, sow: 999 }); const m2 = p.money; p.wt = p.wlen; steps(p, 1);
    ok(p.money === m2 + Math.round(2 * (C.BOUNTY + C.BOUNTY_STEP * p.wave) * C.FREELANCE_PAY), 'FREELANCE: each turret standing pays FREELANCE_PAY of the bounty'); }
  { const p = T(['nobounty']); for (let i = 0; i < C.FREELANCE_MAX + 2; i++) p.posts.push({ x: 100 + 30 * i, y: 100, cd: 99, dmg: 1, range: 1, fix: false, sow: 999 }); const m = p.money; p.wt = p.wlen; steps(p, 1);
    ok(p.money - m === Math.round(C.FREELANCE_MAX * (C.BOUNTY + C.BOUNTY_STEP * p.wave) * C.FREELANCE_PAY), 'FREELANCE: at most ' + C.FREELANCE_MAX + ' turrets pay (' + (p.money - m) + ')'); }
  { const st = T(['steady']); st.mult = 1; steps(st, 2); ok(st.od && Math.abs(st.d.odRate - (1 + (C.OD_RATE - 1) / 3)) < 1e-9, 'STEADY: overdrive at multiplier 1, a third as strong'); }
  { const st = T(['magpie']); st.mult = 1; take(st); ok(st.mult > 2.9 && Math.abs(st.d.life - 0.7) < 1e-9, 'MAGPIE: a shard adds 2 to the multiplier, shards fade 30% sooner'); }
  // shop
  { const a = shop(T([])), b = shop(T(['arsenal'])); ok(Math.abs(S.weaponPrice(b, 2, 'pulse') - S.weaponPrice(a, 2, 'pulse') / 2) <= 1, 'ARSENAL: weapons at half price'); }
  { const st = shop(T(['third'])); st.stats.bought = 2; for (const o of st.shop.offers) o.price = o.kind === 'weapon' ? S.weaponPrice(st, o.tier, o.id) : S.itemPrice(st, o.id);
    ok(st.shop.offers.every(o => o.price === 0), 'THIRD FREE: the third purchase is free'); const i = st.shop.offers.findIndex(o => o.kind === 'item'); const m = st.money; S.step(st, { act: { t: 'buy', i } });
    ok(st.money === m && st.stats.bought === 3 && st.shop.offers.every(o => o.price > 0), 'THIRD FREE: ... and the one after it is not'); }
  // a ship's row carries its traits into the run
  // adding a ship touches only the table: a fourth row is picked, plays, and has a card
  { S.SHIPS.push({ id: 'probe', name: 'PROBE', base: { maxhp: 8, slots: 3, speed: 1.05 }, traits: ['frozen', 'foundry'], bias: ['field'], start: 'mine', build: 'A TEST ROW' });
    const st = S.create(3); const pi = S.SHIPS.length - 1; S.step(st, { act: { i: pi } }); const c = S.shipCard(S.SHIPS[pi]); S.SHIPS.pop();
    ok(st.phase === 'wave' && st.traits.join() === 'frozen,foundry' && st.d.tr.frozen && st.d.floor === 1 && st.d.slots === 2 && st.weapons[0].k === 'mine', 'a new row is a playable ship with its traits on from the start');
    ok(c.minus.includes('8 HULL') && c.minus.includes('3 WEAPON SLOTS') && c.plus.includes('+5% SPEED') && c.trade.length === 2, 'its card is made from the row: ' + JSON.stringify(c)); }
}
// milestone 3, SIPHON: what it kills drops one shard more than the same kill by another gun
{ const drops = (src) => { const q = quiet(run()); q.weapons = []; q.shards = []; const e = foe(q, 'charger', q.p.x + 200, q.p.y, 1); const rs = q.rs; S.damage(q, e, 5, e.x, e.y, src); return [q.shards.length, rs]; };
  const [a] = drops('pulse'), [b] = drops('siphon'); ok(b === a + 1, 'SIPHON: its kill drops one shard more (' + a + ' -> ' + b + ')'); }
// milestone 3's items
{ const q = quiet(run()); q.weapons = []; q.items.shock = 1; S.derive(q); const e = foe(q, 'charger', q.p.x + 200, q.p.y, 1e6);
  S.blast(q, e.x - 20, e.y, 60, 10, false, 'mortar'); ok(e.kx > 1 && Math.abs(e.max - e.hp - 8.5) < 0.01, 'SHOCKWAVE: a blast throws what it hits outward (' + e.kx.toFixed(1) + ') and hits 15% softer');
  const c = quiet(run()); c.weapons = []; c.items.cluster = 1; S.derive(c); c.shells = [{ x0: 0, y0: 0, x: 400, y: 300, t: 1, max: 1, dmg: 10, rad: 60 }]; S.step(c, {});
  ok(c.events.filter(v => v.type === 'blast').length === 4, 'CLUSTER: a shell lands as one blast and three small ones');
  const shots = (near) => { const r = quiet(run()); r.weapons = []; r.items.relay = 1; S.derive(r); r.p.inv = 1e6; r.p.x = 300; r.p.y = 300; const f = foe(r, 'charger', r.p.x + (near ? 100 : -100), r.p.y + 200, 1e6); f.sp = 0;
    r.posts = [{ x: r.p.x + (near ? 60 : 400), y: r.p.y, cd: 0, dmg: 0.001, range: 600, fix: false, sow: 1e6 }]; r.stats.postShots = 0; for (let i = 0; i < 300; i++) { r.p.x = 300; r.p.y = 300; S.step(r, {}); } return r.stats.postShots; };
  { const pat = (near, field) => { const r = field ? build(0, [['mine']], { plate: 1 }) : quiet(run()); r.weapons = []; r.p.inv = 1e6; r.p.x = 300; r.p.y = 300; const f = foe(r, 'charger', r.p.x + 100, r.p.y + 200, 1e6); f.sp = 0;
      r.posts = [{ x: r.p.x + (near ? C.PATROL_R - 20 : C.PATROL_R + 20), y: r.p.y, cd: 0, dmg: 0.001, range: 600, fix: false, sow: 1e6 }]; r.stats.postShots = 0; for (let i = 0; i < 300; i++) { r.p.x = 300; r.p.y = 300; S.step(r, {}); } return [r.stats.postShots, r.d.th.field]; };
    const [fn, th] = pat(true, true), [ff] = pat(false, true), [pn] = pat(true, false), [pf] = pat(false, false);
    ok(th >= 1 && Math.abs(fn / ff - C.PATROL_X) < 0.15 && pn === pf, 'GARRISON patrol (s26): with FIELD MAIN a turret within PATROL_R of the ship fires PATROL_X as fast (' + fn + ' against ' + ff + '); without it no difference (' + pn + ', ' + pf + ')'); }
  const sn = shots(true), sf = shots(false); ok(sn > sf * 2, 'RELAY: a turret near the ship fires faster than one far off (' + sn + ' against ' + sf + ')');
  const m = quiet(run()); m.weapons = []; m.items.tripwire = 1; S.derive(m); m.mines = []; m.p.x = 100; m.p.y = 100; S.layMine(m, 500, 300, 10); ok(m.mines[0].arm === 0 && m.mines[0].dmg === 7.5, 'TRIPWIRE: a mine arms at once, 25% softer');
  const g = foe(m, 'charger', 500 + 18 + 12, 300, 1e6); g.sp = 0; g.r = 12; S.step(m, {}); ok(m.mines.length === 0, 'TRIPWIRE: and goes off from twice as far'); }
// milestone 3's traits
{ const with_ = (tr) => { const q = quiet(run()); q.weapons = []; q.traits = tr ? [tr] : []; S.derive(q); q.p.inv = 1e6; return q; };
  const hitBy = (tr, src, dx, setup) => { const q = with_(tr); if (setup) setup(q); const e = foe(q, 'charger', q.p.x + dx, q.p.y, 1e6); S.damage(q, e, 10, e.x, e.y, src); return (e.max - e.hp) / q.d.dmg; };
  const q0 = with_(null), qc = with_('charged'); ok(Math.abs(qc.d.rate / q0.d.rate - 0.85) < 1e-9, 'CHARGED: weapons fire 15% slower');
  const bl = (q) => { const e = foe(q, 'charger', q.p.x + 200, q.p.y, 1e6); S.blast(q, e.x, e.y, 40, 10, true, 'mortar'); return e.max - e.hp; }; ok(Math.abs(bl(with_('charged')) / bl(with_(null)) - 1.5) < 1e-9, 'CHARGED: blasts hit 50% harder');
  const post = (q) => { q.posts = [{ x: q.p.x + 260, y: q.p.y, cd: 1e6, dmg: 0, range: 1, fix: false, sow: 1e6 }]; };
  ok(Math.abs(hitBy('wardline', 'pulse', 200, post) / hitBy('wardline', 'pulse', -200, post) - 2) < 1e-9, 'WARD LINE: what is near one of your turrets takes twice the damage');
  const sc = with_('scavenger'); sc.shards = []; const ch = foe(sc, 'chaser', sc.p.x + 200, sc.p.y, 1); S.damage(sc, ch, 5, ch.x, ch.y, 'pulse'); ok(sc.d.dropFodder === 0.75 && sc.d.dropTough === C.SCAV_TOUGH, 'SCAVENGER (milestone 6): fodder drops 25% fewer; the tough kinds SCAV_TOUGH times');
  ok(Math.abs(hitBy('closeguard', 'pulse', 100) / hitBy(null, 'pulse', 100) - 2) < 1e-9 && Math.abs(hitBy('closeguard', 'pulse', 300) / hitBy(null, 'pulse', 300) - 0.5) < 1e-9 && hitBy('closeguard', 'mortar', 100) === hitBy(null, 'mortar', 100), 'CLOSE GUARD: bullets x2 within 120, x0.5 beyond 240; a blast unchanged');
  const sp = with_('sparks'); const v = foe(sp, 'charger', sp.p.x + 200, sp.p.y, 1), o = foe(sp, 'charger', sp.p.x + 300, sp.p.y, 1e6); sp.bullets = []; S.damage(sp, v, 5, v.x, v.y, 'mortar');
  ok(sp.bullets.length === 1 && sp.bullets[0].vx > 0, 'SPARKS: a blast\'s kill fires a bolt at the nearest enemy');
  const drop = (tr, dx) => { let n = 0; for (let k = 0; k < 40; k++) { const q = with_(tr); q.shards = []; const e = foe(q, 'charger', q.p.x + dx, q.p.y, 1); q.rs = 12345 + k * 7919; S.damage(q, e, 5, e.x, e.y, 'pulse'); n += q.shards.length; } return n; };
  { const sv = (tr) => { let n = 0; for (let k = 0; k < 40; k++) { const q = with_(tr); q.shards = []; const e = foe(q, 'charger', q.p.x + 80, q.p.y, 1); q.rs = 999 + k * 7919; S.damage(q, e, 5, e.x, e.y, 'surge'); n += q.shards.length; } return n; }; ok(sv('pickpocket') === sv(null), 'PICKPOCKET: a family effect\'s kill (SURGE) is not doubled'); }
  ok(Math.abs(drop('pickpocket', 80) / drop(null, 80) - S.C.PICKPOCKET) < 0.3 && drop('pickpocket', 300) === drop(null, 300), 'PICKPOCKET: a kill within 110 drops ' + S.C.PICKPOCKET + ' times the shards (' + drop('pickpocket', 80) + ' against ' + drop(null, 80) + ' in 40), one farther the same');
  ok(['closeguard', 'sparks', 'pickpocket'].every(t => S.TRAITS[t].part), 'the three sideways traits count as a part of their family'); }
// milestone 4: LEASH, VORTEX, CRATER, SPILLWAY, PERIMETER, and the six ships' traits
{ const with_ = (tr) => { const q = quiet(run()); q.weapons = []; q.traits = tr ? [tr] : []; S.derive(q); q.p.inv = 1e6; q.p.x = 300; q.p.y = 300; return q; };
  const hold = (q, k) => { for (let i = 0; i < k; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); } };
  // LEASH: a stake; the line to the ship cuts what crosses it, once every LEASH_CD ticks a body
  { const q = with_(null); q.weapons = gun('leash'); S.derive(q); const e = foe(q, 'charger', 400, 300, 1e6); e.sp = 0; q.stakes = []; q.weapons[0].cd = 0; hold(q, 1); hold(q, 0);
    q.stakes = [{ x: 500, y: 300, life: 300, dmg: 2, reach: 300 }]; const h0 = e.hp; hold(q, C.LEASH_CD * 3);
    const cuts = Math.round((h0 - e.hp) / (2 * q.d.dmg)); ok(cuts >= 2 && cuts <= 4, 'LEASH: the line cuts a body on it once every ' + C.LEASH_CD + ' ticks (' + cuts + ' cuts in ' + 3 * C.LEASH_CD + ')');
    const f = foe(q, 'charger', 400, 400, 1e6); f.sp = 0; const hf = f.hp; hold(q, 30); ok(f.hp === hf, 'LEASH: a body off the line is not cut');
    q.stakes = [{ x: 500, y: 300, life: 300, dmg: 2, reach: 150 }]; q.events = []; hold(q, 1); ok(q.stakes.length === 1 && Math.abs(q.stakes[0].x - 450) < 1e-6 && !q.events.some(v => v.type === 'snap'), 'LEASH (S15-2): past its reach the line drags its stake after the ship, at full reach, and does not snap');
    { const g = with_(null); g.weapons = gun('leash'); S.derive(g); const e2 = foe(g, 'charger', 400, 300, 1e6); e2.sp = 0; g.stakes = [{ x: 600, y: 300, life: 300, dmg: 2, reach: 150 }]; const h2 = e2.hp; hold(g, 1); ok(e2.hp < h2, 'LEASH (S15-2): a dragged line still cuts what it crosses'); }
    { const g = with_('snap'); g.weapons = gun('leash'); S.derive(g); g.stakes = [{ x: 500, y: 300, life: 300, dmg: 2, reach: 150 }]; g.events = []; hold(g, 1); ok(g.stakes.length === 0 && g.events.some(v => v.type === 'snap'), 'LEASH with SNAP: past its reach the line snaps and the stake is gone'); }
    const w = with_(null); w.weapons = gun('leash', 1); S.derive(w); foe(w, 'charger', 700, 600, 1e6).sp = 0; w.stakes = [];
    for (let i = 0; i < 2000; i++) { w.p.x = 300 + (i % 40); w.p.y = 300; S.step(w, {}); } ok(w.stakes.length <= S.WEAPONS.leash.count[1] + w.d.floor, 'LEASH: it keeps count[tier] stakes, the oldest pulled up (' + w.stakes.length + ')'); }
  // TAUT: harder the farther from the stake; stakes last half as long. SNAP: a snapped line cuts all along it
  { const cut = (tr, sx) => { const q = with_(tr); const e = foe(q, 'charger', 300 + (sx - 300) * 0.1, 300, 1e6); e.sp = 0; q.stakes = [{ x: sx, y: 300, life: 300, dmg: 2, reach: 220 }]; const h = e.hp; hold(q, 1); return h - e.hp; };
    ok(cut('taut', 500) > cut('taut', 360) * 1.5 && Math.abs(cut(null, 500) - cut(null, 360)) < 1e-9, 'TAUT: a line cuts harder the farther the ship is from its stake');
    const t = with_('taut'); t.weapons = gun('leash'); S.derive(t); foe(t, 'charger', 700, 600, 1e6).sp = 0; t.stakes = []; t.weapons[0].cd = 0; hold(t, 1); ok(t.stakes.length === 1 && t.stakes[0].life <= C.STAKE_LIFE / 2, 'TAUT: stakes last half as long');
    const sn = (tr) => { const q = with_(tr); const a = foe(q, 'charger', 380, 300, 1e6), b = foe(q, 'charger', 460, 300, 1e6); a.sp = b.sp = 0; q.stakes = [{ x: 520, y: 300, life: 300, dmg: 2, reach: 210 }]; a.qt = b.qt = q.t + 999; const h = a.hp + b.hp; hold(q, 0); q.p.x = 300; q.p.y = 300; q.stakes[0].reach = 100; S.step(q, {}); return h - a.hp - b.hp; };
    ok(sn(null) === 0 && sn('snap') > 0, 'SNAP: a line that snaps cuts all along it (' + sn('snap').toFixed(1) + '), even what it cut a moment ago'); }
  // VORTEX: a landed shell draws the crowd in for VORTEX_T ticks, then bursts
  { const q = with_(null); const e = foe(q, 'charger', 560, 300, 1e6); e.sp = 0; q.shells = [{ x0: 0, y0: 0, x: 500, y: 300, t: 1, max: 1, dmg: 10, rad: 55, k: 'vortex' }]; q.events = [];
    S.step(q, {}); ok(q.vort.length === 1 && q.events.some(v => v.type === 'vortex') && !q.events.some(v => v.type === 'blast'), 'VORTEX: the shell lands and draws in; no blast yet');
    hold(q, C.VORTEX_T - 2); ok(e.x < 545, 'VORTEX: what is near is drawn toward it (' + e.x.toFixed(0) + ')'); let burst = 0; for (let i = 0; i < 3; i++) { hold(q, 1); burst += q.events.filter(v => v.type === 'blast' && v.src === 'vortex').length; }
    ok(q.vort.length === 0 && burst === 1, 'VORTEX: then it bursts, once');
    const b = with_(null); const boss = foe(b, 'charger', 560, 300, 1e6); boss.kind = 'boss'; boss.sp = 0; b.vort = [{ x: 500, y: 300, t: 20, rad: 55, dmg: 0 }]; hold(b, 10); ok(boss.x === 560, 'VORTEX: it does not move the boss'); }
  // CRATER: a blast leaves thorns, CRATER_N at most, in the blast's family; BRAMBLE's cap counts its own only
  { const q = with_(null); q.items.crater = 1; S.derive(q); q.thorns = []; for (let i = 0; i < 10; i++) S.blast(q, 100 + 60 * i, 500, 50, 10, false, 'mortar');
    ok(q.thorns.length === C.CRATER_N && q.thorns.every(t => t.cr), 'CRATER: blasts leave thorns, ' + C.CRATER_N + ' at most'); S.blast(q, 100, 100, 50, 10, true, 'burst'); ok(q.thorns.length === C.CRATER_N, 'CRATER: a small burst leaves none');
    const e = foe(q, 'charger', 640, 500, 1e6); e.sp = 0; const h = e.hp; hold(q, C.THORN_T + 1); ok(e.hp < h && q.stats.dmg.crater > 0, 'CRATER: the thorns cut, counted as CRATER\'s');
    const r = with_(null); const e0 = foe(r, 'charger', 400, 500, 1e6), base = (S.blast(r, 400, 500, 50, 10, false, 'mortar'), e0.max - e0.hp); const c = with_(null); c.items.crater = 1; S.derive(c); const e1 = foe(c, 'charger', 400, 500, 1e6); S.blast(c, 400, 500, 50, 10, false, 'mortar');
    ok(Math.abs((e1.max - e1.hp) / base - 0.85) < 1e-9, 'CRATER: -15% blast damage'); }
  // SPILLWAY: a shard that fades goes off as a small blast (SPILL_N a tick at most)
  { const q = with_(null); q.items.spill = 1; S.derive(q); const e = foe(q, 'charger', 600, 400, 1e6); e.sp = 0; q.shards = []; for (let i = 0; i < 12; i++) q.shards.push({ x: 600, y: 400, vx: 0, vy: 0, life: 1, max: 100, pull: false });
    q.events = []; const h = e.hp; S.step(q, {}); const bl = q.events.filter(v => v.type === 'blast' && v.src === 'spill').length;
    ok(bl === C.SPILL_N && e.hp < h, 'SPILLWAY: faded shards go off as small blasts, ' + C.SPILL_N + ' a tick at most (' + bl + ')');
    ok(Math.abs(q.d.pick / with_(null).d.pick - 0.9) < 1e-9, 'SPILLWAY: -10% pickup reach'); }
  // PERIMETER: what touches a turret is thrown back and stung, once every PERIM_CD ticks; a SAPPER's shield takes it
  { const q = with_(null); q.items.perimeter = 1; S.derive(q); q.posts = [{ x: 600, y: 400, cd: 1e6, dmg: 0, range: 1, fix: false, sow: 1e6 }]; const e = foe(q, 'charger', 610, 400, 1e6); e.sp = 0; const h = e.hp; q.events = []; S.step(q, {});
    ok(e.hp < h && e.kx > 1 && q.events.some(v => v.type === 'sting'), 'PERIMETER: a body touching a turret is thrown back and stung'); const h2 = e.hp; e.x = 610; e.kx = 0; S.step(q, {}); ok(e.hp === h2, 'PERIMETER: not again within ' + C.PERIM_CD + ' ticks');
    const sa = foe(q, 'sapper', 590, 400, 1e6); sa.sp = 0; const hs = sa.hp; S.step(q, {}); ok(sa.hp === hs && Math.abs(sa.kx) < 1e-9, 'PERIMETER: a SAPPER is neither hurt nor thrown (its shield)'); }
  // BENCHMARK: standing still BENCH_T ticks leaves a turret, one every BENCH_CD; BENCH_N stand
  { const q = with_('benchmark'); foe(q, 'charger', 900, 600, 1e6).sp = 0; q.posts = []; q.p.still = 0; for (let i = 0; i < C.BENCH_T - 2; i++) S.step(q, {});
    ok(q.posts.length === 0, 'BENCHMARK: not before ' + C.BENCH_T + ' ticks still'); S.step(q, {}); S.step(q, {}); S.step(q, {}); ok(q.posts.length === 1 && q.posts[0].fix === 2, 'BENCHMARK: then a turret where the ship stands');
    for (let i = 0; i < C.BENCH_CD * 5; i++) S.step(q, {}); ok(q.posts.filter(p => p.fix === 2).length === C.BENCH_N, 'BENCHMARK: ' + C.BENCH_N + ' stand');
    ok(S.TRAITS.benchmark.part === 'field', 'BENCHMARK counts as a FIELD part'); }
  // DETONATE: a replaced turret goes off; turrets fire 20% slower
  { const q = with_('detonate'); q.weapons = gun('post', 1); S.derive(q); foe(q, 'charger', 900, 600, 1e6).sp = 0; q.posts = []; q.events = []; let n = 0;
    for (let i = 0; i < 2000; i++) { q.p.x = 200 + (i % 300); q.p.y = 300; S.step(q, {}); n += q.events.filter(v => v.type === 'blast' && v.src === 'detonate').length; }
    ok(n >= 2, 'DETONATE: a turret replaced by a newer one goes off (' + n + ' in 2000 ticks)'); ok(S.TRAITS.detonate.part === 'blast', 'DETONATE counts as a BLAST part'); }
  // UNDERTOW: what a blast does not kill is drawn toward its centre; -15% blast damage
  { const q = with_('undertow'); const e = foe(q, 'charger', 600, 400, 1e6); S.blast(q, 560, 400, 60, 10, false, 'mortar'); ok(e.kx < -0.5 && Math.abs((e.max - e.hp) - 8.5) < 1e-9, 'UNDERTOW: a survivor is drawn in (' + e.kx.toFixed(2) + '), the blast 15% softer'); }
  // GOAD: the swarm 15% faster, +35% damage
  { const a = with_(null), b = with_('goad'); a.warns.push({ x: 600, y: 300, kind: 'chaser', t: 1 }); b.warns.push({ x: 600, y: 300, kind: 'chaser', t: 1 }); S.step(a, {}); S.step(b, {});
    ok(Math.abs(b.enemies[0].sp / a.enemies[0].sp - C.GOAD_SP) < 1e-9 && Math.abs(b.d.dmg / a.d.dmg - 1.35) < 1e-9, 'GOAD: the swarm ' + C.GOAD_SP + 'x as fast, +35% damage'); }
  ok(['tether', 'eddy', 'surveyor', 'petard', 'whip', 'goad'].every(id => S.SHIPS.some(s => s.id === id)), 'milestone 4: six ships');
}
// session 14: the mending traits' cards state their own caps (they were swapped on 24-m2)
ok(S.TRAITS.graze.text.includes(S.C.GRAZE_WAVE + ' A WAVE') && S.TRAITS.norepair.text.includes(S.C.MEND_WAVE + ' A WAVE'), 'GRAZE and NO DOCK cards name their caps');
// milestone 5, S11-4: the PHALANX, a column of shields with one gap that marches from wall to wall
{ const st = run(); quiet(st); st.p.inv = 1e9; S.startWave(st, 17); st.p.x = 480; st.p.y = 320;
  const col = st.spawns.filter(q => q.kind === 'phalanx'); const t0 = col.length ? col[0].t : -1, first = col.filter(q => q.t === t0);
  const ys = first.map(q => q.y).sort((a, b) => a - b), gaps = ys.slice(1).map((y, i) => y - ys[i]), step = Math.min(...gaps);
  ok(first.length === 16 && new Set(first.map(q => q.x)).size === 1 && gaps.filter(g => g > step * 1.5).length === 1 && Math.max(...gaps) > 3.5 * step, 'PHALANX: a column of 16 at one wall, evenly spaced, with one gap of four spacings (' + Math.round(Math.max(...gaps)) + ' px)');
  ok(S.WAVE_DEFS.findIndex(d => d.slice(1).some(g => g[0] === 'phalanx')) === 14 && S.WAVE_DEFS0.findIndex(d => d.slice(1).some(g => g[0] === 'phalanx')) === 16, 'PHALANX: first met in wave 15 (Z7; 17 before)');
  const q = run(); quiet(q); q.p.inv = 1e9; q.wave = 17; q.p.x = 60; q.p.y = 320; q.warns.push({ x: 24, y: 100, kind: 'phalanx', t: 3 }); S.step(q, {}); ok(q.warns[0].x === S.C.W - 24, 'PHALANX: a column that would appear within ' + S.C.CLEAR + ' of the ship appears at the other wall');
  const r = run(); quiet(r); r.p.inv = 1e9; r.wave = 17; r.p.x = 480; r.p.y = 600; r.warns.push({ x: 24, y: 100, kind: 'phalanx', t: 1 }); S.step(r, {}); const e = r.enemies.find(o => o.kind === 'phalanx');
  const coins = r.money, x0 = e.x; for (let i = 0; i < 60; i++) { r.p.x = 480; r.p.y = 600; S.step(r, {}); } ok(e.x > x0 + 30 && Math.abs(e.y - 100) < 2, 'PHALANX: it marches straight across, holding its lane (' + Math.round(e.x - x0) + ' px in 1 s)');
  e.x = S.C.W - 30; for (let i = 0; i < 40 && !e.dead; i++) { r.p.x = 480; r.p.y = 600; S.step(r, {}); } ok(e.dead && r.shards.length === 0 && r.money === coins, 'PHALANX: it leaves at the far wall, unpaid');
}
// milestone 5: FLARE, DRAGNET, LONG SHOT, QUICKSILVER, KINDLING, and the six ships' traits
{ const with_ = (tr) => { const q = quiet(run()); q.weapons = []; q.traits = tr ? [tr] : []; S.derive(q); q.p.inv = 1e6; q.p.x = 300; q.p.y = 300; return q; };
  // FLARE: through everything, a burst where its range ends (s18: aimed at the body nearest that distance)
  { const q = with_(null); q.events = []; q.bullets = [{ x: 300, y: 300, vx: 9, vy: 0, dmg: 1, life: 3, max: 30, close: 0, ft: 0, pierce: 99, bounce: 0, split: 0, last: 0, k: 'flare', flare: 46 }];
    const e = foe(q, 'charger', 345, 300, 1e6); e.sp = 0; q.bullets[0].life = 3; let seen = false; for (let i = 0; i < 4; i++) { q.events = []; S.step(q, {}); seen = seen || q.events.some(v => v.type === 'blast' && v.src === 'flare'); }
    ok(seen && q.bullets.length === 0, 'FLARE: the bolt bursts when its life ends'); }
  // s18: aimed at the body nearest the distance where it bursts (one near, one at that distance: the burst on the far one)
  { const q = with_(null); const a = foe(q, 'charger', 300, 380, 1e6); q.weapons = gun('flare'); q.weapons[0].cd = 1e9; S.derive(q); const R = Math.ceil(S.WEAPONS.flare.range * q.d.range * 1.1 / (S.WEAPONS.flare.sp * q.d.bspeed)) * S.WEAPONS.flare.sp * q.d.bspeed;
    const b = foe(q, 'charger', 300 + R, 300, 1e6); a.sp = b.sp = 0; a.x = 300; a.y = 380; q.bullets = []; q.weapons[0].cd = 0; let at = null;
    for (let i = 0; i < 60 && !at; i++) { q.p.x = 300; q.p.y = 300; q.events = []; S.step(q, {}); const v = q.events.find(v => v.type === 'blast' && v.src === 'flare'); if (v) at = v; }
    ok(at && Math.hypot(at.x - b.x, at.y - b.y) < 20, 'FLARE (s18): aimed at the body nearest where it bursts, not the nearest (' + (at ? Math.round(at.x) + ',' + Math.round(at.y) : 'none') + ' against ' + Math.round(b.x) + ',' + Math.round(b.y) + ')'); }
  { const q = with_(null); q.weapons = gun('flare'); S.derive(q); const a = foe(q, 'charger', 360, 300, 1e6), b = foe(q, 'charger', 420, 300, 1e6); a.sp = b.sp = 0; const ha = a.hp, hb = b.hp; q.weapons[0].cd = 0;
    for (let i = 0; i < 20; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); } ok(a.hp < ha && b.hp < hb, 'FLARE: one bolt goes through everything on its line'); }
  // DRAGNET: shards crossed go to the ship; +25% a shard, three at most (x2)
  { const q = with_(null); q.shards = []; for (let i = 0; i < 8; i++) q.shards.push({ x: 330 + i * 8, y: 300, vx: 0, vy: 0, life: 500, max: 500, pull: false });
    q.bullets = [{ x: 310, y: 300, vx: 10, vy: 0, dmg: 1, life: 30, max: 30, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'dragnet', net: 1 }]; const b = q.bullets[0];
    for (let i = 0; i < 6; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); }
    ok(q.shards.every(sh => sh.pull || sh.life <= 0) || q.stats.got >= 8, 'DRAGNET: the shards a bolt crosses fly to the ship');
    ok(Math.abs(b.dmg - Math.pow(1.25, S.C.NET_N)) < 1e-9, 'DRAGNET: +25% a shard, ' + S.C.NET_N + ' at most (' + b.dmg.toFixed(3) + ')'); }
  { const q = with_('trawl'); q.shards = [{ x: 360, y: 300, vx: 0, vy: 0, life: 500, max: 500, pull: false }]; q.bullets = [{ x: 330, y: 300, vx: 10, vy: 0, dmg: 1, life: 30, max: 30, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }];
    const p0 = with_(null).d.pick; for (let i = 0; i < 5; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); } ok((q.shards.length === 0 || q.shards[0].pull) && Math.abs(q.d.pick / p0 - 0.75) < 1e-9, 'TRAWL: every bullet brings in the shards it crosses; pickup reach -25%'); }
  // LONG SHOT: a bullet hits harder the farther it has flown
  { const hit = (it, life) => { const q = with_(null); if (it) q.items.longshot = 1; S.derive(q); const e = foe(q, 'charger', 330, 300, 1e6); e.sp = 0; q.bullets = [{ x: 318, y: 300, vx: 10, vy: 0, dmg: 1, life, max: 30, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }]; const h = e.hp; q.p.x = 100; S.step(q, {}); return h - e.hp; };
    ok(hit(true, 3) > hit(true, 29) * 1.4 && Math.abs(hit(false, 3) - hit(false, 29)) < 1e-9 && hit(true, 3) <= hit(false, 3) * 1.6 + 1e-9, 'LONG SHOT: a bullet near the end of its flight hits harder, +60% at most'); }
  // QUICKSILVER: speed from this wave's shards, capped
  { const q = with_(null); q.items.quick = 1; q.got0 = 0; q.stats.got = 0; S.derive(q); const s0 = q.d.speed; q.stats.got = 30; S.derive(q); const s1 = q.d.speed; q.stats.got = 1000; S.derive(q);
    ok(Math.abs(s1 / s0 - 1.12) < 1e-9 && Math.abs(q.d.speed / s0 - 1.32) < 1e-9, 'QUICKSILVER: +4% speed a 10 shards this wave, +32% at most'); }
  // KINDLING: wider in overdrive, smaller out of it
  { const r = (od) => { const q = with_(null); q.items.kindle = 1; q.od = od; q.events = []; S.blast(q, 500, 300, 100, 1, false, 'mortar'); return q.events.find(v => v.type === 'blast').r; };
    ok(Math.abs(r(true) - 135) < 1e-9 && Math.abs(r(false) - 85) < 1e-9, 'KINDLING: blasts 35% wider in overdrive, 15% smaller out of it'); }
  // KEEPAWAY, FEINT
  { const hit = (tr, ex, mx) => { const q = with_(tr); const e = foe(q, 'charger', ex, 300, 1e6); q.p.mx = mx || 0; q.p.my = 0; const h = e.hp; S.damage(q, e, 1, e.x, e.y, 'pulse'); return h - e.hp; };
    ok(Math.abs(hit('keepaway', 560) / hit(null, 560) - 1.4) < 1e-9 && Math.abs(hit('keepaway', 360) / hit(null, 360) - 0.8) < 1e-9, 'KEEPAWAY: +40% past 200 from the ship, -20% within 100');
    ok(Math.abs(hit('feint', 400, 3) / hit(null, 400, 3) - 1.5) < 1e-9 && Math.abs(hit('feint', 400, -3) / hit(null, 400, -3) - 0.75) < 1e-9 && hit('feint', 400, 0) === hit(null, 400, 0), 'FEINT: +50% to what the ship flies toward, -25% to what it flies away from, nothing standing'); }
  // ROOTED: guns faster standing still, slower moving
  { const shots = (tr, move) => { const q = with_(tr); q.weapons = gun('pulse'); S.derive(q); const e = foe(q, 'charger', 500, 300, 1e6); e.sp = 0; let n = 0; for (let i = 0; i < 240; i++) { q.events = []; S.step(q, move ? { x: i % 40 < 20 ? 1 : -1 } : {}); n += q.events.filter(v => v.type === 'fire').length; } return n; };
    ok(shots('rooted', false) > shots(null, false) * 1.35 && shots('rooted', true) < shots(null, true), 'ROOTED: guns fire faster standing still, slower moving'); }
  // POINT CHARGE: a close kill bursts, a far one does not
  { const q = with_('pointcharge'); const a = foe(q, 'charger', 360, 300, 1), b = foe(q, 'charger', 380, 300, 1e6); a.sp = b.sp = 0; const hb = b.hp; S.damage(q, a, 5, a.x, a.y, 'pulse'); S.step(q, {}); ok(b.hp < hb, 'POINT CHARGE: a kill within 110 of the ship bursts');
    const f = with_('pointcharge'); const c = foe(f, 'charger', 600, 300, 1), d2 = foe(f, 'charger', 620, 300, 1e6); c.sp = d2.sp = 0; const hd = d2.hp; S.damage(f, c, 5, c.x, c.y, 'pulse'); S.step(f, {}); ok(d2.hp === hd, 'POINT CHARGE: a kill farther off does not'); }
  // CATCH: a shard a bolt brings in adds 2 to the multiplier
  { const m = (tr) => { const q = with_(tr); q.mult = 5; q.shards = [{ x: 300, y: 300, vx: 0, vy: 0, life: 50, max: 50, pull: true, net: 1 }]; S.step(q, {}); return q.mult; };
    ok(Math.abs(m('catch') - m(null) - C.CATCH_ADD) < 0.01, 'CATCH: a shard a bolt brought in adds 1 + CATCH_ADD to the multiplier, not 1'); }
  // PHALANX: its face stops bullets; from behind they hit
  { const q = with_(null); q.wave = 17; const e = foe(q, 'phalanx', 400, 300, 1e6); e.dir = -1; e.lane = 300; e.fx = -1; e.fy = 0; e.sp = 0;
    const shoot = (x0, vx) => { const h = e.hp; q.events = []; q.bullets = [{ x: x0, y: 300, vx, vy: 0, dmg: 1, life: 30, max: 30, close: 0, ft: 0, pierce: 0, bounce: 0, split: 0, last: 0, k: 'pulse' }]; for (let i = 0; i < 6; i++) { e.x = 400; e.y = 300; e.fx = -1; S.step(q, {}); } return h - e.hp; };
    ok(shoot(360, 10) === 0 && shoot(440, -10) > 0, 'PHALANX: a bullet at its face is stopped; one from behind hits'); }
  { const q = with_(null); q.wave = 17; const e = foe(q, 'phalanx', 400, 300, 1e6); e.dir = 1; e.lane = 300; e.sp = 0; const c = foe(q, 'chaser', 404, 306, 1e6); c.sp = 0; const x0 = e.x;
    for (let i = 0; i < 5; i++) { q.p.x = 100; q.p.y = 100; S.step(q, {}); } ok(Math.abs(e.y - 300) < 1e-9 && Math.abs(e.x - x0) < 1e-9 && Math.hypot(c.x - e.x, c.y - e.y) > Math.hypot(4, 6), 'PHALANX: a body against a shield is pushed off it; the shield holds its line'); }
  ok(['halo', 'seine', 'fencer', 'trawler', 'plinth', 'claymore'].every(id => S.SHIPS.some(s => s.id === id)) && S.SHIPS.findIndex(s => s.id === 'goad') === 29, 'milestone 5: six ships, after GOAD');
}
// milestone 6: PALISADE, CAIRN, six items, six ships' traits, the URCHIN
{ const with_ = (tr) => { const q = quiet(run()); q.weapons = []; q.traits = tr ? [tr] : []; S.derive(q); q.p.inv = 1e6; q.p.x = 300; q.p.y = 300; return q; };
  const loose = (x, y, life) => ({ x, y, vx: 0, vy: 0, life: life || 200, max: life || 200, pull: false });
  // PALISADE: laid only on the move, across the wake; a body running into it is held on its side and cut; a cap by tier
  { const q = with_(null); q.weapons = gun('palisade'); S.derive(q); foe(q, 'charger', 800, 500, 1e6).sp = 0; q.weapons[0].cd = 0;
    for (let i = 0; i < 5; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); } const still = q.fences.length;
    for (let i = 0; i < 400; i++) S.step(q, { x: i % 160 < 80 ? 1 : -1 });
    ok(still === 0 && q.fences.length === S.WEAPONS.palisade.count[1], 'PALISADE: none laid standing still; on the move, count[tier] walls stand (' + q.fences.length + ')'); }
  { const q = with_(null); q.fences = [{ x0: 400, y0: 250, x1: 400, y1: 350, life: 300, dmg: 2 }]; const c = foe(q, 'chaser', 380, 300, 1e6); c.sp = 2.8; q.p.x = 600; q.p.y = 300; const h = c.hp;
    for (let i = 0; i < 40; i++) { q.p.x = 600; S.step(q, {}); } ok(c.x < 400 && c.hp < h, 'PALISADE: a chaser running at the ship through a wall is held on its side and cut'); }
  // CAIRN: draws in a loose shard, holds it unfading, fires faster for it; the ship flying by takes them; a bound of CAIRN_MAX
  { const q = with_(null); q.posts = [{ x: 500, y: 300, cd: 1e9, dmg: 0, range: 1, fix: 'c', sow: 1e9, id: 9999, held: 0 }]; q.shards = [loose(560, 300, 30)]; foe(q, 'charger', 900, 600, 1e6).sp = 0;
    for (let i = 0; i < 60; i++) { q.p.x = 100; q.p.y = 100; S.step(q, {}); } const s0 = q.shards[0];
    const l0 = s0 && s0.life; for (let i = 0; i < 60; i++) { q.p.x = 100; q.p.y = 100; S.step(q, {}); }
    ok(s0 && s0.hold === 9999 && s0.life === l0 && l0 > 0 && q.posts[0].held === 1, 'CAIRN: a loose shard near it is drawn in and held, and does not fade');
    for (let i = 0; i < 30; i++) { q.p.x = 520; q.p.y = 300; S.step(q, {}); } ok(q.stats.cairnGot === 1, 'CAIRN: the ship flying by takes what it holds'); }
  { const q = with_(null); q.posts = [{ x: 500, y: 300, cd: 1e9, dmg: 0, range: 1, fix: 'c', sow: 1e9, id: 9999, held: 0 }]; q.shards = []; for (let i = 0; i < 80; i++) q.shards.push(loose(500 + (i % 9) * 6 - 24, 300 + Math.floor(i / 9) * 6 - 24, 400)); foe(q, 'charger', 900, 600, 1e6).sp = 0;
    for (let i = 0; i < 40; i++) { q.p.x = 100; q.p.y = 100; S.step(q, {}); } ok(q.shards.filter(x => x.hold).length === S.C.CAIRN_MAX, 'CAIRN: holds ' + S.C.CAIRN_MAX + ' at most (' + q.shards.filter(x => x.hold).length + ')'); }
  { const shots = (held) => { const q = with_(null); const e = foe(q, 'charger', 560, 300, 1e6); e.sp = 0; q.posts = [{ x: 500, y: 300, cd: 0, dmg: 0.001, range: 240, fix: 'c', sow: 1e9, id: 9999, held: 0 }]; q.shards = []; for (let i = 0; i < held; i++) q.shards.push(Object.assign(loose(500, 300, 400), { hold: 9999, ox: 0, oy: 0 })); let n = 0; for (let i = 0; i < 120; i++) { q.p.x = 100; q.p.y = 100; S.step(q, {}); } return q.stats.postShots; };
    ok(shots(20) >= shots(0) * 2.6 && shots(40) <= shots(20) * 1.05, 'CAIRN: fires faster for what it holds, x3 at 20 and no more (' + shots(0) + ' / ' + shots(20) + ' / ' + shots(40) + ')'); }
  // TENDER, OVERWATCH, GROUNDWORK, SALVAGE
  { const q = with_(null); q.items.tender = 1; S.derive(q); q.posts = [{ x: 600, y: 300, cd: 1e9, dmg: 0, range: 1, fix: false, sow: 1e9 }]; foe(q, 'charger', 900, 600, 1e6).sp = 0;
    for (let i = 0; i < 1000; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); } const d = Math.hypot(q.posts[0].x - 300, q.posts[0].y - 300); ok(Math.abs(d - S.C.TEND_NEAR) < 1, 'TENDER: a turret creeps after the ship and stops ' + S.C.TEND_NEAR + ' from it (' + d.toFixed(1) + ')'); }
  { const aim = (it) => { const q = with_(null); if (it) { q.items.overwatch = 1; S.derive(q); } const a = foe(q, 'charger', 520, 300, 1e6), b = foe(q, 'charger', 380, 300, 1e6); a.sp = b.sp = 0; q.posts = [{ x: 560, y: 300, cd: 0, dmg: 0, range: 260, fix: false, sow: 1e9 }]; q.bullets = []; q.p.x = 300; S.step(q, {}); const bl = q.bullets.find(x => x.k === 'post'); return bl ? Math.sign(bl.vx) : 0; };
    ok(aim(false) === -1 && aim(true) === -1 && (() => { const q = with_(null); q.items.overwatch = 1; S.derive(q); const near = foe(q, 'charger', 600, 300, 1e6), mid = foe(q, 'charger', 420, 300, 1e6); near.sp = mid.sp = 0; q.posts = [{ x: 560, y: 300, cd: 0, dmg: 0, range: 260, fix: false, sow: 1e9 }]; q.bullets = []; S.step(q, {}); const bl = q.bullets.find(x => x.k === 'post'); return bl && bl.vx < 0; })() && (() => { const q = with_(null); const near = foe(q, 'charger', 600, 300, 1e6), mid = foe(q, 'charger', 420, 300, 1e6); near.sp = mid.sp = 0; q.posts = [{ x: 560, y: 300, cd: 0, dmg: 0, range: 260, fix: false, sow: 1e9 }]; q.bullets = []; S.step(q, {}); const bl = q.bullets.find(x => x.k === 'post'); return bl && bl.vx > 0; })(), 'OVERWATCH: a turret shoots what is nearest the ship, not what is nearest itself'); }
  { const shots = (it, ticks) => { const q = with_(null); if (it) { q.items.groundwork = 1; S.derive(q); } const e = foe(q, 'charger', 600, 300, 1e6); e.sp = 0; q.posts = [{ x: 560, y: 300, cd: 0, dmg: 0, range: 260, fix: false, sow: 1e9 }]; for (let i = 0; i < ticks; i++) S.step(q, {}); return q.stats.postShots; };
    const late = (it) => shots(it, 720) - shots(it, 360);
    ok(Math.abs(late(true) / late(false) - 1.6) < 0.1 && shots(true, 30) <= shots(false, 30) + 1, 'GROUNDWORK: a turret fires faster the longer it stands, +60% after 6 s (' + late(false) + ' / ' + late(true) + ')');
    const q = with_(null); q.items.groundwork = 1; S.derive(q); q.mines = []; S.layMine(q, 500, 300, 10); ok(Math.abs(q.mines[0].dmg - 8) < 1e-9, 'GROUNDWORK: mines 20% weaker'); }
  { const q = with_(null); q.items.salvage = 1; S.derive(q); foe(q, 'charger', 900, 600, 1e6).sp = 0; q.weapons = gun('post'); q.posts = [{ x: 500, y: 300, cd: 1e9, dmg: 0, range: 1, fix: false, sow: 1e9 }]; q.shards = []; S.step(q, {});
    ok(q.posts.length === 1 && q.shards.length === S.C.SALVAGE_N, 'SALVAGE: a turret replaced drops ' + S.C.SALVAGE_N + ' shards'); }
  // CROWBAR, QUICK HANDS
  { const hit = (it, kind) => { const q = with_(null); if (it) q.items.crowbar = 1; const e = foe(q, kind, 500, 300, 1e6); const h = e.hp; S.damage(q, e, 1, e.x, e.y, 'mortar'); return h - e.hp; };
    ok(Math.abs(hit(true, 'bulwark') / hit(false, 'bulwark') - 1.8) < 1e-9 && Math.abs(hit(true, 'phalanx') / hit(false, 'phalanx') - 1.8) < 1e-9 && Math.abs(hit(true, 'charger') / hit(false, 'charger') - 0.9) < 1e-9, 'CROWBAR: +80% to the shielded kinds, -10% to the rest'); }
  { const m = (it, age) => { const q = with_(null); if (it) { q.items.hands = 1; S.derive(q); } q.mult = 5; q.shards = [{ x: 300, y: 300, vx: 0, vy: 0, life: 200 - age, max: 200, pull: true }]; S.step(q, {}); return q.mult; };
    ok(m(true, 10) - m(false, 10) > 1.99 && m(true, 10) - m(false, 10) < 2.01 && Math.abs(m(true, 100) - m(false, 100)) < 1e-9, 'QUICK HANDS: a shard taken within 1 s of its drop adds 2 more; an older one does not'); }
  // MUSTER: on the move a turret every 3 s, each gone after 5 s; none standing still
  { const q = with_('muster'); foe(q, 'charger', 900, 600, 1e6).sp = 0; for (let i = 0; i < 400; i++) S.step(q, {}); const still = q.posts.length;
    let most = 0; for (let i = 0; i < 1200; i++) { S.step(q, { x: i % 200 < 100 ? 1 : -1 }); most = Math.max(most, q.posts.length); }
    ok(still === 0 && most === 2 && q.posts.every(p => p.ttl > 0 && p.fix === 3), 'MUSTER: none standing still; on the move one every 3 s, each standing 5 s (at most ' + most + ')'); }
  // MORTISE: what a wall holds back takes 60% more for a second
  { const hit = (tr, pin) => { const q = with_(tr); const e = foe(q, 'charger', 500, 300, 1e6); if (pin) e.pin = q.t + 30; const h = e.hp; S.damage(q, e, 1, e.x, e.y, 'pulse'); return h - e.hp; };
    ok(Math.abs(hit('mortise', true) / hit(null, true) - 1.6) < 1e-9 && hit('mortise', false) === hit(null, false), 'MORTISE: a body held by a wall takes 60% more; one not held, the same'); }
  // FOOTHOLD: a blast that kills 4 raises a turret; one every FOOT_CD; FOOT_N stand
  { const q = with_('foothold'); q.posts = []; const kill4 = (x) => { for (let i = 0; i < 4; i++) foe(q, 'chaser', x + i * 3, 300, 1); S.blast(q, x, 300, 40, 99, false, 'mortar'); };
    kill4(500); const one = q.posts.length; kill4(560); const cd = q.posts.length; for (let k = 0; k < 6; k++) { q.t += S.C.FOOT_CD; kill4(400 + k * 30); }
    const three = (() => { const r = with_('foothold'); r.posts = []; for (let i = 0; i < 3; i++) foe(r, 'chaser', 500 + i * 3, 300, 1); S.blast(r, 500, 300, 40, 99, false, 'mortar'); return r.posts.length; })();
    ok(one === 1 && cd === 1 && q.posts.length === S.C.FOOT_N && three === 0, 'FOOTHOLD: a blast killing 4 raises a turret, three do not; one every ' + S.C.FOOT_CD + ' ticks; ' + S.C.FOOT_N + ' stand'); }
  // VAULT: a shard taken from a cairn adds 2 more
  { const m = (tr) => { const q = with_(tr); q.mult = 5; q.shards = [{ x: 300, y: 300, vx: 0, vy: 0, life: 50, max: 200, pull: true, cairn: 1 }]; S.step(q, {}); return q.mult; };
    ok(Math.abs(m('vault') - m(null) - C.VAULT_ADD) < 0.01, 'VAULT: a shard from a cairn adds VAULT_ADD more to the multiplier'); }
  // UNDERFOOT: within 110 of the ship enemies are 25% slower
  { const pace = (tr, dx) => { const q = with_(tr); const e = foe(q, 'charger', 300 + dx, 300, 1e6); e.sp = 1; e.mode = 0; e.mt = 0; const x0 = e.x; q.p.x = 300; S.step(q, {}); return Math.abs(e.x - x0); };
    const c = (() => { const q = with_('underfoot'); const e = foe(q, 'chaser', 380, 300, 1e6); e.sp = 2; const x0 = e.x; S.step(q, {}); return Math.abs(e.x - x0); })(), f = (() => { const q = with_('underfoot'); const e = foe(q, 'chaser', 600, 300, 1e6); e.sp = 2; const x0 = e.x; S.step(q, {}); return Math.abs(e.x - x0); })();
    ok(Math.abs(c / f - 0.75) < 1e-6, 'UNDERFOOT: a chaser within 110 of the ship moves at 75% (' + (c / f).toFixed(3) + ')'); }
  // BACKDRAFT: blasts near the ship wider, far ones smaller
  { const r = (x) => { const q = with_('backdraft'); q.events = []; S.blast(q, x, 300, 100, 1, false, 'mortar'); return q.events.find(v => v.type === 'blast').r; };
    ok(Math.abs(r(400) - 140) < 1e-9 && Math.abs(r(500) - 100) < 1e-9 && Math.abs(r(700) - 80) < 1e-9, 'BACKDRAFT: blasts within 150 of the ship 40% wider, beyond 300 20% smaller'); }
  // URCHIN (as before Z5, st.off.oldSpines): killed, its spines go straight out and are gone after a short flight; a ship beside it is hit, one far off is not
  { const spin = (dist, old) => { const q = with_(null); q.off.oldSpines = !!old; q.p.inv = 0; q.wave = 16; const e = foe(q, 'urchin', 300 + dist, 300, 1); e.rot = 0; const hp = q.p.hp; S.damage(q, e, 5, e.x, e.y, 'pulse'); const n = q.enemies.filter(x => x.dart && !x.dead).length; let far = 0; for (let i = 0; i < S.UR.fly + 2; i++) { q.p.x = 300; q.p.y = 300; S.step(q, {}); for (const x of q.enemies) if (x.dart) far = Math.max(far, Math.hypot(x.x - e.x, x.y - e.y)); } return { n, left: q.enemies.filter(x => x.dart).length, far, hurt: hp - q.p.hp, lie: (q.spikes || []).length, q, e }; };
    const near = spin(40, true), away = spin(300, true);
    ok(near.n === S.UR.n && away.left === 0 && away.far < 175 && away.far > 120, 'URCHIN (old spines): ' + S.UR.n + ' spines, flying about ' + Math.round(away.far) + ' units and gone');
    ok(near.hurt > 0 && away.hurt === 0, 'URCHIN (old spines): killed beside the ship its spines hit it; killed 300 off they do not'); }
  // (Z5) killed, an URCHIN throws UR.traps traps (no spines) that land about UR.dist out along its spine directions; armed, a touch hurts and takes one; they go off; SAPPERs' traps are not pushed out by them
  { const q = with_(null); q.p.inv = 0; q.wave = 16; q.p.x = 300; q.p.y = 300; const e = foe(q, 'urchin', 600, 300, 1); e.rot = 0; const ex = e.x, ey = e.y; S.damage(q, e, 5, e.x, e.y, 'pulse');
    const darts = q.enemies.filter(x => x.dart && !x.dead).length, mine = q.traps.filter(t => t.u);
    ok(darts === 0 && mine.length === S.UR.traps, 'Z5: ' + mine.length + ' traps thrown, no spines (' + darts + ')');
    q.p.x = 60; q.p.y = 60; steps(q, S.SA.fly + S.SA.arm + 1); const d = q.traps.filter(t => t.u).map(t => Math.hypot(t.x - ex, t.y - ey));
    ok(d.length === S.UR.traps && d.every(v => Math.abs(v - S.UR.dist) < 2) && q.traps.filter(t => t.u).every(t => t.fly === 0 && t.arm === 0), 'Z5: they land ' + d.map(Math.round) + ' out and arm');
    const t0 = q.traps.find(t => t.u), hp = q.p.hp; q.p.x = t0.x; q.p.y = t0.y; S.step(q, {}); ok(q.p.hp === hp - 1 && q.traps.filter(t => t.u).length === S.UR.traps - 1 && q.stats.utrapHits === 1, 'Z5: a touch hurts and takes the trap');
    q.p.x = 60; q.p.y = 60; q.p.inv = 1e6; steps(q, S.SA.life + 2); ok(q.traps.filter(t => t.u).length === 0, 'Z5: the rest go off in their time'); }
  { const q = with_(null); q.wave = 18; q.traps = []; for (let i = 0; i < S.SA.cap; i++) q.traps.push({ x: 100 + i * 20, y: 100, x0: 0, y0: 0, tx: 0, ty: 0, fly: 0, arm: 0, life: 1e6, by: -1 });
    for (let k = 0; k < 4; k++) { const e = foe(q, 'urchin', 500 + k * 30, 500, 1); S.damage(q, e, 5, e.x, e.y, 'pulse'); }
    ok(q.traps.filter(t => !t.u).length === S.SA.cap && q.traps.filter(t => t.u).length === S.UR.cap, 'Z5: a full field of SAPPER traps stays; the URCHINs\' are held to their own cap: ' + [q.traps.filter(t => !t.u).length, q.traps.filter(t => t.u).length]); }
  // (Z4) a LOOM does not cast a ring whose gap would open into another ring; with that ring moved clear, it casts
  { const cast = (dx, old) => { const q = with_(null); q.off.oldLoom = !!old; q.wave = 17; const e = foe(q, 'loom', 300 + 300, 300, 1e6); e.cast = 1; e.mt = 1; q.p.x = 300; q.p.y = 300;
      q.loops = [{ x: 300 + dx, y: 300, R: 80, t: 0, gx: 0, gy: -1, by: -1 }]; S.step(q, {}); q.p.x = 300; q.p.y = 300; return q.loops.some(r => r.by === e.id); };
    ok(!cast(130) && cast(-130) && cast(130, true), 'Z4: no ring whose gap opens into another ring (the old rule cast it); cast once that ring is clear: ' + [cast(130), cast(-130), cast(130, true)]); }
  { const q = with_(null); q.mult = 5; q.best = 1; q.shards = [{ x: 300, y: 300, vx: 0, vy: 0, life: 50, max: 200, pull: true }]; S.step(q, {}); ok(q.best > 5.5, 'the best multiplier follows the multiplier (untracked from milestone 5 to 6)'); }
  ok(['drover', 'mason', 'brazier', 'bursar', 'mire', 'furnace'].every(id => S.SHIPS.some(s => s.id === id)) && S.SHIPS.findIndex(s => s.id === 'claymore') === 35 && S.SHIPS.length === 42, 'milestone 6: six ships, after CLAYMORE');
}
// milestone 7: four flat items, each a stat and its minus
{ const q = quiet(run()); const base = Object.assign({}, q.d), d = (k, n) => { q.items = {}; q.items[k] = n; S.derive(q); return q.d; };
  const r = (a, b) => Math.abs(a - b) < 1e-9;
  ok(r(d('rifling', 2).bspeed, base.bspeed * 1.6) && r(q.d.dmg, base.dmg * 0.9025), 'RIFLING: +30% bullet speed a copy, -5% damage');
  ok(r(d('grapnel', 1).pick, base.pick * 1.35) && q.d.maxhp === base.maxhp - 1, 'GRAPNEL: +35% pickup reach, -1 max hull');
  ok(r(d('resin', 1).life, base.life * 1.35) && r(q.d.rate, base.rate * 0.92), 'RESIN: shards last 35% longer, -8% fire rate');
  ok(r(d('loader', 1).rate, base.rate * 1.18) && r(q.d.range, base.range * 0.88), 'AUTOLOADER: +18% fire rate, -12% gun range');
  ok(d('grapnel', 2).pick <= S.C.PICK_CAP && (q.items.magnet = 2, S.derive(q), q.d.pick === S.C.PICK_CAP), 'GRAPNEL with MAGNET: pickup reach stays at its cap');
  ok(['rifling', 'grapnel', 'resin', 'loader'].every(k => S.ITEMS[k].tags.length) && S.IKEYS.length === 64, 'milestone 7: 64 items'); }
// milestone 7: RIVER, the third arena, removed (it changed neither the best family nor the best movement; history)
{ ok(S.flow === undefined, 'no current'); }
// milestone 7, C6: wave modifiers, one wave each
// s18: a modifier layout per level, fixed; level 0 is MODS; two at once merge
{ const ok1 = (k) => k.split('+').every(id => S.MOD[id]), L = [0, 1, 2, 3, 4, 5].map(l => S.layoutOf(l));
  ok(L.every(o => Object.keys(o).every(w => !S.C.MINI[w] && +w > 1 && +w < S.C.WAVES - 1 && ok1(o[w]))), 'C6 (s18): every level\'s layout, none on wave 1, a boss wave or the last two');
  const lv = (l, w) => { const q = quiet(run()); q.level = l; return S.modOf(q, w); };
  const LA = (id) => S.C.LV_ORDER.indexOf(id) + 1, M = LA('mods'), D = LA('double');
  ok(lv(0, 4) === 'swarm' && lv(M - 1, 4) === 'swarm' && lv(M, 4) === null && lv(M, 3) === 'stampede' && lv(D, 10) === 'famine+swarm', 'C6 (N1): the wave\'s modifier follows the level');
  const n = (l) => Object.keys(L[l]).length, d = (l) => Object.values(L[l]).filter(k => k.includes('+')).length;
  ok(n(0) === 6 && n(M - 1) === 6 && n(M) === 10 && d(D - 1) === 0 && n(D) === 10 && d(D) === 5 && d(5) === 5 && Object.keys(L[D]).join() === Object.keys(L[M]).join(), 'C6 (N1): the six; ten waves from MORE MODIFIED WAVES; the same ten with five doubled from DOUBLE MODIFIERS');
  const m = S.modFx('swarm+stampede'); ok(Math.abs(m.n - S.MOD.swarm.n * S.MOD.stampede.n) < 1e-9 && m.hp === S.MOD.swarm.hp && m.sp === S.MOD.stampede.sp && m.name === 'SWARM + STAMPEDE' && m.texts.length === 2, 'C6 (s18): two at once multiply (SWARM + STAMPEDE: chasers x' + m.n + ')');
  const f = S.modFx('famine+swarm'); ok(f.fodder === 0 && f.tough === S.MOD.famine.tough && f.n === S.MOD.swarm.n, 'C6 (s18): FAMINE + SWARM, twice the swarm and none of it drops');
  { const q = quiet(run()); q.level = 4; q.off.mod_swarm = true; ok(S.modOf(q, 10) === 'famine' && S.modOf(q, 17) === 'rush', 'C6 (s18): one half of a pair switched off leaves the other'); }
  { const q = quiet(run()); q.level = 4; q.weapons = []; S.startWave(q, 13); const r = quiet(run()); r.level = 4; r.weapons = []; r.off.mods = true; S.startWave(r, 13); ok(Math.abs(q.d.range / r.d.range - S.MOD.fog.range) < 1e-9, 'C6 (s18): FOG + STAMPEDE, the range halved in its wave'); } }
{ const M = S.C.MODS, at = (w, off) => { const q = quiet(run()); q.weapons = []; if (off) q.off.mods = true; S.startWave(q, w); return q; };
  const chasers = (q) => q.spawns.filter(o => o.kind === 'chaser').length, near = (a, b, k) => Math.abs(a / b - k) < 0.04;
  ok(Object.keys(M).every(w => !S.C.MINI[w] && +w < S.C.WAVES && S.MOD[M[w]]) && new Set(Object.values(M)).size === 6, 'C6: six modifiers, each on its own wave, none on a boss wave');
  for (const [w, id] of Object.entries(M)) { const q = at(+w), o = at(+w, true); ok(q.mod === id && o.mod === null, 'C6: wave ' + w + ' is ' + id + ' (off for a comparison: none)'); }
  ok(near(chasers(at(4)), chasers(at(4, true)), S.MOD.swarm.n) && near(chasers(at(11)), chasers(at(11, true)), S.MOD.iron.n) && near(chasers(at(18)), chasers(at(18, true)), S.MOD.stampede.n), 'C6: SWARM x' + S.MOD.swarm.n + ' chasers, IRONCLAD x0.5, STAMPEDE x0.8 (' + chasers(at(4)) + '/' + chasers(at(4, true)) + ')');
  const one = (w, off, kind) => { const q = quiet(at(w, off)); q.p.inv = 1e6; return foe(q, kind || 'chaser', 600, 300); };
  { const a = one(4), b = one(4, true), c = one(11), d = one(11, true), e = one(18), f = one(18, true);
    ok(Math.abs(a.max / b.max - 0.5) < 1e-9 && Math.abs(c.max / d.max - S.MOD.iron.hp) < 1e-9, 'C6: a SWARM chaser half as tough, an IRONCLAD one ' + S.MOD.iron.hp + 'x');
    const g = quiet(at(18)), h = quiet(at(18, true)); g.p.inv = h.p.inv = 1e6; g.warns.push({ x: 600, y: 300, kind: 'chaser', t: 1 }); h.warns.push({ x: 600, y: 300, kind: 'chaser', t: 1 }); S.step(g, {}); S.step(h, {});
    ok(Math.abs(g.enemies[0].sp / h.enemies[0].sp - S.MOD.stampede.sp) < 1e-9, 'C6: a STAMPEDE chaser ' + S.MOD.stampede.sp + 'x as fast');
    const t = one(11, false, 'bulwark'), u = one(11, true, 'bulwark'); ok(t.max === u.max, 'C6: IRONCLAD leaves the tough kinds alone'); }
  { const q = at(9), o = at(9, true); ok(Math.abs(q.d.range / o.d.range - S.MOD.fog.range) < 1e-9, 'C6: FOG, gun range x' + S.MOD.fog.range + ' in its wave');
    q.p.hp = q.d.maxhp; q.enemies = []; q.spawns = []; q.wt = q.wlen; for (let i = 0; i < 400 && q.phase === 'wave'; i++) S.step(q, {}); ok(q.phase === 'shop' && q.mod === null && Math.abs(q.d.range - o.d.range) < 1e-9, 'C6: the modifier ends with its wave (range back in the shop)'); }
  { const drops = (w, off, kind) => { let n = 0; for (let i = 0; i < 40; i++) { const q = quiet(at(w, off)); q.p.inv = 1e6; q.p.x = 100; q.p.y = 100; const e = foe(q, kind, 600, 300, 1); q.shards = []; q.rs = 12345 + i * 7919; S.damage(q, e, 99, e.x, e.y, 'pulse'); n += q.shards.length; } return n; };
    ok(drops(7, false, 'chaser') === 0 && drops(7, true, 'chaser') > 0, 'C6: FAMINE, the swarm drops nothing');
    ok(drops(7, false, 'splitter') > 2.5 * drops(7, true, 'splitter'), 'C6: FAMINE, the tough kinds drop 3x (' + drops(7, false, 'splitter') + ' / ' + drops(7, true, 'splitter') + ')');
    ok(drops(14, false, 'chaser') === 40 && drops(14, true, 'chaser') < 32, 'C6: GOLD RUSH, every chaser drops');
    ok(Math.abs(at(14).d.life / at(14, true).d.life - 0.5) < 1e-9, 'C6: GOLD RUSH, shards last half as long'); } }
{ // C7: endless after the boss, on the person's choice
  const st = run(0); S.startWave(st, 20); st.money = 500; st.p.inv = 1e6;
  const boss = st.enemies.find(e => e.kind === 'boss') || foe(st, 'boss', 600, 300);
  boss.mini = false; boss.ward = 0; boss.mode = 'stun'; S.damage(st, boss, 1e9, boss.x, boss.y, 'pulse');
  ok(st.clear && st.over && st.phase === 'clear', 'C7: the boss down is a clear and ends the run as before');
  const sc = st.score, cp = st.stats.coinPts; S.step(st, {}); S.step(st, { ok: 1 });
  ok(st.over && st.phase === 'clear', 'C7: only the go-on input continues a cleared run');
  S.step(st, { on: 1 });
  ok(!st.over && st.endless && st.phase === 'shop' && st.money === 500 && st.score === sc - cp && cp === 500 * C.COIN_PTS, 'C7: going on opens the shop with the coins kept, and takes back their cashed score');
  S.step(st, { on: 1 }); ok(st.phase === 'shop', 'C7: going on happens once');
  S.step(st, { act: { t: 'go' } });
  ok(st.phase === 'wave' && st.wave === 21 && st.wlen === S.WAVE_DEFS[C.END_T[0] - 1][0] * 60 && !st.boss && !st.enemies.some(e => e.kind === 'boss'), 'C7: wave 21 plays wave ' + C.END_T[0] + '\'s table, no boss');
  const count = (w, k) => { S.startWave(st, w); return st.spawns.filter(q => q.kind === k).length; };
  const k = S.WAVE_DEFS[C.END_T[0] - 1][1][0] === 'chaser' ? S.WAVE_DEFS[C.END_T[0] - 1][2][0] : S.WAVE_DEFS[C.END_T[0] - 1][1][0];
  ok(count(21, k) > count(C.END_T[0], k), 'C7: wave 21 has more ' + k + 's than wave ' + C.END_T[0]);
  ok(count(21 + C.END_T.length, 'chaser') === count(21, 'chaser') && count(21 + C.END_T.length, k) > count(21, k), 'C7: the same table a cycle later has more of the tough kinds, the same fodder');
  { const sp = (w, kind) => { st.wave = w; st.enemies = []; S.spawnEnemy(st, kind, 400, 300); return st.enemies[st.enemies.length - 1]; };
    const a = sp(20, 'charger'), b = sp(25, 'charger'), f0 = sp(20, 'chaser'), f1 = sp(25, 'chaser'), h = sp(21 + 40, 'hound'), h0 = sp(19, 'hound');
    ok(b.sp > a.sp * (1 + C.END_SP * 5) * 0.99 && b.hp > a.hp * Math.pow(1 + C.END_HP, 5) * 0.99, 'C7: past the boss a tough kind is faster and tougher each wave');
    ok(f1.sp > f0.sp * (1 + C.END_SP * 5) * 0.99, 'C7: past the boss the fodder is faster each wave');
    ok(Math.abs(h.sp / h0.sp - C.END_SPMAX) < 1e-6, 'C7: the speed past the boss is bounded'); st.enemies = []; }
  { const two = (off) => { const q = S.create(5); S.step(q, { act: { i: 0 } }); q.off.sep = off; S.startWave(q, 3); q.spawns = []; q.enemies = []; q.p.x = 100; q.p.y = 100;
      S.spawnEnemy(q, 'launcher', 600, 400); S.spawnEnemy(q, 'launcher', 626, 400); S.spawnEnemy(q, 'chaser', 300, 500); S.spawnEnemy(q, 'chaser', 318, 500);
      for (let i = 0; i < 30; i++) S.step(q, {}); const [a, b, c, d] = q.enemies; return { t: Math.hypot(a.x - b.x, a.y - b.y), f: c && d ? Math.hypot(c.x - d.x, c.y - d.y) : -1 }; };
    const on = two(false), offr = two(true);
    ok(on.t > 2 * S.ENEMIES.launcher.r * 1.4 && offr.t < 2 * S.ENEMIES.launcher.r * 1.3, 'tough kinds keep their drawn room apart (' + on.t.toFixed(1) + ' against ' + offr.t.toFixed(1) + ' without)'); }
  { const hit = (w) => { st.wave = w; st.p.inv = 0; const h0 = st.p.hp = 50; S.hurt ? S.hurt(st, 'chaser') : null; return h0 - st.p.hp; };
    ok(S.endHit(20) === 0 && S.endHit(20 + C.END_HIT - 1) === 0 && S.endHit(20 + C.END_HIT) === 1 && S.endHit(20 + 3 * C.END_HIT) === 3, 'C7: a hit costs one more hull every ' + C.END_HIT + ' waves past the boss');
    if (S.hurt) ok(hit(19) === st.d.hitCost && hit(20 + 2 * C.END_HIT) === st.d.hitCost + 2, 'C7: the extra cost is taken from the hull'); }
  for (let w = 21; w <= 40; w++) { S.startWave(st, w); const ts = st.spawns.map(q => q.t); let g = ts[0]; for (let i = 1; i < ts.length; i++) g = Math.max(g, ts[i] - ts[i - 1]); ok(g <= 240 && st.spawns.length > 0, 'C7: endless wave ' + w + ' has no 4 s gap'); }
  ok(S.modOf(st, 21) === null && S.modOf(st, 22) === C.END_MODS[0] && S.modOf(st, 24) === C.END_MODS[1] && S.modOf(st, 22 + 2 * C.END_MODS.length) === C.END_MODS[0], 'C7: a modifier on every other endless wave, in turn');
  const q = S.create(7); S.step(q, { on: 1 }); ok(q.phase === 'ship' && !q.endless, 'C7: the go-on input does nothing outside a clear');
}
console.log(process.exitCode ? 'rules FAILED' : `rules ok (${n} checks)`);
