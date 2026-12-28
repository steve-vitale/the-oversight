#!/usr/bin/env node
// test-fight-system-stage.js — what the System reads into a fight grows with
// integrationStage, on the place screen's card as on the classic combat strip
// (app.js hudStage, ledger C11): stage 2 a known foe's exact health and the
// odds of its next move, stage 3 also the damage of the blow it winds up and
// the codex's trick. Below stage 2, or of a foe you do not know, nothing
// ("If you don't know, it doesn't show.").
//
//   node scripts/test-fight-system-stage.js
//   node scripts/test-fight-system-stage.js --control   # the scene ignores the stage: must fail
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('fight-system-stage' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9101 });
  if (CONTROL) Game.integrationStage = () => 0;
  // A gallowdeer winding up its Ocular Discharge, met at a given stage.
  const at = (integration, known) => {
    const mf = F.meet(Game, 'gallowdeer', { i: 0, known });
    if (integration == null) Game.state.systemArrived = false;
    else { Game.state.systemArrived = true; Game.state.scholar.integration = integration; }
    for (let g = 0; g < 30 && mf && !mf.telegraph && Game.tbfight && !Game.tbfight.over; g++) { if (Game.tbIsPlayerTurn()) Game.tbPlayerWait(); else Game.tbAdvance(); }
    const sc = Game.fightScene();
    return { mf, sc, foe: sc && sc.foes[0], stage: Game.integrationStage() };
  };
  const j = (x) => JSON.stringify(x);

  const s0 = at(null, true);
  T.ok('a known foe winds up on the card', !!(s0.mf && s0.mf.telegraph && s0.foe && s0.foe.known), j(s0.foe));
  T.ok('stage 0 (before the System): nothing of the System shows', s0.stage === 0 && s0.foe.system === null && s0.sc.intel === null, j({ stage: s0.stage, sys: s0.foe.system, intel: s0.sc.intel }));
  const s1 = at(20, true);
  T.ok('stage 1 (the overlay): still nothing read into it', s1.stage === 1 && s1.foe.system === null && s1.sc.intel === null, j(s1.foe.system));

  const s2 = at(50, true);
  const m2 = s2.mf;
  T.ok('stage 2: its exact health', s2.stage === 2 && s2.foe.system && s2.foe.system.hp === Math.round(m2.hp) && s2.foe.system.maxHp === Math.round(m2.maxHp), j(s2.foe.system));
  T.ok('stage 2: the odds of its next move, as the classic strip read them', s2.foe.system && s2.foe.system.odds && s2.foe.system.odds === Game.tbMoveOddsList(m2), j(s2.foe.system));
  T.ok('stage 2: no damage preview and no codex line yet', s2.foe.system && s2.foe.system.dmg === null && s2.sc.intel === null, j({ sys: s2.foe.system, intel: s2.sc.intel }));

  const s3 = at(90, true);
  const d = s3.mf.telegraph && s3.mf.telegraph.dmg;
  const dr = Array.isArray(d) ? `${d[0]}–${d[1]}` : String(d);
  T.ok('stage 3: what the blow it winds up would do', s3.stage === 3 && s3.foe.system && s3.foe.system.dmg === dr, j({ sys: s3.foe.system, dmg: d }));
  const ctr = (s3.mf.mdef || {}).counter || {};
  T.ok('stage 3: the codex\'s trick for it', typeof s3.sc.intel === 'string' && s3.sc.intel.indexOf(String(ctr.trick).replace(/\.$/, '')) >= 0, s3.sc.intel);

  const u3 = at(90, false);
  T.ok('stage 3, a foe you do not know: none of it shows', u3.foe && !u3.foe.known && u3.foe.system === null && u3.sc.intel === null, j({ known: u3.foe && u3.foe.known, sys: u3.foe && u3.foe.system, intel: u3.sc.intel }));
  T.ok('stage 3, unknown: health stays in words', u3.foe && u3.foe.hp === null && typeof u3.foe.look === 'string', j(u3.foe));

  // Reading the scene at stage 3 changes nothing.
  at(90, true);
  const snap = () => JSON.stringify([Game.tbfight.fighters.map(x => [x.key, x.hp, x.mx, x.my, x.telegraph]), Game.state.codex, Game.state.scholar.integration]);
  const before = snap();
  Game.fightScene(); Game.fightChoices();
  T.ok('reading the System\'s lines changes nothing', snap() === before);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
