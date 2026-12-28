#!/usr/bin/env node
// test-goals-synergies-arm.js: the goals probe's synergies arm does what
// synergies-make-or-break says (scripts/goals.json, ledger C15): every ability
// is held as in the none arm, but no synergy is ever in force, for the bearer
// or the villagers. LIVE, a development seed (never a goal or confirmation
// seed), the capable bot, 40 days: in the none arm synergies are in force on
// most days; in the synergies arm on none, while abilities are still held.
// Each run is its own node process (one harness per process).
// Usage: node scripts/test-goals-synergies-arm.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
let pass = 0, fail = 0;
const ok = (c, m, d) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m + (d ? ' — ' + d : '')); } };
const SEED = 77023, DAYS = 40, POLICY = 'capable';
function run(arm) {
  const code = `
    require(${JSON.stringify(path.join(__dirname, 'sim-harness.js'))});
    const P = require(${JSON.stringify(path.join(__dirname, 'goals-probe.js'))});
    P.probe({ seed: ${SEED}, policyName: '${POLICY}', days: ${DAYS}, arm: '${arm}' }).then(o => {
      process.stdout.write('\\nRESULT ' + JSON.stringify({ synergyDays: o.synergyDays, synergyMax: o.synergyMax, sampleDays: o.sampleDays, held: Object.keys(o.heldDays || {}).length, npcHeld: Object.keys(o.npcHeldDays || {}).length }) + '\\n');
    }).catch(e => { console.error(e && e.stack || e); process.exit(1); });`;
  const r = spawnSync(process.execPath, ['-e', code], { encoding: 'utf8', maxBuffer: 1 << 28, env: process.env });
  const m = /RESULT (.*)/.exec(r.stdout || '');
  if (!m) { console.log((r.stderr || '').slice(-1500)); return null; }
  return JSON.parse(m[1]);
}
const none = run('none'), cut = run('synergies');
ok(none && cut, 'both arms ran', JSON.stringify({ none, cut }));
if (none && cut) {
  ok(none.synergyDays > 0, 'none arm: synergies are in force on some days', JSON.stringify(none));
  ok(cut.synergyDays === 0 && cut.synergyMax === 0, 'synergies arm: no synergy in force on any day', JSON.stringify(cut));
  ok(cut.held > 0 && cut.npcHeld > 0, 'synergies arm: abilities are still held, the bearer\'s and the villagers\'', JSON.stringify(cut));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
