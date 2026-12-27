'use strict';
// FEVER ONCE (w11 2026-12-26, the lead's call; agent decision, not Steve's
// words). A raw risky bite that brings fever printed "Fever by nightfall."
// twice: once from the fever's own words (statusEffects disease.applyText,
// printed by contractDisease), and again on the bite's line. The bite's line
// now names the cause and the harm only, so the words come once per illness,
// and only when a fever is really caught. Prepared scene (labelled): a new
// run, sweet manioc identified at L1 in the codex (a must-cook root), the
// rows built by the game's own forage item builder, the gut's load fixed
// sick (exposeBody), eaten by the single Eat (eatOne), by Eat (eat) and at
// the counter (eatStashOne), which now gives the same fever by the same
// path. Corpse handling and burial harm but model no disease, so their
// lines no longer promise a fever (words only).
const K = require('./lib'), T = K.reporter('fever once');
(async () => {
  const G = await K.load({ seed: 20261232 });
  K.newRun(G);
  const s = G.state.scholar, C = G.state.codex.plants = G.state.codex.plants || {};
  const plant = G.data.plants.find(p => p.id === 'sweet_cassava');
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const ex0 = G.exposeBody, cd0 = G.contractDisease;
  const fevers = () => (G.seList('scholar') || []).filter(e => e.id === 'disease').length;
  const bite = (how, opts) => {
    C.sweet_cassava = { level: 1 };
    const it = G.foodForageItem(plant, true, 1, plant.caloriesPerUnit, s.day || 1);
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0)); s.inventory.push(it);
    s.kcal = 0; s.health = 100; s.statuses = [];
    heard.length = 0;
    G.exposeBody = function (who, kind) { return kind === 'gut' ? true : ex0.apply(this, arguments); };
    if (opts && opts.refuse) G.contractDisease = function () { return false; };
    if (how === 'counter') { s.inventory.pop(); const st = G.prepStash(); st.length = 0; st.push(it); }
    try { if (how === 'eat') G.eat(); else if (how === 'counter') G.eatStashOne(0); else G.eatOne(s.inventory.indexOf(it)); } finally { G.exposeBody = ex0; G.contractDisease = cd0; }
    const said = heard.join(' / ');
    return { said, times: (said.match(/Fever by nightfall/g) || []).length, fever: fevers(), hp: s.health, risky: !!it.diseaseRisk };
  };

  T.section('1. the single Eat: a raw must-cook root, the gut objects');
  let r = bite('one');
  T.ok('(prepared: the root is risky raw)', r.risky, r.said);
  T.ok('a fever is caught', r.fever === 1, `${r.fever} | ${r.said}`);
  T.ok('"Fever by nightfall" is said once', r.times === 1, `${r.times} | ${r.said}`);
  T.ok('the bite\'s line still names the cause and the harm', /was raw \(it needed cooking\)\. \(-\d+ health\)/.test(r.said), r.said);

  T.section('2. Eat (the whole meal): the same');
  r = bite('eat');
  T.ok('a fever is caught', r.fever === 1, `${r.fever} | ${r.said}`);
  T.ok('"Fever by nightfall" is said once', r.times === 1, `${r.times} | ${r.said}`);
  T.ok('the bite\'s line still names the cause and the harm', /was raw \(it needed cooking\)\. \(-\d+ health\)/.test(r.said), r.said);

  T.section('3. control: no fever caught, no fever promised');
  r = bite('one', { refuse: true });
  T.ok('no fever', r.fever === 0, `${r.fever} | ${r.said}`);
  T.ok('and the words are not said', r.times === 0, `${r.times} | ${r.said}`);
  T.ok('the harm is still told', /was raw \(it needed cooking\)\. \(-\d+ health\)/.test(r.said) && r.hp < 100, `${r.hp} | ${r.said}`);

  T.section('4. the counter bite: the same food, the same result (fever, said once)');
  r = bite('counter');
  T.ok('the harm is told, naming the cause', /was raw \(it needed cooking\)\. \(-\d+ health\)/.test(r.said) && r.hp < 100, `${r.hp} | ${r.said}`);
  T.ok('a fever is caught, as from the pack', r.fever === 1, `${r.fever} | ${r.said}`);
  T.ok('"Fever by nightfall" is said once', r.times === 1, `${r.times} | ${r.said}`);

  T.section('5. corpses: the handling and the burial harm, and promise no fever they do not give');
  const st5 = G.state.scholar.day || 1;
  const corpse = id => ({ id, kind: 'person', villagerId: 'v_corpse_' + id, x: 1, y: 1, dayDied: st5 - 6, items: [] });
  const touch = (fn) => {
    s.health = 100; s.statuses = []; heard.length = 0;
    G.exposeBody = function (who, kind) { return kind === 'rot' ? true : ex0.apply(this, arguments); };
    try { fn(); } finally { G.exposeBody = ex0; }
    const said = heard.join(' / ');
    return { said, times: (said.match(/Fever by nightfall/g) || []).length, fever: fevers(), hp: s.health };
  };
  const c1 = corpse('a'); G.corpses().push(c1);
  r = touch(() => G._corpseFirstTouch(c1));
  T.ok('(prepared: handling the remains harmed)', r.hp < 100 && /remains was a mistake\. \(-\d+ health\)/.test(r.said), `${r.hp} | ${r.said}`);
  T.ok('no fever caught, and none promised', r.fever === 0 && r.times === 0, `${r.fever} ${r.times} | ${r.said}`);
  const c2 = corpse('b'); G.corpses().push(c2);
  r = touch(() => G.buryCorpse(c2.id));
  T.ok('(prepared: the burial harmed)', r.hp < 100 && /cost you\. \(-\d+ health\)/.test(r.said), `${r.hp} | ${r.said}`);
  T.ok('no fever caught, and none promised', r.fever === 0 && r.times === 0, `${r.fever} ${r.times} | ${r.said}`);

  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
