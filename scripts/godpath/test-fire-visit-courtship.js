'use strict';
// SITTING AT THEIR FIRE (2026-11-16). The charter decline says "walk to
// their fire and study their codex ... give it weeks", but every positive
// opinion source except broadcast wins was once per village (codex +3,
// join +5), so a village that never heard Haven win could never reach the
// charter's opinion 10. The whole-game bot found no trade target in 9 runs.
// Proven through the live runtime (studyVillageCodex at their fire):
// - the first study is +3 (unchanged);
// - a return a week or more later is +2; the same week is nothing;
// - visits stop adding at 15; a linked village is not courted this way;
// - four weekly visits take a cold village (0) to the charter's 10.
// Failing control: away from their fire, the study is refused and nothing moves.
const K = require('./lib'), T = K.reporter('fire-visit-courtship');

(async () => {
  const G = await K.load({ seed: 20261116, narration: true });
  K.newRun(G);
  const s = G.state.scholar;
  const quiet = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };
  // A village gets its codex when Haven first approaches (catchUpSim).
  const ov = (G.state.otherVillages || []).find(v => v && v.id !== 'haven' && Number.isFinite(v.x));
  if (ov && !ov.codex) quiet(() => G.catchUpSim(ov));
  T.ok('a foreign village with a codex exists', !!(ov && ov.codex));
  ov.opinion = 0; delete ov._codexOpinionGiven; delete ov._fireVisitDay;
  const atFire = () => { G.map.px = ov.x; G.map.py = ov.y; };

  T.section('failing control: away from their fire');
  G.map.px = ov.x + 5; G.map.py = ov.y + 5;
  if (Math.abs(G.map.px - ov.x) + Math.abs(G.map.py - ov.y) <= 2) { G.map.px = 0; G.map.py = 0; }
  quiet(() => G.studyVillageCodex(ov.id));
  T.ok('far away, the study is refused and opinion stays 0', (ov.opinion || 0) === 0, `opinion ${ov.opinion}`);

  T.section('weeks at their fire');
  atFire(); s.day = 20;
  quiet(() => G.studyVillageCodex(ov.id));
  T.ok('first study: +3', ov.opinion === 3, `opinion ${ov.opinion}`);
  s.day = 23; quiet(() => G.studyVillageCodex(ov.id));
  T.ok('back the same week: nothing more', ov.opinion === 3, `opinion ${ov.opinion}`);
  s.day = 27; quiet(() => G.studyVillageCodex(ov.id));
  T.ok('back a week later: +2', ov.opinion === 5, `opinion ${ov.opinion}`);
  s.day = 34; quiet(() => G.studyVillageCodex(ov.id));
  s.day = 41; quiet(() => G.studyVillageCodex(ov.id));
  s.day = 48; quiet(() => G.studyVillageCodex(ov.id));
  T.ok('four weekly visits reach the charter\'s 10', ov.opinion >= 10, `opinion ${ov.opinion}`);
  for (let d = 55; d < 200; d += 7) { s.day = d; quiet(() => G.studyVillageCodex(ov.id)); }
  T.ok('visits stop adding at 15', ov.opinion === 15, `opinion ${ov.opinion}`);

  T.section('a linked village is tended, not courted');
  ov.opinion = 4; s.day = 300;
  const _lw = G.linkWith; G.linkWith = (id) => (id === ov.id ? { id: 'x', status: 'active' } : _lw.call(G, id));
  quiet(() => G.studyVillageCodex(ov.id));
  G.linkWith = _lw;
  T.ok('with a link, a visit adds nothing', ov.opinion === 4, `opinion ${ov.opinion}`);

  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
