// test-haven-scatter.js — Haven raids are rare, and a raid that breaks Haven
// scatters its people (Steve 2026-12-16: "Haven fights should be rare, but
// yes if there's a monster or human raid, we should give people a chance to
// basically scatter with a couple villagers, get auto added to a party and
// hope they can find a New Haven that will adopt them before they die to
// monsters or starve.").
//
// Proves, on the shared kit (scripts/godpath/lib.js):
//   1. the party is "a couple": two living villagers, most trusting first,
//      never someone away on an errand
//   2. a rout that overwhelms Haven (most at home caught outside) breaks it: the party forms, everyone
//      else lands (home / neighbour / named on the road), the tile is a ruin,
//      the bearer is off it, the camp is home, no raid while scattered
//   3. contrast: everyone sheltered, raiders not outnumbering the able, or
//      one caught outside among many sheltered, Haven holds (no scatter);
//      but when every one caught outside is down, the defenders fell and it
//      breaks (coordinator decision 2026-12-16)
//   4. a haven is asked at its own fire; a haven that thinks well of Haven
//      takes the party in (the party walks in with the bearer); a haven that
//      thinks ill refuses, and asking again tonight is not a second roll
//   4c. adoption goes through people (coordinator decision 2026-12-16): a
//      hungry haven turns away a party that brings nothing it lacks, takes
//      it in with food enough or a skill it lacks; a generous, well-fed
//      haven takes in even strangers; a skill counts when it is as good as
//      their best hands are at the land (the far record's experts); the same haven thinking poorly of
//      Haven, or a close-fisted one, does not promise it; the card says so
//      and the party walks in knowing what it knew (tracks, skills, plants)
//   5. while scattered, the haven card offers the ask instead of the petition
//   6. titans are never drafted as raiders; a raider met at the door and
//      still standing leaves Haven's tile (only lingerers hold it)
//   7. human raids: holding against a force twice the size breaks Haven too
//
// Run: node scripts/godpath/test-haven-scatter.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-haven-scatter');

function knowAll(G) {
  for (const ov of G.state.otherVillages || []) { G.recordVillageLore(G.playerKnowerId(), ov.id, { how: 'visit' }); G.markSeen(ov.x, ov.y, 'visited'); }
}
function freshRun(G) {
  K.newRun(G);
  knowAll(G);
  return G.state.village;
}
function others(G) { return (G.state.village.roster || []).filter(id => id && id !== G.villagerId); }
function monsterDef(G, pred) { return (G.data.monsters || []).find(pred); }
function spawnAt(G, x, y, pred) {
  const md = monsterDef(G, pred);
  const m = G.spawnWorldMonster(md, x, y, {});
  if (m) { m.hp = m.maxHp = Math.max(m.hp || 0, 40); m.mx = 4; m.my = 1; }
  return m;
}

(async () => {
  const G = await K.load({ seed: 61901 });

  T.section('1. a couple run with the bearer');
  let v = freshRun(G);
  const trust = v.trust || {};
  const ranked = others(G).slice().sort((a, b) => (trust[b] || 0) - (trust[a] || 0) || (a < b ? -1 : 1));
  const two = G.scatterCompanions();
  T.ok('two companions (migration.json scatter.companions)', two.length === 2, JSON.stringify(two));
  T.ok('the most trusting first', two[0] === ranked[0] && two[1] === ranked[1], JSON.stringify({ two, ranked: ranked.slice(0, 2) }));
  v.away = { [ranked[0]]: { why: 'errand' } };
  const two2 = G.scatterCompanions();
  T.ok('someone away on an errand is not near', two2.indexOf(ranked[0]) < 0 && two2.length === 2, JSON.stringify(two2));
  T.ok('never the bearer', two2.indexOf(G.villagerId) < 0);
  v.away = {};

  T.section('2. a rout with someone caught unsheltered breaks Haven');
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const before = others(G);
  // Everyone but two is away; the two at home are caught outside.
  v.away = {};
  for (const id of before.slice(2)) v.away[id] = { why: 'errand' };
  const atHome = before.slice(0, 2);
  const weak = d => d && !d.titan && !d.campaign && !d.networkNode && (d.wave || 1) === 1;
  const raiders = [spawnAt(G, hx, hy, weak), spawnAt(G, hx, hy, weak), spawnAt(G, hx, hy, weak)];
  T.ok('three raiders stand in Haven', raiders.every(Boolean) && raiders.every(m => m.tx === hx && m.ty === hy));
  const says = K.captureSays(G);
  const rout = G.havenRout(raiders, hx, hy);
  says.restore();
  const sc = G.scatterState();
  T.ok('the rout broke Haven (scatter record)', !!(rout && rout.scatter && sc), JSON.stringify(rout && { standing: rout.standing, scattered: rout.scattered }));
  T.ok('the party is the two at home', sc && sc.party.length === 2 && sc.party.every(id => atHome.indexOf(id) >= 0), sc && JSON.stringify(sc.party));
  T.ok('the party is the party (party system or followers)', (() => {
    const ps = G.partyState ? G.partyState() : v;
    const p = (ps.party && ps.party.length ? ps.party : ps.followers) || [];
    return sc && p.length === 2 && sc.party.every(id => p.indexOf(id) >= 0);
  })());
  const landed = sc ? sc.home.length + sc.neighbours.length + sc.wanderers.length : -1;
  T.ok('everyone else landed somewhere', landed === before.length - 2, `landed ${landed} of ${before.length - 2}`);
  T.ok('nobody else is still on the roster', others(G).every(id => sc.party.indexOf(id) >= 0), JSON.stringify(others(G)));
  const wn = ((G.state.roads || {}).wanderers || []).map(w => w.name);
  T.ok('road wanderers are named people (not descriptors)', sc.wanderers.length === 0 || (wn.length >= sc.wanderers.length && wn.every(n => n && !/^the person/i.test(n))), JSON.stringify(wn));
  T.ok('Haven tile is a ruin', G.tileAt(hx, hy).type === 'oldhaven');
  T.ok('the bearer fled the ruin', !(G.map.px === hx && G.map.py === hy), `${G.map.px},${G.map.py}`);
  T.ok('scattered: active', G.scatterActive());
  T.ok('the camp is where the bearer stands', sc.camp.x === G.map.px && sc.camp.y === G.map.py);
  T.ok('journeys read the camp as home', G.journeyAtHome && G.journeyAtHome());
  T.ok('said aloud: Haven is lost, who runs with you', says.some(l => /is lost\./.test(l) && /with you/.test(l)), says.slice(-2).join(' | '));
  // no raid on a Haven that is gone, even with a den's raid due
  // (raids come from known dens now, Steve 2026-12-17)
  v.lastRaidDay = -100;
  for (let i = 0; i < 3; i++) spawnAt(G, hx + (i % 2 ? 1 : -1), hy + (i > 1 ? 1 : 0), weak);
  K.raidDen(G, { stage: 2, launch: true });
  T.ok('no raid while scattered', G.havenRaidTick() === false);
  T.ok('no human raid staged while scattered', G._vaStageRaidDefense ? G._vaStageRaidDefense() == null : true);

  T.section('3b. a known fire, no known road');
  {
    // Hide the ground between: only the havens' own tiles and where the
    // party stands are known. A flee home may go blind; so may the search.
    const near = (G.state.otherVillages || []).filter(o => o.population > 0 && !o.extinct)
      .map(o => ({ o, d: Math.abs(o.x - G.map.px) + Math.abs(o.y - G.map.py) })).filter(e => e.d >= 2 && e.d <= 6).sort((a, b) => a.d - b.d)[0];
    T.ok('a haven within a camp-out of the ruin', !!near);
    if (near) {
      const tiles = G.map.tiles, saved = [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) { saved.push(tiles[y][x].revealed); tiles[y][x].revealed = false; }
      const seen0 = G.mapSeen, act0 = G.scatterActive;
      const vill = new Set((G.state.otherVillages || []).map(o => o.x + ',' + o.y));
      G.mapSeen = (x, y) => vill.has(x + ',' + y) || (x === G.map.px && y === G.map.py);
      const visitTo = () => { const k = (G.journeyKinds() || []).find(j => j.id === 'visit'); return ((k && k.plans) || []).filter(p => p.target && p.target.village === near.o.id); };
      const blind = visitTo();
      // every fire in reach is its own choice, even when the ground to two of
      // them reads the same ("Unknown ground", then an epithet)
      const vk = (G.journeyKinds() || []).find(j => j.id === 'visit') || { plans: [] };
      const sealed = o => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => { try { return !!G.travelBlockage(o.x, o.y, o.x + dx, o.y + dy); } catch (e) { return false; } });
      const inReach = (G.state.otherVillages || []).filter(o => o.population > 0 && !o.extinct && !sealed(o) && Math.abs(o.x - G.map.px) + Math.abs(o.y - G.map.py) <= 5);
      const missing = inReach.filter(o => !vk.plans.some(p => p.target && p.target.village === o.id)).map(o => o.name);
      // twins: two fires the same distance off over ground that reads alike
      const ovs = (G.state.otherVillages || []).filter(o => o.population > 0 && !o.extinct).slice(0, 2);
      const spots = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dy]) => ({ x: G.map.px + dx, y: G.map.py + dy }))
        .filter(p => p.y >= 0 && p.y < tiles.length && p.x >= 0 && p.x < tiles[p.y].length && !sealed(p)).slice(0, 2);
      let twins = null;
      if (ovs.length === 2 && spots.length === 2) {
        const keep = ovs.map(o => [o.x, o.y]), ep0 = G.nodeEpithet;
        ovs.forEach((o, j) => { o.x = spots[j].x; o.y = spots[j].y; vill.add(o.x + ',' + o.y); });
        G.nodeEpithet = () => 'somewhere';
        const tk = (G.journeyKinds() || []).find(j => j.id === 'visit') || { plans: [] };
        twins = ovs.map(o => tk.plans.filter(p => p.target && p.target.village === o.id).length);
        G.nodeEpithet = ep0;
        ovs.forEach((o, j) => { o.x = keep[j][0]; o.y = keep[j][1]; });
      }
      G.scatterActive = () => false;
      const housed = visitTo();
      G.scatterActive = act0; G.mapSeen = seen0;
      let i = 0; for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) tiles[y][x].revealed = saved[i++];
      T.ok('scattered: the way to a known fire is offered over unknown ground', blind.length === 1 && blind[0].path.length >= near.d, JSON.stringify(blind.map(p => p.path.length)));
      T.ok('each fire within five tiles is its own choice', inReach.length >= 2 && missing.length === 0, JSON.stringify({ inReach: inReach.map(o => o.name), missing }));
      T.ok('twin fires two tiles off over alike ground: two choices', !!twins && twins[0] === 1 && twins[1] === 1, JSON.stringify(twins));
      T.ok('with a Haven standing, no blind visit (knowledge_only holds)', housed.length === 0, String(housed.length));
    }
  }

  T.section('4. asked at their fire');
  const out = G.scatterOutlook();
  T.ok('the outlook lists the havens the bearer knows', out.length === (G.state.otherVillages || []).filter(o => o.population > 0 && !o.extinct).length, JSON.stringify(out.map(o => [o.name, o.word])));
  T.ok('the outlook never shows a number in its words', out.every(o => !/\d/.test(o.word) && o.reasons.every(r => !/\d/.test(r) || /pairs? of hands/.test(r))), JSON.stringify(out.map(o => o.reasons)));
  const warm = G.state.otherVillages.find(o => o.population > 0);
  T.ok('far away: no ask', G.scatterAsk(warm.id) === null || Math.abs(warm.x - G.map.px) + Math.abs(warm.y - G.map.py) <= 1);
  warm.opinion = 60; warm.trust = 40;
  // Fed, not hungry and not with food to spare: the petition's roll decides.
  warm.famine = false; warm.pantryKcal = Math.max(1, warm.population | 0) * 2000 * 2;
  G.map.px = warm.x; G.map.py = warm.y + (warm.y < 8 ? 1 : -1);
  const card = G.villageCard(warm.id);
  const acts = (card && card.actions) || [];
  T.ok('the card offers the ask', acts.some(a => a.id === 'askin'), JSON.stringify(acts.map(a => a.id)));
  T.ok('the card drops the petition while scattered', !acts.some(a => a.id === 'petition'));
  const party = sc.party.slice();
  // what the party knows walks in with them (betrayal.js carryPersonKnowledge)
  G.gainTrackXP(party[0], 'field', 40, 'test');
  const knew = { field: G.npcXp(party[0]).field, skills: ((G.state.village.npcSkills || {})[party[0]] || []).slice(), plants: G.plantsKnownBy(party[0]).length };
  const carried = Math.round(G.pantryKcalLive(G.state.village)), theirs = Math.round(warm.pantryKcal || 0);
  const ans = G.villageCardAction(warm.id, 'askin', { giftKcal: 0 });
  T.ok('a haven that thinks well of Haven takes the party in', ans === 'adopted', String(ans));
  T.ok('the party walked in with the bearer', party.every(id => (G.state.village.roster || []).indexOf(id) >= 0), JSON.stringify(G.state.village.roster));
  T.ok('the party walked in knowing what they knew (field track, skills, plants)', (() => {
    const nv = G.state.village, x = (nv.npcXp || {})[party[0]] || {};
    const sk = (nv.npcSkills || {})[party[0]] || [];
    return knew.field >= 40 && x.field === knew.field && knew.skills.length > 0 && knew.skills.every(id => sk.indexOf(id) >= 0) && G.plantsKnownBy(party[0]).length >= knew.plants;
  })(), JSON.stringify({ knew, now: (G.state.village.npcXp || {})[party[0]] }));
  T.ok('what the party still carried went into the new stores', carried > 400 && G.pantryKcalLive(G.state.village) >= Math.floor((carried + theirs) / 400) * 400 - 1, JSON.stringify({ carried, theirs, now: G.pantryKcalLive(G.state.village) }));
  T.ok('adopted: no longer scattered; the record stays', !G.scatterActive() && G.scatterState().adoptedId === warm.id);

  T.section('4b. refused');
  v = freshRun(G);
  G.scatterHaven('raid', {});
  const cold = G.state.otherVillages.find(o => o.population > 0);
  for (const o of G.state.otherVillages) { o.opinion = -100; o.trust = 0; }
  G.map.px = cold.x; G.map.py = cold.y + (cold.y < 8 ? 1 : -1);
  const word = (G.scatterOutlook().find(o => o.id === cold.id) || {}).word;
  T.ok('a haven that thinks ill: "will turn you away"', word === 'will turn you away', word);
  T.ok('refused', G.scatterAsk(cold.id) === 'refused');
  T.ok('asking again tonight is not a second roll', G.scatterAsk(cold.id) === 'asked');
  T.ok('the outlook remembers the answer', (G.scatterOutlook().find(o => o.id === cold.id) || {}).word === 'turned you away');
  T.ok('refused, the party camps there', G.scatterState().camp.x === G.map.px && G.scatterState().camp.y === G.map.py);

  T.section('4c. adoption goes through people');
  {
    // A fresh scattering next to the haven `pick`; the party carries
    // `carry` kcal and the pack `pack`; nobody in it is skilled.
    const scatterBy = (carry, pack) => {
      v = freshRun(G);
      G.scatterHaven('raid', {});
      const rv = G.state.village;
      rv.pantry = carry > 0 ? [{ name: 'Stores', kcalEach: 100, units: Math.round(carry / 100), spoilDay: 999, safe: true }] : [];
      rv.npcXp = {};
      G.trackSummary = () => [];
      G.state.scholar.inventory = pack > 0 ? [{ name: 'Dried meat', kcalEach: 100, units: Math.round(pack / 100), cooked: true, safe: true, spoilDay: 999 }] : [];
      const ov = G.state.otherVillages.find(o => o.population > 0);
      G.map.px = ov.x; G.map.py = ov.y + (ov.y < 8 ? 1 : -1);
      return ov;
    };
    const temper = (ov, t) => { ov.roster = Array.from({ length: Math.max(1, ov.population | 0) }, (_, i) => ({ id: ov.id + '_t' + i, name: 'Neighbour ' + i, age: 30, alive: true, temperament: t })); if (ov.inner) delete ov.inner.mind; };
    const keepTrack = G.trackSummary;
    // Half the hungry line (migration.json scatter.hungryDays), and a full
    // store: the four days a neighbour keeps (catchUpSim), over wellFedDays.
    const SC = G.data.migration.scatter;
    const HUNGRY = SC.hungryDays / 2, FULL = 4;
    // Hungry, liked, and the party brings nothing they lack.
    let ov = scatterBy(400, 0);
    ov.opinion = 60; ov.trust = 40; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * HUNGRY; temper(ov, 'steady');
    let o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('hungry, nothing brought, empty pack: "will turn you away", and says why', o.word === 'will turn you away' && /hungry, and you bring nothing they lack/.test(o.reasons.join('|')), JSON.stringify(o));
    T.ok('hungry: the card says so', /hungry/.test((G.villageCard(ov.id) || {}).sub || ''));
    T.ok('hungry, nothing brought: turned away however well they think of Haven', G.scatterAsk(ov.id) === 'refused');
    // The same, with food enough in the pack: the card sizes it.
    ov = scatterBy(400, 20000);
    ov.opinion = 60; ov.trust = 40; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * HUNGRY; temper(ov, 'steady');
    o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('hungry, the pack could feed the party: "only if you bring food"', o.word === 'only if you bring food', JSON.stringify(o));
    const sized = ((G.villageCard(ov.id) || {}).actions || []).find(a => a.id === 'askin' && (a.giftKcal || 0) > 700);
    T.ok('the card offers the food that opens the door', !!sized && /hungry/.test(sized.hint), JSON.stringify(sized));
    T.ok('hungry, food laid down: taken in', G.villageCardAction(ov.id, 'askin', { giftKcal: sized ? sized.giftKcal : 0 }) === 'adopted');
    // Hungry, nothing brought, but a skilled hand in the party.
    ov = scatterBy(400, 0);
    ov.opinion = 60; ov.trust = 40; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * HUNGRY; temper(ov, 'steady');
    const hand = G.state.scatter.party[0];
    G.state.village.npcXp = { [hand]: { craft: 1e6 } };
    o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('hungry, but a skilled maker in the party: not turned away out of hand', o.word !== 'will turn you away' && o.word !== 'only if you bring food' && /careful work they lack/.test(o.reasons.join('|')), JSON.stringify(o));
    // The skill bar is their best hands' level at the land (the far
    // record's experts after the days it lived): a level-2 maker counts at
    // a young haven, not at an old one whose experts are past it.
    {
      const T2 = G.trackThresholds();
      const lvlAt = d => G.villagerTrackLevel(Math.round(G.farRecordKnows('expertField', d)));
      const young = [...Array(90).keys()].find(d => lvlAt(d) === 1), old = [...Array(90).keys()].find(d => lvlAt(d) >= 3);
      const tryAt = lived => {
        const o2 = scatterBy(400, 0);
        o2.opinion = 60; o2.trust = 40; o2.famine = false; o2.pantryKcal = (o2.population | 0) * 2000 * HUNGRY; temper(o2, 'steady');
        o2.day = lived + 1;
        G.state.village.npcXp = { [G.state.scatter.party[0]]: { craft: T2[1] } }; // level 2
        return G.scatterJudge(o2);
      };
      const jy = tryAt(young), jo = tryAt(old);
      T.ok('a level-2 maker is a skill a young haven lacks', young != null && jy.verdict !== 'never' && jy.skill && jy.skill.level === 2, JSON.stringify({ young, verdict: jy.verdict, skill: jy.skill }));
      T.ok('...not one an old haven, whose best hands are past it, lacks', old != null && jo.verdict === 'never' && !jo.skill, JSON.stringify({ old, verdict: jo.verdict, skill: jo.skill }));
    }
    // Well fed and giving, strangers: taken in.
    ov = scatterBy(400, 0);
    ov.opinion = 0; ov.trust = 0; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * FULL; temper(ov, 'warm');
    o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('a generous, well-fed haven: "will take you in", food to spare', o.word === 'will take you in' && /food to spare/.test(((G.villageCard(ov.id) || {}).sub || '')), JSON.stringify(o));
    T.ok('...and it does, strangers or not', G.scatterAsk(ov.id) === 'adopted');
    // CONTROL: the same well-fed haven, close-fisted: no promise.
    ov = scatterBy(400, 0);
    ov.opinion = 0; ov.trust = 0; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * FULL; temper(ov, 'hotheaded');
    o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('CONTROL: well fed but close-fisted: no promise', o.word !== 'will take you in' && G.scatterJudge(ov).verdict !== 'sure' && /keep what they have/.test(G.scatterJudge(ov).reasons.join('|')), JSON.stringify(o));
    // CONTROL: well fed and giving, but they think poorly of Haven.
    ov = scatterBy(400, 0);
    ov.opinion = -30; ov.trust = 0; ov.famine = false; ov.pantryKcal = (ov.population | 0) * 2000 * FULL; temper(ov, 'warm');
    o = G.scatterOutlook().find(x => x.id === ov.id) || {};
    T.ok('CONTROL: well fed and giving, but thinking poorly of Haven: no promise', o.word !== 'will take you in', JSON.stringify(o));
    G.trackSummary = keepTrack;
  }

  T.section('3. contrast: Haven holds');
  v = freshRun(G);
  const all = others(G);
  const keep = G.isSheltered;
  G.isSheltered = () => true;
  const hx2 = v.px != null ? v.px : 4, hy2 = v.py != null ? v.py : 4;
  v.away = {};
  for (const id of all.slice(2)) v.away[id] = { why: 'errand' };
  const r2 = [spawnAt(G, hx2, hy2, weak), spawnAt(G, hx2, hy2, weak), spawnAt(G, hx2, hy2, weak)];
  const held = G.havenRout(r2, hx2, hy2);
  G.isSheltered = keep;
  T.ok('everyone sheltered: the stores are sacked, Haven holds', !!held && !held.scatter && !G.scatterState(), JSON.stringify(held && { scatter: !!held.scatter }));
  T.ok('the tile is still Haven', G.tileAt(hx2, hy2).type === 'haven');
  v.away = {};
  const held2 = G.havenRout(r2, hx2, hy2);
  T.ok('raiders not outnumbering the able at home: no rout', held2 === null && !G.scatterState());
  {
    // One caught outside, the rest of the village sheltered at home. Since
    // 2026-12-17 the sheltered hold the hall (havenRout counts them as able
    // defenders; coordinator's review of the muster), so the raid that routs
    // must outnumber everyone able at home (test updated with the change).
    v = freshRun(G);
    const all3 = others(G);
    const out1 = all3[0];
    const keep3 = G.isSheltered;
    G.isSheltered = (id) => id !== out1;
    const hx4 = v.px != null ? v.px : 4, hy4 = v.py != null ? v.py : 4;
    v.away = {}; v.health = v.health || {}; v.health[out1] = 90;
    const r4 = all3.map(() => spawnAt(G, hx4, hy4, weak)).concat([spawnAt(G, hx4, hy4, weak)]);
    const one = G.havenRout(r4, hx4, hy4);
    T.ok('one caught outside among many sheltered: a rout, but Haven stands', !!one && !one.scatter && !G.scatterState() && G.tileAt(hx4, hy4).type === 'haven', JSON.stringify(one && { standing: one.standing, scattered: one.scattered, home: all3.length }));
    // The same night, but the one caught outside is down: the defenders fell.
    v = freshRun(G);
    const all4 = others(G);
    const out2 = all4[0];
    G.isSheltered = (id) => id !== out2;
    const hx5 = v.px != null ? v.px : 4, hy5 = v.py != null ? v.py : 4;
    v.away = {}; v.health = v.health || {}; v.health[out2] = 30;
    const r5 = all4.map(() => spawnAt(G, hx5, hy5, weak)).concat([spawnAt(G, hx5, hy5, weak)]);
    const fell = G.havenRout(r5, hx5, hy5);
    G.isSheltered = keep3;
    T.ok('every one caught outside is down: the defenders fell, Haven breaks', !!fell && !!fell.scatter && G.scatterActive(), JSON.stringify(fell && { standing: fell.standing, scatter: !!fell.scatter }));
  }

  T.section('5b. no titan piece in the wandering cast');
  {
    // A feast's draw and the wanderers use castMonster: the finale's crew
    // and opening are titan pieces, never a wandering monster.
    const uw = G.unlockedWave, sw = G.spawnWaveTarget, seen = {};
    G.unlockedWave = () => 9;
    for (const w of [5, 6]) { G.spawnWaveTarget = () => w; for (let i = 0; i < 200; i++) { const id = G.castMonster(); seen[id] = (seen[id] || 0) + 1; } }
    G.unlockedWave = uw; G.spawnWaveTarget = sw;
    const pieces = ['finale_crew', 'finale_opening', 'network_tower', 'network_limb', 'network_heart'].filter(id => seen[id]);
    T.ok('400 casts at waves 5 and 6 draw no campaign piece', pieces.length === 0 && Object.keys(seen).length > 1, JSON.stringify(seen));
  }

  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-17, raid-sources): no raid
  // draft of whatever stands nearest. A raid comes from a known den, its
  // head and brood come, and those still standing go back to it; the wild
  // monsters about Haven and the titan are not drafted.
  T.section('6. the raid comes from its den, and nothing else is drafted');
  v = freshRun(G);
  const hx3 = v.px != null ? v.px : 4, hy3 = v.py != null ? v.py : 4;
  G.state.worldMonsters = [];
  const titanDef = monsterDef(G, d => d && G.isTitan && G.isTitan(d.id));
  const titan = titanDef ? G.spawnWorldMonster(titanDef, hx3 + 1, hy3, {}) : null;
  if (titan) titan.titan = titan.titan || true;
  const wild = [spawnAt(G, hx3 - 1, hy3, weak), spawnAt(G, hx3, hy3 + 1, weak), spawnAt(G, hx3, hy3 - 1, weak)];
  // tough enough that the door meets them and they still stand
  for (const m of wild) if (m) { m.hp = m.maxHp = 400; }
  T.ok('a titan stands nearer Haven than the raiders would', !!titan && wild.every(Boolean));
  v.lastRaidDay = -100;
  const tx0 = titan && titan.tx, ty0 = titan && titan.ty;
  const wpos0 = JSON.stringify(wild.map(m => [m.tx, m.ty]));
  const dn6 = K.raidDen(G, { x: Math.min(8, hx3 + 2), y: Math.min(8, hy3 + 1), stage: 2, launch: true, mdef: monsterDef(G, weak), broodDef: monsterDef(G, weak) });
  const denFolk = [dn6.head].concat(dn6.brood);
  for (const m of denFolk) m.hp = m.maxHp = 400; // tough: the door meets them and they still stand
  G.map.px = 0; G.map.py = 0;  // the bearer is away
  const raided = G.havenRaidTick();
  T.ok('the raid came', raided === true);
  T.ok('the titan was not drafted', titan && !titan.raidBorn && titan.tx === tx0 && titan.ty === ty0, titan && JSON.stringify({ raidBorn: titan.raidBorn, tx: titan.tx, ty: titan.ty }));
  T.ok('the three wild monsters were not drafted either', wild.every(m => !m.raidBorn && !m.raidHome) && JSON.stringify(wild.map(m => [m.tx, m.ty])) === wpos0, JSON.stringify(wild.map(m => [m.tx, m.ty, !!m.raidBorn])));
  T.ok('the den\'s own came', denFolk.every(m => m.raidHome && m.raidHome.key === dn6.key));
  const onTile = G.worldMonsters().filter(m => m.tx === hx3 && m.ty === hy3 && (m.hp || 0) > 0);
  T.ok('after the night no raider holds Haven\'s tile', onTile.every(m => m.lingering), JSON.stringify(onTile.map(m => ({ id: m.id, lingering: !!m.lingering }))));
  const met = denFolk.filter(m => (m.hp || 0) > 0 && G.worldMonsters().indexOf(m) >= 0);
  T.ok('the raiders still stand', met.length > 0, JSON.stringify(denFolk.map(m => ({ hp: m.hp }))));
  T.ok('a raider still standing went back to its den', met.every(m => Math.max(Math.abs(m.tx - dn6.head.claimsGround.x), Math.abs(m.ty - dn6.head.claimsGround.y)) <= 1 && !m.lingering), JSON.stringify(met.map(m => [m.tx, m.ty])));
  // the same withdrawal, directly
  const stray = spawnAt(G, hx3, hy3, weak);
  stray.lingering = false;
  const moved = G.raiderWithdraw(stray);
  T.ok('raiderWithdraw steps off Haven onto open ground', moved && !(stray.tx === hx3 && stray.ty === hy3) && !G.isSafeTile(stray.tx, stray.ty));

  T.section('7. a human raid that overruns breaks Haven too');
  v = freshRun(G);
  const vil = G.state.otherVillages.find(o => o.population > 0);
  // A raid party far larger than Haven's people (the staging rolls 2-4;
  // the shape is villageAgency.js state.pendingRaidDefense), and Haven holds.
  const n = others(G).length;
  G.state.pendingRaidDefense = { villageId: vil.id, champion: 'Ash', raiders: Array.from({ length: (n + 1) * 2 }, (_, i) => 'Raider' + i), demand: 2000, day: G.state.scholar.day };
  const hr = G.answerRaidDefense('hold');
  T.ok('holding against a force over twice the size: Haven scatters', hr === 'scattered' && !!G.scatterState() && G.scatterState().cause === 'human', String(hr));
  v = freshRun(G);
  G.state.pendingRaidDefense = { villageId: vil.id, champion: 'Ash', raiders: Array.from({ length: n + 2 }, (_, i) => 'Raider' + i), demand: 2000, day: G.state.scholar.day };
  const hr2 = G.answerRaidDefense('hold');
  T.ok('outnumbered but not two to one: overrun, Haven stands', hr2 === 'overrun' && !G.scatterState(), String(hr2));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
