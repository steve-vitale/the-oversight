// Held places (ledger C10): the play-loop bot and the capable bot, with
// held ground on (the shipped data) and off (HELD_OFF=1 drops the
// early-variety "held" section, so heldPlaces.js places nothing and every
// wrap passes through). Same engine, same seeds otherwise. Also
// CAPABLE_HELD=0 keeps held ground in the world but turns capable's road
// to it off; HELD_WAVES=1 (candidate) takes holders from wave 1 only.
// Env: SEEDS, DAYS, POLICIES, OUT. Writes once, on purpose, into
// this folder.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const { playloop, playloopSummary } = require(R + 'policies/playloop.js');
const { capable } = require(R + 'policies/capable.js');
const off = process.env.HELD_OFF === '1';
const ctxOf = {};
for (const [id, pol] of [['playloop', playloop], ['capable', capable]]) {
  const s0 = pol.setup;
  pol.setup = function (Game, ctx) {
    ctxOf[id] = ctx;
    if (off && Game.data && Game.data.earlyVariety) delete Game.data.earlyVariety.held;
    // Candidate (HELD_WAVES=1): holders from wave 1 only; re-placed at setup.
    if (!off && process.env.HELD_WAVES && Game.data.earlyVariety && Game.data.earlyVariety.held) {
      Game.data.earlyVariety.held.waves = process.env.HELD_WAVES.split(',').map(Number);
      delete Game.state.held;
    }
    return s0 ? s0.call(this, Game, ctx) : undefined;
  };
}
(async () => {
  const rep = await runComparison({
    label: 'C10 held places' + (off ? ' (off)' : '') + (process.env.HELD_WAVES ? ' (waves ' + process.env.HELD_WAVES + ')' : '') + (process.env.CAPABLE_HELD === '0' ? ' (capable road off)' : ''),
    seeds: (process.env.SEEDS || '7,42,99,1234').split(',').map(Number),
    policies: (process.env.POLICIES || 'playloop,capable').split(','), days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const s = Game.state.scholar || {}, v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), bearerHealthEnd: Math.round(s.health || 0), roster: (v.roster || []).length };
      const h = Game.heldReport ? Game.heldReport() : null;
      if (h) {
        base.heldPlaces = h.places; base.heldCleared = h.cleared;
        for (const k of ['you', 'villager', 'haven']) base['heldClearedBy_' + k] = (h.by && h.by[k]) || 0;
        base.heldKnown = h.intel;
        for (const k of ['seen', 'scouted', 'told', 'neighbour', 'rumour', 'tower']) base['heldIntel_' + k] = (h.intelHow && h.intelHow[k]) || 0;
        for (const [k, x] of Object.entries(h.log || {})) base['held_' + k] = Math.round(x);
      }
      const id = result && result.policyId;
      const ctx = ctxOf[id];
      if (ctx) for (const [k, x] of Object.entries(ctx)) if (/^(plHeld|capHeld|plMonster|plCaught|plFirstStrikes|capFights)/.test(k) && typeof x === 'number') base[k] = x;
      if (id === 'playloop' && ctx) { const c = playloopSummary(ctx); base.plJourneys = c.plJourneys || 0; }
      return base;
    },
  });
  printTable(rep);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1)); console.log('wrote', process.env.OUT); }
})().catch(e => { console.error(e); process.exit(1); });
