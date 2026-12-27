'use strict';
// A moot waits until whoever it is about has been told (w16 2026-12-27, the lead's
// call: the same for a villager as for you). betrayal.js caseUntold, caseHeard,
// callMoot, npcMootTick, mootCallNote. No rolls.
// Usage: node scripts/godpath/test-moot-waits-told.js [seed]
const K = require('./lib'), T = K.reporter('moot-waits-told');
(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4, bs = G.betrayalState();
  const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a village of at least six', ids.length >= 6, String(ids.length));
  if (ids.length < 6) return T.done();
  const [named, target, friend, second] = ids, said = [];
  { const real = G.say; G.say = function (t) { said.push(String(t)); return real.apply(this, arguments); }; }
  const send = (id, o) => { v.away[id] = Object.assign({ nx: hx + 1, ny: hy, purpose: 'forage', role: 'gather', sinceDay: s.day, sincePart: G.dayPart, duration: 2 }, o); G.npcSetNode(id, hx + 1, hy); };
  const home = id => { delete v.away[id]; G.npcSetNode(id, hx, hy); };
  // PREPARED: everyone's temper and how they get on, so that only what is named here differs.
  let temper = {}, tie = {}; const temp0 = G.npcTemper, tie0 = G.pairAffinity;
  G.npcTemper = id => temper[id] || 'dry'; G.pairAffinity = (a, b) => (a === b ? 50 : tie[[a, b].sort().join()] || 0);
  let n = 0;
  const scene = (o) => {
    o = Object.assign({ out: [], here: true, did: false, temper: 'withdrawn', ties: {}, belief: 5 }, o);
    v.away = {}; v.assignments = {}; v.engaged = {}; v.dutyTrip = {}; v.sick = {}; bs.unheard = []; bs.grievances = []; bs.trauma = []; v.health = v.health || {};
    for (const id of ids) { G.npcSetNode(id, hx, hy); v.health[id] = 100; Object.assign(G.objOf(id), { kind: 'REST', purpose: null, state: 'idle', targetVid: null, companion: null }); }
    G.map.px = o.here ? hx : hx + 3; G.map.py = hy; s.insideHaven = !!o.here; s.exiled = false; s.kcal = 2000; s.day = 20; G.over = null; G.tbfight = null; G.dayPart = 1; s.dayTicks = 133;
    temper = { [named]: o.temper }; tie = {}; for (const [id, x] of Object.entries(o.ties)) tie[[id, named].sort().join()] = x;
    const belief = {}; for (const id of ids) belief[id] = o.belief;
    bs.plots = [{ id: 'p' + (++n), leader: o.did ? named : second, accomplices: [], target, sprung: true, resolved: true }];
    const c = { id: 'ct' + n, plotId: 'p' + n, day: s.day, status: 'open', charge: 'theft', target, accused: [named], belief, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' };
    bs.cases = [c]; said.length = 0; for (const id of o.out) send(id);
    return c;
  };
  const spoke = re => said.some(x => re.test(x));

  let sat = 0; G.conductTrial = () => { sat++; };
  // PREPARED: the day it is due to be called, and you at Haven.
  const due = o => { const c = scene(o); c.mootIn = 3; s.day += 3; sat = 0; G._sat0 = s.dayTicks; return c; };
  const ticks = () => s.dayTicks - G._sat0;

  T.section('a villager calls it');
  { const c = due({ out: [named] }); G.npcMootTick();
    T.ok('out since before it was raised, they are not judged', !sat && !c.trial && c.status === 'open' && !ticks());
    T.ok('and nothing says a moot is called', !said.length && !Object.keys(bs.mootConveneCounts || {}).length, said.join(' | '));
    s.day += 4; G.npcMootTick(); T.ok('however late it gets', !sat);
    home(named); G.caseWordTick(); send(named); said.length = 0; G.npcMootTick();
    T.ok('told, and out again, they are', sat === 1 && spoke(/calls the moot/), said.join(' | ')); }
  { bs.mootConveneCounts = {}; const c = due({}); G.npcMootTick(); T.ok('home, they are told and it goes ahead', sat === 1 && !!c.told[named]); }
  { const c = due({ out: [named, friend] }); c.accused.push(friend); home(friend); G.npcMootTick(); T.ok('two named, and it waits for the one who hasn\'t heard', !sat && !!c.told[friend] && !c.told[named]); }
  { due({ out: [named] }); const at = v.roster.indexOf(named); v.roster.splice(at, 1); T.ok('somebody no longer of Haven holds nothing up', !G.caseUntold(bs.cases[0]).length); v.roster.splice(at, 0, named); }

  T.section('you call it');
  const settle = (c, who) => { said.length = 0; const r = G.betrayalTurn(who, 'betrayal:moot:' + c.id) || {}; return [...said, r.line].join(' | '); };
  { const c = due({ out: [named] }), words = settle(c, friend);
    T.ok('the same: they are not judged, and it costs you no time', !sat && !c.trial && !ticks(), words);
    T.ok('and whoever you say it to says why', /been told\. Nobody's going to sit on someone who doesn't know they're named\./.test(words) && !/moot is called|You call a moot/.test(words), words);
    T.ok('the choice said so first', /You haven't seen anyone tell them\..*Until somebody has, the moot waits\. If they know, they're judged without being there\./.test(G.mootCallNote(c.id)), G.mootCallNote(c.id));
    home(named); G.caseWordTick(); send(named); T.ok('told in front of you, the choice says it can go ahead', /They know about this\. Call it now and they're judged without being there\./.test(G.mootCallNote(c.id)), G.mootCallNote(c.id));
    settle(c, friend); T.ok('and it does', sat === 1); }
  { const c = due({ out: [named] }); c.status = 'dormant'; settle(c, friend); T.ok('one you had let lie is before the fire again, and they hear when they are home', c.status === 'open' && !sat && (home(named), G.caseWordTick(), !!c.told[named])); }
  { const c = due({}); c.status = 'dormant'; settle(c, friend); T.ok('and if they are home it sits', sat === 1); }
  { const c = due({ out: ids, here: false }), words = settle(c, friend); T.ok('off Haven nobody with you knows', !sat && /We don't even know they've heard\. Let's get home first\./.test(words), words);
    const w2 = settle(c, named); T.ok('but say it to their face and they have heard it, from you', c.told[named].by === me && w2.length > 5 && !/even know/.test(w2), w2); }

  T.section('what holds it up gives nothing away');
  { const words = did => { const c = due({ out: [named], did }); const note = G.mootCallNote(c.id); return JSON.stringify([note, settle(c, friend), sat]); };
    const a = words(true), b = words(false); T.ok('the same words whether they did it or not', a === b && a.length > 60, a + '\n' + b); }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
