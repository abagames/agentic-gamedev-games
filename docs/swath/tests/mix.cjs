// node tests/mix.cjs — the sound at the output (backlog S1, S4, S5). The page's own kit is rendered offline from
// the events each scene really produced. Fails if:
//   - any sample reaches full scale with the master chain on (S1);
//   - the game asks for a sound the kit does not have (the start of F3's event contract);
//   - a hit in the dense scenes is not at least 6 dB above everything else playing under it, music included
//     (S4; both measured before the master chain, over the 300 ms from the hit, the rest as ducked by the hit);
//   - a scene has no music (S2);
//   - wave 19's texture is not at least 6 dB above wave 1's (S5: the two must not sound alike).
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html') + '?manual=1&seed=3');
  const fails = [], tex = {};
  for (const name of ['wave1', 'wave19', 'bell', 'boss']) {
    const r = await p.evaluate(async (name) => {
      const log = [], real = SFX.play, realM = SFX.music, known = SFX.classes; let on = true;
      SFX.play = (n, a) => { if (on && __test.state) log.push([__test.state.t / 60, n, a]); };
      SFX.music = (m) => { if (on && __test.state) log.push([__test.state.t / 60, '@music', m]); };
      let t0, t1;
      if (name === 'wave1') { __test.scenes.wave1(); __test.state.p.hp = 99; t0 = __test.state.t; __test.advance(420); t1 = __test.state.t; } else ({ t0, t1 } = __test.perfScene(name));   // wave 1: seven seconds from its seventh, the ship standing still
      on = false; SFX.play = real; SFX.music = realM;
      const ev = log.filter(e => e[0] >= t0 / 60).map(e => [e[0] - t0 / 60, e[1], e[2]]), secs = (t1 - t0) / 60 + 1;
      const count = {}; for (const e of ev) if (e[1] !== '@music') count[e[1]] = (count[e[1]] || 0) + 1;
      const hurts = ev.filter(e => e[1] === 'hurt').map(e => e[0]).filter(t => t < secs - 0.4);
      return { secs, count, unknown: Object.keys(count).filter(n => !(n in known)), hurts: hurts.length,
        raw: await SFX.render(ev, secs, { limit: false }), out: await SFX.render(ev, secs, { at: hurts }),
        must: await SFX.render(ev, secs, { only: 0, limit: false, at: hurts }), under: await SFX.render(ev, secs, { mute: 0, limit: false, at: hurts }), texture: await SFX.render(ev, secs, { only: 2 }), music: await SFX.render(ev, secs, { only: 3 }) };
    }, name);
    console.log(name, r.secs.toFixed(1) + ' s', 'calls per second:', Object.entries(r.count).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + (v / r.secs).toFixed(1)).join(', '));
    console.log('  no chain   peak ' + r.raw.peakDb + ' dBFS, loudest 400 ms ' + r.raw.loudest400msDb + ' dB');
    console.log('  with chain peak ' + r.out.peakDb + ' dBFS, loudest 400 ms ' + r.out.loudest400msDb + ' dB, mean ' + r.out.rmsDb + ' dB, samples at full scale ' + r.out.over + ', above 0.7: ' + r.out.above07 + '%');
    console.log('  texture alone: mean ' + r.texture.rmsDb + ' dB; music alone: mean ' + r.music.rmsDb + ' dB');
    if (r.music.rmsDb < -45) fails.push(name + ': no music');
    tex[name] = r.texture.rmsDb;
    if (r.hurts) { const d = r.must.at.map((v, i) => v - r.under.at[i]), min = Math.min(...d), mean = d.reduce((a, c) => a + c, 0) / d.length; console.log('  ' + r.hurts + ' hits: the hit is ' + mean.toFixed(1) + ' dB (least ' + min.toFixed(1) + ') above everything else under it'); if ((name === 'wave19' || name === 'bell') && min < 6) fails.push('a hit in ' + name + ' is only ' + min.toFixed(1) + ' dB above what plays under it'); }
    if (r.out.over > 0) fails.push(name + ': the output reaches full scale');
    if (r.unknown.length) fails.push(name + ': the game asked for sounds the kit lacks: ' + r.unknown.join(', '));
  }
  console.log('texture, wave 19 against wave 1: ' + (tex.wave19 - tex.wave1).toFixed(1) + ' dB');
  if (tex.wave19 - tex.wave1 < 6) fails.push('wave 19 texture is only ' + (tex.wave19 - tex.wave1).toFixed(1) + ' dB above wave 1');
  // (S8) the music on each screen, alone, at the output (with the chain): what each state does to the level. The end's
  // bed comes in after its jingle, so it is measured from 3 s; pause is a mid-run wave behind the filter, lowered
  const ST = { wave: { mode: 'wave', wave: 10, k: 0.5, r: 0.5 }, pause: { mode: 'wave', wave: 10, k: 0.5, r: 0.5, low: true, pause: true }, shop: { mode: 'shop' }, title: { mode: 'title' }, attract: { mode: 'attract' }, lost: { mode: 'end', win: false }, cleared: { mode: 'end', win: true } };
  const lv = await p.evaluate(async (ST) => { const o = {}; for (const [k, m] of Object.entries(ST)) { const ev = [[0, '@music', { mode: 'off' }]]; for (let t = 0.01; t < 9; t += 0.05) ev.push([t, '@music', m]); const r = await SFX.render(ev, 9, { only: 3, at: [3, 4.5, 6, 7.5] }); o[k] = +(r.at.reduce((a, c) => a + c, 0) / r.at.length).toFixed(1); } return o; }, ST);
  console.log('music by state, dB from 3 s: ' + Object.entries(lv).map(([k, v]) => k + ' ' + v).join(', '));
  for (const k of ['pause', 'shop', 'lost', 'cleared']) if (lv[k] > lv.wave - 6) fails.push(k + ' music is not 6 dB under a wave\'s');
  for (const k of Object.keys(lv)) if (lv[k] < -50) fails.push(k + ': no music');
  // (s28) the boss's fall at the output: the boss music, the final blow, five blasts, the fall, the jingle, the end's bed
  const fall = await p.evaluate(async () => { const B = { mode: 'wave', wave: 20, boss: true, k: 0.6, r: 0.5 }, ev = [[0, '@music', { mode: 'off' }]];
    for (let t = 0.01; t < 1; t += 0.05) ev.push([t, '@music', B]);
    ev.push([1, 'bossbreak', 0]); [10, 18, 26, 34, 42].forEach((f, i) => ev.push([1 + f / 60, 'bossblast', i])); ev.push([1 + 54 / 60, 'bossdown', 0], [1 + 96 / 60, 'clear', 0]);
    for (let t = 1; t < 1 + 132 / 60; t += 0.05) ev.push([t, '@music', { mode: 'outro' }]); for (let t = 1 + 132 / 60; t < 7; t += 0.05) ev.push([t, '@music', { mode: 'end', win: true }]);
    ev.sort((x, y) => x[0] - y[0]); return SFX.render(ev, 7, { at: [0.5, 1.2, 2, 3.2, 5.5] }); });
  console.log('boss fall: peak ' + fall.peakDb + ' dBFS, loudest 400 ms ' + fall.loudest400msDb + ' dB, at boss music / blow / fall / jingle / bed: ' + fall.at.join(' / ') + ', samples at full scale ' + fall.over);
  if (fall.over > 0) fails.push('the boss fall reaches full scale');
  // (s28) the run lost at the output: a wave-12 piece, the hit and the lost jingle at once, then the lost screen's bed
  const lost = await p.evaluate(async () => { const W = { mode: 'wave', wave: 12, k: 0.7, r: 0.5 }, ev = [[0, '@music', { mode: 'off' }]];
    for (let t = 0.01; t < 1; t += 0.05) ev.push([t, '@music', W]); ev.push([1, 'hurt', 0], [1, 'over', 0]);
    for (let t = 1; t < 7; t += 0.05) ev.push([t, '@music', { mode: 'end', win: false }]);
    ev.sort((x, y) => x[0] - y[0]); return SFX.render(ev, 7, { at: [0.5, 1.5, 2.2, 5.5] }); });
  console.log('run lost: peak ' + lost.peakDb + ' dBFS, at wave music / fall / chord / bed: ' + lost.at.join(' / ') + ', samples at full scale ' + lost.over);
  if (lost.over > 0) fails.push('the run lost reaches full scale');
  // (S11) the build's figure: each MAIN family at its fullest (three effects on) against the same wave without one. It
  // alone (famOnly) sits between 3 and 18 dB under (both measured over the whole render) the whole wave music, and grows from one effect to three
  const FN = ['stream', 'blast', 'field', 'edge', 'hoard'], FS = {}; FN.forEach((f, i) => { FS[f + '1'] = { mode: 'wave', wave: 10, k: 0.5, r: 0.5, fam: i, lv: 1 }; FS[f + '3'] = { mode: 'wave', wave: 10, k: 0.5, r: 0.5, fam: i, lv: 3 }; });
  const fl = await p.evaluate(async (ST) => { const o = {}; for (const [k, m] of Object.entries(ST)) { const ev = [[0, '@music', { mode: 'off' }]]; for (let t = 0.01; t < 9; t += 0.05) ev.push([t, '@music', m]); const r = await SFX.render(ev, 9, { only: 3, famOnly: true }); o[k] = r.rmsDb; } o.whole = (await SFX.render([[0, '@music', { mode: 'off' }]].concat(Array.from({ length: 180 }, (_, i) => [0.01 + i * 0.05, '@music', ST.stream1])).map((e, i) => i ? [e[0], e[1], Object.assign({}, e[2], { fam: -1 })] : e), 9, { only: 3 })).rmsDb; return o; }, FS);
  console.log('the build\'s figure alone, by MAIN family (effects on 1 / 3), dB: ' + FN.map(f => f + ' ' + fl[f + '1'] + ' / ' + fl[f + '3']).join(', ') + '; the whole wave music ' + fl.whole);
  const W = fl.whole; for (const f of FN) { if (fl[f + '3'] > W - 3) fails.push(f + ': its figure is within 3 dB of the whole music (' + fl[f + '3'] + ')'); if (fl[f + '3'] < W - 18) fails.push(f + ': its figure is more than 18 dB under the music (' + fl[f + '3'] + ')'); if (fl[f + '1'] > fl[f + '3'] + 0.5) fails.push(f + ': one effect on is louder than three'); }
  if (errs.length) fails.push('page errors: ' + errs.join('\n'));
  if (fails.length) throw new Error(fails.join('\n'));
  console.log('mix ok');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
