#!/usr/bin/env node
// Villagers' own acts reach the play loop (ledger C6, done-whens 2 and 3).
// Steve 2026-12-15: "Each villager needs to pursue their own path to success
// and power. To varying degree of selfishness depending on personality."
// The engine already models the acts: a contender gathering people's eyes
// and then challenging the bearer's lead (villager-agency agencyLeadershipTick,
// gated by minds.js contenderPresses: bold, distrustful, standing high), a
// villager going far on their own (startExpedition), the wild changing them
// (agencyTierCheck), turning the System's offer down to grow by their own
// hands (villagerResolveLevelUps: villagerRefusesSystem), and the dark pulls
// (darkPulls.js: taking a share, making someone pay). The classic log said
// each; the play loop dropped most of them, because a line that only names a
// person ranks under the night's "You may have missed" floor. Now each act
// is must-show (comms.js mustShowSaid) or said at the fire in their words
// (playloop-roads 'refused'), and the challenge stays a choice at the fire.
// Usage: node scripts/test-c6-acts-playloop.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('c6-acts');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7), narration: true });
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village;
  const people = v.roster.filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const day = () => G.state.scholar.day;
  const night = () => { const r = G.missedTonight(day()); return (r.top || []).concat(r.rest || []); };
  night(); // the setup's own lines are taken first
  const [a, b, c, d] = people;

  // ---- claiming a role: the contender presses, three times, then challenges ----
  T.section('a claim to lead');
  const va = G.data.villagers.find(x => x.id === a);
  const keep = { goal: va.goal, score: G.agencyScore, presses: G.contenderPresses };
  va.goal = 'lead';
  G.agencyScore = () => 25;           // standing over the gate (20)
  G.contenderPresses = id => id === a; // minds.js: today they press (only this contender)
  for (let i = 0; i < 3; i++) G.agencyLeadershipTick();
  va.goal = keep.goal; G.agencyScore = keep.score; G.contenderPresses = keep.presses;
  const lead = night();
  const nmA = String(G.displayName(a));
  T.ok('people looking to them is offered at the night', lead.some(t => /people are starting to look at them/.test(t) && t.includes(nmA)), JSON.stringify(lead));
  T.ok("the challenge is said: who's actually running things", lead.some(t => /who's actually running things/.test(t)), JSON.stringify(lead));
  T.ok('the days between are not repeated at the night: the first press and the challenge only', lead.filter(t => /people are starting to look at them/.test(t)).length <= 2 && lead.length <= 5, JSON.stringify(lead));
  T.ok('control: without the flag, that line would rank under the floor', G.missWeight(`${nmA} doesn't say much lately. Doesn't have to — people are starting to look at them when decisions get made.`) < 3);
  T.ok('the challenge waits at the fire as a choice (havenAsks)', !!v.challenge && G.havenAsks().some(q => /challenge/i.test(q.id + ' ' + (q.kind || ''))), JSON.stringify(G.havenAsks().map(q => q.id)));
  v.challenge = null;

  // ---- going their own way: a far trip of their own ----
  T.section('going their own way');
  const h = G.favorHomePoint();
  G.startExpedition(b, h.x, h.y, true);
  const exp = night();
  const nmB = String(G.displayName(b));
  T.ok('a villager setting out far on their own is offered at the night', exp.some(t => t.includes(nmB) && /\u{1F392}/u.test(t)), JSON.stringify(exp));

  // ---- the wild changing them ----
  T.section('the wild changing them');
  const ag = G.agencyOf(c);
  ag.xp[c] = { tracking: 100, survival: 30, bravery: 10 };
  ag.tier[c] = 0;
  G.agencyTierCheck(c, true);
  const tier = night();
  const nmC = String(G.displayName(c));
  T.ok('coming back changed is offered at the night', tier.some(t => t.includes(nmC)), JSON.stringify(tier));

  // ---- turning the System down: their own hands ----
  T.section('their own hands');
  const keepR = G.villagerRefusesSystem;
  G.villagerRefusesSystem = id => ({ refuses: id === d });
  G.endDay();
  const x = G.npcXp(d);
  x.sheets = [{ track: 'field', level: 2, day: day(), choices: [] }];
  G.villagerResolveLevelUps(d);
  G.villagerRefusesSystem = keepR;
  const r = G.villagerRoadsTonight().find(q => q.vid === d);
  T.ok('turning the System down is said at the fire, in their words', r && r.kind === 'refused' && /I closed my hand/.test(r.text), JSON.stringify(r));

  // ---- the dark pulls: every line of the act ----
  T.section('a dark pull');
  night();
  const nmD = String(G.displayName(d));
  G._darkSay(`${nmD} takes the bigger share of the pot and looks at nobody.`);
  const dark = night();
  T.ok("a dark pull's line is offered at the night even when only a name ranks it", dark.some(t => /bigger share of the pot/.test(t)), JSON.stringify(dark));

  // ---- the neighbours' own acts (villageAgency.js) ----
  T.section('the neighbours');
  night();
  G.state.pendingRaidDefense = { day: day() - 1, villageId: 'nowhere', champion: 'Vex' };
  G.villageAgencyDaily();
  const nb = night();
  T.ok("a neighbour's raid that hit the stores while you were away is offered at the night", nb.some(t => /You weren't at the treeline/.test(t)), JSON.stringify(nb));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
