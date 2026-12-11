// test-sim-retendflip-a.js — proof for RETEND2 flip pricing
// (arm sim-retendflip-a), re-pinned to the REVERTED gate
// after pilot NO-GO: default OFF (unset off, =1 opt-in
// exact as retend2), RETEND2=0 zero-read, floor audit
// fixtures under =1, driver substrate asserts, analyzer
// verdict per clause + pilot gate, live engine verb.
// Corpus was judged under the flip build a6a1a801e
// (unset = on); this proof pins the landed state.
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'retendflip-analyze-20261205'));
const DRV = require(path.join(__dirname, 'retendflip-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function clearEnv() { delete process.env.RETEND; delete process.env.RETEND2; }

ok('flags before: RETEND2=0 exact, substrate pins + default-ON/OFF sets unset', () => {
  for (const k of ['RETEND', 'RETEND2', 'WAITFULL', 'CAPFIRST', 'CORPSEGEAR', 'GRANTVOICE',
    'BROADCASTGRANT', 'PRIZEORDER', 'SITVERB', 'FLEESTAY', 'DOORCHOICE', 'DOORTIE',
    'RAISER_SEAT', 'ANSWERMAIL_DRIVE']) process.env[k] = '1';
  DRV.setFlags('before');
  assert.strictEqual(process.env.RETEND2, '0');
  for (const k of ['COMPETENT_TALK', 'PARTYSTART', 'TIERSTRIKE', 'COUNTER_ANSWER', 'COURT_ANSWER'])
    assert.strictEqual(process.env[k], '1', k);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  for (const k of ['SITVERB', 'CORPSEGEAR', 'GRANTVOICE', 'BROADCASTGRANT', 'PRIZEORDER',
    'WAITFULL', 'CAPFIRST', 'DOORCHOICE', 'DOORTIE', 'RETEND', 'FLEESTAY',
    'RAISER_SEAT', 'ANSWERMAIL_DRIVE'])
    assert.strictEqual(process.env[k], undefined, k);
  // default-ON gates read on under unset substrate
  assert.strictEqual(POL.sitVerbOn(), true);
  assert.strictEqual(POL.waitFullOn(), false);
  assert.strictEqual(POL.capFirstOn(), false);
  assert.strictEqual(POL.doorChoiceOn(), false);
  assert.strictEqual(POL.doorTieOn(), false);
  assert.strictEqual(POL.raiserSeatOn(), true); // talkflip-b: default ON
  assert.strictEqual(POL.retendOn(), false);
});
ok('flags after: RETEND2 UNSET (treatment), substrate identical', () => {
  process.env.RETEND2 = '0'; process.env.RETEND = '1';
  DRV.setFlags('after');
  assert.strictEqual(process.env.RETEND2, undefined);
  assert.strictEqual(process.env.RETEND, undefined);
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(POL.retend2On(), false); // reverted gate: unset = off
  clearEnv();
});
ok('retend2On reverted: only =1 arms (opt-in settled); floor formula frozen', () => {
  clearEnv(); assert.strictEqual(POL.retend2On(), false);
  process.env.RETEND2 = '1'; assert.strictEqual(POL.retend2On(), true);
  process.env.RETEND2 = 'yes'; assert.strictEqual(POL.retend2On(), false);
  process.env.RETEND2 = '0'; assert.strictEqual(POL.retend2On(), false);
  clearEnv();
  assert.strictEqual(POL.retend2PantryMin(5), 11500);
  assert.strictEqual(POL.retend2PantryMin(10), 21500);
  assert.strictEqual(POL.RETEND_TRUST_BAR, 40);
  assert.strictEqual(POL.RETEND_PANTRY_MIN, 4500);
});

// fixtures mirror test-sim-retend2-a fakeGame
function fakeGame(mut) {
  const calls = [];
  const links = [
    { id: 'L-old', primary: 'haven', subordinate: 'village_2', status: 'active', day: 30, trust: 26 },
    { id: 'L-healthy', primary: 'haven', subordinate: 'village_0', status: 'active', day: 10, trust: 67 },
    { id: 'L-window', primary: 'haven', subordinate: 'village_3', status: 'active', day: 75, trust: 33 },
    { id: 'L-conq', primary: 'haven', subordinate: 'village_4', status: 'active', day: 20, trust: 15, conquered: true },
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

ok('OPT-OUT exact old: RETEND2=0 (+RETEND off/unset) zero reads, zero ctx writes', () => {
  for (const r of [null, '0']) {
    clearEnv(); process.env.RETEND2 = '0';
    if (r !== null) process.env.RETEND = r;
    const G = fakeGame(); const ctx = {};
    assert.strictEqual(POL.retendLinks(G, ctx), null);
    assert.deepStrictEqual(G._calls, []);
    assert.deepStrictEqual(ctx, {});
    assert.strictEqual(G._links[0].trust, 26);
  }
  clearEnv();
});
ok('OPT-IN =1: tends priority candidates, log floor-auditable', () => {
  clearEnv(); process.env.RETEND2 = '1';
  const G = fakeGame(); const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2);
  assert.deepStrictEqual(G._calls.filter(c => c.startsWith('tend:')), ['tend:L-old', 'tend:L-window']);
  assert.strictEqual(ctx.retendLog[0].pantryBefore, 20000);
  assert.strictEqual(ctx.retendLog[0].living, 5);
  assert.strictEqual(ctx.retendLog[0].floorMin, 11500);
  for (const e of ctx.retendLog) {
    assert.strictEqual(e.floorMin, 1500 + 2000 * e.living);
    assert.ok(e.pantryBefore >= e.floorMin);
  }
  clearEnv();
});
ok('IDENTITY: unset behavior byte-identical to RETEND2=0 fixture (reverted)', () => {
  const run = val => {
    clearEnv(); if (val !== null) process.env.RETEND2 = val;
    const G = fakeGame(); const ctx = {};
    const r = POL.retendLinks(G, ctx);
    return JSON.stringify({ r, calls: G._calls, ctx, trust: G._links.map(l => l.trust) });
  };
  assert.strictEqual(run(null), run('0'));
  clearEnv();
});
ok('RETEND=1 + RETEND2=0 = old flat floor; both set = roster floor', () => {
  clearEnv(); process.env.RETEND = '1'; process.env.RETEND2 = '0';
  let G = fakeGame(g => setRosterPantry(g, 6, 7657));
  let ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 2); // flat 4,500 never binds
  assert.strictEqual(ctx.retendLog[0].floorMin, undefined);
  clearEnv(); process.env.RETEND = '1'; process.env.RETEND2 = '1'; // both set: roster floor wins
  G = fakeGame(g => setRosterPantry(g, 6, 7657));
  ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 0);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  clearEnv();
});
ok('floor audit shapes: 154103 thin refused under =1, surplus allowed, boundary equality', () => {
  clearEnv(); process.env.RETEND2 = '1';
  for (const [living, pantry] of [[6, 7657], [8, 9361], [5, 11499]]) {
    const G = fakeGame(g => setRosterPantry(g, living, pantry));
    const ctx = {};
    assert.strictEqual(POL.retendLinks(G, ctx), 0, living + '/' + pantry);
    assert.strictEqual(ctx.retendSkippedPantry, 1);
  }
  let G = fakeGame(g => setRosterPantry(g, 10, 25942));
  assert.strictEqual(POL.retendLinks(G, {}), 2);
  G = fakeGame(g => setRosterPantry(g, 5, 11500));
  const ctx = {};
  assert.strictEqual(POL.retendLinks(G, ctx), 1);
  assert.strictEqual(ctx.retendSkippedPantry, 1);
  clearEnv();
});

// analyzer fixtures
function fakeOut(mut) {
  const out = {
    seed: 158101, leg: 'before', gameDays: 95, maxWave: 5,
    won: true, villageLost: false, tableDone: true,
    sitverb: { sat: 1, seatKind: 'lesser', path: 'feared' },
    daily: [
      { day: 60, nationalLive: true, unlockedWave: 5, scaleRank: 'national', living: 5,
        pantryKcal: 9000, standing: 400, seat: { seat: 'lesser' },
        pg: { tableWaiting: true, tableAnnounced: false },
        links: [
          { primary: 'haven', subordinate: 'v0', status: 'active', age: 50, trust: 54, seasoned: true },
          { primary: 'haven', subordinate: 'v2', status: 'active', age: 40, trust: 28, seasoned: false },
        ] },
    ],
    calls: { stageNationalBeat: [{ day: 61 }], answerNationalChoice: [{ day: 62 }],
      tendLink: [{ day: 40 }], tableTakeSeat: [{ day: 90 }] },
    deaths: [{ kind: 'villager', cause: 'starvation' }, { kind: 'person', cause: 'combat' }],
    says: [{ day: 67, line: '🌾 Haven sends 1,500 kcal of grain to X' }],
    retendflip: null, instrumentErrors: [],
  };
  if (mut) mut(out);
  return out;
}
ok('analyzer seedRow: trust-short, sat/seatKind/door, wall fields', () => {
  const r = AN.seedRow(fakeOut());
  assert.strictEqual(r.trustShortLinkDays, 1);
  assert.strictEqual(r.seasonedSubDays, 1);
  assert.strictEqual(r.sat, true); assert.strictEqual(r.seatKind, 'lesser');
  assert.strictEqual(r.door, 'feared');
  assert.strictEqual(r.vpDeaths, 2); assert.strictEqual(r.starv, 1);
  assert.strictEqual(r.grainLines, 1);
});
ok('analyzer verdict: GO shape passes; each clause can fail it; pilot scaling', () => {
  const before = { n: 16, staged: 13, nationalEver: 13, sat: 14, won: 14,
    trustShortLinkDays: 300, seasonedSubDays: 900, starv: 4, vpDeaths: 80,
    villagesLost: 1, medianSurvival: 95, errors: 0,
    retendflipFired: 0, retendflipSeeds: 0, retendflipTrustGain: 0,
    floorAuditOk: 0, floorAuditTotal: 0 };
  const after = Object.assign({}, before, { trustShortLinkDays: 150, seasonedSubDays: 1000,
    retendflipFired: 30, retendflipSeeds: 10, retendflipTrustGain: 240,
    floorAuditOk: 30, floorAuditTotal: 30 });
  assert.strictEqual(AN.verdict(before, after, 16).go, true);
  const fails = [
    [{ trustShortLinkDays: 70 }, after, 'gatePool'],
    [before, Object.assign({}, after, { errors: 1 }), 'gateErrors'],
    [Object.assign({}, before, { retendflipFired: 1 }), after, 'gateBeforeOff'],
    [before, Object.assign({}, after, { retendflipFired: 10, floorAuditOk: 10, floorAuditTotal: 10 }), 'mechanismFired'],
    [before, Object.assign({}, after, { retendflipTrustGain: 100 }), 'mechanismGain'],
    [before, Object.assign({}, after, { floorAuditOk: 29 }), 'mechanismFloor'],
    [before, Object.assign({}, after, { trustShortLinkDays: 200 }), 'primary'],
    [before, Object.assign({}, after, { seasonedSubDays: 800 }), 'secondarySeasonedDays'],
    [before, Object.assign({}, after, { starv: 7 }), 'guardStarv'],
    [before, Object.assign({}, after, { vpDeaths: 105 }), 'guardVp'],
    [before, Object.assign({}, after, { villagesLost: 3 }), 'guardLost'],
    [before, Object.assign({}, after, { sat: 12 }), 'guardSat'],
    [before, Object.assign({}, after, { won: 12 }), 'guardWins'],
    [before, Object.assign({}, after, { staged: 11 }), 'guardStaged'],
    [before, Object.assign({}, after, { nationalEver: 11 }), 'guardNational'],
    [before, Object.assign({}, after, { medianSurvival: 80 }), 'guardSurvival'],
  ];
  for (const [b, a, k] of fails) {
    const v = AN.verdict(b, a, 16);
    assert.strictEqual(v[k], false, k);
    assert.strictEqual(v.go, false, k + ' go');
  }
  // pilot: gate pool 40, starv +1, vp +12
  const pb = Object.assign({}, before, { trustShortLinkDays: 60 });
  const pa = Object.assign({}, after, { trustShortLinkDays: 30, retendflipFired: 10,
    retendflipSeeds: 4, retendflipTrustGain: 80, floorAuditOk: 10, floorAuditTotal: 10 });
  assert.strictEqual(AN.verdict(pb, pa, 8).go, true);
  assert.strictEqual(AN.verdict(pb, Object.assign({}, pa, { starv: 6 }), 8).guardStarv, false);
  assert.strictEqual(AN.verdict(Object.assign({}, pb, { trustShortLinkDays: 39 }), pa, 8).gatePool, false);
});
ok('analyzer pilotGate: extend shape passes; each clause can block', () => {
  const before = { errors: 0, trustShortLinkDays: 200, staged: 7, starv: 2, sat: 7, won: 7 };
  const after = { errors: 0, trustShortLinkDays: 120, staged: 7, starv: 3, sat: 7, won: 7,
    retendflipFired: 12, retendflipSeeds: 5 };
  assert.strictEqual(AN.pilotGate(before, after).extend, true);
  const fails = [
    [before, Object.assign({}, after, { errors: 1 }), 'errorsZero'],
    [before, Object.assign({}, after, { retendflipFired: 5 }), 'firedVisible'],
    [before, Object.assign({}, after, { trustShortLinkDays: 201 }), 'direction'],
    [before, Object.assign({}, after, { staged: 5 }), 'stagedNotWorse'],
    [before, Object.assign({}, after, { starv: 4 }), 'starvNotWorse'],
    [before, Object.assign({}, after, { won: 5 }), 'satWinsNotWorse'],
  ];
  for (const [b, a, k] of fails) {
    const g = AN.pilotGate(b, a);
    assert.strictEqual(g[k], false, k);
    assert.strictEqual(g.extend, false, k + ' extend');
  }
});

(async () => {
  await aok('live engine: tendLink verb exists; opt-in fresh game no error; unset/=0 zero ctx', async () => {
    DRV.setFlags('after');
    await quietLog(async () => {
      const { Game } = await loadGame({ seed: 158299, mode: 'retendflip-proof', fullTelemetry: false });
      await setupGame(Game);
      assert.strictEqual(typeof Game.tendLink, 'function');
      assert.ok(Array.isArray(Game.hierarchyState()));
      clearEnv(); process.env.RETEND2 = '1'; // opt-in
      const ctx = {};
      const r = POL.retendLinks(Game, ctx);
      assert.ok(r === 0 || r === null || r > 0);
      assert.strictEqual(ctx.retendErr, undefined);
      clearEnv(); // unset = reverted off
      const ctx0 = {};
      assert.strictEqual(POL.retendLinks(Game, ctx0), null);
      assert.deepStrictEqual(ctx0, {});
      process.env.RETEND2 = '0';
      const ctx2 = {};
      assert.strictEqual(POL.retendLinks(Game, ctx2), null);
      assert.deepStrictEqual(ctx2, {});
      clearEnv();
    });
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
