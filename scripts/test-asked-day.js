'use strict';
// One day of work for one day asked (the lead 2026-12-24): what is asked is
// what they do, and a trip is walked only in the parts left over. Before, a
// fisher took a whole day's catch every part and then walked a full gathering
// trip; asks for wood, stone and deadfall did one part and then foraged.
// Prepared scene (labelled): a new run, day 10, one healthy resident, one
// water with fish set beside Haven; every case starts from the same copy.
// Failing controls: the old catch every part, and the old foraging errand for
// every ask, must break the checks that name them.
const K = require('./godpath/lib'), T = K.reporter('asked day');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  const v0 = G.state.village; G.state.scholar.day = 10; G.dayPart = 0;
  v0.assignments = {}; v0.taskLeads = {}; v0.away = {}; v0.workedToday = {}; v0.pantry = [];
  const R = v0.roster.find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  (v0.trust = v0.trust || {})[R] = 60; (v0.health = v0.health || {})[R] = 100;
  const FISH = G.regionFish()[0];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && /creek|pond|wetland/.test(t.type)) t.wildlife = {}; }
  const W = { x: (v0.px != null ? v0.px : 4) + 1, y: v0.py != null ? v0.py : 4 };
  const water = () => G.tileAt(W.x, W.y);
  water().type = 'creek'; water().wildlife = { [FISH]: 40 };
  const keep = structuredClone({ state: G.state, map: G.map });
  const reset = () => { const c = structuredClone(keep); G.state = c.state; G.map = c.map; G.dayPart = 0; };
  const brought = () => G.foodBroughtToday(R);
  const rnd = Math.random;
  const withRoll = (r, f) => { Math.random = () => r; try { return f(); } finally { Math.random = rnd; } };
  const work = (task, parts, roll) => withRoll(roll == null ? 0.5 : roll, () => parts.map(p => { G.dayPart = p; const b = brought(); G.resolveOneAssignment(R, { task }); return Math.round(brought() - b); }));
  const sum = a => a.reduce((x, y) => x + y, 0);
  const left = () => (water().wildlife || {})[FISH] || 0;
  const one = (G.data.animals.find(a => a.id === FISH) || {}).calories;

  T.section('fishing');
  const look = () => {
    const o = {};
    reset(); o.day = work('fish', [0, 1, 2, 3]); o.fish = 40 - left();
    reset(); o.own = withRoll(0.5, () => { G.state.village.away[R] = { nx: W.x, ny: W.y, purpose: 'forage', role: 'fish', sinceDay: 10, sincePart: 0, duration: 3 }; G.dayPart = 3; const b = brought(); G.npcNodeTravel(); return Math.round(brought() - b); });
    reset(); o.low = sum(work('fish', [0, 1, 2], 0.05)); reset(); o.high = sum(work('fish', [0, 1, 2], 0.95));
    return o;
  };
  const now = look();
  const sameAsOwn = o => o.own > 0 && Math.abs(sum(o.day) - o.own) <= 3;
  T.ok('a day asked to fish brings what their own fishing trip there brings', sameAsOwn(now), JSON.stringify(now));
  T.ok('every fish off the water is a fish brought home', now.fish > 0 && Math.abs(now.fish * one - sum(now.day)) <= 3, JSON.stringify({ now, one }));
  T.ok('three daylight parts, home by night, nothing drawn', now.day.slice(0, 3).every(k => k > 0) && now.day[3] === 0 && now.low === now.high, JSON.stringify(now));
  const duty0 = G.dutyFood;
  G.dutyFood = function (vid, role) { const g = G.takeGameNear(vid, W.x, W.y, role, 3, Math.random(), 1); return { kcal: g.kcal, kind: 'fish', what: g.what, at: g.at }; };
  const old = look(); G.dutyFood = duty0;
  T.ok('failing control: a day\'s catch every part is not one day', !sameAsOwn(old) && old.day[3] > 0, JSON.stringify(old));

  const depart = (role) => { G.dayPart = 0; G.objDepart(R, { purpose: 'forage', foodRole: role, tx: 0, ty: 0, partsLeft: 3 }); const a = G.state.village.away[R]; G.dayPart = a.duration; withRoll(0.5, () => G.npcNodeTravel()); return a; };
  {
    reset(); const b = brought(); work('fish', [0]); const a = depart('fish');
    // The rest of an asked day begun at dawn is two parts and already home as night falls: it is not
    // shortened into a day trip (objDepart, famine 2027-01-01), which came home at dusk and went out again.
    T.ok('the morning and the trip after it are one day\'s catch', !a.dayTrip && a.duration === 2 && Math.abs(brought() - b - now.own) <= 3 && 40 - left() === now.fish, JSON.stringify({ a, brought: brought() - b, own: now.own, taken: 40 - left() }));
  }

  {
    // The first part empties the water; the day's catch still comes home, and
    // the next morning they are told the water is fished out.
    reset(); water().wildlife = { [FISH]: 1 };
    const said = [], say = G.say; G.say = m => { said.push(String(m)); };
    const d1 = work('fish', [0, 1, 2]), dry = said.some(m => /fished out/.test(m));
    G.state.scholar.day = 11; water().wildlife = {}; const d2 = work('fish', [0]); G.say = say;
    T.ok('fished out in the morning, the catch still comes home; the next day says the water is empty', d1.every(k => k > 0) && !dry && d2[0] === 0 && said.some(m => /fished out/.test(m)), JSON.stringify({ d1, d2, said: said.slice(-2) }));
  }

  T.section('what is asked is what they do');
  const align0 = G.vbrainAlignObjective;
  const errand = (task) => {
    const l = G.vbrainLastLog, c = G.vbrainCommit;
    G.vbrainLastLog = () => ({ override: true }); G.vbrainCommit = () => ({ kind: 'ASSIGN', assignTask: task, dutyTask: task, day: G.state.scholar.day });
    try { return G.vbrainAlignObjective(R, { kind: 'FORAGE', purpose: 'forage', foodRole: 'hunt', state: 'ready', tx: 0, ty: 0 }, G.state.village.px != null ? G.state.village.px : 4, G.state.village.py != null ? G.state.village.py : 4); }
    finally { G.vbrainLastLog = l; G.vbrainCommit = c; }
  };
  const yard = () => ['wood', 'stone', 'deadfall'].map(t => { reset(); const o = errand(t); return { t, purpose: o.purpose, chore: o.chore, indoor: o.indoor }; });
  const stays = l => l.every(o => o.indoor && o.chore === o.t && o.purpose === 'chore');
  T.ok('asked for wood, stone or deadfall, that is the day: no foraging trip', stays(yard()), JSON.stringify(yard()));
  {
    const inside = (chore, part) => { reset(); G.dayPart = part; Object.assign(G.objOf(R), { kind: 'HAVEN_CHORE', purpose: 'chore', chore, indoor: true, state: 'indoor', partsLeft: 3 }); G.npcSetInside(R, chore === 'wood' && part < 3); G.objTick(); return G.npcInside(R); };
    const seen = { wood: inside('wood', 1), night: inside('wood', 3), sweep: inside('sweep', 1) };
    T.ok('at the wood they are out of doors while it is light; at a house chore or by night they are in', seen.wood === false && seen.night === true && seen.sweep === true, JSON.stringify(seen));
  }
  G.vbrainAlignObjective = function (vid, o) { return Object.assign(o, { kind: 'FORAGE', purpose: 'forage', indoor: false }); };
  T.ok('failing control: the old errand sends them all foraging', !stays(yard()));
  G.vbrainAlignObjective = align0;
  {
    // Real errands, through assignTask and the door: an errand picked before
    // the ask is dropped, and a forager's call for company passes them by.
    const other = v0.roster.find(id => id !== G.villagerId && id !== R && G.getPerson(id) && !G.getPerson(id).dead);
    const before = (ask) => { reset(); const v = G.state.village; v.assignments = {}; G.map.px = v.px != null ? v.px : 4; G.map.py = v.py != null ? v.py : 4;
      Object.assign(G.objOf(R), { kind: 'FORAGE', purpose: 'forage', foodRole: 'gather', state: 'ready', indoor: false, tx: 3, ty: 3, partsLeft: 3 });
      if (ask) G.assignTask(R, 'wood', { via: 'in-person' }); const o = G.objOf(R); return { asked: !!v.assignments[R], kind: o.kind, state: o.state }; };
    const free = before(false), asked = before(true);
    T.ok('asked before they set out, they drop the errand they had picked', free.state === 'ready' && asked.asked && asked.state === 'done' && asked.kind === 'idle', JSON.stringify({ free, asked }));
    const company = (ask) => { reset(); const v = G.state.village; v.assignments = ask ? { [R]: { task: 'wood', standing: true } } : {};
      const g = G.npcGoal, s = G.companionScore, m = G.npcMaxDist; G.npcGoal = () => 'belong'; G.companionScore = (a, id) => (id === R ? 5 : 0); G.companionRank0 = G.companionRank; G.companionRank = null; G.npcMaxDist = () => 9;
      const inv = G.npcInviteDecision; G.npcInviteDecision = () => ({ accept: true, chance: 100, reasons: [] });
      G.dayPart = 0; const h = { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 }; G.npcSetNode(R, h.x, h.y);
      try { return G.objAskCompanion(other, { purpose: 'forage', kind: 'FORAGE', tx: h.x + 1, ty: h.y, partsLeft: 3 }, h.x, h.y); }
      finally { G.npcGoal = g; G.companionScore = s; G.companionRank = G.companionRank0; delete G.companionRank0; G.npcMaxDist = m; G.npcInviteDecision = inv; } };
    const c = { free: company(false), asked: company(true) };
    T.ok('a forager calling for company does not take them off it (free, they go)', c.free === R && !c.asked, JSON.stringify(c));
  }
  {
    reset(); const o = errand('fish');
    T.ok('asked to fish, they go to the water to fish, whatever they had picked', o.purpose === 'forage' && o.foodRole === 'fish' && Math.max(Math.abs(o.tx - W.x), Math.abs(o.ty - W.y)) <= 1, JSON.stringify({ role: o.foodRole, x: o.tx, y: o.ty, W }));
    reset(); water().wildlife = {}; const g = errand('fish');
    T.ok('with the water fished out the day is free: they gather', g.purpose === 'forage' && !g.foodRole, JSON.stringify({ role: g.foodRole }));
    const said = []; const say = G.say; G.say = function (m) { said.push(String(m)); }; const k = sum(work('fish', [0])); G.say = say;
    T.ok('and the walk along an empty bank pays nothing and says so', k === 0 && said.some(m => /fished out/.test(m)), JSON.stringify(said));
    reset(); T.ok('asked to forage, they gather, whatever they had picked', errand('forage').foodRole === 'gather');
  }
  {
    reset(); const v = G.state.village, today = G.state.scholar.day;
    const worked = [0, 1, 2, 3].map(p => { G.dayPart = p; return G.standingAskDue({ task: 'wood', lastPart: today * 4 + p - 1 }); });
    T.ok('wood is worked the three daylight parts and not the night', worked.join() === 'true,true,true,false', worked.join());
    G.dayPart = 3; T.ok('a standing patrol still works the night', G.standingAskDue({ task: 'patrol', lastPart: today * 4 + 2 }) === true);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
