// SWATH — simulated players. Each returns the input for one tick, for every phase of a run.
(function (root) {
  'use strict';
  const S = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.SWATH;
  const C = S.C;
  const DIRS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const R2 = 0.7071067811865476;
  function mk(seed) { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---- shop and menus. The shop refills a slot when it is bought from, so a shopper keeps buying until
  // nothing on offer is worth its price or the purse is empty.
  const ITEM_W = { homing: 5, caliber: 8, over: 7, hot: 7, burst: 7, pierce: 6, split: 6, bait: 6, heavy: 5, magnet: 5, reactor: 4, mend: 4, amber: 4, bounce: 4, weak: 4, barrel: 3, plate: 3, thrust: 3, far: 1, keel: 1, head: 0, glass: 0,
    payload: 4, fuse: 3, frag: 5, reactive: 3, depot: 5, snare: 3, beacon: 3, choke: 3, prism: 3, lode: 4, rack: 4, grudge: 3,
    tracer: 4, hollow: 4, powder: 3, nest: 3, scrap: 3, spur: 4, tally: 4, greed: 3, tinder: 3, caltrops: 3, strafe: 4, shock: 3, cluster: 4, relay: 3, tripwire: 3, crater: 3, spill: 3, perimeter: 3, longshot: 3, quick: 3, kindle: 3, tender: 3, overwatch: 3, groundwork: 3, salvage: 3, crowbar: 3, hands: 3, rifling: 3, grapnel: 3, resin: 3, loader: 3 };   // (milestone 1: weights set by hand, not measured)
  const WEAPON_W = { pulse: 6, scatter: 5, lance: 5, blades: 6, mortar: 6, mine: 4, post: 4, glaive: 5, anchor: 4, rampart: 4, censer: 5, toll: 3, coffer: 4, siphon: 5, arc: 5, bramble: 4, leash: 4, vortex: 5, flare: 5, dragnet: 5, palisade: 4, cairn: 4 };   // (post was missing: a plain shopper never took a POST into a free slot)
  // what one more part of a family is worth now: most when it switches on the family's next effect
  function stepValue(st, f) { const n = st.d.fam[f]; return S.C.FAM_AT.includes(n + 1) ? 6 : st.held && st.main !== f ? 0 : 2; }   // (a part always makes the MAIN family's effects larger)
  function plainValue(st, o, opt) {
    if (o.kind === 'weapon') { if (opt.wonly && !opt.wonly.includes(o.id)) return 0; const fit = S.weaponFit(st, o.id, o.tier); return fit === 'merge' ? 12 + o.tier : fit === 'slot' ? WEAPON_W[o.id] + 3 + 3 * o.tier : 0; }
    if (!S.itemOk(st, o.id)) return 0;
    if (opt.ban && opt.ban.includes(o.id)) return 0;
    // the screen (tests/screen.cjs) and prefer_ policies: an item banned, or preferred: worth 5 more, still below a weapon
    // merge, and never where the plain shopper refuses it to keep its hull
    if (opt.pref && opt.pref[o.id]) { if (opt.pref[o.id] < 0) return 0; const v = itemValue(st, o, opt); return v === 0 && ITEM_W[o.id] ? 0 : Math.min(11.5, Math.max(v, ITEM_W[o.id] || 0) + 5); }
    return itemValue(st, o, opt);
  }
  function itemValue(st, o, opt) {
    if (opt.want && opt.want.includes(o.id)) return 20;                                  // a probe: these first, the rest as usual
    if (opt.only) return o.id === opt.only ? 20 : (ITEM_W[o.id] || 0) * 0.5;            // a probe: one item at every chance
    const hull = st.d.maxhp;
    if (o.id === 'over' || o.id === 'reactive') return hull > 8 ? ITEM_W[o.id] : 0;      // do not trade away the last of the hull
    if (o.id === 'thrust') return hull > 8 ? 3 : 0;
    if (o.id === 'plate') { const want = 9 + st.wave * 0.9; return hull < want - 3 ? 11 : hull < want ? 8 : 3; }   // hull has to keep up with the waves
    if (o.id === 'mend') return 7;
    if (o.id === 'glass') return opt.glass ? 5 : 0;
    // (A4) the items whose worth is the state of the run: valued by that state, not by a fixed weight
    if (!opt.blind) {
      const has = (...k) => st.weapons.some(w => k.includes(w.k)), empty = st.d.slots - st.weapons.length;
      if (o.id === 'rack') return empty > 0 && st.wave >= 3 ? 4 + 2 * empty : 0;             // only while slots stay empty
      if (o.id === 'beacon') return has('post', 'mine') ? 7 : 0;                           // only with turrets or mines on the floor
      if (o.id === 'frag') return has('mortar', 'mine') ? 5 : 0;                               // blasts to throw them from
      if (o.id === 'payload') return has('mortar', 'mine') ? 6 : 0;
      if (o.id === 'prism') return st.d.th.hoard ? 6 : 1;
      if (o.id === 'grudge') return hull >= 10 ? 5 : 2;                                     // a deep hull has room to be wounded
      // (milestone 6) the turret items: only with turrets to work on; CROWBAR once the shielded kinds come
      if (o.id === 'tender' || o.id === 'overwatch' || o.id === 'groundwork' || o.id === 'salvage') return has('post', 'cairn') || st.d.th.field >= 1 || st.d.tr.muster || st.d.tr.foothold || st.d.tr.benchmark ? 6 : 0;
      if (o.id === 'crowbar') return st.wave >= 8 ? 5 : 1;
    }
    return ITEM_W[o.id] || 0;
  }
  // opt.fam: a shopper committed to one family. Its parts are worth more, and more still when one switches on the
  // family's next effect; everything else is worth less, hull excepted. A weapon already carried is still merged.
  function offerValue(st, o, opt) {
    const v = plainValue(st, o, opt);
    if (!opt.fam || v <= 0) return v;
    const tags = o.kind === 'weapon' ? S.WEAPONS[o.id].tags : S.ITEMS[o.id].tags, own = o.kind === 'weapon' ? st.weapons.some(w => w.k === o.id) : !!st.items[o.id];
    const held = st.held && st.main === opt.fam;
    if (tags.includes(opt.fam)) return v + (own ? 0 : stepValue(st, opt.fam) + (held ? 1 : 6));
    if (held) return v;                                       // the family is held: from here it shops as the plain shopper does
    // until then a new part of another family is refused when it would take the MAIN place
    if (!own && tags.some(t => st.d.fam[t] + 1 > Math.max(S.C.FAM_AT[0], st.d.fam[opt.fam]))) return 0;
    return v;
  }
  function menuMove(st, opt) {
    if (st.phase === 'ship') return { act: { i: opt.ship || 0, level: opt.level } };
    if (st.phase !== 'shop') return {};
    if (opt.shop === 'none') return { act: { t: 'go' } };
    if (opt.shop === 'random') {   // buys whatever it can afford, chosen by the state's own hash: no preference at all
      const can = st.shop.offers.map((o, i) => i).filter(i => { const o = st.shop.offers[i]; return o.price <= st.money && (o.kind === 'weapon' ? S.weaponFit(st, o.id, o.tier) : S.itemOk(st, o.id)); });
      if (st.p.hp <= st.d.maxhp * 0.5 && st.p.hp < st.d.maxhp && S.repairCost(st) <= st.money) return { act: { t: 'repair' } };
      return can.length ? { act: { t: 'buy', i: can[(st.money + st.stats.bought * 7 + st.wave) % can.length] } } : { act: { t: 'go' } };
    }
    const offers = st.shop.offers;
    // hull first when it is low
    if (opt.shop !== 'first' && st.d.maxhp - st.p.hp >= st.d.repairAmt && st.p.hp <= Math.max(4, st.d.maxhp * 0.6) && S.repairCost(st) <= st.money) return { act: { t: 'repair' } };
    let best = -1, bv = 0;
    offers.forEach((o, i) => { const v = opt.shop === 'first' ? (o.price > st.money || (o.kind === 'weapon' && !S.weaponFit(st, o.id, o.tier)) || (o.kind === 'item' && !S.itemOk(st, o.id)) ? 0 : 9 - i) : offerValue(st, o, opt); if (v > bv && o.price <= st.money) { bv = v; best = i; } });
    // DEEPEN is weighed against the best card on the shelf (opt.deep: how much a part of MAIN is worth to this shopper)
    // (a DEEPEN buys the parts up to the next change: worth a threshold's value when it reaches one)
    if (opt.shop !== 'first' && st.main && S.deepCost(st) <= st.money && (opt.deep === undefined ? 3 : opt.deep) + (S.C.FAM_AT.includes(st.d.fam[st.main] + S.deepStep(st)) ? 6 : 2) > bv) return { act: { t: 'deepen' } };
    if (best >= 0) return { act: { t: 'buy', i: best } };
    if (opt.shop === 'first') return { act: { t: 'go' } };
    // keep a merge we cannot afford yet
    if (st.d.lock) for (let i = 0; i < 4; i++) { const o = offers[i]; if (!o.locked && o.kind === 'weapon' && S.weaponFit(st, o.id, o.tier) === 'merge' && o.price > st.money) return { act: { t: 'lock', i } }; }
    const cost = S.rerollCost(st), cheapest = Math.min(...offers.map(o => o.price));
    if (st.shop.rerolls < (opt.fam && !st.held ? 3 : 10) && st.money >= cost + cheapest) return { act: { t: 'reroll' } };
    if (st.p.hp < st.d.maxhp && S.repairCost(st) <= st.money) return { act: { t: 'repair' } };   // spend what is left on hull
    return { act: { t: 'go' } };
  }

  // ---- movement: score nine moves by where they put the ship a little later
  function nearby(st) {
    const p = st.p, out = [];
    for (const e of st.enemies) {
      const lunge = (e.kind === 'charger' && (e.mode === 1 || e.mode === 2)) || e.kind === 'boss';
      const dx = e.x - p.x, dy = e.y - p.y;
      if (lunge || dx * dx + dy * dy < 240 * 240) out.push(e);
    }
    return out;
  }
  function evalDir(st, dir, o, near) {
    const p = st.p, sp = C.PSPEED * st.d.speed, n = dir[0] && dir[1] ? R2 : 1;
    let cost = 0;
    for (const h of o.hs) {
      const px = Math.max(C.PR, Math.min(C.W - C.PR, p.x + dir[0] * n * sp * h)), py = Math.max(C.PR, Math.min(C.H - C.PR, p.y + dir[1] * n * sp * h));
      for (const e of near) {
        let ex, ey;
        const lunge = (e.kind === 'charger' && (e.mode === 1 || e.mode === 2)) || (e.kind === 'boss' && (e.mode === 'wind' || e.mode === 'dash'));
        if (lunge) {
          // distance to the lunge line
          const len = e.kind === 'boss' ? 470 : 365, rx = px - e.x, ry = py - e.y;
          let k = rx * e.fx + ry * e.fy; k = k < 0 ? 0 : k > len ? len : k;
          const dx = rx - e.fx * k, dy = ry - e.fy * k, d = Math.sqrt(dx * dx + dy * dy) - e.r - C.PR;
          if (d < o.margin) cost += (o.margin - d) * (o.margin - d) * 3;
          continue;
        }
        if (e.kind === 'launcher' || e.kind === 'boss' || e.fly > 0) { ex = e.x + e.vx * h; ey = e.y + e.vy * h; }
        else { const dx = px - e.x, dy = py - e.y, l = Math.sqrt(dx * dx + dy * dy) || 1, mv = Math.min(l, e.sp * st.d.espeed * (st.od ? 1 + st.d.odHaste : 1) * h); ex = e.x + dx / l * mv; ey = e.y + dy / l * mv; }
        const dx = px - ex, dy = py - ey, d = Math.sqrt(dx * dx + dy * dy) - e.r - C.PR;
        const m = e.kind === 'boss' ? o.margin * 2 : o.margin;
        if (d < m) cost += (m - d) * (m - d) * (d < 2 ? 4 : 1);
      }
      // BORER: where one has marked the ship's spot it comes up shortly (the ring on the floor); o.marks false: blind to it
      if (o.marks !== false && st.moles) for (const m of st.moles) if (m.mode === 1) { const dx = px - m.tx, dy = py - m.ty, d = Math.sqrt(dx * dx + dy * dy), R = (st.off.oldBorer ? S.BU.hit : S.BU.zone) + C.PR + 8; if (d < R) cost += 4000 + (R - d) * (R - d) * 20; }
      // (s24) a BORER's burning zone: keep out while it burns; o.marks false: blind to it too
      if (o.marks !== false && st.burns) for (const q of st.burns) if (q.life > h - 4) { const dx = px - q.x, dy = py - q.y, d = Math.sqrt(dx * dx + dy * dy), R = S.BU.zone + C.PR + 8; if (d < R) cost += 4000 + (R - d) * (R - d) * 20; }
      // LOOM's rings (S11-4): where the ring will be at this horizon; crossing it outside the gap costs; o.loops false: blind
      if (o.loops !== false && st.loops) for (const q of st.loops) {
        const R = q.R - S.LO.shrink * Math.max(0, h - Math.max(0, S.LO.tele - q.t)); if (R <= 6) continue;
        const dx = px - q.x, dy = py - q.y, d = Math.sqrt(dx * dx + dy * dy), m = Math.abs(d - R) - S.LO.band - C.PR;
        if (m < 12 && !S.inGap(q, px, py)) cost += 3000 + (12 - m) * (12 - m) * 20;
        // inside a ring that will close soon, make for the gap
        if (d < R && R < 120) { const gx = q.x + q.gx * R, gy = q.y + q.gy * R; cost += Math.sqrt((px - gx) * (px - gx) + (py - gy) * (py - gy)) * 4; }
      }
      // SAPPER's traps (S11-10): where one has landed or is landing (S13-1: about to go off, its blast); o.traps false: blind to them
      if (o.traps !== false && st.traps) for (const q of st.traps) { if (q.u && o.utraps === false) continue;   // (Z5) o.utraps false: blind to an URCHIN's traps only
        const qx = q.fly > 0 ? q.tx : q.x, qy = q.fly > 0 ? q.ty : q.y, dx = px - qx, dy = py - qy, d = Math.sqrt(dx * dx + dy * dy), R = (q.fly <= 0 && q.arm <= 0 && q.life < S.SA.warn + 15 ? S.SA.boom : S.SA.r) + C.PR + 10; if (d < R) cost += 3000 + (R - d) * (R - d) * 20; }
      if (o.warns) for (const w of st.warns) if (w.t <= h + 6) { const dx = px - w.x, dy = py - w.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 34) cost += (34 - d) * (34 - d); }
      const wall = Math.min(px, C.W - px, py, C.H - py);
      if (wall < 50) cost += (50 - wall) * o.wall;
    }
    // what the move is for: shards while they last, otherwise a firing position
    const h = o.hs[o.hs.length - 1];
    const fx = Math.max(C.PR, Math.min(C.W - C.PR, p.x + dir[0] * n * sp * h)), fy = Math.max(C.PR, Math.min(C.H - C.PR, p.y + dir[1] * n * sp * h));
    let gain = 0;
    if (o.greed > 0) for (let i = 0, step = Math.max(1, Math.floor(st.shards.length / 120)); i < st.shards.length; i += step) {
      const s = st.shards[i];
      const d0 = Math.sqrt((p.x - s.x) * (p.x - s.x) + (p.y - s.y) * (p.y - s.y));
      if (!s.pull && d0 / sp > s.life) continue;
      const d = Math.sqrt((fx - s.x) * (fx - s.x) + (fy - s.y) * (fy - s.y));
      gain += o.greed * step * 60 / (d + 40) * (s.v || 1);   // (a cache shard is worth CACHE_V)
    }
    // things worth going to: a leech holding shards, a hive that will not stop breeding
    if (o.hunt) for (const e of st.enemies) { if (e.kind !== 'leech' && e.kind !== 'hive' && e.kind !== 'sapper' && e.kind !== 'dome') continue; if (!o.hunt.includes(e.kind)) continue; if (e.kind === 'sapper' && !st.posts.length && !st.mines.length) continue; const d = Math.sqrt((fx - e.x) * (fx - e.x) + (fy - e.y) * (fy - e.y)); gain += o.greed * (e.kind === 'hive' ? 14 : e.kind === 'dome' ? 10 : e.kind === 'sapper' ? 3 : 3 + e.eaten) * 60 / (Math.max(0, d - (e.kind === 'sapper' ? 60 : e.kind === 'dome' ? S.DO.open - 30 : 120)) + 40); }   // (a dome: in to inside its opening reach)   // (a sapper only while there is a floor to lose, and only near)
    // POST: fight on the ground your turrets cover
    if (o.posts && st.posts) for (const q of st.posts) { const d = Math.sqrt((fx - q.x) * (fx - q.x) + (fy - q.y) * (fy - q.y)); if (d < 180) gain += o.posts; }
    // weapons that work at one distance: count what the move keeps inside each band (centre distance, after
    // the enemies have closed in for the short horizon)
    if (o.bands) {
      const hb = o.hs[0], bx = Math.max(C.PR, Math.min(C.W - C.PR, p.x + dir[0] * n * sp * hb)), by = Math.max(C.PR, Math.min(C.H - C.PR, p.y + dir[1] * n * sp * hb));
      for (const b of o.bands) {
        let c = 0;
        for (const e of near) {
          if (e.kind === 'boss') continue;
          let ex = e.x, ey = e.y;
          if (e.kind === 'launcher' || e.fly > 0) { ex += e.vx * hb; ey += e.vy * hb; }
          else if (e.kind !== 'hive') { const dx = bx - e.x, dy = by - e.y, l = Math.sqrt(dx * dx + dy * dy) || 1, mv = Math.min(l, e.sp * st.d.espeed * (st.od ? 1 + st.d.odHaste : 1) * hb); ex += dx / l * mv; ey += dy / l * mv; }
          const d = Math.sqrt((bx - ex) * (bx - ex) + (by - ey) * (by - ey));
          if (d >= b[0] - e.r && d <= b[1] + e.r) c += e.kind === 'chaser' ? 1 : 3;
        }
        gain += b[2] * Math.min(c, b[3]);
      }
    }
    // BOWSPRIT: the guns fire where the ship last flew, so the move is also the aim
    if (o.aim && st.d.heading && st.enemies.length) {
      const ux = dir[0] || dir[1] ? dir[0] * n : p.fx, uy = dir[0] || dir[1] ? dir[1] * n : p.fy, range = 300 * st.d.range;
      let c = 0;
      for (const e of st.enemies) { const dx = e.x - p.x, dy = e.y - p.y, al = dx * ux + dy * uy; if (al <= 0 || al > range) continue; const pe = Math.abs(dx * uy - dy * ux); if (pe < e.r + 16) c += e.kind === 'chaser' ? 1 : 3; }
      gain += o.aim * Math.min(c, 8);
    }
    // MINE: keep the mines between the ship and what follows it
    if (o.mines && st.mines.length) {
      let c = 0; const m0 = Math.max(0, st.mines.length - 14);
      for (let i = 0, k = 0; i < near.length && k < 16; i++) {
        const e = near[i]; if (e.kind === 'hive' || e.kind === 'boss') continue; k++;
        const sx = fx - e.x, sy = fy - e.y, sl = sx * sx + sy * sy || 1;
        for (let j = m0; j < st.mines.length; j++) { const m = st.mines[j]; let t = ((m.x - e.x) * sx + (m.y - e.y) * sy) / sl; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = e.x + sx * t - m.x, dy = e.y + sy * t - m.y; if (dx * dx + dy * dy < (e.r + 10) * (e.r + 10)) { c++; break; } }
      }
      gain += o.mines * c;
    }
    // CROSSLINK: stand so that what follows the ship has to cross a beam
    if (o.links) {
      const L = S.links(st); let c = 0;
      if (L.length) for (let i = 0, k = 0; i < near.length && k < 16; i++) {
        const e = near[i]; if (e.kind === 'hive' || e.kind === 'boss') continue; k++;
        for (const [x0, y0, x1, y1] of L) { const d1 = (x1 - x0) * (e.y - y0) - (y1 - y0) * (e.x - x0), d2 = (x1 - x0) * (fy - y0) - (y1 - y0) * (fx - x0), d3 = (fx - e.x) * (y0 - e.y) - (fy - e.y) * (x0 - e.x), d4 = (fx - e.x) * (y1 - e.y) - (fy - e.y) * (x1 - e.x); if (d1 * d2 < 0 && d3 * d4 < 0) { c++; break; } }
      }
      gain += o.links * c;
    }
    // a fortress (o.hold): holds one spot (the middle) and leaves it only for what costs more than the distance (s9)
    if (o.hold) gain -= o.hold * Math.sqrt((fx - C.W / 2) * (fx - C.W / 2) + (fy - C.H / 2) * (fy - C.H / 2));
    if (st.enemies.length) {
      let nd = 400;
      for (const e of near) { const d = Math.sqrt((fx - e.x) * (fx - e.x) + (fy - e.y) * (fy - e.y)) - e.r; if (d < nd) nd = d; }
      gain -= Math.abs(nd - o.stand) * o.standW;
    } else gain -= (Math.abs(fx - C.W / 2) + Math.abs(fy - C.H / 2)) * 0.01;
    return cost - gain;
  }
  // movement that suits the loadout (o.fit): each weapon that works at one distance, on prepared ground or by
  // the ship's heading adds its term, weighted by its share of the tiers owned
  const FIT = { blades: 9, scatter: 5, mines: 4, posts: 4, aim: 14, links: 5, hoard: 1.6, anchor: 30 };
  function fitOpts(st, o) {
    const wt = {}; let tot = 0; for (const w of st.weapons) { wt[w.k] = (wt[w.k] || 0) + w.tier; tot += w.tier; }
    const q = Object.assign({}, o), sh = (k) => (wt[k] || 0) / (tot || 1), K = Object.assign({}, FIT, o.fitK);
    q.bands = [];
    if (wt.blades) q.bands.push([S.WEAPONS.blades.orbit - 10, S.WEAPONS.blades.orbit + 10, K.blades * sh('blades'), 10]);
    if (wt.scatter) q.bands.push([50, 0.75 * S.WEAPONS.scatter.range * st.d.range, K.scatter * sh('scatter'), 10]);
    if (wt.mine) q.mines = K.mines * sh('mine');
    if (wt.post) q.posts = K.posts * sh('post');
    if (wt.glaive) q.bands.push([60, 0.5 * S.WEAPONS.glaive.range * st.d.range, K.scatter * sh('glaive'), 10]);   // GLAIVE: within its throw
    if (wt.anchor) q.still = K.anchor * sh('anchor');                                                                                                     // ANCHOR: keep still while it is safe
    if (wt.toll || wt.censer) q.greed = o.greed * (1 + 0.6 * (sh('toll') + sh('censer')));                        // HOARD weapons feed on shards
    if (st.d.heading) q.aim = K.aim;
    if (st.d.th.field >= 1) { q.posts = (q.posts || 0) + K.posts * 0.5; if (st.d.th.field >= 2) q.links = K.links; }
    if (st.d.th.hoard >= 1) q.greed = o.greed * K.hoard;       // a HOARD build lives in overdrive: shards weigh more
    if (wt.siphon) { q.bands.push([40, 0.8 * S.WEAPONS.siphon.range * st.d.range, K.scatter * sh('siphon'), 10]); q.greed = (q.greed || o.greed) * (1 + 0.4 * sh('siphon')); }   // SIPHON: within its reach, and its shards
    if (st.d.tr.wardline) q.posts = (q.posts || 0) + K.posts;   // WARD LINE: fight beside the turrets
    if (wt.leash) q.bands.push([40, 0.6 * S.WEAPONS.leash.range * st.d.range, K.scatter * sh('leash'), 10]);   // (milestone 4) LEASH: keep the crowd near, so the lines sweep it
    if (st.d.tr.benchmark) q.still = (q.still || 0) + K.anchor * 0.5;   // BENCHMARK: stand still while it is safe, to lay turrets
    // (milestone 5) FLARE: the crowd where its bolts burst; KEEPAWAY: the crowd past 200; ROOTED: stand while it is safe
    if (wt.flare) q.bands.push([0.7 * S.WEAPONS.flare.range * st.d.range, 1.05 * S.WEAPONS.flare.range * st.d.range, K.scatter * sh('flare'), 10]);
    if (st.d.tr.keepaway) q.bands.push([210, 330, K.scatter * 0.6, 10]);
    if (st.d.tr.rooted) q.still = (q.still || 0) + K.anchor * 0.5;
    // (milestone 6) CAIRN: fight near the cairns (and their shards draw it back); BACKDRAFT: the crowd within 150
    if (wt.cairn) q.posts = (q.posts || 0) + K.posts * sh('cairn');
    if (st.d.tr.backdraft) q.bands.push([60, 150, K.scatter * 0.5, 10]);
    const close = Math.max(sh('blades') + sh('scatter') * 0.5, st.d.tr.brawler ? 0.6 : 0, st.d.tr.closeguard || st.d.tr.pickpocket || st.d.tr.pointcharge ? 0.6 : 0, st.d.tr.feint || st.d.tr.underfoot ? 0.4 : 0);   // (milestone 6: UNDERFOOT)   // BRAWLER, CLOSE GUARD, PICKPOCKET, POINT CHARGE, FEINT: close work pays   // BRAWLER, CLOSE GUARD, PICKPOCKET: close work pays
    q.stand = o.stand - (o.stand - 60) * Math.min(1, close);
    return q;
  }
  function mover(seed, o0) {
    const r = mk(seed + 77);
    let held = DIRS[0], wait = 0, o = o0, key = '';
    return (st) => {
      if (st.phase !== 'wave') { held = DIRS[0]; wait = 0; key = ''; return menuMove(st, o0); }
      if (o0.fit && !key) { key = 'x'; o = fitOpts(st, o0); }
      if (wait > 0) { wait--; return { x: held[0], y: held[1] }; }
      let best = held, bv = Infinity; const near = nearby(st);
      for (const d of DIRS) { const v = evalDir(st, d, o, near) + (o.noise ? r() * o.noise : 0) - (d === held ? o.stick : 0) - (d === DIRS[0] && o.still ? o.still : 0); if (v < bv) { bv = v; best = d; } }
      held = best; wait = o.every - 1;
      return { x: best[0], y: best[1] };
    };
  }
  const STRONG = { hs: [6, 14, 26], margin: 34, greed: 1, stand: 110, standW: 0.02, wall: 0.4, warns: true, every: 1, noise: 0, stick: 0.5, shop: 'smart', glass: false };
  const HUMAN = { hs: [14, 28], margin: 38, greed: 5, stand: 150, standW: 0.02, wall: 0.6, warns: false, every: 9, noise: 30, stick: 6, shop: 'smart', glass: false };

  const api = {
    idle: () => (st) => (st.phase === 'wave' ? {} : menuMove(st, { shop: 'none' })),
    // one repeated input: fly a fixed loop around the arena, buy the first thing affordable
    circle: () => (st) => {
      if (st.phase !== 'wave') return menuMove(st, { shop: 'first' });
      const p = st.p, m = 110;
      if (p.y <= m && p.x < C.W - m) return { x: 1, y: 0 }; if (p.x >= C.W - m && p.y < C.H - m) return { x: 0, y: 1 };
      if (p.y >= C.H - m && p.x > m) return { x: -1, y: 0 }; if (p.x <= m && p.y > m) return { x: 0, y: -1 };
      return { x: 0, y: -1 };
    },
    // nearest target: straight to the closest shard, whatever is in the way
    greedy: () => (st) => {
      if (st.phase !== 'wave') return menuMove(st, { shop: 'first' });
      let b = null, bd = 1e9; for (const s of st.shards) { const d = (s.x - st.p.x) * (s.x - st.p.x) + (s.y - st.p.y) * (s.y - st.p.y); if (d < bd) { bd = d; b = s; } }
      if (!b) return {};
      return { x: Math.abs(b.x - st.p.x) > 4 ? Math.sign(b.x - st.p.x) : 0, y: Math.abs(b.y - st.p.y) > 4 ? Math.sign(b.y - st.p.y) : 0 };
    },
    fleer: (seed) => mover(seed, Object.assign({}, STRONG, { greed: 0, stand: 260 })),
    human: (seed, o) => mover(seed, Object.assign({}, HUMAN, o)),
    strong: (seed, o) => mover(seed, Object.assign({}, STRONG, o)),
    menuMove, evalDir, STRONG, HUMAN,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SWATH_BOTS = api;
})(typeof self !== 'undefined' ? self : this);
