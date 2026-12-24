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
  T.ok('the one that matters most comes first, two up front', r.top.length === 2 && /cut short and nobody opened/.test(r.top[0]), JSON.stringify(r));
  T.ok('taken once: the night does not list them again', G.missedTonight(day).top.length === 0);
  // However many matter, at most five are offered, the weightiest first.
  for (let i = 0; i < 8; i++) said('Your net ' + i + ' was torn open and the catch lost.');
  said('Your stash was raided and the meat stolen; Mara asks you to answer it.');
  const many = G.missedTonight(day), shown = many.top.concat(many.rest);
  T.ok('at most five are offered, the weightiest first; the rest stay in Messages', shown.length === 5 && /raided/.test(shown[0]) && many.dropped === 4, JSON.stringify(many));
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
