#!/usr/bin/env node
// Journey landing r375 — naming-voter ghost proof.
// Diagnostic seed 265110: Hazel exiled d12 (voiced in stream), yet
// Tariq's d14 namebeast sitting still listed Hazel as the backer of
// "The Loud Beast". Proposals outlive their proposers; the DEAD
// DON'T PUSH precedent (convoTopics r37) filters dead proposers from
// the render — exiled/fled proposers must not render as present
// voters either. Staged: seed 265110 setup, naming debate with a
// ghost-only proposal + a living proposal, exile the ghost, ask.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

(async () => {
  const lg = await loadGame({ seed: 265110, fullTelemetry: true });
  const Game = lg.Game;
  const lines = [];
  Game.say = (s) => lines.push(String(s));
  await setupGame(Game);
  const roster = Game.state.village.roster.slice();
  const ghost = roster.find(id => id !== Game.villagerId);
  const living = roster.find(id => id !== Game.villagerId && id !== ghost);
  const asker = roster.find(id => id !== Game.villagerId && id !== ghost && id !== living);
  const mid = Game.data.monsters[0].id;
  const e = Game.ensureMonsterEntry(mid);
  e.reported = true; e.namingKicked = true; e.namingKickSeq = 99;
  e.proposals = { [ghost]: 'The Loud Beast', [living]: 'Big Big' };
  Game.removeVillager(ghost, 'exiled');
  lines.length = 0;
  Game.askAbout(asker, 'namebeast', { inConvo: true });
  const line = lines.join('\n');
  console.log('RENDERED: ' + line);
  let fail = 0;
  if (/The Loud Beast/.test(line)) { console.log('FAIL ghost-only proposal still rendered'); fail++; }
  else console.log('PASS ghost-only proposal not rendered');
  if (!/Big Big/.test(line)) { console.log('FAIL living proposal missing'); fail++; }
  else console.log('PASS living proposal rendered');
  console.log(fail === 0 ? 'PROOF PASS' : 'PROOF FAIL');
  process.exit(fail === 0 ? 0 : 1);
})().catch(err => { console.error(err); process.exit(1); });
