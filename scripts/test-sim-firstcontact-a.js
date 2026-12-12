// test-sim-firstcontact-a.js — proof for blind far sweep
// (arm sim-firstcontact-a): sweep launches far+long+voiced
// with fit holder + no fresh sign; FIRSTCONTACT unset/=0
// exact old; fresh sign / deed met / uw<5 / cooldown /
// pantry / no companion blocks; classifier + analyzer
// fixtures. Average encounter gear (spear+bark armor, the
// initstamp fixture gear) on holder + companion.
// Usage: node scripts/test-sim-firstcontact-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'firstcontact-analyze-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777301', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'firstcontact-proof' });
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
function setEnv(fc) {
  process.env.W5SEEK = '1'; process.env.MEETSUPPLY = '1';
  process.env.SIGNSCHOLAR = '1'; process.env.DEEDPARTY = '0';
  process.env.SIGNLAUNCH = '0'; process.env.HOLDERSUCC = '0';
  delete process.env.INITSTAMP;
  if (fc === undefined) delete process.env.FIRSTCONTACT;
  else process.env.FIRSTCONTACT = fc;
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
  await aok('blind sweep launches far+long, voiced truthfully', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps, 1, JSON.stringify(stats(Game)));
    assert.strictEqual(stats(Game).firstContactVoices, 1);
    const ex = expedOf(Game, s.holder), exc = expedOf(Game, s.comp);
    assert.ok(ex && exc, 'both on expedition');
    assert.strictEqual(ex.tx, exc.tx); assert.strictEqual(ex.ty, exc.ty);
    assert.strictEqual(ex.duration, 20, 'long sweep');
    const dist = Math.abs(ex.tx - s.hx) + Math.abs(ex.ty - s.hy);
    assert.ok(dist >= 3, 'far target dist=' + dist);
    assert.strictEqual(s.v.firstContactLastDay, 80);
    assert.strictEqual(s.v.winPlan[s.holder].stage, 'hunt');
    assert.deepStrictEqual(s.v.winPlan[s.holder].party, [s.comp]);
    const sweep = s.says.filter(t => /blind sweep|sweep far|range far|No fresh Producer sign|No sign worth walking/.test(t));
    assert.strictEqual(sweep.length, 1, JSON.stringify(s.says));
    assert.ok(sweep[0].includes(Game.npcName(s.holder)), 'names holder');
    assert.ok(sweep[0].includes(Game.npcName(s.comp)), 'names companion');
    assert.ok(!/Producer country|sign of/.test(sweep[0]), 'claims no sign/location');
  });
  await aok('env-off identity: unset and =0 exact old', async () => {
    for (const fc of [undefined, '0']) {
      setEnv(fc);
      const Game = await fresh(); const s = stage(Game, 0);
      Game.winPlanHavenTick(s.holder, s.hx, s.hy);
      assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
      assert.strictEqual(stats(Game).firstContactVoices || 0, 0);
      assert.strictEqual(s.v.firstContactLastDay, undefined);
      assert.ok(!expedOf(Game, s.holder), 'no sweep expedition');
      assert.ok(!s.says.some(t => /blind sweep|sweep far/.test(t)));
    }
  });
  await aok('fresh usable sign: no blind sweep (sign territory)', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.meetSigns = [{ mid: 'editor', x: s.hx + 2, y: s.hy, day: 79, source: s.comp, kind: 'met' }];
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok(!expedOf(Game, s.holder));
  });
  await aok('deed met / uw<5 / cooldown / pantry: no sweep', async () => {
    setEnv('1');
    let Game = await fresh(); let s = stage(Game, 2);
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0, 'deed met');
    Game = await fresh(); s = stage(Game, 0);
    Game.unlockedWave = () => 4;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0, 'uw4');
    Game = await fresh(); s = stage(Game, 0);
    s.v.firstContactLastDay = 78;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0, 'cooldown');
    Game = await fresh(); s = stage(Game, 0);
    Game.pantryDaysEstimate = () => 1;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0, 'pantry');
    assert.ok((stats(Game).firstContactBlocks || 0) >= 1);
  });
  await aok('no companion (low trust): blocked, counted, no solo sweep', async () => {
    setEnv('1');
    const Game = await fresh(); const s = stage(Game, 0);
    s.v.trust[s.comp] = 5;
    Game.winPlanHavenTick(s.holder, s.hx, s.hy);
    assert.strictEqual(stats(Game).firstContactSweeps || 0, 0);
    assert.ok((stats(Game).firstContactNoCompanion || 0) >= 1);
    assert.ok(!expedOf(Game, s.holder), 'never solo');
  });
  // ---- classifier + analyzer fixtures ----
  ok('classifier order timing>supply>ranging>perception', () => {
    assert.strictEqual(AN.classifyDay({ daysToEnd: 2, w5alive: 0, holderOnExped: false, holderLaunch: false }), 'timing');
    assert.strictEqual(AN.classifyDay({ daysToEnd: 20, w5alive: 0, holderOnExped: true, holderLaunch: true }), 'supply');
    assert.strictEqual(AN.classifyDay({ daysToEnd: 20, w5alive: 2, holderOnExped: false, holderLaunch: false }), 'ranging');
    assert.strictEqual(AN.classifyDay({ daysToEnd: 20, w5alive: 2, holderOnExped: true, holderLaunch: false }), 'perception');
    assert.strictEqual(AN.classifyDay({ daysToEnd: 20, w5alive: 2, holderOnExped: false, holderLaunch: true }), 'perception');
  });
  function row(over) {
    return Object.assign({ seed: 1, leg: 'control', gameDays: 95, won: true,
      lost: false, national: true, fullEver: false, wave5: true,
      facedEver: 1, deedMetAtSit: false, noContactDays: 10,
      classes: { timing: 0, supply: 5, ranging: 5, perception: 0 },
      uw5DeedUnmetDays: 10, firstContactLag: 9,
      sweeps: 0, voices: 0, blocks: 0, noCompanion: 0, sweepLines: [],
      starvation: 0, deaths: 0, errors: 0, fitHolderDays: 10 }, over || {});
  }
  ok('analyzer GO fixture (faced up, deed not down)', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', facedEver: 2,
      deedMetAtSit: true, sweeps: 2, voices: 2,
      sweepLines: [{ day: 1, line: 'x' }, { day: 2, line: 'y' }] })]);
    assert.strictEqual(v.verdict, 'GO');
    assert.strictEqual(v.extension, true);
  });
  ok('analyzer NO-GO faced flat; extension still possible', () => {
    const v = AN.verdict([row()], [row({ leg: 'armed', sweeps: 1, voices: 1,
      sweepLines: [{ day: 1, line: 'x' }] })]);
    assert.strictEqual(v.verdict, 'NO-GO');
    assert.strictEqual(v.extension, true);
  });
  ok('analyzer INSUFFICIENT + guardrail breach', () => {
    const v = AN.verdict([row({ noContactDays: 0, uw5DeedUnmetDays: 0 })],
      [row({ leg: 'armed', noContactDays: 0, uw5DeedUnmetDays: 0 })]);
    assert.strictEqual(v.verdict, 'INSUFFICIENT-DATA');
    const v2 = AN.verdict([row()], [row({ leg: 'armed', facedEver: 3,
      sweeps: 1, voices: 1, sweepLines: [{ day: 1, line: 'x' }], gameDays: 90 })]);
    assert.strictEqual(v2.verdict, 'NO-GO', 'median down >2');
    assert.strictEqual(v2.extension, false);
  });
  ok('summarizeSeed classes + lag', () => {
    const daily = [60, 61, 62, 63, 90].map(day => ({ day, nationalLive: true,
      seat: { seat: 'lesser', detail: { w5: day >= 63 ? 1 : 0 } },
      w5: { unlockedWave: 5,
        holders: [{ vid: 'a', health: 90, sick: false, dead: false, onExped: day === 62 }],
        facedW5: day >= 63 ? ['editor'] : [],
        w5alive: day === 60 ? [] : [{ id: 'editor' }] } }));
    const r = AN.summarizeSeed({ seed: 1, leg: 'control', gameDays: 90,
      won: false, villageLost: false, daily,
      sitAttempts: [{ day: 90, ret: { ok: true } }], says: [],
      expeditionsEv: [], deaths: [], stats: {}, instrumentErrors: [] });
    assert.strictEqual(r.noContactDays, 4, 'd60 supply, d61 ranging, d62 perception, d90 timing; d63 new faced');
    assert.deepStrictEqual(r.classes, { timing: 1, supply: 1, ranging: 1, perception: 1 });
    assert.strictEqual(r.firstContactLag, 3);
    assert.strictEqual(r.facedAtSit, 1);
  });
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
