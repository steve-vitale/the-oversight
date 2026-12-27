'use strict';
// Told, and chose to stay away (w16 2026-12-26). Somebody named in a case hears it
// from a person at Haven, chooses from who they are whether to be there, and only
// "they knew, and went out anyway" weighs with the room (betrayal.js caseWordTick,
// caseStands, caseHolds, caseWentOut, wentOutLean). No rolls.
// Usage: node scripts/godpath/test-case-told.js [seed]
const K = require('./lib'), T = K.reporter('case-told');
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

  T.section('someone tells them');
  { const c = scene({ ties: { [friend]: 40, [second]: 10 } }); G.caseWordTick();
    T.ok('the one at Haven they are closest to', (c.told || {})[named] && c.told[named].by === friend, JSON.stringify(c.told));
    T.ok('and you see it, being there', c.told[named].seen && spoke(/ aside\. They hear that the theft from .* is going to the fire, and that they're named\./), said.join(' | '));
    said.length = 0; G.caseWordTick(); T.ok('once', !said.length); }
  { const c = scene({ out: [named] }); G.caseWordTick(); T.ok('off Haven they can\'t know', !(c.told || {})[named]);
    home(named); G.caseWordTick(); T.ok('until they come home', !!(c.told || {})[named]); }
  { const c = scene({ out: ids.filter(id => id !== named) }); G.caseWordTick(); T.ok('nor with nobody there to say it: you standing there is not telling them', !(c.told || {})[named]); }
  { const c = scene({ here: false }); G.caseWordTick(); T.ok('away yourself, you see nothing and nothing says it', c.told[named] && !c.told[named].seen && !said.length, said.join());
    G.map.px = hx; s.insideHaven = true; send(named); T.ok('and the call says only that you haven\'t seen it', /You haven't seen anyone tell them\./.test(G.mootCallNote(c.id)), G.mootCallNote(c.id)); }

  T.section('they choose, from who they are');
  const stays = o => { const c = scene(o); G.caseWordTick(); return c.told[named].stays; };
  T.ok('bold, they will be there', stays({ temper: 'bold' }));
  T.ok('withdrawn, they carry on, having done nothing', !stays({ temper: 'withdrawn' }));
  T.ok('withdrawn with friends who would stand by them, they will be there', stays({ temper: 'withdrawn', ties: { [friend]: 40, [second]: 40, [target]: 40 } }));
  T.ok('what they did can keep an even-tempered one away', stays({ temper: 'dry' }) && !stays({ temper: 'dry', did: true }));
  T.ok('what the others believe of it does not come into it: they can\'t know', stays({ temper: 'dry', belief: -90 }) && !stays({ temper: 'withdrawn', belief: 90 }));
  { const r = Math.random; let drew = 0; Math.random = () => { drew++; return r(); }; try { stays({ temper: 'dry' }); } finally { Math.random = r; } T.ok('no roll', !drew, String(drew)); }

  T.section('meaning to be there, they take no trip of their own');
  { const go = (o, trip) => { const c = scene(o); G.caseWordTick(); const ob = G.objOf(named); Object.assign(ob, { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: hx + 1, ty: hy, partsLeft: 2, solo: true }, trip); if (o.asked) v.dutyTrip[named] = { day: s.day, left: 0 }; if (o.later) s.day += o.later; const dg = G.objDanger; G.objDanger = () => ({ verdict: 'go' }); try { G.objMaybeDepart(named, { nx: hx, ny: hy }, true, hx, hy); } finally { G.objDanger = dg; } return !!v.away[named]; };
    T.ok('fixture: someone who would sooner not goes out', go({ temper: 'withdrawn' }));
    T.ok('one who will be there stays, at work', !go({ temper: 'bold' }) && G.objOf(named).purpose === 'chore', JSON.stringify(G.objOf(named)));
    T.ok('but goes for water', go({ temper: 'bold' }, { kind: 'WATER', purpose: 'water' }));
    T.ok('and out when you asked it of them', go({ temper: 'bold', asked: true }));
    T.ok('two days past when it should have been called, they stop waiting', go({ temper: 'bold', later: 5 }) && !go({ temper: 'bold', later: 4 })); }

  T.section('they knew, and went out anyway');
  const moot = (o, trip) => { const c = scene(o); G.caseWordTick(); if (o.meant) c.told[named].stays = true; send(named, trip); G.dayPart = 1; let votes = null; const q = G.conductTrial; G.conductTrial = function (x) { votes = this.tallyVotes(x, false).votes; const roll = this.mootRollCall(Object.assign({}, x, { trial: { present: votes.map(w => w.vid), playerVoter: true } })); if (roll) this.say(roll); }; try { G.callMoot(c.id, target); } finally { G.conductTrial = q; } return { c, votes, score: id => votes.find(w => w.vid === id).score }; };
  { const a = moot({ meant: true }), b = moot({}); // the same moot, over someone who meant to be there
    T.ok('it weighs toward guilty with the room', b.c.wentOut.length === 1 && a.votes.every(w => b.score(w.vid) < w.score), JSON.stringify([a.votes, b.votes]));
    T.ok('meaning to be there, and kept away, it never counts', !a.c.wentOut.length);
    T.ok('it is said at the fire, by whoever told them', spoke(/says they told them\. They knew, and went out anyway\./), said.join(' | '));
    const f = moot({ ties: { [friend]: 30 } }), f0 = moot({ meant: true, ties: { [friend]: 30 } });
    T.ok('a friend makes nothing of it', f.score(friend) === f0.score(friend) && f.score(second) < f0.score(second));
    const mk = t => { const real = G.npcTemper; G.npcTemper = id => id === second ? t : real(id); try { return moot({}).score(second) - moot({ meant: true }).score(second); } finally { G.npcTemper = real; } };
    const w = [mk('prickly'), mk('dry'), mk('gentle')]; T.ok('the hard-edged make most of it, the gentle least', w[0] < w[1] && w[1] < w[2] && w[2] < 0, w.join());
    T.ok('nor does it count when they were sent, or fetching water, or left before they heard, or meant to be there', [moot({}, { asked: true }), moot({}, { purpose: 'water' }), moot({}, { sincePart: 0 }), moot({ temper: 'bold' })].every(r => !r.c.wentOut.length)); }
  { const c = scene({ temper: 'withdrawn', out: [named] }); T.ok('nobody told them: being out is not having gone out anyway', !G.caseWentOut(c, named)); }
  { const c = scene({ temper: 'withdrawn' }); G.caseWordTick(); const teller = c.told[named].by; send(named); send(teller); const q = G.conductTrial; G.conductTrial = () => null; try { G.callMoot(c.id, target); } finally { G.conductTrial = q; }
    T.ok('nor with nobody at the fire who can say they knew', !c.wentOut.length, teller); }

  T.section('the words give nothing away');
  { const words = did => { const c = scene({ temper: 'withdrawn', did }); G.caseWordTick(); send(named); const note = G.mootCallNote(c.id); const r = moot({ temper: 'withdrawn', did }); return JSON.stringify([note, said.slice(), r.votes, c.told[named].stays]); };
    const a = words(true), b = words(false); T.ok('someone who did it and someone who didn\'t, both away: the same words and the same votes', a === b, a + '\n' + b);
    T.ok('fixture: and there were words', /They know about this\./.test(a) && /went out anyway/.test(a), a); }

  T.section('older saves');
  { const c = scene({}); delete c.told; send(named); T.ok('a case from before has nobody told: it waits for them, and holds nobody home', !G.callMoot(c.id, target) && !c.trial && !G.caseHolds(named));
    home(named); G.conductTrial = () => 'sat'; T.ok('and once they are home it goes ahead', G.callMoot(c.id, target) === 'sat' && !!c.told[named]); }
  G.npcTemper = temp0; G.pairAffinity = tie0;
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
