#!/usr/bin/env node
'use strict';
// The partial muster (src/js/shelter.js musterPlan, game.js resolveAssignments,
// havenGrowth.js havenRout, havenLife.js shelter ask).
// A review ran the play-loop bot with the muster held: the muster stopped
// every duty while 20-32 people still ate, pantries fell from 143-247k to
// under 7k and 7 of 11 Havens were lost to hunger; the sheltered did not
// count as defenders, so 25 of 38 raids broke through and took 30% of the
// stores; and the card offered nothing but stand-down. The muster's own line
// promises "the garden crews double up … We outlast it". Claims, each on the
// real game through the shared harness:
//   1. hall work goes on inside; yard work goes on in pairs unless the monster
//      is within the yard's reach; work beyond the yard stops except for a
//      crew of at least two whose temperament takes them out, and they leave
//      the shelter for the day and come back in quietly at the daily check;
//   2. a mustered garden keeper still works the beds while the yard is open;
//   3. the sheltered hold the hall: raiders who reach Haven need to outnumber
//      everyone able behind the door to sack it;
//   4. the card says what the village knows and offers a sortie and a call
//      for help beside stand-down;
//   5. the sortie is a real fight with real rations and the neighbours at the
//      door; killed or driven off, the treeline clears and the muster stands
//      down; beaten back, the party comes back inside;
//   6. asking for help raises the aid crisis and sends the runner.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

async function main() {
  const seed = Number(process.env.SEED || 7);
  const { Game: G } = await loadGame({ seed, mode: 'test-muster-partial' });
  await quietLog(() => setupGame(G));
  console.log(`The partial muster (seed ${seed})`);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  const cfg = G.data.migration.muster;
  ok(!!cfg && cfg.crewMin === 2 && cfg.hallTasks.includes('cook') && cfg.yardTasks.includes('garden'), 'the muster numbers live in migration.json muster');
  // Enough people for the cases: hire hands from the background survivors.
  const want = 8;
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= want) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  ok(people.length >= want, `${people.length} people at Haven`);
  v.health = v.health || {};
  for (const id of people) v.health[id] = 100;
  // Trusting enough to take an ask (standing asks refuse under trust 20 for
  // hall and yard work, game.js resolveAssignments); unset trust reads 10.
  v.trust = v.trust || {}; for (const id of people) v.trust[id] = 50;
  const place = (dx, dy) => { G.state.worldMonsters = []; return G.spawnWorldMonster(w4, hx + dx, hy + dy, {}); };
  const mon = () => (G.worldMonsters() || [])[0];

  // ---- 1. who works while mustered ----
  place(2, 0);
  G.shelterMusterCheck();
  ok(!!v.shelterMustered && people.every(id => G.isSheltered(id)), 'a wave-4 two tiles out: Haven musters everyone');
  const temper = {};
  G.npcTemper = id => temper[id] || 'cautious';
  cfg.goOut = { bold: 1, cautious: 0 };
  const worked = [];
  G.resolveOneAssignment = function (vid, a) { worked.push([vid, a && a.task]); return null; };
  const assign = (map) => { v.assignments = {}; v.taskLeads = {}; for (const [id, t] of Object.entries(map)) v.assignments[id] = { task: t, assignedDay: G.state.scholar.day, assignedPart: G.dayPart }; };
  // Standing asks (w13 2026-12-18, game.js standingAskDue): hunt, cook and
  // garden are worked once a day, at the turn into night, and every ask once
  // a part. Each turn here is the dusk turn of its own day, so every fresh
  // ask is due once, as the game would work it.
  const run = () => { worked.length = 0; v.musterWill = {}; G.dayPart = 2; G.resolveAssignments(); return new Set(worked.map(w => w[0])); };
  const [a, b, c, d, e] = people;
  assign({ [a]: 'cook', [b]: 'garden', [c]: 'water' });
  let w = run();
  ok(w.has(a), 'hall work goes on inside: the cook cooks');
  ok(w.has(b) && w.has(c), 'yard work goes on in pairs: the gardener and the water carrier');
  ok(G.isSheltered(a) && G.isSheltered(b) && G.isSheltered(c), 'hall and yard workers stay sheltered');
  assign({ [b]: 'garden' });
  w = run();
  ok(w.has(b), 'a lone gardener takes a partner from the hall and works');
  assign({ [a]: 'forage', [b]: 'fish' });
  w = run();
  ok(!w.has(a) && !w.has(b) && G.isSheltered(a) && G.isSheltered(b), 'cautious foragers stay in: work beyond the yard stops');
  temper[a] = 'bold';
  assign({ [a]: 'forage', [b]: 'fish' });
  w = run();
  ok(!w.has(a) && G.isSheltered(a), 'one willing forager does not walk out alone');
  temper[b] = 'bold';
  delete v.musterSaidDay; delete v.musterWork; // the fire tells the day's work once a day; a fresh day's tally
  // The cautious one's ask is beyond the yard: a scout. (Re-pinned 2026-12-18,
  // w11, by design: wood is yard work now, migration.json muster.yardTasks,
  // the woodlot being Haven's yard as havenWork.js havenWoodlotOpen has it;
  // a wood ask is worked in pairs while the yard is open, so it no longer
  // shows a cautious villager staying in.)
  assign({ [a]: 'forage', [b]: 'fish', [c]: 'scout' });
  w = run();
  ok(w.has(a) && w.has(b) && !w.has(c), 'two bold ones walk out together; the cautious one stays in');
  ok(!G.isSheltered(a) && !G.isSheltered(b) && G.isSheltered(c), 'the crew leaves the shelter for the day');
  {
    const mw = v.musterWork || {};
    ok(mw.day === G.state.scholar.day && mw.ids.includes(a) && mw.ids.includes(b) && !mw.ids.includes(c),
      'the day keeps who the muster put to work (village.musterWork), for Haven\'s upkeep to ask them last');
  }
  ok(said.some(t => /walk out together/.test(t)), 'the fire says who walked out');
  said.length = 0;
  const back = G.shelterMusterCheck();
  ok(G.isSheltered(a) && G.isSheltered(b) && back.n === 0, `the daily check brings the crew back in quietly (n ${back.n})`);
  ok(!said.some(t => /more come inside/.test(t)), 'their return is not news');
  // Nerve, not a roll (Steve 2026-12-17: "very few things in this should be
  // dice driven"): the same person on the same day decides the same way.
  {
    const pde = G.pantryDaysEstimate;
    let pdays = 10;
    G.pantryDaysEstimate = () => pdays;
    const goOut0 = cfg.goOut;
    cfg.goOut = { steady: 0.35, restless: 0.55 };
    temper[d] = 'steady';
    const will = () => { const seen = new Set(); for (let i = 0; i < 20; i++) { v.musterWill = {}; seen.add(G.musterWillGo(d)); } return seen.size === 1 ? [...seen][0] : 'varies'; };
    ok(will() === false, 'a steady villager stays in while the stores hold');
    pdays = 0.5;
    ok(will() === true, 'the pantry nearly empty: the steady one walks out');
    v.health[d] = 50;
    ok(will() === false, 'wounded, the same villager stays in');
    v.health[d] = 100;
    pdays = 10;
    temper[d] = 'restless';
    place(3, 0);
    ok(will() === true, 'a restless villager walks out with the thing three tiles off');
    place(2, 0);
    ok(will() === false, 'two tiles off, the same villager stays in');
    G.pantryDaysEstimate = pde;
    cfg.goOut = goOut0;
    temper[d] = 'cautious';
    v.musterWill = {};
  }
  // The monster at the fence: the yard closes, the hall goes on.
  place(1, 0);
  assign({ [a]: 'cook', [b]: 'garden', [c]: 'water' });
  w = run();
  ok(w.has(a) && !w.has(b) && !w.has(c), 'the monster within the yard\'s reach: hall work only');
  // ---- 2. the garden keeper ----
  ok(G.gardenKeeperReady(d) === false, 'the keeper sheltered with the monster at the fence: not ready');
  place(2, 0);
  ok(G.gardenKeeperReady(d) === true, 'the keeper sheltered with the yard open: works the beds');
  v.assignments = {};

  // ---- 3. the sheltered hold the hall ----
  G.state.worldMonsters = [];
  const r1 = G.spawnWorldMonster(w4, hx, hy, {}), r2 = G.spawnWorldMonster(w4, hx, hy, {});
  const raiders = [r1, r2].filter(Boolean);
  ok(raiders.length === 2, 'two raiders stand in Haven');
  const k0 = G.pantryKcal();
  ok(G.havenRout(raiders, hx, hy) === null, 'everyone sheltered and able: they hold the hall, no sack');
  for (const id of people.slice(1)) v.health[id] = 30;
  const rout = G.havenRout(raiders, hx, hy);
  ok(!!rout, 'with only one able behind the door the raiders break in (control)');
  for (const id of people) v.health[id] = 100;
  ok(G.pantryKcal() <= k0, 'the control sacked, the hold did not');

  // ---- 4. the card ----
  delete v.shelterMustered; G.releaseShelter();
  place(2, 0);
  G.shelterMusterCheck();
  const card = () => (G.havenAsks() || []).find(x => x.kind === 'shelter');
  let k = card();
  const ids = k ? k.choices.map(x => x.id) : [];
  ok(ids.includes('sortie') && ids.includes('help') && ids.includes('standdown'), `the card: ${ids.join(', ')}`);
  ok(k && /nobody knows what works on it/.test(k.text), 'it says the trick is not known');
  ok(k && /feels/.test(k.text), 'it gives the body\'s feeling about the thing');
  const helpC = k && k.choices.find(x => x.id === 'help');
  const links0 = (G.villageLinks('haven') || []).length;
  ok(helpC && (links0 ? helpC.ok : (!helpC.ok && /no neighbour linked/.test(helpC.label))), 'help needs a linked village');
  const sortieC = k && k.choices.find(x => x.id === 'sortie');
  ok(sortieC && sortieC.ok, 'a sortie is open with fit hands at Haven');
  // Once the trick is found (state.monsterCounters, the same test the fight
  // card uses), the card names it. Few wave-4s carry a counter, so this one
  // is given one for the check.
  const ctr0 = w4.counter;
  w4.counter = { kind: 'test', trick: 'Bright fire turns it.' };
  ok(!/what works on it:/.test(card().text), 'a counter nobody has found stays unnamed');
  G.state.monsterCounters = G.state.monsterCounters || {};
  G.state.monsterCounters[w4.id] = 1;
  ok(/what works on it: Bright fire turns it/.test(card().text), 'once the trick is found the card names it');
  delete G.state.monsterCounters[w4.id];
  if (ctr0) w4.counter = ctr0; else delete w4.counter;

  // ---- 6. help ----
  const helpR = G.shelterCallHelp();
  ok(!!G.aidCrisis() && G.aidCrisis().wave === 4, 'asking for help raises the aid crisis for the thing at the treeline');
  ok(links0 ? helpR !== 'nolink' : helpR === 'nolink', `the runner goes only where a link runs (${helpR})`);
  k = card();
  ok(k && !k.choices.find(x => x.id === 'help').ok && /a call is out/.test(k.choices.find(x => x.id === 'help').label), 'the card shows the call is out');

  // ---- 5. the sortie ----
  const real = G.fieldFight;
  let fopts = null, outcome = 'vKill';
  G.fieldFight = function (vid, mdef, m, o) { fopts = o; return { outcome, vTaken: 0 }; };
  G.aidCrisis().helpAtDoor = [{ villageId: 'nb1', leader: 'Ana', partySize: 3, faces: ['Ana'] }];
  for (const id of people) temper[id] = 'cautious';
  temper[e] = 'bold';
  v.health[d] = 50;
  const party = G.musterSortieParty();
  ok(party.length === 3 && party[0] === e && !party.includes(d), 'the sortie takes three fit hands, the bold first, never the hurt');
  // food in the stores for the rations
  for (let i = 0; i < 5; i++) G.pantryAdd({ name: 'test meal', kcalEach: 2000, units: 1, spoilDay: 9999 });
  const p0 = G.pantryKcal();
  const viaCard = G.havenAnswer('shelter', 'sortie'); // the card's own answer
  let s = (viaCard && viaCard.result) || {};
  ok(s.ok && s.paid === Math.min(p0, 3 * cfg.sortieRations) && G.pantryKcal() === p0 - s.paid, `a day's rations each from the stores (${s.paid} kcal)`);
  ok(fopts && fopts.allyVids.includes('aid:nb1:0') && fopts.foreignAllies['aid:nb1:0'] && fopts.allyFromStart, 'the neighbours at the door fight beside them from the first blow');
  ok(!(G.worldMonsters() || []).length && !v.shelterMustered, 'killed: the treeline clears and the muster stands down');
  ok(!G.aidCrisis(), 'the door is quiet: the aid crisis resolves');
  // driven off
  place(2, 0); G.shelterMusterCheck();
  outcome = 'mFlee';
  s = G.shelterSortie();
  const m1 = mon();
  ok(m1 && Math.max(Math.abs(m1.tx - hx), Math.abs(m1.ty - hy)) >= cfg.outsideAt, 'driven off: it retreats past the treeline');
  ok(!v.shelterMustered, 'and the muster stands down');
  // beaten back
  place(2, 0); G.shelterMusterCheck();
  outcome = 'vFlee';
  s = G.shelterSortie();
  ok(!!v.shelterMustered && s.party.every(id => G.isSheltered(id)), 'beaten back: the muster holds and the party is back inside');
  const again = G.shelterSortie();
  ok(!again.ok && again.why === 'today', 'one sortie a day: a second the same day is refused');
  const sc = card().choices.find(x => x.id === 'sortie');
  ok(sc && !sc.ok && /went out today/.test(sc.label), 'the card says the sortie went out today');
  G.state.scholar.day = (G.state.scholar.day || 0) + 1;
  // the real engine
  G.fieldFight = real;
  s = G.shelterSortie();
  ok(s.ok && ['vKill', 'mFlee', 'vFlee', 'vDie', 'none'].includes(s.outcome), `a real played fight (${s.outcome})`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
