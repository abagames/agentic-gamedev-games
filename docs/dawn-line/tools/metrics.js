// Figures that describe how a run was played, computed the same way for a person's replay (tools/replay.js)
// and for a bot (tools/fit.js), so the two can be compared.
const BANDS = [[0, 9], [10, 19], [20, 29], [30, 39], [40, 99]];
const band = (z) => BANDS.findIndex(([a, b]) => z >= a && z <= b);
function tracker(S) {
  const b = BANDS.map(() => ({ t: 0, hits: 0, hitsDeep: 0, hitsCurve: 0, hitsStraight: 0, out: 0, deep: 0, deepDrift: 0, deepHit: 0, deepBrakeOnly: 0, clean: 0, drifts: 0, driftsOff: 0, lead: 0, leadN: 0, brakeT: 0, slideT: 0, rev: 0, eHit: 0, eSlide: 0, eScrape: 0, eDrift: 0, perfect: 0, zones: 0, gripT: 0, weave: 0 }));
  let lastE = 100;
  let cur = null, lastKey = 0;
  return {
    step(st, inp, dt) {
      const B = b[band(st.zone)], i = Math.floor(st.s / S.C.SEG), tr = st.track, sc = tr.scenes[tr.segs[i].sc];
      B.t += dt; if (st.brake) B.brakeT += dt; if (st.sliding) B.slideT += dt;
      if (!st.drift) { B.gripT += dt; B.weave += Math.abs(st.beta) * dt; } // travel angle to the road outside drifts
      // energy lost this step, by kind (a hit, a slide along the wall, a scrape) and whether in a drift
      const de = lastE - st.energy; lastE = st.energy;
      if (de > 0) { if (st.events.some((e) => e.type === 'hit')) B.eHit += de; else if (st.sliding) B.eSlide += de; else B.eScrape += de; if (st.drift || st.events.some((e) => e.type === 'driftEnd')) B.eDrift += de; }
      const key = inp.steer > 0.5 ? 1 : inp.steer < -0.5 ? -1 : 0; if (key && key !== lastKey) B.rev++; if (key) lastKey = key;
      const ft = (sc.feats || []).find((f) => i >= f.i0 - 4 && i <= f.i1);
      if (ft !== (cur && cur.f)) {
        if (cur) { const C = cur.B; C.deep++; if (cur.drift) C.deepDrift++; if (cur.hit) C.deepHit++; if (!cur.drift && cur.brake) C.deepBrakeOnly++; }
        cur = ft ? { f: ft, B, drift: !!st.drift, hit: false, brake: false } : null;
      }
      if (cur) { if (st.drift) cur.drift = true; if (st.brake) cur.brake = true; }
      for (const e of st.events) {
        if (e.type === 'drift') {
          B.drifts++;
          // timing: the nearest deep corner entry ahead (or just passed), in seconds of travel
          const near = (sc.feats || []).concat((tr.scenes[tr.segs[i].sc + 1] || {}).feats || []).map((f) => (f.i0 - i) * S.C.SEG / st.v).filter((d) => d > -2 && d < 3);
          if (near.length) { B.lead += near[0]; B.leadN++; } else B.driftsOff++;
        }
        if (e.type === 'driftEnd' && e.clean) B.clean++;
        if (e.type === 'perfect') B.perfect++;
        if (e.type === 'zone') B.zones++;
        if (e.type === 'hit') {
          B.hits++; if (cur) { cur.hit = true; B.hitsDeep++; }
          else if (Math.abs(tr.segs[i].kappa * st.v / S.yawMax(st.v)) > 0.3) B.hitsCurve++; else B.hitsStraight++;
          if (Math.sign(e.side) !== Math.sign(tr.segs[i].kappa)) B.out++;
        }
      }
    },
    result(st) { return { zone: st.zone, score: Math.round(st.score), bands: b }; },
  };
}
function pool(runs) {
  const bands = BANDS.map((_, k) => { const o = {}; for (const r of runs) for (const [key, v] of Object.entries(r.bands[k])) o[key] = (o[key] || 0) + v; return o; });
  const zs = runs.map((r) => r.zone).sort((a, b) => a - b);
  return { zone: zs[Math.floor(zs.length / 2)], zones: zs, bands, n: runs.length };
}
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
function line(r) {
  return r.bands.map((B, k) => B.t < 5 ? null : `z${BANDS[k][0]}-${BANDS[k][1] > 90 ? '' : BANDS[k][1]}: ${(B.hits / B.t * 60).toFixed(1)} hits/min (deep ${B.hitsDeep}, curve ${B.hitsCurve}, straight ${B.hitsStraight}), deep ${B.deep}: drift ${pct(B.deepDrift, B.deep)} hit ${pct(B.deepHit, B.deep)}, clean ${B.clean}, drift lead ${B.leadN ? (B.lead / B.leadN).toFixed(2) + 's' : '-'}, off-corner drifts ${B.driftsOff}, brake ${pct(B.brakeT, B.t)}, energy lost hit/slide/scrape ${B.eHit.toFixed(0)}/${B.eSlide.toFixed(0)}/${B.eScrape.toFixed(0)} (in drift ${B.eDrift.toFixed(0)}), perfect ${B.perfect}/${B.zones}, weave ${B.gripT ? (B.weave / B.gripT * 1000).toFixed(0) : '-'} mrad`).filter(Boolean).join(' | ');
}
module.exports = { BANDS, tracker, pool, line };
