// test-vassal-bot.js — the vassal-road bot (scripts/policies/reference-vassal.js)
// plays the bow (agent decision Q24, 2026-12-16: "build a vassal-road bot so
// bowing to a neighbour is played in simulation"). An instrument that cannot
// pay tribute or hear a primary's call makes every vassal-road measurement
// lie, so its verbs are proven here on the shared kit, through the engine:
//   1. it courts: Haven offers itself as a subordinate (proposeLink) and the
//      bond forms with Haven below
//   2. it pays the week's tribute, once a week (payTribute; arrears 0)
//   3. it honours the primary's call (primaryDemand -> answerDemand)
//   4. it declines a neighbour's raise that would make Haven a head
//   5. at the Binding it swears (or serves on a thin pantry); other courts
//      are left to the reference bot
//
// Run: node scripts/godpath/test-vassal-bot.js
'use strict';
const K = require('./lib');
const V = require('../policies/reference-vassal');
const T = K.reporter('test-vassal-bot');

(async () => {
  const G = await K.load({ seed: 61961 });
  K.newRun(G);
  const kid = G.playerKnowerId();
  for (const ov of G.state.otherVillages || []) { G.recordVillageLore(kid, ov.id, { how: 'visit' }); G.markSeen(ov.x, ov.y, 'visited'); ov.opinion = 0; }
  // the bot bows to the strongest fire it knows (belongseek's pick)
  const target = V.pickTarget(G);
  target.opinion = 70;
  G.state.scholar.day = 21;
  const ctx = {};

  T.section('1. it courts as a subordinate');
  K.captureSays(G);
  // a first accord left waiting (its link already gone) must not block it
  G.state.pendingAccord = { linkId: 'link_gone', day: 3 };
  V.court(G, ctx);
  // (the new bond stages its own first accord: that one is the bond's)
  T.ok('the waiting accord was answered first', !!ctx.vassalAccord && !(G.state.pendingAccord && G.state.pendingAccord.linkId === 'link_gone'), JSON.stringify({ a: ctx.vassalAccord, p: G.state.pendingAccord }));
  const link = V.subLink(G);
  T.ok('a bond forms with Haven below', !!link && link.subordinate === 'haven' && link.primary === target.id, JSON.stringify({ link: link && { p: link.primary, s: link.subordinate }, ctx: V.vassalSummary(ctx) }));
  T.ok('counted as the bot\'s bond', ctx.vassalBonds === 1 && ctx.vassalPrimary === target.id);
  T.ok('the bond carries a weekly tribute', !!link && link.tributeKcalPerWeek > 0);

  T.section('2. tribute, once a week');
  const week = G._week();
  const before = G.pantryKcal();
  V.serve(G, ctx);
  T.ok('this week is paid', !!link && link.tributePaidWeek === week, JSON.stringify({ paidWeek: link && link.tributePaidWeek, week }));
  T.ok('the food left the pantry', G.pantryKcal() <= before - link.tributeKcalPerWeek + 1, `${before} -> ${G.pantryKcal()}`);
  T.ok('no arrears', !(link.arrears > 0));
  const mid = G.pantryKcal();
  V.serve(G, ctx);
  T.ok('not paid twice in a week', G.pantryKcal() === mid && ctx.vassalTributeWeeksPaid === 1, JSON.stringify(V.vassalSummary(ctx)));

  T.section('3. the primary calls');
  const t0 = link.trust;
  const d = G.primaryDemand(link.id);
  T.ok('the primary\'s call is staged', !!d && !!link.pendingDemand);
  V.serve(G, ctx);
  T.ok('the bot honours it', !link.pendingDemand && ctx.vassalDemands && ctx.vassalDemands[d.kind] === 1, JSON.stringify(ctx.vassalDemands));
  T.ok('honour moves trust up', link.trust > t0, `${t0} -> ${link.trust}`);

  T.section('4. no headship');
  V.referenceVassal.setup(G, ctx);
  const no = ctx.talkOverride(G, 'x', [{ id: 'link:accept' }, { id: 'link:decline' }]);
  T.ok('a raise that would make Haven a head is declined', no && no.id === 'link:decline');

  T.section('5. the Binding');
  T.ok('swears at the Binding on a full pantry', ctx.refNationalAnswer(G, { shape: 'belong' }) === (G.pantryKcal() >= 5000 ? 'swear' : 'serve'));
  T.ok('leaves other courts to the reference bot', ctx.refNationalAnswer(G, { shape: 'lead' }) === null);
  T.ok('counted', ctx.vassalNationalStaged && ctx.vassalNationalStaged.belong === 1);

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
