// Audio levels: renders each scene style offline (OfflineAudioContext) at zone 0 and zone 18 (class 3), and
// the main sound effects, and prints peak and RMS in dBFS. node docs/dawn-line/tools/audio.js
const { chromium } = require('playwright');
const base = process.env.BASE || 'http://127.0.0.1:8765/docs/dawn-line/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base); await p.waitForTimeout(1500);
  const res = await p.evaluate(async () => {
    const M = __dawn.music, SR = 22050, out = [];
    const db = (x) => (20 * Math.log10(Math.max(1e-9, x))).toFixed(1);
    async function render(sec, fn) {
      const off = new OfflineAudioContext(1, SR * sec, SR), AC = window.AudioContext;
      window.AudioContext = function () { return off; }; M.ctx = null; M.dg = null; M.init(); window.AudioContext = AC;
      fn(M); const buf = await off.startRendering(), d = buf.getChannelData(0);
      let pk = 0, s = 0; for (const x of d) { pk = Math.max(pk, Math.abs(x)); s += x * x; }
      return { peak: db(pk), rms: db(Math.sqrt(s / d.length)) };
    }
    for (const style of Object.keys(__dawn.STYLES)) for (const zone of [0, 18]) {
      const r = await render(8, (M) => { M.style = style; M.next = null; M.key = 0; const sd = 60 / Math.min(160, 122 + zone * 0.9) / 4; for (let k = 0, t = 0.05; t < 7.5; k++, t += sd) M.trigger(k % 64, zone, t, sd); });
      out.push(`music ${style.padEnd(9)} zone ${String(zone).padStart(2)}: peak ${r.peak} dBFS, rms ${r.rms}`);
    }
    for (const fx of ['hit', 'pad', 'zone', 'class', 'scene', 'perfect', 'drift', 'cleanDrift', 'scrape', 'dead']) {
      const r = await render(1.5, (M) => { const ct = M.ctx; Object.defineProperty(ct, 'currentTime', { get: () => 0.05 }); M.sfx(fx); });
      out.push(`sfx ${fx.padEnd(10)}: peak ${r.peak} dBFS, rms(1.5 s) ${r.rms}`);
    }
    return out;
  });
  console.log(res.join('\n')); console.log('errors:', errs.length ? errs.slice(0, 3) : 'none'); await b.close();
})();
