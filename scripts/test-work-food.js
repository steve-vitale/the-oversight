#!/usr/bin/env node
// test-work-food.js: villager food comes from the work actually done
// (foodStore.js work food; characterGen.json workFood). Steve 2026-12-17:
// "tie to work, but villagers are pursuing different path with diffferent
// roles. some gaather wa more, others do moree hunting or looting, others
// stay home and ook or proess. but it should be tied to reality." and "ver
// few things in this should be 'dice3 driven". On the real engine:
// 1. No flat day: a villager's meal day brings nothing into the pantry, and
//    their pulling-weight "produced" is the food their work brought today.
// 2. A food trip's catch comes from its causes, not a roll: it grows with
//    the parts worked, the ground (a stripped tile gives less), the season
//    and the person (a farmer brings more than a programmer); the one draw
//    moves it by no more than the data's spread. Gathering strips the ground.
// 3. A hunter takes the game actually on the ground they walk, the
//    commonest they can take, and it leaves the tile; with none there they
//    gather instead (test-hunt-finds-nothing.js); bare hands take no
//    deer. A fisher takes the fish in the water there; big fish need a
//    weapon and a practised hand, a day lands and carries only so much, a
//    water holds big fish few, and fish duty works by the same rules.
// 4. Who goes: the lean follows the job, path, temperament and range (a
//    farmer gathers, a hunting guide hunts, a homebody cooks); Haven's need
//    sets the weight, and a full pantry asks nothing.
// 5. The pick is wired: one sitting at the hall a day, then work; objPick
//    offers the food trip with its role, the
//    departure carries the role, and the return (npcNodeTravel) brings the
//    trip's catch into the pantry as the role's kind.
// 6. A water run carries what one person carries (the duty's ~12 L by their
//    competence), never more than the cistern has room for.
// 7. A cook at home works the racks once a day.
// 8. A villager home with the day's job done and daylight left takes up the
//    next one (objTick re-picks), not idle until dawn.
// 9. A meal draw takes the nearest piece: short by half a piece or more,
//    the piece is eaten whole; a smaller crumb waits (pantryDraw floor1).
// Each claim is broken by a mutant in scripts/mutants.json (work-food-*).
// Usage: node scripts/test-work-food.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;
  const W = G.data.characterGen.workFood;
  ok('work food data present and on', !!W && W.on === true && W.kcalPerPart > 0 && G.workFoodOn());
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('four residents', ids.length >= 4, String(ids.length));
  const [a, b, c, d] = ids;
  const person = (id, occ, temperament, age) => {
    const p = G.getPerson(id);
    p.formerOccupation = occ; p.occupation = occ; delete p.occupationId; p.age = age || 35; p.mentorBonus = 0;
    p.personality = Object.assign({}, p.personality, { temperament: temperament || 'steady', sharing: 'generous' });
    p.kcalPerDay = 2000;
    return p;
  };
  person(a, 'Farmer'); person(b, 'Programmer'); person(c, 'Hunting guide', 'bold'); person(d, 'Librarian', 'cautious');
  v.health = v.health || {}; for (const id of ids) v.health[id] = 100;
  v.away = {}; v.rally = null;
  const pk = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  const day = () => G.state.scholar.day;

  // 1. No flat day.
  v.pantry = []; G.stockPantry(60000, 'Stored food');
  v.foodBrought = {};
  const p0 = pk();
  const r1 = G.villagerMealDay(a, G.getPerson(a), v, {});
  ok('a meal day produces nothing by itself', (r1.produced || 0) === 0 && pk() <= p0, JSON.stringify({ produced: r1.produced, p0, p1: pk() }));
  ok('produced on the ledger is what their work brought (none today)', v.contribLog[a].produced === 0, JSON.stringify(v.contribLog[a]));
  G.noteFoodBrought(b, 1234);
  G.villagerMealDay(b, G.getPerson(b), v, {});
  ok('produced on the ledger counts the food their work brought today', v.contribLog[b].produced === 1234, JSON.stringify(v.contribLog[b]));

  // 2. Trip catch from causes.
  let gx = -1, gy = -1;
  for (let y = 0; y < 9 && gx < 0; y++) for (let x = 0; x < 9; x++) {
    const t = G.tileAt(x, y);
    if (t && t.maxStock >= 2 && t.type !== 'haven' && t.type !== 'ruin' && !(x === 4 && y === 4)) { gx = x; gy = y; break; }
  }
  ok('a stocked tile to forage', gx >= 0);
  const tile = G.tileAt(gx, gy);
  const reset = () => { tile.stock = tile.maxStock; tile.vigor = 100; tile.foragePressure = 0; };
  const sea = G.seasonFoodFactor;
  G.seasonFoodFactor = () => 1;
  const trip = (id, parts, roll) => { reset(); return G.foodTripCatch(id, { nx: gx, ny: gy, role: 'gather' }, parts, roll).kcal; };
  const k2 = trip(a, 2, 0.5), k4 = trip(a, 4, 0.5);
  ok('the catch grows with the parts worked', k2 > 0 && Math.abs(k4 / k2 - 2) < 0.05, k2 + ' ' + k4);
  const lo = trip(a, 4, 0), hi = trip(a, 4, 0.999);
  ok('the one draw moves it only within the spread', lo < k4 && hi > k4 && hi / lo <= (1 + W.spread) / (1 - W.spread) + 0.01 && lo >= k4 * (1 - W.spread) - 2, lo + ' ' + k4 + ' ' + hi);
  const kb = trip(b, 4, 0.5);
  ok('a farmer brings more than a programmer from the same ground', k4 > kb * 2, k4 + ' vs ' + kb);
  G.seasonFoodFactor = () => 0.5;
  const kWinter = trip(a, 4, 0.5);
  G.seasonFoodFactor = () => 1;
  ok('the season sets what the land gives', Math.abs(kWinter / k4 - 0.5) < 0.05, kWinter + ' vs ' + k4);
  // (with the patches around it picked bare too: a forager who can walk
  // on to food does, test-food-labour.js)
  reset(); tile.stock = 0;
  const nearKeep = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(gx + dx, gy + dy); if (t && t !== tile) { nearKeep.push([t, t.stock]); t.stock = 0; } }
  const kBare = G.foodTripCatch(a, { nx: gx, ny: gy, role: 'gather' }, 4, 0.5).kcal;
  for (const [t, st] of nearKeep) t.stock = st;
  ok('stripped ground gives less', kBare < k4 * 0.5, kBare + ' vs ' + k4);
  reset();
  const s0 = tile.stock;
  G.foodTripCatch(a, { nx: gx, ny: gy, role: 'gather' }, 4, 0.5);
  ok('gathering takes from the ground', tile.stock < s0, s0 + ' -> ' + tile.stock);

  // 3. Hunting and fishing take what is there.
  let hx = -1, hy = -1;
  for (let y = 0; y < 9 && hx < 0; y++) for (let x = 0; x < 9; x++) {
    const t = G.tileAt(x, y);
    if (t && t.type !== 'haven' && t.type !== 'creek' && t.type !== 'pond' && t.type !== 'wetland' && !(x === 4 && y === 4)) { hx = x; hy = y; break; }
  }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(hx + dx, hy + dy); if (t) t.wildlife = {}; }
  const ht = G.tileAt(hx, hy);
  ht.wildlife = { cottontail_rabbit: 3, white_tailed_deer: 2 };
  const before = JSON.stringify(ht.wildlife);
  const hunt = G.foodTripCatch(c, { nx: hx, ny: hy, role: 'hunt' }, 4, 0.5);
  ok('a hunter brings meat from the game on that ground', hunt.kind === 'meat' && hunt.kcal > 0 && hunt.takes > 0, JSON.stringify(hunt));
  ok('the game taken leaves the tile', (ht.wildlife.cottontail_rabbit || 0) + (ht.wildlife.white_tailed_deer || 0) === 5 - hunt.takes, before + ' -> ' + JSON.stringify(ht.wildlife));
  ok('bare hands take no deer', (ht.wildlife.white_tailed_deer || 0) === 2 && !/deer/i.test(hunt.what || ''), JSON.stringify(hunt));
  const rabbitKcal = G.data.animals.find(x => x.id === 'cottontail_rabbit').calories;
  // ONE CLEANING RULE (C20, Steve 2026-12-28): what the cleaning keeps is
  // food.js butcherYieldFrac for this hunter, never below an ordinary
  // person's meatShare; a hunter by trade keeps more.
  const keep = G.butcherYieldFrac('hunted', 'cottontail_rabbit', c);
  ok('meat is the animals taken, not a roll', keep >= W.hunt.meatShare && hunt.kcal === Math.round(rabbitKcal * keep) * hunt.takes, JSON.stringify(hunt) + ' keep ' + keep);
  // The same hunter by trade, one day short of the same deer: a day's hunting is
  // worked towards now, so without the trail nobody kills one in a day and the
  // check above can't tell bare hands from a spear.
  {
    const p = G.getPerson(c), eq = p.equipped, spear = (G.data.items.items || G.data.items).find(x => x.id === 'hunting_spear');
    const deer = armed => {
      ht.wildlife = { white_tailed_deer: 2 };
      p.equipped = armed ? { melee: Object.assign(structuredClone(spear), { itemId: 'hunting_spear', units: 1 }) } : {};
      v.huntStalk = { [c]: { white_tailed_deer: { n: 0.99, day: day() } } };
      const r = G.takeGameNear(c, hx, hy, 'hunt', 3, 0.5, 1);
      return { takes: r.takes, left: ht.wildlife.white_tailed_deer || 0, after: r.faced };
    };
    const bare = deer(false), spears = deer(true);
    ok('one day short of a deer, bare hands neither kill it nor go after it', bare.takes === 0 && bare.left === 2 && bare.after.length === 0, JSON.stringify(bare));
    ok('and the same hunter with a spear brings that deer down', spears.takes === 1 && spears.left === 1, JSON.stringify(spears));
    p.equipped = eq; v.huntStalk = {};
  }
  ht.wildlife = {};
  const empty = G.foodTripCatch(c, { nx: hx, ny: hy, role: 'hunt' }, 4, 0.5);
  ok('no game on the ground, no meat: they pick what grows there instead', !(empty.takes > 0) && empty.kind === 'greens' && empty.role === 'gather' && !!empty.none, JSON.stringify(empty));
  let fx = -1, fy = -1;
  for (let y = 0; y < 9 && fx < 0; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && (t.type === 'creek' || t.type === 'pond')) { fx = x; fy = y; break; } }
  if (fx >= 0) {
    const ft = G.tileAt(fx, fy);
    const fish = G.regionFish()[0];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(fx + dx, fy + dy); if (t) t.wildlife = {}; }
    ft.wildlife = { [fish]: 6 };
    const fr = G.foodTripCatch(a, { nx: fx, ny: fy, role: 'fish' }, 4, 0.5);
    ok('a fisher takes the fish in that water', fr.kind === 'fish' && fr.kcal > 0 && (ft.wildlife[fish] || 0) === 6 - fr.takes, JSON.stringify(fr));
    // 3b. Fish by cause (w14 broken-build finding 1): big fish need a weapon
    // and a practised hand, a day lands and carries only so much, a water
    // holds big fish few, and fish duty takes from the stock by these rules.
    ft.wildlife = { pirarucu: 3, tambaqui: 3, piranha: 6 };
    const small = G.takeGameNear(b, fx, fy, 'fish', 3, 0.5, 1);
    ok('bare hands land the piranha, not the tambaqui or the pirarucu', small.takes > 0 && ft.wildlife.pirarucu === 3 && ft.wildlife.tambaqui === 3 && small.kcal === 250 * small.takes, JSON.stringify([small, ft.wildlife]));
    ft.wildlife = { tambaqui: 3 };
    const noGear = G.takeGameNear(b, fx, fy, 'fish', 8, 0.5, 3);
    ok('untrained bare hands land no tambaqui, even with the day and the carry for it', noGear.takes === 0 && ft.wildlife.tambaqui === 3, JSON.stringify(noGear));
    ft.wildlife = { rohu: 60 };
    const big = G.takeGameNear(a, fx, fy, 'fish', 8, 0.99, 3);
    ok('a day lands and carries only so much', big.kcal > 0 && big.kcal <= G.carryRoomKcal(a) + 1 && G.carryRoomKcal(a) <= 60000 && big.kcal <= 8 * W.fish.landKcalPerPart * 3, JSON.stringify(big));
    ft.wildlife = { rohu: 20, creek_chub: 20 };
    G.simEcology();
    ok('a water holds big fish few: rohu at most 6 a tile, small fish 24', (ft.wildlife.rohu || 0) <= 6 && (ft.wildlife.creek_chub || 0) > 6, JSON.stringify(ft.wildlife));
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && (t.type === 'creek' || t.type === 'pond' || t.type === 'wetland')) t.wildlife = {}; }
    ft.wildlife = { pirarucu: 2, piranha: 10 };
    v.pantry = []; const pf0 = pk();
    // one day's catch, brought home over the day's three parts
    const part0 = G.dayPart; v.dutyTrip = {}; v.workedToday = {}; v.away = {};
    for (G.dayPart = 0; G.dayPart < 3; G.dayPart++) G.resolveOneAssignment(a, { task: 'fish' });
    G.dayPart = part0;
    const dutyKcal = 250 * Math.round((pk() - pf0) / 250);
    ok('the parts add up to whole fish', Math.abs(pk() - pf0 - dutyKcal) <= 2, String(pk() - pf0));
    ok('fish duty takes what the water holds and the hand can land', dutyKcal > 0 && ft.wildlife.pirarucu === 2 && ft.wildlife.piranha === 10 - dutyKcal / 250, JSON.stringify({ dutyKcal, wl: ft.wildlife }));
  } else ok('a fisher takes the fish in that water (no water on this map: skipped)', true);

  // 4. Who leans to what.
  G.villagerCalling = () => null;
  G.npcRangeProfile = (id) => id === d ? 'homebody' : 'forager';
  const La = G.foodRoleLean(a), Lb = G.foodRoleLean(b), Lc = G.foodRoleLean(c), Ld = G.foodRoleLean(d);
  ok('a farmer leans to gathering more than a programmer', La.gather > Lb.gather * 2, JSON.stringify([La, Lb]));
  ok('a hunting guide leans to the hunt', Lc.hunt > Lc.gather && Lc.hunt > La.hunt, JSON.stringify(Lc));
  ok('a homebody leans to cooking at home', Ld.cook > Ld.gather && Ld.cook > La.cook, JSON.stringify(Ld));
  const living = ids.length + ((v.roster || []).includes(G.villagerId) ? 0 : 0);
  void living;
  const cap = G.pantryCapKcal();
  const lowNeed = G.havenFoodNeed(0), midNeed = G.havenFoodNeed(20000), fullNeed = G.havenFoodNeed(cap);
  ok('an empty pantry is full need, a full pantry none', lowNeed === 1 && fullNeed === 0 && midNeed > 0 && midNeed < 1, [lowNeed, midNeed, fullNeed].join(' '));
  const pa = G.foodWorkPick(a, 0).find(x => x.kind === 'FORAGE');
  ok('the food trip weight is lean x need x leanWeight', pa && pa.foodRole === 'gather' && Math.abs(pa.w - La.gather * 1 * W.leanWeight) < 0.01, JSON.stringify(pa));
  const pc = G.foodWorkPick(c, 0).find(x => x.kind === 'FORAGE');
  ok('the hunter goes as a hunter', pc && pc.foodRole === 'hunt', JSON.stringify(pc));
  ok('a full pantry sends nobody out for food', !G.foodWorkPick(a, cap).some(x => x.kind === 'FORAGE'));

  // 5. Wired: pick, departure, return.
  const nd = G.npcNeeds(c); nd.hunger = 0; nd.energy = 100;
  const realPick = G.foodWorkPick;
  G.foodWorkPick = function (id, pkc) { const r = realPick.call(this, id, pkc) || []; for (const x of r) if (x.kind === 'FORAGE') x.w = 1000; return r; };
  v.pantry = [];
  const o = G.objPick(c, v.px ?? 4, v.py ?? 4);
  G.foodWorkPick = realPick;
  ok('objPick offers the food trip with its role', o.kind === 'FORAGE' && o.foodRole === 'hunt', JSON.stringify({ kind: o.kind, role: o.foodRole }));
  o.tx = hx; o.ty = hy;
  G.objHealGate = () => true;
  G.objDepart(c, o, v.px ?? 4, v.py ?? 4, false);
  ok('the departure carries the role', v.away[c] && v.away[c].role === 'hunt' && v.away[c].purpose === 'forage', JSON.stringify(v.away[c]));
  ht.wildlife = { cottontail_rabbit: 4 };
  v.away[c].sinceDay = day(); v.away[c].sincePart = (G.dayPart || 0) - 4; v.away[c].duration = 4; v.away[c].nx = hx; v.away[c].ny = hy;
  v.foodBrought = {};
  G.keepHaul = () => 0; G._depositGateHoldback = () => 0;
  const pBefore = pk();
  G.npcNodeTravel();
  const meatIn = (v.pantry || []).filter(i => i.name === 'Game meat').reduce((t, i) => t + i.kcalEach * i.units, 0);
  ok('the return brings the hunt home as meat', !v.away[c] && meatIn > 0 && pk() - pBefore >= meatIn && G.foodBroughtToday(c) === meatIn, JSON.stringify({ meatIn, brought: G.foodBroughtToday(c), d: pk() - pBefore, away: v.away[c], wl: ht.wildlife, over: G.over, eng: G.isEngaged(c) }));

  // 5b. One sitting a day, in the evening: by daylight a hungry villager
  // goes to work (a meal takes an hour, not a part of the day); at dusk they
  // sit down at the hall once, then take up other work.
  v.pantry = []; G.stockPantry(30000, 'Stored food');
  G.npcSetNode(a, v.px ?? 4, v.py ?? 4);
  if (G.objResourceSee) G.objResourceSee(a);
  const ne = G.npcNeeds(a); ne.hunger = 90; ne.energy = 100;
  const dp0 = G.dayPart;
  G.dayPart = 1;
  const e0 = G.objPick(a, v.px ?? 4, v.py ?? 4).kind;
  G.dayPart = 2; ne.hunger = 90;
  const e1 = G.objPick(a, v.px ?? 4, v.py ?? 4).kind;
  ne.hunger = 90;
  const e2 = G.objPick(a, v.px ?? 4, v.py ?? 4).kind;
  G.dayPart = dp0;
  ok('a hungry villager works by daylight, eats once at dusk, then takes up other work', e0 !== 'EAT' && e1 === 'EAT' && e2 !== 'EAT', e0 + ', then ' + e1 + ' then ' + e2);

  // 6. Water carry. One carry rule for a villager's own run and a duty run
  // (havenWork.js, agent/w11, merged 2026-12-18 over this lane's earlier
  // rule on purpose: Steve "ver few things in this should be 'dice3 driven"):
  // what this person carries in what Haven has, by their competence, never
  // more than the cistern has room for; it is creek water for the hearth.
  v.water = { clean: 0, dirty: 0 };
  const bComp = G.villagerCompetence ? (G.villagerCompetence(b, 'water') || 1) : 1;
  const carryL = G.waterCarryL(b, bComp);
  const roomL = G.cisternRoomL ? G.cisternRoomL() : carryL;
  G.objReturnEffect(b, 'water');
  const carried = (v.water.clean || 0) + (v.water.dirty || 0);
  ok('a water run carries what one person carries (the haul kit, by their competence)', carryL > 0 && carried === Math.min(carryL, roomL), carried + ' of ' + carryL + ' (room ' + roomL + ')');
  // 6b. A water run is an errand: a part of the day for each tile out, each
  // way (design change, w12 2026-12-26, the lead's water spec: the walk there
  // and back; it was a part for each tile out).
  {
    const sp = G.vbrainScorePick; G.vbrainScorePick = (vid, cands) => cands.find(x => x.kind === 'WATER') || null;
    v.water = { clean: 0, dirty: 0 };
    G.npcSetNode(b, v.px ?? 4, v.py ?? 4);
    const ow = G.objPick(b, v.px ?? 4, v.py ?? 4);
    G.vbrainScorePick = sp;
    ok('a water run takes a part for each tile out and each back', ow.kind === 'WATER' && ow.partsLeft === 2 * Math.max(1, ow.tightness), JSON.stringify({ kind: ow.kind, parts: ow.partsLeft, dist: ow.tightness }));
  }
  v.water = { clean: G.waterCapL() - 3, dirty: 0 };
  G.objReturnEffect(b, 'water');
  ok('never more than the cistern has room for', v.water.clean <= G.waterCapL(), String(v.water.clean));

  // 7. Cook at home.
  let cooks = 0;
  const roa = G.resolveOneAssignment;
  G.resolveOneAssignment = function (id, asg) { if (asg && asg.task === 'cook') cooks++; return roa.apply(this, arguments); };
  G.homeCookDay(d); G.homeCookDay(d);
  G.resolveOneAssignment = roa;
  ok('a home cook works the racks once a day', cooks === 1, String(cooks));
  G.seasonFoodFactor = sea;

  // 9. The nearest piece: the day's food is drawn from the pantry now, so a
  // villager short by half a piece or more takes it whole; a crumb waits.
  v.pantry = []; for (let i = 0; i < 4; i++) G.stockPantry(500, 'Stored food ' + i);
  const d1 = G.pantryDraw(v, 1400, { round: 'floor1' }).taken;
  v.pantry = []; for (let i = 0; i < 4; i++) G.stockPantry(500, 'Stored food ' + i);
  const d2 = G.pantryDraw(v, 1200, { round: 'floor1' }).taken;
  ok('a villager short by half a piece takes it; a crumb waits', d1 === 1500 && d2 === 1000, d1 + ' ' + d2);

  // 8. The next job: home with the last job done and daylight left, a
  // villager takes up the next one instead of waiting for dawn.
  if (G.vbrainOwnsDawn && G.vbrainOwnsDawn()) {
    G.npcSetNode(b, v.px ?? 4, v.py ?? 4);
    delete v.away[b];
    G.objPick(b, v.px ?? 4, v.py ?? 4); // today's commitment is made
    const ob = G.objOf(b); ob.kind = 'idle'; ob.state = 'done'; ob.indoor = false;
    const nb = G.npcNeeds(b); nb.hunger = 0; nb.energy = 100;
    const part0 = G.dayPart; G.dayPart = 1;
    let picked = 0; const rp = G.objPick;
    G.objPick = function (id) { if (id === b) picked++; return rp.apply(this, arguments); };
    G.objTick();
    G.objPick = rp; G.dayPart = part0;
    ok('a villager home with a job done and daylight left takes up the next', picked >= 1, String(picked));
  } else ok('the next job (no dawn commitment on this build: skipped)', true);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
