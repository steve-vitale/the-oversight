'use strict';
// The evening's "Told at the fire" names who you told (playloop.js toldText).
// A person whose name you don't know is said by description, and a
// description closes with a comma ("a man, maybe 60s,"). The old list join
// added ", " after it, so three listeners read "a man, maybe 60s,, a woman…".
// placeLore.js now owns the phrase (placeLoreWhoList); playloop calls it.
const K = require('./lib');
const T = K.reporter('Told at the fire: listener names');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const v = G.state.village;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead).slice(0, 4);
  T.ok('four living listeners on the roster', ids.length === 4, String(ids.length));
  G.state.systemArrived = false;
  v.knownNames = {};
  const desc = id => G.placeLoreWho(id);
  T.ok('an unnamed listener is a description that closes with a comma', ids.every(id => /,$/.test(desc(id))), desc(ids[0]));

  const one = G.placeLoreWhoList(ids.slice(0, 1));
  const two = G.placeLoreWhoList(ids.slice(0, 2));
  const three = G.placeLoreWhoList(ids.slice(0, 3));
  const four = G.placeLoreWhoList(ids);
  for (const [label, s] of [['one', one], ['two', two], ['three', three], ['four', four]]) {
    T.ok(`${label} described listener(s): no doubled comma`, !/,\s*,/.test(s), s);
  }
  T.ok('three described: both descriptions and the count', three.split(', maybe').length === 3 && / and 1 more$/.test(three), three);
  T.ok('a sentence-initial article is lowered inside the line', /^(a|an|the) /.test(one), one);

  for (const id of ids) v.knownNames[id] = true;
  const first = id => String(G.npcName(id)).split(' ')[0];
  const named = G.placeLoreWhoList(ids.slice(0, 3));
  T.ok('named listeners still get their list comma', named === `${first(ids[0])}, ${first(ids[1])} and 1 more`, named);
  T.ok('two named', G.placeLoreWhoList(ids.slice(0, 2)) === `${first(ids[0])} and ${first(ids[1])}`);
  T.ok('nobody: empty, so the screen says "them"', G.placeLoreWhoList([]) === '');

  const pl = K.readSrc('src/js/playloop.js');
  const told = pl.slice(pl.indexOf('function toldText('), pl.indexOf('function toldText(') + 900);
  T.ok('the evening screen asks placeLore for the phrase', /g\.placeLoreWhoList\(t\.to/.test(told) && !/names\[0\] \+ ', '/.test(told));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
