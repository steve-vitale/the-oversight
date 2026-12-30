// test-foreign-gifts.js — other fires hold the System's gifts by Haven's own
// rules (Steve 2026-12-30: "Of course other participants in this alien game
// show have the same opportunities. Haven is just one of hundreds of millions
// of little game mandated settlements."), and step 4: a foreign garden worked
// by its own people by Haven's garden rules.
//
// Proves, on the shared kit:
//   1. a person's records are kept on their own fire's books (personBooks);
//      CONTROL: Haven's people stay on Haven's
//   2. a lived day gives a foreign fire's people their first gift, on their
//      own books; none lands in Haven's; CONTROL: Haven's telemetry holds no
//      foreign event, their fire's tally does
//   3. track XP from a deed queues the System's sheet and the build brain
//      takes a gift (villagerResolveLevelUps); CONTROL: before the System
//      arrives the XP stands and no sheet is queued
//   4. a held gift works in their hands (magicTarget, magicWork) and is
//      priced in what their body needs (magicBody); CONTROL: revoked, gone
//   5. a day their pot is short lets a paid gift lie (settleGifts);
//      CONTROL: a fed day wakes it
//   6. their plenty feeds their growth (fireFeedTick); CONTROL: a store
//      under the plenty line feeds nothing
//   7. their garden: a keeper with garden magic breaks ground, sows, casts,
//      and the harvest goes to their store; CONTROL: a fire with no garden
//      magic or plant trade, the same fire and plant, breaks no ground (Steve: "Growing things
//      without garden magic should be basically pointless.")
//   8. Haven's garden is untouched: outside the fire's day the beds read
//      are Haven's, and Haven's garden duty works through gardenWorkDay
//   9. what a foreign trip was worth is remembered on their own books
//      (noteFoodReturn, foodReturnExpect); CONTROL: Haven's books untouched
//
// Run: node scripts/godpath/test-foreign-gifts.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-foreign-gifts');

(async () => {
  const G = await K.load({ seed: 64601 });
  K.newRun(G);
  const S = G.state, HV = S.village;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) G._villageEnsure(o);
  const living = o => o.roster.filter(p => p.alive !== false);
  const grown = o => living(o).filter(p => (p.age | 0) >= 16);
  const A = ovs.slice().sort((a, b) => grown(b).length - grown(a).length)[0];
  const pa = grown(A)[0], havenId = (HV.roster || []).find(id => id !== G.villagerId);
  const oneDay = (o, tag) => { const d0 = o.day; try { G._villageSeeded(o, 'test:' + tag, () => G.simVillageDay(o)); } finally { o.day = d0; } };
  const cards = (G.data.abilities || []).filter(a => a && a.lane !== 'skill');

  T.section('1. their own books');
  T.ok('a foreign person\'s books are their fire\'s', G.personBooks(pa.id) === A && G.isForeign(pa.id), pa.id);
  T.ok('CONTROL: a Haven resident\'s books are Haven\'s', G.personBooks(havenId) === HV && !G.isForeign(havenId), havenId);
  T.ok('CONTROL: the bearer\'s books are Haven\'s', G.personBooks(G.villagerId) === HV && G.personBooks('player') === HV);

  T.section('2. the first gift, sent ahead');
  {
    const telBefore = (S.telemetry || []).length;
    oneDay(A, 'knack');
    const held = living(A).filter(p => ((A.npcAbilities || {})[p.id] || []).length > 0);
    const refused = living(A).filter(p => G.villagerRefusesSystem(p.id).refuses);
    T.ok('every person who does not refuse the System holds a first gift on their own books', held.length > 0 && held.length + refused.length === living(A).length, JSON.stringify({ held: held.length, refused: refused.length, n: living(A).length }));
    T.ok('the gift is a first gift (latent knack)', held.every(p => cards.find(c => c.id === A.npcKnacks[p.id] && c.unlock && c.unlock.type === 'latent_knack')));
    const foreignIds = new Set(); for (const o of ovs) for (const p of o.roster) foreignIds.add(p.id);
    T.ok('none of it lands in Haven\'s books', !Object.keys(HV.npcAbilities || {}).some(id => foreignIds.has(id)) && !Object.keys(HV.npcXp || {}).some(id => foreignIds.has(id)));
    const tel = (S.telemetry || []).slice(telBefore);
    T.ok('CONTROL: Haven\'s telemetry holds no foreign event', !tel.some(e => foreignIds.has(String(e.who || e.vid || '').replace(/^villager:/, ''))), JSON.stringify(tel.slice(0, 3)));
    T.ok('their fire\'s tally keeps it', ((A.tally || {}).ability_granted && Object.values(A.tally.ability_granted).reduce((a, b) => a + b, 0)) === held.length, JSON.stringify((A.tally || {}).ability_granted));
  }

  T.section('3. the System\'s sheet');
  {
    const q = grown(A)[1] || pa;
    const first = (G.trackData().thresholds || [18])[0];
    const arrived = S.systemArrived;
    S.systemArrived = false;
    G.gainTrackXP(q.id, 'field', first);
    const x0 = G.npcXp(q.id);
    T.ok('CONTROL: before the System arrives the XP stands and no sheet is queued', x0.field >= first && !(x0.sheets || []).length, JSON.stringify({ field: x0.field, sheets: x0.sheets }));
    S.systemArrived = true;
    const had = ((A.npcAbilities || {})[q.id] || []).slice();
    // they know two gifts well enough to choose (else they ask first)
    A.npcKnow = A.npcKnow || {}; A.npcKnow[q.id] = Object.assign({}, A.npcKnow[q.id], { lucky_rock: 2, dowsing: 2 });
    G.gainTrackXP(q.id, 'field', 1);
    const x1 = G.npcXp(q.id), now = (A.npcAbilities || {})[q.id] || [];
    T.ok('after it arrives the sheet is chosen by the build brain: a gift more, on their books', now.length === had.length + 1 && G.personBooks(q.id).npcXp[q.id] === x1, JSON.stringify({ had, now }));
    T.ok('and the XP record is theirs, not Haven\'s', !(HV.npcXp || {})[q.id]);
    S.systemArrived = arrived;
  }

  T.section('4. a gift in their hands, and its price');
  {
    const q = pa;
    G.npcRevokeAbility(q.id, 'green_thumb');
    const bare = G.magicWork(q.id, 'gather').mult;
    T.ok('green thumb granted on their books', G.npcGrantAbility(q.id, 'green_thumb') && ((A.npcAbilities || {})[q.id] || []).includes('green_thumb'));
    const m = G.magicWork(q.id, 'gather').mult;
    T.ok('it works on their gathering (magicWork)', m > bare, JSON.stringify({ bare, m }));
    const price = Number(((cards.find(c => c.id === 'green_thumb') || {}).metabolic || {}).daily) || 0;
    T.ok('their body eats its price (magicBody, magicPrice)', price > 0 && G.magicPrice(q.id) >= price && G.magicBody(q.id, 2000) >= 2000 + price - 1, JSON.stringify({ price, mp: G.magicPrice(q.id) }));
    G.npcRevokeAbility(q.id, 'green_thumb');
    T.ok('CONTROL: revoked, it neither works nor eats', G.magicWork(q.id, 'gather').mult === bare && !((A.npcAbilities || {})[q.id] || []).includes('green_thumb'));
  }

  T.section('5. a short pot lets a paid gift lie');
  {
    const q = pa;
    const FEEDS = ['forage.yield', 'forage.gift_chance', 'luck.global', 'hunt.find_chance', 'hunt.success', 'fishing.yield', 'body.sun_kcal', 'body.cold_need', 'water.rain_catch', 'water.purify'];
    const lie = cards.find(c => (Number((c.metabolic || {}).daily) || 0) > 0 && !(c.modifiers || []).some(m => m && !m.condition && FEEDS.includes(m.target)) && !G.villagerGiftEmpty(c.id) && !(c.unlock && c.unlock.type === 'ascension'));
    T.ok('a paid gift that brings no food exists', !!lie, lie && lie.id);
    if (lie) {
      A.npcAbilities[q.id] = [lie.id];
      G.settleGifts(q.id, 2000, 2000);
      T.ok('fed: it is awake', !G.magicResting(q.id));
      G.settleGifts(q.id, 500, 2000);
      T.ok('a day under 60%: it lies still, on their own books', G.magicResting(q.id) && (A.npcRest || {})[q.id] && !(HV.npcRest || {})[q.id]);
      T.ok('and while it lies it costs nothing', G.magicPrice(q.id) === 0, String(G.magicPrice(q.id)));
      G.settleGifts(q.id, 2000, 2000);
      T.ok('CONTROL: a fed day wakes it', !G.magicResting(q.id));
      A.npcAbilities[q.id] = [];
    }
  }

  T.section('6. their plenty feeds their growth');
  {
    const n = living(A).length, perDay = n * 2000;
    const line = ((G.data.tracks || {}).feed || {}).plentyDays * perDay;
    A.fedDay = {}; A.hungryDays = 0;
    A.pantryKcal = line - 1;
    const hs = G.hardSeasonAhead; G.hardSeasonAhead = () => null;
    try {
      T.ok('CONTROL: a store under the plenty line feeds nothing', G.fireFeedTick(A, perDay) === 0 && A.pantryKcal === line - 1);
      A.pantryKcal = line + 20000;
      const fed = G.fireFeedTick(A, perDay);
      T.ok('above it, the least grown are fed, paid from their store', fed > 0 && A.pantryKcal < line + 20000 && A.pantryKcal >= line - 3000, JSON.stringify({ fed, pk: A.pantryKcal, line }));
      T.ok('once a person a day', G.fireFeedTick(A, perDay) === 0 || Object.keys(A.fedDay).length > fed);
    } finally { G.hardSeasonAhead = hs; }
  }

  T.section('7. their garden');
  {
    // the season as Haven's beds read it: the run's first days are warm
    {
      const keep = grown(A)[0];
      for (const p of living(A)) { A.npcAbilities[p.id] = []; p.health = 100; }
      A.npcAbilities[keep.id] = ['green_thumb'];
      // fixture: their fire knows one plant that grows wild here and seeds now
      // (what a fire knows is its knowledgeProfile; this landing's draw knew none)
      const kp = (A.knowledgeProfile = A.knowledgeProfile || {}); kp.plants = kp.plants || {};
      const wild = G._withFireGarden(A, () => (G.data.plants || []).find(pl => pl.form === 'shoots' && pl.edibility === 'safe' && G.gardenSeedFor(keep.id, pl.id)));
      T.ok('fixture: a plant that seeds here', !!wild, wild && wild.id);
      kp.plants[wild.id] = { level: 1, learnedDay: 0 };
      A.plots = []; A.gardenKeeper = null; A.npcRest = {}; A.pantryKcal = 20000;
      const kk = G.fireGardenKeeper(A, grown(A));
      T.ok('the green hand takes up the beds (gardenHands\' order: garden magic first)', kk.keeper === keep.id && kk.due, JSON.stringify(kk));
      const w = G.fireGardenWork(A, kk.keeper, grown(A));
      T.ok('a bed broken for a crop they would sow, and sown', w.broke === 1 && (A.plots || []).length === 1 && !!A.plots[0].pid, JSON.stringify({ w, plots: A.plots }));
      T.ok('the beds are their fire\'s, not Haven\'s', !G.gardenPlots().includes(A.plots[0]));
      T.ok('their cast took on the new bed (cultivateGarden): a day\'s growth magic', (A.plots[0].magicGrowth || 0) > 0 && (A.tally.garden_cast || {}).green_thumb >= 1, JSON.stringify({ mg: A.plots[0].magicGrowth, t: A.tally.garden_cast }));
      T.ok('and the cast is food burned, eaten at their next meal', G.burnOwed(keep.id) > 0);
      // ripe: grow it through by days
      let kcal = 0, d = 0;
      const d0 = S.scholar.day;
      for (; d < 60 && !kcal; d++) {
        S.scholar.day = d0 + d;
        G.fireGardenTick(A);
        const k2 = G.fireGardenKeeper(A, grown(A));
        if (k2.due) kcal += G.fireGardenWork(A, k2.keeper, grown(A)).kcal || 0;
      }
      S.scholar.day = d0;
      T.ok('the bed ripens and the keeper brings it in, as food for their store', kcal > 0, JSON.stringify({ kcal, d }));
      // CONTROL: the same fire, the same plant known, no garden magic, no plant trade
      for (const p of living(A)) A.npcAbilities[p.id] = [];
      A.plots = []; A.gardenKeeper = null;
      const kb = G.fireGardenKeeper(A, grown(A));
      const wb = G.fireGardenWork(A, kb.keeper, grown(A));
      T.ok('CONTROL: without garden magic or a plant trade the same fire breaks no ground (worth_a_day)', !(A.plots || []).length && !wb.broke && !kb.due, JSON.stringify({ kb, wb }));
    }
  }

  T.section('8. Haven\'s garden is Haven\'s');
  {
    T.ok('outside a fire\'s day the beds read are Haven\'s', !G._fireGarden && G.gardenPlots() !== A.plots && G.gardenHome().x === (HV.px ?? 4));
    const vid = havenId;
    let calls = 0;
    const gw = G.gardenWorkDay;
    G.gardenWorkDay = function () { calls++; return gw.apply(this, arguments); };
    try { G.resolveOneAssignment(vid, { task: 'garden' }); } finally { G.gardenWorkDay = gw; }
    T.ok('Haven\'s garden duty works through the same gardenWorkDay', calls === 1, String(calls));
  }

  T.section('9. what a trip was worth is theirs to remember');
  {
    const havenBefore = JSON.stringify((HV.foodReturns || {})._haven || null);
    G.noteFoodReturn(pa.id, 'hunt', 0, 3);
    T.ok('a foreign hunt that held nothing is remembered on their own books', ((A.foodReturns || {})[pa.id] || {}).hunt === 0 && G.foodReturnExpect(pa.id).hunt === 0);
    T.ok('CONTROL: Haven\'s books untouched', JSON.stringify((HV.foodReturns || {})._haven || null) === havenBefore && !((HV.foodReturns || {})[pa.id]));
  }

  T.section('10. their lived day works it all');
  {
    // the same fire, a keeper with green thumb and the plant known (section 7),
    // through simVillageDay's own day (no direct calls)
    const keep = grown(A)[0];
    for (const p of living(A)) { A.npcAbilities[p.id] = []; p.health = 100; }
    A.npcAbilities[keep.id] = ['green_thumb'];
    A.plots = []; A.gardenKeeper = null; A.gardenKcal = 0; A.npcRest = {}; A.tally = {};
    let fed = 0, settled = 0;
    const ff = G.fireFeedTick, sg = G.settleGifts;
    G.fireFeedTick = function (ov) { if (ov === A) fed++; return ff.apply(this, arguments); };
    G.settleGifts = function (vid) { if (G.isForeign(vid) && G.personBooks(vid) === A) settled++; return sg.apply(this, arguments); };
    const d0 = S.scholar.day, pk = [];
    try {
      for (let d = 0; d < 30; d++) { S.scholar.day = d0 + d; A.pantryKcal = Math.max(A.pantryKcal || 0, living(A).length * 6000); A.famine = false; oneDay(A, 'day' + d); pk.push(A.pantryKcal); }
    } finally { G.fireFeedTick = ff; G.settleGifts = sg; S.scholar.day = d0; }
    T.ok('their day breaks and sows their beds', (A.plots || []).length >= 1 && A.plots.some(b => b.pid || b.lastHarvest), JSON.stringify(A.plots));
    T.ok('their green hand casts on them in the day', ((A.tally.garden_cast || {}).green_thumb || 0) >= 1, JSON.stringify(A.tally.garden_cast));
    T.ok('and the beds\' food reaches their store (gardenKcal)', A.gardenKcal > 0, String(A.gardenKcal));
    T.ok('the day settles each person\'s gifts against what they ate', settled >= living(A).length, String(settled));
    T.ok('and a fed day offers their plenty to their growth', fed >= 1, String(fed));
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
