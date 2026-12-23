// test-distinct-names: two people at Haven never show the same name.
//
// Found in the play-loop saves (w10 2026-12-23, seed 64404 day 88): the
// people list showed two Wrens, two Sparrows and two Ridges. Each pair was two
// different people (different ids, different true names) given the same
// use-name by the naming rite. The list now tells them apart: a shared
// use-name shows the true first name beside it; two who share a first name
// show the look Haven sees (personVisibleTrait, unique in the village).
//
// 1. Two residents both called Wren: two rows, different names, each still
//    "Wren", each with their own true first name.
// 2. Two residents with the same true first name and no use-name: the look
//    tells them apart.
// Control: residents with names of their own are shown exactly as before.
// Control: the person card reads the same row name (havenPeople).
//
// Run: node scripts/godpath/test-distinct-names.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-distinct-names');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  G.state.systemArrived = true;
  const before = G.havenPeople();
  T.ok('fixture: at least four people at Haven', before.length >= 4, String(before.length));
  T.ok('control: own names are shown as displayName gives them', before.every(r => r.name === G.displayName(r.vid)));
  const names0 = before.map(r => r.name);
  T.ok('fixture: no two share a name yet', new Set(names0).size === names0.length, names0.join(','));

  T.section('1. one use-name given twice');
  const [a, b, c, d] = before.map(r => r.vid);
  const pa = G.getPerson(a), pb = G.getPerson(b);
  pa.calledName = 'Wren'; pb.calledName = 'Wren';
  const rows = G.havenPeople();
  const ra = rows.find(r => r.vid === a), rb = rows.find(r => r.vid === b);
  T.ok('control: displayName alone gives both "Wren"', G.displayName(a) === 'Wren' && G.displayName(b) === 'Wren');
  T.ok('the list tells them apart', ra.name !== rb.name, ra.name + ' / ' + rb.name);
  T.ok('both still read as Wren', /^Wren\b/.test(ra.name) && /^Wren\b/.test(rb.name));
  const fa = String(pa.name).split(' ')[0], fb = String(pb.name).split(' ')[0];
  T.ok('each shows their own true first name', ra.name.includes(fa) && rb.name.includes(fb), ra.name + ' / ' + rb.name);
  T.ok('no raw id on screen', rows.every(r => !r.name.includes(r.vid)));
  T.ok('control: the others are unchanged', rows.filter(r => r.vid !== a && r.vid !== b).every(r => r.name === G.displayName(r.vid)));
  delete pa.calledName; delete pb.calledName;

  T.section('2. one true first name twice');
  const pc = G.getPerson(c), pd = G.getPerson(d);
  const nc = pc.name, nd = pd.name;
  pd.name = String(nc).split(' ')[0] + ' Other';
  const rows2 = G.havenPeople();
  const rc = rows2.find(r => r.vid === c), rd = rows2.find(r => r.vid === d);
  T.ok('control: displayName alone gives both the same', G.displayName(c) === G.displayName(d));
  T.ok('the look tells them apart', rc.name !== rd.name && rc.name.includes(G.personVisibleTrait(c)) && rd.name.includes(G.personVisibleTrait(d)), rc.name + ' / ' + rd.name);
  pc.name = nc; pd.name = nd;
  const after = G.havenPeople().map(r => r.name);
  T.ok('control: put back, the list is as before', JSON.stringify(after) === JSON.stringify(names0));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
