#!/usr/bin/env node
'use strict';
// test-roads.js — THE THREE ROADS (Steve 2026-11-19: each rung up to
// national represents "larger groups of organized efforts, either via
// cooperative, chaos, or domination at each larger level of stakes" /
// "Chaos must actually be a viable strategy- how does it get you to the
// table?"). On the live runtime (shared kit, seeded harness):
//  - plunder strikes and leaves: no yoke, the village in disarray;
//  - a village in disorder keeps no core (its people may choose Haven);
//  - a sown feud turns two neighbours on each other and breaks a realm;
//  - the chaos road reaches regional, national and the Table's scale bar;
//  - the Broken Crown holds only while the region stays broken;
//  - a yoke sends levies; a wounded titan needs fewer blades; baiting a
//    titan through a rival wounds it.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('roads');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = []; G.say = (m) => { said.push(String(m)); }; G.sysSay = (m) => { said.push(String(m)); };
  const C = G.data.roads;
  const ovs = () => (G.state.otherVillages || []).filter(v => v && v.id !== 'haven');
  if (ovs().length < 4) G.state.otherVillages.push(Object.assign(JSON.parse(JSON.stringify(ovs()[0])), { id: 'village_t', name: 'Testfold', roster: null }));
  for (const v of ovs()) { v.extinct = false; v.population = Math.max(8, v.population | 0); v.pantryKcal = 10000; v.opinion = 0; }
  G.knowsVillage = () => true;
  const [A, B, Cv, D] = ovs();
  T.ok('setup: roads data and four neighbours', !!C && !!A && !!B && !!Cv && !!D);
  const day = () => G.state.scholar.day;

  T.section('the roads start empty');
  T.ok('no road taken yet', G.havenRoads().lead === 'none' && G.havenRoads().chaos === 0, JSON.stringify(G.havenRoads()));

  T.section('plunder: strike and leave');
  {
    const fighters = (G.state.village.roster || []).filter(id => id !== G.villagerId).slice(0, 3);
    G.state.pendingRaid = { target: A.id, fighters, day: day() };
    const pop0 = A.population, kc0 = A.pantryKcal, views0 = G.havenViewership();
    const r = G.answerRaid('plunder');
    T.ok('plunder resolves', r && r.kind === 'plunder', JSON.stringify(r));
    T.ok('no yoke and no link with them', !G.linkWith(A.id));
    T.ok('their stores burn and some of them die', A.pantryKcal < kc0 && A.population < pop0, `${kc0}->${A.pantryKcal}, ${pop0}->${A.population}`);
    T.ok('they fall into disarray by Haven\'s hand', G.villageInDisorder(A.id) && A.disarray.by === 'haven');
    T.ok('it is a chaos deed, and the audience saw it', G.roadsState().chaosLog.length === 1 && G.havenViewership() > views0);
    T.ok('chaos now leads the roads', G.havenRoads().lead === 'chaos');
    G.state.pendingRaid = { target: D.id, fighters, day: day() };
    G.answerRaid('strike');
    T.ok('CONTROL: a strike yokes them and is not a chaos deed', !!(G.linkWith(D.id) && G.linkWith(D.id).conquered) && G.roadsState().chaosLog.length === 1);
  }

  T.section('disorder frees people');
  {
    A.population = 6;
    const src = G.migrantSources().find(s => s.id === A.id);
    T.ok('a village in disarray keeps the disorder core (roads.json)', src && src.people === 6 - Math.min(G.data.migration.keep.atLeast, C.disorder.keepFloor), JSON.stringify(src));
    const keep = A.disarray; A.disarray = null;
    const src2 = G.migrantSources().find(s => s.id === A.id);
    T.ok('CONTROL: the same village at peace keeps its core', src2 && src2.people === 6 - G.data.migration.keep.atLeast, JSON.stringify(src2));
    A.disarray = keep;
  }

  T.section('a sown feud');
  {
    const fps = G.foreignPolities(); fps.length = 0;
    fps.push({ primary: B.id, subs: [Cv.id], day: day() });
    G.state.village.pantry = [{ itemId: 'dried_meat', name: 'dried meat', kcalEach: 1000, units: 20 }];
    // DESIGN CHANGE ON PURPOSE (w8 2026-12-18, Steve 2026-12-17: "ver few
    // things in this should be 'dice3 driven"): no baseChance roll. A lie is
    // caught at a fire whose leader checks a story (feud.checkTempers) and
    // does not trust Haven's envoy; otherwise it takes.
    const lt = G.villageLeaderTemper;
    for (const o of [B, Cv]) if ((o.opinion || 0) >= C.feud.trustedOpinion) o.opinion = C.feud.trustedOpinion - 1;
    G.villageLeaderTemper = (ov) => (ov.id === B.id ? C.feud.checkTempers[0] : 'bold');
    const op0 = B.opinion;
    const caught = G.sowFeud(B.id, Cv.id);
    T.ok('CONTROL: a lie told to a careful leader who does not trust the envoy is caught and costs regard with both', caught && caught.caught && B.opinion < op0 && !G.villageFeuding(B.id));
    G.villageLeaderTemper = () => 'bold';
    const r = G.sowFeud(B.id, Cv.id);
    G.villageLeaderTemper = lt;
    T.ok('the feud takes', r && r.ok && !!G.villageFeuding(B.id) && !!G.villageFeuding(Cv.id), JSON.stringify(r));
    T.ok('a feud inside one realm breaks it', r.brokePolity === true && fps.length === 0 && G.roadsState().brokenPolities === 1);
    T.ok('gifts and lies cost real food', G.state.village.pantry[0].units === 20 - 3, String(G.state.village.pantry[0].units));
    // DESIGN CHANGE ON PURPOSE (R6/R7, 2026-12-29, Steve: "Rivalry should be
    // a product of fate ... not pre programmed conflict."): a feud has no
    // weekly resolve of its own. The lies, believed, are a grudge each way;
    // its raids come from the one drive between fires and are settled as
    // every raid between fires is (villageRaidsVillage).
    T.ok('the lies are believed: each thinks caughtOpinion of the other', G.villageRegard(B.id, Cv.id) === C.feud.caughtOpinion && G.villageRegard(Cv.id, B.id) === C.feud.caughtOpinion);
    const pk0 = [B.pantryKcal, Cv.pantryKcal];
    const kvF = G.villageKnowsVillage; G.villageKnowsVillage = () => true;
    for (const o of [B, Cv]) if (!Array.isArray(o.roster)) G._villageEnsure(o);
    for (const p of B.roster || []) { p.temperament = 'bold'; if ((p.age | 0) < 18 || (p.age | 0) > 60) p.age = 30; }
    const third = G.state.otherVillages.find(v => v && v !== B && v !== Cv && !v.extinct);
    const drF = G.villageDriveToward(B, Cv);
    T.ok('the grudge drives each toward the other: disorder holds a feuding fire back from all but its feud', drF.checked == null && drF.parts.grudge > 0 && (!third || G.villageDriveToward(B, third).checked === 'disorder'), JSON.stringify({ drF, third: third && G.villageDriveToward(B, third).checked }));
    const feudRaids = (o) => { delete G.state.rivals.pairs; const ovs = G.state.otherVillages.filter(v => v && !v.extinct && (v.population | 0) > 0); let n = 0;
      for (let d = 0; d < 60 && !n; d++) { B.famine = !!o.famine; if (o.famine) B.pantryKcal = 0; Cv.pantryKcal = Math.max(1, Cv.population | 0) * 8000; G._rivalPairsDaily(ovs, o.base + d);
        n = G.state.rivals.log.filter(l => l.kind === 'raid' && l.by === B.id && l.village === Cv.id && l.day >= o.base).length; }
      return n; };
    G.rivalsState();
    const fr0 = G.villageFeuding(B.id).raids | 0;
    T.ok('the hungry side of a feud raids the other, from that drive', feudRaids({ famine: true, base: 1000 }) === 1 && (G.villageFeuding(B.id).raids | 0) === fr0 + 1);
    B.regard = {}; Cv.regard = {}; B.lostTo = {};
    const ctl = feudRaids({ famine: false, base: 2000 });
    T.ok('CONTROL: with the grudge gone and nothing wanted, no raid', ctl === 0, JSON.stringify({ ctl, dr: G.villageDriveToward(B, Cv), reg: B.regard, log: G.state.rivals.log.slice(-2) }));
    B.famine = false;
    G.villageKnowsVillage = kvF;
    B.pantryKcal = pk0[0]; Cv.pantryKcal = pk0[1];
    T.ok('a feuding village does not bind into a realm', G.villageInDisorder(B.id));
    // Raids come from known sources now (Steve 2026-12-17, raid-sources):
    // the grudge roll is gone, and a feuding village's drive toward Haven is
    // checked by its disorder. Design changed on purpose: the old source
    // regex is replaced by the behaviour.
    const knew = G.villageKnowsVillage; G.villageKnowsVillage = () => true;
    const calm = G.state.otherVillages.find(v => v && v !== B && v !== Cv && !G.villageInDisorder(v.id));
    T.ok('a feud turns their grudge raids away from Haven', G.villageRaidDrive(B).checked === 'disorder' && G.villageRaidDrive(B).push === 0, JSON.stringify(G.villageRaidDrive(B)));
    T.ok('CONTROL: a village at peace is not held back by disorder', calm && G.villageRaidDrive(calm).checked !== 'disorder', JSON.stringify(calm && G.villageRaidDrive(calm)));
    G.villageKnowsVillage = knew;
  }

  T.section('the chaos road climbs the rungs');
  {
    G.state.networkLive = false; G.state.nationalLive = false; G.state.pendingNational = null;
    const log = G.roadsState().chaosLog;
    const saved = log.splice(0);
    log.push({ day: day(), kind: 'plunder', target: A.id });
    T.ok('CONTROL: one neighbour broken is not a region', G._checkChaosRegional() === false && !G.state.networkLive);
    log.splice(0); saved.forEach(x => log.push(x));
    T.ok('CONTROL: two broken this week is not yet a storm (three weeks, like a bond)', G._checkChaosRegional() === false && !G.state.networkLive);
    log[0].day = day() - C.chaosRegional.sinceFirstDays;
    T.ok('two broken: the Storm Front makes Haven regional', G._checkChaosRegional() === true && G.scaleRank() === 'regional' && G.roadsState().regionalBy === 'chaos');
    T.ok('CONTROL: the crown waits a season after regional', G._checkChaosNational() === false && !G.state.pendingNational);
    G.state.networkLiveDay = day() - 30;
    T.ok('a broken realm stages the Broken Crown', G._checkChaosNational() === true && G.state.pendingNational.shape === 'chaos');
    T.ok('claiming it makes Haven national, by chaos', G.answerNationalChoice('claim') === 'claimed' && G.scaleRank() === 'national' && !!G.state.chaosRealm);
    G._checkNational();
    T.ok('national holds with no realm while the region stays broken', G.state.nationalLive === true);
    G.state.village.viewership = 60;
    G._checkGlobal();
    T.ok('CONTROL: the world feed waits a season after the crown', !G.state.pendingGlobal);
    G.state.nationalFirstDay = day() - 30; G._checkGlobal();
    T.ok('a season on, the world feed comes', !!G.state.pendingGlobal);
    G.state.pendingGlobal = null;
    T.ok('the Table counts a chaos crown as scale', G.tableSeat().detail.rank === 'national', JSON.stringify(G.tableSeat().detail.rank));
    // The region settles: every disorder ends and no deed for holdDays.
    for (const v of ovs()) v.disarray = null;
    for (const f of G.roadsState().feuds) f.until = 0;
    for (const d of G.roadsState().chaosLog) d.day = day() - C.chaosNational.holdDays - 1;
    G._checkNational();
    T.ok('when the region settles, the crown goes, aloud', G.state.nationalLive === false && !G.state.chaosRealm && said.some(l => l.includes('Broken Crown is gone')));
  }

  T.section('road-shaped musters');
  {
    const links = G.hierarchyState(); links.length = 0;
    G.genVillageRoster(D); D.opinion = -60;
    const yoke = { primary: 'haven', subordinate: D.id, status: 'active', trust: 15, arrears: 0, conquered: true, day: 0 };
    links.push(yoke);
    G.state.titans = { omens: { herald: { stage: 2 } }, musters: {}, slain: {}, cast: null };
    G.spawnWorldMonster('herald', 7, 4, { titan: true });
    const rd = G.titanCallReadiness('herald');
    const ln = rd.links.find(l => l.villageId === D.id);
    T.ok('a yoked village sends its levy whatever it thinks of Haven', ln && !ln.wouldRefuse && ln.quota === C.levy.blades, JSON.stringify(ln && { r: ln.wouldRefuse, q: ln.quota }));
    yoke.conquered = false;
    const rd2 = G.titanCallReadiness('herald');
    T.ok('CONTROL: the same village unyoked, at trust 15, refuses', rd2.links.find(l => l.villageId === D.id).wouldRefuse === true);
    yoke.conquered = true;
    const t0 = yoke.trust;
    G.soundTitanCall('herald');
    const mu = G.state.titans.musters.herald;
    T.ok('the levy marches, and resents it', mu.allies.filter(a => a.villageId === D.id && a.levy).length > 0 && yoke.trust < t0);

    const def = G.titanDef('herald');
    const wm = G.worldMonsters().find(m => m.id === def.monster);
    T.ok('CONTROL: a whole titan needs its full muster', G.titanNeed('herald') === def.minAllies, String(G.titanNeed('herald')));
    wm.hp = Math.round(wm.maxHp * 0.5);
    T.ok('a titan at half health needs half the blades', G.titanNeed('herald') === Math.ceil(def.minAllies * 0.5), String(G.titanNeed('herald')));
    wm.hp = wm.maxHp;
    links.length = 0;
    const tgt = G.baitTargets('herald');
    T.ok('Haven can lead it through a rival it is not bound to', tgt.includes(B.id), tgt.join(','));
    const acts = G.titanSelfActions().map(a => a.id);
    T.ok('the self bar offers it', acts.includes('titan:bait:herald:' + B.id), acts.join(','));
    const pop0 = B.population, log0 = G.roadsState().chaosLog.length;
    const r = G.titanSelfDo('titan:bait:herald:' + B.id);
    T.ok('baiting wounds the titan and lowers the blades it needs', r && r.ok && wm.hp < wm.maxHp && r.need < def.minAllies, JSON.stringify(r));
    T.ok('the rival bleeds for it and falls into disorder', B.population < pop0 && G.villageInDisorder(B.id));
    T.ok('it is a chaos deed', G.roadsState().chaosLog.length === log0 + 1 && G.roadsState().chaosLog[log0].kind === 'bait');
    T.ok('CONTROL: the titan cannot be baited again the same day', G.baitTitan('herald', Cv.id) === null);
    G.state.scholar.day += C.bait.titanCooldownDays;
    T.ok('CONTROL: nor through the same fire this month', !G.baitTargets('herald').includes(B.id));
  }

  // Steve 2026-11-19, "Yes do 1, 2, and 3": the Finale's army is sized to
  // the world, Haven sends more of its own as it grows, and chaos can wound
  // each node of the march.
  T.section('the Finale is sized to the world');
  {
    const M = C.titanMuster, H = C.havenBlades;
    const realIds = G.npcIds;
    G.npcIds = () => new Array(12).fill(0).map((_, i) => 'n' + i);
    T.ok('CONTROL: a small Haven sends its base three', G.titanHavenCap() === H.base, String(G.titanHavenCap()));
    G.npcIds = () => new Array(H.over + 2 * H.per).fill(0).map((_, i) => 'n' + i);
    T.ok('a grown Haven sends more of its own', G.titanHavenCap() === H.base + 2, String(G.titanHavenCap()));
    G.npcIds = () => new Array(200).fill(0).map((_, i) => 'n' + i);
    T.ok('never past the cap', G.titanHavenCap() === H.max, String(G.titanHavenCap()));
    G.npcIds = () => new Array(12).fill(0).map((_, i) => 'n' + i);
    const rd = G.titanCallReadiness('herald');
    T.ok('the call reads the same cap', rd.havenCap === G.titanHavenCap(), String(rd.havenCap));

    const pops = ovs().map(v => v.population);
    for (const v of ovs()) v.population = 40;
    T.ok('CONTROL: a full region asks the Finale for its full twenty', G.titanNeed('finale') === G.titanDef('finale').minAllies, String(G.titanNeed('finale')));
    for (const v of ovs()) v.population = 3;
    const fighters = G.titanRegionFighters();
    const hc = G.titanHavenCap(), want = Math.min(G.titanDef('finale').minAllies, Math.max(C.titanNeedFloor, hc + Math.max(1, Math.ceil(M.regionShare * (fighters - hc)))));
    T.ok('a thin region asks for a share of what it could field', G.titanNeed('finale') === want && want < 20, fighters + ' -> ' + G.titanNeed('finale'));
    for (const v of ovs()) v.population = 0;
    T.ok('CONTROL: with no neighbours to speak of, Haven alone is never enough', G.titanNeed('finale') > G.titanHavenCap(), G.titanNeed('finale') + ' vs ' + G.titanHavenCap());
    for (const v of ovs()) v.population = 3;
    T.ok('the Network keeps its flat number', G.titanNeed('the_network') === G.titanDef('the_network').minAllies, String(G.titanNeed('the_network')));
    ovs().forEach((v, i) => { v.population = pops[i]; });

    // Named people count, not the bare number (2026-11-20): a fire of 4
    // whose named people are all dead fields nobody.
    const kids = ovs()[1], ros0 = kids.roster, pop1 = kids.population, f0 = G.titanRegionFighters();
    kids.roster = [1, 2, 3, 4].map(i => ({ id: 'k' + i, name: 'Gone ' + i, age: 30, alive: false }));
    kids.population = 4;
    const fKids = G.titanRegionFighters();
    kids.roster = null;
    const fUnmet = G.titanRegionFighters();
    T.ok('a fire of four whose named people are dead fields nobody; CONTROL: one never met counts its adult share', fUnmet - fKids === Math.floor(4 * M.adultShare), [f0, fKids, fUnmet].join(','));
    kids.roster = [{ id: 'a1', name: 'Adult', age: 30, alive: true }];
    G.state.otherVillages.forEach(v => { if (v && v !== kids) v.famine = true; });
    kids.famine = false; kids.homePop = 10; kids.population = 1;
    const realR = Math.random; let born = 0;
    // People come from somewhere (Steve 2026-12-17, no dice): a thinned
    // village refills only from the finite road, one settler per
    // growth.everyDays. Design changed on purpose: there is no daily roll
    // left to retry, so the test puts one nomad on the road and lets the
    // settling interval pass.
    const rdz = G._roads(), nom0 = rdz.nomads;
    G.state.otherVillages.forEach(v => { if (v) v.lastSettlerDay = day(); });
    rdz.nomads = 0; kids.lastSettlerDay = day() - 400;
    const none = G.villageGrowthTick();
    T.ok('CONTROL: with nobody on the road, nobody settles', none === 0 && kids.population === 1, String(none));
    rdz.nomads = 1;
    born = G.villageGrowthTick();
    T.ok('the settler leaves the road', rdz.nomads === 0, String(rdz.nomads));
    rdz.nomads = nom0;
    T.ok('a newcomer is a named adult, never a child', born === 1 && kids.population === 2 && kids.roster.length === 2 && kids.roster[1].age >= 18 && /wanderer/.test(kids.news[kids.news.length - 1]), JSON.stringify(kids.roster.map(r => r.age)));
    const fresh = { id: 'village_fx', population: 30 };
    G.genVillageRoster(fresh);
    T.ok('a neighbour’s people are all grown (Steve: There are not supposed to be kids)', fresh.roster.length === 30 && fresh.roster.every(r => r.age >= 18), String(fresh.roster.filter(r => r.age < 18).length) + ' children');
    G.state.otherVillages.forEach(v => { if (v) v.famine = false; });
    kids.roster = ros0; kids.population = pop1; void realR;
    G.npcIds = realIds;

    const fc = G.finaleCampaign();
    fc.startNeed = 8;
    let f = G.finaleFloors();
    T.ok('a smaller march asks smaller floors', f.heart === 4 && f.node === 2, JSON.stringify(f));
    fc.startNeed = 20; f = G.finaleFloors();
    T.ok('CONTROL: the full march keeps 10 at the heart and 5 at a node', f.heart === 10 && f.node === 5, JSON.stringify(f));
    delete fc.startNeed;

    G.state.titans = { omens: { finale: { stage: 2 } }, musters: {}, slain: {}, cast: null };
    G.state.scholar.day += 40;
    const crew = G.spawnWorldMonster('finale_crew', 6, 6, { titan: true });
    const piece = G.titanPiece('finale');
    T.ok('the Finale is found by its next march node', piece && piece.id === 'finale_crew', piece && piece.id);
    const n0 = G.titanNeed('finale');
    const vt = G.baitTargets('finale')[0];
    const br = vt ? G.baitTitan('finale', vt) : null;
    T.ok('baiting wounds the march node and lowers the blades it needs', br && piece.hp < piece.maxHp && G.titanNeed('finale') < n0, JSON.stringify(br) + ' ' + n0 + '->' + G.titanNeed('finale'));
    T.ok('the wound carries into the fight', JSON.stringify(G.tbWorldHpFor('finale_crew', piece, false)) === JSON.stringify({ hp: piece.hp, maxHp: piece.maxHp }));
    G.worldMonsters().splice(G.worldMonsters().indexOf(piece), 1);
    T.ok('CONTROL: with no node standing, nothing to bait', G.titanPiece('finale') === null && G.baitTitan('finale', vt) === null);
    void crew;
  }

  T.section('the scorecard measures what was played (observer only)');
  {
    const SCm = require('../scorecard');
    const calls = [];
    const fake = { useAbility(id) { calls.push(id); return id !== 'bad'; }, tele(t, d) { calls.push(t); return 'ret'; } };
    SCm.observeRun(fake);
    const r1 = fake.useAbility('a'), r2 = fake.useAbility('bad'), r3 = fake.tele('challenge_beat', { kind: 'beg', gated: 'x' });
    fake.tele('challenge_beat', { kind: 'raid' });
    const o = SCm.collect(Object.assign(fake, { state: { scholar: {}, village: {} }, tableState: () => ({}) })).observed;
    T.ok('calls go straight through, results unchanged', r1 === true && r2 === false && r3 === 'ret' && calls.join(',') === 'a,bad,challenge_beat,challenge_beat');
    T.ok('uses and build-reading picks are counted', o && o.abilityUses === 1 && o.abilitiesUsed.a === 1 && o.beats === 2 && o.beatsGated === 1, JSON.stringify(o));
    const plain = { useAbility() { return true; }, state: { scholar: {}, village: {} }, tableState: () => ({}) };
    T.ok('CONTROL: an unobserved run reports unknown, not zero', SCm.collect(plain).observed === null);
  }

  T.section('the screens');
  {
    const app = K.readSrc('src/js/app.js');
    T.ok('the war party offers plunder', /data-raid-answer="plunder"/.test(app));
    T.ok('Haven offers to set neighbours against each other', /data-sow-feud="\$\{p\.a\}\|\$\{p\.b\}"/.test(app) && /\[data-sow-feud\][\s\S]{0,140}Game\.sowFeud\(a, c\)/.test(app));
    T.ok('the Broken Crown has its buttons', /data-national="claim"/.test(app));
  }

  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
