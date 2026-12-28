'use strict';
// The night's and first light's "You may have missed" ranking (feed lane,
// 2026-12-28). Five lanes flagged many lines must-show (comms.js
// mustShowSaid); with more flagged than the five offered, a phone scene lost
// the audience trial's offer (a 3-day ask) to older lines of equal weight:
// it was only in Messages, marked dropped. "Decisions, not chores."
// The rule (systemFeed.js missedTake, missRank): an ask due by a day still
// to come comes first and is always offered; then weight; at equal weight a
// must-show flag before words; then newer first. Past the five, a line that
// matters stays reachable (more), never dropped; only what does not matter
// is left to Messages.
// Real engine: Game.say, comms.js mustShowSaid, progression.js
// offerAudienceTrial (its own wrap flags the ask), systemFeed.js.
const K = require('./lib'), T = K.reporter('missed ranking');
(async () => {
  const G = await K.load({ seed: 33107, narration: true });
  K.newRun(G);
  const day = G.state.scholar.day;
  G.missedTonight(day); // settle what the new run said
  const said = (t) => { G.say(t); return G.log[G.log.length - 1]; };
  const must = (t, why) => { G.mustShowSaid(why || 'a lane', () => G.say(t)); return G.log[G.log.length - 1]; };
  const all = (r) => r.top.concat(r.rest);
  const trialFresh = () => { const pg = G.progState(); pg.trial = null; pg.trialCd = 0; };

  // 1. The trial's offer, said last after six older must-show lines of the
  // same weight (the phone scene), leads first light.
  for (let i = 0; i < 6; i++) must('The far road\'s dust hangs over the ridge ' + i + '.', 'the roads');
  trialFresh(); G.offerAudienceTrial('milestone');
  const tr = G.log[G.log.length - 1];
  T.ok('the trial offer is flagged as an ask due when its window closes', tr && tr.missAsk === G.progState().trial.expires && (tr.missFloor | 0) >= 3, JSON.stringify(tr && { a: tr.missAsk, f: tr.missFloor, x: G.progState().trial }));
  const r1 = G.missedDawn(day);
  T.ok('first light offers the trial first, ahead of older lines of equal weight', /AUDIENCE TRIAL/.test(r1.top[0] || '') && /AUDIENCE TRIAL/.test(r1.asks[0] || ''), JSON.stringify(r1));
  T.ok('five offered, the two past them reachable: nothing that matters dropped', all(r1).length === 5 && r1.more.length === 2 && r1.dropped === 0, JSON.stringify(r1));
  // Control: the same offer once its window has closed is news, not a
  // decision: six weightier lines say first and it waits past the five.
  for (let i = 0; i < 6; i++) must('Your snare by the creek ' + i + ' was torn and the catch lost.');
  trialFresh(); G.offerAudienceTrial('milestone');
  const late = G.missedDawn(G.progState().trial.expires + 1);
  T.ok('control: a closed window ranks as news, below weightier lines', !all(late).some(t => /AUDIENCE TRIAL/.test(t)) && late.more.some(t => /AUDIENCE TRIAL/.test(t)) && late.asks.length === 0, JSON.stringify(late));

  // 2. Past the cap, every line flagged must-show stays reachable; a line
  // that does not matter is left to Messages, marked dropped.
  const flagged = [];
  for (let i = 0; i < 9; i++) flagged.push(must('Word of the corruption at the ford ' + i + '.', 'corruption'));
  const plain = said('The wind moves in the high grass.');
  const r2 = G.missedTonight(day);
  const note = (e) => (G._miss || []).find(x => x.e === e);
  T.ok('over the cap: five offered, four reachable in the opened list', all(r2).length === 5 && r2.more.length === 4, JSON.stringify(r2));
  T.ok('no line flagged must-show is marked dropped', flagged.every(e => !note(e).dropped) && flagged.filter(e => note(e).more).length === 4, JSON.stringify(flagged.map(e => note(e))));
  T.ok('control: a line that does not matter is dropped (Messages keeps it)', note(plain).dropped === true && r2.dropped === 1, JSON.stringify(note(plain)));
  T.ok('among equals, newer first', /ford 8/.test(r2.top[0]) && /ford 0/.test(r2.more[r2.more.length - 1]), JSON.stringify(r2));

  // 3. At equal weight a must-show flag outranks words (older or not).
  const flag3 = must('Someone saw lights over the old quarry.');
  const word3 = said('The village needs new ground.');
  T.ok('control: both weigh the same', G.missWeight(flag3.text || '', flag3) === G.missWeight(word3.text || '', word3), G.missWeight(flag3.text, flag3) + ' vs ' + G.missWeight(word3.text, word3));
  const r3 = G.missedTonight(day);
  T.ok('at equal weight the flagged line comes first, though older', /old quarry/.test(r3.top[0] || ''), JSON.stringify(r3));

  // 4. A decision with a deadline is never dropped: seven asks and five
  // weighty lines; every ask is offered, soonest due first.
  for (let i = 0; i < 5; i++) must('Your net ' + i + ' was raided and the catch stolen.');
  for (let i = 0; i < 7; i++) G.mustShowSaid('an ask', () => G.say('Ask ' + i + ': answer by day ' + (day + 7 - i) + '.'), () => day + 7 - i);
  const r4 = G.missedTonight(day), offered = all(r4);
  T.ok('every ask is offered, past the five', offered.filter(t => /^Ask \d/.test(t)).length === 7 && r4.asks.length === 7, JSON.stringify(r4));
  T.ok('soonest due first', /^Ask 6/.test(r4.asks[0]) && /^Ask 0/.test(r4.asks[6]), JSON.stringify(r4.asks));
  T.ok('the weighty lines behind them stay reachable', r4.more.length === 5 && r4.dropped === 0, JSON.stringify(r4));
  T.ok('taken once', G.missedTonight(day).top.length === 0);
  T.done();
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
