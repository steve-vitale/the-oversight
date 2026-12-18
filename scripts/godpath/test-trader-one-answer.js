'use strict';
// The river trader asks once (game.js evRiverTrader: "Feed them (~600 kcal),
// trade (a day-part), or be rude (free — but the river remembers)"). Found
// by the standing-asks browser proof (2026-12-18): the play loop's card
// stayed after it was answered, and each further press fed, traded or
// snubbed again (another -3 trust each time). One answer a visit.
// Prepared scene (labelled): a new run, the event fired through its handler.
const K = require('./lib'), T = K.reporter('trader one answer');
(async () => {
  const G = await K.load({ seed: 20261218 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  s.day = 21;
  G.evRiverTrader({ id: 'river_trader' });
  const ids = Object.keys(v.trust || {});
  const sum = () => ids.reduce((t, id) => t + (v.trust[id] || 0), 0);
  T.ok('prepared: the trader is at the gate, unanswered', s.riverTrader && s.riverTrader.day === 21 && !s.riverTrader.greeted && ids.length > 0);
  const t0 = sum();
  G.snubRiverTrader();
  const t1 = sum();
  T.ok('turned away: trust falls once', t1 < t0 && s.riverTrader.greeted, t0 + ' -> ' + t1);
  const again = G.snubRiverTrader();
  T.ok('a second "turn away" does nothing more', again === null && sum() === t1, String(sum()));
  const p0 = G.pantryKcal ? G.pantryKcal() : 0;
  const fed = G.feedRiverTrader();
  T.ok('nor can they then be fed from the stores', fed === null && (G.pantryKcal ? G.pantryKcal() : 0) === p0 && sum() === t1);
  T.ok('nor traded with', G.tradeRiverTrader() === null);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
