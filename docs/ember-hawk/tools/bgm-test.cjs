// 曲（bgm.js）の検証。SOUND_DESIGN.md 9章。
// 使い方: node tools/bgm-test.cjs [--wav] [--no-browser]
//   --wav        全部の段と、第1面を通した曲（ボス戦の段階は仮の時刻）を reports/bgm/ に WAV で書き出す
//   --no-browser ブラウザでの確認（B1〜B3）を飛ばす（Playwright が要らない）
// 結果は reports/bgm-test.json。
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const B = require(path.join(root, 'bgm.js'));
const SYN = B.SYN, WAV = process.argv.includes('--wav'), NOBROWSER = process.argv.includes('--no-browser');
// 面の区間とボスの時刻（曲の側に同じ数字を二重に持たないので、ここでも面のデータ levels.js から読む）
const LEVEL = require(path.join(root, 'levels.js'))[+((process.argv.join(' ').match(/--level (\d+)/) || [])[1] || 0)], SONG = LEVEL.music, BOSS = LEVEL.bossMusic || 'boss', SECTIONS = LEVEL.sections;
const BOSS_T = LEVEL.bossT;
const checks = [], info = {};
const check = (id, name, ok, detail) => { checks.push({ id, name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`); };
const hash = y => crypto.createHash('sha256').update(Buffer.from(y.buffer, y.byteOffset, y.byteLength)).digest('hex').slice(0, 16);

/* ---------- 楽譜 ---------- */
{
  const bad = [];
  for (const [sn, S] of Object.entries(B.SONGS)) for (const [id, seg] of Object.entries(S.segs)) {
    for (const k of ['lead', 'drums', 'chords']) if (seg[k].length !== seg.bars) bad.push(`${sn}/${id} ${k} が ${seg[k].length} 小節`);
    seg.lead.forEach((x, i) => { const L = B.bar(x).len; if (L !== 16) bad.push(`${sn}/${id} 旋律 ${i + 1}小節目 ${L}`); });
    seg.drums.forEach((P, i) => { for (const k in P) { if (P[k].length !== 16) bad.push(`${sn}/${id} ドラム ${i + 1}小節目 ${k}`); if (!B.DRUM[k]) bad.push(`${k} がない`); } });
    for (const tk of seg.tracks || []) { if (tk.bars.length !== seg.bars) bad.push(`${sn}/${id} ${tk.part} が ${tk.bars.length} 小節`); tk.bars.forEach((x, i) => { const L = B.bar(x).len; if (L !== 16) bad.push(`${sn}/${id} ${tk.part} ${i + 1}小節目 ${L}`); }); }
    for (const pt of [seg.bass, seg.arp]) if (pt && !Array.isArray(pt) && pt.length !== 16) bad.push(`${sn}/${id} 音型の長さ`);
  }
  for (const c of [...Object.values(B.STAGE_CHAINS)]) for (const x of c) for (const sn of Object.keys(B.SONGS)) if (sn !== 'boss' && sn !== 'final' && x !== '|' && !B.SONGS[sn].segs[x]) bad.push('段がない ' + sn + '/' + x);
  for (const c of Object.values(B.BOSS_CHAINS)) for (const x of c) for (const sn of ['boss', 'final']) if (x !== '|' && !B.SONGS[sn].segs[x]) bad.push('段がない ' + sn + '/' + x);
  check('A0', '楽譜がそろっている（どの小節も16分音符16個、段の並びの名前が全部ある）', bad.length === 0, bad.slice(0, 6).join(', ') || undefined);
}
check('T1', 'テンポが速い（道中、ボスとも 140BPM 以上）', Object.values(B.SONGS).every(x => x.bpm >= 140), `道中 ${B.SONGS[SONG].bpm} / ボス ${B.SONGS.boss.bpm}`);
{
  // 主役が途切れない: フィル以外の段は、16分の 75% 以上で旋律か低音弦のリフが鳴る
  const rows = {}; let ok = true;
  for (const [sn, S] of Object.entries(B.SONGS)) for (const [id, seg] of Object.entries(S.segs)) {
    if (B.isFill(id)) continue;
    const on = new Set(); for (const bars of [seg.lead, ...(seg.tracks || []).filter(t => t.part === 'riff').map(t => t.bars)]) bars.forEach((x, b) => { for (const [s0, l] of B.bar(x).notes) for (let i = s0; i < s0 + l; i++) on.add(b * 16 + i); });
    const q = sn + '/' + id; rows[q] = +(on.size / (seg.bars * 16)).toFixed(2); if (rows[q] < 0.75) ok = false;
  }
  check('T2', '旋律かリフがほとんど途切れない（フィル以外の段で 16分の 75% 以上）', ok, rows);
}

/* ---------- 焼いた素材 ---------- */
const baked = { era: {}, raw: {} };
for (const mode of ['era', 'raw']) for (const n of Object.keys(B.SONGS)) { const t = Date.now(); baked[mode][n] = B.bakeNow(n, mode === 'era'); info[`bake_ms_${mode}_${n}`] = Date.now() - t; }
{
  const again = B.bakeNow('stage', true), a = baked.era.stage;
  check('A1', '同じ条件で焼くと同じ音になる（決まった素材）', Object.keys(a.segs).every(id => hash(a.segs[id]) === hash(again.segs[id])));
}
{
  const bad = [];
  for (const mode in baked) for (const n in baked[mode]) { const d = baked[mode][n]; for (const [id, y] of Object.entries(d.segs)) {
    if (!y.every(Number.isFinite)) bad.push(`${mode}/${n}/${id} 数でない値`);
    const want = Math.round((B.SONGS[n].segs[id].bars * d.bar + B.TAIL) * SYN); if (y.length !== want) bad.push(`${mode}/${n}/${id} 長さ`);
  } }
  check('A2', '全部の段が数として正しく、長さは小節分＋余韻', bad.length === 0, bad.slice(0, 5).join(', ') || `${Object.values(baked.era).reduce((n, d) => n + Object.keys(d.segs).length, 0)} 段 × 2 質感`);
}

{
  // 句の切れ目の余韻: 切れ目の手前（XF0 前から XF の間、移る区間）で元の段と同じ値。余韻の中に音がある
  const bad = []; let n = 0;
  for (const mode in baked) for (const sn in baked[mode]) { const d = baked[mode][sn];
    for (const [id, T] of Object.entries(d.tails)) for (const [j, t] of Object.entries(T)) { n++;
      const seg = d.segs[id], w = Math.round(B.XF * SYN); let mx = 0;
      for (let i = 0; i < w; i++) mx = Math.max(mx, Math.abs(seg[t.off + i] - t.y[i]));
      let e = 0; for (let i = w; i < t.y.length; i++) e = Math.max(e, Math.abs(t.y[i]));
      if (mx > 1e-4) bad.push(`${mode}/${id}@${j} 差 ${mx.toExponential(1)}`); if (e < 0.01) bad.push(`${mode}/${id}@${j} 余韻なし`);
      for (const B8 of ['A', 'A2', 'A3', 'B', 'B2', 'C', 'C2', 'bA', 'bA2', 'bB', 'bB2', 'bC', 'bC2']) if (!d.tails[B8] && d.segs[B8]) bad.push(`${B8} の余韻がない`);
    } }
  check('A3', '句の切れ目の余韻は、移る区間で元の段と同じ値（継ぎ目が出ない）、余韻に音がある', bad.length === 0, bad.slice(0, 4).join(', ') || `${n} か所`);
}

/* ---------- 発音の数 ---------- */
{
  const bad = [], counts = {};
  for (const [sn, S] of Object.entries(B.SONGS)) for (const [id, seg] of Object.entries(S.segs)) {
    const sc = B.score(seg); counts[id] = sc.fm.length;
    if (sc.fm.length > B.FM_CH) bad.push(`${id} FM ${sc.fm.length}音`);
    for (const tk of sc.fm) for (let i = 1; i < tk.notes.length; i++) if (tk.notes[i][0] <= tk.notes[i - 1][0]) bad.push(`${id}/${tk.part} 同じ発音で重なる`);
    const g = new Set(sc.hits.map(h => B.DRUM[h[1]][0])); if (g.size > B.PCM_CH) bad.push(`${id} ドラム ${g.size}組`);
  }
  info.fmVoices = counts;
  check('A4', `FM は ${B.FM_CH} 音以内（1つの発音に音が重ならない）、ドラムは ${B.PCM_CH} 組以内`, bad.length === 0, bad.join(', ') || counts);
}

/* ---------- 区間と段の対応 ---------- */
{
  const missing = SECTIONS.filter(s => s[3] !== 'boss' && !B.STAGE_CHAINS[s[0]]).map(s => s[0]);
  check('A6', 'main.js の全区間に段の並びがある', !missing.length, missing.join(', ') || undefined);
}
// 仮のボス戦: 25秒で第2段階、40秒で第3段階、55秒で撃破、その4秒後に結果
const BOSS_SIM = { ph2: BOSS_T + 25, ph3: BOSS_T + 40, down: BOSS_T + 55 };
const simState = t => ({ song: SONG, bossSong: LEVEL.bossMusic, state: t >= BOSS_SIM.down + 4 ? 'result' : 'play', sections: SECTIONS, bossT: BOSS_T,
  bossPhase: t < BOSS_T ? 0 : t < BOSS_SIM.ph2 ? 1 : t < BOSS_SIM.ph3 ? 2 : 3, bossResult: t >= BOSS_SIM.down ? 'down' : '' });
{
  const seq = []; let bad = [];
  for (let t = 0; t < BOSS_SIM.down + 6; t += 1 / 60) {
    const w = B.arrange(t, simState(t));
    if (!seq.length || seq[seq.length - 1][1] !== w.sec) seq.push([+t.toFixed(2), w.sec]);
    if (t >= BOSS_T && t < BOSS_T + B.BOSS_GAP && w.song) bad.push('出現の間に曲');
    if (t >= BOSS_SIM.down && w.song) bad.push('撃破のあとに曲');
  }
  info.arrangement = seq;
  const breaks = seq.filter(s => s[1].startsWith('溜め')).length, peaks = SECTIONS.filter(s => s[3] === 'peak').length;
  const leads = seq.filter(s => s[1].startsWith('つなぎ')).length, needL = SECTIONS.filter((s, i) => i && s[3] !== 'peak' && s[3] !== 'boss' && B.leadNeeded(SECTIONS[i - 1][0], s[0])).length;
  check('A7', `山場の前ごとに溜め（${peaks}回）、ほかの曲の変わる区間の前につなぎ（${needL}回）、ボスの出現の間と撃破のあとは曲なし`, breaks === peaks && leads === needL && !bad.length, seq.map(s => s.join(' ')).join(' / '));
}

/* ---------- 鳴らし方（偽の AudioContext で、ゲームと同じ Player を毎フレーム動かす） ---------- */
class Param {
  constructor(v) { this.v0 = v; this.ev = []; }
  set value(v) { this.v0 = v; } get value() { return this.v0; }
  setValueAtTime(v, t) { this.ev.push(['set', v, t]); } linearRampToValueAtTime(v, t) { this.ev.push(['lin', v, t]); }
  setTargetAtTime(v, t, tc) { this.ev.push(['tgt', v, t, tc]); } cancelScheduledValues(t) { this.ev = this.ev.filter(e => e[2] < t); }
  at(t) {
    let v = this.v0, tp = 0, tg = null;
    const val = (g, x) => g.to + (g.from - g.to) * Math.exp(-(x - g.t0) / g.tc);
    for (const e of this.ev) {
      if (e[0] === 'lin') { if (tg) { v = val(tg, tp); tg = null; } if (t < e[2]) return v + (e[1] - v) * Math.max(0, t - tp) / Math.max(1e-9, e[2] - tp); v = e[1]; tp = e[2]; continue; }
      if (t < e[2]) break;
      if (tg) v = val(tg, e[2]);
      if (e[0] === 'set') { v = e[1]; tg = null; } else tg = { from: v, to: e[1], t0: e[2], tc: e[3] };
      tp = e[2];
    }
    return tg ? val(tg, t) : v;
  }
}
class FakeCtx {
  constructor() { this.srcs = []; this.dest = { kind: 'dest' }; }
  createGain() { const g = { gain: new Param(1), connect(n) { g.out = n; return n; } }; return g; }
  createBuffer(ch, len, sr) { return { length: len, sampleRate: sr, copyToChannel(x) { this.data = x; } }; }
  createBufferSource() { const s = { loop: false, connect(n) { s.out = n; return n; }, start(w, o) { s.when = w; s.off = o || 0; }, stop(w) { s.stopAt = w; } }; this.srcs.push(s); return s; }
}
function simulate(runs) {
  const ac = new FakeCtx(), p = new B.Player(ac, ac.dest);
  p.bake('era', true, [SONG, BOSS]);
  let now = 1;
  for (const run of runs) for (let t = run.from; t < run.to; t += 1 / 60) {
    now += 1 / 60;
    p.setMute(false, now);
    p.update(now, B.arrange(t, simState(t)), 'era', t);
  }
  return { ac, p, end: now };
}
{
  const OFF = 1; // 偽の時計はゲームの時刻 + 1秒（最初のプレイ）
  const { p } = simulate([{ from: 0, to: BOSS_SIM.down + 6 }, { from: 0, to: 45 }]);
  const L = p.log, starts = L.filter(e => e[1] === 'start'), segs = L.filter(e => e[1] === 'seg'), cuts = L.filter(e => e[1] === 'cut');
  info.playerLog = L.slice(0, 120);
  const bossStart = starts.find(s => s[2] === BOSS);
  check('B0', '偽の AudioContext で通すと、道中 → ボス → 終わり → 次のプレイで頭から鳴る', starts.length === 3 && starts[0][2] === SONG && bossStart && starts[2][2] === SONG,
    starts.map(s => `${s[0]}秒 ${s[2]}`).join(' / '));
  // 切り替えは小節の頭: 曲の始まりからの時間を小節で割る
  const off = [];
  // （09 の後から: つなぎは頭の拍を飛ばして短くするので、拍の頭。曲の拍の格子はそこで拍単位でずれてよい）
  for (const e of [...segs, ...cuts]) { const st = [...starts].reverse().find(s => s[0] <= e[0] + 1e-6), barS = 60 / B.SONGS[st[2]].bpm, k = (e[0] - st[0]) / barS; if (Math.abs(k - Math.round(k)) * barS > 0.002) off.push(e[0]); }
  // 切り替えは句の切れ目（4小節ごと、または段の終わり）。試聴のとき以外に小節の途中の句で切らない
  const notPhrase = cuts.filter(e => e[4] === 'bar');
  info.cutKinds = cuts.map(e => `${(e[0] - OFF).toFixed(1)} ${e[2]} ${e[4]}`);
  check('B0f', '区間の切り替えはすべて余韻のある切れ目（道中は4小節ごと、ボスは小節ごと、または段の終わり）。移った段の頭でクラッシュ', notPhrase.length === 0 && cuts.length > 0 && cuts.every(e => B.isFill(e[2]) || L.some(x => x[1] === 'crash' && Math.abs(x[0] - e[0]) < 1e-3)),
    info.cutKinds.join(' / '));
  check('B0b', '段の始まりと切り替えはすべて拍の頭', off.length === 0, `段 ${segs.length}回、切り替え ${cuts.length}回${off.length ? '、外れた ' + off.slice(0, 3) : ''}`);
  check('B0c', 'ボスの曲は出現の警告のあとに始まる', bossStart && bossStart[0] - OFF >= BOSS_T + B.BOSS_GAP - 0.02, bossStart && `${(bossStart[0] - OFF).toFixed(2)}秒`);
  // 山場の始まりとサビの頭のずれ（最初のプレイ）
  const peaks = SECTIONS.filter(s => s[3] === 'peak'), gaps = [];
  for (const [name, t0] of peaks) { const c = segs.find(e => (e[3] === 'C' || e[3] === 'C2' || e[3] === 'Cup') && e[0] - OFF > t0 - 2 && e[0] - OFF < t0 + 3); gaps.push(c ? +(c[0] - OFF - t0).toFixed(2) : null); }
  info.chorusOffset = gaps;
  check('B0d', 'サビの頭が山場の始まりから ±0.8秒以内（フィルのあと）', gaps.every(g => g !== null && Math.abs(g) <= 0.8), `ずれ ${gaps.join(', ')} 秒`);
  // 曲が鳴っている間に段の切れ目（無音）がない
  let hole = 0; const run1 = segs.filter(e => e[0] < starts[2][0]);
  for (let i = 1; i < run1.length; i++) { const prev = run1[i - 1], len = B.SONGS[prev[2]].segs[prev[3]].bars * 240 / B.SONGS[prev[2]].bpm; if (run1[i][2] === prev[2] && run1[i][0] - (prev[0] + len) > 0.002) hole++; }
  check('B0e', '同じ曲の段と段の間に隙間がない', hole === 0, `${hole} か所`);
  // 曲の変わる区間（つなぎの要る区間）の始まりと、移った段の頭の差。ボスの段階は、変わってから移るまで（次の小節の頭なので1小節以内）
  const lag = [];
  SECTIONS.forEach(([name, t0, , kind], i) => {
    if (kind === 'boss' || i === 0 || !B.leadNeeded(SECTIONS[i - 1][0], name)) return;
    const first = B.STAGE_CHAINS[name].filter(x => x !== '|')[0], c = segs.find(e => e[2] === SONG && e[3] === first && e[0] - OFF > t0 - 2 && e[0] - OFF < t0 + 7);
    lag.push([name, c ? +(c[0] - OFF - t0).toFixed(2) : null]);
  });
  const bossBar = 240 / B.SONGS.boss.bpm;
  for (const [ph, t0, seg] of [[2, BOSS_SIM.ph2, 'bB'], [3, BOSS_SIM.ph3, 'bC']]) { const c = segs.find(e => e[2] === BOSS && e[3] === seg && e[0] - OFF >= t0 - 0.01); lag.push(['ボス第' + ph + '段階', c ? +(c[0] - OFF - t0).toFixed(2) : null]); }
  info.sectionLag = lag;
  check('B0g', '曲の変わる区間では、移った段の頭が区間の始まりから ±0.25秒以内。ボスの段階は変わってから1小節以内', lag.every(([n, g]) => g !== null && (n.startsWith('ボス') ? g >= 0 && g <= bossBar + 0.05 : Math.abs(g) <= 0.25)),
    lag.map(([n, g]) => `${n} ${g}`).join(' / '));
}

{ // 大きな爆発のあいだ曲を下げる: 決めた深さまで下がり、戻る。浅いほうは、深く下げている途中を上書きしない
  const { p, end } = simulate([{ from: 0, to: 3 }]), g = p.dk.gain;
  p.duck(end, 0.5, 0.3, 0.6); p.duck(end + 0.1, 0.7, 0.12, 0.4);
  const v = [g.at(end - 0.01), g.at(end + 0.25), g.at(end + 0.6), g.at(end + 1.5)].map(x => +x.toFixed(2));
  p.duck(end + 2, 0.7, 0.12, 0.4); v.push(+g.at(end + 2.1).toFixed(2), +g.at(end + 3).toFixed(2));
  check('B0h 大きな爆発で曲が下がり、1 に戻る（浅い下げは深い下げを上書きしない）', v[0] === 1 && Math.abs(v[1] - 0.5) < 0.02 && v[2] > 0.5 && v[2] < 1 && v[3] > 0.98 && Math.abs(v[4] - 0.7) < 0.02 && v[5] > 0.98, v);
}

/* ---------- 大きさ（段ごと） ---------- */
const rmsOf = y => { let s = 0; for (let i = 0; i < y.length; i++) s += y[i] * y[i]; return Math.sqrt(s / y.length); };
const peakOf = y => { let p = 0; for (let i = 0; i < y.length; i++) p = Math.max(p, Math.abs(y[i])); return p; };
{
  const rows = {};
  for (const n of [SONG, BOSS]) for (const [id, y] of Object.entries(baked.era[n].segs)) rows[id] = [+rmsOf(y).toFixed(3), +peakOf(y).toFixed(3)];
  info.loudness = rows;
  check('C1', 'サビ（山場）は A（展開）と B（休み）より大きい、ボスは段階が進むほど大きい（RMS）', rows.C[0] > rows.A[0] && rows.A[0] > rows.B[0] && rows.bB[0] > rows.bA[0] && rows.bC[0] >= rows.bB[0], `B ${rows.B[0]} < A ${rows.A[0]} < C ${rows.C[0]} / ボス A ${rows.bA[0]} → B ${rows.bB[0]} → C ${rows.bC[0]}`);
  const maxPk = Math.max(...Object.values(rows).map(r => r[1]));
  check('C3', '全部の段で素材の山が 1 未満（割れない）', maxPk < 1, `最大 ${maxPk}（曲全体の大きさ ${B.BGM_GAIN} を掛ける前）`);
  console.log('  段ごとの大きさ [RMS, 山]:', JSON.stringify(rows));
}
{
  // 直流: 演算子の位相をずらした 1:1 の FM は直流を出し、飽和の余裕を食う
  const rows = {}; for (const n in baked.era) for (const [id, y] of Object.entries(baked.era[n].segs)) { let d = 0; for (let i = 0; i < y.length; i++) d += y[i]; rows[n + '/' + id] = +(d / y.length).toFixed(3); }
  check('C5', '全部の段で直流が 0.02 以内', Object.values(rows).every(v => Math.abs(v) <= 0.02), `最大 ${Math.max(...Object.values(rows).map(Math.abs))}`);
}
{
  const src = fs.readFileSync(path.join(root, 'bgm.js'), 'utf8').replace(/\/\/.*$/gm, ''); // 注釈は除く
  check('C4', '曲は規則の乱数 rnd() と Math.random を使わない', !/\brnd\(|Math\.random/.test(src));
}

/* ---------- WAV ---------- */
function wav(file, y, sr = SYN) {
  const b = Buffer.alloc(44 + y.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(y.length * 2, 40);
  for (let i = 0; i < y.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, y[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}
if (WAV) {
  const dir = path.join(root, 'reports', 'bgm'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (const mode in baked) for (const n in baked[mode]) for (const [id, y] of Object.entries(baked[mode][n].segs)) wav(path.join(dir, `seg-${mode}-${n}-${id}.wav`), y.map(v => v * B.BGM_GAIN));
  // 第1面を通した曲: 偽の AudioContext に予約された音を、そのまま足し合わせる
  const { ac, end } = simulate([{ from: 0, to: BOSS_SIM.down + 6 }]);
  const T = end + 2, y = new Float32Array(Math.ceil(T * SYN)), BL = 64;
  for (const s of ac.srcs) {
    const data = s.buffer && s.buffer.data; if (!data || s.when === undefined) continue;
    const chain = []; for (let n = s.out; n && n.gain; n = n.out) chain.push(n.gain);
    const i0 = Math.round(s.when * SYN), i1 = Math.min(y.length, s.stopAt !== undefined ? Math.round(s.stopAt * SYN) : y.length), o = Math.round(s.off * SYN);
    for (let i = i0; i < i1; i += BL) {
      let g = 1; for (const p of chain) g *= p.at(i / SYN); if (g < 1e-5) continue;
      for (let j = i; j < Math.min(i1, i + BL); j++) { let k = o + j - i0; if (s.loop) k %= data.length; else if (k >= data.length) break; y[j] += data[k] * g; }
    }
  }
  wav(path.join(dir, 'timeline-era.wav'), y.subarray(SYN)); // ゲームの時刻 0 から
  console.log(`WAV: ${dir}（timeline-era.wav が第1面を通した曲。ボス戦の段階は ${BOSS_SIM.ph2 - BOSS_T}秒・${BOSS_SIM.ph3 - BOSS_T}秒、撃破は ${BOSS_SIM.down - BOSS_T}秒の仮定）`);
}

/* ---------- ブラウザ ---------- */
(async () => {
  if (!NOBROWSER) {
    let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
    const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
    const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto('file://' + path.join(root, 'index.html') + (require(path.join(root, 'levels.js')).indexOf(LEVEL) ? '?lv=' + (require(path.join(root, 'levels.js')).indexOf(LEVEL) + 1) : ''));
    await page.waitForTimeout(600);
    await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
    // 規則の状態: 音なしで 600 刻み進めたハッシュと、音（曲あり）を出して進めたハッシュが同じ
    const h0 = await page.evaluate(() => { const P = window.__proto; P.setInput(0, 0); P.reset(5); P.step(600); return P.rulesHash(); });
    await page.evaluate(() => window.__proto.audioStart()); // sound is on from the start; a browser starts it at the first key press
    for (let i = 0; i < 160 && !(await page.evaluate(([a, b]) => window.__proto.bgm.ready.includes(a) && window.__proto.bgm.ready.includes(b), [SONG, BOSS])); i++) await page.waitForTimeout(250); // the level's piece and its boss's (REVERSE's first piece is baked between them since 73-quiet)
    const h1 = await page.evaluate(async () => { const P = window.__proto; P.setInput(0, 0); /* a person's input: the demo has no music (72-title on) */ P.reset(5); for (let i = 0; i < 20; i++) { P.step(30); P.bgm.tick(); await new Promise(r => setTimeout(r, 20)); } return P.rulesHash(); });
    const st = await page.evaluate(() => ({ cur: window.__proto.bgm.cur, want: window.__proto.bgm.want, log: window.__proto.bgm.log.slice(0, 10), ready: window.__proto.bgm.ready }));
    check('B1', 'ブラウザで曲を焼き終え、道中の曲が鳴り始める', st.ready.includes(SONG) && st.ready.includes(BOSS) && st.cur === SONG, JSON.stringify(st.log.slice(0, 4)));
    check('B2', '曲を鳴らしても規則の状態（ハッシュ）が変わらない', h0 === h1, `${h0} / ${h1}`);
    // 曲を止める（B）と一時停止で音量が 0 になり、ボスの区間へ飛ぶとボスの曲になる
    await page.evaluate(() => window.__proto.setMusic(false)); await page.evaluate(() => window.__proto.bgm.tick()); // MUSIC OFF in the settings (it was the B key until 71)
    const off = await page.evaluate(() => ({ cur: window.__proto.bgm.cur, want: window.__proto.bgm.want.song }));
    await page.evaluate(() => window.__proto.setMusic(true));
    await page.evaluate(() => { const P = window.__proto; P.warpTo(180); P.bgm.tick(); });
    const boss = await page.evaluate(() => ({ cur: window.__proto.bgm.cur, sec: window.__proto.bgm.want.sec }));
    check('B3', '曲を切ると止まり（設定の MUSIC）、ボスの区間へ飛ぶとボスの曲になる', off.want === null && boss.cur === BOSS && errors.length === 0, `切った: ${off.want} / 飛んだ先: ${boss.cur} ${boss.sec}${errors.length ? ' / エラー ' + errors.slice(0, 3).join('; ') : ''}`);
    // B4: 選ぶ画面から始めると（ページを開いた直後、または焼き終えたあと）、プレイの始まりと同時に前奏が鳴る（自動再生の制限がある、ふつうのブラウザで）
    const b2 = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), starts = [];
    for (const wait of [300, 8000]) {
      const pg = await b2.newPage(); pg.on('pageerror', e => errors.push(e.message));
      await pg.goto('file://' + path.join(root, 'index.html')); await pg.waitForTimeout(wait);
      await pg.keyboard.press('ArrowLeft'); await pg.waitForFunction(() => !!window.__proto.menu, null, { timeout: 20000 }); // the first key opens the choice (after PRESS START's 0.5 s on the title); Space starts the run
      const n0 = await pg.evaluate(() => window.__proto.bgm.log.length); await pg.keyboard.press('Space');
      await pg.waitForFunction(n0 => window.__proto.bgm.log.slice(n0).some(e => e[1] === 'start') && window.__proto.audio === 'running', n0, { timeout: 60000 });
      const r = await pg.evaluate(n0 => ({ log: window.__proto.bgm.log.slice(n0).find(e => e[1] === 'start'), demo: window.__proto.attract }), n0);
      starts.push({ wait, chain: r.log[3], t: r.log[4], demo: r.demo }); await pg.close(); // t: 曲を始めたときのゲームの時刻（AudioContext の時計は、重い環境では開くだけで数秒進むので使わない）
    }
    await b2.close();
    check('B4', '選ぶ画面から始めると、ゲームの時刻 0.1 秒以内に前奏の頭から曲が始まる', starts.every(x => x.t <= 0.1 && /^intro/.test(x.chain) && !x.demo) && !errors.length, starts);
    await browser.close();
  }
  fs.mkdirSync(path.join(root, 'reports'), { recursive: true });
  fs.writeFileSync(path.join(root, 'reports', 'bgm-test.json'), JSON.stringify({ checks, info }, null, 1));
  const fail = checks.filter(c => !c.ok).length;
  console.log(`${checks.length - fail}/${checks.length} 合格。reports/bgm-test.json`);
  process.exit(fail ? 1 : 0);
})();
