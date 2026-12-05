// test-sim-retend2-a.js — proof for roster-scaled pantry
// floor re-tend (arm sim-retend2-a). Flag pinning both legs,
// off zero-read/no-ctx-writes (both envs), floor formula
// fixtures (roster scaling, boundary equality, 154103-shape
// refusal vs RETEND flat-floor contrast, both-set precedence,
// unreadable-living refusal), candidates/cap/priority
// unchanged, analyzer seedRow + verdict bars per clause +
// pilot extension gate, live engine tendLink verb.
// BEFORE+AFTER corpus. RETEND unchanged is additionally
// proven by re-running scripts/test-sim-retend-a.js.
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'retend2-analyze-20261205'));
const DRV = require(path.join(__dirname, 'retend2-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function clearEnv() { delete process.env.RETEND; process.env.RETEND2 = '0'; } // sim-retendflip-a: default ON, off semantics pin =0

ok('flags control: SITVERB=0 substrate pinned, RETEND/RETEND2/WAITFULL/CORPSEGEAR/FLEESTAY/DOORCHOICE unset', () => {
  for (const k of ['RETEND', 'RETEND2', 'WAITFULL', 'CORPSEGEAR', 'FLEESTAY', 'DOORCHOICE', 'RAISER_SEAT', 'ANSWERMAIL_DRIVE'])
    process.env[k] = '1';
  DRV.setFlags('control');
  assert.strictEqual(process.env.SITVERB, '0');
  for (const k of ['COMPETENT_TALK', 'PARTYSTART', 'TIERSTRIKE', 'COUNTER_ANSWER', 'COURT_ANSWER'])
    assert.strictEqual(process.env[k], '1', k);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  for (const k of ['RETEND', 'RETEND2', 'WAITFULL', 'CORPSEGEAR', 'FLEESTAY', 'DOORCHOICE', 'RAISER_SEAT', 'ANSWERMAIL_DRIVE'])
    assert.strictEqual(process.env[k], undefined, k);
});
ok('flags armed: RETEND2=1, RETEND deleted, substrate identical', () => {
  process.env.RETEND = '1';
  DRV.setFlags('armed');
  assert.strictEqual(process.env.RETEND2, '1');
  assert.strictEqual(process.env.RETEND, undefined);
  assert.strictEqual(process.env.SITVERB, '0');
  assert.strictEqual(process.env.DOORCHOICE, undefined);
  clearEnv();
});
ok('retend2On: default ON since sim-retendflip-a, only =0 opts out; floor formula frozen + roster-scaled', () => {
  clearEnv(); assert.strictEqual(POL.retend2On(), false); // clearEnv pins =0
  delete process.env.RETEND2; assert.strictEqual(POL.retend2On(), true);
  process.env.RETEND2 = 'yes'; assert.strictEqual(POL.retend2On(), true);
  process.env.RETEND2 = '1'; assert.strictEqual(POL.retend2On(), true);
  clearEnv();
  assert.strictEqual(POL.RETEND2_TEND_KCAL, 1500);
  assert.strictEqual(POL.RETEND2_KCAL_PER_MOUTH, 2000);
  // pantry >= 1500 + 2000*living; reserve after paying = 2000*living
  assert.strictEqual(POL.retend2PantryMin(3), 7500);
  assert.strictEqual(POL.retend2PantryMin(6), 13500);
  assert.strictEqual(POL.retend2PantryMin(8), 17500);
  assert.strictEqual(POL.retend2PantryMin(10), 21500);
  assert.strictEqual(POL.retend2PantryMin(12), 25500);
  for (const L of [3, 6, 10]) assert.strictEqual(POL.retend2PantryMin(L) - 1500, 2000 * L);
  // RETEND constants untouched
  assert.strictEqual(POL.RETEND_PANTRY_MIN, 4500);
  assert.strictEqual(POL.RETEND_TRUST_BAR, 40);
  assert.strictEqual(POL.RETEND_MIN_AGE, 21);
  assert.strictEqual(POL.RETEND_MAX_PER_DAWN, 2);
  assert.strictEqual(POL.RETEND_LIVING_MIN, 3);
});

// ---- policy fixtures (mirror test-sim-retend-a fakeGame) ----
// Day 100 (week 14), roster 5, pantry 20,000 (RETEND2 floor
// 11,500: both priority tends pass). Mock tendLink: -1500, +8.
function fakeGame(mut) {
  const calls = [];
  const links = [
    { id: 'L-old', primary: 'haven', subordinate: 'village_2', status: 'active', day: 30, trust: 26 },
    { id: 'L-healthy', primary: 'haven', subordinate: 'village_0', status: 'active', day: 10, trust: 67 },
    { id: 'L-young', primary: 'haven', subordinate: 'village_9', status: 'active', day: 90, trust: 30 },
    { id: 'L-window', primary: 'haven', subordinate: 'village_3', status: 'active', day: 75, trust: 33 },
    { id: 'L-conq', primary: 'haven', subordinate: 'village_4', status: 'active', day: 20, trust: 15, conquered: true },
    { id: 'L-mourn', primary: 'haven', subordinate: 'village_5', status: 'active', day: 20, trust: 20, mourningUntil: 105 },
    { id: 'L-week', primary: 'haven', subordinate: 'village_6', status: 'active', day: 20, trust: 20, tendedWeek: 14 },
    { id: 'L-peer', primary: null, a: 'haven', b: 'village_7', kind: 'covenant', status: 'active', day: 20, trust: 20 },
    { id: 'L-sub', primary: 'village_8', subordinate: 'haven', status: 'active', day: 20, trust: 20 },
    { id: 'L-broken', primary: 'haven', subordinate: 'village_10', status: 'broken', day: 20, trust: 20 },
  ];
  const G = {
    villagerId: 'me',
    state: { scholar: { day: 100 },
      village: { roster: ['me', 'a', 'b', 'c', 'd'],
        pantry: [{ kcalEach: 1000, units: 20 }] } },
    getPerson: () => ({ dead: false }),
    _week: () => 14,
    hierarchyState: () => { calls.push('links'); return links; },
    tendLink: id => {
      calls.push('tend:' + id);
      const l = links.find(x => x.id === id);
      G.state.village.pantry[0].units -= 1500 / G.state.village.pantry[0].kcalEach;
      l.trust += 8; l.tendedWeek = 14;
      return 1500;
    },
    _links: links, _calls: calls,
  };
  if (mut) mut(G, links, calls);
  return G;
}
function setRosterPantry(G, living, pantryKcal) {
  G.state.village.roster = ['me'].concat(Array.from({ length: living - 1 }, (_, i) => 'v' + i));
  G.state.village.pantry = [{ kcalEach: 1, units: pantryKcal }];
}

ok('OFF (RETEND2=0 opt-out since sim-retendflip-a): zero reads, zero ctx writes, links untouched', () => {
  for (const [r, r2] of [[null, '0'], ['0', '0']]) {
    clearEnv();
    if (r !== null) process.env.RETEND = r;
    if (r2 !== null) process.env.RETEND2 = r2;
    const G = fakeGame(); const ctx = {};
    assert.strictEqual(POL.retendLinks(G, ctx), null);
    assert.deepStrictEqual(G._calls, []);
    assert.deepStrictEqual(ctx, {});
    assert.strictEqual(G._links[0].trust, 26);
  }
  clearEnv();
});
ok('ARMED RETEND2: candidates/priority/skips identical to RETEND; log carries floor audit fields', () => {
  clearEnv(); process.env.RETEND2 = '1';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2);
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), ['tend:L-old', 'tend:L-window']);
  assert.strictEqual(G._links[0].trust, 34);
  assert.strictEqual(G._links[3].trust, 41);
  assert.strictEqual(G._links[1].trust, 67); // healthy seasoned untouched
  assert.strictEqual(ctx.retendFired, 2);
  assert.strictEqual(ctx.retendPaidKcal, 3000);
  assert.strictEqual(ctx.retendTrustGain, 16);
  assert.strictEqual(ctx.retendSkippedConquered, 1);
  assert.strictEqual(ctx.retendSkippedMourning, 1);
  assert.strictEqual(ctx.retendSkippedWeek, 1);
  assert.strictEqual(ctx.retendLog[0].pantryBefore, 20000);
  assert.strictEqual(ctx.retendLog[0].living, 5);
  assert.strictEqual(ctx.retendLog[0].floorMin, 11500);
  assert.strictEqual(ctx.retendLog[1].pantryBefore, 18500);
  clearEnv();
});
ok('154103 shape: thin-pantry tends refused under RETEND2, allowed under RETEND flat floor', () => {
  // d46 shape: living 6, pantry 7,657 (need 13,500); d49: living 8, pantry 9,361 (need 17,500)
  for (const [living, pantry] of [[6, 7657], [6, 11649], [8, 9361]]) {
    clearEnv(); process.env.RETEND2 = '1';
    const G = fakeGame(g => setRosterPantry(g, living, pantry));
    const ctx = {};
    assert.strictEqual(POL.retendLinks(G, ctx), 0, living + '/' + pantry);
    assert.strictEqual(ctx.retendSkippedPantry, 1);
    assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), []);
  }
  // same d46 fixture under old RETEND: flat 4,500 allows the tend (the killed shape)
  clearEnv(); process.env.RETEND = '1';
  const G = fakeGame(g => setRosterPantry(g, 6, 7657));
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2); // 7657->6157->4657, flat floor never binds
  assert.strictEqual(ctx.retendLog[0].floorMin, undefined); // RETEND log shape unchanged
  clearEnv();
});
ok('154103 surplus shape: living 10, pantry 25,942 allows both tends (floor 21,500)', () => {
  clearEnv(); process.env.RETEND2 = '1';
  const G = fakeGame(g => setRosterPantry(g, 10, 25942));
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2);
  assert.strictEqual(ctx.retendLog[0].floorMin, 21500);
  assert.strictEqual(ctx.retendLog[0].pantryBefore, 25942);
  assert.strictEqual(ctx.retendLog[1].pantryBefore, 24442);
  clearEnv();
});
ok('floor boundary + roster scaling: equality passes, 1 kcal under refuses, same pantry flips with roster', () => {
  clearEnv(); process.env.RETEND2 = '1';
  // roster 5 floor 11,500: exactly 11,500 fires once, second candidate then under floor
  let G = fakeGame(g => setRosterPantry(g, 5, 11500));
  let ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 1);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  G = fakeGame(g => setRosterPantry(g, 5, 11499));
  ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  // pantry 15,000: surplus for 5 mouths, thin for 8
  G = fakeGame(g => setRosterPantry(g, 5, 15000));
  assert.strictEqual(POL.retendLinks(G, {}), 2);
  G = fakeGame(g => setRosterPantry(g, 8, 15000));
  ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  clearEnv();
});
ok('both envs set: RETEND2 roster floor wins over RETEND flat floor', () => {
  clearEnv(); process.env.RETEND = '1'; process.env.RETEND2 = '1';
  const G = fakeGame(g => setRosterPantry(g, 6, 7657));
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  clearEnv();
});
ok('ARMED cap/priority unchanged: at most 2/dawn, closest-to-seasoning first', () => {
  clearEnv(); process.env.RETEND2 = '1';
  const G = fakeGame((g, links) => {
    setRosterPantry(g, 5, 40000);
    links.length = 0;
    links.push(
      { id: 'A', primary: 'haven', subordinate: 'va', status: 'active', day: 10, trust: 10 },
      { id: 'B', primary: 'haven', subordinate: 'vb', status: 'active', day: 10, trust: 38 },
      { id: 'C', primary: 'haven', subordinate: 'vc', status: 'active', day: 10, trust: 30 });
  });
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2);
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), ['tend:B', 'tend:C']);
  assert.strictEqual(ctx.retendSkippedCap, 1);
  clearEnv();
});
ok('living floor + unreadable living: living<3 refuses; null living refuses under RETEND2 (no flat fallback)', () => {
  clearEnv(); process.env.RETEND2 = '1';
  let G = fakeGame(g => setRosterPantry(g, 2, 99999));
  let ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedLiving, 1);
  G = fakeGame(g => {
    const village = { pantry: [{ kcalEach: 1, units: 99999 }] };
    Object.defineProperty(village, 'roster', { get() { throw new Error('roster unreadable'); } });
    g.state.village = village;
  });
  ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedLiving, 1);
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), []);
  clearEnv();
});

// ---- analyzer fixtures ----
function fakeOut(mut) {
  const out = {
    seed: 155101, leg: 'control', gameDays: 151, maxWave: 5,
    won: false, villageLost: false, tableDone: false,
    daily: [
      { day: 60, nationalLive: false, unlockedWave: 4, scaleRank: 'regional', living: 5, pantryKcal: 9000,
        pg: { tableWaiting: true, tableAnnounced: false },
        links: [
          { primary: 'haven', subordinate: 'v0', status: 'active', age: 50, trust: 54, seasoned: true },
          { primary: 'haven', subordinate: 'v2', status: 'active', age: 40, trust: 28, seasoned: false },
          { primary: 'haven', subordinate: 'v9', status: 'active', age: 10, trust: 30, seasoned: false },
          { primary: 'v8', subordinate: 'haven', status: 'active', age: 40, trust: 20, seasoned: false },
        ] },
      { day: 61, nationalLive: true, unlockedWave: 5, scaleRank: 'national', living: 5, pantryKcal: 8000,
        pg: { tableWaiting: true, tableAnnounced: true },
        links: [
          { primary: 'haven', subordinate: 'v0', status: 'active', age: 51, trust: 54, seasoned: true },
          { primary: 'haven', subordinate: 'v2', status: 'active', age: 41, trust: 36, seasoned: false },
        ] },
    ],
    calls: { stageNationalBeat: [{ day: 61 }], answerNationalChoice: [{ day: 62 }], tendLink: [{ day: 40 }, { day: 47 }] },
    deaths: [
      { kind: 'villager', cause: 'starvation' }, { kind: 'person', cause: 'combat' },
      { kind: 'monster', cause: 'combat' },
    ],
    says: [{ day: 65, line: 'These bonds are young; tend them' },
           { day: 66, line: "Stonebridge's fire is drifting from ours" },
           { day: 67, line: '🌾 Haven sends 1,500 kcal of grain to X' }],
    retend2: null, instrumentErrors: [],
  };
  if (mut) mut(out);
  return out;
}
ok('analyzer seedRow: trust-short link-days, seasoned days, wall fields', () => {
  const r = AN.seedRow(fakeOut());
  assert.strictEqual(r.trustShortLinkDays, 2);
  assert.strictEqual(r.seasonedSubDays, 2);
  assert.strictEqual(r.maxSeasonedSubs, 1);
  assert.strictEqual(r.staged, true); assert.strictEqual(r.firstStagedDay, 61);
  assert.strictEqual(r.nationalEver, true); assert.strictEqual(r.nationalDays, 1);
  assert.strictEqual(r.tableOffered, true);
  assert.strictEqual(r.wave4, true); assert.strictEqual(r.wave5, true);
  assert.strictEqual(r.vpDeaths, 2); assert.strictEqual(r.starv, 1);
  assert.strictEqual(r.tendCalls, 2);
  assert.strictEqual(r.youngBondsLines, 1); assert.strictEqual(r.driftLines, 1);
  assert.strictEqual(r.grainLines, 1);
});
ok('analyzer verdict: GO shape passes; each clause can fail it; pilot scaling', () => {
  const base = { n: 16, staged: 14, nationalEver: 14, trustShortLinkDays: 400,
    seasonedSubDays: 900, starv: 4, vpDeaths: 80, villagesLost: 1,
    medianSurvival: 151, errors: 0, retend2Fired: 0, retend2Seeds: 0, retend2TrustGain: 0 };
  const armed = Object.assign({}, base, { trustShortLinkDays: 120, seasonedSubDays: 1000,
    retend2Fired: 40, retend2Seeds: 12, retend2TrustGain: 320 });
  assert.strictEqual(AN.verdict(base, armed, 16).go, true);
  const fails = [
    [{ trustShortLinkDays: 90 }, armed, 'gatePool'],
    [base, Object.assign({}, armed, { errors: 1 }), 'gateErrors'],
    [base, Object.assign({}, armed, { retend2Fired: 10 }), 'mechanismFired'],
    [base, Object.assign({}, armed, { retend2TrustGain: 100 }), 'mechanismGain'],
    [base, Object.assign({}, armed, { trustShortLinkDays: 250 }), 'primary'],
    [base, Object.assign({}, armed, { staged: 12 }), 'secondaryStaged'],
    [base, Object.assign({}, armed, { nationalEver: 12 }), 'secondaryNational'],
    [base, Object.assign({}, armed, { seasonedSubDays: 800 }), 'secondarySeasonedDays'],
    [base, Object.assign({}, armed, { starv: 7 }), 'guardStarv'],
    [base, Object.assign({}, armed, { vpDeaths: 130 }), 'guardVp'],
    [base, Object.assign({}, armed, { villagesLost: 3 }), 'guardLost'],
    [base, Object.assign({}, armed, { medianSurvival: 140 }), 'guardSurvival'],
  ];
  for (const [c, a, k] of fails) {
    const v = AN.verdict(c, a, 16);
    assert.strictEqual(v[k], false, k);
    assert.strictEqual(v.go, false, k + ' go');
  }
  const pc = Object.assign({}, base, { trustShortLinkDays: 80 });
  const pa = Object.assign({}, armed, { trustShortLinkDays: 30, retend2Fired: 12, retend2Seeds: 3, retend2TrustGain: 96 });
  assert.strictEqual(AN.verdict(pc, pa, 8).go, true);
  // pilot gate pool 50: control 49 fails gate at pilot scale
  assert.strictEqual(AN.verdict(Object.assign({}, pc, { trustShortLinkDays: 49 }), pa, 8).gatePool, false);
});
ok('analyzer pilotGate: extend shape passes; each clause can block extension', () => {
  const control = { errors: 0, trustShortLinkDays: 213, staged: 8, starv: 3 };
  const armed = { errors: 0, trustShortLinkDays: 43, staged: 8, starv: 4,
    retend2Fired: 16, retend2Seeds: 5 };
  assert.strictEqual(AN.pilotGate(control, armed).extend, true);
  const fails = [
    [control, Object.assign({}, armed, { errors: 1 }), 'errorsZero'],
    [control, Object.assign({}, armed, { retend2Fired: 7 }), 'firedVisible'],
    [control, Object.assign({}, armed, { retend2Seeds: 2 }), 'firedVisible'],
    [control, Object.assign({}, armed, { trustShortLinkDays: 214 }), 'direction'],
    [control, Object.assign({}, armed, { staged: 6 }), 'stagedNotWorse'],
    // the retend-a kill shape: starvation control+3 blocks extension
    [control, Object.assign({}, armed, { starv: 6 }), 'starvNotWorse'],
  ];
  for (const [c, a, k] of fails) {
    const g = AN.pilotGate(c, a);
    assert.strictEqual(g[k], false, k);
    assert.strictEqual(g.extend, false, k + ' extend');
  }
});

(async () => {
  await aok('live engine: tendLink verb + hierarchyState exist; RETEND2 armed fresh game no error', async () => {
    DRV.setFlags('control');
    await quietLog(async () => {
      const { Game } = await loadGame({ seed: 155299, mode: 'retend2-proof', fullTelemetry: false });
      await setupGame(Game);
      assert.strictEqual(typeof Game.tendLink, 'function');
      assert.strictEqual(typeof Game.hierarchyState, 'function');
      assert.ok(Array.isArray(Game.hierarchyState()));
      clearEnv(); process.env.RETEND2 = '1';
      const ctx = {};
      const r = POL.retendLinks(Game, ctx);
      assert.ok(r === 0 || r === null);
      assert.strictEqual(ctx.retendErr, undefined);
      clearEnv();
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
