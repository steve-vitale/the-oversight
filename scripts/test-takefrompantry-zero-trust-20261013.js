#!/usr/bin/env node
// test-takefrompantry-zero-trust-20261013.js — PROOF (journey-succession 2026-10-13):
// takeFromPantry / takeFromPantryBulk's "taking without giving" -2 trust path used
//   v.trust[vid] = Math.max(0, (v.trust[vid] || 15) - 2)
// When trust was EXACTLY 0, `0 || 15` resurrected it to 15, so the take set it to
// 13: a hated leader could never stay hated — every pantry take bounced 0 -> 13.
// (Seen live: seed 1101, Ji's trust cycled 0->13->11->...->0->13 for 40 days.)
// The codebase already fixed this pattern in bumpTrust and in the revoke path
// directly below ("a real 0 must stay 0"); the two take paths were missed.
// Fix: `v.trust[vid] === undefined ? 15 : v.trust[vid]`.
// 2026-10-20 (sim-thiefcooldown-b): the test's trip fixture updated for the
// fair-share-rate bar (see above); the doctrine assertions are unchanged.
// 2026-12-25 (w9): the take's notice is no longer a silent -2 in the take
// paths. It is pantryTakeJudge's (foodStore.js, agent decision 2026-12-24,
// OPEN-QUESTIONS.md): someone at Haven who saw a take past the day's
// allowance (a day's food plus the stores' plenty) says so, trust -2. The
// doctrine is pinned there now: a real 0 stays 0 and never comes back as 15,
// unset counts as 15, never below 0, ordinary eating (within the allowance)
// is never theft, and nobody near means nobody reacts. The single and bulk
// take paths are still driven for real; the judge is also called directly.
// Exit 0 = green, 1 = failure. RED-verified on pristine game.js.
'use strict';
const { loadGame, setupGame } = require('./sim-harness');

let fails = 0;
function check(id, ok, detail) {
  console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id}${detail ? ' -- ' + detail : ''}`);
  if (!ok) fails++;
}

function stockPantry(Game) {
  const v = Game.state.village;
  v.pantry = v.pantry || [];
  v.pantry.push({ name: 'Test Stew', kcalEach: 400, units: 10, kg: 0.01, foodState: 'cooked', edible: true });
  return v.pantry.length - 1;
}
// light pack so the carry-capacity guard never interferes with the trust logic
function lightPack(Game) { Game.state.scholar.inventory = []; }

(async () => {
  const { Game } = await loadGame({ seed: 4242, mode: 'test-zero-trust' });
  Game.say = () => {}; Game.sysSay = () => {};
  await setupGame(Game);
  const v = Game.state.village;
  const vid = Game.villagerId;
  v.trust = v.trust || {};
  v.takes = v.takes || {}; v.gives = v.gives || {};
  // PREPARED: one resident of Haven watches, the take is made in the hall,
  // and nobody confronts (theftConfrontation is the louder, separate voice;
  // when it speaks the judge stays quiet, tested in its own test).
  const watcher = (v.roster || []).find(id => id !== vid);
  const seeing = () => [watcher];
  Game.witnesses = seeing;
  Game.havenStoresAccess = () => 'inside';
  Game.theftConfrontation = () => false;
  const day = () => Game.state.scholar.day || 0;
  // the day's allowance: 0 means any take goes past it; a big one, none does
  const allowance = (a) => { v.takeDay = { day: day(), taken: 0, allow: a, past: false }; };
  check('scene: someone at Haven to see the take', !!watcher, String(watcher));

  // 1. THE BUG: trust exactly 0 must stay 0 (never 15 - 2 = 13)
  allowance(0); v.trust[vid] = 0;
  const j1 = Game.pantryTakeJudge(400, false);
  check('zero-trust stays zero (judge, seen)', v.trust[vid] === 0 && j1 && j1.by === watcher, `trust=${v.trust[vid]} (pre-fix: 13)`);
  lightPack(Game); allowance(0); v.trust[vid] = 0;
  Game.takeFromPantry(stockPantry(Game));
  check('zero-trust stays zero (single take, seen)', v.trust[vid] === 0, `trust=${v.trust[vid]}`);

  // 2. seen past the allowance: 10 -> 8
  allowance(0); v.trust[vid] = 10;
  Game.pantryTakeJudge(400, false);
  check('ten becomes eight (judge, seen)', v.trust[vid] === 8, `trust=${v.trust[vid]}`);
  lightPack(Game); allowance(0); v.trust[vid] = 10;
  Game.takeFromPantry(stockPantry(Game));
  check('ten becomes eight (single take, seen)', v.trust[vid] === 8, `trust=${v.trust[vid]}`);

  // 3. unset counts as 15 -> 13
  allowance(0); delete v.trust[vid];
  Game.pantryTakeJudge(400, false);
  check('unset counts as 15, then -2', v.trust[vid] === 13, `trust=${v.trust[vid]}`);

  // 4. bulk path: zero stays zero (and the take really happened)
  lightPack(Game); allowance(0); v.trust[vid] = 0;
  const bi = stockPantry(Game);
  const unitsBefore = v.pantry[bi].units;
  Game.takeFromPantryBulk({ [bi]: 2 });
  const took = unitsBefore - ((v.pantry[bi] || {}).units || 0);
  check('zero-trust stays zero (bulk take, seen)', v.trust[vid] === 0 && took === 2, `trust=${v.trust[vid]} took=${took}`);
  lightPack(Game); allowance(0); v.trust[vid] = 10;
  Game.takeFromPantryBulk({ [stockPantry(Game)]: 2 });
  check('the bulk take is judged too: ten becomes eight', v.trust[vid] === 8, `trust=${v.trust[vid]}`);

  // 5. floor: trust 1 -> 0, not negative
  allowance(0); v.trust[vid] = 1;
  Game.pantryTakeJudge(400, false);
  check('one becomes zero (floor)', v.trust[vid] === 0, `trust=${v.trust[vid]}`);

  // 6. ordinary eating (within the allowance) is never theft, seen or not
  lightPack(Game); allowance(1e9); v.trust[vid] = 10;
  Game.takeFromPantry(stockPantry(Game));
  const j6 = Game.pantryTakeJudge(400, false);
  check('a take within the allowance costs nothing, even seen', v.trust[vid] === 10 && j6 === null, `trust=${v.trust[vid]}`);

  // 7. the opposite case: past the allowance with nobody near, no trust lost
  Game.witnesses = () => [];
  allowance(0); v.trust[vid] = 10;
  const j7 = Game.pantryTakeJudge(400, false);
  check('nobody near: past the allowance, no trust lost', v.trust[vid] === 10 && j7 && j7.past && j7.by === null, `trust=${v.trust[vid]} ${JSON.stringify(j7)}`);
  lightPack(Game); allowance(0); v.trust[vid] = 0;
  Game.takeFromPantry(stockPantry(Game));
  check('nobody near: zero stays zero on a real take', v.trust[vid] === 0, `trust=${v.trust[vid]}`);
  Game.witnesses = seeing;

  // 8. once a day: the second take past it that day is not judged again
  allowance(0); v.trust[vid] = 10;
  Game.pantryTakeJudge(400, false); Game.pantryTakeJudge(400, false);
  check('judged once a day, not per take', v.trust[vid] === 8, `trust=${v.trust[vid]}`);

  console.log(fails ? `\n${fails} FAILURES` : '\nALL GREEN');
  process.exit(fails ? 1 : 0);
})();
