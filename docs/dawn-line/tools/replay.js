// Replays review-kit runs (a JSON downloaded with P from ?review=1) through a build's sim.js and checks the
// state hashes recorded in the browser. Prints one line per run plus figures that describe how the person
// played; --json writes them for tools/fit.js.
//   node docs/dawn-line/tools/replay.js <review.json>... [--sim <played build's sim.js>] [--json out.json]
//   [--chrome <URL of the played snapshot's index.html>]  (needs a server and CHROME, as the browser tools)
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const simPath = path.resolve(opt('--sim') || path.join(__dirname, '..', 'sim.js')), jsonOut = opt('--json');
const chromeUrl = opt('--chrome'); // replay inside headless Chrome, for builds before b6 (their sim used Math.sin etc.)
const S = require(simPath), M = require('./metrics.js');
const DT = 1 / 120;
// one run: replay, check hashes, compute the figures; runs the same in Node and (as source text) in a page
function replayRun(S, M, run) {
  const st = S.create({ seed: run.seed, zone: run.zone, startS: run.startS, course: run.course ?? 0 });
  const m = M.tracker(S);
  let k = 0, inp = { steer: 0, brake: false }, chk = 0, desync = null;
  for (let n = 0; n < run.end.steps; n++) {
    while (k < run.inp.length && run.inp[k][0] === n) { inp = { steer: run.inp[k][1], brake: run.inp[k][2] === 1 }; k++; }
    S.step(st, inp, 1 / 120); m.step(st, inp, 1 / 120); st.events.length = 0;
    if (chk < run.chk.length && run.chk[chk][0] === n + 1) { if (S.stateHash(st) !== run.chk[chk][1] && !desync) desync = n + 1; chk++; }
  }
  return { ok: !desync && S.stateHash(st) === run.end.hash, desyncStep: desync, ...m.result(st) };
}
(async () => {
  let page = null, browser = null;
  if (chromeUrl) {
    const { chromium } = require('playwright');
    browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    page = await browser.newPage(); await page.goto(chromeUrl); await page.waitForTimeout(1500);
    const src = fs.readFileSync(path.join(__dirname, 'metrics.js'), 'utf8');
    await page.evaluate(`window.__M = (() => { const module = { exports: {} }; ${src}; return module.exports; })()`);
  }
  const all = [];
  for (const f of args) {
    const log = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const run of log.runs) {
      const res = page ? await page.evaluate(`(${replayRun.toString()})(window.DawnSim, window.__M, ${JSON.stringify(run)})`) : replayRun(S, M, run);
      const r = { file: path.basename(f), build: log.build, seed: run.seed, startZone: run.zone, startS: run.startS, bot: run.bot, touch: run.touch, aborted: run.end.aborted, ...res };
      all.push(r);
      console.log(`${r.file} seed ${r.seed} ${r.ok ? 'replay ok' : 'DESYNC' + (r.desyncStep ? ' at step ' + r.desyncStep : ' at end')}${r.aborted ? ' (aborted)' : ''}  zone ${r.zone}  ${M.line(r)}`);
    }
  }
  if (browser) await browser.close();
  const good = all.filter((r) => r.ok && !r.aborted);
  if (good.length) console.log(`\n${good.length} valid runs:  ${M.line(M.pool(good))}`);
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(all, null, 1));
})();
