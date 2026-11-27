// Probe for tools/replay-probe.mjs (from session s6): every shop of a recorded run: purse coming in and going
// out, purchases, DEEPENs, the MAIN family and its parts, DEEPEN's price. For A5, A9, B1 and B3.
const S = require('../core.js');
const out = []; let ph = '', w = 0, enter = null;
module.exports = {
  step(st, tick, input, events) {
    if (st.phase === 'shop' && ph !== 'shop') enter = { w: st.wave, money: st.money, deep: st.deep, bought: st.stats.bought, main: st.main, held: st.held, fam: st.d.fam[st.main] || 0, dc: st.main ? S.deepCost(st) : 0 };
    if (st.phase !== 'shop' && ph === 'shop' && enter) out.push(`after w${enter.w}: purse in ${enter.money} out ${st.money}  bought ${st.stats.bought - enter.bought}  deepened ${st.deep - enter.deep}  MAIN ${enter.main || '-'}${enter.held ? ' held' : ''} ${enter.fam} parts  DEEPEN cost ${enter.dc}`);
    ph = st.phase;
  },
  end(st) { out.push(`total deepened ${st.deep}, main ${st.main}, parts ${st.d.fam[st.main]}`); },
  report() { console.log(out.join('\n')); },
};
