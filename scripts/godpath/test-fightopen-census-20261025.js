#!/usr/bin/env node
'use strict';
// Proof for sim-findings #40 (fight-census undercount), via the
// fightopen-census instrument: a fight that "comes apart" in startCombat's
// opening pass MUST appear in the census even though a startCombat wrapper
// that opens its record only after a live fight returns (the dmg-audit
// pattern) records nothing for it.
//
// Fight A (over in the opening pass): the end is forced from inside the opening
// tbAdvance. It used to come from the game: a fight begun six squares off was
// over before anybody's turn. That was a fault, fixed 2026-12-24 (game.js
// tbWalkedClear), so the instrument's own case is now made here.
// Fight C (comes apart in play): that same six-square opening. It is a fight
// when it opens, and comes apart only after whole rounds in which nobody came
// nearer: "It comes apart — no one in reach, no one chasing" -> 'routed'.
// Fight B (control): same species adjacent to the player -> a live fight
// both the census and the wrapper record.
const K = require('./lib'), T = K.reporter('fightopen census');
const { loadGame, setupGame } = require('../sim-harness');
const { fight, captureSays } = K;
const { attachFightCensus } = require('../fightopen-census-20261025');

(async () => {
  const { Game } = await loadGame({ seed: 7, mode: 'fightopen-census' });
  await setupGame(Game);
  const census = attachFightCensus(Game);
  T.ok('tbfight property interception attached', census.attached === true);
  T.ok('tbEnd wrapper attached', census.tbEndWrapped === true);

  // dmg-audit-style wrapper: open a record only if startCombat returns a
  // live fight (the pattern whose undercount #40 names).
  let wrapperRecords = 0;
  const origStartCombat = Game.startCombat;
  Game.startCombat = function (...args) {
    const ret = origStartCombat.apply(this, args);
    try { if (Game.tbfight && !Game.tbfight.over) wrapperRecords++; } catch (e) {}
    return ret;
  };

  const says = captureSays(Game);

  // --- Fight A: over in the opening pass ---
  const origAdvance = Game.tbAdvance; let forced = 0;
  Game.tbAdvance = function (...args) {
    if (!forced++) return this.tbEnd('routed');
    return origAdvance.apply(this, args);
  };
  fight(Game, 'heckler', { px: 1, py: 4, mx: 7, my: 4 });
  Game.tbAdvance = origAdvance;
  T.ok('the end came from inside the opening pass', forced >= 1);
  const a = census.assignments[0] || {};
  T.ok('opening-pass fight assignment observed', census.assignments.length === 1);
  T.ok('opening-pass fight species recorded', a.mid === 'heckler');
  T.ok('opening-pass fight follows:false recorded', a.follows === false);
  T.ok('opening-pass fight closed as routed', census.outcomes.length === 1 && census.outcomes[0].result === 'routed');
  T.ok('opening-pass fight ended at round 1 (opening pass)', census.outcomes[0] && census.outcomes[0].round === 1);
  T.ok('startCombat wrapper recorded nothing for the opening-pass fight', wrapperRecords === 0);
  T.ok('census routed-before-record count is 1', census.routedBeforeRecord().length === 1);

  // --- Fight B: live control fight ---
  fight(Game, 'heckler', { px: 1, py: 4, mx: 2, my: 4 });
  T.ok('control fight assignment observed', census.assignments.length === 2);
  T.ok('startCombat wrapper recorded the live control fight', wrapperRecords === 1);
  try { Game.tbEnd('fled'); } catch (e) {}
  T.ok('control fight closed as fled', census.outcomes.length === 2 && census.outcomes[1].result === 'fled');
  T.ok('census and wrapper agree on live fights (2 assignments, 1 wrapper record for the live one only)', census.assignments.length === 2 && wrapperRecords === 1);

  // --- Fight C: begun six squares off, it is a fight, then comes apart ---
  const before = says.length;
  fight(Game, 'heckler', { px: 1, py: 4, mx: 7, my: 4 });
  T.ok('begun six squares off, it is not over when it opens', !!Game.tbfight && !Game.tbfight.over && census.outcomes.length === 2);
  T.ok('startCombat wrapper recorded it too', wrapperRecords === 2 && census.assignments.length === 3);
  for (let i = 0; i < 12 && census.outcomes.length === 2; i++) { if (Game.tbIsPlayerTurn()) Game.tbPlayerEndTurn(); else Game.tbAdvance(); }
  const c = census.outcomes[2] || {};
  T.ok('nobody came nearer: it comes apart after the opening round', c.result === 'routed' && c.round > 1, JSON.stringify(c));
  T.ok('comes-apart line spoken', Array.from(says).slice(before).some(l => /comes apart/.test(l)));

  says.restore();
  Game.startCombat = origStartCombat;
  census.restore();
  T.ok('restore leaves tbfight readable', (() => { try { Game.tbfight = null; return Game.tbfight === null; } catch (e) { return false; } })());
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exitCode = 1; });
