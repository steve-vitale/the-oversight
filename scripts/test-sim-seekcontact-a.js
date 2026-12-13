// test-sim-seekcontact-a.js — proof for seek-contact trio
// hunt (arm sim-seekcontact-a): off identity, browser OFF,
// sign only from perceived contact with living teller,
// directed launch ranges to sign node, trick-known
// preference, unarmored trio blocks, blind launch counted,
// gate contact split, analyzer bars.
// Usage: node scripts/test-sim-seekcontact-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const AN = require(path.join(__dirname, 'seekcontact-analyze-20261212'));
const DR = require(path.join(__dirname, 'seekcontact-driver-20261212'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

const SRC = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
// Geared+armored encounter fixture: candidate + veteran +
// third all armed and armored at Haven (encounter gear a
// wave-4 trio actually carries), trust high, heard w4.
function fixture(over) {
  const o = over || {};
  const says = [];
  const nodes = { cand: { nx: 4, ny: 4 }, vet: { nx: 4, ny: 4 },
    third: { nx: 4, ny: 4 }, fourth: { nx: 7, ny: 1 } };
  if (o.fourthHome) nodes.fourth = { nx: 4, ny: 4 };
  const armor = Object.assign({ cand: 15, vet: 15, third: 15, fourth: 15 },
    o.armor || {});
  const Game = {
    villagerId: 'scholar',
    data: { monsters: [{ id: 'beast4', wave: 4 }, { id: 'beast4b', wave: 4 }],
      items: [{ id: 'sword', weapon: true }] },
    state: {
      scholar: { day: o.day || 60, prog: { deeds: { wavesFaced: {} } } },
      villageSlain: { beast4: 1 }, villageLastSeenDay: {},
      waveKillLog: [{ by: 'vet', w: 4 }],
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
      armorP: armor[id] || 0, items: [{ itemId: 'sword' }] }),
    npcName: id => ({ cand: 'Mara', vet: 'Easton', third: 'Theo',
      fourth: 'June' })[id],
    monsterNoun: id => ({ beast4: 'Congregation', beast4b: 'Spool' })[id] || id,
    villageKnowsTrick: id => (o.tricks || ['beast4']).includes(id),
    villagerFightAllies: () => o.allies || ['vet', 'third'],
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
    standingDeferral: () => ({ deferred: true }),
    waveUnlockReady: () => ({ short: ['veterans'], veterans: 1,
      demand: { veterans: 2 } }),
  };
  return { Game, says, nodes };
}
function load(Game, env) {
  const sandbox = { Scattering: { Game,
    equipment: { armorOf: p => p.armorP || 0,
      weaponBonusOf: () => 5 } }, console, Math };
  if (env) sandbox.process = { env };
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  return Game;
}
const stats = G => G.state.village.winPlanStats;
const exped = G => G.state.village.agency.exped;
const ON = { VETASK: '1', SEEKCONTACT: '1' };

ok('driver flags: VETASK both legs, SEEKCONTACT sole delta', () => {
  DR.setFlags('control');
  assert.strictEqual(process.env.VETASK, '1');
  assert.strictEqual(process.env.SEEKCONTACT, undefined);
  assert.strictEqual(process.env.VETPAIR, undefined);
  assert.strictEqual(process.env.SOLESHORT, '0');
  DR.setFlags('treatment');
  assert.strictEqual(process.env.VETASK, '1');
  assert.strictEqual(process.env.SEEKCONTACT, '1');
});
ok('directed: perceived sign noted, trio ranges to sign node, truthful voice', () => {
  const { Game, says } = fixture();
  load(Game, ON);
  Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
  assert.strictEqual(stats(Game).seekSignsNoted, 1);
  assert.strictEqual(Game.state.village.seekSigns[0].source, 'fourth');
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand && exped(Game).vet && exped(Game).third);
  assert.strictEqual(exped(Game).cand.tx, 7);
  assert.strictEqual(exped(Game).cand.ty, 1);
  assert.strictEqual(exped(Game).cand.duration, 20);
  assert.strictEqual(exped(Game).cand.seekSign.mid, 'beast4');
  assert.strictEqual(stats(Game).seekDirectedLaunches, 1);
  assert.ok(!stats(Game).seekBlindLaunches);
  assert.ok(says.some(l => /June met/.test(l) && /Congregation/.test(l) &&
    /know its trick/.test(l)), says.join(' | '));
});
ok('trick-known preference beats fresher unknown target sign', () => {
  const { Game } = fixture({ tricks: ['beast4b'] });
  load(Game, ON);
  Game.state.village.seekSigns = [
    { mid: 'beast4', x: 7, y: 1, day: 59, source: 'fourth', kind: 'met' },
    { mid: 'beast4b', x: 1, y: 7, day: 50, source: 'fourth', kind: 'met' }];
  Game.winPlanHavenTick('cand', 4, 4);
  assert.strictEqual(exped(Game).cand.tx, 1);
  assert.strictEqual(exped(Game).cand.ty, 7);
  assert.strictEqual(Game.state.village.winPlan.cand.target, 'beast4b');
});
ok('unarmored trio blocks (gate-ready or nothing)', () => {
  const { Game } = fixture({ armor: { third: 0, fourth: 0 },
    fourthHome: true });
  load(Game, ON);
  Game.winPlanNoteSighting('beast4', 'cand', 'met', []);
  Game.winPlanHavenTick('cand', 4, 4);
  assert.deepStrictEqual(Object.keys(exped(Game)), []);
  assert.ok(stats(Game).seekArmorBlocks >= 1);
  assert.ok(!stats(Game).vetaskLaunches);
});
ok('blind: no fresh sign = dawnask ranging, counted, no sign claim', () => {
  const { Game, says } = fixture();
  load(Game, ON);
  Game.state.village.seekSigns = [
    { mid: 'beast4', x: 7, y: 1, day: 40, source: 'fourth', kind: 'met' }];
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand, 'launched blind');
  assert.strictEqual(stats(Game).seekBlindLaunches, 1);
  assert.ok(!stats(Game).seekDirectedLaunches);
  assert.ok(!says.some(l => /walk that sign|hunt the sign/.test(l)),
    says.join(' | '));
});
ok('control identity: SEEKCONTACT=0 = dawnask, zero seek stats (flip: unset is ON)', () => {
  const { Game } = fixture();
  load(Game, { VETASK: '1', SEEKCONTACT: '0' });
  Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
  assert.ok(!Game.state.village.seekSigns);
  Game.state.village.seekSigns = [
    { mid: 'beast4', x: 7, y: 1, day: 59, source: 'fourth', kind: 'met' }];
  Game.winPlanHavenTick('cand', 4, 4);
  assert.ok(exped(Game).cand, 'dawnask launch still works');
  assert.ok(!exped(Game).cand.seekSign);
  for (const k of ['seekSignsNoted', 'seekDirectedLaunches',
    'seekBlindLaunches', 'seekArmorBlocks', 'seekVoices'])
    assert.ok(!stats(Game)[k], k);
});
ok('SEEKCONTACT layered: VETASK=0 inert; browser-form default ON', () => {
  for (const env of [{ VETASK: '0' }, { VETASK: '0', SEEKCONTACT: '1' }]) {
    const { Game, says } = fixture();
    load(Game, env);
    Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
    Game.winPlanHavenTick('cand', 4, 4);
    assert.deepStrictEqual(Object.keys(exped(Game)), []);
    assert.strictEqual(says.length, 0);
    assert.ok(!Game.state.village.seekSigns);
  }
});
ok('sign teller rules: dead solo tells nobody, living ally tells', () => {
  const { Game } = fixture({ dead: { fourth: true } });
  load(Game, ON);
  Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
  assert.ok(!stats(Game).seekSignsNoted);
  Game.winPlanNoteSighting('beast4', 'fourth', 'met', ['third']);
  assert.strictEqual(stats(Game).seekSignsNoted, 1);
  assert.strictEqual(Game.state.village.seekSigns[0].source, 'third');
  Game.winPlanNoteSighting('suburb', 'third', 'met', []);
  assert.strictEqual(stats(Game).seekSignsNoted, 1, 'suburb never sign');
});
ok('gate contact split: seek / trick-hold / avoid counted', () => {
  const { Game } = fixture();
  load(Game, ON);
  Game.winPlanNoteSighting('beast4', 'fourth', 'met', []);
  Game.winPlanHavenTick('cand', 4, 4);
  const seek = Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
  assert.ok(seek && seek.seek, JSON.stringify(seek));
  assert.strictEqual(stats(Game).vetaskContacts, 1);
  const hold = Game.winPlanFightGate('cand', { id: 'beast4b', wave: 4 });
  assert.strictEqual(hold, null);
  assert.strictEqual(stats(Game).vetaskGateTrick, 1);
  Game.villagerFightAllies = () => [];
  delete exped(Game).vet; delete exped(Game).third; // co-tasked gone
  const avoid = Game.winPlanFightGate('cand', { id: 'beast4', wave: 4 });
  assert.ok(avoid && avoid.avoid);
  assert.strictEqual(stats(Game).vetaskGateAvoid, 1);
  assert.strictEqual(stats(Game).vetaskGateW4, 3);
});
ok('analyzer bars bite: contact-rate primary/mechanism/pilot', () => {
  const mk = (leg, over) => Object.assign({ seed: 1, leg, gameDays: 90,
    censusDays: 90, expectedDays: 90, sitDay: 90, endDay: 90, sat: true,
    won: true, lost: false, national: true, fullEver: false, wave4: true,
    wave5: false, starvation: 0, personDeaths: 4, monsterDeaths: 70,
    peopleCauses: {}, errors: 0, maxLivingVets: 1, vets2ever: false,
    killersAll: 1, livingAtSit: 1, defer5Days: 10,
    gate: { cls: 'B1-readiness-held', usableRows: 90, shortfall: -50,
      rawMax: 300, cappedMax: 300, rd5ShortDays: {}, capBindDays: 0,
      defer5Days: 10, atMax: { standing: { war: 0, diplomacy: 0, plenty: 0 } } },
    flags: { seekcontact: leg === 'treatment' ? '1' : null, vetask: '1',
      vetpair: null, soleshort: '0', w5seek: null, deedparty: null,
      meetsupply: null, signscholar: null, firstcontact: null,
      holderbypass: null, askvoice: null, initstamp: null,
      signlaunch: '0', compwide: '0', holdersucc: '0', rangerstamp: '0',
      fragilesweep: '0', windowrestraint: '0', vetseek: '0',
      vettrick: '0', vetreengage: '0' },
    va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
      contacts: 0, standdowns: 0, gateW4: 0, gateTrick: 0,
      gateAvoid: 0, gateOther: 0 },
    seek: { signsNoted: 0, directed: 0, blind: 0, armorBlocks: 0,
      voices: 0 } }, over || {});
  const c = Array.from({ length: 16 }, () => mk('control'));
  const tWin = Array.from({ length: 16 }, () => mk('treatment', {
    va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
      contacts: 1, standdowns: 0, gateW4: 1, gateTrick: 0,
      gateAvoid: 0, gateOther: 0 },
    seek: { signsNoted: 3, directed: 1, blind: 0, armorBlocks: 0,
      voices: 1 } }));
  // contacts 16 >= ceil(16/2)=8 and >= 0+3
  assert.strictEqual(AN.judge(c, tWin, 16).verdict, 'GO');
  const tFlat = Array.from({ length: 16 }, (_, i) => mk('treatment', {
    va: { asks: 1, voices: 1, launches: 1, trios: 1, blocks: 0,
      contacts: i < 2 ? 1 : 0, standdowns: 0, gateW4: 1, gateTrick: 1,
      gateAvoid: 0, gateOther: 0 },
    seek: { signsNoted: 3, directed: 1, blind: 0, armorBlocks: 0,
      voices: 1 } }));
  const flat = AN.judge(c, tFlat, 16);
  assert.strictEqual(flat.verdict, 'NO-GO');
  assert.strictEqual(flat.primary, false);
  const cSeek = Array.from({ length: 16 }, () => mk('control', {
    seek: { signsNoted: 1, directed: 1, blind: 0, armorBlocks: 0,
      voices: 1 } }));
  assert.strictEqual(AN.judge(cSeek, tWin, 16).mechanism, false);
  const tAbsent = Array.from({ length: 8 }, () => mk('treatment', {
    va: { asks: 0, voices: 0, launches: 0, trios: 0, blocks: 0,
      contacts: 0, standdowns: 0, gateW4: 0, gateTrick: 0,
      gateAvoid: 0, gateOther: 0 } }));
  assert.strictEqual(AN.judge(c.slice(0, 8), tAbsent, 8).pilotKill, true);
});
console.log(pass + '/' + pass + ' seekcontact proof green');
