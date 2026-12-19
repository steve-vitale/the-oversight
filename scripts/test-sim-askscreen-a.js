// test-sim-askscreen-a.js — proof for ASKSWEEP+ASKGATE
// flip (arm sim-askscreen-a): gated stack semantics,
// wait-a-week persistence
// + first-blood/one-away value, gating BOTH sweep
// seat and lesser-hunt veto removal; gatealone/off
// exactness; stamp clear; perception actor set;
// analyzer bars incl. heavy-contact-lost verbatim
// (broken controls). Fixture: geared+armored trio
// at Haven (encounter gear/party a wave-4 trio
// carries), cloned from test-sim-launchsupply-a.js.
// Usage: node scripts/test-sim-askscreen-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'askscreen-analyze-20261218'));
const DR = require(path.join(__dirname, 'askscreen-driver-20261218'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const WP = fs.readFileSync(path.join(__dirname, '..', 'src', 'js',
  'win-plan.js'), 'utf8');

function fixture(opts) {
  opts = opts || {};
  const says = [];
  const nodes = { cand: opts.candNode || { nx: 4, ny: 4 },
    vet: { nx: 4, ny: 4 }, third: { nx: 4, ny: 4 },
    fourth: { nx: 4, ny: 4 } };
  const vets = opts.veterans != null ? opts.veterans : 1;
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'beast4', wave: 4 }],
      items: [{ id: 'sword', weapon: true }] },
    state: { scholar: { day: opts.day != null ? opts.day : 60,
        prog: { deeds: { wavesFaced: {} } } },
      villageSlain: { beast4: 1 }, villageLastSeenDay: {},
      waveKillLog: vets ? [{ by: 'vet', w: 4 }] : [],
      village: { roster: ['cand', 'vet', 'third', 'fourth'],
        trust: { cand: 50, vet: 50, third: 50, fourth: 50 },
        away: {}, sick: {}, health: {},
        agency: { know: {}, exped: {} },
        winPlan: { cand: { stage: opts.stage || 'hunt', target: null,
          node: null,
          needWave: opts.needWave != null ? opts.needWave : null,
          party: [], sinceDay: 0, holdSinceDay: -1 } },
        winPlanStats: {} } },
    npcNode: id => nodes[id] || null,
    npcRangeProfile: () => 'wanderer', npcMaxDist: () => 3,
    getPerson: id => ({ id, dead: false, armorP: 15,
      items: [{ itemId: 'sword' }] }),
    npcName: id => id, displayName: id => id,
    monsterNoun: id => id,
    villageKnowsTrick: () => true,
    villagerFightAllies: () => ['vet', 'third'],
    say: line => says.push(line),
    agencyState: () => Game.state.village.agency,
    tableActive: () => false, tableSeat: () => null,
    villagerGearUp: () => {}, pantryDaysEstimate: () => 10,
    startExpedition: (vid, hx, hy, ann, o) => {
      Game.state.village.agency.exped[vid] =
        { tx: o.tx, ty: o.ty, duration: o.duration };
    },
    standingDeferral: () => opts.deferral ||
      ({ deferred: true, capped: 220, threshold: 200 }),
    waveUnlockReady: () => ({ short: ['veterans'], veterans: vets,
      demand: { veterans: 2 } }),
  };
  if (opts.bindSince != null)
    Game.state.village.askgateBindSinceDay = opts.bindSince;
  if (opts.lastLaunch != null)
    Game.state.village.vetaskLastLaunchDay = opts.lastLaunch;
  Game.isNight = () => !!opts.night;
  return { Game, says };
}
function loadWP(Game, env) {
  const sandbox = { Scattering: { Game,
    equipment: { armorOf: p => p.armorP || 0,
      weaponBonusOf: () => 5 } }, console, Math };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(WP, sandbox);
  return Game;
}
function sweep(env, opts) {
  const { Game, says } = fixture(opts);
  loadWP(Game, env);
  Game.winPlanBondsTick(4, 4);
  return { Game, says,
    stats: Object.assign({}, Game.state.village.winPlanStats),
    exped: Object.keys(Game.state.village.agency.exped).sort(),
    census: Game.state.village.launchCensus || null,
    village: Game.state.village };
}
const GATE = { ASKSWEEP: '1', ASKGATE: '1', LAUNCHCENSUS: '1' };

ok('driver flags: control/treatment/equiv/gatealone/unset/optout exact', () => {
  DR.setFlags('control');
  assert.strictEqual(process.env.ASKSWEEP, '0');
  assert.strictEqual(process.env.ASKGATE, '0');
  assert.strictEqual(process.env.LAUNCHCENSUS, '1');
  DR.setFlags('treatment');
  assert.strictEqual(process.env.ASKSWEEP, '1');
  assert.strictEqual(process.env.ASKGATE, '1');
  DR.setFlags('gatealone');
  assert.strictEqual(process.env.ASKSWEEP, '0');
  assert.strictEqual(process.env.ASKGATE, '1');
  DR.setFlags('equiv');
  assert.strictEqual(process.env.LAUNCHCENSUS, '0');
  DR.setFlags('unset');
  assert.strictEqual(process.env.ASKSWEEP, undefined);
  assert.strictEqual(process.env.ASKGATE, undefined);
  assert.strictEqual(process.env.LAUNCHCENSUS, '1');
  DR.setFlags('optout');
  assert.strictEqual(process.env.ASKSWEEP, '0');
  assert.strictEqual(process.env.ASKGATE, '0');
  for (const k of ['VETASK', 'SEEKCONTACT', 'SIGNWEIGHT', 'SEEKDECAY'])
    assert.strictEqual(process.env[k], undefined, k);
  for (const leg of ['control', 'treatment', 'equiv', 'gatealone']) {
    DR.setFlags(leg);
    for (const k of ['CAPSPEND', 'CAPRESERVE', 'CAPDAMP'])
      assert.strictEqual(process.env[k], '0', leg + ' ' + k + ' pinned =0');
  }
});
ok('gate closed: young binding stamps, sweep blocked + noted', () => {
  const r = sweep(GATE);
  assert.ok(!r.stats.vetaskLaunches);
  assert.strictEqual(r.stats.askGateSweepBlockedDays, 1);
  assert.strictEqual(r.village.askgateBindSinceDay, 60);
  assert.ok(r.census.log.some(n => n.code === 'askgate-closed'));
});
ok('gate open: aged binding vets=1 launches via sweep', () => {
  const r = sweep(GATE, { bindSince: 50 });
  assert.strictEqual(r.stats.vetaskLaunches, 1);
  assert.strictEqual(r.stats.askSweepLaunches, 1);
  assert.strictEqual(r.stats.askGateSweepOpenDays, 1);
});
ok('wait boundary: 7 days open, 6 days closed (broken control)', () => {
  assert.strictEqual(sweep(GATE, { bindSince: 53 }).stats.vetaskLaunches, 1);
  assert.ok(!sweep(GATE, { bindSince: 54 }).stats.vetaskLaunches);
});
ok('gate open: aged vets=0 first-blood launches', () => {
  const r = sweep(GATE, { bindSince: 50, veterans: 0 });
  assert.strictEqual(r.stats.vetaskLaunches, 1);
});
ok('broken control: aged vets=0 repeat (lastLaunch set) closed', () => {
  const r = sweep(GATE, { bindSince: 50, veterans: 0, lastLaunch: 55 });
  assert.ok(!r.stats.vetaskLaunches);
  assert.strictEqual(r.stats.askGateSweepBlockedDays, 1);
});
ok('gatealone exact: ASKGATE without ASKSWEEP = shipped, no stamp', () => {
  const alone = sweep({ ASKGATE: '1', ASKSWEEP: '0', LAUNCHCENSUS: '1' });
  const off = sweep({ ASKGATE: '0', ASKSWEEP: '0', LAUNCHCENSUS: '1' });
  assert.ok(!alone.stats.vetaskLaunches);
  assert.strictEqual(alone.village.askgateBindSinceDay, undefined);
  assert.deepStrictEqual(alone.stats, off.stats);
  assert.deepStrictEqual(alone.says, off.says);
  assert.deepStrictEqual(alone.exped, off.exped);
});
ok('ASKGATE off: ASKSWEEP exact old, no gate stamp/stats', () => {
  const r = sweep({ ASKSWEEP: '1', LAUNCHCENSUS: '1' });
  assert.strictEqual(r.stats.vetaskLaunches, 1);
  assert.strictEqual(r.village.askgateBindSinceDay, undefined);
  assert.ok(!r.stats.askGateSweepOpenDays);
  assert.ok(!r.stats.askGateSweepBlockedDays);
});
ok('stamp clears when binding lapses (window restarts)', () => {
  const r = sweep(GATE, { bindSince: 50,
    deferral: { deferred: false, capped: 150, threshold: 200 } });
  assert.ok(!r.stats.vetaskLaunches);
  assert.strictEqual(r.village.askgateBindSinceDay, null);
});
ok('lesser-hunt veto restored when gate closed (HavenTick)', () => {
  const { Game } = fixture({});
  loadWP(Game, GATE);
  Game.winPlanHavenTick('cand', 4, 4);
  const st = Game.state.village.winPlanStats;
  assert.ok(!st.vetaskLaunches);
  assert.ok(Game.state.village.launchCensus.log.some(
    n => n.code === 'askgate-closed'));
});
ok('lesser-hunt veto lifted when gate open (HavenTick)', () => {
  const { Game } = fixture({ bindSince: 50 });
  loadWP(Game, GATE);
  Game.winPlanHavenTick('cand', 4, 4);
  assert.strictEqual(Game.state.village.winPlanStats.vetaskLaunches, 1);
});
ok('perception: plan-holder away from Haven never sweeps', () => {
  const r = sweep(GATE, { bindSince: 50, candNode: { nx: 0, ny: 0 } });
  assert.ok(!r.stats.vetaskLaunches);
  assert.ok(!r.stats.askSweepTries);
});
ok('analyzer: identityCheck strips leg/flags/anchor (+census)', () => {
  const a = { leg: 'control', flags: { x: 1 }, anchorCommit: 'a',
    launchCensus: { calls: 1 }, won: true };
  const b = { leg: 'equiv', flags: { x: 2 }, anchorCommit: 'b',
    launchCensus: null, won: true };
  assert.ok(AN.identityCheck(a, b, true));
  assert.ok(!AN.identityCheck(a, b, false));
  assert.ok(AN.RANK['askgate-closed'] < AN.RANK['heard-none']);
});
ok('analyzer bars: heavy-contact-lost + people NO-GO (broken)', () => {
  const row = (seed, over) => Object.assign({ seed, leg: 'control',
    errors: 0, residual: 0, won: false, national: false, fullEver: false,
    wave4: true, wave5: false, personDeaths: 4, lost: false,
    gameDays: 90, censusDays: 90, expectedDays: 90, initStamps: 0,
    sweeps: 0, deedpartyLaunches: 0, holderBypassTicks: 0,
    starvation: 0, monsterDeaths: 0, peopleCauses: {},
    gate: { cls: 'B1-readiness-held', usableRows: 10, rd5ShortDays: {},
      rawMax: 0, cappedMax: 0, atMax: null, shortfall: null,
      capBindDays: 0, defer5Days: 3 },
    sat: 0, neverLaunch: true, launchClass: 'binding-blocked',
    bindingDawns: 3, blockedDawns: [], blockedHist: {},
    dominantGate: 'armor-block', defer5Days: 3, vets2ever: false,
    va: { asks: 1, voices: 1, launches: 0, trios: 0, blocks: 3,
      contacts: 0, standdowns: 0 },
    seek: { directed: 0, blind: 0, armorBlocks: 3 },
    gateStats: { sweepTries: 0, sweepLaunches: 0,
      gateOpenDays: 0, gateBlockedDays: 0 },
    flags: { launchcensus: '1', asksweep: '0', askgate: '0',
      vetask: null, seekcontact: null, signweight: null,
      seekdecay: null, capvoice: null, capvoicetruth: null,
      capspend: '0', capreserve: '0', capdamp: '0', fragilefloor: '0', chartercourt: '0',
      tradepeer: '0', vetpair: null, soleshort: '0', w5seek: null,
      deedparty: null, meetsupply: null, signscholar: null,
      firstcontact: null, holderbypass: null, askvoice: null,
      initstamp: null, signlaunch: '0', compwide: '0',
      holdersucc: '0', rangerstamp: '0', fragilesweep: '0',
      windowrestraint: '0', vetseek: '0', vettrick: '0',
      vetreengage: '0' } }, over || {});
  const c = [row(1), row(2)];
  const t = [row(1, { leg: 'treatment', lost: true, personDeaths: 9,
      neverLaunch: false, launchClass: 'launched',
      va: { asks: 1, voices: 1, launches: 3, trios: 3, blocks: 0,
        contacts: 5, standdowns: 0 } }),
    row(2, { leg: 'treatment', neverLaunch: false,
      launchClass: 'launched',
      va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
        contacts: 1, standdowns: 0 } })];
  t.forEach(r => { r.flags = Object.assign({}, r.flags,
    { asksweep: '1', askgate: '1' }); });
  const j = AN.judgeLever(c, t, 'pilot');
  assert.strictEqual(j.bars.heavyContactLost, false);
  assert.strictEqual(j.bars.people, false);
  assert.strictEqual(j.bars.lost, true); // screened bar lost <= control+1
  assert.strictEqual(j.verdict, 'NO-GO');
  assert.deepStrictEqual(j.heavyLost, [1]);
  assert.strictEqual(j.peoplePerLaunchGained, 1.25);
});
ok('flip semantics: unset+browser match shipped state, =0 opt-out exact', () => {
  const flipped = /process\.env\.ASKSWEEP === '0'/.test(WP);
  const aged = { bindSince: 50 };
  const treat = sweep(GATE, aged);
  assert.strictEqual(treat.stats.vetaskLaunches, 1);
  const unset = sweep({ LAUNCHCENSUS: '1' }, aged);
  const browser = sweep(null, aged);
  const optout = sweep({ ASKSWEEP: '0', ASKGATE: '0', LAUNCHCENSUS: '1' }, aged);
  assert.ok(!optout.stats.vetaskLaunches, 'opt-out never sweep-launches');
  assert.strictEqual(optout.village.askgateBindSinceDay, 50, 'preset stamp untouched');
  assert.ok(!optout.stats.askGateSweepOpenDays && !optout.stats.askGateSweepBlockedDays);
  if (flipped) {
    assert.strictEqual(unset.stats.vetaskLaunches, 1, 'unset == treatment post-flip');
    assert.deepStrictEqual(unset.stats, treat.stats);
    assert.strictEqual(browser.stats.vetaskLaunches, 1, 'browser ON post-flip');
    // gate still binds by default: young binding blocked unset
    const young = sweep({ LAUNCHCENSUS: '1' });
    assert.ok(!young.stats.vetaskLaunches);
    assert.strictEqual(young.stats.askGateSweepBlockedDays, 1);
    // ASKGATE=0 alone = ungated sweep (documented)
    const ungated = sweep({ ASKGATE: '0', LAUNCHCENSUS: '1' });
    assert.strictEqual(ungated.stats.vetaskLaunches, 1);
  } else {
    assert.ok(!unset.stats.vetaskLaunches, 'unset == shipped pre-flip');
    assert.ok(!browser.stats.vetaskLaunches, 'browser shipped pre-flip');
    assert.strictEqual(unset.village.askgateBindSinceDay, 50, 'preset stamp untouched');
  }
});
ok('analyzer bars: sat slack-1 judged (broken control)', () => {
  const row = (seed, over) => Object.assign({ seed, leg: 'control',
    errors: 0, residual: 0, won: true, national: true, fullEver: true,
    wave4: true, wave5: true, personDeaths: 4, lost: false,
    gameDays: 90, censusDays: 90, expectedDays: 90, initStamps: 0,
    sweeps: 0, deedpartyLaunches: 0, holderBypassTicks: 0,
    starvation: 0, monsterDeaths: 0, peopleCauses: {},
    gate: { cls: 'x', usableRows: 10, rd5ShortDays: {}, rawMax: 0,
      cappedMax: 0, atMax: null, shortfall: null, capBindDays: 0,
      defer5Days: 3 },
    sat: 1, neverLaunch: false, launchClass: 'launched',
    bindingDawns: 3, blockedDawns: [], blockedHist: {},
    dominantGate: null, defer5Days: 3, vets2ever: true,
    va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
      contacts: 1, standdowns: 0 },
    seek: { directed: 1, blind: 0, armorBlocks: 0 },
    gateStats: { sweepTries: 1, sweepLaunches: 0,
      gateOpenDays: 1, gateBlockedDays: 0 },
    flags: { launchcensus: '1', asksweep: '0', askgate: '0',
      vetask: null, seekcontact: null, signweight: null,
      seekdecay: null, capvoice: null, capvoicetruth: null,
      capspend: '0', capreserve: '0', capdamp: '0', fragilefloor: '0', chartercourt: '0',
      tradepeer: '0', vetpair: null, soleshort: '0', w5seek: null,
      deedparty: null, meetsupply: null, signscholar: null,
      firstcontact: null, holderbypass: null, askvoice: null,
      initstamp: null, signlaunch: '0', compwide: '0',
      holdersucc: '0', rangerstamp: '0', fragilesweep: '0',
      windowrestraint: '0', vetseek: '0', vettrick: '0',
      vetreengage: '0' } }, over || {});
  const c = [row(1), row(2)];
  const t = [row(1, { leg: 'treatment', sat: 0 }), row(2, { leg: 'treatment', sat: 0 })];
  t.forEach(r => { r.flags = Object.assign({}, r.flags, { asksweep: '1', askgate: '1' }); });
  const j = AN.judgeLever(c, t, 'pilot');
  assert.strictEqual(j.bars.sat, false);
});

ok('selection: never+binding>=8+addressable selects; broken controls do not', () => {
  const mk = (days, code, launches) => ({
    seed: 1, leg: 'control', gameDays: 90, won: true,
    daily: days.map(day => ({ day, gate: { day,
      defer5: { deferred: true }, rd5: { short: ['veterans'] },
      w4KillersLiving: 0 } })),
    launchCensus: { calls: days.length, log: days.map(day =>
      ({ day, code })) },
    stats: { vetaskLaunches: launches || 0 }, says: [], deaths: [],
    sitAttempts: [], unlockBeats: [], instrumentErrors: [], flags: {} });
  const run8 = [40,41,42,43,44,45,46,47];
  assert.strictEqual(AN.classify(mk(run8, 'no-initiator')).selected, true);
  assert.strictEqual(AN.classify(mk(run8.slice(0,7), 'no-initiator')).selected,
    false, '7-dawn stretch: gate would not open');
  assert.strictEqual(AN.classify(mk([40,41,42,43,50,51,52,53],
    'no-initiator')).selected, false, 'broken stretch does not count');
  assert.strictEqual(AN.classify(mk(run8, 'heard-none')).selected, false,
    'heard-only block is truthful, not addressable');
  assert.strictEqual(AN.classify(mk(run8, 'pool-none')).selected, false,
    'pool-only block is truthful, not addressable');
  assert.strictEqual(AN.classify(mk(run8, 'no-initiator', 1)).selected,
    false, 'launched village not selected');
  const mixed = mk(run8, 'heard-none');
  mixed.launchCensus.log[3].code = 'stage-blocked';
  assert.strictEqual(AN.classify(mixed).selected, true,
    'one addressable dawn suffices');
});
console.log(pass + '/' + pass + ' askscreen proof green');
