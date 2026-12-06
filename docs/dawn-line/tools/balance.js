// Balance sweep: how far do human-limited bots get? node tools/balance.js ['{"C overrides"}']  (COURSE=n env: course index, default 0)
const S = require('../sim.js');
const DT = 1 / 120;
Object.assign(S.C, JSON.parse(process.argv[2] || '{}'));

function run(seed, botP, maxZone = +(process.env.MAXZ || 80)) {
  const st = S.create({ seed, course: +(process.env.COURSE || 0) });
  let bot = botP ? S.makeBot({ ...botP, seed: seed * 31 + 1 }) : () => ({ steer: 0 });
  if (botP && botP.digital) bot = S.keyboard(bot, botP.tap ?? 0.06);
  while (st.alive && st.zone < maxZone) { S.step(st, bot(st, DT), DT); st.events.length = 0; }
  return st;
}

const pct = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const seeds = Array.from({ length: +(process.env.SEEDS || 24) }, (_, i) => i + 1); // SEEDS=n fewer seeds, ONLY=a,b profiles whose names contain a or b

const configs = [
  ['idle (no input)', null],
  ['expert  tau .10 noise .10', { tau: 0.10, noise: 0.10, model: 1 }],
  ['skilled tau .18 noise .15', { tau: 0.18, noise: 0.15, model: 0.85 }],
  ['average tau .25 noise .25', { tau: 0.25, noise: 0.25, model: 0.65, kb: 0.3 }],
  ['novice  tau .35 noise .35', { tau: 0.35, noise: 0.35, preview: 0.6, model: 0.4, kp: 4, kb: 0.3 }],
  ['skilled, no airbrake', { tau: 0.18, noise: 0.15, model: 0.85, brake: false }],
  ['skilled, never drifts (brakes)', { tau: 0.18, noise: 0.15, model: 0.85, drift: 'never' }],
  ['skilled, drifts every bend', { tau: 0.18, noise: 0.15, model: 0.85, drift: 'always' }],
  ['skilled, ignores pads', { tau: 0.18, noise: 0.15, model: 0.85, pads: false }],
  ['skilled, keyboard', { tau: 0.18, noise: 0.15, model: 0.85, digital: true, kp: 4, kb: 0.3 }],
  ['average, keyboard', { tau: 0.25, noise: 0.25, model: 0.65, digital: true, kp: 4, kb: 0.3 }],
  // fitted to the author's two recorded runs (b5-review s1 zone 40, b6-detmath s1 zone 43): keyboard, no plain
  // braking, steering noise that grows with speed, and attention lapses that matter only at speed
  // refitted on the three runs under continuous energy (b14-energy s1 zone 46, b15-coast s1 34, b17-space s1 36;
  // fit.js distance 0.140 against 0.199 for the b6 fit): the same, with a little more steering noise
  ['author (fit b14-b17)', { tau: 0.2, noise: 0.3, noiseSpeed: 1, model: 0.85, kp: 7, kb: 0.8, kx: 0.8, digital: true, plainBrake: false, lapseRate: 6, lapseTau: 1.0, lapseDur: 2.0, lapseV0: 150, lapseV1: 300 }],
  ['author (fit b6 s1)', { tau: 0.2, noise: 0.25, noiseSpeed: 1, model: 0.85, kp: 7, kb: 0.8, kx: 0.8, digital: true, plainBrake: false, lapseRate: 6, lapseTau: 1.0, lapseDur: 2.0, lapseV0: 150, lapseV1: 300 }],
];

for (const [name, p] of configs.filter(([n]) => !process.env.ONLY || process.env.ONLY.split(',').some((o) => n.includes(o)))) {
  const res = seeds.map((sd) => run(sd, p));
  const z = res.map((r) => r.zone);
  const sc = res.map((r) => Math.round(r.score));
  const m = (f) => (res.reduce((a, r) => a + f(r), 0) / res.length).toFixed(1);
  console.log(
    name.padEnd(28),
    `zone p10/50/90 ${pct(z, .1)}/${pct(z, .5)}/${pct(z, .9)}`.padEnd(26),
    `score p50 ${pct(sc, .5)}`.padEnd(17),
    `hits ${m((r) => r.stats.hits)} slide ${m((r) => r.stats.slideT)}s scrape ${m((r) => r.stats.scrapeT)}s perfect ${m((r) => r.stats.perfect)} pads ${m((r) => r.stats.pads)} brake ${m((r) => r.stats.brakeT)}s drifts ${m((r) => r.stats.drifts)} clean ${m((r) => r.stats.cleanDrifts)}`
  );
}
