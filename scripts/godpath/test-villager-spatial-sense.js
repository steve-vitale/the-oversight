'use strict';
// Spatial sense (VILLAGER-BRAIN §2 "Places"): where a villager goes is chosen
// from what THAT villager knows — ground they walked, ground they were told
// about, beasts they met — with unknown ground worth an exploration value;
// a forage brings home what the place and the forager's knowledge allow;
// what an expedition meets follows what the ranger can track. The two
// perception leaks (the scholar's Codex, the roster scan) are closed.
const K = require('./lib'), T = K.reporter('villager-spatial-sense');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: three living villagers', ids.length >= 3, String(ids.length));
  if (ids.length < 3) return T.done();
  const [a, b, c] = ids;
  for (const id of ids) { G.npcSetNode(id, hx, hy); (v.health = v.health || {})[id] = 100; const n = G.npcNeeds(id); n.energy = 80; n.hunger = 10; n.fear = 0; }
  const br = () => (v.vbrain = v.vbrain || {});
  const blank = (vid, tier) => { const x = br(); x.places = x.places || {}; x.places[vid] = {}; x.origin = x.origin || {}; x.origin[vid] = tier || 'stranger'; x.seq = x.seq || {}; delete x.seq[vid]; };
  const setTile = (x, y, type, extra) => { const t = G.tileAt(x, y); t.type = type; Object.assign(t, extra || {}); return t; };
  v.monsterSightings = {};

  T.section('targets come from the villager\'s own memory');
  blank(a);
  setTile(hx + 1, hy, 'grove'); setTile(hx - 1, hy, 'ruin');
  G.vbrainNotePlace(a, hx + 1, hy, { forage: 620 });
  G.vbrainNotePlace(a, hx - 1, hy, { forage: 90 });
  let t = G.vbrainSpatialTarget(a, 'forage', hx, hy, 1);
  T.ok('a forager returns to the ground that fed them', t && t.tx === hx + 1 && t.ty === hy, JSON.stringify(t));
  T.ok('...and can say why', /foraged there/.test((t || {}).why || ''), (t || {}).why);
  // the same question for someone who never walked it: not that memory
  blank(b);
  const picksB = new Set();
  for (let i = 0; i < 30; i++) { const tb = G.vbrainSpatialTarget(b, 'forage', hx, hy, 1); picksB.add(tb.tx + ',' + tb.ty); }
  T.ok('a villager with no memory of it does not home on the same tile (unknown ground is tried instead)', picksB.size > 1, Array.from(picksB).join(' '));
  T.ok('unknown ground is a scored choice with a reason', (G.vbrainSpatialTarget(b, 'forage', hx, hy, 1) || {}).why === 'unknown ground');
  // a beast seen there turns them away
  v.monsterSightings[a] = [{ mid: 'x', tx: hx + 1, ty: hy, day: G.state.scholar.day, part: 0 }, { mid: 'y', tx: hx + 1, ty: hy, day: G.state.scholar.day, part: 0 }];
  t = G.vbrainSpatialTarget(a, 'forage', hx, hy, 1);
  T.ok('their own sighting of a beast on the good ground sends them elsewhere', t && !(t.tx === hx + 1 && t.ty === hy), JSON.stringify(t));
  v.monsterSightings = {};
  // water goes to water they have seen
  blank(a);
  setTile(hx, hy + 1, 'creek'); setTile(hx, hy - 1, 'forest_floor');
  G.vbrainNotePlace(a, hx, hy + 1); G.vbrainNotePlace(a, hx, hy - 1);
  G.vbrainNotePlace(a, hx + 1, hy); G.vbrainNotePlace(a, hx - 1, hy);
  for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) { setTile(hx + dx, hy + dy, 'forest_floor'); G.vbrainNotePlace(a, hx + dx, hy + dy); }
  t = G.vbrainSpatialTarget(a, 'water', hx, hy, 1);
  T.ok('a water run goes to the creek they know', t && t.tx === hx && t.ty === hy + 1, JSON.stringify(t));
  // exploring prefers ground never seen
  t = G.vbrainSpatialTarget(a, 'explore', hx, hy, 2);
  T.ok('exploring heads for ground they have never seen', t && Math.max(Math.abs(t.tx - hx), Math.abs(t.ty - hy)) === 2 && t.why === 'never seen', JSON.stringify(t));
  // told knowledge: secondhand, fuzzed, outranked by their own eyes
  blank(a); blank(c);
  setTile(hx + 1, hy, 'grove');
  G.vbrainNotePlace(a, hx + 1, hy, { forage: 600 });
  const told = G.vbrainTellPlace(a, c);
  T.ok('a teller passes on their best ground; the listener\'s copy is secondhand and fuzzed', told && told.src === 'told' && told.toldBy === a && told.forage !== 600 && told.forage >= 420 && told.forage <= 780, JSON.stringify(told));
  G.vbrainNotePlace(c, hx + 1, hy, { forage: 100 });
  G.vbrainTellPlace(a, c);
  T.ok('their own eyes outrank the story', br().places[c][(hx + 1) + ',' + hy].src === 'seen' && br().places[c][(hx + 1) + ',' + hy].forage === 100);
  // failing control
  G.vbrainDisableSpatial = true;
  T.ok('control: with the seam off there is no chosen target (callers fall back to the old random facing)', G.vbrainSpatialTarget(a, 'forage', hx, hy, 1) === null);
  G.vbrainDisableSpatial = false;

  T.section('origin seeds what they know of the land');
  delete br().places[a]; br().origin[a] = 'local';
  delete br().places[b]; br().origin[b] = 'stranger';
  G.vbrainSpatialTarget(a, 'forage', hx, hy, 1); G.vbrainSpatialTarget(b, 'forage', hx, hy, 1);
  const kA = Object.keys(br().places[a]).length, kB = Object.keys(br().places[b]).length;
  T.ok('a local starts knowing the terrain around home; a stranger starts knowing nothing', kA >= 8 && kB === 0, JSON.stringify({ local: kA, stranger: kB }));
  T.ok('origin knowledge is terrain, not experience', Object.values(br().places[a]).every(p => p.src === 'origin' && p.forage == null && !p.visits));

  T.section('a forage brings home what the place and the forager allow');
  blank(a); blank(b);
  const known = G.plantsKnownBy;
  G.plantsKnownBy = function (vid) { return vid === a ? ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'] : []; };
  try {
    setTile(hx + 1, hy, 'grove', { stock: 1, maxStock: 1 }); setTile(hx - 1, hy, 'ruin', { stock: 1, maxStock: 1 });
    const rich = G.vbrainForageYield(b, { nx: hx + 1, ny: hy }, 0.5);
    const poor = G.vbrainForageYield(b, { nx: hx - 1, ny: hy }, 0.5);
    T.ok('the same forager, the same roll: the grove out-yields the ruin', rich > poor, JSON.stringify({ rich, poor }));
    const wise = G.vbrainForageYield(a, { nx: hx + 1, ny: hy }, 0.5);
    T.ok('the same place, the same roll: the forager who knows the plants brings home more', wise > rich, JSON.stringify({ wise, naive: rich }));
    setTile(hx + 1, hy, 'grove', { stock: 0, maxStock: 1 });
    T.ok('picked-over ground yields less', G.vbrainForageYield(b, { nx: hx + 1, ny: hy }, 0.5) < rich);
    T.ok('the trip is remembered', (br().places[b][(hx + 1) + ',' + hy] || {}).forage > 0);
    G.vbrainDisableSpatial = true;
    T.ok('control: seam off gives the old flat 200-600 for both', G.vbrainForageYield(a, { nx: hx + 1, ny: hy }, 0.5) === 400 && G.vbrainForageYield(b, { nx: hx - 1, ny: hy }, 0.5) === 400);
    G.vbrainDisableSpatial = false;
  } finally { G.plantsKnownBy = known; G.vbrainDisableSpatial = false; }
  T.ok('the away-forage return asks the brain', /this\.foodTripHaul\(rid, away, .*_fRoll\)/.test(K.readSrc('src/js/game.js')) && /this\.vbrainForageYield\(vid, away, roll\)/.test(K.readSrc('src/js/foodStore.js')));

  T.section('what an expedition meets follows what they can track');
  const pool = G.monsterWavePool ? G.monsterWavePool() : G.data.monsters;
  const full = G.data.monsters.filter(m => m && m.id);
  const lo = full.filter(m => (m.wave || 1) === 1).slice(0, 3), hi = full.filter(m => (m.wave || 1) >= 3).slice(0, 3);
  const mix = lo.concat(hi);
  T.ok('fixture: a pool of easy and hard beasts', lo.length >= 2 && hi.length >= 2 && pool.length > 0, JSON.stringify({ lo: lo.length, hi: hi.length }));
  const ag = G.agencyState();
  G.agencyOf(a); G.agencyOf(b);
  const hardShare = (vid) => { let h = 0; const N = 400; for (let i = 0; i < N; i++) { const m = G.vbrainExpeditionQuarry(vid, mix, (i + 0.5) / N); if ((m.wave || 1) >= 3) h++; } return h / N; };
  ag.xp[b].tracking = 0;
  const naive = hardShare(b);
  T.ok('with no tracking skill the draw is the old uniform one', Math.abs(naive - hi.length / mix.length) < 0.02 && G.vbrainExpeditionQuarry(b, mix, 0.1) === mix[Math.floor(0.1 * mix.length)], 'hardShare=' + naive);
  ag.xp[a].tracking = 40;
  { const p = G.getPerson(a); const defs = {}; for (const d of G.data.items) defs[d.id] = d; p.items = (p.items || []).filter(it => !(defs[(it && (it.itemId || it.id)) || it] || {}).weapon); p.equipped = {}; }
  const tracker = hardShare(a);
  T.ok('a skilled tracker who is alone and bare-handed goes round the hard beasts', tracker < naive * 0.5, JSON.stringify({ tracker, naive }));
  T.ok('the expedition asks the brain', /vbrainExpeditionQuarry\(vid, pool, _qRoll\)/.test(K.readSrc('src/js/villager-agency.js')));

  T.section('perception: the two leaks are closed');
  // (1) known prey never reads the scholar's Codex
  blank(a); v.animals = {};
  v.resourceBelief = v.resourceBelief || {};
  v.resourceBelief[a] = { pantryKcal: 800, pantryDays: 0.4, waterClean: 2000, waterDirty: 0, waterSupply: 2000, waterDays: 10, rosterN: ids.length, seenDay: G.state.scholar.day };
  G._resourceBeliefForceStale = G._resourceBeliefForceStale || {}; G._resourceBeliefForceStale[a] = true;
  G.state.codex.animals = { rabbit: { level: 3, learnedDay: 0, via: 'test' } };
  const note = (vid) => { const h = (G.dutyFeedCands(vid) || []).find(x => x.dutyTask === 'hunt'); return h ? (h.considerations.find(k => k.id === 'believed_need') || {}).note : null; };
  T.ok('the scholar\'s Codex alone does not tell a villager where prey is', note(a) === 'pantry_protein', String(note(a)));
  setTile(hx, hy + 1, 'meadow', { wildlife: { cottontail_rabbit: 2 } });
  G.vbrainNotePlace(a, hx, hy + 1);
  T.ok('game they saw with their own eyes does', note(a) === 'known_prey', String(note(a)));
  G.state.codex.animals = {};
  T.ok('the brain source no longer reads state.codex', !/codex/.test(K.readSrc('src/js/villager-brain.js').replace(/\/\/.*$/gm, '')));
  // (2) teaching: who is here, and what I already taught them — never the roster's heads
  blank(a);
  const kb = G.plantsKnownBy;
  G.plantsKnownBy = function (vid) { return vid === a ? ['dandelion'] : []; };
  try {
    for (const id of ids) if (id !== a) G.npcSetNode(id, hx + 2, hy); // everyone else is elsewhere
    const teachAd = () => (G.dutyFeedCands(a) || []).some(x => x.dutyTask === 'teach');
    T.ok('nobody present: no teach ad, whatever the rest of the roster does not know', teachAd() === false);
    G.npcSetNode(b, hx, hy);
    T.ok('someone present they have not taught: a teach ad', teachAd() === true);
    ag.lessons = ag.lessons || {}; ag.lessons[b] = [{ from: a, topic: 'plants', pid: 'dandelion', day: 1 }];
    T.ok('they remember what they already taught that person: no ad', teachAd() === false);
    ag.lessons[b] = [];
  } finally { G.plantsKnownBy = kb; for (const id of ids) G.npcSetNode(id, hx, hy); delete G._resourceBeliefForceStale[a]; }

  T.section('a duty and an asked hunt go where that person\'s own spatial sense says');
  // The behaviour the source check below can't prove (lead 2026-12-25): the
  // real pick, the real align, two places in this person's memory in turn. The
  // errand must follow the memory. Cut the call and it no longer does.
  {
    const spots = [[1, 0], [-1, 0]];
    const errand = (kind, task, at) => {
      blank(a); v.monsterSightings = {}; delete (v.assignments || {})[a]; delete (br().commit || {})[a];
      v.away = {};
      // One place really noted, then the whole map known alike but for it (a
      // memory holds fewer places than the map has, so noting all would drop some).
      const tx = hx + at[0], ty = hy + at[1];
      const seen = Object.assign({}, G.vbrainNotePlace(a, tx, ty), { terrain: 'forest_floor', src: 'seen', lastVisitDay: G.state.scholar.day, forage: 0, game: 0 });
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (x !== hx || y !== hy) br().places[a][x + ',' + y] = Object.assign({}, seen);
      Object.assign(br().places[a][tx + ',' + ty], task === 'hunt' ? { game: 8 } : { forage: 900 });
      const cand = Object.assign({ kind, w: 50, vbrainSrc: kind.toLowerCase(), considerations: [] }, kind === 'ASSIGN' ? { assignTask: task } : { dutyTask: task });
      G.vbrainScorePick(a, [{ kind: 'HAVEN_CHORE', w: 0.01, chore: 'fire' }, cand], { rng: () => 0 });
      const o = { kind: 'HAVEN_CHORE', purpose: 'chore', indoor: true, state: 'indoor', chore: 'fire', tx: hx, ty: hy, tightness: 0, partsLeft: 2 };
      G.vbrainAlignObjective(a, o, hx, hy);
      return o;
    };
    const follows = (kind, task) => spots.every(at => { const o = errand(kind, task, at); return !o.indoor && o.tx === hx + at[0] && o.ty === hy + at[1]; });
    const real = G.vbrainSpatialTarget;
    for (const [kind, task, say] of [['ASSIGN', 'hunt', 'an asked hunt goes to the ground where they saw game'], ['DUTY', 'hunt', 'a hunt taken on as a duty does too'], ['DUTY', 'forage', 'a foraging duty goes to the ground that fed them']]) {
      const o = errand(kind, task, spots[0]);
      T.ok(say + ', whichever ground that was', follows(kind, task), JSON.stringify({ tx: o.tx - hx, ty: o.ty - hy, where: o.where, kind: o.kind, indoor: o.indoor }));
      G.vbrainSpatialTarget = () => null;
      try { T.ok('control: with the call cut, ' + kind + ' ' + task + ' no longer follows their memory', !follows(kind, task) && !errand(kind, task, spots[0]).indoor); }
      finally { G.vbrainSpatialTarget = real; }
    }
    delete (br().commit || {})[a];
  }

  T.section('no Math.random in the departure path');
  const brainSrc = K.readSrc('src/js/villager-brain.js').replace(/\/\/.*$/gm, '');
  T.ok('villager-brain.js contains no Math.random', !/Math\.random/.test(brainSrc));
  const wp = K.readSrc('src/js/win-plan.js');
  const launch = wp.slice(wp.indexOf('winPlanLaunchParty(vid,'), wp.indexOf("// Departure gate for agencyTick. Returns 'hold'"));
  T.ok('the shared party launcher contains no Math.random', launch.length > 500 && !/Math\.random/.test(launch.replace(/\/\/.*$/gm, '')), 'len=' + launch.length);
  T.ok('objPick, the duty align and the expedition launch all ask for a spatial target', /vbrainSpatialTarget\(vid, \(o\.purpose === 'forage'/.test(K.readSrc('src/js/villager-objectives.js')) && /this\.vbrainSpatialTarget\(vid, lookFor \|\| purpose, hx, hy, reach\)/.test(K.readSrc('src/js/villager-brain.js')) && /vbrainSpatialTarget\(vid, 'expedition'/.test(K.readSrc('src/js/villager-agency.js')));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
