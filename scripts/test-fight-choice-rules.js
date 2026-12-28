#!/usr/bin/env node
// test-fight-choice-rules.js — the fight's choices tell what you know, and no
// more (ledger C11). On the real engine, through Game.fightChoices():
//   - a known counter is named on the choice that performs it (the choir
//     toad's shout; the first blow on the union rep), and an unknown one is
//     not named at all;
//   - the union rep behind its picket line (WALKOUT) is not offered as a
//     strike (the engine refuses that strike), and the scene says why;
//   - a foe's health is a number only once its attack is survived;
//   - the bots do not take a run the card says would finish them;
//   - which fights the place scene plays (Game.fightInPlace): a wild fight,
//     a titan with its muster and a titan alone; a fight at Haven too (raids
//     passed parity, fight-parity.js --cohort raid; design change on purpose,
//     C11 2026-12-27: was never at Haven).
//
//   node scripts/test-fight-choice-rules.js
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

(async () => {
  const T = K.reporter('fight-choice-rules');
  const Game = await K.load({ seed: 9301 });
  const quiet = Game.say;
  Game.say = () => {};
  const choices = () => Game.fightChoices().choices;
  const foeOf = (id) => Game.tbfight.fighters.find(x => x.kind === 'monster' && ((x.mdef || {}).id === id));

  // Counters: known (codex slain) vs unknown.
  F.meet(Game, 'belltoad', { i: 0, known: true, hp: 400 });
  const shout = choices().find(c => c.id === 'act:shout');
  const works = (c) => !!c.counter || /You know this works|What you know works/.test(`${c.known || ''} ${c.promise || ''}`);
  // The button says it on a line of its own (c.known), apart from the promise.
  const trick = (((foeOf('belltoad') || {}).mdef || {}).counter || {}).trick;
  T.ok('known choir toad: the shout says it is what works on it', !!(trick && shout && shout.counter === trick && shout.known === `You know this works: ${trick}.` && !!shout.promise), JSON.stringify(shout));
  T.ok('known choir toad: no other choice says so', choices().filter(works).map(c => c.id).join() === 'act:shout', JSON.stringify(choices().filter(works)));
  F.meet(Game, 'belltoad', { i: 0, known: false, hp: 400 });
  T.ok('unknown choir toad: nothing is named as what works', choices().some(c => c.id === 'act:shout') && !choices().some(works), JSON.stringify(choices().filter(works)));

  F.meet(Game, 'union_rep', { i: 1, known: true, hp: 400, kit: { weapon: 'hunting_spear' } });
  let rep = foeOf('union_rep');
  // Bring it within reach (the strike is what the counter names).
  const p = Game.tbFighter('p');
  rep.mx = p.mx + 1; rep.my = p.my;
  const first = choices().find(c => c.id === 'act:strike:' + rep.key);
  T.ok('known union rep: the first blow on it is named', !!(first && first.counter), JSON.stringify(first));
  // WALKOUT: the engine's own state at half health.
  rep.urWalkout = true;
  const v = Game.fightChoices();
  const row = v.scene.foes.find(f => f.key === rep.key);
  T.ok('the rep behind its picket line is not offered as a strike', !v.choices.some(c => c.id === 'act:strike:' + rep.key) && Game.tbPlayerStrike(rep.key) === false, v.choices.map(c => c.id).join(' '));
  T.ok('the scene says it is out of reach of a blow', !!(row && row.untouchable));

  // Health: words until known.
  F.meet(Game, 'gallowdeer', { i: 2, known: false, hp: 400 });
  const d0 = Game.fightScene().foes[0];
  F.meet(Game, 'gallowdeer', { i: 2, known: true, hp: 400 });
  const d1 = Game.fightScene().foes[0];
  T.ok('unknown: how it looks, no number', d0.hp === null && d0.look === 'unhurt', JSON.stringify(d0));
  T.ok('known: its health bar', typeof d1.hp === 'number' && !!d1.look, JSON.stringify(d1));

  // Where the place scene plays the fight.
  F.meet(Game, 'gallowdeer', { i: 3, known: true, hp: 400 });
  const wild = Game.fightInPlace();
  Game.map.px = Game.state.village.px ?? 4; Game.map.py = Game.state.village.py ?? 4;
  const haven = Game.fightInPlace();
  const said = [];
  Game.say = (t) => { said.push(String(t)); };
  F.meetTitan(Game, 'herald', { i: 4, known: true });
  Game.say = () => {};
  const titanMuster = Game.fightInPlace() && Game.tbfight.fighters.filter(x => x.kind === 'ally').length >= 10;
  T.ok('a muster\'s opening line does not say you are on your own', said.some(t => /allies join you/.test(t)) && !said.some(t => /on your own/.test(t)), said.filter(t => /join|own/.test(t)).join(' | '));
  said.length = 0;
  Game.say = (t) => { said.push(String(t)); };
  F.meet(Game, 'gallowdeer', { i: 12, known: true, hp: 400 });
  Game.say = () => {};
  T.ok('a lone fight still says you are on your own', said.some(t => /on your own/.test(t)), said.slice(0, 3).join(' | '));
  F.meetTitan(Game, 'nielsen', { i: 5, known: false, alone: true });
  const titanAlone = !!Game.tbfight && !Game.tbfight.over && Game.fightInPlace();
  F.meetTitan(Game, 'finale_crew', { i: 6, known: false });
  const piece = !!Game.tbfight && Game.fightInPlace();
  T.ok('a wild fight is played in the place', wild);
  T.ok('a fight at Haven is played in the place too', haven);
  T.ok('a titan with its muster is played in the place', titanMuster);
  T.ok('a titan alone is played in the place', titanAlone);
  T.ok('a campaign piece is played in the place', piece);
  T.ok('the families played there include titans (6)', (Game.fightFamilies || []).includes(6), JSON.stringify(Game.fightFamilies));
  // The signature's pinned lines are signs on the card (sig_signs): the
  // focus group's ratings, as the grid pins them.
  F.meet(Game, 'focus_group', { i: 7, known: true, hp: 400 });
  let signs = [];
  for (let g = 0; g < 12 && Game.tbfight && !Game.tbfight.over && !signs.length; g++) {
    const v = Game.fightChoices();
    signs = (v.scene && v.scene.signs) || [];
    if (signs.length) break;
    if (v.mine) Game.fightChoose('end:hold'); else Game.tbAdvance();
  }
  T.ok('the focus group\'s ratings are a sign on the card', signs.some(t => /RATINGS/.test(t) && /LOVE/.test(t) && /HATE/.test(t)), JSON.stringify(signs));
  T.ok('a fight without a pinned line has no signs', (() => { F.meet(Game, 'gallowdeer', { i: 8, known: true, hp: 400 }); return (Game.fightChoices().scene.signs || []).length === 0; })());
  // Hidden counters are pinned signs once its attack has been survived,
  // never before (coordinator from canon: "If you don't know, it doesn't
  // show"). Read at your second turn (the first after its hook has run).
  const signsAt = (mid, known, i) => {
    F.meet(Game, mid, { i, known, hp: 400 });
    let seen = null, mine = 0;
    for (let g = 0; g < 14 && Game.tbfight && !Game.tbfight.over; g++) {
      const v = Game.fightChoices();
      if (!v.mine) { Game.tbAdvance(); continue; }
      if (++mine === 2) { seen = v.scene.signs || []; break; }
      Game.fightChoose('end:hold');
    }
    if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    return (seen || []).join(' | ');
  };
  const fgK = signsAt('focus_group', true, 9), fgU = signsAt('focus_group', false, 9);
  T.ok('known focus group: its boredom count is a sign', /BORED: \d\/3/.test(fgK), fgK);
  T.ok('unknown focus group: no boredom count', /RATINGS/.test(fgU) && !/BORED/.test(fgU), fgU);
  const rdK = signsAt('redactor', true, 10), rdU = signsAt('redactor', false, 10);
  T.ok('known redactor: how quiet you have been is a sign', /QUIET: \d\/2|STARVING/.test(rdK), rdK);
  T.ok('unknown redactor: no quiet count', !/QUIET|STARVING/.test(rdU), rdU);
  const tsK = signsAt('timeslot', true, 11), tsU = signsAt('timeslot', false, 11);
  T.ok('known timeslot: the venue and the boring count are a sign', /NOW: .*BORING/.test(tsK), tsK);
  T.ok('unknown timeslot: no venue sign', !/NOW:/.test(tsU), tsU);
  // The choice player spends food on abilities where the grid player
  // would (capable.js ACTION_PLAN fed only what the card shows).
  const B = require('./lib/fight-choice-bot');
  let pressed = [];
  for (const mid of ['gallowdeer', 'hushwolf', 'bulldozer']) {
    F.meet(Game, mid, { i: 13, known: true, hp: 400, late: true });
    if (!Game.tbfight) continue;
    pressed = pressed.concat(B.drive(Game, B.state()).log.filter(id => /^act:ability:/.test(id)));
    if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
    if (Game.over) Game.over = false;
  }
  T.ok('the choice player uses its food-priced abilities', pressed.length > 0, JSON.stringify(pressed));
  // Playing to the count: a choice player who knows the focus group holds
  // still until it is bored out (its sign says how far along it is).
  F.meet(Game, 'focus_group', { i: 14, known: true, hp: 400 });
  const fgf = Game.tbfight;
  const fgLog = fgf ? B.drive(Game, B.state()).log : [];
  T.ok('a known focus group is bored out by a player who holds still', !!fgf && fgf.over && fgf.result === 'routed', (fgf && fgf.result) + ' ' + fgLog.join(' '));
  if (Game.over) Game.over = false;
  // The same rule on a card alone: while the boredom count is pinned, the
  // choice player holds still rather than dodge or strike.
  const fake = (signs) => {
    const pressedIds = [];
    const v = { mine: true, round: 3, moveLeft: 3, acted: false, choices: [
      { id: 'move:clear', group: 'move', label: 'Out of its attack', promise: '' },
      { id: 'act:strike:m_0', group: 'act', label: 'Strike', promise: '' },
      { id: 'end:hold', group: 'end', label: 'Hold still', promise: '' }],
      scene: { foes: [{ key: 'm_0', dist: 1, look: 'unhurt', hp: null }], allies: [], you: { hp: 100, maxHp: 100, kcal: 2000 }, signs } };
    B.turn({ fightChoices: () => v, fightChoose: (id) => { pressedIds.push(id); return { ok: true }; } }, B.state());
    return pressedIds[0];
  };
  T.ok('a pinned boredom count: the choice player holds still', fake(['RATINGS — LOVE: STRIKE · BORED: 1/3 (three boring rounds and they leave)']) === 'end:hold');
  T.ok('no count pinned: it dodges first', fake([]) === 'move:clear');
  // A way out the card says would finish you is not one (check.finishes).
  {
    const PL = require('./policies/playloop');
    const card = (finishes, back) => ({ mine: true, round: 3, moveLeft: 3, acted: true, choices: [
      { id: 'escape:haul', group: 'escape', promise: 'It gets a free blow.', check: { clear: true, blows: ['m_0'], finishes } },
      { id: 'escape:drop', group: 'escape', promise: 'It gets a free blow.', check: { clear: true, blows: ['m_0'], finishes } },
      back && { id: 'move:back', group: 'move', promise: '3 steps. 4 squares off, out of its reach: no free blow if you run.' },
      { id: 'end:done', group: 'end', promise: '' }].filter(Boolean),
      scene: { foes: [{ key: 'm_0', name: 'Stranger', dist: 1, look: 'unhurt', hp: null }], allies: [], you: { hp: 25, maxHp: 100, kcal: 2000 }, signs: [] } });
    const by = (who, v) => {
      const got = [], api = { fightChoices: () => v, fightChoose: (id) => { got.push(id); return { ok: true }; } };
      const was = process.env.PL_NOSTRANGER; delete process.env.PL_NOSTRANGER;
      try {
        if (who === 'choice') B.turn(api, B.state());
        if (who === 'stranger') PL.sense.strangerRun(api, { plStrangerFeared: true }, v);
        if (who === 'averse') PL.averse.averseRun(api, { arm: 'fightaverse' }, v);
      } finally { if (was != null) process.env.PL_NOSTRANGER = was; }
      return got[0] || '';
    };
    for (const who of ['choice', 'stranger', 'averse']) {
      T.ok(who + ': steps out of reach before a run that would finish it', by(who, card(true, true)) === 'move:back', by(who, card(true, true)));
      T.ok(who + ': with nowhere to step, it does not run to its death', !/^escape:/.test(by(who, card(true, false))), by(who, card(true, false)));
      T.ok(who + ': control: a run it would live through is taken', by(who, card(false, false)) === 'escape:haul', by(who, card(false, false)));
    }
    // On a real card: beside the Editor, its blow felt.
    F.meet(Game, 'editor', { i: 15, known: true, hp: 1600 });
    const ed = foeOf('editor'), me = Game.tbFighter('p');
    ed.mx = me.mx + 1; ed.my = me.my; ed.telegraph = null; Game.state.scholar.equipped = {};
    const out = (hp) => { me.hp = Game.state.scholar.health = hp; return { card: choices().filter(c => c.group === 'escape' && c.check.blows.length), ways: B.waysOut(choices()).filter(c => c.check.blows.length) }; };
    const dying = out(35), whole = out(100);
    T.ok('the real card: at 35 health beside the Editor no run past it is a way out', dying.card.length > 0 && dying.card.every(c => c.check.finishes) && !dying.ways.length, JSON.stringify(dying.card.map(c => c.promise)));
    T.ok('control: at 100 health the same runs are', whole.card.length > 0 && whole.ways.length === whole.card.filter(c => c.check.clear).length && whole.ways.length > 0, JSON.stringify(whole.card.map(c => c.promise)));
  }
  if (Game.tbfight && !Game.tbfight.over) Game.tbEnd('fled');
  Game.say = quiet;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
