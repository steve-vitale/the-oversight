'use strict';
// Every promise a fight button makes is read whole on the phone (390x736):
// three lines beside its label, two on the buttons under the list, and what
// running leaves behind in full. A longer one loses its end, and with it what
// the choice does. The drawing itself is checked by the screen scene
// promise-lines; the widths used here are measured there.
//   --control  one promise a sentence longer: must fail
const K = require('./lib'), P = require('../lib/fight-promises');
const CONTROL = process.argv.includes('--control'), LIST = process.argv.includes('--list');
const T = K.reporter('fight-promise-lines' + (CONTROL ? ' (control)' : ''));
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }), say = G.say; G.say = () => {};
  const all = P.collect(G); G.say = say;
  if (LIST) { process.stdout.write('PROMISES ' + JSON.stringify(all) + '\n', () => process.exit(0)); return; }
  if (CONTROL) all.filter(c => c.group === 'act').sort((a, b) => b.promise.length - a.promise.length)[0].promise += ' They would sooner fight on, and will say so.';
  const kinds = g => all.filter(c => c.group === g).length, bad = all.map(c => [P.cut(c), c]).filter(x => x[0]);
  T.ok('promises of every kind were met', all.length > 150 && ['move', 'act', 'free', 'end', 'escape'].every(kinds) && all.some(c => c.known) && all.filter(c => /walk_in/.test(c.id)).length >= 12 && all.some(c => /^free:order:/.test(c.id)), ['move', 'act', 'free', 'end', 'escape'].map(g => g + ' ' + kinds(g)).join(', ') + ', walk in ' + all.filter(c => /walk_in/.test(c.id)).length);
  const leave = all.filter(c => /^the crew, two left/.test(c.from) && c.id === 'escape:drop');
  T.ok('leaving the crew was met at its longest: a free blow from both, a full pack, two of them badly hurt', leave.some(c => /^They get a free blow, none raised\. .*You leave \d\d things.*The assault ends\..*badly hurt\);.*badly hurt/.test(c.promise)), JSON.stringify(leave.map(c => c.promise)));
  T.ok('every one is read whole', !bad.length, bad.slice(0, 8).map(([why, c]) => `${c.id} "${c.promise}": ${why}`).join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
