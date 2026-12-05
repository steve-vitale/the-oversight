#!/usr/bin/env node
// PROOF TEST (journey-endgame r311, 2026-12-05): a villager who keeps
// asking to talk does not ask in the identical words every time.
//
// WILD (r296 people check, F3): "Can we talk?" invitations repeated
// verbatim for days — Ursula's "Just... talk. Like people used to."
// 6x in 107761, Ella's "I need some space..." 4x in 107759. A static
// menu, not a conversation.
//
// ROOT CAUSE: talkReason returns ONE fixed line per reason branch.
// expireTalkRequests drops an unanswered request after ~3 days, the
// initiative re-fires, and the same sentence comes back word for word.
//
// FIX: variety pools per branch through rotLine (deterministic
// rotation, zero Math.random draws, original line first in each pool
// so first occurrences and RNG trajectories are unchanged).
//
// RED on old code: each branch yields exactly 1 distinct line.
// GREEN after: each branch yields >=3 distinct lines over repeated
// asks, no two consecutive asks identical, original line still first.
// Usage: node scripts/test-journey-endgame-r311-talkreason-20261205.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function main() {
  const { Game } = await loadGame({ seed: 118201, mode: 'mvc' });
  await setupGame(Game);
  const rid = Game.npcIds()[0];
  const v = Game.state.village;
  console.log(' staged villager:', Game.displayName(rid));

  // Branch staging: pin goal/pantry/gossip so each reason branch is
  // the one answering; collect returned lines over repeated asks.
  const branches = [
    { name: 'prove', goal: 'prove', pantry: 99999, gossip: false,
      orig: 'I need something to do' },
    { name: 'alone', goal: 'alone', pantry: 99999, gossip: false,
      orig: 'I need some space' },
    { name: 'family', goal: 'family', pantry: 99999, gossip: false,
      orig: 'Have you seen anyone on the roads' },
    { name: 'pantry', goal: 'none', pantry: 100, gossip: false,
      orig: 'The stores' },
    { name: 'just-talk', goal: 'none', pantry: 99999, gossip: false,
      orig: 'Just... talk. Like people used to.' },
    { name: 'gossip', goal: 'none', pantry: 99999, gossip: true,
      orig: 'People are saying things' },
  ];
  const origGoal = Game.npcGoal.bind(Game);
  const origPantry = Game.pantryKcalLive.bind(Game);
  for (const b of branches) {
    Game.npcGoal = () => b.goal;
    Game.pantryKcalLive = () => b.pantry;
    v.gossip = b.gossip ? [{ heard: [rid], dims: { trust: -10 } }] : [];
    const lines = [];
    for (let i = 0; i < 60 && lines.length < 8; i++) {
      const r = Game.talkReason(rid);
      if (r && r.line) lines.push(r.line);
    }
    const distinct = new Set(lines);
    let adjacentRepeat = 0;
    for (let i = 1; i < lines.length; i++) if (lines[i] === lines[i - 1]) adjacentRepeat++;
    console.log(` ${b.name}: ${lines.length} asks, ${distinct.size} distinct, adjacent repeats ${adjacentRepeat}`);
    lines.slice(0, 4).forEach(l => console.log('   ', l));
    ok(`${b.name}: staged >=6 asks`, lines.length >= 6, `got ${lines.length}`);
    ok(`${b.name}: >=3 distinct wordings`, distinct.size >= 3, `distinct=${distinct.size}`);
    ok(`${b.name}: no identical consecutive asks`, adjacentRepeat === 0, `repeats=${adjacentRepeat}`);
    ok(`${b.name}: original wording still in pool`, lines.some(l => l.includes(b.orig)));
  }
  Game.npcGoal = origGoal;
  Game.pantryKcalLive = origPantry;
  v.gossip = [];

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
