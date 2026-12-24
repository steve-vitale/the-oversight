// test-use-name-unique: the naming rite does not give a name someone living
// at Haven already answers to.
//
// Found in the play-loop saves (w10 2026-12-23, seed 64404 day 88): two
// Wrens, two Sparrows and two Ridges at one fire, each a use-name the rite
// gave twice. Now bestowUseName refuses, aloud, a name someone else at
// Haven goes by (their given name or their true first name, the bearer
// included), and the play-loop bot picks a name nobody on the list has.
//
// 1. Given once, "Wren" is refused for a second person, said aloud; the
//    second person keeps their own name. Case does not matter.
// 2. Someone's true first name is refused too, and so is the bearer's.
// 3. Control: a free name is given; the same person may be renamed to the
//    name they already carry (it is not someone else's).
// 4. The bot (playloop freeUseName) skips names already on the people list.
//
// Run: node scripts/godpath/test-use-name-unique.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-use-name-unique');
const PL = require('../policies/playloop.js');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  G.state.systemArrived = true;
  const ppl = G.havenPeople();
  T.ok('fixture: three people at Haven', ppl.length >= 3);
  const [a, b, c] = ppl.map(p => p.vid);

  T.section('1. one use-name, one person');
  const r1 = G.bestowUseName(a, 'Wren');
  T.ok('control: a free name is given', r1 && r1.ok && G.getPerson(a).calledName === 'Wren');
  const said = K.captureSays(G);
  const r2 = G.bestowUseName(b, 'wren');
  said.restore();
  T.ok('the same name for a second person is refused', r2 && r2.ok === false && r2.taken === true && !G.getPerson(b).calledName);
  T.ok('the refusal is said aloud', said.some(l => /already answers to wren/i.test(l)), said.join(' / '));
  T.ok('the list shows one Wren', G.havenPeople().filter(p => /^Wren\b/.test(p.name)).length === 1);

  T.section('2. true names and the bearer\'s');
  const trueC = String(G.getPerson(c).name).split(' ')[0];
  T.ok('someone\'s true first name is refused', G.bestowUseName(b, trueC).taken === true);
  const bearerFirst = String((G.getPerson(G.villagerId) || {}).name || '').split(' ')[0];
  T.ok('the bearer\'s name is refused', !bearerFirst || G.bestowUseName(b, bearerFirst).taken === true, bearerFirst);

  T.section('3. controls');
  T.ok('control: renaming someone to the name they carry is theirs', G.bestowUseName(a, 'Wren').ok === true);
  T.ok('control: useNameTaken names the holder', G.useNameTaken('WREN', b) === a && G.useNameTaken('Wren', a) === null);

  T.section('4. the bot picks a free name');
  const pool = ['Wren', 'Flint', 'Moss', 'Sparrow', 'Ridge', 'Ash', 'Bramble', 'Lark'];
  T.ok('fixture: the bot\'s name picker is reachable', typeof PL.sense.freeUseName === 'function');
  const fake = names => ({ havenPeople: () => names.map((n, k) => ({ vid: 'f' + k, name: n })) });
  const left = PL.sense.freeUseName(fake(pool.filter(n => n !== 'Moss').map(n => n + ' (True)')), 'abc'); // 'abc' starts at Bramble, which is taken
  T.ok('seven of eight on the list: the bot picks the eighth', left === 'Moss', left);
  const real = PL.sense.freeUseName(PL.field.surface(G), b);
  T.ok('on the real list the bot picks a name nobody has', real && !G.useNameTaken(real, b), real);
  T.ok('control: with nobody named, the bot keeps its own pick', PL.sense.freeUseName(fake([]), 'abc') === pool['abc'.split('').reduce((h, ch) => h + ch.charCodeAt(0), 0) % pool.length]);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
