#!/usr/bin/env node
// test-journey-crisis-r355-label-letlie-20261212.js — PROOF (Lane B crisis r355).
// r348 filed: (1) raw thread id 'crisis' spoken as topic noun ("Still on
// crisis", "Good — crisis, settled") because convoTopicLabel's base map
// has no crisis entry; (2) S2 letlie offered while a trial vote pends, so
// one sitting can park a case dormant then vote guilty (14722 d10).
// GREEN = crisis thread labels 'that raid' on every surface incl. stored
// old labels; letlie absent while vote pends (vote still offered), present
// as control when no vote pends. RED pre-fix = A/B/C/E fail.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

async function main() {
  const { Game } = await loadGame({ seed: 228101, mode: 'crisis-r355-proof' });
  await setupGame(Game, 'Spokane, Washington');
  const sid = Game.villagerId;
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== sid);
  const vid = roster[0];
  let fails = 0;
  const fail = (m) => { console.log('FAIL: ' + m); fails++; };

  // (A) fresh label.
  const a = Game.convoTopicLabel(vid, 'crisis');
  console.log('(A) convoTopicLabel crisis:', a);
  if (a !== 'that raid') fail('crisis thread label is not "that raid"');

  // (B) stored old label (ledger/save carrying label 'crisis').
  const b = Game.convoThreadAbout(vid, 'crisis', 'crisis');
  console.log('(B) convoThreadAbout stored crisis:', b);
  if (b !== 'that raid') fail('stored crisis label not remapped');

  // (C) open-thread resume label with stored label.
  const c = Game.convoOpenThreadLabel(vid, { tid: 'crisis', label: 'crisis' });
  console.log('(C) convoOpenThreadLabel stored crisis:', c);
  if (c !== 'that raid') fail('open-thread crisis label not remapped');

  // (D) controls unchanged.
  const d1 = Game.convoTopicLabel(vid, 'table');
  const d2 = Game.convoThreadAbout(vid, 'personal', 'themselves');
  console.log('(D) controls table/personal:', d1, '/', d2);
  if (d1 !== 'the table') fail('table label changed');
  if (d2 !== 'your story') fail('personal label changed');

  // (E/F) S2 menu: fabricated open case, vote pending vs not.
  const bs = Game.betrayalState();
  bs.cases = bs.cases || [];
  const cs = {
    id: 'case_r355', status: 'open', charge: 'theft',
    target: roster[1], accused: [roster[2]], accuser: roster[3],
    playerRole: 'investigator', knownToPlayer: true, flipped: null,
    foundBribes: [], exposedBribes: [], siteExamined: true,
    witnessesNamed: true, trial: { awaitingPlayerVote: true },
  };
  bs.cases.push(cs);
  const ids = () => Game.betrayalChoices(vid).map(x => x.id);
  const e = ids();
  console.log('(E) menu while vote pends:', e.filter(x => /letlie|vote/.test(x)).join(' ') || '(none)');
  if (e.includes('betrayal:letlie:case_r355')) fail('letlie offered while trial vote pends');
  if (!e.includes('betrayal:vote_guilty:case_r355')) fail('vote_guilty missing while vote pends (control)');

  cs.trial = null;
  const f = ids();
  console.log('(F) menu no vote pending:', f.filter(x => /letlie|vote/.test(x)).join(' ') || '(none)');
  if (!f.includes('betrayal:letlie:case_r355')) fail('letlie missing when no vote pends (control)');

  console.log(fails ? `RESULT: ${fails} FAILURE(S)` : 'RESULT: ALL PASS');
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
