// Real keys through the two stunts paid in points: page?event=pier, then loops, each saved beside the other.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 480, height: 360 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); const W = (f) => p.waitForFunction(f, null, { timeout: 40000 }), G = (f) => p.evaluate(f);
const light = () => G(() => { const v = window.__detour.view; v.camera.far = 120; v.renderer.shadowMap.enabled = false; }); // for speed: input.mjs and input-replay.mjs draw everything
await p.goto(process.argv[2] + '?event=pier'); await W(() => window.__detour?.stats.frames > 2); await light(); await p.keyboard.press('Enter'); await W(() => window.__detour.game.leap?.phase === 'run'); assert.equal(await G(() => window.__detour.game.leap.name), 'pier');
await G(() => { const l = window.__detour.game.leap; l.marks.fill(80); }); await W(() => window.__detour.game.leap.phase === 'done' && window.__detour.hud.settled); assert.equal(await G(() => { const r = JSON.parse(localStorage.getItem('grand-detour-v1')).records.red; return r.pier.length; }), 6);
await p.reload(); await W(() => window.__detour?.stats.frames > 2); await light(); assert.equal(await G(() => window.__detour.game.leapBest.pier), 480);
// the loops: real frames through the first one, over the top and out of it again
await p.goto(process.argv[2] + '?event=loops'); await W(() => window.__detour?.stats.frames > 2); await light(); await p.keyboard.press('Enter'); await W(() => window.__detour.game.leap?.phase === 'run'); assert.equal(await G(() => window.__detour.game.leap.name), 'loops');
await p.keyboard.down('ArrowUp'); await G(() => { const g = window.__detour.game, f = g.leap.line[g.leap.jumps[0].at[0] - 10]; g.car.place(f.p.clone(), f.t, f.u, 24); }); await W(() => window.__detour.game.leap.marks[0] !== null); await W(() => !window.__detour.game.leap.pending); await p.keyboard.up('ArrowUp'); assert.equal(await G(() => window.__detour.game.mode), 'drive');
await G(() => { window.__detour.game.leap.marks = [80, 80, 80, 80]; }); await W(() => window.__detour.game.leap.phase === 'done' && window.__detour.hud.settled); assert.deepEqual(await G(() => { const r = JSON.parse(localStorage.getItem('grand-detour-v1')).records.red; return [r.loops.length, r.pier[0]]; }), [4, 80]);
assert.deepEqual(errs, []); await b.close(); console.log('points input OK');
