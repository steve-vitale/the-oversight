#!/usr/bin/env node
// test-capable-table-effects.js: capable answers a Table beat by reading each
// answer's effect on the door's main meter from the rules (as a player who
// has sat before; capable.js watchBeatRules/answerEffect), against the bar
// the beat prints. w5's r4 Table oracle (2026-12-18) found the words-list bot
// throwing away sittings it could win:
// - the Feared at its bar choosing "Spend the terror shielding them" (terror -1),
//   which drops it under the bar;
// - the Beloved under its bar choosing "Keep the slot for the headliner" (+1)
//   over "Spend it on the quiet ones" (+3).
// The beats are the real game's (tableStartPath / tableRunBeat on non-goal
// seed 73016), the walk set to the last beat at a chosen meter. The control
// is CAPABLE_READ_EFFECTS=0, the words-only bot, which must choose wrong.
// Usage: node scripts/test-capable-table-effects.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const CAP = require(path.join(ROOT, 'scripts', 'policies', 'capable.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }

(async () => {
  const Game = await K.load({ seed: 73016 });
  K.newRun(Game);
  CAP.watchBeatRules(Game);
  global.__policyRandom = () => 0.5; // no jitter in the judged answer
  // The walk at door `door`, beat `beat` (light branch), main meter set
  // `off` from the bar; the real screen rendered; capable's pick.
  const at = (door, beat, off, env) => {
    Game.tableStartPath(door);
    const T = Game.tableState();
    T.branch = 'light'; T.beat = beat; T.meters = {};
    const b = Game.tableBar(T);
    T.meters[b.main] = b.bar + off;
    Game.tableRunBeat();
    const tc = Game.state.scholar.tableChoices || {};
    const ctx = {};
    const scored = withEnv('CAPABLE_READ_EFFECTS', env, () => (tc.options || []).map(o => ({ id: o.id, sc: CAP.scoreTableOption(Game, o, Game.tableState(), tc.prompt, ctx) })));
    scored.sort((x, y) => y.sc - x.sc);
    return { pick: scored[0] && scored[0].id, scored, bar: b, prompt: String(tc.prompt || ''), ctx };
  };
  const f = at('feared', 2, 0);
  // In words since 2026-12-28 (no counts on screen): updated on purpose.
  ok('the Feared last beat says its bar, in words', /THE BAR — the terror (already holds|is [a-z ]*short of) what the table wants/.test(f.prompt) && !/THE BAR[^<]*\d/.test(f.prompt), f.prompt.slice(0, 400));
  ok('Feared at its bar: keeps the terror (not "Spend the terror", -1 under the bar)', f.pick === 'beat:keep' && f.ctx.capTableEffectRead >= 2, JSON.stringify(f.scored));
  const f0 = at('feared', 2, 0, '0');
  ok('control (words only): spends it, the downgrade w5 found', f0.pick === 'beat:spend', JSON.stringify(f0.scored));
  const fo = at('feared', 2, 3);
  const sp = (fo.scored.find(x => x.id === 'beat:spend') || {}).sc;
  ok('Feared 3 over its bar: spending 1 keeps it over, so the shield is not barred (only the bar-breaking spend is)', sp > 0 && sp > (f.scored.find(x => x.id === 'beat:spend') || {}).sc + 10, JSON.stringify(fo.scored));
  const fu = at('feared', 2, -1);
  ok('Feared 1 under its bar: keep (+1) reaches it, spend (-1) does not', fu.pick === 'beat:keep', JSON.stringify(fu.scored));
  const be = at('beloved', 2, -2);
  ok('Beloved 2 under its bar: "the quiet ones" (+3) over "the headliner" (+1)', be.pick === 'beat:quiet', JSON.stringify(be.scored));
  const be0 = at('beloved', 2, -2, '0');
  ok('control (words only): keeps the slot for the headliner', be0.pick === 'beat:keep', JSON.stringify(be0.scored));
  // Rules, not acts (2026-12-21): the Defiant's "A full harvest" answer
  // ships a real tribute from the pantry when run. Reading it must not run
  // it: the answer is unread (an act) and the pantry is untouched. The
  // control CAPABLE_READ_EFFECTS=acts is the reading that ran it.
  const tribute = (env) => {
    Game.tableStartPath('defiant');
    const T = Game.tableState();
    T.branch = 'light'; T.beat = 0; T.meters = {};
    const v = Game.state.village;
    v.pantry = [{ id: 'grain', name: 'grain', kcalEach: 1000, units: 25 }];
    Game.tableRunBeat();
    const tc = Game.state.scholar.tableChoices || {};
    const ctx = {};
    withEnv('CAPABLE_READ_EFFECTS', env, () => (tc.options || []).forEach(o => CAP.scoreTableOption(Game, o, Game.tableState(), tc.prompt, ctx)));
    return { ids: (tc.options || []).map(o => o.id), units: (v.pantry[0] || {}).units | 0, ctx };
  };
  const tr = tribute(null);
  ok('Defiant tribute beat: reading the answers ships nothing (pantry 25 units kept)', tr.ids.indexOf('beat:harvest') >= 0 && tr.units === 25, JSON.stringify(tr));
  const ta = tribute('acts');
  ok('control CAPABLE_READ_EFFECTS=acts: the reading itself ships the tribute', ta.units < 25, JSON.stringify(ta));
  // The Indispensable's answers are computed (the cage check) but pure rules
  // over the beat: still read. Its leverage door is the most common miss.
  const ix = at('indispensable', 1, -2);
  ok('Indispensable computed cage rules are still read', (ix.ctx.capTableEffectRead | 0) >= 2, JSON.stringify(ix.scored));
  ok('the act paths are named: Defiant and Relay are not read as rules', CAP.RULE_PATHS.indexOf('defiant') < 0 && CAP.RULE_PATHS.indexOf('relay') < 0);
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
