#!/usr/bin/env node
// test-goals-fed-arm.js: the goals probe's fed arm does what food-limits says
// it does: nobody at Haven can go hungry, so the famine clock never ticks and
// a fed Haven never scatters from famine (scripts/goals.json food-limits,
// "the same seed where nobody can go hungry").
//
// The failing control puts back the old flat floor (2,000 kcal in the pantry,
// less than one night's meal for a Haven of ten or more): on the same seed the
// pantry ends bare, the clock ticks and Haven scatters. The fixed floor is one
// night of what everyone at Haven needs (FED.floor), so it never ends bare.
// Each run is its own node process (one harness per process).
// Seeds are development seeds, never goal or confirmation seeds.
// Usage: node scripts/test-goals-fed-arm.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' — ' + d : '')); } };

// Development seed 77023 (playloop, varied landing): under the old floor its
// pantry ends bare and Haven scatters; with the fix it holds.
// Moved from 77022 on 2026-12-23: villagers' magic now works on food
// (villager-magic.js), so that seed's Haven has one bare night, not a famine.
const SEED = 77023, DAYS = 45, POLICY = 'playloop';

function run(oldFloor) {
  const code = `
    require(${JSON.stringify(path.join(__dirname, 'sim-harness.js'))});
    const P = require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))});
    if (${oldFloor ? 'true' : 'false'}) P.FED.floor = () => 2000;
    P.probe({ seed: ${SEED}, policyName: '${POLICY}', days: ${DAYS}, arm: 'fed' }).then(o => {
      process.stdout.write('\\nRESULT ' + JSON.stringify({ runEnd: o.runEnd, maxHungryDays: o.maxHungryDays, hungry: o.hungry, alive: o.alive, day: o.day, pantryShare: o.pantryShare, plentyDays: o.plentyDays, raids: o.raids }) + '\\n');
    }).catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const env = Object.assign({}, process.env, { SIM_LANDING: 'varied' });
  const r = spawnSync(process.execPath, ['-e', code], { cwd: path.join(__dirname, '..'), env, encoding: 'utf8', maxBuffer: 1 << 28 });
  const line = (r.stdout || '').split('\n').find(l => l.startsWith('RESULT '));
  if (!line) { console.log((r.stderr || '').split('\n').slice(-8).join('\n')); return null; }
  return JSON.parse(line.slice(7));
}

const scattered = o => !!(o && o.runEnd === 'village-lost:scattered');

const old = run(true);
ok(old && scattered(old) && old.maxHungryDays >= 1,
  `control: the old 2,000 kcal floor leaves the pantry bare and Haven scatters from famine (${POLICY} seed ${SEED}, ${DAYS} days)`, JSON.stringify(old));
const fed = run(false);
ok(fed && !scattered(fed), 'the fed arm\'s floor (one night of everyone\'s need) keeps Haven together on the same seed', JSON.stringify(fed));
ok(fed && fed.maxHungryDays === 0, 'the fed arm\'s famine clock never ticks (no night ends with a bare pantry)', JSON.stringify(fed));
ok(fed && fed.hungry === 0, 'nobody at Haven goes hungry in the fed arm', JSON.stringify(fed));
// The floor is what the people at Haven need tonight, read from them.
const floor = require('./goals-probe.js').FED.floor;
const G = { getPerson: id => ({ a: { kcalPerDay: 2600 }, b: { kcalPerDay: 1800 }, c: {} })[id] };
ok(floor(G, ['a', 'b', 'c']) === 2600 + 1800 + 2000 && floor(G, []) === 0, 'FED.floor is the sum of each resident\'s own kcalPerDay (2,000 for one who has none)', String(floor(G, ['a', 'b', 'c'])));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
