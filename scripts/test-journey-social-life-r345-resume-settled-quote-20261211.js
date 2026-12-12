#!/usr/bin/env node
// test-journey-social-life-r345-resume-settled-quote-20261211.js — proof
// test for the r345 resume-mismatch fix (journey-social-life r345).
//
// THE DEFECT (r337 panel, classifier-validated r345 prereg): resume
// openers quote a settled-favor line under a different favor's label —
// "We never finished talking about that foraging help — we wandered
// off it, 6 days back. 'Never mind the creek water run — we got it
// handled. Thanks anyway.'" (45893 pilot; 45894 water-haul label
// quoting the food line, pilot+confirm). Rate: 2/60 pilot resumes,
// 1/53 confirm. A settled line quoted as the unfinished thread's
// memory reads as fabricated shared history (Steve's conversation
// bar: no fabricated shared history).
//
// ROOT CAUSE: favors settle AT the sitting opener ("Never mind X —
// we got it handled"); that line is noted as a beat on the 'want'
// thread. When the sitting ends mid-thread, convoThreadOpen plants
// the thread with the last want beat as snippet — the settled line —
// under the plant-time label, and convoOpenThreadLabel re-derives
// the label to the CURRENT favor at resume time. The crisis-r262
// quote-kind guard compares plant label vs resume label, never the
// snippet's own subject, so a settled line about favor A sails
// through under favor B's label whenever the two labels agree.
//
// THE FIX: convoSnippetIsRealBeat rejects settled-favor shapes
// (never-mind-handled / taken-care-of / it's-handled / already-
// handled / came-through / done-finished-thank-you). Plant walks
// back to earlier substance (convoLastThreadSnippet) or plants
// nothing; the resume-time guard drops quotes planted before the
// fix. A settled favor is finished business — never the memory of
// an unfinished thread. Same pattern as R17/R19/R21.
//
// PROOF SHAPE (observable opener text, average encounter staging: a
// trust-50 villager with a hanging favor thread — the wild shape):
//   1. settled shapes are not real beats; a real beat still is
//   2. plant with only a settled snippet plants nothing
//   3. pre-fix planted thread (old-save shape) resumes WITHOUT
//      quoting the settled line, still naming the thread
//   4. control: real snippet still quoted in the resume opener
//   5. convoLastThreadSnippet walks back past a settled beat
// Usage: node scripts/test-journey-social-life-r345-resume-settled-quote-20261211.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('journey-social-life-r345-resume-settled-quote');

const SETTLED = 'Never mind the creek water run — we got it handled. Thanks anyway.';
const REAL = 'Those greens past the stones are bitter this week, but they fill a pot.';

(async () => {
  const Game = await K.load({ seed: 345100 });

  function fresh() {
    K.newRun(Game);
    const roster = (Game.state.village && Game.state.village.roster) || [];
    const scholarId = Game.villagerId;
    const others = roster.filter(v => v && v !== scholarId);
    const speaking = others.filter(vid => {
      try { const c = Game.commLevel(vid); return c && c.level !== 'none'; } catch (e) { return false; }
    });
    if (speaking.length < 1) throw new Error('fresh run has no speaking non-scholar roster members');
    return speaking[0];
  }
  // Stage the wild shape: a villager who trusts the scholar (resume
  // gate is trust>=15), no talk request / want-seed pre-empting.
  function stage(vid) {
    const v = Game.state.village;
    v.trust = v.trust || {};
    v.trust[vid] = 50;
    if (v.talkRequests) delete v.talkRequests[vid];
    if (v.convoSeeds) delete v.convoSeeds[vid];
    const c = Game.convoGet(vid);
    c._resumedOnce = false;
    return c;
  }
  function resumeLine(vid) {
    // 0.65 gate: retry with the once-flag reset (each try draws RNG).
    for (let i = 0; i < 60; i++) {
      Game.convoGet(vid)._resumedOnce = false;
      const rs = Game.convoResumeOpener(vid);
      if (rs && rs.line) return rs.line;
    }
    return null;
  }

  T.section('1. Settled-favor shapes are not quotable beats');
  let vid = fresh(); stage(vid);
  const shapes = [
    SETTLED,
    'The food I needed — it\'s taken care of, I swear.',
    'It\'s handled. Thanks for asking.',
    'It\'s already handled, truly.',
    'You came through on the water. I won\'t forget it.',
    'It\'s done. Finished. Thank you for checking.',
  ];
  for (const s of shapes) {
    T.ok('not a real beat: ' + s.slice(0, 44), Game.convoSnippetIsRealBeat(s) === false);
  }
  T.ok('real beat still real', Game.convoSnippetIsRealBeat(REAL) === true);

  T.section('2. Plant with only a settled snippet plants nothing');
  vid = fresh(); stage(vid);
  Game.convoThreadOpen(vid, 'want', 'that foraging help', 'walked away mid-thread', SETTLED);
  const open2 = Game.convoOpenThreads(vid).filter(o => o.tid === 'want');
  T.ok('no want thread planted from a settled line', open2.length === 0, 'open=' + JSON.stringify(open2));

  T.section('3. Pre-fix planted thread resumes without the settled quote');
  vid = fresh(); stage(vid);
  const L = Game.convoTopicLedger(vid);
  L.open = (L.open || []).filter(o => o.tid !== 'want');
  L.open.push({ tid: 'want', label: 'that foraging help', day: (Game.state.scholar || {}).day || 1, why: 'walked away mid-thread', snippet: SETTLED });
  const line3 = resumeLine(vid);
  T.ok('resume opener speaks', !!line3, 'line=' + line3);
  T.ok('resume names unfinished thread', !!line3 && /never finished talking about/.test(line3), 'line=' + line3);
  T.ok('settled line NOT quoted', !!line3 && line3.indexOf('Never mind') === -1 && line3.indexOf('creek water') === -1, 'line=' + line3);

  T.section('4. Control — real snippet still quoted');
  vid = fresh(); stage(vid);
  Game.convoThreadOpen(vid, 'want', 'that foraging help', 'walked away mid-thread', REAL);
  const open4 = Game.convoOpenThreads(vid).filter(o => o.tid === 'want');
  T.ok('real thread planted', open4.length === 1, 'open=' + JSON.stringify(open4));
  const line4 = resumeLine(vid);
  T.ok('resume opener speaks', !!line4, 'line=' + line4);
  T.ok('real memory quoted', !!line4 && line4.indexOf('greens past the stones') !== -1, 'line=' + line4);

  T.section('5. Last-snippet walk-back skips the settled beat');
  vid = fresh(); stage(vid);
  const c5 = Game.convoGet(vid);
  c5.threadLog = [
    { thread: 'want', snippet: REAL, ex: 1 },
    { thread: 'want', snippet: SETTLED, ex: 2 },
  ];
  const snip5 = Game.convoLastThreadSnippet(vid, 'want');
  T.ok('walks back to the real beat', !!snip5 && snip5.indexOf('greens past the stones') !== -1, 'snip=' + snip5);

  T.done();
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
