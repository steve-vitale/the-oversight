'use strict';
// test-unset-health-settlement.js (w9 2026-12-26, the lead's order from w15's
// fault list: "hurtVillager warns of a dropped wound"). A villager nobody has
// hurt yet has no health entry: the game reads 100. A deed that heals in a
// field fight's tail (the hearth keepsake, +3 after a fight lived through)
// then writes their first entry. The fight measured that heal only from an
// entry that was already there (fieldFights.js deedHeal), so the seal kept
// the start at 100 while health now read 103 for anyone whose ceiling is
// over 100: hurtVillager refused the settlement as stale, warned, and the
// whole wound was dropped. Prepared scenes on non-goal seed 64067: the
// ceiling over 100 is set for the one villager (a health gift's effect).
const K = require('./lib'), T = K.reporter('unset-health-settlement');
(async () => {
  const G = await K.load({ seed: 64067 });
  let v, id;
  function fresh(keepsake) {
    G.tbfight = null; G.over = false; G.won = false; K.newRun(G);
    const s = G.state.scholar; v = G.state.village;
    id = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
    s.day = 85; G.state.systemArrived = true; v.party = [];
    v.npcAbilities = { [id]: [] }; v.health = {};
    G.npcNeeds(id).hunger = 0;
    const p = G.getPerson(id); p.items = []; p.equipped = {}; p.backgroundAbilities = [];
    if (keepsake) { const cup = { itemId: 'tin_cup', name: 'Tin Cup' }; p.items = [cup]; p.equipped.acc1 = cup; p.ksBond = { tin_cup: 12 }; }
  }
  const prey = () => ({ id: 'prepared_unset_probe', hp: [1, 1], pack: 1, speed: 99, behavior: 'territorial',
    attack: { damage: [12, 12], accuracy: 1 } });
  const warnings = [], warn = console.warn;
  console.warn = (...args) => { warnings.push(args.map(String).join(' ')); };
  const stale = () => warnings.filter(w => w.includes('stale or mismatched damage settlement')).length;
  const realMax = G.villagerMaxHealth;
  try {
    G.villagerMaxHealth = function (who) { return who === id ? 130 : realMax.call(this, who); };
    fresh(true);
    T.ok('fixture: no health entry yet, a hearth keepsake worn, a ceiling over 100', v.health[id] === undefined && G.keepsakePassive('hearth', id) && G.villagerMaxHealth(id) === 130);
    let rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
    T.ok('fixture: they killed it and took a wound', rec.outcome === 'vKill' && rec.vTaken > 0, rec.outcome + ' taken=' + rec.vTaken);
    T.ok('the hearth heal is recorded on the fight, from the 100 the game read', rec.deedHeal === 3, 'deedHeal=' + rec.deedHeal + ' health=' + v.health[id]);
    let base = stale();
    const took = G.hurtVillager(id, rec.vTaken, 'monster', rec);
    T.ok('the wound is not dropped: no stale-settlement warning', took !== false && stale() === base, warnings.slice(-2).join(' | '));
    T.ok('health is the fight outcome plus the heal', v.health[id] === rec.vHpLeft + 3, 'health=' + v.health[id] + ' left=' + rec.vHpLeft);
    T.ok('...and it settles only once', G.hurtVillager(id, rec.vTaken, 'monster', rec) === false && v.health[id] === rec.vHpLeft + 3);

    // Control: a ceiling of 100, entry unset: the heal is capped, nothing to carry.
    G.villagerMaxHealth = realMax;
    fresh(true);
    base = stale();
    rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
    const t2 = G.hurtVillager(id, rec.vTaken, 'monster', rec);
    T.ok('a ceiling of 100: the wound lands, no warning', t2 !== false && stale() === base && v.health[id] === rec.vHpLeft, 'health=' + v.health[id] + ' left=' + rec.vHpLeft);
  } finally {
    console.warn = warn; G.villagerMaxHealth = realMax;
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
