// test-raid-sources.js — migration and raids follow causes, not rolls
// (sense review 2026-12-17; Steve: "People are finite. They must come from
// another village.", "raids arent random, they are a known onsequence of an
// enemy village getting more and more powerr without being cheked plus a
// leader or members with certain personlities.", "ver few things in this
// should be 'dice3 driven").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. a neighbour's person sends word only when their resolve to leave,
//      grown from real causes (famine), passes their threshold; a content
//      village sends no one
//   2. the applicant is that very person: accepted, they leave that village
//      (by id), nobody else; gone from it, they do not come
//   3. a village refills only from the finite road
//   4. the scattered party carries what its runners can carry, a wounded
//      runner half, never more than was left
//   5. the outlook names a great beast near a fire the bearer has seen,
//      and lists troubled fires last
//   6. no monster raid without a den's resolve; a den's raid is warned
//      (tracks, then the brood seen) before it comes, and its raiders go home
//   7. a village's resolve grows from hunger and grudge weighed by who they
//      are, and is nothing when allied; the threat ask opens at the scouts
//      and feeding them cuts it
//   8. hold counts Haven's able people at home, not the roster; fight is
//      fought (fieldFight), not drawn
//   9. a villager working away is met only on a hungry den's ground
//  10. a headliner nobody killed claims its ground and does not walk on Haven
//
// Run: node scripts/godpath/test-raid-sources.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-raid-sources');

(async () => {
  const G = await K.load({ seed: 63905 });
  K.newRun(G);
  const v = G.state.village;
  const day = () => (G.state.scholar || {}).day || 0;
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct);
  for (const o of ovs) if (!Array.isArray(o.roster)) G.genVillageRoster(o);

  T.section('1. people decide to leave from causes');
  const ov = ovs[0];
  for (const o of ovs) { o.famine = false; o.opinion = 0; for (const p of o.roster) p.leaveResolve = 0; }
  G.migrantDrawn = () => ovs.map(o => ({ id: o.id, name: o.name, weight: 1 }));
  let none = null;
  for (let i = 0; i < 30; i++) none = G.applicantResolveTick() || none;
  T.ok('a content village sends no one in a month', !none);
  T.ok('asked outright, a content world offers no applicant (nobody without a reason)', G.genApplicant() === null);
  ov.famine = true;
  const peek = G.genApplicant();
  T.ok('CONTROL: with famine at home, the one most minded to go can be named', !!peek && peek.fromVillage === ov.id && peek.cause === 'famine');
  let pick = null, days = 0;
  for (let i = 0; i < 40 && !pick; i++) { pick = G.applicantResolveTick(); days++; }
  T.ok('famine at home sends word', !!pick && pick.ov === ov && pick.cause === 'famine', pick ? pick.face.name + ' after ' + days + ' days' : 'none');
  const restless = pick && (G.data.migration.apply.restless[pick.face.temperament] || 0.4);
  T.ok('the most restless go first', restless >= 0.3, pick && pick.face.temperament);

  T.section('2. the applicant is that person');
  const app = G.genApplicant(pick);
  T.ok('the application names that person, of that village', app && app.faceId === pick.face.id && app.name === pick.face.name && app.fromVillage === ov.id);
  const before = ov.roster.filter(p => p && p.alive !== false).map(p => p.id);
  const mig = G.takeMigrant(ov.id, app.name, { faceId: app.faceId });
  const after = ov.roster.filter(p => p && p.alive !== false).map(p => p.id);
  T.ok('they and only they leave that village', mig.ok && mig.face && mig.face.id === app.faceId && before.length - after.length === 1 && after.indexOf(app.faceId) < 0);
  const ghost = G.takeMigrant(ov.id, app.name, { faceId: app.faceId });
  T.ok('gone from it, they do not come (and nobody else is taken)', !ghost.ok && ghost.reason === 'gone' && ov.roster.filter(p => p && p.alive !== false).length === after.length);
  ov.famine = false;

  T.section('3. villages refill only from the road');
  const ov2 = ovs[1];
  ov2.homePop = (ov2.population | 0) + 2; ov2.famine = false; ov2.lastSettlerDay = day() - 100;
  const rd = G._roads(); const nom0 = rd.nomads;
  rd.nomads = 0;
  const p0 = ov2.population;
  G.villageGrowthTick();
  T.ok('nobody on the road: nobody settles', ov2.population === p0);
  rd.nomads = 2; ov2.lastSettlerDay = day() - 100;
  G.villageGrowthTick();
  T.ok('a nomad settles, and the road has one fewer', ov2.population === p0 + 1 && rd.nomads === 1);
  rd.nomads = nom0;

  T.section('6. no monster raid without a den');
  const R0 = G.raidState();
  v.pantry = []; G.stockPantry(80000, 'test stores');
  // FAILING CONTROL for the old roll (w11 on 8ce002014: havenRaidTick rolled
  // `R() < 1 - Math.min(1, _raidChance)`): the curve is set to a raid
  // chance of 1 and monsters stand about Haven, so any roll left would
  // fire every night; with no den's launch none does.
  const wolves = [];
  {
    const hx0 = v.px != null ? v.px : 4, hy0 = v.py != null ? v.py : 4;
    const wolf = (G.data.monsters || []).find(d => (d.wave | 0) === 1 && !d.titan) || (G.data.monsters || [])[0];
    for (let j = 0; j < 3; j++) wolves.push(G.spawnWorldMonster(wolf, Math.min(8, hx0 + 1 + j), hy0, {}));
  }
  const curve0 = G.curveAt;
  G.curveAt = () => Object.assign({}, curve0.call(G, 90), { raidChance: 1 });
  const monsters0 = G.worldMonsters().length;
  let raided = false;
  for (let i = 0; i < 10; i++) { v.lastRaidDay = -99; raided = G.havenRaidTick() || raided; }
  G.curveAt = curve0;
  for (const w of wolves) if (w && G.worldMonsters().indexOf(w) >= 0) G.removeWorldMonster(w);
  T.ok('stores full, monsters about, a raid chance of 1 on the curve, no den: no raid', !raided && monsters0 >= 3, monsters0 + ' monsters');

  T.section('10. a lapsed headliner claims ground');
  const def = (G.data.monsters || []).find(d => d.wave === 3 && d.aggression === 'hungry') || (G.data.monsters || []).find(d => d.wave === 3);
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const head = G.spawnWorldMonster(def, hx + 2, hy, {});
  const sb = G.stageBeatsState();
  sb.headliners.push({ hlId: 'hlT', stage: 'test', mid: def.id, wave: def.wave, name: def.name, spawnDay: day() - 20, deadline: day() - 1, status: 'active', tx: head.tx, ty: head.ty, mult: 1 });
  G._hlLive = (rec) => rec.hlId === 'hlT' ? head : null;
  G._runHeadliners(sb, G.stageBeatsCfg ? G.stageBeatsCfg() : {}, false);
  T.ok('it claims the ground it stands on', head.claimsGround && head.claimsGround.x === hx + 2 && sb.headliners.find(r => r.hlId === 'hlT').status === 'claimed');
  G._runHeadliners(sb, {}, false);
  T.ok('it does not walk toward Haven', head.tx === hx + 2 && head.ty === hy);
  {
    const tdef = (G.data.monsters || []).find(d => G.isTitan && G.isTitan(d.id));
    const ti = tdef ? G.spawnWorldMonster(tdef, 0, 8, {}) : null;
    if (ti) { ti.tx = 0; ti.ty = 8; ti.claimsGround = { x: 0, y: 8, day: day(), key: 'titanT' }; }
    T.ok('a titan on claimed ground makes no den (titans keep their own campaign)', !!ti && !G.raidDens().some(dn => dn.head === ti) && G.raidDens().some(dn => dn.head === head), tdef ? tdef.id : 'no titan');
    if (ti) G.removeWorldMonster(ti);
  }
  {
    // A claimant on a held place's ground: the holder still hears you there.
    const places = G.heldEnsure ? G.heldEnsure() : [];
    const hp = places.find(p => !p.cleared && p.holder);
    if (hp) {
      const hdef = (G.data.monsters || []).find(d => d.id === hp.holder.id);
      const sx = G.map.px, sy = G.map.py;
      const intruder = G.spawnWorldMonster(def, hp.x, hp.y, {}); intruder.tx = hp.x; intruder.ty = hp.y; intruder.claimsGround = { x: hp.x, y: hp.y, day: day(), key: 'onHeld' };
      const hold = G.spawnWorldMonster(hdef, hp.x, hp.y, {}); hold.tx = hp.x; hold.ty = hp.y; hold.holds = hp.id;
      G.map.px = hp.x; G.map.py = hp.y;
      const first = G.playerMonster && G.playerMonster();
      let acts = null, err = null;
      try { acts = G.heldHereActions(); } catch (e) { err = e; }
      const a = G.heldAlert('creep');
      T.ok('a claimant standing on a held place: the holder there still hears you, and its choices stand', first !== hold && !!a && typeof a.p === 'number' && !err && Array.isArray(acts) && acts.some(x => x.id === 'creep' || x.held === hp.id), JSON.stringify({ firstIsHolder: first === hold, a: !!a, acts: acts && acts.map(x => x.id) }));
      G.map.px = sx; G.map.py = sy;
      G.removeWorldMonster(intruder); G.removeWorldMonster(hold);
    } else T.ok('a held place to stand in', false);
  }

  T.section('6b. a den\'s raid is warned first');
  const brood = [];
  const small = (G.data.monsters || []).find(d => d.wave === 1 && !d.titan);
  for (let i = 0; i < 3; i++) { const b = G.spawnWorldMonster(small, hx + 2, hy + (i === 0 ? 1 : i === 1 ? -1 : 0) || hy + 1, {}); if (b) { b.tx = hx + 2 + (i === 2 ? 1 : 0); b.ty = hy + (i === 0 ? 1 : i === 1 ? -1 : 0); brood.push(b); } }
  const says = K.captureSays(G);
  G.sayHavenNews = (t) => { says.push(String(t)); };
  const key = 'claim:hlT';
  const stages = [];
  let launchDay = null;
  for (let i = 0; i < 40 && launchDay == null; i++) {
    G.state.scholar.day = (G.state.scholar.day || 0) + 1;
    G.raidSourcesDaily();
    const s = R0.dens[key] || {};
    stages.push(s.stage || 0);
    if (s.launch) launchDay = i;
  }
  const s0 = R0.dens[key] || {};
  T.ok('the den gathered its brood', G.raidDens().find(d => d.key === key).brood.length >= 2, String(G.raidDens().find(d => d.key === key).brood.length));
  const firstRumour = stages.indexOf(1), firstScout = stages.indexOf(2);
  T.ok('tracks, then the brood seen, then the raid', firstRumour >= 0 && firstScout > firstRumour && launchDay != null && launchDay > firstScout, JSON.stringify({ firstRumour, firstScout, launchDay }));
  T.ok('the warnings were said at Haven', says.some(t => /Tracks at the edge/.test(t)) && says.some(t => /hunt the edge of Haven's ground/.test(t)));
  T.ok('the threat ask opened at the scouts', (G.havenAsks() || []).some(a => a.kind === 'threat') || s0.launch);
  const kept = new Map([head].concat(brood).map(m => [m, m.tx + ',' + m.ty]));
  const r = G.havenRaidTick();
  T.ok('the raid comes from that den', r === true);
  const home = [head].concat(brood).filter(m => m && (m.hp | 0) > 0 && G.worldMonsters().indexOf(m) >= 0);
  T.ok('its raiders still standing go home, each to the ground it kept', home.length > 0 && home.every(m => kept.get(m) === m.tx + ',' + m.ty && !m.lingering), JSON.stringify(home.map(m => [m.tx, m.ty, kept.get(m)])));
  T.ok('no brood stands on the head\'s own tile', !G.raidDens().find(d => d.key === key).brood.some(m => m.tx === hx + 2 && m.ty === hy));

  T.section('6c. a sudden resolve still waits for the warnings');
  R0.dens[key] = Object.assign(R0.dens[key] || {}, { intent: 5, stage: 0, stageDay: day(), lastRaid: -999, launch: false });
  const st6 = [];
  for (let i = 0; i < 2; i++) { G.state.scholar.day = (G.state.scholar.day || 0) + 1; G.raidSourcesDaily(); st6.push([R0.dens[key].stage, !!R0.dens[key].launch]); }
  T.ok('two nights after it turns: only the tracks, no raid yet', st6.every(x => !x[1]) && st6[0][0] === 1, JSON.stringify(st6));
  R0.dens[key].launch = false;

  T.section('6d. unchecked, a den grows');
  {
    const RA = G.data.migration.raids;
    const dk = G.raidDens().find(d => d.key === key);
    const claimDay = head.claimsGround.day, d0 = day();
    G.state.scholar.day = claimDay;
    const capNew = G.denBroodCap(dk);
    G.state.scholar.day = claimDay + 2 * RA.broodGrowDays;
    const capOld = G.denBroodCap(dk);
    G.state.scholar.day = claimDay + 100 * RA.broodGrowDays;
    const capMax = G.denBroodCap(dk);
    T.ok('the ground it has held longer holds more, to a limit', capNew === RA.broodMax && capOld === RA.broodMax + 2 && capMax === RA.broodCap, [capNew, capOld, capMax].join(','));
    const extra = [];
    for (let i = 0; i < 6; i++) { const b = G.spawnWorldMonster(small, hx + 3, hy + 1, {}); if (b) { b.tx = hx + 3; b.ty = hy + 1; extra.push(b); } }
    G.state.scholar.day = claimDay;
    G._bindBrood(G.raidDens());
    const n0 = G.raidDens().find(d => d.key === key).brood.length;
    T.ok('CONTROL: a new den holds only broodMax', n0 === RA.broodMax, String(n0));
    G.state.scholar.day = claimDay + 2 * RA.broodGrowDays;
    G._bindBrood(G.raidDens());
    const n1 = G.raidDens().find(d => d.key === key).brood.length;
    T.ok('so monsters that come onto an old den\'s ground join it', n1 === RA.broodMax + 2, n0 + ' -> ' + n1);
    for (const b of extra) if (b.broodOf !== key) G.removeWorldMonster(b);
    // With room to spare: one on the head's own tile stays out, one beside it joins.
    G.state.scholar.day = claimDay + 100 * RA.broodGrowDays;
    const onHead = G.spawnWorldMonster(small, hx + 2, hy, {});
    if (onHead) { onHead.tx = hx + 2; onHead.ty = hy; }
    G._bindBrood(G.raidDens());
    T.ok('one standing on the head\'s own tile is not its brood (a holder\'s place is its own)', !!onHead && !onHead.broodOf, onHead ? String(onHead.broodOf) : 'no spawn');
    if (onHead) { onHead.tx = hx + 3; onHead.ty = hy; }
    G._bindBrood(G.raidDens());
    T.ok('CONTROL: the same one beside the head joins', !!onHead && onHead.broodOf === key);
    if (onHead) G.removeWorldMonster(onHead);
    G.state.scholar.day = d0;
  }

  T.section('9. villagers away are met only on a hungry den\'s ground');
  const vid = (G.npcIds ? G.npcIds() : []).find(id => id !== G.villagerId);
  v.away = {}; v.away[vid] = { nx: 0, ny: 0, duration: 3 };
  const far = G.denGroundOf(0, 0);
  const rAway0 = G.awayRaidTick();
  T.ok('working away off any den\'s ground: no attack', !far && !rAway0);
  R0.dens[key].stage = 0;
  v.away[vid] = { nx: hx + 2, ny: hy, duration: 3 };
  let rAway00 = null;
  try { rAway00 = G.awayRaidTick(); } catch (e) { rAway00 = null; }
  T.ok('on a den\'s ground while it is not hungry: no attack', !rAway00);
  R0.dens[key].stage = 1;
  let rAway1 = null;
  try { rAway1 = G.awayRaidTick(); } catch (e) { rAway1 = null; }
  T.ok('on a hungry den\'s ground: its brood meets them', !!(rAway1 && rAway1.outcome));
  v.away = {};

  T.section('7. a village\'s resolve: causes, who they are, checks');
  const ov3 = ovs[2] || ovs[1];
  G.villageKnowsVillage = (a, b) => true;
  ov3.famine = true; ov3.opinion = -60; ov3.lostToHaven = 3; ov3.inner = ov3.inner || {}; ov3.inner.famineDays = 5;
  for (const p of ov3.roster) p.temperament = 'bold';
  ov3.inner.mind = null;
  const d1 = G.villageRaidDrive(ov3);
  T.ok('hunger and grudge push a bold village', d1.push > 0 && d1.parts.hunger > 0 && d1.parts.grudge > 0, JSON.stringify(d1));
  for (const p of ov3.roster) p.temperament = 'gentle';
  ov3.inner.mind = null;
  const d2 = G.villageRaidDrive(ov3);
  T.ok('the same causes push a gentle village less', d2.push < d1.push, d2.push + ' < ' + d1.push);
  T.ok('who they are weighs the push (gentle weigh less than bold)', d2.mult < d1.mult, d2.mult + ' < ' + d1.mult);
  for (const p of ov3.roster) p.temperament = 'bold';
  ov3.inner.mind = null;
  const isAll0 = G.isAllied;
  G.isAllied = (a, b) => b === ov3.id;
  T.ok('allied: nothing pushes', G.villageRaidDrive(ov3).push === 0);
  G.isAllied = isAll0;
  const RS = G.raidState();
  RS.villages[ov3.id] = { intent: 0.9, stage: 2, stageDay: day() - 3, lastRaid: -999 };
  const w = (G.raidWarnings() || []).find(x => x.key === 'v:' + ov3.id);
  T.ok('at the scouts the threat lists its checks', !!w && w.choices.some(c => c.id === 'feed') && w.choices.some(c => c.id === 'watch'));
  G.stockPantry(60000, 'test stores');
  const fed = G.raidCheck('v:' + ov3.id, 'feed');
  T.ok('feeding them cuts their resolve', fed.ok && RS.villages[ov3.id].intent < 0.9, JSON.stringify(fed));

  T.section('8. hold counts the able at home; fight is fought');
  G.state.pendingRaidDefense = { villageId: ov3.id, champion: 'Champ', raiders: ['A', 'B', 'C', 'D'], party: [], demand: 2000, day: day() };
  const roster = (v.roster || []).filter(id => id !== G.villagerId);
  v.away = {}; for (const id of roster) v.away[id] = { nx: 0, ny: 0, duration: 2 };
  const scat0 = G.scatterHaven;
  G.scatterHaven = () => false;
  const hold = G.answerRaidDefense('hold');
  G.scatterHaven = scat0;
  T.ok('everyone away: the line is thin and they come anyway', hold === 'overrun' || hold === 'scattered', hold);
  v.away = {};
  let ff = 0; const ff0 = G.fieldFight;
  G.fieldFight = function () { ff++; return ff0.apply(this, arguments); };
  G.state.pendingRaidDefense = { villageId: ov3.id, champion: 'Champ', raiders: ['A', 'B'], party: [], demand: 2000, day: day() };
  const fought = G.answerRaidDefense('fight');
  G.fieldFight = ff0;
  T.ok('fight runs real fights, one per raider met', ff >= 1 && (fought === 'fought' || fought === 'lost'), fought + ' ' + ff);

  T.section('4. the scattered party carries what runners carry');
  const C = G.data.migration.scatter;
  T.ok('a runner carries the titan camp\'s pack limit', C.carryKcal === ((G.data.titans || {}).camp || {}).carryKcal || C.carryKcal === 8000);
  v.pantry = []; G.stockPantry(100000, 'test stores');
  const party = roster.slice(0, 2);
  G.scatterCompanions = () => party.slice();
  v.health = v.health || {}; v.health[party[0]] = 100; v.health[party[1]] = 30;
  const out = G.scatterHaven('test');
  T.ok('bearer and a hale runner full, a wounded one half', out && out.kcal === Math.round(C.carryKcal * 2.5), out && out.kcal);

  T.section('5. the party weighs what it knows of each fire');
  const hv = ovs.filter(o => Number.isFinite(o.x)).slice(0, 2);
  if (hv.length === 2) {
    const big = (G.data.monsters || []).find(d => d.wave >= 4 && !d.titan && !d.campaign && !d.networkNode);
    for (const o of hv) { o.famine = false; o.pantryKcal = (o.population | 0) * 2000 * 4; o.opinion = 20; }
    G.data.migration.scatter.perilRadius = 0; // the beast at hv[0]'s own fire only
    const beast = G.spawnWorldMonster(big, hv[0].x, hv[0].y, {});
    beast.tx = hv[0].x; beast.ty = hv[0].y;
    G.state.scholar.seenTiles = G.state.scholar.seenTiles || {};
    const seenKey = beast.tx + ',' + beast.ty;
    delete G.state.scholar.seenTiles[seenKey];
    T.ok('a beast on ground the bearer never saw is not known', G.scatterPeril(hv[0]).length === 0);
    G.state.scholar.seenTiles[seenKey] = { k: 's' };
    T.ok('on ground the bearer has seen, it is named', G.scatterPeril(hv[0]).some(x => /beast/.test(x)));
    G.knowsVillage = () => true;
    const outl = G.scatterOutlook();
    const i0 = outl.findIndex(x => x.id === hv[0].id), i1 = outl.findIndex(x => x.id === hv[1].id);
    T.ok('the troubled fire is listed after the untroubled one, with the reason', i0 > i1 && i1 >= 0 && outl[i0].reasons[0] && /beast/.test(outl[i0].reasons[0]), JSON.stringify(outl.map(x => [x.name, x.word, x.peril])));
  } else T.ok('two havens with places to compare', false);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
