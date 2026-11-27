// node timeline.cjs <snapshot> <replay.json> > timeline.json : per-second summary of a recorded run (rules only)
const path = require('path'), fs = require('fs');
const S = require(path.resolve(process.argv[2], 'core.js'));
const r = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const st = S.create(r.seed), H = new Map(r.hashes);
const evs = []; let j = 0, cur = {}, kills = 0, shards = 0, hits = 0, bad = 0; const out = [];
for (let i = 0; i < r.ticks; i++) {
  while (j < r.inputs.length && r.inputs[j][0] <= i) cur = r.inputs[j++][1];
  S.step(st, cur);
  for (const e of st.events) { if (e.type === 'kill') kills++; if (e.type === 'shard') shards++; if (e.type === 'hurt') { hits++; evs.push([i + 1, 'hurt', e.cause || '']); } if (['buy','deepen','sell','reroll','lock','clear','bossphase','over'].includes(e.type)) evs.push([i + 1, e.type, e.k || e.what || e.id || '']); }
  const t = i + 1; if (H.has(t) && H.get(t) !== S.hash(st)) bad++;
  if (t % 60 === 0) { out.push({ t, ph: st.phase, w: st.wave, wt: st.wt, wlen: st.wlen, en: st.enemies.length, kills, shards, hits, mult: Math.round(st.mult || 0), hp: st.p && st.p.hp, weapons: (st.weapons || []).map(w => w.k + w.tier).join(' ') }); kills = shards = hits = 0; }
}
console.error('hash mismatches', bad, 'end', S.hash(st), r.end.hash);
const types = new Set(); process.stdout.write(JSON.stringify({ out, evs }));
