'use strict';
// The beat queue's pump (challengeOptions.js challengePumpSettled, lead
// 2026-12-24): a queued beat opens after a settled press or sleep and when a
// save is loaded; while the modal is held (another beat, a fight about to
// start) it waits in its place for the next settled press, never lost and
// never opened over the fight. Real engine calls on one game (one harness a
// process); each part starts with the queue and the modal clear.
const K = require('./lib'), T = K.reporter('beat pump');
const memory = new Map();
globalThis.localStorage = { getItem: k => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: k => memory.delete(k), key: i => [...memory.keys()][i] ?? null, get length() { return memory.size; } };
(async () => {
  const G = await K.load({ seed: 20261242, narration: true }); K.newRun(G);
  const fresh = () => { G.state.challengeQueue = []; G.state.activeContest = null; G.pendingEncounter = null; return G; };
  const q = (G) => (G.state.challengeQueue || []).map(d => d.id);

  // Held by an encounter: the press settles, the beat stays queued in place.
  fresh();
  G.state.challengeQueue = [];
  G.evTrialOffer({});
  G.pendingEncounter = { id: 'test-held' };
  G.challengePumpSettled('test');
  T.ok('an encounter holding the modal: the beat stays queued, nothing opens', !G.state.activeContest && q(G).join() === 'trial_offer', q(G));
  G.pendingEncounter = null;
  G.challengePumpSettled('test');
  T.ok('the next settled press after it opens the beat', (G.state.activeContest || {}).beatId === 'trial_offer' && !q(G).length);

  // Held by another beat: the queue keeps its order behind the open card.
  fresh();
  G.state.challengeQueue = [];
  G.challengeBeat({ kind: 'event', id: 'first_card', title: 'First', text: 'first', choices: [{ label: 'Fine', do: {} }] });
  G.evTrialOffer({});
  G.challengePumpSettled('test');
  T.ok('another card open: the trial waits behind it', (G.state.activeContest || {}).beatId === 'first_card' && q(G).join() === 'trial_offer', q(G));
  G.challengeBeatChoose(0);
  G.challengePumpSettled('test');
  T.ok('answered, the next settled press opens the trial', (G.state.activeContest || {}).beatId === 'trial_offer');

  // A save with a beat still waiting opens it on load.
  fresh();
  G.state.challengeQueue = [];
  G.evTrialOffer({});
  T.ok('before saving: queued, not open', !G.state.activeContest && q(G).length === 1);
  G.save();
  const ok = G.load(G.state.runKey);
  T.ok('loading the save opens the waiting beat', ok !== false && (G.state.activeContest || {}).beatId === 'trial_offer' && !q(G).length, JSON.stringify({ ok, q: q(G), ac: (G.state.activeContest || {}).beatId, kind: (G.state.activeContest || {}).kind }));
  // The play loop's presses settle through the pump; its drawing does not
  // (scripts/screen-truth/s-beat-pump.js taps them on the phone). Source
  // read: each press handler that runs the game calls settled() once done.
  const pl = K.readSrc('src/js/playloop.js');
  const presses = [
    ['act()', /const go = \(\) => \{ const r = fn\(\);[^\n]*settled\(\); return r; \};/],
    ['the road (walkOn)', /const r = g\.journeyWalk\(home\);[\s\S]{0,400}?settled\(\);\s*rerender\(\);/],
    ['Stay at Haven', /g\.journeyStay\(\); settled\(\); rerender\(\);/],
    ['the standoff', /console\.warn\('\[playloop\] standoff', e\); \}\s*settled\(\);/],
    ['the fire', /g\.fireEvening\(\); \} catch[^\n]*\n\s*settled\(\);/],
  ];
  for (const [name, re] of presses) T.ok('the play loop pumps after ' + name, re.test(pl));
  const pumpLines = pl.split('\n').filter(l => /challengePump/.test(l));
  T.ok('drawing never pumps: the play loop pumps only inside settled()', pumpLines.length === 1 && /^\s*function settled\(\) \{/.test(pumpLines[0]), pumpLines.join(' | '));
  // Control: a refused load (no such save) opens nothing on the live game.
  fresh();
  G.evTrialOffer({});
  const no = G.load('no-such-save');
  T.ok('control: a refused load opens nothing', no === false && !G.state.activeContest && q(G).length === 1, JSON.stringify({ no, q: q(G) }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
