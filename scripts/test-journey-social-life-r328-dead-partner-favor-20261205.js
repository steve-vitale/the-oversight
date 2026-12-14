#!/usr/bin/env node
// r328 Arm B proof: a promised favor whose partner is removed (killed)
// must close with the promise. Wild case: seed 45885, Thabo ambushed d8
// with a promised forage_help; promise kept='released' but favor stayed
// 'promised' d9-d54 — the outing seek attempted a dead partner 46 dawns
// (blocked-positioning 47/48 on that seed). Mantle handoff already
// reverts the favor (ledger.js); removeVillager + migrateDeadPromises
// left it zombie. Fix: favor -> 'moot' at both release sites.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');
let pass = 0, fail = 0;
const check = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (x ? ' :: ' + x : '')); } };
async function main() {
  const { Game } = await loadGame({ seed: 45885, mode: 'r328-dead-partner', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village, s = Game.state.scholar, day = s.day || 0;
  const living = (v.roster || []).filter(id => String(id) !== String(Game.villagerId) && !(Game.getPerson(id) || {}).dead);
  const mk = (vid, kind) => {
    const f = { id: 'r328-' + kind + '-' + vid, vid, kind, goal: 'feed', task: 'forage with them tomorrow',
      state: 'asked', askedDay: day, deadline: day + 2, line: '"x"', short: 'x' };
    Game.convoStoreFavor(f);
    const r = Game.convoFavorCommit(vid, f);
    if (!r || !r.ok) throw new Error('commit failed ' + JSON.stringify(r));
    return f;
  };
  // Case 1: partner killed -> promise released AND favor moot.
  const v1 = living[0], f1 = mk(v1, 'forage_help');
  Game.removeVillager(v1, 'ambushed');
  check('promise released on removal', ((v.promises || {})[v1] || {}).kept === 'released', JSON.stringify((v.promises || {})[v1]));
  check('favor moot on removal (not zombie promised)', f1.state === 'moot', 'state=' + f1.state);
  // Case 2 (control): living partner's promised favor untouched by another removal.
  const v2 = living[1], f2 = mk(v2, 'forage_help');
  const v3 = living[2];
  Game.removeVillager(v3, 'ambushed');
  check('control favor still promised', f2.state === 'promised', 'state=' + f2.state);
  check('control promise still open', !((v.promises || {})[v2] || {}).kept);
  // Case 3: migrateDeadPromises (old-save path) also closes the favor.
  const v4 = living[3], f4 = mk(v4, 'forage_help');
  const p4 = Game.getPerson(v4); if (p4) p4.dead = true;
  v.deathSeen = v.deathSeen || {}; v.deathSeen[v4] = true;
  const n = Game.migrateDeadPromises();
  check('migration released >=1', n >= 1, 'n=' + n);
  check('migration favor moot', f4.state === 'moot', 'state=' + f4.state);
  console.log(pass + '/' + (pass + fail) + ' passed');
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
