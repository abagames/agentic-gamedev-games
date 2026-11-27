// per wave of each run: state at wave start and what happened in it, read from state differences
const out = []; let wave = 0, cur = null, last = null;
const snap = (st) => ({ hits: st.stats.hits, got: st.stats.got, drop: st.stats.dropped, kills: st.stats.kills, od: st.stats.odTicks, wt: st.stats.waveTicks, bought: st.stats.bought, rep: st.repairs, rer: st.stats.rerolls });
module.exports = {
  begin(run, st) { wave = 0; cur = null; out.push('--- run ' + (run && (run.run || run.startedAt) || '')); },
  step(st, tick, input) {
    if (st.phase === 'wave' && st.wave !== wave) {
      const s = snap(st);
      if (cur) out.push(line(cur, s, st));
      wave = st.wave; cur = { w: wave, s, hp: st.p.hp, maxhp: st.d.maxhp, money: st.money, wp: st.weapons.map(w => w.k[0] + w.tier).join(''), items: Object.entries(st.items).map(([k, v]) => k + (v > 1 ? v : '')).join(','), mult: Math.floor(st.mult), t: st.t };
    }
    last = st;
  },
  end(st) { const s = snap(st); if (cur) out.push(line(cur, s, st)); out.push(`END ${st.clear ? 'CLEAR' : 'dead w' + st.wave + ' by ' + st.cause} ship ${st.ship} score ${st.score} hits ${st.stats.hits} got ${st.stats.got}/${st.stats.dropped} bought ${st.stats.bought} repairs ${st.repairs} rerolls ${st.stats.rerolls} spent ${st.stats.spent} earned ${st.stats.earned} unspent ${st.money} stolen ${st.stats.stolen} dmgBy ${JSON.stringify(Object.fromEntries(Object.entries(st.stats.dmg).map(([k, v]) => [k, Math.round(v)])))} dmg ${st.d.dmg.toFixed(1)} rate ${st.d.rate.toFixed(1)} speed ${st.d.speed.toFixed(2)}`); },
  report() { console.log(out.join('\n')); },
};
function line(c, s, st) { const d = (k) => s[k] - c.s[k], wt = d('wt') || 1; return `w${c.w} hull ${c.hp}/${c.maxhp} purse ${c.money} x${c.mult} [${c.wp}] {${c.items}} | hits ${d('hits')} got ${d('got')}/${d('drop')} kills/s ${(d('kills') / (wt / 60)).toFixed(1)} od ${(100 * d('od') / wt).toFixed(0)}% | then bought ${d('bought')} repaired ${d('rep')} rerolled ${d('rer')}`; }
