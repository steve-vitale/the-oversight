#!/usr/bin/env node
// test-goals-fed-arm.js: the goals probe's fed arm does what food-limits says
// it does: nobody at Haven can go hungry, so the famine clock never ticks and
// a fed Haven never scatters from famine (scripts/goals.json food-limits,
// "the same seed where nobody can go hungry").
//
// LIVE: on one development seed the fixed floor (one night of what everyone at
// Haven needs, FED.floor) never leaves a night with a bare pantry.
//
// PREPARED SCENE, not play, and the failing control: nobody brings food home
// and each dusk the stores hold exactly the floor. Under the old flat floor
// (2,000 kcal, less than one night's meal for a Haven of ten or more) nearly
// everyone goes to bed with nothing and Haven scatters on the third night;
// under the fixed floor they eat and it holds. People really go without, so it
// says the same whether the clock counts bare jars or hungry people.
//
// The control used to be a live run too: seed 77022 had to scatter, then 77023
// had to be bare two nights running. Each fair fix to food (one hunger rule at
// the door; uneaten food going back in the stores) moved how that one run went,
// so it tested the day's balance, not the floor. Dropped 2026-12-24; the
// prepared control is the stronger claim and does not depend on it.
//
// Each run is its own node process (one harness per process).
// Seeds are development seeds, never goal or confirmation seeds.
// Usage: node scripts/test-goals-fed-arm.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' — ' + d : '')); } };

const SEED = 77023, DAYS = 32, POLICY = 'playloop';

function run() {
  const code = `
    require(${JSON.stringify(path.join(__dirname, 'sim-harness.js'))});
    const P = require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))});
    P.probe({ seed: ${SEED}, policyName: '${POLICY}', days: ${DAYS}, arm: 'fed' }).then(o => {
      process.stdout.write('\\nRESULT ' + JSON.stringify({ runEnd: o.runEnd, maxHungryDays: o.maxHungryDays, hungry: o.hungry, alive: o.alive, day: o.day, pantryShare: o.pantryShare, plentyDays: o.plentyDays, raids: o.raids }) + '\\n');
    }).catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const env = Object.assign({}, process.env, { SIM_LANDING: 'varied' });
  const r = spawnSync(process.execPath, ['-e', code], { cwd: path.join(__dirname, '..'), env, encoding: 'utf8', maxBuffer: 1 << 28 });
  const line = (r.stdout || '').split('\n').find(l => l.startsWith('RESULT '));
  if (!line) { console.log((r.stderr || '').split('\n').slice(-8).join('\n')); return null; }
  return JSON.parse(line.slice(7));
}

// The prepared scene, `nights` dusks long: what is in store is the floor.
function scene(oldFloor, nights) {
  const code = `
    const { loadGame, setupGame, quietLog } = require(${JSON.stringify(path.join(__dirname, 'sim-harness.js'))});
    const floor = ${oldFloor ? '() => 2000' : `require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))}).FED.floor`};
    (async () => {
      const { Game: G } = await loadGame({ seed: ${SEED} });
      await quietLog(() => setupGame(G, 'Columbus, Ohio'));
      const v = G.state.village, others = () => v.roster.filter(id => id !== G.villagerId), nights = [];
      G.villagerDayProduction = () => 0;
      await quietLog(() => { for (let n = 0; n < ${nights} && !G.over; n++) {
        v.away = {}; v.pantry = [];
        for (const id of others()) G.ownStoreDraw(id, 1e9);
        G.stockPantry(floor(G, v.roster), 'prepared', {});
        const ate = [], meal = G.villagerMealDay;
        G.villagerMealDay = function (id) { const r = meal.apply(this, arguments); ate.push((r && r.ate) || 0); return r; };
        try { G.endDay(); } finally { G.villagerMealDay = meal; }
        nights.push({ fed: ate.filter(k => k >= 1200).length, of: ate.length, clock: v.hungryDays || 0 });
      } });
      process.stdout.write('\\nRESULT ' + JSON.stringify({ runEnd: (G.state.runEnd || {}).why || null, nights }) + '\\n');
      process.exit(0);
    })().catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const r = spawnSync(process.execPath, ['-e', code], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 1 << 28 });
  const line = (r.stdout || '').split('\n').find(l => l.startsWith('RESULT '));
  if (!line) { console.log((r.stderr || '').split('\n').slice(-8).join('\n')); return null; }
  return JSON.parse(line.slice(7));
}

const fed = run();
ok(fed && fed.runEnd !== 'village-lost:scattered', 'the fed arm\'s floor (one night of everyone\'s need) keeps Haven together (playloop seed 77023, 32 days)', JSON.stringify(fed));
ok(fed && fed.maxHungryDays === 0, 'the fed arm\'s famine clock never ticks (no night ends with a bare pantry)', JSON.stringify(fed));
const bare = scene(true, 6);
ok(bare && bare.runEnd === 'scattered' && bare.nights.length === 3 && bare.nights.every(n => n.fed * 2 < n.of),
  'prepared scene, control: on the old floor most go to bed hungry and Haven scatters on the third night', JSON.stringify(bare));
const held = scene(false, 6);
ok(held && !held.runEnd && held.nights.length === 6 && held.nights.every(n => n.fed * 2 > n.of && n.clock === 0),
  'prepared scene: on the fixed floor most eat every night and Haven holds', JSON.stringify(held));
ok(fed && fed.hungry === 0, 'nobody at Haven goes hungry in the fed arm', JSON.stringify(fed));
// The floor is what the people at Haven need tonight, read from them.
const floor = require('./goals-probe.js').FED.floor;
const G = { getPerson: id => ({ a: { kcalPerDay: 2600 }, b: { kcalPerDay: 1800 }, c: {} })[id] };
ok(floor(G, ['a', 'b', 'c']) === 2600 + 1800 + 2000 && floor(G, []) === 0, 'FED.floor is the sum of each resident\'s own kcalPerDay (2,000 for one who has none)', String(floor(G, ['a', 'b', 'c'])));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
