#!/usr/bin/env node
'use strict';
// The late war counts deeds, not only kills (Steve 2026-12-19, "A Table win
// without fighting": "Yes, deeds count (Recommended)";
// docs/godpath/STEVE-ANSWERS.md). The Table's veterans fact counts living
// people who came through waves 4-5 with a deed (a kill, carried someone
// out, held the shelter through a muster, ran for help and came back, took
// a held place by creeping); lateKills is the late war answered: kills plus
// wave-4/5 threats ended without loss by a neighbour's help or a runner.
// Wave 5 still doubles; the bands are unchanged.
//
// Every deed here is written by the game's own code path (the muster check,
// the runner tick, the crisis resolve, the battle-rescue hook) against real
// state. Prepared: the wave-4 monster at Haven's door, the neighbour link,
// and the battle fighters for the rescue. The creep deed is proved in
// scripts/test-held-places.js (it needs that test's held-place scene).
//
// Controls that fail: a stand-down, a wave-3 muster, a runner who died, a
// crisis with a loss, a crisis ended by a late-war kill, and fleeing earn
// nothing. Mutants in scripts/mutants.json remove each hook.
const K = require('./lib'), T = K.reporter('late-war-deeds');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const D = G.data.tableBeats.price.lateWar;
  T.ok('data: price.lateWar weights exist', D && D.veteranDeeds && D.answeredPoints && D.veteranNeeds != null, JSON.stringify(D));
  T.ok('data: barAdd is still 8 (TABLE.md cites it)', G.data.tableBeats.price.barAdd === 8);

  function fresh() {
    G.over = false; G.won = false; G.tbfight = null;
    K.newRun(G);
    G.state.scholar.day = 90; G.state.systemArrived = true;
    G.state.worldMonsters = [];
    G.state.waveKillLog = [];
    return G.state.village;
  }
  const deeds = (kind) => (G.state.lateWar ? G.state.lateWar.deeds : []).filter(d => !kind || d.deed === kind);
  const byWave = (w) => (G.data.monsters || []).find(m => (m.wave | 0) === w);

  // ---------- held the shelter through a muster ----------
  // Only those who DID something to hold it count (Lead's ruling, 2026-12-21:
  // sitting indoors is attendance): worked the partial muster (musterPlan's
  // real musterWork), stood the watch (onWatchIds), tended the hurt.
  // Prepared: assignments cleared, then one cook, one resting, one on patrol.
  function musterWithDoers() {
    const vv = fresh();
    vv.assignments = {};
    G.spawnWorldMonster(byWave(4), vv.px ?? 4, vv.py ?? 4, {});
    G.shelterMusterCheck();
    const ins = G.shelteredVillagers();
    const [cook, rester, watcher, idle] = ins;
    vv.assignments[rester] = { task: 'rest' };
    vv.assignments[watcher] = { task: 'patrol' };
    G.musterPlan([[cook, 'cook'], [rester, 'rest']]);
    return { vv, ins, cook, rester, watcher, idle };
  }
  let m1 = musterWithDoers(), v = m1.vv;
  T.ok('a wave-4 thing at the door musters Haven, and the muster knows its wave', !!v.shelterMustered && v.shelterMustered.wave === 4 && m1.ins.length >= 4, JSON.stringify(v.shelterMustered));
  G.shelterMusterCheck(); // a day of it: the muster keeps who held it
  G.state.worldMonsters = [];
  G.shelterMusterCheck();
  const who = deeds('sheltered').map(d => d.who);
  T.ok('the natural all-clear: the cook who worked the muster and the one on watch held the shelter', !v.shelterMustered && who.includes(m1.cook) && who.includes(m1.watcher), JSON.stringify(deeds()));
  T.ok('control: resting or just sitting inside is not holding it', !who.includes(m1.rester) && !who.includes(m1.idle), JSON.stringify(deeds()));
  const vetsShelter = G.tableLateWarVeterans();
  const shelterAlone = (D.veteranDeeds.sheltered || 0) >= D.veteranNeeds;
  T.ok(`holding the shelter alone ${shelterAlone ? 'makes' : 'does not make'} a veteran at the data's weights`, shelterAlone ? vetsShelter.ids.includes(String(m1.cook)) : vetsShelter.ids.length === 0, JSON.stringify(vetsShelter));

  // control: a stand-down earns nothing
  m1 = musterWithDoers(); v = m1.vv;
  G.shelterStandDown();
  G.state.worldMonsters = [];
  G.shelterMusterCheck();
  T.ok('control: a stand-down is not holding the shelter', deeds('sheltered').length === 0, JSON.stringify(deeds()));

  // ---------- held the shelter through a crisis while the muster holds ----------
  // In play the muster can hold to the end of a run (its threat keeps hunting
  // the treeline); the crisis at the door ending is when they came through it.
  m1 = musterWithDoers(); v = m1.vv;
  G.raiseAidCrisis('Something at the door', 4);
  G.shelterMusterCheck();
  G.resolveAidCrisis('moved-on');
  const who2 = deeds('sheltered').map(d => d.who);
  T.ok('the door goes quiet while the muster holds: those who held it did a deed', !!v.shelterMustered && who2.includes(m1.cook) && who2.includes(m1.watcher), JSON.stringify(deeds()));
  T.ok('control: the idle and the resting did not', !who2.includes(m1.idle) && !who2.includes(m1.rester), JSON.stringify(deeds()));
  // tending the hurt: someone inside is wounded, the camp healer tends them
  m1 = musterWithDoers(); v = m1.vv;
  G.raiseAidCrisis('Something at the door', 4);
  v.health = v.health || {}; v.health[m1.idle] = 40;
  const carer = G.campHealerId ? G.campHealerId('haven') : null;
  G.shelterMusterCheck();
  G.resolveAidCrisis('moved-on');
  T.ok('tending the hurt inside holds the shelter too', !!carer && deeds('sheltered').some(d => d.who === carer && d.how === 'tended') && !deeds('sheltered').some(d => d.who === m1.idle), JSON.stringify({ carer, d: deeds() }));
  m1 = musterWithDoers(); v = m1.vv;
  G.raiseAidCrisis('Something at the door', 4);
  G.shelterMusterCheck();
  { const gone = m1.idle; G.vpOf(gone).dead = true; v.roster = v.roster.filter(id => id !== gone); }
  G.resolveAidCrisis('moved-on');
  T.ok('control: someone was lost, so nobody "came through" it', deeds('sheltered').length === 0, JSON.stringify(deeds()));
  v = fresh();
  G.raiseAidCrisis('Something at the door', 4);
  G.resolveAidCrisis('moved-on');
  T.ok('control: no muster, no one held the shelter', deeds('sheltered').length === 0, JSON.stringify(deeds()));

  // ---------- ran for help and came back; the late war answered ----------
  function linked(trust) {
    const ovs = G.state.otherVillages || [];
    ovs.forEach(o => { o.generated = true; o.rumored = true; o.crisis = null; o.aidFaces = null; });
    G.state.networkLive = true;
    G._formLink(ovs[0].id, {}, null);
    const link = G.linkWith(ovs[0].id);
    link.trust = trust; link.aidDebtKcal = 0;
    // F2 (2026-12-29, on purpose): a village answers from what it is (comms
    // aidAnswerOf). This one has its people, five days of food and a bold
    // leader, so a late wave is answered and the deed is what is tested.
    const o = ovs[0];
    if (!Array.isArray(o.roster) || !o.roster.length) G.genVillageRoster(o);
    o.pantryKcal = Math.max(1, o.population | 0) * 2000 * 5; o.famine = false;
    G.ensureFaces(o).leaderTemper = 'bold';
    return o;
  }
  function runCrisis(wave, trust, opts) {
    opts = opts || {};
    v = fresh();
    linked(trust);
    G.raiseAidCrisis('Something late', wave);
    const r = G.callForHelp('runner');
    const runner = (G.state.aidRunners || [])[0];
    const rid = runner && runner.vid;
    if (opts.killRunner && rid) {
      const vp = G.vpOf(rid); vp.dead = true;
      v.roster = v.roster.filter(id => id !== rid);
    }
    for (let i = 0; i < 40 && (G.state.aidRunners || []).length; i++) G.commsTick();
    for (let i = 0; i < 40 && (G.state.pendingHelp || []).length; i++) G.commsTick();
    if (opts.lateKill) G.state.waveKillLog.push({ d: G.state.scholar.day, mid: byWave(4).id, w: 4, by: null });
    const crisis = G.aidCrisis();
    const help = crisis ? (crisis.helpAtDoor || []).length : 0;
    G.resolveAidCrisis(opts.how || 'fought');
    return { r, rid, help };
  }

  let c = runCrisis(4, 90);
  T.ok('a runner went for help in a wave-4 crisis', c.r === 'sent' && !!c.rid, JSON.stringify(c));
  T.ok('they came back: a runner deed for that person', deeds('runner').some(d => d.who === c.rid && d.wave === 4), JSON.stringify(deeds()));
  let a = G.tableLateWarAnswered();
  T.ok("the threat ended without loss, turned by the help the runner fetched: counted as the runner's", c.help > 0 && a.n === a.kills + a.deeds && a.deeds === D.answeredPoints.runner && a.by.runner === D.answeredPoints.runner && a.kills === 0, JSON.stringify(a));
  const answered4 = a.n;
  T.ok('the run facts read the late war answered (lateKills)', G.tableRunFacts('feared').lateKills === a.n && a.n > 0, JSON.stringify(G.tableRunFacts('feared')));

  c = runCrisis(4, 0);
  T.ok('a runner who was refused still ran for help and came back', c.r === 'sent' && c.help === 0 && deeds('runner').some(d => d.who === c.rid && d.help === false), JSON.stringify(deeds()));
  a = G.tableLateWarAnswered();
  T.ok("control: a refused runner turned nothing, so the threat that moved on is not answered", a.deeds === 0, JSON.stringify(a));

  c = runCrisis(5, 90);
  a = G.tableLateWarAnswered();
  T.ok('wave 5 counts double', a.n === 2 * answered4, JSON.stringify(a) + ' vs ' + answered4);

  c = runCrisis(3, 90);
  T.ok('control: a wave-3 crisis is not the late war', deeds().length === 0 && G.tableLateWarAnswered().n === 0, JSON.stringify(G.state.lateWar));

  c = runCrisis(4, 90, { killRunner: true });
  T.ok('control: a crisis with a loss is not answered "without loss"', G.tableLateWarAnswered().deeds === 0, JSON.stringify(G.state.lateWar));
  T.ok('control: the one lost is not a living veteran', !G.tableLateWarVeterans().ids.includes(String(c.rid)), JSON.stringify(G.tableLateWarVeterans()));

  c = runCrisis(4, 90, { lateKill: true });
  a = G.tableLateWarAnswered();
  T.ok('control: a crisis that ended in a late-war kill counts once, as the kill', a.kills === 1 && a.deeds === 0, JSON.stringify(a));

  c = runCrisis(4, 90, { how: 'fled' });
  T.ok('control: fleeing is not an answer', G.tableLateWarAnswered().deeds === 0, JSON.stringify(G.state.lateWar));

  // ---------- carried someone out of the fight ----------
  v = fresh();
  const [actor, patient] = v.roster.filter(id => id !== G.villagerId);
  const mdef = byWave(5);
  G.tbfight = { over: false, fighters: [{ key: 'm_0', kind: 'monster', monsterId: mdef.id, mdef, alive: true, hp: 50 }] };
  G.noteCareRescue(actor, patient, 0, 20, 100, 'lifeline', 'battle');
  T.ok('a battle rescue in a wave-5 fight: carried someone out', deeds('carried').some(d => d.who === actor && d.wave === 5), JSON.stringify(deeds()));
  const wave2 = byWave(2);
  G.state.lateWar = null;
  G.tbfight = { over: false, fighters: [{ key: 'm_0', kind: 'monster', monsterId: wave2.id, mdef: wave2, alive: true, hp: 50 }] };
  G.noteCareRescue(actor, patient, 0, 20, 100, 'lifeline', 'battle');
  T.ok('control: a rescue in a wave-2 fight is not the late war', deeds('carried').length === 0, JSON.stringify(deeds()));
  G.tbfight = null;

  // ---------- the Table reads them, and names them ----------
  v = fresh();
  const [p1, p2, p3] = v.roster.filter(id => id !== G.villagerId);
  G.lateWarNote(p1, 'runner', 4);
  G.lateWarNote(p2, 'carried', 5);
  G.lateWarNote(p3, 'sheltered', 4);
  G.state.waveKillLog.push({ d: 80, mid: byWave(5).id, w: 5, by: p3 });
  const vets = G.tableLateWarVeterans();
  const want = [p1, p2, p3].filter(id => {
    const ds = id === p3 ? ['sheltered', 'kill'] : (id === p1 ? ['runner'] : ['carried']);
    return ds.reduce((n, d) => n + D.veteranDeeds[d], 0) >= D.veteranNeeds;
  });
  T.ok('veterans: living people whose late-war deeds meet the need', vets.ids.length === want.length && want.every(id => vets.ids.includes(String(id))), JSON.stringify(vets));
  T.ok('the run facts read the deeds (veterans)', G.tableRunFacts('feared').veterans === want.length, JSON.stringify(G.tableRunFacts('feared')));
  // A dead one stops counting.
  G.vpOf(p1).dead = true; v.roster = v.roster.filter(id => id !== p1);
  T.ok('a veteran who died is not a living veteran', !G.tableLateWarVeterans().ids.includes(String(p1)));
  // Dead on the record while the roster has not caught up yet: still not living.
  G.vpOf(p2).dead = true;
  T.ok('a dead one still on the roster is not a living veteran', !G.tableLateWarVeterans().ids.includes(String(p2)));
  G.vpOf(p2).dead = false;
  const price = G.tablePrice('feared');
  const vt = price.terms.find(t => t.fact === 'veterans'), lt = price.terms.find(t => t.fact === 'lateKills');
  T.ok('the price line names the deeds (veterans)', vt && /living veterans \(.*(carried someone out|killed)/.test(vt.say) && !/\{deeds\}/.test(vt.say), vt && vt.say);
  T.ok('the price line names the deeds (late war answered)', lt && /late-war threats answered \(2 by kills/.test(lt.say) && !/\{deeds\}/.test(lt.say), lt && lt.say);
  const line = G.tableLateWarDeedLine();
  T.ok('the Table names who did which deed', /THE LATE WAR/.test(line) && /carried someone out of the fight/.test(line), line);
  T.ok('the deed line is in the Table\'s war-path voice', G.tableDeedLines().some(l => l === line), JSON.stringify(G.tableDeedLines()));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
