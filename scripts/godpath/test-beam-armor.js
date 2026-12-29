#!/usr/bin/env node
'use strict';
// A stranger's beam is a strong weapon (C45, 2026-12-28). Steve: "Why don't
// they just behave like strong weapons? Are we throwing all other armor
// mechanics out the window? Why resolve this problem when we've answered it
// generally already." The beam is the Searcaster (items.json, the alien beam
// weapon): it hits as that weapon hits in anyone's hands (10-16 plus its
// bonus) and goes through the general route (tbDamage: worn avoidance,
// armor, the body's guard, the fall). No floor, no beam-only resistance.
// The failing control is the game before: 90-110% of whole health, armor
// doing nothing, a floor at 10% from 90%+.
// Usage: node scripts/godpath/test-beam-armor.js [seed]
const K = require('./lib'), T = K.reporter('beam-armor');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  let s = G.state.scholar;
  const items = G.data.items;
  const sc = items.find(i => i.id === 'searcaster');
  T.ok('the anchor weapon is in the data: the Searcaster, an alien beam, +120', !!(sc && sc.origin === 'alien' && sc.weapon && sc.weapon.bonus === 120));
  const hasW = typeof G.apBeamWeapon === 'function';
  T.ok('the beam reads its weapon from that item', hasW && G.apBeamWeapon().bonus === sc.weapon.bonus, hasW ? JSON.stringify(G.apBeamWeapon()) : 'no apBeamWeapon');
  const R = Math.random;
  const at = (v, fn) => { Math.random = () => v; try { return fn(); } finally { Math.random = R; } };
  const shot = (equipped, hp, maxHp, v) => {
    G.tbfight = null; G.over = false;
    s.equipped = equipped || {};
    K.fight(G, 'hushwolf');
    const p = G.tbFighter('p');
    p.maxHp = maxHp; p.hp = hp; s.health = hp; p.alive = true;
    const r = at(v == null ? 0.5 : v, () => G.apBeamHit('p', 0, 'a beam weapon', {}));
    const out = { dmg: r, hp: p.hp, alive: p.alive };
    G.tbfight = null;
    return out;
  };

  T.section('1. armor takes its share, as it does of any blow');
  const bare = shot({}, 400, 400);
  const riot = shot({ torso: { itemId: 'riot_gear', units: 1 } }, 400, 400);
  const prot = (() => { s.equipped = { torso: { itemId: 'riot_gear', units: 1 } }; return G.armorBonus(); })();
  const want = Math.round(bare.dmg - Math.min(bare.dmg - 1, Math.round(bare.dmg * G.armorReduction(prot, 0))));
  T.ok(`unarmored, a beam hits as the Searcaster's strike: 130-136 (${bare.dmg})`, bare.dmg >= 130 && bare.dmg <= 136, String(bare.dmg));
  T.ok(`in riot gear (protection ${prot}) it lands ${want}, as tbDamage takes any blow`, riot.dmg === want && riot.dmg < bare.dmg / 3, `${riot.dmg} vs ${bare.dmg}`);
  const vest = shot({ torso: { itemId: 'leather_jacket', units: 1 } }, 400, 400);
  T.ok('lighter armor takes less of it', vest.dmg > riot.dmg && vest.dmg < bare.dmg, `${vest.dmg}`);
  const helm = shot({ head: { itemId: 'alien_helm', units: 1 } }, 400, 400);
  const helmProt = items.find(i => i.id === 'alien_helm').armor.protection;
  const plain = shot({ torso: { itemId: 'leather_jacket', units: 1 } }, 400, 400);
  T.ok(`alien armor counts as the armor it is (protection ${helmProt}), no more`, Math.abs(helm.dmg - plain.dmg) <= 3, `helm ${helm.dmg}, leather (23) ${plain.dmg}`);

  T.section('2. no floor: a beam that finds you whole can finish you');
  const whole = shot({}, 120, 120);
  T.ok('unarmored at full 120, the hit is more than you have', whole.dmg >= 120 && whole.hp <= 0 && !whole.alive, JSON.stringify(whole));
  G.over = false; s.health = 120;
  const armored = shot({ torso: { itemId: 'riot_gear', units: 1 } }, 120, 120);
  T.ok('the same in riot gear: you are standing', armored.hp > 0 && armored.alive, JSON.stringify(armored));

  T.section('3. a villager\'s worn gear takes its share too');
  G.over = false; K.newRun(G); s = G.state.scholar;
  const id = G.state.village.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
  const npc = (equipped) => {
    G.tbfight = null;
    G.getPerson(id).equipped = equipped;
    G.state.village.party = [id];
    K.fight(G, 'moderator', { party: true });
    const v = G.tbfight.fighters.find(x => x.villagerId === id);
    v.maxHp = 400; v.hp = 400;
    const r = at(0.5, () => G.apBeamHit(v.key, 0, 'a beam weapon', {}));
    G.tbfight = null; G.state.village.party = [];
    return { r, varmor: v.varmor || 0 };
  };
  const nb = npc({}), na = npc({ torso: { itemId: 'riot_gear', units: 1 } });
  T.ok('a villager in riot gear takes less than one without', na.varmor > 0 && na.r < nb.r / 3, JSON.stringify({ nb, na }));

  T.section('4. what a stranger weighs is the same sum');
  s.equipped = { torso: { itemId: 'riot_gear', units: 1 } };
  K.fight(G, 'hushwolf');
  T.ok('apBeamMost is the best strike through your armor', G.apBeamMost(G.tbFighter('p')) === 136 - Math.min(135, Math.round(136 * G.armorReduction(prot, 0))), String(G.apBeamMost(G.tbFighter('p'))));
  G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
