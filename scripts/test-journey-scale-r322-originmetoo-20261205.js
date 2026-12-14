#!/usr/bin/env node
// PROOF TEST (journey-scale r322, 2026-12-05): a villager who shares
// the scholar's home town must say so, not parrot it back as if it
// were a coincidence they didn't notice.
//
// WILD (r322 panel, seed 106624 day90 transcript): Gus asks "Where
// are you from — originally?" Scholar: "I'm from Columbus, Ohio."
// Gus: "Columbus, Ohio. I'll remember that..." then the deeper beat:
// "Me? Columbus, Ohio. I still dream in its weather..." Gus IS a
// Columbus native (homeRegion verified — three roster villagers share
// the scholar's origin), but the line never acknowledges the match,
// so it reads as fabricated/parroted history: he repeats the place
// the player just named as his own, unremarked.
//
// FIX: conversation.js answer path — when q_origin's deeper beat is
// queued and the villager's homeRegion equals the scholar's region
// (the place just named in a_tell), the deeper template's "Me?
// {origin}." becomes "Me too — {origin}." Different-origin villagers
// keep the original line byte-identical.
//
// RED on old code: same-origin deeper reads "Me? Columbus, Ohio."
// GREEN after: "Me too — Columbus, Ohio."; control (Dale, Omaha)
// still reads "Me? Omaha, Nebraska." with no "Me too".
// Usage: node scripts/test-journey-scale-r322-originmetoo-20261205.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 106624, mode: 'mvc' });
  await setupGame(Game);
  const region = Game.homeRegion;
  const ids = Game.npcIds().filter(v => v !== Game.villagerId);
  const same = ids.find(v => (Game.vpOf(v) || {}).homeRegion === region);
  const diff = ids.find(v => { const h = (Game.vpOf(v) || {}).homeRegion; let lvl = null; try { lvl = Game.commLevel(v).level; } catch (e) {} return h && h !== region && lvl === 'full'; });
  console.log(`  region=${region} same=${same ? Game.displayName(same) : 'NONE'} diff=${diff ? Game.displayName(diff) + ' (' + Game.vpOf(diff).homeRegion + ')' : 'NONE'}`);
  ok('same-origin villager staged', !!same);
  ok('different-origin villager staged', !!diff);
  if (!same || !diff) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }

  const cg = Game.data.characterGen.convo;
  const qd = cg.questions.find(q => q.id === 'q_origin');
  ok('q_origin deeper template present', !!(qd && qd.deeper));

  function askOrigin(vid) {
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.pendingQ = qd;
    const lines = [];
    let r = Game.convoTurn(vid, 'ans:q_origin:a_tell');
    for (const t of (r.transcript || [])) if (t.who === 'them') lines.push(t.text);
    if (r.line) lines.push(r.line);
    // The deeper beat may queue onto the continuer; take one goon turn.
    try {
      r = Game.convoTurn(vid, 'goon');
      for (const t of (r.transcript || [])) if (t.who === 'them') lines.push(t.text);
      if (r.line) lines.push(r.line);
    } catch (e) {}
    try { Game.endConvo(vid, 'left'); } catch (e) {}
    return lines.join('\n');
  }

  const sameText = askOrigin(same);
  console.log('  SAME:\n' + sameText.split('\n').map(l => '    ' + l).join('\n'));
  ok('same-origin deeper acknowledges the match ("Me too")',
    /Me too/.test(sameText), sameText);
  ok('same-origin deeper does not parrot ("Me? <region>")',
    !new RegExp('Me\\? ' + region.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(sameText), sameText);

  const diffText = askOrigin(diff);
  const diffHome = Game.vpOf(diff).homeRegion;
  console.log('  DIFF:\n' + diffText.split('\n').map(l => '    ' + l).join('\n'));
  // A liar's origin is scrubbed to their cover (truth.js) — the control
  // asserts the unchanged "Me? <place>." shape, not the literal home.
  ok('control: different-origin deeper keeps "Me? <place>." shape',
    /Me\? [^.]+\. I still dream in its weather/.test(diffText) && !diffText.includes('Me? ' + region), diffText);
  ok('control: different-origin deeper has no "Me too"',
    !/Me too/.test(diffText), diffText);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}
main().catch(e => { console.error(e); process.exit(1); });
