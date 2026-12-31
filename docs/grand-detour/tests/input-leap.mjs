// Real keys through the stunt trial: page?event=mesa, start, first jump, R, time up, again, leave.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 480, height: 360 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); const W = (f) => p.waitForFunction(f, null, { timeout: 40000 }), G = (f) => p.evaluate(f);
const light = () => G(() => { const v = window.__detour.view; v.camera.far = 120; v.renderer.shadowMap.enabled = false; }); // for speed: input.mjs and input-replay.mjs draw everything
await p.goto(process.argv[2] + '?event=mesa'); await W(() => window.__detour?.stats.frames > 2); await light(); await p.keyboard.press('Enter'); await W(() => window.__detour.game.leap?.phase === 'run');
await p.keyboard.down('ArrowUp'); await W(() => window.__detour.game.car.speed > 8); await p.keyboard.up('ArrowUp');
await G(() => { const g = window.__detour.game, k = g.world.course.mesa.jumps[0], f = g.world.course.mesa.line.find((q) => q.p.distanceTo(k.lip) < 70 && q.p.x > k.lip.x); g.car.place(f.p.clone(), f.t, f.u, 32); }); await W(() => window.__detour.game.leap.marks[0] > 20); // real frames, no hands: it has to fly straight
await p.keyboard.press('r'); assert.ok(await G(() => window.__detour.game.car.pos.x < window.__detour.game.world.course.mesa.jumps[0].far.x - 5));
await G(() => { const l = window.__detour.game.leap; l.marks[1] = 200; l.left = 0.2; }); await W(() => window.__detour.game.leap.phase === 'done' && window.__detour.hud.settled); const best = await G(() => window.__detour.game.leapBest.mesa); assert.ok(best > 220);
assert.ok(await G(() => JSON.parse(localStorage.getItem('grand-detour-v1')).records.red.mesa[1] === 200), 'best saved');
await p.keyboard.press('Enter'); await W(() => window.__detour.game.leap?.phase === 'grid'); await W(() => window.__detour.game.leap.phase === 'run'); assert.equal(await G(() => window.__detour.game.leap.total), 0);
await p.keyboard.press('Escape'); for (let k = 0; k < 8 && (await G(() => window.__detour.menuAt()[1])) !== 'RESTART'; k++) await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); assert.deepEqual(await G(() => [window.__detour.game.leap.phase, window.__detour.game.leap.total, window.__detour.isPaused()]), ['grid', 0, false], 'restart');
await p.keyboard.press('Escape'); await p.keyboard.press('ArrowUp'); assert.equal(await G(() => window.__detour.menuAt()[1]), 'QUIT GAME'); await p.keyboard.press('Enter'); await W(() => window.__detour.arcade.phase === 'attract' && !window.__detour.game.leap);
await p.reload(); await W(() => window.__detour?.stats.frames > 2); await light(); assert.equal(await G(() => window.__detour.game.leapBest.mesa), best);
assert.deepEqual(errs, []); await b.close(); console.log('leap input OK');
