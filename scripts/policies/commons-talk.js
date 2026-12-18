'use strict';
// commons-talk.js: how a bot answers another village over the shared ground
// (ledger C7). A player learns of it from what the game says: fresh-cut stems
// on our ground, a runner from their speaker, a raid in the night. Then they
// walk to that village's fire, where its card (betrayal.js villageCard)
// offers "Talk about the shared ground", and then a split, food, teeth or
// silence. This module reads only what the game marks of those lines and
// that card: never the hidden strain or tension numbers.
//
// heard(Game, ctx): reads the marks the game keeps of those lines (and the
//   raid's gossip at Haven); remembers each village by id.
// wanted(Game, ctx): the villages to go and talk to, oldest grievance first.
// atFire(Game, ctx, villageId, act): at that village's fire, plays its card:
//   open the talk, then split if they trust us (the card says so), else food
//   if the pantry can spare it, else sit and talk to build trust. `act` runs
//   one card action (the play loop's button, or the classic card's).
// Every choice is counted in ctx (ct_*), so a panel can see what happened.

function bump(ctx, k) { ctx[k] = (ctx[k] || 0) + 1; }

// What the player was told, read from the marks the game keeps when it says
// it (lead 2026-12-18: never the narration; sims silence say, so a log
// reader played one way in the browser and another in sims). The strain and
// tension numbers behind them stay unread.
function heard(Game, ctx) {
  const want = ctx.ctWant || (ctx.ctWant = {});
  const day = (Game.state.scholar || {}).day || 0;
  // The fresh-cut stems, thinning ground and runner lines: game.js
  // commonsTick marks each as said on the village (rumorStage; complained
  // for the runner about our foragers).
  for (const ov of (Game.state.otherVillages || [])) {
    const c = ov && ov.commons;
    if (!c || want[ov.id]) continue;
    // Settled: wanted again only if something new is said after the deal.
    const said = (c.rumorStage || 0) + (c.complained ? 1 : 0);
    const done = ctx.ctSettled && ctx.ctSettled[ov.id];
    if (done != null && said <= done) continue;
    if (said >= 1) { want[ov.id] = day; bump(ctx, 'ct_heard'); }
  }
  // A raid in the night is news the village carries (game.js commonsRaid
  // seeds the 'raid' gossip naming the village); the player hears it at
  // Haven's fire, so it is read at Haven, once each.
  if (!(Game.playerAtHaven ? Game.playerAtHaven() : true)) return;
  const seen = ctx._ctRaids || (ctx._ctRaids = new WeakSet());
  for (const g of ((Game.state.village || {}).gossip || [])) {
    if (!g || g.action !== 'raid' || seen.has(g)) continue;
    seen.add(g);
    const id = g.dims && g.dims.village;
    if (!id || want[id] || !(Game.state.otherVillages || []).some(o => o && o.id === id)) continue;
    want[id] = day; bump(ctx, 'ct_heard'); bump(ctx, 'ct_heardRaid');
  }
}

function wanted(Game, ctx) {
  heard(Game, ctx);
  const want = ctx.ctWant || {};
  return Object.keys(want).sort((a, b) => want[a] - want[b]);
}

function pantryKcal(Game) {
  try { return Game.pantryKcal ? Game.pantryKcal() : 0; } catch (e) { return 0; }
}

function atFire(Game, ctx, villageId, act) {
  const card = () => { try { return Game.villageCard(villageId) || { actions: [] }; } catch (e) { return { actions: [] }; } };
  const has = (c, id) => (c.actions || []).some(a => a.id === id);
  let c = card();
  if (has(c, 'territory')) { act('territory'); bump(ctx, 'ct_territory'); c = card(); }
  let settled = false;
  if (has(c, 'deal_split') && /they trust you/.test(c.sub || '')) { act('deal_split'); bump(ctx, 'ct_split'); settled = true; }
  else if (has(c, 'deal_tribute') && pantryKcal(Game) >= 6000) { act('deal_tribute'); bump(ctx, 'ct_tribute'); settled = true; }
  c = card();
  if (has(c, 'talk')) { act('talk'); bump(ctx, 'ct_talk'); }
  // The card offers no deal once one is made (or when there is nothing to
  // talk about): that is how the bot knows it is answered.
  const after = card();
  if (!has(after, 'deal_split') && !has(after, 'territory')) {
    if (ctx.ctWant) delete ctx.ctWant[villageId];
    const ov = (Game.state.otherVillages || []).find(x => x.id === villageId);
    const c = (ov && ov.commons) || {};
    (ctx.ctSettled = ctx.ctSettled || {})[villageId] = (c.rumorStage || 0) + (c.complained ? 1 : 0);
    bump(ctx, 'ct_settled');
  }
  return settled;
}

module.exports = { heard, wanted, atFire };
