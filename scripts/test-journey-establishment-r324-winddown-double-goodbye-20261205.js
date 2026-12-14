#!/usr/bin/env node
'use strict';
// Proof: winddown-spoken sittings stack a second farewell
// (journey-establishment r324, 2026-12-05).
//
// WILD (r324 panel, people check, frozen bar 0 double-goodbye /
// 0 smiling closer on owed grief — both breached):
//  - Henry 110558: winddown beat '"Okay. We'll pick this up later."'
//    immediately followed by curious want-close '"Good talk. I feel
//    like I know you a little better now."' — two complete farewells,
//    no player line between.
//  - Brianna 110557: owed-grief resume opener, winddown '"Alright —
//    I should get back to it."', silence beat, then mood goodbye
//    'They're smiling as you go. "Come back anytime."'
//
// ROOT CAUSE: (1) r306 griefLive reads npcMood + fresh corpses,
// but an owed-grief RESUME sitting (thread planted days back, grief
// never returned to) is neither — so the warm pool smiles over it.
// The sitting itself knows: _resumeOwnsTid / thread / seek_comfort
// or seek_taken want. (2) A pure-farewell want-close (curious /
// just_company) still lands after the winddown beat already said
// goodbye. Content want-closes (warn_you heeded, seek_comfort
// thanks) name the resolution and must still land. NOTE: mood
// goodbye after winddown is intended parting (r214) — only the
// smiling-over-owed-grief shape suppresses to the quiet pool.
//
// FIX: griefLive also reads the sitting's own grief marks
// (convo-mood.js); convoWantCloseLine returns null for
// pure-farewell close lines when c.windingDown (convo-wants.js).
//
// RED on old code: A/B tails carry the second farewell.
// GREEN after: A/B tails carry none; controls C/D still get
// exactly their one farewell / content close.
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}
const MOOD_BYE = ['Come back anytime', 'This was good', 'See you around',
  'Take care out there', 'Same time tomorrow, maybe', 'already turning away',
  "That's the whole goodbye", 'Nothing more needs saying'];

async function main() {
  const { Game } = await loadGame({ seed: 110558, mode: 'mvc' });
  await setupGame(Game);
  const roster = Game.npcIds().filter(id => id !== Game.villagerId);
  ok('setup: roster staged', roster.length >= 4, `roster=${roster.length}`);

  function stage(vid, mutate) {
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.reactiveQ = null; c.genericQ = null; c.pendingQ = null;
    c.exchanges = Math.max(c.exchanges || 0, 3);
    mutate(c);
    const before = (c.transcript || []).length;
    const r = Game.endConvo(vid, 'natural');
    return ((r && r.transcript) || c.transcript || []).slice(before)
      .filter(e => e && e.who === 'them').map(e => String(e.text));
  }
  const curiousWant = {
    id: 'curious', stage: 2, resolution: 'engaged',
    def: { closeLine: () => '"Good talk. I feel like I know you a little better now."',
           resolve: () => null },
  };
  const warnWant = {
    id: 'warn_you', stage: 2, resolution: 'heeded',
    def: { closeLine: () => '"Good. Just — be careful. I mean it."',
           resolve: () => null },
  };

  // A: Brianna shape — owed-grief resume, winddown spoken, warm mood.
  Game.state.village.trust = Game.state.village.trust || {};
  Game.state.village.trust[roster[0]] = 80;
  const tailA = stage(roster[0], c => {
    c.want = { id: 'seek_comfort', stage: 2, resolution: null,
      def: { closeLine: () => null, resolve: () => null } };
    c._resumeOwnsTid = 'grief';
    c.windingDown = true; c.mood = 2;
  });
  console.log('  A tail=' + JSON.stringify(tailA));
  ok('A1 no smiling/warm closer over owed grief',
    !tailA.some(t => /Come back anytime|This was good|smiling/.test(t)),
    JSON.stringify(tailA));

  // A2: control — warm winddown parting with NO grief still lands (r214).
  const tailA2 = stage(roster[0], c => { c.want = null; c._resumeOwnsTid = null; c.windingDown = true; c.mood = 2; });
  console.log('  A2 tail=' + JSON.stringify(tailA2));
  ok('A2 warm parting still lands without grief',
    tailA2.some(t => MOOD_BYE.some(f => t.includes(f))), JSON.stringify(tailA2));

  // B: Henry shape — winddown spoken, curious pure-farewell close.
  const tailB = stage(roster[1], c => { c.want = curiousWant; c.windingDown = true; });
  console.log('  B tail=' + JSON.stringify(tailB));
  ok('B1 no curious farewell after winddown farewell',
    !tailB.some(t => t.includes('Good talk. I feel like')), JSON.stringify(tailB));

  // C: control — curious close with NO winddown still lands (one farewell).
  const tailC = stage(roster[2], c => { c.want = curiousWant; c.windingDown = false; });
  console.log('  C tail=' + JSON.stringify(tailC));
  ok('C1 curious close lands when no winddown spoken',
    tailC.filter(t => t.includes('Good talk. I feel like')).length === 1,
    JSON.stringify(tailC));

  // D: control — content want-close after winddown still lands.
  const tailD = stage(roster[3], c => { c.want = warnWant; c.windingDown = true; });
  console.log('  D tail=' + JSON.stringify(tailD));
  ok('D1 content want-close lands after winddown',
    tailD.some(t => t.includes('be careful. I mean it')), JSON.stringify(tailD));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
