// 描画が規則に漏れないか: 同じ入力で「刻みごとに描く」と「描かない」の状態ハッシュを比べる。使い方: node docs/ember-hawk/tools/draw-test.cjs [版の場所]
// 入力は 52-ships s1 の 1 回目（GALE FALCON、農地）。116〜117.5 秒を描く。52-ships では描いた後方の区画が規則に入り、117 秒で分かれた（版を渡すと、その版で確かめる）。
const fs = require('fs'), path = require('path'), pw = require('playwright'), R = path.resolve(__dirname, '..') + '/';
const dir = path.resolve(process.argv[2] || R) + '/', D = R + 'playtests/52-ships/s1/';
const zip = fs.readdirSync(D).find(f => /\.zip$/.test(f)), buf = fs.readFileSync(D + zip), F = {}; let at = 0;
while (at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) { const n = buf.readUInt32LE(at + 18), l = buf.readUInt16LE(at + 26), x = buf.readUInt16LE(at + 28); F[buf.slice(at + 30, at + 30 + l)] = buf.slice(at + 30 + l + x, at + 30 + l + x + n).toString(); at += 30 + l + x + n; }
const rep = JSON.parse(F['replays/run-1.json']);
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errors = [];
  const run = async from => { const p = await b.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto('file://' + dir + 'index.html'); await p.waitForTimeout(400);
    const r = await p.evaluate(({ rep, from }) => { const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0; P.replayRun({ ...rep, ticks: 0, hashes: [], end: null }); P.loadShip(rep.seed.ship); P.reset(rep.seed.seed); P.setLives(99);
      let k = 0, cur = [0, 0, 0]; const h = []; for (let t = 0; t < 7080; t++) { while (k < rep.inputs.length && rep.inputs[k][0] <= t) { cur = rep.inputs[k][1]; k++; } P.replayTick(cur); if (from && t >= from) P.draw(); if ((t + 1) % 60 === 0) h.push(P.rulesHash()); } return h; }, { rep, from });
    await p.close(); return r; };
  const a = await run(0), c = await run(6960), i = a.findIndex((h, k) => h !== c[k]);
  console.log((i < 0 && !errors.length ? 'PASS' : 'FAIL') + ' 描いても描かなくても状態が同じ（' + a.length + ' 秒）' + (i < 0 ? '' : '、' + (i + 1) + ' 秒から違う') + (errors.length ? ' ' + errors[0] : ''));
  await b.close(); process.exit(i < 0 && !errors.length ? 0 : 1);
})();
