// test-court-bot: the courting habit (PL_COURT=1, w10 2026-12-25, the
// lead's courting bot) tends a neighbour's regard by the card's ordinary
// means. On the real engine, standing at a known village's fire:
// 1. wary of us and the pantry fed: a day's food (700 kcal) leaves the
//    pack, they come to know our face, and the bot sits with their codex
//    the card now offers: regard rises;
// 2. two days later: nothing pressed (no food to people who know us, no
//    codex before a week), regard unchanged;
// 3. a week after the last sitting: the codex again, regard rises again;
// 4. wary and the pantry short: no food shared, no codex offered;
// 5. a card that offers neither: nothing pressed.
// Run: node scripts/godpath/test-court-bot.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-court-bot');
const { links } = require('../policies/playloop');

(async () => {
  const G = await K.load({ seed: 74412 });
  K.newRun(G);
  G.say = () => {};
  const S = G.state;
  const others = (S.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  const stand = ov => { ov.generated = true; if (G.map) { G.map.px = ov.x; G.map.py = ov.y; } };
  const pack = kcal => { S.scholar.inventory = (S.scholar.inventory || []).filter(i => !(i && i.name === 'Trail ration')); S.scholar.inventory.push({ id: 'ration', name: 'Trail ration', kcalEach: kcal, units: 1, kg: 0.5 }); };
  const P = { villageCard: id => G.villageCard(id), villageCardAction: (id, a, o) => G.villageCardAction(id, a, o), status: () => (G._fullStatus || G.status).call(G), st: () => G.state };
  const fill = kcal => { S.village.pantry = [{ name: 'Foraged food', kcalEach: kcal, units: 1 }]; };
  const ids = ov => (G.villageCard(ov.id).actions || []).map(a => a.id);

  T.section('1. wary, fed: food, then the codex');
  const ov = others[0]; ov.opinion = 0; ov.trust = 0; ov._codexOpinionGiven = false;
  stand(ov); pack(700); fill(300000);
  const ids0 = ids(ov);
  T.ok('fixture: wary, the card offers food and no codex', ids0.includes('sharefood') && !ids0.includes('study'), JSON.stringify(ids0));
  const r0 = ov.opinion || 0, k0 = G.playerPackKcal();
  const ctx = {};
  const n = links.courtAtFire(P, ctx, ov.id);
  T.ok('a day\'s food, then the codex', n === 2 && ctx.plCourtShare === 1 && ctx.plCourtStudy === 1, JSON.stringify(ctx));
  T.ok('the food came from the pack (700 kcal)', k0 - G.playerPackKcal() === 700, k0 - G.playerPackKcal());
  T.ok('they know our face now (trust 10+)', (ov.trust || 0) >= 10, ov.trust);
  const r1 = ov.opinion || 0;
  T.ok('regard rose', r1 > r0, { r0, r1 });

  T.section('2. two days later: nothing pressed');
  S.scholar.day = ctx.plCourtSat[ov.id] + 2; stand(ov); pack(700);
  const ctx2 = Object.assign({}, ctx, { plCourtShare: 0, plCourtStudy: 0 });
  const n2 = links.courtAtFire(P, ctx2, ov.id);
  T.ok('no food to people who know us, no codex inside a week', n2 === 0 && !ctx2.plCourtShare && !ctx2.plCourtStudy, JSON.stringify(ctx2));
  T.ok('regard unchanged', (ov.opinion || 0) === r1, ov.opinion);

  T.section('3. a week after: the codex again');
  S.scholar.day = ctx.plCourtSat[ov.id] + 7; stand(ov);
  const n3 = links.courtAtFire(P, ctx2, ov.id);
  T.ok('the codex again', n3 === 1 && ctx2.plCourtStudy === 1, JSON.stringify(ctx2));
  T.ok('regard rose again', (ov.opinion || 0) > r1, { r1, r2: ov.opinion });

  T.section('4. wary, pantry short');
  const ov2 = others[1]; ov2.trust = 0; ov2.opinion = 0;
  stand(ov2); pack(700); fill(500);
  const k4 = G.playerPackKcal();
  const ctx4 = {};
  const n4 = links.courtAtFire(P, ctx4, ov2.id);
  T.ok('pantry short: nothing shared, nothing studied', n4 === 0 && !ctx4.plCourtShare && G.playerPackKcal() === k4, JSON.stringify(ctx4));

  T.section('5. nothing offered');
  const ctx5 = {};
  const n5 = links.courtAtFire({ villageCard: () => ({ actions: [{ id: 'talk' }] }), villageCardAction: () => { throw Error('pressed'); }, status: () => ({ pantryDays: 9 }) }, ctx5, 'x');
  T.ok('a card with neither: nothing pressed', n5 === 0, JSON.stringify(ctx5));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
