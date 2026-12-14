// test-pairpool-b.js — proof for arm sim-pairpool-b (prereg
// evidence/2026-12-05/sim-pairpool-b-prereg.md §6). Must pass
// pre- AND post-corpus, and post-flip if ENABLE-GO.
// (a) Frozen-bar verdict fixtures: each bar pass/fail clause.
// (b) Gate-default fixtures, encounter-gear staged (geared scholar
// WITH party; tier-3 homebody holder; scholar spare tier weapons —
// holderlaunch/gearaccess fixture shapes, never fresh un-geared
// solo): pair fires under =1, silent under =0, env-unset matches
// the gate form in source (pre-flip default-off; post-flip
// default-on with =0 opt-out), off-mode score equivalence.
// Run: node scripts/test-pairpool-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { judge } = require('./analyze-pairpool-b');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// ---- (a) frozen-bar fixtures ----
const leg = o => Object.assign({ n: 64, anyTierSeedCount: 20, kills: 20, villagesLost: 20,
  vpDeathsPer100d: 10, leadDeaths: 3, national: 0, wins: 0 }, o);
const freshB = leg({ n: 16, anyTierSeedCount: 5, kills: 5, villagesLost: 5, leadDeaths: 1 });
const freshA = leg({ n: 16, anyTierSeedCount: 6, kills: 15, villagesLost: 6, leadDeaths: 1 });
const pooledA = leg({ anyTierSeedCount: 28, kills: 45, villagesLost: 24, vpDeathsPer100d: 9.5, leadDeaths: 6 });
eq(judge(leg({}), pooledA, freshB, freshA).verdict, 'ENABLE-GO', 'bars: all pass = ENABLE-GO');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { anyTierSeedCount: 28 })), freshB,
  leg(Object.assign({}, freshA, { anyTierSeedCount: 5 }))).bars.P1.pass, true, 'P1 boundary pooled+8 fresh0 passes');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { anyTierSeedCount: 27 })), freshB, freshA).bars.P1.pass, false, 'P1 pooled +7 fails');
eq(judge(leg({}), pooledA, freshB, leg(Object.assign({}, freshA, { anyTierSeedCount: 4 }))).bars.P1.pass, false, 'P1 fresh -1 fails');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { kills: 40 })), freshB, freshA).bars.P2.pass, true, 'P2 boundary +20 passes');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { kills: 39 })), freshB, freshA).bars.P2.pass, false, 'P2 +19 fails');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { villagesLost: 26 })), freshB,
  leg(Object.assign({}, freshA, { villagesLost: 7 }))).bars.G_VILLAGES.pass, true, 'G-VILLAGES boundary pooled+6 fresh+2 passes');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { villagesLost: 27 })), freshB, freshA).bars.G_VILLAGES.pass, false, 'G-VILLAGES pooled +7 fails');
eq(judge(leg({}), pooledA, freshB, leg(Object.assign({}, freshA, { villagesLost: 8 }))).bars.G_VILLAGES.pass, false, 'G-VILLAGES fresh +3 fails');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { vpDeathsPer100d: 12.0 })), freshB, freshA).bars.G_DEATHS.pass, true, 'G-DEATHS +2.0 passes');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { vpDeathsPer100d: 12.01 })), freshB, freshA).bars.G_DEATHS.pass, false, 'G-DEATHS +2.01 fails');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { leadDeaths: 7 })), freshB, freshA).bars.G_LEAD.pass, true, 'G-LEAD boundary +4 passes');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { leadDeaths: 8 })), freshB, freshA).bars.G_LEAD.pass, false, 'G-LEAD +5 fails');
eq(judge(leg({}), pooledA, freshB, freshA).bars.W0.pass, true, 'W0 0/0 passes');
eq(judge(leg({}), pooledA, leg(Object.assign({}, freshB, { national: 1 })), freshA).bars.W0.pass, false, 'W0 national regression fails');
eq(judge(leg({}), pooledA, leg(Object.assign({}, freshB, { wins: 1 })), freshA).bars.W0.pass, false, 'W0 wins regression fails');
eq(judge(leg({}), leg(Object.assign({}, pooledA, { leadDeaths: 8 })), freshB, freshA).verdict, 'NO-GO', 'one bar fail = NO-GO');

// ---- gate form in source: all five sites must agree ----
const gateForm = (file, name) => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', file), 'utf8');
  if (new RegExp(name + " !== '0'").test(src)) return 'default-on';
  if (new RegExp(name + " === '1'").test(src)) return 'default-off';
  return 'missing';
};
const holderForms = ['companion-score.js', 'villager-brain.js', 'win-plan.js', 'villager-agency.js']
  .map(f => gateForm(f, 'HOLDERLAUNCH'));
const gearForm = gateForm('villager-build.js', 'GEARACCESS');
ok(holderForms.every(f => f === holderForms[0] && f !== 'missing'),
  'HOLDERLAUNCH gate form agrees across 4 files: ' + holderForms.join(','));
eq(gearForm, holderForms[0], 'GEARACCESS gate form matches HOLDERLAUNCH (pair flips together)');
const defaultOn = holderForms[0] === 'default-on';
console.log('pairpool gate form: ' + holderForms[0]);

(async function () {
  delete process.env.HOLDERLAUNCH;
  delete process.env.GEARACCESS;
  process.env.VETREENGAGE = '1';
  process.env.PARTYSIZE4 = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'pairpool-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need leader + holder + wanderer');
  const [leader, holder, wanderer] = roster;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const said = [];
  const origSay = Game.say;
  Game.say = function (line) { said.push(String(line)); try { return origSay && origSay.call(Game, line); } catch (e) {} };

  function stageHolder() {
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = []; p.dead = false;
    };
    kit(leader, 'hatchet', 'hide_armor');
    kit(holder, 'phase_blade', 'hide_armor');
    kit(wanderer, 'hatchet', 'leather_jacket');
    const a = Game.agencyState();
    a.profiles = a.profiles || {};
    a.profiles[leader] = 'wanderer';
    a.profiles[holder] = 'homebody';
    a.profiles[wanderer] = 'wanderer';
    a.exped = {}; v.away = {}; v.sick = {};
    v.health = v.health || {}; v.trust = v.trust || {};
    for (const id of [leader, holder, wanderer]) {
      v.health[id] = 100;
      v.trust[id] = id === wanderer ? 90 : 50;
      try { Game.npcSetNode(id, hx, hy); } catch (e) {}
    }
    for (const id of roster.slice(3)) v.away[id] = { nx: hx, ny: hy, purpose: 'expedition', sinceDay: 60, duration: 8 };
    v.winPlan = {};
    v.winPlan[leader] = { stage: 'party', target: null, node: null, party: [],
      sinceDay: 55, holdSinceDay: -1, needWave: 4 };
    v.holderLaunchFires = 0;
    said.length = 0;
  }
  const expedOf = id => (Game.agencyState().exped || {})[id] || null;
  const holderLine = () => said.find(l => l.includes('Phase blade'));
  async function holderRun(label, expectOn) {
    stageHolder();
    eq(Game.npcMaxDist(holder), expectOn ? 1 : 0, label + ': homebody holder range ' + (expectOn ? 'floored 1' : '0'));
    const score = Game.companionScore(leader, holder, { context: 'party' });
    let res;
    await quietLog(async () => { res = Game.winPlanDepart(leader, hx, hy, true); });
    eq(res, 'launch', label + ': party launches');
    if (expectOn) {
      ok(expedOf(holder), label + ': holder launches with party');
      eq(v.holderLaunchFires, 1, label + ': holder-launch fire counted');
      ok(holderLine(), label + ': holder voiced by weapon: ' + JSON.stringify(said));
    } else {
      ok(expedOf(wanderer), label + ': wanderer companion launched');
      ok(!expedOf(holder), label + ': homebody holder stays home');
      eq(v.holderLaunchFires, 0, label + ': no holder-launch fires');
      ok(!holderLine(), label + ': no holder voice line');
    }
    return score;
  }
  process.env.HOLDERLAUNCH = '0';
  const scoreOff = await holderRun('HOLDERLAUNCH=0', false);
  process.env.HOLDERLAUNCH = '1';
  const scoreOn = await holderRun('HOLDERLAUNCH=1', true);
  eq(scoreOn, scoreOff + 12, 'on: party score +12 vs off');
  delete process.env.HOLDERLAUNCH;
  const scoreDefault = await holderRun('HOLDERLAUNCH unset (default)', defaultOn);
  eq(scoreDefault, defaultOn ? scoreOn : scoreOff, 'default score matches gate form');
  process.env.HOLDERLAUNCH = '0';
  const scoreOffAgain = await holderRun('HOLDERLAUNCH=0 after on (opt-out)', false);
  eq(scoreOffAgain, scoreOff, 'off-mode equivalence: score byte-identical after on/default');
  delete process.env.HOLDERLAUNCH;

  // ---- GEARACCESS deposit fixture ----
  const party = roster.slice(0, 2).map(id => Game.getPerson(id));
  function stageGear() {
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'phase_blade', name: 'Phase blade' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.inventory = [{ itemId: 'searcaster', name: 'Searcaster', units: 1 },
      { itemId: 'hardlight_knife', name: 'Hardlight knife', units: 1 },
      { itemId: 'starfall_bow', name: 'Starfall bow', units: 1 }];
    party[0].items = [{ itemId: 'hatchet', units: 1 }, { itemId: 'hide_armor', units: 1 }];
    party[0].equipped = { melee: { itemId: 'hatchet' }, torso: { itemId: 'hide_armor' } };
    party[0].stashed = [];
    party[1].items = [{ itemId: 'stone_knife', units: 1 }, { itemId: 'leather_jacket', units: 1 }];
    party[1].equipped = { melee: { itemId: 'stone_knife' }, torso: { itemId: 'leather_jacket' } };
    party[1].stashed = [];
    const st = Game.stashState(); st.weapons = [];
    v.gearAccessFires = 0;
    v.away = {};
  }
  const packIds = () => Game.state.scholar.inventory.map(i => i.itemId || i.id).sort();
  async function gearRun(label, expectOn) {
    stageGear();
    await quietLog(async () => { Game.villagerGearDay(); });
    if (expectOn) {
      eq(JSON.stringify(packIds()), JSON.stringify(['searcaster']), label + ': spares deposited, best upgrade kept');
      eq(v.gearAccessFires, 2, label + ': two deposits fired');
    } else {
      eq(JSON.stringify(packIds()), JSON.stringify(['hardlight_knife', 'searcaster', 'starfall_bow']),
        label + ': scholar spares stay in pack');
      eq(v.gearAccessFires, 0, label + ': deposit never fires');
    }
  }
  process.env.GEARACCESS = '0';
  await gearRun('GEARACCESS=0', false);
  process.env.GEARACCESS = '1';
  await gearRun('GEARACCESS=1', true);
  delete process.env.GEARACCESS;
  await gearRun('GEARACCESS unset (default)', defaultOn);
  process.env.GEARACCESS = '0';
  await gearRun('GEARACCESS=0 after on (opt-out)', false);
  delete process.env.GEARACCESS;

  Game.say = origSay;
  console.log('test-pairpool-b: ' + n + ' checks PASS (gate ' + holderForms[0] + ')');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
