#!/usr/bin/env node
// test-progression-moments-show.js (world lane 2026-12-28, C13): the
// milestones progression says by itself reach the play loop. The classic log
// kept them; the play loop shows a line at night or first light only when it
// matters (systemFeed.js missWeight >= 3), and these scored under that, so a
// gift slot's moment, an arc, a crisis, the audience trial (offered, won or
// let lapse), the integration stage, and the finale's march (its tower
// found, the camp between nodes) could pass unread. Each is flagged on
// its log entry by what said it (comms.js mustShowSaid), never by its words.
// Real game (sim-harness, narration on).
// PREPARED: the System arrived; each moment called directly as its hook
// site calls it; the trial's expiry set past and its win called directly;
// checkArc's re-fire with the seat and the day floor stubbed, as named.
// Usage: node scripts/test-progression-moments-show.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, pg = G.progState();
  G.state.systemArrived = true;
  const said = async (fn) => { const n0 = G.log.length, last = G.log[n0 - 1]; await quietLog(fn); const out = []; for (let i = G.log.length - 1; i >= 0 && G.log[i] !== last; i--) out.unshift(G.log[i]); return out; };
  const shows = e => G.missWeight(e.text, e) >= 3;
  const brief = xs => JSON.stringify(xs.map(e => [String(e.text).slice(0, 50), e.missFloor | 0, G.missWeight(e.text, e)]));
  const one = (xs, re) => xs.find(e => re.test(e.text || ''));

  // Control: the same words said bare score under the mark.
  const bare = await said(() => G.say('◈ ARC II — THE SHOW. The sky tore open a week ago and the village is still here.'));
  ok('control: an arc line said bare is not offered', bare.length === 1 && !shows(bare[0]), brief(bare));

  const a = await said(() => G.slotMoment(20));
  const spark = one(a, /THE SPARK/);
  ok("a gift slot's moment is offered if unread", !!spark && spark.missWhy === 'the System' && shows(spark), brief(a));
  const arc = await said(() => G.arcBeat(2));
  ok('an arc is offered if unread', !!one(arc, /ARC II/) && shows(one(arc, /ARC II/)), brief(arc));
  const cr = await said(() => G.fireCrisis('hunger-winter', {}));
  const crisis = one(cr, /CRISIS/);
  ok('a crisis is offered if unread', !!crisis && shows(crisis), brief(cr));

  s.integration = 50; pg.trial = null; pg.trialCd = 0;
  const t = await said(() => G.offerAudienceTrial('audience'));
  const offer = one(t, /AUDIENCE TRIAL/);
  ok('the audience trial offered is offered if unread', !!offer && shows(offer), brief(t));
  pg.trial.expires = (s.day || 0) - 1;
  const lapse = await said(() => G.checkTrial());
  ok('the trial let lapse is offered if unread', !!one(lapse, /trial window closed/) && shows(one(lapse, /trial window closed/)), brief(lapse));
  pg.trial = { kind: 'haul', text: 'x', expires: (s.day || 0) + 3, reason: 'audience' };
  const won = await said(() => G.completeTrial());
  ok('the trial won is offered if unread', !!one(won, /TRIAL COMPLETE/) && shows(one(won, /TRIAL COMPLETE/)), brief(won));

  // The integration stage turning (the integrate wrap's stage beat).
  // PREPARED: integration just under the neural creep's 40, stage 1 noted.
  s.integration = 39; pg.lastStage = 1;
  const st = await said(() => G.integrate(2, 'test'));
  const creep = one(st, /NEURAL CREEP/);
  ok('the integration stage turning is offered if unread', !!creep && creep.missWhy === 'the System' && shows(creep), brief(st));

  // The table being set again (checkArc's re-fire). PREPARED: Arc IV
  // reached and its invitation cleared, the seat a full one, day 90 passed.
  pg.arc = 4; pg.tableWaiting = false; pg.tableDone = false;
  const seat0 = G.tableSeat, floor0 = G.winDayFloorOk;
  G.tableSeat = () => ({ seat: 'full' }); G.winDayFloorOk = () => true;
  const ck = await said(() => G.checkArc());
  G.tableSeat = seat0; G.winDayFloorOk = floor0;
  const set = one(ck, /The table is being set/);
  ok('the table being set is offered if unread', !!set && set.missWhy === 'the System' && shows(set), brief(ck));

  // The finale's march (finale-campaign.js): the broadcast tower found, the
  // camp between nodes. PREPARED: called directly as titans.js titanPlace and
  // finaleResolveNode call them; the march's state as the place leaves it.
  const tw = await said(() => G.finaleCampaignPlace('finale'));
  const tower = one(tw, /broadcast tower/);
  ok("the finale's broadcast tower found is offered if unread", !!tower && tower.missWhy === 'the march' && shows(tower), brief(tw));
  const cp = await said(() => G._finaleTest.finaleInterlude('finale_crew'));
  const camp = one(cp, /makes camp/);
  ok('the camp between nodes is offered if unread', !!camp && camp.missWhy === 'the march' && shows(camp), brief(cp));

  const nx = await said(() => G._finaleTest.finaleSpawnNext('finale_opening', 3, '📼 THE OPENING CREDITS are rolling'));
  const next = one(nx, /OPENING CREDITS are rolling/);
  ok("the march's next node found is offered if unread", !!next && next.missWhy === 'the march' && shows(next), brief(nx));

  console.log(`\ntest-progression-moments-show: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
