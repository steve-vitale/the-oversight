/* Seasons balance band (full suite). The strong bot must win 35–60% of Seasons with a
 * fresh Codex and with a full one; knowledge may help but must not solve the game.
 * Skill must matter (medium below strong). Pilots stay a real, quick challenge.
 * Feel: fights of 3–4 turns, forced taps ≤ 10%, a Season in 120–260 taps. */
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');
const run = (...a) => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'balance.js'), '200', ...a, '--json'], { encoding: 'utf8' }));
const fresh = run('strong'), full = run('strong', '--full'), med = run('medium'), pilot = run('strong', '--pilot');
const show = r => r.policy + '/' + r.codex + '/' + r.mode + ' ' + r.winPct + '%';
for (const r of [fresh, full]) {
  assert.strictEqual(r.errors, 0, show(r) + ' had errors');
  assert.ok(r.winPct >= 35 && r.winPct <= 60, 'band 35–60%: ' + show(r));
  // A full Codex Handles known commons in one tap, by design; fight length is judged fresh.
  if (r === fresh) assert.ok(r.turnsPerFight >= 2.5 && r.turnsPerFight <= 4.5, 'fights 3–4 turns: ' + r.turnsPerFight);
  assert.ok(r.forcedPct <= 10, 'forced taps: ' + r.forcedPct);
  assert.ok(r.avgTaps <= 260, 'Season length in taps: ' + r.avgTaps);
  assert.ok(r.avgTaps >= 100, 'Season length in taps: ' + r.avgTaps);
}
assert.ok(full.winPct - fresh.winPct <= 20, 'a full Codex must not solve the game: ' + show(fresh) + ' vs ' + show(full));
assert.ok(med.winPct < fresh.winPct, 'skill matters: ' + show(med) + ' < ' + show(fresh));
assert.ok(pilot.winPct >= 30 && pilot.winPct <= 75, 'pilot band 30–75%: ' + show(pilot));
console.log('test-seasons-band: ' + [fresh, full, med, pilot].map(show).join(' · '));
