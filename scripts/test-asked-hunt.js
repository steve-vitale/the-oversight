'use strict';
// Someone asked to hunt goes out as on a hunt of their own (w5 2026-12-25;
// the lead: "An asked hunt works like the person's own hunt, so one figure is
// true for both"). Before, whoever walked out on the day was sent on the trip
// back to a beast's ground, which brings no food, and the day's asked hunt
// was then marked done: on seed 89618, 18 of 24 asked days.
// Prepared scene (labelled): a new run, day 10, small game on every ground,
// healthy residents; the day is turned by the game itself (endDayPart), and
// the parts of a duty by resolveOneAssignment.
// Failing control: with the old errand put back, the asked hunter's real day
// brings nothing though the game is there.
const K = require('./godpath/lib'), T = K.reporter('asked hunt');
(async () => {
  const G = await K.load({ seed: 20261225 });
  K.newRun(G);
  const v0 = G.state.village; G.state.scholar.day = 10; G.dayPart = 0;
  Object.assign(v0, { assignments: {}, taskLeads: {}, away: {}, workedToday: {}, foodBrought: {}, foodDays: {}, foodWork: {}, dutyTrip: {}, gardenKeeper: null });
  v0.trust = v0.trust || {}; v0.health = v0.health || {}; v0.npcAbilities = v0.npcAbilities || {};
  const R = v0.roster.filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead), [A, B] = R;
  for (const id of R) { v0.trust[id] = 80; v0.health[id] = 100; v0.npcAbilities[id] = []; }
  const hx = v0.px != null ? v0.px : 4, hy = v0.py != null ? v0.py : 4;
  G.map.px = hx; G.map.py = hy;
  // Everybody is most of the way to a kill already (a hunt is worked towards,
  // godpath/test-hunt-rate.js), so a day here is one that brings something.
  v0.huntStalk = {}; for (const id of R) v0.huntStalk[id] = { cottontail_rabbit: { n: 0.6, day: 10 } };
  const RABBIT = 'cottontail_rabbit';
  const stock = (id, n) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') t.wildlife = id ? { [id]: n } : {}; } };
  stock(RABBIT, 40);
  const keep = structuredClone({ state: G.state, map: G.map });
  const people = JSON.stringify(R.map(id => G.getPerson(id)));
  const reset = () => { const c = structuredClone(keep); G.state = c.state; G.map = c.map; G.dayPart = 0; JSON.parse(people).forEach((p, i) => Object.assign(G.getPerson(R[i]), p)); };
  const ask = (id, task) => { G.state.village.assignments[id] = { task: task || 'hunt', assignedDay: 9, assignedPart: 0, standing: true }; };

  // Where one person went over a real day, dawn to dawn, and the meat they came
  // home from those trips with.
  const realDay = (id) => {
    const got = { trip: 0, out: [] }, nw = G.noteFoodWork, od = G.objDepart, tr = G.npcNodeTravel; let home = false;
    G.npcNodeTravel = function () { home = true; try { return tr.apply(this, arguments); } finally { home = false; } };
    G.noteFoodWork = function (who, role, k) { if (home && who === id && role === 'hunt') got.trip += k; return nw.apply(this, arguments); };
    G.objDepart = function (who, o) { const r = od.apply(this, arguments); const aw = (this.state.village.away || {})[who]; if (who === id && aw) got.out.push(aw.purpose + (aw.role ? ':' + aw.role : '')); return r; };
    try { for (let i = 0; i < 4; i++) G.endDayPart(); } finally { G.noteFoodWork = nw; G.objDepart = od; G.npcNodeTravel = tr; }
    return got;
  };

  T.section('a real day');
  // Days until this person walks out on the asked hunt, three at most.
  const until = (id, set, old) => {
    const al = G.vbrainAlignObjective;
    if (old) G.vbrainAlignObjective = function (who, o) { const r = al.apply(this, arguments); if (who === id && r && r.foodRole === 'hunt') { r.kind = 'HUNT'; r.purpose = 'hunt'; r.foodRole = null; } return r; };
    try {
      reset(); set();
      for (let d = 0; d < 3; d++) { const g = realDay(id); if (g.out.some(x => /hunt/.test(x))) return g; }
      return null;
    } finally { G.vbrainAlignObjective = al; }
  };
  const now = until(A, () => ask(A));
  T.ok('an asked hunter who walks out goes for food, and brings meat home', !!now && now.out.includes('forage:hunt') && now.trip > 0, JSON.stringify(now));
  const was = until(A, () => ask(A), true);
  T.ok('failing control: on the old errand the same hunter brings nothing', !!was && was.out.includes('hunt') && was.trip === 0, JSON.stringify(was));

  // Someone who takes the hunt on as a duty (food short, or game seen), by the
  // brain's own choice of the day; nobody asked them.
  const duty0 = G.vbrainCommit, last0 = G.vbrainLastLog, pick0 = G.objPick;
  const onDuty = f => {
    G.vbrainCommit = id => id === B ? { kind: 'DUTY', dutyTask: 'hunt', day: G.state.scholar.day } : duty0.call(G, id);
    G.vbrainLastLog = function (id) { return id === B ? { override: 'duty_top_score' } : last0.apply(this, arguments); };
    try { return f(); } finally { G.vbrainCommit = duty0; G.vbrainLastLog = last0; G.objPick = pick0; }
  };
  const mine0 = onDuty(() => until(B, () => {}));
  T.ok('a hunt taken on as a duty goes for food too, and brings meat home', !!mine0 && mine0.out.includes('forage:hunt') && mine0.trip > 0, JSON.stringify(mine0));
  const said0 = Object.values(G.state.placeGains || {}).flat().filter(a => a.who === B && a.act === 'hunt');
  T.ok('and the fire hears it as a hunt', said0.length > 0 && !said0[0].empty, JSON.stringify(said0));
  const wasDuty = onDuty(() => until(B, () => {}, true));
  T.ok('failing control: on the old errand the duty hunter brings nothing', !!wasDuty && wasDuty.out.includes('hunt') && wasDuty.trip === 0, JSON.stringify(wasDuty));
  // the trip back to a fight stays the errand it was
  { const o = { kind: 'HUNT', purpose: 'hunt', huntMid: 'dustboar', tx: hx + 1, ty: hy, partsLeft: 2 }; reset(); G.objDepart(B, o); T.ok('going back to a beast\'s ground is still its own errand', G.state.village.away[B].purpose === 'hunt' && !G.state.village.away[B].dutyHunt, JSON.stringify(G.state.village.away[B])); }

  T.section('one hunt, asked or their own');
  const rnd = Math.random, mid = f => { Math.random = () => 0.5; try { return f(); } finally { Math.random = rnd; } };
  const duty = (id, parts) => mid(() => parts.map(p => { G.dayPart = p; const b = G.foodBroughtToday(id); G.resolveOneAssignment(id, { task: 'hunt' }); return Math.round(G.foodBroughtToday(id) - b); }));
  const sum = a => a.reduce((x, y) => x + y, 0);
  const own = (id, at) => mid(() => { G.state.village.away[id] = { nx: at.x, ny: at.y, purpose: 'forage', role: 'hunt', sinceDay: 10, sincePart: 0, duration: 3 }; G.dayPart = 3; const b = G.foodBroughtToday(id); G.npcNodeTravel(); return Math.round(G.foodBroughtToday(id) - b); });
  reset(); G.villagerGearUp = () => {}; const day = duty(A, [0, 1, 2, 3]), at = G.state.village.dutyTrip[A].ground;
  reset(); const mine = own(A, at);
  T.ok('a day asked brings what their own hunt on that ground brings', mine > 0 && Math.abs(sum(day) - mine) <= 3, JSON.stringify({ day, mine }));
  T.ok('three daylight parts, and home by night', day.slice(0, 3).every(k => k > 0) && day[3] === 0, JSON.stringify(day));
  reset(); const morning = duty(A, [0])[0];
  G.dayPart = 0; G.objDepart(A, { purpose: 'forage', foodRole: 'hunt', tx: 0, ty: 0, partsLeft: 3 });
  const aw = G.state.village.away[A], same = aw.nx === at.x && aw.ny === at.y, again = !!aw.askedHunt; G.dayPart = 2; const b0 = G.foodBroughtToday(A); mid(() => G.npcNodeTravel());
  T.ok('a morning\'s hunt and the trip after it are one day', Math.abs(morning + G.foodBroughtToday(A) - b0 - sum(day)) <= 3 && same && !again, JSON.stringify({ morning, rest: G.foodBroughtToday(A) - b0, day }));
  // no game on the ground they chose: they pick what grows there, as on a hunt
  // of their own (w15 2026-12-25), and it is told and counted as gathering.
  const said = [], say = G.say, tell = f => { said.length = 0; G.say = t => { said.push(String(t)); }; try { return f(); } finally { G.say = say; } };
  reset(); stock(null); const back = G.noteFoodReturn, fell = []; G.noteFoodReturn = function (id, role, k) { fell.push([role, k > 0]); return back.apply(this, arguments); };
  const bare = tell(() => duty(A, [0, 1, 2])), w = (G.state.village.foodWork || {})[A], at0 = G.state.village.dutyTrip[A].ground; G.noteFoodReturn = back;
  T.ok('no game on the ground: they gather there instead, and say so once', sum(bare) > 0 && said.filter(t => /went out to hunt and found no game, so they picked/.test(t)).length === 1 && !said.some(t => /brings down|more of the kill/.test(t)), JSON.stringify(said));
  T.ok('it counts as a hunt that brought nothing, and as food gathered', JSON.stringify(fell) === '[["hunt",false],["gather",true]]', JSON.stringify([fell, w]));
  reset(); stock(null); const alone = own(A, at0); T.ok('the same as their own empty hunt brings', alone > 0 && Math.abs(sum(bare) - alone) <= 3, JSON.stringify({ bare, alone }));
  reset(); tell(() => duty(A, [0, 1, 2])); T.ok('failing control: with game there, nothing is told as picked', said.some(t => /brings down/.test(t)) && !said.some(t => /picked/.test(t)), JSON.stringify(said));

  T.section('gifts in the field');
  const withGift = (g, parts) => { reset(); G.state.village.npcAbilities[A] = g ? [g] : []; const real = G.npcHasAbility; G.npcHasAbility = (id, x) => id === A && x === g; try { return mid(() => G.takeGameNear(A, at.x, at.y, 'hunt', parts || 3, 0.5, 1)); } finally { G.npcHasAbility = real; } };
  const none = withGift(null), dress = withGift('field_dressing'), long = withGift(null, 8), sense = withGift('game_sense', 8), track = withGift('tracker', 8);
  T.ok('Game Sense and Tracker find more game', sense.takes > long.takes && track.takes > long.takes, JSON.stringify([long.takes, sense.takes, track.takes]));
  T.ok('Field Dressing keeps more of each carcass', dress.takes === none.takes && Math.abs(dress.kcal / none.kcal - 1.3) < 0.02, JSON.stringify([none.kcal, dress.kcal]));

  T.section('what it can cost them, said before you ask');
  const card = id => ((G.havenPersonActs(id).find(x => x.id === 'ask') || {}).opts || []).find(o => o.id === 'hunt') || {};
  const pool0 = G.regionAnimalPool, hand0 = G.gameInHand, comp0 = G.villagerCompetence, BOAR = 'wild_boar';
  const scene = (comp, pool) => { reset(); G.regionAnimalPool = () => new Set(pool); G.gameInHand = a => !!a && pool.includes(a.id); G.villagerCompetence = () => comp; };
  const done = () => { G.regionAnimalPool = pool0; G.gameInHand = hand0; G.villagerCompetence = comp0; };
  scene(0.7, [BOAR, RABBIT]); const risky = card(A).sub, hp = +((/up to (\d+) health/.exec(risky) || [])[1] || 0);
  // the day they close with it (a boar takes them days to get near)
  const near = () => { G.state.village.huntStalk[A] = { [BOAR]: { n: 0.95, day: G.state.scholar.day } }; };
  near(); stock(BOAR, 5); ask(A); const h0 = G.state.village.health[A]; const hurtDay = duty(A, [0, 1, 2]); const lost = h0 - G.state.village.health[A]; const wounded = G.foodBroughtToday(A), ended = G.state.village.dutyTrip[A].left;
  T.ok('a hunt that can hurt them says so on the option, and how badly at most', /Could come home hurt/.test(risky) && hp > 0, risky);
  T.ok('and the wound, when it comes, is no worse than was said', lost > 0 && lost <= hp, JSON.stringify({ lost, hp }));
  T.ok('hurt, they come home with all they had taken', wounded > 0 && ended === 0 && hurtDay[0] === wounded && Math.abs(wounded - G.state.village.dutyTrip[A].kcal) <= 3, JSON.stringify({ wounded, ended }));
  reset(); ask(A); const standing = card(A).sub; T.ok('it is still said while they do it each day', /Could come home hurt/.test(standing) && /Doing it each day/.test(standing), standing);
  scene(0.7, [RABBIT]); const safe = card(A).sub || '';
  T.ok('nothing that could hurt them here: nothing is said', !/hurt/.test(safe), safe);
  scene(3, [BOAR]); T.ok('nor to someone too able for it to hurt', !/hurt/.test(card(A).sub || ''), card(A).sub);
  // the same wound out on the trip, once
  scene(0.7, [BOAR]); near(); stock(BOAR, 5); ask(A); G.objDepart(A, { purpose: 'forage', foodRole: 'hunt', tx: at.x, ty: at.y, partsLeft: 3 }); G.dayPart = 3; mid(() => G.npcNodeTravel());
  T.ok('an asked hunt out on the trip can hurt them too', G.state.village.health[A] < 100 && G.foodBroughtToday(A) > 0, String(G.state.village.health[A]));
  done();
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
