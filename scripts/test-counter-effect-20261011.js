#!/usr/bin/env node
// test-counter-effect-20261011.js: does performing a beast's trick change what
// the fight costs you?
//   the Moderator's trick is waiting (it mutes the verb you lean on);
//   the Highbeam Deer's is moving while it aims.
// (w16 2026-12-24: this used to load the game 40 times, assert nothing, and
// print every finished fight as "other", because it read the result from
// Game.tbfight after tbEnd had cleared it; and each wait cost it two turns. Now one load, prepared duels with
// nobody else in them, and the claim is asserted. That waiting LIFTS a mute is
// scripts/test-moderator-mute-policy-20261011.js; this is what it is worth.)
// The two-thirds limit was set after seeing the numbers: on seeds 5-9 waiting
// cost about 46% of leaning, and moving about 50% of standing still. It is room
// around those, not a figure anybody asked for.
// Usage: node scripts/test-counter-effect-20261011.js [seed]
'use strict';
const K = require('./godpath/lib'), T = K.reporter('counter-effect');
const HP = 5000; // enough that nobody falls: what is read is the health it cost

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const grid = Array.from({ length: 9 }, () => Array(9).fill('ground'));
  G.genDetail = () => grid; // open ground: no wall to hide a beam behind
  G.canSee = () => true;

  // the same prepared duel, one press a turn, for so many turns of ours
  const duel = (mid, turns, press) => {
    G.state.monsterCounters = {};
    G.state.scholar.health = 100;
    const m = K.fight(G, mid, { px: mid === 'moderator' ? 3 : 2, py: 4, mx: 5, my: 4, hp: HP });
    const f = G.tbfight, out = { turns: 0, violations: 0, learned: false, cost: 0 };
    for (let i = 0; i < turns && G.tbfight && !f.over && G.tbIsPlayerTurn(); i++) {
      m.hp = m.maxHp; // the beast stays whole too, so both ways last as long
      const round = f.round;
      press(m); // waiting ends the turn by itself: never spend a second one
      if (!f.over && f.round === round && G.tbIsPlayerTurn()) { const p = G.tbFighter('p'); p.moveLeft = 0; p.acted = true; G.tbAfterPlayerAction(); }
      out.turns++;
    }
    const p = f.fighters.find(x => x.key === 'p');
    out.cost = HP - Math.round(p.hp); out.violations = m.modViolations || 0; out.learned = !!(G.state.monsterCounters || {})[mid];
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    return out;
  };
  const lean = m => G.tbPlayerStrike(m.key);
  const quiet = () => G.tbPlayerWait();
  // sideways: the free square within this turn's steps that is farthest off
  // the line it is aiming down
  const sideways = m => {
    const p = G.tbFighter('p'), aimed = !!m.telegraph || G.tbBeamIsFiring();
    if (!aimed) return G.tbPlayerWait();
    const lane = new Set([...(G.tbDangerCells() || [])].map(c => Array.isArray(c) ? c.join(',') : c.cx != null ? c.cx + ',' + c.cy : String(c)));
    let best = null;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      if ((x === p.mx && y === p.my) || (x === m.mx && y === m.my)) continue;
      const path = G.findPath(p.mx, p.my, x, y);
      if (!path || !path.length || path.length > p.moveLeft) continue;
      const a = Math.atan2(p.my - m.my, p.mx - m.mx), b = Math.atan2(y - m.my, x - m.mx);
      const off = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) + (lane.has(x + ',' + y) ? -10 : 0);
      if (!best || off > best.off) best = { x, y, off };
    }
    return best ? G.tbPlayerMove(best.x, best.y) : G.tbPlayerWait();
  };
  const sum = (mid, turns, press, n) => { const o = { cost: 0, turns: 0, violations: 0, learned: 0 }; for (let i = 0; i < n; i++) { const d = duel(mid, turns, press); o.cost += d.cost; o.turns += d.turns; o.violations += d.violations; o.learned += d.learned ? 1 : 0; } return o; };

  T.section('the Moderator: silence is a verb it cannot moderate');
  const a = sum('moderator', 12, lean, 5), b = sum('moderator', 12, quiet, 5);
  T.ok('fixture: both duels ran their full length', a.turns === 60 && b.turns === 60, JSON.stringify([a, b]));
  T.ok('leaning on one verb is muted and counted against you; waiting never is', a.violations > 0 && b.violations === 0, JSON.stringify([a.violations, b.violations]));
  T.ok('waiting costs well under what leaning does (under two thirds of the health)', b.cost < a.cost * 2 / 3, JSON.stringify([a.cost, b.cost]));
  T.ok('and waiting is what teaches the trick', b.learned === 5 && a.learned === 0, JSON.stringify([a.learned, b.learned]));

  { const real = G.modVerbBlocked; G.modVerbBlocked = () => false; // control: nothing is ever muted
    const q = sum('moderator', 12, lean, 5); G.modVerbBlocked = real;
    T.ok('control: with no mute to break, leaning costs no such price', q.turns === 60 && b.cost >= q.cost * 2 / 3, JSON.stringify([q.cost, b.cost])); }

  T.section('the Highbeam Deer: move, do not stare');
  const c = sum('gallowdeer', 12, quiet, 5), d = sum('gallowdeer', 12, sideways, 5);
  T.ok('fixture: both duels ran their full length', c.turns === 60 && d.turns === 60, JSON.stringify([c, d]));
  T.ok('moving off the line it aims down costs well under standing in it (under two thirds)', c.cost > 0 && d.cost < c.cost * 2 / 3, JSON.stringify([c.cost, d.cost]));
  T.ok('and moving is what teaches the trick', d.learned === 5 && c.learned === 0, JSON.stringify([c.learned, d.learned]));
  // control: a step that stays on the line is a move too, and saves nothing
  const e = sum('gallowdeer', 12, m => { const p = G.tbFighter('p'); return G.tbPlayerMove(p.mx === 1 ? 2 : 1, 4); }, 5);
  T.ok('control: stepping back and forth along the line saves nothing like that', e.turns === 60 && e.cost >= c.cost * 2 / 3, JSON.stringify([e.turns, e.cost, c.cost]));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
