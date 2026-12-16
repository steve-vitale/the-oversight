#!/usr/bin/env node
// A fire telling from someone you share no words with is in their tongue,
// and hearing it is how the tongue is learned (Steve 2026-12-15: "Did we
// trash our character diversity in the port over?"). In the classic game a
// person's languages (origin, occupation, polyglot) decide who they can talk
// with: villagers with no shared words ask, warn and wake you in their own
// tongue (foreignLine + renderForeign), and every phrase heard counts toward
// learning it (langExposureGain). The play loop's fire told every telling in
// plain English and nobody's words were ever heard
// (evidence/2026-12-15/diversity). journeys fireEvening now voices each
// telling (fireVoice).
// Proves on the real engine (sim-harness, seeded):
// - a teller with no shared language tells it in their tongue: voice
//   {shared:false, lang, words} with the phrase in «», never the English;
// - hearing it counts: exposure in that tongue rises by one per telling,
//   once (a second fireEvening the same night adds nothing);
// - enough nights and the words start to come (exposure 3: you catch words,
//   the rendered line glosses keywords);
// - a teller you share words with tells it plainly: voice {shared:true}, no
//   exposure gained;
// - a bearer who speaks the teller's tongue hears it plainly (the bearer's
//   languages decide, not the teller's alone).
// Usage: node scripts/test-fire-tongue.js
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

async function child(spec) {
  const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
  const { Game: G } = await loadGame({ seed: spec.seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio', undefined, { occupation: spec.occ }));
  const out = {};
  const s = G.state.scholar;
  if (spec.bearerSpeaks) { s.languages = Object.assign({}, s.languages || {}, { [spec.bearerSpeaks]: 2 }); }
  const residents = (G.state.village.roster || []).filter(v => v !== G.villagerId && G.getPerson(v) && !G.getPerson(v).dead);
  const [far, near] = residents;
  // The far teller speaks only Yoruba; the near teller shares English.
  G.getPerson(far).languages = { native: 'yoruba', yoruba: 2 };
  G.getPerson(near).languages = { native: 'english', english: 2 };
  out.commFar = G.commLevel(far).level;
  out.commNear = G.commLevel(near).level;
  // A ground away from Haven they worked.
  const home = { x: G.map.px, y: G.map.py };
  let spot = null;
  for (let d = 1; d < 6 && !spot; d++) for (const [dx, dy] of [[d, 0], [0, d], [-d, 0], [0, -d]]) { const x = home.x + dx, y = home.y + dy; if (!spot && G.tileAt(x, y) && !G.isSafeTile(x, y)) spot = { nx: x, ny: y }; }
  out.atHome = !!G.journeyAtHome();
  const said = [];
  const say = G.say;
  G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  const nights = [];
  for (let n = 0; n < spec.nights; n++) {
    G.placeLoreVillagerHaul(far, spot, 600 + n);
    G.placeLoreVillagerHaul(near, { nx: spot.nx, ny: spot.ny }, 0);
    const exp0 = (s.langExposure || {}).yoruba || 0;
    const heard = G.fireEvening();
    const exp1 = (s.langExposure || {}).yoruba || 0;
    const again = G.fireEvening();
    const exp2 = (s.langExposure || {}).yoruba || 0;
    const hf = heard.find(h => h.who === far), hn = heard.find(h => h.who === near);
    nights.push({ far: hf && hf.voice, near: hn && hn.voice, gain: exp1 - exp0, again: exp2 - exp1, againLen: again.length });
    // The next night: placeLore keeps tonight's list per day.
    s.day++;
  }
  out.nights = nights;
  out.caught = said.some(m => /starting to catch words in Yoruba/.test(m));
  return out;
}

if (process.argv[2] === '--child') {
  child(JSON.parse(process.argv[3])).then(r => process.stdout.write('\n@@' + JSON.stringify(r) + '\n')).catch(e => { console.error(e); process.exit(1); });
  return;
}

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };
function run(spec) {
  const r = spawnSync(process.execPath, [__filename, '--child', JSON.stringify(spec)], { cwd: ROOT, encoding: 'utf8', env: process.env, maxBuffer: 64 << 20 });
  // A mutant run (scripts/mutation.js) reads the harness's lines from here.
  if (/\[mutant\] INVALID/.test(r.stderr || '')) { console.log(r.stderr); process.exit(97); }
  process.stderr.write(((r.stderr || '').match(/^\[mutant\].*$/gm) || []).join('\n') + '\n');
  const m = /\n@@(.*)\n?$/.exec(r.stdout || '');
  if (!m) { console.log((r.stderr || '').slice(-2000)); throw new Error('child failed'); }
  return JSON.parse(m[1]);
}

const A = run({ seed: 7, occ: 'er_nurse', nights: 4 });
ok(A.commFar === 'none' && A.commNear === 'full' && A.atHome, `setup: the Yoruba speaker shares no words with the bearer, the other shares English, the bearer is at Haven (${A.commFar}/${A.commNear})`);
const n0 = A.nights[0];
ok(n0.far && n0.far.shared === false && n0.far.lang === 'yoruba' && /«.+»/.test(n0.far.words || ''), `a teller with no shared words tells it in their tongue: ${JSON.stringify(n0.far)}`);
ok(n0.far && !/\(.*—/.test(n0.far.words || '') && !/translates/.test(n0.far.words || ''), 'the first night it is not translated: only the phrase');
ok(A.nights.every(n => n.gain === 1), `hearing it counts once per telling (gains ${A.nights.map(n => n.gain).join(',')})`);
ok(A.nights.every(n => n.again === 0), 'a second look at the same night hears nothing new');
ok(n0.near && n0.near.shared === true, `a teller who shares English tells it plainly: ${JSON.stringify(n0.near)}`);
ok(A.caught, 'after three nights the bearer starts to catch words in Yoruba (langExposureGain)');
const last = A.nights[A.nights.length - 1].far;
ok(last && /you catch/.test(last.words || ''), `then the words shown gloss what is caught: ${last && last.words}`);
const B = run({ seed: 7, occ: 'er_nurse', nights: 1, bearerSpeaks: 'yoruba' });
ok(B.commFar === 'full' && B.nights[0].far && B.nights[0].far.shared === true && B.nights[0].gain === 0, 'a bearer who speaks Yoruba hears the same teller plainly and learns nothing new');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
