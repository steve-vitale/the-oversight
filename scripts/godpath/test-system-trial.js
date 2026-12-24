'use strict';
// The System's trial (game.js evTrialOffer, day 22-27 once a run) told the
// player "Pick one" with no way to pick; the next dawn picked the first for
// everyone (lead 2026-12-24). Now a played beat asks: the three trials, the
// most flattering first, or turn it down. Costs and rewards are
// chooseTrialOption's own. Real engine calls; each run a fresh game.
const K = require('./lib'), T = K.reporter('system trial');
(async () => {
  const fresh = async () => { const G = await K.load({ seed: 20261231, narration: true }); K.newRun(G); return G; };
  const heard = (G) => { const out = []; const s0 = G.say; G.say = function (m) { out.push(String(m)); return s0.apply(this, arguments); }; return out; };

  // The offer: a beat, waiting for the night to settle, then on the card.
  let G = await fresh();
  G.evTrialOffer({});
  const opts = (G.state.scholar.trialOffer || {}).options || [];
  T.ok('the offer waits in the queue, not over the night', !G.state.activeContest && G.trialBeatPending());
  G.challengePump();
  const ac = G.state.activeContest;
  const ch = ac && ac.phases[0].choices || [];
  T.ok('the beat offers the three trials, the most flattering first, then "Turn it down"',
    ch.length === 4 && ch.slice(0, 3).every((c, i) => c.label === opts[i].label && c.do.trial === opts[i].id) && ch[3].label === 'Turn it down' && ch[3].do.trialDecline === true,
    ch.map(c => c.label).join(' | '));
  T.ok('each trial says its cost on the button: about six hours, -250 kcal', ch.slice(0, 3).every(c => /about six hours · −250 kcal$/.test(c.sub)), ch.map(c => c.sub).join(' | '));
  T.ok('opened at first light, each trial says it takes the morning', (G.state.scholar.dayTicks || 0) < 32 && ch.slice(0, 3).every(c => /the morning, about six hours · −250 kcal$/.test(c.sub)), ch.map(c => c.sub).join(' | '));
  T.ok('turning it down says it costs nothing', /costs nothing$/.test(ch[3].sub), ch[3].sub);
  { const n = G.pantryDaysEstimate(), want = n < 1 ? 'under a night' : Math.floor(n) === 1 ? '1 night' : Math.floor(n) + ' nights';
    T.ok('the card says Haven\'s food in nights, as the Stores row does', ac.phases[0].text.endsWith('Pick one, or turn it down. Haven has food for ' + want + '.'), ac.phases[0].text); }
  { const s0 = G.state.activeContest; G.state.activeContest = null; G.challengeBeat({ kind: 'event', id: 'no_food_note', title: 'X', text: 'Plain.', choices: [{ label: 'Fine', do: {} }] });
    T.ok('control: a beat without foodNote says nothing about food', G.state.activeContest.phases[0].text === 'X\n\nPlain.', G.state.activeContest.phases[0].text); G.state.activeContest = s0; }
  { const s0 = G.state.scholar, t = s0.dayTicks; s0.dayTicks = 200; const late = G.challengeStake({ trial: 'stone' }); s0.dayTicks = t;
    T.ok('control: a card opened later in the day does not claim the morning', /^about six hours · −250 kcal$/.test(late), late); }

  // Taking a trial: the trial's own costs, its own outcome lines.
  const s = G.state.scholar, said = heard(G);
  const k0 = s.kcal, t0 = s.dayTicks || 0, pick = opts[1];
  G.contestChoose(1);
  T.ok('taking a trial pays about six hours and 250 kcal', (s.dayTicks || 0) - t0 === 128 && k0 - s.kcal >= 250, { kcal: [k0, s.kcal], ticks: [t0, s.dayTicks] });
  T.ok('the trial taken is the one chosen, and it runs to its end', said.some(l => l.indexOf('TRIAL ACCEPTED: ' + pick.label) >= 0) && said.some(l => /TRIUMPH|successful failure|BEAUTIFULLY|burn it|endure it hurt|accidentally restart/.test(l)), said.slice(0, 6).join(' | '));
  T.ok('the offer is answered', !s.trialOffer && !G.trialBeatPending());

  // Turning it down: no cost, no reward, and the next dawn does not pick.
  G = await fresh();
  G.evTrialOffer({}); G.challengePump();
  const s2 = G.state.scholar, said2 = heard(G);
  const k2 = s2.kcal, t2 = s2.dayTicks || 0, integ = JSON.stringify(G.state.integration || null);
  G.contestChoose(3);
  T.ok('turning it down costs nothing: no time, no food', s2.kcal === k2 && (s2.dayTicks || 0) === t2, { kcal: [k2, s2.kcal], ticks: [t2, s2.dayTicks] });
  T.ok('turning it down runs no trial and says so', !said2.some(l => /TRIAL ACCEPTED/.test(l)) && said2.some(l => /Declined\. On camera\./.test(l)) && JSON.stringify(G.state.integration || null) === integ, said2.join(' | '));
  s2.day = (s2.day || 1) + 1;
  T.ok('after turning it down, the next dawn picks nothing', G.checkTrialExpiry() === null && !s2.trialOffer);

  // Unanswered, the choice waits: the dawn does not pick while the beat is open or queued.
  G = await fresh();
  G.evTrialOffer({});
  const s3 = G.state.scholar; s3.day = (s3.day || 1) + 1;
  const said3 = heard(G);
  T.ok('a queued trial is not picked by the dawn', G.checkTrialExpiry() === null && !!s3.trialOffer && !said3.some(l => /took too long/.test(l)));
  G.challengePump(); s3.day += 1;
  T.ok('an open trial is not picked by the dawn either', G.checkTrialExpiry() === null && !!s3.trialOffer);

  // Control: a save from before the beat (an offer, no beat) is still picked at dawn.
  G = await fresh();
  const s4 = G.state.scholar;
  s4.trialOffer = { day: s4.day || 1, options: [{ id: 'stone', label: 'Trial of Stone', desc: '' }] };
  s4.day = (s4.day || 1) + 1;
  const said4 = heard(G);
  T.ok('control: an old save\'s offer with no beat is picked at dawn, as before', G.checkTrialExpiry() === true && said4.some(l => /took too long/.test(l)) && !s4.trialOffer);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
