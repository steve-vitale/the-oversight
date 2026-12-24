// contrast.js <root> <seed> <arm: known|unknown|open> : one staged away fight, same trio, same species
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], arm = process.argv[4];
if (arm === 'open') process.env.FIGHTOPEN = '1';
const { loadGame, setupGame, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const W4 = ['congregation', 'strike', 'influencer', 'audit', 'reunion', 'suburb', 'eulogy', 'algorithm', 'eater'];
(async () => {
  const { Game } = await loadGame({ seed, mode: 'trick-contrast', landing: 'varied' });
  let out;
  await quietLog(async () => {
    await setupGame(Game);
    const v = Game.state.village;
    const ppl = (v.roster || []).filter(id => id !== Game.villagerId && !(Game.vpOf(id) || {}).dead);
    const trio = ppl.slice(0, 3);
    v.health = v.health || {};
    for (const id of trio) { v.health[id] = 100; try { Game.villagerGearUp(id, true); } catch (e) {} }
    const mid = W4[seed % W4.length];
    const mdef = (Game.data.monsters || []).find(m => m.id === mid);
    Game.state.villagerTricks = Game.state.villagerTricks || {};
    if (arm === 'unknown') delete Game.state.villagerTricks[mid]; else Game.state.villagerTricks[mid] = true;
    const rec = Game.fieldFight(trio[0], mdef, null, { awareness: false, allies: 2, allyVids: trio.slice(1), allyFromStart: true, expedition: true });
    out = { seed, arm, mid, trio: trio.map(x => String(x).slice(0, 14)), knows: Game.villageKnowsTrick(mid),
      outcome: rec.outcome, intentWhy: rec.intentWhy, rounds: rec.rounds, vHpLeft: rec.vHpLeft, mHpLeft: rec.mHpLeft,
      mDealt: rec.mDealt, vTaken: rec.vTaken, allyTaken: rec.allyTakenReal, ally2Taken: rec.ally2TakenReal,
      trickActs: (rec.log || []).filter(l => /trick|argue|wait|inefficient|contradict|tank|poison|meet|leave|focus/i.test(typeof l === 'string' ? l : JSON.stringify(l))).length,
      trickLog: (rec.trickLog || []).slice(0, 6), sigW4: rec.sigW4 ? Object.keys(rec.sigW4).slice(0, 8) : null, allyHpLeft: rec.allyHpLeft, ally2HpLeft: rec.ally2HpLeft, trickOpen: rec.trickOpen, keys: Object.keys(rec).filter(k => /trick|sig|counter/i.test(k)) };
  });
  process.stdout.write('\n@@' + JSON.stringify(out) + '\n');
})().catch(e => { console.error(e.stack); process.exit(1); });
