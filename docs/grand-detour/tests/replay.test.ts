import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Game } from '../src/game.ts';
import { clearView, replaySpot } from '../src/replaycam.ts';

test('wherever the car crashes on or beside a road, the replay camera is near and sees it', () => {
  const w = new Game().world, bad: string[] = []; let n = 0;
  for (const r of w.course.roads) for (let i = 40; i < r.frames.length; i += 9) for (const out of [-11, 0, 11]) {
    const path = r.frames.slice(i - 40, i + 1).flatMap((f, k, A) => (k ? [0.2, 0.4, 0.6, 0.8, 1].map((t) => A[k - 1].p.clone().lerp(f.p, t).addScaledVector(f.u, 0.6)) : [])), f = r.frames[i], p = f.p.clone().addScaledVector(f.r, out).addScaledVector(f.u, 0.6);
    if (out) { p.y = w.height(p.x, p.z) + 0.6; } for (let k = 0; k < 60; k++) path.push(p.clone()); n++;
    const c = replaySpot(w, path, p), d = c.distanceTo(p); if (d > 45 || !clearView(w, c, new Vector3(p.x, p.y + 0.9, p.z))) bad.push(`${r.name} ${i}/${r.frames.length} ${f.kind} ${out} ${p.toArray().map(Math.round)} ${d.toFixed(0)}m`);
  }
  console.log(`${bad.length} of ${n} hidden`); assert.ok(bad.length <= n * 0.01, bad.join('\n'));
});
