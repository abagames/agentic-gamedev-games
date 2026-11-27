// node sound.cjs <build> <sfxlog.json> <cuts.json> <out.wav> : the soundtrack in the game's own synth, from the sound calls
// logged while the cuts were played. Wave cuts carry their music states; a shop cut keeps the wave before it playing
// (its own sounds on top); the cut to black is the bell; the title has the title's music.
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: [path.resolve(__dirname, '../../..')] }));
const [build, logf, cutsf, out] = process.argv.slice(2).map(p => path.resolve(p));
const LOG = JSON.parse(fs.readFileSync(logf, 'utf8')), { cuts } = JSON.parse(fs.readFileSync(cutsf, 'utf8')), FPS = 60;
const DROP = new Set(['low', 'unlock', 'wave']);   // low: the low-hull heartbeat (the person's hull was low late on); unlock: the capture profile's own toasts; wave: a next wave begun past a shop cut
const ev = []; let T = 0;
for (const [seg, a, b] of cuts) {
  const shop = seg.startsWith('shop');
  if (seg === 'black') { ev.push([T / FPS, '@music', { mode: 'sweep' }], [T / FPS, 'sweep', null, 0], [T / FPS, 'bell', null, 0]); }
  else for (const [f, name, arg, pan] of LOG[seg] || []) {
    if (f < a || f >= b) continue;
    if (name === '@music') { if (shop) continue; ev.push([(T + f - a) / FPS, name, Object.assign({}, arg, { low: false })]); continue; }   // the low-hull filter off: the person's late hull would muffle the climax
    if (DROP.has(name) || (name === 'wipe' && seg !== 'title2')) continue;
    ev.push([(T + f - a) / FPS, name, arg === null ? undefined : arg, pan === null ? undefined : pan]);
  }
  T += b - a;
}
ev.sort((x, y) => x[0] - y[0]);
const secs = T / FPS;
(async () => {
  const br = await chromium.launch(), p = await br.newPage();
  await p.goto('file://' + path.join(build, 'index.html') + '?manual=1');
  const b64 = await p.evaluate(([ev, secs]) => SFX.renderPCM(ev, secs), [ev, secs]);
  await br.close();
  const pcm = Buffer.from(b64, 'base64'), n = pcm.length / 4, fade = 48000 * 0.6;
  for (let i = Math.max(0, n - fade); i < n; i++) { const g = (n - i) / fade; for (const c of [0, 2]) pcm.writeInt16LE(Math.round(pcm.readInt16LE(4 * i + c) * g), 4 * i + c); }   // the last 0.6 s fade out
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(48000, 24); h.writeUInt32LE(48000 * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(out, Buffer.concat([h, pcm]));
  console.log('events', ev.length, 'seconds', secs.toFixed(2));
})();
