'use strict';
// A deed that heals inside a field fight (hearth keepsake, +3 after a fight
// lived through) must not void the fight's sealed damage settlement. Before
// the fix the heal landed between the seal and hurtVillager, the settlement
// read as stale, and the fight's wounds were silently dropped (399 runtime
// warnings invalidated the 2026-11-15 balance panel).
const K = require('./lib'), T = K.reporter('hearth-field-settlement');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  let v, id;
  function fresh(health, keepsake) {
    G.tbfight = null; G.over = false; G.won = false; K.newRun(G);
    const s = G.state.scholar; v = G.state.village;
    id = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
    s.day = 85; G.state.systemArrived = true; v.party = [];
    v.npcAbilities = { [id]: [] }; v.health = { [id]: health };
    G.npcNeeds(id).hunger = 0;
    const p = G.getPerson(id); p.items = []; p.equipped = {}; p.backgroundAbilities = [];
    if (keepsake) { const cup = { itemId: 'tin_cup', name: 'Tin Cup' }; p.items = [cup]; p.equipped.acc1 = cup; p.ksBond = { tin_cup: 12 }; }
  }
  // A beast that dies to the first blow after landing one bite.
  const prey = () => ({ id: 'prepared_hearth_probe', hp: [1, 1], pack: 1, speed: 99, behavior: 'territorial',
    attack: { damage: [12, 12], accuracy: 1 } });
  const warnings = [], warn = console.warn;
  console.warn = (...args) => { warnings.push(args.map(String).join(' ')); };
  const stale = () => warnings.filter(w => w.includes('stale or mismatched damage settlement')).length;
  try {
    fresh(70, true);
    T.ok('fixture: the villager wears a hearth keepsake at L1', G.keepsakePassive('hearth', id));
    G.villagerGearUp(id, false);
    const eq = G.getPerson(id).equipped || {};
    T.ok('gearing up never wears a keepsake as a hat', !(eq.head && eq.head.itemId === 'tin_cup') && G.keepsakePassive('hearth', id), JSON.stringify(eq));
    let rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
    T.ok('fixture: the villager killed it and took a wound', rec.outcome === 'vKill' && rec.vTaken > 0, rec.outcome + ' taken=' + rec.vTaken);
    T.ok('the hearth heal is recorded on the fight', rec.deedHeal === 3, 'deedHeal=' + rec.deedHeal);
    const settled = G.hurtVillager(id, rec.vTaken, 'monster', rec);
    T.ok('the wound settles with no stale-settlement warning', settled !== false && stale() === 0, warnings.slice(-2).join(' | '));
    T.ok('the world health is the fight outcome plus the hearth heal', v.health[id] === rec.vHpLeft + 3, 'health=' + v.health[id] + ' left=' + rec.vHpLeft);
    T.ok('...and it still settles only once', G.hurtVillager(id, rec.vTaken, 'monster', rec) === false && v.health[id] === rec.vHpLeft + 3);

    // Without the keepsake nothing heals and nothing is carried.
    fresh(70, false);
    let base = stale();
    rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
    G.hurtVillager(id, rec.vTaken, 'monster', rec);
    T.ok('no keepsake: no deed heal, the plain outcome lands', !rec.deedHeal && v.health[id] === rec.vHpLeft && stale() === base, 'deedHeal=' + rec.deedHeal + ' health=' + v.health[id] + ' left=' + rec.vHpLeft + ' stale=' + stale());

    // Somebody whose own ceiling is over 100 (a health gift). The heal used
    // to be cut off at 100, so it LOWERED them, and the fight's wound was then
    // refused as stale: in one replay two people lost 17 results that way.
    const realMax = G.villagerMaxHealth;
    G.villagerMaxHealth = function (who) { return who === id ? 130 : realMax.call(this, who); };
    try {
      for (const start of [109, 130]) {
        fresh(start, true);
        base = stale();
        rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
        T.ok('over 100 (' + start + '): the hearth never lowers anybody', v.health[id] >= start && v.health[id] <= 130, 'health=' + v.health[id]);
        const took = G.hurtVillager(id, rec.vTaken, 'monster', rec);
        T.ok('over 100 (' + start + '): the wound lands', rec.vTaken > 0 && took !== false && stale() === base && v.health[id] < start, 'taken=' + rec.vTaken + ' health=' + v.health[id]);
      }
    } finally { G.villagerMaxHealth = realMax; }

    // Failing control: an unexplained heal between fight and settlement is
    // still refused. The fix carries the deed's heal, not any health drift.
    fresh(70, true);
    rec = G.fieldFight(id, prey(), null, { intent: 'fight', rng: () => 0.5 });
    v.health[id] += 2;
    const before = stale();
    T.ok('control: a heal outside the deed still voids the settlement', G.hurtVillager(id, rec.vTaken, 'monster', rec) === false && stale() === before + 1);
  } finally { console.warn = warn; }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
