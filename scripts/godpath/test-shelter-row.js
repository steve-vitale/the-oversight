#!/usr/bin/env node
// test-shelter-row.js: the shelter row at the fire is a decision, not a nag
// (w13 round 3, 2026-12-18; decisions-not-grind audit item 7: "A one-option
// Haven ask every evening, Build shelter (+2, 10 wood) | 0.38/day | A nag
// with a single answer." Steve: "Decisions, not chores." docs/DIRECTIVES.md).
// On the real engine (havenLife.js havenShelterRow, havenGatherings,
// havenGatherDo; membership.js buildShelter):
// 1. The row shows only while someone needs a bed: every bed taken, someone
//    asking to join or walking here with no bed, or someone sleeping rough;
//    each is named on the row. With beds to spare and nobody waiting, no row.
// 2. It says the wood it takes and, short of it, is refused with the
//    woodpile it has (no silent failure); the press then changes nothing.
// 3. With the wood, the press raises the shelter: two more beds, ten logs
//    from the woodpile.
// 4. The row keeps "used/cap housed" first (the play-loop bot reads it).
// Each claim is broken by a mutant in scripts/mutants.json.
// Usage: node scripts/godpath/test-shelter-row.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('shelter-row');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const v = G.state.village, s = G.state.scholar, m = G.mshipState();
  const row = () => (G.havenGatherings() || []).find(x => x.id === 'shelter') || null;
  s.inventory = (s.inventory || []).filter(i => i.itemId !== 'wood' && i.id !== 'wood');
  T.ok('at Haven, every bed taken at the start', G.playerAtHaven() && G.growthStatus().room === 0, JSON.stringify(G.growthStatus()));

  // 1 and 4: every bed taken, named, used/cap first.
  v.wood = 3;
  let r = row();
  T.ok('every bed taken: the row shows and says so', !!r && /every bed taken/.test(r.sub), JSON.stringify(r));
  T.ok('the sub keeps used/cap housed first', !!r && /^(\d+)\/(\d+) housed/.test(r.sub) && r.sub.startsWith(`${G.growthStatus().used}/${G.growthStatus().housing} housed`), r && r.sub);

  // 2. Short of wood: refused with the woodpile it has, and nothing changes.
  T.ok('short of wood the row is refused, still naming who needs the bed, and says the woodpile has 3', r && r.ok === false && /10 wood/.test(r.label) && /every bed taken.*woodpile has 3 of the 10 wood/.test(r.why), JSON.stringify(r));
  const cap0 = G.housingCap();
  const res = G.havenGatherDo('shelter');
  T.ok('pressed short of wood, nothing is built', res && res.ok === false && G.housingCap() === cap0 && v.wood === 3, JSON.stringify({ res, cap: G.housingCap(), wood: v.wood }));

  // 3. With the wood: two more beds, ten logs from the pile.
  v.wood = 14;
  r = row();
  T.ok('with ten logs on the pile the row is open', r && r.ok === true && !r.why, JSON.stringify(r));
  const res2 = G.havenGatherDo('shelter');
  T.ok('the press raises two beds from ten logs of the woodpile', res2 && res2.ok && G.housingCap() === cap0 + 2 && v.wood === 4, JSON.stringify({ res2, cap: G.housingCap(), wood: v.wood }));

  // 1. Beds to spare, nobody waiting: no row.
  T.ok('beds to spare and nobody waiting: no shelter row', row() === null && G.havenShelterRow() === null, JSON.stringify(row()));

  // 1. Asking to join beyond the room: named.
  m.applications = [1, 2, 3].map(i => ({ id: 'app' + i, name: ['Ines', 'Tomas', 'Wren'][i - 1], reason: 'test', day: s.day }));
  r = row();
  T.ok('three ask to join with room for two: named, the room said', !!r && /Ines and 2 more ask to join, room for 2/.test(r.sub), r && r.sub);
  m.applications = [];

  // 1. Walking here with no bed.
  m.arrivals = [1, 2, 3].map(i => ({ id: 'arr' + i, name: ['Oda', 'Pell', 'Quin'][i - 1], status: 'accepted', arriveDay: s.day + 2 }));
  r = row();
  T.ok('three walking here with beds for two: named, no bed for them', !!r && /Oda and 2 more are walking here, no bed for them/.test(r.sub), r && r.sub);
  m.arrivals = [];

  // 1. Sleeping rough.
  m.mergedRoofs = -3;
  r = row();
  T.ok('one sleeping rough: said, and what it costs', !!r && /^\d+\/\d+ housed · 1 sleeps rough; it frays trust/.test(r.sub), r && r.sub);
  m.mergedRoofs = 0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
