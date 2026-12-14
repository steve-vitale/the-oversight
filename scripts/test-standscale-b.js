// test-standscale-b.js — staged proof for sim-standscale-b
// (prereg evidence/2026-12-06/sim-standscale-b-prereg.md §6).
// Synthetic taxonomy (every chain class + broken controls)
// via the analyzer, plus staged encounter-gear fixture
// (geared scholar WITH party — Steve 2026-11-13, never fresh
// un-geared solo): census snapshot purity (state JSON + RNG
// stream unchanged), deed/seat replica agreement with the
// real deedGateReady()/tableSeat() readers, reader existence.
// Real game load via sim-harness (full src/js list in
// index.html order minus DOM-only files, Math.random seeded
// before eval by the harness, Game.save never stubbed).
// Run: node scripts/test-standscale-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

(async function () {
  // ---- synthetic taxonomy (analyzer) ----
  const { summarizeSeed, chainClass, classifySeed } = require('./analyze-standscale-b');
  const row = (over) => Object.assign({
    day: 90,
    standing: { raw: 600, war: 500, diplomacy: 50, plenty: 50, capped: 600, gated: 600, peakWave: 5, pinKind: null },
    ladder: { stage: 3, peakStage: 3, counted: 40, nationalCounted: 55, total: 80,
      tracks: { fight: 30, forage: 20, craft: 10, talk: 5, explore: 15 }, capped: ['fight'], bundleBonus: 0 },
    scaleRank: 'village', networkLive: false, nationalLive: false, globalLive: false,
    networkLiveDay: null, pendingNational: null, scaleRefused: false, polity: null,
    links: { active: 1, seasoned: 0, subsSeasoned: 0, covenantSeasoned: 0, tradeSeasoned: 0, belongActive: 0, maxTrust: 30, kinds: {} },
    deed: { ok: false, waves: false, contests: true, crises: true, scale: false, stageOk: true,
      foodDeeds: true, w: [5, 5, 4, 3, 0], contestsN: 3, crisesN: 3, rank: 'village', stage: 2 },
    capstone: {}, capstoneDelivered: null,
    seat: { priced: 'none', tableWaiting: false, tableAnnounced: false, tableDone: false },
    living: 20, won: false, over: false, villageLost: false,
  }, over);
  const mk = (rows, fields) => Object.assign({
    seed: 1, won: false, villageLost: false, endReason: 'survived', days: 90,
    gameDays: 90, standing: 600, scaleRank: 'village', maxWave: 5, deaths: [],
    standscaleDaily: rows,
  }, fields);
  const deedOk = { ok: true, waves: true, contests: true, crises: true, scale: true,
    stageOk: true, foodDeeds: true, w: [5, 5, 4, 3, 2], contestsN: 3, crisesN: 3,
    rank: 'national', stage: 2 };
  const cases = [
    [[row({})], 'standing-ladder-met-scale-short'],
    [[row({ standing: { raw: 150, war: 100, diplomacy: 0, plenty: 50, capped: 150, gated: 150, peakWave: 4, pinKind: null } })], 'standing-short'],
    [[row({ ladder: { stage: 2, peakStage: 2, counted: 20, nationalCounted: 31, total: 50,
      tracks: { fight: 40, forage: 5, craft: 2, talk: 1, explore: 2 }, capped: ['fight'], bundleBonus: 0 } })],
      'standing-met-ladder-short'],
    [[row({ scaleRank: 'national', nationalLive: true })], 'scale-met-deed-short'],
    [[row({ scaleRank: 'national', nationalLive: true, deed: deedOk })], 'deed-met-capstone-undelivered'],
    [[row({ scaleRank: 'national', nationalLive: true, deed: deedOk, capstoneDelivered: 'military_tribute' })],
      'capstone-delivered-seat-unwon'],
  ];
  for (const [rows, want] of cases) {
    const sum = summarizeSeed(mk(rows));
    eq(chainClass(sum), want, 'synthetic chain ' + want);
    eq(classifySeed(sum).primary, want, 'synthetic primary ' + want);
  }
  // broken controls
  eq(classifySeed(summarizeSeed(mk(null))).primary, 'residual-other',
    'broken: missing census -> residual');
  eq(classifySeed(summarizeSeed(mk([]))).primary, 'residual-other',
    'broken: empty census -> residual');
  // standing-met + ladder-short must NOT read as scale-short
  const ls = classifySeed(summarizeSeed(mk(cases[2][0])));
  ok(ls.primary !== 'standing-ladder-met-scale-short', 'broken: ladder-short not scale-short');
  // won non-national keeps secondary chain
  const won = classifySeed(summarizeSeed(mk(cases[0][0], { won: true, endReason: 'won' })));
  eq(won.primary, 'won', 'won primary');
  eq(won.chain, 'standing-ladder-met-scale-short', 'won secondary chain');
  ok(won.wonNonNational && won.target, 'won-non-national is target');
  // lost keeps secondary chain
  const lost = classifySeed(summarizeSeed(mk(cases[1][0],
    { villageLost: true, endReason: 'village-lost' })));
  eq(lost.primary, 'lost', 'lost primary');
  eq(lost.chain, 'standing-short', 'lost secondary chain');

  // ---- staged encounter-gear fixture ----
  process.env.STANDSCALE_CENSUS = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./standscale-field-driver-b');
  ok(typeof driver.standscaleSnapshot === 'function', 'driver exports standscaleSnapshot');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'standscale-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  // reader existence (prereg §2 names)
  for (const name of ['villageStanding', 'standingPlentyCappedTotal', '_standingPeakWave',
    'waveUnlockReady', 'standingCfg', 'villageLadder', 'scaleRank', '_havenPolity',
    '_linkSeasoned', 'ladderCapstoneReady', 'ladderCapstoneDelivered',
    'integrationStage', 'hierarchyState', 'deedGateReady', 'tableSeat']) {
    eq(typeof Game[name], 'function', 'reader exists: Game.' + name);
  }
  const snap = () => driver.standscaleSnapshot(Game);
  const purity = (label) => {
    const before = JSON.stringify(Game.state);
    const rngBefore = Math.random();
    // reseed-equivalent: record stream position by drawing after
    const s = snap();
    const after = JSON.stringify(Game.state);
    eq(after, before, label + ': state JSON unchanged across snapshot');
    ok(s && typeof s.day === 'number', label + ': snapshot has day');
    return { s, rngBefore };
  };
  // RNG stream: snapshot must not draw. Draw, snapshot, draw —
  // compare against a fresh identical sequence is impossible
  // post-load, so instead count draws via wrapper.
  {
    let draws = 0;
    const realRandom = Math.random;
    Math.random = function () { draws++; return realRandom(); };
    try { snap(); } finally { Math.random = realRandom; }
    eq(draws, 0, 'snapshot draws no RNG');
  }
  let { s } = purity('fresh village');
  ok(s.standing && typeof s.standing.gated === 'number', 'standing fields present');
  ok(s.ladder && typeof s.ladder.nationalCounted === 'number', 'ladder fields present');
  ok(typeof s.scaleRank === 'string', 'scaleRank present');
  ok(s.deed && Array.isArray(s.deed.w) && s.deed.w.length === 5, 'deed w[1..5] present');
  ok(s.seat && ['full', 'lesser', 'none'].includes(s.seat.priced), 'seat priced present');
  // replica agreement at fresh state
  eq(s.deed.ok, !!Game.deedGateReady().ok, 'replica deed.ok == deedGateReady (fresh)');
  eq(s.seat.priced, Game.tableSeat().seat, 'replica seat == tableSeat (fresh)');

  // Stage a lesser-seat village: regional, ladder peak 1,
  // faced bars, contests/crises, sentiment, integration.
  const pg = Game.progState();
  pg.sentimentTaught = true;
  pg.crises = { a: 1, b: 1 };
  pg.deeds = pg.deeds || {};
  pg.deeds.wavesFaced = {};
  ['w1a', 'w1b', 'w1c', 'w1d'].forEach(id => { pg.deeds.wavesFaced[id] = 1; });
  ['w2a', 'w2b', 'w2c', 'w2d'].forEach(id => { pg.deeds.wavesFaced[id] = 2; });
  ['w3a', 'w3b', 'w3c'].forEach(id => { pg.deeds.wavesFaced[id] = 3; });
  pg.deeds.contestsSurvived = 2;
  Game.state.networkLive = true;
  Game.state._ladderPeakStage = 1;
  sch.integration = 50;
  Game.state.systemArrived = true;
  ({ s } = purity('lesser staged'));
  eq(s.scaleRank, 'regional', 'staged scale regional');
  eq(s.seat.priced, 'lesser', 'replica prices lesser');
  eq(s.seat.priced, Game.tableSeat().seat, 'replica seat == tableSeat (lesser)');
  eq(s.deed.ok, !!Game.deedGateReady().ok, 'replica deed.ok == deedGateReady (lesser)');
  eq(s.deed.ok, false, 'deed not ok at regional (scale bar)');

  // Stage national + full deed bars, no capstone: deed ok,
  // seat stays lesser until capstone delivered + ladder 3.
  Game.state.nationalLive = true;
  ['w1e'].forEach(id => { pg.deeds.wavesFaced[id] = 1; });
  ['w2e'].forEach(id => { pg.deeds.wavesFaced[id] = 2; });
  ['w3d'].forEach(id => { pg.deeds.wavesFaced[id] = 3; });
  ['w4a', 'w4b', 'w4c'].forEach(id => { pg.deeds.wavesFaced[id] = 4; });
  ['w5a', 'w5b'].forEach(id => { pg.deeds.wavesFaced[id] = 5; });
  pg.deeds.contestsSurvived = 3;
  pg.crises.c = 1;
  Game.state._ladderPeakStage = 3;
  ({ s } = purity('national deed-ok staged'));
  eq(s.scaleRank, 'national', 'staged scale national');
  eq(s.deed.ok, true, 'replica deed ok at national full bars');
  eq(s.deed.ok, !!Game.deedGateReady().ok, 'replica deed.ok == deedGateReady (national)');
  eq(s.seat.priced, Game.tableSeat().seat, 'replica seat == tableSeat (national, no capstone)');
  ok(s.capstone && 'military_tribute' in s.capstone, 'capstone reads present');
  eq(s.capstoneDelivered, null, 'capstone not delivered staged');

  // Deliver capstone record: full seat prices.
  pg.ladderCapstone = 'military_tribute';
  ({ s } = purity('full staged'));
  eq(s.capstoneDelivered, 'military_tribute', 'capstone delivered read');
  eq(s.seat.priced, 'full', 'replica prices full');
  eq(s.seat.priced, Game.tableSeat().seat, 'replica seat == tableSeat (full)');

  console.log('test-standscale-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
