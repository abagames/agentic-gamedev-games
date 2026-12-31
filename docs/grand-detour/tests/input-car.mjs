// A car asked for in the address: driven without having been won, and the save is none the wiser.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 480, height: 360 } }), errs = [];
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); const W = (f) => p.waitForFunction(f, null, { timeout: 60000 }), G = (f) => p.evaluate(f), key = (k) => p.keyboard.press(k);
const open = async (q) => { await p.goto(process.argv[2] + q); await W(() => window.__detour?.stats.frames > 2); await G(() => { const v = window.__detour.view; v.camera.far = 120; v.renderer.shadowMap.enabled = false; }); };
const free = async () => { await key('Enter'); await W(() => window.__detour.arcade.phase === 'select' && window.__detour.arcade.t > 0.5); await key('ArrowRight'); await key('Enter'); await W(() => window.__detour.game.free && window.__detour.arcade.phase === 'play'); };
const pick = async (item) => { for (let i = 0; i < 9 && (await G(() => window.__detour.menuAt()[1])) !== item; i++) await key('ArrowDown'); }, car = () => G(() => window.__detour.game.carName);
await open('?car=rod'); await free(); assert.equal(await car(), 'rod'); assert.equal(await G(() => window.__detour.game.garage.join()), 'red,rod');
await key('Escape'); await pick('SETTINGS'); await key('Enter'); await pick('MONITOR'); await key('ArrowRight'); assert.equal(await G(() => JSON.parse(localStorage.getItem('grand-detour-v1')).opt.car), 'red', 'a lent car is not saved');
await open(''); await free(); assert.equal(await car(), 'red'); assert.equal(await G(() => window.__detour.game.garage.join()), 'red');
await open('?event=herd&car=VAN'); await key('Enter'); await W(() => window.__detour.game.herd); assert.equal(await car(), 'van');
await open('?car=all'); assert.equal(await G(() => window.__detour.game.garage.length), 9); await open('?car=tank'); assert.equal(await G(() => window.__detour.game.garage.join()), 'red');
assert.deepEqual(errs, []); console.log('car input OK'); await b.close();
