'use strict';
// HAVEN'S WORK, DONE BY ITS PEOPLE (havenWork.js; Steve 2026-12-17,
// verbatim: "upkeep houldnt be numbers ut a refletion of villagers simply
// doiung real work. everything has a ost." and "ver few things in this
// should be 'dice3 driven"; STEVE-ANSWERS: some gather water more). Proven through the live runtime:
//  1. one carry: a villager's own water run and an assigned run bring the
//     same load by the same rule, both as creek water, with no roll;
//  2. the load is what Haven carries in and what the body can bear;
//  3. nobody picks a water run with no room in the cistern; villagers whose
//     road keeps Haven go sooner;
//  4. upkeep is people's day, wood and stone, never kcal from the stores;
//     at most half the hands; the worker makes no food that day;
//  5. each job matters: a cold night without wood hurts, unmended wear slows
//     work, the cistern and carriers get built;
//  6. zero early: no wear and no extra burn on day 1;
//  7. the hall's cup (2026-12-17): at the hall meal the bearer drinks clean
//     cistern water, so drinking at home is no separate press; bottles are
//     for the road.
const K = require('./lib'), T = K.reporter('haven-work');

(async () => {
  const G = await K.load({ seed: 20261217 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const ids = G.npcIds().filter(id => id !== G.villagerId);
  T.ok('a village with people to work', ids.length >= 6, `${ids.length}`);
  const vid = ids[0];
  const noDice = f => { const r = Math.random; let drew = 0; Math.random = () => { drew++; return r(); }; try { return [f(), drew]; } finally { Math.random = r; } };

  T.section('1. one carry, no roll');
  v.health = v.health || {}; v.health[vid] = 100;
  v.waterKit = 'buckets'; v.waterCapL = 10000; v.water = { clean: 0, dirty: 0 };
  const [own, drewOwn] = noDice(() => { G.objReturnEffect(vid, 'water'); return v.water.dirty; });
  T.ok('a villager\'s own run arrives as creek water (dirty), none clean', own > 0 && v.water.clean === 0, JSON.stringify(v.water));
  v.water = { clean: 0, dirty: 0 };
  const eff = G.villagerCompetence(vid, 'water') * G.trustTaskMult(vid);
  const [carry, drewC] = noDice(() => G.waterCarryL(vid, eff));
  // an asked run walks to water they know (w12 2026-12-26): told at the hearth
  K.hallKnowsWater(G);
  G.resolveOneAssignment(vid, { task: 'water' });
  T.ok('an assigned run brings the carry rule\'s load, as creek water', v.water.dirty === carry && v.water.clean === 0, `${v.water.dirty} vs ${carry}`);
  T.ok('own run and carry rule agree for the same person', own === G.waterCarryL(vid, G.villagerCompetence(vid, 'water')));
  T.ok('no roll decides a load', drewOwn === 0 && drewC === 0, `draws ${drewOwn}, ${drewC}`);

  T.section('2. what Haven carries in, what the body bears');
  const load = k => { v.waterKit = k; return G.waterCarryL(vid, 1); };
  const b = load('buckets'), y = load('yoke'), c = load('cart');
  T.ok('two buckets < a yoke < the barrel cart', b < y && y < c, `${b} ${y} ${c}`);
  v.waterKit = 'buckets'; v.health[vid] = 50;
  T.ok('a hurt body carries less', G.waterCarryL(vid, 1) < b);
  v.health[vid] = 100;
  v.water = { clean: 0, dirty: 0 }; v.waterCapL = 5;
  G.objReturnEffect(vid, 'water');
  T.ok('only what the cistern has room for goes in', v.water.dirty === 5, JSON.stringify(v.water));
  // Back to a full cistern: nothing poured, and the line says where the
  // water went (2026-12-18). (A sent run carries only what fits.)
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const mp = [G.map.px, G.map.py]; G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  v.water = { clean: 5, dirty: 0 }; v.waterCapL = 5;
  G.objReturnEffect(vid, 'water');
  const fullLines = heard.filter(t => /cistern is full/.test(t));
  T.ok('back to a full cistern: nothing poured in, and the line says it went to the cook pot', v.water.dirty === 0 && v.water.clean === 5 && fullLines.length === 1 && /none goes in/.test(fullLines[0]) && /cook pot/.test(fullLines[0]) && !heard.some(t => /takes 0L/.test(t)), JSON.stringify({ w: v.water, heard }));
  G.say = say0; [G.map.px, G.map.py] = mp;

  T.section('3. a full cistern stops the urge; some keep the water');
  let seen = null;
  const pick = G.vbrainScorePick;
  G.vbrainScorePick = (id, cands) => { seen = cands.map(x => x.kind); return null; };
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const cands = (id) => { seen = null; try { G.objPick(id, hx, hy); } catch (e) { console.warn(e); } return seen || []; };
  v.waterCapL = 40; v.water = { clean: 0, dirty: 0 };
  const dry = cands(vid);
  T.ok('a dry cistern: the water run is on the list', dry.includes('WATER'), dry.join(','));
  v.waterCapL = 30; v.water = { clean: 30, dirty: 0 };
  const _wd = G.objResourceBelief; G.objResourceBelief = function () { const r = _wd.apply(this, arguments) || {}; return Object.assign({}, r, { waterDays: 0.5 }); };
  const full = cands(vid);
  G.objResourceBelief = _wd;
  T.ok('a full cistern: nobody walks to the creek, even believing it low', !full.includes('WATER'), full.join(','));
  const lean = ids.find(id => G.waterLean(id)), notLean = ids.find(id => !G.waterLean(id));
  if (lean && notLean) {
    const living = G.npcIds().length;
    v.waterCapL = 100000; v.water = { clean: Math.round(2.5 * 2 * living), dirty: 0 };
    const cl = cands(lean), cn = cands(notLean);
    T.ok('at 2.5 days of water, a villager whose road keeps Haven goes; another does not', cl.includes('WATER') && !cn.includes('WATER'), `${cl.join(',')} | ${cn.join(',')}`);
  } else T.ok('the roster has both a water-keeper and another (seed)', false, `lean ${lean} other ${notLean}`);
  G.vbrainScorePick = pick;

  T.section('4. upkeep is work, never kcal');
  s.day = 90; G.state.weather = 'clear';
  v.water = { clean: 50, dirty: 0 }; v.wood = 0; v.waterKit = 'cart'; v.waterCapL = 100000;
  // 2026-12-21 (Form A): the hearth's own burn needs less wood than the old
  // upkeep burn, so wear enough for more jobs than half the hands, or the
  // half-the-hands cap is never reached here.
  v.havenWork = { wear: 200 };
  v.pantry = (v.pantry || []).concat([{ id: 't_grain', name: 'grain', kcalEach: 500, units: 400 }]);
  const k0 = G.pantryKcalLive(v);
  const hands = G.havenUpkeepHands(90);
  const out = G.havenUpkeepDay();
  T.ok('no kcal leaves the stores', Math.round(G.pantryKcalLive(v) - k0) === 0);
  T.ok('people do it: workers named, wood cut, wear mended', out.workers.length > 0 && out.cut > 0 && out.mended > 0, JSON.stringify(out));
  T.ok('never everyone: at most half the hands at Haven', out.workers.length <= Math.floor(hands.length / 2), `${out.workers.length} of ${hands.length}`);
  const w0 = out.workers[0];
  T.ok('a worker\'s day is Haven\'s: no food of their own today', G.havenWorkProductionFactor(w0) === 0);
  const idle = ids.find(id => !out.workers.includes(id));
  T.ok('one who did not work keeps their day', G.havenWorkProductionFactor(idle) > 0);
  const lg = G.state.village.upkeepWork;
  T.ok('the work is on the ledger', lg && lg.workerDays >= out.workers.length && lg.cut >= out.cut);
  const away = ids.find(id => id !== w0);
  v.away = Object.assign({}, v.away, { [away]: { purpose: 'water', sinceDay: 90 } });
  T.ok('nobody away is put to work', !G.havenUpkeepHands(90).includes(away));
  delete v.away[away];
  // Everyone on a duty: the mending still gets done by someone on a duty,
  // and anyone without one is asked first.
  const asg0 = v.assignments;
  v.assignments = {}; for (const id of ids) v.assignments[id] = { task: 'wood' };
  const free = ids[ids.length - 1]; delete v.assignments[free];
  T.ok('those with no duty are asked first', G.havenUpkeepHands(90)[0] === free, G.havenUpkeepHands(90).slice(0, 2).join(','));
  v.assignments[free] = { task: 'wood' };
  v.wood = 50; v.havenWork = { wear: 60 };
  const od = G.havenUpkeepDay();
  v.assignments = asg0;
  T.ok('all on duties: the mending is still done, by people on a duty', od.mended > 0 && od.workers.length > 0, JSON.stringify(od));
  // A muster (the lead's rule 2026-12-18): only work within the monster's
  // reach stops. Everyone at Haven is inside; a wave-4+ monster is beyond
  // the yard's reach (two squares out) or in it (on Haven's own square).
  const shel = G.isSheltered, wm = G.worldMonsters, mv = v.shelterMustered;
  const hx0 = v.px ?? 4, hy0 = v.py ?? 4;
  G.isSheltered = () => true; v.shelterMustered = { threat: 'test', day: s.day };
  const monsterAt = d => { G.worldMonsters = () => [{ id: 'congregation', tx: hx0 + d, ty: hy0, hp: 50 }]; };
  monsterAt(0);
  v.wood = 0; v.havenWork = { wear: 60 };
  const om = G.havenUpkeepDay();
  T.ok('a muster with the monster in the yard: the sheltered mend inside, nobody cuts wood, the fires burn only what the pile held', om.mended > 0 && om.cut === 0 && om.burned === 0 && !G.havenWoodlotOpen(), JSON.stringify(om));
  monsterAt(2);
  v.wood = 0; v.havenWork = { wear: 0 };
  const oo = G.havenUpkeepDay();
  const cutters = oo.workers.length;
  T.ok('a muster with the monster beyond the yard: wood is cut, in pairs', G.havenWoodlotOpen() && oo.cut > 0 && cutters >= 2, JSON.stringify(oo));
  // Laying in: a pile of four days' burn is enough on an ordinary day and
  // short for a siege while the yard is open.
  // Re-pinned 2026-12-21 (Form A, an intended design change): the hearth's
  // own burn (havenHearthBurn: the night's heat and the day's cooking)
  // replaced the upkeep burn havenFireBurn; four days of it, in whole logs.
  const burn4 = Math.ceil(G.havenHearthBurn(s.day).logs * 4);
  v.wood = burn4; v.havenWork = { wear: 0 };
  const lay = G.havenUpkeepDay();
  v.shelterMustered = mv; G.worldMonsters = wm;
  v.wood = burn4; v.havenWork = { wear: 0 };
  const calm = G.havenUpkeepDay();
  G.isSheltered = shel;
  T.ok('a muster called while the yard is open lays in wood; an ordinary day with the same pile does not', burn4 > 0 && lay.cut > 0 && calm.cut === 0, JSON.stringify({ burn4, lay: lay.cut, calm: calm.cut }));
  // A hungry Haven goes for food first: the cistern and the carriers wait;
  // wood and mending go on. Control: the same day fed builds.
  const hl = G.havenHungerLevel; G.havenHungerLevel = () => 1;
  const kit0 = v.waterKit, cap0 = v.waterCapL;
  v.waterKit = 'buckets'; v.waterCapL = 40; v.wood = 500; v.stone = 100; v.havenWork = { wear: 0 };
  const oh = []; for (let i = 0; i < 4; i++) oh.push(G.havenUpkeepDay());
  G.havenHungerLevel = hl;
  T.ok('a hungry Haven: the cistern and the carriers wait', v.waterKit === 'buckets' && v.waterCapL === 40 && oh.every(o => o.hungry === true && !o.built.length), JSON.stringify(oh.map(o => o.built)));
  const of = []; for (let i = 0; i < 4; i++) of.push(G.havenUpkeepDay());
  T.ok('control: fed, the same days build', of.some(o => o.built.length > 0) && of[0].hungry === false, JSON.stringify(of.map(o => o.built)));
  v.waterKit = kit0; v.waterCapL = cap0;

  T.section('5. each job matters');
  const cold = G.havenColdNow; G.havenColdNow = () => true;
  const nf0 = G.nightFreezes; G.nightFreezes = () => true; // PREPARED: tonight freezes by dawn
  const _hands = G.havenUpkeepHands; G.havenUpkeepHands = () => [];
  v.wood = 0; v.havenWork = { wear: 0 };
  const h0 = ids.map(id => v.health[id] !== undefined ? v.health[id] : 100);
  const oc = G.havenUpkeepDay();
  const h1 = ids.map(id => v.health[id] !== undefined ? v.health[id] : 100);
  T.ok('cold, no wood, nobody to cut it: a cold night that hurts', oc.cold && h1.some((h, i) => h < h0[i]), JSON.stringify(oc));
  v.wood = 500;
  const h2 = ids.map(id => v.health[id]);
  const ow = G.havenUpkeepDay();
  T.ok('control: the same cold night with wood on the pile hurts nobody', !ow.cold && ids.every((id, i) => v.health[id] === h2[i]));
  G.havenColdNow = cold; G.nightFreezes = nf0;
  v.havenWork = { wear: 0 };
  const f0 = G.toolsFactor();
  v.havenWork = { wear: 5000 };
  const f1 = G.toolsFactor();
  T.ok('wear nobody mends slows everyone\'s work', f0 === 1 && f1 < 1, `${f0} -> ${f1}`);
  // The slowing is wear spread over everyone's kit: the same few units of
  // wear barely touch a big Haven and slow a small one more.
  const nLiving = G.npcIds().length;
  v.havenWork = { wear: nLiving * 0.5 };
  const fLow = G.toolsFactor();
  v.havenWork = { wear: nLiving * 2 };
  const fHigh = G.toolsFactor();
  T.ok('half a unit of wear a head does not slow; two units a head do', fLow === 1 && fHigh < 1 && fHigh > 0.7, `${fLow} ${fHigh}`);
  G.havenUpkeepHands = _hands;
  // Wear short of a full day's mending, but slowing hands: someone mends.
  // Control: the same short wear that does not slow anyone waits.
  const mcfg = G.data.havenWork.mend, pwd = mcfg.perWorkerDay;
  mcfg.perWorkerDay = 1000;
  v.havenWork = { wear: nLiving * 1.5 }; v.wood = 50;
  const omd = G.havenUpkeepDay();
  v.havenWork = { wear: nLiving * 0.5 }; v.wood = 50;
  const omw = G.havenUpkeepDay();
  mcfg.perWorkerDay = pwd;
  T.ok('wear that slows hands is mended before a full day of it builds up; wear that does not, waits', omd.mended > 0 && omw.mended === 0, `${JSON.stringify(omd)} | ${JSON.stringify(omw)}`);
  v.havenWork = { wear: 0 }; v.wood = 500; v.stone = 100;
  v.waterKit = 'buckets'; v.waterCapL = 40;
  const built = {};
  for (let d = 0; d < 6; d++) { s.day = 95 + d; for (const b2 of G.havenUpkeepDay().built) built[b2] = (built[b2] || 0) + 1; }
  const bigEnough = G.npcIds().length >= G.data.havenWork.kit.cart.minPeople;
  T.ok('people build the yoke and dig the cistern deeper; the cart only for a Haven big enough to need it', built.yoke === 1 && v.waterCapL > 40 && built.cistern > 0 && (v.waterKit === 'cart') === bigEnough, JSON.stringify({ kit: v.waterKit, cap: v.waterCapL, built, people: G.npcIds().length }));
  const _ids = G.npcIds; G.npcIds = () => Array.from({ length: 24 }, (_, i) => ids[i % ids.length]);
  for (let d = 0; d < 6; d++) { s.day = 101 + d; G.havenUpkeepDay(); }
  G.npcIds = _ids;
  T.ok('a Haven of 24 gets the barrel cart', v.waterKit === 'cart', v.waterKit);
  const sd = G.havenStoresDays();
  T.ok('days of water and wood, for the evening header', typeof sd.water === 'number' && (sd.wood === null || typeof sd.wood === 'number'));

  T.section('6. zero early');
  // Re-pinned 2026-12-21 (Form A, an intended design change: "The separate
  // upkeep burn number goes. The burn is the cooking, the boiling and the
  // night's heat."): day 1 has no wear, and the hearth burns only its own
  // night and cooking, nothing scaled by the curve.
  s.day = 1; v.havenWork = { wear: 0 }; v.wood = 10; v.hearth = { cold: false, owed: 0 };
  const o1 = G.havenUpkeepDay();
  const hb1 = G.havenHearthBurn(1);
  T.ok('day 1: no wear; the hearth burns its night and its cooking, no more', (v.havenWork.wear || 0) === 0 && o1.burned === Math.floor(hb1.logs) && hb1.logs === hb1.heat + hb1.cook && !o1.cold, JSON.stringify({ o1, hb1 }));

  T.section("7. the hall's cup");
  // The bearer at the hall meal (villageMeal through every wrap), with food
  // in the pantry and no bottles.
  const meal = (h, clean) => {
    s.hydration = h; s.water = []; s.kcal = 0;
    v.pantry = [{ name: 'beans', kcalEach: 100, units: 60, spoilDay: 999 }];
    v.water = { clean, dirty: 0 };
    G.villageMeal();
    return { h: s.hydration, clean: v.water.clean, bottles: (s.water || []).length };
  };
  T.ok('the bearer eats at the hall here', G.pantryInReach());
  const m1 = meal(30, 10);
  T.ok('thirsty: drinks 2L of clean cistern water at the meal, to full', m1.h === 100 && m1.clean === 8, JSON.stringify(m1));
  T.ok('no bottle is handed over at home', m1.bottles === 0, JSON.stringify(m1));
  s.hydration = 30; v.water = { clean: 10, dirty: 0 };
  const [cupR, cupDrew] = noDice(() => G.hallCup());
  T.ok('no roll in the cup', cupDrew === 0 && cupR.litres === 2, JSON.stringify(cupR));
  const m2 = meal(96, 10);
  T.ok('not thirsty: the cistern keeps its water', m2.h === 96 && m2.clean === 10, JSON.stringify(m2));
  const m3 = meal(10, 1);
  T.ok('only what the cistern holds: 1L, +50', m3.h === 60 && m3.clean === 0, JSON.stringify(m3));
  const m4 = meal(40, 0);
  T.ok('a dry cistern gives nothing and invents no water', m4.h === 40 && m4.bottles === 0, JSON.stringify(m4));
  v.water = { clean: 0, dirty: 30 }; s.hydration = 40; s.water = [];
  G.villageMeal();
  T.ok('creek water waits for the hearth; the table pours only clean', s.hydration === 40 && v.water.dirty === 30, JSON.stringify(v.water));
  const pir = G.pantryInReach;
  G.pantryInReach = () => false;
  const m5 = meal(30, 10);
  G.pantryInReach = pir;
  T.ok('away from the hall: no cup, the cistern is untouched', m5.h === 30 && m5.clean === 10, JSON.stringify(m5));
  // Supper at the hall fire (fireEvening): someone home thirsty drinks from
  // the cistern there, and the night screen's record says so; not thirsty,
  // the record says nothing changed.
  s.hydration = 30; s.water = []; v.water = { clean: 10, dirty: 0 };
  G.fireEvening();
  const sup = s.supperCup || {};
  T.ok('supper at the fire: drinks from the cistern, kept for the night screen', s.hydration === 100 && v.water.clean === 8 && sup.litres === 2 && sup.day === s.day, JSON.stringify({ h: s.hydration, w: v.water, sup }));
  s.hydration = 97; G.fireEvening();
  T.ok('supper, not thirsty: nothing drunk, nothing to say', (s.supperCup || {}).litres === 0 && v.water.clean === 8, JSON.stringify(s.supperCup));
  // Whole nights at home through endDay, with no drink press at all: the
  // bearer wakes watered every day. Control: the same nights with no cup
  // run dry.
  const nights = (cup) => {
    const hc = G.hallCup, dw = G.drinkWater; let presses = 0;
    G.drinkWater = function () { presses++; return dw.apply(this, arguments); };
    if (!cup) G.hallCup = () => ({ litres: 0, line: '' });
    s.hydration = 100; s.water = []; s.health = 100; let low = 100;
    try {
      for (let d = 0; d < 4; d++) {
        v.pantry = [{ name: 'beans', kcalEach: 100, units: 200, spoilDay: 999 }];
        v.water = { clean: 400, dirty: 0 }; s.kcal = 2000;
        G.endDay(); low = Math.min(low, s.hydration);
      }
    } finally { G.hallCup = hc; G.drinkWater = dw; }
    return { low, presses };
  };
  const withCup = nights(true), noCup = nights(false);
  T.ok('four nights at home: watered every morning with no drink press', withCup.low >= 95 && withCup.presses === 0, JSON.stringify(withCup));
  T.ok('control: without the cup the same nights run dry', noCup.low < 50, JSON.stringify(noCup));

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
