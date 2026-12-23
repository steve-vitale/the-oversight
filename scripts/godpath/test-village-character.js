#!/usr/bin/env node
'use strict';
// test-village-character.js — Steve 2026-11-18: "I don't want war to always
// happen. It's a possibility depending on the neighboring villages that spawn
// and the people that spawn in them." / "New Villagers can also be nomads or
// people looking for their family etc. or if a village nearby is about to
// collapse they might combine with yours or vice versa". On the live runtime
// (shared kit, seeded harness):
//  - another village's adults get temperaments and its character is read
//    from them; only bold, ungiving villages raid over a grudge; pride
//    scales resentment;
//  - nomads are a finite road population: settling one takes no one from a
//    village, and the road can run out;
//  - a scattered relative of a Haven villager can walk in, and is found;
//  - a village about to collapse petitions as one; admitted, it is gone into
//    Haven; turned away, it stays home; turned-away splinters never vanish.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('village-character');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const R = G.data.migration;
  const ovs = () => G.state.otherVillages || [];
  const said = []; const say0 = G.say; G.say = (m) => { said.push(String(m)); };
  R.family.dailyChance = 0; R.merge.dailyChance = 0; // each section turns its own on

  T.section('a village is its people');
  const a = ovs()[0];
  if (!a.roster) G.genVillageRoster(a);
  const adults = a.roster.filter(p => p.age >= 18);
  T.ok('adults carry a temperament from the data weights', adults.length > 0 && adults.every(p => p.temperament && p.temperament in R.villagePeople.temperaments), adults.map(p => p.temperament).join(','));
  T.ok('children do not', a.roster.filter(p => p.age < 18).every(p => !p.temperament));
  a.inner = {};
  T.ok('vaCharacter reads their people', G.vaCharacter(a).from === 'their people');
  const b = ovs()[1]; b.inner = {}; delete b.roster;
  T.ok('CONTROL: a village not yet met reads from its history', G.vaCharacter(b).from === 'their history');
  G.genVillageRoster(b);
  T.ok('once met, the same village is read from its people', G.vaCharacter(b).from === 'their people');

  T.section('war is a possibility, not a rule');
  const war = (bold, giving) => { const v = ovs()[2]; v.inner = { mind: { bold, giving, proud: 0.5, from: 'their people' } }; return G.villageWarlike(v); };
  T.ok('a bold, ungiving village is warlike', war(0.8, 0.3) === true);
  T.ok('a cautious village is not', war(0.3, 0.3) === false);
  T.ok('a bold but generous village is not', war(0.8, 0.8) === false);
  {
    const v = ovs()[2];
    v.lostToHaven = 3; v.opinion = -60; v.population = 7;
    const young = G._raidCooldownYoung; G._raidCooldownYoung = () => false;
    // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources): no daily
    // grudge roll. The grudge builds intent day by day (raidSources.js),
    // multiplied by the village's character and its leader's and people's
    // temperaments; the village knows where Haven is (lore stub).
    const knew = G.villageKnowsVillage; G.villageKnowsVillage = (x, y) => x === v.id || knew.call(G, x, y);
    if (!v.roster) G.genVillageRoster(v);
    const folk = (t) => v.roster.forEach(p => { if (p && p.age >= 18) p.temperament = t; });
    const tryRaid = () => {
      G.state.pendingRaidDefense = null; G.state.pendingBeg = null;
      const R0 = G.raidState(); delete R0.villages[v.id];
      for (let d = 0; d < 120; d++) { G.state.scholar.day++; G.raidSourcesDaily(); if (G.state.pendingRaidDefense) return G.state.pendingRaidDefense.villageId === v.id; }
      return false;
    };
    for (const o of ovs()) if (o !== v) o.lostToHaven = 0;
    v.inner = { mind: { bold: 0.3, giving: 0.7, proud: 0.5, from: 'their people' } }; folk('gentle');
    T.ok('a peaceable village that hates Haven never raids over it', tryRaid() === false, JSON.stringify(G.villageRaidDrive(v)));
    v.inner = { mind: { bold: 0.85, giving: 0.3, proud: 0.5, from: 'their people' } }; folk('bold');
    T.ok('a warlike grudge still weighs Haven: a Haven with its people hale at home holds it off', tryRaid() === false, JSON.stringify(G.villageRaidDrive(v)));
    const hv = G.state.village, hp0 = Object.assign({}, hv.health || {});
    hv.health = hv.health || {};
    hv.roster.slice(0, Math.ceil(hv.roster.length * 2 / 3)).forEach(id => { if (id !== G.villagerId) hv.health[id] = 30; });
    T.ok('CONTROL: the same grudge in a warlike village raids a Haven that looks weak', tryRaid() === true, JSON.stringify(G.villageRaidDrive(v)));
    hv.health = hp0;
    G.state.pendingRaidDefense = null; G._raidCooldownYoung = young; G.villageKnowsVillage = knew;
  }
  {
    const humble = ovs()[0], proud = ovs()[1];
    humble.inner = { mind: { bold: 0.4, giving: 0.5, proud: 0.2, from: 'their people' } }; humble.opinion = 0; humble.population = 9;
    proud.inner = { mind: { bold: 0.4, giving: 0.5, proud: 0.8, from: 'their people' } }; proud.opinion = 0; proud.population = 9;
    G.takeMigrant(humble.id, null); G.takeMigrant(proud.id, null);
    T.ok('a proud village resents a loss more than a humble one', proud.opinion < humble.opinion && humble.opinion < 0, `${humble.opinion} vs ${proud.opinion}`);
  }

  T.section('nomads: people on the road, finite');
  {
    const rd = G._roads();
    T.ok('the road holds a finite number of people from the data range', rd.nomads >= R.roads.min && rd.nomads <= R.roads.max, String(rd.nomads));
    const n0 = rd.nomads, others0 = ovs().reduce((n, v) => n + (v.population | 0), 0);
    const r = G.takeMigrant(null, 'a walker', { road: true });
    T.ok('settling a nomad takes one off the road and nobody from a village', r.ok && r.road && rd.nomads === n0 - 1 && ovs().reduce((n, v) => n + (v.population | 0), 0) === others0);
    rd.nomads = 0;
    T.ok('an empty road settles no one', G.takeMigrant(null, 'a walker', { road: true }).ok === false);
    rd.nomads = 3;
    const ws = G.wayfarerState();
    ws.active = [{ id: 'wf_r', arch: 'hungry_stranger', day: 5, leavesDay: 6, people: [{ id: 'wf_rp', name: 'Tomas Reyes', occ: 'cook' }] }];
    G.mshipState().housing = 60;
    const h0 = G.state.village.roster.length;
    G.wayfarerChoose('wf_r', 'takein');
    T.ok('a hungry stranger taken in is a nomad: the road pays, Haven grows', G.state.village.roster.length === h0 + 1 && rd.nomads === 2 && ovs().reduce((n, v) => n + (v.population | 0), 0) === others0);
    T.ok('and walks in off the road', said.some(l => /walks in off the road/.test(l)));
  }

  T.section('people looking for their family');
  {
    const w = G.state.world = G.state.world || {};
    const owner = G.state.village.roster.find(id => id !== G.villagerId);
    w.kin = [{ owner, name: 'Rosa Alvarez', relation: 'sister', region: 'elsewhere', fate: 'scattered', found: false },
             { owner, name: 'Ben Alvarez', relation: 'son', region: null, fate: 'taken', found: false }];
    R.family.hopDays = 0.1; // a day's walk even from farthest (w8 2026-12-17: kin walk, no roll)
    const h0 = G.state.village.roster.length;
    const nid = G.familyArrivalTick();
    T.ok('a scattered sister walks in and joins Haven', !!nid && G.state.village.roster.length === h0 + 1 && w.kin[0].found === true, String(nid));
    T.ok('the reunion is said aloud, naming both', said.some(l => l.includes('Rosa Alvarez') && l.includes('sister')));
    T.ok('the Taken never walk in', G.familyArrivalTick() === null && w.kin[1].found === false);
    w.kin[0].found = false; G.state.village.roster.splice(G.state.village.roster.indexOf(nid), 1);
    R.family.hopDays = 0;
    T.ok('CONTROL: with no walking (hopDays 0) no one comes', G.familyArrivalTick() === null);
    R.family.hopDays = 0.1; // a day's walk even from farthest (w8 2026-12-17: kin walk, no roll)
    w.kin = [{ owner: G.villagerId, name: 'Lena Moss', relation: 'mother', region: 'elsewhere', fate: 'scattered', found: false }];
    T.ok("the bearer's own kin never walk in (the Long Way Home seeks them)", G.familyArrivalTick() === null && w.kin[0].found === false);
    // Kin wait for room like every newcomer (2026-11-18): a full Haven sleeps
    // people rough, and a walk-in there broke the village on seeded runs.
    w.kin = [{ owner, name: 'Rosa Alvarez', relation: 'sister', region: 'elsewhere', fate: 'scattered', found: false }];
    const realGrowth = G.growthStatus;
    G.growthStatus = function () { const g = realGrowth.apply(this, arguments); return Object.assign({}, g, { room: 0 }); };
    T.ok('no room in Haven: the sister waits on the road', G.familyArrivalTick() === null && w.kin[0].found === false);
    G.growthStatus = realGrowth;
    const nid2 = G.familyArrivalTick();
    T.ok('CONTROL: with room she walks in', !!nid2 && w.kin[0].found === true, String(nid2));
    if (nid2) G.state.village.roster.splice(G.state.village.roster.indexOf(nid2), 1);
    R.family.hopDays = 0;
  }

  T.section('a village about to collapse combines with Haven');
  {
    G.state.pendingPetition = null;
    const c = ovs()[1];
    c.extinct = false; c.population = 3; c.opinion = 0; delete c.mergeAsked; delete c.roster;
    c.inner = { mind: { bold: 0.4, giving: 0.6, proud: 0.3, from: 'their people' } };
    for (const o of ovs()) if (o !== c) { o.population = Math.max(o.population, 8); o.mergeAsked = 1; }
    R.merge.dailyChance = 1;
    c.population = 8; c.famine = { day: 1 }; c.inner.famineDays = R.merge.famineDays; c.opinion = -50;
    T.ok('CONTROL: a starving village that hates Haven does not ask', G.collapseMergeTick() === null);
    delete c.famine; c.population = 3;
    c.inner.mind = { bold: 0.85, giving: 0.3, proud: 0.3, from: 'their people' };
    T.ok('CONTROL: a dying warlike village does not ask', G.collapseMergeTick() === null);
    c.inner.mind = { bold: 0.4, giving: 0.6, proud: 0.3, from: 'their people' };
    c.inner.mind.proud = 0.9;
    T.ok('CONTROL: a village too proud does not ask', G.collapseMergeTick() === null);
    c.inner.mind.proud = 0.3;
    T.ok('a dying village asks as one petition, all of it, even though it hates Haven', G.collapseMergeTick() === c.id && G.state.pendingPetition && G.state.pendingPetition.cause === 'collapse' && G.state.pendingPetition.petitioners.length === 3);
    T.ok('it says what it is', said.some(l => l.includes(c.name + ' is finished')));
    // A MERGE BRINGS ITS OWN ROOFS (2026-11-18): Haven is full, and the
    // village still votes, admits all of them and gains their beds.
    const realRoom = G.havenRoom;
    G.havenRoom = function () { return 0; };
    const mv = G.conductPetitionMoot(G.state.pendingPetition.id);
    T.ok('a full Haven still votes on a whole village combining', !(mv && mv.room === 0), JSON.stringify(mv && mv.room));
    const cap0 = G.housingCap();
    const h0 = G.state.village.roster.length;
    G._vaAdmitPetitioners(G.state.pendingPetition);
    G.havenRoom = realRoom;
    T.ok('admitted: all three join and the village is gone into Haven', G.state.village.roster.length === h0 + 3 && c.population === 0 && c.extinct === true && c.mergedInto === 'haven');
    T.ok('they bring their beds: Haven has room for three more', G.housingCap() === cap0 + 3, cap0 + ' -> ' + G.housingCap());
    T.ok('Haven hears it', said.some(l => l.includes('is not a village anymore')) && said.some(l => l.includes('bones of their shelters')));
    // CONTROL: an ordinary petition to a full Haven is still told there is no room
    G.state.pendingPetition = null;
    G.openPetition({ petitioners: [{ name: 'Tam Reyes', age: 30 }], cause: 'hunger', originVillage: c.id, originName: 'the road' });
    G.havenRoom = function () { return 0; };
    const ov2 = G.conductPetitionMoot(G.state.pendingPetition.id);
    G.havenRoom = realRoom;
    T.ok('CONTROL: an ordinary petition to a full Haven gets no vote', !!ov2 && ov2.room === 0);
    // turned away
    const d = ovs()[2]; d.extinct = false; d.population = 2; d.opinion = 5; delete d.mergeAsked;
    d.inner = { mind: { bold: 0.4, giving: 0.6, proud: 0.3, from: 'their people' } };
    G.state.pendingPetition = null;
    G.collapseMergeTick();
    const pet = G.state.pendingPetition;
    G._vaTurnAway(pet, 'door');
    T.ok('turned away, they go home: the village keeps its people', d.population === 2 && !d.extinct);
    R.merge.dailyChance = 0;
  }

  T.section('turned-away petitioners never vanish');
  {
    const home = ovs()[0]; home.extinct = false; home.population = 6;
    const pet = { petitioners: [{ name: 'Ada Kim' }, { name: 'Jon Kim' }], cause: 'famine-flight', originVillage: 'nowhere_village', originName: 'a burned fire' };
    G.state.pendingPetition = pet;
    const total0 = ovs().reduce((n, v) => n + (v.population | 0), 0);
    G._vaTurnAway(pet, 'door');
    T.ok('with no remnant fire, they land in a real village', ovs().reduce((n, v) => n + (v.population | 0), 0) === total0 + 2);
  }

  T.section('or vice versa: a failing Haven folds into a neighbour');
  {
    K.newRun(G);
    const F = G.data.migration.fold;
    const v0 = G.state.village;
    const host = ovs()[0];
    host.extinct = false; host.population = 9; host.opinion = 20;
    host.inner = { mind: { bold: 0.3, giving: 0.7, proud: 0.4, from: 'their people' } };
    for (const o of ovs()) if (o !== host) { o.opinion = -50; }
    F.dailyChance = 1;
    T.ok('CONTROL: a healthy Haven gets no offer', G.havenFailing() === false && G.foldOfferTick() === null);
    const keep = v0.roster.filter(id => id !== G.villagerId).slice(0, 2);
    v0.roster = [G.villagerId].concat(keep);
    T.ok('Haven down to two people besides the bearer is failing', G.havenFailing() === true);
    host.inner.mind = { bold: 0.85, giving: 0.3, proud: 0.4, from: 'their people' };
    T.ok('CONTROL: a warlike neighbour makes no such offer', G.foldOfferTick() === null);
    host.inner.mind = { bold: 0.3, giving: 0.7, proud: 0.4, from: 'their people' };
    T.ok('a generous neighbour offers to take Haven in', G.foldOfferTick() === host.id && G.state.pendingFold && G.state.pendingFold.villageId === host.id);
    T.ok('hold: Haven stays, and the offer waits out its cooldown', G.answerFoldOffer('hold') === 'held' && G.foldOfferTick() === null && G.state.foldDeclinedUntil === G.state.scholar.day + F.declineCooldown);
    G.state.foldDeclinedUntil = 0;
    G.foldOfferTick();
    const r = G.answerFoldOffer('join');
    const nv = G.state.village;
    T.ok('join: the neighbour is home now', r === 'joined' && nv !== v0 && nv.name === host.name && (G.state.pastVillages || []).includes(v0));
    T.ok('the bearer and both villagers came along', nv.roster.includes(G.villagerId) && keep.every(id => nv.roster.includes(id)) && nv.foldedFrom && nv.foldedFrom.people === 2, JSON.stringify(nv.foldedFrom));
    T.ok('and the neighbour\'s own people are there too', nv.roster.length > 3);
    T.ok('it is said aloud', said.some(l => l.includes('folds into ' + host.name)));
    F.dailyChance = 0.5;
  }
  T.ok('the offer is a played beat on screen', /data-beat="fold:join"/.test(K.readSrc('src/js/app.js')) && /kind === 'fold'/.test(K.readSrc('src/js/app.js')));

  G.say = say0;
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
