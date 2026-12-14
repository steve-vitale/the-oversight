// test-sim-trickopen-a.js — proof for trick-opening party
// damage window (arm sim-trickopen-a): env-off exact old
// (eligible priced, no fire/bonus/log), armed ally strike
// x2 on lead trick rounds only, solo/trick-unknown/wave<4
// no window, lead still spends action, analyzer fixtures.
// Fixture: geared party (lead+ally, spears+armor) vs eulogy
// (wave 4, trick known) — encounter-gear rule.
// Usage: node scripts/test-sim-trickopen-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const DRV = require(path.join(__dirname, 'trickopen-driver-20261211'));
const AN = require(path.join(__dirname, 'trickopen-analyze-20261211'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
async function stage(trickId) {
  const { Game } = await loadGame({ seed: 777401, mode: 'trickopen-proof' });
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = v.roster.filter(x => x !== Game.villagerId);
  const lead = roster[0], ally = roster[1];
  for (const id of [lead, ally]) {
    const p = Game.getPerson(id);
    p.items = (p.items || []).concat(['hunting_spear', 'bark_armor']);
    p.equipped = Object.assign({}, p.equipped,
      { melee: { itemId: 'hunting_spear' }, torso: { itemId: 'bark_armor' } });
    v.health = v.health || {}; v.health[id] = 200;
  }
  Game.state.villagerTricks = trickId ? { [trickId]: true } : {};
  return { Game, lead, ally };
}
const mdefOf = (Game, id) => (Game.data.monsters || []).find(m => m.id === id);

(async () => {
  ok('flags: VETSEEK/VETTRICK=1 both legs, TRICKOPEN only difference', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.VETSEEK, '1');
    assert.strictEqual(process.env.VETTRICK, '1');
    assert.strictEqual(process.env.TRICKOPEN, '0');
    assert.strictEqual(process.env.FIGHTOPEN, undefined);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.TRICKOPEN, '1');
    assert.strictEqual(process.env.W5SEEK, '1');
    assert.strictEqual(process.env.DEEDPARTY, '0');
    assert.strictEqual(process.env.SIGNLAUNCH, '0');
  });

  let control, armed;
  await aok('env-off exact old: eligible priced, no fire/bonus/opening line', async () => {
    process.env.TRICKOPEN = '0';
    const { Game, lead, ally } = await stage('eulogy');
    control = Game.fieldFight(lead, mdefOf(Game, 'eulogy'), null,
      { allies: 1, allyVids: [ally], allyFromStart: true, rng: rng(42) });
    assert.ok(control.trickOpen.eligibleRounds > 0, 'pool priced ' + JSON.stringify(control.trickOpen));
    assert.strictEqual(control.trickOpen.fires, 0);
    assert.strictEqual(control.trickOpen.bonusDmg, 0);
    assert.ok(!control.log.some(l => /trick opens it/.test(l)));
    assert.ok((control.trickLog || []).includes('contradict'), 'trick performed ' + control.trickLog);
  });

  await aok('armed: window fires, bonus>0, ally damage up on identical rng, lead spends action', async () => {
    process.env.TRICKOPEN = '1';
    const { Game, lead, ally } = await stage('eulogy');
    armed = Game.fieldFight(lead, mdefOf(Game, 'eulogy'), null,
      { allies: 1, allyVids: [ally], allyFromStart: true, rng: rng(42) });
    assert.ok(armed.trickOpen.fires > 0, JSON.stringify(armed.trickOpen));
    assert.ok(armed.trickOpen.bonusDmg > 0);
    assert.ok(armed.log.some(l => /trick opens it/.test(l)), 'opening narrated');
    assert.ok(armed.allyDealt > control.allyDealt,
      'allyDealt armed ' + armed.allyDealt + ' > control ' + control.allyDealt);
    // lead trick rounds: contradict lines, no lead strike those rounds
    const contraRounds = armed.log.filter(l => /contradicts the narration/.test(l))
      .map(l => l.split(':')[0]);
    assert.ok(contraRounds.length > 0);
    const leadName = Game.displayName ? Game.displayName(lead) : null;
    for (const r of contraRounds)
      assert.ok(!armed.log.some(l => l.startsWith(r + ': ' + leadName + ' strikes for ')),
        'lead spent ' + r + ' on trick, no strike');
    console.log('  control allyDealt=' + control.allyDealt + ' outcome=' + control.outcome +
      ' | armed allyDealt=' + armed.allyDealt + ' fires=' + armed.trickOpen.fires +
      ' bonus=' + armed.trickOpen.bonusDmg + ' outcome=' + armed.outcome);
  });

  await aok('solo armed: no ally, no window', async () => {
    process.env.TRICKOPEN = '1';
    const { Game, lead } = await stage('eulogy');
    const rec = Game.fieldFight(lead, mdefOf(Game, 'eulogy'), null, { rng: rng(42) });
    assert.strictEqual(rec.trickOpen.fires, 0);
    assert.strictEqual(rec.trickOpen.bonusDmg, 0);
  });

  await aok('trick-unknown armed: no trick, no window (perception-clean)', async () => {
    process.env.TRICKOPEN = '1';
    const { Game, lead, ally } = await stage(null);
    const rec = Game.fieldFight(lead, mdefOf(Game, 'eulogy'), null,
      { allies: 1, allyVids: [ally], allyFromStart: true, rng: rng(42) });
    assert.strictEqual(rec.trickOpen.eligibleRounds, 0);
    assert.strictEqual(rec.trickOpen.fires, 0);
  });

  await aok('wave<4 armed: spool trick known, no window', async () => {
    process.env.TRICKOPEN = '1';
    const { Game, lead, ally } = await stage('spool');
    const spool = mdefOf(Game, 'spool');
    assert.ok((spool.wave | 0) < 4, 'spool wave ' + spool.wave);
    const rec = Game.fieldFight(lead, spool, null,
      { allies: 1, allyVids: [ally], allyFromStart: true, rng: rng(42) });
    assert.strictEqual(rec.trickOpen.eligibleRounds, 0);
    assert.strictEqual(rec.trickOpen.fires, 0);
  });

  ok('analyzer fixtures: trickOpen sums + wall', () => {
    const d = { seed: 1, leg: 'armed', gameDays: 100, won: true, daily: [],
      fieldFightsEv: [
        { wave: 4, outcome: 'vKill', trickLog: ['contradict'],
          trickOpen: { eligibleRounds: 3, fires: 2, bonusDmg: 40 }, openingLines: ['R1: the trick opens it'] },
        { wave: 4, outcome: 'vFlee', trickLog: [],
          trickOpen: { eligibleRounds: 0, fires: 0, bonusDmg: 0 } }],
      killsEv: [{ wave: 4, killer: 'a' }, { wave: 5, killer: 'a' }, { wave: 4, killer: 'b' }],
      deaths: [], stats: {}, instrumentErrors: [] };
    const r = AN.seedSummary(d);
    assert.strictEqual(r.trickOpenFires, 2);
    assert.strictEqual(r.trickOpenBonus, 40);
    assert.strictEqual(r.trickOpenEligible, 3);
    assert.strictEqual(r.trickFightsW4, 1);
    assert.strictEqual(r.distinctKillersW4, 2);
    const w = AN.wall([r]);
    assert.strictEqual(w.trickOpenFires, 2);
    assert.strictEqual(w.fieldW4Outcomes.vKill, 1);
  });

  console.log('test-sim-trickopen-a: ' + pass + ' passed, 0 failed');
})().catch(e => { console.error(e.stack); process.exit(1); });
