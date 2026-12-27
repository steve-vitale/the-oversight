// scripts/lib/stood-alone.js — in which fights did the bearer end up standing
// alone, after somebody of theirs had stood there too? Read-only: it draws
// nothing and changes nothing. It counts whatever took the others (down, ran,
// went back of their own accord), so a game without ofUse.js, where nobody
// goes back, is counted by the same rule. The recorder it replaces counted
// only fights in which somebody had gone back, so its "before" was always 0.
//   attach(Game, done)   done(row) once per fight that somebody shared
//   row: {day, vs, rounds, ours, aloneRounds, alone, down, ran, back, bDead}
// As a preload, on any frozen copy of the game (it loads that copy's harness):
//   STOOD_ALONE=<file> node -r <this file> scripts/endgame-reach.js
'use strict';
const fs = require('fs'), path = require('path');
const up = q => !!q && q.alive !== false && !q.fled && q.hp > 0;
const ours = f => f.fighters.filter(q => q.kind === 'villager' || q.kind === 'ally');
const foes = f => f.fighters.filter(q => q.kind === 'monster' || q.kind === 'hostile');

function attach(Game, done) {
  let F = null, row = null;
  const alone = f => ours(f).length > 0 && !ours(f).some(up) && up(f.fighters.find(q => q.key === 'p'));
  function close() {
    if (!row) return;
    const l = ours(F), p = F.fighters.find(q => q.key === 'p'), r = row;
    row = null;
    if (!l.length) return;
    r.rounds = F.round; r.ours = l.length;
    r.back = l.filter(q => q.wentBack).length;
    r.ran = l.filter(q => q.fled && !q.wentBack).length;
    r.down = l.filter(q => !q.fled && !up(q)).length;
    // The last of them may go in the round the fight ends: that is alone too,
    // if there was still something to face.
    r.alone = r.aloneRounds > 0 || (alone(F) && foes(F).some(up));
    r.bDead = !p || p.alive === false || p.hp <= 0;
    done(r);
  }
  function meet(f) {
    if (!f || f === F) return;
    close();
    F = f;
    row = { day: ((Game.state || {}).scholar || {}).day, vs: [...new Set(foes(f).map(q => q.monsterId || (q.mdef || {}).id || q.kind))].slice(0, 3).join('+'), aloneRounds: 0 };
  }
  for (const n of ['tbVillagerTurn', 'tbMonsterTurn', 'tbRoundWrap']) {
    const was = Game[n];
    if (typeof was !== 'function') throw new Error('stood-alone: the game has no ' + n);
    Game[n] = function () {
      const f = Game.tbfight;
      meet(f);
      if (n === 'tbRoundWrap' && f && row && foes(f).some(up) && alone(f)) row.aloneRounds++;
      return was.apply(this, arguments);
    };
  }
  return { close };
}
module.exports = { attach };

if (process.env.STOOD_ALONE) {
  const H = require(path.join(process.cwd(), 'scripts/sim-harness.js')), load = H.loadGame;
  H.loadGame = async function () {
    const r = await load.apply(this, arguments);
    const s = attach(r.Game, row => fs.appendFileSync(process.env.STOOD_ALONE, JSON.stringify(row) + '\n'));
    process.on('exit', s.close);
    return r;
  };
}
