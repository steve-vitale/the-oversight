#!/usr/bin/env node
// test-board-line-honesty.js — "cleared the board" is said only when true
// (2026-12-23).
//
// Under the exam calendar (1ade0a9617, Steve 2026-12-18 "Calendar, early
// call") wave 3 opens by date whether or not Haven finished the acts before
// it. Two beats still opened with "the board is cleared":
//   - game.js scalePointerW4 (the producers): "CLEARED THE BOARD! Every last
//     one of them — ON CAMERA!"
//   - scaleDiscovery.js _sdNextAct (the System): "You've cleared the board"
// Both now say it only when every act before the current one is mastered
// (waveMastered: its bar met and its held places cleared). Otherwise the same
// beat fires, names the schedule, and still points to the bigger stage. The
// flags, the echo day and the asks are the same either way.
//
// Cases, each for both beats: the act opens by date with the board uncleared
// (no "cleared" claim); the board mastered (the cleared line). Control: the
// same uncleared game with waveMastered forced true says the cleared line,
// so the check reads mastery, not luck. Mutants: board-line-w4-always-cleared,
// board-line-nextact-always-cleared.
'use strict';
const H = require('./sim-harness.js');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
}
const CLAIM = /cleared the board|CLEARED THE BOARD/i;

async function fresh(seed) {
  const { Game } = await H.loadGame({ seed });
  await H.setupGame(Game);
  const said = [];
  Game.say = (...a) => { said.push(a.map(String).join(' ')); };
  Game.state.systemArrived = true;
  Game.state.waveCalendar = { arrived: {}, called: {}, calls: [], callSaid: {} };
  Game.state.scholar.day = Game.waveCalendarDay(3);
  return { Game, said };
}

// Master wave w by its causes: kills of its own kinds to the bar, then its
// held places cleared.
function master(Game, w) {
  const bar = (Game.waveLedgerCfg().barsPerWave || {})[w] | 0;
  const kinds = (Game.data.monsters || []).filter(m => (m.wave | 0) === w).map(m => m.id);
  for (const id of kinds) {
    if (Game.waveLedgerPoints(w) >= bar) break;
    Game.recordWaveKill(id); Game.recordWaveKill(id);
  }
  for (const p of Game.heldEnsure()) if ((p.cohort | 0) === w && !p.cleared) p.cleared = { day: Game.state.scholar.day, by: null, how: 'test', who: null };
  return Game.waveMastered(w).ok;
}

function beat4(Game, said) {
  said.length = 0;
  Game.state._scalePtrW4 = false;
  Game.scalePointerW4();
  return said.slice();
}
function nextAct(Game, said) {
  said.length = 0;
  Game.state._scalePtrW4 = false;
  const d = Game._sd();
  delete d.nextAct;
  Game._sdNextAct();
  return said.slice();
}

(async () => {
  // ---- 1. opened by date, board uncleared ----
  console.log('== 1. the act opens by date with the board uncleared ==');
  {
    const { Game, said } = await fresh(20261223);
    ok('precondition: wave 3 is open by date', Game.unlockedWave() === 3, 'wave=' + Game.unlockedWave());
    ok('precondition: waves 1 and 2 not mastered', !Game.waveMastered(1).ok && !Game.waveMastered(2).ok);
    ok('precondition: the System is up for the next-act beat', Game._sdSystemUp());
    const day = Game.state.scholar.day;
    const l4 = beat4(Game, said);
    console.log('    w4: ' + l4.join('\n    w4: '));
    ok('beat 4 fires its two lines', l4.length === 2, String(l4.length));
    ok('beat 4 claims no cleared board', !l4.some(s => CLAIM.test(s)), l4[0]);
    ok('beat 4 says the act came on schedule and the board is not cleared', /right on schedule/.test(l4[0]) && /NOT cleared/.test(l4[0]), l4[0]);
    ok('beat 4 keeps its ask', /ONE fire is a tiny stage/.test(l4[1] || ''), l4[1]);
    ok('beat 4 keeps its echo day', Game.state._scalePtrW4EchoDay === day + 1, String(Game.state._scalePtrW4EchoDay));
    const ln = nextAct(Game, said);
    console.log('    next: ' + ln.join('\n    next: '));
    ok('next-act fires one System line and keeps its codex note',
      ln.filter(s => /^◈ SYSTEM/.test(s)).length === 1 && ln.some(s => /Codex: The System wants a bigger stage/.test(s)), String(ln.length));
    ok('next-act claims no cleared board', !ln.some(s => CLAIM.test(s)), ln[0]);
    ok('next-act says the act came on schedule and the board is not cleared', /ON SCHEDULE/.test(ln[0] || '') && /ISN'T cleared/.test(ln[0] || ''), ln[0]);
    ok('next-act still points to the bigger stage', /BIGGER STAGE/.test(ln[0] || '') && /Get me a network/.test(ln[0] || ''), ln[0]);
    ok('next-act keeps its flag', !!Game._sd().nextAct);

    // control: the same game with mastery forced true says the cleared line
    const realM = Game.waveMastered;
    Game.waveMastered = function (w) { const r = realM.call(this, w); r.ok = true; return r; };
    let c4, cn;
    try { c4 = beat4(Game, said); cn = nextAct(Game, said); } finally { Game.waveMastered = realM; }
    ok('control: with mastery read true, beat 4 says the cleared line', CLAIM.test(c4[0] || ''), c4[0]);
    ok('control: with mastery read true, next-act says the cleared line', CLAIM.test(cn[0] || ''), cn[0]);
  }

  // ---- 2. the board mastered ----
  console.log('== 2. every act before this one mastered ==');
  {
    const { Game, said } = await fresh(20261223);
    ok('waves 1 and 2 mastered by kills and cleared places', master(Game, 1) && master(Game, 2),
      JSON.stringify([Game.waveMastered(1), Game.waveMastered(2)]));
    const l4 = beat4(Game, said);
    ok('beat 4 says CLEARED THE BOARD', /CLEARED THE BOARD! Every last one of them/.test(l4[0] || ''), l4[0]);
    ok('beat 4 keeps its ask', /ONE fire is a tiny stage/.test(l4[1] || ''), l4[1]);
    const ln = nextAct(Game, said);
    ok("next-act says you've cleared the board", /You've cleared the board — the cameras are FED/.test(ln[0] || ''), ln[0]);
    ok('next-act still points to the bigger stage', /BIGGER STAGE/.test(ln[0] || ''), ln[0]);
  }

  // ---- 3. one act left: wave 1 mastered, wave 2 not ----
  console.log('== 3. half a board is not a cleared board ==');
  {
    const { Game, said } = await fresh(20261223);
    ok('wave 1 mastered, wave 2 not', master(Game, 1) && !Game.waveMastered(2).ok);
    const l4 = beat4(Game, said), ln = nextAct(Game, said);
    ok('neither beat claims a cleared board', !l4.concat(ln).some(s => CLAIM.test(s)), l4[0] + ' | ' + ln[0]);
  }

  console.log(`\nboard-line honesty: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
