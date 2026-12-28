#!/usr/bin/env node
// test-fight-table-finale.js — the Table's trial and the finale's three node
// fights on the place screen's card (ledger C11).
// - The Table's trial by combat (table-feared.js tableTrialByCombat): the
//   champion's fight is played on the card, the crew's tools are not offered
//   there (finaleCampaignButtons: heart only), and running says, before it is
//   pressed, that the trial is lost; run, the Table resumes it as lost.
// - The crew (node 1): on the card; running says who is still to face
//   (titans.js assaultLeaveNote, finale-campaign.js finaleStillToFace), and
//   with one of them down it names who is left.
// - The opening (node 2): on the card; running ends the assault.
// - The heart (node 3): the crew's tools (Red Pen, Leaked Script, Bad Note)
//   are choices when the engine's buttons would be live, each run through the
//   engine's own verb, one use each.
//
//   node scripts/test-fight-table-finale.js
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

(async () => {
  const T = K.reporter('fight-table-finale');
  const Game = await K.load({ seed: 9101 });
  const mine = () => { for (let g = 0; g < 40 && Game.tbfight && !Game.tbfight.over && !Game.tbIsPlayerTurn(); g++) Game.tbAdvance(); return Game.fightChoices(); };
  const by = (v, re) => ((v && v.choices) || []).filter(c => re.test(c.id));
  const j = (x) => JSON.stringify(x);

  // ---- the Table's trial ----
  K.newRun(Game);
  Game.tableTrialByCombat();
  const tf = Game.tbfight;
  T.ok('the trial by combat starts the champion\'s fight', !!tf && !!tf.tableTrial && Game.tableTrialFight());
  T.ok('it is played on the card', Game.fightInPlace());
  let v = mine();
  T.ok('the card is yours to play', v && v.mine && v.choices.length > 0);
  T.ok('the crew\'s tools are not offered in the trial', by(v, /tbFi(RedPen|LeakedScript|BadNote)/).length === 0, j(by(v, /tbFi/).map(c => c.id)));
  const run = by(v, /^escape:haul$/)[0];
  T.ok('running says the trial is lost, before it is pressed', run && /trial is lost/.test(run.promise) && run.check.losesTrial === true, run && run.promise);
  const tb0 = Game.tableState(), weak0 = tb0.weakened | 0, beat0 = tb0.beat | 0;
  if (run && run.check.clear) {
    const said = K.captureSays(Game);
    const r = Game.fightChoose(run.id);
    said.restore();
    const tb = Game.tableState();
    T.ok('run, the Table resumes it as a trial lost', r.ok && !Game.inCombat() && (tb.weakened | 0) > weak0 && !tb.trialPending && said.some(t => /TRIAL LOST/.test(t)), j({ ok: r.ok, weak: tb.weakened, weak0, said: said.filter(t => /TRIAL/.test(t)) }));
  } else T.ok('the run is clear on this seed', false, run && run.promise);

  // A wild fight's run says nothing of a trial.
  F.meet(Game, 'gallowdeer', { i: 0, known: true });
  v = mine();
  const wildRun = by(v, /^escape:haul$/)[0];
  T.ok('a wild fight\'s run says nothing of a trial', wildRun && !/trial/.test(wildRun.promise), wildRun && wildRun.promise);

  // ---- node 1: the crew ----
  F.meetTitan(Game, 'finale_crew', { i: 3, known: true });
  T.ok('the crew is played on the card', Game.fightInPlace());
  v = mine();
  let crun = by(v, /^escape:haul$/)[0];
  T.ok('running from the crew says who is still to face', crun && /Still to face: all three/.test(crun.promise), crun && crun.promise);
  const crew = Game.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive);
  if (crew.length >= 2) {
    crew[0].hp = 0; crew[0].alive = false;
    v = Game.fightChoices();
    crun = by(v, /^escape:haul$/)[0];
    const left = Game.finaleStillToFace(Game.tbfight);
    T.ok('with one of them down, it names who is left', crun && crun.promise.indexOf('Still to face: ' + left) >= 0 && !/all three/.test(crun.promise), j({ promise: crun && crun.promise, left }));
  } else T.ok('the crew is several bodies', false, j(crew.map(x => x.key)));

  // ---- node 2: the opening ----
  F.meetTitan(Game, 'finale_opening', { i: 4, known: true });
  T.ok('the opening is played on the card', Game.fightInPlace());
  v = mine();
  const orun = by(v, /^escape:haul$/)[0];
  T.ok('running from the opening ends the assault', orun && /assault ends/.test(orun.promise), orun && orun.promise);

  // ---- node 3: the heart, with the crew's tools ----
  F.meetTitan(Game, 'finale', { i: 5, known: true, hp: 4000 });
  T.ok('the heart is played on the card', Game.fightInPlace());
  const f = Game.tbfight;
  T.ok('the crew\'s tools came with you: one each', j(f.fiCrewSpoils) === j({ redpen: 1, script: 1, badnote: 1 }), j(f.fiCrewSpoils));
  v = mine();
  const note = by(v, /tbFiBadNote$/)[0];
  T.ok('the Bad Note is a choice', !!note, j(by(v, /act:sig/).map(c => c.id)));
  if (note) {
    const r = Game.fightChoose(note.id);
    T.ok('pressed, the engine takes the note (one use)', r.ok && f.fiCrewSpoils.badnote === 0, j({ r, sp: f.fiCrewSpoils }));
    v = mine();
    T.ok('the Bad Note is not offered again', by(v, /tbFiBadNote$/).length === 0);
  }
  // The Red Pen needs the sky's marked zones; the Leaked Script the title
  // card's countdown. Played on (holding still) until each is live.
  let sawPen = false, sawScript = false, usedPen = false, usedScript = false;
  for (let turn = 0; turn < 30 && Game.tbfight && !Game.tbfight.over && (!usedPen || !usedScript); turn++) {
    v = mine();
    if (!v || !v.mine) { T.note && T.note('loop: not mine at turn ' + turn); break; }
    const pen = by(v, /tbFiRedPen$/)[0], script = by(v, /tbFiLeakedScript$/)[0];
    if (pen) sawPen = true;
    if (script) sawScript = true;
    const press = (!usedPen && pen) || (!usedScript && script) || null;
    if (press) {
      const before = j(f.fiCrewSpoils);
      const r = Game.fightChoose(press.id);
      if (r.ok && j(f.fiCrewSpoils) !== before) { if (press === pen) usedPen = true; else usedScript = true; }
      continue;
    }
    Game.tbfight.fighters.filter(x => x.kind === 'player').forEach(p => { p.hp = p.maxHp; });
    const hold = by(v, /^end:/)[0];
    if (!hold) { console.log('loop: no hold at turn', turn, j(v.choices.map(c => c.id))); break; }
    Game.fightChoose(hold.id);
  }
  T.ok('the Red Pen is a choice once the sky marks zones, and the engine takes it', sawPen && usedPen && f.fiCrewSpoils.redpen === 0, j({ sawPen, usedPen, sp: f.fiCrewSpoils }));
  T.ok('the Leaked Script is a choice while the title card counts down, and the engine takes it', sawScript && usedScript && f.fiCrewSpoils.script === 0, j({ sawScript, usedScript, sp: f.fiCrewSpoils }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
