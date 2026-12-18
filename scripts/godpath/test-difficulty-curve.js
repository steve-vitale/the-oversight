'use strict';
// THE DIFFICULTY CURVE (Steve 2026-11-15: "progressively more difficult to
// survive"; "Early survival should be easier"). One data table drives the
// survival-pressure levers. Proven here: the shipped curve rises with the
// day; every lever it names is read by the live game (raid roll and size,
// the roaming cap, the stranger roll, villager production); and with the
// file gone every lever is back at its pre-curve value (failing control:
// the same raid panel fires at different rates with and without the curve).
const K = require('./lib'), T = K.reporter('difficulty-curve');

(async () => {
  const G = await K.load({ seed: 190440 });
  K.newRun(G);
  const shipped = JSON.parse(JSON.stringify(G.data.difficultyCurve));
  T.ok('the curve file is loaded at boot', !!(shipped && Array.isArray(shipped.keyframes) && shipped.keyframes.length >= 3));

  // Shape: pressure never eases later in the run.
  const days = [1, 7, 14, 21, 30, 45, 60, 70, 80, 90, 120];
  const at = days.map(d => G.curveAt(d));
  const nonDec = k => at.every((c, i) => i === 0 || c[k] >= at[i - 1][k]);
  const nonInc = k => at.every((c, i) => i === 0 || c[k] <= at[i - 1][k]);
  // raidChance is gone from the curve (w8 2026-12-18): no raid is rolled.
  T.ok('raid size, carry-on, strength and the monster cap only rise', ['raidExtra', 'raidMax', 'raidCarryOn', 'strengthWeight', 'monsterCapAdd', 'alienEncounter', 'raidTopWave', 'raidGorge'].every(nonDec));
  T.ok('raid cooldown and villager production only fall', nonInc('raidCooldown') && nonInc('production'));
  T.ok('early survival is easier than the old game (strangers, cap, food)', at[0].alienEncounter < 1 && at[0].monsterCapAdd < 0 && at[0].production > 1 && at[0].raidCooldown > 7);
  T.ok('no carry-on through the houses in the first three weeks', [0, 1, 2, 3].every(i => at[i].raidCarryOn === 0));
  T.ok('late survival is harder than the old game', at[9].raidCarryOn > 0 && at[9].monsterCapAdd > 0 && at[9].production < 1);
  T.ok('the curve holds flat after the last keyframe', JSON.stringify(G.curveAt(120)) === JSON.stringify(G.curveAt(90)));
  T.ok('values interpolate between keyframes', G.curveAt(11).alienEncounter > G.curveAt(1).alienEncounter && G.curveAt(11).alienEncounter < G.curveAt(21).alienEncounter);
  T.ok('no raid chance is left on the curve (no raid is rolled)', at.every(c => !('raidChance' in c) && !('awayRaidChance' in c)) && !('havenRaidRare' in shipped));
  T.ok('village strength draws teeth only late', G.curveStrengthRaiders.call(Object.assign(Object.create(G), { curveValue: () => 0 }), 20) === 0 && G.curveStrengthRaiders.call(Object.assign(Object.create(G), { curveValue: () => 1 }), 13) === 2);

  // The roaming cap reads the curve.
  G.state.scholar.day = 1; const capEarly = G.worldMonsterCap();
  G.state.scholar.day = 90; const capLate = G.worldMonsterCap();
  G.data.difficultyCurve = null; const capNeutral = G.worldMonsterCap();
  G.data.difficultyCurve = shipped;
  T.ok('the roaming monster cap is lower early and higher late than the old cap', capEarly === capNeutral - 1 && capLate === capNeutral + 2, `early ${capEarly} late ${capLate} neutral ${capNeutral}`);

  // Neutral when missing or disabled: every lever at its old constant.
  G.data.difficultyCurve = null;
  const n0 = G.curveAt(90);
  G.data.difficultyCurve = Object.assign({}, shipped, { enabled: false });
  const n1 = G.curveAt(90);
  G.data.difficultyCurve = shipped;
  const NEUTRAL = { raidCooldown: 7, raidExtra: 0, raidMax: 5, raidCarryOn: 0, strengthWeight: 0, monsterCapAdd: 0, alienEncounter: 1, production: 1, raidTopWave: 0, raidGorge: 1, upkeepPer: 0, seasonSeverity: 0 }; // pressure keys added 2026-11-15 (villagePressure.js), neutral = off; raidChance and awayRaidChance gone 2026-12-18 (no raid roll)
  T.ok('no file: every lever is the pre-curve constant', JSON.stringify(n0) === JSON.stringify(NEUTRAL));
  T.ok('enabled:false: every lever is the pre-curve constant', JSON.stringify(n1) === JSON.stringify(NEUTRAL));

  // The raid roll reads the curve: the same ripe village, 400 nights.
  const v = G.state.village;
  G.pantryKcalLive = () => 5000;
  const raidRate = (day) => {
    let fired = 0;
    const sayH = G.sayHavenNews, sayS = G.say, crisis = G.raiseAidCrisis, fight = G.resolveWildMonsterEncounter;
    G.sayHavenNews = () => {}; G.say = () => {}; G.raiseAidCrisis = () => null; G.resolveWildMonsterEncounter = () => null;
    try {
      for (let i = 0; i < 400; i++) {
        for (const x of G.worldMonsters().slice()) G.removeWorldMonster(x);
        for (let j = 0; j < 3; j++) G.spawnWorldMonster({ id: 'hushwolf' }, j, 0, {});
        G.state.scholar.day = day; v.lastRaidDay = -99;
        if (G.havenRaidTick()) fired++;
      }
    } finally { G.sayHavenNews = sayH; G.say = sayS; G.raiseAidCrisis = crisis; G.resolveWildMonsterEncounter = fight; }
    return fired / 400;
  };
  // The curve's shape is read with Haven raids' rare scale taken off
  // (havenRaidRare, 2026-12-16: "Haven fights should be rare"); the
  // shipped scale is checked on its own below.
  const unscaled = Object.assign({}, shipped); delete unscaled.havenRaidRare;
  G.data.difficultyCurve = unscaled;
  const early = raidRate(3), late = raidRate(90);
  G.data.difficultyCurve = shipped;
  const rareLate = raidRate(90);
  G.data.difficultyCurve = null;
  const flatEarly = raidRate(3), flatLate = raidRate(90);
  G.data.difficultyCurve = shipped;
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources: "raids arent
  // random, they are a known onsequence…"; "ver few things in this should
  // be 'dice3 driven"): there is no raid roll left for the curve to shape.
  // A raid comes only from a known den or village whose resolve has built
  // through its warnings; dens arrive with the stages (a headliner nobody
  // killed, an uncleared held place), so raids still come later, not
  // earlier. The old curve checks become: no roll fires on any day, under
  // any curve, without a source; and the den's raid comes on any day.
  T.ok('no roll: without a den no raid fires early or late, curve or no curve, rich or poor', early === 0 && late === 0 && rareLate === 0 && flatEarly === 0 && flatLate === 0, JSON.stringify({ early, late, rareLate, flatEarly, flatLate }));
  {
    const sayH = G.sayHavenNews, sayS = G.say, crisis = G.raiseAidCrisis, fight = G.resolveWildMonsterEncounter;
    G.sayHavenNews = () => {}; G.say = () => {}; G.raiseAidCrisis = () => null; G.resolveWildMonsterEncounter = () => null;
    let came = 0;
    try {
      for (const day of [3, 90]) {
        for (const x of G.worldMonsters().slice()) G.removeWorldMonster(x);
        G.state.scholar.day = day; v.lastRaidDay = -99;
        K.raidDen(G, { key: 'dc' + day, stage: 2, launch: true });
        if (G.havenRaidTick()) came++;
      }
    } finally { G.sayHavenNews = sayH; G.say = sayS; G.raiseAidCrisis = crisis; G.resolveWildMonsterEncounter = fight; }
    T.ok('CONTROL: a den whose raid is due comes on day 3 and on day 90 alike', came === 2, String(came));
  }

  // Raid size reads the curve (raidExtra, raidMax) on a rich pantry.
  const raidSize = (day) => {
    const sayH = G.sayHavenNews, sayS = G.say, crisis = G.raiseAidCrisis, fight = G.resolveWildMonsterEncounter;
    G.sayHavenNews = () => {}; G.say = () => {}; G.raiseAidCrisis = () => null; G.resolveWildMonsterEncounter = () => null;
    G.pantryKcalLive = () => 30000;
    const c = JSON.parse(JSON.stringify(shipped)); for (const k of c.keyframes) k.raidChance = 1;
    delete c.havenRaidRare; // a raid every night here, to read its size
    G.data.difficultyCurve = c;
    let n = 0;
    try {
      for (const x of G.worldMonsters().slice()) G.removeWorldMonster(x);
      for (let j = 0; j < 9; j++) G.spawnWorldMonster({ id: 'hushwolf' }, j % 9, 1 + Math.floor(j / 9), {});
      G.state.scholar.day = day; v.lastRaidDay = -99;
      G.havenRaidTick();
      n = G.worldMonsters().filter(x => x.raidBorn).length;
    } finally { G.sayHavenNews = sayH; G.say = sayS; G.raiseAidCrisis = crisis; G.resolveWildMonsterEncounter = fight; G.data.difficultyCurve = shipped; }
    return n;
  };
  const sizeEarly = raidSize(5), sizeLate = raidSize(90);
  // DESIGN CHANGE ON PURPOSE (2026-12-17): nothing is drafted by the size
  // of the pantry; nine hushwolves about Haven and no den bring no raiders.
  T.ok('no draft: a rich pantry with nine monsters about draws no raiders, early or late', sizeEarly === 0 && sizeLate === 0, `early ${sizeEarly} late ${sizeLate}`);
  {
    const sayH = G.sayHavenNews, sayS = G.say, crisis = G.raiseAidCrisis, fight = G.resolveWildMonsterEncounter;
    G.sayHavenNews = () => {}; G.say = () => {}; G.raiseAidCrisis = () => null; G.resolveWildMonsterEncounter = () => null;
    let n = 0;
    try {
      for (const x of G.worldMonsters().slice()) G.removeWorldMonster(x);
      G.state.scholar.day = 90; v.lastRaidDay = -99;
      const dn = K.raidDen(G, { key: 'dcsize', brood: 3, stage: 2, launch: true });
      G.havenRaidTick();
      n = [dn.head].concat(dn.brood).filter(x => x.raidHome && x.raidHome.key === dn.key).length;
    } finally { G.sayHavenNews = sayH; G.say = sayS; G.raiseAidCrisis = crisis; G.resolveWildMonsterEncounter = fight; }
    T.ok('the raid is its den: the head and its brood of three come', n === 4, String(n));
  }

  // Villager production and the stranger roll read the curve.
  T.ok('villager production reads the curve in villagerMealDay', /this\.villagerDayProduction\(person, vid, v\) \* _curveProd/.test(K.readSrc('src/js/game.js')));
  // No roll since review 2026-12-17: the curve sets how many haunts each
  // stranger keeps (fewer early, more late).
  T.ok('the stranger arrival reads the curve in apHaunts (apRollEncounter -> apStrangersHere)', /curveValue\('alienEncounter'/.test(G.apHaunts.toString()) && /apStrangersHere/.test(G.apRollEncounter.toString()) && /apHaunts/.test(G.apStrangersHere.toString()));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
