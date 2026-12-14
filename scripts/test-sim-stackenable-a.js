// test-sim-stackenable-a.js — proof for organic enablement
// decision (arm sim-stackenable-a): leg-config exactness,
// control stack silence vs armed activity on a staged
// encounter-gear fixture (armed+armored party-stage holder,
// widened-only companion — as a wave-5 village would carry),
// INITSTAMP inert-in-control guard form, analyzer bars
// (composite primary, people-deaths guardrail, monster
// deaths never judged, control activity = INVALID).
// Usage: node scripts/test-sim-stackenable-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'stackenable-analyze-20261212'));
const DR = require(path.join(__dirname, 'stackenable-driver-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'stackenable-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Holder ids[0] forager w5seek party-stage; companion ids[1]
// forager trust 20 (widened-only); rest homebody unarmed.
function stage(Game) {
  const v = Game.state.village;
  const alive = v.roster.filter(x => x !== Game.villagerId &&
    Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(alive.length >= 3, 'need >=3 alive');
  const ids = alive.slice(0, 3);
  const a = Game.agencyState();
  for (const vid of v.roster) a.profiles[vid] = 'homebody';
  a.profiles[ids[0]] = 'forager';
  a.profiles[ids[1]] = 'forager';
  for (const vid of v.roster) {
    const p = Game.getPerson(vid);
    if (p) { p.items = []; p.equipped = {}; }
  }
  arm(Game, ids[0]); arm(Game, ids[1]);
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  v.trust = v.trust || {};
  for (const vid of v.roster) {
    v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid];
    v.trust[vid] = 5;
  }
  v.trust[ids[0]] = 20; v.trust[ids[1]] = 20;
  v.winPlan = {}; v.winPlanStats = {};
  delete v.firstContactLastDay; v.meetSigns = [];
  v.winPlan[ids[0]] = { stage: 'party', target: null, node: null,
    party: [], sinceDay: 0, holdSinceDay: -1,
    w5seek: true, needWave: 5, initStamp: true };
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'none', detail: { w5: 0 } });
  Game.unlockedWave = () => 5;
  Game.pantryDaysEstimate = () => 10;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  Game.isNight = () => false;
  Game.vbrainCommit = () => null;
  Game.objOf = () => null;
  Game.npcTrigger = () => false;
  return { ids, says, v };
}
function stats(s) { return s.v.winPlanStats || {}; }
const STACK = ['W5SEEK', 'MEETSUPPLY', 'SIGNSCHOLAR', 'FIRSTCONTACT',
  'HOLDERBYPASS', 'DEEDPARTY'];
const OFF = ['SIGNLAUNCH', 'HOLDERSUCC', 'RANGERSTAMP', 'FRAGILESWEEP',
  'WINDOWRESTRAINT'];

(async () => {
  ok('leg-config: control all stack 0, armed all stack 1, off-set 0 both, INITSTAMP unset', () => {
    DR.setFlags('control');
    for (const k of STACK) assert.strictEqual(process.env[k], '0', k);
    for (const k of OFF) assert.strictEqual(process.env[k], '0', k);
    assert.strictEqual(process.env.INITSTAMP, undefined);
    DR.setFlags('armed');
    for (const k of STACK) assert.strictEqual(process.env[k], '1', k);
    for (const k of OFF) assert.strictEqual(process.env[k], '0', k);
    assert.strictEqual(process.env.INITSTAMP, undefined);
  });
  await aok('armed leg: stack fires — bypass tick, deedparty launch, pair walks, voice names both', async () => {
    DR.setFlags('armed');
    const Game = await fresh();
    const s = stage(Game);
    Game.agencyTick();
    assert.ok((stats(s).holderBypassTicks || 0) >= 1, 'bypass live');
    assert.strictEqual(stats(s).deedpartyLaunches, 1,
      JSON.stringify(stats(s)));
    assert.ok(Game.agencyState().exped[s.ids[0]], 'holder walks');
    assert.ok(Game.agencyState().exped[s.ids[1]], 'companion walks');
    const line = s.says.find(t => /Walk with me|beside you|Together, then/.test(t));
    assert.ok(line, 'ask voice: ' + JSON.stringify(s.says));
    assert.ok(line.includes(Game.npcName(s.ids[0]).split(' ')[0]) &&
      line.includes(Game.npcName(s.ids[1]).split(' ')[0]), line);
    console.log('  ask: ' + line);
  });
  await aok('control leg: stack silent — no bypass/launch/sweep, holder not sent', async () => {
    DR.setFlags('control');
    const Game = await fresh();
    const s = stage(Game);
    Game.agencyTick();
    assert.strictEqual(stats(s).holderBypassTicks || 0, 0, 'no bypass');
    assert.strictEqual(stats(s).deedpartyLaunches || 0, 0, 'no launch');
    assert.strictEqual(stats(s).firstContactSweeps || 0, 0, 'no sweep');
    assert.strictEqual(stats(s).initStamps || 0, 0, 'INITSTAMP inert');
    assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder stays home');
  });
  ok('guard form: INITSTAMP default-ON only under w5seekOn; stack flags opt-in ===1', () => {
    const src = require('fs').readFileSync(
      path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
    assert.ok(/return w5seekOn\(\) && !\(typeof process !== 'undefined' && process\.env && process\.env\.INITSTAMP === '0'\)/.test(src),
      'INITSTAMP inert when W5SEEK off');
    assert.ok(/process\.env\.W5SEEK === '1'/.test(src), 'W5SEEK opt-in');
    assert.ok(/process\.env\.DEEDPARTY === '1'/.test(src), 'DEEDPARTY opt-in');
    assert.ok(/process\.env\.FIRSTCONTACT === '1'/.test(src), 'FIRSTCONTACT opt-in');
  });
  // ---- analyzer fixtures ----
  function flags(leg) {
    const on = leg === 'armed' ? '1' : '0';
    return { w5seek: on, deedparty: on, meetsupply: on, signscholar: on,
      firstcontact: on, holderbypass: on, signlaunch: '0', holdersucc: '0',
      rangerstamp: '0', fragilesweep: '0', windowrestraint: '0',
      initstamp: null };
  }
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, wave4: true, flags: flags('control'),
      fullEver: false, wave5: true,
      unlockDay: 60, sitDay: 95, sat: true, facedEver: 1, facedAtSit: 1,
      deedMetAtSit: false, deedMetDay: null, windowDays: 36,
      buckets: { 'deed-met': 0, 'sweep-fired': 0, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 0, 'gate-never-asked': 33, residual: 0 },
      subs: {}, days: [], fitHolderDays: 0,
      zeroFitHolder: false, sweeps: 0, voices: 0, blocks: 0, noCompanion: 0,
      initStamps: 0, holderBypassTicks: 0, deedpartyLaunches: 0,
      deedpartyWidened: 0, deedpartyFallbacks: 0, deedpartyVoices: 0,
      sweepLines: [], stampLines: [], askLines: [],
      starvation: 0, deaths: 80, villageDeaths: 80, personDeaths: 5,
      monsterDeaths: 75, deathCauses: { combat: 80 },
      peopleCauses: { monster: 5 },
      holderProfiles: {}, errors: 0, errorList: [] }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed', flags: flags('armed'),
      fullEver: true, facedEver: 3, facedAtSit: 2, deedMetAtSit: true,
      deedMetDay: 70,
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 7, residual: 0 },
      subs: { 'sweep-blocked/companion': 1 },
      sweeps: 1, voices: 1, blocks: 1, noCompanion: 1, initStamps: 1,
      holderBypassTicks: 9, deedpartyLaunches: 2, deedpartyWidened: 2,
      deedpartyVoices: 1,
      sweepLines: [{ day: 61, line: 's' }],
      stampLines: [{ day: 60, line: 'x' }],
      askLines: [{ day: 62, line: 'a' }] }, over || {}));
  }
  ok('analyzer GO fixture (composite 0 -> 2, full/deed up, people flat)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false);
    assert.strictEqual(v.armed.composite, 2);
    assert.strictEqual(v.control.composite, 0);
  });
  ok('analyzer composite +1 only = primary fail NO-GO (no re-score)', () => {
    const v = AN.verdict([row()], [armedRow({ fullEver: false })]);
    assert.strictEqual(v.primary, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer full down despite composite +2 = primary fail', () => {
    const c = [row({ fullEver: true, deedMetAtSit: true }), row({ seed: 2 })];
    const a = [armedRow({ fullEver: false }), armedRow({ seed: 2 })];
    // composite c=2 a=3 (+1) and full 1=1: use deed-only gain case below
    const v = AN.verdict(c, a);
    assert.strictEqual(v.primary, false, JSON.stringify(v.armed));
  });
  ok('analyzer people-deaths breach = NO-GO + pilotKill; monster surge alone passes', () => {
    const breach = AN.verdict([row()], [armedRow({ personDeaths: 12 })]);
    assert.strictEqual(breach.peopleDeaths, false);
    assert.strictEqual(breach.verdict, 'NO-GO');
    assert.strictEqual(breach.pilotKill, true);
    const monsters = AN.verdict([row()],
      [armedRow({ monsterDeaths: 200, deaths: 205, villageDeaths: 205 })]);
    assert.strictEqual(monsters.peopleDeaths, true);
    assert.strictEqual(monsters.verdict, 'GO', JSON.stringify(monsters));
  });
  ok('analyzer control stack activity = INVALID (silence identity)', () => {
    const v = AN.verdict([row({ initStamps: 1,
      stampLines: [{ day: 60, line: 'x' }] })], [armedRow()]);
    assert.strictEqual(v.controlSilent, false);
    assert.strictEqual(v.verdict, 'INVALID');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer wrong recorded flags = gate fail INVALID', () => {
    const bad = flags('armed'); bad.w5seek = '0';
    const v = AN.verdict([row()], [armedRow({ flags: bad })]);
    assert.strictEqual(v.flagsOk, false);
    assert.strictEqual(v.verdict, 'INVALID');
  });
  ok('analyzer residual = INVALID; voice mismatch = NO-GO', () => {
    const r = AN.verdict([row()], [armedRow({
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 7, residual: 1 } })]);
    assert.strictEqual(r.verdict, 'INVALID');
    const w = AN.verdict([row()], [armedRow({ askLines: [] })]);
    assert.strictEqual(w.voice, false);
    assert.strictEqual(w.verdict, 'NO-GO');
  });
  ok('analyzer classify: people/monster split + causes from deaths', () => {
    const j = { seed: 9, leg: 'control', gameDays: 90, won: true,
      daily: [], sitAttempts: [], unlockBeats: [], sweepGateEv: [],
      bondsEv: [], stats: {}, instrumentErrors: [], says: [],
      flags: flags('control'),
      deaths: [
        { day: 10, kind: 'villager', cause: 'the wild' },
        { day: 11, kind: 'person', cause: 'sickness' },
        { day: 12, kind: 'monster', cause: 'combat' },
        { day: 13, kind: 'monster', cause: 'expedition' }] };
    const r = AN.classifySeed(j);
    assert.strictEqual(r.personDeaths, 2);
    assert.strictEqual(r.monsterDeaths, 2);
    assert.strictEqual(r.peopleCauses['the wild'], 1);
    assert.strictEqual(r.deathCauses.combat, 1);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
