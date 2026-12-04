// 新しい面が、ほかの面とどれだけ違うかを数える（LEVEL_AUTHORING.md §9）。面のデータ（levels.js）だけを見る。
// 使い方: node tools/variety.cjs [--level N（0 から。省略時は最後の面）]
const LEVELS = require('../levels.js'), k = process.argv.indexOf('--level'), me = k < 0 ? LEVELS.length - 1 : +process.argv[k + 1], L = LEVELS[me];
const AIR = new Set(['fighters', 'cross', 'behind', 'dive', 'bomber', 'gun', 'snake', 'heli', 'sea', 'pop', 'cargo', 'tandem', 'gyro', 'bats', 'jets', 'wing', 'blimp', 'ski', 'glide', 'link', 'lance', 'swift', 'tilt', 'orni', 'sails', 'spin', 'scis', 'clam', 'moth', 'barge', 'hop', 'broad', 'zig', 'tow', 'ferry', 'squad', 'tort', 'split', 'mimic', 'beat', 'carr']); // 新しい空中の敵を作ったら足す
const DENSITY = { fighters: 1.4, cross: 1.4, behind: 1.4, dive: 1.4 }; // main.js の FIGHTER_DENSITY
const count = lv => { const c = {}; for (const [t, kind, ...a] of lv.script) { if (t >= lv.bossT) continue; const q = kind === 'bomber' && a[1] ? a[1] : kind; const n = Array.isArray(a[0]) ? a[0].length : kind === 'link' ? 2 : kind === 'tow' ? 5 : kind === 'barge' ? a[1] : kind === 'squad' ? a[1] + 1 : kind === 'carr' ? 1 : kind === 'scis' ? a[0] * 2 : ['broad', 'ferry', 'moth', 'spin', 'bomber', 'heavy', 'heli', 'cargo', 'tandem', 'wing', 'blimp', 'tilt'].includes(kind) ? 1 : Math.round(a[0] * (DENSITY[kind] || 1)); c[q] = (c[q] || 0) + n; } return c; };
const sum = o => Object.values(o).reduce((x, y) => x + y, 0), C = count(L), tot = sum(C), air = Object.fromEntries(Object.entries(C).filter(([q]) => AIR.has(q)));
const zone = (lv, t) => { const z = 8 * t; let g = ''; for (const [z0, n] of lv.ground) if (z >= z0) g = n; return g; };
console.log(`${L.id}: 敵 ${tot}（空中 ${sum(air)}）`, JSON.stringify(C)); let ok = true; const judge = (name, v, pass) => { if (!pass) ok = false; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}: ${v}`); };
for (const O of LEVELS) if (O !== L) { const D = count(O), shared = Object.entries(C).filter(([q]) => D[q]).reduce((s, [, n]) => s + n, 0), sa = Object.entries(air).filter(([q]) => D[q]).reduce((s, [, n]) => s + n, 0);
  judge(`${O.id} と同じ種類の敵の割合 30% 以下`, `${(100 * shared / tot).toFixed(0)}%`, shared / tot <= 0.3); judge(`${O.id} と同じ種類の空中の敵 35% 以下`, `${(100 * sa / Math.max(1, sum(air))).toFixed(0)}%`, sa <= 0.35 * sum(air));
  const gs = new Set(O.ground.map(g => g[1])), mine = L.sections.filter(s => s[3] !== 'boss').map(s => zone(L, (s[1] + s[2]) / 2)), same = mine.filter(g => gs.has(g)).length; judge(`${O.id} と同じ地面の区間 2 つ以下`, `${same} / ${mine.length}`, same <= 2); judge(`${O.id} とボスが違う`, L.boss, L.boss !== O.boss); judge(`${O.id} と道中の曲が違う`, L.music, L.music !== O.music); }
const grounds = new Set(L.sections.map(s => zone(L, (s[1] + s[2]) / 2))); judge('区間ごとの地面の種類 6 つ以上', `${grounds.size}（${[...grounds].join('、')}）`, grounds.size >= 6);
{ const [q, n] = Object.entries(C).sort((x, y) => y[1] - x[1])[0]; judge('1つの種類が敵の 45% 以下', `${q} ${(100 * n / tot).toFixed(0)}%`, n <= 0.45 * tot); }
process.exit(ok ? 0 : 1);
