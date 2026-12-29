'use strict';
// Haven's hands at the counter (Steve 2026-12-17: "We want the player making
// decisions, not just grinding out resources constantly"). Residents at
// Haven who are free this part do the counter's obvious work at their own
// skill, as their own part's work; the bearer keeps one standing choice and
// every decision about food nobody knows.
// Prepared scene (labelled): a new run, the bearer at Haven, every resident
// but the ones under test busy resting indoors, real items on the counter
// (a deer carcass from foodCarcass, hickory nuts in shell, a bag of unknown
// plants, unknown monster flesh, a finished batch).
const K = require('./lib'), T = K.reporter('counter hands');
(async () => {
  const G = await K.load({ seed: 20261217 });
  const deer = () => (G.data.animals || []).find(a => a.id === 'white_tailed_deer');
  let A = null, B = null;
  const scene = (mode) => {
    K.newRun(G);
    const s = G.state.scholar, v = G.state.village;
    s.inventory = []; s.prepStash = []; s.day = 10; s.health = 100; s.kcal = 2400;
    G.state.activeContest = null; G.pendingEncounter = false; G.pendingMonsterId = null;
    v.pantry = []; v.pantryKcal = 0; v.assignments = {}; v.taskLeads = {}; v.away = {};
    v.gardenKeeper = null; v.gardenKeeperDeclined = true;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    const ids = (v.roster || []).filter(id => id !== G.villagerId && G.gardenKeeperReady(id));
    [A, B] = ids;
    for (const id of v.roster || []) {
      if (id === G.villagerId) continue;
      const p = G.getPerson(id); if (p) p.foodXp = {};
      const o = G.objOf(id);
      Object.assign(o, id === A || id === B ? { kind: 'idle', state: 'idle', indoor: false, partsLeft: null } : { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
    }
    // A has done the butcher's, cook's and smoker's work for a season.
    G.getPerson(A).foodXp = { butcher: 30, cook: 30, preserver: 30 };
    // B is busy unless a check frees them.
    Object.assign(G.objOf(B), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
    const st = s.prepStash;
    st.push(G.foodCarcass(deer(), 20000, s.day));
    st.push({ plantId: 'hickory_nut', units: 6, kg: 0.1, spoilDay: s.day + 30, foodKind: 'nut', foodState: 'in_shell', edible: false, kcalEach: 0, hiddenKcal: 200, name: 'Hickory nut (in shell)' });
    st.push({ lump: { stinging_nettle: { units: 3, day: s.day } }, lumpForm: 'leafy', units: 3, kg: 0.1, spoilDay: s.day + 3, name: 'Bag of unfamiliar greens', foodKind: 'plant', foodState: 'unknown', edible: false, kcalEach: 0 });
    st.push({ name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 });
    if (mode) G.counterDo('hands', mode);
    return st;
  };
  const kinds = () => G.prepStash().map(it => it.foodState + ':' + (it.plantId || it.material || it.name));

  // 1. The card leaves the hands' work off and says who will do it.
  let st = scene();
  T.ok('prepared: two residents at Haven under test, A skilled at the counter, B not', !!A && !!B && G.specialistSkill(G.villagePeople().find(p => p.id === A), 'butcher') === 3, A + ' ' + B);
  let c = G.counterOptions();
  T.ok('the card: the carcass and the nuts are the hands\' work, not on it', c && c.item && c.item.lump && !c.options.some(o => ['clean', 'askclean', 'shell'].includes(o.verb)), JSON.stringify(c && c.options.map(o => o.verb)));
  T.ok('the card names who will see to it', c && c.hands && c.hands.waiting >= 3 && c.hands.names.length === 1, JSON.stringify(c && c.hands && { w: c.hands.waiting, n: c.hands.names }));
  T.ok('the standing choice is on the counter: the other three ways', c && c.batch.filter(b => b.verb === 'hands').map(b => b.idx).join() === 'cook,smoke,off');
  T.ok('a finished batch is the hands\' to shelve: no Into the pantry press', c && !c.putAway);

  // 2. The part turns through the real clock: the hands work.
  const ticks0 = G.state.scholar.dayTicks, watch0 = JSON.stringify(G.getPerson(A).foodWatch || {});
  const kcal0 = G.state.scholar.kcal, pantry0 = G.pantryKcal();
  const PART = G.TIME.TICKS_PER_PART;
  G.tickAction(PART - (G.state.scholar.dayTicks % PART));
  const last = G.state.village.counterHandsLast || {};
  T.ok('wired: the part turning (advancePart, resolveAssignments) ran the hands', last.day === 10 && last.hands === 1, JSON.stringify(last));
  T.ok('the carcass is cleaned at A\'s skill: 72% of the gross in portions (C20 one cleaning rule: 0.60 + 0.04 x 3), the hide and bone on the counter', G.prepStash().some(it => it.foodState === 'cleaned' && it.plantId === 'meat_white_tailed_deer' && it.kcalEach * it.units > 14300 && it.kcalEach * it.units < 14500) && G.prepStash().some(it => it.material === 'hide'), JSON.stringify(kinds()));
  const shelled = (G.state.village.pantry || []).find(it => it.plantId === 'hickory_nut');
  T.ok('the nuts are shelled at the counter\'s 75%, then shelved as finished food', shelled && shelled.foodState === 'shelled' && shelled.kcalEach === 150 && !G.prepStash().some(it => it.plantId === 'hickory_nut'), JSON.stringify(shelled));
  T.ok('the finished batch went onto the pantry shelves too (68 + 900 kcal)', G.pantryKcal() === pantry0 + 68 + 900 && !G.prepStash().some(it => it.name === 'Stinging Nettle'), (G.pantryKcal() - pantry0) + ' kcal');
  T.ok('the unknown bag is untouched: it is yours to sort', G.prepStash().some(it => it.lump && it.units === 3));
  T.ok('A practised (foodXp) but the bearer watched nothing and learned nothing', (G.getPerson(A).foodXp.butcher || 0) === 31 && JSON.stringify(G.getPerson(A).foodWatch || {}) === watch0);
  T.ok('none of the bearer\'s time: the clock moved only by the ticks this check spent', G.state.scholar.dayTicks - ticks0 === PART - (ticks0 % PART) && G.state.scholar.kcal <= kcal0);
  const oA = G.objOf(A);
  T.ok('A spent their part on it: a cook chore indoors, the racks count them once', oA.kind === 'HAVEN_CHORE' && oA.chore === 'cook' && oA.state === 'indoor' && (G.state.village.homeCookDay || {})[A] === 10, JSON.stringify(oA));

  // 3. Next part: A is busy, nobody else free: the cleaned meat is yours to decide.
  c = G.counterOptions();
  T.ok('with nobody free, the cleaned meat\'s how-far decision is on the card for the bearer', c && c.item && c.item.foodState === 'cleaned' && c.options.some(o => o.verb === 'cook') && c.options.some(o => o.verb === 'smoke'), JSON.stringify(c && c.item && c.item.foodState));
  const turn0 = G.counterHandsTurn();
  T.ok('and the hands\' turn does nothing', !Object.keys(turn0.done).length && !turn0.shelved);

  // 4. B is free but has no skill: shells, never butchers or cooks.
  st = scene();
  Object.assign(G.objOf(A), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
  Object.assign(G.objOf(B), { kind: 'idle', state: 'idle', indoor: false, partsLeft: null });
  G.getPerson(B).foodXp = {};
  const bSkill = t => G.specialistSkill(G.villagePeople().find(p => p.id === B), t);
  if (bSkill('butcher') === 0 && bSkill('cook') === 0) {
    c = G.counterOptions();
    T.ok('unskilled hands leave the carcass to the bearer', c && c.item && c.item.foodState === 'carcass', JSON.stringify(c && c.item && c.item.name));
    const r = G.counterHandsTurn();
    T.ok('but shell the nuts and shelve the finished batch', r.done.shell === 1 && !r.done.butcher && r.shelved === 2, JSON.stringify(r));
    T.ok('shelling and shelving are done in passing: B\'s part is still their own', !r.held.length && G.objOf(B).kind === 'idle', JSON.stringify(G.objOf(B)));
  } else T.todo('B\'s trade is a food trade on this seed; the unskilled case needs another resident');

  // 5. The standing choice: smoke it; leave it to me.
  st = scene('smoke');
  G.counterHandsTurn();
  Object.assign(G.objOf(A), { kind: 'idle', state: 'idle', indoor: false, partsLeft: null });
  delete G.state.village.homeCookDay[A];
  G.counterHandsTurn();
  T.ok('"Hands: smoke it": the cleaned deer is smoked, keeping a month and more', G.prepStash().some(it => it.plantId === 'meat_white_tailed_deer' && it.foodState === 'preserved' && it.spoilDay >= 10 + 30) || G.state.village.pantry.some(it => it.plantId === 'meat_white_tailed_deer' && it.foodState === 'preserved'), JSON.stringify(kinds()));
  st = scene('cook');
  G.counterHandsTurn();
  Object.assign(G.objOf(A), { kind: 'idle', state: 'idle', indoor: false, partsLeft: null });
  delete G.state.village.homeCookDay[A];
  G.counterHandsTurn();
  T.ok('"Hands: cook it": the cleaned deer is cooked', G.prepStash().concat(G.state.village.pantry).some(it => it.plantId === 'meat_white_tailed_deer' && it.foodState === 'cooked'), JSON.stringify(kinds()));
  st = scene('off');
  c = G.counterOptions();
  const r0 = G.counterHandsTurn();
  T.ok('"Leave the counter to me": the carcass is on the card and nobody touches anything', c && c.item && c.item.foodState === 'carcass' && !!c.putAway && !Object.keys(r0.done).length && !r0.shelved && G.prepStash().length === 4);

  // 6. Unknown flesh stays the bearer's: a gated monster's meat is never touched.
  st = scene();
  const mon = (G.data.monsters || []).find(m => G.monsterMeatGated && G.monsterMeatGated(m.id) && !G.monsterFoodSafe(m.id));
  if (mon) {
    st.splice(0, st.length, { plantId: 'meat_' + mon.id, foodKind: 'meat', foodState: 'cleaned', edible: false, units: 2, kcalEach: 0, hiddenKcal: 1000, unrevealedMeat: { kcalEach: 500 }, spoilDay: 12, name: mon.name + ' (cleaned)', kg: 0.5 });
    const r = G.counterHandsTurn();
    T.ok('unknown monster flesh is left for the bearer to test', !r.done.cook && !r.done.preserver && G.prepStash()[0].foodState === 'cleaned');
  } else T.todo('no gated monster meat in this data');

  // 7. Away from Haven, the hands wait: the counter is the bearer's to come home to.
  st = scene();
  G.map.px = (G.state.village.px ?? 4) + 1;
  const ra = G.counterHandsTurn();
  T.ok('with the bearer away from Haven, nothing is done', !Object.keys(ra.done).length && G.prepStash().length === 4);

  // 8. The bearer's own ask is unchanged by the hands: asking A to clean the
  // carcass is still the bearer's time and is still said. (The hands' quiet
  // say once called itself, so every player ask threw a stack overflow.)
  st = scene('off');
  const said = [], say0 = G.say;
  G.say = function (m) { said.push(String(m)); return say0.apply(this, arguments); };
  const t0 = G.state.scholar.dayTicks;
  let askErr = null;
  try { G.askSpecialist(A, 0, st); } catch (e) { askErr = e; } finally { G.say = say0; }
  T.ok('the bearer asking a specialist runs: no error, the carcass is cleaned', !askErr && st.some(it => it.foodState === 'cleaned' && it.plantId === 'meat_white_tailed_deer'), String(askErr && askErr.message) + ' ' + JSON.stringify(kinds()));
  T.ok('and is said and costs the bearer time', said.length > 0 && G.state.scholar.dayTicks > t0, JSON.stringify(said.slice(-2)));

  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
