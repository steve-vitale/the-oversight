'use strict';
// COOK CLASS BY FORM (w11 2026-12-26, the lead's call; agent decision, not
// Steve's words). cookClassFor reads a plant's class from cooking.json
// plantClasses, then from a small form map in code (shoots, berries, roots,
// nuts), and otherwise falls back to greens. The "root", "tubers" and "corm"
// forms were not in that map, so roots cooked as leaf greens. They are now
// mapped to tuber in data (plantClasses), not in code.
// Over every plant, the cooking class of the game's own forage item must
// match the plant's form. Forms with no single matching class (flower,
// calyces, gum, none) are not judged, nor items the class table does not
// cook at all (cookClassFor null: their own food kind). The mismatches already in the data
// beyond the root forms are listed in KNOWN by id and reported (not part of
// this fix). The list is exact: a new mismatch fails, and so does a listed
// one that has been fixed, so the list cannot quietly grow or go stale.
const K = require('./lib'), T = K.reporter('cook class by form');
const FAMILY = {
  root: 'tuber', roots: 'tuber', tubers: 'tuber', corm: 'tuber',
  berries: 'fruit', fruit: 'fruit',
  nuts: 'nut', nut: 'nut',
  shoots: 'greens', greens: 'greens', leaves: 'greens',
  grain: 'grain_legume', legume: 'grain_legume', beans: 'grain_legume', pods: 'grain_legume', seeds: 'grain_legume', seed: 'grain_legume',
};
const ROOTS = ['root', 'roots', 'tubers', 'corm'];
// Reported, not fixed here (beyond the lead's scope): id -> class it lands in.
const KNOWN = {
  muscadine: 'fruit', // shoots
  pearl_millet: 'greens', // grain
  sorghum: 'greens', // grain
  cowpea: 'greens', // beans
  baobab: 'greens', // fruit
  tamarind: 'greens', // pods
  okra: 'greens', // pods
  jujube: 'greens', // fruit
  senegal_date_palm: 'greens', // fruit
  egusi_melon: 'greens', // seeds
  wild_rice: 'greens', // grain
  sodom_apple: 'greens', // fruit
  physic_nut: 'greens', // seeds
  thorn_apple: 'greens', // pods
  mango: 'greens', // fruit
  jackfruit: 'greens', // fruit
  chickpea: 'greens', // legume
  masoor_lentil: 'greens', // legume
  jamun: 'greens', // fruit
  amla: 'greens', // fruit
  banyan_fig: 'greens', // fruit
  peepal_fig: 'greens', // fruit
  palmyra: 'greens', // fruit
  nux_vomica: 'greens', // fruit
  rosary_pea: 'greens', // seed
  rice_wild: 'greens', // grain
  asian_persimmon: 'greens', // fruit
  ginkgo_nut: 'greens', // nut
  soybean_wild: 'greens', // legume
  goji_berry: 'greens', // fruit
  mulberry_white: 'greens', // fruit
  loquat: 'greens', // fruit
  bittersweet_nightshade: 'greens', // fruit
  chinese_jujube: 'greens', // fruit
};
(async () => {
  const G = await K.load({ seed: 20261233 });
  K.newRun(G);
  const control = process.argv.includes('--control'); // the old fallback: plantClasses emptied of the root ids
  if (control) {
    const pc = G.data.cooking.plantClasses;
    for (const p of G.data.plants) if (ROOTS.includes(p.form) && p.form !== 'roots') delete pc[p.id];
  }
  const s = G.state.scholar, C = G.state.codex.plants = G.state.codex.plants || {};
  const wrong = {}, rootRows = [];
  for (const p of G.data.plants) {
    const want = FAMILY[p.form];
    if (!want) continue;
    C[p.id] = { level: 2 };
    const it = G.foodForageItem(p, true, 1, p.caloriesPerUnit || 100, s.day || 1);
    const cls = G.cookClassFor(it);
    if (ROOTS.includes(p.form) && !cls) rootRows.push(`${p.id}:${p.form}:none`);
    if (!cls) continue; // not a food the class table cooks (its own kind: nut, grain lump); not judged
    const got = cls.key;
    if (ROOTS.includes(p.form)) rootRows.push(`${p.id}:${p.form}:${got}`);
    if (got !== want) wrong[p.id] = got;
  }
  T.section('1. the root forms (root, roots, tubers, corm) cook as tuber');
  const rootWrong = rootRows.filter(r => !/:tuber$/.test(r));
  T.ok('every root-form plant is judged (none skipped)', rootRows.length === G.data.plants.filter(p => ROOTS.includes(p.form)).length, String(rootRows.length));
  T.ok('every root-form plant lands in tuber', rootWrong.length === 0, rootWrong.join(', ') || rootRows.join(', '));
  T.section('2. every other judged form matches, apart from the reported list');
  const extra = Object.keys(wrong).filter(id => !(id in KNOWN));
  const fixed = Object.keys(KNOWN).filter(id => !(id in wrong));
  const moved = Object.keys(KNOWN).filter(id => id in wrong && wrong[id] !== KNOWN[id]);
  T.ok('no plant outside the reported list lands in a class that does not match its form', extra.length === 0, extra.map(id => `${id}:${G.data.plants.find(p => p.id === id).form}->${wrong[id]}`).join(', '));
  T.ok('the reported list is exact (none fixed and left listed)', fixed.length === 0 && moved.length === 0, `fixed: ${fixed.join(', ')} moved: ${moved.join(', ')}`);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
