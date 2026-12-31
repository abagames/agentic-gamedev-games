// Has the county outside a new area stayed as it was? Compares this folder with a commit.
// Usage: node tests/same-world.mjs [commit, default HEAD]. Differences near a new road are to be expected.
import { execSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const here = resolve(import.meta.dirname, '..'), old = mkdtempSync(join(tmpdir(), 'grand-detour-'));
const print = async (dir) => {
  const { Game } = await import(join(dir, 'src/game.ts')), g = new Game(), C = g.world.course, r = (v) => [v.x, v.y, v.z].map((q) => +q.toFixed(3)), names = C.roads.map((q) => q.name), S = {};
  for (const { name, frames } of C.roads) S[`road ${name}`] = frames.map((f) => [...r(f.p), f.kind, f.gap].join());
  S.ground = C.roads.filter((q) => names.indexOf(q.name) < 7).flatMap((q) => q.frames.flatMap((f) => [-40, -20, 20, 40].map((s) => { const x = f.p.x + f.r.x * s, z = f.p.z + f.r.z * s; return [x.toFixed(0), z.toFixed(0), g.world.height(x, z).toFixed(1)].join(); })));
  S.signs = g.signs.map((s) => [...r(s.p), s.kph].join()); S.trees = g.statics.trees.map((t) => r(t).join()); S.tufts = g.statics.tufts.map((t) => r(t).join()); S.props = g.props.map((p) => r(p.home).join()); S.checkpoints = Object.values(g.cps).flatMap((a) => a.map((f) => r(f.p).join())); return S;
};
try {
  execSync(`git archive ${process.argv[2] ?? 'HEAD'} . | tar x -C "${old}"`, { cwd: here }); symlinkSync(join(here, 'node_modules'), join(old, 'node_modules')); const a = await print(old), b = await print(here);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k]), B = new Set(b[k]), gone = [...A].filter((q) => !B.has(q)), added = [...B].filter((q) => !A.has(q)); console.log(k.padEnd(14), gone.length || added.length ? `${gone.length} gone, ${added.length} new, e.g. ${gone[0] ?? added[0]}` : 'same'); }
} finally { rmSync(old, { recursive: true }); }
