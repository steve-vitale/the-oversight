'use strict';
// Before you ask someone for food work, the card says what such a day has been
// bringing home, beside what a day left to themselves brings (the lead
// 2026-12-24). Work nobody has done says so and gives no figure. With
// COMPETENT_ASK_READ=1 the capable bot chooses from those figures; without it
// the bot is the one every measurement uses, unchanged.
// Prepared scene (labelled): a new run, day 10, everyone well and trusting,
// one water with fish beside Haven; days are worked and closed by the game's
// own duty and evening meal.
// Failing controls: with the evening's record cut the card has no figure, and
// the old fixed crew keeps asking for fishers who bring less.
const K = require('./godpath/lib'), T = K.reporter('ask says food');
const C = require('./policies/competent');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const v0 = G.state.village; G.state.scholar.day = 10; G.dayPart = 0;
  Object.assign(v0, { assignments: {}, taskLeads: {}, away: {}, workedToday: {}, foodBrought: {}, foodDays: {}, pantry: [], gardenKeeper: null });
  v0.trust = v0.trust || {}; v0.health = v0.health || {};
  const R = v0.roster.filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  for (const id of R) { v0.trust[id] = 60; v0.health[id] = 100; }
  G.map.px = v0.px != null ? v0.px : 4; G.map.py = v0.py != null ? v0.py : 4; // the bearer is home
  const [A, B] = R, FISH = G.regionFish()[0];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && /creek|pond|wetland/.test(t.type)) t.wildlife = {}; }
  const w = G.tileAt((v0.px != null ? v0.px : 4) + 1, v0.py != null ? v0.py : 4); w.type = 'creek'; w.wildlife = { [FISH]: 400 };
  const keep = structuredClone({ state: G.state, map: G.map });
  const reset = () => { const c = structuredClone(keep); G.state = c.state; G.map = c.map; G.dayPart = 0; };
  const card = (id, task) => { const a = G.havenPersonActs(id).find(x => x.id === 'ask'); return { note: a.note, sub: (a.opts.find(o => o.id === task) || {}).sub }; };
  const set = (id, task, part, day) => { G.state.village.assignments[id] = { task, assignedDay: day == null ? 9 : day, assignedPart: part || 0, standing: true }; };
  const eve = (id) => { G.dayPart = 3; G.villagerMealDay(id, G.getPerson(id), G.state.village, {}); };
  const own = (id, kcal) => { G.noteFoodBrought(id, kcal); eve(id); };
  const fishDay = (id) => { for (const p of [0, 1, 2]) { G.dayPart = p; G.resolveOneAssignment(id, { task: 'fish' }); } const k = G.foodBroughtToday(id); eve(id); return k; };

  T.section('the card');
  reset();
  T.ok('work nobody has done says so, with no figure', ['fish', 'forage', 'hunt', 'garden'].every(t => /Nobody here has spent a day on it yet/.test(card(A, t).sub) && !/\d/.test(card(A, t).sub)) && !card(A, 'fish').note, JSON.stringify(card(A, 'fish')));
  T.ok('work that is not food says nothing about food', !/kcal|Nobody/.test(card(A, 'wood').sub || ''), JSON.stringify(card(A, 'wood')));
  const fishScene = () => { reset(); set(A, 'fish'); const k = fishDay(A); own(B, 3120); return { k, a: card(A, 'fish'), b: card(B, 'fish') }; };
  const s = fishScene(), about = k => (Math.round(k / 100) * 100).toLocaleString('en-US');
  T.ok('a real day of asked fishing becomes the figure on their card', s.k > 0 && s.a.sub.includes(`About ${about(s.k)} kcal a day`) && !/others/.test(s.a.sub), JSON.stringify(s));
  T.ok('for someone who has not fished it is said to be from others here', s.b.sub.includes(`About ${about(s.k)} kcal a day, from others here`), JSON.stringify(s.b));
  T.ok('beside it, what a day of their own brings', s.b.note === 'Left to themselves, they bring home about 3,100 kcal a day.' && /people here bring home about 3,100/.test(s.a.note), JSON.stringify({ a: s.a.note, b: s.b.note }));
  const rec = G.noteFoodDay; G.noteFoodDay = () => {}; const cut = fishScene(); G.noteFoodDay = rec;
  T.ok('failing control: with the evening record cut, the card has no figure', cut.k > 0 && !/About/.test(cut.a.sub) && !cut.b.note, JSON.stringify(cut));
  reset(); set(A, 'fish', 1, 10); fishDay(A);
  T.ok('a day the ask began part way through is left out', !(G.state.village.foodDays || {})[A], JSON.stringify(G.state.village.foodDays));
  reset(); set(A, 'fish'); G.dayPart = 1; G.assignTask(A, 'rest', { via: 'in-person' }); own(A, 900);
  T.ok('so is a day it ended part way through', !((G.state.village.foodDays || {})[A] || {}).own, JSON.stringify(G.state.village.foodDays));
  reset(); set(A, 'fish'); G.map.px = 0; G.map.py = 0; fishDay(A); G.map.px = keep.map.px; G.map.py = keep.map.py;
  T.ok('an evening the bearer was not at Haven for is not known', /Nobody here has spent a day on it yet/.test(card(A, 'fish').sub), card(A, 'fish').sub);
  reset(); set(A, 'fish'); eve(A);
  T.ok('a day that brought nothing counts, and says so', /^Next to nothing$|\. Next to nothing$/.test(card(A, 'fish').sub), JSON.stringify(card(A, 'fish')));

  T.section('the bot that reads the card (its own arm)');
  const crew = (fish, ownK, env) => {
    reset(); const vg = G.state.village; vg.foodDays = { _haven: { fish, own: ownK } };
    set(A, 'fish'); G.dayPart = 0; vg.px = vg.px != null ? vg.px : 4;
    const was = G.playerAtHaven, e = process.env.COMPETENT_ASK_READ; G.playerAtHaven = () => true;
    if (env) process.env.COMPETENT_ASK_READ = env;
    try { C.counterPlay(G, {}, { noGarden: true }); } finally { G.playerAtHaven = was; if (e == null) delete process.env.COMPETENT_ASK_READ; else process.env.COMPETENT_ASK_READ = e; }
    return Object.values(G.state.village.assignments).filter(a => a.task === 'fish').length;
  };
  const poor = crew(1000, 3000, '1'), good = crew(4000, 3000, '1'), fixed = crew(1000, 3000);
  T.ok('fishing that brings less than their own day: nobody is kept on it or asked', poor === 0, String(poor));
  T.ok('fishing that brings more: a crew is asked, the size the short pantry calls for', good === 3, String(good));
  T.ok('off by default: the fixed crew asks for fishers either way', fixed === 3, String(fixed));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
