// test-sim-askvoice-a.js — proof for faced-aware ask wording
// + voiced residual companion block (arm sim-askvoice-a):
// ASKVOICE=1 ask pool matches deed-ledger faced 0/1/>=2,
// residual dawn-ask block voiced <=1/day village-wide only
// on the true no-companion residual, ASKVOICE=0/unset exact
// old lines + silent block, guard form, no RNG, analyzer bars.
// Fixtures stage encounter gear (armed+armored, party stage)
// as a wave-5 village holder would carry.
// Usage: node scripts/test-sim-askvoice-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'askvoice-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'askvoice-proof' });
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
// widened-only forager by default; rest homebody trust 5.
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
  a.profiles[ids[1]] = opts.compProfile || 'forager';
  for (const vid of v.roster) {
    const p = Game.getPerson(vid);
    if (p) { p.items = []; p.equipped = {}; }
  }
  arm(Game, ids[0]); arm(Game, ids[1]);
  if (opts.holderUnarmed) {
    const p = Game.getPerson(ids[0]); p.items = []; p.equipped = {};
  }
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
  // Deed ledger faced count (deedFaced5 source).
  const sch = Game.state.scholar;
  sch.prog = sch.prog || {}; sch.prog.deeds = sch.prog.deeds || {};
  sch.prog.deeds.wavesFaced = {};
  for (let i = 0; i < (opts.faced || 0); i++)
    sch.prog.deeds.wavesFaced['prod_' + i] = 5;
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.tableSeat = () => ({ seat: 'none',
    detail: opts.seatW5 === null ? {} : { w5: opts.seatW5 != null ? opts.seatW5 : (opts.faced || 0) } });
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
function setEnv(av) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.HOLDERBYPASS = '1';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  process.env.FIRSTCONTACT = '1'; process.env.RANGERSTAMP = '0';
  process.env.DEEDPARTY = '1';
  delete process.env.INITSTAMP; delete process.env.FRAGILESWEEP;
  if (av === undefined) delete process.env.ASKVOICE;
  else process.env.ASKVOICE = av;
}
function stats(s) { return s.v.winPlanStats || {}; }
const OLD_LINES = [
  /asks .* straight out: "The ledger wants a second Producer faced, and I won't meet one alone\. Walk with me\?"/,
  /"I need somebody beside me when a Producer looks at us," .* says to .*\. "Meeting one counts, even if we run\."/,
  /finds .* at Haven\. "The full seat wants two Producers faced\. Come and be seen by one with me/,
];

(async () => {
  for (const faced of [0, 1, 2]) {
    await aok('ASKVOICE=1 faced ' + faced + ': ask wording matches ledger, pair walks', async () => {
      setEnv('1');
      const Game = await fresh();
      // faced>=2: w5seekTick stands holder down when seat detail
      // reports deed met, so dawn ask normally never fires there;
      // pool covers seat-detail-absent / depart-path races. Stage
      // seat detail absent, ledger faced 2.
      const s = stage(Game, { faced, seatW5: faced >= 2 ? null : faced });
      Game.agencyTick();
      assert.strictEqual(stats(s).deedpartyLaunches, 1,
        'launch ' + JSON.stringify(stats(s)));
      assert.strictEqual(stats(s).deedpartyVoices, 1, 'ask voice counted');
      assert.strictEqual(stats(s).deedpartyBlockVoices || 0, 0, 'no block voice');
      assert.strictEqual(stats(s).deedpartyResidualBlocks || 0, 0, 'no residual');
      const line = s.says.find(t => AN.ASK_RE.test(t));
      assert.ok(line, 'ask line captured: ' + JSON.stringify(s.says));
      assert.strictEqual(AN.claimedClass(line), faced >= 2 ? 2 : faced,
        'claimed class matches faced ' + faced + ': ' + line);
      if (faced >= 2)
        assert.ok(!/ledger wants|full seat wants/.test(line),
          'faced>=2 never claims ledger still wants: ' + line);
      assert.ok(line.includes(Game.npcName(s.ids[0]).split(' ')[0]) &&
        line.includes(Game.npcName(s.ids[1]).split(' ')[0]),
        'voice names both walkers: ' + line);
      assert.ok(Game.agencyState().exped[s.ids[0]] &&
        Game.agencyState().exped[s.ids[1]], 'pair walks');
      console.log('  ask faced' + faced + ': ' + line);
    });
  }
  await aok('ASKVOICE=0 and unset at faced 0: exact old ask line', async () => {
    for (const env of ['0', undefined]) {
      setEnv(env);
      const Game = await fresh();
      const s = stage(Game, { faced: 0 });
      Game.agencyTick();
      assert.strictEqual(stats(s).deedpartyLaunches, 1, 'launch env=' + env);
      const line = s.says.find(t => AN.ASK_RE.test(t));
      assert.ok(line, 'ask line env=' + env);
      assert.ok(OLD_LINES.some(re => re.test(line)),
        'exact old template env=' + env + ': ' + line);
      assert.strictEqual(stats(s).deedpartyBlockVoices || 0, 0);
      console.log('  old env=' + env + ': ' + line);
    }
  });
  await aok('ASKVOICE=1 residual: nobody can walk -> block voiced once, holder stays', async () => {
    setEnv('1');
    const Game = await fresh();
    const s = stage(Game, { faced: 0, compTrust: 5 });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyLaunches || 0, 0, 'no launch');
    assert.ok((stats(s).deedpartyResidualBlocks || 0) >= 1,
      'residual counted ' + JSON.stringify(stats(s)));
    assert.strictEqual(stats(s).deedpartyBlockVoices, 1, 'block voice once');
    const line = s.says.find(t => AN.BLOCK_RE.test(t));
    assert.ok(line, 'block line captured: ' + JSON.stringify(s.says));
    assert.ok(line.includes(Game.npcName(s.ids[0]).split(' ')[0]),
      'block names holder: ' + line);
    assert.ok(!Game.agencyState().exped[s.ids[0]], 'holder not sent solo');
    console.log('  block: ' + line);
  });
  await aok('ASKVOICE=0 residual: counted, silent (exact old)', async () => {
    setEnv('0');
    const Game = await fresh();
    const s = stage(Game, { faced: 0, compTrust: 5 });
    Game.agencyTick();
    assert.ok((stats(s).deedpartyResidualBlocks || 0) >= 1, 'residual counted');
    assert.strictEqual(stats(s).deedpartyBlockVoices || 0, 0, 'no block voice');
    assert.ok(!s.says.some(t => AN.BLOCK_RE.test(t)), 'no block line');
  });
  await aok('no spurious block: old-supply day and unarmed holder', async () => {
    setEnv('1');
    let Game = await fresh();
    let s = stage(Game, { faced: 0, compProfile: 'wanderer', compTrust: 20 });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyResidualBlocks || 0, 0, 'old supply: no residual');
    assert.strictEqual(stats(s).deedpartyBlockVoices || 0, 0, 'old supply: no block voice');
    Game = await fresh();
    s = stage(Game, { faced: 0, compTrust: 5, holderUnarmed: true });
    Game.agencyTick();
    assert.strictEqual(stats(s).deedpartyResidualBlocks || 0, 0, 'unarmed: no residual');
    assert.strictEqual(stats(s).deedpartyBlockVoices || 0, 0, 'unarmed: no block voice');
  });
  ok('guard form: ASKVOICE opt-in ===1 typeof guard under deedpartyOn', () => {
    const src = require('fs').readFileSync(
      path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
    assert.ok(/function askvoiceOn\(\) \{\s*\n\s*try \{ return deedpartyOn\(\) && typeof process !== 'undefined' && process\.env && process\.env\.ASKVOICE === '1'/.test(src),
      'house opt-in form layered under deedpartyOn');
    assert.ok(!/ASKVOICE !== '0'/.test(src), 'not default-ON form');
  });
  ok('no RNG in ask/block voice functions', () => {
    const src = require('fs').readFileSync(
      path.join(__dirname, '..', 'src', 'js', 'win-plan.js'), 'utf8');
    const a = src.indexOf('function deedpartyAskVoice');
    const b = src.indexOf('// DEEDPARTY dawn ask');
    assert.ok(a > 0 && b > a, 'voice span found');
    assert.ok(!/Math\.random/.test(src.slice(a, b)), 'deterministic hash only');
  });
  ok('claimedClass: all faced pools + old templates', () => {
    assert.strictEqual(AN.claimedClass("we've faced none yet"), 0);
    assert.strictEqual(AN.claimedClass('Not one Producer faced yet'), 0);
    assert.strictEqual(AN.claimedClass('One Producer faced, one to go'), 1);
    assert.strictEqual(AN.claimedClass('a second Producer faced'), 1);
    assert.strictEqual(AN.claimedClass('The ledger wants a second Producer faced'), 1);
    assert.strictEqual(AN.claimedClass('already counts two Producers faced'), 2);
    assert.strictEqual(AN.claimedClass('The deed is met — two different Producers faced'), 2);
    assert.strictEqual(AN.claimedClass('Meeting one counts, even if we run'), null);
  });
  // ---- analyzer fixtures ----
  const ask6 = [
    { day: 61, faced5: 0, claimed: 0, line: 'H asks N: faced none yet alpha walk' },
    { day: 62, faced5: 0, claimed: 0, line: 'H says beside me bravo faced none yet' },
    { day: 63, faced5: 1, claimed: 1, line: 'H asks N: one to go charlie second' },
    { day: 64, faced5: 1, claimed: 1, line: 'H finds N delta one kind faced' },
    { day: 65, faced5: 2, claimed: 2, line: 'H asks N: deed is met echo walk' },
    { day: 66, faced5: 3, claimed: 2, line: 'H finds N foxtrot already faced' },
  ];
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: true, wave5: true,
      unlockDay: 60, sitDay: 95, sat: true, facedEver: 3, facedAtSit: 2,
      deedMetAtSit: true, deedMetDay: 70, windowDays: 36,
      buckets: { 'deed-met': 20, 'sweep-fired': 1, 'no-fit-holder': 1,
        'fresh-sign': 2, 'sweep-blocked': 4, 'gate-never-asked': 8, residual: 0 },
      subs: { 'sweep-blocked/companion': 4 }, days: [], fitHolderDays: 30,
      zeroFitHolder: false, sweeps: 1, voices: 1, blocks: 4, noCompanion: 4,
      initStamps: 1, holderBypassTicks: 9, deedpartyLaunches: 6,
      deedpartyWidened: 6, deedpartyFallbacks: 0, deedpartyVoices: 6,
      deedpartyResidualBlocks: 1, deedpartyBlockVoices: 0,
      residualDays: [60], blockLines: [],
      sweepLines: [], stampLines: [{ day: 60, line: 'x' }],
      askLines: ask6.map(s => ({ ...s })),
      starvation: 0, deaths: 80, villageDeaths: 80, personDeaths: 5,
      holderProfiles: { a: 'forager' }, errors: 0, errorList: [] }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed', deedpartyBlockVoices: 1,
      blockLines: [{ day: 60, faced5: 0, line: 'Nobody asked can walk' }] },
      over || {}));
  }
  ok('analyzer GO fixture (truth+block+identity+variety)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false);
  });
  ok('analyzer truth mismatch = NO-GO + pilotKill', () => {
    const bad = ask6.map(s => ({ ...s }));
    bad[0] = { ...bad[0], claimed: 1 };
    const v = AN.verdict([row()], [armedRow({ askLines: bad })]);
    assert.strictEqual(v.truth, false);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer identity divergence = NO-GO + pilotKill', () => {
    const v = AN.verdict([row()], [armedRow({ deaths: 81 })]);
    assert.strictEqual(v.identity, false);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer spurious block day = block fail', () => {
    const v = AN.verdict([row()], [armedRow({
      blockLines: [{ day: 61, faced5: 0, line: 'Nobody asked can walk' }] })]);
    assert.strictEqual(v.spurious, true);
    assert.strictEqual(v.block, false);
    assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer low contact = INSUFFICIENT-DATA not GO', () => {
    const few = ask6.slice(0, 2);
    const v = AN.verdict(
      [row({ askLines: few, deedpartyVoices: 2, deedpartyLaunches: 2, deedpartyWidened: 2 })],
      [armedRow({ askLines: few, deedpartyVoices: 2, deedpartyLaunches: 2, deedpartyWidened: 2 })]);
    assert.strictEqual(v.insufficient, true);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
