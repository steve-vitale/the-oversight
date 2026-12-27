#!/usr/bin/env node
'use strict';
// Each animal's closeDefense (animals.json) is its own weapon: the word, or a
// listed synonym, appears in that animal's own codex or description text, and
// every regions.json apex predator (fauna.predators) names one. A list shifted
// onto the next animal (a hare with antlers, a lion with horns) fails here.
// Usage: node scripts/test-close-defense-data.js [root]
const path = require('path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const { loadGame, setupGame } = require(path.join(root, 'scripts/sim-harness'));
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (info ? ' :: ' + info : '')); } }
// The words each defense may be named by in an animal's own text.
const SYN = {
  antlers: ['antler', 'antlers', 'rack'],
  horns: ['horn', 'horns'],
  tusks: ['tusk', 'tusks'],
  beak: ['beak', 'bill'],
  pinch: ['pinch', 'pinches', 'claw', 'claws', 'pincer', 'pincers'],
  spurs: ['spur', 'spurs'],
  bite: ['bite', 'bites', 'biter', 'teeth', 'tooth', 'toothy', 'jaw', 'jaws', 'fang', 'fangs'],
  claws: ['claw', 'claws', 'talon', 'talons'],
  quills: ['quill', 'quills']
};
function ownText(a) {
  const out = [];
  (function walk(v, k) {
    if (k === 'closeDefense' || k === 'id' || k === 'name' || k === 'scientific') return;
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(x => walk(x));
    else if (v && typeof v === 'object') Object.keys(v).forEach(key => walk(v[key], key));
  })(a);
  return out.join(' ').toLowerCase();
}
(async () => {
  const { Game: G, loadFails } = await loadGame({ seed: 7 });
  check('shared module load', loadFails.length === 0, loadFails.join(','));
  const animals = G.data.animals || [];
  const byId = {}; animals.forEach(a => { byId[a.id] = a; });
  const named = animals.filter(a => a.closeDefense != null);
  check('some animals name a close defense', named.length >= 20, named.length);
  for (const a of named) {
    const syn = SYN[a.closeDefense];
    check(a.id + ': closeDefense "' + a.closeDefense + '" is a known defense', !!syn);
    if (!syn) continue;
    const t = ownText(a);
    const found = syn.some(w => new RegExp('\\b' + w + '\\b').test(t));
    check(a.id + ': "' + a.closeDefense + '" is named in its own text', found, t.slice(0, 160));
  }
  const preds = new Set();
  const regions = G.data.regions || {};
  const list = Array.isArray(regions) ? regions : (regions.regions || Object.values(regions));
  (function walk(v) {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      if (v.fauna && Array.isArray(v.fauna.predators)) v.fauna.predators.forEach(p => preds.add(typeof p === 'string' ? p : p.id));
      Object.values(v).forEach(walk);
    }
  })(list);
  check('regions name apex predators', preds.size >= 5, [...preds].join(','));
  for (const id of preds) {
    const a = byId[id];
    check(id + ' (apex predator) is in animals.json', !!a);
    if (a) check(id + ' (apex predator) names its close defense', !!SYN[a.closeDefense], String(a.closeDefense));
  }
  // An animal that turns on its hunter (fleeDifficulty 'dangerous') answers
  // with a weapon of its own, not the bare floor (lead 2026-12-27: bobcat, dhole).
  for (const a of animals.filter(x => x.fleeDifficulty === 'dangerous')) check(a.id + ' (turns on its hunter) has a close defense', !!SYN[G.closeDefenseOf(a.id)], String(G.closeDefenseOf(a.id)));
  await setupGame(G);
  // On the board, a wide-awake animal beside you shows its own defense in
  // words (encReactRead), never the teeth fallback for a non-biter.
  for (const a of named) {
    const syn = SYN[a.closeDefense] || [];
    const beh = G.encAnimalBehavior(a.id);
    if (beh === 'quilled' || beh === 'bedding' || G.isRegionPredator(a.id)) continue;
    const r = G.encReactRead({ id: a.id, mx: 5, my: 4, aware: 1, pstate: 'graze' }, { x: 4, y: 4 });
    const w = (r && r.word) || '';
    check(a.id + ': the board shows its ' + a.closeDefense, syn.some(x => new RegExp('\\b' + x + '\\b').test(w)), w);
  }
  console.log(pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
