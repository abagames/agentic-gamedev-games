// 地上・水上の敵が、残骸・煙や火・木や建物でどれだけ隠れるか。同じ瞬間を「全部あり」と「その種類なし」で描き、敵の画素の見えている割合を比べる。
// 使い方: node tools/cover.cjs [--level N] [--zip review.zip --run N（人の記録を再生）| --policy you_s3 --seeds 2] [--every 0.5] [--page 版のフォルダ]
const path = require('path'); let pw; try { pw = require('playwright-core'); } catch { pw = require('playwright'); }
const { POLICY_SRC, PROFILES } = require('./balance.cjs'), a = process.argv, opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const lv = +opt('level', 1), every = +opt('every', 0.5), pol = opt('policy', 'you_s3'); let rep = null;
if (opt('zip')) rep = JSON.parse(require('child_process').execFileSync('unzip', ['-p', opt('zip'), `replays/run-${opt('run', 1)}.json`], { maxBuffer: 1e8 }));
(async () => {
  const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 300, height: 400 } });
  p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + path.resolve(opt('page', path.join(__dirname, '..')), 'index.html')); await p.waitForTimeout(600); await p.evaluate(() => { window.__proto.setPaused(true); window.requestAnimationFrame = () => 0; }); await p.waitForTimeout(500); // 止めた直後に残る1コマを流してから始める
  await p.evaluate(({ lv, rep, pol, src, prof, seed }) => { const P = window.__proto; P.setPaused(true); window.requestAnimationFrame = () => 0; const s0 = rep ? rep.seed : null; P.loadLevel(rep ? (s0.level || 0) : lv); P.reset(rep ? (typeof s0 === 'object' ? s0.seed : s0) : seed); if (!rep) P.setLives(999);
    const f = rep ? null : (0, eval)(src)(pol, prof); let t = 0, k = 0, cur = [0, 0, 0]; const H = rep ? new Map(rep.hashes) : null;
    window.adv = n => { for (let i = 0; i < n; i++, t++) { if (rep) { if (t >= rep.ticks) return false; while (k < rep.inputs.length && rep.inputs[k][0] <= t) cur = rep.inputs[k++][1]; P.replayTick(cur); const h = H && H.get(t + 1); if (h !== undefined && h !== P.rulesHash()) throw new Error('再生がずれた: 刻み ' + (t + 1)); } else { const c = f(P.vis(), t); P.setInput(c.x, c.y, 0); P.step(1); } if (P.game.state === 'result') return false; } return true; };
    window.look = () => { const ids = window.ids || (window.ids = new WeakMap()); window.nid = window.nid || 0; const G = new Set(['t', 'h', 'g', 'n', 'fuel', 'boat', 'lamp', 'flak', 'xfmr', 'sam', 'sled', 'ammo', 'sub', 'well', 'buggy', 'dest', 'barge', 'pt', 'aa']);
      const all = P.enemies.filter(e => !e.dead && e.state === 0 && !e.hidden && e.sunkT === undefined && e.scr), gr = all.filter(e => (G.has(e.kind) || (e.kind === 'sea' || e.kind === 'pop' || e.kind === 'glide') && e.low) && e.scr[1] > 20 && e.scr[1] < 300 && e.scr[0] > 12 && e.scr[0] < 228);
      const box = e => [e.scr[0] - e.hb[0] - 2, e.scr[1] - e.hb[1] - 2, e.scr[0] + e.hb[0] + 2, e.scr[1] + e.hb[1] + 2], hit = (u, v) => u[0] < v[2] && v[0] < u[2] && u[1] < v[3] && v[1] < u[3], pl = [P.vis().p[0] - 14, P.vis().p[1] - 16, P.vis().p[0] + 14, P.vis().p[1] + 16];
      const free = gr.filter(e => !hit(box(e), pl) && all.every(o => o === e || !hit(box(e), box(o)))); if (!free.length) return [];
      const B = free.map(box), none = P.charPixels(B, { wrecks: false, fx: false, plants: false }), full = P.charPixels(B, {}), noW = P.charPixels(B, { wrecks: false }), noF = P.charPixels(B, { fx: false }), noP = P.charPixels(B, { plants: false });
      return free.map((e, i) => { if (!ids.has(e)) ids.set(e, ++window.nid); return { id: ids.get(e), k: e.kind, t: +P.cam[2].toFixed(1), y: Math.round(e.scr[1]), n: none[i], full: full[i], w: noW[i] - full[i], f: noF[i] - full[i], p: noP[i] - full[i] }; }).filter(r => r.n > 40); };
  }, { lv, rep, pol, src: POLICY_SRC, prof: PROFILES[pol], seed: +opt('seed', 3) });
  const R = []; const L = (require('../levels.js')[lv] || {}).bossT || 170; for (let k = 0; k < L / every; k++) { const ok = await p.evaluate(n => window.adv(n), Math.round(every * 60)); if (!ok) break; R.push(...await p.evaluate(() => window.look())); }
  await b.close();
  const by = {}; for (const r of R) (by[r.k] = by[r.k] || []).push(r);
  console.log(`測った回数 ${R.length}（敵 ${new Set(R.map(r => r.id)).size}）  見えている割合の中央値・半分以上隠れた割合・主な原因（半分以上隠れたとき、それがなければ 25% 以上多く見えた割合: 残骸 / 煙や火 / 木や建物）`);
  for (const [k, v] of Object.entries(by)) { const s = v.map(r => r.full / r.n).sort((x, y) => x - y), bad = v.filter(r => r.full / r.n < 0.5), c = q => bad.filter(r => r[q] / r.n > 0.25).length; console.log(`  ${k.padEnd(5)} ${v.length} 回  中央 ${(100 * s[s.length >> 1]).toFixed(0)}%  半分以上隠れた ${(100 * bad.length / v.length).toFixed(1)}%  残骸 ${c('w')} / 煙火 ${c('f')} / 木・建物 ${c('p')}`); }
  // 続けて隠れた敵: 1秒以上、半分以上
  const ids = {}; for (const r of R) (ids[r.id] = ids[r.id] || []).push(r); const long = []; for (const v of Object.values(ids)) { let run = []; for (const r of [...v, { full: 1, n: 1 }]) { if (r.full / r.n < 0.5) run.push(r); else { if (run.length * every >= 1) long.push(run); run = []; } } }
  console.log(`1 秒以上続けて半分以上隠れた敵: ${long.length} 回`); for (const q of long.sort((x, y) => y.length - x.length).slice(0, 12)) { const m = z => q.reduce((s, r) => s + r[z] / r.n, 0) / q.length; console.log(`  ${q[0].t}〜${q[q.length - 1].t}秒 ${q[0].k} y${q[0].y}→${q[q.length - 1].y} 見えた ${(100 * q.reduce((s, r) => s + r.full / r.n, 0) / q.length).toFixed(0)}%  残骸で ${(100 * m('w')).toFixed(0)}% 煙火で ${(100 * m('f')).toFixed(0)}% 木・建物で ${(100 * m('p')).toFixed(0)}%`); }
})();
