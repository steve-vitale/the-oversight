// test-kill-xp.js: KILL XP (Steve 2026-12-18, his call on the pressure
// proposal: "The killer takes a large share of the victim's track XP, as the
// System harvesting a cultivated subject. The victim's abilities and gear
// don't move. Corruption, trust drag, fear, exile and the witness rule are
// the price."). Each claim runs the real death path and a contrast.
//   1. the player kills a person in a fight (tbDamage -> registerDeath): the
//      player takes share of each of the victim's tracks into the same track;
//      the victim's abilities stay theirs; corruption rises; those who saw it
//      dread the player; the crime is booked (justice)
//   2. a monster kill pays no harvest; nothing before the System arrives
//   3. a justified killing (they came at you) costs less corruption
//   4. a villager kills a villager: the killer's tracks rise, corruption,
//      dread and a cracked bond for the ones who saw it, a murder case opens
//   5. a hostile fells the bearer: the hostile takes the bearer's harvest
//   6. villagerKills, wentDark and onKillHarvest report it, side-effect free
//   7. harvestPull: temperament, malice, hunger and the village's norm, no roll
//   8. the pull arms a plot: a malicious bold villager plots for the harvest
//   9. a resident ambush that kills pays the ringleader
//  10. one who chose to kill finds the dark kit leaned on their sheets
// Usage: node scripts/godpath/test-kill-xp.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Kill XP: the System harvests a person for whoever kills them');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village;
  const R = G.trackData().killHarvest;
  T.ok('the rule is data (tracks.json killHarvest)', !!R && R.share > 0 && R.share <= 1, JSON.stringify(R && R.share));
  const share = R.share;
  const tracks = G.trackData().tracks;
  const ids = v.roster.filter(id => id !== G.villagerId);
  T.ok('a village to work with', ids.length >= 6, String(ids.length));
  const sum = o => Object.keys(o).reduce((s, k) => s + (o[k] || 0), 0);
  const seedXP = (vid, per) => { const x = G.npcXp(vid); tracks.forEach((t, i) => { x[t] = per * (i + 1); }); };
  const playerXP = () => { const o = {}; const pt = G.playerTracks(); tracks.forEach(t => { o[t] = pt[t].xp; }); return o; };
  const npcXP = vid => { const o = {}; const x = G.npcXp(vid); tracks.forEach(t => { o[t] = x[t]; }); return o; };
  const heard = [];
  G.onKillHarvest(e => heard.push(e));

  // 0. THE RUN'S ROAD (Lead 2026-12-18, goal dark-side-tempts): light until
  // a bearer chooses to kill or carries the corruption where the hunger has
  // a voice; a villager's road by their own killings and corruption.
  const RR = R.road;
  T.ok('the road rule is data (killHarvest.road)', !!RR && RR.bearerKills >= 1 && RR.corruptionAt > 0, JSON.stringify(RR));
  T.ok('a run with no killing and no corruption walks the light road', G.runRoad() === 'light' && G.roadOf(G.villagerId) === 'light');
  {
    const sch = G.state.scholar, c0r = sch.corruption || 0;
    sch.corruption = RR.corruptionAt - 1;
    const below = G.runRoad();
    sch.corruption = RR.corruptionAt;
    const at = G.runRoad();
    const snapR = JSON.stringify([G.state.killHarvest || null, sch.corruption]);
    G.runRoad(); G.roadOf(ids[0]);
    T.ok('the bearer\'s corruption darkens the road at corruptionAt, not below', below === 'light' && at === 'dark', JSON.stringify([below, at]));
    T.ok('the road reads change nothing', JSON.stringify([G.state.killHarvest || null, sch.corruption]) === snapR);
    sch.corruption = c0r;
    const vc = ids[ids.length - 1];
    v.corruption = v.corruption || {};
    const vc0 = v.corruption[vc] || 0;
    v.corruption[vc] = RR.corruptionAt;
    T.ok('a villager at corruptionAt walks dark; the run stays light', G.roadOf(vc) === 'dark' && G.runRoad() === 'light');
    v.corruption[vc] = vc0;
    T.ok('back below it, light', G.roadOf(vc) === 'light');
  }

  // 1. The player kills a person in a fight.
  const [victim, w1, w2, k2, vic2, w3, w4, k3] = ids;
  seedXP(victim, 20);
  const vAb = JSON.stringify(((v.npcAbilities || {})[victim]) || []);
  const before = playerXP();
  const c0 = G.corruptionOf('player');
  G.playerAttacks(victim);
  T.ok('a fight with the person', !!(G.tbfight && G.tbFighter('h_' + victim)));
  // two villagers stand in the fight and see it
  const f = G.tbfight;
  for (const w of [w1, w2]) f.fighters.push({ key: 'v_' + w, kind: 'villager', villagerId: w, alive: true, name: w, mx: 0, my: 0 });
  G.tbDamage('h_' + victim, 9999, 'you', 'p');
  const after = playerXP();
  const want = {}; tracks.forEach((t, i) => { want[t] = Math.round(20 * (i + 1) * share); });
  // the fight's own deeds credit too (a death in the family, the fight): the
  // harvest is what the listener reports, and the tracks rose by at least it
  T.ok('the player took share of each track, into the same track', heard.length === 1 && tracks.every(t => (heard[0].byTrack[t] || 0) === want[t] && after[t] - before[t] >= want[t]), JSON.stringify({ before, after, want, got: heard[0] && heard[0].byTrack }));
  T.ok('the victim\'s abilities did not move', JSON.stringify(((v.npcAbilities || {})[victim]) || []) === vAb);
  T.ok('corruption rose by the chosen price', G.corruptionOf('player') - c0 === R.corruption.chosen, String(G.corruptionOf('player') - c0));
  T.ok('those who saw it dread the player', G.fearOf(w1, G.villagerId) >= R.fear.seen && G.fearOf(w2, G.villagerId) >= R.fear.seen);
  T.ok('the crime is booked', (G.justiceState().crimes || []).some(c => c.type === 'murder' && c.victim === victim));
  T.ok('the listener heard it with who saw it', heard.length === 1 && heard[0].killerId === G.villagerId && heard[0].victimId === victim && heard[0].xp === sum(want) && heard[0].seenBy.indexOf(w1) >= 0, JSON.stringify(heard[0]));
  try { G.tbEnd && G.tbEnd(); } catch (e) { /* the fight is over either way */ }
  G.tbfight = null;

  // 2. Monsters pay nothing; nothing before the System.
  {
    const b2 = sum(playerXP());
    G.registerDeath({ kind: 'monster', monsterId: 'wolf', name: 'wolf', cause: 'combat', killerId: G.villagerId, witnesses: [] });
    T.ok('a monster kill pays no harvest', sum(playerXP()) === b2 && heard.length === 1);
    G.state.systemArrived = false;
    seedXP(w3, 10);
    G.registerDeath({ kind: 'person', villagerId: w3, name: 'x', cause: 'combat', killerId: G.villagerId, witnesses: [] });
    T.ok('before the System, a killing harvests nothing', sum(playerXP()) === b2, String(sum(playerXP()) - b2));
    G.state.systemArrived = true;
  }

  // 3. Justified costs less.
  {
    const c1 = G.corruptionOf('player');
    seedXP(w4, 5);
    G.registerDeath({ kind: 'person', villagerId: w4, name: 'y', cause: 'combat', killerId: G.villagerId, justified: true, witnesses: [] });
    const prior = G.villagerKills(G.villagerId).people - 1;
    const wantC = R.corruption.justified + Math.min(R.corruption.cap, R.corruption.perPrior * prior);
    T.ok('a justified killing costs the justified price (plus the slope)', G.corruptionOf('player') - c1 === wantC, JSON.stringify([G.corruptionOf('player') - c1, wantC]));
  }

  // 4. A villager kills a villager.
  {
    const others = v.roster.filter(id => id !== G.villagerId && ![victim, w3, w4].includes(id));
    const [killer, vic, sa, sb] = others;
    seedXP(vic, 30); seedXP(killer, 2);
    const kb = npcXP(killer);
    const ck = G.corruptionOf(killer);
    const bond0 = (G.bondGet(sa, killer) || {}).v || 0;
    const cases0 = (G.betrayalState().cases || []).length;
    G.registerDeath({ kind: 'person', villagerId: vic, name: 'z', cause: 'combat', killerId: killer, witnesses: [sa, sb] });
    const ka = npcXP(killer);
    T.ok('the villager killer took share of each track', tracks.every((t, i) => ka[t] - kb[t] === Math.round(30 * (i + 1) * share)), JSON.stringify({ kb, ka }));
    T.ok('their corruption rose', G.corruptionOf(killer) - ck === R.corruption.chosen, String(G.corruptionOf(killer) - ck));
    T.ok('the ones who saw it dread the killer', G.fearOf(sa, killer) === R.fear.seen && G.fearOf(sb, killer) === R.fear.seen);
    T.ok('and their bond with the killer cracked', ((G.bondGet(sa, killer) || {}).v || 0) === bond0 - R.bondDrag.seen, JSON.stringify(G.bondGet(sa, killer)));
    const cs = G.betrayalState().cases || [];
    T.ok('a seen killing opens a murder case against the killer', cs.length === cases0 + 1 && cs[cs.length - 1].charge === 'murder' && cs[cs.length - 1].accused[0] === killer);
    // an unseen one: XP and corruption, no dread, no case
    const [, , , , vic3] = others;
    seedXP(vic3, 4);
    const n0 = cs.length, ck2 = G.corruptionOf(killer);
    G.registerDeath({ kind: 'person', villagerId: vic3, name: 'q', cause: 'combat', killerId: killer, witnesses: [] });
    // Re-pinned 2026-12-21 (w12's dark pulls merged with kill XP): a killer
    // alone with the body may go through the pack (darkPulls.js darkLootPack),
    // a second act with its own corruption. Both prices are read exactly; the
    // killing's own price is unchanged.
    const looted = ((v.dark || {}).acts || []).filter(a => a.kind === 'loot' && a.vid === killer && a.target === vic3);
    const lootPrice = looted.length * G.data.darkPulls.price.loot.corruption;
    T.ok('an unseen killing opens no case, but corrupts (and more: the slope)', (G.betrayalState().cases || []).length === n0 && G.corruptionOf(killer) - ck2 - lootPrice === R.corruption.chosen + R.corruption.perPrior, JSON.stringify([G.corruptionOf(killer) - ck2, lootPrice]));
    T.ok('and the pack they went through is priced as its own act', looted.length === 1 && lootPrice > 0, JSON.stringify(looted));
    T.ok('villagerKills counts their people', G.villagerKills(killer).people === 2 && G.villagerKills(killer).chosen === 2);
    T.ok('wentDark names the villager, not the bearer', G.wentDark().indexOf(killer) >= 0 && G.wentDark().indexOf(G.villagerId) < 0, JSON.stringify(G.wentDark()));
    const snap = JSON.stringify(G.state.killHarvest);
    G.villagerKills(killer); G.wentDark(); G.villagerKills('nobody');
    T.ok('the reads change nothing', !!G.state.killHarvest && JSON.stringify(G.state.killHarvest) === snap);
    T.ok('darkKit: false until they hold a dark ability', G.villagerKills(killer).darkKit === false);
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[killer] = (v.npcAbilities[killer] || []).concat(['cannibal_frenzy']);
    T.ok('darkKit: true with Red Hunger', G.villagerKills(killer).darkKit === true);
  }

  // 5. A hostile fells the bearer.
  {
    const live = v.roster.filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
    const foe = live[live.length - 1];
    seedXP(foe, 1);
    const pt = G.playerTracks(); tracks.forEach((t, i) => { pt[t].xp = 40 * (i + 1); });
    const fb = npcXP(foe);
    G.playerAttacks(foe);
    // undodgeable: a skill learned on the way up may slip a blow (footwork); this is the blow that lands
    G.tbDamage('p', 9999, foe, 'h_' + foe, { undodgeable: true });
    T.ok('the hand that felled the bearer is kept', !!G._bearerFellTo && G._bearerFellTo.id === foe);
    G.tbfight = null;
    G.playerDeath('betrayal');
    const fa = npcXP(foe);
    T.ok('the hostile took the bearer\'s harvest', tracks.every((t, i) => fa[t] - fb[t] === Math.round(40 * (i + 1) * share)), JSON.stringify({ fb, fa }));
  }

  // 7. The pull, with no roll.
  const temper = {}, dark = {}, hunger = {};
  const t0 = G.npcTemper.bind(G), d0 = G.npcDark.bind(G), n0 = G.npcNeeds.bind(G), cn0 = G.cannibalNorm.bind(G);
  G.npcTemper = id => temper[id] || t0(id);
  G.npcDark = id => (id in dark ? dark[id] : d0(id));
  G.npcNeeds = id => Object.assign({}, n0(id), hunger[id] != null ? { hunger: hunger[id] } : {});
  let norm = 'exile';
  G.cannibalNorm = () => norm;
  const live = () => v.roster.filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  const [pa, pb, rich] = live();
  seedXP(pa, 1); seedXP(pb, 1); seedXP(rich, 40);
  v.corruption = v.corruption || {}; v.corruption[pa] = 0; v.corruption[pb] = 0;
  temper[pa] = 'bold'; dark[pa] = { kind: 'malicious' };
  temper[pb] = 'warm'; dark[pb] = { kind: 'benign' };
  {
    const R0 = Math.random; let rolls = 0; Math.random = () => { rolls++; return R0(); };
    const hb = G.harvestPull(pa, rich), hw = G.harvestPull(pb, rich);
    Math.random = R0;
    T.ok('the pull draws no random number', rolls === 0, String(rolls));
    T.ok('a malicious bold villager is pulled; a benign warm one is not', hb.score > 30 && hw.score === 0, JSON.stringify([hb, hw]));
    T.ok('the pull names the harvest', hb.reasons.indexOf('harvest') >= 0);
    // malice, on a steady temper (below the cap)
    temper[pa] = 'steady';
    dark[pa] = { kind: 'malicious' }; const sm = G.harvestPull(pa, rich).score;
    dark[pa] = null; const sn = G.harvestPull(pa, rich).score;
    dark[pa] = { kind: 'benign' }; const sb = G.harvestPull(pa, rich).score;
    T.ok('malice pulls harder, a kind heart barely at all', sm > sn && sn > sb, JSON.stringify([sm, sn, sb]));
    // what the village would do: exile, horror, power (neutral steady, below the cap)
    dark[pa] = null;
    const byNorm = {};
    for (const nm of ['exile', 'horror', 'power']) { norm = nm; byNorm[nm] = G.harvestPull(pa, rich).score; }
    const Pp = R.temptation.price;
    T.ok('the village\'s norm is the price: exile > horror > power', byNorm.exile < byNorm.horror && byNorm.horror < byNorm.power && Math.abs((byNorm.power - byNorm.exile) - (Pp.exile - Pp.power)) < 1e-9 && byNorm.power < R.temptation.cap, JSON.stringify(byNorm));
    norm = 'exile';
    const hs = G.harvestPull(pa, rich);
    hunger[pa] = 90;
    const hh = G.harvestPull(pa, rich);
    T.ok('hunger pulls harder', hh.score > hs.score, JSON.stringify([hs.score, hh.score]));
    hunger[pa] = null;
    const poor = live()[3]; seedXP(poor, 0); tracks.forEach(t => { G.npcXp(poor)[t] = 0; });
    T.ok('nothing to take, no pull', G.harvestPull(pa, poor).score === 0);
    G.state.systemArrived = false;
    T.ok('no pull before the System', G.harvestPull(pa, rich).score === 0);
    G.state.systemArrived = true;
    temper[pa] = 'bold'; dark[pa] = { kind: 'malicious' };
  }

  // 8. The pull arms a plot.
  {
    const bs = G.betrayalState();
    bs.plots = []; bs.brooding = null;
    G.state.scholar.day = Math.max(10, G.state.scholar.day || 0);
    const mb0 = G.motiveBetween, ra0 = G.recruitAccomplices, ap0 = G.armPlot;
    G.motiveBetween = () => ({ score: 0, reasons: [] });
    G.recruitAccomplices = () => live().filter(id => id !== pa && id !== rich).slice(0, 2);
    let armed = null;
    G.armPlot = (a, acc, b, m) => { armed = { a, b, m }; return {}; };
    G.considerBetrayalPlot();
    T.ok('the harvest alone arms the ringleader\'s plot', !!armed && armed.a === pa && armed.m.reasons.indexOf('harvest') >= 0, JSON.stringify(armed));
    armed = null; bs.brooding = null;
    const hp0 = G.harvestPull; G.harvestPull = () => ({ score: 0, reasons: [] });
    G.considerBetrayalPlot();
    T.ok('control: without the pull, no plot', armed === null);
    G.harvestPull = hp0; G.motiveBetween = mb0; G.recruitAccomplices = ra0; G.armPlot = ap0;
  }

  // 9. A resident ambush that kills pays the ringleader.
  {
    const [lead, a1, a2, tgt] = live();
    seedXP(tgt, 10); seedXP(lead, 1);
    const lb = npcXP(lead);
    const nr0 = G.npcAmbushResolve;
    G.npcAmbushResolve = () => ({ outcome: 'killed', rounds: 1, taken: 100, dealt: 0, attackers: 3, why: 'test' });
    G.simNpcAmbush({ id: 'plot_t', leader: lead, accomplices: [a1, a2], target: tgt, weakest: a1, tells: [] });
    G.npcAmbushResolve = nr0;
    const la = npcXP(lead);
    const last = heard[heard.length - 1] || {};
    T.ok('the ringleader took the harvest', last.killerId === lead && last.victimId === tgt && tracks.every((t, i) => (last.byTrack[t] || 0) === Math.round(10 * (i + 1) * share) && la[t] - lb[t] >= last.byTrack[t]), JSON.stringify({ lb, la, last }));
    T.ok('the accomplices saw it and dread them', G.fearOf(a1, lead) >= R.fear.seen && G.fearOf(a2, lead) >= R.fear.seen);
  }

  // 10. The dark lean on the sheet.
  {
    const S = globalThis.Scattering;
    const who = live().find(id => !G.villagerKills(id).chosen);
    const w0 = (G.draftWeights(who, 'combat').find(e => e.id === 'cannibal_frenzy') || {}).w;
    G.harvestState().byKiller[who] = { people: 1, xp: 0, chosen: 1, bearerKills: 0 };
    const wk = (G.draftWeights(who, 'combat').find(e => e.id === 'cannibal_frenzy') || {}).w;
    const dm = G.data.godpaths.rules.offers.draft.darkMult;
    T.ok('one who chose to kill finds Red Hunger leaned darkMult', w0 > 0 && Math.abs(wk - w0 * dm) < 1e-9, JSON.stringify([w0, wk, dm]));
    const ow = (G.draftWeights(who, 'combat').find(e => e.id === 'rage') || {}).w;
    G.harvestState().byKiller[who].chosen = 0;
    const ow0 = (G.draftWeights(who, 'combat').find(e => e.id === 'rage') || {}).w;
    T.ok('an ability that is not dark is not leaned', ow === ow0);
    void S;
  }

  // 11. The record outlives the village (Lead Q4 (a), 2026-12-18: "A gap
  // that resets on adoption lets a killer launder their record."). The
  // first bearer killed (section 1) and a villager went dark (section 4);
  // the bearer is voted into another fire and that fire becomes
  // state.village. The killings, the slope and the dark road stay.
  {
    const firstBearer = heard[0].killerId;
    const dark = G.wentDark()[0];
    const before = G.villagerKills(firstBearer);
    const darkBefore = G.villagerKills(dark);
    const ov = (G.state.otherVillages || []).find(x => x && x.id);
    T.ok('a neighbour to be adopted into', !!ov);
    const s = G.state.scholar;
    s.joinedVillage = ov.id; s.probation = null;
    const oldV = G.state.village;
    G.adoptJoinedVillage();
    T.ok('the bearer now lives at another fire', G.state.village !== oldV && G.state.village.adoptedFrom && G.state.village.adoptedFrom.id === ov.id);
    const after = G.villagerKills(firstBearer);
    const darkAfter = G.villagerKills(dark);
    T.ok('the killings came along', before.people > 0 && after.people === before.people && after.chosen === before.chosen && after.harvested === before.harvested && darkBefore.people > 0 && darkAfter.people === darkBefore.people, JSON.stringify({ before, after, darkBefore, darkAfter }));
    T.ok('so did the run\'s road and who went dark', G.runRoad() === 'dark' && G.wentDark().indexOf(dark) >= 0);
    // the slope remembers: the dark villager's next killing (here, at the new
    // fire's record) costs the earlier ones too
    const nv = G.state.village;
    const vic = (nv.roster || []).find(id => id !== G.villagerId && id !== dark);
    const c0 = G.corruptionOf(dark);
    G.registerDeath({ kind: 'person', villagerId: vic, name: 'r', cause: 'combat', killerId: dark, witnesses: [] });
    const wantC = R.corruption.chosen + Math.min(R.corruption.cap, R.corruption.perPrior * darkAfter.people);
    T.ok('the slope counts the killings done at the old fire', G.villagerKills(dark).people === darkAfter.people + 1 && G.corruptionOf(dark) === Math.min(100, c0 + wantC), JSON.stringify([G.corruptionOf(dark) - c0, wantC, c0]));
  }

  // 12. A bleed that finishes a villager names whoever applied it.
  {
    const nv = G.state.village;
    const live2 = (nv.roster || []).filter(id => id !== G.villagerId && !(G.isDead && G.isDead(id)));
    const [bk, bv] = live2;
    nv.npcXp = nv.npcXp || {};
    seedXP(bv, 6);
    const n0 = heard.length;
    G.tbfight = { fighters: [
      { key: 'h_' + bk, kind: 'hostile', villagerId: bk, alive: true, hp: 30, maxHp: 30, name: bk, mx: 0, my: 0 },
      { key: 'v_' + bv, kind: 'villager', villagerId: bv, alive: true, hp: 1, maxHp: 30, name: bv, mx: 1, my: 0 },
    ], round: 1 };
    const tgt = G.tbfight.fighters[1];
    G.applyStatus(tgt, 'bleed', { by: 'h_' + bk, source: 'a test blade', silent: true });
    G.tickStatuses(tgt, 'combat'); G.tickStatuses(tgt, 'combat'); // the first tick finishes nobody (first_tick_spares)
    const last = heard[heard.length - 1] || {};
    T.ok('the bleed killed them', tgt.alive === false);
    T.ok('the one who opened the wound takes the harvest', heard.length === n0 + 1 && last.killerId === bk && last.victimId === bv && last.xp > 0, JSON.stringify(last));
    G.tbfight = null;
  }

  // 13. A duel death names the opponent; a System-made fight is killed to live.
  {
    const nv = G.state.village;
    const live3 = (nv.roster || []).filter(id => id !== G.villagerId && !(G.isDead && G.isDead(id)));
    const [dk, dv] = live3;
    seedXP(dv, 6);
    const n0 = heard.length, c0 = G.corruptionOf(dk);
    G._cxKillContestant(dv, 'test_duel', dk);
    const last = heard[heard.length - 1] || {};
    T.ok('the opponent takes the harvest', heard.length === n0 + 1 && last.killerId === dk && last.victimId === dv && last.chosen === false, JSON.stringify(last));
    T.ok('at the justified price', G.corruptionOf(dk) - c0 === R.corruption.justified + Math.min(R.corruption.cap, R.corruption.perPrior * (G.villagerKills(dk).people - 1)));
    const [, , ov2] = live3;
    const n1 = heard.length;
    G._cxKillContestant(ov2, 'test_ordeal');
    T.ok('an ordeal death names no one and pays no one', heard.length === n1);
    // the duel resolvers say who struck
    const S2 = G.duelFight;
    G.duelFight = () => ({ outcome: 'aDied', aTaken: 0, bTaken: 0, rounds: 1, log: [] });
    const [pa, pb] = (nv.roster || []).filter(id => id !== G.villagerId && !(G.isDead && G.isDead(id)));
    const gr = G.contestResolveGroup([pa, pb], { id: 'duel', category: 'blood', name: 'Duel' }, {});
    const one = G._cxDuelSingle(pa, { id: 'duel', category: 'blood', name: 'Duel' }, {});
    G.duelFight = S2;
    T.ok('a single duel names the System-cast partner who struck', one && one.outcome === 'died' && !!one.killedBy && one.killedBy !== pa, JSON.stringify(one && { o: one.outcome, k: one.killedBy }));
    T.ok('a group duel names the one who struck', gr && gr[pa] && gr[pa].outcome === 'died' && gr[pa].killedBy === pb, JSON.stringify(gr && gr[pa]));
  }

  // 14. THE TABLE WALK LOG (Lead 2026-12-18): every walk that ends, with its
  // road. A death mid-walk is a lost walk; a settled walk logs its result.
  {
    const TS = G.tableState();
    T.ok('no walks yet', G.tableWalkLog().length === 0);
    TS.path = 'reference'; TS.phase = 'challenge'; TS.walkLogged = false; TS.seatTaker = null; TS.seat = 'lesser';
    const bearer0 = G.villagerId;
    G.playerDeath('a test blade at the Table');
    const w1 = G.tableWalkLog();
    T.ok('a bearer who dies mid-walk lost it, on the dark road they took', w1.length === 1 && w1[0].outcome === 'died' && w1[0].road === 'dark' && w1[0].who === bearer0 && w1[0].path === 'reference', JSON.stringify(w1));
    // a light villager sits for the next walk and fails every door
    const nv = G.state.village;
    const sitter = (nv.roster || []).find(id => id !== G.villagerId && G.roadOf(id) === 'light' && !(G.isDead && G.isDead(id)));
    TS.path = 'reference'; TS.phase = 'downgrade'; TS.walkLogged = false; TS.failedDoors = ['reference'];
    TS.seatTaker = { id: sitter, name: sitter, self: false };
    const snapW = JSON.stringify(G.tableWalkLog());
    G.tableWalkLog(); G.tableWalkLog();
    T.ok('the log read changes nothing', JSON.stringify(G.tableWalkLog()) === snapW);
    try { G.tableSettle(TS); } catch (e) { T.ok('tableSettle ran', false, e.message); }
    const w2 = G.tableWalkLog();
    T.ok('a settled walk logs its result once, with the sitter\'s road', w2.length === 2 && w2[1].outcome === 'downgraded' && w2[1].road === 'light' && w2[1].who === sitter, JSON.stringify(w2));
    try { G.tableWalkEnded('again'); } catch (e) { void e; }
    T.ok('and only once a sitting', G.tableWalkLog().length === 2);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
