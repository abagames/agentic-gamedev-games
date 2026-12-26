// DAWN LINE — core simulation on one continuous, world-space course (pure, no DOM).
// Ship state lives in TRACK SPACE: s = distance along the road, x = lateral offset (m, +right).
// The course is laid out in WORLD space ahead of time (px, y, pz per 5 m sample) so that
// places seen in the distance are real places you will reach later.
(function (root) {
  'use strict';

  const C = {
    SEG: 5, W: 12, SHIP_HALF: 1.4,
    ZONE_TIME: 10, V0: 60, DV: 6, ZONE_RAMP: 1.0,
    // the run ends at dawn on reaching DAWN_ZONE (b23); energy left then scores DAWN_PER_E a point
    DAWN_ZONE: 100, DAWN_PER_E: 2000,
    STEER_A0: 55, STEER_EXP: 0.6, DAMP: 5,
    BRAKE_SPEED: 0.9,
    // anti-gravity handling: the nose (psi, relative to the road) turns with yaw inertia, the travel
    // direction (beta) follows the nose at a finite grip rate; steady cornering limit = the old model's
    YAW_RESP: 8, ALIGN: 1.5, GRIP: 6, BRAKE_GRIP: 0.5,
    // drift: tap the inside airbrake while steering into a corner; it holds while you keep steering that way.
    // More turning than grip (DRIFT_YAW), less than the airbrake; speed between the two (DRIFT_SPEED)
    DRIFT_YAW: 1.5, DRIFT_SPEED: 0.93, DRIFT_BRAKE_YAW: 0.25, DRIFT_STEER: 0.3, DRIFT_END: 0.7, DRIFT_END_T: 0.25,
    DRIFT_ASSIST: 0.85, DRIFT_BASE_MIN: 0, DRIFT_IN: 0.25, DRIFT_OUT: 0.35, DRIFT_DZ: 0.1, DRIFT_RESP: 3, DRIFT_GRIP: 2, DRIFT_TAP: 0.25, DRIFT_AUTO: 0.25, DRIFT_AUTO_T: 0.4,
    DRIFT_KICK: 0.35, DRIFT_EXIT_T: 0.3, DRIFT_BOOST: 0.07, DRIFT_MIN_T: 0.6, DRIFT_BUFFER: 0.2, DRIFT_NEED: 0.95, ASSIST_LO: 0.8, ASSIST_HI: 1.0,
    // walls: a contact shallower than WALL_SLIDE_ANG slides along the wall instead of bouncing off it
    WALL_SLIDE_ANG: 0.1, SLIDE_COST: 12, SLIDE_SLOW: 0.97,
    // speed pads: a group every PAD_GAP_MIN..MAX seconds of expected driving, on straights or gentle curves;
    // a group is 1-4 pads PAD_STEP_MIN..MAX s apart (a line, a slalom or a sweep across the road)
    PAD_GAP_MIN: 6, PAD_GAP_MAX: 11, PAD_STEP_MIN: 0.55, PAD_STEP_MAX: 0.8,
    PAD_ZONE: 0.4, // a pad also moves the zone gauge on by this many seconds
    // signature corners: radius = FEAT_F × the steer-only limit at the zone you are expected to arrive in
    FEAT_PER_MIN: 3.5, FEAT_F_MIN: 0.72, FEAT_F_MAX: 0.92, FEAT_PAD: 0.6,
    FEAT_R_MIN: 30, LINE_W: 10.6, DEEP_A_MIN: 2.4, DEEP_A_MAX: 3.2, LEAD_R: 900, CLEAR_M: 250, // smallest road radius (m); half the usable width, taken as the line players use
    PAD_BOOST: 0.22, PAD_DECAY: 1.0, PAD_HALF: 2.6,
    // a hit costs by its angle only (not speed, so not zone): HIT_MIN just past the slide angle, rising to
    // HIT_MAX at HIT_ANG_MAX (rad) and beyond. It used to be 5 + 0.5·(speed into the wall), so at zone 35+ even
    // a 6° touch cost 19 (b9-courses s1)
    HIT_MIN: 6, HIT_MAX: 30, HIT_ANG_MAX: 0.44, SCRAPE: 20, HIT_SLOW: 0.8,
    // ordinary curves are never tighter than CURVE_FLOOR × the steer-only radius at the speed expected there, so
    // later laps stay drivable (before, by lap 4, about zone 60, curves passed what even a drift could hold)
    CURVE_FLOOR: 1.1,
    // high-speed relief, each rising linearly from zone 50 to full at zone 100 (b36, b37): the nose's return to the
    // road (ALIGN) is 1 + ALIGN_K times as strong, and the energy gain at or above full speed 1 + REGEN_K times
    ALIGN_K: 1, REGEN_K: 0.5,
    // energy is continuous (b14): at full speed for the zone it slowly rises (E_UP/s), above it (a pad's boost) faster
    // by E_K_UP per unit of excess, below it (drift, airbrake, recovering from a hit) it drains by E_K_DOWN per unit of
    // shortfall. Before b14 a clean zone gave +10 and nothing else restored energy
    // the slowdown after a hit does not drain (the hit costs by its angle). Since b18 a drift drains only as far as it was not needed: a drift that has met a corner steering could not
    // hold (driftNeed past ASSIST_HI) costs nothing, one on a bend steering could hold costs the full rate. A clean
    // drift gives back E_CLEAN
    E_UP: 1, E_K_UP: 15, E_K_DOWN: 45, E_CLEAN: 6, CLASS_EVERY: 5,
    // curve floors are sized for the speed FLOOR_DZ zones past the one expected there: a player who has fallen
    // behind arrives faster than expected
    FLOOR_DZ: 5,
    AHEAD: 16000,        // metres of course kept generated ahead of the ship (visible horizon)
    HEAD_LIMIT: 1.75,    // max heading deviation (rad) from the course's overall direction
    TIGHT_PER_LAP: 0.15, TIGHT_MIN: 0.4, EXIT_CLEAR: 300,
    // each lap the land beside the road rises (walls, ridges, mountains: terrain above the road only) by RELIEF_PER_LAP,
    // up to 1 + RELIEF_MAX (b22; drawing only: the rules read neither terrain nor height)
    RELIEF_PER_LAP: 0.2, RELIEF_MAX: 0.6,
  };
  const CLASSES = ['DRIFT', 'GLIDE', 'SURGE', 'ARC', 'NOVA', 'ION', 'FLARE', 'APEX', 'VOID', 'BEYOND'];
  // courses: a loop of scenes, driven lap after lap (the road is new each lap and tighter; see appendScene)
  const COURSES = [
    { id: 'coastal', name: 'COASTAL ROUTE', order: ['coast', 'highland', 'bridge', 'city', 'canyon', 'lake'] },
    { id: 'mountain', name: 'MOUNTAIN ROUTE', order: ['dam', 'pass', 'plateau', 'fjord', 'harbor'] },
    // long straights and pad runs to bank energy, then deep corners in twos and threes to spend it (b20)
    { id: 'desert', name: 'DESERT ROUTE', order: ['salt', 'dunes', 'mesa', 'launch', 'oasis'] },
    // from a rainy town up through the clouds to an orbital elevator, and down again to a city of waterfalls
    { id: 'sky', name: 'SKY ROUTE', order: ['rain', 'climb', 'garden', 'elevator', 'skybridge', 'cascade'] },
    // from a black beach under the sea and through the rock below it, and out again through a crater
    { id: 'deep', name: 'DEEP ROUTE', order: ['shore', 'dive', 'abyss', 'cavern', 'magma', 'crater'] },
  ];
  const ORDER = COURSES[0].order;
  const NAMES = { coast: 'SEASIDE RUN', highland: 'CLOUD HIGHLAND', bridge: 'GREAT BAY BRIDGE', city: 'NEON CITY', canyon: 'CANYON FALLS', lake: 'LAKE OF ISLANDS',
    dam: 'HIGH DAM', pass: 'SNOW PASS', plateau: 'STAR PLATEAU', fjord: 'FJORD DESCENT', harbor: 'NIGHT HARBOR',
    salt: 'SALT FLATS', dunes: 'DUNE SEA', mesa: 'MESA GORGE', launch: 'LAUNCH FIELD', oasis: 'OASIS TOWN',
    rain: 'RAIN TOWN', climb: 'SPIRE CLIMB', garden: 'CLOUD GARDENS', elevator: 'ORBITAL ELEVATOR', skybridge: 'HALO BRIDGE', cascade: 'CASCADE CITY',
    shore: 'BLACK SHORE', dive: 'TIDE GATE', abyss: 'ABYSS CITY', cavern: 'CRYSTAL HOLLOW', magma: 'MAGMA CAVERN', crater: 'CRATER ASCENT' };
  // the sky route's one cloud layer, at the same height in every scene: a ceiling over the towns, a sea under the rest
  const SKY_CLOUD = 150, SEABED = -150, SWEEP_H = 1.6;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // ---- deterministic math: sin, cos, exp and pow from + − × ÷ and sqrt only, which every engine rounds
  // alike. Math.sin and friends may differ in the last bit between browsers and Node, and one such bit
  // made a recorded run desynchronise (b5-review). Accurate to a few units in 1e-16 relative.
  const PIO2_HI = 1.5707963267341256, PIO2_LO = 6.077100506506192e-11, INV_PIO2 = 0.6366197723675814;
  function kSin(x) { const z = x * x; return x + x * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); }
  function kCos(x) { const z = x * x; return 1 - 0.5 * z + z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); }
  function quad(x) { const k = Math.round(x * INV_PIO2); return [k, (x - k * PIO2_HI) - k * PIO2_LO]; }
  function dsin(x) { const [k, r] = quad(x), q = ((k % 4) + 4) % 4; return q === 0 ? kSin(r) : q === 1 ? kCos(r) : q === 2 ? -kSin(r) : -kCos(r); }
  function dcos(x) { const [k, r] = quad(x), q = ((k % 4) + 4) % 4; return q === 0 ? kCos(r) : q === 1 ? -kSin(r) : q === 2 ? -kCos(r) : kSin(r); }
  const LN2_HI = 6.93147180369123816490e-01, LN2_LO = 1.90821492927058770002e-10, INV_LN2 = 1.44269504088896338700;
  function scale2(y, k) { while (k > 0) { y *= 2; k--; } while (k < 0) { y *= 0.5; k++; } return y; }
  function dexp(x) {
    if (x > 700) return Infinity; if (x < -745) return 0;
    const k = Math.round(x * INV_LN2), r = (x - k * LN2_HI) - k * LN2_LO; // |r| ≤ 0.35
    let s = 1, term = 1; for (let n = 1; n <= 18; n++) { term = term * r / n; s += term; }
    return scale2(s, k);
  }
  function dlog(x) { // x > 0
    let k = 0; while (x >= 1.4142135623730951) { x *= 0.5; k++; } while (x < 0.7071067811865476) { x *= 2; k--; }
    const s = (x - 1) / (x + 1), z = s * s; let sum = 0, p = s;
    for (let n = 1; n <= 41; n += 2) { sum += p / n; p *= z; }
    return 2 * sum + k * LN2_HI + k * LN2_LO;
  }
  const dpow = (a, b) => a === 0 ? 0 : dexp(b * dlog(a));
  const ease = (a, b, p) => a + (b - a) * (0.5 - dcos(Math.min(1, Math.max(0, p)) * Math.PI) / 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------- course ----------------
  function createTrack(seed, course = 0) {
    const tr = { seed, course, order: COURSES[course].order, r: rng(seed), segs: [], scenes: [], H: 0, px: 0, pz: 0, y: 12, next: 0 };
    return tr;
  }

  // curvature planner: sweeping curves whose heading stays within ±HEAD_LIMIT of the course direction,
  // so the road snakes and doubles back into view but never crosses itself
  // first sample (scene index) of curvature k that comes within CLEAR_M of earlier road or of itself, or −1
  function clearance(tr, k, ys) { // ys (deep route): heights; stretches more than 60 m apart in height may cross
    let H = tr.H, x = tr.px, z = tr.pz; const P = [];
    for (let i = 0; i < k.length; i++) { H += k[i] * C.SEG; x += dsin(H) * C.SEG; z -= dcos(H) * C.SEG; if (i % 4 === 0) P.push(x, z, i); }
    const g = tr.segs, n0 = g.length, D2 = C.CLEAR_M * C.CLEAR_M;
    for (let a = 0; a < P.length; a += 3) {
      for (let j = 0, je = Math.min(n0, n0 - 300 + P[a + 2]); j < je; j += 4) { const dx = g[j].px - P[a], dz = g[j].pz - P[a + 1]; if (dx * dx + dz * dz < D2 && !(ys && Math.abs(ys[P[a + 2]] - g[j].y) > 60)) return P[a + 2]; }
      for (let b = a + 3 * 75; b < P.length; b += 3) { const dx = P[b] - P[a], dz = P[b + 1] - P[a + 1]; if (dx * dx + dz * dz < D2 && !(ys && Math.abs(ys[P[a + 2]] - ys[P[b + 2]]) > 60)) return P[b + 2]; }
    }
    return -1;
  }
  // the tightest radius an ordinary bend may have at absolute segment i
  const floorR = (i) => { const z = expectedZone(i * C.SEG) + C.FLOOR_DZ, v = zoneSpeed(z); return C.CURVE_FLOOR * v / yawMax(v); };
  function planCurves(tr, N, o, feats = []) {
    const r = tr.r, k = new Float32Array(N);
    let i = 0, H = tr.H - (tr.wind || 0), f = 0, sw = o.sweep; // wind: whole turns made by helixes so far
    if (sw) sw.arcs = [];
    const put = (len, kap) => {
      const e = Math.min(30, Math.floor(len / 3));
      for (let q = 0; q < len && i < N; q++, i++) {
        const p = q < e ? q / e : q > len - e ? (len - q) / e : 1;
        k[i] = kap * ease(0, 1, p); H += k[i] * C.SEG;
      }
    };
    while (i < N) {
      // sweeps (sky route): n half-circles of constant radius, left and right in turn, each around something tall
      // (sw.arcs records them for the scene's objects); each wide enough to steer
      if (sw && sw.turns && i >= sw.from) { // a helix: whole turns, so the road leaves in the direction it came
        const d = r() < 0.5 ? -1 : 1, a = i, H0 = H; put(Math.round(2 * Math.PI * sw.turns * sw.R / C.SEG) + 30, d / sw.R);
        sw.arcs.push([a, i]); sw.wind = d * 2 * Math.PI * sw.turns; H = H0; put(sw.gap, 0); sw = null; continue;
      }
      if (sw && i >= sw.from) {
        const R = Math.max(sw.R, 1.3 * floorR(tr.segs.length + i)), d0 = Math.abs(H) > 0.05 ? Math.sign(H) : r() < 0.5 ? -1 : 1;
        const turn = (to) => { const A = to - H; if (Math.abs(A) > 0.1) put(Math.max(40, Math.round(Math.abs(A) * R / C.SEG) + 30), Math.sign(A) / R); };
        turn(d0 * SWEEP_H);
        // on later laps the turns are wider: the lead straight gives up its length so that the first one always fits
        put(Math.max(10, Math.min(sw.lead, N - i - Math.round(2 * SWEEP_H * R / C.SEG) - 80)), 0);
        for (let q = 0, d = -d0; q < sw.n; q++, d = -d) {
          const len = Math.round(2 * SWEEP_H * R / C.SEG) + 30; if (i + len + 40 > N) break;
          const a = i; turn(d * SWEEP_H); sw.arcs.push([a, i, d]); put(sw.gap, 0);
        }
        sw = null; continue;
      }
      if (o.aim && i >= o.aim.at) { // turn back to the course's own direction and hold it to the scene's end
        const R = Math.max(o.aim.R, floorR(tr.segs.length + i)), n = Math.abs(H) * R / C.SEG; // samples at full curvature; the eased ends add 30, or a third of a short bend
        if (n > 3) put(Math.round(n >= 60 ? n + 30 : n * 1.5), -Math.sign(H) / R);
        put(N - i, 0); continue;
      }
      if (f < feats.length && i >= feats[f].at - 60) { // signature corner: straight lead-in, then the corner
        const ft = feats[f++];
        put(Math.max(0, ft.at - i - 60), 0);
        // the radius you can drive is the road's plus what a line across the width adds, about
        // LINE_W/(1 − cos(A/2)) for a turn of A: size R so that the driven radius is ft.Rd
        const lineR = (A) => C.LINE_W / (1 - dcos(A / 2));
        // a deep corner (140–180°) that you drift through for a few seconds. So that the road never heads
        // back over itself, a gentle lead-in curve first swings the heading the other way (to d·(LIMIT − A)),
        // so the corner ends at d·LIMIT at most: a shallow bend you steer, then the deep one you drift
        const A = Math.min(2 * C.HEAD_LIMIT - 0.1, C.DEEP_A_MIN + r() * (C.DEEP_A_MAX - C.DEEP_A_MIN));
        const pre = (d) => d * (C.HEAD_LIMIT - A);
        const d = Math.abs(pre(1) - H) < Math.abs(pre(-1) - H) ? 1 : -1, dH = pre(d) - H;
        // the lead-in is a bend steering must hold too (it had a fixed radius, which passed the steer-only limit past zone 80)
        const LR = Math.max(o.leadR || C.LEAD_R, floorR(tr.segs.length + i)), leadN = Math.abs(dH) > 0.05 ? Math.max(20, Math.round(Math.abs(dH) * LR / C.SEG / 0.8)) : 0;
        const R = Math.max(C.FEAT_R_MIN, ft.Rd - lineR(A)), cornerN = Math.max(10, Math.round(A * R / C.SEG / 0.8));
        if (i + leadN + cornerN + 30 > N) continue; // no room left in this scene: no corner (never a cut-off one)
        if (leadN) put(leadN, Math.sign(dH) / LR);
        ft.entry = i;
        ft.R = R; ft.A = A;
        put(cornerN, d / R);
        ft.exit = i;
        put(30, 0);
        continue;
      }
      if (r() < o.straight) { put(o.sMin + Math.floor(r() * (o.sMax - o.sMin)), 0); continue; }
      const R = Math.max(o.rMin + r() * (o.rMax - o.rMin), floorR(tr.segs.length + i));
      let A = o.aMin + r() * (o.aMax - o.aMin);
      let dir = r() < 0.5 ? -1 : 1;
      if (H + dir * A > C.HEAD_LIMIT || H + dir * A < -C.HEAD_LIMIT) dir = -dir;
      A = Math.min(A, C.HEAD_LIMIT - dir * H);
      if (A < 0.15) { put(40, 0); continue; }
      put(Math.max(40, Math.round((A * R) / C.SEG / 0.8)), dir / R); // eased ends lose ~20% of the turn
    }
    return k;
  }
  // height by waypoints [[i, y], ...] with cosine interpolation
  function heights(N, wps) {
    // drop a waypoint that sits too close to the next one: a big height change over a short span
    // made slope spikes (33–44%) where a random waypoint met a scene's fixed ones
    wps = wps.filter((w, k) => k === 0 || k === wps.length - 1 || wps[k + 1][0] - w[0] >= 100);
    const y = new Float32Array(N);
    for (let w = 0; w < wps.length - 1; w++) {
      const [i0, y0] = wps[w], [i1, y1] = wps[w + 1];
      for (let i = i0; i < Math.min(i1, N); i++) y[i] = ease(y0, y1, (i - i0) / (i1 - i0));
    }
    for (let i = wps[wps.length - 1][0]; i < N; i++) y[i] = wps[wps.length - 1][1];
    return y;
  }

  // each scene returns length, curve plan options, waypoints, terrain(i, y) -> [n, m, f] per side, objects
  function sceneSpec(tr, kind, y0, lap = 0) {
    const r = tr.r;
    const side = r() < 0.5 ? -1 : 1;
    if (kind === 'coast') {
      const N = 1000, wps = [[0, y0]];
      for (let i = 180; i < N - 100; i += 150 + Math.floor(r() * 80)) wps.push([i, 9 + r() * 16]);
      wps.push([N, 14]);
      return { N, wps, curves: { straight: 0.3, sMin: 60, sMax: 160, rMin: 900, rMax: 2000, aMin: 0.3, aMax: 1.0 },
        terr: (i, y) => ({ sea: [-(y + 4), -(y + 9), -(y + 14)], land: [3, 30, 130] }), side, lamps: true, objs: [] };
    }
    if (kind === 'highland') {
      const N = 1500, ridge = 50 + 70 * r(), wps = [[0, y0], [330, 125], [520, 190]];
      let up = false;
      for (let i = 520 + 130; i < N - 220; i += 110 + Math.floor(r() * 70)) { wps.push([i, up ? 190 + r() * 25 : 145 + r() * 15]); up = !up; }
      wps.push([N - 180, 140], [N, 92]);
      return { N, wps, curves: { straight: 0.15, sMin: 30, sMax: 70, rMin: 450, rMax: 1000, aMin: 0.6, aMax: 2.6 },
        terr: () => ({ both: [-4, -60, ridge] }), cloud: 122, objs: [] };
    }
    if (kind === 'bridge') {
      const N = 820, a = 150, b = 670;
      return { N, wps: [[0, y0], [a, 72], [(a + b) / 2, 78], [b, 72], [N, 40]],
        curves: { straight: 0.6, sMin: 120, sMax: 200, rMin: 2600, rMax: 4000, aMin: 0.15, aMax: 0.35 },
        terr: (i, y) => (i < a - 40 ? { both: [-3, -40, -(y + 20)] } : i > b + 40 ? { both: [-3, -30, -(y + 20)] } : { both: [-(y + 18), -(y + 18), -(y + 18)] }),
        lamps: true, noFeat: () => true, objs: [{ type: 'suspension', i0: a, i1: b }] };
    }
    if (kind === 'city') {
      const N = 1100, wps = [[0, y0]];
      for (let i = 160; i < N - 100; i += 120 + Math.floor(r() * 80)) wps.push([i, 30 + r() * 24]);
      wps.push([N, 42]);
      return { N, wps, curves: { straight: 0.3, sMin: 40, sMax: 100, rMin: 380, rMax: 850, aMin: 0.4, aMax: 1.4 },
        terr: (i, y) => ({ both: [-y, -y, -y + 2] }), city: true, lamps: true,
        objs: [{ type: 'megatower', i: 520, lat: side * 260, h: 560 }, { type: 'megatower', i: 820, lat: -side * 380, h: 420 }] };
    }
    if (kind === 'canyon') {
      const N = 1300, a = N - 260, b = N - 140, wps = [[0, y0], [240, 95]];
      for (let i = 380; i < a - 60; i += 140 + Math.floor(r() * 60)) wps.push([i, 88 + r() * 16]);
      wps.push([a, 96], [b, 96], [N, 58]);
      const objs = [];
      for (let i = 260; i < a - 100; i += 120 + Math.floor(r() * 70)) objs.push({ type: 'fall', i, lat: -side * (255 + r() * 40), w: 60 + r() * 80, h: 150 + r() * 70, facing: side });
      objs.push({ type: 'arch', i0: a, i1: b });
      objs.push({ type: 'fall', i: (a + b) >> 1, lat: side * 520, w: 320, h: 230, facing: -side, big: true });
      return { N, wps, curves: { straight: 0.25, sMin: 40, sMax: 90, rMin: 500, rMax: 1100, aMin: 0.4, aMax: 1.6 },
        terr: (i, y) => (i >= a - 20 && i <= b + 20 ? { both: [-(y + 4), -(y + 4), 150] } : { wall: [120, 190, 260], river: [-(y + 3), -(y + 3), 150] }),
        side, objs, noFeat: (i) => i > a - 140 };
    }
    // ---- mountain route ----
    // the scenes with sweeps grow with the speed expected there, so that their turns and the deep corner after them
    // (which needs about `room` samples) fit on every lap
    const F = floorR(tr.segs.length + 900), room = Math.round(150 + 0.72 * F), swR = (R) => Math.max(R, 1.3 * F);
    // dam: up a valley straight at the face of a great arch dam, half a turn along its foot, under the arcs of water it
    // throws out over the road, and on up toward the pass
    if (kind === 'dam') {
      const R = swR(240), N = Math.round(600 + 0.96 * R), sw = { from: 140, R: 240, n: 1, lead: 60, gap: 50, type: 'archdam' }, half = 0.157 * R; // the dam spans 45 degrees either side of the turn's head
      return { N, wps: [[0, y0], [150, 26], [N - 260, 27], [N, 62]], side, exitClear: true, curves: { straight: 0.4, sMin: 60, sMax: 140, rMin: 900, rMax: 1800, aMin: 0.3, aMax: 0.9, sweep: sw },
        terr: (i, y) => {
          const mtn = [10, 70, 200], A = sw.arcs[0]; if (!A) return { both: mtn };
          const e = Math.abs(i - (A[0] + A[1]) / 2) - half, mix = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t), step = (a, b) => clamp((e - a) / (b - a), 0, 1);
          const pool = mix([-(y + 8), -(y + 8), 40], mtn, step(0.3 * half, 0.3 * half + 40)), out = mix(mix([-(y + 8), -(y + 8), 240], [70, 185, 260], step(-6, 6)), mtn, step(half * 0.5, half * 0.5 + 60));
          return A[2] > 0 ? { L: out, R: pool } : { L: pool, R: out }; },
        lamps: true, noFeat: () => true, objs: [] };
    }
    // pass: a climb into snow with one deep corner and an avalanche gallery, then into the front of a glacier, up a cave
    // through the ice, and out at the top, the road straightened so that the plateau's observatory stands ahead
    if (kind === 'pass') {
      const g0 = Math.round(480 + 1.3 * room), g1 = g0 + 390, N = g1 + 250, wps = [[0, y0], [260, 120], [520, 175], [g0 - 40, 218], [g0 + 190, 212], [g1 - 30, 232], [g1 + 70, 232], [N, 206]];
      const top = [12, 90], objs = [{ type: 'gallery', i0: 300 + room, i1: 352 + room, side: r() < 0.5 ? -1 : 1 }, { type: 'glacier', i0: g0, i1: g1 }];
      return { N, wps, exitClear: true, curves: { straight: 0.15, sMin: 30, sMax: 70, rMin: 600, rMax: 1100, aMin: 0.5, aMax: 1.6, aim: { at: g1 - 235, R: 480 } },
        terr: (i, y) => { const f = 240 + 0.4 * y; if (i < g0) return { both: [...top, f] }; const c = clamp((i - g1 + 2) / 8, 0, 1), m = (v, w) => v + (w - v) * c; return { both: [m(-7, -4), m(95, 6), m(250, 74)] }; },
        lamps: false, objs, featAt: () => [220], noFeat: (i) => i > 260 + room };
    }
    // plateau: a high, open table of land under the stars: half a turn around the great observatory whose beams were seen
    // from the dam, a row of dishes along the pad runs, a deep corner at the end
    if (kind === 'plateau') {
      const R = swR(250), q = Math.round(200 + 0.96 * R), N = Math.max(1150, Math.round(560 + 0.96 * R + 1.15 * room)), wps = [[0, y0], [160, 205]];
      for (let i = 360; i < N - 120; i += 140 + Math.floor(r() * 60)) wps.push([i, 198 + r() * 16]);
      wps.push([N, 196]);
      const objs = [{ type: 'dome', i: 20, lat: side * 90, rad: 13 }, { type: 'dome', i: q + 30, lat: -side * 110, rad: 20 }, { type: 'dome', i: q + 52, lat: -side * 190, rad: 13 }, { type: 'dome', i: N - 120, lat: side * 130, rad: 17 }];
      for (let k = 0; k < 6; k++) objs.push({ type: 'dish', i: q + 90 + k * 26, lat: side * 150, rad: 27, row: true });
      return { N, wps, side, exitClear: true, curves: { straight: 0.35, sMin: 60, sMax: 150, rMin: 1000, rMax: 2000, aMin: 0.2, aMax: 0.8, sweep: { from: 30, R: 250, n: 1, lead: 50, gap: 60, type: 'observatory' } },
        terr: () => ({ both: [-2, 8, 70] }), featAt: () => [N - 40 - room], objs };
    }
    // fjord: down from the heights to the sea between cliffs (falls on the cliff side), and across the
    // fjord's mouth on a cable-stayed bridge
    if (kind === 'fjord') {
      const N = 1350, a = N - 320, b = N - 140, wps = [[0, y0], [200, 140], [420, 72], [600, 38]];
      for (let i = 720; i < a - 80; i += 120 + Math.floor(r() * 60)) wps.push([i, 26 + r() * 14]);
      wps.push([a - 40, 30], [a + 40, 48], [b - 40, 48], [b + 40, 30], [N, 22]);
      const objs = [];
      for (let i = 640; i < a - 100; i += 130 + Math.floor(r() * 80)) objs.push({ type: 'fall', i, lat: -side * (230 + r() * 40), w: 40 + r() * 60, h: 160 + r() * 90, facing: side });
      objs.push({ type: 'stayed', i0: a, i1: b }, { type: 'veil', i0: 462, i1: 560, side });
      for (const [i, sd] of [[130, 1], [260, -1], [350, 1]]) objs.push({ type: 'fall', i, lat: sd * side * 245, w: 34 + r() * 26, h: 95 + r() * 30, facing: 0 });
      const cliff = (y) => [150 - y + 40, 280 - y, 380 - y], sea = (y) => [-(y + 4), -(y + 9), 300 - y];
      return { N, wps, side, curves: { straight: 0.3, sMin: 50, sMax: 120, rMin: 650, rMax: 1300, aMin: 0.3, aMax: 1.2 },
        terr: (i, y) => {
          if (i < 430) return { both: [8, 60, 180] };
          if (i >= a - 20 && i <= b + 20) return { both: [-(y + 14), -(y + 14), 300 - y] };
          return side < 0 ? { L: sea(y), R: cliff(y) } : { L: cliff(y), R: sea(y) };
        },
        lamps: false, objs, featAt: () => [640], noFeat: (i) => i > a - 160 };
    }
    // harbor: flat quays by the water; container stacks, gantry cranes, a lighthouse at the harbour mouth
    if (kind === 'harbor') {
      const N = 1000, wps = [[0, y0], [180, 22]];
      for (let i = 300; i < N - 100; i += 120 + Math.floor(r() * 80)) wps.push([i, 16 + r() * 8]);
      wps.push([N, 24]);
      const objs = [];
      for (let i = 220; i < N - 260; i += 70 + Math.floor(r() * 60)) objs.push({ type: 'crane', i, lat: side * (34 + r() * 14) });
      objs.push({ type: 'lighthouse', i: N - 160, lat: side * 140 }, { type: 'ship', i: 470, lat: side * 122, L: 340 }, { type: 'ship', i: 640, lat: side * 640, L: 260, turn: 0.6 });
      const quay = (y) => [3 - y, 3 - y, 6 - y], water = (y) => [-(y + 3), -(y + 6), -(y + 10)];
      return { N, wps, side, curves: { straight: 0.4, sMin: 50, sMax: 120, rMin: 500, rMax: 1200, aMin: 0.4, aMax: 1.3 },
        terr: (i, y) => (side < 0 ? { L: water(y), R: quay(y) } : { L: quay(y), R: water(y) }), lamps: true, harbor: true, objs };
    }
    // ---- desert route ----
    // featAt(N, n): where a scene wants its deep corners (in place of evenly spread ones); padMul: pad groups
    // come that many times as often
    const cluster = (from, n, gap) => (N, m) => Array.from({ length: Math.min(n, m + 1) }, (_, q) => Math.floor(from(N) + q * gap));
    // salt flats: dead flat and nearly straight, pads in plenty; the corners wait at the far end
    if (kind === 'salt') {
      const N = 1300, wps = [[0, y0], [160, 4.8]];
      for (let i = 400; i < N - 100; i += 260 + Math.floor(r() * 120)) wps.push([i, 4.4 + r()]);
      wps.push([N, 5]);
      return { N, wps, exitClear: true, side, curves: { straight: 0.55, sMin: 120, sMax: 260, rMin: 1400, rMax: 3000, aMin: 0.2, aMax: 0.7 },
        terr: () => ({ both: [-40, -60, -100] }), padMul: 1.1, featAt: cluster((N) => N - 560, 2, 270),
        objs: [{ type: 'powerline', i0: 80, i1: N - 80, lat: side * 95 }, { type: 'saltpans', i: 250, lat: -side * 60 }, { type: 'saltpans', i: 860, lat: side * 70 }] };
    }
    // dune sea: the road rides over long swells of sand; a run of three deep corners in its second half
    if (kind === 'dunes') {
      const N = 1200, wps = [[0, y0]];
      let up = true;
      const swell = 1 + 0.25 * Math.min(lap, 3); // the swells grow lap by lap
      for (let i = 120; i < N - 80; i += 70 + Math.floor(r() * 50)) { wps.push([i, up ? 20 + (14 + r() * 18) * swell : 16 + r() * 8]); up = !up; }
      wps.push([N, 20]);
      return { N, wps, exitClear: true, side, curves: { straight: 0.25, sMin: 50, sMax: 110, rMin: 600, rMax: 1300, aMin: 0.4, aMax: 1.3 },
        terr: () => ({ both: [1, 22, 64] }), featAt: cluster((N) => N * 0.42, 3, 250),
        objs: [{ type: 'avenue', i0: 130, i1: 340 }, { type: 'ring', i: 372, lat: 0, R: 78, lift: 16 }, { type: 'ring', i: 690, lat: side * 190, R: 62, lift: 4, tilt: 0.5 }, { type: 'ring', i: 1010, lat: -side * 230, R: 105, lift: -20, tilt: -0.3 }] };
    }
    // mesa gorge: two deep corners between red walls, then up a slot in the rock, through arches of it, and out at the
    // edge of the mesa, the road straightened so that the launch field's great rocket stands ahead below
    if (kind === 'mesa') {
      const s0 = Math.round(300 + 2.1 * room), e = s0 + 350, N = e + 275, G = 12, T = 172, wps = [[0, y0], [200, 34]];
      for (let i = 340; i < s0 - 60; i += 130 + Math.floor(r() * 60)) wps.push([i, 30 + r() * 10]);
      wps.push([s0 + 40, 40], [e - 20, 116], [e + 20, 116], [N - 40, 14], [N, 14]);
      return { N, wps, exitClear: true, side, flat: true, curves: { straight: 0.3, sMin: 50, sMax: 110, rMin: 550, rMax: 1200, aMin: 0.4, aMax: 1.4, aim: { at: e - 225, R: 480 } },
        terr: (i, y) => { if (i < s0) return { both: [6, 110, 116] }; const c = clamp((i - e + 2) / 8, 0, 1), d = clamp((i - s0) / 30, 0, 1), m = (v, w) => (v + (w - v) * d) * (1 - c) + (G - y) * c; return { both: [m(6, -5), m(110, T - 8 - y), m(116, T - y)] }; },
        featAt: () => [230, 250 + room], noFeat: (i) => i > s0 - 60, objs: [{ type: 'slot', i0: s0, i1: e, top: T }, { type: 'skyway', i0: e + 14, i1: e + 200 }] };
    }
    // launch field: down onto a flat, floodlit apron and half a turn around the great rocket on its pad; hangar, tanks and
    // a second rocket along the pad runs, a deep corner at the end
    if (kind === 'launch') {
      const R = swR(250), N = Math.max(1150, Math.round(560 + 0.96 * R + 1.15 * room)), wps = [[0, y0], [160, 14]], q = Math.round(200 + 0.96 * R);
      for (let i = 360; i < N - 100; i += 220 + Math.floor(r() * 100)) wps.push([i, 12 + r() * 5]);
      wps.push([N, 14]);
      return { N, wps, exitClear: true, side, flat: true, curves: { straight: 0.5, sMin: 100, sMax: 220, rMin: 1100, rMax: 2400, aMin: 0.2, aMax: 0.8, sweep: { from: 30, R: 250, n: 1, lead: 50, gap: 60, type: 'launchpad' } },
        terr: () => ({ both: [-1.6, -1.8, -2] }), lamps: true, padMul: 1.0, featAt: () => [N - 40 - room],
        objs: [{ type: 'rocket', i: q + 130, lat: side * 420, h: 110 }, { type: 'hangar', i: q + 60, lat: -side * 330 }, { type: 'tanks', i: 40, lat: side * 150 }, { type: 'tanks', i: q + 190, lat: -side * 120 }] };
    }
    // oasis town: low and warm; a pool on one side under palms, a town of low houses on the other
    if (kind === 'oasis') {
      const N = 1000, p0 = 190, p1 = 740, wps = [[0, y0], [160, 10]];
      for (let i = 300; i < N - 100; i += 120 + Math.floor(r() * 80)) wps.push([i, 8 + r() * 5]);
      wps.push([N, 12]);
      const sand = (y) => [0.5, 6, 30], pool = (y) => [-(y + 3), -(y + 5), 12];
      return { N, wps, exitClear: true, side, curves: { straight: 0.3, sMin: 50, sMax: 120, rMin: 600, rMax: 1300, aMin: 0.4, aMax: 1.3 },
        terr: (i, y) => (i >= p0 && i <= p1 ? (side < 0 ? { L: pool(y), R: sand(y) } : { L: sand(y), R: pool(y) }) : { both: sand(y) }),
        lamps: true, town: true, palms: [p0 - 60, p1 + 60], objs: [] };
    }
    // ---- sky route ---- (sky: every scene shares the cloud layer; terrain may run under the road; skyway: pillars)
    const ground = (y) => [1 - y, 1 - y, 2 - y];
    // rain town: a low old town under the cloud ceiling, a canal on one side
    if (kind === 'rain') {
      const N = 900, wps = [[0, y0], [150, 11]];
      for (let i = 290; i < N - 120; i += 120 + Math.floor(r() * 70)) wps.push([i, 9 + r() * 7]);
      wps.push([N, 16]);
      const canal = (y) => [-(y + 3), -(y + 3), 3 - y], street = [-0.8, -0.8, 1];
      return { N, wps, side, sky: true, exitClear: true, curves: { straight: 0.35, sMin: 50, sMax: 110, rMin: 500, rMax: 1100, aMin: 0.4, aMax: 1.3 },
        terr: (i, y) => (side < 0 ? { L: canal(y), R: street } : { L: street, R: canal(y) }), featAt: () => [270, 580], lamps: true, objs: [] };
    }
    // spire climb: an elevated road winds up around giant towers, half a turn each, and out through the clouds
    if (kind === 'climb') {
      const R = swR(300), N = Math.max(1400, Math.round(200 + 1.6 * R + room));
      return { N, wps: [[0, y0], [130, 24], [Math.round(N * 0.6), 150], [Math.round(N * 0.74), 212], [N, 226]], side, sky: true, exitClear: true,
        curves: { straight: 0.4, sMin: 50, sMax: 110, rMin: 900, rMax: 1800, aMin: 0.3, aMax: 0.8, sweep: { from: 60, R: 300, n: 3, lead: 10, gap: 16, type: 'spire' } },
        terr: (i, y) => ({ both: ground(y) }), featAt: () => [N - room], objs: [{ type: 'skyway', i0: 90, i1: N }] };
    }
    // cloud gardens: over the cloud sea, between floating islands with groves and falls that end in the air
    if (kind === 'garden') {
      const N = 1100, wps = [[0, y0]], objs = [{ type: 'skyway', i0: 0, i1: N }];
      for (let i = 150; i < N - 110; i += 130 + Math.floor(r() * 60)) wps.push([i, 208 + r() * 34]);
      wps.push([N, 226]);
      for (let i = 60, q = 0; i < N - 30; i += 38 + Math.floor(r() * 30), q++) objs.push({ type: 'isle', i, lat: (q % 2 ? side : -side) * (75 + r() * r() * 420), rad: 26 + r() * 52, dy: -16 + r() * 60 });
      return { N, wps, side, sky: true, exitClear: true, curves: { straight: 0.25, sMin: 50, sMax: 110, rMin: 600, rMax: 1300, aMin: 0.4, aMax: 1.5 },
        terr: (i, y) => ({ both: ground(y) }), featAt: () => [220, 520, 820], objs };
    }
    // orbital elevator: a long straight toward its foot through hoops of light, then half a turn around it
    if (kind === 'elevator') {
      const R = swR(400), N = Math.max(1500, Math.round(700 + 0.96 * R + room));
      return { N, wps: [[0, y0], [300, 236], [620, 222], [900, 250], [N, 244]], side, sky: true, exitClear: true,
        curves: { straight: 0.4, sMin: 50, sMax: 110, rMin: 900, rMax: 1800, aMin: 0.3, aMax: 0.8, sweep: { from: 190, R: 400, n: 1, lead: 260, gap: 20, type: 'station' } },
        terr: (i, y) => ({ both: ground(y) }), featAt: () => [N - room], objs: [{ type: 'skyway', i0: 0, i1: N }] };
    }
    // halo bridge: a deep corner, then high arches of light over the cloud sea; its far end dives through the clouds
    if (kind === 'skybridge') {
      const N = 1300, b = 870;
      return { N, wps: [[0, y0], [400, 236], [b, 246], [N, 78]], side, sky: true, curves: { straight: 0.55, sMin: 100, sMax: 180, rMin: 2000, rMax: 3400, aMin: 0.2, aMax: 0.5 },
        terr: (i, y) => ({ both: ground(y) }), lamps: true, featAt: () => [170], objs: [{ type: 'skyway', i0: 0, i1: 400 }, { type: 'halo', i0: 400, i1: b }, { type: 'skyway', i0: b, i1: N }] };
    }
    // cascade city: a city on terraces over canals; falls come down between the houses, the greatest out of the clouds
    if (kind === 'cascade') {
      const N = 1200, wps = [[0, y0], [200, 52]], objs = [{ type: 'skyway', i0: 0, i1: N - 60 }];
      for (let i = 340; i < N - 240; i += 130 + Math.floor(r() * 60)) wps.push([i, 30 + r() * 18]);
      wps.push([N, 16]);
      objs.push({ type: 'fall', i: 300, lat: side * 520, w: 300, h: 190, facing: -side, big: true });
      for (let i = 170, q = 0; i < N - 90; i += 75 + Math.floor(r() * 45), q++) objs.push({ type: 'fall', i, lat: (q % 2 ? side : -side) * (190 + r() * 60), w: 34 + r() * 50, h: 60 + r() * 60, facing: 0 });
      return { N, wps, side, sky: true, exitClear: true, curves: { straight: 0.3, sMin: 40, sMax: 100, rMin: 500, rMax: 1100, aMin: 0.4, aMax: 1.5 },
        terr: (i, y) => ({ both: [-(y + 3), 26 - y, 120 - y] }), featAt: () => [470, 820], lamps: true, objs };
    }
    // ---- deep route ---- (deep: [first, last] sample under the ground; water: [first, last] sample under the sea, in a
    // glass tube; flat: terrain runs under the road)
    // black shore: a beach of black sand and basalt columns; streams of lava run under the road into the sea
    if (kind === 'shore') {
      const N = Math.max(1050, Math.round(560 + 1.9 * room)), wps = [[0, y0]], objs = [];
      for (let i = 170; i < N - 120; i += 150 + Math.floor(r() * 70)) wps.push([i, 11 + r() * 15]);
      wps.push([N, 20]);
      for (let i = 130; i < N - 120; i += 150 + Math.floor(r() * 90)) objs.push({ type: 'lavastream', i });
      return { N, wps, side, lamps: true, exitClear: true, curves: { straight: 0.3, sMin: 50, sMax: 130, rMin: 700, rMax: 1500, aMin: 0.3, aMax: 1.1 },
        terr: (i, y) => ({ sea: [-(y + 4), -(y + 9), -(y + 14)], land: [2.5, 24, 110] }), featAt: () => [240, 300 + room], objs };
    }
    // tide gate: out over the water, down through the surface in a tube of glass, along a reef wall into the deep
    if (kind === 'dive') {
      const N = Math.max(1050, Math.round(780 + 1.15 * room)), a = 230, b = 690;
      const bed = (i, y) => Math.min(ease(-5, SEABED, (i - 300) / 330), y - 16) - y;
      return { N, wps: [[0, y0], [a, 16], [b, -92], [N, -104]], side, water: [a, N], flat: true, exitClear: true,
        curves: { straight: 0.5, sMin: 60, sMax: 120, rMin: 1300, rMax: 2400, aMin: 0.2, aMax: 0.6 },
        terr: (i, y) => { const f = bed(i, y), c = clamp((i - 420) / 160, 0, 1), w = (v) => f + (Math.min(v, -12 - y) - f) * c; return side < 0 ? { L: [f, w(-8), w(46)], R: [f, f, f - 8] } : { L: [f, f, f - 8], R: [f, w(-8), w(46)] }; },
        featAt: () => [760], objs: [{ type: 'tube', i0: a, i1: N }] };
    }
    // abyss city: glass domes full of light on a dark sea bed, half a turn around the greatest, then up to a wall of rock
    if (kind === 'abyss') {
      const R = swR(240), N = Math.max(1500, Math.round(640 + 0.7 * R + 2.1 * room)), objs = [{ type: 'tube', i0: 0, i1: N }], bed = (y) => SEABED - y;
      return { N, wps: [[0, y0], [200, -112], [430, -96], [700, -118], [N - 330, -108], [N, -58]], side, water: [0, N], flat: true, exitClear: true,
        curves: { straight: 0.35, sMin: 50, sMax: 110, rMin: 700, rMax: 1400, aMin: 0.3, aMax: 1.0, sweep: { from: 200, R: 240, n: 1, lead: 60, gap: 40, type: 'greatdome' } },
        terr: (i, y) => { const c = clamp((i - N + 300) / 260, 0, 1); return { both: [bed(y) + (-8 - bed(y)) * c, bed(y) + (30 - bed(y)) * c, bed(y) + 6 + (40 - bed(y)) * c] }; },
        featAt: () => [N - 120 - 2 * room, N - 60 - room], objs };
    }
    // crystal hollow: through a cliff by a tunnel into a vast cave with a lake; three deep corners linked left and right
    if (kind === 'cavern') {
      const t0 = 150, t1 = 290, N = Math.max(1450, Math.round(560 + 3.2 * room)), wps = [[0, y0], [t0 - 20, -46], [t1 + 40, 22]];
      for (let i = t1 + 170; i < N - 130; i += 140 + Math.floor(r() * 60)) wps.push([i, 16 + r() * 14]);
      wps.push([N, 24]);
      const lake = (y) => [-(y + 5), -(y + 5), -(y + 5)], shore = (y) => [-2.5, 5 - y, 14 - y];
      return { N, wps, side, deep: [t0, N], tunnel: [t0, t1], water: [0, t0], flat: true, exitClear: true, curves: { straight: 0.3, sMin: 40, sMax: 90, rMin: 500, rMax: 1000, aMin: 0.4, aMax: 1.2, leadR: 260 },
        terr: (i, y) => (i < t0 + 20 ? { both: [-8, 30, 40] } : i < t1 + 20 ? { both: [-8, -8, -8] } : // the bore: nothing of the cave's floor above the road, which is still below it
          side < 0 ? { L: lake(y), R: shore(y) } : { L: shore(y), R: lake(y) }),
        featAt: () => [t1 + 150, t1 + 200, t1 + 250], objs: [{ type: 'tube', i0: 0, i1: t0 }, { type: 'tunnel', i0: t0, i1: t1 }, { type: 'gates', i0: t1 + 60, i1: N }] };
    }
    // magma cavern: a black shore in a cave beside a lake of lava, past pillars that pour more of it from their clefts
    if (kind === 'magma') {
      const N = Math.max(1200, Math.round(480 + 2.2 * room)), wps = [[0, y0]], lava = (y) => [-(y + 6), -(y + 6), -(y + 6)], rock = (y) => [-3, 16 - y, 34 - y];
      for (let i = 140; i < N - 120; i += 130 + Math.floor(r() * 60)) wps.push([i, 20 + r() * 16]);
      wps.push([N, 26]);
      return { N, wps, side, deep: [0, N], flat: true, exitClear: true, curves: { straight: 0.25, sMin: 40, sMax: 90, rMin: 550, rMax: 1100, aMin: 0.4, aMax: 1.3 },
        terr: (i, y) => (side < 0 ? { L: lava(y), R: rock(y) } : { L: rock(y), R: lava(y) }), featAt: () => [200, 240 + room], objs: [{ type: 'pillars', i0: 40, i1: N - 60 }] };
    }
    // crater ascent: over a lake of lava, up the inside of the shaft by a helix, over the rim and down the flank in the open
    if (kind === 'crater') {
      const R = swR(230), turns = Math.max(1, Math.round(2900 / (2 * Math.PI * R))), from = 200, L = Math.round(2 * Math.PI * turns * R / C.SEG) + 30, e = from + L, N = e + 700, top = 330;
      return { N, wps: [[0, y0], [120, 24], [from, 26], [e - 10, top], [e + 95, top + 8], [N - 90, 52], [N, 48]], side, deep: [0, from], flat: true, exitClear: true,
        curves: { straight: 1, sMin: 40, sMax: 60, rMin: 900, rMax: 1800, aMin: 0.3, aMax: 0.8, sweep: { from: from - 40, R, turns, gap: 70, type: 'shaft' } },
        terr: (i, y) => (i < e ? { both: [-(y + 6), -(y + 6), -(y + 6)] } : { both: [2 - y, 2 - y, 14 - y] }), featAt: () => [N - 330], objs: [{ type: 'skyway', i0: e + 30 + Math.ceil(Math.sqrt(176 * R + 88 * 88) / C.SEG), i1: N - 60 }] };
    }
    // lake: a chain of bridges between islands
    const N = 1200, wps = [[0, y0]];
    for (let i = 150; i < N - 100; i += 130 + Math.floor(r() * 60)) wps.push([i, 10 + r() * 10]);
    wps.push([N, 12]);
    const objs = [], isl = new Uint8Array(N);
    let i = 0, land = true;
    while (i < N) {
      const len = land ? 100 + Math.floor(r() * 90) : 90 + Math.floor(r() * 80);
      if (!land) objs.push({ type: 'beam', i0: i, i1: Math.min(N - 1, i + len) });
      for (let q = i; q < Math.min(N, i + len); q++) isl[q] = land ? 1 : 0;
      i += len; land = !land;
    }
    return { N, wps, curves: { straight: 0.35, sMin: 60, sMax: 140, rMin: 700, rMax: 1500, aMin: 0.3, aMax: 1.1 },
      terr: (q, y) => (isl[q] ? { both: [-2, -9, -(y + 10)] } : { both: [-(y + 10), -(y + 10), -(y + 10)] }), trees: isl, objs };
  }

  function appendScene(tr) {
    const kind = tr.order[tr.next % tr.order.length];
    const lap = Math.floor(tr.next / tr.order.length);
    tr.next++;
    const spec = sceneSpec(tr, kind, tr.y, lap);
    const relief = 1 + Math.min(C.RELIEF_MAX, C.RELIEF_PER_LAP * lap);
    // each lap of the journey the same places return with tighter roads
    const tight = Math.max(C.TIGHT_MIN, 1 - C.TIGHT_PER_LAP * lap);
    spec.curves.rMin *= tight; spec.curves.rMax *= tight;
    const start = tr.segs.length, sc = tr.scenes.length;
    // signature corners, sized to the speed you are expected to arrive at (scenes may forbid them in spans)
    // count per minute of expected driving time, so slow early scenes are not left empty
    const N0 = spec.N, vMid = zoneSpeed(expectedZone((start + N0 / 2) * C.SEG));
    const feats = [], nFeat = Math.min(Math.floor(N0 / 200), Math.round(N0 * C.SEG / vMid / 60 * C.FEAT_PER_MIN * (0.8 + tr.r() * 0.4)));
    const ats = spec.featAt ? spec.featAt(N0, nFeat) : null;
    for (let q = 0; q < (ats ? ats.length : nFeat); q++) {
      const at = ats ? ats[q] : Math.floor(N0 * (q + 0.5 + (tr.r() - 0.5) * 0.5) / nFeat);
      if (at < 160 || at > N0 - 160 || (spec.noFeat && spec.noFeat(at))) continue;
      const v = zoneSpeed(expectedZone((start + at) * C.SEG)) * 1.05;
      const Rd = (C.FEAT_F_MIN + tr.r() * (C.FEAT_F_MAX - C.FEAT_F_MIN)) * v / yawMax(v);
      feats.push({ at, Rd, type: 'deep', pad: tr.r() < C.FEAT_PAD });
    }
    const N = spec.N, y = heights(N, spec.wps);
    // deep corners turn the road 140–180° in a few hundred metres, so the stretches around one can come
    // back alongside each other or an earlier part of the course: lay the curves out, and while some
    // stretch passes within CLEAR_M of another, drop the deep corner nearest to it and lay them out again
    let k, soften = 0;
    for (;;) {
      for (const ft of feats) { delete ft.entry; delete ft.exit; }
      const H0 = tr.H;
      k = planCurves(tr, N, spec.curves, feats);
      if (soften) for (let i = 0; i < N; i++) k[i] *= Math.pow(0.5, soften);
      // exitClear (desert scenes): also check EXIT_CLEAR samples of straight road past the scene's end, so a run
      // of deep corners cannot leave the road pointing back over itself for the next scene to cross (seed 1, b20)
      let kk = k; if (spec.exitClear) { kk = new Float32Array(N + C.EXIT_CLEAR); kk.set(k); }
      const hit = clearance(tr, kk, spec.deep || spec.water ? y : null);
      if (hit < 0) break;
      // no deep corner left to drop: halve the scene's bends and lay out again (up to three times). Added with the
      // wider-bend trial (b35); it also keeps three bot seeds from crossing (coastal 4 and 10, mountain 1), not seed 3
      if (!feats.length) { if (soften >= 3) break; soften++; tr.H = H0; continue; }
      let best = 0; feats.forEach((ft, q) => { if (Math.abs(ft.at - hit) < Math.abs(feats[best].at - hit)) best = q; });
      feats.splice(best, 1); tr.H = H0;
    }
    const scene = { kind, name: NAMES[kind], start, end: start + N, cloud: spec.cloud ?? null, city: !!spec.city, harbor: !!spec.harbor, lamps: !!spec.lamps, town: !!spec.town, palms: spec.palms ? spec.palms.map((q) => q + start) : null, objs: [], idx: sc, lap, side: spec.side ?? 0 };
    if (spec.sky) scene.sky = SKY_CLOUD;
    if (spec.flat) scene.flat = true;
    if (spec.water) scene.water = spec.water.map((q) => q + start);
    if (spec.deep) { scene.deep = spec.deep.map((q) => q + start); if (spec.tunnel) scene.tunnel = spec.tunnel.map((q) => q + start); }
    if (spec.curves.sweep && spec.curves.sweep.wind) tr.wind = (tr.wind || 0) + spec.curves.sweep.wind;
    if (spec.curves.sweep) for (const [a, b] of spec.curves.sweep.arcs) spec.objs.push({ type: spec.curves.sweep.type, i0: a, i1: b });
    tr.scenes.push(scene);
    const prev = tr.segs[start - 1];
    for (let i = 0; i < N; i++) {
      const t = spec.terr(i, y[i]);
      let L, R;
      if (t.L) { L = t.L; R = t.R; } else if (t.both) L = R = t.both;
      else if (t.sea) { L = spec.side < 0 ? t.sea : t.land; R = spec.side < 0 ? t.land : t.sea; }
      else { L = spec.side < 0 ? t.wall : t.river; R = spec.side < 0 ? t.river : t.wall; }
      tr.H += k[i] * C.SEG;
      tr.px += dsin(tr.H) * C.SEG; tr.pz -= dcos(tr.H) * C.SEG;
      const up = (v) => (v > 0 ? v * relief : v);
      const seg = { kappa: k[i], y: y[i], h: tr.H, px: tr.px, pz: tr.pz, sc, L: L.map(up), R: R.map(up), pad: null, tree: spec.trees ? spec.trees[i] : 0 };
      // blend terrain across the scene boundary
      if (prev && i < 80) { const p = i / 80; for (let c = 0; c < 3; c++) { seg.L[c] = prev.L[c] + (seg.L[c] - prev.L[c]) * ease(0, 1, p); seg.R[c] = prev.R[c] + (seg.R[c] - prev.R[c]) * ease(0, 1, p); } }
      tr.segs.push(seg);
    }
    // bank: lean into curves (smoothed)
    for (let i = start; i < tr.segs.length; i++) {
      let s = 0, n = 0;
      for (let d = -12; d <= 12; d++) { const q = tr.segs[i + d]; if (q) { s += q.kappa; n++; } }
      tr.segs[i].bank = clamp((s / n) * 30, -0.11, 0.11);
    }
    // speed pads: spaced by expected driving time, so the slow start is not left bare; on straights or
    // gentle curves only, and kept off signature corners
    const inFeat = (i) => feats.some((ft) => ft.entry !== undefined && i >= start + ft.entry - 30 && i <= start + ft.exit + 10);
    let next = start + 40;
    for (let i = start + 40; i < tr.segs.length - 20; i++) {
      if (i < next || Math.abs(tr.segs[i].kappa) > 1 / 1500 || inFeat(i)) continue;
      const px = (tr.r() * 2 - 1) * C.W * 0.6;
      for (let q = 0; q < 3; q++) tr.segs[i + q].pad = { x: px };
      const v = zoneSpeed(expectedZone(i * C.SEG));
      next = i + Math.round(v * (C.PAD_GAP_MIN + tr.r() * (C.PAD_GAP_MAX - C.PAD_GAP_MIN)) / C.SEG / (spec.padMul || 1));
      // the rest of the group, from its own random stream (the course's stream is left as it was)
      const pr = rng((tr.seed * 7919 + i * 104729) >>> 0), u = pr(), n = u < 0.3 ? 1 : u < 0.6 ? 2 : u < 0.85 ? 3 : 4;
      const form = pr(), sl = C.W * 0.35 * (px > 0 ? -1 : 1);
      let j = i;
      for (let m = 1; m < n; m++) {
        j += Math.round(v * (C.PAD_STEP_MIN + pr() * (C.PAD_STEP_MAX - C.PAD_STEP_MIN)) / C.SEG);
        if (j + 3 >= tr.segs.length - 20 || j + 3 >= next || Math.abs(tr.segs[j].kappa) > 1 / 1500 || inFeat(j)) break;
        const x = form < 0.4 ? px : form < 0.75 ? (m % 2 ? px + sl : px) : px + (-2 * px) * m / (n - 1);
        for (let q = 0; q < 3; q++) tr.segs[j + q].pad = { x: clamp(x, -C.W * 0.6, C.W * 0.6) };
      }
    }
    // a pad on the lead-in of some signature corners: take it and the corner needs more airbrake
    for (const ft of feats) if (ft.pad && ft.entry !== undefined) {
      const i = start + ft.entry - 22, px = (tr.r() * 2 - 1) * C.W * 0.55;
      if (i > start) for (let q = 0; q < 3; q++) tr.segs[i + q].pad = { x: px };
    }
    scene.feats = feats.filter((ft) => ft.entry !== undefined).map((ft) => ({ type: ft.type, R: ft.R, A: ft.A, pad: ft.pad, i0: start + ft.entry, i1: start + ft.exit }));
    for (const o of spec.objs) {
      const g = Object.assign({}, o);
      for (const f of ['i', 'i0', 'i1']) if (g[f] !== undefined) g[f] += start;
      scene.objs.push(g);
    }
    tr.y = y[N - 1];
    return scene;
  }
  function ensure(tr, sMetres) { while (tr.segs.length * C.SEG < sMetres) appendScene(tr); }

  function segAt(tr, s) {
    const k = Math.floor(s / C.SEG);
    return tr.segs[clamp(k, 0, tr.segs.length - 1)];
  }
  // continuous road frame at distance s (interpolated; used for camera/ship so nothing snaps)
  function frameAt(tr, s, out = {}) {
    const f = s / C.SEG, i = clamp(Math.floor(f), 0, tr.segs.length - 2), t = clamp(f - i, 0, 1);
    const a = tr.segs[i], b = tr.segs[i + 1], a0 = tr.segs[Math.max(0, i - 1)], b1 = tr.segs[Math.min(tr.segs.length - 1, i + 2)];
    // cubic Hermite between samples (tangents from the heading, and from neighbouring heights), so the
    // path has no kink at each 5 m sample; tight corners made the linear version judder
    const t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    const S5 = C.SEG;
    out.x = h00 * a.px + h10 * S5 * dsin(a.h) + h01 * b.px + h11 * S5 * dsin(b.h);
    out.z = h00 * a.pz - h10 * S5 * dcos(a.h) + h01 * b.pz - h11 * S5 * dcos(b.h);
    const ma = (b.y - a0.y) / 2, mb = (b1.y - a.y) / 2;
    out.y = h00 * a.y + h10 * ma + h01 * b.y + h11 * mb;
    out.h = a.h + (b.h - a.h) * t;
    out.bank = a.bank + (b.bank - a.bank) * t; out.kappa = a.kappa + (b.kappa - a.kappa) * t;
    out.slope = (b.y - a.y) / C.SEG;
    return out;
  }

  const zoneSpeed = (z) => C.V0 + C.DV * z;
  const hiZ = (z) => Math.min(1, Math.max(0, (z - 50) / 50)); // 0 up to zone 50, 1 at zone 100
  const hiV = (v) => hiZ((v - C.V0) / C.DV);
  const alignOf = (v) => C.ALIGN * (1 + C.ALIGN_K * hiV(v));
  const steerMax = (v) => C.STEER_A0 * dpow(v / C.V0, C.STEER_EXP);
  // max yaw rate: the turn rate that holds the old model's steady cornering limit (rad/s)
  const yawMax = (v) => steerMax(v) / (v * Math.sqrt(Math.sqrt(C.V0 / v)));
  // zone you reach distance s in, driving at zone speed with no losses: 10·Σ(V0 + DV·z) = s
  const expectedZone = (s) => { const a = C.DV * C.ZONE_TIME / 2, b = C.V0 * C.ZONE_TIME; return Math.max(0, (-b + Math.sqrt(b * b + 4 * a * s)) / (2 * a)); };
  // distance a run normally covers by zone z (the inverse of expectedZone)
  const zoneDist = (z) => C.DV * C.ZONE_TIME / 2 * z * z + C.V0 * C.ZONE_TIME * z;
  const classOf = (z) => Math.min(CLASSES.length - 1, Math.floor(z / C.CLASS_EVERY));

  function create(opts = {}) {
    const track = createTrack(opts.seed ?? 1, opts.course ?? 0);
    ensure(track, C.AHEAD + (opts.startS || 0));
    const z0 = opts.zone ?? 0;
    return {
      track, t: 0, s: opts.startS || 0, x: 0, vx: 0, psi: 0, beta: 0, yr: 0,
      zone: z0, zoneT: 0, eRate: 0, baseV: zoneSpeed(z0), v: zoneSpeed(z0),
      energy: 100, boost: 0, hitMul: 1, brakeMul: 1, driftMul: 1,
      drift: 0, driftT: 0, driftLow: 0, driftGentle: 0, driftNeed: 0, driftClean: true, driftExit: 0, sliding: false, brakeT: 0, tapT: 9,
      alive: true, dawn: false, score: 0, clean: true, streak: 0, onWall: false, padCooldown: 0,
      steer: 0, brake: false, scene: -1,
      stats: { hits: 0, scrapeT: 0, pads: 0, perfect: 0, brakeT: 0, drifts: 0, driftT: 0, cleanDrifts: 0, slideT: 0 },
      events: [],
    };
  }

  // the turn rate a drift asks for. The ship keeps turning with the steering at rest: the base rate follows
  // the road (DRIFT_ASSIST of its curvature, at least DRIFT_BASE_MIN of the steer-only limit); steering into
  // the turn tightens it by up to DRIFT_IN, out of it widens it by up to DRIFT_OUT, smoothly in between
  // The follow is given only on a corner steering could not hold (ASSIST_LO..ASSIST_HI of the steer-only rate):
  // on a bend steering can hold, a drift is steered by hand like the plain ship, but slides and is slower
  // (b13: drifting every bend used to be a free safety net at speed)
  function driftYaw(drift, steer, brake, kappa, v, ym) {
    const need = Math.abs(kappa) * v / ym, f = clamp((need - C.ASSIST_LO) / (C.ASSIST_HI - C.ASSIST_LO), 0, 1);
    const base = Math.max(C.DRIFT_ASSIST * kappa * drift * v, C.DRIFT_BASE_MIN * ym);
    let u = steer * drift; u = Math.abs(u) < C.DRIFT_DZ ? 0 : (u - Math.sign(u) * C.DRIFT_DZ) / (1 - C.DRIFT_DZ);
    const y = Math.min(f * base * (u >= 0 ? 1 + C.DRIFT_IN * u : 1 + C.DRIFT_OUT * u) + (1 - f) * steer * drift * ym, C.DRIFT_YAW * ym);
    return drift * (y + (brake ? C.DRIFT_BRAKE_YAW * ym : 0));
  }
  // yaw rate commanded by the inputs, and the responses of the nose and of the slip
  const yawCmd = (drift, steer, brake, kappa, v, ym) => drift ? driftYaw(drift, steer, brake, kappa, v, ym) : steer * ym;
  const yawResp = (drift, exit) => C.YAW_RESP * (drift ? C.DRIFT_RESP : exit > 0 ? 2.5 : 1);
  const gripOf = (drift, brake) => C.GRIP * (drift ? C.DRIFT_GRIP : brake ? 1 + C.BRAKE_GRIP : 1);

  // a drift ends; held long enough with no wall contact, and ended where the corner ends, it gives a boost
  function endDrift(st, ev, seg) {
    // only a corner steering could not hold earns it: drifting shallow bends is just 5% slower
    const clean = st.driftClean && st.driftNeed > C.DRIFT_NEED && st.driftT >= C.DRIFT_MIN_T && Math.abs(seg.kappa) < 0.5 * yawMax(st.v) / st.v;
    const pts = clean ? 40 * (st.zone + 1) : 0;
    if (clean) { st.boost = Math.max(st.boost, C.DRIFT_BOOST); st.stats.cleanDrifts++; st.score += pts; st.energy = Math.min(100, st.energy + C.E_CLEAN); }
    ev.push({ type: 'driftEnd', clean, t: st.driftT, pts });
    st.drift = 0; st.driftExit = C.DRIFT_EXIT_T;
  }

  function step(st, input, dt) {
    if (!st.alive) return;
    const ev = st.events, tr = st.track;
    st.t += dt;
    st.steer = clamp(input.steer || 0, -1, 1);
    const was = st.brake;
    st.brake = !!(input.brake ?? (input.bl || input.br)); // one airbrake (old two-key input still accepted)

    st.zoneT += dt;
    if (st.zoneT >= C.ZONE_TIME) {
      st.zoneT -= C.ZONE_TIME;
      const prevClass = classOf(st.zone);
      st.score += 50 * (st.zone + 1);
      if (st.clean) {
        st.streak++; st.stats.perfect++;
        st.score += 100 * (st.zone + 1);
        ev.push({ type: 'perfect', zone: st.zone });
      } else st.streak = 0;
      st.zone++; st.clean = true;
      if (st.zone >= C.DAWN_ZONE) { // dawn: the run is complete
        const bonus = Math.round(st.energy) * C.DAWN_PER_E; st.score += bonus;
        st.alive = false; st.dawn = true; ev.push({ type: 'dawn', zone: st.zone, bonus }); return;
      }
      ev.push({ type: 'zone', zone: st.zone });
      if (classOf(st.zone) !== prevClass) ev.push({ type: 'class', cls: classOf(st.zone), name: CLASSES[classOf(st.zone)] });
    }
    st.baseV += (zoneSpeed(st.zone) - st.baseV) * Math.min(1, dt / C.ZONE_RAMP * 3);

    // the airbrake slows the ship and adds grip; it does not turn it
    st.brakeMul += ((st.brake ? C.BRAKE_SPEED : 1) - st.brakeMul) * Math.min(1, dt * 4);
    if (st.brake) st.stats.brakeT += dt;
    // drift: a short tap of the airbrake (released within DRIFT_TAP s) while steering past DRIFT_STEER starts
    // one that way; the steering may also come up to DRIFT_BUFFER s after the release. A longer press is a
    // plain brake, so braking in a bend does not throw the ship into a drift
    st.brakeT = st.brake ? (was ? st.brakeT + dt : 0) : st.brakeT;
    if (was && !st.brake && st.brakeT <= C.DRIFT_TAP) st.tapT = 0; else st.tapT += dt;
    if (!st.drift && st.tapT <= C.DRIFT_BUFFER && Math.abs(st.steer) > C.DRIFT_STEER) {
      st.drift = Math.sign(st.steer); st.tapT = 9; st.driftNeed = 0; st.driftT = 0; st.driftLow = 0; st.driftGentle = 0; st.driftClean = true; st.stats.drifts++;
      st.yr += st.drift * C.DRIFT_KICK * yawMax(st.v); // the nose swings in
      ev.push({ type: 'drift', dir: st.drift });
    }
    if (st.drift) {
      st.driftT += dt; st.stats.driftT += dt;
      const need = segAt(tr, st.s).kappa * st.drift * st.v / yawMax(st.v);
      st.driftNeed = Math.max(st.driftNeed, need);
      // steering hard out of the turn for DRIFT_END_T ends it (a counter-steer); so does the road running
      // gentle for DRIFT_AUTO_T once the corner has been met (or the drift has gone on a while)
      st.driftLow = st.steer * st.drift < -C.DRIFT_END ? st.driftLow + dt : 0;
      st.driftGentle = need < C.DRIFT_AUTO ? st.driftGentle + dt : 0;
      if (st.driftLow >= C.DRIFT_END_T || (st.driftGentle >= C.DRIFT_AUTO_T && (st.driftNeed > 0.6 || st.driftT > 1.2))) endDrift(st, ev, segAt(tr, st.s));
    }
    st.driftExit = Math.max(0, st.driftExit - dt);
    st.driftMul += ((st.drift ? C.DRIFT_SPEED : 1) - st.driftMul) * Math.min(1, dt * 4);
    st.boost *= dexp(-C.PAD_DECAY * dt);
    st.hitMul += (1 - st.hitMul) * Math.min(1, dt * 1.5);
    st.v = st.baseV * st.brakeMul * st.driftMul * st.hitMul * (1 + st.boost);

    const seg = segAt(tr, st.s);
    const yMax = yawMax(st.v);
    const yCmd = yawCmd(st.drift, st.steer, st.brake, seg.kappa, st.v, yMax);
    // in a drift the nose answers quickly (the turn is easy to hold); just after one it settles faster,
    // guided out instead of over-rotating; elsewhere the anti-gravity inertia is kept
    st.yr += (yCmd - st.yr) * (1 - dexp(-yawResp(st.drift, st.driftExit) * dt));
    st.psi += (st.yr - seg.kappa * st.v - alignOf(st.v) * st.psi) * dt;
    const g = gripOf(st.drift, st.brake);
    st.beta += (st.psi - st.beta) * (1 - dexp(-g * dt));
    st.vx = st.v * dsin(st.beta);
    st.x += st.vx * dt;
    st.s += st.v * dt;
    if (tr.segs.length * C.SEG < st.s + C.AHEAD) ensure(tr, st.s + C.AHEAD + 2000);

    const sg = segAt(tr, st.s);
    if (sg.sc !== st.scene) { st.scene = sg.sc; ev.push({ type: 'scene', scene: tr.scenes[sg.sc] }); }

    const lim = C.W - C.SHIP_HALF;
    // cleared every step: it used to be cleared only on the next wall contact, so after a slide the scrape
    // sound and sparks went on with the ship clear of the wall (63 s in one run, b9-courses s1)
    st.onWall = false; st.sliding = false;
    if (Math.abs(st.x) > lim) {
      const side = Math.sign(st.x);
      st.x = side * lim;
      const into = st.vx * side;
      const steep = into > 3 && into > st.v * dsin(C.WALL_SLIDE_ANG);
      if (steep) {
        const s0 = dsin(C.WALL_SLIDE_ANG), s1 = dsin(C.HIT_ANG_MAX), dmg = C.HIT_MIN + (C.HIT_MAX - C.HIT_MIN) * clamp((into / st.v - s0) / (s1 - s0), 0, 1);
        st.energy -= dmg; st.stats.hits++;
        st.beta = -st.beta * 0.35; st.psi = st.beta; st.yr = seg.kappa * st.v; st.vx = st.v * dsin(st.beta);
        st.hitMul = Math.min(st.hitMul, C.HIT_SLOW);
        if (st.drift) { st.driftClean = false; endDrift(st, ev, seg); }
        ev.push({ type: 'hit', side, dmg });
      } else if (into > 0.5) { // shallow contact: slide along the wall, nose turned parallel to it
        st.energy -= C.SLIDE_COST * dt; st.stats.slideT += dt; st.sliding = true;
        st.vx = 0; st.beta = 0; if (st.psi * side > 0) st.psi *= dexp(-8 * dt);
        st.hitMul = Math.min(st.hitMul, Math.max(C.SLIDE_SLOW, st.hitMul - 0.1 * dt));
        st.driftClean = false; st.onWall = true;
      } else {
        st.energy -= C.SCRAPE * dt; st.stats.scrapeT += dt;
        if (into > 0) { st.vx = 0; st.beta = 0; if (st.psi * side > 0) st.psi = 0; }
        st.onWall = true;
      }
      st.clean = false; st.streak = 0;
    }
    st.padCooldown -= dt;
    if (sg.pad && st.padCooldown <= 0 && Math.abs(st.x - sg.pad.x) < C.PAD_HALF) {
      st.boost = C.PAD_BOOST; st.padCooldown = 0.3; st.stats.pads++; st.zoneT += C.PAD_ZONE;
      st.score += 25 * (st.zone + 1);
      ev.push({ type: 'pad' });
    }
    st.score += st.v * dt * 0.1 * (1 + st.streak * 0.1);
    const need = st.drift ? clamp((st.driftNeed - C.ASSIST_LO) / (C.ASSIST_HI - C.ASSIST_LO), 0, 1) : 0;
    // v / baseV, leaving out a needed drift's slowdown and a hit's (the hit has already cost by its angle)
    const ratio = st.brakeMul * (1 + st.boost) * (1 - (1 - st.driftMul) * (1 - need)) - 1;
    st.eRate = ratio >= 0 ? (C.E_UP + C.E_K_UP * ratio) * (1 + C.REGEN_K * hiZ(st.zone)) : C.E_K_DOWN * ratio;
    st.energy = Math.min(100, st.energy + st.eRate * dt);
    if (st.energy <= 0) { st.energy = 0; st.alive = false; ev.push({ type: 'dead', zone: st.zone }); }
  }

  // reference autopilot with human-like limits (perception delay, motor noise, finite preview).
  // It sees the state tau seconds late and predicts the present by replaying its own inputs since then
  // through the handling model (an internal model of the ship, as a practised player has).
  function makeBot(p = {}) {
    const tau = p.tau ?? 0.2, noise = p.noise ?? 0.15, preview = p.preview ?? 0.9;
    const useBrake = p.brake ?? true, seekPads = p.pads ?? true, plainBrake = p.plainBrake ?? true; // plainBrake: brake (not drift) when a bend asks too much
    const drift = p.drift ?? 'deep'; // 'deep': drift the corners steering cannot hold; 'always': any real bend; 'never'
    const KX = p.kx ?? 0.8, KB = p.kb ?? 0.8, KP = p.kp ?? 7; // aim ~1/KX s ahead; gains from a per-profile grid search
    const model = p.model ?? 1; // how much of the delay the internal model makes up (1 = all)
    const hist = [], r = rng(p.seed ?? 7);
    let nT = 0, nVal = 0, last = { steer: 0, brake: false };
    let tapLeft = 0, holdLeft = 0, pend = 0, pendT = 0;
    // lapses (fitted to a person, b5-review s1): now and then, for lapseDur s, the bot reacts lapseTau s later
    // than usual: a moment of inattention that turns a small correction into a swing across the road
    const lapseRate = p.lapseRate ?? 0, lapseTau = p.lapseTau ?? 0, lapseDur = p.lapseDur ?? 1.5, lapseModel = p.lapseModel ?? 0; // in a lapse the prediction is lost too
    // speed-dependent errors (fitted, b6-detmath s1): the extra delay of a lapse grows from nothing at lapseV0
    // to lapseTau at lapseV1, and the motor noise scales with (v / 180)^noiseSpeed: a person is steady at low
    // speed and swings more the faster the road comes
    const lapseV0 = p.lapseV0 ?? 0, lapseV1 = p.lapseV1 ?? 1, noiseSpeed = p.noiseSpeed ?? 0;
    let lapseEnd = -1, nextLapse = lapseRate ? -Math.log(1 - r()) * 60 / lapseRate : Infinity;
    return function (st, dt) {
      hist.push({ t: st.t, s: st.s, x: st.x, v: st.v, psi: st.psi, beta: st.beta, yr: st.yr, drift: st.drift, inp: last });
      if (st.t >= nextLapse) { lapseEnd = st.t + lapseDur; nextLapse = st.t + lapseDur - Math.log(1 - r()) * 60 / lapseRate; }
      const lapseK = lapseV1 > lapseV0 ? clamp((st.v - lapseV0) / (lapseV1 - lapseV0), 0, 1) : 1;
      const tauNow = tau + (st.t < lapseEnd ? lapseTau * lapseK : 0);
      while (hist.length > 2 && hist[1].t <= st.t - tau - lapseTau) hist.shift();
      let h0 = 0; while (h0 + 1 < hist.length - 1 && hist[h0 + 1].t <= st.t - tauNow) h0++;
      const tr = st.track;
      // predict: start from the delayed state, replay the inputs given since
      const o = hist[h0], e = { s: o.s, x: o.x, psi: o.psi, beta: o.beta, yr: o.yr, v: o.v };
      for (let k = h0 + 1; k < hist.length; k++) {
        const h = dt || 1 / 120, inp = hist[k].inp, dr = hist[k].drift, sg = segAt(tr, e.s), ym = yawMax(e.v);
        e.yr += (yawCmd(dr, inp.steer, inp.brake, sg.kappa, e.v, ym) - e.yr) * (1 - dexp(-yawResp(dr, 0) * h));
        e.psi += (e.yr - sg.kappa * e.v - alignOf(e.v) * e.psi) * h;
        e.beta += (e.psi - e.beta) * (1 - dexp(-gripOf(dr, inp.brake) * h));
        e.x += e.v * dsin(e.beta) * h; e.s += e.v * h;
      }
      const mNow = st.t < lapseEnd && lapseK > 0 ? model + (lapseModel - model) * lapseK : model;
      for (const f of ['x', 'psi', 'beta', 'yr']) e[f] = o[f] + (e[f] - o[f]) * mNow;
      let kAvg = 0; const n = 8;
      for (let i = 1; i <= n; i++) kAvg += segAt(tr, e.s + e.v * preview * i / n).kappa;
      kAvg /= n;
      let xt = clamp(kAvg * 900, -0.55, 0.55) * C.W;
      if (seekPads) for (let d = 0; d < e.v * 1.2; d += C.SEG) { const sg = segAt(tr, e.s + d); if (sg.pad) { xt = sg.pad.x; break; } }
      const lead = segAt(tr, e.s + e.v / C.YAW_RESP);
      const yMax = yawMax(e.v);
      const vxd = clamp(KX * (xt - e.x), -0.5 * e.v, 0.5 * e.v), bd = Math.asin(clamp(vxd / e.v, -0.5, 0.5));
      const psiD = bd + KB * (bd - e.beta);
      const yrD = lead.kappa * e.v + alignOf(e.v) * e.psi + KP * (psiD - e.psi);
      if (st.t >= nT) { nT = st.t + 0.12; nVal = (r() * 2 - 1) * noise * (noiseSpeed ? Math.pow(st.v / 180, noiseSpeed) : 1); }
      const dt_ = dt || 1 / 120;
      tapLeft -= dt_; holdLeft -= dt_; pendT -= dt_;
      // how much of the steer-only limit the road ahead asks for (signed), over the next ~0.6 s
      let need = 0;
      for (let q = 1; q <= 6; q++) { const k = segAt(tr, e.s + e.v * 0.1 * q).kappa * e.v / yMax; if (Math.abs(k) > Math.abs(need)) need = k; }
      const inp = { steer: 0, brake: false };
      if (st.drift) {
        // in a drift: the steering trims the turn around the drift's base rate (the inverse of driftYaw)
        // driftYaw rises with the steering, so solve for it by bisection (since b13 the follow fades out on bends
        // steering can hold, and there the steering turns the ship directly)
        let lo = -1, hi = 1; for (let it = 0; it < 18; it++) { const mid = (lo + hi) / 2; if (driftYaw(st.drift, st.drift * mid, false, lead.kappa, e.v, yMax) * st.drift < yrD * st.drift) lo = mid; else hi = mid; }
        const u = (lo + hi) / 2;
        inp.steer = st.drift * clamp(u + nVal, -0.6, 1);
        if (useBrake && u > 0.995 && driftYaw(st.drift, st.drift, false, lead.kappa, e.v, yMax) * st.drift < yrD * st.drift * 0.95) inp.brake = true;
        // where the corner ends: let the steering rest and the drift ends by itself as the road straightens
      } else {
        inp.steer = clamp(yrD / yMax + nVal, -1, 1);
        const want = drift !== 'never' && useBrake && (drift === 'always' ? Math.abs(need) > 0.45 : Math.abs(need) > 0.93);
        if (want && tapLeft <= 0 && pendT <= 0 && holdLeft <= 0) { tapLeft = 0.1; pend = Math.sign(need); pendT = 0.35; }
        if (pendT > 0) inp.steer = pend * Math.max(0.6, pend * inp.steer); // keep the steer up through the tap
        if (tapLeft > 0) inp.brake = true;
        else if (pendT <= 0 && useBrake && plainBrake && Math.abs(yrD / yMax) > 1.05) holdLeft = Math.max(holdLeft, 0.35); // brake: a press held long
        if (holdLeft > 0) inp.brake = true;
      }
      last = inp;
      return inp;
    };
  }

  // keyboard player: wraps a bot's analog steer into left/right key presses (taps no shorter than `tap` s),
  // timed so the ramped steer (the same ramp as the game's readInput) averages out to the bot's wish
  function keyboard(bot, tap = 0.06, ramp = 7) {
    let sm = 0, acc = 0, key = 0, hold = 0;
    return function (st, dt) {
      const i = bot(st, dt);
      acc = clamp(acc + (i.steer - sm) * dt, -0.02, 0.02); hold -= dt; // a person does not owe old error
      if (hold <= 0) { const k = acc > 0.004 ? 1 : acc < -0.004 ? -1 : 0; if (k !== key) { key = k; if (k) hold = tap; } }
      sm += Math.sign(key - sm) * Math.min(Math.abs(key - sm), dt * ramp);
      return { ...i, steer: sm };
    };
  }

  // hash of the state a replay must reproduce bit for bit (review kit: checkpoints and the end of a run)
  function stateHash(st) {
    const f = new Float64Array([st.s, st.x, st.psi, st.beta, st.yr, st.v, st.energy, st.score, st.zone, st.drift]);
    const b = new Uint8Array(f.buffer); let h = 2166136261;
    for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }

  const api = { dsin, dcos, dexp, dpow, stateHash, driftYaw, C, CLASSES, ORDER, COURSES, NAMES, rng, createTrack, appendScene, ensure, segAt, frameAt, create, step, zoneSpeed, zoneDist, steerMax, yawMax, expectedZone, classOf, makeBot, keyboard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DawnSim = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
