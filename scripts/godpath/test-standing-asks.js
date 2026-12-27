'use strict';
// Standing asks (lead 2026-12-18: "an ask stands until the player changes
// it, the person refuses, or they can't"; Steve 2026-12-17: "We want the
// player making decisions, not just grinding out resources constantly").
// An ask is the person's work each day: the brain binds them to it, so it
// is worked each part (the racks: once a day, at the turn into
// night; a hunt was too until 2026-12-25, when an asked hunt became a day's
// hunt of their own, a part at a time: test-asked-hunt.js); on a day they did the task as their own objective that is the
// day's work (v.workedToday, agreed with w9). It ends by the player's word, by the person's trust
// falling under the task's gate, or by their being unable.
// Prepared scene (labelled): a new run, the bearer at Haven, one resident
// with trust 60 under test, the part turns driven through resolveAssignments
// and once through the real clock.
const K = require('./lib'), T = K.reporter('standing asks');
(async () => {
  const G = await K.load({ seed: 20261218 });
  let R = null;
  const calls = [];
  const resolve0 = G.resolveOneAssignment;
  // Top-level resolutions only: the resolver may redirect the day's work to
  // another task by calling itself (prodThrottle, a full cistern).
  let depth = 0;
  G.resolveOneAssignment = function (vid, a) {
    if (vid === R && depth === 0) calls.push({ day: G.state.scholar.day, part: G.dayPart, task: a.task, same: a === (G.state.village.assignments || {})[vid] });
    depth++;
    try { return resolve0.apply(this, arguments); } finally { depth--; }
  };
  const fresh = () => {
    K.newRun(G);
    const s = G.state.scholar, v = G.state.village;
    s.day = 10; s.health = 100; s.kcal = 2400;
    G.state.activeContest = null; G.pendingEncounter = false; G.pendingMonsterId = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    v.assignments = {}; v.taskLeads = {}; v.away = {}; v.workedToday = {};
    R = (v.roster || []).find(id => id !== G.villagerId && (v.health || {})[id] !== 0 && G.getPerson(id) && !G.getPerson(id).dead);
    (v.trust = v.trust || {})[R] = 60;
    (v.health = v.health || {})[R] = 100;
    calls.length = 0;
  };
  // One day's three part turns, the way advancePart runs them.
  const day = () => { for (const p of [0, 1, 2]) { G.dayPart = p; G.resolveAssignments(); } G.state.scholar.day++; G.dayPart = 0; };

  fresh();
  const r = G.assignTask(R, 'water', { via: 'in-person' });
  T.ok('prepared: the ask is taken and stands', r && r.ok && G.state.village.assignments[R] && G.state.village.assignments[R].standing === true, JSON.stringify(r));
  day(); day(); day();
  T.ok('three days: worked each part, once a part (nine)', calls.length === 9 && [0, 1, 2].every(p => calls.filter(c => c.part === p).length === 3) && new Set(calls.map(c => c.day)).size === 3, JSON.stringify(calls));
  T.ok('and it still stands', (G.state.village.assignments[R] || {}).task === 'water');
  T.ok('the resolver gets a copy: a redirect cannot rewrite the ask', calls.every(c => !c.same));

  // A day at the creek is a carry a part, until the cistern is full (the
  // per-part asks' rate; once-a-day work left Haven dry: in the 16-seed
  // panel capable's bearer went under 15% water on 39% of days against 16%).
  {
    const v = G.state.village, vw = v.water = v.water || { clean: 0, dirty: 0 };
    vw.clean = 0; vw.dirty = 0;
    const cap = G.waterCapL(), carry = G.waterCarryL(R, 1);
    v.assignments[R].lastDay = null;
    // PREPARED (w12 2026-12-26): a day at the creek needs a creek within a
    // day's walk that they know; this seed's nearest is three rings out (a
    // long walk, test-water-far.js). A Haven beside a creek, told at the hearth.
    G.map.tiles[v.py ?? 4][(v.px ?? 4) + 1].type = 'creek'; K.hallKnowsWater(G, R);
    calls.length = 0;
    day();
    const got = vw.clean + vw.dirty;
    T.ok('a standing water day brings a carry for each part, up to the cistern', calls.length === 3 && got > carry && got <= cap && got >= Math.min(cap, 2 * carry), `carry ${carry} cap ${cap} got ${got}`);
  }

  // Their own work counts once (w9: the stamp at commitment). A part spent
  // out on their own run is that part's work; back home, the ask goes on.
  calls.length = 0;
  {
    const v = G.state.village;
    v.workedToday[R] = { day: G.state.scholar.day, task: 'water' };
    v.away[R] = { nx: 0, ny: 0, purpose: 'water', sinceDay: G.state.scholar.day, sincePart: 0, duration: 2 };
    for (const p of [0, 1]) { G.dayPart = p; G.resolveAssignments(); }
    delete v.away[R];
    G.dayPart = 2; G.resolveAssignments(); G.state.scholar.day++; G.dayPart = 0;
  }
  T.ok('a day with their own water run: the parts out are the run, the part at home is the ask', calls.length === 1 && calls[0].part === 2, JSON.stringify(calls));
  calls.length = 0;
  G.state.village.workedToday[R] = { day: G.state.scholar.day, task: 'forage' };
  day();
  T.ok('a day their trip was something else: the ask is worked each part', calls.length === 3, JSON.stringify(calls));

  // The racks keep their once-a-day shape.
  {
    const keep = G.state.village.assignments[R];
    G.state.village.assignments[R] = { task: 'cook', standing: true, via: 'in-person' };
    calls.length = 0;
    day(); day();
    T.ok('a standing cook: the racks once a day, at the turn into night', calls.length === 2 && calls.every(c => c.part === 2 && c.task === 'cook'), JSON.stringify(calls));
    calls.length = 0;
    G.state.village.workedToday[R] = { day: G.state.scholar.day, task: 'cook' };
    day();
    T.ok('a day they cooked as their own errand: the racks are not worked twice', calls.length === 0 && G.state.village.assignments[R].lastDay === G.state.scholar.day - 1, JSON.stringify(calls));
    G.state.village.assignments[R] = keep;
  }

  // Asking again for the same work is not a new ask.
  let obeyed = 0; const ob0 = G.checkObedience;
  G.checkObedience = function () { obeyed++; return ob0.apply(this, arguments); };
  const again = G.assignTask(R, 'water', { via: 'in-person' });
  G.checkObedience = ob0;
  T.ok('asking again: "already on it", no second obedience check', again && again.standing && obeyed === 0);

  // Through the real clock: the part turn into night works it.
  calls.length = 0;
  const s = G.state.scholar, P = G.TIME.TICKS_PER_PART;
  G.dayPart = 2; s.dayTicks = 3 * P - 2;
  G.tickAction(3);
  T.ok('wired: advancePart\'s turn into night works the ask', calls.length === 1 && calls[0].task === 'water', JSON.stringify(calls));

  // The player changes it.
  G.assignTask(R, 'rest', { via: 'in-person' });
  T.ok('"You should rest." ends it', !G.state.village.assignments[R]);

  // The person refuses: their trust falls under the task's gate.
  fresh();
  G.assignTask(R, 'water', { via: 'in-person' });
  G.state.village.trust[R] = 12;
  day();
  T.ok('trust fallen under 20: they stop, and nothing is worked', !G.state.village.assignments[R] && calls.length === 0, JSON.stringify(calls));

  // They can't: too hurt for outdoor work.
  fresh();
  G.assignTask(R, 'forage', { via: 'in-person' });
  G.state.village.health[R] = 30;
  day();
  T.ok('under 40 HP on outdoor work: the ask ends, they rest', !G.state.village.assignments[R] && calls.length === 0);

  // Out on a trip of their own: the ask waits.
  fresh();
  G.assignTask(R, 'water', { via: 'in-person' });
  G.state.village.away[R] = { nx: 0, ny: 0, purpose: 'explore', sinceDay: G.state.scholar.day, sincePart: 0, duration: 4 };
  day();
  T.ok('away on their own trip: nothing worked, the ask still stands', calls.length === 0 && (G.state.village.assignments[R] || {}).task === 'water');

  // A garden ask is the garden's keeping (w9).
  fresh();
  const g = G.assignTask(R, 'garden', { via: 'in-person' });
  T.ok('asked to garden: they keep the garden, no second garden order', g && g.keeper && G.state.village.gardenKeeper === R && !G.state.village.assignments[R]);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
