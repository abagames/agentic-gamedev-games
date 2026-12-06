// Early-game demand: per zone band, wall hits, airbrake time and the share of signature corners
// taken with the airbrake, for several bot profiles over 12 seeds. node docs/dawn-line/tools/early.js
const S = require('../sim.js');
const DT = 1 / 120;
Object.assign(S.C, JSON.parse(process.argv[2] || '{}'));
const profiles = [
  ['skilled', { tau: 0.18, noise: 0.15, model: 0.85 }],
  ['skilled, no airbrake', { tau: 0.18, noise: 0.15, model: 0.85, brake: false }],
  ['skilled, keyboard', { tau: 0.18, noise: 0.15, model: 0.85, digital: true, kp: 4, kb: 0.3 }],
  ['novice', { tau: 0.35, noise: 0.35, preview: 0.6, model: 0.4, kp: 4, kb: 0.3 }],
];
const bands = [0, 5, 10, 20, 30, 45];
const band = (z) => bands.filter((b) => z >= b).length - 1;
for (const [name, p] of profiles) {
  const B = bands.map(() => ({ t: 0, hits: 0, brake: 0, feat: 0, featBrake: 0, featHit: 0 }));
  const zEnd = [];
  for (let seed = 1; seed <= 12; seed++) {
    const st = S.create({ seed }); let bot = S.makeBot({ ...p, seed: seed * 31 + 1 });
    if (p.digital) bot = S.keyboard(bot, 0.06);
    let cur = null;
    while (st.alive && st.zone < 45) {
      S.step(st, bot(st, DT), DT);
      const b = B[band(st.zone)]; b.t += DT; if (st.brake) b.brake += DT;
      const i = Math.floor(st.s / C_SEG());
      const sc = st.track.scenes[st.track.segs[i].sc];
      const ft = (sc.feats || []).find((f) => i >= f.i0 && i <= f.i1);
      if (ft && cur !== ft) { cur = ft; cur.b = b; b.feat++; cur.braked = false; cur.hit = false; }
      if (ft && (st.brake || st.drift)) ft.braked = true;
      if (!ft && cur) { if (cur.braked) cur.b.featBrake++; if (cur.hit) cur.b.featHit++; cur = null; }
      for (const e of st.events) if (e.type === 'hit') { b.hits++; if (ft) ft.hit = true; }
      st.events.length = 0;
    }
    zEnd.push(st.zone);
  }
  zEnd.sort((a, b) => a - b);
  console.log(`${name} (zone reached p50 ${zEnd[6]}, cap 45)`);
  B.forEach((b, k) => b.t && console.log(`  zones ${String(bands[k]).padStart(2)}-${(bands[k + 1] ?? 45) - 1}: hits/min ${(b.hits / b.t * 60).toFixed(2)}  airbrake ${(100 * b.brake / b.t).toFixed(1)}% of time  signature corners ${b.feat}: airbrake or drift ${b.feat ? (100 * b.featBrake / b.feat).toFixed(0) : '-'}%, hit ${b.feat ? (100 * b.featHit / b.feat).toFixed(0) : '-'}%`));
}
function C_SEG() { return S.C.SEG; }
