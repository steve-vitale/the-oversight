// test-sim-windowrestraint-a.js — proof for window-aware
// FRAGILESWEEP restraint (arm sim-windowrestraint-a):
// WINDOWRESTRAINT unset/=0 exact-old (withhold, no
// streak state), armed override only in window
// (streak>=2, 3<=pantry<7, deed unmet), no override
// deed-met/pantry-fine/pd<3/streak<2, voice truthful;
// analyzer fixtures for frozen bars. Average encounter
// gear (spear+bark armor, initstamp fixture gear).
// Usage: node scripts/test-sim-windowrestraint-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'windowrestraint-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'windowrestraint-proof' });
  await quietLog(async () => { await setupGame(Game); });
  return Game;
}
function arm(Game, vid) {
  const p = Game.getPerson(vid);
  p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
  p.equipped = Object.assign({}, p.equipped,
    { melee: { itemId: 'hunting_spear' }, body: { itemId: 'bark_armor' } });
}
function disarm(Game, vid) {
  const p = Game.getPerson(vid);
  if (!p) return;
  p.items = (p.items || []).filter(i => {
    const id = i && (i.itemId || i.id || i);
    return id !== 'hunting_spear' && id !== 'bark_armor';
  });
  p.equipped = {};
}
function setEnv(wr, fc, fs_) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  delete process.env.INITSTAMP;
  process.env.FIRSTCONTACT = fc === undefined ? '1' : fc;
  process.env.FRAGILESWEEP = fs_ === undefined ? '1' : fs_;
  if (wr === undefined) delete process.env.WINDOWRESTRAINT;
  else process.env.WINDOWRESTRAINT = wr;
}
// Stage: fit w5seek holder + armed Haven companion (ranger
// profile, trust 40), everyone else disarmed/low-trust,
// uw5, faced param, no signs, pantry ample.
function stage(Game, faced) {
  const v = Game.state.village;
  const walkers = v.roster.filter(x => x !== Game.villagerId &&
    Game.npcMaxDist(x) >= 1 && Game.getPerson(x) && !Game.getPerson(x).dead);
  assert.ok(walkers.length >= 3, 'need >=3 walkers, got ' + walkers.length);
  const holder = walkers[0], comp = walkers[1];
  for (const vid of v.roster) disarm(Game, vid);
  arm(Game, holder); arm(Game, comp);
  v.health = v.health || {}; v.sick = v.sick || {}; v.away = v.away || {};
  v.trust = v.trust || {};
  for (const vid of v.roster) {
    v.health[vid] = 100; delete v.sick[vid]; delete v.away[vid]; v.trust[vid] = 5;
  }
  v.trust[comp] = 40;
  v.winPlan = { [holder]: { stage: 'party', target: null, needWave: 5,
    w5seek: true, node: null, party: [], sinceDay: 0, holdSinceDay: -1 } };
  v.meetSigns = [];
  delete v.firstContactLastDay;
  const says = [];
  Game.say = t => { if (typeof t === 'string') says.push(t); };
  Game.unlockedWave = () => 5;
  Game.pantryDaysEstimate = () => 10;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  Game.npcNode = () => ({ nx: hx, ny: hy });
  Game.isEngaged = () => false;
  const origProf = Game.npcRangeProfile ? Game.npcRangeProfile.bind(Game) : null;
  Game.npcRangeProfile = vid => (vid === comp || vid === holder) ? 'explorer'
    : (origProf ? origProf(vid) : 'homebody');
  Game.state.scholar = Game.state.scholar || {};
  Game.state.scholar.day = 80;
  Game.state.scholar.prog = Game.state.scholar.prog || {};
  Game.state.scholar.prog.deeds = { wavesFaced: faced >= 1 ? { editor: 5 } : {} };
  if (faced >= 2) Game.state.scholar.prog.deeds.wavesFaced.rerun = 5;
  return { holder, comp, says, v, hx, hy };
}
function stats(Game) { return Game.state.village.winPlanStats || {}; }
function expedOf(Game, vid) {
  try { const a = Game.agencyState(); return a && a.exped ? a.exped[vid] : null; }
  catch (e) { return null; }
}
(async () => {
  await aok('gate exact-old: WINDOWRESTRAINT unset/=0 fragile withholds, no streak state', async () => {
    for (const wr of [undefined, '0']) {
      setEnv(wr);
      const Game = await fresh(); const s = stage(Game, 0);
      Game.pantryDaysEstimate = () => 5;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      Game.state.scholar.day = 81;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      Game.state.scholar.day = 82;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.strictEqual(stats(Game).fragileSweepWithheld, 3, 'wr=' + wr);
      assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
      assert.strictEqual(stats(Game).windowOverrideSweeps || 0, 0);
      assert.strictEqual(s.v.winPlan[s.holder].windowHeldDays, undefined, 'no new state');
      assert.ok(!expedOf(Game, s.holder));
      assert.ok(!s.says.some(t => /window is closing/.test(t)));
    }
  });
  await aok('armed streak<2: first two fragile asks withhold, streak counts', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1);
    assert.strictEqual(s.v.winPlan[s.holder].windowHeldDays, 1);
    Game.state.scholar.day = 81;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 2);
    assert.strictEqual(s.v.winPlan[s.holder].windowHeldDays, 2);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('armed override: third fragile ask sweeps, voiced truthfully, streak resets', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    Game.state.scholar.day = 81;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    Game.state.scholar.day = 82;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).windowOverrideSweeps, 1, JSON.stringify(stats(Game)));
    assert.strictEqual(stats(Game).windowOverrideVoices, 1);
    assert.strictEqual(stats(Game).firstContactSweeps, 1);
    assert.strictEqual(stats(Game).firstContactVoices || 0, 0, 'override voice replaces sweep voice');
    assert.strictEqual(stats(Game).fragileSweepWithheld, 2);
    assert.ok(expedOf(Game, s.holder) && expedOf(Game, s.comp), 'pair ranges');
    assert.strictEqual(s.v.winPlan[s.holder].windowHeldDays, 0, 'streak reset on launch');
    const lines = s.says.filter(t => /window is closing/.test(t));
    assert.strictEqual(lines.length, 1, JSON.stringify(s.says));
    assert.ok(lines[0].includes(Game.npcName(s.holder)), 'names holder: ' + lines[0]);
    assert.ok(lines[0].includes(Game.npcName(s.comp)), 'names companion: ' + lines[0]);
    assert.ok(/2 days/.test(lines[0]) && /5 days/.test(lines[0]),
      'true held count + true pantry days: ' + lines[0]);
    assert.ok(/faced none/.test(lines[0]), 'truthful faced phrase');
    assert.ok(!/Producer country|sign of|faced two/.test(lines[0]), 'claims no sign/deed');
  });
  await aok('no override pd<3: hard floor holds even with streak>=2', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.winPlan[s.holder].windowHeldDays = 3;
    Game.pantryDaysEstimate = () => 2;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1);
    assert.strictEqual(stats(Game).windowOverrideSweeps || 0, 0);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('no override pantry fine: ordinary sweep, streak resets, no override voice', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.winPlan[s.holder].windowHeldDays = 3;
    Game.pantryDaysEstimate = () => 10;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps, 1);
    assert.strictEqual(stats(Game).firstContactVoices, 1);
    assert.strictEqual(stats(Game).windowOverrideSweeps || 0, 0);
    assert.strictEqual(s.v.winPlan[s.holder].windowHeldDays, 0);
    assert.ok(!s.says.some(t => /window is closing/.test(t)));
  });
  await aok('no override deed met: faced=2 ask never fires', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 2);
    s.v.winPlan[s.holder].windowHeldDays = 3;
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.strictEqual(stats(Game).windowOverrideSweeps || 0, 0);
    assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('inert without substrate: FRAGILESWEEP=0 or FIRSTCONTACT=0, nothing fires', async () => {
    for (const [fc, fs_] of [['1', '0'], ['0', '1']]) {
      setEnv('1', fc, fs_);
      const Game = await fresh(); const s = stage(Game, 0);
      s.v.winPlan[s.holder].windowHeldDays = 3;
      Game.pantryDaysEstimate = () => 5;
      if (fs_ === '0') {
        // unrestrained sweep proceeds as old FIRSTCONTACT
        Game.winPlanHavenTick(s.holder, s.hx, s.hy);
        assert.strictEqual(stats(Game).firstContactSweeps, 1);
        assert.strictEqual(stats(Game).windowOverrideSweeps || 0, 0);
      } else {
        Game.winPlanHavenTick(s.holder, s.hx, s.hy);
        assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
        assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
        assert.ok(!expedOf(Game, s.holder));
      }
      assert.ok(!s.says.some(t => /window is closing/.test(t)));
    }
  });
  // ---- analyzer fixtures (frozen windowrestraint bars) ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true, sat: true,
      facedEver: 1, facedCapped2: 1, deedMetAtSit: false, noContactDays: 10,
      classes: { timing: 0, supply: 5, ranging: 5, perception: 0 },
      uw5DeedUnmetDays: 10, firstContactLag: 9,
      sweeps: 1, voices: 1, blocks: 0, noCompanion: 0,
      sweepLines: [{ day: 70, line: 'sweep far west' }], withheld: 6, withheldVoices: 2,
      withheldLines: [{ day: 60, line: 'w' }, { day: 65, line: 'w' }],
      overrideSweeps: 0, overrideVoices: 0, overrideLines: [],
      starvation: 1, deaths: 80, villageDeaths: 80,
      personDeaths: 5, errors: 0, fitHolderDays: 10 }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed', facedEver: 2, facedCapped2: 2,
      deedMetAtSit: true, sweeps: 2, voices: 1,
      sweepLines: [{ day: 62, line: 'window is closing sweep far west' },
        { day: 70, line: 'sweep far west' }],
      withheld: 2, withheldVoices: 1, withheldLines: [{ day: 60, line: 'w' }],
      overrideSweeps: 1, overrideVoices: 1,
      overrideLines: [{ day: 62, line: 'window is closing' }] }, over || {}));
  }
  ok('analyzer GO fixture (override fires, withheld down, deed up, deaths flat)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false); assert.strictEqual(v.extension, true);
  });
  ok('analyzer NO-GO + pilotKill: override invisible', () => {
    const v = AN.verdict([row()], [armedRow({ overrideSweeps: 0, overrideVoices: 0,
      overrideLines: [], voices: 2, withheld: 6 })]);
    assert.strictEqual(v.verdict, 'NO-GO'); assert.strictEqual(v.mechanism, false);
    assert.strictEqual(v.pilotKill, true); assert.strictEqual(v.extension, false);
  });
  ok('analyzer NO-GO: deed/full down even if withheld down', () => {
    const c = [row({ deedMetAtSit: true, fullEver: true })];
    const v = AN.verdict(c, [armedRow({ deedMetAtSit: false, fullEver: false })]);
    assert.strictEqual(v.primary, false); assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer NO-GO: deaths +2.5/run breaches both, pilotKill', () => {
    const c = [row(), row({ seed: 2 })];
    const a = [armedRow({ deaths: 85, villageDeaths: 85 }),
      armedRow({ seed: 2, deaths: 80, villageDeaths: 80 })];
    const v = AN.verdict(c, a);
    assert.strictEqual(v.deaths, false); assert.strictEqual(v.pilotKill, true);
  });
  ok('analyzer primary via withheld-2 + facedCapped retained, deed/full flat', () => {
    const v = AN.verdict([row()], [armedRow({ deedMetAtSit: false,
      facedEver: 1, facedCapped2: 1 })]);
    assert.strictEqual(v.primary, true, JSON.stringify(v));
    assert.strictEqual(v.verdict, 'GO');
  });
  ok('analyzer guardrails: lost up / median +8 breach', () => {
    assert.strictEqual(AN.verdict([row()], [armedRow({ lost: true })]).guardrails, false);
    assert.strictEqual(AN.verdict([row()], [armedRow({ gameDays: 103 })]).guardrails, false);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
