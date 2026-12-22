'use strict';
// LOSSES FROM WHO, WHAT IS UNGUARDED AND WHO SAW, NOT DICE (w5 2026-12-17;
// Steve: "ver few things in this should be 'dice3 driven"). Proved through
// the real paths, each with Math.random pinned at 0 and near 1:
//   - first-come loot (lootDaily -> _lootTaker): another haven's search of a
//     spot adds up by the walk and takes it on a known day; of Haven's own,
//     the one whose errand is nearest takes it;
//   - a buried cache (dailyCacheCheck): the one of ours whose errand ends
//     there digs it up if they have a motive, a generous one leaves it, you
//     beside it guard it; another of ours out near it is the witness, and
//     with nobody out there no one saw;
//   - a malicious psycho (psychoViolenceTick): the urge adds up (the old
//     chance a day) to the theft; the watch sees it or nobody does; the
//     threat goes to the weakest, and the attack to the one threatened;
//   - the watch (w5 2026-12-18): who walked the night patrol stands it at
//     dawn (v.nightWatch, onWatchIds) for the theft and the threat; the
//     nightfall line says a watch is posted only if someone will stand it
//     (watchPosted: a patrol at home, or the patrol lead).
// Usage: node scripts/godpath/test-villager-loss-causes.js
const K = require('./lib'), T = K.reporter('villager-loss-causes');

// K.load seeds Math.random as it loads, so the pin goes on after the load.
let PIN = null;
async function fresh() {
  const G = await K.load({ seed: 72103 });
  K.newRun(G);
  if (PIN != null) { const r = PIN; Math.random = () => r; }
  return G;
}
async function both(fn) {
  const out = [];
  for (const r of [0, 0.999999]) {
    const real = Math.random;
    PIN = r;
    try { out.push(await fn()); } finally { PIN = null; Math.random = real; }
  }
  return out;
}
const same = (a) => JSON.stringify(a[0]) === JSON.stringify(a[1]);
const npcs = (G) => (G.state.village.roster || []).filter(id => id !== G.villagerId);
function wild(G, from, minD) {
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.map.tiles[y][x];
    if (t && !/haven|ruin|building|street|plaza/.test(t.type) && Math.abs(x - from.x) + Math.abs(y - from.y) >= minD) return { x, y };
  }
  return null;
}

(async () => {
  try {
    T.section('first come: whose search adds up');
    const loot = await both(async () => {
      const G = await fresh();
      const home = { x: G.state.village.px ?? 4, y: G.state.village.py ?? 4 };
      const spot = Object.assign({ id: 'lm_test' }, wild(G, home, 3));
      const ov = (G.state.otherVillages || [])[0];
      for (const o of G.state.otherVillages) { o.x = 999; o.y = 999; }
      ov.x = spot.x; ov.y = spot.y + 2;
      G.state.village.away = {};
      let day = 0;
      for (let d = 1; d <= 40 && !day; d++) if (G._lootTaker(spot, 0.05)) day = d;
      // Haven's own: two out, the nearer errand takes it.
      for (const o of G.state.otherVillages) { o.x = 999; o.y = 999; }
      const [a, b] = npcs(G);
      G.state.village.away = { [a]: { purpose: 'forage', nx: spot.x + 3, ny: spot.y }, [b]: { purpose: 'forage', nx: spot.x, ny: spot.y } };
      const spot2 = Object.assign({}, spot, { id: 'lm_test2' });
      let ours = null;
      for (let d = 1; d <= 40 && !ours; d++) ours = G._lootTaker(spot2, 0.9);
      G.state.village.away = {};
      G.state.otherVillages = [];
      let nobody = null;
      for (let d = 1; d <= 40 && !nobody; d++) nobody = G._lootTaker(Object.assign({}, spot, { id: 'lm_test3' }), 0.9);
      return { day, rate: 0.05 * Math.max(0.1, 1 - 2 / 8), oursWho: ours && ours.who, b, nobody: !!nobody };
    });
    const expect = Math.ceil(0.5 / loot[0].rate - 1e-9);
    T.ok('a haven 2 tiles off takes the spot on the day its search adds up (day ' + expect + ')', loot[0].day === expect, JSON.stringify(loot[0]));
    T.ok('of Haven\'s own, the one whose errand is at the spot takes it', loot[0].oursWho === loot[0].b, JSON.stringify(loot[0]));
    T.ok('with nobody out and no other haven, nobody takes it', loot[0].nobody === false, JSON.stringify(loot[0]));
    T.ok('the same day and the same taker whatever Math.random returns', same(loot), JSON.stringify(loot));

    T.section('a buried cache: who, what is unguarded, who saw');
    const cache = await both(async () => {
      const G = await fresh();
      const v = G.state.village;
      const home = { x: v.px ?? 4, y: v.py ?? 4 };
      const at = wild(G, home, 2);
      const caches = G.playerCaches();
      const mk = (id) => { caches.length = 0; const c = { id, node: { x: at.x, y: at.y }, desc: id, label: id, items: [{ name: 'wood', material: 'wood', units: 1 }], found: false, day: 0 }; caches.push(c); return c; };
      for (const o of (G.state.otherVillages || [])) { o.x = 999; o.y = 999; }
      G.state.pastVillages = [];
      const [a, b] = npcs(G);
      const per = id => (G.vpOf(id).personality = G.vpOf(id).personality || {});
      for (const id of npcs(G)) { per(id).sharing = 'generous'; v.trust[id] = 50; }
      G.map.px = home.x; G.map.py = home.y;
      v.away = { [a]: { purpose: 'forage', nx: at.x, ny: at.y } };
      let c = mk('gen');
      G.dailyCacheCheck();
      const generousLeaves = !c.found;
      per(a).sharing = 'pragmatic';
      G.dailyCacheCheck();
      const pragmaticLeaves = !c.found;
      per(a).sharing = 'selfish';
      G.map.px = at.x; G.map.py = at.y;
      G.dailyCacheCheck();
      const guarded = !c.found;
      G.map.px = home.x; G.map.py = home.y;
      const doubts0 = (G.state.codex.doubts || []).length;
      G.dailyCacheCheck();
      const robbedBy = c.found ? c.robbedBy : null;
      const unseen = (G.state.codex.doubts || []).length === doubts0;
      c = mk('seen');
      v.away = { [a]: { purpose: 'forage', nx: at.x, ny: at.y }, [b]: { purpose: 'water', nx: at.x + 1, ny: at.y } };
      G.dailyCacheCheck();
      const d = (G.state.codex.doubts || []).find(x => x.theft && x.theft.cacheId === 'seen');
      return { generousLeaves, pragmaticLeaves, guarded, robbedBy, a, unseen, seenBy: d && d.theft.witness, b, onRobber: d && d.vid };
    });
    T.ok('a generous villager whose errand ends at the cache leaves it', cache[0].generousLeaves, JSON.stringify(cache[0]));
    T.ok('a pragmatic one who trusts you (appetite 2) leaves it too: digging takes more motive', cache[0].pragmaticLeaves, JSON.stringify(cache[0]));
    T.ok('you standing at it guard it', cache[0].guarded, JSON.stringify(cache[0]));
    T.ok('a selfish one whose errand ends there digs it up', cache[0].robbedBy === cache[0].a, JSON.stringify(cache[0]));
    T.ok('with nobody else out there, nobody saw (no doubt planted)', cache[0].unseen, JSON.stringify(cache[0]));
    T.ok('one of ours out beside it saw, and the doubt lands on the true robber', cache[0].seenBy === cache[0].b && cache[0].onRobber === cache[0].a, JSON.stringify(cache[0]));
    T.ok('the cache outcomes are the same whatever Math.random returns', same(cache), JSON.stringify(cache));

    T.section('a malicious psycho: the urge, the watch, the weakest');
    const psyRun = async (watch) => {
      const G = await fresh();
      const v = G.state.village;
      const [p, w, x] = npcs(G);
      G.npcDark = (id) => (id === p ? { kind: 'malicious' } : null);
      const crimes = [];
      G.recordCrime = (type, o) => crimes.push({ type, villain: o.villain, victim: o.victim || null, seen: !!o.witnessed });
      G.fieldFight = () => ({ outcome: 'victory' });
      G.playerAtHaven = () => false;
      const lines = [];
      const say0 = G.say;
      G.say = function (m) { if (/pantry/.test(String(m))) lines.push(String(m)); return say0.apply(this, arguments); };
      v.hungryDays = 0; v.corruption = {}; v.assignments = {}; v.sick = {}; v.away = {};
      // Everyone sleeps soundly unless the case says otherwise (nightWakers).
      for (const id of npcs(G)) { const vp = G.vpOf(id); vp.personality = Object.assign({}, vp.personality, { temperament: 'steady' }); }
      v.health = v.health || {}; for (const id of npcs(G)) v.health[id] = 90;
      v.health[x] = 20;
      const s = G.state.scholar;
      s.part = 0;
      let theftDay = 0, threatDay = 0, attackDay = 0;
      for (let d = 1; d <= 100; d++) {
        s.day = d;
        if (d === 45 && watch) v.assignments[w] = { task: 'patrol' };
        G.psychoViolenceTick();
        if (!theftDay && crimes.some(c => c.type === 'theft')) theftDay = d;
        if (!threatDay && crimes.some(c => c.type === 'threat')) threatDay = d;
        if (!attackDay && crimes.some(c => c.type === 'assault')) attackDay = d;
      }
      return { theftDay, threatDay, attackDay, crimes, x, w, line: lines[0] || '', wName: G.displayName(w), pName: G.displayName(p) };
    };
    const psy = await both(() => psyRun(true));
    const blind = await psyRun(false);
    const P = psy[0];
    const theft = P.crimes.find(c => c.type === 'theft'), threat = P.crimes.find(c => c.type === 'threat'), attack = P.crimes.find(c => c.type === 'assault');
    T.ok('the theft comes when the urge adds up (0.02 a day: day 50)', P.theftDay === 50, JSON.stringify(P));
    T.ok('a watch was posted (day 45): the theft was seen', theft && theft.seen === true, JSON.stringify(theft));
    T.ok('the night line names the one on watch and who they saw', P.line.includes(P.wName + ', on watch, saw ' + P.pName), P.line);
    const bt = blind.crimes.find(c => c.type === 'theft');
    T.ok('no watch posted and nobody up: the theft is unseen and the line names nobody', bt && bt.seen === false && /nobody saw who/.test(blind.line) && !blind.line.includes(blind.pName), JSON.stringify({ bt, line: blind.line }));
    // The real order (w6's finding, 2026-12-18): the night part resolves
    // (resolveAssignments) before the dawn that judges the night
    // (advancePart -> endDay -> corruptionTick -> psychoViolenceTick). Who
    // walked the night patrol is kept (v.nightWatch) and is on watch at
    // dawn. The urge is primed to the eve of the theft (day 49), then the
    // clock runs for real from midday of day 49 to dawn of day 50.
    //   night:    a patrol posted (standing) and walked;
    //   lead:     no ask, the patrol lead walks it (taskLeads), the only
    //             trace at dawn is who stood the watch;
    //   none:     no ask and no lead: nobody walked;
    //   away:     posted, but out on a trip of their own all night.
    const nightRun = async (mode) => {
      const G = await fresh();
      const v = G.state.village;
      const [p, w] = npcs(G);
      G.npcDark = (id) => (id === p ? { kind: 'malicious' } : null);
      const crimes = [];
      G.recordCrime = (type, o) => crimes.push({ type, villain: o.villain, seen: !!o.witnessed, day: G.state.scholar.day, part: G.dayPart });
      G.playerAtHaven = () => false;
      G.resolvePatrol = () => {}; // the watch walks; no monster in this case
      v.hungryDays = 0; v.corruption = {}; v.assignments = {}; v.sick = {}; v.away = {}; v.taskLeads = {};
      (v.trust = v.trust || {})[w] = 60; // trusts you enough to take the ask
      for (const id of npcs(G)) { const vp = G.vpOf(id); vp.personality = Object.assign({}, vp.personality, { temperament: 'steady' }); }
      const s = G.state.scholar;
      G.dayPart = 0;
      for (let d = 1; d <= 49; d++) { s.day = d; G.psychoViolenceTick(); }
      const before = crimes.length;
      // From midday of day 49: the dawn check runs once a day, so nothing
      // is judged before dawn of day 50. The watch is set for the night part.
      G.dayPart = 1;
      G.npcNodeTravel = () => {}; // trips of their own are the brain's; the case sets them
      const post = () => { if (mode === 'lead') v.taskLeads.patrol = w; else if (mode !== 'none') v.assignments[w] = { task: 'patrol' }; };
      const awayNow = () => (mode === 'away' ? { [w]: { purpose: 'forage', sinceDay: 49 } } : {});
      let guard = 0;
      while (s.day === 49 && guard++ < 6) { v.hungryDays = 0; v.corruption = {}; v.sick = {}; v.away = awayNow(); if (G.dayPart === 3) post(); G.advancePart(); }
      return { before, theft: crimes.find(c => c.type === 'theft') || null, day: s.day, watch: v.nightWatch || null, w, asg: Object.keys(v.assignments) };
    };
    const night = await nightRun('night');
    T.ok('real clock: no theft before the night of day 49', night.before === 0, JSON.stringify(night));
    T.ok('real clock: the theft is judged at dawn of day 50, after the night part resolved', night.theft && night.theft.day === 50 && night.theft.part === 0, JSON.stringify(night));
    T.ok('real clock: the patrol posted for the night walked it, and saw the theft', night.theft && night.theft.seen === true && night.watch && night.watch.ids.includes(night.w), JSON.stringify(night));
    const lead = await nightRun('lead');
    T.ok('real clock: the patrol lead walked the night with no ask: stood the watch, and saw the theft at dawn', lead.theft && lead.theft.day === 50 && lead.theft.seen === true && lead.watch && lead.watch.ids.includes(lead.w) && !lead.asg.includes(lead.w), JSON.stringify(lead));
    const withdrawn = await nightRun('none');
    T.ok('real clock: nobody walked the night: the theft is unseen', withdrawn.theft && withdrawn.theft.day === 50 && withdrawn.theft.seen === false && withdrawn.watch && withdrawn.watch.ids.length === 0, JSON.stringify(withdrawn));
    const away = await nightRun('away');
    T.ok('real clock: posted but out on a trip of their own all night: did not stand the watch, the theft is unseen', away.theft && away.theft.seen === false && away.watch && !away.watch.ids.includes(away.w), JSON.stringify(away));
    // Who else is up near the stores at night (nightWakers): fire, the sick and their carer, light sleepers.
    const W = await fresh();
    const wv = W.state.village, [wp, wa, wb, wc, wd] = npcs(W);
    wv.away = {}; wv.sick = {}; wv.assignments = {};
    for (const id of npcs(W)) { const vp = W.vpOf(id); vp.personality = Object.assign({}, vp.personality, { temperament: 'steady' }); }
    W.campHealerId = () => wc;
    T.ok('nobody up: no wakers', W.nightWakers(wp).length === 0, JSON.stringify(W.nightWakers(wp)));
    wv.assignments[wa] = { task: 'tend' };
    T.ok('the one tending the fire is up', JSON.stringify(W.nightWakers(wp)) === JSON.stringify([{ id: wa, why: 'fire' }]), JSON.stringify(W.nightWakers(wp)));
    wv.assignments = {}; wv.sick[wb] = { name: 'tick fever', daysLeft: 3, severity: 1 };
    T.ok('the sick and the one doctoring them are up', JSON.stringify(W.nightWakers(wp)) === JSON.stringify([{ id: wb, why: 'sick' }, { id: wc, why: 'carer' }]), JSON.stringify(W.nightWakers(wp)));
    wv.sick = {}; W.vpOf(wd).personality.temperament = 'restless';
    T.ok('a restless sleeper is up', JSON.stringify(W.nightWakers(wp)) === JSON.stringify([{ id: wd, why: 'light' }]), JSON.stringify(W.nightWakers(wp)));
    wv.assignments[wa] = { task: 'patrol' };
    T.ok('a posted watch is the first to see', W.nightWakers(wp)[0].id === wa && W.nightWakers(wp)[0].why === 'watch', JSON.stringify(W.nightWakers(wp)));
    wv.away[wa] = { purpose: 'water' }; wv.away[wd] = { purpose: 'forage' };
    T.ok('those away from home see nothing at the stores', W.nightWakers(wp).length === 0, JSON.stringify(W.nightWakers(wp)));
    T.ok('the threat comes 7 cooldown days and 10 urge days later (day 66)', P.threatDay === 66, JSON.stringify(P));
    T.ok('the threat goes to the weakest', threat && threat.victim === P.x, JSON.stringify(threat));
    T.ok('the attack comes 7 + 20 urge days later (0.05 a day: day 92)', P.attackDay === 92, JSON.stringify(P));
    T.ok('the attack goes to the one they threatened', attack && attack.victim === P.x, JSON.stringify(attack));
    T.ok('the psycho\'s acts are the same whatever Math.random returns', same(psy), JSON.stringify(psy));
    T.section('the watch at dawn and at nightfall: who walked it, who is home');
    // The threat is judged at dawn too (psychoViolenceTick): whoever stood
    // the night's watch is up and sees the psycho corner someone; one
    // posted but away from home sees nothing.
    const threatRun = async (mode) => {
      const G = await fresh();
      const v = G.state.village;
      const [p, w, x] = npcs(G);
      G.npcDark = (id) => (id === p ? { kind: 'malicious' } : null);
      const crimes = [];
      G.recordCrime = (type, o) => crimes.push({ type, victim: o.victim || null, seen: !!o.witnessed, day: G.state.scholar.day });
      G.playerAtHaven = () => false;
      v.hungryDays = 0; v.corruption = {}; v.sick = {}; v.away = {}; v.taskLeads = {};
      v.health = v.health || {}; for (const id of npcs(G)) v.health[id] = 90;
      v.health[x] = 20;
      v._psychoState = { [p]: { stage: 1, lastActDay: -999 } };
      const s = G.state.scholar;
      G.dayPart = 0;
      for (let d = 1; d <= 20 && !crimes.length; d++) {
        s.day = d;
        v.assignments = {}; v.away = {}; v.nightWatch = null;
        if (mode === 'stood') v.nightWatch = { day: d - 1, ids: [w] };
        if (mode === 'away') { v.assignments[w] = { task: 'patrol' }; v.away[w] = { purpose: 'forage', sinceDay: d }; }
        G.psychoViolenceTick();
      }
      return crimes.find(c => c.type === 'threat') || null;
    };
    const tStood = await threatRun('stood'), tNone = await threatRun('none'), tAway = await threatRun('away');
    T.ok('the threat at dawn is seen by whoever stood the night watch', tStood && tStood.seen === true, JSON.stringify(tStood));
    T.ok('no watch stood: the threat at dawn is unseen (you were away)', tNone && tNone.seen === false, JSON.stringify(tNone));
    T.ok('a patrol posted but away from home did not see the threat', tAway && tAway.seen === false, JSON.stringify(tAway));
    // Nightfall: the line says a watch is posted only if someone will stand
    // it (watchPosted): a posted patrol at home, or the patrol lead.
    const POSTED = /Watches are posted|The watch takes the treeline|Someone feeds the fire without being asked|The night shift nods/;
    const NONE = /No watches posted|No watches tonight|The fire burns lower than it should|The treeline is just a sound now/;
    const nightfall = async (mode) => {
      const G = await fresh();
      const v = G.state.village;
      const w = npcs(G)[0];
      v.assignments = {}; v.taskLeads = {}; v.away = {};
      (v.trust = v.trust || {})[w] = 60;
      if (mode === 'posted' || mode === 'away') v.assignments[w] = { task: 'patrol' };
      if (mode === 'lead') v.taskLeads.patrol = w;
      G.dayPart = 2;
      const lines = [];
      const say0 = G.say;
      G.say = function (m) { if (POSTED.test(String(m)) || NONE.test(String(m))) lines.push(String(m)); return say0.apply(this, arguments); };
      // Trips of their own are the brain's (npcNodeTravel); here the case sets them.
      G.npcNodeTravel = function () { v.away = mode === 'away' ? { [w]: { purpose: 'forage', sinceDay: G.state.scholar.day, duration: 9 } } : {}; };
      G.advancePart();
      return { part: G.dayPart, line: lines[0] || '', posted: G.watchPosted() };
    };
    const nfPosted = await nightfall('posted'), nfAway = await nightfall('away'), nfLead = await nightfall('lead'), nfNone = await nightfall('none');
    T.ok('nightfall with a patrol posted at home: the watch is posted', nfPosted.part === 3 && POSTED.test(nfPosted.line), JSON.stringify(nfPosted));
    T.ok('nightfall with the patroller out on a trip: no watch is posted', nfAway.part === 3 && NONE.test(nfAway.line) && nfAway.posted.length === 0, JSON.stringify(nfAway));
    T.ok('nightfall with only the patrol lead: the lead stands the watch', nfLead.part === 3 && POSTED.test(nfLead.line), JSON.stringify(nfLead));
    T.ok('nightfall with no patrol and no lead: no watch', nfNone.part === 3 && NONE.test(nfNone.line), JSON.stringify(nfNone));
  } catch (e) {
    console.error(e);
    T.ok('test ran without throwing', false, String(e && e.stack || e));
  }
  T.done();
})();
