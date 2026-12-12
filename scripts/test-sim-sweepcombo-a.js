// test-sim-sweepcombo-a.js — proof for combined
// FIRSTCONTACT+FRAGILESWEEP enablement (arm
// sim-sweepcombo-a): combo flags off = control path
// exact-old (no sweeps/withheld/voices/state), combo
// on ample sweeps+voices, combo on fragile withholds;
// analyzer fixtures for frozen combo bars. Average encounter gear (spear+bark armor, the
// initstamp fixture gear) on holder + companion.
// Usage: node scripts/test-sim-sweepcombo-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'sweepcombo-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'sweepcombo-proof' });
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
function setEnv(fc, fs_) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  delete process.env.INITSTAMP;
  if (fc === undefined) delete process.env.FIRSTCONTACT;
  else process.env.FIRSTCONTACT = fc;
  if (fs_ === undefined) delete process.env.FRAGILESWEEP;
  else process.env.FRAGILESWEEP = fs_;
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
  await aok('combo OFF exact-old: FIRSTCONTACT=0 FRAGILESWEEP=0, ample+fragile, nothing fires', async () => {
    for (const pd of [10, 5]) {
      setEnv('0', '0');
      const Game = await fresh(); const s = stage(Game, 0);
      Game.pantryDaysEstimate = () => pd;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.strictEqual(stats(Game).firstContactSweeps || 0, 0, 'pd=' + pd);
      assert.strictEqual(stats(Game).firstContactVoices || 0, 0);
      assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
      assert.strictEqual(stats(Game).fragileSweepVoices || 0, 0);
      assert.ok(!expedOf(Game, s.holder), 'holder stays');
      assert.strictEqual(s.v.firstContactLastDay, undefined, 'no cooldown stamped');
      assert.ok(!s.says.some(t => /blind sweep|No blind sweep today|Hold the sweep/.test(t)),
        JSON.stringify(s.says));
    }
  });
  await aok('combo unset exact-old: both flags unset, nothing fires', async () => {
    setEnv(undefined, undefined);
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 10;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('combo ON ample pantry=10: sweep fires, voiced truthfully', async () => {
    setEnv('1', '1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 10;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps, 1, JSON.stringify(stats(Game)));
    assert.strictEqual(stats(Game).firstContactVoices, 1);
    assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
    assert.ok(expedOf(Game, s.holder) && expedOf(Game, s.comp), 'pair ranges');
    const lines = s.says.filter(t => /blind sweep|sweep far|range far|No fresh Producer sign|No sign worth walking/.test(t));
    assert.strictEqual(lines.length, 1, JSON.stringify(s.says));
    assert.ok(lines[0].includes(Game.npcName(s.holder)), 'names holder: ' + lines[0]);
    assert.ok(!/Producer country|faced two/.test(lines[0]), 'claims no location/deed');
  });
  await aok('combo ON fragile pantry=5: withheld+voiced, no expedition', async () => {
    setEnv('1', '1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1);
    assert.strictEqual(stats(Game).fragileSweepVoices, 1);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok(!expedOf(Game, s.holder) && !expedOf(Game, s.comp));
    const lines = s.says.filter(t => /No blind sweep today|Hold the sweep/.test(t));
    assert.strictEqual(lines.length, 1, JSON.stringify(s.says));
    assert.ok(/5 days/.test(lines[0]), 'names true pantry days: ' + lines[0]);
  });
  // ---- analyzer fixtures (frozen combo bars) ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true, sat: true,
      facedEver: 1, deedMetAtSit: false, noContactDays: 10,
      classes: { timing: 0, supply: 5, ranging: 5, perception: 0 },
      uw5DeedUnmetDays: 10, firstContactLag: 9,
      sweeps: 0, voices: 0, blocks: 0, noCompanion: 0,
      sweepLines: [], withheld: 0, withheldVoices: 0,
      withheldLines: [], starvation: 1, deaths: 80, villageDeaths: 80,
      personDeaths: 5, errors: 0, fitHolderDays: 10 }, over || {});
  }
  function armedRow(over) {
    return row(Object.assign({ leg: 'armed', facedEver: 4, deedMetAtSit: true,
      sweeps: 2, voices: 2, sweepLines: [{ day: 60, line: 'x' }, { day: 70, line: 'y' }],
      withheld: 3, withheldVoices: 1, withheldLines: [{ day: 58, line: 'w' }],
      deaths: 80, villageDeaths: 80 }, over || {}));
  }
  ok('analyzer GO fixture (faced +3, deed up, deaths flat)', () => {
    const v = AN.verdict([row()], [armedRow()]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.pilotKill, false); assert.strictEqual(v.extension, true);
  });
  ok('analyzer NO-GO: faced +2 misses +3 primary', () => {
    const v = AN.verdict([row()], [armedRow({ facedEver: 3 })]);
    assert.strictEqual(v.verdict, 'NO-GO'); assert.strictEqual(v.primary, false);
    assert.strictEqual(v.pilotKill, false, 'faced>control, deaths ok: extend');
  });
  ok('analyzer NO-GO + pilotKill: village deaths +2.5/run', () => {
    const c = [row(), row({ seed: 2 })];
    const a = [armedRow({ deaths: 85, villageDeaths: 85 }),
      armedRow({ seed: 2, deaths: 80, villageDeaths: 80 })];
    const v = AN.verdict(c, a);
    assert.strictEqual(v.verdict, 'NO-GO'); assert.strictEqual(v.deaths, false);
    assert.strictEqual(v.pilotKill, true); assert.strictEqual(v.extension, false);
  });
  ok('analyzer NO-GO: total deaths +4% breaches +3% even if village/run ok', () => {
    // village/run same as deaths here, so use n=16 shape:
    // +1/run village passes, total +1.25% passes; breach
    // total alone needs deaths != villageDeaths (panel
    // cross-check normally equal) — fixture the formula.
    const v = AN.verdict([row()], [armedRow({ deaths: 84, villageDeaths: 80 })]);
    assert.strictEqual(v.deaths, false); assert.strictEqual(v.verdict, 'NO-GO');
  });
  ok('analyzer pilotKill: faced <= control kills at pilot', () => {
    const v = AN.verdict([row()], [armedRow({ facedEver: 1 })]);
    assert.strictEqual(v.pilotKill, true); assert.strictEqual(v.extension, false);
  });
  ok('analyzer guardrails: lost up / starvation +3 breach; withheld=0 not mechanism fail', () => {
    const v = AN.verdict([row()], [armedRow({ lost: true })]);
    assert.strictEqual(v.guardrails, false); assert.strictEqual(v.verdict, 'NO-GO');
    const v2 = AN.verdict([row()], [armedRow({ starvation: 4 })]);
    assert.strictEqual(v2.guardrails, false);
    const v3 = AN.verdict([row()], [armedRow({ withheld: 0, withheldVoices: 0, withheldLines: [] })]);
    assert.strictEqual(v3.mechanism, true, 'withheld counted, not required');
    assert.strictEqual(v3.verdict, 'GO');
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
