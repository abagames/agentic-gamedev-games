// 機種ごとの出現表の印を levels.js に書く（META_DESIGN.md §3, §7 step 5）。何度でもやり直せる: 前に書いたものを消してから書く。
//   高速機: ふつうの群れのうち fast の割合を出さない（{ only: ['standard', 'power'] }）
//   強力機: ふつうの群れのうち power の割合を、反対側から 1.1 秒あとにもう一度出す（その行は { only: ['power'] }、`// POWERFUL` の印の間）
// 選び方は決まっている（時刻順に等間隔）。仕掛けの担い手、地上と水上の群れ、砲台、ボスには付けない。
// 使い方: node docs/ember-hawk/tools/ship-marks.cjs '{"fast":{"jungle":0.3},"power":{"desert":0.3}}'
const fs = require('fs'), path = require('path'), F = path.resolve(__dirname, '..', 'levels.js');
const cfg = JSON.parse(process.argv[2] || '{}');
const ORDINARY = {
  farmland: ['fighters', 'cross', 'behind', 'dive', 'bomber'], jungle: ['snake', 'heli', 'fighters', 'cross', 'cargo', 'tandem', 'behind', 'dive'],
  city: ['gyro', 'jets', 'bats', 'wing', 'fighters', 'cross', 'dive'], snow: ['swift', 'glide', 'lance', 'tilt', 'fighters', 'cross', 'dive', 'behind'],
  desert: ['orni', 'scis', 'spin', 'clam', 'moth', 'fighters', 'cross', 'dive', 'behind'], harbour: ['zig', 'hop', 'tow', 'broad', 'fighters', 'dive', 'cross', 'behind'],
  fleet: ['split', 'tort', 'mimic', 'beat', 'cross', 'dive', 'behind'],
};
const neg = v => typeof v === 'number' ? -v : v, negXs = xs => xs.map(x => Array.isArray(x) ? [-x[0], ...x.slice(1)] : -x);
// the same group from the other side
const MIRROR = {
  fighters: a => a.length > 2 ? [a[0], a[1], neg(a[2])] : a, cross: a => [a[0], -a[1]], snake: a => [a[0], -(a[1] ?? 1), -(a[2] ?? 0)],
  heli: a => [-a[0], ...a.slice(1)], cargo: a => [-a[0], ...a.slice(1)], gyro: a => [a[0], -a[1], ...a.slice(2)], bats: a => [a[0], -a[1]],
  swift: a => [a[0], -a[1], ...a.slice(2)], tilt: a => [-a[0]], tow: a => [-a[0], ...a.slice(1)], broad: a => [-a[0], ...a.slice(1)],
  zig: a => [a[0], -a[1], -a[2]], beat: a => [a[0], -(a[1] ?? 1)], bomber: a => [-a[0], ...a.slice(1)], tandem: a => [-a[0]], wing: a => [-a[0]],
  spin: a => [-a[0], ...a.slice(1)], moth: a => [-a[0]], orni: a => [a[0], a[1] ?? 80, -(a[2] ?? 0)], tort: a => [a[0], -(a[1] ?? 0)],
  jets: a => [negXs(a[0])], hop: a => [negXs(a[0])], lance: a => [negXs(a[0])], clam: a => [negXs(a[0]), ...a.slice(1)], split: a => [negXs(a[0])], glide: a => [negXs(a[0])],
};
let src = fs.readFileSync(F, 'utf8');
// 1. take away what an earlier run wrote
src = src.replace(/\n {4}\/\/ POWERFUL: its own groups[^\n]*\n[\s\S]*?\n {4}\/\/ POWERFUL: end\n/g, '\n');
src = src.replace(/, only: \['standard', 'power'\]/g, '').replace(/, \{ only: \['standard', 'power'\] \}/g, '').replace(/\{ only: \['standard', 'power'\], /g, '{ ');
fs.writeFileSync(F, src);
delete require.cache[F]; const LEVELS = require(F);
const lit = v => JSON.stringify(v).replace(/"/g, "'").replace(/,/g, ', ').replace(/\[/g, '[').replace(/:/g, ': ');
const out = { fast: {}, power: {} };
for (const lv of LEVELS) {
  const id = lv.id, kinds = ORDINARY[id] || [];
  const bi = src.indexOf("id: '" + id + "'"), si = src.indexOf('script: [', bi); let k = si + 'script: ['.length, depth = 1;
  while (depth) { const c = src[k]; if (c === '[') depth++; else if (c === ']') depth--; k++; } const end = k - 1; // the ] closing script
  let block = src.slice(si, end);
  const isMark = x => x && typeof x === 'object' && !Array.isArray(x);
  const rows = lv.script.filter(r => kinds.includes(r[1])).filter(r => lv.script.filter(q => q[0] === r[0] && q[1] === r[1]).length === 1).sort((a, b) => a[0] - b[0]);
  const pick = f => { if (!f) return []; const n = Math.round(rows.length * f), o = []; for (let i = 0; i < n; i++) o.push(rows[Math.floor((i + 0.5) * rows.length / n)]); return o; };
  // fast: rows left out
  const drop = pick((cfg.fast || {})[id]).filter(r => !isMark(r[r.length - 1]));
  for (const r of drop) {
    const key = '[' + r[0] + ", '" + r[1] + "'", i = block.indexOf(key); if (i < 0 || block.indexOf(key, i + 1) >= 0) { console.log('見つからない/一つでない', id, key); continue; }
    let j = i + 1, d = 1; while (d) { const c = block[j]; if (c === '[') d++; else if (c === ']') d--; j++; }
    block = block.slice(0, j - 1) + ", { only: ['standard', 'power'] }" + block.slice(j - 1);
  }
  // power: rows again from the other side
  const add = pick((cfg.power || {})[id]);
  const lines = add.map(r => { const m = isMark(r[r.length - 1]) ? r[r.length - 1] : null, a = (m ? r.slice(2, -1) : r.slice(2)), b = MIRROR[r[1]] ? MIRROR[r[1]](a) : a;
    return '[' + +(r[0] + 1.1).toFixed(2) + ", '" + r[1] + "'" + b.map(v => ', ' + lit(v)).join('') + ', { ' + (m && m.from ? 'from: ' + m.from + ', ' : '') + "only: ['power'] }]"; });
  if (lines.length) block = block.replace(/\s*$/, '') + '\n    // POWERFUL: its own groups, the same again from the other side 1.1 s later (tools/ship-marks.cjs)\n    ' + lines.join(', ') + ',\n    // POWERFUL: end\n  ';
  src = src.slice(0, si) + block + src.slice(end);
  out.fast[id] = drop.length + '/' + rows.length; out.power[id] = add.length + '/' + rows.length;
}
fs.writeFileSync(F, src);
delete require.cache[F]; require(F);
console.log('高速機で出さない', JSON.stringify(out.fast)); console.log('強力機で足す', JSON.stringify(out.power));
