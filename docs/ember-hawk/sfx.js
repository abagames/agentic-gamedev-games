// EMBER HAWK の効果音キット（SOUND_DESIGN.md に従う）。
// ゲームは出来事の名前（例: 'explodeLarge'）だけを渡し、音の中身・同時発音・間引きはここが受け持つ。
// 規則の外: 規則用の乱数 rnd() には触れない。音の変化はこのファイルの種付き乱数で前もって作り、どの変化を鳴らすかは Math.random で選ぶ。
// ブラウザでは window.SFXKIT、Node では module.exports（tools/sfx-test.cjs が直接鳴らして測る）。
(function (root) {
'use strict';
const SYN = 31000;        // 合成の標本化周波数
const ERA = SYN / 4;      // 時代の質感: OKI MSM6295（1.0227MHz ÷ 132 ≒ 7.75kHz）
const VOICES = 8;         // 同時発音（OKI 2個分）
const MASTER = 0.6;       // 出力全体の大きさ（ゲーム、試聴ページ、検証で共通）

/* ---------- 乱数（変化を作るためだけ。種が同じなら同じ音になる） ---------- */
function mulberry(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function strSeed(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ---------- 部品（決まった道具だけを組み合わせる: 雑音、発振器、状態変数フィルタ、包絡、歪み） ---------- */
const sweep = (f0, f1, tau) => t => f1 + (f0 - f1) * Math.exp(-t / tau);   // 指数で f0 から f1 へ
const rise = (f0, f1, len) => t => f0 * Math.pow(f1 / f0, Math.min(1, t / len)); // 指数で上がる
function wave(type, ph) {
  if (type === 'sine') return Math.sin(ph * 6.283185307);
  if (type === 'square') return ph < 0.5 ? 1 : -1;
  if (type === 'saw') return 2 * ph - 1;
  return ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph; // tri
}
// 状態変数フィルタ（TPT 型）。mode: lp / bp / hp
function SVF() { this.a = 0; this.b = 0; }
SVF.prototype.run = function (x, fc, q, mode, sr) {
  const g = Math.tan(Math.PI * Math.min(fc, sr * 0.45) / sr), k = 1 / q;
  const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
  const v3 = x - this.b, v1 = a1 * this.a + a2 * v3, v2 = this.b + a2 * this.a + a3 * v3;
  this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b;
  return mode === 'lp' ? v2 : mode === 'bp' ? v1 : x - k * v1 - v2;
};
// 1つの層: 音源 → フィルタ → 包絡 → 歪み を、t0 秒の位置から足し込む
// o: { t0, len, src: noise|crackle|sine|square|saw|tri, f: t=>Hz, f2: 2本目の発振（うなり）, dens: t=>粒/秒,
//      filt: lp|bp|hp, fc: t=>Hz, q, a: 立ち上がり秒, tau: 減衰の時定数, env: t=>0..1（a/tau の代わり）, am: t=>倍率, drive, gain }
function layer(c, o) {
  const t0 = o.t0 || 0, n0 = Math.floor(t0 * SYN), n = Math.min(c.n - n0, Math.ceil((o.len || c.len - t0) * SYN));
  const f = new SVF(), f2 = o.filt2 ? new SVF() : null, r = c.r, a = o.a === undefined ? 0.002 : o.a;
  let ph = r(), ph2 = r();
  const dr = o.drive || 0, dn = dr ? Math.tanh(dr) : 1;
  for (let i = 0; i < n; i++) {
    const t = i / SYN;
    let x;
    if (o.src === 'noise') x = r() * 2 - 1;
    else if (o.src === 'crackle') x = r() < o.dens(t) / SYN ? (r() * 2 - 1) * 4 : 0;
    else {
      ph += o.f(t) / SYN; ph -= Math.floor(ph); x = wave(o.src, ph);
      if (o.f2) { ph2 += o.f2(t) / SYN; ph2 -= Math.floor(ph2); x = 0.5 * (x + wave(o.src, ph2)); }
    }
    if (o.filt) x = f.run(x, o.fc(t), o.q || 0.707, o.filt, SYN);
    if (f2) x = f2.run(x, o.fc2(t), o.q2 || 0.707, o.filt2, SYN);
    let e = o.env ? o.env(t) : t < a ? t / a : Math.exp(-(t - a) / o.tau);
    if (o.am) e *= o.am(t);
    x *= e;
    if (dr) x = Math.tanh(x * dr) / dn;
    c.out[n0 + i] += x * (o.gain === undefined ? 1 : o.gain);
  }
}
// よく使う層
const L = {
  crack: (c, t0, gain, len = 0.02, hp = 900) => layer(c, { t0, src: 'noise', filt: 'hp', fc: () => hp, a: 0.0005, tau: len / 3, len: len * 4, drive: 2, gain }),
  body: (c, t0, gain, tau, f0, f1, ftau) => layer(c, { t0, src: 'noise', filt: 'lp', fc: sweep(f0, f1, ftau), q: 0.8, a: 0.002, tau, drive: 1.5, gain }),
  thud: (c, t0, gain, f0, f1, ftau, tau) => layer(c, { t0, src: 'sine', f: sweep(f0, f1, ftau), a: 0.002, tau, drive: 2.5, gain }),
  rumble: (c, t0, gain, tau, cut, a = 0.03) => { const p = c.r() * 6.28, w = 6 + c.r() * 4; layer(c, { t0, src: 'noise', filt: 'lp', fc: () => cut, q: 1.2, a, tau, am: t => 0.7 + 0.3 * Math.sin(t * w * 6.283 + p), drive: 1.2, gain }); },
  boom: (c, t0, gain, tau, cut) => layer(c, { t0, src: 'noise', filt: 'lp', fc: () => cut, q: 1.0, a: 0.004, tau, drive: 2, gain }), // 低域の厚み
  crackle: (c, t0, gain, len, dens, hp, tau) => layer(c, { t0, len, src: 'crackle', dens: t => dens * Math.exp(-t / tau), filt: 'hp', fc: () => hp, a: 0.001, tau: tau * 1.5, gain }),
  // 音符（ジングルと警告用）: 矩形波＋1オクターブ下の三角波
  note: (c, t0, gain, hz, len, tau = 0.25) => {
    layer(c, { t0, len, src: 'square', f: () => hz, filt: 'lp', fc: () => 3000, a: 0.004, tau, gain: gain * 0.6 });
    layer(c, { t0, len, src: 'tri', f: () => hz / 2, a: 0.004, tau, gain: gain * 0.5 });
  },
};

/* ---------- 効果音の一覧（SOUND_DESIGN.md 3章） ----------
   prio: 1 が最高 / gap: 同じ音を続けて鳴らす最短間隔（ms） / poly: 同じ音が同時に鳴る数の上限（超えたら同じ音の一番古いものを止める）
   gain: 鳴らすときの大きさ（素材は満振幅に正規化して焼くので、大きさの違いはここで決める）/ len: 長さ（秒、上限）/ vars: 変化の数
   sat: 全体を軽く飽和させて密度を上げる（減衰の尾が長く聞こえ、音が重くなる）/ kind: se（効果音）/ jingle（短い音型） */
const PROG = {};
function def(name, p, synth) { PROG[name] = Object.assign({ name, gap: 0, poly: 1, vars: 4, kind: 'se' }, p, { synth }); }

// 爆発・小: 短い破裂 ＋ 雑音の胴体 ＋ 低い芯（戦闘機、破片の着地）
def('explodeSmall', { prio: 4, gap: 40, poly: 3, gain: 0.45, len: 0.8, sat: 2 }, (c) => {
  L.crack(c, 0, 0.8, 0.015, 700 + c.r() * 300);
  L.body(c, 0, 1.0, 0.15 + c.r() * 0.05, 2400, 250, 0.12);
  L.boom(c, 0, 0.7, 0.2, 320);
  L.thud(c, 0, 0.6, 90, 45, 0.06, 0.12);
});
// 爆発・中: 破裂 ＋ 雑音の胴体 ＋ 低い「ドン」＋ 地響き（戦車、砲台、爆撃機と重戦車の連鎖爆発の1発）
def('explodeMedium', { prio: 3, gap: 60, poly: 3, gain: 0.58, len: 1.4, sat: 2.2 }, (c) => {
  L.crack(c, 0, 0.9, 0.02, 600);
  L.body(c, 0, 1.0, 0.28 + c.r() * 0.06, 2400, 180, 0.22);
  L.boom(c, 0, 0.7, 0.35, 280);
  L.thud(c, 0, 0.8, 85, 38, 0.1, 0.22);
  L.rumble(c, 0.02, 0.6, 0.5, 160, 0.04);
  const t1 = 0.06 + c.r() * 0.09; L.crack(c, t1, 0.5, 0.015, 800); L.body(c, t1, 0.5, 0.15, 2200, 250, 0.1);
});
// 中型機（爆撃機、ガンシップ、重戦車）の連鎖爆発の1発: 撃破の瞬間から0.5〜0.6秒連打するので、中爆発より短く軽く、低音を控える
def('dyingPop', { prio: 3, gap: 60, poly: 2, gain: 0.32, len: 0.6, sat: 1.6 }, (c) => {
  L.crack(c, 0, 0.8, 0.015, 900);
  L.body(c, 0, 1.0, 0.11 + c.r() * 0.04, 2400, 300, 0.1);
  L.thud(c, 0, 0.35, 110, 55, 0.05, 0.08);
});
// 爆発・大: 破裂 ＋ 雑音の胴体 ＋ 深い「ドン」＋ 長い地響き ＋ 遅れた破裂 ＋ 破片の降る音（爆撃機、ガンシップ、重戦車の撃破）
function large(c, s) {
  L.crack(c, 0, 1.0 * s, 0.03, 500);
  L.body(c, 0, 1.0 * s, 0.5 + c.r() * 0.1, 2600, 140, 0.4);
  L.boom(c, 0, 0.8 * s, 0.6, 260);
  L.thud(c, 0, 1.0 * s, 75, 28, 0.3, 0.45);
  L.rumble(c, 0.03, 0.8 * s, 1.0, 150, 0.08);
  const k = 3 + Math.floor(c.r() * 2);
  for (let i = 0; i < k; i++) { const t1 = 0.08 + c.r() * 0.5; L.crack(c, t1, 0.55 * s, 0.018, 700); L.body(c, t1, 0.6 * s, 0.2, 2200, 220, 0.15); }
  L.crackle(c, 0.2, 0.25 * s, 1.8, 90, 1200, 0.5);
}
def('explodeLarge', { prio: 2, gap: 120, poly: 2, gain: 0.66, len: 2.4, sat: 2.5 }, c => large(c, 1));
// ボスの部位破壊: 大爆発 ＋ 重い衝撃 ＋ 金属の裂ける音（音程のない雑音を細かく震わせる。音程が下がる音は漫画の落下音に聞こえるので使わない）
def('bossPart', { prio: 2, gap: 0, poly: 2, gain: 0.78, len: 2.4, sat: 2.5 }, (c) => {
  large(c, 0.9);
  L.thud(c, 0, 0.7, 60, 30, 0.15, 0.3);
  const r = c.r; let g = 1, k = 0;
  layer(c, { t0: 0.02, src: 'noise', filt: 'bp', fc: () => 750, q: 3, filt2: 'lp', fc2: () => 1600, a: 0.01, tau: 0.25, len: 0.9, drive: 3, gain: 0.5,
    am: () => { if (--k <= 0) { k = 60 + Math.floor(r() * 200); g = 0.3 + 0.7 * r(); } return g; } });
});
// ボスの連鎖爆発の1発（2.4秒のあいだ連打する。中爆発より短く明るい）
def('bossChain', { prio: 2, gap: 60, poly: 4, gain: 0.5, len: 1.0, sat: 2 }, (c) => {
  L.crack(c, 0, 1.0, 0.02, 800);
  L.body(c, 0, 1.0, 0.2 + c.r() * 0.05, 2800, 220, 0.18);
  L.boom(c, 0, 0.6, 0.25, 300);
  L.thud(c, 0, 0.7, 100, 45, 0.07, 0.15);
});
// ボスの連鎖爆発の全体を覆う低い轟き（連鎖の始まりに1回。2.4秒で次の撃破の音に受け渡す）
def('bossRumble', { prio: 2, gap: 0, poly: 1, gain: 0.65, len: 2.8, vars: 2, sat: 1.8 }, (c) => {
  const env = t => Math.min(1, t / 0.3) * (t < 2.4 ? 1 : Math.exp(-(t - 2.4) / 0.12));
  const p1 = c.r() * 6.28, p2 = c.r() * 6.28;
  const am = t => 0.65 + 0.2 * Math.sin(t * 7.3 * 6.283 + p1) + 0.15 * Math.sin(t * 11.9 * 6.283 + p2);
  layer(c, { src: 'noise', filt: 'lp', fc: t => 130 + 60 * t, q: 1.5, env, am, drive: 1.5, gain: 1.0 });
  layer(c, { src: 'sine', f: t => 44 + 6 * Math.sin(t * 3 * 6.283), env, drive: 2.5, gain: 0.5 });
  layer(c, { src: 'noise', filt: 'lp', fc: t => 420 + 200 * t, q: 0.9, env, am: t => 0.5 + 0.5 * Math.sin(t * 5 * 6.283 + p2), gain: 0.35 });
});
// ボスの撃破（最後の1発）: 最大の爆発 ＋ 長い余韻。連鎖とは別の音（深い「ドーン」が3段、長い地響きと破片の降る音）
def('bossKill', { prio: 1, gap: 0, poly: 1, gain: 1.0, len: 4.5, vars: 2, sat: 2.5 }, (c) => {
  L.crack(c, 0, 1.0, 0.05, 450);
  L.body(c, 0, 1.0, 0.9, 2800, 110, 0.6);
  L.boom(c, 0, 0.9, 1.0, 240);
  L.thud(c, 0, 1.0, 70, 22, 0.5, 0.8);
  L.crack(c, 0.18, 0.8, 0.035, 550); L.body(c, 0.18, 0.8, 0.6, 2400, 120, 0.45); L.thud(c, 0.18, 0.8, 65, 25, 0.4, 0.6);
  L.crack(c, 0.5, 0.5, 0.025, 650); L.body(c, 0.5, 0.5, 0.35, 2000, 150, 0.3);
  L.rumble(c, 0.05, 0.9, 1.8, 120, 0.15);
  L.crackle(c, 0.3, 0.3, 3.9, 150, 1200, 1.2);
});
// 墜落した塊が地面に着く: 鈍い衝撃 ＋ 潰れる「ガシャッ」＋ 土と破片の散る音（大きさは呼ぶ側が vol で渡す）
// 前は 150 Hz より下がほぼ全部で、小さなスピーカーでは聞こえなかった（57-shots s1「中型機が地上に落ちた時の効果音が無い」）。潰れる音と破片を中域に置く
def('chunkLand', { prio: 3, gap: 80, poly: 2, gain: 0.66, len: 1.1, sat: 2 }, (c) => {
  L.thud(c, 0, 0.6, 95, 40, 0.07, 0.16);
  L.crack(c, 0, 0.6, 0.025, 500 + c.r() * 150);
  L.body(c, 0, 1.0, 0.18 + c.r() * 0.04, 2000, 300, 0.14);
  L.rumble(c, 0.01, 0.25, 0.3, 200);
  L.crackle(c, 0.04, 0.9, 0.9, 300, 900, 0.25);
});
// 水面への墜落: 「ドボン」＋ 水しぶき
def('splash', { prio: 4, gap: 80, poly: 2, gain: 0.42, len: 1.0, sat: 1.5 }, (c) => {
  L.thud(c, 0, 0.5, 110, 50, 0.05, 0.1);
  layer(c, { src: 'noise', filt: 'bp', fc: rise(500, 1800, 0.25), q: 1.5, a: 0.01, tau: 0.2, gain: 1.0 });
  layer(c, { t0: 0.04, src: 'noise', filt: 'hp', fc: () => 1400, a: 0.03, tau: 0.4, gain: 0.4 });
  layer(c, { t0: 0.06, len: 0.9, src: 'crackle', dens: t => 220 * Math.exp(-t / 0.4), filt: 'bp', fc: () => 2200, q: 2, a: 0.001, tau: 0.5, gain: 0.5 });
});
// 自機のショット: 小さく短い発射音（連射で耳障りにならない大きさ。低めの音程と小さな芯）
def('shot', { prio: 6, gap: 80, poly: 1, gain: 0.1, len: 0.1, vars: 3 }, (c) => {
  layer(c, { src: 'square', f: sweep(1100 + c.r() * 100, 450, 0.025), filt: 'lp', fc: () => 2500, a: 0.001, tau: 0.025 });
  layer(c, { src: 'noise', filt: 'lp', fc: () => 1500, a: 0.0005, tau: 0.012, len: 0.04, gain: 0.6 });
});
// 自機の弾が敵に当たった（撃ち込み音）: 連射で鳴り続けるので、ごく短く小さな乾いた「パスッ」。音程のある成分は入れない（金属音に聞こえるため）
def('shotHit', { prio: 6, gap: 60, poly: 1, gain: 0.15, len: 0.07, vars: 3 }, (c) => {
  layer(c, { src: 'noise', filt: 'lp', fc: sweep(1600 + c.r() * 300, 500, 0.02), q: 0.6, a: 0.0008, tau: 0.018 });
  L.thud(c, 0, 0.5, 220 + c.r() * 40, 110, 0.01, 0.015);
});
// 敵弾の発射（爆撃機、ガンシップ、重戦車、ボス）: 低く太い発射音
def('enemyFire', { prio: 5, gap: 150, poly: 2, gain: 0.35, len: 0.5, vars: 3, sat: 1.8 }, (c) => {
  layer(c, { src: 'square', f: sweep(140 + c.r() * 25, 55, 0.08), filt: 'lp', fc: () => 700, a: 0.002, tau: 0.12, drive: 2 });
  layer(c, { src: 'noise', filt: 'lp', fc: () => 900, a: 0.001, tau: 0.08, gain: 0.7 });
  L.thud(c, 0, 0.6, 90, 45, 0.05, 0.1);
});
// 自機の破壊: 一瞬の強い破裂 ＋ 音程のない金属の裂ける音（細かく震える帯域雑音）＋ 短い低い衝撃 ＋ 破片。
// 音程のある成分は使わない（下がっていく音は、落下音のようでコミカルに聞こえた。ボスの部位破壊と同じ理由）
def('playerDown', { prio: 1, gap: 0, poly: 1, gain: 0.95, len: 1.2, vars: 1, sat: 2.4 }, (c) => {
  const r = c.r, torn = (lo, span) => { let g = 1, k = 0; return () => { if (--k <= 0) { k = lo + Math.floor(r() * span); g = 0.3 + 0.7 * r(); } return g; }; }; // 不規則に震える（規則的だと音程になる）
  L.crack(c, 0, 1.0, 0.05, 1300);
  layer(c, { src: 'noise', filt: 'bp', fc: () => 1900, q: 1.1, a: 0.001, tau: 0.18, am: torn(50, 170), drive: 2.5, gain: 1.1 });
  layer(c, { t0: 0.1, src: 'noise', filt: 'bp', fc: () => 1250, q: 1.4, a: 0.004, tau: 0.24, am: torn(120, 380), drive: 2, gain: 0.9 });
  L.thud(c, 0, 0.32, 95, 42, 0.05, 0.1);
  L.boom(c, 0, 0.25, 0.2, 420);
  L.crack(c, 0.16, 0.5, 0.02, 1600);
  L.crackle(c, 0.12, 0.55, 1.0, 300, 1700, 0.4);
});
// エクステンド（号令）: 小太鼓の刻み ＋ 金管の付点の合図。最後に4度上がって止まる（レ・ソ・ドの4度重ねで、長調にも短調にも寄らない）
// 金管: のこぎり波2本（わずかにずらす）を、音の頭で開く低域通過に通す
const gate = (len, rel) => t => Math.min(1, t / 0.004) * (t < len ? 1 - 0.25 * Math.min(1, t / len) : 0.75 * Math.exp(-(t - len) / rel));
const brass = (c, t0, f, len, gain, rel = 0.06) => layer(c, { t0, len: len + rel * 5, src: 'saw', f: () => f, f2: () => f * 1.006, filt: 'lp', fc: t => 700 + 2600 * Math.min(1, t / 0.03) * (0.55 + 0.45 * Math.exp(-t / 0.15)), q: 0.9, env: gate(len, rel), drive: 1.6, gain });
const drumTap = (c, t0, gain) => { layer(c, { t0, len: 0.16, src: 'noise', filt: 'bp', fc: () => 1700, q: 0.7, a: 0.001, tau: 0.045, drive: 2, gain }); L.thud(c, t0, gain * 0.5, 190, 120, 0.02, 0.04); };
def('extend', { prio: 1, gap: 500, poly: 1, gain: 0.5, len: 1.5, vars: 1, kind: 'jingle' }, (c) => {
  const D5 = 440 * Math.pow(2, 5 / 12), A4 = 440, G5 = 440 * Math.pow(2, 10 / 12), C5 = 440 * Math.pow(2, 3 / 12);
  [0, 0.06, 0.12].forEach((t, i) => drumTap(c, t, 0.35 + 0.1 * i));
  for (const [t, f, l] of [[0.16, D5, 0.1], [0.3, D5, 0.05], [0.37, D5, 0.05], [0.44, A4, 0.1], [0.58, D5, 0.1], [0.72, G5, 0.42]]) { brass(c, t, f, l, 0.55); brass(c, t, f / 2, l, 0.35); }
  brass(c, 0.72, D5, 0.42, 0.4); brass(c, 0.72, C5, 0.42, 0.28); drumTap(c, 0.72, 0.7);
});
// タイトルのロゴの着地: 重く長い一打。鋭い破裂の頭、低く沈む芯2つ、厚い低域、ゆっくり消える金属の鳴り、長い轟きと火の粉（ロゴが落ちて止まり、白く光る瞬間）
def('titleHit', { prio: 1, gap: 0, poly: 1, gain: 0.8, len: 2.6, vars: 1, sat: 2.6 }, (c) => {
  // the author on 72-title: "it could be a little heavier and longer": lower, a second blow 0.09 s on, a long falling rumble and a ring that dies slowly
  L.crack(c, 0, 1.0, 0.05, 800);
  L.thud(c, 0, 1.2, 95, 28, 0.12, 0.55);
  L.thud(c, 0.09, 0.7, 70, 26, 0.1, 0.5);
  L.boom(c, 0, 0.9, 0.6, 300);
  layer(c, { src: 'square', f: () => 147, f2: () => 148.3, filt: 'bp', fc: () => 900, q: 3, a: 0.002, tau: 0.5, drive: 1.5, gain: 0.22 });
  L.rumble(c, 0.05, 0.6, 0.9, 120, 0.05);
  L.crackle(c, 0.1, 0.35, 1.6, 120, 1400, 0.6);
});
// スタート（タイトルでキーを押したとき）: 決定の音型。金管の短い2音、5度上がって止まる。小太鼓の1打で頭を締める
def('start', { prio: 1, gap: 300, poly: 1, gain: 0.5, len: 0.6, vars: 1, kind: 'jingle' }, (c) => {
  const D5 = 440 * Math.pow(2, 5 / 12), A5 = 880;
  drumTap(c, 0, 0.6);
  brass(c, 0.02, D5, 0.07, 0.55); brass(c, 0.02, D5 / 2, 0.07, 0.35);
  brass(c, 0.12, A5, 0.26, 0.55); brass(c, 0.12, D5, 0.26, 0.4); brass(c, 0.12, A5 / 2, 0.26, 0.3);
});
// 後方からの敵の警告: 2回の短い警告音（矩形波 880Hz × 2 を土台に、わずかにうならせる）
def('warnBehind', { prio: 1, gap: 300, poly: 1, gain: 0.45, len: 0.3, vars: 1 }, (c) => {
  for (const t0 of [0, 0.14]) layer(c, { t0, len: 0.1, src: 'square', f: () => 880, f2: () => 885, a: 0.005, tau: 0.05, env: t => Math.min(1, t / 0.005) * (t < 0.07 ? 1 : Math.exp(-(t - 0.07) / 0.01)), gain: 0.9 });
});
// 大型高速弾の発射（探照灯・高射砲・飛行船が自機を見つけたとき）: 硬い破裂の頭と、短く落ちる重い胴。ふだんの敵弾より低く鋭い
def('heavyShot', { prio: 1, gap: 90, poly: 2, gain: 0.5, len: 0.45, vars: 2 }, (c) => {
  L.crack(c, 0, 1.0, 0.03, 1100); L.thud(c, 0, 1.0, 210, 70, 0.03, 0.12); L.body(c, 0, 0.8, 0.11, 2400, 500, 0.06);
});
// 後方からの敵の警告（2機目以降）: 続く機体が来る順に、短い1回の警告音（1機目の2回の音より小さい）
def('warnNext', { prio: 1, gap: 200, poly: 1, gain: 0.32, len: 0.12, vars: 1 }, (c) => {
  layer(c, { len: 0.1, src: 'square', f: () => 880, f2: () => 885, a: 0.005, env: t => Math.min(1, t / 0.005) * (t < 0.06 ? 1 : Math.exp(-(t - 0.06) / 0.01)), gain: 0.9 });
});
// ボスの出現: 長い警告音（3.2秒）。下から上がるサイレンを4回。のこぎり波を細かく震わせた警報のざらつきと、低い矩形波の芯を重ねる
def('bossAppear', { prio: 1, gap: 0, poly: 1, gain: 0.5, len: 3.2, vars: 1, sat: 1.6 }, (c) => {
  for (let k = 0; k < 4; k++) {
    const t0 = k * 0.8, env = t => Math.min(1, t / 0.02) * (t < 0.6 ? 1 : Math.exp(-(t - 0.6) / 0.03));
    const up = t => Math.pow(2, Math.min(1, t / 0.45));
    layer(c, { t0, len: 0.75, src: 'saw', f: t => 300 * up(t), f2: t => 302.4 * up(t), filt: 'lp', fc: () => 2400, q: 1.2, env,
      am: t => 0.65 + 0.35 * (Math.sin(t * 25 * 6.283) > 0 ? 1 : 0), drive: 2, gain: 0.8 });
    layer(c, { t0, len: 0.75, src: 'square', f: t => 150 * up(t), filt: 'lp', fc: () => 900, env, gain: 0.35 });
  }
});

// 敵弾の発射の撃ち分け（enemyFire は狙い撃ちと扇のまま）。どれも音程のない音で作る（下がる音程はコミカルに、金属の鳴りは耳障りに聞こえた）
// 全方位と壁: 面で押し出す太い「ブワッ」。低域から開く雑音 ＋ 深い芯 ＋ 少し遅れたもう一押し
def('ringFire', { prio: 5, gap: 150, poly: 2, gain: 0.36, len: 0.7, vars: 3, sat: 1.8 }, (c) => {
  layer(c, { src: 'noise', filt: 'bp', fc: rise(320 + c.r() * 60, 1150, 0.1), q: 0.9, a: 0.02, tau: 0.13, drive: 2 });
  layer(c, { t0: 0.09, src: 'noise', filt: 'lp', fc: () => 620, a: 0.015, tau: 0.13, gain: 0.7 });
  L.thud(c, 0, 0.8, 80, 42, 0.06, 0.16);
});
// 連射: 乾いた「タタタタ」。弾の間隔（約0.1秒）に合わせた4打
def('burstFire', { prio: 5, gap: 300, poly: 2, gain: 0.3, len: 0.5, vars: 3, sat: 1.6 }, (c) => {
  for (let k = 0; k < 4; k++) { const t0 = k * 0.1; L.crack(c, t0, 0.5, 0.008, 900); L.body(c, t0, 1.0 - 0.1 * k, 0.03, 1900 + c.r() * 200, 500, 0.02); L.thud(c, t0, 0.5, 170, 95, 0.015, 0.03); }
});
// ミサイル: 点火の破裂 ＋ 上がっていく噴射の雑音
def('missileFire', { prio: 5, gap: 150, poly: 2, gain: 0.3, len: 0.8, vars: 3, sat: 1.5 }, (c) => {
  L.crack(c, 0, 0.7, 0.012, 800); L.thud(c, 0, 0.5, 110, 55, 0.04, 0.08);
  layer(c, { t0: 0.02, src: 'noise', filt: 'bp', fc: rise(550 + c.r() * 80, 2500, 0.4), q: 1.3, a: 0.04, tau: 0.2, gain: 1.0 });
});
// 自機のショット（機体ごと。shot は EMBER HAWK）: FALCON は軽く鋭く、CONDOR は低く太い
def('shotFast', { prio: 6, gap: 80, poly: 1, gain: 0.09, len: 0.08, vars: 3 }, (c) => {
  layer(c, { src: 'square', f: sweep(1650 + c.r() * 120, 850, 0.018), filt: 'lp', fc: () => 3200, a: 0.001, tau: 0.017 });
  layer(c, { src: 'noise', filt: 'hp', fc: () => 1800, a: 0.0005, tau: 0.007, len: 0.03, gain: 0.5 });
});
def('shotPower', { prio: 6, gap: 80, poly: 1, gain: 0.11, len: 0.12, vars: 3 }, (c) => {
  layer(c, { src: 'square', f: sweep(620 + c.r() * 60, 230, 0.03), filt: 'lp', fc: () => 1500, a: 0.001, tau: 0.03 });
  layer(c, { src: 'noise', filt: 'lp', fc: () => 1000, a: 0.0005, tau: 0.018, len: 0.06, gain: 0.8 });
});
// 撃ち込み: 効かないところに当たった（装甲、閉じた核）。こもった「ドッ」
def('shotBlock', { prio: 6, gap: 60, poly: 1, gain: 0.12, len: 0.08, vars: 3 }, (c) => {
  layer(c, { src: 'noise', filt: 'lp', fc: () => 380, q: 0.8, a: 0.002, tau: 0.02 });
  L.thud(c, 0, 0.6, 130 + c.r() * 20, 80, 0.01, 0.02);
});
// 撃ち込み: ボスの残りがわずか（2割未満）。いつもの音に、細かく砕ける粒が混じる
def('shotCrit', { prio: 6, gap: 60, poly: 1, gain: 0.16, len: 0.1, vars: 3 }, (c) => {
  layer(c, { src: 'noise', filt: 'lp', fc: sweep(2600 + c.r() * 300, 700, 0.025), q: 0.6, a: 0.0008, tau: 0.022 });
  L.thud(c, 0, 0.5, 220 + c.r() * 40, 110, 0.01, 0.015);
  L.crackle(c, 0.008, 0.9, 0.09, 900, 1500, 0.04);
});
// 画面の操作（選ぶ画面、設定、CONTINUE）: 動く・決める・戻る
def('uiMove', { prio: 2, gap: 40, poly: 1, gain: 0.17, len: 0.07, vars: 1 }, (c) => layer(c, { src: 'square', f: () => 587, filt: 'lp', fc: () => 2200, a: 0.001, tau: 0.018 }));
def('uiOk', { prio: 2, gap: 40, poly: 1, gain: 0.22, len: 0.2, vars: 1 }, (c) => {
  layer(c, { len: 0.055, src: 'square', f: () => 587, filt: 'lp', fc: () => 2400, a: 0.001, tau: 0.04 });
  layer(c, { t0: 0.055, src: 'square', f: () => 880, filt: 'lp', fc: () => 2600, a: 0.001, tau: 0.04 });
});
def('uiBack', { prio: 2, gap: 40, poly: 1, gain: 0.2, len: 0.12, vars: 1 }, (c) => layer(c, { src: 'square', f: () => 294, filt: 'lp', fc: () => 1400, a: 0.001, tau: 0.03 }));
// 大きな出来事が鳴るあいだ、曲を下げる: [曲の倍率, 下げておく秒, 戻る秒]。爆発を大きくせずに、重く聞かせる
for (const [n, d] of [['explodeLarge', [0.7, 0.12, 0.4]], ['bossPart', [0.6, 0.25, 0.5]], ['bossKill', [0.5, 0.8, 0.8]], ['playerDown', [0.5, 0.3, 0.6]]]) PROG[n].duck = d;

/* ---------- 焼く: 合成 → 正規化 →（時代の質感）約7.75kHz・OKI ADPCM → 鳴らす素材 ---------- */
const STEP = [16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449,
  494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552];
const IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
// OKI（Dialogic）ADPCM: 12ビットの信号を4ビットの差分に符号化し、同じ規則で復号した結果を返す（粗さの正体）
function adpcm(x) {
  const y = new Float32Array(x.length); let pred = 0, si = 0;
  for (let i = 0; i < x.length; i++) {
    const s = Math.round(Math.max(-1, Math.min(1, x[i])) * 2047), st = STEP[si];
    let d = s - pred, code = 0;
    if (d < 0) { code = 8; d = -d; }
    if (d >= st) { code |= 4; d -= st; }
    if (d >= st >> 1) { code |= 2; d -= st >> 1; }
    if (d >= st >> 2) code |= 1;
    let diff = st >> 3; if (code & 4) diff += st; if (code & 2) diff += st >> 1; if (code & 1) diff += st >> 2; if (code & 8) diff = -diff;
    pred = Math.max(-2048, Math.min(2047, pred + diff)); si = Math.max(0, Math.min(48, si + IDX[code & 7]));
    y[i] = pred / 2048;
  }
  return y;
}
function eraChain(x) {
  // 標本化の前の低域通過（3.5kHz、2段）→ 1/4 に間引き → ADPCM → 4倍に戻す（直線補間）→ 出力の RC を真似た低域通過（4.5kHz）
  const a = new SVF(), b = new SVF(), m = Math.floor(x.length / 4), lo = new Float32Array(m);
  for (let i = 0; i < x.length; i++) { const v = b.run(a.run(x[i], 3500, 0.707, 'lp', SYN), 3500, 0.707, 'lp', SYN); if ((i & 3) === 0 && (i >> 2) < m) lo[i >> 2] = v; }
  normalize(lo); // 録音した素材は ROM の満振幅近くまで使う（ADPCM の粗さは素材自身の大きさに対して乗る）
  const q = adpcm(lo), y = new Float32Array(m * 4), o = new SVF();
  for (let i = 0; i < y.length; i++) { const k = i >> 2, fr = (i & 3) / 4, v = q[k] + ((k + 1 < m ? q[k + 1] : 0) - q[k]) * fr; y[i] = o.run(v, 4500, 0.6, 'lp', SYN); }
  return y;
}
function normalize(x) { let pk = 0; for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i])); if (pk > 0) for (let i = 0; i < x.length; i++) x[i] *= 0.98 / pk; return x; }
function synth(name, v) {
  const p = PROG[name]; if (!p) throw new Error('unknown sound: ' + name);
  const c = { len: p.len, n: Math.ceil(p.len * SYN), r: mulberry(strSeed(name) * 31 + v * 7919 + 1) };
  c.out = new Float32Array(c.n);
  p.synth(c, v);
  return c.out;
}
// era: true で時代の質感を通す。返す素材は満振幅近くに正規化してある（鳴らす大きさは PROG[name].gain）
function bake(name, v, era) {
  let x = synth(name, v);
  const hp = new SVF(); for (let i = 0; i < x.length; i++) x[i] = hp.run(x[i], 25, 0.707, 'hp', SYN); // 直流を切る
  normalize(x);
  const sat = PROG[name].sat;
  if (sat) { const d = Math.tanh(sat); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * sat) / d; normalize(x); }
  if (era) x = normalize(eraChain(x));
  const fade = Math.min(x.length, Math.floor(0.01 * SYN));
  for (let i = 0; i < fade; i++) x[x.length - 1 - i] *= i / fade;
  return x;
}

/* ---------- 同時発音（SOUND_DESIGN.md 4章）。時計と鳴らし方は外から渡すので、ゲーム・試聴ページ・Node の検証で同じ規則が働く ----------
   play(name, opts) は鳴らした音（止められるもの）を返す。stop(node) で止める。 */
function Mixer(play, stop) { this.play = play || (() => null); this.stop = stop || (() => {}); this.reset(); }
Mixer.prototype.reset = function () {
  for (const v of this.voices || []) if (v.node) this.stop(v.node);
  this.voices = []; this.last = {}; this.log = [];
  this.stats = { emitted: 0, played: 0, gated: 0, dropped: 0, stolen: 0, maxVoices: 0, droppedByPrio: {}, playedByName: {} };
};
// now: 時計（秒）、t: 記録に残す時刻（ゲームの時刻など）
Mixer.prototype.emit = function (name, now, opts, t) {
  const p = PROG[name]; if (!p) throw new Error('unknown sound: ' + name);
  const S = this.stats; S.emitted++;
  this.voices = this.voices.filter(v => v.end > now);
  let res = 'play', victim = null;
  if (this.last[name] !== undefined && now - this.last[name] < p.gap / 1000) res = 'gated';
  else {
    const same = this.voices.filter(v => v.name === name);
    if (same.length >= p.poly) victim = same[0];
    else if (this.voices.length >= VOICES) {
      let low = null; for (const v of this.voices) if (!low || v.prio > low.prio) low = v; // 一番低い優先度（同じなら一番古い）
      if (low.prio > p.prio) victim = low; else res = 'dropped';
    }
  }
  if (res === 'gated') S.gated++;
  else if (res === 'dropped') { S.dropped++; S.droppedByPrio[p.prio] = (S.droppedByPrio[p.prio] || 0) + 1; }
  else {
    if (victim) { if (victim.node) this.stop(victim.node); this.voices.splice(this.voices.indexOf(victim), 1); S.stolen++; res = 'steal'; }
    this.voices.push({ name, prio: p.prio, end: now + p.len, node: this.play(name, opts || {}) });
    this.last[name] = now; S.played++; S.playedByName[name] = (S.playedByName[name] || 0) + 1;
    S.maxVoices = Math.max(S.maxVoices, this.voices.length);
  }
  if (this.log.length < 60000) this.log.push([t === undefined ? +now.toFixed(3) : t, name, res, this.voices.length]);
  return res;
};
// 変化の選び方: byLevel の音は level で、そのほかは Math.random で（規則の乱数は使わない）
function pickVar(name, opts) {
  const p = PROG[name];
  if (p.byLevel) return Math.max(0, Math.min(p.vars - 1, (opts && opts.level) | 0));
  return Math.floor(Math.random() * p.vars);
}

// 曲（bgm.js）も同じ部品と時代の質感を使う（ドラムは OKI の録音の再生と同じ扱い）
const K = { SYN, ERA, VOICES, MASTER, PROG, synth, bake, adpcm, eraChain, normalize, layer, L, SVF, mulberry, strSeed, Mixer, pickVar, names: () => Object.keys(PROG) };
if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.SFXKIT = K;
})(typeof window !== 'undefined' ? window : this);
