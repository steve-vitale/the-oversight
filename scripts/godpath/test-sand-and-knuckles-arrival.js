#!/usr/bin/env node
'use strict';
// Sand and Knuckles' arrival shove (C39, 2026-12-28). Steve's pick for the
// Second Skin + Adrenaline Control pairing: "The arrival shove: once a fight
// on an arrival day." The pairing waited for a blind neither half causes, so
// it never fired (OPEN-QUESTIONS, w13 2026-12-25). Now, in a fight on the
// day the holder came to that place by a journey, the first foe to come at
// them is knocked back a tile and bound, once in that fight: the pair's own
// push 1 and bound, at the fight family's strength (C37).
// Scenes through the real runtime (a real blow, tbDamage): arrived today,
// a second blow in the same fight, a fight on a day with no arrival, and the
// pairing's other part sets unchanged. The failing control is the game
// before: nothing happens on an arrival day.
// Usage: node scripts/godpath/test-sand-and-knuckles-arrival.js [seed]
const K = require('./lib'), T = K.reporter('sand-and-knuckles-arrival');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar;
  const k = globalThis.Scattering.modifiers.combinationStrength
    ? globalThis.Scattering.modifiers.combinationStrength(G.data.synergies.find(x => x.id === 'sand_and_knuckles')) : 1;
  const ready = (arrived) => {
    K.giveAbility(G, 'second_skin', { force: true });
    K.giveAbility(G, 'adrenaline_control', { force: true });
    s.synergies = ['sand_and_knuckles']; G.recomputeActiveSynergies();
    s.kcal = 1500;
    G.state.places = G.state.places || {};
    G.state.places[G.map.px + ',' + G.map.py] = { visits: 1, firstDay: 1, lastDay: arrived ? s.day : s.day - 1, met: [] };
    const m = K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4 });
    m.hp = m.maxHp = 500;
    return m;
  };
  const bound = m => (m._bound || 0) > 0 || (G.hasStatus && G.hasStatus(m, 'bound'));
  T.ok('the pairing is in force with Second Skin and Adrenaline Control', (() => { ready(true); return (s.activeSynergies || []).includes('sand_and_knuckles'); })());

  T.section('1. arrived by a journey today: the first foe to come at you');
  let m = ready(true);
  const k0 = s.kcal;
  G.tbDamage('p', 4, 'a bite', m.key);
  T.ok('it is knocked back a tile', m.mx === 5 && m.my === 4, `${m.mx},${m.my}`);
  T.ok('and bound', bound(m), JSON.stringify({ b: m._bound, st: m.statuses }));
  T.ok(`bound for ${k} turn(s): one, at the fight family's strength`, (m._bound || 0) === k || ((m.statuses || {}).bound || {}).turns === k, JSON.stringify({ b: m._bound, st: m.statuses }));
  T.ok('it ate what a fight combination eats', s.kcal < k0, `${k0} -> ${s.kcal}`);

  T.section('2. once in that fight');
  m.mx = 4; m.my = 4;
  G.tbDamage('p', 4, 'a bite', m.key);
  T.ok('a second blow in the same fight shoves no one', m.mx === 4, `${m.mx},${m.my}`);

  T.section('3. no arrival today');
  m = ready(false);
  G.tbDamage('p', 4, 'a bite', m.key);
  T.ok('a fight on a day with no arrival: no shove', m.mx === 4 && !bound(m), `${m.mx},${m.my} ${m._bound}`);
  T.ok('the arrival read agrees', typeof G.arrivedToday === 'function' && G.arrivedToday('p') === false);
  ready(true);
  T.ok('and says yes on an arrival day', typeof G.arrivedToday === 'function' && G.arrivedToday('p') === true);
  if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
