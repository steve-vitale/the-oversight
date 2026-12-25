'use strict';
// The test players read the choice to call a moot (scripts/policies/moot-wait.js):
// when it says the accused is out or too few are there, they put it off, up to
// two days, and then call it anyway. Without the line they play as before.
// Usage: node scripts/godpath/test-moot-wait.js
const K = require('./lib'), T = K.reporter('moot-wait'), { readMoot, mootWaits, WAIT_DAYS } = require('../policies/moot-wait');
const cost = ' The moot takes a couple of hours, and whoever sits gives up that work.';
const full = '8 of 11 are here now, you included. It takes 6 to bind anyone.' + cost;
const out = '7 of 11 are here now, you included. Kofi is out, due back by dark. Call it now and they\'re judged without being there. They still count, which makes 8. It takes 6 to bind anyone.' + cost;
const few = '4 of 11 are here now, you included. Two more are due back by dark. It takes 6 to bind anyone.' + cost;
T.ok('it tells the three apart', mootWaits(full) === null && mootWaits(out) === 'accused' && mootWaits(few) === 'few');
const G = { state: { scholar: { day: 5 } } }, list = note => [{ id: 'betrayal:moot:c1', sub: note }, { id: 'bye' }];
const offered = (note, ctx, day) => { G.state.scholar.day = day; return readMoot(G, list(note), ctx).some(c => c.id === 'betrayal:moot:c1'); };
{ const ctx = {};
  T.ok('enough there: it calls', offered(full, ctx, 5));
  T.ok('the accused out: it waits', !offered(out, ctx, 5) && !offered(out, ctx, 6));
  T.ok('and stops waiting when they are back', offered(full, ctx, 6));
  T.ok('two days on it calls anyway', offered(out, ctx, 5 + WAIT_DAYS)); }
{ const ctx = {}; T.ok('too few: the same', !offered(few, ctx, 5) && !offered(few, ctx, 6) && offered(few, ctx, 7) && ctx.mootWait_few === 1); }
T.ok('no line under the choice: as before', offered(undefined, {}, 5));
T.ok('nothing else on the card is held back', readMoot(G, list(out), {}).map(c => c.id).join() === 'bye');
process.env.MOOTWAIT = '0'; T.ok('MOOTWAIT=0 is the old player', offered(out, {}, 5)); delete process.env.MOOTWAIT;
(async () => {
  // the words are the game's own: a real case, with the accused home and then out
  const Game = await K.load({ seed: 7 }); K.newRun(Game);
  const v = Game.state.village, ids = v.roster.filter(i => i !== Game.villagerId), hx = v.px ?? 4, hy = v.py ?? 4; v.away = {};
  Game.map.px = hx; Game.map.py = hy;
  for (const i of ids) { Game.npcSetNode(i, hx, hy); (v.health = v.health || {})[i] = 100; }
  Game.betrayalState().cases = [{ id: 'mw', day: 1, status: 'open', charge: 'theft', accuser: ids[1], target: ids[1], accused: [ids[0]], belief: {}, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [] }];
  T.ok('everyone home: no reason to wait', mootWaits(Game.mootCallNote('mw')) === null, Game.mootCallNote('mw'));
  Game.npcSetNode(ids[0], hx + 1, hy); T.ok('the accused out: a reason', mootWaits(Game.mootCallNote('mw')) === 'accused', Game.mootCallNote('mw'));
  Game.npcSetNode(ids[0], hx, hy); for (const i of ids.slice(3)) Game.npcSetNode(i, hx + 1, hy);
  T.ok('most out: a reason', mootWaits(Game.mootCallNote('mw')) === 'few', Game.mootCallNote('mw'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
