// test-sim-holderbypass-a.js — proof for agency profile-gate
// bypass (arm sim-holderbypass-a): armed stamped forager
// holder reaches winPlanHavenTick + FIRSTCONTACT ask;
// control/unset exact old; non-holder unaffected; other
// gates still block; sweep voice truthful; analyzer bars.
// Fixtures stage encounter gear (armed+armored, party
// stage) as a wave-5 village holder would carry.
// Usage: node scripts/test-sim-holderbypass-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'holderbypass-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'holderbypass-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Holder = ids[0] forager w5seek party-stage; companion =
// ids[1] wanderer trusted; everyone else homebody unarmed.
function stage(Game, opts) {
  opts = opts || {};
  const v = Game.state.village;
  const alive = v.roster.filter(x => x !== Game.villagerId &&
    Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(alive.length >= 3, 'need >=3 alive');
  const ids = alive.slice(0, 3);
  const a = Game.agencyState();
  for (const vid of v.roster) a.profiles[vid] = 'homebody';
  a.profiles[ids[0]] = opts.holderProfile || 'forager';
  a.profiles[ids[1]] = 'wanderer';
  for (const vid of v.roster) {
    const p = Game.getPerson(vid);
    if (p) { p.items = []; p.equipped = {}; }
  }
  arm(Game, ids[0]); arm(Game, ids[1]);
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  v.trust = v.trust || {};
  for (const vid of v.roster) {
    v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid];
    v.trust[vid] = 20;
  }
  v.winPlan = {}; v.winPlanStats = {};
  delete v.firstContactLastDay; v.meetSigns = [];
  if (opts.holder !== false) {
    v.winPlan[ids[0]] = { stage: 'party', target: null, node: null,
      party: [], sinceDay: 0, holdSinceDay: -1,
      w5seek: true, needWave: 5, initStamp: true };
  }
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'none', detail: { w5: 0 } });
  Game.unlockedWave = () => 5;
  Game.pantryDaysEstimate = () => (opts.pantry != null ? opts.pantry : 10);
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  Game.isNight = () => !!opts.night;
  Game.vbrainCommit = () => null;
  Game.objOf = () => (opts.indoor ? { indoor: true, state: 'indoor' } : null);
  Game.npcTrigger = () => !!opts.danger;
  const havenTicks = [];
  const origHaven = Game.winPlanHavenTick;
  Game.winPlanHavenTick = function (vid, x, y) {
    havenTicks.push(vid);
    return origHaven.call(Game, vid, x, y);
  };
  return { ids, says, v, hx, hy, havenTicks };
}
function setEnv(hb) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  process.env.FIRSTCONTACT = '1'; process.env.RANGERSTAMP = '0';
  delete process.env.INITSTAMP; delete process.env.FRAGILESWEEP;
  if (hb === undefined) delete process.env.HOLDERBYPASS;
  else process.env.HOLDERBYPASS = hb;
}
function stats(s) { return s.v.winPlanStats || {}; }

(async () => {
  await aok('armed: forager holder bypasses profile gate, ask fires sweep, voice truthful', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game);
    Game.agencyTick();
    assert.ok(s.havenTicks.includes(s.ids[0]), 'holder HavenTick reached: ' + s.havenTicks);
    assert.ok((stats(s).holderBypassTicks || 0) >= 1, 'bypass counter');
    assert.strictEqual(stats(s).firstContactSweeps, 1, 'sweep fired ' + JSON.stringify(stats(s)));
    assert.strictEqual(stats(s).firstContactVoices, 1);
    const a = Game.agencyState();
    assert.ok(a.exped[s.ids[0]], 'holder on sweep expedition');
    assert.ok(a.exped[s.ids[1]], 'companion on sweep expedition');
    const line = s.says.find(t => /blind sweep|sweep far|No fresh Producer sign|No sign worth walking/.test(t));
    assert.ok(line, 'sweep voice captured: ' + JSON.stringify(s.says));
    assert.ok(line.includes(Game.npcName(s.ids[0]).split(' ')[0]) ||
      line.includes(Game.npcName(s.ids[1]).split(' ')[0]), 'voice names walker: ' + line);
    assert.ok(!/fresh sign to walk|walk the sign/.test(line) || /No fresh/.test(line),
      'no sign claimed: ' + line);
  });
  await aok('control =0 and unset: exact old, holder never HavenTicked, no counter', async () => {
    for (const env of ['0', undefined]) {
      setEnv(env);
      const Game = await fresh();
      const s = stage(Game);
      Game.agencyTick();
      assert.ok(!s.havenTicks.includes(s.ids[0]), 'env=' + env + ' holder skipped');
      assert.strictEqual(stats(s).holderBypassTicks || 0, 0);
      assert.strictEqual(stats(s).firstContactSweeps || 0, 0);
      const a = Game.agencyState();
      assert.ok(!a.exped[s.ids[0]], 'holder stays home env=' + env);
    }
  });
  await aok('armed: non-holder forager unaffected (no stamp, no tick)', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { holder: false });
    Game.agencyTick();
    assert.ok(!s.havenTicks.includes(s.ids[0]), 'non-holder skipped');
    assert.strictEqual(stats(s).holderBypassTicks || 0, 0);
  });
  await aok('armed: w5seek plan on wanderer needs no bypass (counter 0)', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { holderProfile: 'wanderer' });
    Game.agencyTick();
    assert.ok(s.havenTicks.includes(s.ids[0]), 'ranger holder ticks as before');
    assert.strictEqual(stats(s).holderBypassTicks || 0, 0, 'no bypass counted');
  });
  await aok('armed: other agency gates still block (night/indoor/danger)', async () => {
    for (const opts of [{ night: true }, { indoor: true }, { danger: true }]) {
      setEnv('1');
      const Game = await fresh();
      const s = stage(Game, opts);
      Game.agencyTick();
      assert.ok(!s.havenTicks.includes(s.ids[0]),
        JSON.stringify(opts) + ' blocks HavenTick');
      assert.strictEqual(stats(s).firstContactSweeps || 0, 0);
    }
  });
  await aok('armed: ask gates still block (pantry<3; no companion)', async () => {
    setEnv('1');
    let Game = await fresh();
    let s = stage(Game, { pantry: 2 });
    Game.agencyTick();
    assert.ok(s.havenTicks.includes(s.ids[0]), 'ask evaluated');
    assert.strictEqual(stats(s).firstContactSweeps || 0, 0, 'food gate blocks');
    assert.ok((stats(s).firstContactBlocks || 0) >= 1, 'block counted');
    Game = await fresh();
    s = stage(Game);
    const p = Game.getPerson(s.ids[1]); p.items = []; p.equipped = {};
    Game.agencyState().profiles[s.ids[1]] = 'homebody';
    Game.agencyTick();
    assert.strictEqual(stats(s).firstContactSweeps || 0, 0, 'companion gate blocks');
    assert.ok((stats(s).firstContactNoCompanion || 0) >= 1, 'noCompanion counted');
    assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder not sent solo');
  });
  await aok('armed: bypass-only holder gets no lottery/depart fallthrough', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { pantry: 2 }); // ask blocks; fallthrough would risk lottery
    let departCalls = 0;
    const origDepart = Game.winPlanDepart;
    if (origDepart) Game.winPlanDepart = function () { departCalls++; return origDepart.apply(Game, arguments); };
    for (let i = 0; i < 5; i++) Game.agencyTick();
    assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder never lottery-launched');
  });
  ok('guard form: opt-in ===1 with typeof guard under W5SEEK', () => {
    const src = require('fs').readFileSync(
      path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8');
    assert.ok(/typeof process !== 'undefined' && process\.env &&\s*\n?\s*process\.env\.W5SEEK === '1' && process\.env\.HOLDERBYPASS === '1'/.test(src),
      'house opt-in form');
    assert.ok(!/HOLDERBYPASS !== '0'/.test(src), 'not default-ON form');
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true,
      unlockDay: 60, sitDay: 95, sat: true, facedEver: 2, facedAtSit: 2,
      deedMetAtSit: true, deedMetDay: 70, windowDays: 36,
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 11, residual: 0 },
      subs: { 'gate-never-asked/profile': 8 }, days: [], fitHolderDays: 30,
      zeroFitHolder: false, sweeps: 1, voices: 1, blocks: 1, noCompanion: 0,
      initStamps: 1, holderBypassTicks: 0,
      sweepLines: [], stampLines: [{ day: 60, line: 'x' }],
      starvation: 0, deaths: 80, villageDeaths: 80, personDeaths: 5,
      holderProfiles: { a: 'forager' }, errors: 0, errorList: [] }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed',
      buckets: { 'deed-met': 25, 'sweep-fired': 2, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 6, residual: 0 },
      subs: { 'gate-never-asked/profile': 1 },
      sweeps: 2, voices: 2, holderBypassTicks: 9 }, over || {}));
  }
  ok('analyzer GO fixture (never-asked 11 -> 6, profile 8 -> 1)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false);
  });
  ok('analyzer mechanism vacuous identity = NO-GO + pilotKill', () => {
    const v = AN.verdict([row()], [armedRow({ holderBypassTicks: 0 })]);
    assert.strictEqual(v.mechanism, false);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer profile-sub not down = mechanism fail', () => {
    const v = AN.verdict([row()], [armedRow({
      subs: { 'gate-never-asked/profile': 8 } })]);
    assert.strictEqual(v.mechanism, false);
  });
  ok('analyzer total deaths +4% breach (3% bar) = NO-GO', () => {
    // village/run +1.0 passes at n=1 (80 -> 81) but total +4% fails:
    // use 2 rows/leg so per-run stays inside while total breaches.
    const c = [row(), row({ seed: 2 })];
    const a = [armedRow({ deaths: 83, villageDeaths: 81 }),
      armedRow({ seed: 2, deaths: 83, villageDeaths: 81 })];
    const v = AN.verdict(c, a);
    assert.strictEqual(v.deathsVillage, true);
    assert.strictEqual(v.deathsTotal, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer lost up = guardrail fail', () => {
    const v = AN.verdict([row()], [armedRow({ lost: true })]);
    assert.strictEqual(v.guardrails, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer residual = INVALID', () => {
    const v = AN.verdict([row()], [armedRow({
      buckets: { 'deed-met': 25, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 1, 'gate-never-asked': 6, residual: 1 } })]);
    assert.strictEqual(v.verdict, 'INVALID');
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
