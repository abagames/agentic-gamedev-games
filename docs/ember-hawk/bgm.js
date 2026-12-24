// EMBER HAWK の曲（BGM）。SOUND_DESIGN.md 9章に従う。
// 旋律主導で短調の道中（疾走する哀愁）と、低音弦のリフ主導のボス（重戦ロック）の2曲。どちらも「段（セグメント）」をつなぐ作り：
//   道中: 前奏 → A → A' → …（展開）、B（休み）、サビ C（山場）、山場3 は C → 全音上げた C。山場の前には1〜4小節のフィル
//   ボス: 前奏 → A → A'（第1段階、拍を半分に感じる重いリフ）、B（第2段階、8ビート）、C（第3段階、刻みが詰まる）
// 区間が変わったら、今の段の句（4小節）の切れ目で次の段へ移る（前の段の余韻は残し、移った段の頭でクラッシュ）。
// 山場の前のフィルは、句の切れ目から長さを選んで、サビの頭が山場の始まりに重なるように置く。
// 規則の外: 規則用の乱数 rnd() にも規則の状態にも触れない。ゲームの時刻と状態を読むだけ。
// 音源は時代風（era-inspired）: 旋律と和音は FM 音源（YM2151 風、8音まで）、ドラムは録音の再生（OKI／K007232 風）。実機の再現ではない。
// ブラウザでは window.BGMKIT、Node では module.exports（tools/bgm-test.cjs が直接焼いて測る）。
(function (root) {
'use strict';
const SFX = typeof module !== 'undefined' && module.exports ? require('./sfx.js') : root.SFXKIT;
const SYN = SFX.SYN;
const FM_CH = 8;        // FM の同時発音（YM2151 は8音）
const PCM_CH = 3;       // ドラムの同時発音（バスドラム / スネアとタム / ハイハットと金属音。同じ組の次の音が鳴ったら前の音を止める）
const BGM_GAIN = 0.5;   // 曲全体の大きさ（効果音と同じマスターに入る）
const BOSS_GAP = 3.3;   // ボスの出現から曲が始まるまで（出現の警告音 3.2秒を聴かせる）
const PHRASE = 4;       // 句（フレーズ）の小節数。区間が変わったら、今の段の句の切れ目で次の段へ移る
const XF0 = 0.010, XF = 0.005; // 句の切れ目で切るとき: 切れ目の 10ms 前から 5ms で、余韻だけを焼いた素材へ移る
const TAIL = 1.0;       // 段の終わり（と句の切れ目）のあとに残す余韻（次の段に重なる）
const isFill = id => /^fill/.test(id || '');
// 余韻を焼く切れ目の間隔（小節）: 道中は句ごと（切り替えを前もって句の切れ目に合わせる）、ボスは小節ごと（段階は遊び方でいつ変わるか分からないので、次の小節の頭で移る）
const TAIL_EVERY = { stage: PHRASE, boss: 1, final: 1 };
const SAT = 1.8;        // 曲の仕上げの飽和の強さ

const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(name) { const m = /^([A-G])(#|b)?(-?\d)$/.exec(name); if (!m) throw new Error('bad note ' + name); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
// 和音の名前: 根音（C, Bb, F# …）＋ m（短調）。ベースの根音は A1〜G#2 に置く
function chord(name) {
  const m = /^([A-G])(#|b)?(m?)$/.exec(name); if (!m) throw new Error('bad chord ' + name);
  const pc = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, minor = m[3] === 'm';
  let r = 36 + pc; if (r > 44) r -= 12;
  return { name, root: r, minor, third: minor ? 3 : 4, tones: [0, minor ? 3 : 4, 7] };
}
// 旋律の1小節: "D5:4 r:2 …"（長さは16分音符の数。r は休み）
function bar(str) { const out = []; let s = 0; for (const tok of str.trim().split(/\s+/)) { const [n, l] = tok.split(':'); if (n !== 'r') out.push([s, +l, midi(n)]); s += +l; } return { notes: out, len: s }; }

/* ---------- ドラムの音型（1小節16文字。X 強 / x 弱 / 1〜9 の数字はその大きさ） ---------- */
const DR = {
  // 道中: 8ビートに16分のハイハット、半拍の食い
  in1: { kick: 'X..X..X.X..X..X.', snare: 'X..X..X.X..X..X.', crash: 'X...............' },
  in2: { kick: 'X.....X.........', snare: 'X.....X.x.x.XXXX' },
  A: { kick: 'X.....X.X.X.....', snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' },
  A8: { kick: 'X.....X.X.......', snare: '....X...X..XX.XX', hat: 'x.xxx.x.........' },
  B: { kick: 'X.........X.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
  B4: { kick: 'X.........X.....', snare: '........X.......', ltom: '............X.X.', hat: 'x.x.x.x.x.x.....' },
  B8: { kick: 'X.........X.....', snare: '........X...X.XX', hat: 'x.x.x.x.x.x.....' },
  C: { kick: 'X..XX.X.X..XX.X.', snare: '....X.......X...', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' },
  C8: { kick: 'X..XX.X.X.......', snare: '....X...X.X.XXXX', ohat: '..x...x.........' },
  fill: { kick: 'X...............', snare: '....3.4.56677899', riser: 'X...............' },
  pre1: { kick: 'X...X...X...X...', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
  pre2: { kick: 'X...X...X...X...', snare: '....X..x....X..x', hat: 'xxxxxxxxxxxxxxxx' },
  pre3: { kick: 'X...X...X...X...', snare: 'x.x.X.x.x.x.X.x.', hat: 'xxxxxxxx........' },
  // ボス: 第1段階は拍を半分に感じる重い拍と金属音、第2段階は8ビート、第3段階は踏み続けるバスドラム
  bi1: { kick: 'X.......X...X...', snare: '........X...X...', crash: 'X...............' },
  bi2: { kick: 'X...X...X...X...', snare: 'x...x...x.x.XXXX' },
  bA: { kick: 'X.....X.......X.', snare: '........X.......', anvil: '....x.......x...' },
  bA8: { kick: 'X.....X.X.......', snare: '........X...X.XX', ltom: '..........XX....', anvil: '....x...........' },
  bB: { kick: 'X..X..X...X.X...', snare: '....X.......X...', hat: 'x...x...x...x...' },
  bB8: { kick: 'X..X..X.X.......', snare: '....X.......x.XX', ltom: '........X.XX.X..', hat: 'x...x...........' },
  bC: { kick: 'X.XXX.XXX.XXX.XX', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
  bC1: { kick: 'X.XXX.XXX.XXX.XX', snare: '....X.......X...', crash: 'X...............', hat: '......x.x.x.x.x.' },
  bC8: { kick: 'X.XXX.XXX.X.X.X.', snare: '....X...X.XXXXXX', hat: 'x.x.x.x.........' },
};
// 変化の段（A3, B2, C2, bB2, bC2）のドラム
Object.assign(DR, {
  A3: { kick: 'X..X..X.X..X..X.', snare: '....X.......X...', ltom: '..........X...X.', hat: 'x.x.x.x.x.x.x.x.' },
  A38: { kick: 'X..X..X.X.......', snare: '....X.......X.XX', ltom: '........X.XX....', hat: 'x.x.x.x.........' },
  B2: { kick: 'X.............x.' },
  B2b: { kick: 'X.......X.....x.', snare: '............3.3.' },
  B28: { kick: 'X...X...X...X...', snare: '3.3.4.4.5.6.7788' },
  C2: { kick: 'X..XX.X.X..XX.X.', snare: '....X..x.x..X..x', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' },
  bB2: { kick: 'X..X..X...X.X...', snare: '....X.......X...', ltom: '..........X...XX', hat: 'x.x.x.x.x.x.x.x.' },
  bC2: { kick: 'X.XXX.XXX.XXX.XX', snare: '..X...X...X...X.', hat: 'x...x...x...x...' },
});
const rep = (a, n, last) => [...Array(n).fill(a), last];
const R16 = 'r:16';

/* ---------- 直接書くトラックの部品 ---------- */
// 低音弦のリフ: 根音・5度（2発音）と、1オクターブ下のベース
const guitars = (bars, g) => [{ part: 'riff', patch: 'gtr', bars, gate: g || 0.8 }, { part: 'riff', patch: 'gtr', bars, tr: 7, gate: g || 0.8 }, { part: 'low', patch: 'bass', bars, tr: -12, gate: 0.85 }];
const gal = (...ns) => (ns.length === 1 ? Array(4).fill(ns[0]) : ns).map(n => `${n}:2 ${n}:1 ${n}:1`).join(' '); // 馬の駆ける刻み
const chug = (r, x, y) => `${r}:1 r:1 ${r}:1 ${r}:1 r:1 ${r}:1 ${r}:2 ${r}:1 ${r}:1 r:1 ${r}:1 ${x}:2 ${y}:2`;       // 食いの入った刻み
const counter = bars => ({ part: 'counter', patch: 'lead', bars }); // 対旋律: 旋律が伸びるすき間で動く、低い歪みリード
// 3和音の突き（3発音）。pat は 16文字: X 突き、- で伸ばす。base の近くの根音に置く
const NOTE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function stabs(chords, pat, patch, base) {
  const out = [[], [], []];
  chords.forEach((cn, b) => {
    const c = chord(cn), p = Array.isArray(pat) ? pat[b] : pat;
    let r = base + ((c.root - base) % 12 + 12) % 12; if (r > base + 7) r -= 12;
    c.tones.forEach((d, v) => {
      let s = '', i = 0;
      while (i < 16) { let k = 1; if (p[i] === 'X') while (p[i + k] === '-') k++; s += (p[i] === 'X' ? NOTE[(r + d) % 12] + (Math.floor((r + d) / 12) - 1) : 'r') + ':' + k + ' '; i += k; }
      out[v].push(s);
    });
  });
  return out.map(bars => ({ part: 'stab', patch, bars, gate: 0.9 }));
}

/* ---------- 曲 ----------
   道中「疾走する哀愁」: ニ短調、150 BPM、旋律主導（歪みリード、中音域）。ボス「重戦ロック」: ホ短調フリギア、144 BPM、低音弦のリフ主導。
   曲: gain 曲の大きさ（聴き比べたときの大きさに合わせる）
   段: bars 小節数 / chords 小節ごとの和音（"Bb C" は半小節ずつ）/ lead 旋律（小節ごと）/ echo 旋律の山びこ（16分3つ遅れ、小さく、わずかに高く）/
   harm 旋律の下に和音の音で重ねる / bass ベースの音型（R 根音・o 1オクターブ上・f 5度・'-' 伸ばす）/ arp 16分の分散和音（1 3 5 8 T=10度 x=12度）/
   tracks 直接書くトラック / leadPatch・harmPatch 音色（省略時 lead・brass）/ drums 小節ごとのドラム / tr 全体を移調（半音）/
   mix その段だけのパートの大きさの倍率 / free 曲全体の大きさをそろえるときの山に数えない（段を足しても、ほかの段の音が変わらない） */
const AC1 = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A'], AP = 'X--..X....X--.X.', CC = ['Dm', 'C', 'Bb', 'A', 'Gm', 'Dm', 'Eb', 'A'], BC = ['Gm', 'Dm', 'Eb', 'Bb', 'Gm', 'Dm', 'Eb', 'A'];
const eR1 = 'E3:1 r:1 E3:1 E3:1 r:1 E3:1 G3:2 E3:1 E3:1 r:1 E3:1 Bb3:2 A3:2', eR2 = 'E3:1 r:1 E3:1 E3:1 r:1 E3:1 G3:2 F3:4 E3:4';
const bR = ['E3:6 r:2 F3:2 E3:2 Bb3:4', 'E3:6 r:2 A3:2 G3:2 F3:4', 'E3:6 r:2 F3:2 E3:2 Bb3:4', 'G3:4 F3:4 E3:8', 'E3:6 r:2 F3:2 E3:2 Bb3:4', 'E3:6 r:2 A3:2 G3:2 F3:4', 'C3:6 r:2 Db3:2 C3:2 Gb3:4', 'B2:4 C3:4 D3:4 D#3:4'];
const SONGS = {
  stage: { bpm: 150, gain: 0.79, segs: {
    intro: { bars: 2, chords: ['Dm', 'A'], harm: true, bass: 'R--R--R-R--R--R-', mix: { bass: 0.5, harm: 1.2 }, drums: [DR.in1, DR.in2],
      tracks: stabs(['Dm', 'A'], ['X--X--X-X--X--X-', 'X-----X---------'], 'brass', 57), lead: ['D4:3 F4:3 A4:2 D4:3 F4:3 A4:2', 'Bb4:6 A4:2 C#5:4 E5:4'] },
    A: { bars: 8, chords: AC1, bass: 'RRoRRRoRRRoRRoRR', drums: rep(DR.A, 7, DR.A8), mix: { lead: 0.95, bass: 0.5 }, tracks: stabs(AC1, AP, 'pluck', 62),
      lead: ['D4:3 F4:3 A4:4 G4:2 A4:4', 'Bb4:6 A4:2 F4:6 G4:2', 'G4:4 Bb4:3 A4:3 G4:4 E4:2', 'E4:3 G4:3 C#5:4 A4:6', 'D4:3 F4:3 A4:4 C5:2 D5:4', 'D5:6 C5:2 Bb4:4 F4:2 G4:2', 'Bb4:6 A4:2 G4:2 Bb4:2 D5:4', 'C#5:6 E5:4 A4:6'] },
    A2: { bars: 8, chords: AC1, harm: true, bass: 'RRoRRRoRRRoRRoRR', drums: rep(DR.A, 7, DR.A8), mix: { lead: 0.95, harm: 0.9, bass: 0.5 }, tracks: stabs(AC1, AP, 'pluck', 62),
      lead: ['D4:3 F4:3 A4:4 G4:2 A4:4', 'Bb4:6 A4:2 F4:6 G4:2', 'G4:4 Bb4:3 A4:3 G4:4 E4:2', 'E4:3 G4:3 C#5:4 A4:6', 'A4:3 D5:3 F5:4 E5:2 D5:4', 'D5:6 Bb4:2 F4:4 Bb4:2 C5:2', 'D5:4 Bb4:3 G4:3 Bb4:2 C5:2 D5:2', 'E5:6 C#5:4 A4:6'] },
    B: { bars: 8, chords: BC, harm: true, leadPatch: 'brass', bass: 'R.R.R.o.R.R.R.o.', drums: [DR.B, DR.B, DR.B, DR.B4, DR.B, DR.B, DR.B, DR.B8], mix: { lead: 0.9, harm: 0.8, drums: 0.8, bass: 0.5, arp: 0.7 }, arp: '1-5-8-5-3-5-8-5-',
      lead: ['D4:6 Bb3:2 G4:8', 'F4:6 E4:2 D4:8', 'G4:4 F4:2 Eb4:2 Bb3:4 Eb4:4', 'F4:12 D4:4', 'D4:6 G4:2 Bb4:8', 'A4:6 F4:2 D4:8', 'G4:4 Bb4:4 Eb5:4 D5:4', 'C#5:12 A4:4'] },
    C: { bars: 8, chords: CC, harm: true, bass: 'RRoRRRoRRRoRRRoo', drums: rep(DR.C, 7, DR.C8), mix: { lead: 1.1, harm: 1.2, drums: 1.1, bass: 0.5 }, tracks: stabs(CC, 'X-----X---------', 'brass', 57),
      lead: ['F5:6 E5:2 D5:4 A4:4', 'E5:6 D5:2 C5:4 G4:4', 'D5:6 C5:2 Bb4:4 F4:2 G4:2', 'A4:4 C#5:4 E5:8', 'G5:6 F5:2 D5:4 Bb4:4', 'F5:6 E5:2 D5:8', 'Eb5:4 D5:4 Bb4:4 G4:4', 'A4:4 Bb4:2 A4:2 C#5:4 E5:4'] },
  } },
  boss: { bpm: 144, gain: 0.95, segs: {
    bIntro: { bars: 2, chords: ['Em', 'Em'], harm: true, leadPatch: 'brass', drums: [DR.bi1, DR.bi2], tracks: guitars(['E3:6 r:2 F3:4 E3:4', 'Bb3:4 A3:4 G3:4 F3:4']), lead: ['E4:8 F4:4 E4:4', 'Bb4:4 A4:4 G4:4 F4:4'] },
    bA: { bars: 8, chords: Array(8).fill('Em'), leadPatch: 'brass', drums: rep(DR.bA, 7, DR.bA8), mix: { riff: 1.15 }, tracks: guitars(bR),
      lead: [R16, R16, 'r:4 B4:4 Bb4:8', R16, 'E5:8 F5:4 E5:4', 'D5:4 Bb4:4 B4:8', 'G4:8 Gb4:8', 'F#4:4 A4:4 C5:4 D#5:4'] },
    bA2: { bars: 8, chords: ['Em', 'Em', 'Em', 'Em', 'Em', 'Em', 'C', 'B'], harm: true, leadPatch: 'brass', drums: rep(DR.bA, 7, DR.bA8), mix: { riff: 1.15 }, tracks: guitars(bR),
      lead: ['r:4 E4:4 G4:4 Bb4:4', 'B4:8 A4:4 F4:4', 'r:4 E4:4 G4:4 Bb4:4', 'B4:4 A4:4 G4:8', 'E5:8 F5:4 E5:4', 'D5:4 Bb4:4 B4:8', 'C5:8 Gb4:8', 'F#4:4 A4:4 C5:4 D#5:4'] },
    bB: { bars: 8, chords: ['Em', 'Em', 'Em', 'Em', 'C', 'D', 'F', 'B'], harm: true, leadPatch: 'brass', drums: rep(DR.bB, 7, DR.bB8), mix: { harm: 0.9, riff: 1.1 },
      tracks: guitars([eR1, eR2, eR1, eR2, chug('C3', 'G3', 'E3'), chug('D3', 'A3', 'F#3'), chug('F3', 'C4', 'A3'), 'B2:4 B2:1 B2:1 B2:2 C3:4 B2:4']),
      lead: ['E4:6 F4:2 E4:4 B4:4', 'Bb4:6 A4:2 F4:4 E4:4', 'E4:6 F4:2 G4:4 B4:4', 'D5:6 Bb4:2 B4:8', 'C5:6 B4:2 G4:4 E4:4', 'D5:6 C5:2 A4:4 F#4:4', 'F5:6 E5:2 C5:4 A4:4', 'B4:4 C5:4 D#5:4 F#5:4'] },
    bC: { bars: 8, chords: ['Em', 'Em', 'F', 'Em', 'Em', 'Gm', 'C', 'B'], harm: true, mix: { lead: 1.05, riff: 1.1, drums: 1.1 }, drums: [DR.bC1, ...rep(DR.bC, 6, DR.bC8)],
      tracks: guitars([gal('E3', 'E3', 'F3', 'E3'), gal('E3', 'E3', 'Bb3', 'A3'), gal('F3'), gal('E3', 'E3', 'G3', 'F3'), gal('E3', 'E3', 'F3', 'E3'), gal('G3'), gal('C3', 'C3', 'Db3', 'C3'), gal('B2', 'C3', 'D3', 'D#3')], 0.7),
      lead: ['E5:4 F5:2 E5:2 B4:4 Bb4:4', 'B4:8 E5:4 G5:4', 'F5:6 E5:2 C5:4 A4:4', 'B4:12 r:4', 'E5:4 F5:2 E5:2 B4:4 E5:4', 'G5:6 F5:2 D5:4 Bb4:4', 'C5:4 E5:4 G5:4 Gb5:4', 'F#5:4 D#5:4 A4:4 B4:4'] },
  } },
};
// 密林の河川: イ短調（ドリア、長6度の明るさを残す）、148 BPM。太鼓の組み立てが主役で、木琴の刻みと金管の旋律が乗る
const JD = {
  in1: { kick: 'X.....X...X.....', ltom: 'X..X..X.X..X..X.', log: 'x.x.x.x.x.x.x.x.' },
  in2: { kick: 'X.......X.......', ltom: 'X.X.X.X.XX.XX.XX', log: 'X...X...X...X...' },
  A: { kick: 'X...X...X...X...', ltom: '...X..X....X..X.', log: 'x.xxx.x.x.xxx.x.' },
  A4: { kick: 'X...X...X...X...', ltom: '...X..X.X.XX.XXX', log: 'x.xxx.x.x.......' },
  A8: { kick: 'X...X...X.......', snare: '............X.XX', ltom: '..X..X.XX.X.....', log: 'x.xxx.x.........' },
  B: { kick: 'X.........X.....', ltom: '......X.......X.', log: 'x..x..x.x..x..x.' },
  B8: { kick: 'X.........X.....', ltom: '......X.X.X.XXXX', log: 'x..x..x.........' },
  C: { kick: 'X..XX.X.X..XX.X.', snare: '....X.......X...', ohat: '..x...x...x...x.', hat: 'x...x...x...x...', ltom: '.......X......X.' },
  C8: { kick: 'X..XX.X.X.......', snare: '....X...........', ltom: '........X.XXXXXX', hat: 'x...x...........' },
  fill: { kick: 'X...............', ltom: '4.4.5.5.66778899', riser: 'X...............' },
  pre: { kick: 'X...X...X...X...', ltom: '..X..X....X..XX.', log: 'x.x.x.x.x.x.x.x.' },
};
const jA = ['Am', 'Am', 'G', 'D', 'Am', 'Am', 'F', 'G'], jB = ['F', 'G', 'Am', 'Am', 'F', 'G', 'D', 'E'], jC = ['Am', 'G', 'F', 'G', 'Am', 'G', 'D', 'E'];
SONGS.jungle = { bpm: 148, gain: 0.82, segs: {
  intro: { bars: 2, chords: ['Am', 'G'], harm: true, leadPatch: 'brass', bass: 'R..R..R.R..R..R.', mix: { bass: 0.5 }, drums: [JD.in1, JD.in2], tracks: stabs(['Am', 'G'], 'X..X..X.X..X..X.', 'mar', 57), lead: ['A4:6 C5:2 E5:8', 'D5:4 B4:4 G4:4 B4:4'] },
  A: { bars: 8, chords: jA, harm: true, leadPatch: 'brass', bass: 'R..R..o.R..R.oR.', mix: { bass: 0.52, harm: 0.8 }, drums: [JD.A, JD.A, JD.A, JD.A4, JD.A, JD.A, JD.A, JD.A8], tracks: stabs(jA, 'X.XX.X.XX.XX.X.X', 'mar', 64),
    lead: ['A4:3 C5:3 E5:4 D5:2 C5:4', 'D5:3 E5:3 A4:10', 'B4:3 D5:3 G5:4 F#5:2 D5:4', 'F#5:6 E5:2 D5:8', 'A4:3 C5:3 E5:4 F#5:2 E5:4', 'G5:3 E5:3 C5:6 D5:2 E5:2', 'F5:6 E5:2 C5:4 A4:4', 'B4:3 D5:3 G5:4 E5:2 D5:4'] },
  A2: { bars: 8, chords: jA, harm: true, bass: 'R..R..o.R..R.oR.', mix: { bass: 0.52, harm: 0.8, lead: 0.95 }, drums: [JD.A, JD.A, JD.A, JD.A4, JD.A, JD.A, JD.A, JD.A8], tracks: stabs(jA, 'X.XX.X.XX.XX.X.X', 'mar', 64),
    lead: ['A4:3 C5:3 E5:4 D5:2 C5:4', 'D5:3 E5:3 A4:10', 'B4:3 D5:3 G5:4 F#5:2 D5:4', 'F#5:6 E5:2 D5:8', 'E5:3 G5:3 A5:4 G5:2 E5:4', 'D5:3 E5:3 C5:4 A4:6', 'C5:3 F5:3 A5:4 G5:2 F5:4', 'E5:4 D5:4 B4:8'] },
  B: { bars: 8, chords: jB, harm: true, leadPatch: 'brass', bass: 'R.......R.....o.', mix: { bass: 0.5, lead: 0.85, harm: 0.7, drums: 0.85 }, drums: rep(JD.B, 7, JD.B8), tracks: stabs(jB, 'X..X..X...X..X..', 'mar', 64),
    lead: ['A4:8 C5:8', 'B4:6 A4:2 G4:8', 'C5:6 B4:2 A4:8', 'E4:12 A4:4', 'C5:8 F5:8', 'D5:6 C5:2 B4:8', 'A4:4 D5:4 F#5:8', 'G#4:8 B4:4 E5:4'] },
  C: { bars: 8, chords: jC, harm: true, bass: 'RRoRRRoRRRoRRoRo', mix: { bass: 0.5, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(JD.C, 7, JD.C8), tracks: stabs(jC, 'X--X--X.X--X--X.', 'brass', 57),
    lead: ['E5:3 A5:3 G5:2 E5:4 C5:4', 'D5:3 G5:3 F#5:2 D5:4 B4:4', 'C5:3 F5:3 E5:2 C5:4 A4:4', 'B4:4 D5:4 G5:8', 'A5:6 G5:2 E5:4 C5:4', 'B4:3 D5:3 G5:2 B5:4 G5:4', 'F#5:6 A5:2 D5:4 F#5:4', 'E5:4 G#5:4 B5:4 E5:4'] },
} };
{
  const b = 'R..R..o.R..R..o.';
  addLinks('jungle', [{ c: 'F', l: 'A4:2 C5:2 F5:2 C5:2 A4:2 C5:2 F5:2 A5:2', b, d: JD.pre }, { c: 'G', l: 'B4:2 D5:2 G5:2 D5:2 B4:2 D5:2 G5:2 B5:2', b, d: JD.pre }, { c: 'D E', l: 'A4:4 F#5:4 G#4:4 E5:4', b, d: JD.A4 }, { c: 'E', l: 'E5:12 r:4', b: 'R---------------', d: JD.fill }],
    [{ c: 'Am', l: 'E5:4 C5:4 A4:4 E4:4', b, d: JD.B }, { c: 'G', l: 'D5:4 B4:4 G4:4 D4:4', b, d: JD.B }, { c: 'Am', l: 'C5:4 A4:4 E4:4 C4:4', b, d: JD.B }, { c: 'C', l: 'G4:4 E4:4 C4:4 G3:4', b, d: JD.B8 }],
    [{ c: 'F', l: 'F4:2 A4:2 C5:2 A4:2 F4:2 A4:2 C5:2 F5:2', b, d: JD.A }, { c: 'G', l: 'G4:2 B4:2 D5:2 B4:2 G4:2 B4:2 D5:2 G5:2', b, d: JD.A }, { c: 'D', l: 'F#4:4 A4:4 D5:4 F#5:4', b, d: JD.A }, { c: 'E', l: 'G#4:4 B4:4 E5:4 D5:4', b, d: JD.A8 }],
    { harm: true, mix: { bass: 0.5 } });
}
// 夜の工業都市: 嬰ヘ短調、156 BPM。金床と 16 分の機械的な分散和音の上を、半音で詰める歪みリードの旋律が走る
const YD = {
  in1: { kick: 'X...X...X...X...', anvil: '..X...X...X...X.', hat: 'x.x.x.x.x.x.x.x.' },
  in2: { kick: 'X...X...X.X.X.X.', snare: '........X..X.XXX', anvil: 'X...X...........' },
  A: { kick: 'X...X..X..X.X...', snare: '....X.......X...', anvil: '..X.......X..X..', hat: 'x.x.x.x.x.x.x.x.' },
  A8: { kick: 'X...X..X..X.....', snare: '....X.......X.XX', ltom: '........X.X.....', anvil: '..X...X.........', hat: 'x.x.x.x.........' },
  B: { kick: 'X.......X.......', anvil: '....X.......X..X', hat: '..x...x...x...x.' },
  B8: { kick: 'X.......X.......', anvil: '....X...X.X.XXXX', snare: '............X.X.' },
  C: { kick: 'X..X..X.X..X..X.', snare: '....X.......X...', anvil: 'X.......X.......', ohat: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' },
  C8: { kick: 'X..X..X.X.......', snare: '....X...X.XXXXXX', anvil: 'X...X...X.......' },
  pre: { kick: 'X...X...X...X...', snare: '....X...X...X.X.', anvil: 'X.X.X.X.X.X.X.X.' },
  fill: { kick: 'X...............', snare: '4.4.5.5.66778899', riser: 'X...............' },
};
const yA = ['F#m', 'F#m', 'D', 'E', 'F#m', 'F#m', 'G', 'C#'], yB = ['D', 'E', 'F#m', 'C#', 'D', 'E', 'G', 'C#'], yC = ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'G', 'C#'];
SONGS.city = { bpm: 156, gain: 0.8, pk: 2.4333027601242065, segs: {
  intro: { bars: 2, chords: ['F#m', 'G'], harm: true, bass: 'R.R.R.R.R.R.R.R.', mix: { bass: 0.5 }, drums: [YD.in1, YD.in2], tracks: stabs(['F#m', 'G'], 'X..X..X...X.X...', 'brass', 54), lead: ['F#4:4 C#5:4 C5:4 C#5:4', 'D5:4 C#5:2 B4:2 G4:4 B4:4'] },
  A: { bars: 8, chords: yA, bass: 'R.RRR.RRR.RRR.RR', mix: { bass: 0.5, arp: 0.9, lead: 0.95 }, drums: rep(YD.A, 7, YD.A8), arp: '1-5-8-5-1-5-8-5-',
    lead: ['F#4:2 A4:2 C#5:6 B4:2 A4:4', 'C#5:2 B4:2 A4:4 F#4:8', 'A4:4 D5:4 F#5:4 E5:2 D5:2', 'E5:6 D5:2 B4:8', 'F#4:2 A4:2 C#5:6 D5:2 C#5:4', 'F#5:6 E5:2 C#5:8', 'B4:4 D5:4 G5:4 F#5:2 D5:2', 'C#5:8 F5:4 G#5:4'] },
  A2: { bars: 8, chords: yA, harm: true, leadPatch: 'brass', bass: 'R.RRR.RRR.RRR.RR', mix: { bass: 0.5, harm: 0.8 }, drums: rep(YD.A, 7, YD.A8), tracks: stabs(yA, 'X..X..X...X.X...', 'pluck', 61),
    lead: ['C#5:6 A4:2 F#4:8', 'A4:4 C#5:4 B4:8', 'D5:6 F#5:2 A5:4 F#5:4', 'E5:4 B4:4 G#4:8', 'C#5:6 A4:2 F#5:8', 'E5:4 C#5:4 A4:8', 'D5:4 G5:4 F#5:4 D5:4', 'C#5:4 F5:4 G#5:8'] },
  B: { bars: 8, chords: yB, harm: true, leadPatch: 'brass', bass: 'R---..o.R---..o.', mix: { bass: 0.5, lead: 0.85, harm: 0.75, drums: 0.8, arp: 0.6 }, drums: rep(YD.B, 7, YD.B8), arp: '1---5---8---5---',
    lead: ['F#4:8 A4:8', 'G#4:6 B4:2 E5:8', 'C#5:8 A4:8', 'G#4:12 C#5:4', 'D5:8 F#5:8', 'E5:6 D5:2 B4:8', 'D5:4 B4:4 G4:8', 'G#4:4 C#5:4 F5:8'] },
  C: { bars: 8, chords: yC, harm: true, bass: 'RRoRRRoRRRoRRRoR', mix: { bass: 0.5, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(YD.C, 7, YD.C8), tracks: stabs(yC, 'X-----X-----X---', 'brass', 54),
    lead: ['C#5:4 F#5:4 A5:6 G#5:2', 'F#5:6 E5:2 D5:4 A4:4', 'C#5:4 E5:4 A5:6 E5:2', 'G#5:6 F#5:2 E5:4 B4:4', 'A5:4 G#5:2 F#5:2 C#5:8', 'D5:4 F#5:4 A5:8', 'G5:6 F#5:2 D5:4 B4:4', 'C#5:4 F5:4 G#5:4 B5:4'] },
} };
{
  const b = 'R.RRR.RRR.RRR.RR';
  addLinks('city', [{ c: 'D', l: 'F#4:2 A4:2 D5:2 A4:2 F#4:2 A4:2 D5:2 F#5:2', b, d: YD.pre }, { c: 'E', l: 'G#4:2 B4:2 E5:2 B4:2 G#4:2 B4:2 E5:2 G#5:2', b, d: YD.pre }, { c: 'G C#', l: 'D5:4 G5:4 F5:4 G#5:4', b, d: YD.A8 }, { c: 'C#', l: 'C#5:12 r:4', b: 'R---------------', d: YD.fill }],
    [{ c: 'A', l: 'E5:4 C#5:4 A4:4 E4:4', b: 'R.......R.......', d: YD.B }, { c: 'E', l: 'B4:4 G#4:4 E4:4 B3:4', b: 'R.......R.......', d: YD.B }, { c: 'Bm', l: 'D5:4 B4:4 F#4:4 D4:4', b: 'R.......R.......', d: YD.B }, { c: 'A', l: 'C#5:4 A4:4 E4:4 A3:4', b: 'R.......R-------', d: YD.B8 }],
    [{ c: 'D', l: 'D4:2 F#4:2 A4:2 D5:2 F#4:2 A4:2 D5:2 F#5:2', b, d: YD.A }, { c: 'E', l: 'E4:2 G#4:2 B4:2 E5:2 G#4:2 B4:2 E5:2 G#5:2', b, d: YD.A }, { c: 'Bm', l: 'B4:4 D5:4 F#5:4 D5:4', b, d: YD.A }, { c: 'C#', l: 'C#5:4 F5:4 G#5:4 B5:4', b, d: YD.A8 }],
    { harm: true, mix: { bass: 0.5 } });
}
// 凍土: ハ短調、162 BPM。鐘のような刻みが冷たく鳴り続け、広い音程で跳ぶ金管の旋律が渡る
const ND = {
  in1: { kick: 'X.......X.......', hat: 'x.x.x.x.x.x.x.x.', snare: '............X...' },
  in2: { kick: 'X.......X...X...', snare: '....X...X.X.XXXX', hat: 'x.x.............' },
  A: { kick: 'X.....X.X.....X.', snare: '....X.......X...', hat: 'x.xxx.xxx.xxx.xx' },
  A8: { kick: 'X.....X.X.......', snare: '....X.....X.XXXX', hat: 'x.xxx.xxx.......' },
  B: { kick: 'X...............', snare: '........X.......', hat: '..x...x...x...x.' },
  B8: { kick: 'X.......X.......', snare: '........X.X.XXXX', ltom: '....X.X.........' },
  C: { kick: 'X..X..X...X.X...', snare: '....X.......X...', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' },
  C8: { kick: 'X..X..X.X.......', snare: '....X...XXX.XXXX', hat: 'x...x...........' },
  pre: { kick: 'X.X.X.X.X.X.X.X.', snare: '....X.......X.X.', hat: 'x.x.x.x.x.x.x.x.' },
  fill: { kick: 'X...............', snare: '4.4.5.5.66778899', riser: 'X...............' },
};
const nA = ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Gm', 'Ab', 'G'], nB = ['Ab', 'Eb', 'Bb', 'Cm', 'Fm', 'Cm', 'Ab', 'G'], nC = ['Cm', 'Eb', 'Bb', 'Fm', 'Cm', 'Ab', 'Fm', 'G'];
SONGS.snow = { bpm: 162, gain: 0.8, pk: 2.680977940559387, segs: {
  intro: { bars: 2, chords: ['Cm', 'G'], harm: true, leadPatch: 'brass', bass: 'R-------R-------', mix: { bass: 0.5, arp: 1.1 }, drums: [ND.in1, ND.in2], arp: '1358T8531358T853', lead: ['G4:8 C5:8', 'B4:4 D5:4 G5:8'] },
  A: { bars: 8, chords: nA, harm: true, leadPatch: 'brass', bass: 'R..R..R.R..R..R.', mix: { bass: 0.5, arp: 0.95, harm: 0.7 }, drums: rep(ND.A, 7, ND.A8), arp: '1-5-8-5-3-5-8-5-',
    lead: ['C5:6 G4:2 C5:4 D5:4', 'Eb5:8 D5:4 C5:4', 'C5:6 Ab4:2 Eb5:8', 'D5:6 F5:2 Bb4:8', 'C5:6 G4:2 C5:4 Eb5:4', 'D5:6 Bb4:2 G4:8', 'Ab4:4 C5:4 Eb5:4 F5:4', 'G5:8 D5:4 B4:4'] },
  A2: { bars: 8, chords: nA, harm: true, bass: 'R..R..R.R..R..R.', mix: { bass: 0.5, harm: 0.75, lead: 0.95 }, drums: rep(ND.A, 7, ND.A8), tracks: stabs(nA, 'X.X...X.X.X...X.', 'mar', 64),
    lead: ['G5:6 Eb5:2 C5:8', 'Eb5:4 D5:2 C5:2 G4:8', 'Ab4:4 C5:4 Eb5:6 C5:2', 'D5:4 F5:4 Bb5:8', 'G5:6 Eb5:2 C5:4 G5:4', 'F5:4 D5:4 Bb4:8', 'C5:4 Eb5:4 Ab5:6 G5:2', 'G5:4 F5:4 D5:4 B4:4'] },
  B: { bars: 8, chords: nB, harm: true, leadPatch: 'brass', bass: 'R---------------', mix: { bass: 0.45, lead: 0.8, harm: 0.8, drums: 0.75, arp: 0.8 }, drums: rep(ND.B, 7, ND.B8), arp: '1---5---8---T---',
    lead: ['C5:12 Eb5:4', 'Bb4:8 G4:8', 'F5:12 D5:4', 'Eb5:8 C5:8', 'Ab4:8 C5:8', 'G4:12 C5:4', 'Eb5:8 C5:8', 'D5:8 B4:8'] },
  C: { bars: 8, chords: nC, harm: true, bass: 'RRoRRRoRRRoRRRoo', mix: { bass: 0.5, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(ND.C, 7, ND.C8), tracks: stabs(nC, 'X---X---X-X-X---', 'mar', 64),
    lead: ['G5:4 C6:6 Bb5:2 G5:4', 'Bb5:6 G5:2 Eb5:8', 'F5:4 Bb5:6 Ab5:2 F5:4', 'Ab5:6 G5:2 F5:8', 'G5:4 C6:6 D6:2 C6:4', 'Ab5:6 Eb5:2 C5:4 Eb5:4', 'F5:4 Ab5:4 C6:8', 'B5:4 G5:4 D5:4 G5:4'] },
} };
{
  const b = 'R..R..R.R..R..R.';
  addLinks('snow', [{ c: 'Ab', l: 'C5:2 Eb5:2 Ab5:2 Eb5:2 C5:2 Eb5:2 Ab5:2 C6:2', b, d: ND.pre }, { c: 'Bb', l: 'D5:2 F5:2 Bb5:2 F5:2 D5:2 F5:2 Bb5:2 D6:2', b, d: ND.pre }, { c: 'Fm G', l: 'C5:4 F5:4 B4:4 D5:4', b, d: ND.A8 }, { c: 'G', l: 'G5:12 r:4', b: 'R---------------', d: ND.fill }],
    [{ c: 'Eb', l: 'G5:4 Eb5:4 Bb4:4 G4:4', b: 'R-------R-------', d: ND.B }, { c: 'Bb', l: 'F5:4 D5:4 Bb4:4 F4:4', b: 'R-------R-------', d: ND.B }, { c: 'Fm', l: 'C5:4 Ab4:4 F4:4 C4:4', b: 'R-------R-------', d: ND.B }, { c: 'Eb', l: 'Bb4:4 G4:4 Eb4:4 Bb3:4', b: 'R-------R-------', d: ND.B8 }],
    [{ c: 'Ab', l: 'Ab4:2 C5:2 Eb5:2 Ab5:2 C5:2 Eb5:2 Ab5:2 C6:2', b, d: ND.A }, { c: 'Bb', l: 'Bb4:2 D5:2 F5:2 Bb5:2 D5:2 F5:2 Bb5:2 D6:2', b, d: ND.A }, { c: 'Fm', l: 'F5:4 Ab5:4 C6:4 Ab5:4', b, d: ND.A }, { c: 'G', l: 'G5:4 B5:4 D6:4 B5:4', b, d: ND.A8 }],
    { harm: true, mix: { bass: 0.5 } });
}
// 砂漠の採掘基地: イ短調を E のフリジアン（長三度）で閉じる、152 BPM。手打ち太鼓風の刻みの上を、増二度（F と G#）を踏む旋律が走る
const DD = {
  in1: { kick: 'X.....X.X.......', ltom: '...X......X..X..', hat: 'x.x.x.x.x.x.x.x.' },
  in2: { kick: 'X.....X.X.......', ltom: '...X......X.X.X.', snare: '............X.XX', hat: 'x.x.x.x.........' },
  A: { kick: 'X.....X.X.....X.', snare: '....X.......X...', ltom: '...X......X.....', hat: 'x.xxx.x.x.xxx.x.' },
  A8: { kick: 'X.....X.X.......', snare: '....X.....X.XXXX', ltom: '...X...X........', hat: 'x.xxx.x.........' },
  B: { kick: 'X.......X.......', ltom: '...X..X....X..X.', hat: '..x...x...x...x.' },
  B8: { kick: 'X.......X.......', ltom: '...X..X.X.X.X.X.', snare: '............X.XX' },
  C: { kick: 'X..X..X.X..X..X.', snare: '....X.......X..X', ltom: '......X.......X.', ohat: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' },
  C8: { kick: 'X..X..X.X.......', snare: '....X...XXX.XXXX', ltom: '......X.........' },
  pre: { kick: 'X...X...X...X...', snare: '....X...X...X.X.', ltom: '..X...X...X...X.' },
  fill: { kick: 'X...............', snare: '4.4.5.5.66778899', riser: 'X...............' },
};
const dA = ['Am', 'Am', 'F', 'E', 'Am', 'Dm', 'F', 'E'], dB = ['Dm', 'Am', 'F', 'E', 'Dm', 'F', 'E', 'E'], dC = ['Am', 'G', 'F', 'E', 'Am', 'Dm', 'F', 'E'];
SONGS.desert = { bpm: 152, gain: 0.8, segs: {
  intro: { bars: 2, chords: ['E', 'F'], harm: true, leadPatch: 'brass', bass: 'R..R..R.R..R..R.', mix: { bass: 0.5 }, drums: [DD.in1, DD.in2], tracks: stabs(['E', 'F'], 'X..X..X.X..X..X.', 'mar', 61), lead: ['E4:4 F4:2 G#4:2 A4:2 B4:6', 'C5:4 B4:2 A4:2 G#4:2 F4:2 E4:4'] },
  A: { bars: 8, chords: dA, bass: 'R..R..RRR..R..R.', mix: { bass: 0.5, arp: 0.8, lead: 0.95 }, drums: rep(DD.A, 7, DD.A8), arp: '1--5--8-1--5--8-',
    lead: ['A4:3 B4:1 C5:4 B4:2 A4:2 E4:4', 'A4:2 C5:2 E5:6 D5:2 C5:4', 'C5:2 B4:2 A4:4 F4:4 A4:4', 'G#4:6 F4:2 E4:8', 'A4:3 B4:1 C5:4 D5:2 C5:2 A4:4', 'F5:6 E5:2 D5:4 A4:4', 'C5:2 D5:2 C5:2 B4:2 A4:4 F4:4', 'E4:4 G#4:4 B4:4 D5:4'] },
  A2: { bars: 8, chords: dA, harm: true, leadPatch: 'brass', bass: 'R..R..RRR..R..R.', mix: { bass: 0.5, harm: 0.75 }, drums: rep(DD.A, 7, DD.A8), tracks: stabs(dA, 'X..X..X.X..X..X.', 'mar', 61),
    lead: ['E5:6 D5:2 C5:4 A4:4', 'C5:4 E5:4 A5:8', 'A5:4 F5:4 C5:4 F5:4', 'E5:2 F5:2 E5:2 D5:2 B4:8', 'E5:6 D5:2 C5:4 E5:4', 'D5:4 F5:4 A5:8', 'A5:2 G5:2 F5:4 C5:4 A4:4', 'B4:4 G#4:4 E5:8'] },
  B: { bars: 8, chords: dB, harm: true, leadPatch: 'brass', bass: 'R-----R-R-----R-', mix: { bass: 0.45, lead: 0.72, harm: 0.6, drums: 0.75, arp: 0.5 }, drums: rep(DD.B, 7, DD.B8), arp: '1---5---8---5---',
    lead: ['A4:8 F4:4 D4:4', 'E4:8 A4:8', 'C5:6 B4:2 A4:8', 'G#4:12 E4:4', 'A4:8 D5:4 F5:4', 'E5:4 C5:4 A4:8', 'G#4:4 A4:2 B4:2 D5:8', 'C5:2 B4:2 A4:4 G#4:8'] },
  C: { bars: 8, chords: dC, harm: true, bass: 'RRoRRRoRRRoRRRoR', mix: { bass: 0.5, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(DD.C, 7, DD.C8), tracks: stabs(dC, 'X-----X-X--X----', 'brass', 57),
    lead: ['E5:3 A5:3 G5:2 E5:4 C5:4', 'D5:6 G5:2 B5:4 G5:4', 'A5:3 G5:3 F5:2 C5:8', 'E5:2 F5:2 G#5:4 B5:8', 'A5:6 E5:2 C5:4 E5:4', 'F5:4 A5:4 D5:8', 'C5:4 F5:4 A5:4 F5:4', 'G#5:2 A5:2 G#5:2 F5:2 E5:8'] },
} };
{
  const b = 'R..R..RRR..R..R.';
  addLinks('desert', [{ c: 'F', l: 'A4:2 C5:2 F5:2 C5:2 A4:2 C5:2 F5:2 A5:2', b, d: DD.pre }, { c: 'G', l: 'B4:2 D5:2 G5:2 D5:2 B4:2 D5:2 G5:2 B5:2', b, d: DD.pre }, { c: 'F E', l: 'A4:4 F5:4 G#4:4 E5:4', b, d: DD.A8 }, { c: 'E', l: 'E5:12 r:4', b: 'R---------------', d: DD.fill }],
    [{ c: 'C', l: 'G5:4 E5:4 C5:4 G4:4', b: 'R-------R-------', d: DD.B }, { c: 'G', l: 'D5:4 B4:4 G4:4 D4:4', b: 'R-------R-------', d: DD.B }, { c: 'F', l: 'C5:4 A4:4 F4:4 C4:4', b: 'R-------R-------', d: DD.B }, { c: 'A', l: 'C#5:4 A4:4 E4:4 A3:4', b: 'R-------R-------', d: DD.B8 }],
    [{ c: 'Dm', l: 'D4:2 F4:2 A4:2 D5:2 F4:2 A4:2 D5:2 F5:2', b, d: DD.A }, { c: 'F', l: 'F4:2 A4:2 C5:2 F5:2 A4:2 C5:2 F5:2 A5:2', b, d: DD.A }, { c: 'Dm', l: 'D5:4 F5:4 A5:4 F5:4', b, d: DD.A }, { c: 'E', l: 'G#4:4 B4:4 E5:4 D5:4', b, d: DD.A8 }],
    { harm: true, mix: { bass: 0.5 } });
}
// 港と艦隊: ロ短調、164 BPM。重い低音と小太鼓の行進の上を、低い金管が進む（初版のト長調は明るすぎて合わなかった）
const HD = {
  in1: { kick: 'X..X....X..X....', snare: '..XX..X...XX..X.', ltom: '........X.......' },
  in2: { kick: 'X..X....X.......', snare: '..XX..X.X.X.XXXX', ltom: 'X.......X.......' },
  A: { kick: 'X..X..X.X..X....', snare: '....X..X....X.XX', ltom: '..........X.....', hat: 'x...x...x...x...' },
  A8: { kick: 'X..X..X.X.......', snare: '....X..XX.X.XXXX', ltom: '..........X.X...' },
  B: { kick: 'X.......X.......', snare: '............X.XX', ltom: 'X.....X...X.....' },
  B8: { kick: 'X.......X.......', snare: '........X.X.XXXX', ltom: 'X...X...........' },
  C: { kick: 'X.XX..X.X.XX..X.', snare: '....X.......X..X', ohat: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' },
  C8: { kick: 'X.XX..X.X.......', snare: '....X..XXXX.XXXX', hat: 'x.x.x...........' },
  pre: { kick: 'X...X...X...X...', snare: 'X.X.X.X.X.X.XXXX', ltom: 'X.......X.......' },
  fill: { kick: 'X...............', snare: '4.4.5.5.66778899', riser: 'X...............' },
};
const hA = ['Bm', 'Bm', 'G', 'A', 'Bm', 'Em', 'G', 'F#'], hB = ['Em', 'Bm', 'G', 'F#', 'Em', 'G', 'C', 'F#'], hC = ['Bm', 'G', 'A', 'F#', 'Bm', 'Em', 'C', 'F#'];
SONGS.harbour = { bpm: 164, gain: 0.8, segs: {
  intro: { bars: 2, chords: ['Bm', 'C'], harm: true, leadPatch: 'brass', bass: 'R..R..R.R..R..R.', mix: { bass: 0.55 }, drums: [HD.in1, HD.in2], tracks: stabs(['Bm', 'C'], 'X..X....X..X....', 'brass', 50), lead: ['B3:6 D4:2 F#4:8', 'G4:4 E4:4 C4:8'] },
  A: { bars: 8, chords: hA, harm: true, leadPatch: 'brass', bass: 'R..R..R.R..R..R.', mix: { bass: 0.55, lead: 0.95, harm: 0.7 }, drums: rep(HD.A, 7, HD.A8), tracks: stabs(hA, 'X..X....X..X....', 'pluck', 54),
    lead: ['F#4:6 B4:2 D5:4 C#5:4', 'B4:8 F#4:8', 'G4:6 B4:2 D5:4 B4:4', 'C#5:4 A4:4 E4:8', 'F#4:6 B4:2 F#5:4 E5:4', 'D5:4 B4:4 G4:8', 'B4:4 D5:4 E5:4 D5:4', 'C#5:6 A#4:2 F#4:8'] },
  A2: { bars: 8, chords: hA, harm: true, bass: 'R..R..RRR..R..RR', mix: { bass: 0.55, harm: 0.75 }, drums: rep(HD.A, 7, HD.A8), tracks: stabs(hA, 'X..X..X.X..X..X.', 'pluck', 54),
    lead: ['B4:3 D5:3 F#5:2 E5:4 D5:4', 'C#5:4 B4:4 F#4:8', 'D5:3 G5:3 F#5:2 D5:8', 'E5:4 C#5:4 A4:8', 'B4:3 D5:3 F#5:2 B5:4 F#5:4', 'G5:6 E5:2 B4:8', 'D5:4 B4:4 G4:4 B4:4', 'A#4:4 C#5:4 F#5:8'] },
  B: { bars: 8, chords: hB, harm: true, leadPatch: 'brass', bass: 'R-----R-R-----R-', mix: { bass: 0.45, lead: 0.72, harm: 0.6, drums: 0.75, arp: 0.5 }, drums: rep(HD.B, 7, HD.B8), arp: '1---5---8---5---',
    lead: ['G4:8 E4:8', 'F#4:12 B4:4', 'D5:8 B4:8', 'A#4:12 F#4:4', 'B4:8 G4:8', 'D5:8 B4:8', 'E5:8 C5:8', 'C#5:8 A#4:8'] },
  C: { bars: 8, chords: hC, harm: true, bass: 'RRoRRRoRRRoRRRoR', mix: { bass: 0.55, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(HD.C, 7, HD.C8), tracks: stabs(hC, 'X--X--X-X--X--X-', 'brass', 50),
    lead: ['F#5:6 B5:2 A5:4 F#5:4', 'G5:6 F#5:2 D5:8', 'E5:4 A5:4 C#5:4 E5:4', 'F#5:6 E5:2 C#5:4 A#4:4', 'B4:3 D5:3 F#5:2 B5:8', 'G5:6 E5:2 B4:4 E5:4', 'G5:4 E5:4 C5:4 G5:4', 'F#5:4 A#5:4 C#6:4 A#5:4'] },
} };
{
  const b = 'R..R..R.R..R..R.';
  addLinks('harbour', [{ c: 'G', l: 'B4:2 D5:2 G5:2 D5:2 B4:2 D5:2 G5:2 B5:2', b, d: HD.pre }, { c: 'A', l: 'C#5:2 E5:2 A5:2 E5:2 C#5:2 E5:2 A5:2 C#6:2', b, d: HD.pre }, { c: 'C F#', l: 'E5:4 G5:4 A#4:4 C#5:4', b, d: HD.A8 }, { c: 'F#', l: 'F#5:12 r:4', b: 'R---------------', d: HD.fill }],
    [{ c: 'D', l: 'A5:4 F#5:4 D5:4 A4:4', b: 'R-------R-------', d: HD.B }, { c: 'A', l: 'E5:4 C#5:4 A4:4 E4:4', b: 'R-------R-------', d: HD.B }, { c: 'G', l: 'D5:4 B4:4 G4:4 D4:4', b: 'R-------R-------', d: HD.B }, { c: 'B', l: 'D#5:4 B4:4 F#4:4 D#4:4', b: 'R-------R-------', d: HD.B8 }],
    [{ c: 'Em', l: 'E4:2 G4:2 B4:2 E5:2 G4:2 B4:2 E5:2 G5:2', b, d: HD.A }, { c: 'G', l: 'G4:2 B4:2 D5:2 G5:2 B4:2 D5:2 G5:2 B5:2', b, d: HD.A }, { c: 'C', l: 'E5:4 G5:4 C5:4 E5:4', b, d: HD.A }, { c: 'F#', l: 'F#4:4 A#4:4 C#5:4 F#5:4', b, d: HD.A8 }],
    { harm: true, mix: { bass: 0.55 } });
}
// 空中艦隊（最終面）: 嬰ハ短調、172 BPM。休みなく走る低音と 16 分の分散和音の上を、長い音価の旋律が押し上がる
const FD = {
  in1: { kick: 'X...X...X...X...', hat: 'x.x.x.x.x.x.x.x.', snare: '............X...' },
  in2: { kick: 'X...X...X...X...', snare: '....X...X.X.XXXX', ohat: 'x.......x.......' },
  A: { kick: 'X..XX...X..XX...', snare: '....X.......X...', hat: 'xxx.xxx.xxx.xxx.' },
  A8: { kick: 'X..XX...X.......', snare: '....X...X.X.XXXX', hat: 'xxx.xxx.........' },
  B: { kick: 'X.......X.X.....', snare: '....X.......X...', hat: '..x...x...x...x.' },
  B8: { kick: 'X.......X.......', snare: '....X...X.XXXXXX' },
  C: { kick: 'X.X.X.X.X.X.X.X.', snare: '....X.......X..X', ohat: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' },
  C8: { kick: 'X.X.X.X.X.......', snare: '....X..XXXX.XXXX' },
  pre: { kick: 'X...X...X...X...', snare: '....X...X.X.X.XX', hat: 'xxxxxxxxxxxxxxxx' },
  fill: { kick: 'X...............', snare: '4.4.5.5.66778899', riser: 'X...............' },
};
const fA = ['C#m', 'A', 'B', 'G#', 'C#m', 'F#m', 'D', 'G#'], fB = ['F#m', 'C#m', 'A', 'G#', 'F#m', 'A', 'D', 'G#'], fC = ['C#m', 'A', 'F#m', 'G#', 'C#m', 'E', 'D', 'G#'];
SONGS.fleet = { bpm: 172, gain: 0.8, segs: {
  intro: { bars: 2, chords: ['C#m', 'D'], harm: true, leadPatch: 'brass', bass: 'RRRRRRRRRRRRRRRR', mix: { bass: 0.5 }, drums: [FD.in1, FD.in2], tracks: stabs(['C#m', 'D'], 'X-----X---X-----', 'brass', 54), lead: ['C#4:6 E4:2 G#4:8', 'A4:4 F#4:4 D4:8'] },
  A: { bars: 8, chords: fA, harm: true, bass: 'RRoRRRoRRRoRRRoR', mix: { bass: 0.5, arp: 0.8, lead: 0.95, harm: 0.7 }, drums: rep(FD.A, 7, FD.A8), arp: '1-5-8-5-3-5-8-5-',
    lead: ['G#4:6 C#5:2 E5:4 D#5:4', 'C#5:8 A4:8', 'B4:6 D#5:2 F#5:4 D#5:4', 'C5:8 G#4:8', 'G#4:6 C#5:2 G#5:4 F#5:4', 'A5:6 F#5:2 C#5:8', 'F#5:4 D5:4 A4:4 D5:4', 'C5:4 D#5:4 G#5:8'] },
  A2: { bars: 8, chords: fA, harm: true, leadPatch: 'brass', bass: 'RRoRRRoRRRoRRRoR', mix: { bass: 0.5, harm: 0.75 }, drums: rep(FD.A, 7, FD.A8), tracks: stabs(fA, 'X--X--X-X--X--X-', 'pluck', 61),
    lead: ['C#5:3 E5:3 G#5:2 F#5:4 E5:4', 'C#5:6 E5:2 A5:8', 'D#5:3 F#5:3 B5:2 F#5:4 D#5:4', 'C5:4 D#5:4 G#5:8', 'C#5:3 E5:3 G#5:2 C#6:8', 'A5:6 F#5:2 C#5:4 F#5:4', 'D5:4 F#5:4 A5:8', 'G#5:4 D#5:4 C5:4 G#4:4'] },
  B: { bars: 8, chords: fB, harm: true, leadPatch: 'brass', bass: 'R---R---R---R---', mix: { bass: 0.42, lead: 0.72, harm: 0.6, drums: 0.75, arp: 0.5 }, drums: rep(FD.B, 7, FD.B8), arp: '1---5---8---5---',
    lead: ['C#5:8 A4:8', 'G#4:12 E4:4', 'C#5:8 E5:8', 'D#5:8 C5:8', 'A4:8 C#5:8', 'E5:12 C#5:4', 'D5:8 F#5:8', 'D#5:8 C5:8'] },
  C: { bars: 8, chords: fC, harm: true, bass: 'RRoRRRoRRRoRRRoo', mix: { bass: 0.5, lead: 1.1, harm: 1.15, drums: 1.1 }, drums: rep(FD.C, 7, FD.C8), tracks: stabs(fC, 'X-----X-X-----X-', 'brass', 54),
    lead: ['G#5:6 C#6:2 B5:4 G#5:4', 'A5:6 E5:2 C#5:8', 'F#5:4 A5:4 C#6:4 A5:4', 'G#5:6 F#5:2 D#5:4 C5:4', 'C#6:6 B5:2 G#5:4 E5:4', 'B5:6 G#5:2 E5:8', 'A5:4 F#5:4 D5:4 F#5:4', 'G#5:4 C6:4 D#6:4 C6:4'] },
} };
{
  const b = 'RRoRRRoRRRoRRRoR';
  addLinks('fleet', [{ c: 'A', l: 'C#5:2 E5:2 A5:2 E5:2 C#5:2 E5:2 A5:2 C#6:2', b, d: FD.pre }, { c: 'B', l: 'D#5:2 F#5:2 B5:2 F#5:2 D#5:2 F#5:2 B5:2 D#6:2', b, d: FD.pre }, { c: 'D G#', l: 'F#5:4 A5:4 C5:4 D#5:4', b, d: FD.A8 }, { c: 'G#', l: 'G#5:12 r:4', b: 'R---------------', d: FD.fill }],
    [{ c: 'E', l: 'B5:4 G#5:4 E5:4 B4:4', b: 'R-------R-------', d: FD.B }, { c: 'B', l: 'F#5:4 D#5:4 B4:4 F#4:4', b: 'R-------R-------', d: FD.B }, { c: 'A', l: 'E5:4 C#5:4 A4:4 E4:4', b: 'R-------R-------', d: FD.B }, { c: 'C#', l: 'F5:4 C#5:4 G#4:4 F4:4', b: 'R-------R-------', d: FD.B8 }],
    [{ c: 'F#m', l: 'F#4:2 A4:2 C#5:2 F#5:2 A4:2 C#5:2 F#5:2 A5:2', b, d: FD.A }, { c: 'A', l: 'A4:2 C#5:2 E5:2 A5:2 C#5:2 E5:2 A5:2 C#6:2', b, d: FD.A }, { c: 'D', l: 'F#5:4 A5:4 D5:4 F#5:4', b, d: FD.A }, { c: 'G#', l: 'G#4:4 C5:4 D#5:4 G#5:4', b, d: FD.A8 }],
    { harm: true, mix: { bass: 0.5 } });
}
// 最終ボス（ボスの曲と同じ形の段の並び）: ニ短調、166 BPM。低音弦のリフを速く刻み、三度重ねの旋律が半音で迫る
{
  const r1 = 'D3:1 r:1 D3:1 D3:1 r:1 D3:1 F3:2 D3:1 D3:1 r:1 D3:1 Ab3:2 G3:2', r2 = 'D3:1 r:1 D3:1 D3:1 r:1 D3:1 F3:2 Eb3:4 D3:4', R0 = ['D3:4 D3:2 Eb3:2 D3:4 A3:4', 'D3:4 D3:2 F3:2 Eb3:4 D3:4', 'D3:4 D3:2 Eb3:2 D3:4 Ab3:4', 'F3:4 Eb3:4 D3:8', 'D3:4 D3:2 Eb3:2 D3:4 A3:4', 'D3:4 D3:2 F3:2 Eb3:4 D3:4', 'Bb2:4 Bb2:2 C3:2 Bb2:4 E3:4', 'A2:4 Bb2:4 C3:4 C#3:4'];
  SONGS.final = { bpm: 166, gain: 0.95, segs: {
    bIntro: { bars: 2, chords: ['Dm', 'Dm'], harm: true, leadPatch: 'brass', drums: [DR.bi1, DR.bi2], tracks: guitars(['D3:4 D3:4 Eb3:4 D3:4', 'Ab3:4 G3:4 F3:4 Eb3:4']), lead: ['D4:8 Eb4:4 D4:4', 'Ab4:4 G4:4 F4:4 Eb4:4'] },
    bA: { bars: 8, chords: ['Dm', 'Dm', 'Dm', 'Dm', 'Dm', 'Dm', 'Bb', 'A'], harm: true, leadPatch: 'brass', drums: rep(DR.bA, 7, DR.bA8), mix: { riff: 1.1, lead: 0.95 }, tracks: guitars(R0),
      lead: ['D4:6 F4:2 A4:8', 'Ab4:6 G4:2 F4:4 Eb4:4', 'D4:6 F4:2 D5:8', 'C5:4 Ab4:4 A4:8', 'D5:6 Eb5:2 D5:4 A4:4', 'C5:6 Ab4:2 A4:8', 'Bb4:4 D5:4 F5:4 E5:4', 'C#5:4 E5:4 A5:8'] },
    bA2: { bars: 8, chords: ['Dm', 'Dm', 'Gm', 'Dm', 'Dm', 'Eb', 'Bb', 'A'], harm: true, drums: rep(DR.bA, 7, DR.bA8), mix: { riff: 1.1 }, tracks: guitars(R0),
      lead: ['A4:3 D5:3 F5:2 E5:4 D5:4', 'C5:4 Ab4:4 A4:8', 'G4:3 Bb4:3 D5:2 G5:8', 'F5:4 D5:4 A4:8', 'A4:3 D5:3 F5:2 A5:8', 'G5:6 Eb5:2 Bb4:8', 'F5:4 D5:4 Bb4:4 D5:4', 'E5:4 C#5:4 A4:8'] },
    bB: { bars: 8, chords: ['Dm', 'Dm', 'Dm', 'Dm', 'Bb', 'C', 'Eb', 'A'], harm: true, leadPatch: 'brass', drums: rep(DR.bB, 7, DR.bB8), mix: { harm: 0.9, riff: 1.1 }, tracks: guitars([r1, r2, r1, r2, chug('Bb2', 'F3', 'D3'), chug('C3', 'G3', 'E3'), chug('Eb3', 'Bb3', 'G3'), 'A2:4 A2:1 A2:1 A2:2 Bb2:4 A2:4']),
      lead: ['D5:6 Eb5:2 D5:4 A4:4', 'Ab4:6 G4:2 Eb4:4 D4:4', 'D5:6 Eb5:2 F5:4 A5:4', 'C6:6 Ab5:2 A5:8', 'Bb5:6 A5:2 F5:4 D5:4', 'C6:6 Bb5:2 G5:4 E5:4', 'Eb5:6 D5:2 Bb4:4 G4:4', 'A4:4 Bb4:4 C#5:4 E5:4'] },
    bC: { bars: 8, chords: ['Dm', 'Dm', 'Eb', 'Dm', 'Dm', 'Gm', 'Bb', 'A'], harm: true, mix: { lead: 1.05, riff: 1.1, drums: 1.1 }, drums: [DR.bC1, ...rep(DR.bC, 6, DR.bC8)], tracks: guitars([gal('D3', 'D3', 'Eb3', 'D3'), gal('D3', 'D3', 'Ab3', 'G3'), gal('Eb3'), gal('D3', 'D3', 'F3', 'Eb3'), gal('D3', 'D3', 'Eb3', 'D3'), gal('G3'), gal('Bb2', 'Bb2', 'C3', 'Bb2'), gal('A2', 'Bb2', 'C3', 'C#3')], 0.7),
      lead: ['D5:4 F5:2 A5:2 D6:4 A5:4', 'Ab5:6 G5:2 F5:4 D5:4', 'Eb5:4 G5:4 Bb5:8', 'A5:6 F5:2 D5:8', 'D5:4 F5:2 A5:2 F5:4 D5:4', 'G5:6 Bb5:2 D6:4 Bb5:4', 'F5:4 D5:4 Bb4:4 D5:4', 'E5:4 C#5:4 E5:4 A5:4'] },
  } };
}
// 山場の前のフィル（溜め）: 1〜4小節。最後の1小節はスネアの連打とせり上がる雑音、その前は上がっていく分散和音の旋律とドラム。
// 前の段の句の切れ目から山場の始まりまでの小節数に合わせて長さを選ぶ（サビの頭が山場の始まりに来る）
{
  const FB = [
    { c: 'Bb', l: 'D4:2 F4:2 Bb4:2 F4:2 D4:2 F4:2 Bb4:2 D5:2', b: 'RRoRRRoRRRoRRRoR', d: DR.pre1 },
    { c: 'C', l: 'E4:2 G4:2 C5:2 G4:2 E4:2 G4:2 C5:2 E5:2', b: 'RRoRRRoRRRoRRRoR', d: DR.pre2 },
    { c: 'Gm A', l: 'D5:4 Bb4:4 C#5:4 E5:4', b: 'RRoRRRoRRRoRRRoo', d: DR.pre3 },
    { c: 'A', l: 'A4:12 r:4', b: 'R---------------', d: DR.fill },
  ];
  // 休み（B, Gm）へのつなぎ: 下りていく分散和音、軽いドラム、最後は Gm の属和音 D
  const FBB = [
    { c: 'Bb', l: 'D5:4 Bb4:4 F4:4 D4:4', b: 'R.R.R.o.R.R.R.o.', d: DR.B },
    { c: 'Cm', l: 'C5:4 G4:4 Eb4:4 C4:4', b: 'R.R.R.o.R.R.R.o.', d: DR.B },
    { c: 'Eb', l: 'Bb4:4 G4:4 Eb4:4 Bb3:4', b: 'R.R.R.o.R.R.R.o.', d: DR.B4 },
    { c: 'D', l: 'A4:4 F#4:4 D4:4 A3:4', b: 'R...R...R-------', d: DR.B8 },
  ];
  // 展開（A, Dm）へのつなぎ: 上がっていく分散和音、A の音型のドラム、最後は Dm の属和音 A
  const FBA = [
    { c: 'F', l: 'F3:2 A3:2 C4:2 F4:2 A3:2 C4:2 F4:2 A4:2', b: 'RRoRRRoRRRoRRoRR', d: DR.A },
    { c: 'Gm', l: 'G3:2 Bb3:2 D4:2 G4:2 Bb3:2 D4:2 G4:2 Bb4:2', b: 'RRoRRRoRRRoRRoRR', d: DR.A },
    { c: 'Bb', l: 'Bb3:2 D4:2 F4:2 Bb4:2 D4:2 F4:2 Bb4:2 D5:2', b: 'RRoRRRoRRRoRRoRR', d: DR.A },
    { c: 'A', l: 'C#4:4 E4:4 A4:4 C#5:4', b: 'RRoRRRoRRRoRRRoo', d: DR.A8 },
  ];
  addLinks('stage', FB, FBB, FBA, { harm: true, mix: { bass: 0.5 } });
}
// つなぎ（溜め・休みへ・展開へ）を 1〜4 小節ぶん作る: それぞれ4小節の並びの、後ろから n 小節を使う
function addLinks(song, FB, FBB, FBA, base) {
  for (const [pre, L] of [['fill', FB], ['fillB', FBB], ['fillA', FBA]]) for (let n = 1; n <= 4; n++) { const f = L.slice(4 - n);
    SONGS[song].segs[pre + n] = Object.assign({ bars: n, chords: f.map(x => x.c), lead: f.map(x => x.l), bass: f.map(x => x.b), drums: f.map(x => x.d), leadPatch: pre === 'fillB' ? 'brass' : 'lead' }, base); }
}
// つなぎの名前の頭: 移る先の段で決める（サビへは溜めのフィル、B へは下りるつなぎ、A へは上がるつなぎ）
const FILL_PRE = { C: 'fill', C2: 'fill', Cup: 'fill', B: 'fillB', B2: 'fillB', A: 'fillA', A2: 'fillA', A3: 'fillA' };
const breakLead = song => 4.5 * 240 / SONGS[song].bpm + 0.25, BREAK_LEAD = breakLead('stage'); // 曲の変わる区間のこの秒数前から「つなぎ」（4小節半＋少し。つなぎを置く句の切れ目を選べるように）
// 変化の段: 2回目の展開（A3）・休み（B2）・山場（C2）を、1回目と同じ段の繰り返しにしない。旋律は A と B のものを使い、音色と伴奏を変える。
// C2 はサビの前半に対旋律を足し、後半4小節は上へ開く別の旋律。山場3 は C のあと C2 を全音上げて締める（Cup）
const oct = (bars, n) => bars.map(x => x.replace(/([A-G][#b]?)(\d)/g, (m, a, d) => a + (+d + n))); // オクターブ移す
function vary(song, v) {
  const S = SONGS[song].segs;
  S.A3 = Object.assign({ bars: 8, chords: S.A.chords, lead: S.A.lead, free: true }, v.A3);
  S.B2 = Object.assign({ bars: 8, chords: S.B.chords, lead: S.B.lead, free: true }, v.B2);
  S.C2 = Object.assign({}, S.C, { free: true, drums: v.C2.drums, mix: Object.assign({}, S.C.mix, v.C2.mix), lead: [...S.C.lead.slice(0, 4), ...v.C2.lead], tracks: [...S.C.tracks, counter(v.C2.counter)] });
  S.Cup = Object.assign({}, S.C2, { tr: 2 });
}
const build4 = (a, b, last) => [a, a, a, a, b, b, b, last]; // 4小節は抜いたまま、後ろの4小節で戻す
// 農地: A3 は低い金管と歪みリード、分散和音と食いの太鼓。B2 は歪みリード1本と伸ばした低音
vary('stage', {
  A3: { harm: true, leadPatch: 'brass', harmPatch: 'lead', bass: 'R..R..R.R..R..R.', drums: rep(DR.A3, 7, DR.A38), mix: { lead: 1, harm: 0.65, bass: 0.42, arp: 0.9, drums: 0.9 }, arp: '1-5-8-5-3-5-8-5-' },
  B2: { bass: 'R-------------o-', drums: build4(DR.B2, DR.B2b, DR.B28), mix: { lead: 0.85, bass: 0.5, drums: 0.8 } },
  C2: { drums: rep(DR.C2, 7, DR.C8), lead: ['D5:4 G5:4 Bb5:4 A5:4', 'A5:6 F5:2 D5:8', 'G5:6 F5:2 Eb5:4 Bb4:4', 'C#5:4 E5:4 A5:8'],
    counter: ['r:4 A3:2 D4:2 F4:8', 'r:4 G3:2 C4:2 E4:8', 'r:4 F3:2 Bb3:2 D4:8', 'E4:4 C#4:4 A3:8', 'r:4 G3:2 Bb3:2 D4:8', 'r:8 F4:2 E4:2 D4:4', 'r:4 Bb3:2 Eb4:2 G4:8', 'E4:4 G4:4 C#4:8'] },
});
// 密林: A3 は旋律を1オクターブ下げ、高い撥弦が合いの手を入れる。B2 は太鼓と割れ太鼓だけの上の歪みリード
vary('jungle', {
  A3: { lead: oct(SONGS.jungle.segs.A.lead, -1), bass: 'R.....o.R.....o.', mix: { lead: 1.05, bass: 0.5, counter: 1.2 }, drums: rep({ kick: 'X...X...X...X...', ltom: '..X..X.X..X..X.X', log: 'x..x..x.x..x..x.' }, 7, JD.A8),
    tracks: [...stabs(jA, 'X..X..X.X..X..X.', 'mar', 64), { part: 'counter', patch: 'pluck', bars: ['r:12 E5:2 C5:2', 'r:8 E5:2 A5:2 E5:4', 'r:12 D5:2 B4:2', 'r:8 F#5:2 A5:2 F#5:4', 'r:12 E5:2 C5:2', 'r:8 C5:2 E5:2 A5:4', 'r:12 C5:2 F5:2', 'r:8 D5:2 B4:2 G5:4'] }] },
  B2: { bass: 'R---------------', mix: { lead: 0.85, bass: 0.4, drums: 0.75 }, drums: build4({ ltom: 'x.....x.x.......', log: 'x..x..x.x..x..x.' }, { kick: 'X.......X.......', ltom: 'x..x..x.x..x..x.', log: 'x..x..x.x..x..x.' }, JD.B8) },
  C2: { drums: rep({ kick: 'X..XX.X.X..XX.X.', snare: '....X.......X...', log: 'x.xxx.x.x.xxx.x.', ltom: '..X....X..X...XX' }, 7, JD.C8), mix: { drums: 0.92 }, lead: ['A5:3 C6:3 B5:2 A5:4 E5:4', 'D5:3 G5:3 B5:2 A5:4 G5:4', 'F#5:4 A5:4 B5:4 A5:4', 'G#5:6 E5:2 B5:8'],
    counter: ['A3:8 C4:4 E4:4', 'D4:8 B3:4 G3:4', 'F3:8 A3:4 C4:4', 'B3:4 G3:4 D4:8', 'C4:8 E4:4 A3:4', 'B3:8 D4:4 G4:4', 'F#4:8 D4:4 A3:4', 'G#3:4 B3:4 E4:8'] },
});
// 夜の都市: A3 は旋律を低音弦が弾き、金床が前へ出る。B2 は金床の1打だけが残る
vary('city', {
  A3: { leadPatch: 'gtr', lead: oct(SONGS.city.segs.A.lead, -1), bass: 'R..R..R...R.R...', mix: { lead: 0.9, bass: 0.45, arp: 1 }, arp: '1-8-5-8-1-8-3-8-', drums: rep({ kick: 'X...X...X...X...', snare: '............X...', anvil: 'X..X..X..X..X.X.' }, 7, YD.A8) },
  B2: { bass: 'R---------------', mix: { lead: 0.8, bass: 0.45, drums: 0.7 }, drums: build4({ anvil: 'X...............' }, { kick: 'X.......X.......', anvil: 'X.......X.......' }, YD.B8) },
  C2: { drums: rep({ kick: 'X..X..X.X..X..X.', snare: '....X..x....X.x.', anvil: 'X.....X...X.....', ohat: '..x.x...x...x.x.' }, 7, YD.C8), lead: ['A5:4 C#6:4 B5:2 A5:2 F#5:4', 'F#5:6 A5:2 D6:4 A5:4', 'B5:6 A5:2 G5:4 D5:4', 'G#5:4 B5:4 C#6:8'],
    counter: ['r:4 F#3:2 A3:2 C#4:8', 'r:4 F#3:2 A3:2 D4:8', 'r:4 E3:2 A3:2 C#4:8', 'r:4 E3:2 G#3:2 B3:8', 'C#4:4 A3:4 F#3:4 A3:4', 'D4:4 A3:4 F#3:4 A3:4', 'B3:4 D4:4 G4:4 D4:4', 'C#4:4 F4:4 G#3:8'] },
});
// 凍土: A3 は列車の刻みのスネアの上で、旋律を低い歪みリードが弾く。B2 は鐘の分散和音と旋律だけ
vary('snow', {
  A3: { lead: oct(SONGS.snow.segs.A.lead, -1), bass: 'RR.RRR.RRR.RRR.R', mix: { lead: 1.05, bass: 0.42, arp: 1.1, drums: 0.9 }, arp: '1358T8531358T853', drums: rep({ kick: 'X.......X.......', snare: '4.446.444.446.44' }, 7, ND.A8) },
  B2: { bass: 'R---------------', mix: { lead: 0.75, bass: 0.35, arp: 1, drums: 0.75 }, arp: '1---5---8---T---', drums: build4({ hat: '..x.......x.....' }, { kick: 'X.......X.......', hat: '..x...x...x...x.' }, ND.B8) },
  C2: { drums: rep({ kick: 'X..X..X...X.X...', snare: '....X.xx....X.xx', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' }, 7, ND.C8), lead: ['Eb5:4 G5:4 C6:6 G5:2', 'C6:6 Ab5:2 Eb5:8', 'F5:4 C6:4 Bb5:4 Ab5:4', 'G5:6 B5:2 D6:8'],
    counter: ['C4:8 G3:8', 'Bb3:8 Eb4:8', 'D4:8 F3:8', 'C4:8 Ab3:8', 'r:4 G3:4 C4:4 Eb4:4', 'Eb4:8 C4:4 Ab3:4', 'Ab3:4 C4:4 F4:8', 'D4:8 B3:4 G3:4'] },
});
// 砂漠: A3 は手打ち太鼓だけ（スネアなし）の上の金管。B2 はその太鼓が遠くで続く
vary('desert', {
  A3: { harm: true, leadPatch: 'brass', harmPatch: 'lead', bass: 'R-----R-R--R--R-', mix: { lead: 0.95, harm: 0.55, bass: 0.4, arp: 0.85, drums: 0.75 }, arp: '1-5-8-5-1-5-8-5-', drums: rep({ kick: 'X.....X.X.......', ltom: '...X..X...XX..X.', log: 'x.x..x.xx.x..x.x' }, 7, DD.A8) },
  B2: { bass: 'R---------------', mix: { lead: 0.8, bass: 0.42, drums: 0.7 }, drums: build4({ ltom: 'x.....x...x.....' }, { kick: 'X.......X.......', ltom: 'x..x..x...x..x..' }, DD.B8) },
  C2: { drums: rep({ kick: 'X..X..X.X..X..X.', snare: '....X.......X..X', ltom: '..X...XX..X...X.', ohat: '..x...x...x...x.', log: 'x...x...x...x...' }, 7, DD.C8), mix: { drums: 0.92 }, lead: ['C6:4 B5:2 A5:2 E5:8', 'A5:4 F5:2 D5:2 A5:8', 'C6:4 A5:4 G#5:2 A5:2 F5:4', 'G#5:4 F5:2 G#5:2 B5:8'],
    counter: ['r:4 A3:2 B3:2 C4:8', 'r:4 G3:2 B3:2 D4:8', 'r:4 F3:2 G#3:2 A3:8', 'r:8 B3:2 G#3:2 E3:4', 'r:8 C4:2 B3:2 A3:4', 'r:8 F4:2 E4:2 D4:4', 'r:4 A3:2 C4:2 F4:8', 'r:8 D4:2 B3:2 G#3:4'] },
});
// 港: A3 は小太鼓の行進だけの上で、歪みリードが金管を従える。B2 は小さな小太鼓が遠くで刻む
vary('harbour', {
  A3: { harm: true, bass: 'R--.R--.R--.R--.', mix: { lead: 0.95, harm: 0.75, bass: 0.5, arp: 0.7 }, arp: '1---5---8---5---', drums: rep({ kick: 'X.......X.......', snare: 'X..xX.xxX..xX.xx' }, 7, HD.A8) },
  B2: { bass: 'R---------------', mix: { lead: 0.8, bass: 0.45, drums: 0.7 }, drums: build4({ snare: '3..33...3..33...' }, { kick: 'X.......X.......', snare: '4..44.444..44.44' }, HD.B8) },
  C2: { drums: rep({ kick: 'X.XX..X.X.XX..X.', snare: '....X.xx....X.xx', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' }, 7, HD.C8), lead: ['B5:6 A5:2 F#5:4 D5:4', 'E5:4 G5:4 B5:8', 'C6:6 B5:2 G5:4 E5:4', 'C#6:4 A#5:4 F#5:8'],
    counter: ['F#3:6 F#3:2 B3:8', 'G3:6 G3:2 D4:8', 'A3:6 A3:2 C#4:4 E4:4', 'C#4:6 A#3:2 F#3:8', 'B3:6 B3:2 D4:4 F#4:4', 'E4:6 D4:2 B3:8', 'G3:6 G3:2 C4:4 E4:4', 'F#4:6 E4:2 C#4:8'] },
});
// 空中艦隊: A3 は拍を半分に感じる太鼓の上の金管。B2 は低音の拍だけが走り続ける
vary('fleet', {
  A3: { harm: true, leadPatch: 'brass', harmPatch: 'lead', bass: 'R.R.R.R.R.R.R.R.', mix: { lead: 1, harm: 0.65, bass: 0.45 }, drums: rep({ kick: 'X.....X...X.....', snare: '........X.......', hat: 'x...x...x...x...' }, 7, FD.A8), tracks: stabs(fA, 'X--.....X--.....', 'pluck', 61) },
  B2: { bass: 'R.R.R.R.R.R.R.R.', mix: { lead: 0.78, bass: 0.38, drums: 0.75 }, drums: build4({ kick: 'X...............' }, { kick: 'X...X...X...X...' }, FD.B8) },
  C2: { drums: rep({ kick: 'X.X.X.X.X.X.X.X.', snare: '....X..x.x..X..X', ohat: '..x...x...x...x.', hat: 'x...x...x...x...' }, 7, FD.C8), lead: ['G#5:4 C#6:4 D#6:4 C#6:4', 'B5:6 C#6:2 G#5:8', 'A5:6 F#5:2 D6:8', 'C6:6 D#6:2 C6:4 G#5:4'],
    counter: ['C#4:12 E4:4', 'E4:8 C#4:8', 'C#4:8 F#4:8', 'D#4:8 C4:8', 'E4:8 G#4:4 E4:4', 'E4:8 B3:8', 'D4:8 F#4:8', 'D#4:8 G#3:8'] },
});
// ボスの第2・第3段階の後半（16小節で一回り）
{
  const S = SONGS.boss.segs, aR1 = 'A2:1 r:1 A2:1 A2:1 r:1 A2:1 C3:2 A2:1 A2:1 r:1 A2:1 Eb3:2 D3:2', aR2 = 'A2:1 r:1 A2:1 A2:1 r:1 A2:1 C3:2 Bb2:4 A2:4';
  // bB2: リフが4度上（A）へ移り、E に戻って F・G・C・B と押し上げる
  S.bB2 = { bars: 8, chords: ['Am', 'Am', 'Em', 'Em', 'F', 'G', 'C', 'B'], harm: true, leadPatch: 'brass', drums: rep(DR.bB2, 7, DR.bB8), mix: { harm: 0.8, riff: 0.9, low: 0.85, drums: 0.92 }, free: true,
    tracks: guitars([aR1, aR2, eR1, eR2, chug('F3', 'C4', 'A3'), chug('G3', 'D4', 'B3'), chug('C3', 'G3', 'E3'), 'B2:4 B2:1 B2:1 B2:2 C3:4 B2:4']),
    lead: ['A4:6 B4:2 C5:4 E5:4', 'Eb5:6 D5:2 C5:4 A4:4', 'G4:6 A4:2 B4:4 E5:4', 'F5:6 E5:2 B4:8', 'A4:4 C5:4 F5:6 E5:2', 'D5:4 B4:4 G5:8', 'E5:6 D5:2 C5:4 G4:4', 'F#5:4 D#5:4 C5:4 B4:4'] };
  // bC2: 駆ける刻みの根音が E から F、G、A へ登る。スネアは裏へ移って前のめりになる
  S.bC2 = { bars: 8, chords: ['Em', 'F', 'Gm', 'F', 'Am', 'Gm', 'C', 'B'], harm: true, mix: { lead: 1.05, riff: 1.1, drums: 1.1 }, drums: rep(DR.bC2, 7, DR.bC8), free: true,
    tracks: guitars([gal('E3', 'E3', 'E3', 'F3'), gal('F3', 'F3', 'F3', 'G3'), gal('G3', 'G3', 'A3', 'Bb3'), gal('F3'), gal('A3', 'A3', 'G3', 'A3'), gal('G3', 'G3', 'F3', 'G3'), gal('C3', 'C3', 'D3', 'E3'), gal('B2', 'B2', 'C3', 'D#3')], 0.7),
    lead: ['B4:4 E5:4 G5:8', 'A5:6 G5:2 F5:4 C5:4', 'Bb4:4 D5:4 G5:8', 'F5:6 E5:2 C5:8', 'E5:4 A5:2 G5:2 E5:4 C5:4', 'D5:6 F5:2 G5:4 Bb5:4', 'G5:4 E5:4 C5:4 E5:4', 'F#5:4 A5:4 B5:4 D#5:4'] };
}
{ // 最終ボスも同じ形: bB2 はリフが4度上（G）へ、bC2 は根音が D から E♭、F、G へ登る
  const S = SONGS.final.segs, r1 = 'D3:1 r:1 D3:1 D3:1 r:1 D3:1 F3:2 D3:1 D3:1 r:1 D3:1 Ab3:2 G3:2', r2 = 'D3:1 r:1 D3:1 D3:1 r:1 D3:1 F3:2 Eb3:4 D3:4', g1 = 'G3:1 r:1 G3:1 G3:1 r:1 G3:1 Bb3:2 G3:1 G3:1 r:1 G3:1 Db4:2 C4:2', g2 = 'G3:1 r:1 G3:1 G3:1 r:1 G3:1 Bb3:2 Ab3:4 G3:4';
  S.bB2 = { bars: 8, chords: ['Gm', 'Gm', 'Dm', 'Dm', 'Bb', 'C', 'F', 'A'], harm: true, leadPatch: 'brass', drums: rep(DR.bB2, 7, DR.bB8), mix: { harm: 0.8, riff: 0.9, low: 0.85, drums: 0.92 }, free: true,
    tracks: guitars([g1, g2, r1, r2, chug('Bb2', 'F3', 'D3'), chug('C3', 'G3', 'E3'), chug('F3', 'C4', 'A3'), 'A2:4 A2:1 A2:1 A2:2 Bb2:4 A2:4']),
    lead: ['D5:6 Eb5:2 D5:4 Bb4:4', 'Db5:6 C5:2 Bb4:4 G4:4', 'A4:4 D5:4 F5:8', 'Ab5:6 G5:2 F5:4 D5:4', 'Bb5:4 F5:4 D5:4 F5:4', 'E5:4 G5:4 C6:8', 'A5:6 G5:2 F5:4 C5:4', 'C#5:4 E5:4 G5:4 E5:4'] };
  S.bC2 = { bars: 8, chords: ['Dm', 'Eb', 'F', 'Eb', 'Gm', 'F', 'Bb', 'A'], harm: true, mix: { lead: 1.05, riff: 1.1, drums: 1.1 }, drums: rep(DR.bC2, 7, DR.bC8), free: true,
    tracks: guitars([gal('D3', 'D3', 'D3', 'Eb3'), gal('Eb3', 'Eb3', 'Eb3', 'F3'), gal('F3', 'F3', 'G3', 'Ab3'), gal('Eb3'), gal('G3', 'G3', 'F3', 'G3'), gal('F3', 'F3', 'Eb3', 'F3'), gal('Bb2', 'Bb2', 'C3', 'D3'), gal('A2', 'A2', 'Bb2', 'C#3')], 0.7),
    lead: ['A4:4 D5:4 F5:4 A5:4', 'G5:6 Bb5:2 Eb5:8', 'F5:4 A5:4 C6:8', 'Bb5:6 G5:2 Eb5:8', 'D5:4 G5:4 Bb5:4 D6:4', 'C6:6 A5:2 F5:8', 'D6:6 Bb5:2 F5:4 D5:4', 'E5:4 A5:4 C#6:4 E5:4'] };
}
// 区間の名前 → つなぐ段（'|' の後ろがくり返す部分）
const STAGE_CHAINS = {
  '導入': ['intro', '|', 'A', 'A2'], '展開': ['A', 'A2'], '山場1': ['C'], '休み': ['B'], '展開2': ['A3', 'A2'],
  '山場2': ['C2'], '休み2': ['B2'], '山場3': ['C', 'Cup'],
};
const BOSS_CHAINS = { 1: ['bIntro', '|', 'bA', 'bA2'], 2: ['bB', 'bB2'], 3: ['bC', 'bC2'] };
const parseChain = c => { const i = c.indexOf('|'); return { seq: c.filter(x => x !== '|'), loop: i < 0 ? 0 : i }; };

/* ---------- FM の音色 ----------
   演算子: r 周波数比 / lv 出力の大きさ（変調器なら変調の深さ、ラジアン）/ fb 自己帰還 / to 変調する先（なければ出力）
   env: a 立ち上がり / d 減衰の時定数 / s 持続の高さ / r 離した後の減衰の時定数（秒）
   vib 遅れて掛かるビブラート / scoop 音の頭で下からしゃくり上げる（半音、秒） */
const E = (a, d, s, r) => ({ a, d, s, r });
const PATCH = {
  // 歪みリード
  lead: { ops: [{ r: 1, lv: 1, env: E(0.004, 1.2, 0.8, 0.07) }, { r: 1, lv: 2.4, fb: 1.0, env: E(0.003, 0.7, 0.75, 0.07), to: 0 }, { r: 2, lv: 0.8, env: E(0.003, 0.5, 0.5, 0.05), to: 0 }], vib: { delay: 0.22, depth: 0.008, rate: 5.6 } },
  // 金管: 変調が遅れて開く
  brass: { ops: [{ r: 1, lv: 1, env: E(0.018, 0.8, 0.8, 0.07) }, { r: 1, lv: 2.1, fb: 0.55, env: E(0.035, 0.5, 0.65, 0.06), to: 0 }], vib: { delay: 0.3, depth: 0.005, rate: 5.2 } },
  // 歪んだ低音弦: 強い自己帰還と変調。短く刻むとミュート奏法のように聞こえる
  gtr: { ops: [{ r: 1, lv: 1, env: E(0.002, 0.7, 0.6, 0.03) }, { r: 1, lv: 3.4, fb: 1.1, env: E(0.001, 0.35, 0.55, 0.03), to: 0 }, { r: 2, lv: 1.1, env: E(0.001, 0.05, 0.25, 0.03), to: 0 }] },
  pluck: { ops: [{ r: 1, lv: 1, env: E(0.001, 0.15, 0.25, 0.05) }, { r: 1, lv: 2.6, fb: 0.3, env: E(0.001, 0.06, 0.1, 0.04), to: 0 }] },
  mar: { ops: [{ r: 1, lv: 1, env: E(0.001, 0.11, 0.02, 0.05) }, { r: 4, lv: 1.5, env: E(0.001, 0.03, 0, 0.02), to: 0 }] }, // 木琴
  bass: { ops: [{ r: 1, lv: 1, env: E(0.002, 0.2, 0.55, 0.03) }, { r: 1, lv: 2.8, fb: 0.6, env: E(0.001, 0.06, 0.35, 0.03), to: 0 }, { r: 2, lv: 0.7, env: E(0.001, 0.025, 0, 0.02), to: 0 }] },
};
// 各パートの大きさ（曲ごとに最後にまとめて正規化する）
const PART = { lead: 0.5, counter: 0.24, echo: 0.16, harm: 0.26, bass: 0.5, arp: 0.2, riff: 0.26, stab: 0.24, low: 0.22, drums: 0.9 };

/* ---------- ドラム（録音の再生の扱い: 合成 → 時代の質感 → 置くだけ） ---------- */
const DRUM = { // [組（PCM の発音）, 大きさ, 長さ（秒）, 合成]
  kick: [0, 0.6, 0.3, c => { SFX.layer(c, { src: 'sine', f: t => 72 + 170 * Math.exp(-t / 0.02), a: 0.001, tau: 0.065, drive: 4 }); SFX.L.crack(c, 0, 0.9, 0.01, 1200); }],
  snare: [1, 0.95, 0.42, c => { SFX.layer(c, { src: 'noise', filt: 'bp', fc: () => 1500, q: 0.6, env: t => t < 0.2 ? Math.exp(-t / 0.16) : 0.28 * Math.exp(-(t - 0.2) / 0.03), drive: 2.5 }); SFX.layer(c, { src: 'tri', f: t => 165 + 90 * Math.exp(-t / 0.02), a: 0.001, tau: 0.08, gain: 0.9 }); }],
  ltom: [1, 0.8, 0.45, c => { SFX.layer(c, { src: 'sine', f: t => 78 + 60 * Math.exp(-t / 0.06), a: 0.001, tau: 0.18, drive: 2.5 }); SFX.layer(c, { src: 'noise', filt: 'lp', fc: () => 700, a: 0.001, tau: 0.04, gain: 0.4 }); }],
  log: [2, 0.4, 0.12, c => { SFX.layer(c, { src: 'tri', f: t => 880 + 120 * Math.exp(-t / 0.01), a: 0.0005, tau: 0.02, drive: 1.5 }); SFX.layer(c, { src: 'noise', filt: 'bp', fc: () => 1500, q: 3, a: 0.0005, tau: 0.008, gain: 0.5 }); }], // 木の割れ太鼓
  hat: [2, 0.25, 0.06, c => SFX.layer(c, { src: 'noise', filt: 'hp', fc: () => 2600, a: 0.0005, tau: 0.015 })],
  ohat: [2, 0.3, 0.3, c => SFX.layer(c, { src: 'noise', filt: 'hp', fc: () => 2600, a: 0.001, tau: 0.1, gain: 0.8 })],
  anvil: [2, 0.4, 0.5, c => { SFX.layer(c, { src: 'square', f: () => 463, f2: () => 701, filt: 'bp', fc: () => 1900, q: 1.2, a: 0.0005, tau: 0.1, drive: 2 }); SFX.layer(c, { src: 'noise', filt: 'bp', fc: () => 2600, q: 5, a: 0.0005, tau: 0.06 }); }],
  riser: [2, 0.4, 0, null], // 長さは曲の1小節（せり上がる雑音）
  crash: [2, 0.5, 1.2, c => { SFX.layer(c, { src: 'noise', filt: 'hp', fc: () => 3200, a: 0.001, tau: 0.45 }); SFX.layer(c, { src: 'noise', filt: 'bp', fc: () => 5200, q: 3, a: 0.001, tau: 0.25, gain: 0.5 }); }], // 切り替えの印（段の外で鳴らす）
};

/* ---------- 段の楽譜を音符にする ----------
   返す値: { fm: [{ part, patch, gain, notes: [[step, len, midi, vel, arp, cent]] }]（1つが1発音）, hits: [[step, inst, vel]] } */
function chordAt(seg, step) { const b = Math.floor(step / 16), c = seg.chords[b].split(' '); return chord(c.length > 1 && step % 16 >= 8 ? c[1] : c[0]); }
function score(seg) {
  const tr = seg.tr || 0, fm = [], hits = [];
  const lead = []; seg.lead.forEach((s, b) => { for (const [st, l, m] of bar(s).notes) lead.push([b * 16 + st, l * 0.95, m + tr, 1]); });
  if (lead.length) fm.push({ part: 'lead', patch: seg.leadPatch || 'lead', notes: lead });
  if (seg.echo) fm.push({ part: 'echo', patch: seg.leadPatch || 'lead', notes: lead.map(([s, l, m, v]) => [s + 3, l, m, v, null, 8]) });
  if (seg.harm) {
    const h = [];
    for (const [s, l, m, v] of lead) { const c = chordAt(seg, Math.floor(s)); let best = 0; for (let n = m - 3; n >= m - 9; n--) if (c.tones.includes(((n - c.root - tr) % 12 + 12) % 12)) { best = n; break; } if (best) h.push([s, l, best, 0.85]); }
    fm.push({ part: 'harm', patch: seg.harmPatch || 'brass', notes: h });
  }
  if (seg.bass) {
    const n = []; const pats = Array.isArray(seg.bass) ? seg.bass : Array(seg.bars).fill(seg.bass);
    pats.forEach((p, b) => { for (let i = 0; i < 16; i++) { const ch = p[i]; if (ch === '-' || ch === '.') continue; let k = 1; while (p[i + k] === '-') k++;
      const c = chordAt(seg, b * 16 + i); n.push([b * 16 + i, k * 0.85, c.root + tr + ({ R: 0, o: 12, f: 7 })[ch], ch === 'R' ? 1 : 0.85]); } });
    fm.push({ part: 'bass', patch: 'bass', notes: n });
  }
  if (seg.arp) {
    const D = { '1': 0, '5': 7, '8': 12, 'x': 19, 'y': 24 }, n = [];
    for (let b = 0; b < seg.bars; b++) for (let i = 0; i < 16; i++) { const ch = seg.arp[i]; if (ch === '-' || ch === '.') continue; let k = 1; while (seg.arp[i + k] === '-') k++;
      const c = chordAt(seg, b * 16 + i), d = ch === '3' ? c.third : ch === 'T' ? 12 + c.third : D[ch]; n.push([b * 16 + i, k, c.root + 24 + tr + d, 0.8]); }
    fm.push({ part: 'arp', patch: 'pluck', notes: n });
  }
  for (const tk of seg.tracks || []) { // 楽譜を直接書くトラック: { part, patch, bars: 小節ごとの旋律と同じ書き方, tr 移調, gate 音の長さの割合 }
    const n = []; tk.bars.forEach((s, b) => { for (const [st, l, m] of bar(s).notes) n.push([b * 16 + st, l * (tk.gate || 0.9), m + tr + (tk.tr || 0), 1]); });
    if (n.length) fm.push({ part: tk.part, patch: tk.patch, notes: n });
  }
  seg.drums.forEach((P, b) => { for (const inst in P) for (let i = 0; i < 16; i++) { const c = P[inst][i]; if (!c || c === '.') continue; hits.push([b * 16 + i, inst, c === 'X' ? 1 : c === 'x' ? 0.6 : +c / 9]); } });
  return { fm, hits };
}

/* ---------- 合成 ---------- */
// 1音を out に足す。t0, dur, lim は秒。lim を過ぎたら（同じ発音の次の音が来たら）4ms で切る。arp: 1/50秒ごとに切り替える音程（半音）
function fmNote(out, p, t0, dur, m, vel, lim, arp, cent, shift) { // shift: out の頭が段の何標本目か（句の切れ目の余韻を焼くとき）
  const ops = p.ops, k = ops.length, f = hz(m) * Math.pow(2, (cent || 0) / 1200);
  let rel = 0; for (const o of ops) if (o.to === undefined) rel = Math.max(rel, o.env.r);
  const len = Math.min(dur + rel * 6, lim), n0 = Math.round(t0 * SYN) - (shift || 0), n = Math.ceil(len * SYN);
  // 演算子の値は配列に取り出しておく（1標本ごとの読み出しを軽くする。計算の式と順は変えないので、音は1標本も変わらない）
  const ph = new Float64Array(k), prev = new Float64Array(k), mod = new Float64Array(k), lvl = new Float64Array(k), rr = new Float64Array(k), fb = new Float64Array(k), to = new Int32Array(k);
  const ea = new Float64Array(k), ed = new Float64Array(k), es = new Float64Array(k), er = new Float64Array(k);
  for (let j = 0; j < k; j++) { const o = ops[j], e = o.env; lvl[j] = o.lv * (o.to === undefined ? vel : 0.6 + 0.4 * vel); rr[j] = o.r; fb[j] = o.fb || 0; to[j] = o.to === undefined ? -1 : o.to; ea[j] = e.a; ed[j] = e.d; es[j] = e.s; er[j] = e.r; }
  // 位相は 0 から: 演算子の位相をずらすと、1:1 の変調で直流が出る（音の頭で揺れ、飽和の余裕を食う）
  const vib = p.vib, sc = p.scoop, end = Math.min(n, out.length - n0);
  for (let i = 0; i < end; i++) {
    const t = i / SYN, u = t < dur ? t : dur;
    let fr = f;
    if (arp) fr *= Math.pow(2, arp[Math.floor(t * 50) % arp.length] / 12);
    if (sc && t < sc.t) fr *= Math.pow(2, sc.semi * (1 - t / sc.t) / 12);
    if (vib && t > vib.delay) fr *= 1 + vib.depth * Math.min(1, (t - vib.delay) / 0.2) * Math.sin(6.283185307 * vib.rate * (t - vib.delay));
    for (let j = 0; j < k; j++) mod[j] = 0;
    let y = 0;
    for (let j = k - 1; j >= 0; j--) {
      let q = ph[j] + fr * rr[j] / SYN; q -= Math.floor(q); ph[j] = q;
      let v = u < ea[j] ? u / ea[j] : es[j] + (1 - es[j]) * Math.exp(-(u - ea[j]) / ed[j]);
      if (t > dur) v *= Math.exp(-(t - dur) / er[j]);
      const x = Math.sin(6.283185307 * q + mod[j] + fb[j] * prev[j]) * v;
      prev[j] = x;
      if (to[j] < 0) y += x * lvl[j]; else mod[to[j]] += x * lvl[j];
    }
    if (t > lim - 0.004) y *= Math.max(0, (lim - t) / 0.004);
    out[n0 + i] += y;
  }
}
// YM3012 風の DAC（仮数10ビット・指数3ビットの浮動小数点）。大きい音ほど粗くなる
function dac(x) {
  for (let i = 0; i < x.length; i++) {
    const s = Math.round(Math.max(-1, Math.min(1, x[i])) * 4095); let sh = 0;
    while ((s >> sh) >= 512 || (s >> sh) < -512) sh++;
    x[i] = ((s >> sh) << sh) / 4095;
  }
}
function drumHit(name, era, barSec) {
  const spec = DRUM[name], len = spec[2] || barSec;
  const c = { len, n: Math.ceil(len * SYN), r: SFX.mulberry(SFX.strSeed('bgm:' + name)) }; c.out = new Float32Array(c.n);
  if (spec[3]) spec[3](c);
  else SFX.layer(c, { src: 'noise', filt: 'bp', fc: t => 300 * Math.pow(10, t / len), q: 2, env: t => Math.pow(t / len, 2) * (t > len - 0.01 ? (len - t) / 0.01 : 1) });
  let x = c.out; const hp = new SFX.SVF(); for (let i = 0; i < x.length; i++) x[i] = hp.run(x[i], 25, 0.707, 'hp', SYN);
  SFX.normalize(x);
  if (era) x = SFX.normalize(SFX.eraChain(x));
  return x;
}
// 1曲を焼く（時間を区切って進められるよう、音符ごとに yield する）。
// 返す値: { bar（1小節の秒）, step, segs: {段: Float32Array（小節分＋余韻）}, peak }
function* bakeSong(name, era) {
  const S = SONGS[name], step = 60 / S.bpm / 4, barSec = step * 16, TSTEP = TAIL_EVERY[name] || PHRASE;
  const res = { name, era, bpm: S.bpm, step, bar: barSec, segs: {}, peak: 0 }, raw = {}, cache = {};
  for (const [id, seg] of Object.entries(S.segs)) {
    const n = Math.round((seg.bars * barSec + TAIL) * SYN), fmOut = new Float32Array(n), pcm = new Float32Array(n);
    const sc = score(seg);
    for (const tk of sc.fm) {
      const buf = new Float32Array(n), notes = tk.notes;
      for (let q = 0; q < notes.length; q++) {
        const [s, l, m, v, arp, cent] = notes[q], t0 = s * step, next = q + 1 < notes.length ? notes[q + 1][0] * step : Infinity;
        fmNote(buf, PATCH[tk.patch], t0, l * step, m, v, next - t0, arp, cent);
        yield id;
      }
      const g = PART[tk.part] * ((seg.mix && seg.mix[tk.part]) || 1); for (let i = 0; i < n; i++) fmOut[i] += buf[i] * g;
    }
    const groups = {}; for (const h of sc.hits) (groups[DRUM[h[1]][0]] = groups[DRUM[h[1]][0]] || []).push(h);
    for (const hs of Object.values(groups)) {
      hs.sort((a, b) => a[0] - b[0]);
      for (let q = 0; q < hs.length; q++) {
        const [s, inst, v] = hs[q], x = cache[inst] || (cache[inst] = drumHit(inst, era, barSec));
        const n0 = Math.round(s * step * SYN), lim = q + 1 < hs.length ? Math.round((hs[q + 1][0] - s) * step * SYN) : x.length, m = Math.min(x.length, lim);
        const g = DRUM[inst][1] * v * PART.drums * ((seg.mix && seg.mix.drums) || 1);
        for (let i = 0; i < m && n0 + i < n; i++) pcm[n0 + i] += x[i] * g * (m < x.length && i > m - 120 ? (m - i) / 120 : 1);
        yield id;
      }
    }
    raw[id] = [fmOut, pcm];
    // 句の切れ目ごとの余韻: 切れ目より前に始まった音のうち、各発音の最後の音だけを、切れずに伸ばして焼く（切れ目の XF0 前から）。
    // 切れ目の手前では元の段と同じ値になるので、そこで移れば継ぎ目が出ない
    for (let j = TSTEP; j < seg.bars; j += TSTEP) {
      const bS = j * 16, off = Math.round(j * barSec * SYN) - Math.round(XF0 * SYN), len = Math.round((XF0 + TAIL) * SYN);
      const tf = new Float32Array(len), tp = new Float32Array(len);
      for (const tk of sc.fm) {
        const buf = new Float32Array(len), notes = tk.notes;
        for (let q = 0; q < notes.length; q++) {
          const [st, l, m, v, arp, cent] = notes[q]; if (st >= bS || (q + 1 < notes.length && notes[q + 1][0] < bS)) continue;
          fmNote(buf, PATCH[tk.patch], st * step, l * step, m, v, Infinity, arp, cent, off); yield id;
        }
        const g = PART[tk.part] * ((seg.mix && seg.mix[tk.part]) || 1); for (let i = 0; i < len; i++) tf[i] += buf[i] * g;
      }
      for (const hs of Object.values(groups)) {
        let last = null; for (const h of hs) if (h[0] < bS) last = h; if (!last) continue;
        const [st, inst, v] = last, x = cache[inst], n0 = Math.round(st * step * SYN) - off, g = DRUM[inst][1] * v * PART.drums * ((seg.mix && seg.mix.drums) || 1);
        for (let i = Math.max(0, -n0); i < x.length && n0 + i < len; i++) tp[n0 + i] += x[i] * g;
      }
      (raw[id].tails = raw[id].tails || {})[j] = { off, f: tf, p: tp };
    }
  }
  // 曲全体: 一番大きい段の山を 1 にそろえ（全部の段を同じ倍率で。段どうしの大きさの違いは残す）、軽く飽和させて山を丸め、0.9 に収める。
  // 山の鋭い段（旋律と和音が重なるサビ）ほど丸められて、詰まった大きな音に聞こえる（今のチップチューンの仕上げ）
  let pk = S.pk || 0; // pk: 山の基準を決めておく曲（一番大きかった段を作り替えても、ほかの段の大きさを変えない）
  for (const [id, [f, p]] of Object.entries(raw)) { if (S.pk || S.segs[id].free) continue; for (let i = 0; i < f.length; i++) pk = Math.max(pk, Math.abs(f[i] + p[i])); yield 'peak'; } // a step per segment, so that baking a little each frame never stops the game long
  const k = pk > 0 ? 1 / pk : 1, dn = Math.tanh(SAT);
  const fin = (f, p) => { for (let i = 0; i < f.length; i++) f[i] *= k; if (era) dac(f); for (let i = 0; i < f.length; i++) f[i] = 0.9 * (S.gain || 1) * Math.tanh((f[i] + p[i] * k) * SAT) / dn; return f; };
  res.tails = {};
  for (const [id, r] of Object.entries(raw)) {
    res.segs[id] = fin(r[0], r[1]); yield 'fin';
    if (r.tails) { res.tails[id] = {}; for (const [j, t] of Object.entries(r.tails)) { res.tails[id][j] = { off: t.off, y: fin(t.f, t.p) }; yield 'fin'; } }
  }
  { const x = drumHit('crash', era, barSec), p = x.map(v => v * DRUM.crash[1] * PART.drums); res.crash = fin(new Float32Array(p.length), p); }
  { // 段階の変わり目の前の1拍: スネアの16分4つ（だんだん強く）。ボスの段階で小節の頭に移るときに重ねる
    const x = cache.snare || drumHit('snare', era, barSec), n = Math.round((4 * step + 0.3) * SYN), p = new Float32Array(n);
    for (let q = 0; q < 4; q++) { const n0 = Math.round(q * step * SYN), g = DRUM.snare[1] * (0.55 + 0.15 * q) * PART.drums, m = q < 3 ? Math.round(step * SYN) : x.length;
      for (let i = 0; i < m && i < x.length && n0 + i < n; i++) p[n0 + i] += x[i] * g * (q < 3 && i > m - 120 ? (m - i) / 120 : 1); }
    res.pickup = fin(new Float32Array(n), p);
  }
  res.peak = 0.9 * (S.gain || 1);
  return res;
}
function bakeNow(name, era) { const g = bakeSong(name, era); let r; while (!(r = g.next()).done); return r.value; }

/* ---------- 区間 → 曲とつなぐ段（純粋な関数。tools/bgm-test.cjs が全区間を確かめる） ----------
   s: { song（道中の曲の名前）, state, sections（main.js の SECTIONS）, bossT, bossPhase, bossResult }
   曲の変わる区間（山場、休み、休みのあとの展開）の前は ['fill', '|', 段…] と、区間の始まりまでの秒数 fillAt を返す（移った段の頭を区間の始まりに合わせるため） */
// 区間が変わっても前の区間の段で続けられる（例: 導入 → 展開は A, A2 のまま）なら、つなぎは要らない
const leadNeeded = (prev, name) => { const a = STAGE_CHAINS[prev] || [], b = STAGE_CHAINS[name] || []; return b.some(x => x !== '|' && !a.includes(x)); };
function arrange(t, s) {
  const song = s.song || 'stage'; // 道中の曲は面ごと（levels.js の music）、ボスの曲は共通
  if (s.state !== 'play' || s.bossResult) return { song: null, chain: [], sec: '終わり' };
  if (t >= s.bossT + BOSS_GAP) { const ph = Math.max(1, Math.min(3, s.bossPhase || 1)); return { song: s.bossSong || 'boss', chain: BOSS_CHAINS[ph], sec: 'ボス' + ph }; }
  if (t >= s.bossT) return { song: null, chain: [], sec: 'ボスの出現' };
  for (let i = 1; i < s.sections.length; i++) {
    const [name, t0, , kind] = s.sections[i]; if (kind === 'boss' || !(t0 > t && t0 - t <= breakLead(song)) || !leadNeeded(s.sections[i - 1][0], name)) continue;
    return { song, chain: ['fill', '|', ...STAGE_CHAINS[name].filter(x => x !== '|')], fillAt: t0 - t, sec: (kind === 'peak' ? '溜め（' : 'つなぎ（') + name + 'の前）' };
  }
  const sec = s.sections.find(x => t >= x[1] && t < x[2]);
  const name = sec ? sec[0] : s.sections[0][0];
  return { song, chain: STAGE_CHAINS[name] || STAGE_CHAINS['導入'], sec: name };
}

/* ---------- 鳴らす（ブラウザの AudioContext。検証では偽物を渡す） ----------
   段を1つずつ、前の段の終わりに続けて予約する（0.6秒先まで）。区間が変わったら今の段の次の句の切れ目（4小節ごと、または段の終わり）で今の段を切り、
   新しい段を頭から鳴らす。切れ目では、前の段の余韻だけを焼いた素材へ移るので、鳴っている音は自然に消える。
   新しい区間の段の並びに今の段が含まれていれば切らずにそのまま続ける（例: 前奏 → A のあとに「展開」になっても A を続ける）。 */
function Player(ac, dest) {
  this.ac = ac; this.bus = ac.createGain(); this.bus.gain.value = 0;
  this.dk = ac.createGain(); this.bus.connect(this.dk).connect(dest); this.dkTo = 1; this.dkEnd = 0; // 大きな爆発のあいだ曲を下げる（duck）
  this.data = { era: {}, raw: {} };
  this.q = []; this.song = null; this.chain = null; this.key = null; this.idx = 0; this.origin = 0;
  this.lastT = null; this.muted = true; this.log = []; this.fx = [];
}
Player.prototype.note = function (when, what, a, b, c) { if (this.log.length < 5000) this.log.push(c === undefined ? [+when.toFixed(4), what, a, b] : [+when.toFixed(4), what, a, b, c]); };
// 焼く: AudioContext が要らないので、ページを開いたときに始められる（最初のキーより前に焼き終えておくため）。1回に 8ms ずつで、ページを止めない。
// 曲の順に焼くので、最初に要る道中の曲が先にできる
// songs: 焼く曲の名前の並び（省略時は全部）。今の面の曲とボスの曲だけを焼けば、面が増えても待ちが延びない
const BAKE = { era: { gens: [], done: {}, timer: false }, raw: { gens: [], done: {}, timer: false } };
function wantSongs(mode, songs) { const B = BAKE[mode]; for (const n of songs || Object.keys(SONGS)) if (!B.done[n] && !B.gens.some(g => g[0] === n)) B.gens.push([n, bakeSong(n, mode === 'era')]); return B; }
function prebake(mode, songs) {
  const B = wantSongs(mode, songs); if (B.timer) return; B.timer = true;
  const step = () => {
    const t0 = Date.now();
    while (B.gens.length && Date.now() - t0 < 8) { const r = B.gens[0][1].next(); if (r.done) { B.done[B.gens[0][0]] = r.value; B.gens.shift(); } }
    if (B.gens.length) setTimeout(step, 0); else B.timer = false;
  };
  step();
}
// 少しずつ焼く（通し走行の間、次の面の曲を 1 フレームに ms ミリ秒だけ。タイマーを使わず、呼んだ側のフレームで）
function bakeSlice(mode, songs, ms) { const B = wantSongs(mode, songs), t0 = Date.now(); while (B.gens.length && Date.now() - t0 < ms) { const r = B.gens[0][1].next(); if (r.done) { B.done[B.gens[0][0]] = r.value; B.gens.shift(); } } }
const baked = (mode, n) => !!BAKE[mode].done[n];
// 1曲だけ最後まで焼く（残りが途中でも待たずに。まだ焼けていないうちに始められたとき用）
function finishSong(mode, n) { const B = wantSongs(mode, [n]), i = B.gens.findIndex(g => g[0] === n); if (i < 0) return; let r; while (!(r = B.gens[i][1].next()).done); B.done[n] = r.value; B.gens.splice(i, 1); }
// sync: 全部をその場で焼く（検証用）
Player.prototype.bake = function (mode, sync, songs) { if (sync) for (const n of songs || Object.keys(SONGS)) finishSong(mode, n); else prebake(mode, songs); this.pull(mode); };
// 焼き終えた曲を再生用のバッファにする（update が毎回呼ぶ）
Player.prototype.pull = function (mode) {
  const B = BAKE[mode];
  const mk = y => { const b = this.ac.createBuffer(1, y.length, SYN); b.copyToChannel(y, 0); return b; };
  for (const [n, r] of Object.entries(B.done)) {
    if (this.data[mode][n]) continue;
    const bs = {}, ts = {}; for (const [id, y] of Object.entries(r.segs)) bs[id] = mk(y);
    for (const [id, T] of Object.entries(r.tails)) { ts[id] = {}; for (const [j, t] of Object.entries(T)) ts[id][j] = { off: t.off, buf: mk(t.y) }; }
    this.data[mode][n] = { bar: r.bar, bpm: r.bpm, bufs: bs, tails: ts, crash: mk(r.crash), pickup: r.pickup ? mk(r.pickup) : null };
  }
};
Player.prototype.songData = function (song, mode) { return this.data[mode][song] || this.data[mode === 'era' ? 'raw' : 'era'][song] || null; };
Player.prototype.setMute = function (m, now) {
  if (m === this.muted) return; this.muted = m;
  const g = this.bus.gain; g.cancelScheduledValues(now); g.setTargetAtTime(m ? 0 : BGM_GAIN, now, 0.03);
  this.note(now, m ? 'mute' : 'unmute');
};
// 曲を to 倍まで下げ、hold 秒おいて rel 秒で戻す。もっと深く下げている途中なら、浅いほうでは上書きしない
Player.prototype.duck = function (now, to, hold, rel) {
  if (now < this.dkEnd && this.dkTo < to) return;
  const g = this.dk.gain; g.cancelScheduledValues(now); g.setTargetAtTime(to, now, 0.012); g.setTargetAtTime(1, now + hold, rel / 3);
  this.dkTo = to; this.dkEnd = now + hold;
};
// off: 段の頭からこの秒数だけ飛ばして鳴らす（つなぎを拍単位で短くするとき）。it.start は飛ばさなかったときの頭
Player.prototype.play = function (seg, when, mode, crash, off) {
  const d = this.songData(this.song, mode), s = this.ac.createBufferSource(), g = this.ac.createGain(); off = off || 0;
  s.buffer = d.bufs[seg]; g.gain.value = 1; s.connect(g).connect(this.bus); s.start(when, off);
  const it = { seg, start: when - off, end: when - off + SONGS[this.song].segs[seg].bars * d.bar, src: s, g };
  this.q.push(it); if (off) this.note(when, 'seg', this.song, seg, +off.toFixed(4)); else this.note(when, 'seg', this.song, seg);
  if (crash) { this.fxPlay(d.crash, when, 'crash'); this.note(when, 'crash', this.song, seg); }
  return it;
};
// 段の外の音（句の切れ目の余韻、切り替えのクラッシュ）
Player.prototype.fxPlay = function (buf, when, kind, b) {
  const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = buf; g.gain.value = 1; s.connect(g).connect(this.bus); s.start(when);
  const f = { src: s, g, when, kind, b, end: when + buf.length / SYN }; this.fx.push(f); return f;
};
Player.prototype.nextIdx = function () { return this.idx + 1 < this.chain.seq.length ? this.idx + 1 : this.chain.loop; };
// until まで段の予約が途切れないように、今の並びの続きを足す
Player.prototype.extend = function (until, mode) {
  let last = this.q[this.q.length - 1];
  while (last && last.end < until) { const after = isFill(last.seg); this.idx = this.nextIdx(); last = this.play(this.chain.seq[this.idx], last.end, mode, after); }
};
// b で切る: b より後に始まる予約（段の外の音も）は取り消す。keepTail でなければ、b に鳴っている段は 30ms で消す
Player.prototype.cutAt = function (b, keepTail) {
  const keep = [];
  for (const it of this.q) {
    if (it.start >= b - 1e-6) { try { it.src.stop(0); } catch (e) { /* not started */ } continue; }
    if (!keepTail && it.end + TAIL > b) { it.g.gain.cancelScheduledValues(b - XF0 - 0.002); it.g.gain.setValueAtTime(1, b); it.g.gain.linearRampToValueAtTime(0, b + 0.03); try { it.src.stop(b + 0.04); } catch (e) { /* ended */ } }
    it.end = Math.min(it.end, b); keep.push(it);
  }
  this.q = keep;
  this.fx = this.fx.filter(f => {
    const same = f.kind === 'tail' && Math.abs(f.b - b) < 1e-4; // 同じ切れ目の余韻は残す（前の段はそこで終わる）
    if (!same && f.when >= b - 0.02) { try { f.src.stop(0); } catch (e) { /* not started */ } return false; }
    return true;
  });
};
// 句の切れ目（と段の終わり）: from 以降、until まで。予約の先は 8小節の段が続くとみなす。ボスの曲は小節ごと（TAIL_EVERY）
Player.prototype.bounds = function (from, until) {
  const bar = this.songData(this.song, 'era').bar, ST = TAIL_EVERY[this.song] || PHRASE, out = []; let last = null;
  for (const it of this.q) { const L = SONGS[this.song].segs[it.seg].bars; for (let j = ST; j < L; j += ST) { const w = it.start + j * bar; if (w < it.end - 1e-6) out.push(w); } out.push(it.end); last = it.end; }
  if (last !== null) for (let w = last + ST * bar; w <= until + 1e-6; w += ST * bar) out.push(w);
  return out.filter(w => w >= from && w <= until + 1e-6).sort((a, b) => a - b);
};
// b で今の段から抜ける。b が段の終わりなら自然な余韻のまま、句の切れ目なら余韻だけの素材へ移り、それ以外（試聴など）は 30ms で消す。
// 返す値: 'end' | 'phrase' | 'bar'
Player.prototype.cutTo = function (b, mode) {
  this.extend(b, mode);
  const it = this.q.find(x => x.start < b - 1e-6 && x.end >= b - 1e-4);
  if (!it || Math.abs(it.end - b) < 1e-4) { this.cutAt(b, true); return 'end'; }
  const d = this.songData(this.song, mode), j = Math.round((b - it.start) / d.bar), T = d.tails[it.seg] && d.tails[it.seg][j];
  if (!T || Math.abs(it.start + j * d.bar - b) > 1e-4) { this.cutAt(b, false); return 'bar'; }
  this.cutAt(b, true);
  const s0 = it.start + T.off / SYN, gg = it.g.gain;
  gg.cancelScheduledValues(s0 - 0.002); gg.setValueAtTime(1, s0); gg.linearRampToValueAtTime(0, s0 + XF); try { it.src.stop(b); } catch (e) { /* ended */ }
  const f = this.fxPlay(T.buf, s0, 'tail', b); f.g.gain.setValueAtTime(0, s0); f.g.gain.linearRampToValueAtTime(1, s0 + XF);
  return 'phrase';
};
Player.prototype.stopAll = function (now, fade) {
  for (const it of this.q) { it.g.gain.cancelScheduledValues(now); it.g.gain.setTargetAtTime(0, now, fade / 3); try { it.src.stop(Math.max(now, it.start) + fade + 0.1); } catch (e) { /* ended */ } }
  if (this.song) this.note(now, 'stop', this.song, fade);
  for (const f of this.fx) { f.g.gain.cancelScheduledValues(now); f.g.gain.setTargetAtTime(0, now, fade / 3); try { f.src.stop(Math.max(now, f.when) + fade + 0.1); } catch (e) { /* ended */ } }
  this.q = []; this.fx = []; this.song = null; this.chain = null; this.key = null;
};
Player.prototype.grid = function (now, target) { // 小節の頭: target に一番近いもの（なければ now の次）。now + 0.03 より前は使わない
  const b = this.songData(this.song, 'era').bar;
  let w = target === undefined ? this.origin + Math.ceil((now - this.origin) / b - 1e-6) * b : this.origin + Math.round((target - this.origin) / b) * b;
  while (w < now + 0.03) w += b;
  return w;
};
Player.prototype.force = function () { this.key = null; }; // 試聴用: 同じ並びでももう一度頭から
// 毎フレーム呼ぶ。want は arrange の結果（または song: null）。t はゲームの時刻（巻き戻ったら新しいプレイなので頭から）
Player.prototype.update = function (now, want, mode, t) {
  this.pull(mode);
  const restart = this.lastT !== null && t < this.lastT - 1 || want.gen !== undefined && this.gen !== undefined && want.gen !== this.gen; this.lastT = t; this.gen = want.gen; // gen: the game says a new run began
  if (!want.song) { if (this.song) this.stopAll(now, 0.8); return; }
  if (!this.songData(want.song, mode)) return; // まだ焼いている
  const key = want.chain.join(',');
  if (restart || this.song !== want.song) {
    this.stopAll(now, this.song ? 0.4 : 0.03);
    this.song = want.song; this.chain = parseChain(want.chain); this.idx = 0;
    if (this.chain.seq[0] === 'fill') { this.chain.seq.shift(); this.chain.loop = Math.max(0, this.chain.loop - 1); } this.key = key; this.origin = now + 0.05; // starting afresh just before a section: no lead-in to it
    this.note(this.origin, 'start', want.song, key, +t.toFixed(3));
    this.play(this.chain.seq[0], this.origin, mode);
  } else if (key !== this.key) {
    const next = parseChain(want.chain), cur = this.q.find(it => it.start <= now && it.end > now) || this.q[0];
    const forced = this.key === null, bar = this.songData(this.song, mode).bar;
    const pos = cur && !forced ? next.seq.indexOf(cur.seg) : -1;
    if (cur && !forced && isFill(cur.seg) && !isFill(next.seq[0])) {
      // フィルの途中で山場に入った: 予約済みのサビへそのまま進む（その先を新しい並びで予約し直す）
      const nx = this.q[this.q.indexOf(cur) + 1];
      this.chain = next;
      if (nx && nx.seg === next.seq[0]) { this.cutAt(nx.end, true); this.idx = 0; } else { this.cutAt(cur.end, true); this.idx = -1; }
      this.note(now, 'keep', cur.seg, key);
    } else if (pos >= 0 && !isFill(cur.seg)) {
      // 今の段は新しい並びにもある: 切らずに続け、その先を新しい並びで予約し直す
      this.cutAt(cur.end, true); this.chain = next; this.idx = pos;
      this.note(now, 'keep', cur.seg, key);
    } else {
      // 切るまでは今の並びで鳴らし続け、句の切れ目で次の段へ移る
      let b, first = next.seq[0], fillOff = 0;
      if (forced) b = this.grid(now);
      else if (isFill(first) && want.fillAt !== undefined) {
        // つなぎの長さと置く句の切れ目: 移った段の頭が区間の始まり P に一番近くなるもの。長さは 1〜4小節から頭の拍を 0〜3 飛ばしたもの
        // （拍単位なので、ずれは半拍 = 0.19秒以内）。P までが半拍より短ければ、つなぎなしでそのまま移る
        const P = now + want.fillAt, beat = bar / 4, pre = FILL_PRE[next.seq[1]] || 'fill'; let best = null;
        for (const w of this.bounds(now + 0.03, P)) {
          const L = P - w; if (L > 4 * bar + beat / 2) continue;
          let n = Math.ceil(L / bar - 1e-6), m = Math.round((n * bar - L) / beat); if (m >= 4) { n--; m = 0; }
          const e = Math.abs(n * bar - m * beat - L) + (m ? 0.02 : 0);
          if (!best || e < best.e - 1e-6) best = { w, n, m, e };
        }
        if (!best) { b = this.grid(now); best = { n: Math.max(1, Math.min(4, Math.round((P - b) / bar))), m: 0 }; } else b = best.w;
        if (best.n <= 0) { next.seq.shift(); next.loop = Math.max(0, next.loop - 1); first = next.seq[0]; } else { first = pre + best.n; fillOff = best.m * beat; }
      } else b = this.bounds(now + 0.03, now + 60)[0];
      if (isFill(first) && first === 'fill') first = 'fill2';
      next.seq[0] = first;
      const how = this.cutTo(b, mode);
      this.chain = next; this.idx = 0;
      this.note(b, 'cut', first, key, how);
      // ボスの段階で句の途中から移るときは、その前の1拍にスネアの16分を重ねる（間に合うときだけ）
      if ((this.song === 'boss' || this.song === 'final') && how === 'phrase' && b - bar / 4 > now + 0.02) { const d = this.songData(this.song, mode); if (d.pickup) this.fxPlay(d.pickup, b - bar / 4, 'pickup'); }
      this.play(first, b, mode, !isFill(first), fillOff);
    }
    this.key = key;
  }
  this.q = this.q.filter(it => it.end + TAIL > now); this.fx = this.fx.filter(f => f.end > now);
  this.extend(now + 0.6, mode);
};

const K = { SYN, FM_CH, PCM_CH, BGM_GAIN, BOSS_GAP, BREAK_LEAD, TAIL, PHRASE, TAIL_EVERY, FILL_PRE, leadNeeded, XF0, XF, isFill, SONGS, PATCH, PART, DRUM, STAGE_CHAINS, BOSS_CHAINS, parseChain, bar, chord, score, bakeSong, bakeNow, prebake, bakeSlice, baked, finishSong, arrange, Player };
if (typeof module !== 'undefined' && module.exports) module.exports = K; else root.BGMKIT = K;
})(typeof window !== 'undefined' ? window : this);
