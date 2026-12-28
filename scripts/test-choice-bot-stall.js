#!/usr/bin/env node
// test-choice-bot-stall.js — the fight-choice bot does not stall a fight it
// is fighting alone (scripts/lib/fight-choice-bot.js, STALLED).
//
// The case (seed 9404, the first Haven fight the card took, lead c17297c224):
// the bearer alone against one Hushpuppy. Every turn its Harass showed it
// would land next, so the bot stepped back out of reach; a Harass follows its
// target, so the step saved nothing. With nothing to strike it threw sand or
// held still, for 50 rounds, and went down with the wolf unhurt. The grid
// player struck and won in 4 rounds.
//
// This test is a scripted card: the same choices the trace showed (a step
// back that takes you out of reach, a close that brings you back, the strike
// only in reach, Pocket Sand, Hold still), the blow always landing next, and
// the foe's look dropping only when struck. It checks:
//   - alone, the bot strikes within a few turns and the foe weakens;
//   - FB_NOSTALL=1 (the old bot) never strikes: the failing control;
//   - with somebody beside you, it is not read as stalled (the old play);
//   - while playing to a count (BORED), it still holds still.
//
//   node scripts/test-choice-bot-stall.js
'use strict';
const K = require('./godpath/lib');
const B = require('./lib/fight-choice-bot');

// A scripted fight. o.allies: people beside you; o.signs: the foe's signs.
function play(o) {
  o = o || {};
  const looks = ['unhurt', 'hurt', 'badly hurt', 'staggering', 'nearly down'];
  const F = { round: 1, dist: 1, moveLeft: 3, acted: false, hits: 0, hp: 93, kcal: 1400, presses: [] };
  const view = () => {
    const inReach = F.dist <= 1;
    const ch = [];
    if (F.moveLeft > 0) {
      if (F.dist > 1) ch.push({ id: 'move:close:m_0', group: 'move', promise: 'Closer.' });
      ch.push({ id: 'move:back', group: 'move', promise: 'A step back.' });
      ch.push({ id: 'move:side:left', group: 'move', promise: 'A step aside.' });
    }
    if (!F.acted) {
      if (inReach) ch.push({ id: 'act:strike:m_0', group: 'act', promise: 'Strike.' });
      ch.push({ id: 'act:ability:pocket_sand.throw_sand:m_0', group: 'act', promise: 'Ability.', cost: { kcal: 40 } });
      ch.push({ id: 'end:hold', group: 'end', promise: 'Hold still.' });
    } else ch.push({ id: 'end:done', group: 'end' });
    ch.push({ id: 'escape:haul', group: 'escape', risky: true, check: { clear: false, blows: [{}], finishes: false, leavesHaven: true }, promise: '' });
    return {
      mine: true, round: F.round, acted: F.acted, moveLeft: F.moveLeft, blocked: {}, choices: ch,
      scene: {
        you: { hp: F.hp, maxHp: 100, kcal: F.kcal },
        foes: [{ key: 'm_0', id: 'hushwolf', name: 'Hushpuppy', dist: F.dist, dx: -F.dist, dy: 0, look: looks[Math.min(4, F.hits)], feel: 'it feels wrong', statuses: [],
          tell: { winding: true, firing: false, landsNext: true, name: 'Harass', beam: false } }],
        allies: o.allies ? [{ key: 'v_a', kind: 'villager', hp: 1, dist: 1, dx: 1 }] : [], signs: o.signs || [],
      },
    };
  };
  const endTurn = () => { F.round++; F.moveLeft = 3; F.acted = false; F.hp -= 5; F.dist = Math.min(F.dist, 2); };
  const P = {
    fightChoices: view,
    fightChoose: (id) => {
      F.presses.push(id);
      // A step back out of reach spends the turn's movement, as it often did
      // in the trace (moveLeft 5 -> 0): no step left to come back in.
      if (id === 'move:back') { F.dist += 1; F.moveLeft = 0; }
      else if (id === 'move:side:left') F.moveLeft = Math.max(0, F.moveLeft - 1);
      else if (id === 'move:close:m_0') { F.dist = 1; F.moveLeft = Math.max(0, F.moveLeft - 1); }
      else if (id === 'act:strike:m_0') { F.hits++; F.acted = true; }
      else if (/^act:ability:/.test(id)) { F.acted = true; F.kcal -= 40; }
      else if (/^end:/.test(id)) endTurn();
      return { ok: true };
    },
  };
  const st = B.state({});
  for (let g = 0; g < 200 && F.round <= 12 && F.hits < 4; g++) {
    const r0 = F.round, n0 = F.presses.length;
    const ok = B.turn(P, st);
    if (!ok || F.presses.length === n0) { if (F.round === r0) endTurn(); }
  }
  return { F, st };
}

(async () => {
  const T = K.reporter('choice-bot-stall');
  const strikes = (F) => F.presses.filter(x => x === 'act:strike:m_0').length;

  const fix = play();
  T.ok('alone, the bot strikes and the foe weakens within 12 rounds', fix.F.hits >= 2, `hits ${fix.F.hits}, presses ${fix.F.presses.slice(0, 24).join(' ')}`);
  T.ok('alone, the first strike comes by round 5', (() => { let r = 1; for (const x of fix.F.presses) { if (x === 'act:strike:m_0') return r <= 5; if (/^end:/.test(x)) r++; } return false; })(), fix.F.presses.slice(0, 24).join(' '));
  T.ok('the stall was read (st.stalls counted)', (fix.st.stalls || 0) > 0, `stalls ${fix.st.stalls}`);

  process.env.FB_NOSTALL = '1';
  const old = play();
  delete process.env.FB_NOSTALL;
  T.ok('control: the old bot (FB_NOSTALL=1) never strikes in 12 rounds', strikes(old.F) === 0, `strikes ${strikes(old.F)}, presses ${old.F.presses.slice(0, 24).join(' ')}`);

  const party = play({ allies: true });
  T.ok('with somebody beside you it is not read as stalled', !(party.st.stalls > 0), `stalls ${party.st.stalls}`);
  T.ok('with somebody beside you it plays as before (no strike either way)', strikes(party.F) === strikes((() => { process.env.FB_NOSTALL = '1'; const r = play({ allies: true }); delete process.env.FB_NOSTALL; return r; })().F), `strikes ${strikes(party.F)}`);

  const bored = play({ signs: ['BORED: 1/3'] });
  T.ok('playing to a count it still holds still (not read as stalled)', !(bored.st.stalls > 0) && bored.F.presses.includes('end:hold'), `stalls ${bored.st.stalls}`);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
