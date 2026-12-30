'use strict';
// The line under a person's name says what they are really doing or did today,
// or whom they are grieving, from the game's own records (w16 2026-12-26).
const K = require('./lib'), T = K.reporter('today line');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const who = (v.roster || []).filter(id => id !== G.villagerId), [a, b, c] = who;
  const line = id => G.personActivityLine(id);
  const WORK = / (feeding the fire|at the repairs|sweeping up|at the cooking|at the garden beds|at the building work|showing somebody how a thing is done)\.$| today\.$/;
  const clear = () => {
    for (const id of who) { const n = G.npcNeeds(id); n.fear = 0; n.hunger = 0; n.social = 0; n.energy = 100; }
    v.grief = 0; v.away = {}; v.objectives = {}; v.workedToday = {}; v.assignments = {}; G.state.corpses = []; s.day = 20;
  };
  // PREPARED records from here on: each is written as the game writes it.
  T.section('1. Work');
  clear();
  T.ok('no work on record: no work is claimed', !WORK.test(line(a)), line(a));
  v.workedToday[a] = { day: 20, task: 'water' };
  T.ok('they hauled water today', /been hauling water today\.$/.test(line(a)), line(a));
  T.ok('nobody else is said to have', !WORK.test(line(b)), line(b));
  v.workedToday[a].day = 19;
  T.ok('yesterday\'s work is not today\'s', !WORK.test(line(a)), line(a));
  v.assignments[a] = { task: 'wood', lastDay: 20 };
  T.ok('a standing ask worked today', /been cutting wood today\.$/.test(line(a)), line(a));
  v.assignments[a].lastDay = 19;
  T.ok('an ask not worked today is not claimed', !WORK.test(line(a)), line(a));
  v.objectives[a] = { kind: 'HAVEN_CHORE', state: 'indoor', chore: 'fire', purpose: 'chore' };
  T.ok('the chore in hand comes first', /feeding the fire\.$/.test(line(a)), line(a));
  v.objectives[a].state = 'done';
  T.ok('a chore that is over is not in hand', !WORK.test(line(a)), line(a));
  v.objectives = {};
  for (const task of ['visit', 'leave', 'seek', 'explore', 'expedition', 'something new']) {
    v.workedToday[a] = { day: 20, task };
    T.ok(`"${task}" is theirs to tell: the line keeps out of it`, !WORK.test(line(a)), line(a));
  }
  v.workedToday[a] = { day: 20, task: 'hunt' }; v.away[a] = { purpose: 'hunt' };
  T.ok('someone still out is not described as if here', G.todayLine(a) === null);
  v.away = {}; G.npcNeeds(a).hunger = 90;
  T.ok('hunger that shows is said before the day\'s work', !WORK.test(line(a)) && /stomach/.test(line(a)), line(a));

  T.section('2. Grief');
  const dead = { kind: 'villager', villagerId: c, name: 'x', dayDied: 18, deathKnown: true, witnesses: [], killerId: null };
  const grieving = id => / quiet\. (.* gone, and the two of them were close|Someone \S+ (was|were) close to is gone)\.$/.test(line(id));
  clear(); v.workedToday[a] = v.workedToday[b] = { day: 20, task: 'fish' };
  G.state.corpses = [dead]; v.bonds = { [G.bondKey(a, c)]: { v: 30, depth: 1 }, [G.bondKey(b, c)]: { v: 10, depth: 0 } }; v.grief = 2;
  const arrived = G.state.systemArrived, known = G.nameKnown;
  G.state.systemArrived = false; G.nameKnown = () => true;
  T.ok('someone close to the dead grieves, by name when the player knows it', grieving(a) && line(a).includes(G.npcName(c) + ' is gone'), line(a));
  G.nameKnown = () => false;
  T.ok('a name the player never learned is not said, nor a description', / Someone \S+ (was|were) close to is gone\.$/.test(line(a)) && !line(a).includes(G.npcName(c)) && !line(a).includes(G.personDescriptor(c)), line(a));
  G.nameKnown = known; G.state.systemArrived = arrived;
  T.ok('someone who was not close works on', /been fishing today\.$/.test(line(b)), line(b));
  dead.deathKnown = false;
  T.ok('a death the player has not heard of is not told by a face', !grieving(a), line(a));
  dead.deathKnown = true; dead.killerId = b;
  T.ok('killed where nobody saw: nobody here knows, and the line does not say', !grieving(a), line(a));
  dead.witnesses = [b];
  T.ok('the killer alone is no witness', !grieving(a), line(a));
  dead.killerId = G.villagerId; dead.witnesses = [G.villagerId];
  T.ok('nor is the player who did it', !grieving(a), line(a));
  dead.witnesses = [G.villagerId, b];
  T.ok('seen by another, it is known', grieving(a), line(a));
  dead.killerId = 'hushwolf'; dead.witnesses = [];
  T.ok('a monster\'s kill is known', grieving(a), line(a));
  dead.dayDied = 12;
  T.ok('past a week they are back at work', !grieving(a) && WORK.test(line(a)), line(a));

  // and the same from a death the game itself records
  clear(); v.grief = 0;
  const body = G.registerDeath({ kind: 'villager', villagerId: c, name: G.displayName(c), cause: 'thirst', killerId: null });
  body.deathKnown = true;
  T.ok('a death registered by the game reaches the line', grieving(a) && !grieving(b), line(a) + ' / ' + line(b));

  T.section('3. Looking changes nothing; every line is backed by a record');
  // Several games, not one: how many people are seen at work in a single
  // twelve days swings from 5 to 52, and depends on the draws of that game.
  const real = Math.random, OWN = ['visit', 'leave', 'seek', 'explore', 'expedition'];
  // 2000 looks (about five games), was 1000 (three): with every village
  // living each day (P1 2026-12-29) the draws moved and the first three
  // games came to 19 of 1453; five to seven come to 3.4 to 4.6%. The share
  // asked (6/308, 1.95%) is unchanged. The larger sample is not stricter:
  // it is truer. It is easier to pass when the real share is above 1.95%,
  // harder when below. One game's share swings from about 1% to 20% in both
  // trees, and before P1 the 1000-look test passed on three games that leaned
  // on one strong game (30 of 528). Over ten or eleven games P1 reads 5.8%
  // and the tree before it 7.2%, which the spread does not tell apart. So
  // the old pass was partly luck of the first three games, not proof of a
  // higher share.
  const LOOKS = 2000, SEEN = 6 / 308; // the share asked of the one game before (more than 5 of its 308 looks)
  const backed = (l, id) => {
    const V = G.state.village, day = G.state.scholar.day;
    const o = (V.objectives || {})[id] || {}, w = (V.workedToday || {})[id] || {}, k = (V.assignments || {})[id] || {};
    return !(V.away || {})[id] && (/ today\.$/.test(l) ? (w.day === day || k.lastDay === day) : (o.kind === 'HAVEN_CHORE' && o.state === 'indoor'));
  };
  const bad = [], unread = new Set(); let said = 0, looks = 0, changed = 0, draws = 0, games = 0, idle = 0;
  while (looks < LOOKS && games++ < 12) {
    K.newRun(G);
    for (let d = 0; d < 12 && !G.over; d++) {
      for (let p = 0; p < 4 && !G.over; p++) {
        const V = G.state.village, day = G.state.scholar.day;
        for (const id of V.roster.filter(x => x !== G.villagerId)) {
          G.npcNeeds(id); G.corpses(); // made on first use, by any screen
          const before = JSON.stringify(G.state);
          Math.random = () => { draws++; return real(); };
          let l; try { l = G.personActivityLine(id); } finally { Math.random = real; }
          looks++; if (JSON.stringify(G.state) !== before) changed++;
          // work the game put on record today that the line has no words for
          const w = (V.workedToday || {})[id];
          if (w && w.day === day && !(V.away || {})[id] && !OWN.includes(w.task) && !G.todayLine(id)) unread.add(w.task);
          if (!WORK.test(l)) { if (!backed('They have been cooking today.', id)) idle++; continue; }
          said++;
          if (!backed(l, id)) bad.push(day + ' ' + l);
        }
        if (p < 3) G.advancePart();
      }
      G.state.scholar.kcal = 2500; G.state.scholar.hydration = 100; G.state.scholar.health = 100;
      G.endDay();
    }
  }
  const tally = said + ' of ' + looks + ' in ' + games + ' games ';
  T.ok('looking draws nothing and writes nothing', looks >= LOOKS && !draws && !changed, JSON.stringify({ looks, draws, changed }));
  T.ok('real days show real work', said >= looks * SEEN, tally);
  T.ok('...and none without a record', said > 0 && !bad.length, tally + bad.slice(0, 3).join(' / '));
  T.ok('control: the same line on somebody with no record would be caught', idle > 0);
  T.ok('all work on record is work the line can read', !unread.size, [...unread].join(' '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
