#!/usr/bin/env node
// test-trust-words.js: trust is said in words on screen, never as a number,
// where the code already has the words (coordinator 2026-12-25, after
// "(70/100, steady)" on a person card: "Growth is felt" / "If you don't
// know, it doesn't show"). Where a number told the player what was needed,
// the words still say where they stand AND what is missing. Reading People
// still reads finer than the band alone.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./lib');
const T = K.reporter('test-trust-words');
const ROOT = path.resolve(__dirname, '..', '..');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const digit = s => /\d/.test(String(s));

  T.section('1. the finer read, in band words');
  const L = t => G.trustLean(t);
  T.ok('24: near Wary (top of Distrustful)', L(24) === 'near Wary', L(24));
  T.ok('12: barely Distrustful', L(12) === 'barely Distrustful', L(12));
  T.ok('18: firmly Distrustful', L(18) === 'firmly Distrustful', L(18));
  T.ok('49: near Friendly', L(49) === 'near Friendly', L(49));
  T.ok('95: firmly Devoted (no band above)', L(95) === 'firmly Devoted', L(95));
  T.ok('0: firmly Hostile (no band below to be barely in)', L(0) === 'firmly Hostile', L(0));
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  v.trust = v.trust || {}; v.trust[vid] = 70;
  const plain = G.trustTone(vid);
  const mt = G.modTarget; G.modTarget = function (t, d) { return t === 'social.trust_read' ? 1 : mt.call(this, t, d); };
  let read = '';
  try { read = G.trustTone(vid); } finally { G.modTarget = mt; }
  T.ok('Reading People: no number on the card', !digit(read), read);
  T.ok('Reading People: a finer read than the band alone', read !== plain && read.startsWith(plain) && /near Loyal/.test(read), `${plain} -> ${read}`);
  T.ok('without it: the band alone, no number', !digit(plain) && plain === 'Friendly.', plain);

  T.section('2. what is needed, said as where they stand and what is missing');
  const gw = (t, n, f, s) => G.trustGapWords(t, n, f, s);
  T.ok('short by a little', /they'd need to trust you a little more to join you/.test(gw(17, 20, 'to join you')) && !digit(gw(17, 20, 'to join you')), gw(17, 20, 'to join you'));
  T.ok('short by more', /trust you more /.test(gw(8, 20, 'to join you')), gw(8, 20, 'to join you'));
  T.ok('short by much more', /much more/.test(gw(0, 20, 'x')), gw(0, 20, 'x'));
  T.ok('met: enough', /that is enough for full shares/.test(gw(15, 15, 'for full shares', 'ov')), gw(15, 15, 'for full shares', 'ov'));
  T.ok('a village is read in its own words', /^They know your face/.test(gw(12, 20, 'to share the ground', 'ov')), gw(12, 20, 'to share the ground', 'ov'));
  T.ok('a person: where they stand, plainly', /^They still distrust you: /.test(gw(17, 20, 'to join you')), gw(17, 20, 'to join you'));

  // the party refusal through the real path
  const st = G.state.scholar;
  st.codexUnlocked = true; G.state.systemArrived = true; v.partyUnlocked = true;
  const who = (v.roster || []).filter(id => id !== G.villagerId)[1];
  v.trust[who] = 14;
  const r = G.inviteToParty(who);
  T.ok('inviting someone who barely knows you: refused, in words, with what is missing', r && r.ok === false && /still distrust you: they'd need to trust you/.test(r.msg || '') && !/Trust \d|\d+\/\d+/.test(r.msg || ''), JSON.stringify(r));

  T.section('2b. a neighbour, through the real paths');
  // PREPARED: a village bound to Haven, its trust set.
  const far = (G.state.otherVillages || []).find(o => o && (o.population || 0) > 2);
  G.hierarchyState().push({ id: 'lT', primary: 'haven', subordinate: far.id, status: 'active', trust: 22, tributeKcalPerWeek: 0 });
  const heard = K.captureSays(G);
  const ans = G.aidAskVillage(far.id, 'runner', {});
  const no = heard.find(t => /asks a lot/.test(t)) || '';
  T.ok('a neighbour who trusts Haven too little stays home, and says so', ans === 'refused' && !!no, JSON.stringify({ ans, heard: heard.slice(-3) }));
  T.ok('the bond is named in its word, no number in the line', no.includes('trust between us is ' + G.trustWord(22) + ',') && !digit(no), no);
  G.linkWith(far.id).arrears = 5000;
  const row = (G.havenGatherings() || []).find(x => x.id === 'forgive:lT');
  T.ok('forgiving an old debt is offered at the fire', !!row, JSON.stringify((G.havenGatherings() || []).map(x => x.id)));
  T.ok('what it does to their trust is said in words, no number', !!row && /trust/i.test(row.sub) && !digit(row.sub), row && row.sub);

  T.section('3. no number left in the screen forms');
  const src = f => fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8');
  T.ok('app.js: the realm link row has no trust number', !/· trust \$\{l\.trust\}/.test(src('app.js')));
  T.ok('app.js: the realm choices name no trust change in numbers', !/trust [+−-]\d/.test(src('app.js').split('\n').filter(l => /btn\('/.test(l)).join('\n')));
  T.ok('hierarchy.js: no "trust: N" or "Trust with X: N"', !/trust: \$\{link\.trust\}|Trust with \$\{[^}]*\}: \$\{link\.trust\}|trust \$\{link\.trust\}, below/.test(src('hierarchy.js')));
  T.ok('betrayal.js: no "Trust 20+ needed" or "(Trust N/15.)"', !/Trust 20\+ needed|\/15\.\)/.test(src('betrayal.js')));
  T.ok('party.js: no "(Trust N/floor)"', !/\(Trust \$\{trust\}\//.test(src('party.js')));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
