'use strict';
// Words the top line never let you read are kept for the night (blind study
// 1, B1, all four players: news "cut off with '...' or replaced before it's
// read"). systemFeed.js notes every narration line said outside a fight, an
// arena and a talk; a screen that shows it in full settles it; one cut short
// (playCut) stays unread until opened (playShow 'opened'); the night's
// missedTonight lists the rest, once; first light lists what was said
// overnight. The 📺 System lines keep their own broadcast list.
// Real engine: Game.say (emit) and the systemFeed calls the play loop makes.
const K = require('./lib'), T = K.reporter('missed lines');
(async () => {
  const G = await K.load({ seed: 20261224, narration: true });
  K.newRun(G);
  const day = G.state.scholar.day;
  G.missedTonight(day); // settle what the new run said
  const said = (t) => { G.say(t); return G.log[G.log.length - 1]; };
  const item = (e) => ({ text: G.playLine(e), e });
  // Lines that matter (2026-12-24: only these are offered): harm or loss,
  // your own things, an ask. A plain line of scenery stays in Messages.
  const a = said('Your snare by the creek was cut short and nobody opened it: the catch is lost.');
  const b = said('You promised water and they are still thirsty: pushed off before any screen drew it.');
  said('The wind moves in the high grass.');
  said('You catch fragments by the fire — Mara telling Jo about the raid. Half of it is lost in the telling.');
  const c = said('A line shown in full: your net was torn and the catch lost.');
  const d = said('A line cut short, then opened and read: Mara asks you about the raid.');
  said('📺 SYSTEM: "A broadcast line."');
  G.playShow([item(a), item(c), item(d)], 'place');
  G.playCut([item(a), item(d)]);
  G.playShow([item(d)], 'opened');
  G.playShow([item(d)], 'place'); // a later render does not unread an opened line
  G.playCut([item(d)]);
  const r = G.missedTonight(day);
  const all = r.top.concat(r.rest);
  T.ok('a line cut short and never opened is kept for the night', all.some(t => /cut short and nobody opened/.test(t)), JSON.stringify(all));
  T.ok('a line of scenery is left to Messages, not offered', !all.some(t => /wind moves|catch fragments/.test(t)) && r.dropped >= 2, JSON.stringify(r));
  T.ok('a line pushed off before any screen drew it is kept', all.some(t => /pushed off/.test(t)), JSON.stringify(all));
  T.ok('a line shown in full is not', !all.some(t => /shown in full/.test(t)), JSON.stringify(all));
  T.ok('a line opened and read is not', !all.some(t => /opened and read/.test(t)), JSON.stringify(all));
  T.ok('the broadcast keeps its own list (no 📺 line here)', !all.some(t => /broadcast line/.test(t)));
  // Both weigh the same (a loss and your own); at equal weight the newer
  // comes first (feed lane 2026-12-28: this read the older first).
  T.ok('the ones that matter most come first, newer first at equal weight, two up front', r.top.length === 2 && /pushed off/.test(r.top[0]) && /cut short and nobody opened/.test(r.top[1]) && G.missWeight(a.text, a) === G.missWeight(b.text, b), JSON.stringify(r));
  T.ok('taken once: the night does not list them again', G.missedTonight(day).top.length === 0);
  // However many matter, at most five are offered, the weightiest first.
  // The rest that matter stay reachable in the opened list (more), never
  // dropped (feed lane 2026-12-28: this asserted dropped === 4 when the four
  // went to Messages only; the design changed on purpose,
  // test-missed-ranking.js proves the new rule).
  for (let i = 0; i < 8; i++) said('Your net ' + i + ' was torn open and the catch lost.');
  said('Your stash was raided and the meat stolen; Mara asks you to answer it.');
  const many = G.missedTonight(day), shown = many.top.concat(many.rest);
  T.ok('at most five are offered, the weightiest first; the rest that matter stay reachable', shown.length === 5 && /raided/.test(shown[0]) && many.more.length === 4 && many.dropped === 0, JSON.stringify(many));
  // Asked work that stopped and food ground that gave out wait on what you do
  // next; the engine's own lines, from the engine (w5 2026-12-24).
  {
    const v = G.state.village, R = v.roster.find(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    G.dayPart = 0; v.trust = v.trust || {}; v.health = v.health || {}; v.away = {}; v.assignments = {}; v.health[R] = 100;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.maxStock > 0) t.stock = 0; }
    G.missedTonight(day);
    const two = v.roster.filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 2);
    for (const id of two) { v.health[id] = 100; G.resolveOneAssignment(id, { task: 'forage' }); }
    const poor = G.missedTonight(day), lines = poor.top.concat(poor.rest);
    T.ok('a forager who found the ground picked clean is offered, once for the day however many come back', lines.filter(t => /picked clean/.test(t)).length === 1, JSON.stringify(poor));
    const full = 'Someone returns with foraged food: +900 kcal to the pantry.';
    T.ok('control: a good day\'s haul is not', G.missWeight(full) < 3, String(G.missWeight(full)));
    v.assignments = { [R]: { task: 'forage' } }; v.trust[R] = 5; G.dayPart = 0; G.resolveAssignments();
    const stop = G.missedTonight(day);
    T.ok('someone who stops the work you asked for is offered', stop.top.concat(stop.rest).some(t => /stops foraging/.test(t)) && !v.assignments[R], JSON.stringify(stop));
    v.assignments = { [R]: { task: 'forage' } }; v.trust[R] = 60; v.health[R] = 20; G.resolveAssignments();
    const hurt = G.missedTonight(day);
    T.ok('so is someone too hurt to go on with it', hurt.top.concat(hurt.rest).some(t => /stop foraging until you ask again/.test(t)), JSON.stringify(hurt));
  }
  // Said overnight, read at first light.
  said('Overnight, your snare held a catch, but a fox got to it and the catch is lost.');
  const dawn = G.missedDawn(day + 1);
  T.ok('first light lists what was said since the night', dawn.top.some(t => /snare held a catch/.test(t)), JSON.stringify(dawn));
  // Not in a talk: those words are on the talk card.
  const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
  const conv = G.convoGet(vid); conv.active = true;
  said('Words said inside a talk.');
  conv.active = false;
  T.ok('words said in a talk are not kept (the talk card shows them)', !G.missedTonight(day + 1).top.some(t => /inside a talk/.test(t)));
  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
