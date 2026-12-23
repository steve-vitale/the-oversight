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
  v.leanLived = {}; v.putByCall = null; v.putByDeclined = null;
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
  // 3. No busy work (Steve 2026-12-18): the card names what each answer
  // costs, and the bearer's no holds for the season, so it is asked at
  // most once before a lean season.
  const card = (G.havenAsks() || []).find(a => a.id === 'putby');
  const subOf = id => ((card && card.choices || []).find(c => c.id === id) || {}).sub || '';
  check('the card names the cost of putting by (hands off wood, water, stone) and of not', /wood/.test(subOf('putby')) && /nothing put by/i.test(subOf('later')), JSON.stringify(card && card.choices));
  // The play loop plays the goals probe's nofood arm (part D): told its arm,
  // it answers the no; as itself, it tells the hall.
  {
    const PL = require('./policies/playloop.js');
    const P = PL.field.surface(G);
    PL.playloop.lastCtx = { arm: 'nofood' };
    const off = PL.sense.askChoice(P, card, PL.playloop.lastCtx);
    PL.playloop.lastCtx = {};
    const on = PL.sense.askChoice(P, card, PL.playloop.lastCtx);
    check('the play loop in the nofood arm answers the no; as itself it puts food by', !!off && off.id === 'later' && !!on && on.id === 'putby', JSON.stringify({ off: off && off.id, on: on && on.id }));
  }
  const inDays = G.hardSeasonAhead().inDays;
  G.havenAnswer('putby', 'later');
  check('hands to other work: Haven still does not know, and the ask is gone', G.havenKnowsLean() == null && G.putByAskDue() == null);
  let asked = 0;
  for (let d = ahead; d <= ahead + inDays; d++) { s.day = d; if (G.putByAskDue()) asked++; }
  check('the no holds for the season: never asked again before it arrives', asked === 0, `asked on ${asked} days`);
  s.day = ahead; v.putByDeclined = null;
  // 4. Put food by: told, the put-by opens and the cooks pull harder.
  const r = G.havenAnswer('putby', 'putby');
  check('Put food by is answered', r && r.ok, JSON.stringify(r));
  check('told: Haven knows the season is coming', (G.havenKnowsLean() || {}).why === 'told');
  check('the put-by opens', G.winterPutByOpen() === true);
  const w1 = cookW();
  check('the cooks pull harder to the racks once told', w1 > w0 && w0 > 0, `before ${w0}, after ${w1}`);
  check('the ask is gone once told', G.putByAskDue() == null);
  // The tradeoff is real: with plenty in the pantry (fresh, nothing
  // preserved), the no lets food hands ease to wood, water and stone;
  // told, they stay on food.
  G.stockPantry(400000, 'Test plenty', { foodKind: 'meat', foodState: 'cleaned' });
  const plenty = G.pantryFreshDays() > 4;
  const easedTold = G.prodThrottleEngaged();
  const call = v.putByCall;
  v.putByCall = null; v.putByDeclined = { day: ahead, until: ahead + inDays };
  const easedNo = G.prodThrottleEngaged();
  v.putByCall = call; v.putByDeclined = null;
  check('told, food hands stay on food; on the no they ease to wood, water and stone', plenty && easedTold === false && easedNo === true, `plenty ${plenty}, told ${easedTold}, no ${easedNo}`);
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
