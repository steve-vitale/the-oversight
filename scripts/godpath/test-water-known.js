#!/usr/bin/env node
// test-water-known.js: a water run is decided by what is true, not a roll
// (w12 2026-12-26, the lead's water spec; Steve: very few things
// dice-driven). Through the game's own paths (villager-objectives.js
// objWaterRun, objDepart, objAwayStep, objReturnEffect; villager-brain.js
// vbrainNearestWater), with the real clock for the walk:
//   - the run goes to the nearest water the person KNOWS (their own and told
//     places, never the true map), and takes the walk there and back;
//   - knowing none, it is a search, and the door line says so;
//   - water comes home only from water they stood on; a run that found none
//     brings none, and the line says why (never reached it / dry ground /
//     looked and found none);
//   - the dry ground is remembered as dry, and the next run does not go back;
//   - failing control: with the ground check made blind, the dry run brings
//     water home, so the dry result above is the ground check's doing.
'use strict';
const K = require('./lib');
const T = K.reporter('test-water-known');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const WET = ['creek', 'pond', 'water', 'river', 'lake', 'spring', 'wetland'];
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const w = people[0];
  T.ok('a resident to send', !!w);
  // PREPARED world: no water anywhere on the board, then water where a case puts it
  const dry = () => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.map.tiles[y][x]; if (t && WET.includes(t.type)) t.type = 'meadow'; } };
  const wet = (x, y, type) => { G.map.tiles[y][x].type = type || 'creek'; };
  // PREPARED memory: only what the case gives them
  const forget = () => { v.vbrain = v.vbrain || {}; v.vbrain.places = v.vbrain.places || {}; v.vbrain.places[w] = {}; };
  const saw = (x, y) => G.vbrainNotePlace(w, x, y);
  const told = (x, y, terrain) => G.vbrainNotePlace(w, x, y, { secondhand: true, toldBy: people[1], terrain });
  // their own live objective (objAwayStep walks by objOf), set fresh for each case
  const fresh = () => Object.assign(G.objOf(w), { kind: 'WATER', purpose: 'water', state: 'ready', indoor: false, tx: hx, ty: hy, tightness: 0, partsLeft: 0, companion: null, targetVid: null, tightened: false, waterSearch: false });
  // the run, walked on the real clock with nobody else moving
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  v.engaged = v.engaged || {};
  for (const id of people) if (id !== w) v.engaged[id] = 99;
  const cistern = () => { const x = v.water || {}; return (x.clean || 0) + (x.dirty || 0); };
  const keep = () => { s.health = 100; s.kcal = Math.max(s.kcal || 0, 3000); s.hydration = 100; s.energy = 100; v.health = v.health || {}; v.health[w] = 100; if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } } G.over = false; };
  const run = (o) => {
    G.map.px = hx; G.map.py = hy; v.water = { clean: 0, dirty: 0 };
    v.nodePos = v.nodePos || {}; v.nodePos[w] = { nx: hx, ny: hy }; if (v.away) delete v.away[w];
    said.length = 0;
    const danger0 = G.objDanger; G.objDanger = function () { return { verdict: 'go' }; };
    const went = G.objDepart(w, o, hx, hy, true);
    G.objDanger = danger0;
    const rec = Object.assign({}, (v.away || {})[w] || {});
    let guard = 0;
    while ((v.away || {})[w] && guard++ < 40) { keep(); G.tickAction(G.TIME.TICKS_PER_BATCH); }
    // home: stop them setting out again before we look
    v.engaged[w] = 99;
    const out = { went: went !== false && !!rec.purpose, rec, back: !(v.away || {})[w], water: cistern(), said: said.slice() };
    delete v.engaged[w];
    return out;
  };

  T.section('1. the nearest water they know, there and back');
  dry(); forget();
  wet(hx + 2, hy); saw(hx + 2, hy);
  wet(hx, hy - 3, 'pond'); saw(hx, hy - 3);
  let o = fresh();
  T.ok('known water in range: a run to it', G.objWaterRun(w, o, hx, hy, 3) === 'known' && o.tx === hx + 2 && o.ty === hy, JSON.stringify(o));
  T.ok('two rings out: four parts, there and back', o.tightness === 2 && o.partsLeft === 4, JSON.stringify(o));
  T.ok('nearest first: a nearer pond they were told of wins', (() => { wet(hx - 1, hy, 'pond'); told(hx - 1, hy, 'pond'); const q = fresh(); G.objWaterRun(w, q, hx, hy, 3); return q.tx === hx - 1 && q.partsLeft === 2; })());
  T.ok('their own knowledge, never the true map: water nobody told them of is not chosen', (() => { dry(); forget(); wet(hx + 1, hy); const q = fresh(); return G.objWaterRun(w, q, hx, hy, 3) === 'search'; })());
  // a water run's reach is a day's walk, not their ranging (the lead's call
  // (b), w12 2026-12-26; it replaced the old 'out of their range' case)
  T.ok('a day\'s walk: water they know four rings out is chosen, whatever their range', (() => { dry(); forget(); wet(hx + 4, hy); saw(hx + 4, hy); const q = fresh(); return G.objWaterRun(w, q, hx, hy, 1) === 'known' && q.tx === hx + 4 && q.partsLeft === 8; })());
  dry(); forget(); wet(hx + 2, hy); saw(hx + 2, hy);
  const same = Array.from({ length: 12 }, () => { const q = fresh(); G.objWaterRun(w, q, hx, hy, 3); return [q.tx, q.ty, q.partsLeft].join(','); });
  T.ok('no draw: the same run twelve times', new Set(same).size === 1, same[0]);

  T.section('2. walked: water from the water they stood on');
  o = fresh(); G.objWaterRun(w, o, hx, hy, 3);
  const r2 = run(o);
  T.ok('they go, and the trip is a known run', r2.went && r2.rec.waterRun === 'known', JSON.stringify(r2.rec));
  T.ok('home with water for the hearth to boil', r2.back && r2.water > 0 && r2.said.some(t => /back from the creek with \d+L/.test(t)), JSON.stringify([r2.water, r2.said.filter(t => /💧/.test(t))]));

  T.section('3. told of water that is not there: none home, said, remembered');
  dry(); forget(); told(hx + 2, hy, 'creek');
  o = fresh();
  T.ok('a story of a creek: a run to it', G.objWaterRun(w, o, hx, hy, 3) === 'known' && o.tx === hx + 2);
  const r3 = run(o);
  T.ok('no water home', r3.back && r3.water === 0, String(r3.water));
  T.ok('the line says why: dry ground where they knew of water', r3.said.some(t => /back with no water\. Where they knew of water there was only dry ground/.test(t)), JSON.stringify(r3.said.filter(t => /💧/.test(t))));
  const mem = ((v.vbrain.places || {})[w] || {})[(hx + 2) + ',' + hy] || {};
  T.ok('they remember the ground as it is', mem.src === 'seen' && !WET.includes(mem.terrain), JSON.stringify(mem));
  o = fresh();
  T.ok('the next run does not go back there', G.objWaterRun(w, o, hx, hy, 3) === 'search' && !(o.tx === hx + 2 && o.ty === hy && !o.waterSearch), JSON.stringify(o));

  T.section('4. knowing no water: a search, said at the door');
  dry(); forget();
  o = fresh();
  const wr = G.vbrainWaterReach(w);
  T.ok('a search reaches a day\'s walk there and back: two rings (a ring a day-part, four parts a day)', wr === 2, String(wr));
  T.ok('none known: a search within a day\'s walk', G.objWaterRun(w, o, hx, hy, 2) === 'search' && o.waterSearch && o.tightness === wr && o.partsLeft === 2 * wr, JSON.stringify(o));
  // the place is the spatial sense's (objPick's spot branch sets it, and the walk there and back)
  o.tx = hx; o.ty = hy - 2; o.tightness = 2; o.partsLeft = 4;
  const r4 = run(o);
  T.ok('the door line says they are looking', r4.said.some(t => /heads out to look for water/.test(t)), JSON.stringify(r4.said.slice(0, 3)));
  T.ok('a dry board: none home, and the line says they looked', r4.water === 0 && r4.said.some(t => /They looked, and found none in reach/.test(t)), JSON.stringify(r4.said.filter(t => /💧/.test(t))));
  T.ok('the run is recorded as a search', r4.rec.waterRun === 'search');

  T.section('5. failing control: a blind ground check brings water from dry ground');
  dry(); forget(); told(hx + 2, hy, 'creek');
  const isw0 = G.vbrainIsWaterGround;
  G.vbrainIsWaterGround = function () { return true; };
  o = fresh(); G.objWaterRun(w, o, hx, hy, 3);
  const r5 = run(o);
  G.vbrainIsWaterGround = isw0;
  T.ok('control: told of a creek on dry ground, a blind check pours water in', r5.water > 0, String(r5.water));

  T.section('6. a short (danger-tightened) water run still goes to water');
  const tight = () => { const q = fresh(); q.kind = 'WATER'; v.away = v.away || {}; delete v.away[w]; G.npcSetNode(w, hx, hy); G.objTightenOrDefer(w, q, hx, hy, true); const rec = Object.assign({}, (v.away || {})[w] || {}); delete (v.away || {})[w]; G.npcSetNode(w, hx, hy); return { q, rec }; };
  dry(); forget(); wet(hx + 1, hy + 1, 'pond'); saw(hx + 1, hy + 1);
  let t6 = tight();
  T.ok('water they know a ring out: the short run goes there', t6.q.tx === hx + 1 && t6.q.ty === hy + 1 && t6.rec.waterRun === 'known' && t6.q.tightened, JSON.stringify(t6.q));
  dry(); forget();
  t6 = tight();
  T.ok('none known: a search of the ring, said as one', t6.rec.waterRun === 'search' && Math.max(Math.abs(t6.q.tx - hx), Math.abs(t6.q.ty - hy)) === 1, JSON.stringify([t6.q.tx, t6.q.ty, t6.rec]));
  dry(); forget();
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { saw(hx + dx, hy + dy); G.vbrainNoteWaterLook(w, hx + dx, hy + dy); }
  t6 = tight();
  T.ok('the whole ring known dry: it waits at Haven', t6.q.kind === 'HAVEN_CHORE' && !t6.rec.purpose, JSON.stringify(t6.q));
  dry(); forget(); wet(hx - 1, hy, 'creek'); saw(hx - 1, hy);
  { const r0 = Math.random; let n = 0; Math.random = function () { n++; return r0(); }; try { t6 = tight(); } finally { Math.random = r0; } T.ok('no roll: the short run draws nothing', n === 0 && t6.q.tx === hx - 1, String(n)); }

  // THE RANGE CUT: water they know past the run's reach is not the run's water.
  // The ring all known dry and a creek they know two rings out: a short run
  // (reach 1) does not take the far creek; it waits at Haven. Control: the
  // same memory read at reach 2 finds that creek, so the case holds water
  // that only the reach keeps out.
  dry(); forget(); wet(hx + 2, hy, 'creek'); saw(hx + 2, hy);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) { saw(hx + dx, hy + dy); G.vbrainNoteWaterLook(w, hx + dx, hy + dy); }
  const near1 = G.vbrainNearestWater(w, hx, hy, 1), near2 = G.vbrainNearestWater(w, hx, hy, 2);
  T.ok('control: the creek two rings out is known (found at reach 2)', !!near2 && near2.x === hx + 2 && near2.dist === 2, JSON.stringify(near2));
  T.ok('past the reach: not found at reach 1', near1 === null, JSON.stringify(near1));
  t6 = tight();
  T.ok('a short run with only far water known: it waits at Haven, never walks two rings', t6.q.kind === 'HAVEN_CHORE' && !t6.rec.purpose, JSON.stringify([t6.q.kind, t6.q.tx, t6.q.ty, t6.rec]));

  G.say = say0;
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
