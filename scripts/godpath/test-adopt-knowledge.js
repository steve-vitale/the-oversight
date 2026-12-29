// test-adopt-knowledge.js — an adopted neighbour's people know what their
// far record lived, and Haven's carried people keep what they knew
// (coordinator 2026-12-16, through people: "Give an adopted neighbour's
// people the field tracks and place knowledge their far record implies").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. a neighbour that lived its far record (catchUpSim to day 41) becomes
//      the story: each of its people knows what a home villager knows after
//      as many days (the measured curves, migration.json adoptKnow.byDay;
//      its experts as the most practised): field-track XP through the one
//      track engine (skills follow the level); practice in the village's
//      focus duty; the plants of its profile; as many tiles of its turf as
//      walked ground with a yield, nearest the fire first, which its people
//      choose to forage
//   2. contrast: a neighbour adopted on its first day lived nothing; it
//      still knows its plants, but no field XP beyond the occupation lean,
//      no practice and no walked ground
//   3. the curves are data: zero curves, no XP beyond the lean, no ground
//   4. the fold-in: a Haven villager carried in keeps field XP, skills,
//      plants and walked ground; the archived old village keeps its own copy
//
// Run: node scripts/godpath/test-adopt-knowledge.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-adopt-knowledge');

function adoptNeighbour(G, day, opts) {
  K.newRun(G);
  const ov = (G.state.otherVillages || []).find(o => o && o.population > 2);
  G.state.scholar.day = day;
  G.catchUpSim(ov);
  G.state.scholar.joinedVillage = ov.id; G.state.scholar.probation = null;
  const nv = G.adoptJoinedVillage(opts || {});
  const people = (nv && nv.roster || []).filter(id => String(id).indexOf('gen_adopt_') === 0);
  return { ov, nv, people };
}
function leanOf(G, id) {
  const p = G.vpOf ? G.vpOf(id) : null;
  const lean = (G.occupationLean(p && p.occupationId) || {}).field || 0;
  return Math.max(0, Math.min(G.trackThresholds()[0] - 1, lean));
}
function turfTiles(G, ov, ring) {
  const out = [];
  for (let dy = -ring; dy <= ring; dy++) for (let dx = -ring; dx <= ring; dx++) {
    if (!dx && !dy) continue;
    const x = ov.x + dx, y = ov.y + dy;
    if (x < 0 || x > 8 || y < 0 || y > 8) continue;
    const t = G.tileAt(x, y);
    if (t && t.type) out.push([x, y]);
  }
  return out;
}

(async () => {
  const G = await K.load({ seed: 61903 });
  const C = G.data.migration.adoptKnow;

  T.section('1. a neighbour that lived its far record');
  const B = C.byDay || {};
  const keys = ['field', 'expertField', 'practice', 'expertPractice', 'places'];
  T.ok('the home village\'s measured curves are data (migration.json adoptKnow.byDay)', Array.isArray(B.days) && B.days.length >= 3
    && keys.every(k => Array.isArray(B[k]) && B[k].length === B.days.length && B[k].every((y, i) => i === 0 || y >= B[k][i - 1]))
    && B.field[B.field.length - 1] > 0 && B.places[B.places.length - 1] > 0 && C.turfRing > 0, JSON.stringify(C));
  T.ok('experts know more than the rest, by the measure', B.expertField.every((y, i) => y >= B.field[i]) && B.expertField[B.days.length - 1] > B.field[B.days.length - 1]);
  // the test's own reading of the curve: straight lines between points, held at the last
  const at = (k, d) => {
    const xs = B.days, ys = B[k];
    if (d <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (d <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (d - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return ys[ys.length - 1];
  };
  const a = adoptNeighbour(G, 41);
  const lived = Math.max(0, Math.round(a.ov.day)); // a village's day is the days it lived (P1 2026-12-29)
  const prof = a.ov.knowledgeProfile || {};
  const experts = Math.min(a.people.length, (prof.experts || []).length);
  T.ok('adopted, with people and a lived record', a.nv && a.people.length >= 3 && lived >= 30, JSON.stringify({ people: a.people.length, lived }));
  const xpOk = a.people.every((id, i) => G.npcXp(id).field === Math.max(leanOf(G, id), Math.round(at(i < experts ? 'expertField' : 'field', lived))));
  T.ok('each has the field XP a home villager has after as many days (experts as the most practised)', xpOk, JSON.stringify(a.people.map(id => G.npcXp(id).field)));
  T.ok('the experts are ahead of the rest', experts > 0 && experts < a.people.length
    && Math.min(...a.people.slice(0, experts).map(id => G.npcXp(id).field)) > Math.round(at('field', lived)));
  T.ok('through the one track engine: the skills of their level came with it', a.people.every(id => {
    const x = G.npcXp(id);
    return x.skilled.field === G.villagerTrackLevel(x.field);
  }) && a.people.some(id => ((a.nv.npcSkills || {})[id] || []).length > 0), JSON.stringify(a.people.map(id => (a.nv.npcSkills || {})[id] || [])));
  const task = (C.focusTask || {})[prof.focus || 'forager'];
  if (task) {
    T.ok(`practice in their focus duty (${prof.focus}: ${task})`, a.people.every((id, i) => ((G.vpOf(id).practice || {})[task] || 0) === Math.round(at(i < experts ? 'expertPractice' : 'practice', lived))), JSON.stringify(a.people.map(id => (G.vpOf(id).practice || {})[task])));
  }
  const plants = Object.keys(prof.plants || {});
  T.ok('they know the plants of their profile', plants.length > 0 && a.people.every(id => { const k = G.plantsKnownBy(id); return plants.every(p => k.indexOf(p) >= 0); }), JSON.stringify(plants));
  const tiles = turfTiles(G, a.ov, C.turfRing);
  const places = a.nv.vbrain.places;
  const placeN = Math.min(tiles.length, Math.round(at('places', lived)));
  const walked = id => tiles.filter(([x, y]) => { const p = (places[id] || {})[x + ',' + y]; return p && p.src === 'seen' && p.visits > 0 && p.forage >= 60; });
  T.ok('as much of their turf as a home villager has walked by then, with a yield', placeN > 0 && a.people.every(id => walked(id).length === placeN), JSON.stringify({ placeN, got: a.people.map(id => walked(id).length) }));
  const near = tiles.filter(([x, y]) => Math.max(Math.abs(x - a.ov.x), Math.abs(y - a.ov.y)) === 1);
  T.ok('nearest the fire first', a.people.every(id => {
    const w = walked(id), far = w.filter(([x, y]) => Math.max(Math.abs(x - a.ov.x), Math.abs(y - a.ov.y)) > 1);
    return far.length === 0 || near.every(([x, y]) => w.some(t => t[0] === x && t[1] === y));
  }));
  T.ok('...each their own pick among tiles as near', placeN >= tiles.length || new Set(a.people.map(id => walked(id).map(t => t.join(',')).sort().join(' '))).size > 1);
  const pick = G.vbrainSpatialTarget(a.people[0], 'forage', a.ov.x, a.ov.y, C.turfRing);
  T.ok('they forage ground they know', pick && /foraged there/.test(pick.why) && Math.max(Math.abs(pick.tx - a.ov.x), Math.abs(pick.ty - a.ov.y)) <= C.turfRing, JSON.stringify(pick));
  T.ok('the record says what they brought', a.nv.adoptedFrom && a.nv.adoptedFrom.knew && a.nv.adoptedFrom.knew.lived === lived);

  T.section('2. contrast: adopted on its first day');
  const b = adoptNeighbour(G, 1);
  T.ok('lived nothing', b.nv && Math.round(b.ov.day) === 0, String(b.ov.day));
  T.ok('field XP is the occupation lean only', b.people.every(id => G.npcXp(id).field === leanOf(G, id)), JSON.stringify(b.people.map(id => G.npcXp(id).field)));
  T.ok('no practice', b.people.every(id => !Object.keys(G.vpOf(id).practice || {}).some(k => G.vpOf(id).practice[k] > 0)));
  T.ok('no walked ground', b.people.every(id => !Object.values(((b.nv.vbrain || {}).places || {})[id] || {}).some(p => p.src === 'seen' && p.visits > 0)));
  T.ok('...but they still know their plants', b.people.every(id => G.plantsKnownBy(id).length >= Object.keys((b.ov.knowledgeProfile || {}).plants || {}).length));

  T.section('3. the curves are data');
  const saved = JSON.stringify(B);
  for (const k of keys) B[k] = B[k].map(() => 0);
  const c = adoptNeighbour(G, 41);
  Object.assign(B, JSON.parse(saved));
  T.ok('zero curves: field XP is the lean only, no walked ground', c.people.every(id => G.npcXp(id).field === leanOf(G, id))
    && c.people.every(id => !Object.values(((c.nv.vbrain || {}).places || {})[id] || {}).some(p => p.src === 'seen' && p.visits > 0)), JSON.stringify(c.people.map(id => G.npcXp(id).field)));

  T.section('4. the fold-in: carried people keep what they knew');
  K.newRun(G);
  const v = G.state.village;
  const hid = v.roster.find(id => id !== G.villagerId);
  G.gainTrackXP(hid, 'field', 60, 'test');
  G.vbrainNotePlace(hid, Math.min(8, (v.px || 4) + 1), v.py || 4, { forage: 333 });
  const before = { field: G.npcXp(hid).field, skills: ((v.npcSkills || {})[hid] || []).slice(), plants: G.plantsKnownBy(hid).slice() };
  const ov = (G.state.otherVillages || []).find(o => o && o.population > 2);
  G.catchUpSim(ov);
  G.state.scholar.joinedVillage = ov.id; G.state.scholar.probation = null;
  const nv = G.adoptJoinedVillage({ carry: true });
  T.ok('carried in', nv && nv.roster.indexOf(hid) >= 0);
  T.ok('field XP kept', (nv.npcXp || {})[hid] && nv.npcXp[hid].field === before.field, JSON.stringify({ before: before.field, now: (nv.npcXp || {})[hid] }));
  T.ok('skills kept', before.skills.length > 0 && before.skills.every(s => ((nv.npcSkills || {})[hid] || []).indexOf(s) >= 0), JSON.stringify(before.skills));
  T.ok('plants kept', before.plants.length > 0 && before.plants.every(p => G.plantsKnownBy(hid).indexOf(p) >= 0), JSON.stringify(before.plants));
  T.ok('walked ground kept', G.vbrainPlaceVisits(hid, Math.min(8, (v.px || 4) + 1), v.py || 4) > 0);
  G.gainTrackXP(hid, 'field', 5, 'test');
  T.ok('the archived village keeps its own record', v.npcXp[hid].field === before.field && nv.npcXp[hid].field === before.field + 5);

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
