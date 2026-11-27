// Probe for tools/replay-probe.mjs: saves the recorded run's state at the first ticks where a condition holds, as
// JSON for a frame capture. STATE_WHEN: a JS expression over st (default: a sapper and a dome on the field together,
// with turrets standing); STATE_N: how many states to save, at least STATE_GAP ticks apart; STATE_OUT: file prefix.
const fs = require('fs'), S = require('../core.js');
const when = new Function('st', 'return ' + (process.env.STATE_WHEN || "st.phase === 'wave' && st.enemies.some(e => e.kind === 'sapper') && st.enemies.some(e => e.kind === 'dome') && st.posts.length > 0"));
const N = +process.env.STATE_N || 3, GAP = +process.env.STATE_GAP || 600, OUT = process.env.STATE_OUT || 'state';
let saved = 0, last = -1e9;
module.exports = {
  step(st) { if (saved < N && st.t - last >= GAP && when(st)) { fs.writeFileSync(OUT + '-' + saved + '.json', JSON.stringify(S.clone(st))); saved++; last = st.t; } },
  end() {}, report() { console.log('saved ' + saved + ' states to ' + OUT + '-*.json'); },
};
