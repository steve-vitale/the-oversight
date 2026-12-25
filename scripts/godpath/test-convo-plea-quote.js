'use strict';
// test-convo-plea-quote: a resumed thread quoted a favor ask as its memory
// (seed4545 stage 30 Claire: "We never finished talking about that personal
// stuff — we wandered off it. 'Please — have you got anything to spare?
// Anything? My hands shake when I try to work.'"). The quoted question hung
// as a yes/no question, and Yes gave nothing. The giving lives on the favor's
// own menu, which the favor want's follow-up reaches, so the resume names the
// thread without quoting the ask (1 of 55 resumes in the 12-seed sample).
//
// 1. Plant: an ask snippet is not stored; another real beat is (control).
// 2. Resume of a thread planted before the fix: the ask is not quoted, and no
//    yes/no question hangs; a real beat is still quoted (control).
const K = require('./lib'), T = K.reporter('convo plea quote');
(async () => {
  const G = await K.load({ seed: 7, narration: true });
  K.newRun(G);
  const vid = G.state.village.roster.find(id => id !== G.villagerId && !G.getPerson(id)?.dead);
  const ASK = '"Please — have you got anything to spare? Anything? My hands shake when I try to work."';
  const BEAT = '"I keep a list of everyone who made it out. I read it every morning before I eat."';
  G.convoStoreFavor({ vid, id: 'fv_test', kind: 'food_share', state: 'asked', day: G.state.scholar.day, line: ASK, whyLine: '"I haven\'t eaten right in days."' });
  T.ok('the ask is the person\'s live favor', G.convoGetFavor(vid) && G.convoGetFavor(vid).line === ASK);
  T.ok('the favor ask reads as an ask; a real beat does not', G.convoSnippetIsFavorAsk(vid, ASK) && !G.convoSnippetIsFavorAsk(vid, BEAT));
  T.ok('a clipped ask still reads as the ask', G.convoSnippetIsFavorAsk(vid, '"Please — have you got anything to spare? Anything?…"'));

  // 1. Plant.
  const L = G.convoTopicLedger(vid);
  const backed = G.convoThreadBacked;
  G.convoThreadBacked = () => true; // the event backing is not under test
  try {
    L.open = [];
    G.convoThreadOpen(vid, 'personal', 'that personal stuff', 'changed the subject', ASK);
    const a = L.open.find(o => o.tid === 'personal');
    L.open = [];
    G.convoThreadOpen(vid, 'personal', 'that personal stuff', 'changed the subject', BEAT);
    const b = L.open.find(o => o.tid === 'personal');
    T.ok('plant: the thread is kept but the ask is not its memory', !!a && a.snippet === null, JSON.stringify(a));
    T.ok('plant control: a real beat is its memory', !!b && /keep a list/.test(b.snippet || ''), JSON.stringify(b));
  } finally { G.convoThreadBacked = backed; }

  // 2. Resume of a pre-fix thread (the ask stored as its snippet).
  G.state.village.trust[vid] = 40;
  const resume = (snippet) => {
    const c = G.convoGet(vid); c._resumedOnce = false;
    L.open = [{ tid: 'personal', label: 'that personal stuff', day: G.state.scholar.day, why: 'changed the subject', snippet }];
    const r0 = Math.random; Math.random = () => 0.1;
    try { return G.convoResumeOpener(vid); } finally { Math.random = r0; }
  };
  const ra = resume(ASK.slice(1, -1)), rb = resume(BEAT.slice(1, -1));
  T.ok('resume: the thread still opens', !!ra && /that personal stuff/.test(ra.line), ra && ra.line);
  T.ok('resume: the ask is not quoted, so no question hangs', !!ra && !/anything to spare/.test(ra.line) && !/\?/.test(ra.line), ra && ra.line);
  T.ok('resume control: a real beat is quoted', !!rb && /keep a list/.test(rb.line), rb && rb.line);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
