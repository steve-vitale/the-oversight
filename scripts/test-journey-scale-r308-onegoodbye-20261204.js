#!/usr/bin/env node
// PROOF TEST (journey-scale r308, 2026-12-04): a person says goodbye once.
//
// WILD (r308 panel, people check): double goodbye in 12/12 raise talks,
// triple in 3; contradictory deferral ("Oh — okay. Later, then.") spoken
// AFTER the link proposal was accepted in 5/12, followed by a second
// farewell ("See you around."). Naomi 106415 d12: proposal accepted,
// "You carry the proposal to Ashford", then "Oh — okay. Later, then."
// then "See you around."
//
// ROOT CAUSE: endConvo speaks up to four closings with no arbitration —
// the exit line (leftexit pool on 'left', temperament pool otherwise),
// the want's closing beat, the coherence close/lapse beat, and the mood
// goodbye. The r214 plain-parting comment assumed the exit line is null
// when a goodbye was already said, but the 'left' path always speaks a
// leftexit line, so the mood parting stacks a second farewell; with a
// want-close present it stacks a third.
//
// FIX: one-goodbye arbitration in endConvo — the want's closing beat
// (which names the resolution) IS the goodbye, so the generic exit line
// is suppressed when it exists; the mood goodbye (pure farewell) speaks
// only when neither an exit line nor a want-close was spoken. Coherence
// close/lapse beats are content and still land.
//
// RED on old code: >=2 pure-farewell lines per ending.
// GREEN after: exactly <=1 pure-farewell line per ending, and a sitting
// with no want-close still gets its one farewell (never zero by fiat
// when an exit path exists).
// Usage: node scripts/test-journey-scale-r308-onegoodbye-20261204.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

// Pure-farewell lines: leftexit pool + mood-goodbye pools (all bands).
const FAREWELLS = [
  '"Oh — okay. Later, then."', '"Sure. I\'ll be around."', '"Right. Go on, then."',
  '"See you around."', '"Take care out there."', '"Same time tomorrow, maybe."',
  'They\'re smiling as you go. "Come back anytime."', '"This was good." They mean it.',
  'They nod, already turning away.', '"Right. Well." That\'s the whole goodbye.',
  // Nonverbal gesture exits (nvEndLine pool) — the NV farewell.
  'They press their palms together', 'A final nod. They touch their chest',
  'They wave you off gently',
];

async function main() {
  const { Game } = await loadGame({ seed: 106415, mode: 'mvc' });
  await setupGame(Game);

  let tested = 0, stacked = 0, zeroFarewell = 0;
  const samples = [];
  for (const vid of Game.npcIds()) {
    if (tested >= 6) break;
    let c;
    try { Game.startConvo(vid); c = Game.convoGet(vid); } catch (e) { continue; }
    if (!c || !c.active) continue;
    const before = (c.transcript || []).length;
    let endR;
    try { endR = Game.endConvo(vid, 'left'); } catch (e) { continue; }
    const tail = ((endR && endR.transcript) || c.transcript || []).slice(before)
      .filter(e => e.who === 'them').map(e => String(e.text));
    const farewells = tail.filter(t => FAREWELLS.some(f => t.includes(f)));
    tested++;
    if (farewells.length >= 2) stacked++;
    if (farewells.length === 0) zeroFarewell++;
    samples.push(`${Game.displayName(vid)}: tail=${JSON.stringify(tail)} farewells=${farewells.length}`);
  }
  samples.forEach(s => console.log(' ', s));
  ok('setup: staged >=3 endings', tested >= 3, `tested=${tested}`);
  ok('T1 no ending stacks 2+ pure farewells', stacked === 0, `stacked=${stacked}/${tested}`);
  ok('T2 every ending still gets its one farewell', zeroFarewell === 0,
    `zero=${zeroFarewell}/${tested} (want-close may replace it only if it is itself the goodbye)`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
