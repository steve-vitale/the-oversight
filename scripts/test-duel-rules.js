#!/usr/bin/env node
// test-duel-rules.js — the duel's three written rules, each proved on the
// real Game.duelFight with the duelists' stats held fixed:
//   1. "to the yield": a finishing blow under 60% of max HP is a yield,
//      a blow of 60%+ kills ("accidents happen").
//   2. a duelist's weapon adds to every blow they strike ([4+wb, 8+wb]).
//   3. at the 15-round cap the LESS-hurt duelist takes it.
// _cxStats is pinned per test (hp, weapon, bravery) and wornDamage is
// pinned where a blow's size must be exact; the round loop, the outcome
// rules and sealDamageResult are the game's own.
// Usage: node scripts/test-duel-rules.js   Exit 0 pass, 1 fail. No repo writes.
'use strict';
const path = require('path');
const { loadGame, setupGame } = require(path.join(__dirname, 'sim-harness'));

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}

(async () => {
  const { Game } = await loadGame({ seed: 20261215 });
  await setupGame(Game);
  const roster = ((Game.state.village || {}).roster || []).filter(id => id !== Game.villagerId);
  if (roster.length < 2) { console.log('setup: roster < 2'); process.exit(1); }
  const [A, B] = roster;
  const realStats = Game._cxStats, realWorn = Game.wornDamage;
  const base = { maxHp: 100, bravery: 0, tracking: 0, survival: 0, trust: 10, nota: 0, temper: 'steady', wb: 0, clever: false };
  function duel(stats, worn) {
    Game._cxStats = function (pid) { return Object.assign({}, base, { name: pid === A ? 'A' : 'B' }, stats[pid === A ? 'a' : 'b']); };
    if (worn) Game.wornDamage = worn;
    try { return Game.duelFight(A, B); }
    finally { Game._cxStats = realStats; Game.wornDamage = realWorn; }
  }

  console.log('== to the yield: only a massive blow kills ==');
  {
    // B starts at 5 HP; every blow on B is exactly 10 (10% of max): a yield.
    const r = duel({ a: { hp: 100 }, b: { hp: 5, bravery: 100 } }, (t, amt) => t === B ? 10 : 0);
    check('small finishing blow: B yields', r.outcome === 'bYield', r.outcome);
    // Control: the same fight with a 70-point blow (70% of max) kills.
    const k = duel({ a: { hp: 100 }, b: { hp: 5, bravery: 100 } }, (t, amt) => t === B ? 70 : 0);
    check('control: 60%+ finishing blow kills', k.outcome === 'bDied', k.outcome);
    const y = duel({ a: { hp: 5, bravery: 100 }, b: { hp: 100 } }, (t, amt) => t === A ? 10 : 0);
    check('small finishing blow on A: A yields', y.outcome === 'aYield', y.outcome);
  }

  console.log('== a weapon adds to every blow ==');
  {
    const blows = { a: [], b: [] };
    duel({ a: { hp: 100, wb: 10, bravery: 100 }, b: { hp: 100, wb: 0, bravery: 100 } },
      (t, amt) => { (t === B ? blows.a : blows.b).push(amt); return 1; });
    check('A struck blows', blows.a.length > 0, String(blows.a.length));
    check("A's blows carry the weapon: all in [14, 18]",
      blows.a.length > 0 && blows.a.every(d => d >= 14 && d <= 18), JSON.stringify(blows.a.slice(0, 8)));
    check("unarmed B's blows stay in [4, 8]",
      blows.b.length > 0 && blows.b.every(d => d >= 4 && d <= 8), JSON.stringify(blows.b.slice(0, 8)));
    const blowsB = [];
    duel({ a: { hp: 100, bravery: 100 }, b: { hp: 100, wb: 6, bravery: 100 } },
      (t, amt) => { if (t === A) blowsB.push(amt); return 1; });
    check("armed B's blows carry the weapon: all in [10, 14]",
      blowsB.length > 0 && blowsB.every(d => d >= 10 && d <= 14), JSON.stringify(blowsB.slice(0, 8)));
  }

  console.log('== round cap: the less-hurt takes it ==');
  {
    // Fearless duelists, tiny blows: nobody yields or breaks in 15 rounds.
    // B takes 2 per blow, A takes 1: A is less hurt and must take it.
    const r = duel({ a: { hp: 100, bravery: 100 }, b: { hp: 100, bravery: 100 } }, (t) => t === B ? 2 : 1);
    check('fight ran to the cap', r.rounds === 15, String(r.rounds));
    check('less-hurt A wins at the cap', r.outcome === 'aWon', r.outcome + ' aTaken=' + r.aTaken + ' bTaken=' + r.bTaken);
    const s = duel({ a: { hp: 100, bravery: 100 }, b: { hp: 100, bravery: 100 } }, (t) => t === A ? 2 : 1);
    check('less-hurt B wins at the cap', s.rounds === 15 && s.outcome === 'bWon', s.rounds + ' ' + s.outcome);
  }

  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
})().catch(err => { console.error(err); process.exit(1); });
