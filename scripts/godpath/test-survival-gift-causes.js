'use strict';
// GIFTS FOR A CAUSE, NOT FROM NOWHERE (w5 2026-12-17; Steve: "ver few
// things in this should be 'dice3 driven"). Proved through the real paths:
//   - the stash's inflow is what a returning villager's trip handled
//     (npcNodeTravel -> villagerBringsMaterials): woods give bark, a hunt
//     its hide, an errand nothing; a wary village keeps what it brings;
//   - the fan club's care package goes out once it has seen 6 favor's
//     worth of you since its last one, never on a roll;
//   - a dead drop follows a day the watchers saw you go without;
//   - a persona's package follows a new meeting, not a second time without;
//   - alien loot comes when the searching adds up: every carcass searched
//     adds its kind's chance to one tally, so kinds killed once still pay;
//   - aid comes after three hard days in a row; word of aid after five
//     days of having a link.
// Each case is run with Math.random pinned at 0 and near 1: same outcome.
// Usage: node scripts/godpath/test-survival-gift-causes.js
const K = require('./lib'), T = K.reporter('survival-gift-causes');

// K.load seeds Math.random as it loads, so the pin goes on after the load.
let PIN = null;
async function fresh() {
  const G = await K.load({ seed: 72102 });
  K.newRun(G);
  if (PIN != null) { const r = PIN; Math.random = () => r; }
  return G;
}
async function both(fn) {
  const out = [];
  for (const r of [0, 0.999999]) {
    const real = Math.random;
    PIN = r;
    try { out.push(await fn()); } finally { PIN = null; Math.random = real; }
  }
  return out;
}
const same = (a) => JSON.stringify(a[0]) === JSON.stringify(a[1]);
function tileOf(G, re) {
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.map.tiles[y][x];
    if (t && re.test(t.type)) return { x, y };
  }
  return null;
}
function npc(G, n) { return (G.state.village.roster || []).filter(id => id !== G.villagerId)[n || 0]; }
function setTrust(G, t) { for (const id of G.state.village.roster || []) G.state.village.trust[id] = t; }

(async () => {
  try {
    T.section('the stash fills from real trips');
    const trip = async (purpose, re, trust, stock, since) => {
      const G = await fresh();
      setTrust(G, trust);
      if (stock) Object.assign(G.stashState().materials, stock);
      const at = tileOf(G, re);
      const vid = npc(G);
      const v = G.state.village;
      v.away = v.away || {};
      const rec = v.away[vid] = { purpose, nx: at.x, ny: at.y, sinceDay: G.state.scholar.day - (since == null ? 2 : since), sincePart: 0, duration: 4 };
      const before = Object.assign({}, G.stashState().materials);
      G.npcNodeTravel();
      const after = G.stashState().materials, got = {};
      for (const m of Object.keys(after)) if ((after[m] || 0) > (before[m] || 0)) got[m] = after[m] - (before[m] || 0);
      // home: the trip the case gave them is over. Since water runs go to the
      // water people know (w12 2026-12-26), others set out for it in the same
      // part and may take them along as a guard at once; that new trip is not
      // this one, and not what the case measures.
      return { home: v.away[vid] !== rec, got, lvl: G.villageTrustLevel(), keys: Object.keys(got).sort().join('+') };
    };
    // One armful a trip: what the stash is shortest of, among what that
    // ground offers (ties go bark, branch, wood).
    const low = { bark: 0, branch: 3, wood: 3 };
    const woods = await both(() => trip('forage', /^grove$/, 60, low));
    T.ok('a forager home from a grove leaves one armful: the bark the stash is short of (open village)',
      woods[0].home && woods[0].lvl === 'open' && woods[0].keys === 'bark' && woods[0].got.bark === 1, JSON.stringify(woods[0]));
    const logs = await trip('forage', /^grove$/, 60, { bark: 5, branch: 5, wood: 0 });
    T.ok('with bark and branches stocked, the grove armful is a log', logs.keys === 'wood' && logs.got.wood === 1, JSON.stringify(logs));
    T.ok('the same trip gives the same materials whatever Math.random returns', same(woods), JSON.stringify(woods));
    const floor = await trip('forage', /^forest_floor$/, 60, { bark: 4, branch: 1, wood: 0 });
    T.ok('a forager on the forest floor brings the branch the stash lacks, never a log', floor.keys === 'branch' && floor.got.branch === 1, JSON.stringify(floor));
    const exped = await trip('expedition', /^forest_floor$/, 60, low);
    T.ok('an expedition there has the hands for a log too', exped.keys === 'bark+wood' && exped.got.bark === 1 && exped.got.wood === 1, JSON.stringify(exped));
    const water = await trip('water', /^creek$/, 60);
    T.ok('a water run carries nothing back for the stash', water.home && !Object.keys(water.got).length, JSON.stringify(water));
    const wary = await trip('forage', /^grove$/, 30);
    T.ok('a wary village keeps what its trips handle', wary.home && wary.lvl === 'wary' && !Object.keys(wary.got).length, JSON.stringify(wary));
    const hunt = await trip('hunt', /^(forest|bigtree|forest_floor|grove|meadow|field)$/, 60);
    T.ok('a hunt that took its quarry brings the hide', hunt.home && hunt.got.hide === 1, JSON.stringify(hunt));
    const notYet = await trip('forage', /^grove$/, 60, low, 0);
    T.ok('control: a trip just begun is not over, and leaves the stash nothing', !notYet.home && !Object.keys(notYet.got).length, JSON.stringify(notYet));
    const G0 = await fresh();
    setTrust(G0, 60);
    const before0 = JSON.stringify(G0.stashState().materials);
    for (let i = 0; i < 160; i++) G0.npcBatchTurn();
    T.ok('ten days of batches with no one coming home give the stash nothing (no gift from nowhere)',
      JSON.stringify(G0.stashState().materials) === before0, before0 + ' -> ' + JSON.stringify(G0.stashState().materials));

    T.section('what the watchers saw');
    const quiet = (G) => { for (const f of ['apDeadDrop', 'apFeedMessage', 'apClubBoon', 'apPlaygroundTick', 'apVillageGossip', 'apContactWarning', 'apPersonaPackage', 'apEventFeed', 'apContactedVillager']) G[f] = () => false; };
    const care = await both(async () => {
      const G = await fresh();
      G.state.systemArrived = true;
      G.unlockedWave = () => 2; // the show is on (apEligible)
      quiet(G);
      const ap = G.apState();
      ap.fanClubs = { fight: 30, survival: 0, social: 0, showbiz: 0 };
      ap.lastPackageDay = -999; ap.seenSincePackage = 0;
      G.state.scholar.day = 10;
      G.apDailyTick();
      const sentUnseen = ap.lastPackageDay === 10;
      G.apAdjustFavor(6, '', 'fight');
      G.state.scholar.day = 11;
      G.apDailyTick();
      return { sentUnseen, sentSeen: ap.lastPackageDay === 11, eligible: G.apEligible() };
    });
    T.ok('the club sends nothing it has not seen you earn', care[0].eligible && care[0].sentUnseen === false, JSON.stringify(care));
    T.ok('6 favor seen since the last package sends the next', care[0].sentSeen === true && care[1].sentSeen === true, JSON.stringify(care));
    T.ok('the care package gives the same answer whatever Math.random returns', same(care), JSON.stringify(care));

    const drop = await both(async () => {
      const G = await fresh();
      const ap = G.apState();
      const s = G.state.scholar;
      s.day = 20; ap.lastDropDay = 0;
      s.kcal = G.kcalCap(); s.health = 100; s.hydration = 100;
      const fed = G.apDeadDrop();
      ap.lastDropDay = 0;
      s.kcal = 0;
      const hungry = G.apDeadDrop();
      return { fed, hungry };
    });
    T.ok('no dead drop for a fed, whole, watered player', drop[0].fed === false && drop[1].fed === false, JSON.stringify(drop));
    T.ok('a dead drop after a day they watched you go hungry', drop[0].hungry === true && drop[1].hungry === true, JSON.stringify(drop));

    const per = await both(async () => {
      const G = await fresh();
      G.state.systemArrived = true;
      const ap = G.apState();
      const pid = (G.apPersonas() || []).map(p => p.id).find(id => !G.apIsDead(id));
      ap.met = {}; ap.met[pid] = { encounters: 1, bond: 0, lastDay: 5 };
      G.state.scholar.day = 10; ap.lastPersonaPackageDay = -999;
      const first = G.apPersonaPackage();
      G.state.scholar.day = 20;
      const again = G.apPersonaPackage();
      ap.met[pid].encounters += 1; ap.met[pid].lastDay = 21;
      G.state.scholar.day = 30;
      const afterMeeting = G.apPersonaPackage();
      return { pid, first, again, afterMeeting };
    });
    T.ok('a persona who met you sends a package', per[0].first === true, JSON.stringify(per));
    T.ok('no second package without a new meeting', per[0].again === false && per[1].again === false, JSON.stringify(per));
    T.ok('a new meeting sends the next one', per[0].afterMeeting === true && per[1].afterMeeting === true, JSON.stringify(per));

    T.section('alien loot adds up across every carcass searched');
    const loot = await both(async () => {
      const G = await fresh();
      const mdef = { id: 'test_kind', wave: 1, loot: { chance: 0.25, tier: 1 } };
      const hits = [];
      for (let k = 1; k <= 8; k++) if (G.rollAlienLoot(mdef, null)) hits.push(k);
      // Four more kinds, one carcass each, 0.25 each: one find between them.
      const kinds = [];
      for (const id of ['kind_a', 'kind_b', 'kind_c', 'kind_d']) if (G.rollAlienLoot({ id, wave: 1, loot: { chance: 0.25, tier: 1 } }, null)) kinds.push(id);
      return { hits, kinds };
    });
    T.ok('a 0.25 kind gives its find on the 2nd and 6th carcass of 8', JSON.stringify(loot[0].hits) === '[2,6]', JSON.stringify(loot));
    T.ok('one tally across kinds: four kinds killed once each (0.25 each) give one find, on the second', JSON.stringify(loot[0].kinds) === '["kind_b"]', JSON.stringify(loot));
    T.ok('loot gives the same carcasses whatever Math.random returns', same(loot), JSON.stringify(loot));

    T.section('aid comes for hard days, word of it for days of contact');
    const aid = await both(async () => {
      const G = await fresh();
      const st = G.state;
      st.systemArrived = true;
      const link = { primary: 'haven', subordinate: 'ov_test', status: 'active', trust: 50 };
      G.villageLinks = () => [link];
      G._otherVillage = () => ({ id: 'ov_test', name: 'Testford', pantryKcal: 30000 });
      G.aidQuestStruggle = () => ({ struggling: true });
      const offerDay = [], heardDay = [];
      for (let d = 1; d <= 6; d++) {
        st.scholar.day = 100 + d;
        G.safetyNetsDayTick();
        if (st.pendingAidOffer && !offerDay.length) offerDay.push(d);
        if (st.aidKnown && !heardDay.length) heardDay.push(d);
      }
      return { offerDay: offerDay[0] || 0 };
    });
    T.ok('a rich neighbour offers aid on the 3rd hard day in a row', aid[0].offerDay === 3, JSON.stringify(aid));
    T.ok('aid gives the same day whatever Math.random returns', same(aid), JSON.stringify(aid));
    const heard = await both(async () => {
      const G = await fresh();
      G.state.scholar.day = 50;
      G.villageLinks = () => [{ primary: 'haven', subordinate: 'ov_test', status: 'active' }];
      let day = 0;
      for (let d = 1; d <= 7 && !day; d++) { G.aidKnownTick(); if (G.state.aidKnown) day = d; }
      return day;
    });
    T.ok('word that villages send aid arrives on the 5th day of having a link', heard[0] === 5 && heard[1] === 5, JSON.stringify(heard));
  } catch (e) {
    console.error(e);
    T.ok('test ran without throwing', false, String(e && e.stack || e));
  }
  T.done();
})();
