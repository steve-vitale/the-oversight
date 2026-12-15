// The fire runs both ways (ledger C5): the playloop bot with and without
// telling its finds at the fire. The no-tell arm drops only the stories the
// bearer tells (secondhand notes whose teller is the bearer); everything
// else is the same engine. Env: SEEDS, DAYS, OUT, PL_NOTELL. Writes once,
// on purpose, into this folder. Also counts held conversations that traded
// ground (placeLoreTalk; the no-tell arm drops your half of those too).
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const { playloop, playloopSummary } = require(R + 'policies/playloop.js');
const noTell = !!process.env.PL_NOTELL;
const setup0 = playloop.setup;
playloop.setup = function (Game, ctx) {
  const c = { tellings: 0, placesTold: new Set(), heardBy: new Set(), haulKcal: 0, hauls: 0, emptyHauls: 0, huntTold: 0, talks: 0, talkHeard: 0, talkTold: 0 };
  ctx.fire = c;
  const note = Game.vbrainNotePlace;
  Game.vbrainNotePlace = function (vid, x, y, patch) {
    if (patch && patch.secondhand && patch.toldBy && patch.toldBy === Game.villagerId) {
      if (noTell) return null;
      c.tellings++; c.placesTold.add(x + ',' + y); c.heardBy.add(vid);
    }
    return note.apply(this, arguments);
  };
  const haul = Game.placeLoreVillagerHaul;
  Game.placeLoreVillagerHaul = function (vid, away, kcal) { c.hauls++; c.haulKcal += Math.max(0, kcal || 0); if (!(kcal > 0)) c.emptyHauls++; return haul.apply(this, arguments); };
  const hunt = Game.placeLoreVillagerHunt;
  Game.placeLoreVillagerHunt = function () { const r = hunt.apply(this, arguments); if (r) c.huntTold++; return r; };
  const talk = Game.placeLoreTalk;
  if (talk) Game.placeLoreTalk = function () { const r = talk.apply(this, arguments); c.talks++; if (r && r.heard) c.talkHeard++; if (r && r.told) c.talkTold++; return r; };
  return setup0.call(this, Game, ctx);
};
(async () => {
  const rep = await runComparison({
    label: 'C5 fire both ways' + (noTell ? ' (no telling)' : ''),
    seeds: (process.env.SEEDS || '7,42,99,1234,555,777,2026,31337').split(',').map(Number),
    policies: ['playloop'], days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const s = Game.state.scholar || {}, v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), bearerHealthEnd: Math.round(s.health || 0), roster: (v.roster || []).length, bearers: (Game.lineage ? Game.lineage().length : 0) };
      if (result && result.policyId === 'playloop') {
        const ctx = playloop.lastCtx, f = (ctx && ctx.fire) || {};
        base.fireTellings = f.tellings || 0; base.firePlaces = f.placesTold ? f.placesTold.size : 0; base.fireListeners = f.heardBy ? f.heardBy.size : 0;
        base.vHauls = f.hauls || 0; base.vHaulKcal = Math.round(f.haulKcal || 0); base.vEmptyHauls = f.emptyHauls || 0; base.vHuntTold = f.huntTold || 0;
        base.talks = f.talks || 0; base.talkHeard = f.talkHeard || 0; base.talkTold = f.talkTold || 0;
        const c = playloopSummary(ctx); for (const [k, x] of Object.entries(c)) base[k] = x;
      }
      return base;
    },
  });
  printTable(rep);
  fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1));
  console.log('wrote', process.env.OUT);
})().catch(e => { console.error(e); process.exit(1); });
