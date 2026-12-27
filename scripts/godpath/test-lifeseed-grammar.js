'use strict';
// Lifeseed bios read as one narrator (ROADMAP known issue, Lifeseed
// grammar): a plural relation names more than one person ("X's
// grandchildren Yarina called every Sunday" read as one name), kin fates
// spoken in the survivor's voice ("He taught me to swim") are quoted in a
// third-person bio rather than narrated, and the heritage line agrees with
// its pronoun ("he understands more of it than he can say").
const K = require('./lib'), T = K.reporter('lifeseed grammar');
(async () => {
  const G = await K.load({ seed: 11 });
  const ch = G.genCharacter({ origin: 'Portland, Oregon', forceCultureMatch: false, candidate: true, usedNames: new Set(), usedOccs: new Set() });
  T.ok('a generated character carries a lifeseed', !!(ch && ch.lifeseed), ch && ch.name);
  const first = ch.name.split(' ')[0];
  const FP = /\b(I|me|my|mine|we|us|our|ours)\b/;
  const outsideQuotes = s => s.replace(/"[^"]*"/g, '');
  const kin = G.data.lifeseeds.kin;
  const narrated = [], quotedLost = [], plural = [];
  let firstPersonFates = 0;
  for (const k of kin) for (const raw of k.fates) {
    const fate = raw.replaceAll('{first}', first);
    if (FP.test(fate)) firstPersonFates++;
    ch.lifeseed.people = [{ name: 'Sam Reyes', relation: k.relation, fate }];
    for (let i = 0; i < 6; i++) {
      G._usedLands = null;
      const text = G.lifeseedText(ch);
      const line = text.split(/(?<=[.!?]"?) (?=[A-Z])/).filter(x => /Sam/.test(x)).join(' ');
      if (FP.test(outsideQuotes(text))) narrated.push(k.relation + ': ' + line);
      // nothing cut: every word of the fate is still in the bio
      const words = fate.replace(/[^A-Za-z' ]/g, ' ').split(/\s+/).filter(Boolean);
      if (!words.every(w => text.includes(w))) quotedLost.push(k.relation + ': ' + raw);
      if (/children$/.test(k.relation) && !/Sam and the others/.test(text)) plural.push(line);
    }
  }
  T.ok('the data still has kin fates in the survivor\'s voice (spoken aloud in conversation)', firstPersonFates >= 11, String(firstPersonFates));
  T.ok('no bio narrates "me"/"I"/"us" outside a quote', narrated.length === 0, narrated.slice(0, 3).join(' || '));
  T.ok('every word of each fate survives in the bio', quotedLost.length === 0, quotedLost.slice(0, 3).join(' || '));
  T.ok('a plural relation names the one drawn and the others', plural.length === 0, plural.slice(0, 2).join(' || '));
  T.ok('the spoken part of a fate is quoted', G.lifeseedFateSentence('was taken. He taught me to swim') === 'was taken. "He taught me to swim."', G.lifeseedFateSentence('was taken. He taught me to swim'));
  T.ok('a fate with no first person is left a plain sentence', G.lifeseedFateSentence('called Ana every Sunday') === 'called Ana every Sunday.');
  // The heritage line, as game.js writes it, through the real pronoun fill.
  const src = K.readSrc('src/js/game.js');
  const m = src.match(/lv === 1 \? '(, and [^']*)'/);
  T.ok('the heritage line is found in game.js', !!m);
  const Tx = globalThis.Text || (globalThis.Scattering || {}).Text;
  T.ok("the shared text system is loaded", !!(Tx && Tx.conjVerbSlots));
  const he = m && Tx ? Tx.conjVerbSlots(m[1], 'he') : '', they = m && Tx ? Tx.conjVerbSlots(m[1], 'they') : '';
  T.ok('the heritage line agrees with he', /\bhe understands\b/.test(he) && !/\bunderstand more\b/.test(he.replace('understands', '')), he);
  T.ok('and with they', /\bthey understand\b/.test(they), they);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
