// scripts/godpath/pick-panel.js — the shared dawn-pick panel.
//
// One fresh harness load in a child process (harness rule: never two loads in
// one process). A calm, well-stocked village; one villager picks N times.
// Returns what was picked and what the scorer's own logged top-3 pools said
// should be picked:
//
//   observed[label] = share of picks that landed on label
//   expected[label] = mean over picks of score(label) / sum(pool scores)
//   maxAbsDelta     = max over labels of |observed - expected|
//
// "The pick follows the scores" is the property the errand-mix panels guard
// now that the dawn is one utility scorer (VILLAGER-BRAIN §4-5): no candidate
// kind is boosted or suppressed outside the logged scoring pass. (Before
// 2026-11-14 these panels compared the core lottery's kind mix with feeders
// on and off; with every feeder a scored candidate, feeders taking share is
// the design, so that comparison no longer measures drift.)
//
// Usage (from a test):
//   const { pickPanel } = require('./godpath/pick-panel');   // or '../godpath/pick-panel'
//   const arm = pickPanel({ seed: 20261108, picks: 500, disableExtras: false });
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const REPO = path.join(__dirname, '..', '..');

function childCode(opts) {
  return `
    const path = require('path');
    const { loadGame, setupGame } = require(path.join(${JSON.stringify(REPO)}, 'scripts', 'sim-harness'));
    (async () => {
      const { Game } = await loadGame({ seed: ${opts.seed | 0}, mode: 'herald', fullTelemetry: false });
      await setupGame(Game);
      const v = Game.state.village; const hx = v.px ?? 4, hy = v.py ?? 4;
      Game.stockPantry(20000, 'test');
      v.water = v.water || {}; v.water.clean = 2000; v.water.dirty = 0;
      const ids = (v.roster || []).filter(id => id !== Game.villagerId);
      for (const id of ids) {
        const n = Game.npcNeeds(id); if (n) { n.hunger = 10; n.energy = 80; n.social = 40; n.fear = 10; }
        Game.npcSetNode(id, hx, hy);
        v.trust = v.trust || {}; v.trust[id] = 50;
      }
      const vid = ids[0];
      Game.vbrainDisableExtras = ${opts.disableExtras ? 'true' : 'false'};
      const label = (kind, task) => kind + (task ? ':' + task : '');
      const obs = {}, exp = {};
      let aimed = 0, exped = 0, committed = 0, n = 0;
      for (let i = 0; i < ${opts.picks | 0}; i++) {
        const o = Game.objOf(vid); o.kind = 'idle'; o.state = 'idle';
        Game.objPick(vid, hx, hy);
        const L = Game.vbrainLastLog(vid);
        if (!L || !L.pick) continue;
        n++;
        const c = Game.vbrainCommit(vid) || {};
        const picked = label(L.pick, c.dutyTask || c.assignTask || c.winPlanAction || null);
        obs[picked] = (obs[picked] || 0) + 1;
        const pool = L.pool || [];
        const tot = pool.reduce((t, p) => t + p.score, 0);
        if (pool.length && tot > 0) for (const p of pool) exp[label(p.kind, p.task)] = (exp[label(p.kind, p.task)] || 0) + p.score / tot;
        else exp[picked] = (exp[picked] || 0) + 1;
        if (L.override) aimed++;
        if (L.pick === 'EXPEDITION') exped++;
        if (L.committed) committed++;
      }
      const labels = Array.from(new Set(Object.keys(obs).concat(Object.keys(exp))));
      const observed = {}, expected = {};
      let maxAbsDelta = 0, worst = null;
      for (const k of labels) {
        observed[k] = +((obs[k] || 0) / Math.max(1, n)).toFixed(4);
        expected[k] = +((exp[k] || 0) / Math.max(1, n)).toFixed(4);
        const d = Math.abs(observed[k] - expected[k]);
        if (d > maxAbsDelta) { maxAbsDelta = d; worst = k; }
      }
      process.stdout.write(JSON.stringify({ n, observed, expected, maxAbsDelta: +maxAbsDelta.toFixed(4), worst, aimed, exped, committed }));
    })().catch(e => { console.error(e); process.exit(2); });
  `;
}

// pickPanel({seed, picks, disableExtras}) -> { ok, n, observed, expected, maxAbsDelta, worst, aimed, exped, committed } | { ok:false, error }
function pickPanel(opts) {
  opts = opts || {};
  const r = spawnSync(process.execPath, ['-e', childCode({ seed: opts.seed, picks: opts.picks || 500, disableExtras: !!opts.disableExtras })],
    { encoding: 'utf8', maxBuffer: 5e6 });
  if (r.status !== 0) return { ok: false, error: (r.stderr || '').slice(0, 500), status: r.status };
  try { return Object.assign({ ok: true }, JSON.parse(r.stdout.trim().split('\n').pop())); }
  catch (e) { return { ok: false, error: 'panel JSON: ' + String(e && e.message || e) }; }
}

module.exports = { pickPanel };
