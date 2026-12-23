// test-sim-seekflip-a.js — proof for capped-stack
// flip (arm sim-seekflip-a, pooled GO, flipped
// in-arm): driver flags (control all absent,
// treatment all four =1, equiv all =0), gate stamp
// + once-per-launch voice, decayed leg/pick weight
// nothing, default-on (absent + browser) == flags-on
// and all-=0 == old shipped defaults, analyzer bars
// incl. heavy-contact-lost verbatim.
// Fixtures: geared+armored trio on sign ground
// (encounter gear/party a wave-4 trio carries).
// Usage: node scripts/test-sim-seekdecay-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'seekflip-analyze-20261213'));
const DR = require(path.join(__dirname, 'seekflip-driver-20261213'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const WP = fs.readFileSync(path.join(__dirname, '..', 'src', 'js',
  'win-plan.js'), 'utf8');
// MERGE NOTE (2026-12-23): in the merged game this stack is unreachable in
// ordinary play until the VETASK rebind lands (agent/w13-vetask): VETASK's
// trigger read the retired standingDeferral(5) (exam calendar, 1ade0a9617),
// so no trio is stamped with a seekSign, and expedition meetings come from
// the ground (70ed63687c), so the weighted pick below runs only when called
// directly. These checks prove the functions, not that play reaches them.
// applyMutants: scripts/mutants.json mutants reach this vm load too.
const VA = require('./sim-harness').applyMutants('src/js/villager-agency.js',
  fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8'));
const STACK = { VETASK: '1', SEEKCONTACT: '1', SIGNWEIGHT: '1' };
const ON = Object.assign({}, STACK, { SEEKDECAY: '1' });
const stats = G => G.state.village.winPlanStats;

// --- win-plan gate fixture (seekcontact shape) ---
function gateFixture() {
  const says = [];
  const nodes = { cand: { nx: 4, ny: 4 }, vet: { nx: 4, ny: 4 },
    third: { nx: 4, ny: 4 }, fourth: { nx: 7, ny: 1 } };
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'beast4', wave: 4 }, { id: 'beast4b', wave: 4 }],
      items: [{ id: 'sword', weapon: true }] },
    state: { scholar: { day: 60, prog: { deeds: { wavesFaced: {} } } },
      villageSlain: { beast4: 1 }, villageLastSeenDay: {},
      waveKillLog: [{ by: 'vet', w: 4 }],
      village: { roster: ['cand', 'vet', 'third', 'fourth'],
        trust: { cand: 50, vet: 50, third: 50, fourth: 50 },
        away: {}, sick: {}, health: {},
        agency: { know: {}, exped: {} },
        winPlan: { cand: { stage: 'party', target: null, node: null,
          party: [], sinceDay: 0, holdSinceDay: -1 } },
        winPlanStats: {} } },
    npcNode: id => nodes[id] || null,
    npcRangeProfile: () => 'wanderer', npcMaxDist: () => 3,
    getPerson: id => ({ id, dead: false, armorP: 15,
      items: [{ itemId: 'sword' }] }),
    npcName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo',
      fourth: 'June' })[id],
    displayName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo',
      fourth: 'June' })[id] || id,
    monsterNoun: id => ({ beast4: 'Congregation' })[id] || id,
    villageKnowsTrick: id => id === 'beast4',
    villagerFightAllies: () => ['vet', 'third'],
    say: line => says.push(line),
    agencyState: () => Game.state.village.agency,
    tableActive: () => false, tableSeat: () => null,
    villagerGearUp: () => {}, pantryDaysEstimate: () => 10,
    startExpedition: (vid, hx, hy, ann, opts) => {
      Game.state.village.agency.exped[vid] =
        { tx: opts.tx, ty: opts.ty, duration: opts.duration };
    },
    standingDeferral: () => ({ deferred: true }),
    waveUnlockReady: () => ({ short: ['veterans'], veterans: 1,
      demand: { veterans: 2 } }),
  };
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
function launched(env) {
  const f = gateFixture();
  loadWP(f.Game, env);
  f.Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
  f.Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(f.Game.state.village.agency.exped.cand.seekSign,
    'directed launch stamped seekSign');
  return f;
}

// --- villager-agency fixture (signflip shape) ---
function agencyFixture(over) {
  const o = over || {};
  const says = [], gatePicks = [], draws = { n: 0 };
  const nodes = { cand: { nx: 7, ny: 1 }, vet: { nx: 7, ny: 1 },
    third: { nx: 7, ny: 1 }, fourth: { nx: 4, ny: 4 } };
  const sign = { mid: 'beast4', x: 7, y: 1, day: 55,
    source: 'fourth', holder: 'cand' };
  if (o.decayed) sign.seekDecayContacts = 1;
  const exped = {};
  for (const id of ['cand', 'vet', 'third'])
    exped[id] = { tx: 7, ty: 1, duration: 20, legs: 0,
      encounters: [], seekSign: Object.assign({}, sign) };
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'w1a', wave: 1 }, { id: 'beast4', wave: 4 },
      { id: 'beast4b', wave: 4 }] },
    state: { scholar: { day: 60 },
      village: { roster: ['cand', 'vet', 'third', 'fourth'],
        health: { cand: 100, vet: 100, third: 100 },
        agency: { exped }, winPlanStats: {} } },
    npcNode: id => nodes[id] || null,
    npcSetNode: (id, nx, ny) => { nodes[id] = { nx, ny }; },
    displayName: id => ({ cand: 'Mara', fourth: 'June' })[id] || id,
    getPerson: id => ({ id, dead: false, armorP: 15,
      items: [{ itemId: 'sword' }] }),
    monsterWavePool: () => Game.data.monsters,
    villageKnowsTrick: id => id === 'beast4b',
    villagerFightAllies: () => ['vet', 'third'],
    winPlanFightGate: (vid, m) => { gatePicks.push(m.id);
      return { avoid: true, reason: 'fixture' }; },
    winPlanNoteSighting: () => {},
    say: line => says.push(line),
  };
  return { Game, says, gatePicks, draws };
}
function runAgency(over, env) {
  const f = agencyFixture(over);
  const math = Object.create(Math);
  const q = ((over || {}).queue || [0.1, 0.1]).slice();
  math.random = () => { f.draws.n++; return q.length ? q.shift() : 0.99; };
  const sandbox = { Scattering: { Game: f.Game }, console, Math: math };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(VA, sandbox);
  return f;
}

ok('driver flags: control all absent, treatment all =1, equiv all =0', () => {
  const FOUR = ['SEEKCONTACT', 'VETASK', 'SIGNWEIGHT', 'SEEKDECAY'];
  DR.setFlags('control');
  for (const k of FOUR) assert.strictEqual(process.env[k], undefined, k);
  for (const k of ['CAPSPEND','FRAGILEFLOOR','CHARTERCOURT','TRADEPEER'])
    assert.strictEqual(process.env[k], '0', k);
  assert.strictEqual(process.env.CAPVOICE, undefined);
  DR.setFlags('treatment');
  for (const k of FOUR) assert.strictEqual(process.env[k], '1', k);
  DR.setFlags('equiv');
  for (const k of FOUR) assert.strictEqual(process.env[k], '0', k);
  DR.setFlags('control');
});

ok('gate: first SEEK contact stamps trio, voices once per launch (flags-on == absent == browser)', () => {
  for (const env of [{}, null]) {
    const f = launched(env);
    const seek = f.Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
    assert.ok(seek && seek.seek, JSON.stringify(env));
    assert.strictEqual(stats(f.Game).seekDecayStamps, 1, JSON.stringify(env));
    assert.strictEqual(stats(f.Game).seekDecayVoices, 1, JSON.stringify(env));
    assert.ok(f.says.some(l => /court it again/.test(l)), JSON.stringify(env));
  }
  const { Game, says } = launched(ON);
  const seek = Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
  assert.ok(seek && seek.seek);
  assert.strictEqual(stats(Game).vetaskContacts, 1);
  assert.strictEqual(stats(Game).seekDecayStamps, 1);
  assert.strictEqual(stats(Game).seekDecayVoices, 1);
  for (const id of ['cand', 'vet', 'third'])
    assert.strictEqual(
      Game.state.village.agency.exped[id].seekSign.seekDecayContacts, 1, id);
  assert.ok(says.some(l => /Mara/.test(l) &&
    /One meeting on this sign is the errand/.test(l) &&
    /don't court it again this walk/.test(l)), says.join(' | '));
  // second contact same launch: stamp counts, voice does not repeat
  Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
  assert.strictEqual(stats(Game).seekDecayStamps, 2);
  assert.strictEqual(stats(Game).seekDecayVoices, 1);
  assert.strictEqual(
    Game.state.village.agency.exped.cand.seekSign.seekDecayContacts, 2);
});

ok('gate opt-out/layering: any =0 exact old stack, no stamp/stat/voice', () => {
  for (const env of [{ VETASK: '0', SEEKCONTACT: '0',
        SIGNWEIGHT: '0', SEEKDECAY: '0' },
      { SEEKDECAY: '0' }, { SIGNWEIGHT: '0' },
      { SEEKCONTACT: '0' }, { VETASK: '0' },
      Object.assign({}, STACK, { SEEKDECAY: '0' })]) {
    const f = gateFixture();
    loadWP(f.Game, env);
    // seed a directed expedition by hand where launch needs stack
    f.Game.state.village.agency.exped = {
      cand: { seekSign: { mid: 'beast4', x: 7, y: 1, day: 55, holder: 'cand' } },
      vet: { seekSign: { mid: 'beast4', x: 7, y: 1, day: 55, holder: 'cand' } },
      third: { seekSign: { mid: 'beast4', x: 7, y: 1, day: 55, holder: 'cand' } } };
    f.Game.state.village.winPlan.cand = { stage: 'hunt', target: 'beast4',
      node: null, party: ['vet', 'third'], needWave: 4, vetask: true };
    const seek = f.Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
    assert.ok(seek && seek.seek, JSON.stringify(env));
    for (const k of ['seekDecayStamps', 'seekDecayVoices',
        'seekDecayUnstampedContacts'])
      assert.ok(!stats(f.Game)[k], k + ' ' + JSON.stringify(env));
    assert.ok(!f.Game.state.village.agency.exped.cand.seekSign.seekDecayContacts);
    assert.ok(!f.says.some(l => /court it again/.test(l)));
  }
});

ok('decayed pick: weight zero, uniform pick, no extra draw, counted', () => {
  const f = runAgency({ decayed: true, queue: [0.1] }, ON);
  f.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(f.gatePicks, ['w1a']); // uniform, not beast4b
  assert.strictEqual(f.draws.n, 1); // uniform draw only
  assert.strictEqual(stats(f.Game).seekDecayPicksSkipped, 1);
  assert.ok(!stats(f.Game).signWeightPicks);
  assert.strictEqual(f.says.length, 0);
});

ok('pre-contact pick unchanged: weighted trick-known kin still fires', () => {
  const f = runAgency({ queue: [0.1, 0.1] }, ON);
  f.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(f.gatePicks, ['beast4b']);
  assert.strictEqual(stats(f.Game).signWeightPicks, 1);
  assert.ok(!stats(f.Game).seekDecayPicksSkipped);
});

ok('leg outcome comes from the ground (70ed63687c): SEEKDECAY changes no leg, counts nothing', () => {
  // Steve 2026-12-17 ("ver few things in this should be 'dice3 driven"):
  // a monster is met only when one on this ground hears the walkers
  // (expeditionMonsterHere); the per-leg monster coin is gone, so the
  // sign-ground boost and its decay have nothing to move. Same roll, same
  // outcome, under every flag; one draw per leg; no leg counters.
  const envs = [ON, null, { SEEKDECAY: '0' }, { SIGNWEIGHT: '0' }];
  const band = r => r < 0.14 ? 'cache' : r < 0.36 ? 'sign' : r < 0.43 ? 'stranger' : 'tier';
  for (const env of envs) for (const over of [{}, { decayed: true }]) for (const r of [0.05, 0.20, 0.31, 0.40, 0.50, 0.54])
    for (const heard of [false, true]) {
      const f = runAgency(Object.assign({}, over, { queue: [r] }), env);
      const seen = [];
      f.Game.expeditionMonsterHere = () => heard ? { id: 'beast4', tx: 7, ty: 1 } : null;
      f.Game.expeditionMonster = (vid, d, h, world) => seen.push(world ? 'monster' : 'coin-monster');
      f.Game.expeditionCache = () => seen.push('cache');
      f.Game.expeditionSign = () => seen.push('sign');
      f.Game.expeditionStranger = () => seen.push('stranger');
      f.Game.agencyTierCheck = () => seen.push('tier');
      f.Game.expeditionLeg('cand', 4, 4, false); // dist 6, on the sign node
      const tag = JSON.stringify({ env, over, r, heard });
      assert.deepStrictEqual(seen, [heard ? 'monster' : band(r)], tag);
      assert.strictEqual(f.draws.n, 1, tag);
      const st = stats(f.Game) || {};
      assert.ok(!('signWeightLegBoosts' in st) && !('seekDecayLegsSkipped' in st), tag + ' ' + JSON.stringify(st));
    }
});

ok('agency flip: absent/browser decayed pick capped; =0 exact old weight', () => {
  for (const env of [{}, null]) {
    const f = runAgency({ decayed: true, queue: [0.1] }, env);
    f.Game.expeditionMonster('cand', 6, false);
    assert.deepStrictEqual(f.gatePicks, ['w1a'], JSON.stringify(env));
    assert.strictEqual(stats(f.Game).seekDecayPicksSkipped, 1,
      JSON.stringify(env));
  }
  // SEEKDECAY=0: cap off, sign weight still fires (old stack)
  const capOff = runAgency({ decayed: true, queue: [0.1, 0.1] },
    { SEEKDECAY: '0' });
  capOff.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(capOff.gatePicks, ['beast4b']);
  assert.ok(!stats(capOff.Game).seekDecayPicksSkipped);
  // all-=0: old shipped defaults, uniform pick, no stack stats
  const off = runAgency({ decayed: true, queue: [0.1] },
    { VETASK: '0', SEEKCONTACT: '0', SIGNWEIGHT: '0', SEEKDECAY: '0' });
  off.Game.expeditionMonster('cand', 6, false);
  assert.deepStrictEqual(off.gatePicks, ['w1a']);
  assert.ok(!stats(off.Game).seekDecayPicksSkipped);
  assert.ok(!stats(off.Game).signWeightPicks);
});

ok('analyzer bars bite: wall+people primary/mechanism/cost/pilot/gate', () => {
  const mk = (leg, i, over) => Object.assign({ seed: 990101 + i, leg,
    gameDays: 90, censusDays: 90, expectedDays: 90, sitDay: 90,
    endDay: 90, sat: true, won: true, lost: false, national: true,
    fullEver: false, wave4: true, wave5: true, facedEver: 1,
    starvation: 0, personDeaths: 4, monsterDeaths: 70,
    peopleCauses: {}, errors: 0, maxLivingVets: 1, vets2ever: false,
    killersAll: 1, livingAtSit: 1, defer5Days: 10,
    gate: { cls: 'A-unlocked', usableRows: 90, shortfall: -50,
      rawMax: 300, cappedMax: 300, rd5ShortDays: {}, capBindDays: 0,
      defer5Days: 10, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
    flags: { seekdecay: leg === 'treatment' ? '1' : null,
      signweight: leg === 'treatment' ? '1' : null,
      seekcontact: leg === 'treatment' ? '1' : null,
      vetask: leg === 'treatment' ? '1' : null,
      vetpair: null, soleshort: '0', w5seek: null, deedparty: null,
      meetsupply: null, signscholar: null, firstcontact: null,
      holderbypass: null, askvoice: null, initstamp: null,
      capvoice: null, capvoicetruth: null, capspend: '0',
      fragilefloor: '0', chartercourt: '0', tradepeer: '0',
      signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
      fragilesweep: '0', windowrestraint: '0', vetseek: '0',
      vettrick: '0', vetreengage: '0' },
    va: leg === 'treatment'
      ? { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
          contacts: 1, standdowns: 0, gateW4: 2, gateTrick: 1,
          gateAvoid: 0, gateOther: 0 }
      : { asks: 0, voices: 0, launches: 0, trios: 0, blocks: 0,
          contacts: 0, standdowns: 0, gateW4: 0, gateTrick: 0,
          gateAvoid: 0, gateOther: 0 },
    seek: leg === 'treatment'
      ? { signsNoted: 5, directed: 1, blind: 0, armorBlocks: 0, voices: 1 }
      : { signsNoted: 0, directed: 0, blind: 0, armorBlocks: 0, voices: 0 },
    sw: leg === 'treatment'
      ? { legBoosts: 5, picks: 2, signSpecies: 2, trickKnown: 1, voices: 1 }
      : { legBoosts: 0, picks: 0, signSpecies: 0, trickKnown: 0, voices: 0 },
    sd: leg === 'treatment'
      ? { stamps: 1, voices: 1, legsSkipped: 3, picksSkipped: 2, unstamped: 0 }
      : { stamps: 0, voices: 0, legsSkipped: 0, picksSkipped: 0, unstamped: 0 },
  }, over || {});
  const c = Array.from({ length: 16 }, (_, i) => mk('control', i));
  const tWin = Array.from({ length: 16 }, (_, i) => mk('treatment', i));
  assert.strictEqual(AN.judge(c, tWin, 16).verdict, 'GO');
  // wall regression beyond -1 kills even with conversion
  const tWall = tWin.map((r, i) => i < 2
    ? Object.assign({}, r, { won: false, sat: false }) : r);
  assert.strictEqual(AN.judge(c, tWall, 16).primary, false);
  // people breach kills primary+guardrails (wall+people primary)
  const tPeople = tWin.map(r => Object.assign({}, r, { personDeaths: 6 }));
  const pp = AN.judge(c, tPeople, 16);
  assert.strictEqual(pp.primary, false);
  assert.strictEqual(pp.guardrails, false);
  assert.strictEqual(pp.verdict, 'NO-GO');
  // heavy-contact-lost verbatim: contacts>=4 + lost + control not lost
  const tHeavy = tWin.map((r, i) => i === 0
    ? Object.assign({}, r, { lost: true, won: false, sat: false,
        va: Object.assign({}, r.va, { contacts: 8 }) }) : r);
  const heavy = AN.judge(c, tHeavy, 16);
  assert.strictEqual(heavy.verdict, 'NO-GO');
  assert.strictEqual(heavy.conversionCost, false);
  assert.deepStrictEqual(heavy.heavyLost, [990101]);
  assert.strictEqual(AN.judge(c.slice(0, 8), tHeavy.slice(0, 8), 8).pilotKill, true);
  // control stack activity invalidates gate
  const cDirty = c.map((r, i) => i === 0
    ? Object.assign({}, r, { sw: Object.assign({}, r.sw, { picks: 1 }) })
    : r);
  assert.strictEqual(AN.judge(cDirty, tWin, 16).gate, false);
  // thin supply / cap never fired: mechanism false
  const tThin = Array.from({ length: 16 }, (_, i) =>
    i < 2 ? mk('treatment', i) : mk('treatment', i, {
      va: { asks: 0, voices: 0, launches: 0, trios: 0, blocks: 0,
        contacts: 0, standdowns: 0, gateW4: 0, gateTrick: 0,
        gateAvoid: 0, gateOther: 0 },
      seek: { signsNoted: 0, directed: 0, blind: 0, armorBlocks: 0, voices: 0 },
      sw: { legBoosts: 0, picks: 0, signSpecies: 0, trickKnown: 0, voices: 0 },
      sd: { stamps: 0, voices: 0, legsSkipped: 0, picksSkipped: 0, unstamped: 0 } }));
  assert.strictEqual(AN.judge(c, tThin, 16).mechanism, false);
});
console.log(pass + '/' + pass + ' seekflip proof green');
