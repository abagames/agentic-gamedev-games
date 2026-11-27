// node tests/icons.cjs — presentation templates (presentation group B): every weapon and item has a card icon
// (render.js GLYPH / ITEM_ICON), every glyph an icon names exists, every family has its accent (V4), and every enemy
// kind has its colour, its name for the hit display, its edge mark and a silhouette in both renderers (V3). A new
// part or kind that fails here is missing one of its places (WORKING.md, "Adding something to the game"). Sounds
// and the event contract: tests/events.cjs.
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = require('../core.js');
const win = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'render.js'), 'utf8'), { window: win, Math });
const V = win.SWATH_VIEW, bad = [];
for (const id of Object.keys(S.WEAPONS)) if (!V.GLYPH[id]) bad.push('weapon ' + id + ': no glyph');
for (const id of Object.keys(S.ITEMS)) {
  const r = V.ITEM_ICON[id];
  if (!r) { bad.push('item ' + id + ': no row in ITEM_ICON'); continue; }
  r.forEach((g, i) => { if (g && !V.GLYPH[g]) bad.push('item ' + id + ': glyph ' + g + ' (' + ['plus', 'minus', 'condition'][i] + ') does not exist'); });
}
for (const id of Object.keys(V.ITEM_ICON)) if (!S.ITEMS[id]) bad.push('ITEM_ICON row for ' + id + ', which is no item');
if (V.FAM.length !== S.FKEYS.length) bad.push('families ' + S.FKEYS.length + ', accents ' + V.FAM.length);
if (new Set(V.FAM).size !== V.FAM.length) bad.push('two families share an accent');
// (V3) enemy kinds: chasers (and their darts) are drawn in bulk as fodder; every other kind has its own branch
{ const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8'), gl = fs.readFileSync(path.join(__dirname, '..', 'render-gl.js'), 'utf8'), r2 = fs.readFileSync(path.join(__dirname, '..', 'render.js'), 'utf8');
  const obj = (name) => { const m = main.match(new RegExp('const ' + name + ' = \\{([^}]*)\\}')); return new Set([...(m ? m[1] : '').matchAll(/([a-z]+):/g)].map(x => x[1])); };
  const TOUGH = obj('TOUGH'), NAMES = obj('NAMES');
  for (const k of Object.keys(S.ENEMIES)) {
    if (!V.COL[k]) bad.push('enemy ' + k + ': no colour in render.js COL');
    if (!NAMES.has(k)) bad.push('enemy ' + k + ': no name in main.js NAMES (shown when it hits)');
    if (k === 'chaser') continue;
    if (k !== 'boss' && !TOUGH.has(k)) bad.push('enemy ' + k + ': not in main.js TOUGH (edge marks)');
    for (const [f, src] of [['render.js', r2], ['render-gl.js', gl]]) if (!src.includes("e.kind === '" + k + "'")) bad.push('enemy ' + k + ': no silhouette in ' + f);
  } }
if (bad.length) { console.log('icons FAIL\n' + bad.join('\n')); process.exit(1); }
console.log('icons ok (' + Object.keys(S.WEAPONS).length + ' weapons, ' + Object.keys(S.ITEMS).length + ' items, ' + V.FAM.length + ' accents, ' + Object.keys(S.ENEMIES).length + ' enemy kinds)');
