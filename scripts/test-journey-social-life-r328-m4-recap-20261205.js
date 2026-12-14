// test-journey-social-life-r328-m4-recap-20261205.js
// r328 Arm A proof: M4 classifier recognises settled-recap / press-result
// interface grammar (r314 metric review, decided pre-panel), genuine prose
// repeats still flag conversational, and tallyRecapTautology counts only
// same-label recaps. Corpus validation: r314 pre-fix trajectories must
// read tautology > 0 and settled-recap flags instructional.
'use strict';
const fs = require('fs'), path = require('path');
const { classifyM4Flag, tallyRecapTautology } = require('./journey-social-r226-helpers');
let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name); } };

// Settled-recap pair (r314 dominant shape) -> instructional.
check('settled-recap pair instructional',
  classifyM4Flag("We were talking about that debt — that's settled now.",
    "We were talking about that debt — that's settled now. Ask me something else if you want.") === 'instructional');
// Press-result pair -> instructional.
check('press-result pair instructional',
  classifyM4Flag('Nothing came of that press, did it?', 'Nothing came of that press. Hm.') === 'instructional');
// Genuine prose repeat still conversational (no blanket recap exemption).
check('prose repeat still conversational',
  classifyM4Flag('My brother used to sing while he worked the nets.',
    'My brother sang while he worked, every morning.') === 'conversational');
check('unsettled recap still conversational',
  classifyM4Flag('We were talking about my brother and the nets he mended.',
    'We were talking about my brother, the one who mended nets.') === 'conversational');

// Tautology tally.
const t = tallyRecapTautology([
  'We started on that foraging help, then got onto that foraging help.',
  'We started on grief, then got onto what\'s been happening.',
  'We started on that question, then got onto that question. Ask me something else if you want.',
  'Nothing to recap here.',
]);
check('tautology counts same-label only (2)', t.count === 2);
check('tautology examples capped/present', t.examples.length === 2);

// Corpus validation on r314 (pre-fix): tally must read > 0.
const dir = path.join(__dirname, '..', 'evidence', '2026-12-05');
let corpusTaut = 0, corpusFiles = 0;
for (const f of fs.readdirSync(dir).filter(f => /^journey-social-life-r314-\d+\.json$/.test(f))) {
  const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  corpusFiles++;
  corpusTaut += tallyRecapTautology(((s.social || {}).transcripts || [])
    .flatMap(tr => (tr.transcript || []).filter(e => e.who === 'NPC').map(e => e.text))).count;
}
console.log('r314 corpus files=' + corpusFiles + ' tautology=' + corpusTaut);
check('r314 corpus tautology > 0 (instrument not vacuous)', corpusFiles === 4 && corpusTaut > 0);

console.log(pass + '/' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
