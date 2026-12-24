// test-answered-asks: an evening ask that was answered goes away.
//
// Found in the play-loop saves (w10 2026-12-23): after "Light the signal fire"
// the same "At the door" ask stayed up, and after "Stand down" the shelter
// ask stayed up. The first tap had already taken effect (the smoke was lit,
// the hall door unbarred), so a second tap lit the beacon again or offered
// the reverse of the answer just given.
//
// 1. Aid: the signal fire is real on the first tap (a call is recorded, the
//    beacon's attention rises), and the aid ask is gone for that day. Control:
//    a call made on an earlier day leaves the ask up (the teeth are still at
//    the door, a new day is a new decision). Control: a call that did
//    nothing (the System relay before integration) leaves the ask up.
// 2. Shelter: Stand down releases everyone, and no shelter ask is left that
//    day. Control: the next day the stood-down card (Muster everyone inside)
//    is back. Control: without the day's stamp the card would show at once,
//    so the stamp is what hides it.
//
// Run: node scripts/godpath/test-answered-asks.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-answered-asks');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const S = G.state, v = S.village;
  const asks = kind => (G.havenAsks() || []).filter(a => a.kind === kind);
  S.systemArrived = true;

  T.section('1. the signal fire, answered once');
  const ovs = (S.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct);
  ovs.forEach(o => { o.generated = true; o.rumored = true; o.crisis = null; });
  S.networkLive = true;
  G._formLink(ovs[0].id, {}, null);
  T.ok('fixture: Haven is linked to a neighbour', !!G.linkWith(ovs[0].id));
  S.aidCrisis = null;
  G.raiseAidCrisis('Something at the door', 4);
  T.ok('teeth at the door: the aid ask is up', asks('aid').length === 1);
  const r = G.havenAnswer('aid', 'signal');
  const c = G.aidCrisis();
  T.ok('the first tap took effect: one call, the beacon lit', r && r.ok && c && c.calls.length === 1 && c.calls[0].tier === 'signal' && c.attracted === 1, JSON.stringify(c && { calls: c.calls, a: c.attracted }));
  T.ok('answered: the aid ask is gone that day', asks('aid').length === 0, JSON.stringify(asks('aid').map(a => a.text)));
  T.ok('a second answer finds nothing to answer', G.havenAnswer('aid', 'signal').why === 'gone' && c.attracted === 1);
  c.calls[0].day -= 1;
  T.ok('control: a call from an earlier day leaves the ask up', asks('aid').length === 1);
  S.aidCrisis = null;
  G.raiseAidCrisis('Something at the door', 4);
  const gated = (G.integrationStage ? G.integrationStage() : 0) < 2;
  T.ok('fixture: the System cannot carry voices yet', gated);
  G.havenAnswer('aid', 'system');
  T.ok('control: a call that did nothing leaves the ask up', G.aidCrisis().calls.length === 0 && asks('aid').length === 1);
  S.aidCrisis = null;

  T.section('2. the muster, stood down once');
  const w4 = (G.data.monsters || []).find(m => (m.wave || 1) === 4);
  T.ok('fixture: a wave-4 monster def', !!w4);
  S.worldMonsters = [];
  G.spawnWorldMonster(w4, v.px ?? 4, v.py ?? 4, {});
  G.shelterMusterCheck();
  T.ok('fixture: the game mustered Haven', !!v.shelterMustered && G.shelteredVillagers().length >= 1);
  T.ok('the muster card offers Stand down', asks('shelter').length === 1 && asks('shelter')[0].choices.some(x => x.id === 'standdown'));
  const sd = G.havenAnswer('shelter', 'standdown');
  T.ok('the first tap took effect: everyone out', sd && sd.ok && !v.shelterMustered && G.shelteredVillagers().length === 0);
  T.ok('answered: no shelter ask left that day', asks('shelter').length === 0, JSON.stringify(asks('shelter').map(a => a.eyebrow)));
  const stamp = v.shelterStoodDay;
  delete v.shelterStoodDay;
  T.ok('control: without the day stamp the re-muster card shows at once', asks('shelter').length === 1 && asks('shelter')[0].eyebrow === 'Stood down');
  v.shelterStoodDay = stamp;
  S.scholar.day += 1;
  const next = asks('shelter');
  T.ok('control: the next day the re-muster card is back', next.length === 1 && next[0].eyebrow === 'Stood down' && next[0].choices.some(x => x.id === 'muster'));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
