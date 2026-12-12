#!/usr/bin/env node
// test-journey-social-life-r353-resume-winddown-quote-20261212.js — proof
// for the r353 resume winddown-quote fix.
//
// THE DEFECT (r353 people check): resume openers quote the previous
// sitting's goodbye as the unfinished topic's memory — "We never
// finished talking about that warning — we got cut off, 2 days back.
// 'Alright — I should get back to it.'" 34/181 resumes r353
// (17x get-back, 14x I-should-go, 3x sincere), 11/67 r345 confirm.
// Same family as r345 settled-quote: the closing beat is noted on
// the open thread and planted as its snippet.
//
// THE FIX: convoSnippetIsRealBeat rejects anchored winddown /
// finished-farewell shapes. Plant walks back to substance or plants
// nothing; pre-fix quotes drop at resume. Control real beat quoted.
// Red 8 fail -> green 16/16.

'use strict';
const K = require('./godpath/lib');
const T = K.reporter('journey-social-life-r353-resume-winddown-quote');

const SETTLED = 'Alright — I should get back to it.';
const REAL = 'Those greens past the stones are bitter this week, but they fill a pot.';

(async () => {
  const Game = await K.load({ seed: 353100 });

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

  T.section('1. Winddown-favor shapes are not quotable beats');
  let vid = fresh(); stage(vid);
  const shapes = [
    SETTLED,
    'I should go. You know where to find me.',
    'I should go before I say something sincere.',
    'And... scene. Good talk.',
    'This was good.',
    'Take care out there.',
    'See you around.',
    'Anyway — I should get back to it. Good talking, though.',
  ];
  for (const s of shapes) {
    T.ok('not a real beat: ' + s.slice(0, 44), Game.convoSnippetIsRealBeat(s) === false);
  }
  T.ok('real beat still real', Game.convoSnippetIsRealBeat(REAL) === true);

  T.section('2. Plant with only a winddown snippet plants nothing');
  vid = fresh(); stage(vid);
  Game.convoThreadOpen(vid, 'want', 'that warning', 'walked away mid-thread', SETTLED);
  const open2 = Game.convoOpenThreads(vid).filter(o => o.tid === 'want');
  T.ok('no want thread planted from a winddown line', open2.length === 0, 'open=' + JSON.stringify(open2));

  T.section('3. Pre-fix planted thread resumes without the winddown quote');
  vid = fresh(); stage(vid);
  const L = Game.convoTopicLedger(vid);
  L.open = (L.open || []).filter(o => o.tid !== 'want');
  L.open.push({ tid: 'want', label: 'that warning', day: (Game.state.scholar || {}).day || 1, why: 'walked away mid-thread', snippet: SETTLED });
  const line3 = resumeLine(vid);
  T.ok('resume opener speaks', !!line3, 'line=' + line3);
  T.ok('resume names unfinished thread', !!line3 && /never finished talking about/.test(line3), 'line=' + line3);
  T.ok('winddown line NOT quoted', !!line3 && line3.indexOf('get back to it') === -1, 'line=' + line3);

  T.section('4. Control — real snippet still quoted');
  vid = fresh(); stage(vid);
  Game.convoThreadOpen(vid, 'want', 'that warning', 'walked away mid-thread', REAL);
  const open4 = Game.convoOpenThreads(vid).filter(o => o.tid === 'want');
  T.ok('real thread planted', open4.length === 1, 'open=' + JSON.stringify(open4));
  const line4 = resumeLine(vid);
  T.ok('resume opener speaks', !!line4, 'line=' + line4);
  T.ok('real memory quoted', !!line4 && line4.indexOf('greens past the stones') !== -1, 'line=' + line4);

  T.section('5. Last-snippet walk-back skips the winddown beat');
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
