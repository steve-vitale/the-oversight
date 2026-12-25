#!/usr/bin/env node
'use strict';
const K = require('./godpath/lib'), T = K.reporter('party-disengage');
(async () => {
  const G = await K.load({ seed: 7 }); K.newRun(G);
  // Observe the real end-check decision without invoking rewards/death flows.
  let ended = null;
  const realEnd = G.tbEnd;
  G.tbEnd = result => { ended = result; G.tbfight.over = true; };
  const run = (options = {}) => {
    ended = null; G._pendingPack = options.pack || null;
    const p = { key: 'p', kind: 'player', alive: true, hp: 100, mx: 0, my: 0, ...options.player };
    const m = { key: 'm', kind: 'monster', alive: true, hp: 100, mx: 7, my: 7,
      mdef: { size: 1, follows: false, attack: { pattern: { type: 'burst', radius: 1 } } }, ...options.monster };
    G.tbfight = { fighters: [p, m, ...(options.party || [])], round: 1 };
    // To walk clear of it they have to have been near it (w15 2026-12-24, game.js
    // tbWalkedClear): the fight is read once with the bearer beside it, then from
    // where the case puts them. unmet: nobody ever was.
    if (!options.unmet && p.alive && !p.fled && m.alive) {
      const at = [p.mx, p.my]; p.mx = m.mx - 1; p.my = m.my - 1;
      G.tbEndCheck();
      if (ended !== null) throw new Error('over while beside it: ' + ended);
      p.mx = at[0]; p.my = at[1];
    }
    G.tbEndCheck();
    return ended;
  };
  const ally = { key: 'a', kind: 'ally', alive: true, hp: 100, mx: 6, my: 7 };
  T.ok('living nearby ally holds the fight while bearer stands back', run({ party: [ally] }) === null);
  T.ok('ordinary villager also holds the fight', run({ party: [{ ...ally, kind: 'villager' }] }) === null);
  T.ok('dead ally cannot hold the fight', run({ party: [{ ...ally, alive: false }] }) === 'routed');
  T.ok('fled ally cannot hold the fight', run({ party: [{ ...ally, fled: true }] }) === 'routed');
  T.ok('zero-HP ally is reconciled before disengagement', run({ party: [{ ...ally, hp: 0 }] }) === 'routed');
  T.ok('whole monster body counts at the far corner', run({ party: [{ ...ally, mx: 10, my: 10 }], monster: { mdef: { size: 2, follows: false, attack: { pattern: { type: 'burst', radius: 1 } } } } }) === null);
  T.ok('everyone walking clear still ends a non-chasing fight', run() === 'routed');
  T.ok('seven squares off, and nobody was ever near: not over', run({ unmet: true }) === null);
  T.ok('chaser still holds the fight at distance', run({ monster: { mdef: { follows: true } } }) === null);
  T.ok('committed telegraph still holds the fight', run({ monster: { telegraph: { ticks: 1 } } }) === null);
  T.ok('long-range beam still holds the fight', run({ monster: { mdef: { follows: false, attack: { pattern: { type: 'beam', length: 9 } } } } }) === null);
  T.ok('explicit bearer escape still ends the fight', run({ player: { fled: true }, party: [ally] }) === 'fled');
  T.ok('incoming chorus prevents an empty field from resolving', run({ monster: { alive: false }, pack: { count: 1 } }) === null);

  // The same, played: a real fight, walked away from by your own steps and
  // your friend's own turn, one turn after another.
  const s = G.state.scholar, v = G.state.village, friend = v.roster.find(x => x !== G.villagerId);
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  G.tbEnd = function (result) { if (ended == null) ended = result; return realEnd.apply(this, arguments); };
  const play = (party, gap) => {
    G.tbfight = null; G.over = false; G._pendingPack = null; s.health = 100; s.mx = 4 - gap + 1; s.my = 4;
    v.party = party ? [friend] : []; v.positions = party ? { [friend]: { mx: 4, my: 3 } } : {};
    s.monster = { id: 'speedbump_turtle', mx: 5, my: 4 };
    ended = null; G.startCombat('speedbump_turtle');
    return G.tbfight && G.tbfight.fighters.find(x => x.kind === 'monster');
  };
  const walk = mx => { const p = G.tbFighter('p'); return !ended && G.tbIsPlayerTurn() && G.tbPlayerMove(mx, p.my); };
  let m = play(false, 1);
  T.ok('played: beside it, the fight is on', !!m && ended === null && G.fighterDistTo(m, G.tbFighter('p').mx, 4) === 1, String(ended));
  let far = null; for (let i = 0; i < 12 && ended === null; i++) { const p = G.tbFighter('p'); far = m.fled ? far : G.fighterDistTo(m, p.mx, p.my); if (!walk(p.mx - 1)) G.tbPlayerEndTurn(); }
  T.ok('played: your own steps away from it end it', ended === 'routed' && far >= 2, JSON.stringify([ended, far]));
  m = play(true, 1); const pal = G.tbFighter('v_' + friend) || G.tbfight.fighters.find(x => x.villagerId === friend);
  const pact = G.tbVillagerTurn; let stay = true; G.tbVillagerTurn = function (f) { if (stay) return; return pact.apply(this, arguments); };
  pal.mx = 5; pal.my = 3;
  for (let i = 0; i < 6 && ended === null && G.fighterDistTo(m, G.tbFighter('p').mx, 4) < 5; i++) if (!walk(G.tbFighter('p').mx - 1)) G.tbPlayerEndTurn();
  T.ok('played: your friend still beside it holds it, however far you walk', ended === null && G.fighterDistTo(m, G.tbFighter('p').mx, 4) >= 4, JSON.stringify([ended, G.tbFighter('p') && G.tbFighter('p').mx]));
  G.tbVillagerTurn = pact;
  m = play(false, 5);
  T.ok('played: begun from five squares off, it is not over', !!m && ended === null && !!G.tbfight && G.fighterDistTo(m, G.tbFighter('p').mx, 4) >= 4, String(ended));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
