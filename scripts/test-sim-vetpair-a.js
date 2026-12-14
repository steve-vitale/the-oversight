// test-sim-vetpair-a.js — proof for pair-hunt drive
// (arm sim-vetpair-a): gate only under deferral+short
// veterans, =0 identity/silence, browser-form OFF,
// voice truthfulness, perception-gated partner/candidate,
// analyzer bars. Usage: node scripts/test-sim-vetpair-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'vetpair-analyze-20261212'));
const DR = require(path.join(__dirname, 'vetpair-driver-20261212'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

const SRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
function fixture(over) {
  const o = over || {};
  const says = [];
  const nodes = { cand: { nx: 4, ny: 4 }, vet: { nx: 4, ny: 4 },
    third: { nx: 4, ny: 4 } };
  if (o.vetAway) nodes.vet = { nx: 0, ny: 0 };
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'beast4', wave: 4 }], items: [] },
    state: {
      scholar: { day: 60, prog: { deeds: { wavesFaced: {} } } },
      villageSlain: { beast4: 1 }, villageLastSeenDay: {},
      waveKillLog: o.noVet ? [] : [{ by: 'vet', w: 4 }],
      village: { roster: ['cand', 'vet', 'third'],
        trust: { cand: 50, vet: 50, third: 50 }, away: {}, sick: {},
        health: {}, agency: { know: {}, exped: {} },
        winPlan: { cand: { stage: 'party', target: null, node: null,
          party: [], sinceDay: 0, holdSinceDay: -1 } },
        winPlanStats: {} },
    },
    npcNode: id => nodes[id] || null,
    npcRangeProfile: () => 'wanderer',
    npcMaxDist: () => 3,
    getPerson: id => ({ id, dead: false, items: [] }),
    npcName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo' })[id],
    say: line => says.push(line),
    agencyState: () => Game.state.village.agency,
    tableActive: () => false,
    tableSeat: () => null,
    villagerGearUp: () => {},
    standingDeferral: () => ({ deferred: o.deferred !== false }),
    waveUnlockReady: () => ({ short: o.short === false ? [] :
      ['veterans'], veterans: o.noVet ? 0 : 1,
      demand: { veterans: 2 } }),
  };
  return { Game, says };
}
function load(Game, env) {
  const sandbox = { Scattering: { Game }, console };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  return Game;
}

ok('driver flags: stack unset both legs, pins =0, VETPAIR sole delta', () => {
  DR.setFlags('control');
  assert.strictEqual(process.env.VETPAIR, '0');
  for (const k of ['W5SEEK','DEEDPARTY','MEETSUPPLY','SIGNSCHOLAR',
    'FIRSTCONTACT','HOLDERBYPASS','ASKVOICE','INITSTAMP'])
    assert.strictEqual(process.env[k], undefined, k);
  for (const k of ['SIGNLAUNCH','COMPWIDE','HOLDERSUCC','RANGERSTAMP',
    'FRAGILESWEEP','WINDOWRESTRAINT','VETSEEK','VETTRICK','VETREENGAGE'])
    assert.strictEqual(process.env[k], '0', k);
  DR.setFlags('treatment');
  assert.strictEqual(process.env.VETPAIR, '1');
});
ok('VETPAIR=1: candidate plan names sensed veteran partner, truthful voice', () => {
  const { Game, says } = fixture();
  load(Game, { VETPAIR: '1' });
  Game.winPlanHavenTick('cand', 4, 4);
  const plan = Game.state.village.winPlan.cand;
  assert.strictEqual(plan.vetpair, true);
  assert.strictEqual(plan.vetpairPartner, 'vet');
  assert.strictEqual(plan.needWave, 4);
  assert.strictEqual(plan.target, 'beast4');
  assert.strictEqual(Game.state.village.winPlanStats.vetpairPlans, 1);
  assert.strictEqual(says.length, 1);
  assert.ok(/Mara/.test(says[0]) && /Easton/.test(says[0]), says[0]);
  assert.ok(/only one|One blooded|two alive/.test(says[0]), says[0]);
});
ok('VETPAIR=0 identity: no stamp, no voice, no stats', () => {
  const { Game, says } = fixture();
  load(Game, { VETPAIR: '0' });
  Game.winPlanHavenTick('cand', 4, 4);
  const plan = Game.state.village.winPlan.cand;
  assert.ok(!plan.vetpair && !plan.vetpairPartner);
  assert.strictEqual(says.length, 0);
  assert.ok(!Game.state.village.winPlanStats.vetpairPlans);
});
ok('browser-form (no process global): stays OFF', () => {
  const { Game, says } = fixture();
  load(Game, null);
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(!Game.state.village.winPlan.cand.vetpair);
  assert.strictEqual(says.length, 0);
});
ok('gate: no deferral or veterans not short = no plan', () => {
  for (const over of [{ deferred: false }, { short: false }]) {
    const { Game, says } = fixture(over);
    load(Game, { VETPAIR: '1' });
    Game.winPlanHavenTick('cand', 4, 4);
    assert.ok(!Game.state.village.winPlan.cand.vetpair);
    assert.strictEqual(says.length, 0);
  }
});
ok('perception: unsensed veteran is never named (no plan)', () => {
  const { Game, says } = fixture({ vetAway: true });
  load(Game, { VETPAIR: '1' });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(!Game.state.village.winPlan.cand.vetpair);
  assert.strictEqual(says.length, 0);
});
ok('candidate already blooded: veteran holder gets no pair plan', () => {
  const { Game } = fixture();
  Game.state.village.winPlan.vet = { stage: 'party', target: null,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  load(Game, { VETPAIR: '1' });
  Game.winPlanHavenTick('vet', 4, 4);
  assert.ok(!Game.state.village.winPlan.vet.vetpair);
});
ok('zero veterans: plan pairs candidate with sensed partner, count 0 truthful', () => {
  const { Game, says } = fixture({ noVet: true });
  load(Game, { VETPAIR: '1' });
  Game.winPlanHavenTick('cand', 4, 4);
  const plan = Game.state.village.winPlan.cand;
  assert.strictEqual(plan.vetpair, true);
  assert.ok(plan.vetpairPartner && plan.vetpairPartner !== 'cand');
  assert.strictEqual(says.length, 1);
  assert.ok(/Nobody living|none of the blood/.test(says[0]), says[0]);
});
ok('analyzer bars bite: primary/mechanism/people', () => {
  const mk = (leg, over) => Object.assign({ seed: 1, leg, gameDays: 90,
    censusDays: 90, expectedDays: 90, sitDay: 90, endDay: 90, sat: true,
    won: true, lost: false, national: true, fullEver: false, wave4: true,
    wave5: false, starvation: 0, personDeaths: 4, monsterDeaths: 70,
    peopleCauses: {}, errors: 0, maxLivingVets: 1, vets2ever: false,
    killersAll: 1, livingAtSit: 1, defer5Days: 10,
    gate: { cls: 'B1-readiness-held', usableRows: 90, shortfall: -50,
      rawMax: 300, cappedMax: 300, rd5ShortDays: {}, capBindDays: 0,
      defer5Days: 10, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
    flags: { vetpair: leg === 'treatment' ? '1' : '0', w5seek: null,
      deedparty: null, meetsupply: null, signscholar: null,
      firstcontact: null, holderbypass: null, askvoice: null,
      initstamp: null, signlaunch: '0', compwide: '0', holdersucc: '0',
      rangerstamp: '0', fragilesweep: '0', windowrestraint: '0',
      vetseek: '0', vettrick: '0', vetreengage: '0' },
    vp: { plans: 0, voices: 0, launches: 0, fallbacks: 0, contacts: 0,
      standdowns: 0 } }, over || {});
  const c = Array.from({ length: 16 }, () => mk('control'));
  const tWin = Array.from({ length: 16 }, (_, i) => mk('treatment', {
    wave5: i < 2, vets2ever: i < 2, maxLivingVets: i < 2 ? 2 : 1,
    livingAtSit: i < 2 ? 2 : 1,
    vp: { plans: 1, voices: 1, launches: 1, fallbacks: 0, contacts: 0,
      standdowns: 0 } }));
  assert.strictEqual(AN.judge(c, tWin, 16).verdict, 'GO');
  const tFlat = Array.from({ length: 16 }, () => mk('treatment', {
    vp: { plans: 1, voices: 1, launches: 1, fallbacks: 0, contacts: 0,
      standdowns: 0 } }));
  const flat = AN.judge(c, tFlat, 16);
  assert.strictEqual(flat.verdict, 'NO-GO');
  assert.strictEqual(flat.primary, false);
  assert.strictEqual(flat.pilotKill, false);
  const tAbsent = Array.from({ length: 8 }, () => mk('treatment'));
  assert.strictEqual(AN.judge(c.slice(0, 8), tAbsent, 8).pilotKill, true);
});
console.log(pass + '/' + pass + ' vetpair proof green');
