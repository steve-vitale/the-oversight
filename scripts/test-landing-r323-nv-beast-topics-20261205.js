#!/usr/bin/env node
'use strict';
// Proof: beast topics (tellbeast/namebeast) must not put fluent quoted
// English in a no-shared-words villager's mouth
// (journey-landing r323, 2026-12-05).
//
// WILD (r323 panel, seed 1487 day 3): Sergio (commNone=true, Portuguese
// only) closes a gesture-only sitting, then the post-sitting topics
// render him fluent: tellbeast -> 'Sergio goes still. "A boulder with
// opinions about where you're walking. You're sure."' and namebeast ->
// '"That thing — a boulder with opinions... We're naming it. So far:
// ... What's your vote?"' Same defect r319 counted x4 (Wanjiru).
//
// ROOT CAUSE: Game.askAbout (src/js/game.js) has no commLevel gate;
// tellbeast/namebeast always render quoted English speech, whoever is
// being asked. The NV conversation path gesture-narrates (r317/r321),
// but askAbout is reached after the sitting via topic buttons.
//
// FIX: in askAbout tellbeast/namebeast, when commLevel is 'none' and
// the System translator is not mediating, render gesture narration
// instead of quoted speech. Mechanics unchanged: knower registered,
// monsterNewsCheck fires, naming debate kicks, naming options still
// returned for the vote UI. Full/partial comm and translator-mediated
// paths byte-unchanged.
//
// RED on old code: quoted descriptor speech from the NV villager.
// GREEN after: no quoted English from them; mechanics intact; control
// villager with shared words still gets the fluent line.
// Uses the shared harness (scripts/sim-harness). Exits nonzero on failure.
const assert = require('assert');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0;
function check(name, cond, extra) {
  assert(cond, name + (extra ? ' :: ' + extra : ''));
  pass++;
  console.log('  ok ' + name);
}

async function main() {
  const { Game } = await loadGame({ seed: 1487, mode: 'mvc' });
  await setupGame(Game);
  const roster = (Game.state.village.roster || [])
    .filter(id => id !== Game.villagerId);
  const nv = roster.find(id => {
    try { return Game.commLevel(id).level === 'none'; } catch (e) { return false; }
  });
  const fluent = roster.find(id => {
    try { return Game.commLevel(id).level !== 'none'; } catch (e) { return false; }
  });
  check('NV villager staged (seed 1487)', !!nv, 'nv=' + nv);
  check('fluent control staged', !!fluent, 'fluent=' + fluent);

  // Stage a reported, unnamed beast with an unknown descriptor.
  const mdef = (Game.data.monsters || []).find(m => m.unknown);
  check('monster def with unknown descriptor', !!mdef, mdef && mdef.id);
  Game.state.codex = Game.state.codex || {};
  Game.state.codex.monsters = Game.state.codex.monsters || {};
  Game.state.codex.monsters[mdef.id] = {
    reported: true, namingKicked: false, knowers: [], proposals: {},
  };

  const said = [];
  const origSay = Game.say;
  Game.say = function (t) { said.push(String(t)); return origSay.call(this, t); };

  // --- tellbeast to the NV villager ---
  said.length = 0;
  const r1 = Game.askAbout(nv, 'tellbeast', { inConvo: true });
  const tellLines = said.slice();
  console.log('  tellbeast NV lines=' + JSON.stringify(tellLines));
  check('A1 tellbeast ok', !!(r1 && r1.ok), JSON.stringify(r1));
  check('A2 no quoted English descriptor speech from NV villager',
    !tellLines.some(l => l.includes('"') && l.includes(mdef.unknown.replace(/\.$/, '').slice(0, 20))),
    JSON.stringify(tellLines));
  check('A3 no "You\'re sure" fluent line',
    !tellLines.some(l => l.includes("You're sure")), JSON.stringify(tellLines));
  const entry = Game.state.codex.monsters[mdef.id];
  check('A4 knower still registered (mechanics intact)',
    (entry.knowers || []).includes(nv), JSON.stringify(entry.knowers));

  // --- namebeast to the NV villager ---
  // Ensure the debate is kicked with proposals to report.
  entry.namingKicked = true;
  entry.proposals = entry.proposals || {};
  if (!Object.keys(entry.proposals).length) entry.proposals[fluent] = 'Big Loud';
  Game.state.codex.lastToldBeast = { mid: mdef.id, day: (Game.state.scholar || {}).day || 0 };
  said.length = 0;
  const r2 = Game.askAbout(nv, 'namebeast', { inConvo: true });
  const nameLines = said.slice();
  console.log('  namebeast NV lines=' + JSON.stringify(nameLines));
  check('B1 namebeast ok with naming payload',
    !!(r2 && r2.ok && r2.naming && Array.isArray(r2.naming.options)),
    JSON.stringify(r2));
  check('B2 no "What\'s your vote" fluent line from NV villager',
    !nameLines.some(l => l.includes("What's your vote")), JSON.stringify(nameLines));
  check('B3 no quoted descriptor speech from NV villager',
    !nameLines.some(l => l.includes('"That thing')), JSON.stringify(nameLines));

  // --- control: fluent villager still gets quoted speech ---
  entry.namingKicked = false;
  entry.knowers = [];
  said.length = 0;
  const r3 = Game.askAbout(fluent, 'tellbeast', { inConvo: true });
  const ctrlLines = said.slice();
  console.log('  tellbeast fluent lines=' + JSON.stringify(ctrlLines));
  check('C1 fluent control tellbeast ok', !!(r3 && r3.ok), JSON.stringify(r3));
  check('C2 fluent control still speaks the quoted line',
    ctrlLines.some(l => l.includes("You're sure")), JSON.stringify(ctrlLines));

  Game.say = origSay;
  console.log(`\nPASS test-landing-r323-nv-beast-topics: ${pass} checks`);
}
main().catch(e => { console.error(e); process.exit(1); });
