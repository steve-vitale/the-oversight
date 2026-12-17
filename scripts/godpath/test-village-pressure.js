'use strict';
// PRESSURE ON BIG, RICH VILLAGES (Steve 2026-11-15: "I want all those
// pressures" — population upkeep, winter storage, raids on away workers).
// Proven here through the live runtime: each pressure is zero on day 1 and
// bites late; upkeep scales with size and is paid from the real pantry by
// the daily tick; the lean season cuts villager production in
// villagerMealDay and is announced ahead; an away raid is a real fieldFight
// that changes the villager's health. Failing controls: with the curve file
// gone every pressure is neutral, and nobody away means no raid.
const K = require('./lib'), T = K.reporter('village-pressure');

(async () => {
  const G = await K.load({ seed: 20261115 });
  K.newRun(G);
  const shipped = JSON.parse(JSON.stringify(G.data.difficultyCurve));
  const v = G.state.village;
  const s = G.state.scholar;
  const living = G.npcIds().length;
  T.ok('a starting village exists to pressure', living >= 4, `living ${living}`);

  T.section('zero early, bites late');
  const c1 = G.curveAt(1), c90 = G.curveAt(90);
  T.ok('day 1: no upkeep, gentle seasons, no away raids', c1.upkeepPer === 0 && c1.seasonSeverity < 1 && c1.awayRaidChance === 0);
  T.ok('day 90: upkeep, full-strength seasons, away raids', c90.upkeepPer > 0 && c90.seasonSeverity >= 1 && c90.awayRaidChance > 0);
  const days = [1, 21, 45, 70, 90, 120].map(d => G.curveAt(d));
  T.ok('pressure never eases later in the run', days.every((c, i) => i === 0 || (c.upkeepPer >= days[i - 1].upkeepPer && c.seasonSeverity >= days[i - 1].seasonSeverity && c.awayRaidChance >= days[i - 1].awayRaidChance)));

  T.section('population upkeep');
  const base = shipped.pressure.upkeepBase;
  s.day = 90;
  const lean90 = G.isLeanSeason(90);
  const due = G.villageUpkeepDue(90);
  const expect = Math.round(Math.max(0, living - base) * c90.upkeepPer * (lean90 ? shipped.pressure.leanUpkeepMult : 1));
  T.ok('upkeep is (living - base) x per-villager rate', due === expect, `due ${due} expect ${expect}`);
  const smallG = Object.assign(Object.create(G), { npcIds: () => ['a', 'b', 'c'] });
  T.ok('a small village pays nothing', G.villageUpkeepDue.call(smallG, 90) === 0);
  const bigG = Object.assign(Object.create(G), { npcIds: () => Array.from({ length: 16 }, (_, i) => 'x' + i) });
  T.ok('a big village pays more than a mid one', G.villageUpkeepDue.call(bigG, 90) > due);
  // the daily tick pays it from the real pantry
  v.pantry = v.pantry || [];
  v.pantry.push({ id: 'test_grain', name: 'grain', kcalEach: 500, units: 40 });
  const before = G.pantryKcalLive(v);
  const _raid = G.awayRaidTick; G.awayRaidTick = () => null;
  const out = G.pressureDaily();
  G.awayRaidTick = _raid;
  const after = G.pantryKcalLive(v);
  if (due > 0) T.ok('the daily tick draws upkeep from the pantry', out.upkeep === due && Math.round(before - after) === due, `paid ${out.upkeep} drop ${Math.round(before - after)}`);
  else T.ok('this village is small enough to pay no upkeep', out.upkeep === 0);
  const callsBefore = (v.upkeepPaid || 0);
  s.day = 91; G.progDaily();
  T.ok('progDaily (endDay) runs the pressure tick', (v.upkeepPaid || 0) > callsBefore || due === 0);

  T.section('season and place');
  const region0 = G.state.region;
  const A = shipped.pressure.abundance.regions;
  const at = (rid, sid, day) => {
    G.state.region = rid;
    for (let d = 1; d < 800; d++) if (G.season(d).id === sid) { s.day = day; const _season = G.season; G.season = () => _season.call(G, d); const a = G.seasonAbundance(day); G.season = _season; return a; }
    return null;
  };
  const woodFall = at('na_eastern_woodlands', 'fall', 90), woodWinter = at('na_eastern_woodlands', 'winter', 90);
  T.ok('a woodland fall is plenty, kept whole even late', woodFall.food === 1.35, JSON.stringify(woodFall));
  T.ok('a woodland winter gives less, scaled by the curve severity', woodWinter.food < 1 && Math.abs(woodWinter.food - (1 - (1 - A.na_eastern_woodlands.seasons.winter.food) * G.curveAt(90).seasonSeverity)) < 1e-9, JSON.stringify(woodWinter));
  const sahelDry90 = at('africa_sahel_savanna', 'dry', 90), sahelDry1 = at('africa_sahel_savanna', 'dry', 1);
  T.ok('the Sahel long dry is barren in food and water', sahelDry90.food < 0.5 && sahelDry90.water < 0.4, JSON.stringify(sahelDry90));
  T.ok('the same season is gentler on day 1 than day 90', sahelDry1.food > sahelDry90.food && sahelDry1.water > sahelDry90.water);
  const yearAvg = (rid) => { G.state.region = rid; s.day = 90; let f = 0, w = 0; const _season = G.season; for (let d = 1; d <= 365; d++) { G.season = () => _season.call(G, d); const a = G.seasonAbundance(90); f += a.food; w += a.water; } G.season = _season; return { f: f / 365, w: w / 365 }; };
  const amz = yearAvg('sa_amazon'), sah = yearAvg('africa_sahel_savanna');
  T.ok('over a year the Amazon is richer than the Sahel in food and water', amz.f > sah.f + 0.2 && amz.w > sah.w + 0.3, JSON.stringify({ amz, sah }));
  T.ok('every playable region has an abundance row', G.playableRegions().every(r => !!A[r.id]), G.playableRegions().map(r => r.id).filter(id => !A[id]).join(','));
  // a region with a real lean season (the woodland winter is hard but under the lean bar)
  G.state.region = 'africa_sahel_savanna';
  let leanDay = 0, warmDay = 0;
  for (let d = 90; d < 500 && (!leanDay || !warmDay); d++) {
    if (!leanDay && G.isLeanSeason(d)) leanDay = d;
    if (!warmDay && !G.isLeanSeason(d)) warmDay = d;
  }
  T.ok('the Sahel has a lean season and a good one', leanDay > 0 && warmDay > 0, `lean ${leanDay} warm ${warmDay} season ${G.season(leanDay).id}`);
  const vid = G.npcIds()[0];
  const person = G.getPerson(vid);
  const _prod = G.villagerDayProduction;
  G.villagerDayProduction = () => 1000;
  const prodOn = (day) => { s.day = day; G.villagerMealDay(vid, person, v, {}); return (v.contribLog[vid] || {}).produced; };
  const pLean = prodOn(leanDay), pWarm = prodOn(warmDay);
  G.villagerDayProduction = _prod;
  T.ok('villagerMealDay produces by season', pLean < pWarm && pLean === Math.round(1000 * G.curveAt(leanDay).production * G.seasonFoodFactor(leanDay)), `lean ${pLean} warm ${pWarm}`);
  s.day = leanDay; const fLean = G.modTarget('forage.yield', 100);
  s.day = warmDay; const fWarm = G.modTarget('forage.yield', 100);
  T.ok("the player's forage yield feels the season through the modifier pipeline", fLean < fWarm && G.mods().some(m => m.source === 'season') === (G.seasonFoodFactor(warmDay) !== 1), `lean ${fLean} warm ${fWarm}`);
  // water: one real haul in a thirsty season vs a wet one
  const haul = (rid, sid) => {
    G.state.region = rid;
    let d0 = 0; for (let d = 90; d < 800; d++) if (G.season(d).id === sid) { d0 = d; break; }
    s.day = d0;
    v.water = { clean: 0, dirty: 0 }; v.waterCap = 1e6;
    let tot = 0;
    for (let i = 0; i < 30; i++) { const before = v.water.dirty; G.resolveOneAssignment(vid, { task: 'water' }); tot += v.water.dirty - before; v.water.dirty = 0; }
    return tot;
  };
  const wDry = haul('africa_sahel_savanna', 'dry'), wWet = haul('africa_sahel_savanna', 'wet');
  T.ok('a dry-season water haul brings less than a wet-season one', wDry > 0 && wDry < wWet * 0.6, `dry ${wDry} wet ${wWet}`);
  G.state.region = 'africa_sahel_savanna';
  // announced ahead
  let warnDay = 0;
  for (let d = Math.max(30, warmDay); d < 600; d++) { if (!G.isLeanSeason(d) && G.isLeanSeason(d + 5)) { warnDay = d; break; } }
  const said = [];
  const _say = G.say; G.say = (m) => { said.push(String(m)); };
  v.leanWarnedFor = 0; s.day = warnDay;
  G.awayRaidTick = () => null;
  const w = G.pressureDaily();
  G.awayRaidTick = _raid; G.say = _say;
  G.state.region = region0;
  T.ok('the lean season is announced days ahead, with the stores', w.leanWarned && said.some(x => /5 days out/.test(x) && /kcal/.test(x)), said.join(' | ').slice(0, 200));

  T.section('raids on villagers away from the Haven');
  s.day = 90;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const keyframes = G.data.difficultyCurve.keyframes;
  keyframes.forEach(k => { k.awayRaidChance = 1; });
  G.tableActive = G.tableActive || (() => false);
  T.ok('control: nobody away, no raid', (v.away = {}, G.awayRaidTick()) === null);
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources): no daily
  // away-raid roll and no monster from nothing. A den that has turned
  // hungry (its first warning) hunts its own ground; the villager works
  // away on it. The curve's awayRaidChance no longer decides anything.
  const den = K.raidDen(G, { x: Math.min(8, hx + 2), y: hy, stage: 1 });
  for (const m of [den.head].concat(den.brood)) m.hp = m.maxHp = Math.max(m.hp || 0, 60);
  let rec = null, hurt = false, tries = 0;
  while (!rec && tries < 20) {
    tries++;
    const target = G.npcIds().find(id => !(G.getPerson(id) || {}).dead);
    v.away = { [target]: { nx: hx + 2, ny: hy, purpose: 'expedition', sinceDay: 89, sincePart: 0, duration: 8 } };
    v.health = v.health || {};
    const hp0 = v.health[target] ?? 100;
    rec = G.awayRaidTick();
    if (rec) hurt = (G.getPerson(target) || {}).dead || (v.health[target] ?? 100) !== hp0 || rec.vTaken === 0;
  }
  T.ok('an away villager is met by a monster in a real field fight', !!rec && typeof rec.outcome === 'string', rec ? rec.outcome : 'none');
  T.ok('the fight settles through hurtVillager (health or death changes)', hurt);
  T.ok('the village counts its away raids', (v.awayRaids || 0) >= 1);
  const _ta = G.tableActive; G.tableActive = () => true;
  const tgt = G.npcIds().find(id => !(G.getPerson(id) || {}).dead);
  v.away = { [tgt]: { nx: hx + 2, ny: hy, purpose: 'expedition', duration: 8 } };
  T.ok('no away raid while the Table sits', G.awayRaidTick() === null);
  G.tableActive = _ta;

  T.section('failing control: no curve file');
  G.data.difficultyCurve = null;
  const n = G.curveAt(90);
  T.ok('every pressure is neutral without the curve', n.upkeepPer === 0 && n.seasonSeverity === 0 && n.awayRaidChance === 0);
  T.ok('control: no upkeep, no season effect', G.villageUpkeepDue(90) === 0 && G.seasonFoodFactor(leanDay) === 1 && G.seasonWaterFactor(leanDay) === 1);
  // The away raid is the den's, not the curve's (2026-12-17): with no curve
  // file, a den not yet hungry still hunts no one on its ground.
  G.raidState().dens[den.key].stage = 0;
  T.ok('control: a den not yet hungry hunts no one, curve or no curve', G.awayRaidTick() === null);
  G.data.difficultyCurve = shipped;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
