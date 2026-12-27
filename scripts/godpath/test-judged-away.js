'use strict';
// Judged while they were out (w16 2026-12-25). Whoever is not at Haven when the
// verdict falls does not know it: nothing it does to them, or makes them feel,
// happens before they hear. Sent away, they find their things at the gate and
// never come in. Otherwise the person at Haven they are closest to tells them,
// and only then do they hold it against whoever called it (betrayal.js
// mootWordWait, mootGate, mootWordTick). No rolls.
// Usage: node scripts/godpath/test-judged-away.js [seed]
const K = require('./lib'), T = K.reporter('judged-away');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a village of at least six', ids.length >= 6, String(ids.length));
  if (ids.length < 6) return T.done();
  const accused = ids[0], target = ids[1], friend = ids[2], second = ids[3];
  const said = []; { const real = G.say; G.say = function (t) { said.push(String(t)); return real.apply(this, arguments); }; }
  const spoke = re => said.some(x => re.test(x));
  const bs = G.betrayalState();
  const send = id => { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', role: 'gather', sinceDay: s.day, sincePart: G.dayPart, duration: 2 }; G.npcSetNode(id, hx + 1, hy); };
  const home = id => { delete v.away[id]; G.npcSetNode(id, hx, hy); };
  const held = (by, against, kind) => (bs.grievances || []).filter(g => g.by === by && g.against === against && g.kind === kind).length;
  let n = 0;
  // everyone home, the accused out; the vote is settled by what they believe
  const scene = (o) => {
    larder();
    o = Object.assign({ belief: -60, charge: 'theft', out: [accused], accused: [accused], by: me, vote: true }, o);
    for (const k of ['health', 'trust']) v[k] = v[k] || {};
    v.away = {}; v.assignments = {}; v.engaged = {}; bs.unheard = []; bs.grievances = [];
    for (const id of ids) if (v.roster.includes(id)) { G.npcSetNode(id, hx, hy); v.health[id] = 100; v.trust[id] = 50; Object.assign(G.objOf(id), { kind: 'REST', purpose: null, state: 'idle', targetVid: null, companion: null }); }
    G.map.px = hx; G.map.py = hy; s.insideHaven = true; s.exiled = false; s.kcal = 2000; s.day = 5; G.over = null; G.tbfight = null;
    G.dayPart = 1; s.dayTicks = 128 + 5; s.actionClock = 0;
    for (const id of o.out) send(id);
    const belief = {}; for (const id of ids) belief[id] = o.belief;
    const c = { id: 'ja' + (++n), day: s.day, status: 'open', charge: o.charge, accuser: target, target, accused: o.accused, belief, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' };
    // PREPARED: told, and they meant to be there. Nobody is judged who hasn't heard (test-moot-waits-told.js).
    c.told = {}; for (const id of o.accused) c.told[id] = { at: 0, by: target, seen: true, stays: true };
    bs.cases = [c]; said.length = 0;
    const realTally = G.tallyVotes;
    G.tallyVotes = function () { const t = realTally.apply(this, arguments); t.guilty = o.vote ? t.present.length : 0; return t; };
    G.callMoot(c.id, o.by);
    if (c.trial && c.trial.awaitingPlayerVote) G.castPlayerVote(c.id, o.vote);
    G.tallyVotes = realTally;
    return c;
  };
  const state = () => JSON.stringify([v.trust[accused], held(accused, me, 'voted_guilty'), held(accused, me, 'judged_unheard'), v.roster.includes(accused)]);

  T.section('priced while out');
  // what reached the pantry as the price; both have more than the price put by
  let pantry = 0; { const real = G.weregildPaid; G.weregildPaid = function () { const p = real.apply(this, arguments); pantry += p.paid; return p; }; }
  const larder = () => { v.ownStores = {}; for (const id of [accused, second]) v.ownStores[id] = [{ name: 'Dried greens', kcalEach: 100, units: 50, spoilDay: 40, foodKind: 'plant', foodState: 'preserved', safe: true, edible: true, kg: 0.03, keptBy: id }]; };
  const sentence = path => { const real = G.sentenceCase; G.sentenceCase = c => G.resolveCase(c.id, path); return () => { G.sentenceCase = real; }; };
  { const undo = sentence('weregild'); const c = scene(); undo();
    T.ok('fixture: it binds, with a price', c.status === 'resolved' && c.resolution === 'weregild', [c.status, c.resolution].join());
    T.ok('nothing has happened to them yet', state() === '[50,0,0,true]' && pantry === 0, state() + pantry);
    T.ok('it says it waits for them, and that they will hear of your vote', spoke(/isn't here to be told\. It waits for them\./) && spoke(/will hear of it when they get home/) && !spoke(/The accused hear exactly who said it/), said.join(' | '));
    G.mootWordTick(); T.ok('still out, they still do not know', state() === '[50,0,0,true]' && bs.unheard.length === 1, state());
    const keep = G.pairAffinity; G.pairAffinity = function (a, b) { return b === accused ? (a === friend ? 90 : 0) : keep.apply(this, arguments); };
    home(accused); said.length = 0; G.mootWordTick(); G.pairAffinity = keep;
    T.ok('home, they are told by whoever they are closest to', spoke(new RegExp('^' + G.capFirst(G.disp(friend)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' finds ')), said.join(' | '));
    T.ok('then it lands: the price, the trust, your vote, and that you called it without them', state() === '[30,1,1,true]' && pantry === 3000, state() + pantry);
    T.ok('and it says so', spoke(/The moot sat without them\. It went guilty, and there is a price\..* They hear how you voted, too\. They look across at you\./), said.join(' | '));
    G.mootWordTick(); T.ok('once', state() === '[30,1,1,true]' && pantry === 3000 && !bs.unheard.length, state()); }

  T.section('nobody there to tell them');
  { const undo = sentence('weregild'); scene(); undo(); home(accused);
    for (const id of ids) if (id !== accused) send(id);
    G.mootWordTick(); T.ok('they have not heard', state() === '[50,0,0,true]' && bs.unheard.length === 1, state());
    home(second); G.mootWordTick(); T.ok('until someone gets home', bs.unheard.length === 0 && held(accused, me, 'judged_unheard') === 1, state()); }

  T.section('called by a villager, cleared, or too few');
  { const undo = sentence('cold_war'); scene({ by: target }); undo(); home(accused); said.length = 0; G.mootWordTick();
    T.ok('they hold it against the one who called it, not you', held(accused, target, 'judged_unheard') === 1 && held(accused, me, 'judged_unheard') === 0, JSON.stringify(bs.grievances));
    T.ok('and the trust goes then', v.trust[accused] === 25, String(v.trust[accused])); }
  { const c = scene({ vote: false }); T.ok('fixture: cleared', c.status === 'acquitted', c.status);
    T.ok('no thanks before they know', v.trust[accused] === 50, String(v.trust[accused]));
    home(accused); said.length = 0; G.mootWordTick();
    T.ok('cleared, they are told so, and thank you for the vote', spoke(/It went not guilty\./) && v.trust[accused] > 50, said.join(' | '));
    T.ok('and mind less, but still mind, that you did not wait', bs.grievances.some(g => g.by === accused && g.kind === 'judged_unheard' && g.severity < 14), JSON.stringify(bs.grievances)); }
  { const c = scene({ out: ids.slice(0, 1).concat(ids.slice(2)) }); T.ok('fixture: too few to bind', c.status === 'advisory', c.status);
    home(accused); said.length = 0; G.mootWordTick(); T.ok('too few to settle anything is what they are told', spoke(/There were too few to settle anything\./), said.join(' | ')); }

  T.section('home when it falls');
  { const undo = sentence('weregild'); pantry = 0; const c = scene({ out: [] }); undo();
    T.ok('control: it lands at once, as before, and nobody is waiting to hear', v.trust[accused] === 30 && held(accused, me, 'voted_guilty') === 1 && !held(accused, me, 'judged_unheard') && pantry === 3000 && !bs.unheard.length, state() + pantry);
    T.ok('and they hear who said it', spoke(/The accused hear exactly who said it/)); }
  { const undo = sentence('weregild'); pantry = 0; scene({ accused: [accused, second] }); undo();
    T.ok('two accused, one out: only the one who is there pays now, and one price is paid', v.trust[second] === 30 && v.trust[accused] === 50 && pantry === 3000, JSON.stringify([v.trust[second], v.trust[accused], pantry]));
    home(accused); G.mootWordTick(); T.ok('the other hears later, and it is not paid twice', v.trust[accused] === 30 && pantry === 3000, JSON.stringify([v.trust[accused], pantry])); }

  T.section('dead or gone before they hear');
  { const undo = sentence('weregild'); scene({ accused: [second], out: [second] }); undo();
    const r = v.roster; v.roster = r.filter(id => id !== second); G.mootWordTick(); v.roster = r;
    T.ok('they never do, and nothing is left waiting', !bs.unheard.length && !bs.grievances.some(g => g.by === second), JSON.stringify(bs.unheard)); }

  T.section('sent away while out');
  { const real = G.conductTrial; let brought = 0; const stock = G.stockPantry; G.stockPantry = function (k, why) { brought += k; return stock.apply(this, arguments); };
    const undo = sentence('exile'); const c = scene({ charge: 'murder' }); undo();
    T.ok('fixture: sent away', c.resolution === 'exile', c.resolution);
    T.ok('they are not gone yet: nobody has told them', v.roster.includes(accused) && !(v.exiles || []).some(e => e.vid === accused));
    T.ok('nobody watches them walk; their things go to the gate', spoke(/isn't here to be told\. Somebody ties up what's theirs and sets it down at the gate\./) && !spoke(/watches them walk/), said.join(' | '));
    v.away[accused].sinceDay = s.day - 1; brought = 0; said.length = 0; G.npcNodeTravel();
    T.ok('coming home they stop at the gate, and are gone', !v.roster.includes(accused) && v.exiles.some(e => e.vid === accused && e.how === 'exiled') && spoke(/comes home and stops at the gate/), said.join(' | '));
    T.ok('what they carried goes with them', brought === 0 && !spoke(new RegExp('returns from')), String(brought));
    T.ok('and nothing is left waiting', !bs.unheard.length && !v.away[accused]);
    G.stockPantry = stock; G.conductTrial = real; }
  { // saved and loaded in between, it still waits
    const undo = sentence('exile'); const c = scene({ accused: [second], out: [second] }); undo();
    T.ok('what waits is plain saved state', JSON.stringify(JSON.parse(JSON.stringify(v)).betrayal.unheard) === JSON.stringify(bs.unheard) && bs.unheard[0].vid === second && bs.unheard[0].path === 'exile', JSON.stringify(bs.unheard));
    said.length = 0; G.map.px = hx + 3; s.insideHaven = false; home(second); G.mootWordTick();
    T.ok('away from Haven yourself, you do not see it', !v.roster.includes(second) && !spoke(/stops at the gate/), said.join(' | ')); }
  T.section('no rolls');
  { const real = Math.random; let draws = 0; bs.unheard = [{ vid: friend, caseId: 'x', path: 'cold_war', caller: me, sat: false }]; home(friend); G.map.px = hx; s.insideHaven = true;
    Math.random = () => { draws++; return real(); }; G.mootWordTick(); Math.random = real;
    T.ok('hearing it draws nothing', draws === 0 && !bs.unheard.length, String(draws)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
