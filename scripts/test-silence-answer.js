'use strict';
// SILENCE IS AN ANSWER (w12 2026-12-26, agent decision). An ask that was
// free to ignore but costly to refuse made never answering the best play.
// Now, through the real day tick:
//   - the System's favour, a link's demand, defence call, trade call and
//     covenant challenge, and a counter-offer wait fireWaitDays from the
//     evening the player could first have seen them at Haven (heard); a
//     card that opens while the player is away does not start its wait;
//   - then silence is the refusal, at exactly what refusing costs (proved
//     against an explicit refusal set up the same way);
//   - one silence line, only if the player is at Haven;
//   - a petition after a moot waits the same days from the moot, then
//     walks as before one, at that cost;
//   - an older save's card closes quietly, with no cost and no line;
//   - every card says the wait, from the rule's own number.
// Usage: node scripts/test-silence-answer.js
const K = require('./godpath/lib'), T = K.reporter('silence-answer');

(async () => {
  const G = await K.load({ seed: 72611 });
  K.newRun(G);
  const ovs = G.state.otherVillages;
  G._formPeerLink(ovs[0].id, { kind: 'covenant' });
  G._formPeerLink(ovs[1].id, { kind: 'trade' });
  G._formLink(ovs[2].id, { asSubordinate: true, tributeKcalPerWeek: 4000 }, null);
  const links = G.hierarchyState();
  const cov = links.find(l => l.kind === 'covenant'), trade = links.find(l => l.kind === 'trade'), sub = links.find(l => l.subordinate === 'haven');
  const d0 = Math.max(10, G.state.scholar.day || 0);
  const setDay = d => { G.state.scholar.day = d; };
  const home = yes => {
    const v = G.state.village || {}; const hx = v.px ?? 4, hy = v.py ?? 4;
    G.map.px = yes ? hx : (hx >= 4 ? 0 : 8); G.map.py = yes ? hy : (hy >= 4 ? 0 : 8);
  };
  const tick = d => { setDay(d); G.state.aidOfferCdDay = d + 100; G.state.aidBegCdDay = d + 100; G.safetyNetsDayTick(); };
  const reset = () => {
    for (const l of G.hierarchyState()) { l.trust = 30; l.status = 'active'; l.pendingDemand = l.pendingDefense = l.pendingTradeCall = l.pendingCovenantCrisis = null; }
    for (const o of ovs) o.opinion = 0;
    G.state.scholar.integration = 5;
    G.state.pendingSystemFavor = null; G.state.pendingCounter = null;
  };
  const snap = () => JSON.stringify({ t: G.hierarchyState().map(l => l.trust), o: ovs.map(o => o.opinion), i: G.state.scholar.integration });
  const KINDS = {
    favor: { open: (w) => { G.state.pendingSystemFavor = Object.assign({ day: d0, demandKcal: 1500 }, w); }, get: () => G.state.pendingSystemFavor, refuse: () => G.answerSystemFavor('refuse'), ask: 'favor' },
    demand: { open: (w) => { sub.pendingDemand = Object.assign({ kind: 'counsel', detail: 'Counsel.', day: d0 }, w); }, get: () => sub.pendingDemand, refuse: () => G.answerDemand(sub.id, false), ask: 'link' },
    defense: { open: (w) => { cov.pendingDefense = Object.assign({ day: d0 }, w); }, get: () => cov.pendingDefense, refuse: () => G.answerDefenseCall(cov.id, 'refuse'), ask: 'link' },
    tradecall: { open: (w) => { trade.pendingTradeCall = Object.assign({ day: d0 }, w); }, get: () => trade.pendingTradeCall, refuse: () => G.answerTradeCall(trade.id, 'refuse'), ask: 'link' },
    crisis: { open: (w) => { cov.pendingCovenantCrisis = Object.assign({ why: 'strain', day: d0 }, w); }, get: () => cov.pendingCovenantCrisis, refuse: () => G.answerCovenantCrisis(cov.id, 'hold'), ask: 'link' },
    counter: { open: (w) => { G.state.pendingCounter = Object.assign({ targetId: ovs[0].id, opts: { kind: 'covenant' }, kind: 'covenant', terms: 'Take it or leave it.', day: d0 }, w); }, get: () => G.state.pendingCounter, refuse: () => G.answerCounter('walk'), ask: 'counter' },
  };
  const NEW = { waitsForAnswer: true };
  const cardText = (kind) => { const a = (G.havenAsks() || []).filter(x => x.kind === KINDS[kind].ask); return a.map(x => x.text).join(' | '); };

  for (const kind of Object.keys(KINDS)) {
    const K1 = KINDS[kind];
    T.section(kind);
    // what refusing costs now
    reset(); setDay(d0); home(true);
    K1.open(NEW); const s0 = snap(); K1.refuse(); const refused = snap();
    // silence, the player at Haven from the first evening
    reset(); setDay(d0); home(true);
    K1.open(NEW);
    T.ok(`${kind}: the card says the whole wait before it is heard`, new RegExp((kind === 'favor' ? "It" : "They") + "'ll wait two days for an answer\\.").test(cardText(kind)), cardText(kind));
    const says = K.captureSays(G);
    tick(d0 + 1);
    T.ok(`${kind}: heard on the first evening at Haven`, K1.get() && K1.get().heard === d0, K1.get() && K1.get().heard);
    T.ok(`${kind}: the next day the card says a day`, new RegExp((kind === 'favor' ? "It" : "They") + "'ll wait a day for an answer\\.").test(cardText(kind)), cardText(kind));
    T.ok(`${kind}: open one day after, still waiting`, !!K1.get());
    if (kind === 'crisis') T.ok('crisis: the card says silence holds firm', /Say nothing and it stands as holding firm\./.test(cardText(kind)), cardText(kind));
    tick(d0 + 2);
    T.ok(`${kind}: two days of silence closes it`, !K1.get());
    T.ok(`${kind}: silence costs exactly what refusing costs`, snap() === refused && refused !== s0, { refused, silent: snap(), before: s0 });
    const lines = says.filter(l => /waited two days|in two days/.test(l));
    T.ok(`${kind}: one silence line, you were there`, lines.length === 1, says.slice(-3));
    T.ok(`${kind}: refusing's own words are not said for silence`, !says.some(l => /^You refuse|refuses .* aloud|^You walk away/.test(l)), says.slice(-3));
    says.restore();
    // away: the wait does not start until the player could have seen it
    reset(); setDay(d0); home(false);
    K1.open(NEW);
    const says2 = K.captureSays(G);
    for (let d = d0 + 1; d <= d0 + 6; d++) tick(d);
    T.ok(`${kind}: away for six days, the wait has not started`, !!K1.get() && K1.get().heard == null);
    home(true); tick(d0 + 7);
    T.ok(`${kind}: back at Haven, heard`, !!K1.get() && K1.get().heard === d0 + 6, K1.get() && K1.get().heard);
    home(false); tick(d0 + 8); tick(d0 + 9);
    T.ok(`${kind}: once heard the wait runs, and closes away from Haven`, !K1.get());
    T.ok(`${kind}: away, the cost is paid but nothing is said`, snap() === refused && !says2.some(l => /waited two days|in two days/.test(l)), { refused, silent: snap() });
    says2.restore();
    // an older save's card
    reset(); setDay(d0); home(true);
    K1.open({});
    const s1 = snap(); const says3 = K.captureSays(G);
    tick(d0 + 1);
    T.ok(`${kind}: an older save's card closes on the next dawn`, !K1.get());
    T.ok(`${kind}: quietly: no cost, no line`, snap() === s1 && !says3.some(l => /waited|silence/i.test(l)), { s1, now: snap() });
    says3.restore();
  }

  T.section('a petition after the moot');
  {
    const mk = (extra) => Object.assign({ id: 'pet_t', petitioners: [{ name: 'Ana Bell' }], cause: 'famine-flight', day: d0 - 5, interviews: [], vote: { votes: [], accept: 0, need: 2, present: 3 }, awaitingPlayerVote: true }, extra);
    const daily = (d) => { setDay(d); const r = G._vaSimInner; G._vaSimInner = function () {}; try { G.villageAgencyDaily(); } finally { G._vaSimInner = r; } };
    let cons = []; const realCons = G._vaPetitionConsequences;
    G._vaPetitionConsequences = function (p, acc) { cons.push(acc); return realCons.apply(this, arguments); };
    try {
      home(true);
      // the real moot (villageAgency.js conductPetitionMoot) stamps the day it
      // turns to you; a moot that threw here once broke every petition vote
      G.state.pendingPetition = mk({ vote: null, awaitingPlayerVote: false, mergeVillage: true });
      setDay(d0);
      const rm = G.conductPetitionMoot('pet_t');
      const pm = G.state.pendingPetition || {};
      T.ok('the real moot asks for your vote and stamps that day', !!(rm && rm.awaitingPlayerVote) && pm.mootDay === d0 && pm.waitsAtFire === true, JSON.stringify({ rm, mootDay: pm.mootDay, p: !!G.state.pendingPetition }));
      G.state.pendingPetition = mk({ mootDay: d0, waitsAtFire: true });
      setDay(d0);
      T.ok('the vote card says the wait', /They'll wait two days for an answer\./.test(((G.havenAsks() || []).find(a => a.kind === 'pet') || {}).text || ''));
      const says = K.captureSays(G);
      daily(d0 + 1);
      T.ok('one day after the moot, still waiting for your vote', !!G.state.pendingPetition);
      daily(d0 + 2);
      T.ok('two days of silence: they walk', !G.state.pendingPetition);
      T.ok('at the cost of walking before a moot (turned away)', cons.length === 1 && cons[0] === false, cons);
      T.ok('said once, in silence words', says.filter(l => /waited two days for your vote/.test(l)).length === 1 && !says.some(l => /Nobody called the moot/.test(l)), says.slice(-3));
      says.restore();
      cons = [];
      G.state.pendingPetition = mk({});
      const says2 = K.captureSays(G);
      daily(d0 + 3);
      T.ok('an older save\'s petition after a moot closes quietly', !G.state.pendingPetition && cons.length === 0 && !says2.some(l => /waited/.test(l)), { cons, said: says2.slice(-2) });
      says2.restore();
    } finally { G._vaPetitionConsequences = realCons; }
  }

  T.section('control: the waiting rule off');
  {
    reset(); setDay(d0); home(true);
    KINDS.favor.open(NEW);
    const real = G.fireWaitOver; G.fireWaitOver = () => false;
    try { for (let d = d0 + 1; d <= d0 + 9; d++) tick(d); } finally { G.fireWaitOver = real; }
    T.ok('control: without the rule the favour would still be open', !!G.state.pendingSystemFavor);
    reset();
  }

  T.section('new cards carry the rule');
  {
    const fs = require('fs'), path = require('path');
    const h = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'hierarchy.js'), 'utf8');
    const c = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'comms.js'), 'utf8');
    T.ok('the favour waits for an answer', /pendingSystemFavor = \{[^}]*waitsForAnswer: true/.test(c));
    T.ok('the defence call waits', /pendingDefense = \{[^}]*waitsForAnswer: true/.test(h));
    T.ok('the trade call waits', /pendingTradeCall = \{[^}]*waitsForAnswer: true/.test(h));
    T.ok('the covenant challenge waits', /pendingCovenantCrisis = \{ why:.*waitsForAnswer: true \};/.test(h));
    T.ok('the demand waits', /d\.waitsForAnswer = true;\s*\n\s*link\.pendingDemand = d;/.test(h.replace(/\r/g, '')));
    T.ok('both counter-offers wait', (h.match(/day: \(this\.state\.scholar \|\| \{\}\)\.day \|\| 0, waitsForAnswer: true,/g) || []).length === 2);
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
