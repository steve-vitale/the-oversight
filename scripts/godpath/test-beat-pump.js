'use strict';
// The beat queue's pump (challengeOptions.js challengePumpSettled, lead
// 2026-12-24): a queued beat opens after a settled press or sleep and when a
// save is loaded; while the modal is held (another beat, a fight about to
// start) it waits in its place for the next settled press, never lost and
// never opened over the fight. Real engine calls on one game (one harness a
// process); each part starts with the queue and the modal clear.
const fs = require('fs'), path = require('path');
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
  // (scripts/screen-truth/s-beat-pump.js taps them on the phone). Guard: every
  // press handler in src/js/playloop*.js that calls the engine (g., G(),
  // Game.) settles after it (act, Haven's and the pack's run (which settle; elsewhere run is the
  // app's runCellAction, which does not), settled, the road's walkOn),
  // unless all it calls are reads or sleep, which pumps itself. A new press
  // that calls the engine directly and does not settle fails here.
  const READS = new Set(['status', 'journeyKinds', 'dawnMeetingPlan', 'nightWord', 'journeyPlanTo', 'journeyPlaceName', 'inCombat', 'standoffGoPlan', 'gardenChoices', 'scatterOutlook', 'say', 'havenPersonActs', 'sleep', 'pantryDonationOptions']);
  const bodyFrom = (src, i) => {
    const open = src[i], close = open === '(' ? ')' : '}'; let d = 0;
    for (let j = i; j < src.length; j++) {
      const c = src[j];
      if (c === '/' && src[j + 1] === '/') { while (j < src.length && src[j] !== '\n') j++; continue; }
      if (c === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j + 2) + 1; continue; }
      if (c === "'" || c === '"' || c === '`') { const q = c; j++; while (j < src.length && src[j] !== q) { if (src[j] === '\\') j++; j++; } continue; }
      if (c === open) d++; else if (c === close && !--d) return src.slice(i, j + 1);
    }
    return src.slice(i);
  };
  // The one press that hands over to Sleep without settling: going to the
  // fire opens the night, which draws no decision card; Sleep pumps.
  const TO_SLEEP = new Set(['[data-pl="fire"]']);
  const unsettled = (src, at) => {
    const hs = [];
    for (const m of src.matchAll(/\bon\('([^']+)',/g)) hs.push([m[1], bodyFrom(src, m.index + 2)]);
    for (const m of src.matchAll(/\.onclick = \([^)]*\) => \{/g)) hs.push(['onclick line ' + src.slice(0, m.index).split('\n').length, bodyFrom(src, m.index + m[0].length - 1)]);
    return hs.filter(([sel]) => !(at === 'playloop.js' && TO_SLEEP.has(sel))).filter(([, b]) => [...b.matchAll(/\b(?:g|G\(\)|Game|S\.Game)\.(\w+)\(/g)].some(x => !READS.has(x[1]))
      && !((at === 'playloop-haven.js' || at === 'playloop-pack.js') ? /\b(?:act|run|settled|settle|walkOn)\(/ : /\b(?:act|settled|settle|walkOn)\(/).test(b)).map(([sel]) => at + ' ' + sel);
  };
  const plFiles = fs.readdirSync(path.join(K.ROOT, 'src/js')).filter(f => /^playloop.*\.js$/.test(f));
  let handlersRead = 0;
  const loose = plFiles.flatMap(f => { const src = K.readSrc('src/js/' + f); handlersRead += (src.match(/\bon\('|\.onclick = \(/g) || []).length; return unsettled(src, f); });
  T.ok(`every play-loop press that calls the engine settles after it (${handlersRead} handlers in ${plFiles.length} files)`, plFiles.length >= 8 && handlersRead > 60 && !loose.length, loose.join('; '));
  T.ok('control: a planted press that calls the engine and does not settle is caught; one that settles, or only reads, is not',
    unsettled("on('[data-x]', () => { g.journeyReplan(); rerender(); });", 'planted').length === 1
    && !unsettled("on('[data-x]', () => { g.journeyReplan(); settled(); rerender(); });", 'planted').length
    && !unsettled("on('[data-x]', () => { const k = g.journeyKinds(); rerender(); });", 'planted').length
    && unsettled("el.onclick = (ev) => { // it's a comment\n g.tbBarrierExit(1, 0); rerender(); };", 'planted').length === 1);
  const pl = K.readSrc('src/js/playloop.js');
  T.ok('act() itself settles once the press is done', /const go = \(\) => \{ const r = fn\(\);[^\n]*settled\(\); return r; \};/.test(pl));
  T.ok("the road (walkOn) settles", /const r = g\.journeyWalk\(home\);[\s\S]{0,400}?settled\(\);\s*rerender\(\);/.test(pl));
  T.ok("the pack's run settles", /function run\(fn, fallback\) \{[\s\S]{0,400}?S\.PlayLoop\.settled\(\)/.test(K.readSrc('src/js/playloop-pack.js')));
  T.ok("Haven's run settles", /const run = \(fn\) => \{[^\n]*S\.PlayLoop\.settled\(\)/.test(K.readSrc('src/js/playloop-haven.js')));
  const fireBody = (() => { const i = pl.indexOf("on('[data-pl=\"fire\"]',"); return i < 0 ? '' : bodyFrom(pl, i + 2); })();
  T.ok('going to the fire leaves a queued beat for Sleep (the night draws no card); the engine pumps after sleep', /g\.fireEvening\(\)/.test(fireBody) && /ui\.night = true/.test(fireBody) && !/\b(?:act|settled|settle)\(/.test(fireBody) && /pumpAfter\('sleep'\)/.test(K.readSrc('src/js/challengeOptions.js')), fireBody.slice(0, 200));
  // The night draws no decision card (scripts/screen-truth/s-evening-beats.js
  // taps it): a decision or trouble waiting keeps the evening, and a sleep
  // woken by one leaves the night.
  const sleepBody = (() => { const i = pl.indexOf("on('[data-pl=\"sleep\"]',"); return i < 0 ? '' : bodyFrom(pl, i + 2); })();
  T.ok('a card waiting keeps the fire on the evening; a sleep woken by one leaves the night', /^\(\s*'\[data-pl="fire"\]',\s*\(\) => \{\s*(?:\/\/[^\n]*\n\s*)*if \(waitsOnYou\(\)\) \{ rerender\(\); return; \}/.test(fireBody)
    && /g\.sleep\(\)[\s\S]*if \(ui\.night && waitsOnYou\(\)\) ui\.night = false;[\s\S]*rerender\(\)/.test(sleepBody)
    && /function waitsOnYou\(\) \{[\s\S]{0,300}?ac\.phase !== 'done' && !ac\.arenaSuspended[\s\S]{0,120}?g\.pendingEncounter/.test(pl), JSON.stringify({ fire: fireBody.slice(0, 160), sleep: sleepBody.slice(0, 120) }));
  const pumpLines = pl.split('\n').filter(l => /challengePump/.test(l));
  T.ok('drawing never pumps: the play loop pumps only inside settled()', pumpLines.length === 1 && /^\s*function settled\(\) \{/.test(pumpLines[0]), pumpLines.join(' | '));
  // Control: a refused load (no such save) opens nothing on the live game.
  fresh();
  G.evTrialOffer({});
  const no = G.load('no-such-save');
  T.ok('control: a refused load opens nothing', no === false && !G.state.activeContest && q(G).length === 1, JSON.stringify({ no, q: q(G) }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
