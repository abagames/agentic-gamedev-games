// Simulated drivers in WATERWORKS. Usage: node tests/pipe-lab.ts <seeds> [policy...] | node tests/pipe-lab.ts round (can the wall be driven, at what speeds) | bank (each height on the bank). TRACE=1 follows a run.
import { Game } from '../src/game.ts';
import { clamp, rng } from '../src/math.ts';
import { BANK, PIPE, RIG, RIGS, TWIST, WATER } from '../src/pipe.ts';
import { TUNE } from './lab-car.ts';

if (process.env.LONG) TWIST.long = Number(process.env.LONG); if (process.env.BACK) (RIG as { room: number }).room = Number(process.env.BACK); if (process.env.DRAG) WATER.drag = Number(process.env.DRAG);
const g = new Game(); g.tube; (g as unknown as { record(): void }).record = () => {}; g.car.tune = TUNE; g.traffic.length = 0; g.cows.length = 0; g.car.assist = process.env.AID !== 'off';
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), T = g.tube!;
/** How the car heads against the pipe: positive is round to the right. */
const heading = () => { const q = g.pipe!.spot, f = g.car.fwd; T.at(q.s, q.i); return Math.atan2(f.dot(T.r) * Math.cos(q.a) + f.dot(T.u) * Math.sin(q.a), f.dot(T.t)); };
/** Where the wall holds the car by itself in a bend: a person feels it. */
const pull = (s: number, v: number) => { const L = T.line, i = L.findIndex((f) => f.s >= s), a = L[Math.max(0, i - 3)], b = L[Math.min(L.length - 1, i + 3)]; if (i < 0) return 0; return -Math.atan((v * v * (a.t.x * b.t.z - a.t.z * b.t.x)) / Math.max(1, b.s - a.s) / 9.81); };
const across = () => T.across(g.car.pos, g.car.fwd, g.pipe!.spot);
/** Steering for the bank and the corkscrew: to a height on the bank, in the middle otherwise. */
const outside = (high: number, down = 5, dry = 3.2) => { const s = g.pipe!.spot.s, [a, b] = T.bend, on = s > a - BANK.ease * 0.7 && s < b + down, { o, yaw } = across(), v = Math.max(8, g.car.speed); return clamp((clamp(((on ? high : s > b && s < b + 25 && high > 0 ? dry : 0) - o) / (v * 0.7), -0.35, 0.35) - yaw) * 4 - (on ? 0.1 : 0), -1, 1); };
const begin = () => { g.startPipe(); const p = g.pipe!; p.t = -0.001; g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: false }); g.events.length = 0; return p; };

/** follow: brakes behind a rig. pass: goes round. lag s, err: radians off the wanted place, see: metres ahead, v: speed held. */
interface Policy { pass?: boolean; follow?: boolean; lag?: number; err?: number; see?: number; v?: number; late?: number; /** Always the same way round, whatever the rig's place. */ side?: 1 | -1; /** Takes no notice of bends. */ blind?: boolean; /** Steady lock from the start. */ lock?: number; /** Metres up the bank. */ high?: number }
export const POLICIES: Record<string, Policy> = {
  low: { pass: true, see: 50, v: 18, high: 0 }, mid: { pass: true, see: 50, v: 18, high: 5 }, humanLow: { pass: true, see: 45, lag: 0.2, err: 0.16, v: 22, high: 2 },
  straight: {}, follow: { follow: true }, lock: { lock: 0.3 }, lockHard: { lock: 1 }, right: { pass: true, side: 1, see: 60 },
  pilot: { pass: true, see: 50 }, pilot80: { pass: true, see: 50, v: 22 }, left: { pass: true, side: -1, see: 45 }, right90: { pass: true, side: 1, see: 50, v: 25 }, humanRight: { pass: true, side: 1, see: 45, lag: 0.2, err: 0.16, v: 28 }, humanLeft: { pass: true, side: -1, see: 45, lag: 0.2, err: 0.16, v: 28 }, blind80: { pass: true, see: 50, v: 22, blind: true }, pilot65: { pass: true, see: 50, v: 18 }, pilot90: { pass: true, see: 50, v: 25 },
  human: { pass: true, see: 45, lag: 0.2, err: 0.16, v: 28 }, humanSlow: { pass: true, see: 45, lag: 0.2, err: 0.16, v: 22 }, novice: { pass: true, see: 40, lag: 0.3, err: 0.28, v: 24 },
};
export function play(name: string, seed: number) {
  const P = POLICIES[name], R = rng(seed * 97 + 11), err = () => (R() + R() + R() - 1.5) * 1.63 * (P.err ?? 0), p = begin(), car = g.car, q: { steer: number; throttle: number; brake: number; hand: boolean }[] = [], off = RIGS.map(err), at: string[] = []; let slow = 1, tall = (P.high ?? 12.5) + err() * 6, entry = 0;
  for (let k = 0; k < 60 * (PIPE.time + 10) && p.phase !== 'done'; k++) {
    const s = p.spot, v = car.speed, next = p.rigs.map((r, i) => ({ r, i, gap: r.s - s.s })).filter((o) => o.gap > -RIG.long - 3).sort((a, b) => a.gap - b.gap)[0]; let want = 0; const lean = P.blind ? 0 : pull(s.s + 20, v); let top = Math.max(18, (P.v ?? 99) * slow);
    if (next && P.pass && next.gap < (P.see ?? 60)) { const m = RIG.half + Number(process.env.ROOM ?? 0.38), a = next.r.a, l = a - m, r = a + m; want = P.side ? (P.side > 0 ? r : l) : Math.abs(l - s.a) * 0.6 + Math.abs(l - lean) < Math.abs(r - s.a) * 0.6 + Math.abs(r - lean) ? l : r; want += off[next.i]; }
    if (P.see && P.err) top = Math.min(top, 26);
    if (next && P.follow && next.gap < 30) top = Math.min(top, RIG.v + (next.gap - 9) * 0.6);
    const yaw = heading(), e = wrap(want - s.a), way = next && P.pass && next.gap < (P.see ?? 60) ? Math.max(7, (next.gap * v) / Math.max(4, v - RIG.v) - 12) : 14, go = clamp((e * PIPE.r) / way + (Math.sin(s.a) * 1.6) / Math.max(v, 8), -0.6, 0.6), c0 = { steer: P.lock !== undefined ? (s.s > PIPE.shut ? P.lock : 0) : clamp((go - yaw) * 4, -1, 1), throttle: v < top ? 1 : 0, brake: v > top + 1.5 ? 0.6 : 0, hand: false };
    if (P.pass && s.s > T.to) { c0.steer = outside(tall, -25 + (P.err ? off[0] * 40 : 0)); c0.throttle = 1; c0.brake = 0; if (!entry && s.s > T.twist[0]) entry = v; }
    q.push(c0); const c = q.length > (P.lag ?? 0) * 60 ? q.shift()! : q[0]; g.update(1 / 60, c); if (process.env.TRACE && k % 15 === 0) console.log(p.t.toFixed(1), g.mode, `s ${s.s.toFixed(0)} a ${(s.a * 57.3).toFixed(0)}/${(want * 57.3).toFixed(0)} rho ${s.rho.toFixed(1)} v ${v.toFixed(1)} yaw ${(yaw * 57.3).toFixed(0)} wheels ${car.grounded} next ${next?.gap.toFixed(0)} up ${car.up.y.toFixed(2)} o ${across().o.toFixed(1)} ${car.onLoop ? "loop" : ""} ${p.over ? "over" : ""} ${p.rolled ? "ROLLED" : ""}`);
    for (const e of g.events.splice(0)) if (e.type === 'crash') { off.forEach((_, i) => { off[i] = err(); }); tall = (P.high ?? 12.5) + err() * 6; entry = 0; slow *= P.err ? 0.88 : 1; /* a person takes the next try easier */ at.push(`${s.s.toFixed(0)}@${(s.a * 57.3).toFixed(0)}`); } if (g.mode === 'replay') { g.respawn(); q.length = 0; }
  }
  return { t: p.t, arrived: p.arrived, wrecks: p.wrecks, passed: p.passed, high: p.high * 57.3, entry: entry * 3.6, at };
}
const arg = process.argv[2];
if (arg === 'round') {
  for (const v of [10, 14, 18, 22, 26, 30, 34, 38]) { const row = [0.3, 0.6, 1].map((lock) => { // steady lock at a steady speed, no rigs
    const p = begin(); p.rigs.length = 0; const f = T.line.findLast((q) => q.s < 170)!; g.car.place(f.p.clone(), f.t, f.u, v); let turned = 0, was = 0, high = 0, air = 0, x = ''; for (let k = 0; k < 60 * 8 && p.spot.s < 640; k++) { g.update(1 / 60, { steer: k > 10 ? lock : 0, throttle: g.car.speed < v ? 1 : 0, brake: 0, hand: false }); const a = p.spot.a; turned += wrap(a - was); was = a; high = Math.max(high, turned); if (g.car.airTime > 0.1) air++; if (g.mode !== 'drive') { x = ' wreck'; break; } }
    return `lock ${lock}: ${(high * 57.3).toFixed(0)}deg air ${(air / 60).toFixed(1)}s${x}`.padEnd(34); }); console.log(`${(v * 3.6).toFixed(0)} km/h`.padEnd(9), row.join('')); }
} else if (arg === 'one') { // one rig ahead on the floor: from how far, at what speed, and how steeply across the wall is it passed? Held until past it (*: passed, x: wreck or not past)
  (RIG as { half: number }).half = Number(process.env.HALF ?? RIG.half);
  for (const v of [15, 20, 25, 30, 35]) console.log(`${(v * 3.6).toFixed(0)} km/h`.padEnd(9), [10, 16, 24, 34].map((lock) => `${lock} deg: ` + [15, 25, 35, 45, 60, 80].map((far) => {
    const p = begin(); p.rigs.splice(1); const r = p.rigs[0]; r.a = 0; r.s = 250; r.awake = true; r.v = RIG.v; const f = T.line.findLast((q) => q.s < 250 - far)!; g.car.place(f.p.clone(), f.t, f.u, v); g.update(1 / 60, { steer: 0, throttle: 0, brake: 0, hand: false });
    let ok = 'x'; for (let k = 0; k < 60 * 9; k++) { const past = p.spot.s > r.s + 6; g.update(1 / 60, { steer: past ? clamp(-heading() * 3, -1, 1) : clamp((lock / 57.3 - heading()) * 4, -1, 1), throttle: g.car.speed < v ? 1 : 0, brake: 0, hand: false }); if (g.mode !== 'drive') break; if (p.spot.s > r.s + 45) { ok = '*'; break; } } return ok; }).join('')).join('  '), ' (15 25 35 45 60 80 m)');
} else if (arg === 'bank') { // foot down from the straight, along the bank at a height: speeds at the bend, its end and the corkscrew, and whether it holds
  for (const high of [-3, 0, 4, 8, 11, 14, 16]) console.log(`${high} m`.padEnd(6), [18, 22, 26, 30, 34].map((v) => {
    const p = begin(); p.rigs.length = 0; const f = T.line.findLast((q) => q.s < T.bend[0] - 60)!; g.car.place(f.p.clone(), f.t, f.u, v); let out = 0, inn = 0, x = '', top = 0; for (let k = 0; k < 60 * 25; k++) { const s = p.spot.s, k1 = g.car.speed; if (!inn && s > T.bend[0]) inn = k1; if (!out && s > T.twist[0]) out = k1; if (s > T.bend[0] && s < T.bend[1]) top = Math.max(top, across().o); if (s > T.twist[1] + 12) { x = 'ok'; break; } g.update(1 / 60, { steer: process.env.HANDS === 'off' ? 0 : outside(high, Number(process.env.DOWN ?? 5)), throttle: 1, brake: 0, hand: false }); if (g.mode !== 'drive') { x = s < T.bend[0] ? 'before' : s < T.bend[1] + 20 ? 'BANK' : 'TWIST'; break; } }
    return `${(v * 3.6).toFixed(0)}: ${(inn * 3.6).toFixed(0)}>${(out * 3.6).toFixed(0)} up ${top.toFixed(0)} ${x}`.padEnd(24); }).join('')); 
} else if (Number(arg) > 0) {
  const N = Number(arg); for (const n of process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(POLICIES)) { const o = Array.from({ length: P1(n) ? 1 : N }, (_, s) => play(n, s)), M = o.length, m = (f: (r: (typeof o)[0]) => number) => (o.reduce((s, r) => s + f(r), 0) / M).toFixed(1); console.log(n.padEnd(10), `through ${o.filter((r) => r.arrived).length}/${M}`.padEnd(15), 'time', m((r) => r.t), 'wrecks', m((r) => r.wrecks), 'passed', m((r) => r.passed), 'highest', m((r) => r.high), 'into twist', m((r) => r.entry), o[0].at.join(' ')); }
}
function P1(n: string) { return !POLICIES[n].err; }
