#!/usr/bin/env node
// test-putby-known.js: the lean season is known through people (pressure D,
// docs/PRESSURE-PROPOSAL.md D, 2026-12-18: "Haven's food runs on the
// player's decisions ... what to put by before the lean season"). Haven's
// people put food by for a hard season still ahead only once the bearer
// told them (the evening's Put food by) or Haven has lived a lean season on
// this land (foodStore.js havenKnowsLean, winterPutByOpen, putByAskDue,
// answerPutBy; havenLife.js ASKS putby).
// Usage: node scripts/test-putby-known.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9401);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.say = () => {};
  const s = G.state.scholar, v = G.state.village;
  // A day a hard season is still ahead, the first in the run's calendar.
  let ahead = null;
  for (let d = 1; d <= 400 && !ahead; d++) { s.day = d; const hs = G.hardSeasonAhead(); if (hs && hs.inDays >= 3) ahead = d; }
  check('a hard season is ahead on some day of the calendar', ahead != null);
  if (ahead == null) { console.log(`\nputby-known: ${pass} passed, ${fail} failed`); process.exit(1); }
  s.day = ahead;
  v.leanLived = {}; v.putByCall = null; v.putByLaterDay = null;
  // Too little put by: nothing preserved in the pantry.
  const short = G.winterPutByShort();
  check('nothing is put by: Haven is short of its lean reserve', short === true);
  // 1. Nobody told, no lean lived here: Haven does not know.
  check('nobody told and no lean season lived here: Haven does not know it is coming', G.havenKnowsLean() == null);
  check('so the put-by is not open (the old rule opened it on the calendar alone)', G.winterPutByOpen() === false && short === true);
  // The cooks' pull: a resident who cooks, fresh food in the pantry.
  const cookVid = (v.roster || []).find(id => id !== G.villagerId && (G.foodRoleLean(id) || {}).cook > 0);
  check('a resident who cooks', !!cookVid);
  G.stockPantry(40000, 'Test fresh meat', { foodKind: 'meat', foodState: 'cleaned' });
  const cookW = () => { const c = (G.foodWorkPick(cookVid, G.pantryKcal()) || []).find(x => x.foodRole === 'cook'); return c ? c.w : 0; };
  const w0 = cookW();
  // 2. The evening asks the bearer.
  const due = G.putByAskDue();
  check('the evening asks the bearer to put food by', !!due && due.inDays > 0 && (G.havenAsks() || []).some(a => a.id === 'putby'), JSON.stringify(due));
  // 3. "Not now" quiets it for putByAskAgainDays, then it asks again.
  const again = Number(G.data.tracks.feed.putByAskAgainDays);
  G.havenAnswer('putby', 'later');
  check('Not now: Haven still does not know, and the ask waits', G.havenKnowsLean() == null && G.putByAskDue() == null);
  s.day = ahead + again - 1;
  const quiet = G.hardSeasonAhead() && G.hardSeasonAhead().inDays > 0 ? G.putByAskDue() == null : true;
  s.day = ahead + again;
  const back = G.hardSeasonAhead() && G.hardSeasonAhead().inDays > 0 ? G.putByAskDue() != null : true;
  check(`it asks again after ${again} days`, quiet && back);
  s.day = ahead; v.putByLaterDay = null;
  // 4. Put food by: told, the put-by opens and the cooks pull harder.
  const r = G.havenAnswer('putby', 'putby');
  check('Put food by is answered', r && r.ok, JSON.stringify(r));
  check('told: Haven knows the season is coming', (G.havenKnowsLean() || {}).why === 'told');
  check('the put-by opens', G.winterPutByOpen() === true);
  const w1 = cookW();
  check('the cooks pull harder to the racks once told', w1 > w0 && w0 > 0, `before ${w0}, after ${w1}`);
  check('the ask is gone once told', G.putByAskDue() == null);
  // 5. The word holds until the season arrives.
  const until = v.putByCall.until;
  check('the word holds until the hard season arrives', until === ahead + G.hardSeasonAhead().inDays);
  // 6. Lived: once Haven has seen a lean season on this land, the next one is known.
  v.putByCall = null; v.leanLived = {};
  let lean = null;
  for (let d = ahead; d <= ahead + 200 && lean == null; d++) { s.day = d; if (G.isLeanSeason && G.isLeanSeason(d)) lean = d; }
  if (lean != null) {
    s.day = lean; G.winterPutByOpen();
    check('a lean day at Haven (the daily put-by read) is remembered for this land', v.leanLived && v.leanLived[String(G.homeRegion || 'here')] === lean);
    s.day = lean + 1;
    check('the day after, Haven knows a hard season from having lived one', (G.havenKnowsLean() || {}).why === 'lived');
  } else check('this calendar holds a lean season to live through', false, 'no lean day within 200 days');
  console.log(`\nputby-known: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
