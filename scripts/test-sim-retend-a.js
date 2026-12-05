// test-sim-retend-a.js — proof for player re-tend of trust-short
// subordinate links (arm sim-retend-a). Flag pinning both legs,
// off zero-read/no-ctx-writes, armed fixtures (trust-short old
// link tended, healthy seasoned untouched, young/healthy/
// conquered/mourning/week skips, cap 2, pantry/living floors,
// priority), analyzer seedRow + verdict bars per clause, live
// engine tendLink verb exists. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'retend-analyze-20261205'));
const DRV = require(path.join(__dirname, 'retend-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
process.env.RETEND2 = '0'; // sim-retendflip-a: RETEND2 default ON; flat-floor proof pins opt-out
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: SITVERB=0 substrate pinned, RETEND/WAITFULL/CORPSEGEAR/FLEESTAY unset', () => {
  process.env.RETEND = '1'; process.env.WAITFULL = '1';
  process.env.CORPSEGEAR = '1'; process.env.FLEESTAY = '1';
  process.env.RAISER_SEAT = '1'; process.env.ANSWERMAIL_DRIVE = '1';
  DRV.setFlags('control');
  assert.strictEqual(process.env.SITVERB, '0');
  for (const k of ['COMPETENT_TALK', 'PARTYSTART', 'TIERSTRIKE', 'COUNTER_ANSWER', 'COURT_ANSWER'])
    assert.strictEqual(process.env[k], '1', k);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  for (const k of ['RETEND', 'WAITFULL', 'CORPSEGEAR', 'FLEESTAY', 'RAISER_SEAT', 'ANSWERMAIL_DRIVE'])
    assert.strictEqual(process.env[k], undefined, k);
});
ok('flags armed: RETEND=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.RETEND, '1');
  assert.strictEqual(process.env.SITVERB, '0');
  assert.strictEqual(process.env.WAITFULL, undefined);
  delete process.env.RETEND;
});
ok('retendOn: only =1 arms; constants frozen', () => {
  delete process.env.RETEND; assert.strictEqual(POL.retendOn(), false);
  process.env.RETEND = '0'; assert.strictEqual(POL.retendOn(), false);
  process.env.RETEND = 'yes'; assert.strictEqual(POL.retendOn(), false);
  process.env.RETEND = '1'; assert.strictEqual(POL.retendOn(), true);
  delete process.env.RETEND;
  assert.strictEqual(POL.RETEND_TRUST_BAR, 40);
  assert.strictEqual(POL.RETEND_MIN_AGE, 21);
  assert.strictEqual(POL.RETEND_MAX_PER_DAWN, 2);
  assert.strictEqual(POL.RETEND_PANTRY_MIN, 4500);
  assert.strictEqual(POL.RETEND_LIVING_MIN, 3);
});

// ---- policy fixtures ----
// Day 100 (week 14). Links: old cold (age70/trust26, the
// seasoning non-stager shape), healthy seasoned (90/67),
// young cold (10/30), window-miss (25/33), conquered cold,
// mourning cold, tended-this-week cold, peer, subordinate-to-
// foreign. Mock tendLink mimics engine: -1500 pantry, +8 trust.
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
      G.state.village.pantry[0].units -= 1.5;
      l.trust += 8; l.tendedWeek = 14;
      return 1500;
    },
    _links: links, _calls: calls,
  };
  if (mut) mut(G, links, calls);
  return G;
}

ok('OFF (unset and =0): zero reads, zero ctx writes, links untouched', () => {
  for (const v of [null, '0']) {
    if (v === null) delete process.env.RETEND; else process.env.RETEND = v;
    const G = fakeGame(); const ctx = {};
    assert.strictEqual(POL.retendLinks(G, ctx), null);
    assert.deepStrictEqual(G._calls, []);
    assert.deepStrictEqual(ctx, {});
    assert.strictEqual(G._links[0].trust, 26);
  }
  delete process.env.RETEND;
});
ok('ARMED: tends old-cold + window-miss only; healthy/young/conquered/mourning/week/peer/sub/broken untouched', () => {
  process.env.RETEND = '1';
  const G = fakeGame(); const ctx = {};
  const fired = POL.retendLinks(G, ctx);
  assert.strictEqual(fired, 2);
  // priority: age>=30 first (L-old), then window (age25)
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), ['tend:L-old', 'tend:L-window']);
  assert.strictEqual(G._links[0].trust, 34);
  assert.strictEqual(G._links[3].trust, 41); // recovered >=40
  assert.strictEqual(G._links[1].trust, 67); // healthy seasoned untouched
  assert.strictEqual(ctx.retendFired, 2);
  assert.strictEqual(ctx.retendPaidKcal, 3000);
  assert.strictEqual(ctx.retendTrustGain, 16);
  assert.strictEqual(ctx.retendSkippedConquered, 1);
  assert.strictEqual(ctx.retendSkippedMourning, 1);
  assert.strictEqual(ctx.retendSkippedWeek, 1);
  assert.strictEqual(ctx.retendLog.length, 2);
  assert.strictEqual(ctx.retendLog[0].trustBefore, 26);
  assert.strictEqual(ctx.retendLog[0].age, 70);
  delete process.env.RETEND;
});
ok('ARMED cap: at most 2/dawn, closest-to-seasoning first among age>=30', () => {
  process.env.RETEND = '1';
  const G = fakeGame((g, links) => {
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
  delete process.env.RETEND;
});
ok('ARMED pantry floor: pantry<4500 sends nothing; floor re-read per tend', () => {
  process.env.RETEND = '1';
  const poor = fakeGame(g => { g.state.village.pantry = [{ kcalEach: 1000, units: 4 }]; });
  const ctx1 = {};
  assert.strictEqual(POL.retendLinks(poor, ctx1), 0);
  assert.strictEqual(ctx1.retendSkippedPantry, 1);
  assert.deepStrictEqual(poor._calls.filter(c => c.startsWith('tend:')), []);
  const thin = fakeGame(g => { g.state.village.pantry = [{ kcalEach: 1000, units: 5.5 }]; });
  const ctx2 = {};
  assert.strictEqual(POL.retendLinks(thin, ctx2), 1); // 5500->4000, second blocked
  assert.strictEqual(ctx2.retendSkippedPantry, 1);
  delete process.env.RETEND;
});
ok('ARMED living floor: living<3 sends nothing', () => {
  process.env.RETEND = '1';
  const G = fakeGame(g => { g.state.village.roster = ['me', 'a']; });
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedLiving, 1);
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), []);
  delete process.env.RETEND;
});
ok('ARMED no candidates: checks counted, no tend, returns 0', () => {
  process.env.RETEND = '1';
  const G = fakeGame((g, links) => { links.length = 1; }); // healthy only... index0 is old-cold
  G._links[0].trust = 55;
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendChecks, 1);
  assert.strictEqual(ctx.retendCandidates, 0);
  delete process.env.RETEND;
});

// ---- analyzer fixtures ----
function fakeOut(mut) {
  const out = {
    seed: 154101, leg: 'control', gameDays: 151, maxWave: 5,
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
    retend: null, instrumentErrors: [],
  };
  if (mut) mut(out);
  return out;
}
ok('analyzer seedRow: trust-short link-days, seasoned days, wall fields', () => {
  const r = AN.seedRow(fakeOut());
  assert.strictEqual(r.trustShortLinkDays, 2); // v2 both days; young + foreign-primary excluded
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
ok('analyzer verdict: GO shape passes; each clause can fail it', () => {
  const base = { n: 16, staged: 14, nationalEver: 14, trustShortLinkDays: 400,
    seasonedSubDays: 900, starv: 4, vpDeaths: 80, villagesLost: 1,
    medianSurvival: 151, errors: 0, retendFired: 0, retendSeeds: 0, retendTrustGain: 0 };
  const armed = Object.assign({}, base, { trustShortLinkDays: 120, seasonedSubDays: 1000,
    retendFired: 40, retendSeeds: 12, retendTrustGain: 320 });
  assert.strictEqual(AN.verdict(base, armed, 16).go, true);
  const fails = [
    [{ trustShortLinkDays: 90 }, armed, 'gatePool'],
    [base, Object.assign({}, armed, { errors: 1 }), 'gateErrors'],
    [base, Object.assign({}, armed, { retendFired: 10 }), 'mechanismFired'],
    [base, Object.assign({}, armed, { retendTrustGain: 100 }), 'mechanismGain'],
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
  // pilot scaling: pool 50, fired 10 on 3 seeds
  const pc = Object.assign({}, base, { trustShortLinkDays: 80 });
  const pa = Object.assign({}, armed, { trustShortLinkDays: 30, retendFired: 12, retendSeeds: 3, retendTrustGain: 96 });
  assert.strictEqual(AN.verdict(pc, pa, 8).go, true);
});

(async () => {
  await aok('live engine: tendLink verb + hierarchyState exist after setup', async () => {
    DRV.setFlags('control');
    await quietLog(async () => {
      const { Game } = await loadGame({ seed: 154299, mode: 'retend-proof', fullTelemetry: false });
      await setupGame(Game);
      assert.strictEqual(typeof Game.tendLink, 'function');
      assert.strictEqual(typeof Game.hierarchyState, 'function');
      assert.ok(Array.isArray(Game.hierarchyState()));
      // armed policy on live fresh game: no links yet -> no tend, no error
      process.env.RETEND = '1';
      const ctx = {};
      const r = POL.retendLinks(Game, ctx);
      assert.ok(r === 0 || r === null);
      assert.strictEqual(ctx.retendErr, undefined);
      delete process.env.RETEND;
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
