'use strict';
// Whoever runs a kind of work (a task lead) does one day of it a day, as
// anyone asked does (w5 2026-12-24): nothing at Haven while they are out on a
// trip, daylight work by day, one day's hunt a day, and their day is that work, so
// no foraging trip is walked on top of it. Before, a lead was paid every part
// wherever they were: up to four hunts a day.
// Prepared scene (labelled): a new run, day 10, one healthy resident who runs
// the work named; the parts are resolved by the game's own turn.
// Failing control: with every part counted as due, the lead hunts four times.
const K = require('./godpath/lib'), T = K.reporter('lead day');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const v0 = G.state.village; G.state.scholar.day = 10; G.dayPart = 0;
  Object.assign(v0, { assignments: {}, taskLeads: {}, away: {}, workedToday: {}, leadWork: {}, foodDays: {}, gardenKeeper: null });
  const R = v0.roster.find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  (v0.trust = v0.trust || {})[R] = 60; (v0.health = v0.health || {})[R] = 100;
  const keep = structuredClone({ state: G.state, map: G.map });
  const reset = (task) => { const c = structuredClone(keep); G.state = c.state; G.map = c.map; G.dayPart = 0; G.state.village.taskLeads = { [task]: R }; };
  const worked = (task, out, moot) => {
    reset(task); const got = [], one = G.resolveOneAssignment;
    G.resolveOneAssignment = function (vid, a) { if (vid === R && a.task === task) got.push(this.dayPart); };
    try { for (const p of [0, 1, 2, 3]) { G.dayPart = p; if (out && out.includes(p)) G.state.village.away[R] = { nx: 0, ny: 0, purpose: 'forage', sinceDay: 10, sincePart: p, duration: 1 }; else delete G.state.village.away[R]; G._mootSitting = moot && moot.includes(p) ? { day: 10 } : null; G.resolveAssignments(); G._mootSitting = null; } } finally { G.resolveOneAssignment = one; }
    return got;
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // An asked hunt is a day's hunt of their own, a part at a time (w5
  // 2026-12-25); the racks keep the once-a-day shape.
  const paid = () => { const n = G.noteFoodWork, k = []; G.noteFoodWork = function (id, role) { if (id === R && role === 'hunt') k.push(this.dayPart); return n.apply(this, arguments); }; reset('hunt'); try { for (const p of [0, 1, 2, 3]) { G.dayPart = p; G.resolveAssignments(); } } finally { G.noteFoodWork = n; } return k; };
  const hunt = paid(), racks = worked('cook');
  T.ok('one day\'s hunt a day, by daylight', same(hunt, [0, 1, 2]), JSON.stringify(hunt));
  T.ok('the racks once a day', same(racks, [2]), JSON.stringify(racks));
  T.ok('wood by daylight, each part', same(worked('wood'), [0, 1, 2]), JSON.stringify(worked('wood')));
  T.ok('a patrol still walks the night', worked('patrol').includes(3), JSON.stringify(worked('patrol')));
  T.ok('nothing at Haven while they are out', same(worked('wood', [1, 2]), [0]) && !worked('patrol', [1]).includes(1), JSON.stringify(worked('wood', [1, 2])));
  // A moot holds whoever is home (betrayal.js): at the fire, not at work.
  T.ok('a moot at nightfall: the racks after it, once', same(worked('cook', null, [2]), [3]), JSON.stringify(worked('cook', null, [2])));
  T.ok('a moot in the daylight costs that part\'s wood and no more', same(worked('wood', null, [1]), [0, 2]), JSON.stringify(worked('wood', null, [1])));
  T.ok('racks done before the moot are not done again after it', same(worked('cook', null, [3]), [2]), JSON.stringify(worked('cook', null, [3])));
  reset('cook'); G.state.village.workedToday[R] = { day: 10, task: 'cook' };
  { let n = 0; const one = G.resolveOneAssignment; G.resolveOneAssignment = () => { n++; }; G.dayPart = 2; G.resolveAssignments(); G.resolveOneAssignment = one; T.ok('racks they worked themselves are the day\'s racks', n === 0, String(n)); }
  const due = G.standingAskDue; G.standingAskDue = () => true; const old = worked('cook'); G.standingAskDue = due;
  T.ok('failing control: with every part due, the racks four times a day', old.length === 4, JSON.stringify(old));
  reset('wood'); const day = G.assignFeedCand(R);
  T.ok('running the work is their day, as if asked', !!day && day.kind === 'ASSIGN' && day.assignTask === 'wood', JSON.stringify(day));
  // The night's hunt is told by the trail it adds to and the day's record: one
  // night seldom ends in a kill, so the food brought home can't tell. The same
  // night with no hunt behind them is the control.
  const night = (own) => {
    reset('hunt'); const vg = G.state.village; vg.huntStalk = {}; if (own) vg.workedToday[R] = { day: 10, task: own }; G.dayPart = 3;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') t.wildlife = { cottontail_rabbit: 5 }; }
    const b = G.foodBroughtToday(R); G.resolveAssignments();
    return { food: G.foodBroughtToday(R) - b, trip: !!(vg.dutyTrip || {})[R], trail: G.huntTrail(R, 'cottontail_rabbit') };
  };
  { const after = night('hunt'), fresh = night(null);
    T.ok('home at night from a hunt of their own: no second hunt, nothing more is paid', after.food === 0 && !after.trip && after.trail === 0, JSON.stringify(after));
    T.ok('control: the same night with no hunt behind them is hunted', fresh.trip && (fresh.trail > 0 || fresh.food > 0), JSON.stringify(fresh));
    for (const k of ['forage', 'fish', 'garden']) { const r = night(k); T.ok('nor after a day of their own at other food work: ' + k, !r.trip && r.food === 0 && r.trail === 0, JSON.stringify(r)); } }
  reset('fish'); T.ok('and the day is remembered as that work, not as one of their own', G.foodDayKind(R) === 'fish', String(G.foodDayKind(R)));
  reset('hunt'); { const vg = G.state.village; vg.taskLeads = {}; vg.challenge = { cid: R, task: 'hunt' }; const r = G.yieldChallenge(R);
    T.ok('yielding makes them the lead, and does not promise work every part', G.state.village.taskLeads.hunt === R && /every day/.test(r.result) && !/every part/.test(r.result), JSON.stringify(r)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
