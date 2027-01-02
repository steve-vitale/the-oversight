'use strict';
// Asked foraging is paid by cause (w5 2026-12-24). The duty used to draw
// 300-600 kcal a part whatever the ground, worked the night too, and stripped
// two to four patches each part. Someone asked to forage, or running the
// foraging, is now paid as for a trip of their own to the same ground:
// foodStore.js dutyFood, through foodTripHaul, the own trip's own pay.
// Prepared scene (labelled): a new run, day 10, one healthy resident; each
// case starts from the same copied state and map. Parts are driven through
// resolveOneAssignment, own trips through npcNodeTravel's return.
// Failing control: the old draw put back in place of dutyFood must break
// the checks that say the pay has causes and matches the own trip.
const K = require('./godpath/lib'), T = K.reporter('asked foraging');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const v0 = G.state.village, s0 = G.state.scholar;
  s0.day = 10; G.dayPart = 0;
  v0.assignments = {}; v0.taskLeads = {}; v0.away = {}; v0.workedToday = {}; v0.pantry = [];
  const R = v0.roster.find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  (v0.trust = v0.trust || {})[R] = 60; (v0.health = v0.health || {})[R] = 100;
  const keep = structuredClone({ state: G.state, map: G.map });
  const reset = () => { const c = structuredClone(keep); G.state = c.state; G.map = c.map; G.dayPart = 0; };
  const rnd = Math.random;
  const withRoll = (r, f) => { Math.random = () => r; try { return f(); } finally { Math.random = rnd; } };
  const brought = () => G.foodBroughtToday(R);
  const duty0 = G.dutyFood;

  // A day of duty: the part turns given, the kcal each part brought.
  const work = (parts, roll, task) => withRoll(roll == null ? 0.5 : roll, () => parts.map(p => {
    G.dayPart = p; const b = brought();
    G.resolveOneAssignment(R, { task: task || 'forage' });
    return Math.round(brought() - b);
  }));
  const sum = a => a.reduce((x, y) => x + y, 0);
  const ground = () => { const d = (G.state.village.dutyTrip || {})[R]; return d && d.got && d.got.at; };
  // The person's own trip to (x, y), out at dawn and home by night.
  const own = (x, y) => withRoll(0.5, () => {
    G.state.village.away[R] = { nx: x, ny: y, purpose: 'forage', sinceDay: 10, sincePart: 0, duration: 3 };
    G.dayPart = 3; const b = brought();
    G.npcNodeTravel();
    return Math.round(brought() - b);
  });
  const stockSum = () => { let n = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.maxStock > 0) n += t.stock || 0; } return n; };

  // What the scene's checks say, for the game as it is and for the control.
  const look = () => {
    const o = {};
    reset(); const s1 = stockSum(); o.day = work([0, 1, 2, 3]); o.took = s1 - stockSum(); o.at = ground();
    reset(); o.own = o.at ? own(o.at.x, o.at.y) : null;
    reset(); o.low = sum(work([0, 1, 2], 0.3)); reset(); o.high = sum(work([0, 1, 2], 0.9));
    return o;
  };
  const now = look();
  const matches = o => o.own > 0 && Math.abs(sum(o.day) - o.own) <= 3;
  const noDraw = o => o.low > 0 && o.low === o.high;
  T.ok('a day asked brings what their own trip to that ground brings', matches(now), JSON.stringify(now));
  T.ok('no draw in the pay: the same day whatever the dice say', noDraw(now), JSON.stringify(now));
  T.ok('three daylight parts, and home by night', now.day.slice(0, 3).every(k => k > 0) && now.day[3] === 0, JSON.stringify(now.day));
  T.ok('one patch worked in the day', now.took === 1, String(now.took));

  // Failing control: the old draw, every part, night included.
  G.dutyFood = function () { return { kcal: 300 + Math.floor(Math.random() * 301), bare: false, stripped: false, at: null }; };
  const old = look();
  G.dutyFood = duty0;
  T.ok('failing control: the old draw follows the dice and works the night', !noDraw(old) && !matches(old) && old.day[3] > 0, JSON.stringify(old));

  // The causes. Each case changes one thing from the same start.
  const day = (f) => { reset(); if (f) f(); return sum(work([0, 1, 2])); };
  const base = day();
  const bare = day(() => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.maxStock > 0) t.stock = 0; } });
  T.ok('ground picked bare pays less', bare > 0 && bare < base * 0.6, `${bare} against ${base}`);
  const tired = day(() => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.maxStock > 0) t.vigor = 20; } });
  T.ok('tired ground pays less', tired < base, `${tired} against ${base}`);
  const season0 = G.seasonFoodFactor; G.seasonFoodFactor = function () { return 0.5 * season0.apply(this, arguments); };
  const lean = day(); G.seasonFoodFactor = season0;
  T.ok('half the season, half the pay', Math.abs(lean - base / 2) <= 3, `${lean} against ${base}`);
  const hurt = day(() => { G.state.village.health[R] = 50; });
  T.ok('a hurt body brings less', hurt < base, `${hurt} against ${base}`);
  const skill0 = G.occupationFoodSkill; G.occupationFoodSkill = function () { return 1.5 * skill0.apply(this, arguments); };
  const able = day(); G.occupationFoodSkill = skill0;
  T.ok('a hand better at the land brings more', able > base * 1.4, `${able} against ${base}`);

  // Time, and never paid twice.
  reset(); const late = work([2, 3]);
  T.ok('asked at dusk: one part of work, none at night', late[0] > 0 && late[1] === 0, JSON.stringify(late));
  T.ok('one part pays about a third of the day', late[0] < base * 0.5, `${late[0]} against ${base}`);
  reset(); G.state.village.away[R] = { nx: 0, ny: 0, purpose: 'water', sinceDay: 10, sincePart: 0, duration: 3 };
  T.ok('out on a trip of their own: that is the part\'s work', sum(work([0])) === 0);
  // They work the morning, then walk out on a trip of their own: the rest of
  // that day, not a second full one.
  const tripLeft = (asked) => { reset(); if (asked) work([0]); G.dayPart = 0;
    const o = { purpose: 'forage', foodRole: 'gather', tx: 3, ty: 3, partsLeft: 3 };
    G.objDepart(R, o); return o.partsLeft + (G.state.village.away[R] && G.state.village.away[R].dayTrip ? 1 : 0); };
  // (A day trip's last part out is dusk, objDepart dayTrip: the parts it works are partsLeft + 1.)
  const free = tripLeft(false), after = tripLeft(true);
  T.ok('a trip begun after a morning\'s duty is the rest of that day', free === 3 && after === 2 && G.state.village.dutyTrip[R].left === 0, `${free} then ${after}`);
  // The morning and the trip after it are one day: together they bring what a
  // day at the work brings, and wear one patch.
  const split = (task, role, taken) => {
    reset(); const s1 = taken();
    const b = brought(); const morning = work([0], 0.5, task)[0];
    G.dayPart = 0; G.objDepart(R, { purpose: 'forage', foodRole: role, tx: 0, ty: 0, partsLeft: 3 });
    const aw = G.state.village.away[R], where = { x: aw.nx, y: aw.ny }, g = G.state.village.dutyTrip[R].ground;
    G.dayPart = 2; withRoll(0.5, () => G.npcNodeTravel());
    return { morning, all: Math.round(brought() - b), took: s1 - taken(), same: !!g && where.x === g.x && where.y === g.y };
  };
  {
    const o = split('forage', 'gather', stockSum);
    T.ok('a morning\'s foraging and the trip after it are one day\'s pay', o.morning > 0 && Math.abs(o.all - base) <= 3, JSON.stringify({ o, base }));
    T.ok('on one patch of ground', o.took === 1 && o.same, JSON.stringify(o));
  }
  reset(); G.state.village.workedToday[R] = { day: 10, task: 'forage' };
  T.ok('home at night from their own foraging: nothing more is paid', sum(work([3])) === 0);
  reset(); work([0]); const g1 = G.state.village.dutyTrip[R].day; G.state.scholar.day = 11; work([0]);
  T.ok('a new day sets out again', g1 === 10 && G.state.village.dutyTrip[R].day === 11 && G.state.village.dutyTrip[R].left === 2);

  // An asked forager who walks out goes as far as on a trip of their own
  // (foodReach); the old two-tile cap sent them back to bare ground.
  {
    reset();
    const save = { l: G.vbrainLastLog, c: G.vbrainCommit, r: G.foodReach, p: G.vbrainSpatialTarget };
    let asked = null;
    G.vbrainLastLog = () => ({ override: true });
    G.vbrainCommit = () => ({ kind: 'ASSIGN', assignTask: 'forage', dutyTask: 'forage', day: G.state.scholar.day });
    G.foodReach = () => 4;
    G.vbrainSpatialTarget = function (id, purpose, hx, hy, reach) { asked = { purpose, reach }; return save.p.apply(this, arguments); };
    const o = G.vbrainAlignObjective(R, { kind: 'REST', state: 'ready', tx: 4, ty: 4 }, 4, 4);
    G.vbrainLastLog = save.l; G.vbrainCommit = save.c; G.foodReach = save.r; G.vbrainSpatialTarget = save.p;
    T.ok('an asked trip reaches as far as their own', o.purpose === 'forage' && asked && asked.purpose === 'forage' && asked.reach === 4, JSON.stringify({ asked, purpose: o.purpose }));
  }

  // A split commons deal: asked crews keep off the neighbour's ground.
  reset(); work([0]); const a0 = ground();
  reset();
  G.state.otherVillages = [{ id: 'nb', name: 'Neighbours', x: a0.x, y: a0.y, commons: { deal: 'split' } }];
  const pick0 = G.vbrainSpatialTarget; G.vbrainSpatialTarget = () => ({ tx: a0.x, ty: a0.y });
  work([0]); G.vbrainSpatialTarget = pick0;
  const a1 = ground();
  T.ok('a split commons deal keeps an asked crew off their ground', !a1 || Math.abs(a1.x - a0.x) + Math.abs(a1.y - a0.y) > 3, JSON.stringify({ a0, a1 }));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
