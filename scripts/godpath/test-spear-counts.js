#!/usr/bin/env node
// test-spear-counts.js: a spear counts for whoever holds it, in whatever slot
// it sits (w15 2026-12-27). With no real bow carried a spear takes the ranged
// slot; the fight board read the melee slot alone, so a person shown "holding a
// hunting spear" struck as with bare hands. PREPARED: people given gear by hand.
//   a spear alone, or with a bow, is the blow of a spear
//   a bow is never a blow up close, whatever its bonus
//   a blade in the other hand is still what they strike with
//   the hand the board shows is the weapon the blow is reckoned from
//   control: with nothing in hand the blow is a bare hand's
// Usage: node scripts/godpath/test-spear-counts.js [seed]
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'lib.js'));
const T = K.reporter('spear counts');
(async () => {
  const G = await K.load({ seed: Number(process.argv[2]) || 93071 });
  K.newRun(G);
  const S = globalThis.Scattering, E = S.equipment, D = G.data.items, C = S.combat;
  const bonus = id => D.find(i => i.id === id).weapon.bonus;
  const arm = (p, ids) => { p.items = ids.map(itemId => ({ itemId, units: 1 })); p.stashed = []; p.equipped = {}; E.autoEquip(p, D); return p; };
  const reads = ids => E.weaponBonusOf(arm({ id: 'q' }, ids), D);

  for (const id of ['hunting_spear', 'fire_hardened_spear', 'shard_spear']) {
    T.ok(`${id} alone: its own bonus, though it sits in the ranged slot`, reads([id]) === bonus(id) && !!arm({ id: 'q' }, [id]).equipped.ranged, String(reads([id])));
  }
  T.ok('a spear beside a bow: the spear', reads(['hunting_spear', 'bow']) === bonus('hunting_spear'), String(reads(['hunting_spear', 'bow'])));
  T.ok('a machete beside a spear: the machete, in hand first', reads(['machete', 'hunting_spear']) === bonus('machete'), String(reads(['machete', 'hunting_spear'])));
  for (const id of ['bow', 'crossbow', 'sling']) T.ok(`${id} alone is no blow up close`, reads([id]) === 0, String(reads([id])));
  T.ok('a knife beside a crossbow: the knife', reads(['kitchen_knife', 'crossbow']) === bonus('kitchen_knife'));
  T.ok('asked for one slot, it still answers for that slot', E.weaponBonusOf(arm({ id: 'q' }, ['hunting_spear']), D, 'melee') === 0 && E.weaponBonusOf(arm({ id: 'q' }, ['hunting_spear']), D, 'ranged') === bonus('hunting_spear'));

  // On the board: one of Haven's strikes, and one who has turned on you strikes.
  const vid = G.state.village.roster.find(id => id !== G.villagerId), person = G.vpOf(vid), s = G.state.scholar;
  const blow = (ids, kind) => {
    arm(person, ids);
    const you = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, mx: 4, my: 4, alive: true, fled: false, speed: 3, moveLeft: 0 };
    G.tbfight = { fighters: [you], order: ['p'], turnIdx: 0, round: 1, over: false };
    const m = G.tbHumanFighter(vid, kind, { mx: 4, my: 5 });
    G.tbfight.fighters.push(m); G.tbfight.order.push(m.key); m._begged = m._talked = true;
    let foe = null;
    if (kind === 'villager') {
      const def = G.data.monsters.find(x => x.size === 1 && !x.armor && !(x.resistances || {}).physical) || G.data.monsters[0];
      foe = { key: 'm_0', kind: 'monster', name: def.name, mdef: def, hp: 500, maxHp: 500, mx: 4, my: 6, alive: true, fled: false, speed: 1, moveLeft: 0 };
      G.tbfight.fighters.push(foe); G.tbfight.order.push(foe.key);
    }
    s.equipped = {}; s.health = 100;
    const dealt = [], hit = G.tbDamage, roll = C.roll;
    C.roll = r => (Array.isArray(r) ? r[0] : r); // the least of each blow
    G.tbDamage = function (k, d, who, src) { if (src === m.key) dealt.push(d); return 0; };
    try { if (kind === 'villager') G.tbVillagerTurn(m); else G.tbHostileTurn(m); } finally { C.roll = roll; G.tbDamage = hit; }
    const hand = G.fighterInHand(m); G.tbfight = null;
    return { dealt: dealt[0], hand: hand && hand.id };
  };
  for (const [kind, least] of [['villager', 4], ['hostile', 6]]) {
    const spear = blow(['hunting_spear'], kind), bare = blow([], kind), bow = blow(['bow'], kind);
    T.ok(`${kind}: shown with the spear and strikes with it`, spear.hand === 'hunting_spear' && spear.dealt === least + bonus('hunting_spear') / 2, JSON.stringify(spear));
    T.ok(`${kind}: control, bare hands strike as bare hands`, bare.hand === null && bare.dealt === least, JSON.stringify(bare));
    T.ok(`${kind}: with only a bow, up close, as bare hands`, bow.dealt === least, JSON.stringify(bow));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
