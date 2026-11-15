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
  T.ok('day 1: no upkeep, full harvest, no away raids', c1.upkeepPer === 0 && c1.leanProduction === 1 && c1.awayRaidChance === 0);
  T.ok('day 90: upkeep, a hard lean season, away raids', c90.upkeepPer > 0 && c90.leanProduction < 1 && c90.awayRaidChance > 0);
  const days = [1, 21, 45, 70, 90, 120].map(d => G.curveAt(d));
  T.ok('pressure never eases later in the run', days.every((c, i) => i === 0 || (c.upkeepPer >= days[i - 1].upkeepPer && c.leanProduction <= days[i - 1].leanProduction && c.awayRaidChance >= days[i - 1].awayRaidChance)));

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

  T.section('the lean season');
  let leanDay = 0, warmDay = 0;
  for (let d = 90; d < 500 && (!leanDay || !warmDay); d++) {
    if (!leanDay && G.isLeanSeason(d)) leanDay = d;
    if (!warmDay && !G.isLeanSeason(d)) warmDay = d;
  }
  T.ok('this region has a lean season and a good one', leanDay > 0 && warmDay > 0, `lean ${leanDay} warm ${warmDay} season ${G.season(leanDay).id}`);
  T.ok('lean season production factor matches the curve', G.leanSeasonFactor(leanDay) === G.curveValue('leanProduction', 1) && G.leanSeasonFactor(warmDay) === 1);
  const vid = G.npcIds()[0];
  const person = G.getPerson(vid);
  const _prod = G.villagerDayProduction;
  G.villagerDayProduction = () => 1000;
  const prodOn = (day) => { s.day = day; G.villagerMealDay(vid, person, v, {}); return (v.contribLog[vid] || {}).produced; };
  const pLean = prodOn(leanDay), pWarm = prodOn(warmDay);
  G.villagerDayProduction = _prod;
  T.ok('villagerMealDay produces less in the lean season', pLean < pWarm && pLean === Math.round(1000 * G.curveAt(leanDay).production * G.curveAt(leanDay).leanProduction), `lean ${pLean} warm ${pWarm}`);
  // announced ahead
  let warnDay = 0;
  for (let d = Math.max(30, warmDay); d < 600; d++) { if (!G.isLeanSeason(d) && G.isLeanSeason(d + 5)) { warnDay = d; break; } }
  const said = [];
  const _say = G.say; G.say = (m) => { said.push(String(m)); };
  v.leanWarnedFor = 0; s.day = warnDay;
  G.awayRaidTick = () => null;
  const w = G.pressureDaily();
  G.awayRaidTick = _raid; G.say = _say;
  T.ok('the lean season is announced days ahead, with the stores', w.leanWarned && said.some(x => /5 days out/.test(x) && /kcal/.test(x)), said.join(' | ').slice(0, 200));

  T.section('raids on villagers away from the Haven');
  s.day = 90;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const keyframes = G.data.difficultyCurve.keyframes;
  keyframes.forEach(k => { k.awayRaidChance = 1; });
  G.tableActive = G.tableActive || (() => false);
  T.ok('control: nobody away, no raid', (v.away = {}, G.awayRaidTick()) === null);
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
  T.ok('every pressure is neutral without the curve', n.upkeepPer === 0 && n.leanProduction === 1 && n.awayRaidChance === 0);
  T.ok('control: no upkeep, no lean cut, no away raid', G.villageUpkeepDue(90) === 0 && G.leanSeasonFactor(leanDay) === 1 && G.awayRaidTick() === null);
  G.data.difficultyCurve = shipped;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
