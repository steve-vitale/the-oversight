// Ability census: reads the 2026-12-16 sim-value summaries already on disk
// and abilities.json as it was at the panels' base (e972d70af), and prints
// the per-ability table to stdout. Runs no sims and writes nothing.
// Usage (from the repo root): node evidence/2026-12-27/ability-census/census.js
'use strict';
const zlib = require('zlib'), fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..', '..', '..');
const BASE = 'e972d70af';
const abilities = JSON.parse(execFileSync('git', ['show', BASE + ':src/data/abilities.json'], { cwd: root, maxBuffer: 1 << 26 }).toString());
const panels = {};
for (const f of ['panel', 'holdout400']) {
  const file = path.join(root, 'evidence', '2026-12-16', 'sim-value', f + '-summary.json.gz');
  panels[f] = JSON.parse(zlib.gunzipSync(fs.readFileSync(file))).coverage.groups.abilities.measures;
}
// The legacy pressable abilities: no data actions, pressed through
// Game.activateAbility (abilityActions.js _legacyActivatables).
const LEGACY = new Set(['blood_magic', 'cannibal_frenzy', 'compost_king', 'dowsing', 'echo_location', 'field_medicine', 'herbal_remedy', 'purify', 'time_skip']);
const runs = (f, k, id) => ((panels[f][k].per[id] || {}).runs) | 0;
const rows = abilities.map(a => {
  const r = { id: a.id, unlock: (a.unlock || {}).type || '?', actions: (a.actions || []).length, triggers: (a.triggers || []).length };
  for (const f of ['panel', 'holdout400']) for (const k of ['held', 'playerHeld', 'offered', 'used']) r[f[0] + k] = runs(f, k, a.id);
  r.kind = r.actions ? 'active' : LEGACY.has(a.id) ? 'legacy' : r.triggers ? 'trigger' : 'modifier';
  const used = r.pused + r.hused > 0;
  r.verdict = used ? 'used'
    : r.kind === 'active' ? 'held, never pressed'
    : r.kind === 'legacy' ? 'cannot tell: legacy presses are not counted'
    : r.kind === 'trigger' ? 'held, never triggered'
    : 'cannot tell: no signal for modifiers';
  return r;
});
const order = { active: 0, legacy: 1, trigger: 2, modifier: 3 };
rows.sort((x, y) => (x.verdict === 'used') - (y.verdict === 'used') || order[x.kind] - order[y.kind] || y.hplayerHeld - x.hplayerHeld || x.id.localeCompare(y.id));
console.log('| ability | kind | unlock | held runs p / h | player-held p / h | offered p / h | used runs p / h | verdict |');
console.log('|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.id} | ${r.kind} | ${r.unlock} | ${r.pheld} / ${r.hheld} | ${r.pplayerHeld} / ${r.hplayerHeld} | ${r.poffered} / ${r.hoffered} | ${r.pused} / ${r.hused} | ${r.verdict} |`);
const tally = {};
for (const r of rows) tally[r.verdict] = (tally[r.verdict] || 0) + 1;
console.log('\n' + JSON.stringify(tally));
