// node tests/flow.cjs — K5 and F4, S8: no start-up card (the page opens on the title), the attract run (starts after 10 s on the title, plays a
// wave of its own silently, leaves the records, the best score and the review kit alone, and any press ends it), the
// music's state on every screen, and the wipe between screens in the live loop. Frames in evidence/flow/.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const OUT = path.join(__dirname, '..', 'evidence', 'flow'); fs.mkdirSync(OUT, { recursive: true });
const URL0 = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 700 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const T = (f, a) => p.evaluate(f, a), adv = (n) => p.evaluate((n) => __test.advance(n), n), key = async (k) => { await p.keyboard.press(k); await adv(1); };
  const must = (c, m) => { if (!c) throw new Error(m); };
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  // 1. the page opens on the title (no start-up card, 2026-11-24); the first press acts on the title
  await p.goto(URL0 + '?manual=1&attract=1&seed=5');
  await T(() => { localStorage.clear(); localStorage.setItem('swath.save', JSON.stringify({ v: 1, hi: 1234, opened: 0, rec: {}, opt: {}, unlocks: {} })); });
  await p.reload(); await adv(30);
  must(await T(() => __test.mode) === 'title', 'the page did not open on the title');
  await key('ArrowDown'); await key('Enter');
  { const m = await T(() => __test.menus); must(m.length === 1 && m[0] === 'options', 'the first press did not act on the title: ' + JSON.stringify(m)); }
  must((await T(() => __test.music)).mode === 'title', 'title music state');
  await key('Escape'); await key('ArrowUp'); must((await T(() => __test.menus)).length === 0, 'OPTIONS did not close');
  // 2. idle on the title: the attract run
  await adv(560); must(await T(() => __test.mode) === 'title', 'attract started too soon');
  for (let i = 0; i < 30 && await T(() => __test.mode) === 'title'; i++) await adv(20);
  must(await T(() => __test.mode) === 'attract', 'no attract run after 10 s');
  must(await T(() => __test.quiet), 'attract field not silent'); must((await T(() => __test.music)).mode === 'attract', 'attract music state');
  const w0 = await T(() => __test.state.wave), t0 = await T(() => __test.state.t);
  must(w0 >= 5, 'attract shows wave ' + w0 + ' (meant a later wave)');
  await adv(900); must(await T(() => __test.state.t) - t0 >= 899 || await T(() => __test.mode) === 'title', 'attract run did not play');
  await shot('attract');
  await key('ArrowLeft'); must(await T(() => __test.mode) === 'title' && !await T(() => __test.quiet), 'a press did not end the attract run');
  must((await T(() => __test.menus)).length === 0 && await T(() => __test.state) === null, 'the press did more than end the attract run');
  // left to its end, it comes back to the title by itself
  for (let i = 0; i < 40 && await T(() => __test.mode) !== 'attract'; i++) await adv(30);
  must(await T(() => __test.mode) === 'attract', 'second attract run');
  for (let i = 0; i < 60 && await T(() => __test.mode) === 'attract'; i++) await adv(100);
  must(await T(() => __test.mode) === 'title', 'attract run did not end by itself');
  { const sv = JSON.parse(await T(() => localStorage.getItem('swath.save'))); must(sv.hi === 1234 && Object.keys(sv.rec).length === 0, 'attract wrote a record: ' + JSON.stringify(sv)); }
  // 3. a run: music state on each screen; pause lowers it; the end says lost or won
  await key('Enter'); must(await T(() => __test.mode) === 'play', 'START');
  must((await T(() => __test.music)).mode === 'ship', 'ship music');
  await adv(20); await key('Enter'); await adv(5); must((await T(() => __test.music)).mode === 'wave', 'wave music');
  await key('Escape'); { const m = await T(() => __test.music); must(m.pause && m.low, 'pause music: ' + JSON.stringify(m)); } await key('Escape');
  await T(() => __test.scenes.over()); { const m = await T(() => __test.music); must(m.mode === 'end' && m.win === false, 'lost music: ' + JSON.stringify(m)); }
  await T(() => __test.scenes.cleared()); { const m = await T(() => __test.music); must(m.mode === 'end' && m.win === true, 'cleared music: ' + JSON.stringify(m)); }
  // 4. the live loop: the page on the title, the first Enter starts a run, the wipe under way, then gone
  await p.goto(URL0 + '?seed=5'); await p.waitForTimeout(400);
  must(await T(() => __test.mode) === 'title', 'live: not on the title');
  await p.keyboard.press('Enter'); await p.waitForTimeout(90); { const w = await T(() => __test.wipe); must(w >= 0 && w < 14, 'live: no wipe into the ships (' + w + ')'); } await shot('wipe');
  await p.waitForTimeout(400); must(await T(() => __test.wipe) >= 14, 'live: wipe did not end');
  await b.close();
  if (errs.length) { console.log('flow FAIL page errors\n' + errs.join('\n')); process.exit(1); }
  console.log('flow ok (title first, attract from wave ' + w0 + ', music states, wipe)');
})().catch(e => { console.log('flow FAIL ' + e.message); process.exit(1); });
