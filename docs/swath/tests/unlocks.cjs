// node tests/unlocks.cjs [seeds] [ships] [policies] — G3's achievements (unlocks.js) measured: the policies play the
// ships a new player has (default the first six) at level 0, each run watched by the tracker; per condition, how many
// runs meet it, which policies and ships, and how far the best run got. Cells (ship x policy) run as child processes.
// The stand-still conditions need 'fortress' (s9: a policy that stands): the other policies never stand still.
const path = require('path');
const A = require('./adapter.cjs'), S = require('../core.js'), U = require('../unlocks.js');
const n = +process.argv[2] || 8;
const ships = (process.argv[3] || S.SHIPS.slice(0, U.FIRST).map(s => s.id).join(',')).split(',');
const pols = (process.argv[4] || 'fam_stream,fam_blast,fam_field,fam_edge,fam_hoard,fitHunter,fortress,human20').split(',');
if (process.argv[5]) {   // one cell: ship/policy
  const [ship, name] = process.argv[5].split('/'), out = [];
  for (let seed = 1; seed <= n; seed++) {
    const st = A.create(seed), pol = A.policies[name].make(seed), t = U.track(S); let ap = false;
    const hit = new Set(), ids = U.COND.map(c => c[0]);   // (s23) met at any moment of the run, as the page reads it
    while (!A.ended(st)) { A.step(st, pol(st)); if (!ap && st.ship >= 0) { ap = true; A.variants['ship_' + ship](st); } t.step(st); if (st.t % 30 === 0) for (const id of U.met(t, st, ids)) hit.add(id); }
    const f = t.end(st); out.push(U.COND.map(c => [hit.has(c[0]) || c[2](f) ? 1 : 0, c[3](f)[0] / c[3](f)[1]]));
  }
  process.stdout.write(JSON.stringify({ ship, name, out }));
} else {
  const { spawn } = require('child_process'), cells = []; for (const s of ships) for (const p of pols) cells.push(s + '/' + p);
  const max = Math.max(1, require('os').cpus().length - 2), res = []; let next = 0, live = 0;
  const pump = () => {
    while (live < max && next < cells.length) {
      const c = cells[next++]; let buf = ''; live++;
      const ch = spawn(process.execPath, [__filename, String(n), '', '', c], { env: process.env });
      ch.stdout.on('data', d => buf += d); ch.stderr.on('data', d => process.stderr.write(d));
      ch.on('close', () => { live--; try { res.push(JSON.parse(buf)); } catch (e) { console.error('cell failed', c); } if (res.length % 8 === 0) console.error(res.length + ' of ' + cells.length + ' cells'); if (next < cells.length) pump(); else if (!live) report(); });
    }
  };
  const report = () => {
    const runs = res.length * n;
    console.log(`G3 achievements: ${ships.join(',')} x ${pols.join(',')}, ${n} seeds, ${runs} runs at level 0`);
    U.COND.forEach((c, i) => {
      let met = 0, best = 0; const who = {};
      for (const r of res) for (const o of r.out) { met += o[i][0]; best = Math.max(best, o[i][1]); if (o[i][0]) who[r.name] = (who[r.name] || 0) + 1; }
      console.log(`${c[0].padEnd(9)} ${String(met).padStart(4)}/${runs} ${(100 * met / runs).toFixed(1).padStart(5)}%  best ${(100 * Math.min(9.99, best)).toFixed(0).padStart(4)}%  ${Object.entries(who).map(([k, v]) => k + ' ' + v).join(', ').padEnd(60)} ${c[1]}`);
    });
  };
  pump();
}
