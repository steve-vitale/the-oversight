#!/usr/bin/env node
// test-competent-haven-putdown.js (w9 2026-12-24): a hungry bearer at Haven
// with full stores and a pack full of the haul puts the haul down and eats
// (competent.js competentEat, havenPutDown): heaviest first, only until the
// food fits; here the wood goes to the stash. The unopened package is made the
// heaviest thing in the pack, so a put-down that ignored what must stay would
// take it first; food, medicine, the package and a trophy stay. The failing control is the
// old bot (COMPETENT_NOPUTDOWN=1): the same scene does not eat.
// Full Integration (access 'remote', System requisition) is where most
// capable takes happen: the 76401/76402 A/B pilot put nothing down because
// the put-down only looked inside the hall. Two more scenes reach the remote
// access through the game's own integration stage (systemArrived,
// integration 80): outside the hall on the Haven tile (stash, then drop at
// home), and out in the field (stash only: nothing is dropped where it would
// be lost; what cannot be stashed stays and the take is still refused).
// Prepared scene on development seed 76106. Usage: node scripts/test-competent-haven-putdown.js
'use strict';
const K = require('./godpath/lib.js');
const { execFileSync } = require('child_process');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

async function run(noPutDown, mode) {
  if (noPutDown) process.env.COMPETENT_NOPUTDOWN = '1'; else delete process.env.COMPETENT_NOPUTDOWN;
  const Game = await K.load({ seed: 76106 });
  K.newRun(Game);
  const C = require('./policies/competent.js');
  const s = Game.state.scholar, v = Game.state.village;
  let haven = null;
  for (let y = 0; y < 9 && !haven; y++) for (let x = 0; x < 9; x++) { const t = Game.tileAt(x, y); if (t && t.type === 'haven') { haven = { x, y }; break; } }
  if (haven) { s.x = haven.x; s.y = haven.y; }
  s.insideHaven = mode === 'hall' || mode === 'byuse' || mode === 'cell';
  if (mode !== 'hall') { Game.state.systemArrived = true; s.integration = 80; }
  if (mode === 'field' || mode === 'fieldbare') {
    const px = Game.map.px, py = Game.map.py;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [px + dx, py + dy]).find(([x, y]) => { const t = Game.tileAt(x, y); return t && t.type !== 'haven'; });
    if (near) { Game.map.px = near[0]; Game.map.py = near[1]; }
  }
  const access = Game.havenStoresAccess(), tileType = (Game.playerTile() || {}).type;
  s.inventory = [
    { id: 'care_package', name: 'Fan care package (unopened)', kg: mode === 'byuse' ? 6 : 12, units: 1, kcalEach: 0, unopened: true },
    { id: 'tooth_necklace', name: 'tooth necklace', kg: 0.5, units: 1, kcalEach: 0 },
    { id: 'bandage', name: 'Bandage', kg: 0.1, units: 2, kcalEach: 0, medType: 'wound', doses: 2 },
  ];
  if (mode !== 'fieldbare') for (let i = 0; i < 4; i++) s.inventory.push({ id: 'sharpened_stick', itemId: 'sharpened_stick', name: 'Sharpened stick', kg: 0.25, units: 1, kcalEach: 0 });
  if (mode !== 'fieldbare' && mode !== 'byuse') s.inventory.push({ id: 'wood', material: 'wood', name: 'Wood log', kg: 2.0, units: 5, kcalEach: 0 });
  if (mode === 'byuse') {
    s.inventory.push({ id: 'sling', itemId: 'sling', name: 'Sling', kg: 0.05, units: 1, kcalEach: 0 });
    s.inventory.push({ id: 'stone', material: 'stone', name: 'Stone', kg: 0.3, units: 12, kcalEach: 0 });
    s.inventory.push({ id: 'bolt', itemId: 'bolt', material: 'bolt', name: 'Crossbow bolt', kg: 0.08, units: 40, kcalEach: 0 });
    s.inventory.push(Game.foodCarcass({ id: 'opossum', name: 'Virginia Opossum' }, 2000, s.day || 1, 'trapped'));
    // A Fusion cell: a 'material' by class that the fusion weapons fire (dropped once in the re-baseline, capable new arm).
    s.inventory.push({ id: 'fusion_cell', itemId: 'fusion_cell', name: 'Fusion cell', kg: 0.3, units: 2, kcalEach: 0 });
  }
  s.inventory.push({ id: 'gland_sac', name: 'Gland sac', kg: 0.3, units: 2, kcalEach: 0 });
  const cap = Game.carryCapacity();
  const kg = () => s.inventory.reduce((t, i) => t + (i.kg || 0) * (i.units || 1), 0) + Game.waterWeight();
  for (let n = 0; kg() + 1.5 <= cap && n < 40; n++) s.inventory.push({ id: 'stripped_hide', name: 'Stripped hide', kg: 1.5, units: 1, kcalEach: 0 });
  if (mode === 'fieldbare' || mode === 'byuse') for (let n = 0; kg() + 0.1 <= cap && n < 40; n++) s.inventory.push({ id: 'hide_scrap', name: 'Hide scrap', kg: 0.1, units: 1, kcalEach: 0 });
  // cell: only Fusion cells could go (the rest is an unopened package), so
  // the put-down has to decide them.
  if (mode === 'cell') {
    s.inventory = [{ id: 'care_package', name: 'Fan care package (unopened)', kg: Math.max(1, cap - Game.waterWeight() - 2.5), units: 1, kcalEach: 0, unopened: true },
      { id: 'fusion_cell', itemId: 'fusion_cell', name: 'Fusion cell', kg: 0.3, units: 8, kcalEach: 0 }];
  }
  v.pantry = [{ name: 'Smoked meat', kcalEach: 400, units: 400, kg: 0.2, foodState: 'smoked', edible: true, safe: true, spoilDay: (s.day || 1) + 60 }];
  s.kcal = 600;
  const full = kg() + 0.2 > cap;
  const k0 = s.kcal;
  C.competentEat(Game);
  const names = s.inventory.map(i => i.name);
  const counter = (Game.prepStash ? Game.prepStash() : []).map(i => i.name);
  return { counter, access, tileType, full, ate: s.kcal - k0, names, log: C.putDownLog(Game), armory: (Game.stashState().weapons || []).length, wood: (Game.stashState().materials || {}).wood || 0 };
}

function child(mode, old) {
  const env = Object.assign({}, process.env); if (old) env.COMPETENT_NOPUTDOWN = '1'; else delete env.COMPETENT_NOPUTDOWN;
  return JSON.parse(execFileSync(process.execPath, [__filename, '--scene', mode, old ? 'old' : 'new'], { env, encoding: 'utf8' }).trim().split('\n').pop());
}
async function main() {
  const r = await run(false, 'hall');
  console.log('put-down:', JSON.stringify({ ate: r.ate, log: r.log, armory: r.armory, wood: r.wood }));
  ok('scene: the pack is too full for one more portion', r.full);
  ok('a hungry bearer at Haven with full stores and a full pack eats', r.ate > 0, String(r.ate));
  ok('the takes were refused for weight first, then the haul went down', r.log.refused > 0 && Object.keys(r.log.stashed).length + Object.keys(r.log.dropped).length > 0, JSON.stringify(r.log));
  ok('food, medicine, the unopened package and the trophy stay in the pack', ['Fan care package (unopened)', 'tooth necklace', 'Bandage'].every(n => r.names.includes(n)), r.names.join(', '));
  // the control runs in its own process (one harness per process)
  const r0 = child('hall', true);
  console.log('old bot:', JSON.stringify({ ate: r0.ate, log: r0.log }));
  ok('control: the old bot (COMPETENT_NOPUTDOWN=1) does not eat in the same scene', r0.full && r0.ate === 0, String(r0.ate));
  // Full Integration, outside the hall on the Haven tile: stash, then drop at home
  const h = child('home', false), h0 = child('home', true);
  console.log('remote at home:', JSON.stringify({ access: h.access, tile: h.tileType, ate: h.ate, log: h.log }), 'old:', JSON.stringify({ ate: h0.ate }));
  ok('scene: outside the hall on the Haven tile, the stores are reached remotely', h.access === 'remote' && h.tileType === 'haven' && h.full, h.access + ' ' + h.tileType);
  ok('remote at home: the haul goes down and the bearer eats', h.ate > 0 && Object.keys(h.log.stashed).length + Object.keys(h.log.dropped).length > 0, JSON.stringify(h.log));
  ok('remote at home: food, medicine, the unopened package and the trophy stay', ['Fan care package (unopened)', 'tooth necklace', 'Bandage'].every(n => h.names.includes(n)), h.names.join(', '));
  ok('control: the old bot does not eat remotely at home either', h0.full && h0.ate === 0, String(h0.ate));
  // Full Integration, out in the field: stash only, never drop
  const f = child('field', false);
  console.log('remote in the field:', JSON.stringify({ access: f.access, tile: f.tileType, ate: f.ate, log: f.log }));
  ok('scene: in the field at Full Integration, the stores are reached remotely', f.access === 'remote' && f.tileType !== 'haven' && f.full, f.access + ' ' + f.tileType);
  ok('in the field the haul is stashed through the System, never dropped', Object.keys(f.log.stashed).length > 0 && Object.keys(f.log.dropped).length === 0, JSON.stringify(f.log));
  // the same field with nothing the stores take: the hides would only drop
  const fb = child('fieldbare', false);
  console.log('remote in the field, nothing stashable:', JSON.stringify({ access: fb.access, ate: fb.ate, log: fb.log }));
  ok('in the field with nothing stashable, nothing is dropped and the take stays refused', fb.access === 'remote' && fb.full && Object.keys(fb.log.dropped).length === 0 && fb.ate === 0 && fb.names.filter(n => n === 'Stripped hide').length > 0, JSON.stringify(fb.log) + ' ate ' + fb.ate);
  // by use: sling stones stay with the sling, bolts with no crossbow are not
  // dropped, the trapped animal goes to the kitchen counter
  const u = child('byuse', false);
  console.log('by use:', JSON.stringify({ ate: u.ate, log: u.log, counter: u.counter }));
  ok('scene: in the hall with a full pack', u.access === 'inside' && u.full, u.access);
  ok('by use: the trapped animal goes to the kitchen counter and the bearer eats', u.counter.includes('Virginia Opossum (trapped)') && !u.names.includes('Virginia Opossum (trapped)') && u.ate > 0, JSON.stringify(u.counter) + ' ate ' + u.ate);
  ok('by use: stones stay while the sling that fires them is carried', u.names.includes('Stone') && !u.log.stashed.Stone && !u.log.dropped.Stone, JSON.stringify(u.log));
  ok('by use: crossbow bolts with no crossbow are never dropped', u.names.includes('Crossbow bolt') && !u.log.dropped['Crossbow bolt'], JSON.stringify(u.log));
  const fc = child('cell', false);
  console.log('cells only:', JSON.stringify({ full: fc.full, ate: fc.ate, log: fc.log, names: fc.names }));
  ok('scene: in the hall, full, with only Fusion cells to put down', fc.full && fc.access === 'inside', JSON.stringify({ full: fc.full, access: fc.access }));
  ok('a Fusion cell is what the fusion weapons fire: never dropped, whatever its class', !fc.log.dropped['Fusion cell'] && (fc.names.includes('Fusion cell') || !!fc.log.stashed['Fusion cell']), JSON.stringify(fc.log));
  ok('by use: a Fusion cell with no fusion weapon carried is never dropped (it is what a weapon fires, whatever its class)', !u.log.dropped['Fusion cell'] && (u.names.includes('Fusion cell') || !!u.log.stashed['Fusion cell']), JSON.stringify(u.log));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
if (process.argv[2] === '--scene') run(process.argv[4] === 'old', process.argv[3]).then(r => console.log(JSON.stringify(r))).catch(e => { console.error(e); process.exit(1); });
else main().catch(e => { console.error(e); process.exit(1); });
