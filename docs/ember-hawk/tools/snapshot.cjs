// 遊んでもらう版を保存する。プレイ記録は「遊んだその版」で再生するため、渡す版は必ずここに残す。
// 使い方: node tools/snapshot.cjs <NN-label>     例: node tools/snapshot.cjs 01-review1
// 保存先: snapshots/ember-hawk/<NN-label>/（index.html, main.js, levels.js, sfx.js, bgm.js, style.css, review/review.js, SNAPSHOT.json）
// main.js の BUILD 定数がラベルと一致しないときは保存しない（記録に残る版の名前がずれるため）。
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(__dirname, '..'), label = process.argv[2];
if (!label || !/^\d{2,}-[a-z0-9-]+$/.test(label)) { console.error('usage: node tools/snapshot.cjs <NN-label>  (例: 01-review1)'); process.exit(2); }
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const m = /const BUILD = '([^']+)', SLUG = '([^']+)'/.exec(main);
if (!m) { console.error('main.js に BUILD / SLUG 定数が見つからない'); process.exit(1); }
if (m[1] !== label) { console.error(`main.js の BUILD は '${m[1]}'。ラベル '${label}' と一致させてから保存する`); process.exit(1); }
const dir = path.join(root, 'snapshots', m[2], label);
if (fs.existsSync(dir)) { console.error(`${dir} はすでにある。遊んだ版は上書きしない`); process.exit(1); }
const files = ['index.html', 'main.js', 'levels.js', 'sfx.js', 'bgm.js', 'style.css', 'review/review.js'];
fs.mkdirSync(path.join(dir, 'review'), { recursive: true });
const sums = {};
for (const f of files) { fs.copyFileSync(path.join(root, f), path.join(dir, f)); sums[f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 16); }
fs.writeFileSync(path.join(dir, 'SNAPSHOT.json'), JSON.stringify({ slug: m[2], label, created: new Date().toISOString(), files: sums }, null, 2));
console.log(`保存した: ${dir}`);
console.log(`遊ぶ: file://${path.join(dir, 'index.html')}?review=1`);
console.log(`  （ブラウザが file:// で記録を保存できない場合は、${root} で python3 -m http.server 8000 を動かし http://localhost:8000/snapshots/${m[2]}/${label}/index.html?review=1）`);
