/** Cabinet sound: two-operator FM voices, 8-bit drums and effects through a crunchy DAC and a small speaker. */
import type { Cue } from './arcade.ts';
import { VOICES, type CarName } from './cars.ts';
import { crashSample } from './crash.ts';
import { clamp } from './math.ts';
import { JINGLES, SONGS, type Voice } from './music.ts';

export interface AudioState { car: CarName; rpm: number; gas: number; speed: number; slip: number; soft: number; air: boolean; /** Thrusters, 0 to 1. */ jets: number; active: boolean; near: { d: number; v: number } | null; song: '' | 'attract' | 'drive' | 'select' }

export class Sound {
  ctx: AudioContext | null = null; end!: AudioNode; musicOn = true;
  private out!: GainNode; private noise!: AudioBuffer; private music!: GainNode; private sfx!: GainNode;
  private eng: { o: OscillatorNode; mul: number; g: GainNode }[] = []; private lopeG!: GainNode; private engG!: GainNode; private engF!: BiquadFilterNode; private engN!: GainNode; private lope!: OscillatorNode;
  private tyre!: GainNode; private tyreF!: BiquadFilterNode; private squeal!: GainNode; private squealO!: OscillatorNode; private wind!: GainNode; private windF!: BiquadFilterNode; private gravel!: GainNode;
  private jet!: GainNode; private pass!: { o: OscillatorNode; g: GainNode };
  private step = 0; private nextT = 0; private song = ''; private smash: AudioBuffer[] = []; private smashN = 0; private bright!: GainNode; private hush = 0;

  start() {
    if (this.ctx) { void this.ctx.resume(); return; }
    const c = (this.ctx = new AudioContext());
    // cabinet: mono mix -> 8-bit steps -> band-limited speaker. No reverb anywhere.
    const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), box = c.createBiquadFilter(), dac = c.createWaveShaper(), comp = c.createDynamicsCompressor(), q = new Float32Array(8193);
    for (let i = 0; i < q.length; i++) q[i] = Math.round((i / 4096 - 1) * 127) / 127; dac.curve = q; comp.threshold.value = -10; comp.ratio.value = 8;
    hp.type = 'highpass'; hp.frequency.value = 70; box.type = 'peaking'; box.frequency.value = 1700; box.gain.value = 3; lp.type = 'lowpass'; lp.frequency.value = 7200; lp.Q.value = 0.9;
    this.out = gain(c, 0.75, comp); this.out.channelCount = 1; this.out.channelCountMode = 'explicit'; comp.connect(dac); dac.connect(hp); hp.connect(box); box.connect(lp); const top = c.createWaveShaper(), k = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 2; k[i] = Math.abs(x) < 0.6 ? x : Math.sign(x) * (0.6 + 0.38 * Math.tanh((Math.abs(x) - 0.6) / 0.38)); } top.curve = k; lp.connect(gain(c, 0.5, top)); top.connect(c.destination); this.end = top;
    this.sfx = gain(c, 1, this.out); this.music = gain(c, 0.3, this.out);
    this.bright = gain(c, 0.55, top);
    this.smash = [3, 14, 25].map((k) => { const x = crashSample(32000, k), b = c.createBuffer(1, x.length, 32000); b.copyToChannel(x as Float32Array<ArrayBuffer>, 0); return b; });
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0); let h = 0; for (let i = 0; i < d.length; i++) { if (i % 4 === 0) h = Math.round((Math.random() * 2 - 1) * 15) / 15; d[i] = h; }
    // engine: detuned harmonic stack -> soft clip -> load-dependent low-pass
    const shape = c.createWaveShaper(), curve = new Float32Array(512); for (let i = 0; i < 512; i++) curve[i] = Math.tanh((i / 256 - 1) * 2.4); shape.curve = curve;
    this.engF = c.createBiquadFilter(); this.engF.type = 'lowpass'; this.engF.Q.value = 1.2; this.engG = gain(c, 0, this.sfx);
    shape.connect(this.engF); this.engF.connect(this.engG);
    for (const [mul, type, g, det] of [[0.5, 'sawtooth', 0.34, 0], [1, 'sawtooth', 0.3, 5], [1.005, 'square', 0.14, -6], [1.5, 'triangle', 0.22, 0], [2, 'sawtooth', 0.12, 4]] as const) {
      const o = c.createOscillator(); o.type = type; o.detune.value = det; const part = gain(c, g, shape); o.connect(part); o.start(); this.eng.push({ o, mul, g: part });
    }
    this.lope = c.createOscillator(); this.lopeG = gain(c, 0.05, this.engG.gain); this.lope.connect(this.lopeG); this.lope.start();
    this.engN = gain(c, 0, this.engF); this.loop(this.engN, 'bandpass', 420, 0.7);

    this.tyre = gain(c, 0, this.sfx); this.tyreF = this.loop(this.tyre, 'bandpass', 1100, 3);
    this.squeal = gain(c, 0, this.sfx); this.squealO = c.createOscillator(); this.squealO.type = 'triangle'; this.squealO.connect(this.squeal); this.squealO.start();
    this.wind = gain(c, 0, this.sfx); this.windF = this.loop(this.wind, 'bandpass', 500, 0.5);
    this.gravel = gain(c, 0, this.sfx); this.loop(this.gravel, 'lowpass', 420, 0.8);
    this.jet = gain(c, 0, this.sfx); this.loop(this.jet, 'bandpass', 2400, 0.6);
    const po = c.createOscillator(); po.type = 'sawtooth'; const pf = c.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 500; const pg = gain(c, 0, this.sfx); po.connect(pf); pf.connect(pg); po.start(); this.pass = { o: po, g: pg };
    this.nextT = c.currentTime + 0.1;
  }
  private loop(to: AudioNode, type: BiquadFilterType, f: number, q: number) {
    const s = this.ctx!.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = this.ctx!.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(to); s.start(0, Math.random()); return b;
  }

  update(s: AudioState) {
    const c = this.ctx; if (!c || c.state !== 'running') return;
    const t = c.currentTime, set = (p: AudioParam, v: number, k = 0.04) => p.setTargetAtTime(v, t, k);
    const on = s.active ? 1 : 0, V = VOICES[s.car], f = (s.rpm / 60) * 2 * V.pitch, x = clamp(s.rpm / 7000, 0, 1);
    this.eng.forEach((e, i) => { set(e.o.frequency, f * e.mul, 0.02); set(e.g.gain, V.mix[i]); }); set(this.lopeG.gain, on * (V.lope[0] + (V.lope[1] - V.lope[0]) * x));
    set(this.lope.frequency, f / 4, 0.02);
    set(this.engF.frequency, (260 + x * 1500 + s.gas * (700 + 2400 * x)) * V.open); set(this.engG.gain, on * (0.1 + 0.1 * s.gas + 0.06 * x)); set(this.engN.gain, (0.15 + s.gas * 0.5) * V.noise);
    set(this.tyre.gain, on * s.slip * (1 - s.soft) * 0.2); set(this.tyreF.frequency, 850 + s.slip * 500);
    set(this.squeal.gain, on * clamp(s.slip - 0.25, 0, 1) * (1 - s.soft) * 0.05); set(this.squealO.frequency, 620 + s.slip * 260 + Math.sin(t * 31) * 24, 0.015);
    set(this.gravel.gain, on * s.soft * clamp(s.speed / 25, 0, 1) * 0.55); set(this.wind.gain, on * (clamp(s.speed / 60, 0, 1) ** 2 * 0.32 + (s.air ? 0.1 : 0))); set(this.windF.frequency, 350 + s.speed * 16);
    set(this.jet.gain, on * s.jets * 0.5, 0.02);
    if (s.near) { set(this.pass.g.gain, on * 0.2 / (1 + (s.near.d / 7) ** 2)); set(this.pass.o.frequency, 74 * (340 / (340 + clamp(s.near.v, -90, 90)))); } else set(this.pass.g.gain, 0);
    set(this.music.gain, this.musicOn && t > this.hush ? 0.3 * ((s.song && SONGS[s.song].vol) || 1) : 0, 0.05);
    if (s.song !== this.song) { this.song = s.song; this.step = 0; this.nextT = Math.max(t, this.hush) + 0.05; }
    if (!s.song) return; const S = SONGS[s.song], len = 60 / S.bpm / 4; if (this.nextT < t - 0.3) this.nextT = t;
    while (this.nextT < t + 0.15) {
      const i = this.step++, at = this.nextT; this.nextT += len; if (!this.musicOn || at < this.hush) continue;
      for (const [v, tr] of S.parts) { const n = tr[i % tr.length]; if (n > 0) { let k = 1; while (k < 16 && tr[(i + k) % tr.length] === -1) k++; this.fm(at, n, len * k * 0.95, v, this.music); } }
      const d = S.drums[i % S.drums.length]; if (d === 'k' || d === 'K') this.drum(at, 0.9, 150, 48, 0.12); if (d === 's') { this.hit(at, 0.55, 0.13, 1800, 'bandpass'); this.drum(at, 0.4, 240, 150, 0.07); } if (d !== '.') this.hit(at, 0.12, 0.03, 6000, 'highpass');
      // the title's big kit, like drums sampled for the board
      if (d === 'B' || d === 'C') { this.drum(at, 1.2, 180, 44, 0.26); this.hit(at, 0.4, 0.02, 2600, 'bandpass'); } if (d === 'C') this.hit(at, 0.4, 1.5, 4200, 'highpass');
      if (d === 'S') { this.hit(at, 0.85, 0.26, 1300, 'bandpass'); this.drum(at, 0.8, 220, 105, 0.16); } if (d === 'T' || d === 'U') this.drum(at, 1, d === 'T' ? 190 : 140, d === 'T' ? 85 : 58, 0.28);
      if (d === 't') this.drum(at, 0.7, 210, 90, 0.16);
    }
  }
  /** Two-operator FM note, the sound of late-80s arcade boards. */
  private fm(t: number, midi: number, len: number, voice: Voice, to: AudioNode, vol = 1) {
    const [ratio, i0, i1, v, att, rel] = { bass: [1, 3.2, 0.6, 0.5, 0.003, 0.05], lead: [1, 1.2, 2.1, 0.2, 0.02, 0.09], bell: [3.5, 2.4, 0.2, 0.2, 0.002, 0.25], chop: [2, 2.6, 0.5, 0.12, 0.002, 0.04], brass: [1, 0.6, 2.8, 0.24, 0.035, 0.1], growl: [1, 4.5, 1.4, 0.42, 0.003, 0.05], power: [1, 3.4, 2.6, 0.1, 0.004, 0.06], pad: [1, 0.3, 1.1, 0.06, 0.18, 0.3] }[voice];
    const c = this.ctx!, f = 440 * 2 ** ((midi - 69) / 12), o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(), end = t + len + rel;
    o.frequency.value = f; m.frequency.value = f * ratio; mg.gain.setValueAtTime(i0 * f * ratio, t); mg.gain.linearRampToValueAtTime(i1 * f * ratio, t + Math.min(0.12, len)); m.connect(mg); mg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * vol, t + att); g.gain.linearRampToValueAtTime(v * vol * 0.6, t + Math.max(att + 0.001, len)); g.gain.linearRampToValueAtTime(0, end); o.connect(g); g.connect(to);
    if (voice === 'growl' || voice === 'power' || voice === 'pad') { const w = c.createOscillator(); w.frequency.value = f * 1.007; mg.connect(w.frequency); w.connect(g); w.start(t); w.stop(end + 0.01); } // a second, slightly sharp carrier: the thick voices of the title
    o.start(t); m.start(t); o.stop(end + 0.01); m.stop(end + 0.01);
  }
  /** Jingles own the music channel while they play. */
  jingle(name: keyof typeof JINGLES) {
    if (!this.ok()) return; const J = JINGLES[name], u = 60 / J.bpm / 4, t = this.now + 0.02; let end = 0;
    for (const [v, tr] of J.parts) { let at = 0; for (const [n, l] of tr) { for (const q of Array.isArray(n) ? n : [n]) if (q > 0) this.fm(t + at * u, q, l * u * 0.9, v, this.sfx, 1.1); at += l; } end = Math.max(end, at * u); }
    this.hush = t + end; this.music.gain.setTargetAtTime(0, this.now, 0.01); this.nextT = Math.max(this.nextT, this.hush + 0.05); this.step = 0;
  }
  cue(q: Cue | 'place') {
    if (!this.ok()) return; const t = this.now;
    if (q === 'coin' || q === 'place') { const v = q === 'coin' ? 1.1 : 2; this.fm(t, 83, 0.05, 'bell', this.sfx, v); this.fm(t + 0.07, 88, 0.35, 'bell', this.sfx, v); } // the same bell: soft on the quiet title, full over an engine
    if (q === 'move') this.fm(t, 72, 0.03, 'chop', this.sfx, 2); if (q === 'tick') this.fm(t, 81, 0.06, 'chop', this.sfx, 2.6);
    if (q === 'ok') { this.fm(t, 76, 0.04, 'chop', this.sfx, 2.4); this.fm(t + 0.06, 83, 0.09, 'chop', this.sfx, 2.4); } if (q === 'back') this.fm(t, 60, 0.07, 'chop', this.sfx, 2);
    if (q === 'gameover') this.jingle('gameover'); if (q === 'entry') this.jingle('entry');
    if (q === 'ignition') { for (let i = 0; i < 7; i++) { this.hit(t + i * 0.1, 0.4, 0.07, 500, 'bandpass', this.sfx); this.drum(t + i * 0.1, 0.35, 95, 60, 0.07, this.sfx); } this.hit(t + 0.7, 0.9, 0.5, 260, 'lowpass', this.sfx); this.hush = t + 1.1; }
  }
  private drum(t: number, v: number, f0: number, f1: number, len: number, to: AudioNode = this.music) {
    const c = this.ctx!, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.8); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(to); o.start(t); o.stop(t + len + 0.02);
  }
  private hit(t: number, v: number, len: number, f: number, type: BiquadFilterType, to: AudioNode = this.music) {
    const c = this.ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random()); s.stop(t + len + 0.02); return g;
  }
  get now() { return this.ctx?.currentTime ?? 0; }
  private ok() { return this.ctx?.state === 'running'; }
  /** Plays past the 8-bit stage and the small speaker, which would thin out the blow and the glass. */
  crash() {
    if (!this.ok()) return; const c = this.ctx!, s = c.createBufferSource(); s.buffer = this.smash[this.smashN++ % this.smash.length]; s.playbackRate.value = 0.95 + Math.random() * 0.1; s.connect(this.bright); s.start();
  }
  splash() { if (!this.ok()) return; this.hit(this.now, 0.9, 1.2, 900, 'bandpass', this.sfx); this.drum(this.now, 0.7, 90, 30, 0.4, this.sfx); }
  bump(f: number) { if (!this.ok()) return; const v = clamp(f / 12, 0.08, 0.7); this.drum(this.now, v, 95, 40, 0.16, this.sfx); this.hit(this.now, v * 0.5, 0.1, 1100, 'bandpass', this.sfx); }
  prop() { if (!this.ok()) return; this.hit(this.now, 0.35, 0.16, 1500, 'bandpass', this.sfx); this.drum(this.now, 0.25, 190, 80, 0.1, this.sfx); }
  /** A leap that counted: a figure that climbs with the jumps and grows with the metres. */
  leap(slot: number, dist: number) { if (!this.ok()) return; const b = 65 + slot * 2, n = dist > 60 ? [0, 4, 7, 12, 16] : dist > 45 ? [0, 4, 7, 12] : [0, 4, 7]; n.forEach((d, i) => this.fm(this.now + i * 0.07, b + d, i === n.length - 1 ? 0.3 : 0.06, 'bell', this.sfx, 1.8)); }
  horn(car: CarName) { if (!this.ok()) return; const V = VOICES[car]; V.horn.forEach((n, i) => this.fm(this.now + i * (V.gap ?? 0), n, V.long, 'brass', this.sfx, V.horn.length > 2 ? 0.85 : 1.2)); }
  moo(dist: number, scared: boolean, pan: number) {
    if (!this.ok()) return; const c = this.ctx!, t = this.now, len = scared ? 1.3 : 2.6, base = (scared ? 165 : 118) * (0.9 + Math.random() * 0.2), v = 0.5 / (1 + (dist / 16) ** 2);
    const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), vib = c.createOscillator();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o2.detune.value = 9; p.pan.value = clamp(pan, -1, 1);
    for (const q of [o, o2]) { q.frequency.setValueAtTime(base * 0.82, t); q.frequency.linearRampToValueAtTime(base * 1.18, t + len * 0.35); q.frequency.linearRampToValueAtTime(base * 0.78, t + len); }
    vib.frequency.value = 5.5; const vg = gain(c, 3, o.frequency); vib.connect(vg);
    // closed "mm" opening into "oo"
    f1.type = 'lowpass'; f1.Q.value = 5; f1.frequency.setValueAtTime(210, t); f1.frequency.linearRampToValueAtTime(scared ? 780 : 560, t + len * 0.35); f1.frequency.linearRampToValueAtTime(300, t + len);
    f2.type = 'peaking'; f2.frequency.value = 870; f2.gain.value = 9; f2.Q.value = 3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + len * 0.65); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(f1); o2.connect(f1); f1.connect(f2); f2.connect(g); g.connect(p); p.connect(this.sfx); for (const q of [o, o2, vib]) { q.start(t); q.stop(t + len + 0.05); }
  }
  duck(on: boolean) { if (this.ctx) this.out.gain.setTargetAtTime(on ? 0.12 : 0.75, this.now, 0.1); if (this.ctx) this.bright.gain.setTargetAtTime(on ? 0.08 : 0.55, this.now, 0.1); }
}
const gain = (c: AudioContext, v: number, to: AudioNode | AudioParam) => { const g = c.createGain(); g.gain.value = v; g.connect(to as AudioNode); return g; };
