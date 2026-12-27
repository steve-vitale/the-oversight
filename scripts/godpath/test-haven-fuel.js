'use strict';
// HAVEN'S FIRE UNDER A MUSTER (w11 2026-12-18, w6's finding on non-goal
// seeds 62001-62008: a muster closed the woodlot, nobody cut wood, the hearth
// could not boil and the clean side ran dry while creek water was held; a
// wood ask was accepted and never worked). Water stays Haven's job (Steve's
// call 2026-12-18: "Haven's job (Recommended)". "Keep it as built. The
// cistern and the haulers carry the pressure, and the body's thirst is the
// clock on every trip away."), so the play loop gets no Boil press; the
// hearth must not stall while wood is within reach. Proven on the live
// runtime, each claim beside a control that fails without the fix:
//  1. a wood ask under a muster is worked like yard work, in pairs, while the
//     monster is beyond the yard's reach (havenWork.js havenWoodlotOpen);
//     within it, cutting is work beyond the yard: a crew whose nerve takes
//     them out still cuts, an anxious lone asker stays in;
//  2. the ask card takes no yard ask silently: a yard ask nobody works now is
//     blocked with the reason and refused by assignTask; a wood ask is taken
//     with what it waits on said; the row says which, in one line;
//  3. Haven's fuel is the woodpile, then the logs and branches in the hall's
//     stash (ported from wayfarers.js _wfWood and the field fire's feedFuel):
//     the hearth boils and the fires burn from it;
//  4. logs the bearer carries home and sets in the stash reach the hearth;
//     logs left in the pack are not taken.
const K = require('./lib'), T = K.reporter('haven-fuel');

(async () => {
  const G = await K.load({ seed: 20261218 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const cfg = G.data.migration.muster;
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  // Enough people for a crew and a partner: hire from the background survivors.
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= 6) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  T.ok('a village with people to work', people.length >= 6, `${people.length}`);
  v.health = v.health || {}; v.trust = v.trust || {}; v.away = {};
  for (const id of people) { v.health[id] = 100; v.trust[id] = 60; }
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  const place = d => { G.state.worldMonsters = []; return G.spawnWorldMonster(w4, hx + d, hy, {}); };
  const [a] = people;
  // Nobody walks out beyond the yard in these cases: every nerve is low.
  const temper0 = G.npcTemper; G.npcTemper = () => 'anxious';

  T.section('1. a wood ask under a muster: the yard\'s rule while it is open, a crew\'s nerve once it is shut');
  place(2);
  G.shelterMusterCheck();
  T.ok('a wave-4 two squares out: Haven musters everyone', !!v.shelterMustered && people.every(id => G.isSheltered(id)));
  const [, mate] = people;
  const askWood = (ids) => { v.assignments = {}; for (const id of (ids || [a])) v.assignments[id] = { task: 'wood', assignedDay: s.day, assignedPart: 0, standing: true }; v.taskLeads = {}; };
  const turn = () => { v.musterWill = {}; delete v.musterWork; G.dayPart = 1; for (const id of people) if (!G.isSheltered(id)) G.shelterVillagers([id]); const w0 = v.wood || 0; G.resolveAssignments(); return (v.wood || 0) - w0; };
  askWood(); v.wood = 0;
  const cutOpen = turn();
  T.ok('the monster beyond the yard\'s reach: a lone, anxious wood asker works the woodlot, in pairs', G.havenWoodlotOpen() && cutOpen > 0 && (v.musterWork.ids || []).length >= 2, JSON.stringify({ cutOpen, work: v.musterWork }));
  // Control: wood as work beyond the yard only (before 2026-12-18): the same lone, anxious asker is never worked.
  const lt = cfg.woodlotTasks; cfg.woodlotTasks = [];
  askWood(); v.wood = 0;
  const cutOld = turn();
  cfg.woodlotTasks = lt;
  T.ok('control: with no woodlot rule the same ask is never worked', cutOld === 0, `${cutOld}`);
  place(0);
  askWood(); v.wood = 0;
  const cutShut = turn();
  T.ok('the monster within the yard\'s reach: an anxious asker stays in, nobody cuts, the ask stands', !G.havenWoodlotOpen() && cutShut === 0 && !!(v.assignments || {})[a], `${cutShut}`);
  G.npcTemper = () => 'bold';
  askWood([a, mate]); v.wood = 0;
  const cutCrew = turn();
  T.ok('the monster within reach: two bold wood askers walk out as a crew and cut', cutCrew > 0, `${cutCrew}`);
  // Control: the woodlot held like the yard (the first cut of this round) stops even a bold crew.
  const yt = cfg.yardTasks; cfg.yardTasks = yt.concat(['wood']);
  askWood([a, mate]); v.wood = 0;
  const cutYard = turn();
  cfg.yardTasks = yt;
  T.ok('control: wood held as yard work, the same bold crew never cuts', cutYard === 0, `${cutYard}`);
  G.npcTemper = () => 'anxious';

  T.section('2. the card says what a yard ask under a muster waits on');
  v.assignments = {};
  const askAct = () => (G.havenPersonActs(a) || []).find(x => x.id === 'ask');
  const opt = id => ((askAct() || {}).opts || []).find(o => o.id === id) || {};
  const wo = opt('wood');
  // Read through why/sub, not the map's shape (w13's r4 adds a `now` state for
  // the task a person already does; lead's merge note 2026-12-18).
  T.ok('the wood choice stays open and says it waits on a crew, naming the woodlot and the fuel left', wo.ok !== false && !wo.why && /woodlot/.test(wo.sub || '') && /nerve/.test(wo.sub || '') && /log/.test(wo.sub || ''), JSON.stringify(wo));
  const wa = opt('water');
  T.ok('the water choice is blocked, with the reason', wa.ok === false && /creek/.test(wa.why || ''), JSON.stringify(wa));
  T.ok('a choice beyond the yard is not touched by the yard rule', !opt('forage').why && !/reach/.test(opt('forage').sub || ''), JSON.stringify(opt('forage')));
  heard.length = 0;
  const r = G.havenPersonDo(a, 'ask', 'water');
  T.ok('pressing water anyway: refused, with the reason said, no ask stands', r && r.ok === false && !(v.assignments || {})[a] && heard.some(t => /creek/.test(t)), JSON.stringify({ r, asg: v.assignments, heard }));
  const r2 = G.assignTask(a, 'water', { via: 'in-person' });
  T.ok('assignTask refuses it the same way', r2 && r2.ok === false && r2.held && !(v.assignments || {})[a], JSON.stringify(r2));
  heard.length = 0;
  const r3 = G.assignTask(a, 'wood', { via: 'in-person' });
  T.ok('a wood ask is taken, and the line says it waits on a crew with the nerve', r3 && r3.ok && ((v.assignments || {})[a] || {}).task === 'wood' && heard.some(t => /Each day/.test(t) && /nerve to walk out/.test(t)), JSON.stringify({ r3, heard }));
  const row = askAct() || {};
  T.ok('a standing wood ask says so on the row, in one short line', row.sub === 'Each day: gather wood (only with a crew)', row.sub);
  v.assignments = { [a]: { task: 'water', assignedDay: s.day, assignedPart: 0, standing: true } };
  T.ok('a standing water ask says it is held, in one short line', (askAct() || {}).sub === 'Each day: fetch water (held: muster)', (askAct() || {}).sub);
  place(2);
  // knowing no water in reach is said on the card (w12 2026-12-26); the
  // control reads a Haven that knows its creek, told at the hearth; PREPARED:
  // a creek a ring out (this seed's nearest is three rings, a long walk)
  G.map.tiles[v.py ?? 4][(v.px ?? 4) + 1].type = 'creek';
  K.hallKnowsWater(G);
  const rowFar = (askAct() || {}).sub;
  v.assignments = {};
  T.ok('control: the monster beyond the yard\'s reach, the choices read as usual', !opt('water').why && opt('water').ok !== false && !/reach/.test(opt('wood').sub || '') && rowFar === 'Each day: fetch water', JSON.stringify([opt('water'), opt('wood'), rowFar]));
  v.assignments = {};

  T.section('3. Haven\'s fuel: the pile, then the stash\'s logs and branches');
  const mats = G.stashState().materials;
  const boil = (pile, logs, branches, dirty) => {
    v.wood = pile; mats.wood = logs; mats.branch = branches;
    v.water = { clean: 0, dirty };
    G.hearthBoil();
    return { clean: v.water.clean, dirty: v.water.dirty, pile: v.wood, logs: mats.wood, branches: mats.branch };
  };
  heard.length = 0;
  const b1 = boil(0, 2, 3, 30);
  T.ok('an empty woodpile: the hearth burns the stash\'s logs, then branches three to a log', b1.clean === 18 && b1.logs === 0 && b1.branches === 0 && heard.some(t => /hall's stash/.test(t)), JSON.stringify({ b1, heard }));
  const b0 = boil(0, 0, 0, 30);
  T.ok('control: nothing in the pile or the stash, nothing boils', b0.clean === 0 && b0.dirty === 30, JSON.stringify(b0));
  const b2 = boil(10, 4, 6, 30);
  T.ok('the pile burns first: the stash is untouched while the pile covers it', b2.clean === 30 && b2.pile === 5 && b2.logs === 4 && b2.branches === 6, JSON.stringify(b2));
  // The fires on a cold night: the stash keeps the hall warm when the pile is gone.
  // Re-pinned 2026-12-21 (Form A, an intended design change): the night's
  // burn is the hearth's own (havenHearthBurn), stubbed to three logs; the
  // hearth starts lit with nothing owed.
  const cold0 = G.havenColdNow, burn0 = G.havenHearthBurn;
  G.havenColdNow = () => true; G.havenHearthBurn = () => ({ hearths: 1, heat: 2.5, cook: 0.5, logs: 3 });
  const night = (logs) => { v.wood = 0; mats.wood = logs; mats.branch = 0; v.water = { clean: 0, dirty: 0 }; v.havenWork = { wear: 0 }; v.hearth = { cold: false, owed: 0 }; G.state.worldMonsters = []; place(0); return G.havenUpkeepDay(); };
  const warm = night(3), chill = night(0);
  G.havenColdNow = cold0; G.havenHearthBurn = burn0;
  T.ok('a cold night with the woodlot shut: the fires burn the stash\'s logs and nobody is cold', !warm.cold && warm.burned === 3 && warm.cut === 0, JSON.stringify(warm));
  T.ok('control: the same night with an empty stash is cold', chill.cold === true, JSON.stringify(chill));

  T.section('4. logs carried home reach the hearth through the stash');
  G.state.worldMonsters = []; delete v.shelterMustered;
  const access = G.havenStoresAccess; G.havenStoresAccess = () => 'full';
  mats.wood = 0; mats.branch = 0; v.wood = 0;
  G.addWood(3);
  v.water = { clean: 0, dirty: 18 };
  G.hearthBoil();
  T.ok('control: logs left in the pack are not burned by the hearth', v.water.clean === 0 && G.woodCount() === 3, JSON.stringify({ w: v.water, pack: G.woodCount() }));
  heard.length = 0;
  G.donateMaterial('wood', 3);
  T.ok('set in the stash, the line says the hearth burns them', mats.wood === 3 && G.woodCount() === 0 && heard.some(t => /hearth burns them/.test(t)), JSON.stringify({ stash: mats.wood, heard }));
  G.hearthBoil();
  T.ok('the hearth boils with the logs the bearer brought home', v.water.clean === 18 && mats.wood === 0, JSON.stringify({ w: v.water, stash: mats.wood }));
  T.ok('the header counts the stash in the woodpile\'s days', (() => { mats.wood = 9; v.wood = 0; return G.havenFuelLogs() === 9; })());
  G.havenStoresAccess = access; G.npcTemper = temper0;

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
