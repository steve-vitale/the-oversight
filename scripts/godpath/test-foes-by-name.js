#!/usr/bin/env node
'use strict';
// Who the fight board says is against you (game.js fighterShownNames, w15
// 2026-12-24). Beside Haven a fight with your own neighbours is played on the
// grid, which called them "something x3".
const K = require('./lib');
const seed = Number(process.argv[2]) || 7;
(async () => {
  const G = await K.load({ seed }), T = K.reporter('foes-by-name');
  K.newRun(G); const v = G.state.village, ids = v.roster.filter(x => x !== G.villagerId).slice(0, 3);
  const foe = id => G.tbHumanFighter(id, 'hostile', { mx: 0, my: 0 }), first = id => G.npcName(id).split(' ')[0];
  const beast = id => { const mdef = G.data.monsters.find(m => m.id === id); return { kind: 'monster', monsterId: id, mdef, name: mdef.name }; };
  const kn = G.nameKnown, know = set => { G.nameKnown = id => set.includes(id); };
  G.state.systemArrived = false;

  T.section('people you know');
  know(ids);
  T.ok('one, by name', G.fighterShownNames([foe(ids[0])]) === first(ids[0]), G.fighterShownNames([foe(ids[0])]));
  T.ok('three, each by name', G.fighterShownNames(ids.map(foe)) === ids.map(first).join(' · '), G.fighterShownNames(ids.map(foe)));
  T.ok('the same name talk and the place use', G.displayName(ids[0]).startsWith(first(ids[0])));

  T.section('people you have not met');
  know([ids[0]]);
  const two = G.fighterShownNames([foe(ids[0]), foe(ids[1])]);
  T.ok('as they look, and no name given away', two.startsWith(first(ids[0]) + ' · ') && two.endsWith(G.personDescriptor(ids[1])) && !two.includes(first(ids[1])), two);
  T.ok('a stranger is what their fighter says', G.fighterShownNames([{ kind: 'hostile', alienPid: 'x', name: 'Stranger' }]) === 'Stranger');
  T.ok('nobody is "something"', !/something/.test(two));

  T.section('what is in their hand');
  const p = G.vpOf(ids[0]), was = p.equipped, hand = eq => { p.equipped = eq; const f = foe(ids[0]); return [G.fighterInHand(f), f.wbonus]; };
  let [w, b] = hand({});
  T.ok('control: bare hands are bare', w === null && b === 0, w && w.id);
  [w, b] = hand({ melee: { itemId: 'hatchet' } });
  T.ok('the hatchet they hold, and their blows are reckoned from', w && w.id === 'hatchet' && b === w.weapon.bonus, [w && w.id, b]);
  T.ok('a beast holds nothing', G.fighterInHand(beast('hushwolf')) === null);
  const me = G.state.scholar, mine = me.equipped, you = { kind: 'player', key: 'p' };
  me.equipped = { melee: { itemId: 'hunting_spear' } }; const armed = G.fighterInHand(you); me.equipped = {}; const bare = G.fighterInHand(you); me.equipped = mine;
  T.ok('what you hold is read from you: a spear, then nothing', !!armed && armed.id === 'hunting_spear' && bare === null, [armed && armed.id, bare]);
  T.ok('nobody guesses at a hand there is no record of', !G.fighterHandKnown({ kind: 'ally', key: 'a' }) && !G.fighterHandKnown(null) && !!G.fighterHandKnown(you));
  p.equipped = was;

  T.section('beasts, as before');
  T.ok('control: by the gated name, never the true one', G.fighterShownNames([beast('hushwolf')]) === G.monsterDisplayName('hushwolf') && G.monsterDisplayName('hushwolf') !== beast('hushwolf').name);
  T.ok('with how many', G.fighterShownNames([beast('hushwolf'), beast('hushwolf')]) === G.monsterDisplayName('hushwolf') + ' ×2');
  G.nameKnown = kn; T.done();
})().catch(e => { console.error(e); process.exit(1); });
