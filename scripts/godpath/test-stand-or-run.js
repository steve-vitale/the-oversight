#!/usr/bin/env node
'use strict';
// Who will stand and who will run, said before you ask them along
// (standOrRun.js, w15 2026-12-25).
const K = require('./lib');
(async () => {
  const G = await K.load({ seed: Number(process.argv[2]) || 7 }), T = K.reporter('stand-or-run');
  K.newRun(G);
  G.state.systemArrived = true; const v = G.state.village, s = G.state.scholar; s.insideHaven = false; s.health = 100;
  // Out on the ground, where you go together: one at Haven's own gate frightens
  // everybody (villageEvent monster_attack), and then most of them run.
  const hm = G.gardenHome(), out = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: hm.x + x, y: hm.y + y })).find(t => G.tileAt(t.x, t.y)); G.map.px = out.x; G.map.py = out.y;
  const ids = v.roster.filter(x => x !== G.villagerId), a = ids[0], temper = G.npcTemper;
  let now = 'bold'; G.npcTemper = function (id) { return ids.includes(id) ? now : temper.apply(this, arguments); };
  const word = (t, trust) => { now = t; v.trust[a] = trust == null ? 40 : trust; return G.standWord(a); };

  T.section('people you know');
  const bold = word('bold'), shy = word('cautious');
  T.ok('one who stands and one who runs are told apart', bold && shy && bold !== shy, [bold, shy]);
  T.ok('somebody in between says nothing', word('steady') === '', word('steady'));
  T.ok('nobody you hardly know', word('bold', 5) === '' && word('cautious', 5) === '');
  now = 'cautious'; for (const id of ids) v.trust[id] = 40;
  const said = new Set(ids.map(id => G.standWord(id)));
  T.ok('several people, more than one way of saying it', said.size >= 2 && !said.has(''), [...said]);
  T.ok('and the same person is always said the same way', G.standWord(a) === G.standWord(a));
  T.ok('never a number', ![...said, bold].some(x => /\d|%/.test(x)));

  T.section('the words are what the fight does');
  // A real fight, three ways: a beast two squares off, and nobody hurt.
  const fight = (t) => {
    now = t; v.stoodWith = {}; v.party = [a]; G.tbfight = null; G.state.worldMonsters = []; G.syncMonsterAlias();
    s.mx = 4; s.my = 5; v.positions = Object.assign(v.positions || {}, { [a]: { mx: 4, my: 4 } });
    G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
    G.startCombat('hushwolf');
    const f = G.tbfight, y = f.fighters.find(x => x.villagerId === a), m = f.fighters.find(x => x.kind === 'monster');
    y.fled = false; y.alive = true; m.mx = 4; m.my = 3; y.mx = 4; y.my = 4; y.hp = y.maxHp; f.over = false;
    G.tbVillagerTurn(y);
    return { f, y, m };
  };
  let r = fight('cautious'); const lean1 = G.standLean(a);
  T.ok('one said to run runs', lean1 === 'runs' && r.y.fled === true, [lean1, r.y.fled]);
  r = fight('bold'); const lean2 = G.standLean(a);
  T.ok('one said to stand stands', lean2 === 'stands' && !r.y.fled, [lean2, r.y.fled]);

  r = fight('steady');
  T.ok('one nothing was said about is there with you', G.standLean(a) === '' && !r.y.fled, [G.standLean(a), r.y.fled]);

  T.section('what you saw is remembered');
  r = fight('cautious'); G.tbEnd('won');
  v.trust[a] = 5; const ran = G.standWord(a);
  T.ok('you know who ran, however little you knew them', (v.stoodWith[a] || {}).how === 'ran' && ran.includes(G.standFoe('hushwolf')) && ran !== shy, [v.stoodWith[a], ran]);
  r = fight('bold'); r.y._dealt = 9; G.tbEnd('won'); const stood = G.standWord(a);
  T.ok('and who stood', v.stoodWith[a].how === 'stood' && stood !== ran && stood !== '', [v.stoodWith[a], stood]);
  r = fight('steady'); r.y.fled = true; r.y._taken = 60; r.y.hp = 40; G.tbEnd('won');
  T.ok('going once badly hurt is not running', v.stoodWith[a].how === 'hurt' && /bleeding|hurt/.test(G.standWord(a)), G.standWord(a));
  r = fight('steady'); r.y.fled = false; r.y._dealt = 0; r.y._taken = 0; G.tbEnd('won');
  T.ok('a fight that never reached them shows nothing', !v.stoodWith[a], v.stoodWith[a]);
  r = fight('cautious'); G.tbfight.fighters.find(x => x.kind === 'player').fled = true; G.tbEnd('fled');
  T.ok('nor one you ran from yourself', !v.stoodWith[a], v.stoodWith[a]);
  v.stoodWith = { [a]: { how: 'stood', foe: 'hushwolf', day: 1 } }; const turned = word('cautious');
  T.ok('somebody who stood once and is afraid now is said as they are now', turned === shy, turned);
  const kept = JSON.parse(JSON.stringify(G.state)).village.stoodWith;
  T.ok('it is kept with the village', !!kept[a]);

  T.section('where you choose');
  v.stoodWith = {}; now = 'cautious'; v.trust[a] = 40;
  const ui = G.convoUI; G.convoUI = () => ({ active: true, transcript: [], choices: [{ id: 'invite_party', label: '"Come with me?"' }, { id: 'more', label: '"Go on."' }] });
  const cs = G.havenTalkState(a).choices; G.convoUI = ui;
  T.ok('under the invitation, and under nothing else', cs[0].sub === shy && cs[1].sub === '', cs);
  v.party = [a]; v.partyUnlocked = true;
  T.ok('and on their card once they are with you, said of being out there', G.partyButtonHtml(a).includes('out there: ' + shy));
  v.party = ids.slice(0, 3); G.npcTemper = function (id) { return id === ids[0] ? 'bold' : id === ids[1] ? 'steady' : id === ids[2] ? 'cautious' : temper.apply(this, arguments); };
  for (const id of ids) v.trust[id] = 40;
  const co = G.companyWords();
  T.ok('for a hunt, everyone with you who has a word, whoever runs first', co.map(x => x.vid).join() === [ids[2], ids[0]].join() && co.every(x => x.name && x.word), co);

  G.npcTemper = function (id) { return ids.includes(id) ? 'bold' : temper.apply(this, arguments); };
  const three = G.companyWords().map(x => x.word);
  T.ok('three of one kind are not said in the same words', three.length === 3 && new Set(three).size === 3, three);

  T.section('it changes nothing but what you remember');
  const rnd = Math.random; let drew = 0; Math.random = () => { drew++; return rnd(); };
  const was = JSON.stringify(G.state);
  for (const id of ids) { G.standWord(id); G.standLean(id); } G.companyWords();
  T.ok('asking again leaves the world as it was, with no dice', JSON.stringify(G.state) === was && drew === 0, drew);
  now = 'bold'; G.npcTemper = function (id) { return ids.includes(id) ? now : temper.apply(this, arguments); };
  r = fight('bold'); r.y._dealt = 9; drew = 0;
  const f0 = JSON.stringify(r.f), st0 = JSON.stringify(G.state); G.noteWhoStood(r.f);
  const wrote = v.stoodWith; const st1 = JSON.parse(JSON.stringify(G.state)); st1.village.stoodWith = {};
  T.ok('remembering writes who stood and nothing else: not the fight, not the fighters', !!wrote[a] && JSON.stringify(r.f) === f0 && JSON.stringify(st1) === st0 && drew === 0, [wrote, drew]);
  Math.random = rnd; G.tbfight = null;

  { const n = G.npcNeeds(a), was2 = n.fear; now = 'steady'; v.stoodWith = {}; n.fear = 95; const jumpy = G.standWord(a);
    const sc = G.agencyOf(a).scars = G.agencyOf(a).scars || {}; sc[a] = ['x']; const marked = G.standWord(a); delete sc[a]; n.fear = was2;
    T.ok('somebody only frightened now is said so, and an old wound only of one who has one', G.standLean(a) === '' && jumpy && !/hurt|marks/.test(jumpy) && /hurt|marks/.test(marked), [jumpy, marked]); }
  v.stoodWith = { [a]: { how: 'stood', foe: 'hushwolf', day: 1 } };

  T.section('saves');
  const real = globalThis.Scattering.state.load, saved = JSON.stringify(G.state);
  const load = (json) => { globalThis.Scattering.state.load = () => JSON.parse(json); try { return G.load('x'); } finally { globalThis.Scattering.state.load = real; } };
  now = 'steady';
  T.ok('a new save brings back what you saw', load(saved) && G.state.village.stoodWith[a].how === 'stood' && /./.test(G.standWord(a)), G.state.village.stoodWith);
  const old = JSON.parse(saved); delete old.village.stoodWith;
  T.ok('an old save without it loads, and says nothing of any fight', load(JSON.stringify(old)) && G.state.village.stoodWith === undefined && ids.every(id => G.standWord(id) === '') && G.companyWords().length === 0, G.state.village.stoodWith);
  now = 'cautious';
  T.ok('and still says what living beside them tells you', G.standWord(a) === shy, G.standWord(a));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
