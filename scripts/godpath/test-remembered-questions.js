'use strict';
// "You missed a real hot meal. Any of that turn up?" (w16 2026-12-26): a person
// asks about something you told them, and you can answer. Whether a line asks is
// written with the line; its words are not searched for a question.
const K = require('./lib'), T = K.reporter('remembered questions');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const vid = G.state.village.roster.filter(x => x !== G.villagerId)[0], qs = G.data.characterGen.convo.questions;
  G.state.village.trust[vid] = 60; G.state.scholar.energy = 100;
  const lines = []; for (const q of qs) for (const [a, line] of Object.entries(q.recalls || {})) lines.push([q, a, line]);
  const asking = lines.filter(([, , l]) => /\?/.test(l));
  T.section('1. The lines');
  T.ok('every remembered line that asks says what kind of question it is, and no other does', asking.length > 40 && lines.every(([q, a, l]) => /\?/.test(l) === !!(q.recallAsks || {})[a]), String(asking.length));

  T.section('2. Each can be answered');
  // PREPARED: this person remembers that one answer, their secret told, and nothing else to bring up.
  const at = JSON.stringify(G.state), resume = G.convoResumeOpener, select = G.convoSelectWant;
  const sit = (q, a) => {
    G.state = JSON.parse(at); const c = G.convoGet(vid);
    c.answered = { [q.id]: a }; c.recalled = {}; c.secretShared = true;
    G.convoResumeOpener = () => null; G.convoSelectWant = () => null;
    try { G.startConvo(vid); } finally { G.convoResumeOpener = resume; G.convoSelectWant = select; }
    return { thread: c.thread, g: c.genericQ, ids: G.convoChoices(vid).map(x => x.id), said: c.transcript.filter(e => e.who === 'them').map(e => e.text).join(' ') };
  };
  const bad = [];
  for (const [q, a, l] of asking) {
    const r = sit(q, a), k = q.recallAsks[a];
    if (r.thread !== 'recall' || !r.g || r.g.kind !== k || !r.said.includes(r.g.q) || !/\?$/.test(r.g.q) || !r.ids.some(i => i.startsWith('gq:' + k))) bad.push([q.id, a, r.thread, r.g && r.g.kind, r.g && r.g.q, r.ids.join()].join(' '));
  }
  T.ok('all of them are heard as asked, and have answers to it', bad.length === 0, bad.slice(0, 4).join(' || '));
  const told = lines.filter(([, , l]) => !/\?/.test(l)).slice(0, 12).map(([q, a]) => sit(q, a));
  T.ok('a remembered line that asks nothing hangs no question', told.length > 5 && told.every(r => r.thread === 'recall' && !r.g));

  T.section('3. The answer is taken');
  const meal = qs.find(q => q.id === 'q_miss'); sit(meal, 'a_food'); const before = G.state.village.trust[vid];
  G.convoTurn(vid, 'gq:yn:no'); const c = G.convoGet(vid);
  T.ok('"No." is said, answered, and leaves nothing hanging', c.transcript.some(e => e.who === 'you' && /No\./.test(e.text)) && !c.genericQ && G.state.village.trust[vid] >= before);

  T.section('4. CONTROL: the same lines read by their words');
  const keep = asking.map(([q]) => [q, q.recallAsks]); for (const [q] of keep) delete q.recallAsks;
  const unseen = asking.filter(([q, a]) => !sit(q, a).g).length; for (const [q, k] of keep) q.recallAsks = k;
  T.ok('most of them were never taken for a question', unseen > asking.length / 2, unseen + ' of ' + asking.length);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
