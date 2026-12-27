'use strict';
// You, named in a case while you were out (w16 2026-12-26). You know nothing of it
// until somebody at Haven says so; told and out all the same, Haven sits without you;
// and how it went reaches you as you come home, or at the gate (betrayal.js
// casePlayerHears, mootWithoutYou, caseHome, playerJudged).
// Usage: node scripts/godpath/test-player-accused-away.js [seed]
const K = require('./lib'), T = K.reporter('player-accused-away');
(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4, bs = G.betrayalState();
  const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a village of at least six', ids.length >= 6, String(ids.length));
  if (ids.length < 6) return T.done();
  const [accuser, target, friend] = ids, said = [];
  { const real = G.say; G.say = function (t) { said.push(String(t)); return real.apply(this, arguments); }; }
  const spoke = re => said.some(x => re.test(x));
  // PREPARED: how everyone gets on, so that only what is named here differs.
  let tie = {}; G.npcTemper = () => 'dry'; G.pairAffinity = (a, b) => (a === b ? 50 : tie[[a, b].sort().join()] || 0);
  const out = () => { G.map.px = hx + 3; G.map.py = hy; s.insideHaven = null; G.location = 'field'; };
  const back = () => { G.map.px = hx; G.map.py = hy; };
  const empty = () => { for (const id of ids) v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 9 }; };
  const scene = (o) => {
    o = Object.assign({ here: false, belief: 0 }, o);
    v.away = {}; v.assignments = {}; v.sick = {}; v.health = v.health || {}; bs.unheard = []; bs.grievances = []; bs.trauma = []; bs.plots = []; bs.cases = []; bs.feuds = [];
    for (const id of ids) { G.npcSetNode(id, hx, hy); v.health[id] = 100; }
    const j = G.justiceState(); Object.assign(j, { stage: 0, crimes: [], exiled: false, exileDay: null, mootDemanded: false, amendsCredit: 0 });
    Object.assign(s, { exiled: false, exileHow: null, kcal: 20000, day: 20, dayTicks: 10, lastHavenDay: 20, caseDossierOffer: null }); G.over = null; G.tbfight = null; G.dayPart = 1;
    tie = { [[friend, me].sort().join()]: 40 }; if (o.here) back(); else out(); said.length = 0;
    const c = G.openPlayerCase(accuser, 'theft', [], false); c.target = target; c.mootIn = 2;
    for (const id of Object.keys(c.belief)) c.belief[id] = o.belief;
    return c;
  };
  const talks = c => { const real = G.convoGet; G.convoGet = () => ({ vid: friend, thread: 'chat' }); try { return G.betrayalChoices(friend).filter(x => String(x.id).endsWith(c.id)).length; } finally { G.convoGet = real; } };
  const daily = () => { const k = G.considerPlayerAccusation; G.considerPlayerAccusation = () => {}; try { G.playerCaseTick(); } finally { G.considerPlayerAccusation = k; } };

  T.section('you hear it from somebody, not from the air');
  { const c = scene({ here: true });
    T.ok('control: at the fire you see them stand up', c.knownToPlayer && c.told[me].by === accuser && spoke(/moot — .*Use them\./) && !!G.playerAccusedCase() && talks(c) > 0, said.join(' | '));
    T.ok('and you know they won\'t wait', spoke(/they'll sit without you\./)); }
  { const c = scene({});
    T.ok('out, nothing says it, and no case file', !said.length && !c.knownToPlayer && !c.told && !G.playerAccusedCase() && !s.caseDossierOffer, said.join(' | '));
    T.ok('nor do the talks offer what you couldn\'t know', !talks(c));
    G.caseWordTick(); T.ok('still out as the day goes on, still nothing', !said.length && !c.told);
    s.day = 25; daily(); T.ok('and it waits: nobody is tried who couldn\'t have known', c.status === 'open' && !c.trial && !said.length, c.status);
    s.day = 21; back(); empty(); G.caseHome(); T.ok('home to an empty Haven, nobody says it', !c.told);
    v.away = {}; said.length = 0; G.returnToVillage();
    T.ok('home, the one you are closest to does', c.told && c.told[me].by === friend && spoke(/comes to meet you\. ".* stood up at the fire while you were out, and it was you they named\. Theft/), said.join(' | '));
    T.ok('with the days left, and that they won\'t wait', spoke(/The moot is in 1 day\. If you're out when it's called, they'll sit without you\./) && G.playerAccusedCase() === c);
    said.length = 0; G.caseHome(); G.caseWordTick(); T.ok('once', !said.length, said.join(' | ')); }

  T.section('told, and out all the same');
  const absent = o => { const c = scene(Object.assign({ here: true }, o)); out(); s.day = 22; said.length = 0; const at = [s.dayTicks, s.kcal]; daily(); c.cost = [s.dayTicks - at[0], s.kcal - at[1]]; return c; };
  { const c = absent({ belief: 90 });
    T.ok('Haven sits without you', c.status === 'acquitted' && c.mootAbsent, c.status);
    T.ok('nothing of it reaches you, and none of your day goes into it', !said.length && !c.cost[0] && !c.cost[1], said.join(' | ') + c.cost);
    T.ok('what happens next can still be said', (G.say('x'), said.pop() === 'x'));
    back(); G.returnToVillage();
    T.ok('home, somebody tells you how it went, and the count', spoke(/finds you and tells you\. The moot sat without you\. \d+ for guilty, \d+ against\. It went not guilty\./), said.join(' | '));
    T.ok('and that they were told you knew', spoke(/They were told you knew, and that you went out anyway\./) && !bs.unheard.length); }
  { const c = absent({ belief: 90 }), a = c.trial.votes; const c0 = scene({ here: true, belief: 90 }); out(); c0.mootAbsent = true; c0.mootHere = ids.slice(); c0.wentOut = []; const b = G.tallyVotes(c0, false).votes;
    T.ok('it weighs with the room as it would for anyone', a.every(w => w.score === b.find(x => x.vid === w.vid).score - 12 || w.vid === friend) && a.find(w => w.vid === friend).score === b.find(x => x.vid === friend).score, JSON.stringify([a, b])); }
  { const c = scene({ here: true, belief: 90 }); c.told[me].by = target; out(); v.away[target] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: 20, sincePart: 0, duration: 9 }; s.day = 22; daily();
    T.ok('unless whoever told you isn\'t there to say so', c.status === 'acquitted' && !c.wentOut.length); }
  { const c = scene({ here: true }); s.day = 22; said.length = 0; daily(); T.ok('control: home, you are at it, and hear all of it', !c.mootAbsent && spoke(/gathered enough voices/) && spoke(/for guilty\./), said.join(' | ')); }

  T.section('sent away');
  { const c = absent({ belief: -90 });
    T.ok('out there you are not sent anywhere yet', c.resolution === 'exile' && !s.exiled && !said.length, [c.resolution, s.exiled, said.join()].join());
    T.ok('and nobody opens another case on you meanwhile', G.playerCaseOpen() && (G.considerPlayerAccusation(), bs.cases.length === 1));
    back(); const bowls = s.lastHavenDay; G.returnToVillage();
    T.ok('home, you are stopped at the gate and told', s.exiled && s.exileHow === 'moot' && spoke(/standing at the gate, and they don't move aside\. The moot sat without you\. \d+ for guilty/), said.join(' | '));
    T.ok('and never come in', !spoke(/You walk back into Haven|You walk the old paths/) && s.lastHavenDay === bowls && !bs.unheard.length); }
  T.section('a price');
  { const c = scene({ here: true }); out(); c.mootAbsent = true; c.mootHere = ids.slice(); s.kcal = 20000; s.inventory = [{ name: 'Trail mix', kcalEach: 250, units: 20, spoilDay: 50, safe: true, edible: true, kg: 0.05 }]; const pack = () => s.inventory.reduce((n, i) => n + (i.kcalEach || 0) * i.units, 0); said.length = 0; const k = G.say; G.say = () => {}; try { G.resolveCase(c.id, 'weregild'); } finally { G.say = k; }
    T.ok('is not taken from you out there', s.kcal === 20000 && pack() === 5000 && bs.unheard.length === 1);
    back(); G.caseHome(); G.caseHome(); T.ok('but once, when you hear it, out of your pack and not your belly', s.kcal === 20000 && pack() === 2000 && G.justiceState().amendsCredit >= 30 && spoke(/there is a price\. You pay it/), [s.kcal, pack(), G.justiceState().amendsCredit].join() + said.join()); }
  T.done();
})().catch(e => { console.error(e.stack); process.exit(1); });
