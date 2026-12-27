// preload, read only (w12 2026-12-26): letters-panel, for the join letters branch's 16.
// At each dusk (first villagerMealDay call of a day): letters open, pantry
// kcal per living resident. At exit, from state.joinLog (the probes' own
// record): letters received (via 'applicant'), answered accept / refuse /
// silence / lapsed / came / still open, letters arrived (rosterId), and the
// mean and minimum dusk food per head, the most letters open at once and
// dusks with a full inbox (3). Same file under both arms. Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { letters: {}, perHead: { n: 0, sum: 0, min: null }, maxOpen: 0, fullDusks: 0, warn: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  let dusk = -1;
  const o = G.villagerMealDay;
  if (typeof o === 'function') G.villagerMealDay = function () {
    try {
      const d = day();
      if (d !== dusk) {
        dusk = d;
        const m = (G.state.membership) || null;
        const apps = ((m && m.applications) || (G.mshipState ? (G.mshipState().applications || []) : [])).length;
        R.maxOpen = Math.max(R.maxOpen, apps); if (apps >= 3) R.fullDusks++;
        const v = G.state.village || {};
        const living = (v.roster || []).filter(id => { const p = G.getPerson ? G.getPerson(id) : null; return p && !p.dead; }).length;
        const k = G.pantryKcal ? G.pantryKcal() : 0;
        if (living > 0) { const ph = k / living; R.perHead.n++; R.perHead.sum += ph; R.perHead.min = R.perHead.min == null ? ph : Math.min(R.perHead.min, ph); }
      }
    } catch (e) { R.warn++; }
    return o.apply(this, arguments);
  };
  process.on('exit', () => {
    try {
      const Lg = (G.state && G.state.joinLog) || [];
      const T = { received: 0, accept: 0, refuse: 0, silence: 0, lapsed: 0, came: 0, open: 0, arrived: 0 };
      for (const e of Lg) {
        if (e.via !== 'applicant') continue;
        T.received++;
        if (e.answer && T[e.answer] != null) T[e.answer]++; else if (!e.answer) T.open++;
        if (e.rosterId) T.arrived++;
      }
      R.letters = T;
      R.perHead.mean = R.perHead.n ? Math.round(R.perHead.sum / R.perHead.n) : null;
      R.perHead.min = R.perHead.min == null ? null : Math.round(R.perHead.min);
    } catch (e) { R.warn++; }
    fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R));
  });
  return r;
};
