#!/usr/bin/env node
// Place lore (Steve 2026-12-15): "Just like risk, we should also gradually
// record rewards from foraging or special looting locations etc. also a
// reflection of how well known that spot is." Proves on the real engine:
// - a place nobody has worked or told of shows nothing, whatever its true stock;
// - foraging for real files what came into the pack, the ground as you left it,
//   and the time of day; an empty try is filed too, and pulls the yield down;
// - the ground you saw stays what you saw, even after the world changes;
// - how well known a place is grows with days and people, not with visits;
// - a villager's forage trip that comes home (the real npcNodeTravel return)
//   is heard only at the fire, and names who told it;
// - the forage journey ranks ground by what is known of it, never by true richness.
// Usage: node scripts/test-place-lore.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const s = Game.state.scholar;
  const home = { x: Game.map.px, y: Game.map.py };
  const clearMon = () => { let m; while ((m = Game.playerMonster())) Game.removeWorldMonster(m); };
  const settle = () => { clearMon(); s.animal = null; Game.state.village.positions = {}; };

  // A forage tile near home with a plant or bush cell on it.
  let F = null;
  for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    if (F) break;
    const x = home.x + dx, y = home.y + dy, t = Game.tileAt(x, y);
    if (!t || Game.isSafeTile(x, y) || !t.maxStock) continue;
    const det = Game.genDetail(x, y);
    for (let cy = 0; cy < 9 && !F; cy++) for (let cx = 0; cx < 9 && !F; cx++) if (det[cy][cx] === 'plant' || det[cy][cx] === 'bush') F = { x, y, cx, cy };
  }
  ok('found ground with something growing next to home (seed ' + seed + ')', !!F);
  if (!F) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const T = Game.tileAt(F.x, F.y);

  const y0 = Game.placeYield(F.x, F.y);
  ok('never worked, never told of: nothing known, nothing shown', y0.known === 'none' && !y0.best && !y0.lines.length && !y0.knownWord);
  const truth = T.stock;
  T.stock = T.maxStock * 5;
  ok('the true stock is not read (a huge stock changes nothing shown)', Game.placeYield(F.x, F.y).known === 'none' && !Game.placeYield(F.x, F.y).best);
  for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) Game.placeYield(xx, yy);
  ok('looking at places writes nothing into the save', Object.values(Game.state.placeGains || {}).every(l => l.length > 0), JSON.stringify(Object.keys(Game.state.placeGains || {})));
  T.stock = Math.max(truth, Math.round(T.maxStock * 0.9));

  // Walk there tile by tile (travel is to a neighbour), the way a journey does.
  const goTo = async (p) => {
    for (let i = 0; i < 12 && (Game.map.px !== p.x || Game.map.py !== p.y); i++) {
      const nx = Game.map.px + Math.sign(p.x - Game.map.px), ny = nx !== Game.map.px ? Game.map.py : Game.map.py + Math.sign(p.y - Game.map.py);
      await quietLog(() => Game.travelTo(nx, ny)); settle();
    }
    settle();
  };
  // Pick the nearest thing still growing, from where you stand (a picked
  // cell turns to dirt for a while).
  const forage = async () => {
    const det = Game.genDetail(F.x, F.y);
    let c = null;
    for (let cy = 0; cy < 9 && !c; cy++) for (let cx = 0; cx < 9 && !c; cx++) if (det[cy][cx] === 'plant' || det[cy][cx] === 'bush') c = { cx, cy };
    if (!c) return { r: null, changed: false };
    s.mx = c.cx; s.my = c.cy < 8 ? c.cy + 1 : c.cy - 1;
    const inv0 = JSON.stringify(s.inventory.map(i => [i.name, i.units]));
    const r = await quietLog(() => Game.cellInteract(c.cx, c.cy));
    return { r, changed: JSON.stringify(s.inventory.map(i => [i.name, i.units])) !== inv0 };
  };

  // 1. Forage for real.
  await goTo(F);
  const got = await forage();
  const g1 = Game.placeGains(F.x, F.y).filter(a => a.act === 'forage');
  ok('a real forage is filed as an account of this place', g1.length === 1 && g1[0].who === 'you' && g1[0].day === s.day, JSON.stringify(g1));
  // Design (placeLore): food you can't name ("unknown berries") carries no
  // kcal you could know, so its account is counted in handfuls instead.
  const named = g1[0] && Object.keys(g1[0].items).every(k => !/unknown/i.test(k));
  ok('what it gave is what came into the pack: items, and kcal only for food you know', got.changed && g1[0] && !g1[0].empty && Object.keys(g1[0].items).length > 0 && (named ? g1[0].kcal > 0 : g1[0].kcal === 0 && g1[0].units > 0), JSON.stringify(g1[0]));
  ok('the ground as you left it is kept', !!g1[0].ground && g1[0].ground === Game.depletionLevel(T), JSON.stringify(g1[0]));
  ok('the time of day is kept', g1[0].part != null);
  const y1 = Game.placeYield(F.x, F.y);
  ok('once worked: known, a forage line in your words', y1.known === 'known' && y1.knownWord === 'Known' && y1.acts.forage && /^You got /.test(y1.acts.forage.why) && y1.lines.length >= 1, JSON.stringify(y1));
  // 1b. The levels are the simulation's (scripts/place-lore-calibrate.js
  // writes src/data/place-lore.json), and placeLore reads them, not a
  // number of its own.
  const PL = Game.data.placeLore;
  const fileLevels = JSON.parse(require('fs').readFileSync(path.join(ROOT, 'src', 'data', 'place-lore.json'), 'utf8')).levels;
  ok('the calibrated levels are loaded', PL && PL.calibrated && PL.calibrated.days > 0 && JSON.stringify(PL.levels) === JSON.stringify(fileLevels), JSON.stringify(PL && PL.calibrated));
  {
    const saved = PL.levels;
    const lvAt = () => Game.placeYield(F.x, F.y).acts.forage.level;
    PL.levels = { forage: [1e9, 2e9, 3e9], units: [1e9, 2e9, 3e9], kg: [1e9, 2e9, 3e9], trip: [1e9, 2e9, 3e9] };
    const low = lvAt();
    PL.levels = { forage: [0.001, 0.002, 0.003], units: [0.001, 0.002, 0.003], kg: [0.001, 0.002, 0.003], trip: [0.001, 0.002, 0.003] };
    const high = lvAt();
    PL.levels = saved;
    ok('moving the data boundaries moves the level said', low < high, low + ' vs ' + high);
  }


  // 2. The ground you saw stays what you saw; then you strip it and see that.
  const seenGround = y1.ground;
  T.stock = 0;
  ok('the world changing does not change what you saw', Game.placeYield(F.x, F.y).ground === seenGround);
  T.stock = 1;
  s.day += 1;
  await forage();
  const y2 = Game.placeYield(F.x, F.y);
  ok('stripping it is seen and said', y2.ground !== 'lush' && /stripped bare|picked over|thinning/i.test(y2.lines.join(' ')), JSON.stringify(y2.lines) + ' ' + Game.depletionLevel(T));

  // 3. Searching: a find, then empty hands another day, through the real verb.
  const rnd = Math.random;
  const withRoll = async (v, fn) => { Math.random = () => v; try { return await fn(); } finally { Math.random = rnd; } };
  await withRoll(0, () => quietLog(() => Game.searchRoom(1, 1)));
  const sv = Game.placeYield(F.x, F.y).acts.salvage;
  ok('a find from a search is filed as salvage', !!sv && sv.level >= 2 && /^[A-Z].*today\.$/.test(sv.why), JSON.stringify(sv));
  s.day += 1;
  await withRoll(0.99, () => quietLog(() => Game.searchRoom(2, 2)));
  const em = Game.placeGains(F.x, F.y).find(a => a.act === 'salvage' && a.day === s.day);
  ok('an empty search is filed too', !!em && em.empty === true, JSON.stringify(em));
  const sv2 = Game.placeYield(F.x, F.y).acts.salvage;
  ok('empty hands pull it down and are said', sv2.level < sv.level && /empty-handed today/.test(sv2.why), JSON.stringify(sv2));

  // 4. Well known takes days, not visits.
  Game.state.placeGains[F.x + ',' + F.y] = Game.state.placeGains[F.x + ',' + F.y].filter(a => a.day <= s.day - 2);
  Game.placeRecord(F.x, F.y).visits = 40;
  ok('visits alone do not make a place well known', Game.placeKnownness(F.x, F.y) === 'known');
  T.stock = T.maxStock;
  await forage();
  s.day += 1;
  await forage();
  ok('three days worked: well known', Game.placeKnownness(F.x, F.y) === 'well' && Game.placeYield(F.x, F.y).knownWord === 'Well known', Game.placeKnownness(F.x, F.y));

  // 5. A villager's forage trip, through the real return in npcNodeTravel.
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  const rid = roster[0];
  ok('a villager to send (seed ' + seed + ')', !!rid);
  let G2 = null;
  for (let r = 2; r <= 4 && !G2; r++) for (const [dx, dy] of [[r, 0], [0, r], [-r, 0], [0, -r]]) {
    const x = home.x + dx, y = home.y + dy, t = Game.tileAt(x, y);
    if (t && !Game.isSafeTile(x, y) && !(x === F.x && y === F.y)) { G2 = { x, y }; break; }
  }
  if (rid && G2) {
    await goTo(home);
    v.away = v.away || {};
    v.away[rid] = { purpose: 'forage', sinceDay: s.day - 1, sincePart: 0, duration: 1, nx: G2.x, ny: G2.y };
    await quietLog(() => Game.npcNodeTravel());
    const told = Game.placeGains(G2.x, G2.y).filter(a => a.who === rid);
    ok('the real forage return files the villager\'s haul at the ground they worked', !v.away[rid] && told.length === 1 && told[0].trip && told[0].told, JSON.stringify(told));
    ok('not known before the fire', Game.placeKnownness(G2.x, G2.y) === 'none' && !Game.placeYield(G2.x, G2.y).best);
    await quietLog(() => Game.sleep());
    const heard = Game.placeLoreHeardTonight();
    const yv = Game.placeYield(G2.x, G2.y);
    // Design change (placeLore, browser check 2026-12-15): someone you can't
    // name yet is said as you know them ("A person, maybe 20s,"), never cut
    // to their first word ("A").
    const teller = Game.placeLoreWho(rid);
    const dn = String(Game.displayName(rid));
    ok('heard at the fire: the teller is said as you know them', heard.some(h => h.who === rid && h.x === G2.x && h.y === G2.y) && yv.best && yv.acts.forage.why.startsWith(teller + ' ') && (teller.length > 2 || dn.split(' ').length === 1), JSON.stringify(yv.acts.forage) + ' | ' + teller + ' | ' + dn);
    ok('only told of: "heard of", not known', yv.known === 'heard' && yv.knownWord === 'Heard of');
  }

  // 6. A villager who never came home tells nothing (no return, no account).
  if (roster[1] && G2) {
    v.away[roster[1]] = { purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 99, nx: G2.x + 0, ny: G2.y };
    const n0 = Game.placeGains(G2.x, G2.y).length;
    await quietLog(() => Game.npcNodeTravel());
    ok('still out there: no account', Game.placeGains(G2.x, G2.y).filter(a => a.who === roster[1]).length === 0 && Game.placeGains(G2.x, G2.y).length === n0);
    delete v.away[roster[1]];
  }

  // 7. The forage journey ranks known ground by what is known, not truth.
  await goTo(home);
  const fk = () => (Game.journeyKinds().find(k => k.id === 'forage') || { plans: [] }).plans.map(p => p.target.x + ',' + p.target.y);
  const before = fk();
  for (let y = 0; y < Game.map.tiles.length; y++) for (let x = 0; x < Game.map.tiles[y].length; x++) {
    const t = Game.tileAt(x, y); if (t && t.maxStock) t.stock = t.maxStock;
  }
  Game.state.placeGains[F.x + ',' + F.y] = [];
  const told = { act: 'forage', day: s.day, who: rid || 'x', told: true, heard: true, kcal: 900, items: {}, empty: false, tries: 1, trip: true };
  if (G2) Game.state.placeGains[G2.x + ',' + G2.y] = [told];
  const after = fk();
  ok('ground known to give well ranks first for a forage day', G2 ? after[0] === G2.x + ',' + G2.y : true, `before ${before} after ${after}`);

  // 8. A special spot you found and haven't worked is a place to go; one you
  // haven't found is never hinted at; one you worked is not offered again.
  const ek = () => (Game.journeyKinds().find(k => k.id === 'explore') || { plans: [] }).plans;
  const pois = Game.ensureLandmarks ? Game.ensureLandmarks() : [];
  // A one-time find (a cache or a wreck) if there is one: it can be worked
  // for real; otherwise the nearest spot.
  const near = (q) => Math.abs(q.x - home.x) + Math.abs(q.y - home.y);
  const lm = pois.filter(q => q.kind === 'cache' || q.kind === 'wreck').sort((a, b) => near(a) - near(b))[0] || pois.slice().sort((a, b) => near(a) - near(b))[0];
  ok('a landmark exists to test (seed ' + seed + ')', !!lm);
  if (lm) {
    for (const p of pois) { p.known = false; p.done = false; }
    ok('an unfound spot is never offered', !ek().some(p => p.target.landmark));
    // Find it the real way: walk there (arriving is what makes it known)
    // and come home.
    await goTo(lm);
    ok('arriving at the spot makes it found', lm.known && Game.map.px === lm.x && Game.map.py === lm.y, JSON.stringify(lm) + ' at ' + Game.map.px + ',' + Game.map.py);
    await goTo(home);
    const e1 = ek();
    ok('a found, unworked spot is offered first, by what it is', e1[0] && e1[0].target.x === lm.x && e1[0].target.y === lm.y && e1[0].target.landmark === lm.kind && !!e1[0].target.spot, JSON.stringify(e1.map(p => p.target)));
    if (lm.kind === 'cache' || lm.kind === 'wreck') {
      await goTo(lm);
      const choice = (Game.landmarkHereActions() || []).find(c => c.ok !== false);
      ok('standing at the find, it can be worked', Game.map.px === lm.x && Game.map.py === lm.y && !!choice, JSON.stringify(Game.landmarkHereActions()));
      if (choice) await quietLog(() => Game.landmarkAct(choice.poi, choice.id));
      const sv = Game.placeGains(lm.x, lm.y).filter(a => a.act === 'salvage');
      ok('the find is filed as taken: what came in, and nothing left', sv.length === 1 && sv[0].spent && !sv[0].empty && Object.keys(sv[0].items).length > 0, JSON.stringify(sv));
      const yl = Game.placeYield(lm.x, lm.y);
      // Design (placeLore, browser check 2026-12-15): a taken find is said
      // as taken, never as a place that still gives ("Fair salvage").
      ok('a taken find is not said to still give', yl.acts.salvage && yl.acts.salvage.spent && yl.acts.salvage.level === 0 && !(yl.best && yl.best.level > 0 && yl.best.act === 'salvage') && /Nothing left to take/.test(yl.lines.join(' ')), JSON.stringify(yl));
      await goTo(home);
    } else lm.done = true;
    ok('a worked spot is not offered again', !ek().some(p => p.target.landmark));
  }

  // 9. A kill is a carcass whose calories are hidden until it is cleaned;
  // the hunt is filed by what the hunter can see: its weight.
  {
    await goTo(F);
    settle();
    let carcass = null, tries = 0;
    for (; tries < 60 && !carcass; tries++) {
      s.mx = 4; s.my = 4;
      s.animal = { id: 'cottontail_rabbit', mx: 5, my: 4, aware: 0, stamina: 0, pstate: 'graze', edgeTurns: 0 };
      await quietLog(() => Game.huntAnimal());
      carcass = s.inventory.find(i => i && i.foodState === 'carcass');
    }
    s.animal = null;
    const h = Game.placeGains(F.x, F.y).filter(a => a.act === 'hunt' && a.day === s.day);
    ok('a real kill is filed as a hunt by carcass weight, not kcal', !!carcass && h.length === 1 && !h[0].empty && h[0].kcal === 0 && h[0].kg === carcass.kg && h[0].tries === tries, JSON.stringify({ carcass: carcass && carcass.kg, h, tries }));
    const yh = Game.placeYield(F.x, F.y).acts.hunt;
    ok('the hunt is said in kilos', !!yh && yh.level > 0 && /kg/.test(yh.why) && /kg/.test(yh.short), JSON.stringify(yh));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
