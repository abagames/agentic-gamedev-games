// Course geometry check: self-overlap, height range, slopes. node tools/course.js
const S = require('../sim.js');
for (const seed of [1, 3, 7, 11]) {
  const tr = S.createTrack(seed, +(process.env.COURSE || 0)); S.ensure(tr, 3 * 41000);
  const g = tr.segs; let minD = 1e9, at = null;
  // closest approach between road samples that are >1.5 km apart along the course (self-overlap check)
  for (let i = 0; i < g.length; i += 4) for (let j = i + 300; j < g.length; j += 4) {
    const dx = g[i].px - g[j].px, dz = g[i].pz - g[j].pz, d = Math.hypot(dx, dz);
    if (d < minD) { minD = d; at = [i, j, Math.abs(g[i].y - g[j].y).toFixed(0)]; }
  }
  const ys = g.map((q) => q.y), sl = g.slice(1).map((q, i) => Math.abs(q.y - g[i].y) / 5);
  console.log('seed', seed, 'len km', (g.length * 5 / 1000).toFixed(1), 'scenes', tr.scenes.length,
    'minDist m', minD.toFixed(0), 'at', at, 'y range', Math.min(...ys).toFixed(0), Math.max(...ys).toFixed(0), 'max slope %', (100 * Math.max(...sl)).toFixed(1));
}
