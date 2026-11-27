// SWATH save (T2): everything that outlives a run, in one versioned object under one localStorage key.
//   { v, hi, opened, rec, opt, unlocks, prog, legacyOpen, allShips }
//   hi       the best score (was 'swath.hi')
//   opened   (v1) the levels opened for every ship; since v2 only a floor kept from a v1 save: N2 opens a ship's level
//            L+1 when that ship clears L (from rec)
//   unlocks  (v3, G3) ship id -> 1: the ships opened by their own achievement (unlocks.js); the first six are open
//   prog     (v3) ship id -> the best progress towards its achievement (the panel's "BEST")
//   legacyOpen (v3) a v2 save's ships opened by marks (the first n in SHIPS order), kept open
//   allShips (v2) every ship open: a save brought from v1 (its player had them all)
// G3 (the person, 2026-11-23): every ship past the first six opens by an achievement of its own; no marks, no pace
// target. (v2, the same day, had marks: three ships a mark in order; replaced.)
//   rec      per ship and level, 'id:level' -> { w: highest wave, c: clears, s: best score } (was 'swath.rec.v1', G2)
//   opt      the settings (was 'swath.opt.v1'); kept by a reset
// Never read by the rules: what enters a run from here goes through its start condition (core.js, startOf).
//
// Slots: a build served from a snapshot (.../snapshots/swath/NN-label/) saves under 'swath.save.play', anything else
// (the working copy, a release) under 'swath.save', so a hand-over played under Live Server and the working copy on
// the same origin never write each other's saves, while one snapshot's records carry to the next. A slot found empty
// is filled once from the old separate keys, which are left as they were.
// A save of a newer version than this build knows is refused: the build plays on a fresh save in memory and writes
// nothing, so going back to an older snapshot cannot spoil a newer save.
(function (root) {
  const VERSION = 3, KEYS = { main: 'swath.save', play: 'swath.save.play' }, MAGIC = 'SWATH SAVE';
  const LEGACY = { hi: 'swath.hi', opened: 'swath.level', rec: 'swath.rec.v1', opt: 'swath.opt.v1' };

  function fresh() { return { v: VERSION, hi: 0, opened: 0, rec: {}, opt: {}, unlocks: {}, prog: {}, legacyOpen: 0, allShips: false }; }
  const num = (x, lo, hi) => { x = Math.floor(+x); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : lo; };
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  // a save of any known version, or an unversioned one (the old keys gathered), brought to this version and cleaned:
  // only known fields of the right shape are kept, so a damaged or hand-edited save cannot reach the game
  function migrate(raw, levels) {
    raw = obj(raw); const out = fresh();
    out.hi = num(raw.hi, 0, Number.MAX_SAFE_INTEGER);
    out.opened = num(raw.opened, 0, levels === undefined ? 5 : levels);
    for (const [k, r] of Object.entries(obj(raw.rec))) {
      if (!/^[a-z0-9_]+:\d+$/.test(k)) continue; const q = obj(r);
      out.rec[k] = { w: num(q.w, 0, 9999), c: num(q.c, 0, 1e9), s: num(q.s, 0, Number.MAX_SAFE_INTEGER) };
    }
    out.opt = Object.assign({}, obj(raw.opt));
    for (const [k, v] of Object.entries(obj(raw.unlocks))) if (/^[a-z0-9_]+$/.test(k) && v) out.unlocks[k] = 1;
    for (const [k, v] of Object.entries(obj(raw.prog))) if (/^[a-z0-9_]+$/.test(k) && Number.isFinite(+v)) out.prog[k] = Math.max(0, +v);
    // v2: the ships its marks had opened (6 at first, 3 a mark, in SHIPS order) stay open
    if (raw.v === 2 && !raw.allShips) { const marks = Array.isArray(raw.marks) ? new Set(raw.marks.filter(m => typeof m === 'string')).size : 0; out.legacyOpen = 6 + 3 * (marks + Object.values(out.rec).filter(r => r.c > 0).length); }
    else out.legacyOpen = num(raw.legacyOpen, 0, 999);
    // v1 (or the old keys): the player had every ship, and the levels they opened stay open for every ship
    out.allShips = (raw.v || 0) < 2 ? Object.keys(out.rec).length > 0 || out.opened > 0 : !!raw.allShips;
    return out;
  }
  // what a stored text holds: { save } or { refused: reason }
  function parse(text, levels) {
    let raw; try { raw = JSON.parse(text); } catch (e) { return { refused: 'NOT A SWATH SAVE' }; }
    if (raw && raw.magic === MAGIC) raw = raw.save;   // an exported file
    if (!raw || typeof raw !== 'object' || !Number.isInteger(raw.v)) return { refused: 'NOT A SWATH SAVE' };
    if (raw.v > VERSION) return { refused: 'SAVED BY A NEWER BUILD (VERSION ' + raw.v + ')' };
    return { save: migrate(raw, levels) };
  }
  function legacy(store, levels) {
    const get = (k) => { try { return store.getItem(k); } catch (e) { return null; } };
    const js = (k) => { try { return JSON.parse(get(k)); } catch (e) { return null; } };
    const any = Object.values(LEGACY).some(k => get(k) !== null);
    if (!any) return null;
    return migrate({ hi: get(LEGACY.hi), opened: get(LEGACY.opened), rec: js(LEGACY.rec), opt: js(LEGACY.opt) }, levels);
  }
  const slotOf = (pathname) => /\/snapshots\/swath\/\d+-[^/]+\//.test(pathname || '') ? 'play' : 'main';
  // open the save: { save, slot, key, from: 'saved' | 'old keys' | 'new' | 'refused' | 'no storage', note, writable }
  function open(store, pathname, levels) {
    const slot = slotOf(pathname), key = KEYS[slot];
    let text = null, ok = true; try { text = store.getItem(key); } catch (e) { ok = false; }
    if (!ok) return { save: fresh(), slot, key, from: 'no storage', writable: false };
    if (text !== null) {
      const r = parse(text, levels);
      if (r.save) return { save: r.save, slot, key, from: 'saved', writable: true };
      return { save: fresh(), slot, key, from: 'refused', note: r.refused, writable: false };
    }
    const old = legacy(store, levels);
    const h = { save: old || fresh(), slot, key, from: old ? 'old keys' : 'new', writable: true };
    write(store, h); return h;
  }
  function write(store, h) { if (!h.writable) return false; try { store.setItem(h.key, JSON.stringify(h.save)); return true; } catch (e) { return false; } }
  // export: a text file of its own kind, so a wrong file is told apart from a damaged one
  function exportText(save, build) { return JSON.stringify({ magic: MAGIC, build: build || null, at: new Date().toISOString(), save }, null, 1) + '\n'; }
  // G3: whether ship i (id) is open: the first `first`, any opened by its achievement, any a v2 save had opened
  const shipOpen = (save, id, i, first) => save.allShips || i < Math.max(first, save.legacyOpen) || !!save.unlocks[id];
  // the highest level open: one above the highest cleared with any ship (the person, 2026-11-23, after s24: N2's levels
  // per ship were dropped; a clear opens the next level for every ship). `id` is kept for the callers
  function levelOf(save, id, levels) {
    let top = save.opened;
    for (const [k, r] of Object.entries(save.rec)) { const l = +k.split(':')[1]; if (r.c > 0) top = Math.max(top, l + 1); }
    return Math.min(levels === undefined ? 5 : levels, top);
  }
  // a run's end: each ship not yet open whose achievement the run met is opened, and each one's best progress kept;
  // conds: [[id, say, test, prog]] (unlocks.js COND); returns the ids opened
  function unlockRun(save, feats, conds, idx, first) {
    const out = [];
    for (const [id, , test, prog] of conds) {
      if (shipOpen(save, id, idx[id], first)) continue;
      const v = prog(feats)[0]; if (v > (save.prog[id] || 0)) save.prog[id] = v;
      if (test(feats)) { save.unlocks[id] = 1; out.push(id); }
    }
    return out;
  }
  // reset: records, levels opened, best score and unlocks; the settings stay
  function reset(save) { const out = fresh(); out.opt = Object.assign({}, save.opt); return out; }
  // a few words for a confirm screen
  function sum(save) { const rs = Object.values(save.rec); return { ships: new Set(Object.keys(save.rec).map(k => k.split(':')[0])).size, kept: rs.length, clears: rs.reduce((a, r) => a + r.c, 0), opened: save.opened, hi: save.hi }; }

  const api = { VERSION, shipOpen, levelOf, unlockRun, KEYS, LEGACY, MAGIC, fresh, migrate, parse, legacy, slotOf, open, write, exportText, reset, sum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SWATH_SAVE = api;
})(typeof window !== 'undefined' ? window : globalThis);
