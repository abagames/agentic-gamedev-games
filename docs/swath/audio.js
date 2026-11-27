// SWATH — the synthesized sound: effects and music. Game code calls SFX.play(name, arg) and SFX.music(state);
// nothing here touches the rules.
//
// Concept (README, agreed): techno at 130 beats a minute, made in code, dry. The music gives the weight (a kick on
// every beat, an off-beat bass) and the game plays over it: kills and shards fall on the sixteenth notes, kills as
// drums, shards as a run of notes in the music's key. A wave is an arc: thin at its start, layers arriving as it
// goes, a snare roll and a rising noise over its last quarter, silence at the bell, a quiet chord in the shop.
// Overdrive adds an acid line. Harsh timbres outside the music (saw, noise bursts) belong to threats.
//
// Four classes (backlog S4). MUST: what the player has to hear (a hit, a lunge, overdrive gained and lost, the
// bell, the boss, low hull). FEEDBACK: confirmations (shop, a tough enemy down, a leech escaping, blasts). TEXTURE:
// fire, fodder kills, shards. MUSIC. A MUST sound ducks texture and music while it plays; the kick ducks everything
// but itself for a moment (the pump); FEEDBACK and TEXTURE have voice limits.
(function () {
  'use strict';
  let ac = null, live = null, muted = false;
  const MASTER = 0.7, MUST = 0, FEED = 1, TEX = 2, MUS = 3, LIMIT = [8, 6, 7];
  // tempo climbs with the run: 124 beats a minute in wave 1, 142 in wave 19, 146 for the boss; 130 on the title and in the shop
  const bpmOf = (wave, boss) => boss ? 146 : 124 + 18 * Math.min(1, (wave - 1) / 18);

  function build(ctx, opt) {
    opt = opt || {};
    const out = ctx.createGain(); out.gain.value = MASTER;
    (opt.limit === false ? out : limiter(ctx, out)).connect(ctx.destination);
    const heard = (c) => (opt.only === undefined || opt.only === c) && opt.mute !== c ? 1 : 0;
    const bus = [0, 1, 2].map((c) => { const g = ctx.createGain(); g.gain.value = heard(c); return g; });
    // (S9) the person's two levels: effects (every class but music) and music, each a gain of its own before the master
    const fxl = ctx.createGain(), mvol = ctx.createGain(); fxl.connect(out); mvol.connect(out);
    const duck = ctx.createGain(), pumpT = ctx.createGain(); duck.connect(pumpT); pumpT.connect(fxl);   // texture: ducked by MUST, pumped by the kick
    bus[MUST].connect(fxl); bus[FEED].connect(fxl); bus[TEX].connect(duck);
    // music: voices -> pump (the kick's duck) -> duckM (MUST's duck) -> low-pass (closes when the hull is low) -> level -> out; the kick skips the pump
    const pump = ctx.createGain(), duckM = ctx.createGain(), mfilt = ctx.createBiquadFilter(), mlev = ctx.createGain(), mgate = ctx.createGain(), kickBus = ctx.createGain();
    mfilt.type = 'lowpass'; mfilt.frequency.value = 18000; mlev.gain.value = 0; mgate.gain.value = heard(MUS);
    pump.connect(duckM); kickBus.connect(duckM); duckM.connect(mfilt); mfilt.connect(mlev); mlev.connect(mgate); mgate.connect(mvol);
    let at = 0, dest = bus[TEX]; const last = {}, ends = [[], [], []], held = { d: { v: 1, until: -9 }, m: { v: 1, until: -9 } };   // held: the duck now on (level, until)

    function tone(type, f0, f1, dur, vol, delay) {
      const t = at + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    }
    function saw(f, cut0, cut1, dur, vol, delay) {   // (s28) the music's filtered saw, for a jingle on the effects bus
      const t = at + (delay || 0), o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.Q.value = 4; fl.frequency.setValueAtTime(cut0, t); fl.frequency.exponentialRampToValueAtTime(cut1, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.5); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(fl); fl.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    }
    // one second of noise, made once; bursts and the bed read from it at random places
    const nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); { const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    function noise(dur, vol, cut, delay) {
      const t = at + (delay || 0), s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + dur);
      s.buffer = nbuf; s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * (1 - dur)); s.stop(t + dur + 0.01);
    }

    // ---- music (S2): one step per sixteenth note, from the state the game last reported
    function mtone(type, f0, f1, t, dur, vol, to) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(to); o.start(t); o.stop(t + dur + 0.02); }
    function mnoise(kind, freq, q, t, dur, vol, to) { const sr = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = kind; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); sr.buffer = nbuf; sr.connect(f); f.connect(g); g.connect(to); sr.start(t, Math.random() * (1 - dur)); sr.stop(t + dur + 0.01); }
    function filtered(f, cut0, cut1, q, t, dur, vol) { const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.Q.value = q; fl.frequency.setValueAtTime(cut0, t); fl.frequency.exponentialRampToValueAtTime(cut1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(fl); fl.connect(g); g.connect(pump); o.start(t); o.stop(t + dur + 0.02); }
    let STEP = 60 / 130 / 4;                                             // a sixteenth note at the present tempo
    function kick(t, v, hard) {
      mtone('sine', 165 + 40 * hard, 42, t, 0.26, 0.6 * v, kickBus); mtone('triangle', 900 + 1400 * hard, 200, t, 0.02, (0.1 + 0.12 * hard) * v, kickBus);
      if (hard > 0.3) mtone('square', 110, 45, t, 0.09, 0.12 * hard * v, kickBus);                                                // later waves: an edge on the kick
      if (hard > 0.6) mnoise('lowpass', 90, 2, t + STEP, STEP * 2.6, 0.5 * (hard - 0.5), pump);                                    // and a rumble between kicks
      for (const g of [pump.gain, pumpT.gain]) { g.cancelScheduledValues(t); g.setValueAtTime(1 - 0.5 * v, t); g.linearRampToValueAtTime(1, t + 0.2); }   // the pump
    }
    const hz = (semi, base) => base * Math.pow(2, semi / 12);
    const BASS = [0, 0, 0, 3, 0, 0, -2, 5], ACID = [0, 0, 12, 0, 3, 0, 12, 10, 0, 0, 7, 0, 3, 12, 0, 10], CHORD = [0, 3, 7, 10];   // A minor outside the waves
    const DRIVE = [0, 12, 0, 0, 12, 0, 7, 12];
    // (S11) the run in four acts, each with its key, bass figure and lead: waves 1 to 6 in A, 7 to 13 in C, 14 to 19 in D,
    // the boss back in A with a figure on the flat second. Past the boss the three acts come round again, two waves each.
    // The shards' notes (note() below) follow the key, so a run of them stays in tune with the act
    const ACTS = [
      { key: 0, bass: BASS, lead: [12, 7, 10, 7, 12, 15, 10, 7] },
      { key: 3, bass: [0, 0, 7, 5, 0, 0, 3, -2], lead: [12, 10, 7, 10, 12, 15, 17, 15] },
      { key: 5, bass: [0, 3, 0, 7, 0, -2, 0, 5], lead: [15, 12, 10, 12, 7, 10, 12, 10] },
      { key: 0, bass: [0, 0, 1, 0, 0, 0, -2, 1], lead: [12, 13, 12, 10, 7, 10, 13, 12] },
    ];
    const actOf = (w, boss) => boss ? 3 : w > 20 ? ((w - 21) >> 1) % 3 : w <= 6 ? 0 : w <= 13 ? 1 : 2;
    let KEY = 0;
    const kx = (f, X) => f * Math.pow(2, (X === undefined ? KEY : X) / 12);   // (s28) a pitched effect in the music's present key (written in A)
    // (S11) the build in the music: the MAIN family sets a figure's voice and shape, in the family's firing timbre (S7);
    // how many of its effects are on (its thresholds: 2, 4, 6 parts) sets how much of it plays. Read at a wave's start
    // (the parts are bought in the shop), so the change is heard on the first bar of the next wave, in the act's key.
    // STREAM a fast triangle arpeggio; BLAST heavy low eighths; FIELD square syncopation; EDGE noise-cut stabs; HOARD bells.
    const FAMFIG = [
      (t, p, bar, X, n) => { const F = [0, 7, 12, 7, 3, 7, 12, 15, 0, 7, 12, 7, 3, 10, 12, 15]; if (n < 2 && p % 2) return; mtone('triangle', hz(F[p] + X, 440), hz(F[p] + X, 440), t, STEP * 0.8, 0.10, pump); if (n >= 3 && p % 2 === 0) mtone('triangle', hz(F[p] + X + 12, 440), hz(F[p] + X + 12, 440), t, STEP * 0.6, 0.045, pump); },
      (t, p, bar, X, n) => { if (p % 2 || p % 4 === 0 && n < 3) return; if (n < 2 && p !== 6 && p !== 14) return; const N = [0, 0, 0, 12, 0, 0, 7, 3][p >> 1]; filtered(hz(N + X, 110), 1100, 180, 4, t, STEP * 1.5, 0.06); if (n >= 3) filtered(hz(N + X + 7, 110), 900, 200, 3, t, STEP * 1.2, 0.03); },
      (t, p, bar, X, n) => { const H = n < 2 ? { 6: 7, 13: 10 } : n < 3 ? { 3: 7, 6: 10, 10: 7, 13: 12 } : { 0: 12, 3: 7, 6: 10, 8: 15, 10: 7, 13: 12 }; if (H[p] === undefined) return; mtone('square', hz(H[p] + X, 440), hz(H[p] + X, 440), t, STEP * 0.7, 0.09, pump); },
      (t, p, bar, X, n) => { const H = n < 2 ? [5, 13] : n < 3 ? [1, 2, 5, 9, 10, 13] : [1, 2, 5, 7, 9, 10, 13, 15]; if (!H.includes(p)) return; mnoise('bandpass', 2600 + 400 * (p % 3), 2, t, 0.04, 0.5, pump); mtone('square', hz(X + (p % 4 === 1 ? 19 : 12), 440), hz(X + 7, 440), t, 0.04, 0.08, pump); },
      (t, p, bar, X, n) => { const H = n < 2 ? { 0: 0 } : n < 3 ? { 0: 0, 6: 7, 10: 10 } : { 0: 0, 3: 3, 6: 7, 10: 10, 13: 12 }; if (H[p] === undefined) return; const f = hz(H[p] + X + 12, 440); mtone('sine', f, f, t, STEP * 3, 0.075, pump); mtone('sine', f * 2.76, f * 2.76, t, STEP * 1.2, 0.025, pump); if (n >= 3) mtone('sine', f, f, t + STEP * 3, STEP * 2, 0.03, pump); },
    ];
    let famL = -1, lvL = 0;
    let M = { mode: 'off' }, next = -1, ni = 0, n0 = 0, waveWas = -1, levWas = 'off';
    function step(t, n) {
      const p = ((n - n0) % 16 + 16) % 16, bar = Math.floor((n - n0) / 16), m = M.mode;
      if (m === 'wave' && opt && opt.famOnly) { if (M.famL >= 0 && M.lvL >= 1) FAMFIG[M.famL](t, p, bar, ACTS[actOf(M.wave, M.boss)].key, M.lvL); return; }   // (S11, tests/mix.cjs) the build's figure alone
      if (m === 'wave') {
        // h: how far into the run (0 in wave 1, 1 in wave 19 and for the boss). The music is built from it: the same
        // kick and key all run, and with every few waves something is added or made harder
        const k = M.k, w = M.wave, boss = M.boss, h = boss ? 1 : Math.min(1, (w - 1) / 18), fin = boss ? 0 : Math.max(0, (k - 0.75) / 0.25), r = Math.min(1, M.r);
        if (p % 4 === 0) kick(t, 1, h);
        if (h > 0.75 && k > 0.5 && p === 14) kick(t, 0.7, h);                                                                               // a pushed kick before the bar, late
        const A = ACTS[actOf(w, boss)], X = A.key, root = A.bass[(bar % 2) * 4 + (p >> 2)] + X, cut = 250 + 1500 * r + 600 * h;
        if (p % 4 === 2) filtered(hz(root, 55), cut, 180, 5, t, STEP * 1.7, 0.2);                                                           // the bass opens with the multiplier
        else if (p % 4 !== 0 && (boss || h > 0.3)) filtered(hz(root + (h > 0.6 ? DRIVE[(p + bar) % 8] : 0), 55), cut, 200, 6, t, STEP * 0.9, 0.11 + 0.05 * h);   // from wave 7 it runs in sixteenths; from wave 12 it jumps octaves
        if ((k > 0.2 || w > 3 || boss) && p % 4 === 2) mnoise('highpass', 7000, 0.7, t, h > 0.5 ? 0.12 : 0.04, 0.05 + 0.03 * h, pump);        // off-beat hat, open from wave 10
        if ((w >= 8 || boss) && k > 0.3 && p % 2 === 1) mnoise('highpass', 9000, 0.7, t, 0.02, 0.02 + 0.02 * h, pump);                       // sixteenths, from wave 8
        if (h > 0.7 && k > 0.25) mnoise('bandpass', 5200, 3, t, 0.05, p % 2 ? 0.018 : 0.03, pump);                                           // a ride on every sixteenth, from wave 14
        if ((k > 0.45 || boss) && (p === 4 || p === 12)) mnoise('bandpass', 1400, 1, t, 0.11, 0.13 + 0.05 * h, pump);                        // clap, from the middle of a wave
        if ((w >= 12 || boss) && k > 0.5 && (p === 0 || (h > 0.8 && (p === 6 || p === 11)))) for (const c of CHORD) filtered(hz(c + X, 220), 1800 + 1200 * h, 500, 1, t, STEP * 3, 0.03);   // chord stabs, late waves; syncopated at the end
        if (h > 0.8 && k > 0.4 && p % 2 === 0) mtone('square', hz(A.lead[(p >> 1)] + X + (bar % 4 === 3 ? 3 : 0), 440), hz(A.lead[(p >> 1)] + X, 440), t, STEP * 1.2, 0.028, pump);   // a lead figure over the last waves
        if (bar % 8 === 7 && p >= 12 && fin === 0) mnoise('bandpass', 1500 + 300 * (p - 12), 1.4, t, 0.05, 0.05 + 0.025 * (p - 12) * (0.5 + h), pump);   // (S11) a fill closing every eighth bar
        if (fin > 0) {                                                                                                                      // the last quarter: a roll and a rising noise, to the bell
          if (fin > 0.5 || p % 2 === 0) { mnoise('bandpass', 2200, 1.2, t, 0.06, 0.04 + 0.12 * fin, pump); mtone('triangle', 190, 150, t, 0.05, 0.03 + 0.06 * fin, pump); }
          mnoise('highpass', 2000 + 7000 * fin, 2, t, STEP, 0.015 + 0.05 * fin, pump);
        }
        if (M.famL >= 0 && M.lvL >= 1 && fin < 0.6) FAMFIG[M.famL](t, p, bar, X, M.lvL);   // (S11) the build's figure (it gives way to the roll at the very end)
        if (M.od) filtered(hz(ACID[p] + X, 110), 500 + 3200 * r, 260, 13, t, STEP * 0.9, (p === 0 || p === 6 || p === 10 ? 0.085 : 0.06));       // overdrive: the acid line
      } else if (m === 'shop' || m === 'ship') {
        if (p === 0) for (const c of CHORD) filtered(hz(c + (bar % 2 ? -2 : 0), 110), 500, 380, 1, t, STEP * 15, 0.035);                     // one quiet chord a bar, nothing else
      } else if (m === 'title' || m === 'attract') {
        if (p % 4 === 0) kick(t, 0.55, 0); if (p % 4 === 2) filtered(hz(BASS[(bar % 2) * 4 + (p >> 2)], 55), 320, 180, 4, t, STEP * 1.7, 0.12);
        if (m === 'attract' && p % 4 === 2) mnoise('highpass', 7000, 0.7, t, 0.04, 0.04, pump);                                            // (F4, S8) the attract run: the title's groove with the wave's off-beat hat
      } else if (m === 'end') {
        // (S8) after the jingle: run lost, one low chord every two bars and nothing else; run cleared, the title's groove
        // at half time under a bright chord. Both quiet: the result and the summary are read over them
        if (M.win) { if (p === 0 || p === 8) kick(t, 0.5, 0); if (p === 0 && bar % 2 === 0) for (const c of CHORD) filtered(hz(c + 12, 220), 2400, 900, 1, t, STEP * 14, 0.04);
          if (p === 4 || p === 12) filtered(hz(BASS[(bar % 2) * 4 + (p >> 2)], 55), 420, 180, 4, t, STEP * 3, 0.12);
          if (p % 4 === 2) mnoise('highpass', 8000, 0.7, t, 0.03, 0.025, pump); }
        else if (p === 0 && bar % 2 === 0) { for (const c of [0, 3, 7]) filtered(hz(c + (bar % 4 ? -2 : 0), 55), 380, 120, 2, t, STEP * 30, 0.05); mtone('sine', 55, 52, t, STEP * 8, 0.12, kickBus); }
      }
    }
    function setState(st, t) {
      const was = M.mode; M = st;
      if (st.mode === 'wave' && (was !== 'wave' || st.wave !== waveWas)) { waveWas = st.wave; n0 = ni; STEP = 60 / bpmOf(st.wave, st.boss) / 4; famL = st.fam === undefined ? -1 : st.fam; lvL = st.lv || 0; }   // a wave starts on a bar, at its own tempo (and with the build as it left the shop)
      if (st.mode === 'wave') { st.famL = famL; st.lvL = lvL; }
      else if (st.mode !== 'wave' && was === 'wave') STEP = 60 / 130 / 4;
      KEY = st.mode === 'wave' ? ACTS[actOf(st.wave, st.boss)].key : 0;
      // the music's level by state (S8): full in a wave, the shop, the ships and the title; cut by the bell; cut by the end
      // and back, quieter, once the jingle is over; about a third while paused (with the filter closed)
      const lev = st.mode === 'end' ? 0 : st.mode === 'sweep' || st.mode === 'off' || st.mode === 'outro' ? 0 : st.pause ? 0.3 : 1, key = st.mode + (st.pause ? 'p' : '');
      if (key !== levWas) { const up = lev > 0; mlev.gain.cancelScheduledValues(t); mlev.gain.setTargetAtTime(lev, t, up ? 0.15 : 0.015); if (st.mode === 'end') mlev.gain.setTargetAtTime(0.7, t + (st.win ? 2.2 : 1.9), 0.5); levWas = key; }   // the bell and the end cut it
      mfilt.frequency.setTargetAtTime(st.low ? 650 : 18000, t, 0.25);
    }
    function advance(until) {
      if (M.mode === 'off') return;
      if (next < 0 || next < until - 0.6) next = until;                   // first call, or back from a hidden tab: start now
      while (next < until) { step(next, ni++); next += STEP; }
    }

    // ---- rates (S5): kills and shards fall on the music's sixteenths. One drum per sixteenth however many died in it,
    // heavier the more there were; shards as a run of notes in the music's key. A crowd is a rhythm, not a hiss or a
    // held tone (both were tried and did not suit the game).
    const win = { kill: [], shard: [] }, pend = { kill: 0, shard: 0 }, slot = { kill: -1, shard: -1 };
    function rate(name, t) { const w = win[name]; w.push(t); while (w.length && w[0] < t - 0.5) w.shift(); return w.length * 2; }
    // returns the time to play at, or -1 when this sixteenth already has its sound (the event then adds weight to the next)
    function pulse(name, t) {
      if (next < 0) return t;                                             // no music running: at once
      const k = Math.ceil((t - next) / STEP - 1e-6), n = ni + k; if (n <= slot[name]) { pend[name]++; return -1; } slot[name] = n; return next + k * STEP;
    }
    const SCALE = [0, 3, 5, 7, 10];                                   // A minor, five notes: any run of them sits in the music
    const note = (i) => 220 * Math.pow(2, (Math.floor(i / 5) * 12 + SCALE[((i % 5) + 5) % 5] + KEY) / 12);
    let run = 0;

    // (S7, a group B template) a firing voice per weapon, all texture and all short. The family sets the timbre, the
    // weapon the pitch and shape: STREAM a triangle tick, BLAST a low sine thump, FIELD a square blip, EDGE a burst of
    // noise, HOARD a high sine with an overtone. Each stays quiet: a fast weapon becomes a texture, not a louder one.
    // A new weapon needs a row (tests/events.cjs checks).
    const VOICE = {
      pulse: () => tone('triangle', 520, 380, 0.03, 0.03),
      lance: () => tone('triangle', 1100, 300, 0.06, 0.03),
      mortar: () => tone('sine', 190, 80, 0.07, 0.04),
      rampart: () => { tone('sine', 150, 70, 0.05, 0.04); noise(0.03, 0.015, 900); },
      mine: () => tone('sine', 320, 200, 0.03, 0.03),
      post: () => tone('square', 440, 440, 0.025, 0.015),
      anchor: () => tone('square', 260, 520, 0.05, 0.015),
      scatter: () => noise(0.05, 0.05, 4200),
      blades: () => noise(0.03, 0.025, 6500),
      glaive: () => { noise(0.04, 0.03, 5000); tone('triangle', 700, 1100, 0.05, 0.015); },
      censer: () => { tone('sine', 880, 880, 0.04, 0.022); tone('sine', 1760, 1760, 0.02, 0.008); },
      toll: () => { tone('sine', 660, 660, 0.09, 0.028); tone('sine', 1650, 1650, 0.05, 0.01); },
      arc: () => { tone('triangle', 1600, 2400, 0.03, 0.02); tone('triangle', 2400, 1200, 0.03, 0.012, 0.03); },   // STREAM: a tick that crackles up and back
      bramble: () => tone('square', 300, 300, 0.03, 0.012),
      leash: () => tone('square', 220, 330, 0.03, 0.012),   // (milestone 4) FIELD: a stake knocked in, a low rising blip
      vortex: () => tone('sine', 240, 90, 0.07, 0.04),     // BLAST: a shell, a little higher than MORTAR's   // FIELD: a low blip as the patch goes down
      flare: () => tone('triangle', 620, 940, 0.05, 0.025),   // (milestone 5) STREAM: a bolt that rises as it goes out
      dragnet: () => { tone('sine', 990, 760, 0.03, 0.02); tone('sine', 1980, 1980, 0.01, 0.005); },   // HOARD: a bell drawn downward, a haul coming in
      siphon: () => { tone('sine', 1180, 1480, 0.025, 0.018); tone('sine', 2360, 2360, 0.012, 0.005); },   // (milestone 3) HOARD's bell, drawn upward: a short rising chime
      coffer: () => { tone('sine', 1320, 1320, 0.03, 0.02); tone('square', 2640, 2640, 0.015, 0.006); },   // a coin flicked: HOARD's bell, short and bright
      palisade: () => { tone('square', 180, 150, 0.035, 0.014); noise(0.02, 0.01, 1200); },   // (milestone 6) FIELD: a wall set down, a dull knock
      cairn: () => { tone('square', 392, 392, 0.025, 0.013); tone('sine', 1320, 1320, 0.02, 0.006, 0.02); },   // FIELD's turret blip with HOARD's bell after it
    };
    const DEEP = { hurt: 1, bell: 1, over: 1, odoff: 1, bossphase: 1, bossbreak: 1, bossdown: 1 };   // these push the music far down while they play; the other MUST sounds only a little
    // name: [minimum gap in ms, class, length in s (for ducking and the voice count), play(arg)]
    const KIT = {
      // texture
      fire: [70, TEX, 0.06, (k) => (VOICE[k] || VOICE.pulse)()],   // (S7) each weapon its own voice; the gap is kept per weapon (play)
      block: [90, TEX, 0.03, () => tone('square', 2200, 1800, 0.03, 0.03)],
      kill: [0, TEX, 0.09, (n, t) => {
        const r = rate('kill', t), g = pulse('kill', t); if (g < 0) return false;
        const w = Math.min(1, 0.5 + 0.13 * Math.sqrt(pend.kill)), off = (slot.kill - n0) % 4 !== 0, f = (off ? 300 : 210) * Math.pow(1.015, n || 0); pend.kill = 0;   // pitch climbs with the streak
        at = g; tone('sine', f, f * 0.5, r < 8 ? 0.09 : 0.07, (r < 8 ? 0.2 : 0.17) * w); tone('triangle', 1700, 800, 0.015, 0.06 * w);                              // a tom and its stick
      }],
      shard: [0, TEX, 0.1, (m, t) => {
        const r = rate('shard', t), i = Math.min(12, Math.floor(Math.log2(1 + (m || 1) / 4) * 1.7)), g = pulse('shard', t); if (g < 0) return false;   // the multiplier sets where on the scale
        const k = i + 5 + (r < 6 ? 0 : [0, 1, 2, 4, 2, 1][run++ % 6]); pend.shard = 0;                                                                // many: a run up and back
        at = g; tone('sine', note(k), note(k), 0.11, 0.1); tone('triangle', note(k + 5), note(k + 5), 0.05, 0.025);
      }],
      // feedback
      blast: [80, FEED, 0.22, () => { noise(0.22, 0.2, 900); tone('sine', 120, 40, 0.2, 0.2); }],
      down: [60, FEED, 0.16, () => { tone('triangle', 330, 110, 0.16, 0.16); noise(0.08, 0.1, 1800); }],          // a tough enemy down
      hive: [0, FEED, 0.4, () => { tone('triangle', 220, 55, 0.4, 0.22); noise(0.3, 0.16, 1200); tone('sine', 660, 330, 0.25, 0.08, 0.05); }],
      guard: [0, FEED, 0.18, () => { tone('triangle', 1400, 700, 0.12, 0.14); tone('square', 2100, 2100, 0.03, 0.06); }],   // the guard took a touch: bright, not a hit
      surge: [0, FEED, 0.3, () => { tone('sine', 330, 990, 0.25, 0.1); noise(0.2, 0.08, 2400); }],                          // the overdrive ring going out
      post: [200, FEED, 0.08, () => tone('square', 440, 660, 0.08, 0.06)],                                                   // a turret set down
      eat: [60, FEED, 0.05, () => tone('sine', 900, 500, 0.05, 0.05)],
      shrug: [140, TEX, 0.05, () => { tone('triangle', 1400, 1300, 0.05, 0.015); }],   // a blast that glanced off a dome: a thin dull ping
      erupt: [0, FEED, 0.2, () => { noise(0.16, 0.1, 500); tone('sine', 70, 140, 0.16, 0.1); }],   // a borer up out of the floor: a dull thump (kept low, and left out when it hits: the hit must stand above it)
      sap: [0, FEED, 0.12, () => { tone('square', 320, 140, 0.12, 0.07); tone('square', 210, 90, 0.1, 0.05, 0.05); }],   // a piece of your floor pried apart: a falling square pair
      cast: [0, MUST, 0.45, () => { tone('triangle', 880, 440, 0.4, 0.08); tone('triangle', 1320, 660, 0.4, 0.05, 0.05); }],   // a loom's ring round you: a falling bell-like pair (it closes in 0.75 s)
      mend: [0, FEED, 0.2, () => { tone('sine', kx(660), kx(660), 0.08, 0.08); tone('sine', kx(988), kx(988), 0.12, 0.08, 0.07); }],   // (s28) in the act's key   // a point of hull back: two soft rising notes
      throw: [100, FEED, 0.12, () => { tone('square', 260, 520, 0.12, 0.05); }],                       // a sapper throws a trap: a short rising square
      soak: [120, TEX, 0.06, () => { noise(0.05, 0.05, 600); tone('triangle', 520, 480, 0.05, 0.02); }],   // S13-3: the floor's fire soaked by a SAPPER's shield: a dull thud, lower than the dome's ping
      snap: [80, FEED, 0.1, () => { noise(0.06, 0.12, 4200); tone('square', 1800, 600, 0.06, 0.05); }],   // (milestone 4) a LEASH line past its reach: a crack
      sting: [100, TEX, 0.05, () => tone('square', 900, 700, 0.04, 0.03)],
      spines: [90, FEED, 0.09, () => { noise(0.06, 0.1, 5200); tone('square', 1300, 520, 0.06, 0.04); }],   // (milestone 6) an URCHIN killed: its spines thrown out, a dry burst                                  // PERIMETER throws one back: a short click
      vortex: [120, FEED, 0.4, () => { tone('sine', 900, 160, 0.38, 0.09); noise(0.3, 0.05, 700); }],          // a VORTEX draws in: a falling whistle before its burst
      pop: [90, MUST, 0.16, () => { noise(0.14, 0.18, 1600); tone('square', 700, 180, 0.12, 0.06); }],   // S13-1: a trap's time is up: a short dry crack, dropping
      land: [100, MUST, 0.1, () => { tone('square', 1100, 900, 0.04, 0.07); tone('square', 1650, 1300, 0.05, 0.05, 0.03); }],   // it lands where you were going: a metallic double click
      full: [0, FEED, 0.2, () => tone('sine', 500, 900, 0.2, 0.07)],
      escape: [0, FEED, 0.3, () => { tone('sine', 1200, 300, 0.3, 0.12); tone('sine', 900, 220, 0.3, 0.08, 0.06); }],   // shards leaving: the shard tone falling
      launch: [90, FEED, 0.07, () => tone('square', 380, 240, 0.07, 0.05)],
      wave: [0, FEED, 0.4, (a) => { const X = a ? ACTS[actOf(a.w, a.boss)].key : KEY, f = (v) => kx(v, X); tone('triangle', f(330), f(330), 0.1, 0.14); tone('triangle', f(440), f(440), 0.1, 0.14, 0.1); tone('triangle', f(660), f(660), 0.2, 0.14, 0.2); }],   // (s28) in the key of the act it opens (was A always: E and A over C minor in waves 7 to 13)
      nav: [0, FEED, 0.02, () => tone('square', 520, 520, 0.02, 0.05)],
      wipe: [120, FEED, 0.22, () => { noise(0.22, 0.05, 2600); tone('triangle', 330, 660, 0.18, 0.035); }],   // (K5) one screen giving way to the next: a soft rising sweep, under the cursor's blips
      pick: [0, FEED, 0.08, () => tone('square', 780, 1040, 0.08, 0.09)],
      // (S3) the shop's acts told apart by ear: a purchase is a bright rising pair on a coin's click; a sale the pair falling;
      // a repair a soft triangle chord climbing; a reroll a fast shuffle; a refusal a double buzz; KEEP a latch
      // (s28) D and A, which sit on both of the shop's chords (Am7, Gm7); were E flat and B flat, a tritone over Am7
      buy: [0, FEED, 0.15, () => { noise(0.025, 0.07, 7000); tone('square', 587, 587, 0.05, 0.1); tone('square', 880, 880, 0.1, 0.1, 0.05); }],
      sell: [0, FEED, 0.16, () => { tone('square', 880, 880, 0.05, 0.08); tone('square', 587, 587, 0.1, 0.08, 0.05); }],
      repair: [0, FEED, 0.26, () => { tone('triangle', 392, 392, 0.1, 0.13); tone('triangle', 523, 523, 0.1, 0.13, 0.07); tone('triangle', 784, 784, 0.16, 0.12, 0.14); }],
      reroll: [0, FEED, 0.16, () => { for (let i = 0; i < 4; i++) { noise(0.018, 0.05, 3000 + 1500 * i, i * 0.035); tone('square', i & 1 ? 880 : 659, i & 1 ? 880 : 659, 0.025, 0.06, i * 0.035); } }],   // (s28) E and A (were F and a quarter-tone between B flat and B)
      merge: [0, FEED, 0.3, () => { for (let i = 0; i < 4; i++) tone('square', 520 * Math.pow(1.26, i), 520 * Math.pow(1.26, i), 0.07, 0.1, i * 0.06); }],
      deny: [0, FEED, 0.2, () => { tone('square', 140, 120, 0.07, 0.09); tone('square', 140, 110, 0.08, 0.09, 0.1); }],
      lock: [0, FEED, 0.06, () => { noise(0.015, 0.08, 4000); tone('square', 300, 210, 0.05, 0.08, 0.01); }],
      unlock: [0, MUST, 0.5, () => { [784, 1047, 1568].forEach((f, i) => tone('triangle', f, f, 0.12, 0.1, i * 0.07)); }],   // (G3, s23) a ship opened mid-run: three rising notes, short, under the field
      // (s28) the clear: the boss's own lead (its flat second, B flat) over B-flat stabs, at the boss's tempo, in the music's
      // filtered saws and kick; it resolves to A major as RUN COMPLETE comes up (was a bare C major arpeggio off the beat)
      clear: [0, FEED, 2.2, () => { const S = 60 / 146 / 4, h = (s, b) => b * Math.pow(2, s / 12);
        for (const k of [0, 4, 8]) tone('sine', 150, 42, 0.2, 0.6, k * S);
        for (const [k, d] of [[0, 3], [3, 2], [6, 2]]) for (const c of [1, 5, 8]) saw(h(c, 220), 2600, 500, d * S, 0.07, k * S);
        saw(h(1, 55), 900, 200, 7 * S, 0.17, 0);
        for (const [k, n, d] of [[0, 13, 2], [2, 12, 1], [3, 13, 1], [4, 15, 2], [6, 17, 2]]) tone('square', h(n, 440), h(n, 440), d * S * 0.9, 0.1, k * S);
        for (const c of [0, 4, 7, 12]) saw(h(c, 220), 600, 3200, 10 * S, 0.075, 8 * S);
        saw(h(0, 55), 1200, 300, 10 * S, 0.2, 8 * S); tone('square', 880, 880, 8 * S, 0.1, 8 * S); tone('triangle', 1760, 1760, 10 * S, 0.07, 8 * S); noise(0.9, 0.16, 9000, 8 * S); }],
      // (s28) the boss's fall: the final blow (a crack, the hull groaning), the blasts across it, the fall
      bossbreak: [0, MUST, 0.6, () => { noise(0.3, 0.55, 6000); tone('square', 1900, 260, 0.14, 0.12); tone('sawtooth', 320, 55, 0.5, 0.22); tone('sine', 130, 38, 0.55, 0.55); }],
      bossblast: [40, FEED, 0.3, (i) => { i = i || 0; noise(0.26, 0.34, 1200 + 500 * (i % 3)); tone('sine', 150 - 12 * i, 42, 0.28, 0.42); }],
      bossdown: [0, MUST, 1.5, () => { noise(0.9, 0.6, 3000); noise(0.9, 0.45, 500, 0.5); tone('sine', 95, 24, 1.4, 0.7); tone('sawtooth', 240, 36, 1.0, 0.2); tone('triangle', 1400, 300, 0.6, 0.08); }],
      // must be heard
      hurt: [0, MUST, 0.4, () => { noise(0.3, 0.72, 700); tone('sawtooth', 220, 50, 0.35, 0.53); tone('sine', 95, 38, 0.4, 0.66); }],   // (+2 dB on 17: a wave with domes in it played louder under the hit; +0.5 dB on 19: a hit at the bell among borers)
      mark: [150, MUST, 0.5, () => { tone('sawtooth', 55, 160, 0.5, 0.12); noise(0.45, 0.08, 300); }],   // a borer has marked the ship's spot: a rumble rising under it (1 s to move)
      windup: [120, MUST, 0.3, () => tone('sawtooth', 200, 520, 0.3, 0.09)],
      lockon: [80, FEED, 0.12, () => { tone('square', kx(1175), kx(1175), 0.05, 0.1); tone('square', kx(1568), kx(1568), 0.05, 0.09, 0.07); }],   // (s28) D and G in A, in the act's key (was 35 cents sharp of both)   // (s19: the person did not notice it at 0.05; louder, longer, a rising pair)   // (S6) a lunge's line has locked: it goes in a sixth of a second
      dash: [60, MUST, 0.14, () => { noise(0.14, 0.16, 3000); tone('sawtooth', 520, 140, 0.12, 0.08); }],
      od: [0, MUST, 0.4, () => { tone('triangle', kx(440), kx(880), 0.2, 0.14); tone('sine', kx(1320), kx(1320), 0.2, 0.12, 0.18); }],   // (s28) in the act's key                 // gained: up, and it is a reward, so no harsh wave
      odoff: [0, MUST, 0.4, () => { tone('sawtooth', 660, 330, 0.18, 0.12); tone('sawtooth', 330, 165, 0.25, 0.12, 0.16); }],       // lost: the same step down, harsh
      low: [0, MUST, 0.3, () => { tone('sine', 110, 70, 0.12, 0.3); tone('sine', 110, 70, 0.14, 0.24, 0.16); }],                     // hull at its last points: a heartbeat
      stun: [0, MUST, 0.4, () => { noise(0.4, 0.3, 700); tone('sine', 90, 40, 0.4, 0.25); }],
      bossphase: [0, MUST, 0.6, () => { tone('sawtooth', 80, 240, 0.5, 0.2); noise(0.5, 0.18, 500); }],
      bell: [0, MUST, 0.8, () => { noise(0.7, 0.45, 1400); tone('sine', 160, 35, 0.8, 0.38); tone('triangle', 1320, 660, 0.5, 0.1); }],
      sweep: [0, MUST, 0.3, () => { tone('triangle', 660, 660, 0.09, 0.12); tone('triangle', 880, 880, 0.2, 0.12, 0.09); }],
      // (s28) the run lost: the clear's mirror. The lead falls A, G, E, C at the tempo of the wave it died in, to the flat
      // second (B flat) and onto an A-minor chord whose filter closes, low, in the A of the lost screen's bed (was five
      // saw glides at no pitch or tempo of the music's)
      over: [0, MUST, 2.2, () => { const S = STEP, h = (s, b) => b * Math.pow(2, s / 12);
        tone('sine', 120, 30, 0.5, 0.6); noise(0.3, 0.3, 900);
        for (const [k, n] of [[0, 12], [2, 10], [4, 7], [6, 3], [8, 1]]) { tone('sawtooth', h(n, 440), h(n, 440) * 0.97, S * 1.8, 0.15, k * S); saw(h(n - 12, 440), 1800, 600, S * 1.8, 0.1, k * S); }
        for (const c of [0, 3, 7]) saw(h(c - 12, 220), 1400, 160, 14 * S, 0.08, 10 * S);
        saw(55, 700, 120, 14 * S, 0.2, 10 * S); tone('sine', 55, 50, 14 * S, 0.3, 10 * S); }],
    };
    return {
      names: Object.keys(KIT), voices: Object.keys(VOICE), classes: Object.fromEntries(Object.entries(KIT).map(([k, v]) => [k, v[1]])),
      play(name, arg, t, pan) {
        const K = KIT[name]; if (!K) return;
        const key = name === 'fire' ? 'fire:' + arg : name;   // (S7) two weapons firing together are two voices
        if (t - (last[key] === undefined ? -9 : last[key]) < K[0] / 1000) return;
        const cls = K[1], e = ends[cls]; while (e.length && e[0] <= t) e.shift();
        if (cls !== MUST && e.length >= LIMIT[cls]) return;          // the class is full: this one is not played
        at = t; dest = bus[cls];
        if (pan && ctx.createStereoPanner) { const P = ctx.createStereoPanner(); P.pan.value = Math.max(-0.85, Math.min(0.85, pan)); P.connect(bus[cls]); dest = P; }   // (S6) placed by where it happened
        if (K[3](arg, t) === false) return;
        last[key] = t; e.push(t + K[2]); e.sort((a, b) => a - b);
        // (2026-11-24) the music's duck, once on, holds: the deeper level and the later end win (the texture's duck as before), so a short MUST sound right after
        // a hit (a charger's windup, a launch) no longer lifts the music out from under the hit (mix: wave 19's hit at 4.6 dB)
        if (cls === MUST) for (const [g, v, h] of [[duck.gain, 0.3, held.d], [duckM.gain, DEEP[name] ? 0.18 : 0.6, held.m]]) {
          const on = h === held.m && h.until > t, lv = on ? Math.min(v, h.v) : v, end = on ? Math.max(h.until, t + K[2]) : t + K[2];
          h.v = lv; h.until = end; g.cancelScheduledValues(t); g.setTargetAtTime(lv, t, 0.008); g.setTargetAtTime(1, end, 0.1); }
      },
      setState, advance,
      levels(m, f, t) { mvol.gain.setTargetAtTime(m, t, 0.03); fxl.gain.setTargetAtTime(f, t, 0.03); },
      out,
    };
  }
  // The master chain (backlog S1): a compressor that holds dense play down, then a soft ceiling no sum can pass.
  function limiter(ctx, src) {
    const c = ctx.createDynamicsCompressor(), sh = ctx.createWaveShaper();
    c.threshold.value = -18; c.knee.value = 8; c.ratio.value = 8; c.attack.value = 0.003; c.release.value = 0.12;
    const n = 2049, curve = new Float32Array(n), K = 0.7;   // straight up to K, then bending toward 0.98: never reaches full scale
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a <= K ? a : K + (0.98 - K) * Math.tanh((a - K) / (0.98 - K))); }
    sh.curve = curve; sh.oversample = '2x';
    src.connect(c); c.connect(sh);
    return sh;
  }
  // (S9) levels 0 to 10, 3 dB a step (10 is the level the mix was measured at); 0 is silence
  const lvGain = (n) => n <= 0 ? 0 : Math.pow(10, (Math.min(10, n) - 10) * 3 / 20);
  let lv = { m: 10, f: 10 }, held = false, quiet = false;   // held: suspended because the page is hidden or has lost focus
  function init() {
    if (held) return;
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); live = build(ac);
      // the first sound comes in over 40 ms, never as a click
      const g = live.out.gain, t = ac.currentTime; g.setValueAtTime(0, t); g.linearRampToValueAtTime(MASTER, t + 0.04);
      live.levels(lvGain(lv.m), lvGain(lv.f), t);
    } catch (e) { ac = null; }
  }
  // events: [[seconds, name, arg], ...]; the name '@music' carries a music state. opt.limit false: no master chain. opt.only: one class alone (0 must, 1 feedback, 2 texture, 3 music); opt.mute: all but one. opt.at: times at
  // which to report the level of the 300 ms that follow. Returns the levels of the summed output.
  async function render(events, secs, opt) {
    opt = opt || {};
    const rate = 48000, ctx = new OfflineAudioContext(2, Math.ceil(secs * rate), rate), k = build(ctx, opt);
    for (const [t, name, arg] of events) { k.advance(t); if (name === '@music') k.setState(arg, t); else k.play(name, arg, t); }
    k.advance(secs);
    const d = (await ctx.startRendering()).getChannelData(0), win = Math.floor(rate * 0.4), hot = 0.7;
    let peak = 0, over = 0, bent = 0, sum = 0, acc = 0, loud = 0;
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]), q = d[i] * d[i]; if (a > peak) peak = a; if (a >= 1) over++; if (a > hot) bent++;
      sum += q; acc += q; if (i >= win) { const o = d[i - win]; acc -= o * o; } if (i >= win - 1 && acc > loud) loud = acc;
    }
    const db = (x) => +(10 * Math.log10(Math.max(1e-12, x))).toFixed(1);
    const at = (opt.at || []).map((t) => { let s = 0; const a = Math.floor(t * rate), n = Math.min(d.length - a, Math.floor(rate * 0.3)); for (let i = 0; i < n; i++) s += d[a + i] * d[a + i]; return n > 0 ? db(s / n) : -120; });
    return { peak: +peak.toFixed(3), peakDb: db(peak * peak), over, above07: +(bent / d.length * 100).toFixed(2), rmsDb: db(sum / d.length), loudest400msDb: db(loud / win), at };
  }
  let classes = null;
  window.SFX = {
    init, render, toggle() { muted = !muted; return muted; },
    set muted(v) { muted = !!v; }, get muted() { return muted; },
    // (S9) music and effects levels, 0 to 10
    levels(m, f) { lv = { m, f }; if (ac) live.levels(lvGain(m), lvGain(f), ac.currentTime); },
    // (S9) a hidden page or one that has lost focus makes no sound; it comes back when the page does
    hold(on) { held = !!on; if (!ac) return; if (on) ac.suspend(); else ac.resume(); },
    get running() { return !!ac && ac.state === 'running'; },
    get classes() { return classes || (classes = build(new OfflineAudioContext(1, 1, 48000), {}).classes); },
    get voices() { return build(new OfflineAudioContext(1, 1, 48000), {}).voices; },
    play(name, arg, pan) { if (ac && !muted && !quiet) live.play(name, arg, ac.currentTime, pan); },
    // (F4) the attract run plays its field silently: music only, no effects
    set quiet(v) { quiet = !!v; }, get quiet() { return quiet; },   // pan: -1 left to 1 right (S6)
    // called every frame with what the music should follow; schedules the sixteenths of the next 0.15 s
    music(state) { if (ac && !muted && ac.state === 'running') { live.setState(state, ac.currentTime); live.advance(ac.currentTime + 0.15); } },
  };
})();
