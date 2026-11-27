// node captions.cjs <build> <outdir> : caption plates (1440x1050, transparent) in the game's own face and colours
const path = require('path'), fs = require('fs');
const { chromium } = require(require.resolve('playwright', { paths: [path.resolve(__dirname, '../../..')] }));
const [build, outdir] = process.argv.slice(2).map(p => path.resolve(p));
// name, big line, small line, big colour, band top (css px; default the field's lower third)
const CAPS = [
  ['move', 'YOU ONLY MOVE', 'THE GUNS AIM THEMSELVES', '#9ff6ff'],
  ['shards', 'GRAB THE SHARDS', 'EACH ONE: +1 MULTIPLIER, +1 COIN', '#ffd23c'],
  ['hit', 'A HIT HALVES IT', '', '#ff7a4a'],
  ['shop', 'SPEND THEM ON A BUILD', 'NO LEVEL-UPS. THE SHOP IS THE ONLY GROWTH', '#ffd23c', 596],
  ['w5', 'WAVE 5', '', '#cfd8ee'], ['w9', 'WAVE 9', '', '#cfd8ee'], ['w13', 'WAVE 13', '', '#cfd8ee'], ['w18', 'WAVE 18', '', '#cfd8ee'],
];
(async () => {
  fs.mkdirSync(outdir, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 700 }, deviceScaleFactor: 1.5 });
  const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(build, 'assets/fonts/AzeretMono-Bold-ascii.woff2')).toString('base64');
  for (const [name, big, small, col, top] of CAPS) {
    await p.setContent(`<style>@font-face{font-family:A;src:url(${font})}html,body{margin:0;background:transparent}
      .w{position:absolute;left:0;right:0;top:${top || (small ? 470 : 486)}px;text-align:center;font-family:A;font-weight:bold;padding:14px 0 16px;background:linear-gradient(90deg,#05060c00,#05060cd8 22%,#05060cd8 78%,#05060c00)}
      .b{font-size:46px;color:${col};letter-spacing:2px;text-shadow:0 0 14px ${col}99}.s{font-size:19px;color:#cfd8ee;margin-top:10px;letter-spacing:1px}</style>
      <div class=w><div class=b>${big}</div>${small ? `<div class=s>${small}</div>` : ''}</div>`);
    await p.evaluate(async () => { await document.fonts.load('bold 46px A'); await document.fonts.ready; if (!document.fonts.check('bold 46px A')) throw new Error('font not loaded'); });
    await p.screenshot({ path: path.join(outdir, name + '.png'), omitBackground: true });
  }
  await b.close();
})();
