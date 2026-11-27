// SWATH — drawing. main.js describes a frame as plain data (no rule objects, no canvas calls); a renderer draws it.
// This file holds what every renderer shares (palette, sizes, shapes) and the Canvas 2D renderer.
//
// A frame is { arena, ui }.
//   arena (or null): the playfield. Large counts are packed in Float32Arrays ({ a, n, w }: n records of w numbers):
//     shards x,y,alpha · fodder.n / .d / .h (chasers, darts, just-hit) x,y,fx,fy,r · bullets x,y,vx,vy,lance
//     tough[] { kind, x, y, fx, fy, r, a, col, jx, jy, p, s, w } · lunges[] · warns[] · mines[] · traps[] { x, y, a, k, fly, tx, ty } · posts[] · shells[]
//     rings[] · parts[] · ship · boss · banner · notes[] · cues[] · low · flash · white · pulse · sx, sy (shake, in screen pixels)
//     cam { x, y, z }: the field point at the view's top left and the enlargement. Everything above is in field
//     units except banner, notes, cues, low, boss, flash and white, which are in screen pixels.
//   ui: a list of { op: 'text' | 'rect' | 'box' | 'poly' | 'ship' | 'lattice', ... } drawn over the arena in order.
(function () {
  'use strict';
  const VW = 960, VH = 700, OY = 60;
  const FONT = '"SWATH Azeret", "Courier New", "BIZ UDGothic", "Yu Gothic UI", "Yu Gothic", Meiryo, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", "Noto Sans JP", ui-monospace, Menlo, Consolas, monospace';   // (U3) Azeret Mono, font.js; the rest only if it fails to load. (2026-11-24) Azeret is cut to ASCII: Japanese falls through to the system's own gothic (none is shipped)
  const COL = {
    bg: '#05060c', dot: '#2b3763', grid: '#0d1224', wall: '#5a78c8', edge: '#2b3a66', ship: '#9ff6ff', shot: '#62e6ff', gold: '#ffd23c', text: '#cfd8ee', dim: '#6c7696', minus: '#ff7a4a', plus: '#8ef0ff',
    trap: '#d2a679', chaser: '#ff4f9a', charger: '#ff9a26', launcher: '#ff3b30', dart: '#ff3b30', leech: '#ff7ad9', sapper: '#d2a679', dome: '#ff9e8a', borer: '#e86cff', hound: '#ff6a5a', loom: '#e0b0ff', phalanx: '#ffa8a8', urchin: '#ff8a65', hive: '#ff5e7e', splitter: '#b46cff', bulwark: '#d77a9a', boss: '#ff2a6d', hot: '#ff5a2a', shield: '#fff0f6',
    hull: '#0b1a22', flash: '#ffc1dc',   // flash: a chaser just hit. Not white: white outlines are the ship's alone
  };
  // (V4) the families' accents, in core.js's FKEYS order (stream, blast, field, edge, hoard): all cool or lime, so
  // none reads as an enemy (warm, magenta) or as a shard (gold). A part's fire takes the colour of its family; a part
  // of two families takes the MAIN one's when MAIN is one of them (main.js, famIdx): the fire says what the build is.
  const FAM = ['#62e6ff', '#4f9dff', '#4dffa6', '#e2f4ff', '#b4ff4a'];
  COL.fam = FAM;
  const TAU = 6.2832;
  function ngon(n, r, rot) { const p = []; for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; p.push(Math.cos(a) * r, Math.sin(a) * r); } return p; }
  // (M3) the ship banked into a turn: its width narrows with the turn rate (lean -1 to 1)
  // (V2) the lattice's lines in overdrive: from their night blue to a dark amber, by how far overdrive has come on (0 to 1).
  // The lines only: the dots stay blue (they carry the kill rate), so nothing gold on the field but shards and overdrive
  function gridRgb(od) { const a = [13, 18, 36], b = [54, 42, 12], k = Math.max(0, Math.min(1, od || 0)); return a.map((v, i) => Math.round(v + (b[i] - v) * k)); }
  function shipLean(id, lean) { const P = shipPts(id, 1), k = 1 - 0.32 * Math.min(1, Math.abs(lean || 0)); if (k === 1) return P; for (let i = 1; i < P.length; i += 2) P[i] *= k; return P; }
  function shipPts(id, s) {
    if (id === 'anvil') return [12 * s, 0, 4 * s, 9 * s, -9 * s, 9 * s, -9 * s, -9 * s, 4 * s, -9 * s];
    if (id === 'needle') return [16 * s, 0, -8 * s, 4.5 * s, -4 * s, 0, -8 * s, -4.5 * s];
    if (id === 'warden') return [9 * s, 0, 5 * s, 8 * s, -7 * s, 10 * s, -10 * s, 0, -7 * s, -10 * s, 5 * s, -8 * s];   // a squat shield
    if (id === 'razor') return [15 * s, 0, -10 * s, 10 * s, -5 * s, 2 * s, -12 * s, 0, -5 * s, -2 * s, -10 * s, -10 * s];   // a swept blade
    // milestone 1: each outline says the build in one shape
    const P = {
      cinder: [11, 0, 2, 6, -8, 10, -5, 0, -8, -10, 2, -6],                 // a broad chevron with a burnt-out notch
      flint: [14, 0, 0, 7, -9, 3, -6, 0, -9, -3, 0, -7],                    // a struck shard
      harrow: [12, 0, 0, 4, -4, 10, -9, 10, -6, 0, -9, -10, -4, -10, 0, -4], // a rake: tines behind
      skiff: [12, 0, 4, 6, -8, 5, -8, -5, 4, -6],                           // a short blunt hull
      dredge: [10, 0, 6, 9, -9, 7, -6, 0, -9, -7, 6, -9],                    // a scoop, open at the front
      gilt: [12, 0, 6, 7, -6, 7, -10, 0, -6, -7, 6, -7],                     // a coin's hexagon drawn to a point
      drifter: [13, 0, -2, 8, -10, 0, -2, -8],                              // a plain kite
      // milestone 2
      magpie: [13, 0, 3, 5, -4, 10, -10, 4, -10, -4, -4, -10, 3, -5],        // a bird: beak forward, wings folded back
      ledger: [13, 0, 7, 7, -10, 7, -6, 0, -10, -7, 7, -7],                 // a strongbox drawn to a point, notched behind
      brace: [14, 3, 2, 3, 0, 9, -10, 6, -10, -6, 0, -9, 2, -3, 14, -3],     // two barrels side by side
      comet: [14, 0, 2, 4, -12, 7, -6, 0, -12, -7, 2, -4],                   // a head with a long split tail
      glacier: [11, 0, 5, 9, -3, 5, -10, 9, -7, 0, -10, -9, -3, -5, 5, -9],   // a jagged floe
      pedlar: [12, 0, 6, 8, -10, 8, -6, 3, -6, -3, -10, -8, 6, -8],          // a cart with a pack behind
      // milestone 3
      kiln: [10, 0, 8, 7, -2, 10, -10, 6, -10, -6, -2, -10, 8, -7],          // a round-bellied furnace
      bastion: [10, 0, 10, 8, -4, 8, -4, 11, -10, 11, -10, -11, -4, -11, -4, -8, 10, -8],   // a tower with a buttress each side
      moth: [11, 0, 0, 3, -6, 11, -10, 5, -6, 0, -10, -5, -6, -11, 0, -3],   // broad soft wings
      wisp: [14, 0, -4, 3, -11, 8, -7, 0, -11, -8, -4, -3],                  // a thin flame
      spark: [13, 0, 3, 3, 5, 10, -3, 4, -10, 6, -6, 0, -10, -6, -3, -4, 5, -10, 3, -3],   // a star thrown forward
      cutpurse: [13, 0, 5, 3, -2, 9, -10, 3, -6, 0, -10, -3, -2, -9, 5, -3],   // a hooked blade
      // milestone 4
      tether: [12, 0, 2, 6, -6, 6, -10, 10, -9, 0, -10, -10, -6, -6, 2, -6],   // a hull trailing a hooked line behind
      eddy: [12, 0, 6, 8, -2, 10, -9, 6, -4, 2, -9, -2, -2, -10, 6, -8],      // a swirl: one side curled inward
      surveyor: [12, 0, 3, 5, 3, 10, -3, 10, -3, 5, -10, 5, -10, -5, -3, -5, -3, -10, 3, -10, 3, -5],   // a cross: a tripod's head
      petard: [11, 0, 7, 8, -7, 8, -11, 3, -11, -3, -7, -8, 7, -8],          // a squat charge, blunt behind
      whip: [15, 0, 6, 2, -4, 7, -12, 9, -6, 0, -12, -9, -4, -7, 6, -2],      // a long lash with a swept tail
      goad: [14, 0, 4, 9, 1, 3, -10, 6, -6, 0, -10, -6, 1, -3, 4, -9],        // a prod with barbs
      // (milestone 5)
      halo: [13, 0, 3, 5, -3, 11, -9, 6, -6, 0, -9, -6, -3, -11, 3, -5],     // a ring-guard: wings held wide
      seine: [12, 0, 4, 8, -4, 10, -10, 5, -7, 0, -10, -5, -4, -10, 4, -8],  // a broad net-mouth
      fencer: [16, 0, 2, 3, -4, 9, -8, 3, -12, 0, -8, -3, -4, -9, 2, -3],    // a long blade with a guard
      trawler: [11, 0, 8, 7, -6, 9, -11, 4, -11, -4, -6, -9, 8, -7],        // a blunt hull, wide aft
      plinth: [12, 0, 6, 9, -10, 9, -10, -9, 6, -9],                          // a squared base
      claymore: [14, 0, 5, 5, 2, 10, -10, 6, -6, 0, -10, -6, 2, -10, 5, -5], // a broad blade with quillons
      // (milestone 6)
      drover: [12, 0, 6, 5, -2, 5, -6, 11, -11, 7, -8, 0, -11, -7, -6, -11, -2, -5, 6, -5],   // a hull with outriggers (its turrets fall behind)
      mason: [12, -3, 12, 3, 4, 10, -10, 10, -7, 0, -10, -10, 4, -10],                       // a trowel's blade
      brazier: [13, 0, 4, 4, 6, 9, -4, 7, -10, 10, -7, 0, -10, -10, -4, -7, 6, -9, 4, -4],   // a flame in a bowl
      bursar: [11, 0, 7, 7, -3, 10, -11, 6, -11, -6, -3, -10, 7, -7],                         // a round purse
      mire: [10, 0, 4, 11, -6, 6, -12, 10, -9, 0, -12, -10, -6, -6, 4, -11],                  // wide and low, wings trailing
      furnace: [12, 0, 8, 5, 8, 10, -9, 10, -11, 0, -9, -10, 8, -10, 8, -5],                  // a box with its mouth open
    }[id];
    if (P) return P.map(v => v * s);
    return [13 * s, 0, -8 * s, 8 * s, -3 * s, 0, -8 * s, -8 * s];
  }

  // ---- (U1) card icons: a grammar, so a new part costs one row. Glyphs are drawn in a unit box (-1..1) from a few
  // stroke ops: l polyline, p closed polygon, f filled polygon, c circle, d dashed circle, a arc (cx, cy, r, a0, a1),
  // o filled disc. A weapon's icon is its own shape on the field, so the card teaches what to look for. An item's is
  // the stat it raises (large, in the family's accent), the stat it costs (small, bottom right, in the minus colour),
  // and, for a conditional item, the condition (small, top left). tests/icons.cjs checks every part has its row.
  const GLYPH = {
    // weapons
    pulse: [['l', -0.9, -0.45, -0.35, -0.45], ['l', 0.05, -0.45, 0.6, -0.45], ['l', -0.6, 0, -0.05, 0], ['l', 0.35, 0, 0.9, 0], ['l', -0.9, 0.45, -0.35, 0.45], ['l', 0.05, 0.45, 0.6, 0.45]],
    scatter: [['o', -0.85, 0, 0.12], ...[-0.6, -0.3, 0, 0.3, 0.6].map(a => ['l', -0.85 + 0.85 * Math.cos(a), 0.85 * Math.sin(a), -0.85 + 1.75 * Math.cos(a), 1.75 * Math.sin(a)])],
    lance: [['l', -0.95, 0, 0.6, 0], ['p', 0.6, -0.18, 0.95, 0, 0.6, 0.18], ['l', -0.95, -0.25, -0.6, -0.25], ['l', -0.95, 0.25, -0.6, 0.25]],
    blades: [['o', 0, 0, 0.14], ['d', 0, 0, 0.72], ['a', 0, 0, 0.72, -0.5, 0.3], ['a', 0, 0, 0.72, 2.64, 3.44]],
    // (milestone 4) LEASH: a stake and its line to the ship; VORTEX: a shell and the spiral it draws in
    leash: [['p', -0.75, 0.45, -0.55, 0.65, -0.35, 0.45, -0.55, 0.25], ['l', -0.55, 0.45, 0.75, -0.55], ['o', 0.75, -0.55, 0.14]],
    vortex: [['a', 0, 0, 0.85, 0, 4.2], ['a', 0, 0, 0.55, 1.6, 5.8], ['a', 0, 0, 0.28, 3.2, 7.4], ['o', 0, 0, 0.12]],
    mortar: [['d', 0.35, 0.35, 0.55], ['a', -0.15, 0.7, 0.95, 3.6, 5.2], ['o', -0.75, 0.05, 0.14]],
    post: [['p', 0, -0.5, 0.5, 0, 0, 0.5, -0.5, 0], ['o', 0, 0, 0.14], ['d', 0, 0, 0.95]],
    glaive: [['l', -0.5, -0.5, 0.5, 0.5], ['l', -0.5, 0.5, 0.5, -0.5], ['a', 0, 0, 0.85, -2.4, 0.8], ['l', 0.6, 0.6, 0.62, 0.3], ['l', 0.6, 0.6, 0.32, 0.62]],
    anchor: [['l', -0.5, 0, 0.95, 0], ['l', -0.5, -0.12, 0.95, -0.12], ['l', -0.95, -0.6, -0.95, 0.6], ['l', -0.8, -0.6, -0.8, 0.6], ['l', -0.65, -0.6, -0.65, 0.6]],
    rampart: [['l', -0.9, -0.95, -0.9, 0.95], ['l', -0.9, -0.5, -0.7, -0.5], ['l', -0.9, 0.5, -0.7, 0.5], ['l', -0.7, 0, 0.35, 0], ['c', 0.6, 0, 0.32]],
    censer: [['l', -0.95, 0.1, -0.4, 0.1], ['l', -0.2, 0.1, 0.35, 0.1], ['l', -0.7, 0.55, -0.15, 0.55], ['l', 0.1, 0.55, 0.65, 0.55], ['l', 0.45, -0.85, 0.85, -0.45], ['l', 0.45, -0.45, 0.85, -0.85]],
    toll: [['c', 0, 0, 0.8], ['f', 0, -0.95, 0.12, -0.8, 0, -0.65, -0.12, -0.8], ['f', 0.82, 0.4, 0.94, 0.55, 0.82, 0.7, 0.7, 0.55], ['f', -0.82, 0.4, -0.7, 0.55, -0.82, 0.7, -0.94, 0.55]],
    mine: [['c', 0.25, 0, 0.5], ['l', 0, 0, 0.5, 0], ['l', 0.25, -0.25, 0.25, 0.25], ['o', -0.55, 0, 0.07], ['o', -0.8, 0, 0.06]],
    // stats and conditions
    dmg: [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785, r = i & 1 ? 0.6 : 0.95; return ['l', Math.cos(a) * 0.25, Math.sin(a) * 0.25, Math.cos(a) * r, Math.sin(a) * r]; }),
    rate: [['l', -0.8, -0.6, -0.2, 0, -0.8, 0.6], ['l', 0, -0.6, 0.6, 0, 0, 0.6]],
    range: [['l', -0.9, -0.3, -0.9, 0.3], ['l', -0.9, 0, 0.85, 0], ['l', 0.55, -0.3, 0.85, 0, 0.55, 0.3]],
    speed: [['p', 0.9, 0, 0.2, 0.45, 0.4, 0, 0.2, -0.45], ['l', -0.9, -0.3, -0.1, -0.3], ['l', -0.7, 0, 0.1, 0], ['l', -0.9, 0.3, -0.1, 0.3]],
    hull: [['p', -0.85, -0.5, -0.35, -0.5, -0.35, 0.5, -0.85, 0.5], ['p', -0.25, -0.5, 0.25, -0.5, 0.25, 0.5, -0.25, 0.5], ['p', 0.35, -0.5, 0.85, -0.5, 0.85, 0.5, 0.35, 0.5]],
    reach: [['d', 0, 0, 0.88], ['f', 0, -0.3, 0.22, 0, 0, 0.3, -0.22, 0]],
    life: [['p', 0, -0.4, 0.28, 0, 0, 0.4, -0.28, 0], ['a', 0, 0, 0.85, -1.57, 3.14]],
    blast: [['c', 0, 0, 0.45], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785; return ['l', Math.cos(a) * 0.65, Math.sin(a) * 0.65, Math.cos(a) * 0.95, Math.sin(a) * 0.95]; })],
    bspeed: [['l', 0.2, 0, 0.9, 0], ['l', -0.9, -0.3, -0.2, -0.3], ['l', -0.9, 0.3, -0.2, 0.3], ['l', -0.6, 0, 0, 0]],
    pierce: [['c', -0.35, 0, 0.32], ['c', 0.4, 0, 0.32], ['l', -0.95, 0, 0.95, 0]],
    bounce: [['l', 0.8, -0.95, 0.8, 0.95], ['l', -0.9, -0.8, 0.8, 0, -0.9, 0.8]],
    split: [['l', -0.9, 0, 0, 0], ['l', 0, 0, 0.8, -0.6], ['l', 0, 0, 0.8, 0.6]],
    homing: [['a', -0.1, 0.9, 1.2, -2.6, -1.0], ['l', 0.25, -0.5, 0.55, -0.1, 0.1, 0.05]],
    aim: [['c', 0, 0, 0.55], ['l', 0, -0.95, 0, -0.3], ['l', 0, 0.3, 0, 0.95], ['l', -0.95, 0, -0.3, 0], ['l', 0.3, 0, 0.95, 0]],
    fwd: [['p', -0.2, 0, -0.75, 0.4, -0.6, 0, -0.75, -0.4], ['l', 0, 0, 0.95, 0], ['l', 0.7, -0.22, 0.95, 0, 0.7, 0.22]],
    drop: [['f', -0.55, -0.2, -0.35, 0.1, -0.55, 0.4, -0.75, 0.1], ['f', 0.55, -0.2, 0.75, 0.1, 0.55, 0.4, 0.35, 0.1], ['f', 0, -0.75, 0.2, -0.45, 0, -0.15, -0.2, -0.45]],
    espeed: [['p', -0.95, 0, -0.35, -0.4, -0.35, 0.4], ['l', -0.1, -0.25, 0.9, -0.25], ['l', 0.1, 0.25, 0.9, 0.25]],
    mult: [['l', -0.55, -0.55, 0.55, 0.55], ['l', -0.55, 0.55, 0.55, -0.55], ['c', 0, 0, 0.9]],
    regen: [['p', -0.7, -0.7, 0.7, -0.7, 0.7, 0.7, -0.7, 0.7], ['l', 0, -0.4, 0, 0.4], ['l', -0.4, 0, 0.4, 0]],
    od: [['c', 0, 0, 0.45], ['c', 0, 0, 0.85]],
    floor: [['p', -0.4, -0.85, 0.05, -0.4, -0.4, 0.05, -0.85, -0.4], ['c', 0.45, 0.45, 0.38], ['l', 0.3, 0.45, 0.6, 0.45]],
    snare: [['a', 0, 0, 0.85, 0, 4.7], ['a', 0, 0, 0.55, 1.6, 6.2], ['a', 0, 0, 0.25, 3.1, 7.8]],
    close: [['o', 0, 0, 0.16], ['l', -0.95, 0, -0.35, 0], ['l', -0.55, -0.22, -0.35, 0, -0.55, 0.22], ['l', 0.95, 0, 0.35, 0], ['l', 0.55, -0.22, 0.35, 0, 0.55, 0.22]],
    fuse: [['c', 0, 0.25, 0.55], ['l', 0.35, -0.2, 0.6, -0.6], ['l', 0.5, -0.9, 0.6, -0.6, 0.9, -0.7]],
    frag: [['c', 0, 0, 0.3], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785 + 0.39; return ['l', Math.cos(a) * 0.55, Math.sin(a) * 0.55, Math.cos(a) * 0.7, Math.sin(a) * 0.7]; }), ...[0, 2, 4, 6].map(i => { const a = i * 0.785 + 0.39; return ['o', Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.07]; })],
    price: [['f', 0, -0.55, 0.38, 0, 0, 0.55, -0.38, 0], ['l', 0.75, 0.6, 0.75, -0.6], ['l', 0.55, -0.35, 0.75, -0.6, 0.95, -0.35]],
    tough: [['p', ...[0, 1, 2, 3, 4, 5].flatMap(i => [Math.cos(i * 1.047) * 0.85, Math.sin(i * 1.047) * 0.85])]],
    empty: [['l', -0.8, -0.8, -0.3, -0.8], ['l', 0.3, -0.8, 0.8, -0.8, 0.8, -0.3], ['l', 0.8, 0.3, 0.8, 0.8, 0.3, 0.8], ['l', -0.3, 0.8, -0.8, 0.8, -0.8, 0.3], ['l', -0.8, -0.3, -0.8, -0.8]],
    hurt: [['p', -0.8, -0.55, 0.8, -0.55, 0.8, 0.55, -0.8, 0.55], ['l', -0.1, -0.55, 0.15, -0.1, -0.15, 0.15, 0.1, 0.55]],
    // (milestone 5) FLARE: a bolt through a line, bursting at its end; DRAGNET: a bolt and the shards it hauls
    flare: [['l', -0.95, 0, 0.25, 0], ['c', 0.58, 0, 0.3], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047, c = Math.cos(a), s = Math.sin(a); return ['l', 0.58 + c * 0.38, s * 0.38, 0.58 + c * 0.55, s * 0.55]; })],
    dragnet: [['l', -0.95, -0.2, 0.6, -0.2], ['p', 0.6, -0.38, 0.95, -0.2, 0.6, -0.02], ['f', -0.35, 0.25, -0.18, 0.47, -0.35, 0.69, -0.52, 0.47], ['f', 0.15, 0.25, 0.32, 0.47, 0.15, 0.69, -0.02, 0.47]],
    dist: [['o', -0.8, 0, 0.15], ['l', -0.55, 0, 0.5, 0], ['c', 0.78, 0, 0.2]],
    hit: [['p', 0.55, 0, -0.35, 0.45, -0.1, 0, -0.35, -0.45], ['d', 0, 0, 0.9]],
    siphon: [['l', -0.9, 0.4, 0.1, -0.1], ['l', -0.7, 0.65, 0.3, 0.15], ['p', 0.55, -0.6, 0.8, -0.25, 0.55, 0.1, 0.3, -0.25]],   // (milestone 3) two short bolts and the shard they bring
    // (milestone 1)
    coffer: [['f', -0.55, -0.25, -0.3, 0.05, -0.55, 0.35, -0.8, 0.05], ['f', 0.25, -0.25, 0.5, 0.05, 0.25, 0.35, 0, 0.05], ['l', -0.95, 0.05, -0.85, 0.05], ['l', 0.6, 0.05, 0.95, 0.05], ['l', -0.6, -0.65, 0.6, -0.65]],
    clear: [['d', 0, 0, 0.85], ['o', 0, 0, 0.16]],
    full: [['c', 0, 0, 0.75], ['o', 0, 0, 0.5]],
    push: [['c', 0, 0, 0.3], ...[0, 1, 2, 3].map(i => { const a = i * 1.571 + 0.785, c = Math.cos(a), s = Math.sin(a); return ['l', c * 0.5, s * 0.5, c * 0.95, s * 0.95]; }), ...[0, 1, 2, 3].map(i => { const a = i * 1.571 + 0.785, c = Math.cos(a), s = Math.sin(a); return ['l', c * 0.95 - s * 0.2 - c * 0.2, s * 0.95 + c * 0.2 - s * 0.2, c * 0.95, s * 0.95, c * 0.95 + s * 0.2 - c * 0.2, s * 0.95 - c * 0.2 - s * 0.2]; })],
    pull: [['c', 0, 0, 0.18], ...[0, 1, 2, 3].map(i => { const a = i * 1.571 + 0.785, c = Math.cos(a), s = Math.sin(a); return ['l', c * 0.95, s * 0.95, c * 0.35, s * 0.35]; }), ...[0, 1, 2, 3].map(i => { const a = i * 1.571 + 0.785, c = Math.cos(a), s = Math.sin(a); return ['l', c * 0.6 - s * 0.2, s * 0.6 + c * 0.2, c * 0.35, s * 0.35, c * 0.6 + s * 0.2, s * 0.6 - c * 0.2]; })],
    coin: [['c', 0, 0, 0.85], ['f', 0, -0.45, 0.32, 0, 0, 0.45, -0.32, 0]],
    still: [['l', -0.35, -0.7, -0.35, 0.7], ['l', 0.35, -0.7, 0.35, 0.7]],
    arc: [['o', -0.8, 0.5, 0.12], ['l', -0.8, 0.5, -0.2, -0.3, 0.1, 0.25, 0.75, -0.55], ['c', -0.2, -0.3, 0.14], ['c', 0.1, 0.25, 0.14], ['c', 0.75, -0.55, 0.14]],
    bramble: [['d', 0, 0, 0.85], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047, c = Math.cos(a), s = Math.sin(a); return ['l', c * 0.45, s * 0.45, c * 0.85 - s * 0.15, s * 0.85 + c * 0.15]; })],
    small: [['c', -0.45, 0.3, 0.3], ['c', 0.45, -0.3, 0.3], ['l', -0.95, -0.8, -0.6, -0.8], ['l', 0.6, 0.8, 0.95, 0.8]],
    move: [['l', -0.9, 0.4, -0.2, 0.4], ['l', -0.9, -0.4, -0.2, -0.4], ['p', 0.9, 0, 0.1, 0.5, 0.3, 0, 0.1, -0.5]],
    // (milestone 6) PALISADE: a wall of stakes across a wake; CAIRN: a turret with shards heaped round it
    palisade: [['l', -0.9, -0.15, 0.9, -0.15], ['l', -0.9, 0.15, 0.9, 0.15], ['l', -0.6, -0.5, -0.6, 0.5], ['l', 0, -0.5, 0, 0.5], ['l', 0.6, -0.5, 0.6, 0.5], ['l', -0.3, 0.95, -0.3, 0.6], ['l', 0.3, 0.95, 0.3, 0.6]],
    cairn: [['p', 0, -0.45, 0.45, 0, 0, 0.45, -0.45, 0], ['o', 0, 0, 0.12], ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 + 0.6, c = Math.cos(a) * 0.78, s = Math.sin(a) * 0.78; return ['f', c, s - 0.15, c + 0.12, s, c, s + 0.15, c - 0.12, s]; })],
    shield: [['a', 0, 0, 0.8, -1.2, 1.2], ['l', -0.4, -0.7, -0.4, 0.7]],
    fresh: [['f', 0, -0.3, 0.22, 0, 0, 0.3, -0.22, 0], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * 1.047; return ['l', Math.cos(a) * 0.5, Math.sin(a) * 0.5, Math.cos(a) * 0.85, Math.sin(a) * 0.85]; })],
  };
  // item id -> [the stat it raises, the stat it costs, the condition it waits on (or none)]
  const ITEM_ICON = {
    over: ['rate', 'hull'], caliber: ['dmg', 'rate'], hot: ['dmg', 'life'], heavy: ['dmg', 'bspeed'], glass: ['dmg', 'hull'],
    plate: ['hull', 'speed'], thrust: ['speed', 'hull'], barrel: ['range', 'rate'], reactor: ['rate', 'espeed', 'od'],
    split: ['split', 'life'], bounce: ['bounce', 'reach'], pierce: ['pierce', 'speed'], homing: ['homing', 'bspeed'],
    far: ['aim', 'close'], weak: ['aim', 'range'], head: ['fwd', 'aim'], magnet: ['reach', 'life'], amber: ['life', 'reach'],
    bait: ['drop', 'espeed'], keel: ['mult', 'speed'], mend: ['regen', 'speed'],
    payload: ['blast', 'hull', 'hurt'], fuse: ['fuse', 'range'], frag: ['frag', 'blast', 'od'], reactive: ['blast', 'hull', 'hit'],
    depot: ['floor', 'speed'], snare: ['snare', 'reach'], beacon: ['dmg', 'speed', 'floor'], choke: ['close', 'range'],
    prism: ['mult', 'mult', 'od'], rack: ['rate', 'dmg', 'empty'], grudge: ['dmg', 'price', 'hurt'], lode: ['drop', 'drop', 'tough'],
    // (milestone 1)
    tracer: ['rate', 'hull', 'clear'], hollow: ['dmg', 'rate', 'full'], powder: ['blast', 'reach', 'coin'],
    nest: ['rate', 'speed', 'floor'], scrap: ['drop', 'reach', 'floor'], spur: ['dmg', 'still', 'speed'], tally: ['dmg', 'life', 'drop'],
    greed: ['coin', 'mult', 'od'], tinder: ['small', 'rate'], caltrops: ['blast', 'speed', 'floor'], strafe: ['rate', 'still', 'move'],
    // (milestone 3)
    shock: ['push', 'dmg'], cluster: ['small', 'dmg'], relay: ['rate', 'rate', 'floor'], tripwire: ['fuse', 'dmg', 'floor'],
    // (milestone 4)
    crater: ['bramble', 'blast'], spill: ['small', 'reach', 'life'], perimeter: ['push', 'dmg', 'floor'],
    // (milestone 5)
    longshot: ['dmg', 'rate', 'dist'], quick: ['speed', 'hull', 'drop'], kindle: ['blast', 'blast', 'od'],
    // (milestone 6)
    tender: ['pull', 'rate', 'floor'], overwatch: ['aim', 'dmg', 'floor'], groundwork: ['rate', 'dmg', 'floor'], salvage: ['drop', 'reach', 'floor'],
    crowbar: ['dmg', 'dmg', 'shield'], hands: ['mult', 'life', 'fresh'],
    // (milestone 7)
    rifling: ['bspeed', 'dmg'], grapnel: ['reach', 'hull'], resin: ['life', 'rate'], loader: ['rate', 'range'],
  };
  function iconOps(kind, id) {
    if (kind === 'weapon') return GLYPH[id] ? [[GLYPH[id], 0, 0, 1, 'fam']] : null;
    const r = ITEM_ICON[id]; if (!r) return null;
    const out = [[GLYPH[r[0]], 0, 0, r[2] ? 0.86 : 1, 'fam'], [GLYPH[r[1]], 0.95, 0.95, 0.42, 'minus']];
    if (r[2]) out.push([GLYPH[r[2]], -0.95, -0.95, 0.42, 'cond']);
    return out;
  }

  function canvas2d(cv, opt) {
    const g = cv.getContext('2d'), mark = (opt && opt.mark) || function () { };
    function glow(color, w) { g.strokeStyle = color; g.globalAlpha *= 0.28; g.lineWidth = w + 4; g.stroke(); g.globalAlpha /= 0.28; g.lineWidth = w; g.stroke(); }
    function path(pts, close) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); if (close !== false) g.closePath(); }
    function text(s, x, y, size, color, align) { g.font = `bold ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
    function lattice(w, h, k, od) {
      // faint lines and a dot where they cross: always there, so the view's movement over the field can be seen
      g.fillStyle = od > 0.01 ? `rgb(${gridRgb(od).join(',')})` : COL.grid; for (let y = 20; y < h; y += 40) g.fillRect(0, y - 0.5, w, 1); for (let x = 20; x < w; x += 40) g.fillRect(x - 0.5, 0, 1, h);
      const sz = 2.5 + 2 * k; g.fillStyle = k > 0.05 ? `rgb(${43 + 50 * k | 0},${55 + 60 * k | 0},${99 + 100 * k | 0})` : COL.dot;
      for (let y = 20; y < h; y += 40) for (let x = 20; x < w; x += 40) g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }

    function tough(e, t) {
      const r = e.r, col = e.col;
      g.save(); g.translate(e.x, e.y); g.rotate(Math.atan2(e.fy, e.fx)); g.globalAlpha = e.a;
      if (e.jx || e.jy) g.translate(e.jx, e.jy);
      if (e.w) { g.beginPath(); g.arc(0, 0, r * 1.25 + 7, 0, TAU); g.globalAlpha *= 0.5; glow(col, 1.1); g.globalAlpha /= 0.5; }   // S11-1: warded on arrival: shut in a closed ring, as the dome's shell (nothing hurts it until it has acted)
      if (e.kind === 'charger') {
        path([r * 1.7, 0, -r, r * 0.75, -r * 0.3, 0, -r, -r * 0.75]); glow(col, 2);
        if (e.s === 'tail') { path([-r * 1.2, 0, -r * 3.4, 0], false); glow(col, 2); }
      } else if (e.kind === 'launcher') {
        path([r * 0.85, r * 0.85, -r * 0.85, r * 0.85, -r * 0.85, -r * 0.85, r * 0.85, -r * 0.85]); glow(col, 2);
        path([0, 0, r * 1.5, 0], false); glow(col, 2.5);
        if (e.p > 0) { const k = e.p; path([r * 1.5 + 9 * k, 0, r * 1.5 - 4 * k, 5 * k, r * 1.5 - 4 * k, -5 * k]); g.fillStyle = COL.dart; g.fill(); }
      } else if (e.kind === 'splitter') {
        path(ngon(6, r, 0)); glow(col, 2.2);
        for (let i = 0; i < 3; i++) { const a = i * 2.0944; path([0, 0, Math.cos(a) * r, Math.sin(a) * r], false); glow(col, 1.2); }
      } else if (e.kind === 'leech') {
        // an open ring with its mouth forward; the gold inside is what it has taken
        g.beginPath(); g.arc(0, 0, r, 0.6, TAU - 0.6); glow(col, 2.4);
        if (e.p > 0) { g.beginPath(); g.arc(0, 0, e.p, 0, TAU); g.fillStyle = COL.gold; g.fill(); }
      } else if (e.kind === 'dome') {
        // a shell around a core: shut, a whole ring; with the ship near, two halves split apart (s8: it opens up close)
        if (e.q) { g.save(); g.setLineDash([4, 6]); g.globalAlpha *= 0.35; g.beginPath(); g.arc(0, 0, e.q, 0, TAU); g.strokeStyle = col; g.lineWidth = 1.2; g.stroke(); g.restore(); }   // the reach within which it opens, shown as the ship nears
        const o = e.p ? 5 : 0; g.beginPath(); g.arc(0, 0, r * 0.45, 0, TAU); glow(col, e.p ? 2.6 : 1.4);
        g.beginPath(); g.arc(0, -o, r, Math.PI + 0.25, TAU - 0.25); glow(col, 2.4); g.beginPath(); g.arc(0, o, r, 0.25, Math.PI - 0.25); glow(col, 2.4);
      } else if (e.kind === 'hound') {
        // two chevrons, one behind the other: it runs and does not stop (A6)
        path([r * 1.4, 0, -r * 0.2, r * 0.85, r * 0.3, 0, -r * 0.2, -r * 0.85]); glow(col, 2);
        path([-r * 0.5, r * 0.75, -r * 1.5, r * 0.75 * 0.9, -r * 1.0, 0, -r * 1.5, -r * 0.75 * 0.9, -r * 0.5, -r * 0.75], false); glow(col, 1.4);
      } else if (e.kind === 'borer') {
        // a drill bit turning, four teeth round a core (s9: it comes up from under the floor where the ship stood)
        g.beginPath(); g.arc(0, 0, r * 0.45, 0, TAU); glow(col, 1.8);
        const pts = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.2, rr = i % 2 ? r * 0.7 : r * 1.35; pts.push(Math.cos(a) * rr, Math.sin(a) * rr); } path(pts); glow(col, 2.2);
      } else if (e.kind === 'sapper') {
        // pincers open forward (s8: the old pick read as a charger): it takes your floor apart
        path([r * 1.3, -r * 0.35, r * 0.4, -r * 0.95, -r * 0.8, -r * 0.6, -r * 0.8, r * 0.6, r * 0.4, r * 0.95, r * 1.3, r * 0.35], false); glow(col, 2.2);
        path([-r * 0.8, 0, r * 0.1, 0], false); glow(col, 1.4);
        if (e.q > 0) { g.globalAlpha = e.a * (0.35 + 0.65 * e.q); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(0, 0, r * 1.55, i * 1.0472 + 0.15, i * 1.0472 + 0.9); glow(COL.shield, 2); } g.globalAlpha = e.a; }   // S13-3: its shield, six plates round it
      } else if (e.kind === 'loom') {
        // a spindle: a four-point star turning in a broken ring (S11-4: it casts the closing ring)
        const pts = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.05, rr = i % 2 ? r * 0.38 : r * 1.25; pts.push(Math.cos(a) * rr, Math.sin(a) * rr); } path(pts); glow(col, 2);
        g.beginPath(); g.arc(0, 0, r * 1.55, 0.7, TAU - 0.7); glow(col, 1.2);
      } else if (e.kind === 'urchin') {
        // a burr: a core and eight spines, turned the way they will fly when it dies (milestone 6)
        g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); glow(col, 2.2);
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8; path([Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], false); glow(col, 1.6); }
      } else if (e.kind === 'phalanx') {
        // a tall shield with a bar across its face, marching (S11-4, milestone 5: one of a column with one gap)
        path([r * 0.45, -r * 1.15, r * 0.45, r * 1.15, -r * 0.45, r * 1.15, -r * 0.45, -r * 1.15]); glow(col, 2);
        path([r * 0.9, -r * 0.95, r * 0.9, r * 0.95], false); glow(col, 2.6);
      } else if (e.kind === 'hive') {
        path(ngon(5, r, t * 0.01)); glow(col, 3);
        path(ngon(5, r * (0.25 + 0.5 * e.p), -t * 0.02)); glow(col, 1.4);
      } else if (e.kind === 'bulwark') {
        g.beginPath(); g.arc(0, 0, r, 1.2217, -1.2217, false); g.closePath(); glow(col, 1.6);
        g.beginPath(); g.arc(0, 0, r + 3, -1.2217, 1.2217); glow(COL.shield, 4);
      } else if (e.kind === 'boss') {
        path(ngon(8, r, 0.3927)); glow(col, 3);
        path(ngon(8, r * 0.55, 0)); glow(e.base, 1.5);
        if (e.s !== 'stun') { g.beginPath(); g.arc(0, 0, r + 6, -1.369, 1.369); glow(COL.shield, 5); }
      }
      g.restore();
    }
    // the fodder is drawn as one path per colour: hundreds of triangles, a handful of strokes
    function fodder(F) {
      for (const key of ['n', 'd', 'h']) {
        const P = F.fodder[key]; if (!P.n) continue;
        const a = P.a; g.beginPath();
        for (let i = 0, j = 0; i < P.n; i++, j += 5) {
          const x = a[j], y = a[j + 1], c = a[j + 2], s = a[j + 3], r = a[j + 4], ax = r * 1.25, bx = -r * 0.8, by = r * 0.85;
          g.moveTo(x + c * ax, y + s * ax); g.lineTo(x + c * bx - s * by, y + s * bx + c * by); g.lineTo(x + c * bx + s * by, y + s * bx - c * by); g.closePath();
        }
        if (key === 'd') { g.fillStyle = COL.dart; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1; }
        glow(key === 'h' ? COL.flash : key === 'd' ? COL.dart : COL.chaser, 1.8);
      }
    }
    function arena(F) {
      g.save(); g.translate(0, OY);
      if (F.sx || F.sy) g.translate(F.sx, F.sy);
      g.beginPath(); g.rect(0, 0, F.w, F.h); g.clip();
      g.scale(F.cam.z, F.cam.z); g.translate(-F.cam.x, -F.cam.y);
      lattice(F.w, F.h, F.pulse, F.od);
      g.strokeStyle = COL.wall; g.lineWidth = 3; g.strokeRect(0, 0, F.w, F.h);   // the walls; beyond them there is no lattice
      mark('lattice');
      g.globalCompositeOperation = 'lighter';
      // spawn telegraphs
      for (const w of F.warns) { g.globalAlpha = w.a; g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.strokeStyle = w.col; g.lineWidth = 1.5; g.setLineDash([4, 5]); g.stroke(); g.setLineDash([]); }
      g.globalAlpha = 1;
      // shards: gold
      { const P = F.shards, a = P.a; g.fillStyle = COL.gold; for (let i = 0, j = 0; i < P.n; i++, j += 3) { const x = a[j], y = a[j + 1]; g.globalAlpha = a[j + 2]; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 4, y); g.lineTo(x, y + 5); g.lineTo(x - 4, y); g.closePath(); g.fill(); } }
      // the bell's cache: the same diamond, twice the size, with a ring
      for (const c of F.cache || []) { g.globalAlpha = c.a; g.beginPath(); g.moveTo(c.x, c.y - 10); g.lineTo(c.x + 8, c.y); g.lineTo(c.x, c.y + 10); g.lineTo(c.x - 8, c.y); g.closePath(); g.fill(); g.strokeStyle = COL.gold; g.lineWidth = 1.5; g.beginPath(); g.arc(c.x, c.y, 14, 0, 6.2832); g.stroke(); }
      g.globalAlpha = 1; mark('shards');
      for (const q of F.thorns || []) { g.globalAlpha = q.a; g.beginPath(); g.arc(q.x, q.y, q.r, 0, TAU); g.strokeStyle = FAM[q.f]; g.lineWidth = 1.2; g.setLineDash([3, 5]); g.stroke(); g.setLineDash([]); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, c = Math.cos(a), s = Math.sin(a); path([q.x + c * (q.r - 7), q.y + s * (q.r - 7), q.x + c * (q.r + 2) - s * 3, q.y + s * (q.r + 2) + c * 3], false); g.stroke(); } }   // BRAMBLE: a dashed ring with thorns turned in
      g.globalAlpha = 1;
      // SAPPER's traps: four spikes and a small ring in its colour (Z5: an URCHIN's in the URCHIN's); thrown, a thin ring where it lands
      for (const q of F.traps || []) { g.globalAlpha = q.a; g.strokeStyle = q.col || COL.sapper; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785, c = Math.cos(a), s = Math.sin(a); path([q.x + c * 3, q.y + s * 3, q.x + c * 10, q.y + s * 10], false); g.stroke(); } g.beginPath(); g.arc(q.x, q.y, 4, 0, TAU); g.stroke();
        if (q.fly) { g.globalAlpha = 0.85; g.lineWidth = 2; g.beginPath(); g.arc(q.tx, q.ty, 12 + 24 * q.fly, 0, TAU); g.stroke(); } else if (q.k > 0) { g.globalAlpha = 0.7; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, 9 + 20 * q.k, 0, TAU); g.stroke(); }
        if (q.w > 0) { g.globalAlpha = 0.5 + 0.5 * q.w; g.lineWidth = 1.5; g.beginPath(); g.arc(q.x, q.y, q.R - (q.R - 10) * q.w, 0, TAU); g.stroke(); g.globalAlpha = 0.25; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.arc(q.x, q.y, q.R, 0, TAU); g.stroke(); g.setLineDash([]); } }   // S13-1: about to go off: its reach, dashed, and a ring closing on it
      g.globalAlpha = 1;
      for (const q of F.stakes || []) { g.globalAlpha = q.a; g.fillStyle = FAM[q.f]; path([q.x, q.y - 6, q.x + 5, q.y, q.x, q.y + 6, q.x - 5, q.y], true); g.fill(); }   // (milestone 4) LEASH's stakes
      for (const m of F.mines) { g.globalAlpha = m.a; g.beginPath(); g.arc(m.x, m.y, 6, 0, TAU); glow(FAM[m.f], 1.5); path([m.x - 3, m.y, m.x + 3, m.y], false); g.stroke(); path([m.x, m.y - 3, m.x, m.y + 3], false); g.stroke(); }
      g.globalAlpha = 1;
      mark('floor'); fodder(F); mark('fodder');
      for (const e of F.tough) tough(e, F.t);
      // a lunge shows its line before it goes
      for (const l of F.lunges) { g.globalAlpha = l.a !== undefined ? l.a : l.locked ? 0.9 : 0.4; g.setLineDash(l.locked ? [] : [8, 8]); path([l.x1, l.y1, l.x2, l.y2], false); g.strokeStyle = l.col; g.lineWidth = l.w; g.stroke(); }
      g.setLineDash([]); g.globalAlpha = 1;
      mark('tough');
      // POST turrets: where you left them, with the ground they cover
      for (const q of F.posts) { const c = FAM[q.f]; g.globalAlpha = 0.14; g.beginPath(); g.arc(q.x, q.y, q.range, 0, TAU); g.strokeStyle = c; g.lineWidth = 1; g.setLineDash([2, 8]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; path([q.x, q.y - 9, q.x + 9, q.y, q.x, q.y + 9, q.x - 9, q.y]); g.fillStyle = COL.hull; g.fill(); glow(c, 2); g.beginPath(); g.arc(q.x, q.y, 3, 0, TAU); g.fillStyle = c; g.fill(); if (q.p) { g.beginPath(); g.arc(q.x, q.y, 14, 0, TAU); g.strokeStyle = c; g.globalAlpha = 0.85; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; } }   // (s26) in GARRISON's patrol: a ring, firing twice as fast
      { const P = F.bullets, a = P.a; for (let i = 0, j = 0; i < P.n; i++, j += 6) { if (a[j + 4] === 2) { const q = F.t * 0.45 + i, c = Math.cos(q) * 8, s = Math.sin(q) * 8; path([a[j] - c, a[j + 1] - s, a[j] + c, a[j + 1] + s], false); glow('#ffffff', 2.4); path([a[j] + s, a[j + 1] - c, a[j] - s, a[j + 1] + c], false); glow('#ffffff', 2.4); continue; } const lance = a[j + 4] > 0, k = lance ? 2.2 : 1.2; path([a[j], a[j + 1], a[j] - a[j + 2] * k, a[j + 1] - a[j + 3] * k], false); glow(lance ? '#ffffff' : FAM[a[j + 5]], lance ? 2.5 : 1.8); } }
      for (const q of F.flares || []) { g.strokeStyle = FAM[q.f]; g.globalAlpha = 0.25 + 0.45 * q.k; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, q.R, 0, TAU); g.stroke(); g.lineWidth = 2; path([q.x - 6, q.y, q.x + 6, q.y], false); g.stroke(); path([q.x, q.y - 6, q.x, q.y + 6], false); g.stroke(); g.globalAlpha = 1; }   // FLARE (s18): where each bolt bursts
      mark('bullets');
      for (const s of F.shells) {
        g.globalAlpha = 0.5; g.beginPath(); g.arc(s.tx, s.ty, s.rad, 0, TAU); g.strokeStyle = FAM[s.f]; g.lineWidth = 1; g.setLineDash([3, 6]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        g.beginPath(); g.arc(s.x, s.y, 4, 0, TAU); g.fillStyle = FAM[s.f]; g.fill();
      }
      mark('floor');
      for (const r of F.rings) { g.globalAlpha = r.a; g.beginPath(); g.arc(r.x, r.y, r.rad, 0, TAU); if (r.fill) { g.fillStyle = r.col; g.globalAlpha = r.a * 0.25; g.fill(); g.globalAlpha = r.a; } glow(r.col, 2); }
      mark('rings');
      for (const pt of F.parts) { g.globalAlpha = pt.life; path([pt.x, pt.y, pt.x - pt.vx * 2.5, pt.y - pt.vy * 2.5], false); g.strokeStyle = pt.color; g.lineWidth = 1.6; g.stroke(); }
      g.globalAlpha = 1; mark('particles');
      // the ship, its pickup reach and its blades
      const sh = F.ship;
      if (sh) {
        g.globalAlpha = 0.22; g.beginPath(); g.arc(sh.x, sh.y, sh.reach, 0, TAU); g.strokeStyle = COL.gold; g.lineWidth = 1; g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        for (const a of sh.blades) { g.beginPath(); g.arc(sh.x, sh.y, sh.orbit, a - 0.28, a + 0.28); glow(FAM[sh.bf], 3.5); }
        if (sh.od > 0) { g.globalAlpha = sh.od; g.beginPath(); g.arc(sh.x, sh.y, 17, 0, TAU); glow(COL.gold, 2); g.globalAlpha = 1; }
        // the hull is painted, not added as light: nothing piled on the ship can wash its shape out
        if (sh.aim) { g.save(); g.translate(sh.x, sh.y); g.rotate(Math.atan2(sh.fy, sh.fx)); g.globalAlpha = 0.35; g.beginPath(); g.moveTo(18, 0); g.lineTo(sh.aim, 0); g.strokeStyle = FAM[3]; g.lineWidth = 1.2; g.setLineDash([6, 8]); g.stroke(); g.setLineDash([]); g.restore(); }   // (M3) BOWSPRIT: where the guns fire
        if (sh.show) { g.save(); g.translate(sh.x, sh.y); g.rotate(Math.atan2(sh.fy, sh.fx)); g.lineJoin = 'round'; path(shipLean(sh.id, sh.lean)); g.globalCompositeOperation = 'source-over'; g.fillStyle = COL.hull; g.fill(); g.globalCompositeOperation = 'lighter'; glow(COL.ship, 2); g.restore(); }
      }
      g.globalCompositeOperation = 'source-over'; mark('ship');
      g.restore();
      over(F);
    }
    // what lies over the field and is not light: the boss's bar, banners, the flash of a hit, the frame
    function over(F) {
      g.save(); g.translate(0, OY);
      if (F.sx || F.sy) g.translate(F.sx, F.sy);
      g.beginPath(); g.rect(0, 0, F.w, F.h); g.clip();
      if (F.boss >= 0) { g.fillStyle = '#2a0c18'; g.fillRect(180, 10, 600, 8); g.fillStyle = COL.boss; g.fillRect(180, 10, 600 * F.boss, 8); }
      const b = F.banner;
      if (b) { g.globalAlpha = b.a; text(b.text, F.w / 2, 150, b.size || 44, COL.text, 'center'); if (b.sub) text(b.sub, F.w / 2, 196, 18, COL.text, 'center'); if (b.sub2) text(b.sub2, F.w / 2, 224, 18, b.c2 ? COL[b.c2] : COL.gold, 'center'); g.globalAlpha = 1; }   // (sub2 gold: the bounty; a second modifier's text in the first's colour, s18)
      for (const n of F.notes) { g.globalAlpha = n.a; text(n.text, n.x, n.y, n.size, n.col, 'center'); }
      g.globalAlpha = 1;
      // marks on the edge of the view toward what matters outside it
      for (const c of F.cues) { g.save(); g.translate(c.x, c.y); g.rotate(c.ang); g.globalAlpha = c.a; path([c.s, 0, -c.s * 0.7, c.s * 0.8, -c.s * 0.25, 0, -c.s * 0.7, -c.s * 0.8]); g.fillStyle = COL.bg; g.fill(); g.strokeStyle = c.col; g.lineWidth = 2; g.stroke(); g.restore(); }
      if (F.low > 0) { g.globalAlpha = F.low; g.strokeStyle = COL.hot; g.lineWidth = 6; g.strokeRect(3, 3, F.w - 6, F.h - 6); g.globalAlpha = 1; }
      if (F.flash > 0) { g.fillStyle = `rgba(255,40,60,${F.flash * 0.3})`; g.fillRect(0, 0, F.w, F.h); }
      if (F.white > 0) { g.fillStyle = `rgba(255,255,255,${F.white * 0.35})`; g.fillRect(0, 0, F.w, F.h); }
      g.restore();
    }
    function glyph(G, cx, cy, s, col, w) {
      g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const o of G) {
        const t = o[0];
        if (t === 'c' || t === 'd' || t === 'o' || t === 'a') { g.beginPath(); g.arc(cx + o[1] * s, cy + o[2] * s, o[3] * s, t === 'a' ? o[4] : 0, t === 'a' ? o[5] : TAU); if (t === 'd') g.setLineDash([2, 3]); if (t === 'o') g.fill(); else g.stroke(); g.setLineDash([]); continue; }
        g.beginPath(); g.moveTo(cx + o[1] * s, cy + o[2] * s); for (let i = 3; i < o.length; i += 2) g.lineTo(cx + o[i] * s, cy + o[i + 1] * s);
        if (t === 'f') { g.closePath(); g.fill(); } else { if (t === 'p') g.closePath(); g.stroke(); }
      }
      g.lineCap = 'butt'; g.lineJoin = 'miter';
    }
    function icon(o) {
      const L = iconOps(o.kind, o.id), a = g.globalAlpha;
      if (!L) { g.strokeStyle = COL.dim; g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, o.y, o.s, 0, TAU); g.stroke(); return; }
      for (const [G, dx, dy, k, role] of L) {
        // (S11-7: the reader found the badges small and dark: a badge is a third larger, its ring in its own colour)
        const badge = role !== 'fam', x = o.x + dx * o.s * (badge ? 1.08 : 1), y = o.y + dy * o.s * (badge ? 1.08 : 1), s = o.s * k * (badge ? 1.33 : 1), col = role === 'minus' ? COL.minus : badge ? COL.text : o.fam;
        if (badge) { g.fillStyle = '#10152a'; g.beginPath(); g.arc(x, y, s * 1.35, 0, TAU); g.fill(); g.strokeStyle = role === 'minus' ? COL.minus : COL.text; g.lineWidth = 1.5; g.stroke(); }   // a badge: a disc that cuts the large glyph
        g.globalAlpha = a * 0.3; glyph(G, x, y, s, col, role === 'fam' ? 5 : 3); g.globalAlpha = a; glyph(G, x, y, s, col, role === 'fam' ? 2 : 1.4);
      }
    }
    function ui(ops) {
      for (const o of ops) {
        g.globalAlpha = o.a === undefined ? 1 : o.a;
        if (o.op === 'text') text(o.s, o.x, o.y, o.size, o.col, o.align);
        else if (o.op === 'rect') { g.fillStyle = o.col; g.fillRect(o.x, o.y, o.w, o.h); }
        else if (o.op === 'box') { g.strokeStyle = o.col; g.lineWidth = o.lw; g.strokeRect(o.x, o.y, o.w, o.h); }
        else if (o.op === 'ring') { g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.strokeStyle = o.col; g.lineWidth = o.lw; g.stroke(); }   // (I3) the touch stick
        else if (o.op === 'poly') { if (o.add) g.globalCompositeOperation = 'lighter'; path(o.pts); g.fillStyle = o.col; g.fill(); g.globalCompositeOperation = 'source-over'; }
        else if (o.op === 'ship') { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; path(shipPts(o.id, o.s)); glow(o.col, 2.5); g.restore(); }
        else if (o.op === 'segs') { g.beginPath(); const q = o.s; for (let i = 0; i < q.length; i += 4) { g.moveTo(q[i], q[i + 1]); g.lineTo(q[i + 2], q[i + 3]); } g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; glow(o.col, o.lw); g.lineCap = 'butt'; g.globalCompositeOperation = 'source-over'; }   // (title) loose strokes in one glowing path: the logo
        else if (o.op === 'pline') { g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; path(o.pts, o.close); glow(o.col, o.lw); g.lineJoin = 'miter'; g.globalCompositeOperation = 'source-over'; }   // (title) a glowing outline: a chaser, a shot
        else if (o.op === 'lattice') lattice(o.w, o.h, 0);
        else if (o.op === 'icon') icon(o);
        else if (o.op === 'glyph' && GLYPH[o.g]) { const a = g.globalAlpha; g.globalAlpha = a * 0.3; glyph(GLYPH[o.g], o.x, o.y, o.s, o.col, 3); g.globalAlpha = a; glyph(GLYPH[o.g], o.x, o.y, o.s, o.col, 1.4); }   // one stat glyph (S11-7: at the head of a card's plus and minus lines)
      }
      g.globalAlpha = 1;
    }
    return {
      name: 'canvas2d',
      draw(frame) {
        g.setTransform(cv.width / VW, 0, 0, cv.height / VH, 0, 0);   // (H2) the canvas may hold more pixels than the view: everything is drawn in view units
        g.fillStyle = COL.bg; g.fillRect(0, 0, VW, VH);
        if (frame.arena) { arena(frame.arena); mark('overlay'); }
        ui(frame.ui); mark('hud');
      },
      // everything except the field's light, on a clear canvas: another renderer lays this over its own field
      overlay(frame) { g.setTransform(cv.width / VW, 0, 0, cv.height / VH, 0, 0); g.clearRect(0, 0, VW, VH); if (frame.arena) over(frame.arena); ui(frame.ui); },
    };
  }

  window.SWATH_VIEW = { VW, VH, OY, FONT, COL, FAM, TAU, shipPts, shipLean, gridRgb, ngon, canvas2d, GLYPH, ITEM_ICON, iconOps };
})();
