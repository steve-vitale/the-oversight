#!/usr/bin/env node
// A returning stranger (alienPlayers.js, 2026-12-23). w5's playloop runs
// had one stranger back 13 and 16 times, whole each time and unchanged.
// Proves on the real engine:
//   - a village that drives a stranger off is rid of them (apDeactivate),
//     and one it fails to drive off is still there;
//   - Calm is for animals: it neither offers nor works on a stranger, and a
//     fight that ends quietly is never written down as you running;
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
    G.fieldFight = function () { fought++; return { outcome, mHpStart: 100, mHpLeft: outcome === 'vKill' ? 0 : 40 }; };
    Math.random = () => 0; // the brave step up: the outcome is what is under test
    try { await quietLog(() => G.apVillagerRetaliate('countess_sable', victim)); }
    finally { G.npcTemper = temper0; G.npcNeeds = needs0; G.fieldFight = ff0; Math.random = rnd0; }
    return { fought, here: !!G.apActive().countess_sable };
  };
  // The engine's own words for an ending: the village used to wait for
  // 'victory', which no fight ever returns.
  let real; await quietLog(() => { real = G.fieldFight(roster[1], { id: 'alien_x', name: 'x', hp: [1, 1], attack: { name: 'a', damage: [1, 1] }, speed: 1, wave: 2 }, { name: 'x' }, {}); });
  ok('a villager who fells them ends the fight vKill', real && real.outcome === 'vKill', real && real.outcome);
  for (const o of ['vKill', 'mFlee']) {
    const r = await retaliate(o);
    ok('felled or run off by the village (' + o + '), a stranger is gone from the map', r.fought === 1 && r.here === false, JSON.stringify(r));
  }
  const lost = await retaliate('vFlee');
  ok('control: one the village could not drive off is still about', lost.fought === 1 && lost.here === true, JSON.stringify(lost));
  delete G.apActive().countess_sable;

  // ---- Calm, and how an ending is written down ----
  const fight = (pid, over) => {
    G.tbfight = null; delete G.state.alienEncounter;
    s.health = 100;
    const m = Object.assign(G.apBuildFighter(pid, 5, 4), over || {});
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, alive: true, fled: false, acted: false, moveLeft: 3, mx: 4, my: 4 };
    G.tbfight = { id: 'rival', over: false, round: 1, fighters: [p, m], order: ['p', m.key], turnIdx: 0 };
    return m;
  };
  const said = [];
  const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  s.kcal = 5000; s.abilities = [{ id: 'animal_ken', level: 1 }, { id: 'intimidating_presence', level: 1 }];
  const calm = () => (G.activatableAbilities() || []).find(x => x.id === 'animal_ken.calm_beast') || {};
  await quietLog(() => fight('vex_marlowe'));
  ok('Calm is not offered against a stranger', !calm().available, JSON.stringify(calm()));
  Math.random = () => 0.1; let tried;
  await quietLog(() => { tried = G.activateAbility('animal_ken.calm_beast', 'ap_vex_marlowe'); });
  Math.random = rnd0;
  ok('and does not end the fight if pressed anyway', !!G.tbfight && !G.tbfight.over && !G.tbFighter('ap_vex_marlowe').fled, String(tried));
  G.tbfight = { over: false, round: 1, fighters: [G.tbfight.fighters[0], { key: 'h_x', kind: 'hostile', name: 'Someone', hp: 50, maxHp: 50, alive: true, fled: false, mx: 5, my: 4 }], order: ['p', 'h_x'], turnIdx: 0 };
  ok('control: it is still offered where it was, beside someone who is not a stranger', !!calm().available, JSON.stringify(calm()));
  const ends = {};
  for (const r of ['calmed', 'routed', 'fled']) {
    ap.met = {}; await quietLog(() => { fight('sarge'); G.tbEnd(r); });
    ends[r] = (ap.met.sarge || {}).lastOutcome;
  }
  ok('a fight that ended quietly is not one you ran from', ends.calmed === 'parted', JSON.stringify(ends));
  ok('one that drove them off is one you won', ends.routed === 'won', JSON.stringify(ends));
  ok('control: running is still running', ends.fled === 'fled', JSON.stringify(ends));

  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
