// プレイ記録（レビューキットの zip）を、遊んだ版（スナップショット）でヘッドレス Chromium に再生し、
// 1秒ごとの状態ハッシュがすべて一致するかを確かめる。ずれた回は「最初にずれた刻み」を報告し、証拠には使わない。
// 使い方: node tools/replay.cjs <review.zip> <snapshot-dir> [--json out.json] [--exclude a.zip,b.zip]
// 一致した回の記録（撃破・被弾・出方ごとの内訳など、ゲームの log）は --json に書き出す（集計とボットの合わせ込みに使う）。
const fs = require('fs'), path = require('path');
let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }

function readZip(file) { // stored (uncompressed) zip, as the review kit writes it
  const buf = fs.readFileSync(file), out = {};
  let at = 0;
  while (at + 30 <= buf.length && buf.readUInt32LE(at) === 0x04034b50) {
    const size = buf.readUInt32LE(at + 18), nameLen = buf.readUInt16LE(at + 26), extra = buf.readUInt16LE(at + 28);
    const name = buf.slice(at + 30, at + 30 + nameLen).toString('utf8'), start = at + 30 + nameLen + extra;
    out[name] = buf.slice(start, start + size).toString('utf8');
    at = start + size;
  }
  return out;
}
const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[++i]; else (opt._ = opt._ || []).push(args[i]);
const [zipFile, snapDir] = opt._ || [];
if (!zipFile || !snapDir) { console.error('usage: node tools/replay.cjs <review.zip> <snapshot-dir> [--json out.json] [--exclude a.zip,b.zip]'); process.exit(2); }
const files = readZip(zipFile), session = JSON.parse(files['session.json']);
const snap = JSON.parse(fs.readFileSync(path.join(snapDir, 'SNAPSHOT.json'), 'utf8'));
if (session.build !== snap.label || session.slug !== snap.slug) { console.error(`この記録は ${session.slug} ${session.build} のもの。${snap.slug} ${snap.label} では再生しない`); process.exit(1); }
const seen = new Set();
for (const z of (opt.exclude ? opt.exclude.split(',') : [])) { const s = JSON.parse(readZip(z)['session.json']); for (const r of s.runs) seen.add(`${r.startedAt}|${JSON.stringify(r.seed)}|${r.ticks}`); }

(async () => {
  const browser = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + path.resolve(snapDir, 'index.html'));
  await page.waitForTimeout(600);
  await page.evaluate(() => { const P = window.__proto; if (P.setPaused) P.setPaused(!P.paused); else document.getElementById('bPause').click(); }) // older saved builds have a pause button instead;
  const results = []; let excluded = 0;
  console.log(`${session.slug} ${session.build}  ${session.runs.length} 回（level ${session.level}、ダウンロード ${session.downloaded}）`);
  for (const r of session.runs) {
    if (seen.has(`${r.startedAt}|${JSON.stringify(r.seed)}|${r.ticks}`)) { excluded++; continue; }
    const rep = JSON.parse(files[r.replay]);
    if (!rep.ticks || !(rep.hashes || []).length && !(rep.end && rep.end.hash)) { console.log(`  run ${r.run}  ${r.startedAt}  ${rep.ticks} 刻み  照合できるハッシュがないので使わない`); continue; }
    const out = await page.evaluate(rep => window.__proto.replayRun(rep), rep);
    const ok = out.mismatch === null;
    console.log(`  run ${r.run}  ${r.startedAt}  seed ${JSON.stringify(r.seed)}  ${rep.ticks} 刻み  ${ok ? `一致（ハッシュ ${out.checked} 個）` : `ずれ（最初にずれた刻み ${out.mismatch}）`}${r.abandoned ? '  途中で閉じた' : ''}`);
    console.log(`      記録: ${r.summary || '(まとめ行なし)'}`);
    if (ok) results.push({ run: r.run, startedAt: r.startedAt, seed: r.seed, ticks: rep.ticks, summary: r.summary, abandoned: r.abandoned, game: out.game, log: out.log });
  }
  if (excluded) console.log(`  以前の zip と重なる ${excluded} 回は除いた`);
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
  if (opt.json) { fs.mkdirSync(path.dirname(path.resolve(opt.json)), { recursive: true }); fs.writeFileSync(opt.json, JSON.stringify({ session, runs: results }, null, 1)); console.log(`書き出し: ${opt.json}`); }
  await browser.close();
  process.exit(results.length === session.runs.length - excluded ? 0 : 1);
})();
