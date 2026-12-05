// test-champrestraint-b.js — staged proof for arm sim-champrestraint-b
// (lead-protection door restraint layered on HOLDERLAUNCH+GEARACCESS;
// prereg evidence/2026-12-05/sim-champrestraint-b-prereg.md).
// Encounter-gear fixture: geared scholar WITH party; expedition lead
// in average encounter kit (hatchet + hide) wounded mid-expedition
// to 30 HP, tier-3 phase_blade holder ally, ordinary third. Never
// fresh un-geared solo. Wave-4 monster pool pinned to one def.
// Off: fight proceeds, no restraint counter/line. On + wounded lead
// + holder party + wave-4: party gives room, walks home, voiced.
// On + healthy lead / no holder / wave-3: no restraint (attribution).
// Run: node scripts/test-champrestraint-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'villager-agency.js'), 'utf8');
ok(/CHAMPRESTRAINT/.test(src), 'CHAMPRESTRAINT present in villager-agency.js');
ok(/champRestraintFires/.test(src), 'restraint counter present');

(async function () {
  delete process.env.CHAMPRESTRAINT;
  process.env.HOLDERLAUNCH = '1';
  process.env.GEARACCESS = '1';
  process.env.SENSEEXPED = '1';
  process.env.PARTYSTART = '1';
  process.env.TIERSTRIKE = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'champrestraint-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + holder + third');
  const [lead, holder, third] = roster;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;

  const said = [];
  const origSay = Game.say;
  Game.say = function (line) { said.push(String(line)); try { return origSay && origSay.call(Game, line); } catch (e) {} };
  const origPool = Game.monsterWavePool;
  const w4 = (Game.data.monsters || []).find(m => m.id === 'strike');
  const w3 = (Game.data.monsters || []).find(m => (m.wave | 0) === 3);
  ok(w4 && (w4.wave | 0) >= 4, 'wave-4 def staged');
  ok(w3, 'wave-3 def staged');

  function stage(opts) {
    opts = opts || {};
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = [];
      p.dead = false;
    };
    kit(lead, 'hatchet', 'hide_armor');                       // average encounter kit
    kit(holder, opts.holderWeapon || 'phase_blade', 'hide_armor'); // tier-3 holder
    kit(third, 'hatchet', 'leather_jacket');
    const a = Game.agencyState();
    a.exped = {};
    for (const id of [lead, holder, third]) {
      a.exped[id] = { tx: hx + 2, ty: hy, legs: 2, duration: 8,
        encounters: [], sinceDay: 58, sincePart: 0 };
    }
    delete a.champRestraintFires;
    Game._postFleeRest = {}; // stage residue: prior stage's flee rest
    a.gateAvoids = [];
    v.away = {};
    v.sick = {};
    v.health = v.health || {};
    v.trust = v.trust || {};
    v.health[lead] = opts.leadHp != null ? opts.leadHp : 30; // wounded mid-expedition
    v.health[holder] = 100;
    v.health[third] = 100;
    for (const id of [lead, holder, third]) {
      v.trust[id] = 60;
      try { Game.npcSetNode(id, hx + 2, hy); } catch (e) {}
    }
    for (const id of roster.slice(3)) v.away[id] = { nx: hx, ny: hy, purpose: 'expedition', sinceDay: 60, duration: 8 };
    v.winPlan = {};
    Game.monsterWavePool = function () { return [opts.monster || w4]; };
    said.length = 0;
  }
  const fires = () => Game.agencyState().champRestraintFires || 0;
  const restraintLine = () => said.find(l => l.includes('walk home while we can still walk'));
  const meet = async () => { await quietLog(async () => { Game.expeditionMonster(lead, 2, true); }); };

  // ---- Off-mode control: wounded lead, holder party, wave-4 ----
  stage();
  await meet();
  eq(fires(), 0, 'off: no restraint fires');
  ok(!restraintLine(), 'off: no restraint voice line');
  ok(!Game.agencyState().gateAvoids.some(g => g.kind === 'restraint'),
    'off: no restraint gateAvoid log');

  // ---- On: restraint fires, voiced, walks home, no fight ----
  process.env.CHAMPRESTRAINT = '1';
  stage();
  const hpBefore = v.health[lead];
  await meet();
  eq(fires(), 1, 'on: restraint fires once');
  const line = restraintLine();
  ok(line, 'on: restraint voiced: ' + JSON.stringify(said));
  const leadFirst = Game.displayName(lead).split(' ')[0];
  const holderFirst = Game.displayName(holder).split(' ')[0];
  ok(line.includes(leadFirst) && line.includes(holderFirst),
    'on: line names wounded lead + holder calling it: ' + line);
  eq(v.health[lead], hpBefore, 'on: lead takes no fight damage');
  const ex = Game.agencyState().exped[lead];
  ok(ex && ex.duration <= ex.legs + 1, 'on: expedition cut short to walk home');
  ok(ex.encounters.some(e => e.includes('too hurt to lead')), 'on: encounter note recorded');
  ok(Game.agencyState().gateAvoids.some(g => g.kind === 'restraint' && g.hp === 30),
    'on: durable gateAvoid log with entry HP');

  // ---- On + healthy lead: no restraint (fight/evade proceeds) ----
  stage({ leadHp: 80 });
  await meet();
  eq(fires(), 0, 'on+healthy: no restraint');
  ok(!restraintLine(), 'on+healthy: no restraint line');

  // ---- On + wounded lead, NO tier holder: ordinary party untouched ----
  stage({ holderWeapon: 'hatchet' });
  await meet();
  eq(fires(), 0, 'on+no-holder: no restraint (attribution clean)');
  ok(!restraintLine(), 'on+no-holder: no restraint line');

  // ---- On + wounded lead + holder, wave-3: no restraint ----
  stage({ monster: w3 });
  await meet();
  eq(fires(), 0, 'on+wave3: no restraint');
  ok(!restraintLine(), 'on+wave3: no restraint line');

  // ---- Boundary: exactly 40 HP does not fire (strict <40) ----
  stage({ leadHp: 40 });
  await meet();
  eq(fires(), 0, 'on+hp40: boundary does not fire');

  // ---- On + wounded lead IS the holder: self-call voice ----
  process.env.CHAMPRESTRAINT = '1';
  stage({ holderWeapon: 'hatchet' });
  const lp = Game.getPerson(lead);
  lp.items = [{ itemId: 'phase_blade', units: 1 }, { itemId: 'hide_armor', units: 1 }];
  lp.equipped = { melee: { itemId: 'phase_blade' }, torso: { itemId: 'hide_armor' } };
  await meet();
  eq(fires(), 1, 'on+lead-holder: restraint fires');
  ok(said.some(l => l.includes('their own wounds')), 'on+lead-holder: self-call voice, not third-person self: ' + JSON.stringify(said));
  delete process.env.CHAMPRESTRAINT;

  // ---- Off again after on: inert, no residue ----
  delete process.env.CHAMPRESTRAINT;
  stage();
  await meet();
  eq(fires(), 0, 'off-after-on: no restraint fires');
  ok(!restraintLine(), 'off-after-on: no restraint line');

  Game.say = origSay;
  Game.monsterWavePool = origPool;
  console.log('test-champrestraint-b: ' + n + ' checks PASS');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
