// SWATH unlocks (G3, the person 2026-11-23): every ship past the first six opens by an achievement of its own, one
// that asks for the play the ship is built for. No marks; no pace target; some may be hard.
// A run is watched by a tracker (track(): step(st) after every rules step, end(st) at the run's end) that gives the
// run's feats; each ship's condition reads the feats. Never read by the rules (a ship's being open reaches a run only
// through the start condition, core.js startOf). Runs under Node too, so the policies can be measured on it
// (tests/unlocks.cjs).
(function (root) {
  const TURRET = { post: 1, garrison: 1, link: 1, cairn: 1 };   // the damage of turrets (LEDGER, BASTION)
  const FIRST = 6;   // the ships open from the start: VECTOR, ANVIL, NEEDLE, WARDEN, RAZOR, CINDER
  function track(S) {
    const f = { w: 0, clear: false, main: null, mainN: 0, best: 1, odSec: 0, score: 0, kills: 0, tough: 0, close: 0, burst: 0,
      got: 0, cleanWave: 0, quietWave: 0, quietMod: [], coinsOut: 0, waveEarn: 0, repairs: 0, rerolls: 0, locks: 0, wmax: 0, tiers: {},
      blasts: 0, turretShare: 0, mineShare: 0, stillWave: 0, movingShare: 1, fams: {} };
    let w0 = null, kt = [], wasShop = false, stillT = 0, waveT = 0, allStill = 0, allT = 0, floor = 0, held = null;
    const tough = (k) => k !== 'chaser' && k !== 'dart';
    return {
      f,
      step(st) {
        const p = st.p;
        if (st.phase === 'wave' && !st.over) {
          if (!w0 || w0.n !== st.wave) w0 = { n: st.wave, got: st.stats.got, faded: st.stats.faded, earned: st.stats.earned, hits: st.stats.hits, mod: st.mod };
          if (!st.sweep) { waveT++; if (p.still > 0) stillT++; }   // (the wave proper: the gathering after its bell is not part of it)
          allT++; if (p.still > 0) allStill++;
          floor = st.shards.length;   // what lies on the floor: what the shop will sweep away if it is never gathered
        }
        if (wasShop && st.phase === 'wave') f.coinsOut = Math.max(f.coinsOut, st.money);   // what was kept leaving a shop
        wasShop = st.phase === 'shop';
        for (const e of st.events) {
          if (e.type === 'kill' && !e.small && e.kind) { f.kills++; if (tough(e.kind)) f.tough++; const dx = e.x - p.x, dy = e.y - p.y; if (dx * dx + dy * dy < 110 * 110) f.close++; kt.push(st.t); }
          else if (e.type === 'blast') f.blasts++;
          else if (e.type === 'reroll') f.rerolls++;
          else if (e.type === 'lock' && e.on) f.locks++;
          else if (e.type === 'sweep' && w0 && w0.n === e.n) {   // a wave held to its bell
            const hits = st.stats.hits - w0.hits; held = w0;
            if (hits === 0) { f.quietWave = Math.max(f.quietWave, e.n); if (w0.mod && e.n >= 10) for (const m of w0.mod.split('+')) if (!f.quietMod.includes(m)) f.quietMod.push(m); }   // (from wave 10)
            f.waveEarn = Math.max(f.waveEarn, st.stats.earned - w0.earned);
            if (waveT) f.stillWave = Math.max(f.stillWave, e.n >= 8 ? stillT / waveT : 0);
            stillT = 0; waveT = 0;
          }
          else if (e.type === 'shop' && held) {   // (TRAWLER) a wave's shards counted once its gathering is over: taken, faded, and left to the shop
            const got = st.stats.got - held.got, lost = st.stats.faded - held.faded + floor;
            if (held.n >= 8 && got > 50 && lost <= 0.05 * (got + lost)) f.cleanWave = Math.max(f.cleanWave, held.n);
            held = null;
          }
        }
        while (kt.length && kt[0] < st.t - 60) kt.shift(); f.burst = Math.max(f.burst, kt.length);
        f.wmax = Math.max(f.wmax, st.weapons.length);
        for (const q of st.weapons) f.tiers[q.k] = Math.max(f.tiers[q.k] || 0, q.tier);
        if (st.main) { f.fams[st.main] = Math.max(f.fams[st.main] || 0, st.d && st.d.fam ? st.d.fam[st.main] : 0); }
      },
      // the feats as they stand now (mid-run: a condition is met at the moment it holds, s23: PEDLAR's "to wave 15
      // without a repair" was met at wave 15 and lost to a later repair when only the run's end was read)
      now(st) {
        f.w = st.endless ? st.wave : st.clear ? 21 : st.wave; f.clear = !!st.clear; f.main = st.main; f.mainN = st.main && st.d ? st.d.fam[st.main] : 0;
        f.best = st.best; f.odSec = st.stats.odTicks / 60; f.score = st.score; f.got = st.stats.got; f.repairs = st.repairs;
        const d = st.stats.dmg, tot = Object.values(d).reduce((a, b) => a + b, 0) || 1;
        f.turretShare = Object.keys(d).filter(k => TURRET[k]).reduce((a, k) => a + d[k], 0) / tot; f.mineShare = (d.mine || 0) / tot;
        f.movingShare = allT ? 1 - allStill / allT : 1;
        f.wset = st.weapons.map(q => q.k);
        f.wtags = st.weapons.map(q => S.WEAPONS[q.k].tags);
        return f;
      },
      end(st) { return this.now(st); },
    };
  }
  const has = (f, k) => (f.wset || []).includes(k);
  const tagged = (f, t) => (f.wtags || []).some(ts => ts.includes(t));
  const onlyTag = (f, t) => (f.wtags || []).length > 0 && f.wtags.every(ts => ts.includes(t));
  // [ship id, what the panel says, the test, progress as [value, target] for the panel's "BEST"]
  const COND = [
    ['flint', 'STREAM AS MAIN WITH A BLAST WEAPON, TO WAVE 12', f => f.main === 'stream' && tagged(f, 'blast') && f.w >= 12, f => [f.main === 'stream' && tagged(f, 'blast') ? f.w : 0, 12]],
    ['harrow', 'MINES DO A FIFTH OF THE DAMAGE, TO WAVE 10', f => f.mineShare >= 0.2 && f.w >= 10, f => [Math.round(100 * f.mineShare), 20, '%']],
    ['skiff', 'ONLY STREAM WEAPONS, TO WAVE 12', f => onlyTag(f, 'stream') && f.w >= 12, f => [onlyTag(f, 'stream') ? f.w : 0, 12]],
    ['dredge', 'EARN 1,500 COINS IN ONE WAVE', f => f.waveEarn >= 1500, f => [f.waveEarn, 1500]],
    ['gilt', 'A MULTIPLIER OF X50,000', f => f.best >= 50000, f => [Math.floor(f.best), 50000]],
    ['drifter', 'TO WAVE 12 WITHOUT A REROLL OR A LOCK', f => f.rerolls === 0 && f.locks === 0 && f.w >= 12, f => [f.rerolls === 0 && f.locks === 0 ? f.w : 0, 12]],
    ['magpie', 'LEAVE A SHOP WITH 1,000 COINS', f => f.coinsOut >= 1000, f => [f.coinsOut, 1000]],
    ['ledger', 'TURRETS DO 40% OF THE DAMAGE, TO WAVE 10', f => f.turretShare >= 0.4 && f.w >= 10, f => [Math.round(100 * f.turretShare), 40, '%']],
    ['brace', 'NEVER MORE THAN TWO WEAPONS, TO WAVE 10', f => f.wmax <= 2 && f.w >= 10, f => [f.wmax <= 2 ? f.w : 0, 10]],
    ['comet', 'TO WAVE 12 ON THE MOVE 90% OF THE TIME', f => f.movingShare >= 0.9 && f.w >= 12, f => [f.movingShare >= 0.9 ? f.w : 0, 12]],
    ['glacier', 'HOLD A WAVE FROM 8 ON STANDING STILL HALF OF IT', f => f.stillWave >= 0.5, f => [Math.round(100 * f.stillWave), 50, '%']],
    ['kiln', 'BLAST AS MAIN WITH THREE WEAPONS OR FEWER, TO WAVE 12', f => f.main === 'blast' && f.wmax <= 3 && f.w >= 12, f => [f.main === 'blast' && f.wmax <= 3 ? f.w : 0, 12]],
    ['bastion', 'FIELD AS MAIN, TO WAVE 15', f => f.main === 'field' && f.w >= 15, f => [f.main === 'field' ? f.w : 0, 15]],
    ['moth', 'DESTROY 300 OF THE TOUGH KINDS IN ONE RUN', f => f.tough >= 300, f => [f.tough, 300]],
    ['wisp', 'EDGE AS MAIN WITH A STREAM WEAPON, TO WAVE 12', f => f.main === 'edge' && tagged(f, 'stream') && f.w >= 12, f => [f.main === 'edge' && tagged(f, 'stream') ? f.w : 0, 12]],
    ['spark', '3,000 BLASTS IN ONE RUN', f => f.blasts >= 3000, f => [f.blasts, 3000]],
    ['cutpurse', '3,000 KILLS CLOSE TO THE SHIP IN ONE RUN', f => f.close >= 3000, f => [f.close, 3000]],
    ['pedlar', 'TO WAVE 15 WITHOUT A REPAIR', f => f.repairs === 0 && f.w >= 15, f => [f.repairs === 0 ? f.w : 0, 15]],
    ['tether', 'A LEASH AT TIER III', f => (f.tiers.leash || 0) >= 3, f => [f.tiers.leash || 0, 3]],
    ['eddy', 'A VORTEX AT TIER III', f => (f.tiers.vortex || 0) >= 3, f => [f.tiers.vortex || 0, 3]],
    ['surveyor', 'FIELD AS MAIN: HOLD A WAVE FROM 8 ON STANDING STILL A THIRD OF IT', f => f.main === 'field' && f.stillWave >= 0.33, f => [f.main === 'field' ? Math.round(100 * f.stillWave) : 0, 33, '%']],
    ['petard', 'FIELD AS MAIN WITH A BLAST WEAPON, TO WAVE 12', f => f.main === 'field' && tagged(f, 'blast') && f.w >= 12, f => [f.main === 'field' && tagged(f, 'blast') ? f.w : 0, 12]],
    ['whip', 'A LEASH AND A SCATTER TOGETHER, TO WAVE 12', f => has(f, 'leash') && has(f, 'scatter') && f.w >= 12, f => [has(f, 'leash') && has(f, 'scatter') ? f.w : 0, 12]],
    ['goad', 'HOLD A SWARM OR STAMPEDE WAVE FROM WAVE 10 ON WITHOUT A HIT', f => f.quietMod.includes('swarm') || f.quietMod.includes('stampede'), f => [f.quietMod.includes('swarm') || f.quietMod.includes('stampede') ? 1 : 0, 1]],
    ['halo', 'A FLARE AT TIER III', f => (f.tiers.flare || 0) >= 3, f => [f.tiers.flare || 0, 3]],
    ['seine', 'GATHER 50,000 SHARDS IN ONE RUN', f => f.got >= 50000, f => [f.got, 50000]],
    ['fencer', 'A GLAIVE AT TIER III', f => (f.tiers.glaive || 0) >= 3, f => [f.tiers.glaive || 0, 3]],
    ['trawler', 'A WAVE FROM 8 ON WITH 95% OF ITS SHARDS GATHERED', f => f.cleanWave >= 8, f => [f.cleanWave, 8]],
    ['plinth', 'HOLD A WAVE FROM 8 ON STANDING STILL 70% OF IT', f => f.stillWave >= 0.7, f => [Math.round(100 * f.stillWave), 70, '%']],
    ['claymore', '1,000 KILLS WITHIN ONE SECOND', f => f.burst >= 1000, f => [f.burst, 1000]],
    ['drover', 'FIELD WITH SIX PARTS', f => (f.fams.field || 0) >= 6, f => [f.fams.field || 0, 6]],
    ['mason', 'A PALISADE AT TIER III', f => (f.tiers.palisade || 0) >= 3, f => [f.tiers.palisade || 0, 3]],
    ['brazier', 'A MORTAR AND A TURRET TOGETHER, TO WAVE 15', f => has(f, 'mortar') && has(f, 'post') && f.w >= 15, f => [has(f, 'mortar') && has(f, 'post') ? f.w : 0, 15]],
    ['bursar', 'HOARD AS MAIN WITH A CAIRN, TO WAVE 15', f => f.main === 'hoard' && has(f, 'cairn') && f.w >= 15, f => [f.main === 'hoard' && has(f, 'cairn') ? f.w : 0, 15]],
    ['mire', 'EDGE WITH SIX PARTS', f => (f.fams.edge || 0) >= 6, f => [f.fams.edge || 0, 6]],
    ['furnace', 'A CLEAR WITH BLAST AS MAIN', f => f.clear && f.main === 'blast', f => [f.main === 'blast' ? f.w : 0, 21]],
  ];
  const BY = Object.fromEntries(COND.map(c => [c[0], { say: c[1], test: c[2], prog: c[3] }]));
    // the conditions a run meets now, of those in `ids` (the ships still shut); call it now and then and at the end
  const met = (t, st, ids) => { const f = t.now(st); return ids.filter(id => BY[id] && BY[id].test(f)); };
  const api = { FIRST, COND, BY, track, met };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SWATH_UNLOCKS = api;
})(typeof window !== 'undefined' ? window : globalThis);
