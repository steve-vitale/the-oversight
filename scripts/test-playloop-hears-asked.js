#!/usr/bin/env node
// test-playloop-hears-asked.js: the play loop talks first to someone whose
// card says they want a word (their Talk row, havenLife.js: "They want a word
// with you"), before the rotation and before their other rows. The
// national-drop diagnostic (2026-12-28) found villagers' link ideas died
// unheard: the evening rotation never read the card, and a raiser with a
// Use-name row was pressed for a name instead of heard. PL_NOASKED=1 is the
// old bot (the control). Stub card; the policy function is the real one.
// Usage: node scripts/test-playloop-hears-asked.js
'use strict';
const path = require('path');
const PL = require(path.join(path.resolve(__dirname, '..'), 'scripts', 'policies', 'playloop.js'));
let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
// a: needs comforting; b: wants a word and has a Use-name row; c, d: quiet, c spoken with longest ago.
function card(bWants) {
  const st = { presses: [] };
  const talk = vid => ({ id: 'talk', ok: true, sub: vid === 'b' && bWants ? 'They want a word with you · 10 kcal' : '10 kcal' });
  const rows = { a: [{ id: 'comfort', ok: true, opts: [] }], b: [{ id: 'usename', ok: true }], c: [], d: [] };
  const P = {
    st: () => ({ scholar: { day: 9 }, village: { needs: {} } }),
    havenPeople: () => ['a', 'b', 'c', 'd'].map(vid => ({ vid, acts: [talk(vid)].concat(rows[vid]) })),
    havenPersonDo: (vid, id) => { st.presses.push(vid + ':' + id); return { ok: true }; },
    havenTalkState: () => null,
  };
  return { P, st };
}
const run = (env, bWants) => withEnv('PL_NOASKED', env, () => { const c = card(bWants); const ctx = { plPersonDay: { a: 1, b: 5, c: 2, d: 8 } }; PL.sense.people(c.P, ctx, 10); return { presses: c.st.presses, ctx }; });
const n = run(null, true);
ok('the one who wants a word is talked to, first', n.presses[0] === 'b:talk' && n.ctx.plHeardAsked === 1, JSON.stringify(n.presses));
ok('not pressed for a name instead', !n.presses.includes('b:usename'), JSON.stringify(n.presses));
ok('the one who needs comfort still gets it, and the quiet one is still seen', n.presses.includes('a:comfort') && n.presses.includes('c:talk'), JSON.stringify(n.presses));
const q = run(null, false);
ok('with nobody asking, the evening is the old one', JSON.stringify(q.presses) === JSON.stringify(['a:comfort', 'b:usename', 'c:talk']) && !q.ctx.plHeardAsked, JSON.stringify(q.presses));
const o = run('1', true);
ok('control PL_NOASKED=1: the asker is pressed for a name and not heard', o.presses.includes('b:usename') && !o.presses.includes('b:talk'), JSON.stringify(o.presses));
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
