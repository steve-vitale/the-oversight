// test-sim-bundlesheet-a: proof for feast bundle sheet voicing
// (prereg evidence/2026-12-19/sim-bundlesheet-a-prereg.md).
// Staged states 0/6, partial, complete: rendered sheet must match
// engine feastBundleCheck/feastPlan plan.bundle EXACTLY; post-feast
// incomplete line truthful; complete feast gets no incomplete line;
// helper pure (zero Math.random draws). app.js planner wiring is
// string proof (app.js is DOM-only, excluded from node harness).
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./godpath/lib');

function bundlePantry() {
  return [
    { name: 'Blackberries', kcalEach: 100, units: 3, foodKind: 'plant', foodState: 'raw', plantId: 'blackberry' },
    { name: 'Garden muscadine', kcalEach: 100, units: 3, foodKind: 'plant', foodState: 'raw', plantId: 'muscadine', gardenShares: { ordinary: 1 } },
    { name: 'Brewed dandelion tea', kcalEach: 100, units: 3, foodKind: 'plant', foodState: 'cooked', plantId: 'dandelion' },
    { name: 'Ginseng root', kcalEach: 100, units: 3, foodKind: 'plant', foodState: 'raw', plantId: 'american_ginseng' },
    { name: 'Smoked fish', kcalEach: 100, units: 3, foodKind: 'meat', foodState: 'preserved', plantId: null },
    { name: 'Pemmican', kcalEach: 100, units: 3, itemId: 'pemmican', foodKind: 'meat', foodState: 'pemmican', plantId: null },
  ];
}
const eqArr = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);
const said = [];
function captureSay(Game) { const orig = Game.say.bind(Game); Game.say = (t) => { said.push(String(t)); return orig(t); }; }

async function main() {
  const T = K.reporter('test-sim-bundlesheet-a');
  const Game = await K.load({ seed: 7 });
  K.newRun(Game);
  captureSay(Game);
  const defs = Game.feastBundleDefs();
  const labelOf = {}; for (const d of defs) labelOf[d.id] = d.label;
  const defOrder = defs.map(d => d.id);

  T.ok('sheet helper exists', typeof Game.feastBundleSheet === 'function', typeof Game.feastBundleSheet);
  if (typeof Game.feastBundleSheet !== 'function') { T.done(); return; }

  // --- purity: zero RNG draws ---
  let draws = 0; const origRandom = Math.random;
  Math.random = function () { draws++; return origRandom(); };
  Game.state.codex.recipes = {};
  const zero = Game.feastBundleCheck([], {});
  const zeroSheet = Game.feastBundleSheet(zero);
  Math.random = origRandom;
  T.ok('helper consumes zero RNG', draws === 0, 'draws ' + draws);

  // --- 0/6 ---
  T.ok('0/6 count', zeroSheet.count === 0 && zeroSheet.needed === 6 && zeroSheet.total === 12 && zeroSheet.complete === false, JSON.stringify(zeroSheet));
  T.ok('0/6 filled empty, missing = all 12 in def order',
    eqArr(zeroSheet.filledIds, []) && eqArr(zeroSheet.missingIds, defOrder) &&
    eqArr(zeroSheet.missing, defOrder.map(id => labelOf[id])), JSON.stringify(zeroSheet.missingIds));
  T.ok('0/6 planner line names 0 of 6 + 6-of-12 rule',
    /0 of the 6 gifts/.test(zeroSheet.plannerLine) && /any 6 of 12 kinds/.test(zeroSheet.plannerLine), zeroSheet.plannerLine);
  T.ok('0/6 detail names feast-embassy + buy-out + National half',
    /feast-embassy deed/.test(zeroSheet.plannerDetail) && /buy the bundle out/.test(zeroSheet.plannerDetail) &&
    /National Standing is the other half/.test(zeroSheet.plannerDetail), zeroSheet.plannerDetail);
  console.log('SHEET 0/6: ' + zeroSheet.plannerLine + ' || ' + zeroSheet.plannerDetail);

  // --- partial (3/6): foraged + cooked meat + guest of honor ---
  const partial = Game.feastBundleCheck([
    { foodKind: 'plant', foodState: 'raw', plantId: 'blackberry' },
    { foodKind: 'meat', foodState: 'cooked', plantId: 'meat_white_tailed_deer' },
  ], { star: true });
  const pSheet = Game.feastBundleSheet(partial);
  const wantFilled = defOrder.filter(id => partial.contributions.includes(id));
  const wantMissing = defOrder.filter(id => !partial.contributions.includes(id));
  T.ok('partial count matches engine', pSheet.count === partial.count && partial.count === 3, pSheet.count + '/' + partial.count);
  T.ok('partial filled ids/labels exact vs engine',
    eqArr(pSheet.filledIds, wantFilled) && eqArr(pSheet.filled, wantFilled.map(id => labelOf[id])), JSON.stringify(pSheet.filled));
  T.ok('partial missing ids/labels exact vs engine',
    eqArr(pSheet.missingIds, wantMissing) && eqArr(pSheet.missing, wantMissing.map(id => labelOf[id])), JSON.stringify(pSheet.missing));
  T.ok('partial planner line truthful', /3 of the 6 gifts/.test(pSheet.plannerLine), pSheet.plannerLine);
  T.ok('partial served line truthful (count + filled + missing kinds)',
    /3 of 6 gifts on the table/.test(pSheet.servedLine) &&
    wantFilled.every(id => pSheet.servedLine.includes(labelOf[id])) &&
    wantMissing.every(id => pSheet.servedLine.includes(labelOf[id])), pSheet.servedLine);
  console.log('SHEET partial: ' + pSheet.plannerLine + ' || ' + pSheet.servedLine);

  // --- planner partial via feastPlan: single-stack pantry (the bundle-a table) ---
  K.newRun(Game);
  Game.state.codex.recipes = {};
  Game.state.scholar.prog = Game.state.scholar.prog || {}; delete Game.state.scholar.prog.feastSurge;
  Game.state.village.pantry = [
    { name: 'Purslane', kcalEach: 50, units: 80, foodKind: 'plant', foodState: 'raw', plantId: 'blackberry' },
  ];
  const plan = Game.feastPlan();
  T.ok('planner plan ok with bundle preview', !!plan.ok && !!plan.bundle, JSON.stringify(plan.bundle));
  const planSheet = Game.feastBundleSheet(plan.bundle);
  T.ok('planner sheet count == plan.bundle.count', planSheet.count === plan.bundle.count,
    planSheet.count + '/' + plan.bundle.count + ' ' + JSON.stringify(plan.bundle.contributions));
  T.ok('planner sheet filled == plan.bundle contributions (def order)',
    eqArr(planSheet.filledIds, defOrder.filter(id => plan.bundle.contributions.includes(id))), JSON.stringify(planSheet.filledIds));
  console.log('SHEET planner: ' + planSheet.plannerLine + ' || ' + planSheet.plannerDetail);

  // --- post-feast incomplete line (real hostFeast, single-stack table) ---
  const here = (plan.guests || []).filter(g => g.status === 'here').slice(0, 3).map(g => g.vid);
  const logBefore = said.length;
  const feast = Game.hostFeast({ guests: here });
  T.ok('partial feast held, bundle incomplete', feast.ok === true && !!feast.bundle && feast.bundle.complete === false,
    JSON.stringify(feast.bundle));
  const newLines = said.slice(logBefore);
  const sheetLines = newLines.filter(l => /bundle sheet:/i.test(l));
  T.ok('exactly one post-feast sheet line', sheetLines.length === 1, JSON.stringify(newLines));
  const wantServed = Game.feastBundleSheet(feast.bundle).servedLine;
  T.ok('post-feast line == sheet of actually served bundle', sheetLines[0] === wantServed,
    JSON.stringify(sheetLines[0]) + ' vs ' + JSON.stringify(wantServed));
  console.log('SHEET served: ' + (sheetLines[0] || '(none)'));

  // --- complete state: planner + feast, no incomplete line ---
  K.newRun(Game);
  Game.state.village.pantry = bundlePantry();
  Game.state.codex.recipes = { snare: { level: 3 } };
  Game.state.scholar.prog = Game.state.scholar.prog || {}; Game.state.scholar.prog.feastSurge = 1.5;
  const cPlan = Game.feastPlan();
  const cSheet = Game.feastBundleSheet(cPlan.bundle);
  T.ok('complete planner sheet', cPlan.bundle.complete === true && cSheet.complete === true && cSheet.count === cPlan.bundle.count,
    JSON.stringify(cPlan.bundle));
  T.ok('complete planner line says all 6', /all 6 gifts/.test(cSheet.plannerLine), cSheet.plannerLine);
  console.log('SHEET complete: ' + cSheet.plannerLine + ' || ' + cSheet.plannerDetail);
  const cHere = (cPlan.guests || []).filter(g => g.status === 'here').slice(0, 3).map(g => g.vid);
  const cLogBefore = said.length;
  const cFeast = Game.hostFeast({ guests: cHere });
  T.ok('complete feast held + bundle complete', cFeast.ok === true && !!cFeast.bundle && cFeast.bundle.complete === true,
    JSON.stringify(cFeast.bundle));
  const cLines = said.slice(cLogBefore);
  T.ok('complete feast: THE BUNDLE voiced, no incomplete sheet line',
    cLines.some(l => /THE BUNDLE/.test(l)) && !cLines.some(l => /bundle sheet:/i.test(l)), JSON.stringify(cLines));

  // --- app.js planner wiring (string proof; DOM-only file) ---
  const app = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'app.js'), 'utf8');
  const start = app.indexOf('function renderFeastInline');
  const section = app.slice(start, start + 9000);
  T.ok('app.js renderFeastInline renders sheet from plan.bundle',
    start >= 0 && /feastBundleSheet\(plan\.bundle\)/.test(section) && /plannerLine/.test(section) && /plannerDetail/.test(section),
    'section lacks sheet render');
  T.ok('app.js result card renders sheet from r.bundle',
    /feastBundleSheet\(r\.bundle\)/.test(section), 'result card lacks sheet render');

  T.done();
}
main().catch(e => { console.error(e); process.exit(1); });
