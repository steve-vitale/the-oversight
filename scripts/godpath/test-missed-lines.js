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
  const a = said('A long line the top line cut short and nobody opened.');
  const b = said('A line pushed off by later lines before any screen drew it.');
  const c = said('A line shown in full.');
  const d = said('A line cut short, then opened and read.');
  said('📺 SYSTEM: "A broadcast line."');
  G.playShow([item(a), item(c), item(d)], 'place');
  G.playCut([item(a), item(d)]);
  G.playShow([item(d)], 'opened');
  G.playShow([item(d)], 'place'); // a later render does not unread an opened line
  G.playCut([item(d)]);
  const r = G.missedTonight(day);
  const all = r.top.concat(r.rest);
  T.ok('a line cut short and never opened is kept for the night', all.some(t => /cut short and nobody opened/.test(t)), JSON.stringify(all));
  T.ok('a line pushed off before any screen drew it is kept', all.some(t => /pushed off/.test(t)), JSON.stringify(all));
  T.ok('a line shown in full is not', !all.some(t => /shown in full/.test(t)), JSON.stringify(all));
  T.ok('a line opened and read is not', !all.some(t => /opened and read/.test(t)), JSON.stringify(all));
  T.ok('the broadcast keeps its own list (no 📺 line here)', !all.some(t => /broadcast line/.test(t)));
  T.ok('the oldest come first, two up front', r.top.length === 2 && /cut short and nobody opened/.test(r.top[0]), JSON.stringify(r));
  T.ok('taken once: the night does not list them again', G.missedTonight(day).top.length === 0);
  // Said overnight, read at first light.
  said('Overnight, your snare held a catch.');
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
