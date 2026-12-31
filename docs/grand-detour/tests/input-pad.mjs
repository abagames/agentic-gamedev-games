// A simulated standard gamepad through the real page: menus by stick and d-pad, driving by triggers, stick and d-pad. No real pad is involved.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 480, height: 360 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { window.felt = []; const pad = (window.pad = { mapping: 'standard', vibrationActuator: { playEffect: async (k, e) => { window.felt.push([k, e.strongMagnitude, e.weakMagnitude]); }, reset: async () => { window.felt.push(['stop', 0, 0]); } }, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); navigator.getGamepads = () => [null, pad]; });
await p.goto(process.argv[2]); const until = (f, a) => p.waitForFunction(f, a, { timeout: 30000 }); await until(() => window.__detour?.stats.frames > 2);
const frames = async (k = 3) => { const n = await p.evaluate(() => window.__detour.stats.frames); await until(([n, k]) => window.__detour.stats.frames > n + k, [n, k]); };
const set = async (i, v) => { await p.evaluate(([i, v]) => { window.pad.buttons[i] = { pressed: v > 0, value: v }; }, [i, v]); await frames(); }, tap = async (i) => { await set(i, 1); await set(i, 0); };
const stick = async (x, y) => { await p.evaluate(([x, y]) => { window.pad.axes[0] = x; window.pad.axes[1] = y; }, [x, y]); await frames(); };
const get = () => p.evaluate(() => { const L = window.__detour, f = L.game.car.fwd; return { phase: L.arcade.phase, step: L.arcade.step, pick: [...L.arcade.pick], paused: L.isPaused(), at: L.menuAt(), yaw: Math.atan2(f.z, f.x) }; }), ok = async () => { await until(() => window.__detour.arcade.t > 0.5); await tap(0); };
await ok(); assert.equal((await get()).phase, 'select'); await ok(); assert.equal((await get()).step, 1);
await stick(0, 1); await frames(8); assert.equal((await get()).pick[1], 1, 'one step for one push of the stick'); await stick(0, 0); await stick(0, -1); assert.equal((await get()).pick[1], 0); await stick(0, 0); await tap(13); assert.equal((await get()).pick[1], 1); await tap(12);
for (let i = 0; i < 4 && (await get()).phase === 'select'; i++) await ok(); assert.equal((await get()).phase, 'play');
await set(7, 1); await until(() => window.__detour.game.car.speed > 8);
// the right stick as a gear lever: one gear a push, and none on the way back or by a sideways push
const gear = () => p.evaluate(() => window.__detour.game.car.gear), push = async (x, y) => { await p.evaluate(([x, y]) => { window.pad.axes[2] = x; window.pad.axes[3] = y; }, [x, y]); await frames(6); };
await p.evaluate(() => { window.__detour.game.car.manual = true; }); const g0 = await gear(); await push(0, -1); assert.equal(await gear(), g0 + 1); await push(0, -0.5); await push(0, -1); assert.equal(await gear(), g0 + 1, 'held, it does not shift again'); await push(0, 0); await push(0, 1); assert.equal(await gear(), g0); await push(0, 0); await push(1, -0.7); assert.equal(await gear(), g0); await push(0, 0); await tap(5); assert.equal(await gear(), g0 + 1); await tap(4); assert.equal(await gear(), g0); await p.evaluate(() => { window.__detour.game.car.manual = false; }); const turned = async (dir) => { const y = (await get()).yaw; await until(([y, d]) => { const f = window.__detour.game.car.fwd, e = Math.atan2(f.z, f.x) - y; return d * Math.atan2(Math.sin(e), Math.cos(e)) > 0.08; }, [y, dir]); };
await set(15, 1); await turned(1); await set(15, 0); await set(14, 1); await turned(-1); await set(14, 0); await stick(0.9, 0); await turned(1); await stick(0, 0); await set(7, 0);
await tap(9); assert.ok((await get()).paused); await stick(0.3, 0.9); assert.equal((await get()).at[1], 'MAP'); await stick(0, 0); await stick(0, -0.9); assert.equal((await get()).at[1], 'CONTINUE'); await stick(0, 0); await tap(1); assert.ok(!(await get()).paused, 'B goes back');
// what is felt: a blow while driving by pad, nothing in the menu, nothing once the keys are used or the setting is off
const blow = async () => { await p.evaluate(() => { window.felt.length = 0; window.__detour.game.emit({ type: 'bump', force: 12 }); }); await frames(12); return p.evaluate(() => Math.max(0, ...window.felt.filter((q) => q[0] === 'dual-rumble').map((q) => q[1]))); };
assert.ok(await blow() > 0.7, 'a hard blow is felt'); await frames(30);
await tap(9); await p.evaluate(() => { window.felt.length = 0; }); await frames(10); assert.equal(await p.evaluate(() => window.felt.filter((q) => q[0] !== 'stop').length), 0, 'still in the menu'); await tap(1);
await p.keyboard.press('c'); await frames(); assert.equal(await blow(), 0, 'not while the keys are used'); await tap(3); assert.ok(await blow() > 0.7);
await tap(9); const to = async (it) => { for (let i = 0; i < 9 && (await get()).at[1] !== it; i++) await tap(13); assert.equal((await get()).at[1], it); }; await to('SETTINGS'); await tap(0); await to('VIBRATION'); await tap(15); await tap(1); await tap(1); assert.ok(!(await get()).paused); assert.equal(await blow(), 0, 'switched off');
assert.deepEqual(errs, []); console.log('gamepad OK'); await b.close();
