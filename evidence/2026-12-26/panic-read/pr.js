// Agent tool, read-only: villager-hostile fights and how they ended. Counts
// hostile turns, yields, freezes, flees (by the fight's own lines and flags)
// and the fights' results. Sets nothing the game reads.
module.exports = function (G) {
  const D = { hostileTurns: 0, yields: 0, freezes: 0, flees: 0, fights: 0, results: {}, errs: 0 };
  const seen = new WeakSet();
  const ht = G.tbHostileTurn;
  if (ht) G.tbHostileTurn = function (h) {
    let was = null;
    try { if (h && h.kind === 'hostile' && h.villagerId) { D.hostileTurns++; was = { y: !!h.yielded, f: !!h.fled }; const f = G.tbfight; if (f && !seen.has(f)) { seen.add(f); D.fights++; } } } catch (e) { D.errs++; }
    const r = ht.apply(this, arguments);
    try { if (was) { if (!was.y && h.yielded) D.yields++; if (!was.f && h.fled) D.flees++; } } catch (e) { D.errs++; }
    return r;
  };
  const sy = G.say;
  if (sy) G.say = function (m) { try { if (/freezes\. Just|can't move\. Panic/.test(String(m))) D.freezes++; } catch (e) { D.errs++; } return sy.apply(this, arguments); };
  const te = G.tbEnd;
  if (te) G.tbEnd = function (res) { try { if (G.tbfight && G.tbfight.fighters.some(x => x.kind === 'hostile' && x.villagerId)) D.results[res] = (D.results[res] || 0) + 1; } catch (e) { D.errs++; } return te.apply(this, arguments); };
  return { out() { return D; } };
};
