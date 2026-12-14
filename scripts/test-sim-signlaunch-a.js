// test-sim-signlaunch-a.js — proof for sign + launch
// together (arm sim-signlaunch-a), layered on
// MEETSUPPLY=1+W5SEEK=1+SIGNSCHOLAR=1: fresh usable sign +
// deed-unmet actively launches a directed pair from the
// Haven tick; stale/Haven-tile/deed-met/no-sign/cooldown
// do not; wounded-holder and starving-village gates block;
// no-companion never launches solo; SIGNLAUNCH=0/unset
// exact old incl. planted fresh-sign broken control;
// layer-missing inert; launch-reason voice truthful
// (source/species/direction/age/faced count, first person
// when source==speaker); analyzer verdict fixtures incl.
// broken controls.
// Usage: SEED=777188 node scripts/test-sim-signlaunch-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'signlaunch-analyze-20261211'));
const DRV = require(path.join(__dirname, 'signlaunch-driver-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777188', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'signlaunch-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
// Stage: armed w5seek holder (party stage) + one
// old-eligible companion (ranger, trust 20, armed) at
// Haven; everyone else trust 0. Wave 5 staged released and
// pantry staged adequate — the deed-window conditions the
// lever reads; individual fixtures override them.
function stage(Game) {
  const v = Game.state.village;
  const holder = v.roster.find(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 &&
    (Game.npcRangeProfile(x) === 'wanderer' || Game.npcRangeProfile(x) === 'explorer'));
  const companion = v.roster.find(x => x !== holder && x !== Game.villagerId &&
    (Game.npcRangeProfile(x) === 'wanderer' || Game.npcRangeProfile(x) === 'explorer') &&
    Game.npcMaxDist(x) >= 1);
  assert.ok(holder && companion, 'holder+companion fixture');
  v.trust = v.trust || {};
  for (const vid of v.roster) v.trust[vid] = vid === companion ? 20 : 0;
  v.winPlan = v.winPlan || {};
  v.winPlan[holder] = { stage: 'party', target: null, needWave: 5, w5seek: true,
    node: null, party: [], sinceDay: 0, holdSinceDay: -1 };
  arm(Game, holder); arm(Game, companion);
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.unlockedWave = () => 5;
  Game.pantryDaysEstimate = () => 10;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  return { holder, companion, says, v, hx, hy, plan: v.winPlan[holder] };
}
function expedOf(Game, vid) {
  return ((((Game.state.village || {}).agency || {}).exped) || {})[vid] || null;
}
function plantSign(Game, v, source, ageDays, hx, hy, atHaven) {
  const day = Game.state.scholar.day;
  const x = atHaven ? hx : (hx <= 4 ? hx + 3 : hx - 3);
  const y = hy;
  v.meetSigns = [{ mid: 'editor', x, y, day: day - ageDays, source, kind: 'met' }];
  return v.meetSigns[0];
}
function setArmed(signlaunch) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  if (signlaunch === undefined) delete process.env.SIGNLAUNCH;
  else process.env.SIGNLAUNCH = signlaunch;
}

(async () => {
  ok('flags: substrate both legs, SIGNLAUNCH only delta', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.SIGNLAUNCH, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'WAITFULL', 'CAPFIRST'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.SIGNLAUNCH, '1');
    assert.strictEqual(process.env.SIGNSCHOLAR, '1');
    assert.strictEqual(process.env.MEETSUPPLY, '1');
  });

  await aok('armed fresh sign + deed-unmet: Haven tick launches directed pair, truthful voice', async () => {
    setArmed('1');
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy, plan } = stage(Game);
    const other = v.roster.find(x => x !== holder && x !== companion && x !== Game.villagerId);
    const sign = plantSign(Game, v, other, 3, hx, hy);
    Game.winPlanHavenTick(holder, hx, hy);
    const ex = expedOf(Game, holder), exc = expedOf(Game, companion);
    assert.ok(ex && exc, 'pair out');
    assert.strictEqual(ex.tx, sign.x); assert.strictEqual(ex.ty, sign.y);
    assert.strictEqual(exc.tx, sign.x); assert.strictEqual(exc.ty, sign.y);
    assert.ok(ex.meetSign && ex.meetSign.mid === 'editor' && ex.meetSign.source === other);
    assert.ok(exc.meetSign, 'companion stamped');
    assert.strictEqual(plan.stage, 'hunt');
    assert.deepStrictEqual(plan.party, [companion]);
    const st = v.winPlanStats;
    assert.strictEqual(st.signLaunchLaunches, 1);
    assert.strictEqual(st.signLaunchVoices, 1);
    assert.strictEqual(st.meetDirectedLaunches, 1);
    assert.strictEqual(st.meetDirectedDeedUnmet, 1);
    assert.strictEqual(v.meetDirectedLastDay, Game.state.scholar.day);
    const lines = says.filter(s => AN.SIGNLAUNCH_RE.test(s));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    const srcName = Game.getPerson(other).name.split(' ')[0];
    const compName = Game.getPerson(companion).name.split(' ')[0];
    const dir = sign.x > hx ? 'east' : 'west';
    assert.ok(lines[0].includes(srcName), lines[0]);
    assert.ok(lines[0].includes(compName), lines[0]);
    assert.ok(lines[0].includes(dir), lines[0]);
    assert.ok(lines[0].includes('3 days ago'), lines[0]);
    assert.ok(lines[0].includes('faced none'), lines[0]);
    assert.ok(!AN.SIGNLAUNCH_SELF_RE.test(lines[0]), lines[0]);
    console.log('  launch:', lines[0]);
  });

  await aok('first-person + companion-source voice; faced=1 numeral truthful', async () => {
    setArmed('1');
    const Game = await fresh();
    const { holder, companion, says, v, hx, hy } = stage(Game);
    Game.state.scholar.prog = Game.state.scholar.prog || {};
    Game.state.scholar.prog.deeds = { wavesFaced: { spoiler: 5 } };
    plantSign(Game, v, holder, 1, hx, hy);
    Game.winPlanHavenTick(holder, hx, hy);
    assert.ok(expedOf(Game, holder), 'launched');
    const lines = says.filter(s => AN.SIGNLAUNCH_RE.test(s));
    assert.strictEqual(lines.length, 1, JSON.stringify(says));
    assert.ok(/\bI met\b/.test(lines[0]), lines[0]);
    assert.ok(lines[0].includes('yesterday'), lines[0]);
    assert.ok(lines[0].includes('only one kind'), lines[0]);
    assert.ok(!AN.SIGNLAUNCH_SELF_RE.test(lines[0]), lines[0]);
    console.log('  first-person:', lines[0]);
    const Game2 = await fresh();
    const s2 = stage(Game2);
    plantSign(Game2, s2.v, s2.companion, 2, s2.hx, s2.hy);
    Game2.winPlanHavenTick(s2.holder, s2.hx, s2.hy);
    const lines2 = s2.says.filter(s => AN.SIGNLAUNCH_RE.test(s));
    assert.strictEqual(lines2.length, 1, JSON.stringify(s2.says));
    assert.ok(/\bYou met\b/.test(lines2[0]), lines2[0]);
    console.log('  companion-source:', lines2[0]);
  });

  await aok('refusals: stale / Haven-tile / deed-met / no sign / cooldown do not launch', async () => {
    const cases = [
      ['stale', (Game, s) => plantSign(Game, s.v, s.companion, 20, s.hx, s.hy)],
      ['haven-tile', (Game, s) => plantSign(Game, s.v, s.companion, 2, s.hx, s.hy, true)],
      ['deed-met', (Game, s) => {
        plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
        Game.state.scholar.prog = Game.state.scholar.prog || {};
        Game.state.scholar.prog.deeds = { wavesFaced: { editor: 5, spoiler: 5 } };
      }],
      ['no-sign', () => {}],
      ['cooldown', (Game, s) => {
        plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
        s.v.meetDirectedLastDay = Game.state.scholar.day - 3;
      }],
      ['standing-stage', (Game, s) => {
        plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
        s.plan.stage = 'standing';
      }],
    ];
    for (const [name, setup] of cases) {
      setArmed('1');
      const Game = await fresh();
      const s = stage(Game);
      setup(Game, s);
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.ok(!expedOf(Game, s.holder), name + ': holder stays');
      assert.ok(!expedOf(Game, s.companion), name + ': companion stays');
      assert.ok(!(s.v.winPlanStats || {}).signLaunchLaunches, name + ': no launch stat');
      assert.strictEqual(s.says.filter(x => AN.SIGNLAUNCH_RE.test(x)).length, 0, name + ': silent');
    }
    // cooldown boundary: exactly 7 days since directed = launch allowed
    setArmed('1');
    const Game = await fresh();
    const s = stage(Game);
    plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
    s.v.meetDirectedLastDay = Game.state.scholar.day - 7;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(expedOf(Game, s.holder), 'cooldown boundary launches');
  });

  await aok('gates: wounded holder and starving village block; no companion never solo', async () => {
    // wounded holder, no medicine, no healer
    setArmed('1');
    let Game = await fresh();
    let s = stage(Game);
    plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
    s.v.health = s.v.health || {};
    s.v.health[s.holder] = 30;
    Game.stashState = () => ({ medicine: [] });
    Game.campHealerId = () => null;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'wounded holder stays');
    assert.strictEqual(s.v.winPlanStats.signLaunchBlocks, 1);
    // sick companion + no other eligible: holder never goes solo
    setArmed('1');
    Game = await fresh();
    s = stage(Game);
    plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
    s.v.sick = s.v.sick || {};
    s.v.sick[s.companion] = true;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'no solo launch');
    assert.strictEqual(s.v.winPlanStats.signLaunchNoCompanion, 1);
    // starving village: pantry < 3 days
    setArmed('1');
    Game = await fresh();
    s = stage(Game);
    plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
    Game.pantryDaysEstimate = () => 1;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(!expedOf(Game, s.holder), 'starving village feeds itself first');
    assert.strictEqual(s.v.winPlanStats.signLaunchBlocks, 1);
    // pantry boundary = 3 launches
    setArmed('1');
    Game = await fresh();
    s = stage(Game);
    plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
    Game.pantryDaysEstimate = () => 3;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.ok(expedOf(Game, s.holder), 'pantry boundary launches');
  });

  await aok('identity broken control: SIGNLAUNCH=0/unset planted fresh sign = exact old', async () => {
    for (const val of ['0', undefined]) {
      setArmed(val);
      const Game = await fresh();
      const s = stage(Game);
      plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.ok(!expedOf(Game, s.holder), 'no launch val=' + val);
      assert.ok(!expedOf(Game, s.companion), 'companion stays val=' + val);
      assert.strictEqual(s.plan.stage, 'party');
      assert.strictEqual(s.plan.signLaunchTryDay, undefined, 'no try stamp');
      assert.strictEqual(s.v.meetDirectedLastDay, undefined, 'no cooldown stamp');
      assert.ok(!(s.v.winPlanStats || {}).signLaunchLaunches);
      assert.ok(!(s.v.winPlanStats || {}).signLaunchBlocks);
      assert.strictEqual(s.says.filter(x => AN.SIGNLAUNCH_RE.test(x)).length, 0);
    }
  });

  await aok('inert: SIGNLAUNCH=1 with MEETSUPPLY=0 or W5SEEK=0 does not launch', async () => {
    for (const [w5, meet] of [['1', '0'], ['0', '1']]) {
      process.env.W5SEEK = w5; process.env.MEETSUPPLY = meet;
      process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
      process.env.SIGNLAUNCH = '1';
      const Game = await fresh();
      const s = stage(Game);
      plantSign(Game, s.v, s.companion, 2, s.hx, s.hy);
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.ok(!expedOf(Game, s.holder), 'inert w5=' + w5 + ' meet=' + meet);
      assert.ok(!(s.v.winPlanStats || {}).signLaunchLaunches);
    }
  });

  ok('analyzer verdict fixtures: GO shape passes, deed-flat + mechanism-flat broken controls NO-GO', () => {
    const row = (over) => Object.assign({
      nationalEver: true, regionalEver: true, lesserEver: true, fullEver: false,
      satEver: true, seatKind: 'lesser', won: true, maxWave: 5, gameDays: 90,
      villageLost: false, vpDeaths: 5, starv: 0, deaths: 80, errors: 0,
      path: 'beloved', primary: 'x', subflags: [],
      seek: { eligible: true, holderDays: 10, w5seekHolderDays: 10, partyStageDays: 5,
        huntStageDays: 5, directed: 2, incidental: 0, launches: 10, facedEnd: 1,
        voice: [], gateSeek: 0, gateW5seek: 0, gateAvoid: 0, ask: [], meetVoice: [],
        meetMaxPerDay: 0, signsEver: 0, meetSignsNoted: 0, meetDirected: 0,
        meetVoices: 0, meetStaleVoices: 0, meetSignGroundPicks: 0,
        meetEmptyReturns: 0, scholarSignsNoted: 0, scholarHavenSigns: 0,
        meetDirectedScholarSign: 0, meetDirectedDeedUnmet: 0,
        meetFirstPersonVoices: 0, selfThirdLines: 0, dpLaunches: 0,
        signLaunchLaunches: 0, signLaunchVoices: 0, signLaunchBlocks: 0,
        signLaunchNoCompanion: 0, signLaunchVoiceLines: 0 },
    }, over || {});
    const control = Array.from({ length: 16 }, () => row());
    const armedRow = () => { const r = row(); r.seek = Object.assign({}, r.seek, {
      facedEnd: 2, meetDirected: 1, meetDirectedDeedUnmet: 1,
      signLaunchLaunches: 1, signLaunchVoices: 1, signLaunchVoiceLines: 1 }); return r; };
    const armed = Array.from({ length: 16 }, armedRow);
    const v = AN.verdict(control, armed);
    assert.strictEqual(v.go, true, JSON.stringify({ gate: v.gate, primary: v.primaryFaced,
      mech: v.mechanism, voice: v.voice, id: v.identity, guard: v.guardrails }));
    const flat = Array.from({ length: 16 }, () => { const r = armedRow(); r.seek.facedEnd = 1; return r; });
    assert.strictEqual(AN.verdict(control, flat).primaryFaced, false);
    assert.strictEqual(AN.verdict(control, flat).go, false);
    const noMech = Array.from({ length: 16 }, (x, i) => {
      const r = armedRow();
      if (i >= 3) { r.seek.meetDirectedDeedUnmet = 0; }
      return r;
    });
    assert.strictEqual(AN.verdict(control, noMech).mechanism, false,
      'directed-unmet seeds 3/16 < 4 bar');
    assert.strictEqual(AN.verdict(control, noMech).go, false);
    const guard = Array.from({ length: 16 }, () => { const r = armedRow(); r.starv = 1; return r; });
    assert.strictEqual(AN.verdict(control, guard).guardrails, false, 'starvation up breaks guardrail');
  });

  console.log(pass + '/' + pass + ' signlaunch proof checks passed');
})().catch(e => { console.error(e); process.exit(1); });
