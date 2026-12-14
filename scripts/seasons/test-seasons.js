/* Seasons: the engine holds together. Quick list.
 * - content builds clean (effects, synergies, monster answers, prey, jobs)
 * - same seed + same choices = same Season (determinism)
 * - save after every tap, load, continue = the same Season (save/resume)
 * - random legal play never crashes or softlocks, every run ends
 * - every decision has 2+ real options most of the time (forced taps ≤ 10%)
 * Writes nothing into the repo. */
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const path = require('path');
const kit = require('./kit');
const { makeBot, POLICIES } = require('./bots');
const S = kit.load();
let pass = 0;
const ok = (c, m) => { assert.ok(c, m); pass++; };

// 1. Content gates (read-only check mode).
const tool = path.join(kit.ROOT, 'tools', 'build-content.js');
const out = execFileSync(process.execPath, [tool, '--check'], { encoding: 'utf8' });
ok(!/PROBLEMS/.test(out), 'content check has problems:\n' + out);
ok(Object.keys(S.content.abilities).length >= 90, 'all abilities present');
ok(Object.values(S.content.abilities).every(a => a.effect), 'every ability has a Seasons effect');
for (const p of Object.keys(S.content.paths)) {
  const n = S.content.synergies.filter(s => s.requires.some(r => S.content.abilities[r] && S.content.abilities[r].path === p)).length;
  ok(n >= 2, p + ' has ' + n + ' synergies (need 2)');
}
ok(S.content.survivors.every(s => s.age >= 18), 'adults only');

// 2. Determinism.
const runA = kit.play({ seed: 'det-1' }, makeBot('strong', POLICIES.strong, 1), { runs: 3 });
const runB = kit.play({ seed: 'det-1' }, makeBot('strong', POLICIES.strong, 1), { runs: 3 });
ok(JSON.stringify(runA.over) === JSON.stringify(runB.over) && runA.telemetry.taps === runB.telemetry.taps, 'same seed, same Season');

// 3. Save/resume after every tap reaches the identical ending.
{
  const bot = makeBot('strong', POLICIES.strong, 2);
  let st = S.setup.newRun({ seed: 'save-1' }, { runs: 3 });
  let n = 0;
  while (!st.over && n++ < 3000) {
    st = S.core.deserialize(S.core.serialize(st));
    const en = S.core.options(st).filter(o => !o.disabled);
    st = S.core.act(st, bot(st, en));
  }
  const ref = kit.play({ seed: 'save-1' }, makeBot('strong', POLICIES.strong, 2), { runs: 3 });
  ok(st.over && JSON.stringify(st.over) === JSON.stringify(ref.over), 'save/resume every tap matches an unbroken run');
  let threw = false;
  try { S.core.deserialize(JSON.stringify({ v: 999, state: {} })); } catch (e) { threw = /another version/.test(e.message); }
  ok(threw, 'a save from another version is refused with a message');
}

// 4. Fuzz: random legal answers, seasons and pilots.
{
  const N = +(process.env.SEASONS_FUZZ || 400);
  let taps = 0, forced = 0;
  for (let i = 0; i < N; i++) {
    const bot = { rng: S.rng.seedFrom('fz' + i) };
    const st = kit.play({ seed: 'fuzz' + i, mode: i % 4 === 0 ? 'pilot' : 'season' }, (s, en) => en[S.rng.int(bot, 0, en.length - 1)].id);
    ok(st.over && typeof st.over.text === 'string', 'run ' + i + ' ended with a verdict');
    taps += st.telemetry.taps; forced += st.telemetry.forced;
  }
  ok(forced / taps <= 0.1, 'forced taps ' + (100 * forced / taps).toFixed(1) + '% (≤10%)');
}

// 5. Illegal answers are refused, not applied.
{
  const st = S.setup.newRun({ seed: 'illegal' }, { runs: 3 });
  let threw = false;
  try { S.core.act(st, 'not-an-option'); } catch (e) { threw = /Illegal answer/.test(e.message); }
  ok(threw && st.decision.kind === 'contestant', 'illegal answer refused, state untouched');
}

// 6. A picked-up Pilot can be aired as a full Season and played to an ending.
{
  let renewed = 0;
  for (let i = 0; i < 60 && renewed < 3; i++) {
    const pilot = kit.play({ seed: 'renew' + i, mode: 'pilot' }, makeBot('strong', POLICIES.strong, i), { runs: 3 });
    if (!pilot.over.won) continue;
    let st = S.show.renew(pilot);
    ok(st.mode === 'season' && !st.over && st.decision && st.decision.kind === 'box', 'renewed Pilot opens with the pickup box');
    const bot = makeBot('strong', POLICIES.strong, 100 + i);
    let n = 0;
    while (!st.over && n++ < 3000) st = S.core.act(st, bot(st, S.core.options(st).filter(o => !o.disabled)));
    ok(st.over && st.day >= 5, 'renewed Season reaches an ending');
    renewed++;
  }
  ok(renewed >= 1, 'at least one Pilot got picked up and renewed');
}

console.log('test-seasons: ' + pass + ' checks passed');
