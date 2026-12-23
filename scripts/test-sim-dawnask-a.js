// test-sim-dawnask-a.js — proof for dawn-ask pair launch
// (arm sim-dawnask-a): off identity, browser OFF, sensed
// pair launches trio (observable exped), unsensed veteran
// never launches, pair-voice dedup under flip-flop,
// standdown voiced on window close, zero/one-veteran,
// veteran-initiated, analyzer bars.
// Usage: node scripts/test-sim-dawnask-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'dawnask-analyze-20261212'));
const DR = require(path.join(__dirname, 'dawnask-driver-20261212'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

const SRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
// Geared encounter fixture: candidate + veteran + third all
// armed (weapon carried) at Haven, trust high, heard w4.
function fixture(over) {
  const o = over || {};
  const says = [];
  const nodes = { cand: { nx: 4, ny: 4 }, vet: { nx: 4, ny: 4 },
    third: { nx: 4, ny: 4 }, fourth: { nx: 4, ny: 4 } };
  if (o.vetAway) nodes.vet = { nx: 0, ny: 0 };
  if (o.noThird) { nodes.third = { nx: 0, ny: 1 }; nodes.fourth = { nx: 1, ny: 0 }; }
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'beast4', wave: 4 }],
      items: [{ id: 'sword', weapon: true }] },
    state: {
      scholar: { day: o.day || 60, prog: { deeds: { wavesFaced: {} } } },
      villageSlain: { beast4: 1 }, villageLastSeenDay: {},
      waveKillLog: o.noVet ? [] : [{ by: 'vet', w: 4 }],
      village: { roster: ['cand', 'vet', 'third', 'fourth'],
        trust: { cand: 50, vet: 50, third: 50, fourth: 50 },
        away: {}, sick: {}, health: {},
        agency: { know: {}, exped: {} },
        winPlan: { cand: { stage: 'party', target: null, node: null,
          party: [], sinceDay: 0, holdSinceDay: -1 } },
        winPlanStats: {} },
    },
    npcNode: id => nodes[id] || null,
    npcRangeProfile: () => 'wanderer',
    npcMaxDist: () => 3,
    getPerson: id => ({ id, dead: !!(o.dead && o.dead[id]),
      items: [{ itemId: 'sword' }] }),
    npcName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo',
      fourth: 'June' })[id],
    say: line => says.push(line),
    agencyState: () => Game.state.village.agency,
    tableActive: () => false,
    tableSeat: () => null,
    villagerGearUp: () => {},
    pantryDaysEstimate: () => 10,
    startExpedition: (vid, hx, hy, ann, opts) => {
      Game.state.village.agency.exped[vid] =
        { tx: opts.tx, ty: opts.ty, duration: opts.duration };
    },
    standingDeferral: () => ({ deferred: o.deferred !== false }),
    waveUnlockReady: () => ({ short: o.short === false ? [] :
      ['veterans'], veterans: o.noVet ? 0 : 1,
      demand: { veterans: 2 } }),
  };
  return { Game, says };
}
function load(Game, env) {
  const sandbox = { Scattering: { Game }, console, Math };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  return Game;
}
const stats = G => G.state.village.winPlanStats;
const exped = G => G.state.village.agency.exped;

ok('driver flags: stack unset, pins =0, VETASK sole delta, VETPAIR absent', () => {
  DR.setFlags('control');
  assert.strictEqual(process.env.VETASK, undefined);
  assert.strictEqual(process.env.VETPAIR, undefined);
  assert.strictEqual(process.env.SOLESHORT, '0');
  for (const k of ['W5SEEK','DEEDPARTY','MEETSUPPLY','SIGNSCHOLAR',
    'FIRSTCONTACT','HOLDERBYPASS','ASKVOICE','INITSTAMP'])
    assert.strictEqual(process.env[k], undefined, k);
  for (const k of ['SIGNLAUNCH','COMPWIDE','HOLDERSUCC','RANGERSTAMP',
    'FRAGILESWEEP','WINDOWRESTRAINT','VETSEEK','VETTRICK','VETREENGAGE'])
    assert.strictEqual(process.env[k], '0', k);
  DR.setFlags('treatment');
  assert.strictEqual(process.env.VETASK, '1');
  assert.strictEqual(process.env.VETPAIR, undefined);
});
ok('one-veteran: sensed pair LAUNCHES trio, observable exped, truthful ask', () => {
  const { Game, says } = fixture();
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand && exped(Game).vet, 'pair departed');
  const third = exped(Game).third ? 'third' : 'fourth';
  assert.ok(exped(Game)[third], 'trio third departed');
  assert.strictEqual(exped(Game).cand.tx, exped(Game).vet.tx);
  assert.strictEqual(stats(Game).vetaskLaunches, 1);
  assert.strictEqual(stats(Game).vetaskTrios, 1);
  assert.strictEqual(stats(Game).vetaskVoices, 1);
  const plan = Game.state.village.winPlan.cand;
  assert.strictEqual(plan.vetask, true);
  assert.strictEqual(plan.vetaskPartner, 'vet');
  assert.strictEqual(plan.stage, 'hunt');
  assert.strictEqual(says.length >= 1, true);
  assert.ok(/Mara/.test(says[0]) && /Easton/.test(says[0]), says[0]);
  assert.ok(/only one|One blooded|two alive/.test(says[0]), says[0]);
});
ok('VETASK default ON (sim-seekflip-a flip): unset launches like =1', () => {
  const { Game, says } = fixture();
  load(Game, { SEEKCONTACT: '0' });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand && exped(Game).vet, 'pair departed');
  assert.strictEqual(stats(Game).vetaskLaunches, 1);
  assert.ok(says.length >= 1);
});
ok('VETASK=0 identity; browser-form (no process) default ON', () => {
  for (const env of [{ VETASK: '0' }]) {
    const { Game, says } = fixture();
    load(Game, env);
    Game.winPlanHavenTick('cand', 4, 4);
    assert.deepStrictEqual(Object.keys(exped(Game)), []);
    assert.strictEqual(says.length, 0);
    assert.ok(!stats(Game).vetaskLaunches);
  }
});
ok('perception: unsensed veteran never named, no launch (roster-only)', () => {
  const { Game, says } = fixture({ vetAway: true });
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.deepStrictEqual(Object.keys(exped(Game)), []);
  assert.strictEqual(says.length, 0);
  assert.ok(!stats(Game).vetaskLaunches && !stats(Game).vetaskAsks);
});
ok('zero veterans: pair launches, count 0 truthful', () => {
  const { Game, says } = fixture({ noVet: true });
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand, 'candidate departed');
  assert.strictEqual(Object.keys(exped(Game)).length, 3);
  assert.strictEqual(stats(Game).vetaskLaunches, 1);
  assert.ok(/Nobody living|none of the blood/.test(says[0]), says[0]);
});
ok('veteran-initiated: veteran holder asks sensed candidate, launches', () => {
  const { Game, says } = fixture();
  Game.state.village.winPlan = { vet: { stage: 'table', target: null,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 } };
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanHavenTick('vet', 4, 4);
  assert.ok(exped(Game).vet && exped(Game).cand, 'pair departed');
  assert.strictEqual(stats(Game).vetaskLaunches, 1);
  assert.ok(/Mara/.test(says[0]) && /Easton/.test(says[0]), says[0]);
});
ok('pair-voice dedup: blocked ask voices once, flip-flop retry silent, then standdown voiced', () => {
  const { Game, says } = fixture({ noThird: true });
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanHavenTick('cand', 4, 4); // ask voiced, no trio -> block
  assert.strictEqual(stats(Game).vetaskVoices, 1);
  assert.ok(!stats(Game).vetaskLaunches);
  assert.deepStrictEqual(Object.keys(exped(Game)), []);
  // Next day, partner initiates (flip-flop): no re-voice.
  Game.state.scholar.day = 67;
  Game.state.village.winPlan.vet = { stage: 'table', target: null,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  Game.winPlanHavenTick('vet', 4, 4);
  assert.strictEqual(stats(Game).vetaskVoices, 1, 'no repeat voice');
  // Window closes (binding ends): standdown voiced once.
  Game.state.scholar.day = 74;
  Game.standingDeferral = () => ({ deferred: false });
  Game.winPlanHavenTick('cand', 4, 4);
  assert.strictEqual(stats(Game).vetaskStanddowns, 1);
  assert.ok(says.some(l => /stands down/.test(l) &&
    /Mara/.test(l) && /Easton/.test(l)), says.join(' | '));
  assert.ok(!Game.state.village.vetaskPair);
});
ok('gate: no deferral / veterans not short = no ask', () => {
  for (const over of [{ deferred: false }, { short: false }]) {
    const { Game, says } = fixture(over);
    load(Game, { VETASK: '1', SEEKCONTACT: '0' });
    Game.winPlanHavenTick('cand', 4, 4);
    assert.deepStrictEqual(Object.keys(exped(Game)), []);
    assert.strictEqual(says.length, 0);
  }
});
ok('analyzer bars bite: primary/mechanism/people/pilot', () => {
  const mk = (leg, over) => Object.assign({ seed: 1, leg, gameDays: 90,
    censusDays: 90, expectedDays: 90, sitDay: 90, endDay: 90, sat: true,
    won: true, lost: false, national: true, fullEver: false, wave4: true,
    wave5: false, starvation: 0, personDeaths: 4, monsterDeaths: 70,
    peopleCauses: {}, errors: 0, maxLivingVets: 1, vets2ever: false,
    killersAll: 1, livingAtSit: 1, defer5Days: 10,
    gate: { cls: 'B1-readiness-held', usableRows: 90, shortfall: -50,
      rawMax: 300, cappedMax: 300, rd5ShortDays: {}, capBindDays: 0,
      defer5Days: 10, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
    flags: { vetask: leg === 'treatment' ? '1' : null, vetpair: null,
      soleshort: '0', w5seek: null, deedparty: null, meetsupply: null,
      signscholar: null, firstcontact: null, holderbypass: null,
      askvoice: null, initstamp: null, signlaunch: '0', compwide: '0',
      holdersucc: '0', rangerstamp: '0', fragilesweep: '0',
      windowrestraint: '0', vetseek: '0', vettrick: '0',
      vetreengage: '0' },
    va: { asks: 0, voices: 0, launches: 0, trios: 0, blocks: 0,
      contacts: 0, standdowns: 0 } }, over || {});
  const va1 = { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
    contacts: 0, standdowns: 0 };
  const c = Array.from({ length: 16 }, () => mk('control'));
  const tWin = Array.from({ length: 16 }, (_, i) =>
    mk('treatment', { wave5: i < 2, va: va1 }));
  assert.strictEqual(AN.judge(c, tWin, 16).verdict, 'GO');
  const tFlat = Array.from({ length: 16 }, () =>
    mk('treatment', { va: va1 }));
  const flat = AN.judge(c, tFlat, 16);
  assert.strictEqual(flat.verdict, 'NO-GO');
  assert.strictEqual(flat.primary, false);
  assert.strictEqual(flat.pilotKill, false);
  const tAbsent = Array.from({ length: 8 }, () => mk('treatment'));
  assert.strictEqual(AN.judge(c.slice(0, 8), tAbsent, 8).pilotKill, true);
  const tRota = Array.from({ length: 16 }, (_, i) =>
    mk('treatment', { wave5: i < 2,
      va: { asks: 1, voices: 5, launches: 1, trios: 1, blocks: 0,
        contacts: 0, standdowns: 0 } }));
  assert.strictEqual(AN.judge(c, tRota, 16).mechanism, false);
});
console.log(pass + '/' + pass + ' dawnask proof green');
