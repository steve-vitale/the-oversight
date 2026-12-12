// test-sim-companionsupply-a.js — proof for companion supply
// pairing (arm sim-companionsupply-a): HOLDERBYPASS=1 both
// legs, DEEDPARTY widened ask supplies companion the
// non-widened sweep pool cannot; control/unset exact old
// (companion block, holder not sent solo); old-supply day
// never fires deedparty; ask voice truthful; analyzer bars.
// Fixtures stage encounter gear (armed+armored, party
// stage) as a wave-5 village holder would carry.
// Usage: node scripts/test-sim-companionsupply-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'companionsupply-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'companionsupply-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Holder = ids[0] forager w5seek party-stage (bypassed ask).
// Companion ids[1] profile/trust per opts; everyone else
// homebody unarmed trust 5 (below widened floor, excluded).
function stage(Game, opts) {
  opts = opts || {};
  const v = Game.state.village;
  const alive = v.roster.filter(x => x !== Game.villagerId &&
    Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(alive.length >= 3, 'need >=3 alive');
  const ids = alive.slice(0, 3);
  const a = Game.agencyState();
  for (const vid of v.roster) a.profiles[vid] = 'homebody';
  a.profiles[ids[0]] = 'forager';
  a.profiles[ids[1]] = opts.compProfile || 'forager'; // widened-only default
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
  v.trust[ids[0]] = 20;
  v.trust[ids[1]] = opts.compTrust != null ? opts.compTrust : 20;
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
  return { ids, says, v, hx, hy };
}
function setEnv(dp) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.HOLDERBYPASS = '1';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  process.env.FIRSTCONTACT = '1'; process.env.RANGERSTAMP = '0';
  delete process.env.INITSTAMP; delete process.env.FRAGILESWEEP;
  if (dp === undefined) delete process.env.DEEDPARTY;
  else process.env.DEEDPARTY = dp;
}
function stats(s) { return s.v.winPlanStats || {}; }

(async () => {
  await aok('armed: widened-only companion supplied, pair walks, ask voice truthful', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game); // companion forager: sweep pool cannot use her
    Game.agencyTick();
    assert.ok((stats(s).holderBypassTicks || 0) >= 1, 'bypass substrate live');
    assert.strictEqual(stats(s).deedpartyLaunches, 1,
      'deedparty launch ' + JSON.stringify(stats(s)));
    assert.strictEqual(stats(s).deedpartyWidened, 1, 'widened pick counted');
    assert.strictEqual(stats(s).deedpartyVoices, 1, 'ask voice counted');
    const a = Game.agencyState();
    assert.ok(a.exped[s.ids[0]], 'holder walks');
    assert.ok(a.exped[s.ids[1]], 'widened companion walks');
    const line = s.says.find(t => /Walk with me|beside you|Together, then/.test(t));
    assert.ok(line, 'ask voice captured: ' + JSON.stringify(s.says));
    assert.ok(line.includes(Game.npcName(s.ids[0]).split(' ')[0]) &&
      line.includes(Game.npcName(s.ids[1]).split(' ')[0]),
      'voice names both walkers: ' + line);
    console.log('  ask: ' + line);
  });
  await aok('control =0 and unset: exact old companion block, holder not solo', async () => {
    for (const env of ['0', undefined]) {
      setEnv(env);
      const Game = await fresh();
      const s = stage(Game);
      Game.agencyTick();
      assert.ok((stats(s).holderBypassTicks || 0) >= 1, 'ask evaluated env=' + env);
      assert.strictEqual(stats(s).deedpartyLaunches || 0, 0, 'no launch env=' + env);
      assert.strictEqual(stats(s).firstContactSweeps || 0, 0, 'no sweep env=' + env);
      assert.ok((stats(s).firstContactNoCompanion || 0) >= 1,
        'companion block counted env=' + env + ' ' + JSON.stringify(stats(s)));
      assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder stays home env=' + env);
    }
  });
  await aok('armed: old supply exists -> deedparty never fires, sweep owns day', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { compProfile: 'wanderer', compTrust: 20 });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyLaunches || 0, 0,
      'no deedparty launch when findCompanion supplies');
    assert.strictEqual(stats(s).firstContactSweeps, 1, 'sweep fired instead');
    assert.ok(Game.agencyState().exped[s.ids[0]] &&
      Game.agencyState().exped[s.ids[1]], 'sweep pair walks');
  });
  await aok('armed: trust-10 ranger (widened-only by trust) supplied', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { compProfile: 'wanderer', compTrust: 10 });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyLaunches, 1,
      'launch ' + JSON.stringify(stats(s)));
    assert.strictEqual(stats(s).deedpartyWidened, 1);
    assert.ok(Game.agencyState().exped[s.ids[1]], 'companion walks');
  });
  await aok('armed: nobody above trust floor -> no launch, block stands', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { compTrust: 5 });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyLaunches || 0, 0);
    assert.ok((stats(s).firstContactNoCompanion || 0) >= 1, 'block counted');
    assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder not sent solo');
  });
  ok('guard form: DEEDPARTY opt-in ===1 with typeof guard under W5SEEK', () => {
    const src = require('fs').readFileSync(
      path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
    assert.ok(/function deedpartyOn\(\) \{\s*\n\s*try \{ return w5seekOn\(\) && typeof process !== 'undefined' && process\.env && process\.env\.DEEDPARTY === '1'/.test(src),
      'house opt-in form');
    assert.ok(!/DEEDPARTY !== '0'/.test(src), 'not default-ON form');
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: true, wave5: true,
      unlockDay: 60, sitDay: 95, sat: true, facedEver: 3, facedAtSit: 2,
      deedMetAtSit: true, deedMetDay: 70, windowDays: 36,
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 4, 'gate-never-asked': 8, residual: 0 },
      subs: { 'sweep-blocked/companion': 4 }, days: [], fitHolderDays: 30,
      zeroFitHolder: false, sweeps: 1, voices: 1, blocks: 4, noCompanion: 4,
      initStamps: 1, holderBypassTicks: 9, deedpartyLaunches: 0,
      deedpartyWidened: 0, deedpartyFallbacks: 0, deedpartyVoices: 0,
      sweepLines: [], stampLines: [{ day: 60, line: 'x' }], askLines: [],
      starvation: 0, deaths: 80, villageDeaths: 80, personDeaths: 5,
      holderProfiles: { a: 'forager' }, errors: 0, errorList: [] }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed',
      buckets: { 'deed-met': 24, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 7, residual: 0 },
      subs: { 'sweep-blocked/companion': 1 },
      blocks: 1, noCompanion: 1, deedpartyLaunches: 3,
      deedpartyWidened: 3, deedpartyVoices: 2,
      askLines: [{ day: 61, line: 'a' }, { day: 66, line: 'b' }] }, over || {}));
  }
  ok('analyzer GO fixture (companion 4 -> 1, deed/full held, faced capped)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false);
    assert.strictEqual(v.control.facedCapped2, 2, 'faced capped at 2/seed');
    assert.strictEqual(v.control.facedPooled, 3, 'pooled reported uncapped');
  });
  ok('analyzer mechanism vacuous identity = NO-GO + pilotKill', () => {
    const v = AN.verdict([row()], [armedRow({ deedpartyLaunches: 0 })]);
    assert.strictEqual(v.mechanism, false);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer companion not down = primary fail (no re-score on deed)', () => {
    const v = AN.verdict([row()], [armedRow({
      subs: { 'sweep-blocked/companion': 4 }, noCompanion: 4 })]);
    assert.strictEqual(v.primary, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer control companion pool empty = INSUFFICIENT-DATA', () => {
    const v = AN.verdict([row({ subs: {}, noCompanion: 0 })], [armedRow()]);
    assert.strictEqual(v.insufficient, true);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
  });
  ok('analyzer deed down 2 = pilotKill', () => {
    const c = [row(), row({ seed: 2 })];
    const a = [armedRow({ deedMetAtSit: false }), armedRow({ seed: 2, deedMetAtSit: false })];
    const v = AN.verdict(c, a);
    assert.strictEqual(v.pilotKill, true);
    assert.strictEqual(v.primary, false);
  });
  ok('analyzer ask voice mismatch = voice fail', () => {
    const v = AN.verdict([row()], [armedRow({ askLines: [] })]);
    assert.strictEqual(v.voice, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer residual = INVALID', () => {
    const v = AN.verdict([row()], [armedRow({
      buckets: { 'deed-met': 24, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 7, residual: 1 } })]);
    assert.strictEqual(v.verdict, 'INVALID');
  });
  ok('analyzer ask regex: deedparty templates only, stamp/sweep excluded', () => {
    const j = { seed: 9, leg: 'armed', gameDays: 90, won: true,
      daily: [], sitAttempts: [], unlockBeats: [], sweepGateEv: [],
      bondsEv: [], deaths: [], stats: {}, instrumentErrors: [],
      says: [
        { day: 1, line: 'Alex asks Fatima straight out: "Walk with me?" Fatima: "Then we walk."' },
        { day: 2, line: '"I need somebody beside me when a Producer looks at us," Theo says.' },
        { day: 3, line: '"Come and be seen by one with me," Nina says. "Together, then."' },
        { day: 4, line: '"Nobody has taken up the Producer errand," Olivia says. "Somebody has to go and be seen by one. I\'ll go."' },
        { day: 5, line: 'Olivia points northwest. "Theo — blind sweep, far out. Nobody has brought word of a Producer, so we go and be seen by one."' },
      ] };
    const r = AN.classifySeed(j);
    assert.strictEqual(r.askLines.length, 3, JSON.stringify(r.askLines));
  });
  ok('analyzer missing-census day classifies from gate ledger', () => {
    const daily = [70, 71, 73, 74].map(day => ({ day, faced5: 1,
      freshSign: day >= 73 ? { mid: 'editor', day: 72 } : null,
      nationalLive: true, seat: { seat: 'lesser' },
      w5: { unlockedWave: 5, facedW5: ['editor'],
        holders: [{ vid: 'h1', dead: false, sick: false, health: 100 }] },
      holderSet: { fitHolders: ['h1'], seatFacedW5: 1 },
      candidates: [] }));
    const j = { seed: 9, leg: 'control', gameDays: 74, won: false,
      daily, sitAttempts: [{ day: 74, ret: { ok: true } }],
      unlockBeats: [], bondsEv: [], deaths: [], stats: {},
      instrumentErrors: [], says: [],
      sweepGateEv: [{ day: 72, vid: 'h1', postStage: 'party',
        postW5seek: true, postTryDay: null, dSweeps: 0, dBlocks: 0,
        pre: { day: 72, stage: 'party', faced5: 1, uw: 5,
          freshSign: { mid: 'editor', day: 72 }, dead: false,
          sick: false, health: 100 } }] };
    const r = AN.classifySeed(j);
    assert.strictEqual(r.buckets.residual, 0, JSON.stringify(r.buckets));
    assert.strictEqual(r.buckets['fresh-sign'], 3, JSON.stringify(r.buckets));
    assert.ok(r.days.find(d => d.day === 72 &&
      d.tags.includes('missing-census-classified-from-ledger')));
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
