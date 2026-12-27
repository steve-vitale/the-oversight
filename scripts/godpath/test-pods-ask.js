'use strict';
// "Ask about the pods" was only a classic own-tile button (app.js), so a
// play-loop player could never keep the promise they made in conversation,
// and the pods' history could not reach "championed" (lead 2026-12-24).
// It now sits on the person card (havenLife.js havenPersonActs 'podask') of
// someone you told you would ask, with the classic rules. Then the whole
// road a play-loop player walks, through the engine calls its presses make:
// the promise, the ask (promise kept), an act at the pods' card, championed,
// and the demand the Table offers once it is set. Nothing on the way names
// the Table before then.
const K = require('./lib'), T = K.reporter('pods ask');
(async () => {
  const G = await K.load({ seed: 20261247, narration: true });
  K.newRun(G);
  const said = [];
  const s0 = G.say, y0 = G.sysSay;
  G.say = function (m) { said.push(String(m)); return s0.apply(this, arguments); };
  if (y0) G.sysSay = function (m) { said.push(String(m)); return y0.apply(this, arguments); };
  const v = G.state.village, s = G.state.scholar;
  const ids = v.roster.filter(id => id !== G.villagerId);
  const a = ids[0], b = ids[1], c = ids[2];
  const act = (vid) => G.havenPersonActs(vid).find(x => x.id === 'podask');
  const kinds = () => G.podHistory().map(e => e.kind);
  // PREPARED: the promise, as convo-wants.js seek_taken commitBeat writes it
  // (its own two lines, checked below); talk reaches it, the scene does not.
  const promise = (vid) => { v.takenPromises = v.takenPromises || {}; v.takenPromises[vid] = s.day; G.podRemember('promise', { vid }); };
  const cw = K.readSrc('src/js/convo-wants.js');
  T.ok('the prepared promise is the conversation\'s own write', /v\.takenPromises\[vid\] = \(Game\.state\.scholar \|\| \{\}\)\.day \|\| 0;/.test(cw) && /podRemember\('promise', \{ vid,/.test(cw));

  s.day = 6; G.state.systemArrived = true;
  promise(a);
  T.ok('classic rules: not before day 8', !act(a));
  s.day = 9;
  T.ok('classic rules: not before the System has come', (() => { G.state.systemArrived = false; const r = !act(a); G.state.systemArrived = true; return r; })());
  const row = act(a);
  T.ok('on the card of the one you told: "Ask the System about the pods", the promise and the favor said', !!row && row.ok && /^You said you would ask\. The System will want a favor\.$/.test(row.sub), JSON.stringify(row));
  T.ok('control: no row on someone you never told (you do not know whose people sleep there)', !act(c));
  G.podIntrude('camera');
  T.ok('classic rules: not while an intrusion waits for an answer', !act(a));
  G.state.activeContest = null; G.state.challengeQueue = []; v.pods.pending = null;

  // The ask: promise kept, a favor owed, a week's wait.
  promise(b);
  const owed = G.state.systemFavorsOwed || 0;
  const r = G.havenPersonDo(b, 'podask');
  const keptFor = G.podHistory().filter(e => e.kind === 'promise-kept').map(e => e.vid);
  T.ok('asking for someone keeps their promise, not the oldest one', r.ok && keptFor.length === 1 && keptFor[0] === b, JSON.stringify({ r, keptFor }));
  T.ok('the ask costs a favor owed and is remembered as asked', (G.state.systemFavorsOwed || 0) === owed + 1 && kinds().includes('asked'));
  T.ok('a week before the next ask: the row is gone on every card', !act(a) && !act(b));
  s.day = 15;
  T.ok('six days on: still waiting', !act(a));
  s.day = 16;
  T.ok('a week on: the row is back; for the one kept, "For them again"', !!act(a) && /^You said you would ask/.test(act(a).sub) && /^For them again\./.test((act(b) || {}).sub || ''), JSON.stringify([act(a), act(b)]));

  // An act at the pods' card, through the play loop's contest choice.
  s.day = 20;
  G.podIntrude('camera');
  G.challengePump();
  const ac = G.state.activeContest;
  T.ok('the pods\' card is up: speak or stay quiet', !!ac && ac.beatId === 'pods_intrusion' && ac.phases[0].choices[0].label === 'Speak for them');
  G.contestChoose(0);
  T.ok('speaking is remembered as acted', kinds().includes('acted'));
  T.ok('championed: two acts and a promise kept', G.podChampioned());
  // "Don't spoil the game for them" (Steve, via the lead): nothing on the
  // card, the promise or the System's answers names or hints at the Table
  // before it is set. Every intrusion's card and both answers, the person
  // card's rows, and the conversation that makes the promise are read.
  const spoils = (t) => /\b(tables?|galactic|judges?|the ring|seat at)\b/i.test(String(t));
  T.ok('control: the spoiler check catches the Table named or hinted, and passes plain words', spoils('The Table will remember.') && spoils('the math stays on the table') && spoils('a seat at the ring') && !spoils('You asked. That is the whole thing.'));
  for (const type of ['camera', 'famine', 'dangle']) for (const pick of [0, 1]) {
    G.state.activeContest = null; G.state.challengeQueue = []; v.pods.pending = null;
    G.podIntrude(type); G.challengePump();
    const c0 = G.state.activeContest;
    said.push(c0.title, c0.phases[0].text, ...c0.phases[0].choices.map(x => x.label + ' ' + (x.sub || '')));
    G.contestChoose(pick);
  }
  for (const vid of [a, b]) for (const r of G.havenPersonActs(vid)) said.push(r.label + ' ' + (r.sub || ''));
  const seek = (() => { const i = cw.indexOf('    seek_taken: {'); return cw.slice(i, cw.indexOf('\n  };', i)).split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\/\/.*$/, '')).join('\n'); })();
  T.ok('nothing on the road names or hints at the Table: cards, answers, rows, the promise', seek.length > 2000 && !spoils(seek) && !said.some(spoils), said.filter(spoils).concat(spoils(seek) ? ['(seek_taken)'] : []).join(' | '));
  const rows = [a, b].map(vid => act(vid)).filter(Boolean);
  T.ok('the classic rules are never rule text on the card: no days, no week, no numbers', rows.length === 2 && rows.every(r => !/\b(week|days?)\b|\d/.test(r.label + ' ' + r.sub)), JSON.stringify(rows));

  // The Table, set: the demand is offered, and the price is paid.
  const TS = G.tableState();
  Object.assign(TS, { path: 'beloved', branch: 'light', phase: 'finals' });
  G.tableFinals();
  const opts = ((s.tableChoices || {}).options || []).map(o => o.id);
  T.ok('at the Table\'s finals: "Demand the pods opened"', opts.includes('final:poddemand'), opts.join(','));
  G.tableResolveFinal('final:poddemand');
  const price = ((s.tableChoices || {}).options || []).map(o => o.id);
  T.ok('the demand asks its price: food, debt or leverage', TS.phase === 'demand-price' && ['demandprice:tribute', 'demandprice:favor', 'demandprice:standing'].every(id => price.includes(id)), price.join(','));
  G.tableResolveDemandPrice('favor');
  T.ok('paying it is remembered as demanded', kinds().includes('demanded'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
