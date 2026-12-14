// test-sim-fragilesweep-a.js — proof for fragility-priced
// FIRSTCONTACT restraint (arm sim-fragilesweep-a):
// pantry<7 withholds+voices, >=7 sweep proceeds,
// FRAGILESWEEP unset/=0 exact old FIRSTCONTACT,
// delay-not-deny on recovery; analyzer fixtures. Average encounter gear (spear+bark armor, the
// initstamp fixture gear) on holder + companion.
// Usage: node scripts/test-sim-fragilesweep-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'fragilesweep-analyze-20261212'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'fragilesweep-proof' });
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
  await aok('fragile pantry<7: sweep withheld, voiced truthfully, no expedition', async () => {
    setEnv('1', '1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1, JSON.stringify(stats(Game)));
    assert.strictEqual(stats(Game).fragileSweepVoices, 1);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok(!expedOf(Game, s.holder), 'holder stays');
    assert.ok(!expedOf(Game, s.comp), 'companion stays');
    assert.strictEqual(s.v.firstContactLastDay, undefined, 'no cooldown stamped');
    const lines = s.says.filter(t => /No blind sweep today|Hold the sweep/.test(t));
    assert.strictEqual(lines.length, 1, JSON.stringify(s.says));
    assert.ok(lines[0].includes(Game.npcName(s.holder)), 'names holder');
    assert.ok(/5 days/.test(lines[0]), 'names true pantry days: ' + lines[0]);
    assert.ok(!/Producer country|sign of|faced two/.test(lines[0]), 'claims no sign/deed');
    // voice cap: next fragile day withholds again, no re-voice within 5d
    Game.state.scholar.day = 81;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 2);
    assert.strictEqual(stats(Game).fragileSweepVoices, 1, 'voice capped 5d');
  });
  await aok('delay not deny: pantry recovers -> sweep fires next ask', async () => {
    setEnv('1', '1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 4;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1);
    Game.state.scholar.day = 82;
    Game.pantryDaysEstimate = () => 10;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps, 1, JSON.stringify(stats(Game)));
    assert.ok(expedOf(Game, s.holder) && expedOf(Game, s.comp), 'pair ranges after recovery');
  });
  await aok('not fragile at boundary pantry=7 and ample=10: sweep proceeds', async () => {
    for (const pd of [7, 10]) {
      setEnv('1', '1');
      const Game = await fresh(); const s = stage(Game, 0);
      Game.pantryDaysEstimate = () => pd;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.strictEqual(stats(Game).firstContactSweeps, 1, 'pd=' + pd);
      assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
      assert.strictEqual(stats(Game).fragileSweepVoices || 0, 0);
    }
  });
  await aok('gate exact-old: FRAGILESWEEP unset/=0 at pantry=5 sweeps as before', async () => {
    for (const fs_ of [undefined, '0']) {
      setEnv('1', fs_);
      const Game = await fresh(); const s = stage(Game, 0);
      Game.pantryDaysEstimate = () => 5;
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.strictEqual(stats(Game).firstContactSweeps, 1, 'old >=3 gate passes, fs=' + fs_);
      assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
      assert.strictEqual(stats(Game).fragileSweepVoices || 0, 0);
      assert.strictEqual(s.v.winPlan[s.holder].fragileVoiceDay, undefined, 'no new state');
      assert.ok(!s.says.some(t => /No blind sweep today|Hold the sweep/.test(t)));
    }
  });
  await aok('FRAGILESWEEP without FIRSTCONTACT: nothing fires', async () => {
    setEnv('0', '1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.strictEqual(stats(Game).fragileSweepWithheld || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('very fragile pantry=2 armed: withheld+voiced (restraint owns it)', async () => {
    setEnv('1', '1');
    const Game = await fresh(); const s = stage(Game, 1);
    Game.pantryDaysEstimate = () => 2;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).fragileSweepWithheld, 1);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    const lines = s.says.filter(t => /No blind sweep today|Hold the sweep/.test(t));
    assert.strictEqual(lines.length, 1);
    assert.ok(/2 days/.test(lines[0]), 'true days named');
  });
  // ---- analyzer fixtures ----
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true, sat: true,
      facedEver: 2, deedMetAtSit: true, noContactDays: 10,
      classes: { timing: 0, supply: 5, ranging: 5, perception: 0 },
      uw5DeedUnmetDays: 10, firstContactLag: 9,
      sweeps: 1, voices: 1, blocks: 0, noCompanion: 0,
      sweepLines: [{ day: 60, line: 'x' }], withheld: 0, withheldVoices: 0,
      withheldLines: [], starvation: 1, deaths: 80, villageDeaths: 80,
      personDeaths: 5, errors: 0, fitHolderDays: 10 }, over || {});
  }
  ok('analyzer GO fixture (price cut, contact retained, mechanism binds)', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', deaths: 78, villageDeaths: 78,
      withheld: 3, withheldVoices: 1, withheldLines: [{ day: 58, line: 'w' }] })]);
    assert.strictEqual(v.verdict, 'GO', JSON.stringify(v));
    assert.strictEqual(v.extension, true);
  });
  ok('analyzer NO-GO: withheld=0 invisible lever; price not cut', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', deaths: 70, villageDeaths: 70 })]);
    assert.strictEqual(v.verdict, 'NO-GO'); assert.strictEqual(v.mechanism, false);
    const v2 = AN.verdict([row()], [row({ leg: 'armed', withheld: 2, withheldVoices: 1,
      withheldLines: [{ day: 58, line: 'w' }] })]);
    assert.strictEqual(v2.verdict, 'NO-GO', 'deaths flat = primary miss');
    assert.strictEqual(v2.extension, true, 'pilot extension allows flat');
  });
  ok('analyzer NO-GO: contact lost / starvation up guardrail', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', deaths: 70, villageDeaths: 70,
      facedEver: 0, deedMetAtSit: false, withheld: 5, withheldVoices: 1,
      withheldLines: [{ day: 58, line: 'w' }] })]);
    assert.strictEqual(v.verdict, 'NO-GO'); assert.strictEqual(v.primary, false);
    const v2 = AN.verdict([row()], [row({ leg: 'armed', deaths: 78, villageDeaths: 78,
      starvation: 2, withheld: 3, withheldVoices: 1,
      withheldLines: [{ day: 58, line: 'w' }] })]);
    assert.strictEqual(v2.verdict, 'NO-GO'); assert.strictEqual(v2.guardrails, false);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
