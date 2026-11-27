// node tests/save.cjs — T2: one versioned save. Under Node: a migration from each old key alone and from all of them,
// damaged and foreign texts refused, a newer version refused, the slots by path, a round trip of export and import, a
// reset that keeps the settings. In the browser: a page with the old keys migrates them once and plays on; a cleared
// run writes its record and level into the save; OPTIONS > SAVE exports, imports by drop and by paste with a confirm,
// resets with a confirm; a newer save is not written over; the run's first input names its save. Frame to evidence/save/.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
const SV = require('../save.js'), S = require('../core.js');
const URL0 = 'file://' + path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, '..', 'evidence', 'save'); fs.mkdirSync(OUT, { recursive: true });
let n = 0; const must = (c, m) => { n++; if (!c) throw new Error(m); };
const mem = (o) => { const m = new Map(Object.entries(o || {})); return { getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; };
const OPT = { music: 3, fx: 7, shake: 1, vib: 0, mute: 0, full: 0, bind: { u: 'KeyI' }, pbind: { ok: 0 }, dead: 4 };
const REC = { vector: { 'vector:0': { w: 12, c: 0, s: 5000 }, 'anvil:1': { w: 21, c: 2, s: 9e6 } } }.vector;

// ---- Node: migration from each old key
{ const L = SV.LEGACY;
  const one = (k, v) => { const st = mem({ [k]: v }), h = SV.open(st, '/docs/swath/index.html', 5); return { h, st }; };
  let r = one(L.hi, '777'); must(r.h.from === 'old keys' && r.h.save.hi === 777 && r.h.save.opened === 0, 'migrate: swath.hi alone');
  must(JSON.parse(r.st.getItem('swath.save')).hi === 777 && r.st.getItem(L.hi) === '777', 'migrate: written once under the new key, the old key left');
  r = one(L.opened, '3'); must(r.h.save.opened === 3 && r.h.save.hi === 0, 'migrate: swath.level alone');
  r = one(L.opened, '9'); must(r.h.save.opened === 5, 'migrate: levels bounded to C.LEVELS');
  r = one(L.rec, JSON.stringify(REC)); must(r.h.save.rec['anvil:1'].c === 2 && r.h.save.rec['vector:0'].w === 12, 'migrate: swath.rec.v1 alone');
  r = one(L.opt, JSON.stringify(OPT)); must(r.h.save.opt.music === 3 && r.h.save.opt.bind.u === 'KeyI', 'migrate: swath.opt.v1 alone');
  r = one(L.rec, '{not json'); must(r.h.from === 'old keys' && Object.keys(r.h.save.rec).length === 0, 'migrate: a damaged old key gives an empty part, not a failure');
  const all = mem({ [L.hi]: '42', [L.opened]: '2', [L.rec]: JSON.stringify(REC), [L.opt]: JSON.stringify(OPT) }), h = SV.open(all, '/x/', 5);
  must(h.save.hi === 42 && h.save.opened === 2 && h.save.rec['anvil:1'].s === 9e6 && h.save.opt.fx === 7 && h.save.v === SV.VERSION, 'migrate: all four old keys');
  const again = SV.open(all, '/x/', 5); must(again.from === 'saved' && JSON.stringify(again.save) === JSON.stringify(h.save), 'migrate: the second load reads the save, not the old keys');
  must(SV.open(mem(), '/x/', 5).from === 'new', 'a browser with nothing: a new save'); }
// ---- refused and cleaned
{ must(SV.parse('nonsense').refused && SV.parse('[1,2]').refused && SV.parse('{"hi":3}').refused, 'parse: foreign texts refused');
  const newer = JSON.stringify({ v: SV.VERSION + 1, hi: 5 }); must(/NEWER/.test(SV.parse(newer).refused), 'parse: a newer version refused');
  const st = mem({ 'swath.save': newer }), h = SV.open(st, '/x/', 5);
  must(h.from === 'refused' && !h.writable && h.save.hi === 0, 'open: a newer save gives a fresh save in memory');
  h.save.hi = 99; must(!SV.write(st, h) && st.getItem('swath.save') === newer, 'open: a newer save is never written over');
  const dirty = SV.parse(JSON.stringify({ v: 1, hi: -5, opened: 'x', rec: { 'Bad Key': { w: 3 }, 'vector:1': { w: 'a', c: 2.7, s: 10 } }, extra: 1 }), 5).save;
  must(dirty.hi === 0 && dirty.opened === 0 && !dirty.rec['Bad Key'] && dirty.rec['vector:1'].w === 0 && dirty.rec['vector:1'].c === 2 && dirty.extra === undefined, 'parse: only known fields of the right shape are kept');
  const noStore = SV.open({ getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } }, '/x/', 5);
  must(noStore.from === 'no storage' && !noStore.writable, 'open: no storage, a save in memory'); }
// ---- slots, export and import, reset
{ must(SV.slotOf('/tmp/snapshots/swath/39-t1/index.html') === 'play' && SV.slotOf('/tmp/snapshots/swath/39-t1/') === 'play', 'slot: a snapshot plays on the play slot');
  must(SV.slotOf('/docs/swath/index.html') === 'main' && SV.slotOf('/swath/') === 'main' && SV.slotOf('/tmp/snapshots/other/01-a/') === 'main', 'slot: the working copy and a release on the main slot');
  const st = mem(), snap = SV.open(st, '/tmp/snapshots/swath/39-t1/index.html', 5), work = SV.open(st, '/docs/swath/index.html', 5);
  snap.save.hi = 11; SV.write(st, snap); work.save.hi = 22; SV.write(st, work);
  must(SV.open(st, '/tmp/snapshots/swath/40-x/', 5).save.hi === 11 && SV.open(st, '/docs/swath/', 5).save.hi === 22, 'slot: snapshots and the working copy kept apart; one snapshot\'s save carries to the next');
  const s0 = SV.migrate({ v: 1, hi: 123, opened: 4, rec: REC, opt: OPT, unlocks: { ship_x: 1 } }, 5), text = SV.exportText(s0, 't1');
  must(JSON.parse(text).magic === SV.MAGIC && JSON.parse(text).build === 't1', 'export: a file of its own kind, naming the build');
  must(JSON.stringify(SV.parse(text, 5).save) === JSON.stringify(s0), 'export and import: a round trip');
  must(JSON.stringify(SV.parse(JSON.stringify(s0), 5).save) === JSON.stringify(s0), 'import: a bare save text too');
  const z = SV.reset(s0); must(z.hi === 0 && z.opened === 0 && Object.keys(z.rec).length === 0 && Object.keys(z.unlocks).length === 0 && z.opt.music === 3, 'reset: records, levels, best and unlocks gone, settings kept');
  const k = SV.sum(s0); must(k.ships === 2 && k.kept === 2 && k.clears === 2 && k.opened === 4, 'sum'); }
// ---- v3: ships opened by their own achievement (G3), each ship's levels (N2), v1 and v2 saves kept
{ const U = require('../unlocks.js'), IDX = Object.fromEntries(S.SHIPS.map((sh, i) => [sh.id, i])), f = SV.fresh();
  const open = (sv) => S.SHIPS.filter((sh, i) => SV.shipOpen(sv, sh.id, i, U.FIRST)).length;
  must(open(f) === U.FIRST && U.COND.length === S.SHIPS.length - U.FIRST, 'G3: a new player has the first ' + U.FIRST + ' ships; every other ship has an achievement');
  const feats = Object.assign(U.track(S).f, { wset: ['pulse'], wtags: [['stream']] }); feats.best = 60000; feats.tough = 10;
  const got = SV.unlockRun(f, feats, U.COND, IDX, U.FIRST);
  must(got.join() === 'gilt' && f.unlocks.gilt === 1 && open(f) === U.FIRST + 1, 'G3: a multiplier of x50,000 opens GILT and nothing else: ' + got);
  must(f.prog.moth === 10, 'G3: the best progress kept for ships still shut');
  feats.tough = 5; SV.unlockRun(f, feats, U.COND, IDX, U.FIRST); must(f.prog.moth === 10, 'G3: progress keeps its best');
  must(SV.unlockRun(f, feats, U.COND, IDX, U.FIRST).length === 0, 'G3: an open ship is not opened twice');
  f.rec['vector:0'] = { w: 21, c: 1, s: 5 }; must(SV.levelOf(f, 'vector', 5) === 1 && SV.levelOf(f, 'anvil', 5) === 1, 'levels (after s24): a clear with any ship opens the next level for every ship');
  f.rec['vector:1'] = { w: 9, c: 0, s: 5 }; must(SV.levelOf(f, 'vector', 5) === 1, 'N2: flown at a level, not cleared: nothing opens');
  f.rec['vector:5'] = { w: 21, c: 1, s: 5 }; must(SV.levelOf(f, 'vector', 5) === 5, 'N2: never past the top');
  const v1 = SV.migrate({ v: 1, hi: 5, opened: 3, rec: REC }, 5); must(v1.allShips && open(v1) === S.SHIPS.length && SV.levelOf(v1, 'needle', 5) === 3 && v1.v === SV.VERSION, 'v1 save: every ship open, its levels open for every ship');
  const old = SV.open(mem({ [SV.LEGACY.opened]: '2' }), '/x/', 5); must(old.save.allShips && SV.levelOf(old.save, 'vector', 5) === 2, 'old keys: the same');
  const v2 = SV.migrate({ v: 2, marks: ['w10:stream', 'w15:stream'], rec: {}, allShips: false }, 5); must(open(v2) === 12 && !v2.allShips, 'v2 save: the ships its marks had opened stay open (6 + 3 a mark): ' + open(v2));
  const z = SV.reset(v1); must(!z.allShips && Object.keys(z.unlocks).length === 0 && z.legacyOpen === 0 && open(z) === U.FIRST, 'reset: back to a new player\'s ships');
  must(JSON.stringify(SV.parse(JSON.stringify({ v: 3, unlocks: { gilt: 1, 'Bad': 1, moth: 0 }, prog: { moth: 'x', seine: 12 } }), 5).save.unlocks) === '{"gilt":1}', 'unlocks cleaned'); }
// ---- the tracker's timing (s23 audit): a wave's shards counted after its gathering, its stillness without the gathering
{ const U = require('../unlocks.js');
  const fake = () => ({ p: { x: 0, y: 0, still: 0 }, phase: 'wave', over: false, wave: 9, wt: 0, t: 0, sweep: 0, mod: null, shards: [], money: 0, events: [], weapons: [], main: null, d: null,
    best: 1, score: 0, repairs: 0, stats: { got: 0, faded: 0, earned: 0, hits: 0, dmg: {}, odTicks: 0 } });
  const wave = (left, still, sweepStill) => { const t = U.track(S), st = fake();
    for (let k = 0; k < 100; k++) { st.t++; st.p.still = k < still ? 1 : 0; st.stats.got = k; t.step(st); }
    st.events = [{ type: 'sweep', n: 9 }]; st.t++; t.step(st); st.events = [];
    st.sweep = 1; for (let k = 0; k < 100; k++) { st.t++; st.p.still = sweepStill ? 1 : 0; st.shards = new Array(left).fill({}); t.step(st); }
    st.sweep = 0; st.phase = 'shop'; st.shards = []; st.events = [{ type: 'shop' }]; st.t++; t.step(st); return t.f; };
  must(wave(0, 0, false).cleanWave === 9, 'TRAWLER: a wave from 8 with every shard taken');
  must(wave(30, 0, false).cleanWave === 0, 'TRAWLER (s23 audit): shards left on the floor for the shop count as lost');
  must(Math.abs(wave(0, 60, true).stillWave - 0.6) < 0.02, 'GLACIER/PLINTH (s23 audit): the gathering after the bell is not part of the wave: ' + wave(0, 60, true).stillWave);
  const t = U.track(S), st = fake(); st.wave = 14; st.repairs = 0; t.step(st); const f = t.now(st);
  must(U.BY.pedlar.prog(f)[0] === 14 && !U.BY.pedlar.test(f), 'PEDLAR: progress 14 mid-run, not yet met');
  st.wave = 15; t.step(st); must(U.met(t, st, ['pedlar']).join() === 'pedlar', 'PEDLAR (s23): met the moment wave 15 is reached without a repair'); }
console.log('save (node):', n, 'checks');

// ---- the browser
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: 960, height: 700 }, acceptDownloads: true }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const T = (f, a) => p.evaluate(f, a), adv = (k) => T((k) => __test.advance(k), k);
  const key = async (k, c) => { for (let i = 0; i < (c || 1); i++) { await p.keyboard.press(k); await adv(1); } };
  const menus = () => T(() => __test.menus.join(','));
  await p.goto(URL0 + '?manual=1&seed=5');
  await T(([o, r]) => { localStorage.clear(); localStorage.setItem('swath.hi', '4321'); localStorage.setItem('swath.level', '2'); localStorage.setItem('swath.rec.v1', JSON.stringify(r)); localStorage.setItem('swath.opt.v1', JSON.stringify(o)); }, [OPT, REC]);
  await p.reload(); await adv(5);
  let sv = await T(() => __test.save());
  must(sv.from === 'old keys' && sv.hi === 4321 && sv.opened === 2 && sv.save.rec['anvil:1'].c === 2 && sv.slot === 'main', 'page: the old keys migrated: ' + JSON.stringify(sv));
  must((await T(() => __test.opt)).music === 3, 'page: the settings came over');
  // a run: its first input names the start and the save; a clear writes the record and opens the next level
  await key('Enter'); await adv(2);
  { const st0 = await T(() => ({ lv: __test.state.start.lv, ships: __test.state.start.ships })); must(st0.lv[0] === 2 && st0.lv[1] === 2 && st0.ships === 42, 'page: the run started with the save\'s ships and levels (v1: all ships, level 2 for every ship): ' + JSON.stringify(st0)); }
  await adv(30); await key('Enter'); await adv(30); await key('Enter'); await adv(10);
  must((await T(() => ({ ph: __test.state.phase, s: __test.state.ship, l: __test.state.level }))).ph === 'wave', 'page: the run did not start');
  await T(() => { const st = __test.state; st.over = true; st.clear = true; st.wave = 20; st.score = 99999; });
  await adv(3);
  sv = await T(() => __test.save());
  must(sv.opened === 3 && sv.save.rec['vector:2'] && sv.save.rec['vector:2'].c === 1 && sv.save.hi === 99999, 'page: a clear at level 2 kept, VECTOR\'s level 3 open: ' + JSON.stringify(sv));
  must(JSON.parse(await T(() => localStorage.getItem('swath.save'))).rec['vector:2'].c === 1, 'page: written to storage');
  await p.reload(); await adv(5);
  must((await T(() => __test.save())).from === 'saved' && (await T(() => __test.save())).opened === 3, 'page: the save survives a reload');
  // OPTIONS > SAVE
  const toSave = async () => { await key('ArrowDown'); await key('Enter'); await key('ArrowDown', 7); await key('Enter'); must(await menus() === 'options,save', 'page: SAVE did not open: ' + await menus()); };
  await toSave(); await p.screenshot({ path: path.join(OUT, 'save.png') });
  const dl = p.waitForEvent('download'); await key('Enter'); const file = await dl;
  must(/^swath-save-\d{8}-\d{4}\.json$/.test(file.suggestedFilename()), 'export: file name ' + file.suggestedFilename());
  const exported = fs.readFileSync(await file.path(), 'utf8'); must(JSON.parse(exported).save.rec['vector:2'].c === 1 && exported === await T(() => __test.exported()), 'export: the file holds the save');
  // reset, with a confirm (NO first, then YES)
  await key('ArrowDown', 2); await key('Enter'); must(await menus() === 'options,save,confirm', 'reset: no confirm');
  await p.screenshot({ path: path.join(OUT, 'reset-confirm.png') });
  await key('Enter'); must(await menus() === 'options,save' && (await T(() => __test.save())).opened === 3, 'reset: NO kept the save');
  await key('Enter'); await key('ArrowRight'); await key('Enter');
  sv = await T(() => __test.save()); must(await menus() === 'options,save' && sv.save.opened === 0 && sv.hi === 0 && Object.keys(sv.save.rec).length === 0 && sv.save.opt.music === 3, 'reset: YES emptied records and levels, kept the settings: ' + JSON.stringify(sv.save));
  // import by drop: a foreign file refused, then the exported file, confirmed
  await key('ArrowUp'); await key('Enter'); must(await menus() === 'options,save,import', 'import: screen');
  const drop = (text) => T((t) => { const d = new DataTransfer(); d.items.add(new File([t], 'save.json', { type: 'application/json' })); window.dispatchEvent(new DragEvent('drop', { dataTransfer: d, bubbles: true, cancelable: true })); }, text);
  await drop('hello'); await adv(3); must(await menus() === 'options,save,import', 'import: a foreign file was taken');
  await p.screenshot({ path: path.join(OUT, 'import-refused.png') });
  await drop(exported); await adv(3); must(await menus() === 'options,save,import,confirm', 'import: no confirm after a good file');
  await p.screenshot({ path: path.join(OUT, 'import-confirm.png') });
  await key('ArrowRight'); await key('Enter');
  sv = await T(() => __test.save()); must(await menus() === 'options,save' && sv.opened === 3 && sv.save.rec['vector:2'].c === 1 && sv.save.opt.music === 3, 'import: the dropped save adopted: ' + JSON.stringify(sv.save));
  // import by paste: a reset save pasted back
  const blank = JSON.stringify(SV.fresh());
  await key('Enter');
  await T((t) => { const d = new DataTransfer(); d.setData('text/plain', t); window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, blank); await adv(2);
  must(await menus() === 'options,save,import,confirm', 'import: no confirm after a paste');
  await key('ArrowRight'); await key('Enter'); must((await T(() => __test.save())).opened === 0 && (await T(() => __test.save())).ships === 6, 'import: the pasted save adopted (a new player: six ships)');
  // over a run, OPTIONS has no SAVE
  await key('Escape'); await key('Escape'); await key('ArrowUp'); await key('Enter'); await adv(5); await key('Enter'); await adv(5); await key('Escape'); await key('ArrowDown', 2); await key('Enter');
  must(await menus() === 'pause,options' && !(await T(() => __test.menuItems())).includes('SAVE'), 'over a run: ' + await menus());
  // G3 in the page: a new player has six ships; OK on the seventh is refused and its panel names its achievement; a run
  // that meets one (a multiplier of x50,000 for GILT) opens that ship, named on the end screen
  await T(() => localStorage.clear()); await p.reload(); await adv(5);
  await key('Enter'); await adv(30); await key('ArrowRight', 10); must(await T(() => __test.state.start.own.filter(x => x).length) === 6, 'G3: a new player\'s start');
  await p.screenshot({ path: path.join(OUT, 'ships-locked.png') });
  await key('Enter'); await adv(3); must(await T(() => __test.state.phase) === 'ship', 'G3: a ship not open was picked');
  await key('ArrowLeft', 5); await key('Enter'); await adv(10); must(await T(() => __test.state.phase === 'wave' && __test.state.ship === 5), 'G3: the sixth ship not picked');
  // (s23) mid-run: a ship opens the moment its achievement holds, with a notice; PEDLAR's "to wave 15 without a repair" is
  // kept though a repair follows
  await T(() => { const st = __test.state; st.wave = 15; st.best = 60000; }); await adv(40);
  must(await T(() => __test.save().save.unlocks.pedlar === 1 && __test.save().save.unlocks.gilt === 1), 'G3 (s23): PEDLAR and GILT not opened mid-run');
  must(await T(() => __test.toasts().length) >= 2, 'G3 (s23): no notice');
  await p.screenshot({ path: path.join(OUT, 'toast.png') });
  await T(() => { const st = __test.state; st.repairs = 2; st.wave = 16; st.over = true; st.cause = 'chaser'; }); await adv(80);
  sv = await T(() => __test.save()); must(sv.save.unlocks.pedlar === 1 && sv.save.unlocks.gilt === 1 && sv.ships === 6 + Object.keys(sv.save.unlocks).length, 'G3: GILT and PEDLAR open after the end (a later repair takes nothing back): ' + JSON.stringify(sv));
  await p.screenshot({ path: path.join(OUT, 'end-news.png') });
  // N2's records view, from the title (after OPTIONS)
  await key('ArrowRight'); await key('ArrowRight'); await key('Enter'); await adv(20);   // the end screen to TITLE
  must(await T(() => __test.mode) === 'title', 'records: not back at the title: ' + await T(() => __test.mode));
  await key('ArrowDown', 2); await key('Enter'); must(await menus() === 'records', 'records: the screen did not open: ' + await menus());
  await p.screenshot({ path: path.join(OUT, 'records.png') }); await key('Escape'); must(await menus() === '', 'records: BACK');
  // a newer save is refused and never written over; the run's first input says so
  await T(() => localStorage.setItem('swath.save', JSON.stringify({ v: 99, hi: 1 })));
  await p.goto(URL0 + '?manual=1&seed=5&review=1'); await adv(5);
  sv = await T(() => __test.save()); must(sv.from === 'refused' && !sv.writable, 'newer save: refused');
  await T(() => REVIEW.ready); await key('Enter'); await adv(2);
  const r = (await T(() => JSON.parse(JSON.stringify(REVIEW.runs))))[0];
  must(r.inputs[0][1].save === 'swath.save@' + SV.VERSION + ':refused' && r.inputs[0][1].start.open === 0, 'review: the first input names the save: ' + JSON.stringify(r.inputs[0]));
  await adv(30); await key('Enter'); await adv(10); await T(() => { const st = __test.state; st.over = true; st.clear = true; st.wave = 20; st.score = 5; }); await adv(3);
  must(JSON.parse(await T(() => localStorage.getItem('swath.save'))).v === 99, 'newer save: written over');
  if (errs.length) throw new Error('page errors: ' + errs.join('\n'));
  await b.close();
  console.log('save ok (' + n + ' checks: migration, refusals, slots, export, import by drop and paste, reset, review tag)');
})().catch(e => { console.error(e); process.exit(1); });
