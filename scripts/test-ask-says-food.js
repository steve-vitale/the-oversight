'use strict';
// Before you ask someone for food work, the card says what such a day has been
// bringing home, beside what a day left to themselves brings (the lead
// 2026-12-24). Work nobody has done says so and gives no figure. The
// capable bot reads those figures before it asks, as a player would;
// COMPETENT_ASK_READ=0, or a game without the card, is the old fixed crew.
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
  // One day is enough for a figure in the older checks here, which are about
  // where it comes from; how many days it takes is its own section.
  const cfg0 = G.askReadCfg; G.askReadCfg = function () { return Object.assign(cfg0.call(this), { havenDays: 1, ownDays: 1 }); };
  // foodDays as remembered after thirty days at this pace
  const fd = o => Object.fromEntries(Object.entries(o).map(([who, b]) => [who, Object.fromEntries(Object.entries(b).map(([t, k]) => [t, { k, n: 30, z: 0 }]))]));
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
  T.ok('beside it, what a day of their own brings', s.b.note === 'Left to themselves, they bring home about 3,100 kcal a day, counting days they bring nothing.' && /people here bring home about 3,100/.test(s.a.note), JSON.stringify({ a: s.a.note, b: s.b.note }));
  const rec = G.noteFoodDay; G.noteFoodDay = () => {}; const cut = fishScene(); G.noteFoodDay = rec;
  T.ok('failing control: with the evening record cut, the card has no figure', cut.k > 0 && !/About/.test(cut.a.sub) && !cut.b.note, JSON.stringify(cut));
  reset(); set(A, 'fish', 1, 10); fishDay(A);
  T.ok('a day the ask began part way through is left out', !(G.state.village.foodDays || {})[A], JSON.stringify(G.state.village.foodDays));
  reset(); set(A, 'fish'); G.dayPart = 1; G.assignTask(A, 'rest', { via: 'in-person' }); own(A, 900);
  T.ok('so is a day it ended part way through', !((G.state.village.foodDays || {})[A] || {}).own, JSON.stringify(G.state.village.foodDays));
  reset(); set(A, 'fish'); G.map.px = 0; G.map.py = 0; const kAway = fishDay(A); G.map.px = keep.map.px; G.map.py = keep.map.py;
  T.ok('an evening the bearer was out, somebody at home saw it', card(A, 'fish').sub.includes(`About ${about(kAway)} kcal a day`), card(A, 'fish').sub);
  reset(); set(A, 'fish'); G.map.px = 0; G.map.py = 0; for (const id of G.state.village.roster) if (id !== A) G.state.village.away[id] = { nx: 0, ny: 0, purpose: 'explore', sinceDay: 10, sincePart: 0, duration: 9 }; fishDay(A); G.map.px = keep.map.px; G.map.py = keep.map.py;
  T.ok('an evening nobody was home for is not known', /Nobody here has spent a day on it yet/.test(card(A, 'fish').sub), card(A, 'fish').sub);
  reset(); set(A, 'fish'); eve(A);
  T.ok('a day they were asked and never got to it is a day that brought nothing', /Next to nothing/.test(card(A, 'fish').sub), card(A, 'fish').sub);

  T.section('by the work that brought it');
  // Seed 89356: people foraged every day by their own choice, and the card
  // said nobody had. The trip is the game's own, out at dawn and home by night.
  const trip = (id, role, x, y) => {
    G.state.village.away[id] = { nx: x, ny: y, purpose: 'forage', role, sinceDay: 10, sincePart: 0, duration: 3 };
    G.npcSetNode(id, x, y); G.dayPart = 3; G.npcNodeTravel(); eve(id); return G.foodBroughtToday(id);
  };
  const hx = v0.px != null ? v0.px : 4, hy = v0.py != null ? v0.py : 4;
  let land = null; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(hx + dx, hy + dy); if ((dx || dy) && t && t.maxStock > 0 && t.stock > 0 && !/creek|pond|wetland/.test(t.type)) land = land || { x: hx + dx, y: hy + dy }; }
  reset(); const chose = trip(B, 'gather', land.x, land.y);
  T.ok('a day they chose to forage is a day of foraging', chose > 0 && card(B, 'forage').sub.includes(`About ${about(chose)} kcal a day`) && card(A, 'forage').sub.includes('from others here'), JSON.stringify({ chose, b: card(B, 'forage'), a: card(A, 'forage').sub }));
  const nw = G.noteFoodWork; G.noteFoodWork = () => {}; reset(); trip(B, 'gather', land.x, land.y);
  T.ok('failing control: unmarked, nobody seems to have foraged', /Nobody here has spent a day on it yet/.test(card(A, 'forage').sub), card(A, 'forage').sub); G.noteFoodWork = nw;
  reset(); own(B, 0);
  T.ok('a day of nothing is no day of foraging, and counts as one of their own', /Nobody here/.test(card(A, 'forage').sub) && /people here bring home next to nothing/.test(card(A, 'forage').note || card(A, 'fish').note), JSON.stringify(card(A, 'fish')));
  // Seed 89334: no water with fish at all; the asked fishers gathered, and
  // the card called it fishing.
  const dry = () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && /creek|pond|wetland/.test(t.type)) t.wildlife = {}; } };
  reset(); dry(); set(A, 'fish'); G.dayPart = 0; G.resolveOneAssignment(A, { task: 'fish' }); const gat = trip(A, null, land.x, land.y);
  const d1 = card(A, 'fish').sub, d2 = card(A, 'forage').sub;
  T.ok('with no fish in the water, fishing has no figure', gat > 0 && /No fish in the water here now/.test(d1) && !/\d/.test(d1), JSON.stringify({ gat, d1 }));
  T.ok('and what the fisher gathered is foraging', d2.includes(`About ${about(gat)} kcal a day`), d2);
  // Water that holds only fish nobody here can land: they gather on the bank.
  const HARD = (G.data.animals || []).find(a => a.waterAffinity === 'in' && a.difficulty === 'hard');
  reset(); dry(); G.tileAt(hx + 1, hy).wildlife = { [HARD.id]: 5 }; set(A, 'fish'); const bank = fishDay(A);
  T.ok('a fisher who lands nothing and gathers has fished for nothing and foraged', bank > 0 && /Next to nothing/.test(card(A, 'fish').sub) && card(A, 'forage').sub.includes(`About ${about(bank)} kcal a day`), JSON.stringify({ bank, f: card(A, 'fish').sub, g: card(A, 'forage').sub }));

  T.section('how many days it takes, and the days that brought nothing');
  G.askReadCfg = cfg0;
  // Days of hunting closed by the evening itself: null is a day asked and not
  // spent on it.
  const hunts = (id, days, from) => { days.forEach((k, i) => { G.state.scholar.day = (from || 10) + i; set(id, 'hunt'); if (k != null) { G.noteFoodBrought(id, k); G.noteFoodWork(id, 'hunt', k); } eve(id); }); };
  const cfg = G.askReadCfg();
  reset(); hunts(A, [9000]);
  T.ok('one good day is no figure: the card says there are too few', /Too few days of it here to say/.test(card(A, 'hunt').sub) && !/\d,\d/.test(card(A, 'hunt').sub) && G.askFoodRead(A, 'hunt').kcal === null, card(A, 'hunt').sub);
  hunts(A, [0, null], 11);
  T.ok('three days of their own make one, empty days and days they never got out counted', card(A, 'hunt').sub.includes('About 3,000 kcal a day, most days nothing') && G.askFoodRead(A, 'hunt').from === 'theirs', card(A, 'hunt').sub);
  T.ok('for the others, three days are still too few', /Too few days/.test(card(B, 'hunt').sub), card(B, 'hunt').sub);
  hunts(A, [0, 6000], 13);
  T.ok('five days of Haven\'s speak for everyone', card(B, 'hunt').sub.includes('About 3,000 kcal a day, most days nothing, from others here'), card(B, 'hunt').sub);
  // The old figure stood on the last good day: one kill in ten read as a feast.
  reset(); hunts(A, [12000, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const slow = G.askFoodRead(B, 'hunt').kcal;
  T.ok('one kill in ten days reads as about a tenth of it', Math.abs(slow - 1200) <= 120, String(slow));
  { let k = null; for (const x of [12000, 0, 0, 0, 0]) k = k == null ? x : 0.8 * k + 0.2 * x; T.ok('failing control: the old running figure read that first kill, after five days, as twice the truth', k > 4900 && k / (12000 / 5) > 2, String(k)); }
  reset(); for (let i = 0; i < 6; i++) { G.state.scholar.day = 10 + i; own(B, i % 2 ? 4000 : 2000); }
  T.ok('a day of their own is read the same way', /they bring home about [23],\d00 kcal a day, counting days they bring nothing/.test(card(B, 'fish').note), card(B, 'fish').note);
  reset(); own(B, 4000); T.ok('and one such day says nothing yet', !card(B, 'fish').note, String(card(B, 'fish').note));
  T.ok('the settings are the game\'s own', cfg.havenDays === 5 && cfg.ownDays === 3, JSON.stringify(cfg));
  G.askReadCfg = function () { return Object.assign(cfg0.call(this), { havenDays: 1, ownDays: 1 }); };

  T.section('the bot reads the card');
  const crew = (fish, ownK, env) => {
    reset(); const vg = G.state.village; vg.foodDays = fd({ _haven: { fish, own: ownK } });
    set(A, 'fish'); G.dayPart = 0; vg.px = vg.px != null ? vg.px : 4;
    const was = G.playerAtHaven, e = process.env.COMPETENT_ASK_READ; G.playerAtHaven = () => true;
    if (env) process.env.COMPETENT_ASK_READ = env;
    try { C.counterPlay(G, {}, { noGarden: true }); } finally { G.playerAtHaven = was; if (e == null) delete process.env.COMPETENT_ASK_READ; else process.env.COMPETENT_ASK_READ = e; }
    return Object.values(G.state.village.assignments).filter(a => a.task === 'fish').length;
  };
  const poor = crew(1000, 3000), good = crew(4000, 3000), fixed = crew(1000, 3000, '0');
  T.ok('fishing that brings less than their own day: nobody is kept on it or asked', poor === 0, String(poor));
  T.ok('fishing that brings more: a crew is asked, the size the short pantry calls for', good === 3, String(good));
  T.ok('failing control: the old fixed crew asks for fishers either way', fixed === 3, String(fixed));
  const read = G.askFoodRead; G.askFoodRead = undefined; const none = crew(1000, 3000); G.askFoodRead = read;
  T.ok('a version with no card is played with the fixed crew, as before', none === 3, String(none));
  const day = (days, before) => {
    reset(); const vg = G.state.village; vg.foodDays = fd(days); if (before) before(); set(A, 'fish'); G.dayPart = 0;
    const was = G.playerAtHaven; G.playerAtHaven = () => true;
    try { C.counterPlay(G, {}, { noGarden: true }); } finally { G.playerAtHaven = was; }
    return G.state.village.assignments;
  };
  const moved = day({ _haven: { fish: 2800, forage: 3600, own: 1500 } });
  T.ok('when the card says foraging pays them better, the fisher is asked to forage instead', (moved[A] || {}).task === 'forage' && !Object.values(moved).some(a => a.task === 'fish'), JSON.stringify(moved));
  const wet = day({ _haven: { fish: 3300, own: 1500 } }, dry);
  T.ok('with no fish in the water, nobody is kept fishing or asked to', !Object.values(wet).some(a => a.task === 'fish'), JSON.stringify(wet));
  T.section('the play-loop bot reads it too');
  // Same prepared Haven, through the play loop's own surface: the morning crew
  // (staffHaven) and the evening's food ask (people), each a press on the card.
  const PL = require('./policies/playloop'), P = PL.field.surface(G);
  const withRead = (env, f) => { const e = process.env.COMPETENT_ASK_READ; if (env) process.env.COMPETENT_ASK_READ = env; try { return f(); } finally { if (e == null) delete process.env.COMPETENT_ASK_READ; else process.env.COMPETENT_ASK_READ = e; } };
  const onFood = () => Object.values(G.state.village.assignments).filter(a => /^(fish|forage|hunt)$/.test(a.task));
  const plCrew = (fdays, env, days, start) => withRead(env, () => {
    reset(); G.state.village.foodDays = fd(fdays); for (const id of (start || [])) set(id, 'forage');
    const h = G.playerAtHaven, st = P.status; G.playerAtHaven = () => true;
    if (days != null) P.status = function () { return Object.assign({}, st.apply(this, arguments), { pantryDays: days }); };
    const c = {}; try { PL.staff.staffHaven(G, P, c); } finally { G.playerAtHaven = h; P.status = st; }
    return onFood().map(a => a.task);
  });
  const pPoor = plCrew({ _haven: { fish: 1000, own: 3000 } }), pGood = plCrew({ _haven: { fish: 4000, own: 3000 } }), pOld = plCrew({ _haven: { fish: 1000, own: 3000 } }, '0');
  T.ok('morning: nobody is asked for work that brings less than their own day', pPoor.length === 0, JSON.stringify(pPoor));
  T.ok('morning: a crew is asked for work that brings more', pGood.length === 3 && pGood.every(x => x === 'fish'), JSON.stringify(pGood));
  T.ok('failing control: the crew that does not read asks for fishers anyway', pOld.length === 3 && pOld.every(x => x === 'fish'), JSON.stringify(pOld));
  const many = R.slice(0, 5), pays = { _haven: { forage: 4000, own: 1500 } };
  const short = plCrew(pays, null, 4, many), stocked = plCrew(pays, null, 9, many);
  T.ok('hands the evening asked are kept while the stores are short, sent back once they hold', short.length === 5 && stocked.length < 5 && stocked.length >= 1, JSON.stringify({ short, stocked }));
  const pick = (fdays, env, start, before) => withRead(env, () => { reset(); if (before) before(); G.state.village.foodDays = fd(fdays); if (start) set(start[0], start[1]); const o = PL.sense.foodAskPick(G, P, A, G.havenPersonActs(A).find(x => x.id === 'ask').opts); return o && o.id; });
  T.ok('evening: asked for the work the card says brings most over their own day', pick({ _haven: { forage: 2000, hunt: 4000, own: 1500 } }) === 'hunt');
  T.ok('evening: not asked when none brings more', pick({ _haven: { forage: 1000, hunt: 900, fish: 800, own: 3000 } }) === null);
  T.ok('failing control: without reading, the first on the card is asked', pick({ _haven: { forage: 1000, hunt: 900, fish: 800, own: 3000 } }, '0') === 'forage');
  T.ok('evening: work with no figure is tried by one person at a time', pick({ _haven: { fish: 800, hunt: 900, own: 3000 } }) === 'forage' && pick({ _haven: { fish: 800, hunt: 900, own: 3000 } }, null, [B, 'forage']) === null);
  const seen = (withGame) => { reset(); G.state.village.foodDays = fd({ _haven: { forage: 1000, hunt: 900, fish: 800, own: 3000 } }); const c = {}; PL.table.evening(P, c, withGame ? G : undefined); return { on: onFood().length, c }; };
  const eR = seen(true), eO = seen(false);
  T.ok('and the evening round itself follows it', eR.on === 0 && eR.c.plFoodAskHeldBack > 0 && !eO.c.plFoodAskHeldBack && eO.c.plPerson_ask > 0, JSON.stringify([eR, eO]));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
