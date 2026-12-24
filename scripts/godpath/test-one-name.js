#!/usr/bin/env node
'use strict';
// One name, one person (naming-rite.js nameTaken, 2026-12-24). Seed 84303 took
// "Sparrow, Lark, Lark, Sparrow, Moss" into a fight: use-names, each given
// twice, and one Lark seemed to fight on after the other died. Newcomers could
// also be drawn with a first name somebody at Haven already had.
// Usage: node scripts/godpath/test-one-name.js [seed]
const K = require('./lib'), T = K.reporter('one-name');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 84303;
const first = n => String(n || '').split(' ')[0];

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village, folk = v.roster.filter(x => x !== G.villagerId);
  const [a, b, c] = folk;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };

  T.section('a name from you');
  T.ok('control: the first Lark takes it', G.bestowUseName(a, 'Lark').ok === true && G.displayName(a) === 'Lark');
  let r = G.bestowUseName(b, 'Lark');
  T.ok('a second person is not called Lark too', r.ok === false && r.taken === a && !G.getPerson(b).calledName, JSON.stringify(r));
  T.ok('and you are told why', said.some(l => /There is a Lark here already/.test(l)));
  T.ok('nor by another case, nor with a second word (one word is what shows)', G.bestowUseName(b, 'lark').taken === a && G.bestowUseName(b, 'Lark Two').taken === a);
  T.ok('nor somebody\'s own first name', G.bestowUseName(b, first(G.getPerson(c).name)).taken === c);
  T.ok('nor yours', G.bestowUseName(b, first(G.getPerson(G.villagerId).name)).taken === G.villagerId);
  T.ok('control: a free name is taken up', G.bestowUseName(b, 'Sparrow').ok === true);
  T.ok('control: you can say their own name back to them', !G.nameTaken('Sparrow', b));
  G.state.systemArrived = false; const nk = G.nameKnown; G.nameKnown = () => false; said.length = 0;
  G.bestowUseName(c, 'Lark');
  T.ok('a name you have not learned is not given away', said.some(l => /somebody here has that one already/.test(l)) && !said.some(l => /There is a Lark/.test(l)));
  G.nameKnown = nk; G.state.systemArrived = true;

  T.section('an old save keeps its names');
  G.getPerson(c).calledName = 'Lark';
  T.ok('two Larks already there stay as they are', G.displayName(a) === 'Lark' && G.displayName(c) === 'Lark');
  T.ok('and the people list tells them apart', new Set(G.havenPeople().map(p => p.name)).size === G.havenPeople().length);
  G.getPerson(c).calledName = undefined;

  T.section('newcomers');
  const cul = G.data.nameCultures.cultures, id = Object.keys(cul).find(k => (cul[k].first || []).length > 8);
  const list = cul[id].first, cu = G.cultureForOrigin; G.cultureForOrigin = () => id;
  const mr = Math.random; let draws = 0;
  const name = () => { draws = 0; Math.random = () => { draws++; return 0; }; try { return first(G.genNameForOrigin('here', true).name); } finally { Math.random = mr; } };
  const clear = () => { for (const x of v.roster) { const p = G.getPerson(x); if (!p._n0) p._n0 = p.name; p.name = 'Zz' + x + ' Q'; p.calledName = undefined; } };
  clear();
  T.ok('control: nobody here has it, the name drawn is the name', name() === list[0]); const plain = draws;
  G.getPerson(a).name = list[0] + ' Q';
  T.ok('somebody here has it: the next free one on the same list', name() === list[1], name());
  T.ok('with no extra draw', draws === plain, draws + ' ' + plain);
  G.getPerson(b).calledName = list[1];
  T.ok('a use-name counts too', name() === list[2], name());
  G.getPerson(a).dead = true;
  T.ok('the dead keep nothing back', name() === list[0]);
  G.getPerson(a).dead = false;
  const nt = G.nameTaken; G.nameTaken = () => 'all';
  T.ok('a whole list taken: the name drawn stands', name() === list[0]);
  G.nameTaken = nt; G.cultureForOrigin = cu;
  // The asking must not make anyone (2026-12-24: getPerson hydrates a seed on
  // the roster, which redrew every newcomer after it and broke ten tests).
  const seedP = (G.data.background_survivors || []).find(x => !(G.data.villagers || []).some(p => p.id === x.id));
  const made0 = G.data.villagers.length; v.roster.push(seedP.id); draws = 0; Math.random = () => { draws++; return mr(); };
  let hit; try { hit = G.nameTaken(first(seedP.name)); } finally { Math.random = mr; v.roster.pop(); }
  T.ok('somebody on the roster not met yet is asked after by their own name', hit === seedP.id, hit);
  T.ok('and asking brings nobody into the world and draws nothing', G.data.villagers.length === made0 && draws === 0, `${G.data.villagers.length} vs ${made0}, ${draws} draws`);
  for (const x of v.roster) { const p = G.getPerson(x); p.name = p._n0; delete p._n0; }

  T.section('many who came later, from where Haven\'s own came from');
  const homes = folk.map(x => G.getPerson(x).homeRegion).filter(Boolean);
  const nt2 = G.nameTaken, count = () => { let n = 0; for (let i = 0; i < 1200; i++) if (nt2.call(G, first(G.genNameForOrigin(homes[i % homes.length], true).name))) n++; return n; };
  const clash = count(); G.nameTaken = null; const was = count(); G.nameTaken = nt2;
  T.ok('none share a name with anyone at Haven', clash === 0, String(clash));
  T.ok('control: without the check, some do', was > 0, String(was));

  // An old save, a newcomer when a whole list is taken: two can still meet.
  T.section('two of one name, seen together');
  v.party = []; const s = G.state.scholar; s.day = 60;
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const side = (...ids) => {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 }; s.mx = 4; s.my = 4; s.health = 100;
    const w = ids.map((id, i) => ({ key: 'v_' + id, kind: 'villager', villagerId: id, name: G.displayName(id), hp: 60, maxHp: 100, speed: 4, ai: 'brave', mx: 5, my: 3 + i, alive: true, fled: false }));
    const m = Object.assign(G.apBuildFighter('howl', 0, 0), { hp: 200, maxHp: 200, mx: 0, my: 0, telegraph: null });
    const all = [p, ...w, m]; G.tbfight = { id: 'names', fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 1, over: false, result: null, terraform: {} };
    return G.fightScene().allies.map(x => x.name);
  };
  for (const x of [a, b, c]) G.getPerson(x).calledName = undefined;
  G.getPerson(a).calledName = 'Lark'; const plainB = G.displayName(b);
  T.ok('control: one Lark in a fight is just Lark', side(a, b).join() === 'Lark,' + plainB);
  G.getPerson(b).calledName = 'Lark'; const list2 = new Map(G.havenPeople().map(p => [p.vid, p.name])); const two = side(a, b, c);
  T.ok('two are told apart, the same way as in the people list', new Set(two).size === 3 && two[0] === list2.get(a) && two[1] === list2.get(b) && two[2] === G.displayName(c), two.join(' | '));
  const near = G.fightChoices().choices.find(x => x.id === 'move:together');
  T.ok('and so does the row that takes you to one', !near || !/Beside Lark$/.test(near.label), near && near.label);
  T.ok('only when both are there', side(a, c)[0] === 'Lark');
  G.tbfight = null;
  const pair = G.tellApart([a, b], true), one = G.tellApart([a, c], true);
  T.ok('rows that name people side by side do the same, in their short form', pair[a] !== pair[b] && one[a] === 'Lark' && !/ /.test(one[c]), JSON.stringify([pair, one]));
  G.getPerson(a).calledName = G.getPerson(b).calledName = undefined;

  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
