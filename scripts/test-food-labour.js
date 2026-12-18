#!/usr/bin/env node
// test-food-labour.js: at realistic food returns a village eats by how its
// people work the land, not by a richer number (work food, 2026-12-17; the
// coordinator's call: "fix THAT through people and labour"). On the real
// engine, with no new rolls:
// 1. Walk on: a forager who finds the patch picked bare does not scrape it;
//    they walk on to the next patch they can see holds food and lose the
//    time it takes (workFood.walkOnParts). Nothing near: they scrape.
// 2. Honest memory: the forager remembers the ground by what it actually
//    gave them (a bare patch as bare), and trusts that memory less each day
//    as picked ground grows back.
// 3. Spread out: a forager does not follow a fellow onto the patch they
//    went to this morning.
// 4. Reach: how far a person walks for food is their own range, one tile
//    more when the near ground is picked bare, and a homebody goes out when
//    the stores run low. The departure uses that reach, not a drawn
//    distance; a hunter heads for ground where they saw game.
// 5. What has been paying: a person weighs each food role by what it has
//    brought home per part, so a hunter whose trips come home light gathers.
// 6. Cooks put food by only while a hard season is still ahead, and each
//    cook already at the racks halves the pull on the next.
// 7. A hungry Haven puts its hands on food: side chores give way as the
//    pantry runs short.
// 8. Two gather more than one: who walks out with a forager gathers too.
// 9. Haven is judged (by strangers asking to join, and its own people) by
//    the food its people have been bringing home lately; with a hard season
//    ahead it takes in no one its winter stores cannot carry.
// Each claim is broken by a mutant in scripts/mutants.json (food-people-*).
// Usage: node scripts/test-food-labour.js [seed]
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
  ok('work food on', G.workFoodOn());
  const hx = v.px ?? 4, hy = v.py ?? 4;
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
  G.seasonFoodFactor = () => 1;
  const near = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const t = G.tileAt(hx + dx, hy + dy);
    if (t) near.push({ x: hx + dx, y: hy + dy, t });
  }
  // Every near tile holds food, same kind of ground, so only the causes
  // under test separate them.
  for (const n of near) { n.t.type = 'meadow'; n.t.maxStock = 3; n.t.stock = 3; n.t.vigor = 100; n.t.foragePressure = 0; n.t.detailRegrow = null; }
  const places = id => (((v.vbrain || {}).places || {})[id]) || {};

  // 1. Walk on.
  const T = near[0], N = near.find(n => Math.max(Math.abs(n.x - T.x), Math.abs(n.y - T.y)) === 1);
  const others = near.filter(n => n !== T && n !== N);
  const cut = (ts) => { for (const n of ts) { n.t.stock = 0; } };
  const full = () => { for (const n of near) { n.t.stock = 3; n.t.vigor = 100; n.t.foragePressure = 0; } };
  full();
  const kFull = G.foodTripCatch(a, { nx: T.x, ny: T.y, role: 'gather' }, 4, 0.5);
  full(); T.t.stock = 0; cut(others); N.t.stock = 3;
  // the neighbouring patch must also be a neighbour of T on the map edge
  const tVig = T.t.vigor;
  const kWalk = G.foodTripCatch(a, { nx: T.x, ny: T.y, role: 'gather' }, 4, 0.5);
  ok('a forager who finds the patch bare walks on to the next that holds food',
    kWalk.at && kWalk.at.x === N.x && kWalk.at.y === N.y && N.t.stock === 2 && T.t.vigor === tVig,
    JSON.stringify({ at: kWalk.at, N: [N.x, N.y], nStock: N.t.stock, tVig: T.t.vigor }));
  const walkOn = Number(W.walkOnParts) || 0.5;
  ok('walking on costs the time it takes to get there', Math.abs(kWalk.kcal / kFull.kcal - (4 - walkOn) / 4) < 0.03,
    kWalk.kcal + ' vs ' + kFull.kcal);
  full(); cut(near);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(T.x + dx, T.y + dy); if (t && t.maxStock > 0) t.stock = 0; }
  const kScrape = G.foodTripCatch(a, { nx: T.x, ny: T.y, role: 'gather' }, 4, 0.5);
  const scrapeVig = T.t.vigor;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const t = G.tileAt(hx + dx, hy + dy); if (t && t.maxStock > 0) { t.stock = Math.min(t.maxStock, 3); t.vigor = 100; } }
  ok('with nothing near, they scrape the bare patch for less', kScrape.at && kScrape.at.x === T.x && kScrape.kcal < kWalk.kcal * 0.5 && scrapeVig < 100,
    JSON.stringify({ k: kScrape.kcal, at: kScrape.at, vig: scrapeVig }));

  // 2. Honest memory.
  full();
  delete places(b)[T.x + ',' + T.y]; delete places(b)[N.x + ',' + N.y];
  G.foodTripCatch(b, { nx: N.x, ny: N.y, role: 'gather' }, 3, 0.5);
  cut(near);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(T.x + dx, T.y + dy); if (t && t.maxStock > 0) t.stock = 0; }
  G.foodTripCatch(b, { nx: T.x, ny: T.y, role: 'gather' }, 3, 0.5); // nothing near: scraped
  const memN = places(b)[N.x + ',' + N.y], memT = places(b)[T.x + ',' + T.y];
  ok('the forager remembers bare ground as giving little', memN && memT && memT.forage < memN.forage * 0.5,
    JSON.stringify({ N: memN && memN.forage, T: memT && memT.forage }));

  // the choice of ground reads it, and the memory fades as the ground regrows
  full();
  const day0 = G.state.scholar.day;
  const remember = (id, val) => { for (const n of near) { G.vbrainNotePlace(id, n.x, n.y, {}); places(id)[n.x + ',' + n.y].forage = val(n); } };
  remember(c, n => (n === T ? 0 : 200));
  const pickT = () => { const s = G.vbrainSpatialTarget(c, 'forage', hx, hy, 1); return !!s && s.tx === T.x && s.ty === T.y; };
  // make T's ground the richer kind, so only memory keeps a forager off it
  T.t.type = 'grove'; for (const n of near) { const p = places(c)[n.x + ',' + n.y]; if (p) p.terrain = n.t.type; }
  const avoidNow = !pickT();
  G.state.scholar.day = day0 + 7;
  for (const n of near) if (n !== T) { G.vbrainNotePlace(c, n.x, n.y, {}); places(c)[n.x + ',' + n.y].forage = 200; } // the rest seen again today
  const backLater = pickT();
  G.state.scholar.day = day0;
  T.t.type = 'meadow'; for (const n of near) { const p = places(c)[n.x + ',' + n.y]; if (p) p.terrain = 'meadow'; }
  ok('a forager keeps off ground they found bare today', avoidNow);
  ok('and goes back once it has had days to grow back', backLater);

  // 3. Spread out.
  remember(d, n => (n === T ? 600 : n === N ? 300 : 100));
  const s0 = G.vbrainSpatialTarget(d, 'forage', hx, hy, 1);
  // two fellows said this morning they were going to T
  v.away[a] = { purpose: 'forage', role: 'gather', nx: T.x, ny: T.y, duration: 3, sinceDay: G.state.scholar.day, sincePart: 0 };
  v.away[b] = Object.assign({}, v.away[a]);
  const s1 = G.vbrainSpatialTarget(d, 'forage', hx, hy, 1);
  delete v.away[a]; delete v.away[b];
  ok('a forager goes to the best patch they know', s0 && s0.tx === T.x && s0.ty === T.y, JSON.stringify(s0));
  ok('and not onto the patch a fellow went to this morning', !!s1 && s1.tx === N.x && s1.ty === N.y, JSON.stringify(s1));

  // 4. Reach.
  full();
  v.pantry = []; G.stockPantry(200000, 'Stored food');
  const rangeA = G.npcMaxDist(a);
  ok('a forager walks for food as far as their own range', G.foodReach(a, hx, hy) === rangeA, G.foodReach(a, hx, hy) + ' vs ' + rangeA);
  cut(near);
  ok('one tile farther when the near ground is picked bare', G.foodReach(a, hx, hy) === rangeA + 1, String(G.foodReach(a, hx, hy)));
  full();
  const nmd = G.npcMaxDist; G.npcMaxDist = (id) => (id === d ? 0 : nmd.call(G, id));
  const homeFull = G.foodReach(d, hx, hy);
  v.pantry = [];
  const homeLow = G.foodReach(d, hx, hy);
  ok('a homebody stays home while the stores hold, and goes out when they run low', homeFull === 0 && homeLow === 1, homeFull + ' / ' + homeLow);
  // the departure walks that reach
  const st = G.vbrainSpatialTarget, sp = G.vbrainScorePick, wp = G.foodWorkPick;
  let asked = null;
  G.vbrainSpatialTarget = function (id, purpose, x, y, maxD) { if (id === d) asked = { purpose, maxD }; return st.apply(this, arguments); };
  G.vbrainScorePick = (vid, cands) => cands.find(x => x.kind === 'FORAGE') || null;
  G.npcSetNode(d, hx, hy);
  const od = G.objPick(d, hx, hy);
  ok('a homebody short of food sets out, walking their reach', od.kind === 'FORAGE' && asked && asked.maxD === homeLow, JSON.stringify({ kind: od.kind, asked }));
  G.npcMaxDist = nmd;
  // a forager facing bare near ground walks farther than one tile
  cut(near); asked = null;
  G.vbrainSpatialTarget = function (id, purpose, x, y, maxD) { if (id === a) asked = { purpose, maxD }; return st.apply(this, arguments); };
  G.npcSetNode(a, hx, hy); delete v.away[a];
  const reachA = G.foodReach(a, hx, hy);
  const oa = G.objPick(a, hx, hy);
  ok('a forager facing bare near ground sets out walking their whole reach', reachA >= 2 && oa.kind === 'FORAGE' && asked && asked.maxD === reachA, JSON.stringify({ kind: oa.kind, asked, reachA }));
  full();
  G.foodWorkPick = function (id, pk) { const r = wp.apply(this, arguments); if (id === c && r) for (const x of r) if (x.kind === 'FORAGE') x.foodRole = 'hunt'; return r; };
  asked = null;
  G.vbrainSpatialTarget = function (id, purpose, x, y, maxD) { if (id === c) asked = { purpose, maxD }; return st.apply(this, arguments); };
  G.npcSetNode(c, hx, hy);
  const oc = G.objPick(c, hx, hy);
  ok('a hunter heads for ground where they saw game', oc.kind === 'FORAGE' && oc.foodRole === 'hunt' && asked && asked.purpose === 'hunt', JSON.stringify({ kind: oc.kind, role: oc.foodRole, asked }));
  G.vbrainSpatialTarget = st; G.vbrainScorePick = sp; G.foodWorkPick = wp;

  // 5. What has been paying.
  v.pantry = [];
  v.foodReturns = {};
  const roleOf = id => ((G.foodWorkPick(id, 0) || []).find(x => x.kind === 'FORAGE') || {}).foodRole;
  const r0 = roleOf(c);
  G.noteFoodReturn(c, 'hunt', 200, 4); G.noteFoodReturn(c, 'hunt', 100, 4);
  const r1 = roleOf(c);
  ok('a hunter hunts, and gathers once the hunting comes home light', r0 === 'hunt' && r1 === 'gather', r0 + ' -> ' + r1);
  v.foodReturns = {};

  // 6. Cooks put by only ahead of a hard season, and share the racks.
  v.pantry = []; G.stockPantry(60000, 'Fresh greens');
  const fk = G.pantryFreshKcal; G.pantryFreshKcal = () => 60000;
  const hs = G.hardSeasonAhead, wo = G.winterPutByOpen;
  const cookW = () => ((G.foodWorkPick(d, 0) || []).find(x => x.chore === 'cook') || {}).w || 0;
  G.winterPutByOpen = () => true;
  G.hardSeasonAhead = () => ({ inDays: 10 });
  const wAhead = cookW();
  G.hardSeasonAhead = () => ({ inDays: 0 });
  const wHere = cookW();
  ok('cooks put food by while a hard season is ahead, not once it is here', wAhead > 0 && wHere < wAhead * 0.5, wAhead + ' vs ' + wHere);
  G.hardSeasonAhead = () => ({ inDays: 10 });
  const ob = G.objOf(b); const keep = Object.assign({}, ob);
  ob.kind = 'HAVEN_CHORE'; ob.chore = 'cook'; ob.state = 'indoor';
  const wShared = cookW();
  Object.assign(ob, keep);
  ok('a cook already at the racks halves the pull on the next', Math.abs(wShared / wAhead - 0.5) < 0.02, wShared + ' vs ' + wAhead);
  G.hardSeasonAhead = hs; G.winterPutByOpen = wo; G.pantryFreshKcal = fk;

  // 7. A hungry Haven: side chores give way.
  let seen = null;
  G.vbrainScorePick = (vid, cands) => { seen = cands.map(x => ({ kind: x.kind, chore: x.chore, w: x.w })); return null; };
  const sideW = () => (seen || []).filter(x => (x.kind === 'HAVEN_CHORE' && x.chore !== 'cook' && x.chore !== 'build' && x.chore !== 'garden') || x.kind === 'VISIT' || x.kind === 'SEEK').reduce((t, x) => t + x.w, 0);
  const cap = G.pantryCapKcal ? G.pantryCapKcal() : 1e9;
  v.pantry = []; G.stockPantry(Math.min(cap * 0.97, 400000), 'Stored food');
  G.npcSetNode(b, hx, hy);
  const nb = G.npcNeeds(b); nb.hunger = 0; nb.energy = 100;
  G.objPick(b, hx, hy); const wFed = sideW();
  v.pantry = [];
  nb.hunger = 0; nb.energy = 100;
  G.objPick(b, hx, hy); const wHungry = sideW();
  G.vbrainScorePick = sp;
  ok('a hungry Haven sets its side chores down for food work', wFed > 0 && wHungry < wFed * 0.5, wFed + ' -> ' + wHungry);

  // 8. Two gather more than one.
  {
    const keepFns = { inv: G.npcInviteDecision, cs: G.companionScore, cr: G.companionRank };
    G.npcInviteDecision = () => ({ accept: true, chance: 100, reasons: ['test'] });
    G.companionScore = () => 1;
    G.companionRank = (vid, list) => list.map(id => ({ id, s: 1 }));
    for (const id of ids) { G.npcSetNode(id, hx, hy); delete v.away[id]; }
    const lead = { kind: 'FORAGE', purpose: 'forage', foodRole: 'gather', tx: N.x, ty: N.y, tightness: 1, partsLeft: 3 };
    const cid = G.objAskCompanion(a, lead, hx, hy, { roll: 0 });
    const co = cid ? G.objOf(cid) : null;
    Object.assign(G, { npcInviteDecision: keepFns.inv });
    ok('who walks out with a forager guards them and gathers alongside', !!co && co.kind === 'GUARD' && co.purpose === 'guard' && co.foodRole === 'gather', JSON.stringify(co && { kind: co.kind, purpose: co.purpose, role: co.foodRole }));
    if (co) {
      G.objDepart(cid, co, hx, hy, false);
      const aw = v.away[cid];
      ok('the guard goes out with the gathering on the trip', !!aw && aw.purpose === 'guard' && aw.role === 'gather', JSON.stringify(aw));
      for (const id of ids) if (id !== cid) delete v.away[id];
      if (aw) { aw.sinceDay = G.state.scholar.day; aw.sincePart = (G.dayPart || 0) - 4; aw.duration = 3; } // a whole day out (day 1: sinceDay 0 would read as today)
      const keepBrought = G.noteFoodBrought; let brought = 0;
      G.noteFoodBrought = function (id, k) { if (id === cid) brought += k; return keepBrought.apply(this, arguments); };
      try { await quietLog(() => G.npcNodeTravel()); } finally { G.noteFoodBrought = keepBrought; }
      ok('and comes home with their own catch', !v.away[cid] && brought > 0, 'away=' + !!v.away[cid] + ' brought=' + brought);
    }
    // A rally volunteer who heard a raid walks out to guard, and only guards.
    {
      for (const id of ids) { G.npcSetNode(id, hx, hy); delete v.away[id]; }
      const keepGoal = G.npcGoal, keepRaid = G.objRallyFreshRaid;
      G.npcGoal = () => 'protect'; G.objRallyFreshRaid = () => true;
      G.companionScore = () => 1; G.companionRank = (vid, list) => list.map(id => ({ id, s: 1 }));
      const lead2 = { kind: 'FORAGE', purpose: 'forage', foodRole: 'gather', tx: N.x, ty: N.y, tightness: 1, partsLeft: 3 };
      let rid = null;
      try { rid = G.objAskCompanion(a, lead2, hx, hy, { rallyOnly: true }); } finally { Object.assign(G, { npcGoal: keepGoal, objRallyFreshRaid: keepRaid, companionScore: keepFns.cs, companionRank: keepFns.cr }); }
      const ro = rid ? G.objOf(rid) : null;
      ok('a rally guard who heard the raid only guards', !!ro && ro.purpose === 'guard' && !ro.foodRole, JSON.stringify(ro && { purpose: ro.purpose, role: ro.foodRole }));
    }
  }

  // 9. A Haven is judged by what its people really bring in: a stranger
  // weighing whether to join, and its own people, read each person's food
  // brought lately, not a flat expectation.
  {
    const day0b = G.state.scholar.day;
    v.foodLately = {};
    v.pantry = [];
    const fed = (kcal) => { v.foodLately = {}; for (let k = 0; k < 8; k++) { G.state.scholar.day = day0b + 100 + k; for (const id of (v.roster || [])) G.noteFoodLately(id, kcal); } G.state.scholar.day = day0b; };
    fed(0);
    const lean = G.foodSupports(1);
    fed(4000);
    const rich = G.foodSupports(1);
    ok('Haven is judged by the food its people have been bringing home', !lean.ok && rich.ok, JSON.stringify({ lean, rich }));
    // with a hard season ahead, one more is fed only if the stores hold the
    // winter put-by for everyone, the newcomer too
    const hsa = G.hardSeasonAhead;
    G.hardSeasonAhead = () => ({ inDays: 10 });
    const living = (v.roster || []).filter(id => G.getPerson(id) && !G.getPerson(id).dead).length;
    const reserve = Number(G.data.tracks.feed.leanReserveDays) || 20;
    v.pantry = []; G.stockPantry((living + 1) * 2000 * reserve * 0.5, 'Stored food');
    const shortWinter = G.foodSupports(1).ok;
    v.pantry = []; G.stockPantry((living + 1) * 2000 * reserve * 1.1, 'Stored food');
    const stockedWinter = G.foodSupports(1).ok;
    G.hardSeasonAhead = hsa;
    v.foodLately = {}; v.pantry = [];
    ok('with a hard season ahead, Haven takes in no one its winter stores cannot carry', !shortWinter && stockedWinter, shortWinter + ' / ' + stockedWinter);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
