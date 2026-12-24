#!/usr/bin/env node
// A returning stranger (alienPlayers.js, 2026-12-23). w5's playloop runs
// had one stranger back 13 and 16 times, whole each time and unchanged.
// Proves on the real engine:
//   - a village that drives a stranger off is rid of them (apDeactivate),
//     and one it fails to drive off is still there.
// Usage: node scripts/godpath/test-rival-returns.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const ap = G.apState();
  s.day = 60;

  // ---- the village drives one off ----
  const roster = (v.roster || []).filter(id => id !== G.villagerId);
  const victim = roster[0];
  const temper0 = G.npcTemper, needs0 = G.npcNeeds, ff0 = G.fieldFight, rnd0 = Math.random;
  const retaliate = async (outcome) => {
    G.apActive().countess_sable = { enteredDay: 58, lastActionDay: 60 };
    let fought = 0;
    G.npcTemper = () => 'bold'; G.npcNeeds = () => ({ fear: 0 });
    G.fieldFight = function () { fought++; return { outcome, mHpStart: 100, mHpLeft: outcome === 'victory' ? 0 : 40 }; };
    Math.random = () => 0; // the brave step up: the outcome is what is under test
    try { await quietLog(() => G.apVillagerRetaliate('countess_sable', victim)); }
    finally { G.npcTemper = temper0; G.npcNeeds = needs0; G.fieldFight = ff0; Math.random = rnd0; }
    return { fought, here: !!G.apActive().countess_sable };
  };
  const won = await retaliate('victory');
  ok('the village fought back', won.fought === 1, JSON.stringify(won));
  ok('driven off by the village, a stranger is gone from the map', won.here === false);
  const lost = await retaliate('defeat');
  ok('control: one the village could not drive off is still about', lost.fought === 1 && lost.here === true, JSON.stringify(lost));
  delete G.apActive().countess_sable;

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
