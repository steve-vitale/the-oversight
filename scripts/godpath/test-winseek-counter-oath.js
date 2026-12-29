// test-winseek-counter-oath: the winseek bot's one-oath rule holds on a
// counter-offer too (w10 2026-12-25; test-food-r8 B1, seed 11 swore Haven
// under a second master on day 6 through Game.answerCounter). On the real
// engine, counters staged by hierarchy.js _stageCounter and answered by the
// bot's own diplomacyRoad:
// 1. a counter for a first oath, with the pantry carrying the tribute, is
//    still accepted (the link forms, Haven under them);
// 2. a counter that would make a second oath is walked away from;
// 3. a counter for a first oath on a pantry short of the buffer is walked
//    away from (the same buffer test as the bot's own proposals).
// Failing control: WINSEEK_R8=0 accepts the second oath; since C26
// (2026-12-28) the game refuses it and the counter waits.
// Run: node scripts/godpath/test-winseek-counter-oath.js
'use strict';
const { execFileSync } = require('child_process');
const K = require('./lib');
const { diplomacyRoad } = require('../policies/winseek');

async function probe() {
  const G = await K.load({ seed: 11 });
  K.newRun(G);
  G.say = () => {};
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  for (const o of ovs) o.generated = true;
  const subs = () => (G.hierarchyState() || []).filter(l => l && l.status === 'active' && l.subordinate === 'haven').map(l => l.primary);
  const fill = kcal => { S.village.pantry = [{ name: 'Foraged food', kcalEach: kcal, units: 1 }]; };
  const counter = ov => { S.pendingCounter = null; G._stageCounter(ov.id, { asSubordinate: true, tributeKcalPerWeek: 5000 }, { score: 45, reasons: [] }); };
  const out = {};
  fill(40000); counter(ovs[0]); diplomacyRoad(G, {});
  out.first = { subs: subs(), pending: !!S.pendingCounter };
  fill(40000); counter(ovs[1]); const ctx = {}; diplomacyRoad(G, ctx);
  out.second = { subs: subs(), pending: !!S.pendingCounter, walked: ctx.counterWalkedOath || 0 };
  G.hierarchyState().length = 0;
  fill(2000); counter(ovs[2]); diplomacyRoad(G, {});
  out.poor = { subs: subs(), pending: !!S.pendingCounter };
  out.ids = ovs.slice(0, 3).map(o => o.id);
  return out;
}

(async () => {
  if (process.argv[2] === 'probe') { console.log('RESULT ' + JSON.stringify(await probe())); return; }
  const T = K.reporter('test-winseek-counter-oath');
  const run = env => { try { const o = execFileSync(process.execPath, [__filename, 'probe'], { encoding: 'utf8', maxBuffer: 64 << 20, env: Object.assign({}, process.env, env) }); const m = /RESULT (.*)/.exec(o); return m ? JSON.parse(m[1]) : null; } catch (e) { console.warn('[test] probe', e && e.message); return null; } };
  const r = run({});
  T.ok('a counter for a first oath, the pantry carrying it, is accepted', !!r && r.first.subs.length === 1 && r.first.subs[0] === r.ids[0] && !r.first.pending, JSON.stringify(r && r.first));
  T.ok('a counter that would make a second oath is walked away from', !!r && r.second.subs.length === 1 && !r.second.pending && r.second.walked === 1, JSON.stringify(r && r.second));
  T.ok('a counter for a first oath on a pantry short of the buffer is walked away from', !!r && r.poor.subs.length === 0 && !r.poor.pending, JSON.stringify(r && r.poor));
  const c = run({ WINSEEK_R8: '0' });
  // Changed on purpose 2026-12-28 (C26, two masters): the game itself no
  // longer lets Haven bow to a second master, so with the bot's gate off its
  // accept is refused and the counter still waits; before C26 it was taken.
  T.ok('failing control: with the r8 gates off the bot accepts, and the game refuses a second master (C26): still one, the counter waiting', !!c && c.second.subs.length === 1 && c.second.pending && c.second.walked === 0, JSON.stringify(c && c.second));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
