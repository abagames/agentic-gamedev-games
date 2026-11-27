// node tests/lang.cjs — the Japanese (lang.js, 2026-11-24). Under Node: every explanation the rules carry has its
// Japanese (ships' builds and cards, weapons and what they grow with, items' plus and minus, traits, family effects and
// their sizes, wave modifiers, levels, unlocks), and a translated line keeps no English words but names. In the page
// (?lang=ja): the title, OPTIONS (LANGUAGE swaps and is kept across a reload), the ship select, the controls and a
// shop, each with its frame in evidence/lang/; the browser's own language decides until LANGUAGE is chosen.
// The rules never read the language: a seeded run's hash is the same in both.
const path = require('path'), fs = require('fs');
const S = require('../core.js'), U = require('../unlocks.js'), L = require('../lang.js');
const bad = [];
L.set('ja');
// the names that may stand in a Japanese line, and the words of the game kept in English (families, tiers, keys)
const NAMES = new Set([...S.SHIPS.map(s => s.name), ...Object.values(S.WEAPONS).map(w => w.name), ...Object.values(S.ITEMS).map(i => i.name),
  ...Object.values(S.TRAITS).map(t => t.name), ...Object.values(S.FAMS).map(f => f.name), ...Object.values(S.FAMS).flatMap(f => f.th.map(q => q[0])),
  ...Object.values(S.MOD).map(m => m.name), 'BULWARK', 'PHALANX', 'III', 'ESC', 'ENTER', 'SPACE', 'BACKSPACE', 'CTRL+V', 'N', 'X', 'S']
  .flatMap(n => [n, ...n.split(/[ -]/)]));
function check(where, s) {
  if (!s) return;
  if (!L.has(s)) { bad.push(where + ': no Japanese for "' + s + '"'); return; }
  const j = L.t(s), left = (j.match(/[A-Z][A-Z'-]*/g) || []).filter(w => !NAMES.has(w));
  if (left.length) bad.push(where + ': English left in "' + j + '": ' + left.join(' '));
}
for (const sh of S.SHIPS) { check('ship ' + sh.id, sh.build); const c = S.shipCard(sh); for (const s of [...c.plus, ...c.minus, ...c.trade]) check('ship card ' + sh.id, s); }
for (const [k, w] of Object.entries(S.WEAPONS)) { check('weapon ' + k, w.text); check('weapon ' + k + ' grows', w.grows); }
for (const [k, i] of Object.entries(S.ITEMS)) { check('item ' + k + ' plus', i.plus); check('item ' + k + ' minus', i.minus); }
for (const [k, t] of Object.entries(S.TRAITS)) check('trait ' + k, t.text);
for (const [k, f] of Object.entries(S.FAMS)) for (const q of f.th) {
  check('family ' + k + ' ' + q[0], q[1]);
  for (let n = 2; n <= 12; n++) check('family size ' + k + ' ' + q[0] + ' at ' + n, q[2](S.famFx(n, 0)));
}
for (const [k, m] of Object.entries(S.MOD)) check('modifier ' + k, m.text);
S.C.LV_SAY.forEach((s, i) => check('level ' + i, s));
for (const [k, c] of Object.entries(U.BY)) check('unlock ' + k, c.say);
// every template main.js fills has its Japanese, with the same holes
const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
const used = new Set([...main.matchAll(/\bfm\((['"])((?:(?!\1).)*)\1/g)].map(m => m[2]));
for (const tpl of used) { const j = L.JA[tpl]; if (j === undefined) bad.push('template without Japanese: ' + tpl); else for (const h of tpl.match(/\{\d\}/g) || []) if (!j.includes(h)) bad.push('template ' + tpl + ': ' + h + ' missing in "' + j + '"'); }
const trs = new Set([...main.matchAll(/\btr\((['"])((?:(?!\1).)*)\1\)/g)].map(m => m[2]));
for (const s of trs) if (L.JA[s] === undefined) bad.push('tr() without Japanese: ' + s);
for (const m of main.matchAll(/prompts\(\[([^;]*?)\]\s*,/g)) for (const w of m[1].matchAll(/\['\w+', '([^']+)'\]/g)) if (!L.PJ[w[1]]) bad.push('prompt word without Japanese: ' + w[1]);
// English is English
L.set('en'); if (L.t('A STREAM AT THE NEAREST') !== 'A STREAM AT THE NEAREST' || L.f('GROWS WITH {0}', 'X') !== 'GROWS WITH X' || L.p('CHOOSE') !== 'CHOOSE') bad.push('English is not left as it is');
console.log('lang: ' + used.size + ' templates, ' + trs.size + ' fixed lines, ' + Object.keys(L.JA).length + ' entries');
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }

// ---- in the page
(async () => {
  const { chromium } = require(path.resolve(__dirname, '../../../node_modules/playwright'));
  const URL0 = 'file://' + path.join(__dirname, '..', 'index.html'), out = path.join(__dirname, '..', 'evidence', 'lang'); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), fails = [], errs = [];
  const must = (c, m) => { if (!c) fails.push(m); };
  async function page(locale, q) {
    const ctx = await browser.newContext({ locale, viewport: { width: 960, height: 700 } }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL0 + '?manual=1&seed=5' + (q || '')); await p.waitForFunction(() => window.__test);
    const T = (f, a) => p.evaluate(f, a), adv = (n) => T((k) => __test.advance(k), n || 1);
    const key = async (k, n) => { for (let i = 0; i < (n || 1); i++) { await p.keyboard.press(k); await adv(1); } };
    const shot = async (n) => { await adv(2); await p.screenshot({ path: path.join(out, n + '.png') }); };
    const menus = () => T(() => __test.menus.join(','));
    return { ctx, p, T, adv, key, shot, menus };
  }
  try {
    for (const [locale, want] of [['ja-JP', 'ja'], ['ja', 'ja'], ['en-US', 'en'], ['fr-FR', 'en']]) {   // the browser's language decides until LANGUAGE is chosen
      const { ctx, T } = await page(locale); const l = await T(() => SWATH_LANG.lang);
      must(l === want, `locale ${locale}: language ${l}, not ${want}`); await ctx.close();
    }
    { const { ctx, T } = await page('ja-JP', '&lang=en'); must(await T(() => SWATH_LANG.lang) === 'en', '?lang=en did not win over the browser'); await ctx.close(); }
    const { ctx, p, T, adv, key, shot, menus } = await page('en-US');
    must(await T(() => SWATH_LANG.lang) === 'en', 'page: not English on an English browser');
    await key('ArrowDown'); await key('Enter'); must(await menus() === 'options', 'page: OPTIONS not opened');
    const items = await T(() => __test.menuItems()), at = items.indexOf('LANGUAGE');
    must(at >= 0 && at === items.length - 2 && items[at - 1] === 'SAVE', 'page: LANGUAGE is not between SAVE and BACK: ' + items);
    await key('ArrowDown', at); await key('Enter');
    must(await T(() => SWATH_LANG.lang) === 'ja' && (await T(() => __test.opt)).lang === 'ja', 'page: LANGUAGE did not switch to Japanese');
    await shot('options-ja');
    await key('ArrowRight'); must(await T(() => SWATH_LANG.lang) === 'en', 'page: LANGUAGE did not switch back with a side press'); await key('ArrowLeft');
    await key('ArrowUp', 2); await key('Enter'); must(await menus() === 'options,controls', 'page: CONTROLS not opened: ' + await menus());
    await shot('controls-ja'); await key('Escape'); await key('Escape');
    await p.reload(); await p.waitForFunction(() => window.__test);
    must(await T(() => SWATH_LANG.lang) === 'ja', 'page: the choice of Japanese was not kept across a reload');
    await shot('title-ja');
    for (const [n, c] of [['vector', 0], ['ledger', 13], ['tether', 24], ['furnace', 41]]) {   // the plainest card and long ones
      await T((k) => { __test.scenes.ship(); __test.state.cur.c = k; }, c); await shot('ship-' + n + '-ja');
    }
    for (const sc of ['shop', 'shopBuild', 'banner']) { await T((k) => __test.scenes[k](), sc); await shot(sc + '-ja'); }
    // what the frame draws in Japanese: no line wider than the window, and the explanations are drawn in Japanese
    for (const sc of ['shop', 'shopBuild']) {
      await T((k) => __test.scenes[k](), sc); await adv(1);
      const els = (await T(() => __test.uiElements().elements)).filter(e => e.kind === 'text');
      must(els.some(e => /[぀-ヿ]/.test(e.id)), sc + ': no Japanese drawn');
      for (const e of els) if (e.rect[0] < -1 || e.rect[0] + e.rect[2] > 961) fails.push(sc + ': off the screen: ' + e.id);
    }
    await ctx.close();
    // the rules never read the language: the same seeded keys give the same state in both
    const hashes = [];
    for (const q of ['&lang=en', '&lang=ja']) {
      const { ctx, T, key } = await page('en-US', q); await key('Enter'); await key('Enter'); await key('Enter');
      await T(() => { for (let i = 0; i < 600; i++) __test.advance(1); }); hashes.push(await T(() => SWATH.hash(__test.state))); await ctx.close();
    }
    must(hashes[0] === hashes[1], 'the language changed the run: ' + hashes.join(' '));
  } finally { await browser.close(); }
  if (errs.length) fails.push('page errors: ' + errs.join(' | '));
  if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
  console.log('lang: page ok (frames in evidence/lang/)');
})();
