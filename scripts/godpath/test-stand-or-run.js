#!/usr/bin/env node
'use strict';
// Who will stand and who will run, said before you ask them along
// (standOrRun.js, w15 2026-12-25).
const K = require('./lib');
(async () => {
  const G = await K.load({ seed: Number(process.argv[2]) || 7 }), T = K.reporter('stand-or-run');
  K.newRun(G);
  G.state.systemArrived = true; const v = G.state.village, s = G.state.scholar; s.insideHaven = false; s.health = 100;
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
  T.ok('and on their card once they are with you', G.partyButtonHtml(a).includes(shy));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
