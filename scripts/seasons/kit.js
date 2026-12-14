/* Shared kit for Seasons tests: loads the engine once per process (node has no DOM),
 * plays runs with a chooser, and reports telemetry. No writes into the repo. */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', 'seasons');
const ORDER = ['engine/rng.js', 'engine/core.js', 'content.js', 'engine/setup.js', 'engine/build.js',
  'engine/world.js', 'engine/combat.js', 'engine/hunt.js', 'engine/show.js'];
let S = null;
function load() {
  if (S) return S;
  for (const f of ORDER) require(path.join(ROOT, f));
  S = globalThis.Seasons;
  return S;
}
// Play one run. choose(st, enabledOptions, allOptions) returns an option id.
function play(opts, choose, meta, limit) {
  const S = load();
  let st = S.setup.newRun(opts, meta);
  let n = 0;
  limit = limit || 3000;
  while (!st.over) {
    if (++n > limit) throw new Error('run did not end after ' + limit + ' answers (seed ' + opts.seed + ', ' + (st.decision && st.decision.kind) + ', day ' + st.day + ')');
    const all = S.core.options(st);
    const en = all.filter(o => !o.disabled);
    if (!en.length) throw new Error('softlock: no enabled option for ' + st.decision.kind + ' (seed ' + opts.seed + ', day ' + st.day + ')');
    st = S.core.act(st, choose(st, en, all));
  }
  return st;
}
const randomChooser = st => (s, en) => en[S.rng.int(s.__botRng || (s.__botRng = { rng: S.rng.seedFrom('bot' + s.seedText) }), 0, en.length - 1)].id;
module.exports = { load, play, ROOT };
