#!/usr/bin/env node
// test-trap-line.js (w5 2026-12-27, agent decision, the lead's: "real wire on
// real ground, no dice, animals taken off the land"): a resident trapper's food
// is what their own standing wires hold. Real game (sim-harness): the trip's
// choice (objective picker), the return (objReturnEffect), the night
// (checkTraps), the map and the place card.
// PREPARED: who knows the wire, the ground's animals and the stores.
// Usage: node scripts/godpath/test-trap-line.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, C = G.data.characterGen.workFood.trapLine;
  const say = []; const say0 = G.say; G.say = function (t) { say.push(String(t)); return say0.apply(this, arguments); };
  const people = (v.roster || []).filter(id => id !== G.villagerId), hand = people[0], plain = people[1];
  for (const id of people) { const vp = G.vpOf(id); vp.knowsSnare = id === hand; vp.knowsPit = false; }
  G.syncSnareSkill(hand);
  const hx = v.px ?? 4, hy = v.py ?? 4;
  let wild = null; for (let r = 1; r < 3 && !wild; r++) for (let dy = -r; dy <= r && !wild; dy++) for (let dx = -r; dx <= r && !wild; dx++) if (G.map.tiles[hy + dy] && G.map.tiles[hy + dy][hx + dx] && G.isWildTile(hx + dx, hy + dy)) wild = { x: hx + dx, y: hy + dy };
  const T = G.map.tiles[wild.y][wild.x];
  const land = w => { for (const row of G.map.tiles) for (const t of row) { t.wildlife = {}; t.traps = []; t.trapShy = {}; } T.wildlife = Object.assign({}, w); v.lineKit = {}; };
  const walk = who => quietLog(() => G.objReturnEffect(who || hand, 'traps', { purpose: 'traps', nx: wild.x, ny: wild.y }));
  const pot = () => (v.pantry || []).filter(i => /Snared meat|Pit meat/.test(i.name)).reduce((a, i) => a + (i.kcalEach || 0) * (i.units || 0), 0);
  const count = () => Object.values(T.wildlife).reduce((a, b) => a + b, 0);
  const rows = () => G.homeLineRows();
  const night = () => { G.homeLineNight(); s.day++; };
  const share = G.data.characterGen.workFood.hunt.meatShare, rabbit = G.data.animals.find(a => a.id === 'cottontail_rabbit').calories;
  v.pantry = []; s.day = 30; G.map.px = hx; G.map.py = hy; s.insideHaven = true;
  const chance0 = G.trapCatchChance; G.trapCatchChance = () => 0.4;

  // 1. The first trip sets wire, and brings nothing.
  land({ cottontail_rabbit: 20 }); await walk();
  ok('a new line stands on the ground, one trapper\'s wires', rows().length === C.wires && rows().every(r => r.x === wild.x && r.y === wild.y && r.tr.by === hand && r.tr.recipeId === 'snare'), JSON.stringify(rows().map(r => r.tr)));
  ok('and nothing is eaten the day it is set', pot() === 0 && count() === 20);
  ok('they say where, and you can find it on the map', say.some(t => /Set the line/.test(t)) && G.snaresOnMap().filter(m => m.owner === 'home' && !m.mine && m.x === wild.x).length === 1, say.slice(-3).join(' | '));

  // 2. The nights: a wire closes when its nights come to one; the animal leaves the land.
  const rnd = Math.random; let draws = 0; Math.random = function () { draws++; return rnd(); };
  night(); night();
  ok('two nights at 4 in 10: nothing yet', rows().every(r => !r.tr.held) && count() === 20);
  night();
  const held = rows().filter(r => r.tr.held).length;
  ok('the third night closes some, each an animal off this ground', held >= 1 && held < C.wires && count() === 20 - held, JSON.stringify({ held, left: count() }));
  Math.random = rnd;
  ok('no draw is made', draws === 0, String(draws));
  ok('and the ground grows wary', T.trapShy['snare@home'].level >= 1);
  await walk();
  ok('the walk brings home the meat of those animals and no more', Math.abs(pot() - held * rabbit * share) <= held, JSON.stringify({ pot: pot(), want: held * rabbit * share }));
  ok('and says what they were', say.some(t => /back from the snares with .*rabbit/i.test(t)), say.slice(-3).join(' | '));
  await walk(); const once = pot();
  ok('a second walk the same day brings nothing more', Math.abs(once - held * rabbit * share) <= held);

  // 3. Empty land feeds nobody, and teaches nobody trapping.
  const deeds = [], cd0 = G.creditDeed; G.creditDeed = function (id, k) { if (k === 'trapping') deeds.push(id); return cd0.apply(this, arguments); };
  land({ cottontail_rabbit: 20 }); T.traps = [{ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day - 1, uses: 9, mx: 4, my: 4, held: { id: 'cottontail_rabbit', kcal: rabbit, day: s.day } }];
  await walk(); const caught = deeds.length; await walk();
  ok('a catch is their trapping deed; a walk that finds nothing is not', caught === 1 && deeds.length === 1 && deeds[0] === hand, JSON.stringify(deeds)); G.creditDeed = cd0;
  land({}); v.pantry = []; T.traps = [1, 2, 3, 4].map(() => ({ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day, uses: 10, mx: 4, my: 4 }));
  for (let i = 0; i < 12; i++) night(); await walk();
  ok('no animals: no meat, and the wire is taken up', pot() === 0 && !rows().length && v.lineKit[hand].length === 4, JSON.stringify(v.lineKit));
  T.wildlife = { gray_squirrel: 9 }; await walk();
  ok('the same wire is set again on ground that has some', rows().length === C.wires && !v.lineKit[hand].length);

  // 4. A catch nobody fetches is lost, and never counted.
  land({ cottontail_rabbit: 20 }); await walk(); for (let i = 0; i < 3; i++) night();
  const had = rows().filter(r => r.tr.held).length; for (let i = 0; i < C.keepDays; i++) G.homeLineNight(), s.day++;
  ok('left on the wire past its days, something else has it', had > 0 && rows().some(r => r.tr.lost > 0), JSON.stringify(rows().map(r => r.tr)));

  // 5. Skill sets how soon a wire closes.
  const nights = ch => { G.trapCatchChance = () => ch; land({ cottontail_rabbit: 20 }); T.traps = [{ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day, uses: 10, mx: 4, my: 4 }]; let n = 0; while (!rows()[0].tr.held && n < 20) { night(); n++; } return { n, skill: rows()[0].tr.held.bySkill }; };
  const a = nights(0.4), b = nights(0.8);
  ok('better hands close it sooner, and only then is it their skill', a.n === 3 && b.n === 2 && !a.skill && b.skill, JSON.stringify({ a, b }));
  G.trapCatchChance = () => 0.4;

  // 6. A pit takes big game off the land too; what one back can't carry stays there.
  G.vpOf(hand).knowsPit = true; const on0 = G.pitKnowledgeOn; G.pitKnowledgeOn = () => true;
  land({ white_tailed_deer: 3 }); v.pantry = []; await walk();
  ok('a pit is dug on the line', rows().filter(r => r.tr.recipeId === 'pit_trap').length === 1);
  for (let i = 0; i < 6; i++) night();
  ok('a deer goes into it, and is gone from the herd', T.wildlife.white_tailed_deer === 2 && rows().some(r => r.tr.held && r.tr.held.id === 'white_tailed_deer'), JSON.stringify(T.wildlife));
  const room = G.carryRoomKcal, left = []; G.carryRoomKcal = () => 5000; const leave0 = G.leaveKill; G.leaveKill = function (w, an, k) { left.push([an.id, Math.round(k)]); return null; };
  await walk(); G.carryRoomKcal = room; G.leaveKill = leave0;
  ok('they bring what they can carry and the rest lies there', Math.abs(pot() - 5000) <= 60 && left.length === 1 && left[0][1] > 5000, JSON.stringify({ pot: pot(), left }));
  G.pitKnowledgeOn = on0; G.vpOf(hand).knowsPit = false;

  // 7. The trip is weighed as food work: by what it should hold.
  land({ cottontail_rabbit: 20 }); T.traps = [1, 2, 3, 4].map(() => ({ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day, walked: s.day, uses: 10, mx: 4, my: 4 }));
  v.pantry = []; v.foodReturns = {};
  const t0 = G.homeLineTrip(hand, hx, hy, 3), w0 = G.homeLineWeight(hand, t0, 0);
  s.day += 3; const t3 = G.homeLineTrip(hand, hx, hy, 3), w3 = G.homeLineWeight(hand, t3, 0);
  ok('walked today it is worth no trip; after three nights it is', !(w0 > 0) && w3 > 0 && t3.tx === wild.x && t3.ty === wild.y && t3.parts === t3.dist, JSON.stringify({ t0, w0, t3, w3 }));
  const pick = (G.foodWorkPick(hand, 0) || []).find(c => c.kind === 'FORAGE'), usual = G.foodReturnExpect(hand)[pick.foodRole];
  ok('its weight is their food trip\'s, by what each brings a part', Math.abs(w3 - pick.w * t3.per / usual) < 0.01, JSON.stringify({ w3, pick, usual }));
  // 7b. A trapper learns what the walk is worth, as from any food trip: wires
  // that stood three nights and held nothing are expected to hold less.
  // (w5 2026-12-27: one Haven sent 214 walks for 248 kcal each, promised 1,640.)
  v.linePaid = {};
  const wires = n => { T.traps = [1, 2, 3, 4].map(i => ({ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day - 3, walked: s.day - 3, uses: 10, mx: 4, my: 4, held: i <= n ? { id: 'cottontail_rabbit', kcal: rabbit, day: s.day } : null })); };
  const hope = who => { wires(0); return G.homeLineTrip(who, hx, hy, 3); };
  wires(0); await walk(); const e1 = hope(hand); await walk(); const e2 = hope(hand);
  ok('an empty walk is remembered, and the next is wanted less', e1.per < t3.per * 0.6 && G.homeLineWeight(hand, e2, 0) < w3 * 0.6, JSON.stringify({ t3, e1, e2 }));
  wires(4); await walk(); const e3 = hope(hand);
  ok('and a full line wins it back', e3.per > e2.per * 2 && e3.per > 0, JSON.stringify({ e2, e3 }));
  v.linePaid = { [hand]: 1, _haven: 0.25 }; const other = G._linePaid(plain);
  ok('one who has not walked it goes by what Haven has found', other === 0.25 && G._linePaid(hand) === 1);
  v.linePaid = {}; v.lineMeat = {}; wires(0); for (const q of T.traps) q.walked = s.day - 3;
  v.lineMeat = { [hand]: { snare: 60 } };
  ok('someone whose wires have only held squirrels expects squirrels', G.homeLineTrip(hand, hx, hy, 3).kcal === 240 && t3.kcal > 240, JSON.stringify(G.homeLineTrip(hand, hx, hy, 3)));
  G.stockPantry(9000000, 'scene stores', { pieceKcal: 500 });
  ok('with the bins full nobody walks it', !(G.homeLineWeight(hand, G.homeLineTrip(hand, hx, hy, 3) || t3, G.pantryKcal()) > 0));
  ok('nor however much meat the wires should hold', t3.per > 0 && G.homeLineWeight(hand, t3, G.pantryKcal()) == null, String(G.homeLineWeight(hand, t3, G.pantryKcal())));
  ok('nobody who does not know the wire is offered it', G.homeLineTrip(plain, hx, hy, 3) == null);

  // 8. Yours to fetch, never a theft.
  v.pantry = []; land({ cottontail_rabbit: 20 }); T.traps = [{ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day - 1, uses: 9, mx: 4, my: 4, held: { id: 'cottontail_rabbit', kcal: rabbit, day: s.day - 1 } }];
  G.map.px = wild.x; G.map.py = wild.y; s.insideHaven = false; s.inventory = [];
  const act = G.fieldStoreActions(), row = act.find(q => /^line:/.test(q.id));
  ok('the place card offers it as Haven\'s, not as a theft', row && !act.some(q => /^rob:/.test(q.id)) && !row.risky && /Haven's line/.test(row.label), JSON.stringify(act));
  { const n0 = G.nameKnown, sys = G.state.systemArrived; G.state.systemArrived = false;
    G.nameKnown = () => false; const un = G.fieldStoreActions().find(q => q.id === row.id).sub;
    G.nameKnown = () => true; const kn = G.fieldStoreActions().find(q => q.id === row.id).sub;
    G.nameKnown = n0; G.state.systemArrived = sys;
    ok('it is named for its setter once you know their name, and for Haven before', un === "Haven's snare" && kn === G.npcName(hand) + "'s snare", JSON.stringify({ un, kn })); }
  const stolen = G.snareLedger().stolenByUs; await quietLog(() => G.fieldStoreDo(row.id));
  ok('taking it puts the animal in your pack and empties the wire', !T.traps[0].held && s.inventory.some(i => i.how === 'trapped' || /rabbit/i.test(i.name)) && G.snareLedger().stolenByUs === stolen, JSON.stringify(s.inventory));

  // 9. The bearer's own check of traps leaves the line alone, and a dead trapper's wire is still Haven's.
  T.traps = [{ recipeId: 'snare', owner: 'home', by: hand, setDay: s.day - 1, uses: 9, near: 0.5, mx: 4, my: 4 }];
  await quietLog(() => G.checkTraps());
  ok('the day\'s end runs the line once', Math.abs(rows()[0].tr.near - 0.9) < 1e-6, JSON.stringify(rows()[0].tr));
  G.vpOf(plain).knowsSnare = true; G.syncSnareSkill(plain); v.roster = v.roster.filter(id => id !== hand);
  const heir = G.homeLineTrip(plain, hx, hy, 3); ok('another trapper takes over the wire of one who is gone', heir && !heir.fresh && heir.tx === wild.x, JSON.stringify(heir));
  G.trapCatchChance = chance0;

  // 10. A wire works on every land: the field data says what a snare takes.
  {
    const R = Object.values(G.data.regions.regions || G.data.regions), snare = G.data.recipes.find(r => r.id === 'snare'), pit = G.data.recipes.find(r => r.id === 'pit_trap');
    const active0 = G.activeRegion, none = [], out = {};
    for (const r of R) { if (!r || !r.fauna || !(r.fauna.animals || []).length) continue; G.activeRegion = () => r; const pool = G.regionAnimalPool(); out[r.id] = G.trapTakes(snare).filter(i => pool.has(i)); if (!out[r.id].length) none.push(r.id); }
    ok('a snare can hold something in every region that has animals but one', none.length <= 1, JSON.stringify(none));
    G.activeRegion = () => R.find(r => r.id === 'south_asia');
    const takes = G.trapTakes(snare), pits = G.trapTakes(pit), kcal = id => G.data.animals.find(a => a.id === id).calories;
    ok('in South Asia that is the hare and not the deer', takes.includes('black_naped_hare') && !takes.includes('chital') && takes.every(i => kcal(i) <= 4000), JSON.stringify(takes));
    ok('a pit there takes the chital, never the tiger', pits.includes('chital') && !pits.includes('bengal_tiger'), JSON.stringify(pits));
    G.activeRegion = () => R.find(r => r.id === 'eu_temperate');
    ok('nor the wolf where wolves hunt people', !G.trapTakes(pit).includes('gray_wolf') && (G.data.animals.find(a => a.id === 'gray_wolf').method || []).includes('trap'), JSON.stringify(G.trapTakes(pit)));
    G.activeRegion = () => R.find(r => r.id === 'south_asia');
    v.roster.push(hand); land({ black_naped_hare: 9 }); G.trapCatchChance = () => 0.4; await walk(); for (let i = 0; i < 3; i++) night(); G.trapCatchChance = chance0;
    ok('Haven\'s line holds a hare there', rows().some(r => r.tr.held && r.tr.held.id === 'black_naped_hare'));
    // your own snare, by the same rule (its catch is still a roll: made certain here)
    land({ black_naped_hare: 9 }); T.traps = [{ recipeId: 'snare', setDay: s.day - 1, uses: 9, mx: 4, my: 4 }]; s.stagedInjury = { day: s.day }; s.inventory = [];
    await quietLog(() => G.checkTraps());
    ok('and so does yours', T.wildlife.black_naped_hare === 8, JSON.stringify(T.wildlife));
    // ground with nothing for the wire is not tried again the next day
    land({}); await walk(); const again = G.homeLineTrip(hand, hx, hy, 3);
    ok('bare ground is not tried again at once', v.lineBare[hand] && (!again || again.tx !== wild.x || again.ty !== wild.y), JSON.stringify(again));
    G.activeRegion = active0;
  }
  console.log(`trap-line: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
