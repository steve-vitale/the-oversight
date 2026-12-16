'use strict';
// commons-talk.js: how a bot answers another village over the shared ground
// (ledger C7). A player learns of it from what the game says: fresh-cut stems
// on our ground, a runner from their speaker, a raid in the night. Then they
// walk to that village's fire, where its card (betrayal.js villageCard)
// offers "Talk about the shared ground", and then a split, food, teeth or
// silence. This module reads only those lines and that card: never the
// hidden strain or tension numbers.
//
// heard(Game, ctx): scans the log since the last call for the lines that
//   name a village over the shared ground; remembers each village by id.
// wanted(Game, ctx): the villages to go and talk to, oldest grievance first.
// atFire(Game, ctx, villageId, act): at that village's fire, plays its card:
//   open the talk, then split if they trust us (the card says so), else food
//   if the pantry can spare it, else sit and talk to build trust. `act` runs
//   one card action (the play loop's button, or the classic card's).
// Every choice is counted in ctx (ct_*), so a panel can see what happened.

const LINES = [
  /A runner from (.+?), dusty and direct/,
  /^(?:\S+\s)?(.+?)'s speaker sent a runner/,
  /ground is thinning faster than your crews alone could strip it\. (.+?) isn't slowing down/,
  /\((.+?)'s foragers, most likely\./,
  /Raid — (.+?) came in the night/,
];

function bump(ctx, k) { ctx[k] = (ctx[k] || 0) + 1; }
function logText(e) { return String((e && (e.text || e.msg)) || e || ''); }

function heard(Game, ctx) {
  const log = Game.log || [];
  const last = ctx._ctLast;
  let i = log.length - 1;
  if (last) { while (i >= 0 && log[i] !== last) i--; i++; } else i = Math.max(0, log.length - 60);
  const byName = {};
  for (const ov of (Game.state.otherVillages || [])) if (ov && ov.name) byName[ov.name] = ov.id;
  const want = ctx.ctWant || (ctx.ctWant = {});
  for (; i < log.length; i++) {
    const t = logText(log[i]);
    for (const re of LINES) {
      const m = t.match(re);
      if (m && byName[m[1]]) { if (!want[byName[m[1]]]) { want[byName[m[1]]] = (Game.state.scholar || {}).day || 0; bump(ctx, 'ct_heard'); } break; }
    }
  }
  if (log.length) ctx._ctLast = log[log.length - 1];
  // Sims silence the game's narration (sim-harness: say is a no-op), so the
  // lines above never reach the log there. The game marks each of them as
  // said on the village when it says it (game.js commonsTick: rumorStage for
  // the fresh-cut stems / thinning ground / runner lines, complained for the
  // runner about our foragers). Those marks are what the player was told;
  // the strain and tension numbers behind them stay unread.
  for (const ov of (Game.state.otherVillages || [])) {
    const c = ov && ov.commons;
    if (!c || want[ov.id]) continue;
    // Settled: wanted again only if something new is said after the deal.
    const said = (c.rumorStage || 0) + (c.complained ? 1 : 0);
    const done = ctx.ctSettled && ctx.ctSettled[ov.id];
    if (done != null && said <= done) continue;
    if (said >= 1) { want[ov.id] = (Game.state.scholar || {}).day || 0; bump(ctx, 'ct_heard'); }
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

module.exports = { heard, wanted, atFire, LINES };
