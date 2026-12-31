// Two crashes in the real page, seen from the driver's seat.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 360 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const G = (f, a) => p.evaluate(f, a), W = (f) => p.waitForFunction(f, null, { timeout: 40000 }), ready = () => W(() => window.__detour?.stats.frames > 2);
const key = async (k) => { const n = await G(() => window.__detour.stats.frames); await p.keyboard.press(k); await p.waitForFunction((n) => window.__detour.stats.frames > n + 2, n, { timeout: 20000 }); };
const free = async () => { await key('Enter'); await W(() => window.__detour.arcade.t > 0.4); await key('ArrowRight'); await key('Enter'); await W(() => window.__detour.arcade.phase === 'play'); };
await p.goto(process.argv[2]); await ready(); await free();
// crashes far apart, seen from the seat: each replay is filmed where it happened
assert.equal(await G(() => window.__detour.view.cam), 'cockpit'); for (const k of [5, 0]) { await G((k) => { const g = window.__detour.game, f = g.places[k].f; g.car.place(f.p.clone().addScaledVector(f.r, 2.8), f.t, f.u, 10); }, k); await key('h'); await G(() => window.__detour.game.crash(20)); await W(() => window.__detour.game.mode === 'replay' && window.__detour.game.modeT > 0.1); await key('h'); const far = await G(() => window.__detour.view.camera.position.distanceTo(window.__detour.game.crashPos)); assert.ok(far < 45, `replay camera ${far} m away`); await key('Enter'); }
for (const k of ['r', 'Enter']) { await G(() => { const g = window.__detour.game; g.respawn(); g.crash(20); }); await key('r'); assert.notEqual(await G(() => window.__detour.game.mode), 'drive', 'the crash itself is not skipped'); await W(() => window.__detour.game.mode === 'replay'); await G(() => (window.__detour.game.replayI = 0)); await key(k); assert.equal(await G(() => window.__detour.game.mode), 'drive', `${k} skips the replay`); }
assert.deepEqual(errs, []); console.log('replay input OK'); await b.close();
