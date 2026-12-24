#!/usr/bin/env node
// test-competent-haven-putdown.js (w9 2026-12-24): a hungry bearer at Haven
// with full stores and a pack full of the haul puts the haul down and eats
// (competent.js competentEat, havenPutDown): heaviest first, only until the
// food fits; here the wood goes to the stash. The unopened package is made the
// heaviest thing in the pack, so a put-down that ignored what must stay would
// take it first; food, medicine, the package and a trophy stay. The failing control is the
// old bot (COMPETENT_NOPUTDOWN=1): the same scene does not eat.
// Prepared scene on development seed 76106. Usage: node scripts/test-competent-haven-putdown.js
'use strict';
const K = require('./godpath/lib.js');
const { execFileSync } = require('child_process');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

async function run(noPutDown) {
  if (noPutDown) process.env.COMPETENT_NOPUTDOWN = '1'; else delete process.env.COMPETENT_NOPUTDOWN;
  const Game = await K.load({ seed: 76106 });
  K.newRun(Game);
  const C = require('./policies/competent.js');
  const s = Game.state.scholar, v = Game.state.village;
  let haven = null;
  for (let y = 0; y < 9 && !haven; y++) for (let x = 0; x < 9; x++) { const t = Game.tileAt(x, y); if (t && t.type === 'haven') { haven = { x, y }; break; } }
  if (haven) { s.x = haven.x; s.y = haven.y; }
  s.insideHaven = true;
  s.inventory = [
    { id: 'care_package', name: 'Fan care package (unopened)', kg: 12, units: 1, kcalEach: 0, unopened: true },
    { id: 'tooth_necklace', name: 'tooth necklace', kg: 0.5, units: 1, kcalEach: 0 },
    { id: 'bandage', name: 'Bandage', kg: 0.1, units: 2, kcalEach: 0, medType: 'wound', doses: 2 },
  ];
  for (let i = 0; i < 4; i++) s.inventory.push({ id: 'sharpened_stick', itemId: 'sharpened_stick', name: 'Sharpened stick', kg: 0.25, units: 1, kcalEach: 0 });
  s.inventory.push({ id: 'wood', material: 'wood', name: 'Wood log', kg: 2.0, units: 5, kcalEach: 0 });
  s.inventory.push({ id: 'gland_sac', name: 'Gland sac', kg: 0.3, units: 2, kcalEach: 0 });
  const cap = Game.carryCapacity();
  const kg = () => s.inventory.reduce((t, i) => t + (i.kg || 0) * (i.units || 1), 0) + Game.waterWeight();
  for (let n = 0; kg() + 1.5 <= cap && n < 40; n++) s.inventory.push({ id: 'stripped_hide', name: 'Stripped hide', kg: 1.5, units: 1, kcalEach: 0 });
  v.pantry = [{ name: 'Smoked meat', kcalEach: 400, units: 400, kg: 0.2, foodState: 'smoked', edible: true, safe: true, spoilDay: (s.day || 1) + 60 }];
  s.kcal = 600;
  const full = kg() + 0.2 > cap;
  const k0 = s.kcal;
  C.competentEat(Game);
  const names = s.inventory.map(i => i.name);
  return { full, ate: s.kcal - k0, names, log: C.putDownLog(Game), armory: (Game.stashState().weapons || []).length, wood: (Game.stashState().materials || {}).wood || 0 };
}

async function main() {
  const r = await run(false);
  console.log('put-down:', JSON.stringify({ ate: r.ate, log: r.log, armory: r.armory, wood: r.wood }));
  ok('scene: the pack is too full for one more portion', r.full);
  ok('a hungry bearer at Haven with full stores and a full pack eats', r.ate > 0, String(r.ate));
  ok('the takes were refused for weight first, then the haul went down', r.log.refused > 0 && Object.keys(r.log.stashed).length + Object.keys(r.log.dropped).length > 0, JSON.stringify(r.log));
  ok('food, medicine, the unopened package and the trophy stay in the pack', ['Fan care package (unopened)', 'tooth necklace', 'Bandage'].every(n => r.names.includes(n)), r.names.join(', '));
  // the control runs in its own process (one harness per process)
  const r0 = JSON.parse(execFileSync(process.execPath, [__filename, '--old'], { env: Object.assign({}, process.env, { COMPETENT_NOPUTDOWN: '1' }), encoding: 'utf8' }).trim().split('\n').pop());
  console.log('old bot:', JSON.stringify({ ate: r0.ate, log: r0.log }));
  ok('control: the old bot (COMPETENT_NOPUTDOWN=1) does not eat in the same scene', r0.full && r0.ate === 0, String(r0.ate));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
if (process.argv[2] === '--old') run(true).then(r => console.log(JSON.stringify(r))).catch(e => { console.error(e); process.exit(1); });
else main().catch(e => { console.error(e); process.exit(1); });
