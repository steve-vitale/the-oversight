#!/usr/bin/env node
// test-duo-synergies.js: one duo synergy for each god path with the path
// beside it (Q32; Steve 2026-12-15: "Take notes from best roguelikes
// regarding skills and abilities, and the god paths"; the Hades duo-boon
// model). Ten duos, data first (src/data/synergies.json, flags ["duo"]),
// on the existing discovery rules:
// 1. Census: ten duos around the ring, every path in two; each leg set is
//    one ability from each of the duo's two paths; every trigger changes
//    the board ("control must change the board, not the numbers").
// 2. The player finds one the way every synergy is found: both legs held,
//    used in the same day-part on three days (checkSynergyDiscovery,
//    requires_any). It is active while a leg set is held.
// 3. A villager finds one by holding a leg set twelve days (npcSynergyTick
//    with requires_any); eleven days is not enough; one leg is not enough.
// 4. In the actual tactical fight Hammer and Anvil shoves back and
//    interrupts the thing that hit an ally, for the player and for a
//    villager who holds it; nobody holding it, nothing moves.
// 5. Each duo counts toward the synergy leg of BOTH its paths' godhoods
//    (godhood.js deriveGodhoods reads requires_any).
// Mutants: duo-* in scripts/mutants.json.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('duo-synergies');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering;
  const duos = (G.data.synergies || []).filter(s => (s.flags || []).includes('duo'));

  // ---- 1. census ----
  T.section('census');
  const gods = S.Godhood.godhoods();
  const pathOf = {};
  for (const g of gods) pathOf[g.requires.path] = g;
  const paths = Object.keys(pathOf);
  T.ok('ten duos', duos.length === 10, String(duos.length));
  const seen = {};
  for (const d of duos) for (const p of d.paths || []) seen[p] = (seen[p] || 0) + 1;
  T.ok('every god path is in exactly two duos', paths.length === 10 && paths.every(p => seen[p] === 2), JSON.stringify(seen));
  const BOARD_STATUS = new Set(['bound', 'frozen', 'blind', 'hesitate', 'burn', 'stun', 'fear']);
  for (const d of duos) {
    const [a, b] = d.paths || [];
    const poolA = new Set(((pathOf[a] || {}).requires || {}).abilityPool || []);
    const poolB = new Set(((pathOf[b] || {}).requires || {}).abilityPool || []);
    const sets = d.requires_any || [];
    const badSet = sets.find(set => !(set.length === 2 && ((poolA.has(set[0]) && poolB.has(set[1])) || (poolB.has(set[0]) && poolA.has(set[1])))));
    T.ok(`${d.id}: every leg set is one ${a} ability and one ${b} ability`, sets.length >= 3 && !badSet, JSON.stringify(badSet));
    const synIds = new Set((G.data.synergies || []).map(x => x.id));
    T.ok(`${d.id}: no leg shares its id with a synergy (a synergy leg is read as found, not held)`, sets.every(set => set.every(l => !synIds.has(l))));
    const trigs = d.triggers || [];
    const boardy = trigs.length && trigs.every(t => (t.do || []).some(op => ['push', 'move', 'interrupt'].includes(op.op) || (op.op === 'status' && BOARD_STATUS.has(op.id))));
    T.ok(`${d.id}: its trigger changes the board`, !!boardy, JSON.stringify(trigs.map(t => (t.do || []).map(o => o.op))));
    T.ok(`${d.id}: every op is one the trigger bus knows`, trigs.every(t => (t.do || []).every(op => S.triggers.ops && S.triggers.ops[op.op])));
    T.ok(`${d.id}: found like any synergy (a discovery method with hints)`, !!(d.discovery_method && d.discovery_method.type && d.discovery_method.hint));
  }

  // ---- 2. the player finds a duo by use ----
  T.section('player discovery');
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar;
  K.openSlots(G, 6);
  K.giveAbility(G, 'rage', { force: true, level: 2 });
  K.giveAbility(G, 'landslide', { force: true, level: 2 });
  s.synergies = []; s.synergyAttempts = {}; s.abilityUseLog = [];
  const setDay = (d, part) => { G.state.village.day = d; s.day = d; G.dayPart = part; };
  for (let d = 0; d < 2; d++) { setDay(40 + d, 1); G.noteAbilityUse('rage'); G.noteAbilityUse('landslide'); }
  T.ok('two days of both legs together: not yet', !(s.synergies || []).includes('hammer_and_anvil'));
  // used apart (different day-parts) does not count
  setDay(42, 0); G.noteAbilityUse('rage'); setDay(42, 2); G.noteAbilityUse('landslide');
  T.ok('legs used in different parts of the day do not count', !(s.synergies || []).includes('hammer_and_anvil'));
  setDay(43, 1); G.noteAbilityUse('rage'); G.noteAbilityUse('landslide');
  T.ok('the third day of both legs in one day-part finds Hammer and Anvil', (s.synergies || []).includes('hammer_and_anvil'));
  G.recomputeActiveSynergies();
  T.ok('it is active while the legs are held', (s.activeSynergies || []).includes('hammer_and_anvil'));

  // ---- 3. a villager finds a duo by holding its legs ----
  T.section('villager discovery');
  const v = G.state.village;
  const vid = v.roster.find(id => id !== G.villagerId);
  v.npcAbilities = v.npcAbilities || {};
  v.npcAbilities[vid] = ['pocket_sand'];
  v.npcSynergies = {}; v.npcSynergyDays = {};
  for (let d = 0; d < 14; d++) G.npcSynergyTick(v);
  T.ok('one leg held fourteen days: nothing', !((v.npcSynergies[vid] || []).includes('sand_and_knuckles')));
  v.npcAbilities[vid] = ['pocket_sand', 'adrenaline_surge'];
  v.npcSynergyDays = {};
  for (let d = 0; d < 11; d++) G.npcSynergyTick(v);
  T.ok('a leg set held eleven days: not yet', !((v.npcSynergies[vid] || []).includes('sand_and_knuckles')));
  const tel0 = K.teleEvents(G, 'villager_synergy').filter(e => e.synergy === 'sand_and_knuckles').length;
  G.npcSynergyTick(v);
  T.ok('the twelfth day finds Sand and Knuckles (a later leg set of requires_any)', (v.npcSynergies[vid] || []).includes('sand_and_knuckles'));
  T.ok('the find is on the record as theirs', K.teleEvents(G, 'villager_synergy').filter(e => e.synergy === 'sand_and_knuckles' && e.vid === vid).length === tel0 + 1);

  // ---- 4. Hammer and Anvil in the tactical fight ----
  T.section('in the fight');
  function setup(playerHolds, villagerHolds) {
    K.newRun(G);
    G.state.systemArrived = true;
    const vv = G.state.village, me = G.villagerId;
    const ally = vv.roster.filter(id => id !== me)[0];
    G.ensureVillagerPositions();
    for (const id of vv.roster) vv.positions[id] = { mx: 8, my: 8 };
    vv.positions[ally] = { mx: 3, my: 4 };
    const foe = K.fight(G, 'hushwolf', { party: true, px: 2, py: 4, mx: 4, my: 4 });
    const f = G.tbfight;
    const af = f.fighters.find(x => x.kind === 'villager' && x.villagerId === ally);
    if (!af) throw new Error('prepared ally did not join the actual tactical party');
    af.mx = 3; af.my = 4; foe.mx = 4; foe.my = 4;
    const sc = G.state.scholar;
    sc.activeSynergies = playerHolds ? ['hammer_and_anvil'] : [];
    vv.npcSynergies = vv.npcSynergies || {};
    for (const id of vv.roster) vv.npcSynergies[id] = [];
    if (villagerHolds) vv.npcSynergies[ally] = ['hammer_and_anvil'];
    S.triggers.reindex();
    return { af, foe };
  }
  // a hushwolf bite on one of the party; armour takes some of it
  function strike(c, key, raw) {
    const x0 = c.foe.mx, y0 = c.foe.my;
    c.foe.telegraph = { name: 'test lunge' };
    const landed = G.tbDamage(key || c.af.key, raw || 30, 'test bite', c.foe.key);
    return { landed, moved: Math.abs(c.foe.mx - x0) + Math.abs(c.foe.my - y0), lostSwing: !c.foe.telegraph };
  }
  let c = setup(true, false);
  let r = strike(c);
  T.ok('player holds it: the thing that hit the ally is shoved back', r.moved >= 1, JSON.stringify(r));
  T.ok('player holds it: its wound-up swing is lost', r.lostSwing, JSON.stringify(r));
  c = setup(false, true);
  r = strike(c, 'p');
  T.ok('a villager holds it: the same shove and interrupt when the player beside them is hit', r.moved >= 1 && r.lostSwing, JSON.stringify(r));
  c = setup(false, true);
  r = strike(c);
  T.ok('a villager holds it: not for a blow on their own body (it guards the others)', r.moved === 0 && !r.lostSwing, JSON.stringify(r));
  c = setup(false, false);
  r = strike(c);
  T.ok('nobody holds it: nothing moves', r.landed >= 4 && r.moved === 0 && !r.lostSwing, JSON.stringify(r));
  c = setup(true, false);
  r = strike(c, null, 3);
  T.ok('a glancing blow (under 4 landed) does not trigger it', r.landed > 0 && r.landed < 4 && r.moved === 0 && !r.lostSwing, JSON.stringify(r));
  if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }

  // ---- 5. a duo counts for both paths' godhoods ----
  T.section('godhood');
  for (const d of duos) {
    const both = (d.paths || []).every(p => pathOf[p] && (pathOf[p].requires.synergies || []).includes(d.id));
    T.ok(`${d.id} counts toward the synergy leg of ${d.paths.join(' and ')}`, both);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
