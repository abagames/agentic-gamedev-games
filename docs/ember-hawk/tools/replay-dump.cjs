// プレイ記録を再生し、刻みごとに「画面から読める状態（vis）」と人の入力を書き出す。ボットの合わせ込みの材料。
// 使い方: node tools/replay-dump.cjs <review.zip> <snapshot-dir> --run N --out dump.json
// 出力: { seed, rows: [{ t, inp, p, en, eb, warn }], hits, kills }。刻み i の行は、その刻みの入力を与える直前の状態。
const fs = require('fs'), os = require('os'), path = require('path');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const a = process.argv.slice(2), opt = k => { const i = a.indexOf('--' + k); return i < 0 ? null : a[i + 1]; };
const [zip, snap] = a, runN = +(opt('run') || 1), out = opt('out');
if (!zip || !snap || !out) { console.error('usage: node tools/replay-dump.cjs <review.zip> <snapshot-dir> --run N --out dump.json'); process.exit(2); }
const buf = fs.readFileSync(zip), files = {};
for (let at = 0; at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50;) { const size = buf.readUInt32LE(at + 18), nl = buf.readUInt16LE(at + 26), ex = buf.readUInt16LE(at + 28), s = at + 30 + nl + ex; files[buf.slice(at + 30, at + 30 + nl).toString()] = buf.slice(s, s + size).toString(); at = s + size; }
const session = JSON.parse(files['session.json']), rep = JSON.parse(files[session.runs.find(r => r.run === runN).replay]);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-dump-'));
for (const f of ['index.html', 'style.css', 'sfx.js', 'bgm.js', 'levels.js']) if (fs.existsSync(path.join(snap, f))) fs.copyFileSync(path.join(snap, f), path.join(work, f));
fs.writeFileSync(path.join(work, 'main.js'), fs.readFileSync(path.join(snap, 'main.js'), 'utf8').replace('window.__proto = {', 'window.__proto = { __tick: inp => tickOnce(inp),'));
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  await p.goto('file://' + path.join(work, 'index.html')); await p.waitForTimeout(600); await p.evaluate(() => (window.__proto.setPaused ? window.__proto.setPaused(true) : document.getElementById('bPause').click()));
  const chk = await p.evaluate(rep => window.__proto.replayRun(rep), rep);
  if (chk.mismatch !== null) { console.error('写しでずれた'); process.exit(1); }
  const d = await p.evaluate(rep => {
    const P = window.__proto, r1 = v => typeof v === 'number' ? Math.round(v * 10) / 10 : v, rows = []; const s0 = rep.seed, sd = s0 && typeof s0 === 'object' ? s0.seed : s0, lv = s0 && s0.level || 0; if (P.loadLevel) P.loadLevel(lv); P.reset(sd); let k = 0, cur = [0, 0, 0];
    const pids = new WeakMap(); let nid = 0;
    for (let t = 0; t < rep.ticks; t++) {
      while (k < rep.inputs.length && rep.inputs[k][0] <= t) cur = rep.inputs[k++][1];
      const v = P.vis(); rows.push({ t: +v.t.toFixed(3), inp: cur.slice(0, 2), p: v.p.map(r1), en: v.en.map(e => e.map(r1)), eb: v.eb.map(e => e.map(r1)), warn: v.warn.map(e => e.map(r1)) });
      P.__tick(cur);
    }
    const g = P.game; return { seed: sd, level: lv, rows, hits: g.log.hitSrc, contacts: g.log.contacts, kills: g.log.kills, enemies: g.log.enemies, bossParts: g.log.bossParts, boss: g.log.boss };
  }, rep);
  await b.close(); fs.rmSync(work, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify(d)); console.log(`${d.rows.length} 刻み → ${out}`);
})();
