#!/usr/bin/env node
'use strict';
// test-dawn-pick.js — a known place picked on the dawn map is planned by the
// offered ways' own planner (the lead, 2026-12-25), through the real runtime
// (journeys.js journeyPlanPick, journeyPlanTo, journeyKinds):
//   1. ground you do not know gives nothing (null): no risk, no yield, no why.
//   2. every offered way, picked by its square, gives the very same plan.
//   3. across every known square and kind, a pick has a plan exactly when the
//      offered ways' planner (journeyPlanTo) makes one, and it is the same.
//   4. what stops it is said: your own square, too far (the day's reach),
//      no way you know of, nothing to gather or hunt there, no fire to visit.
//   Control: a way over known ground does reach the far corner, so only the
//   day's reach stops it (mutant dawn-pick-no-reach plans it by a bare route).
// The play-loop screen side (the touch, the outline, the card) is in
// scripts/screen-truth/w-dawn-pick.js.
const K = require('./godpath/lib');

(async () => {
  const T = K.reporter('test-dawn-pick');
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const tiles = G.map.tiles, N = tiles.length;
  const known = (x, y) => { const t = G.tileAt(x, y); return !!(t && (t.revealed || (G.mapSeen && G.mapSeen(x, y)))); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const from = { x: G.map.px, y: G.map.py };

  // 1. unknown ground
  let fog = null;
  for (let y = 0; y < N && !fog; y++) for (let x = 0; x < tiles[y].length; x++) if (!known(x, y)) { fog = { x, y }; break; }
  T.ok('a square you do not know gives nothing', !!fog && ['forage', 'hunt', 'explore', 'visit'].every(k => G.journeyPlanPick(k, fog.x, fog.y) === null), JSON.stringify(fog));

  // 2. offered ways, picked by their squares
  let offered = 0, match = 0;
  for (const k of G.journeyKinds()) {
    if (!['forage', 'hunt', 'explore', 'visit'].includes(k.id)) continue;
    for (const pl of k.plans) {
      if (!pl.path.length || !known(pl.target.x, pl.target.y)) continue;
      offered++;
      const pk = G.journeyPlanPick(k.id, pl.target.x, pl.target.y);
      if (pk && pk.plan && same(pk.plan.path, pl.path) && pk.plan.legs === pl.legs && pk.plan.backBy === pl.backBy && same(pk.plan.crossings || [], pl.crossings || [])) match++;
    }
  }
  T.ok('every offered way on known ground, picked by its square, is the same plan', offered >= 2 && match === offered, `${match}/${offered}`);

  // 3. PREPARED: all of the map known, so far and odd squares can be picked.
  const hid = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < tiles[y].length; x++) { const t = tiles[y][x]; if (!t.revealed) { hid.push(t); t.revealed = true; } }
  let n = 0, agree = 0; const bad = [];
  for (const kind of ['forage', 'hunt', 'explore']) for (let y = 0; y < N; y++) for (let x = 0; x < tiles[y].length; x++) {
    if (x === from.x && y === from.y) continue;
    const pk = G.journeyPlanPick(kind, x, y);
    if (!pk || !pk.plan) continue;
    n++;
    const pt = G.journeyPlanTo(kind, pk.plan.target);
    if (pt && same(pt.path, pk.plan.path) && pt.legs === pk.plan.legs) agree++; else if (bad.length < 3) bad.push([kind, x, y]);
  }
  T.ok('every pick with a plan is the plan the offered ways\' planner makes', n > 10 && agree === n, `${agree}/${n} ${JSON.stringify(bad)}`);
  let refused = 0, wrong = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < tiles[y].length; x++) {
    if (x === from.x && y === from.y) continue;
    const pk = G.journeyPlanPick('explore', x, y);
    if (pk && pk.why) { refused++; if (G.journeyPlanTo('explore', { x, y })) wrong++; }
  }
  T.ok('and a pick is refused only where that planner makes no plan', refused >= 1 && wrong === 0, `${wrong} of ${refused}`);

  // 4. what stops it, in words
  T.ok('your own square: you are standing there', /standing there/.test((G.journeyPlanPick('explore', from.x, from.y) || {}).why || ''));
  const far = [[0, 0], [N - 1, 0], [0, N - 1], [N - 1, N - 1]].map(([x, y]) => ({ x, y, d: Math.abs(x - from.x) + Math.abs(y - from.y) })).sort((a, b) => b.d - a.d)[0];
  const fp = G.journeyPlanPick('explore', far.x, far.y);
  T.ok('a square past a day\'s reach: too far, in legs', far.d > 6 && fp && !fp.plan && /^Too far for a day out: \d+ legs, and a day reaches 6\.$/.test(fp.why || ''), JSON.stringify({ far, fp }));
  const bare = (() => { let x = from.x, y = from.y; const steps = []; while (x !== far.x) { x += Math.sign(far.x - x); steps.push({ x, y }); } while (y !== far.y) { y += Math.sign(far.y - y); steps.push({ x, y }); } return steps; })();
  T.ok('control: a way over known ground does go there, so only the reach stops it', bare.length === far.d && bare.every(s => known(s.x, s.y)));
  // A known square cut off by fog: no way you know of.
  for (const t of hid) t.revealed = false;
  const isle = (() => { for (let y = 0; y < N; y++) for (let x = 0; x < tiles[y].length; x++) { const d = Math.abs(x - from.x) + Math.abs(y - from.y); if (d >= 3 && d <= 6 && !known(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !known(x + dx, y + dy))) return { x, y }; } return null; })();
  if (isle) {
    const t = G.tileAt(isle.x, isle.y); t.revealed = true;
    const ip = G.journeyPlanPick('explore', isle.x, isle.y);
    T.ok('a known square with no known way to it: no way you know of', ip && !ip.plan && ip.why === 'No way you know of goes there.', JSON.stringify(ip));
    t.revealed = false;
  } else T.ok('scene: a known square cut off by fog', false);
  // Nothing to gather / hunt: a known square of a type with neither.
  const near = (() => { for (let y = 0; y < N; y++) for (let x = 0; x < tiles[y].length; x++) { const d = Math.abs(x - from.x) + Math.abs(y - from.y); if (d >= 1 && d <= 2 && known(x, y) && !(G.isSafeTile && G.isSafeTile(x, y))) return { x, y }; } return null; })();
  const nt = G.tileAt(near.x, near.y), was = nt.type;
  nt.type = 'street';
  const nf = G.journeyPlanPick('forage', near.x, near.y), nh = G.journeyPlanPick('hunt', near.x, near.y);
  nt.type = was;
  T.ok('nothing grows there: forage says so', nf && !nf.plan && nf.why === 'Nothing grows there to gather.', JSON.stringify(nf));
  T.ok('no game there: hunt says so', nh && !nh.plan && nh.why === 'No game lives on that ground.', JSON.stringify(nh));
  const nv = G.journeyPlanPick('visit', near.x, near.y);
  T.ok('no fire there: visit says so', nv && !nv.plan && nv.why === 'No fire there to visit.', JSON.stringify(nv));
  T.ok('the same square for a day out of exploring has a plan', !!(G.journeyPlanPick('explore', near.x, near.y) || {}).plan);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
