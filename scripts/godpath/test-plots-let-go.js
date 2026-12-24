// test-plots-let-go.js: plots against the bearer follow the rule plots
// against anyone follow (w15 2026-12-23; w6 saw one trio plan against the
// same person eighteen times in one run, once every six days).
//   1. against you: each day you stay home costs them nerve, the invitation
//      stands as long as the plot does, and when nerve is gone it is remembered
//   2. the reason goes, the plot goes
//   3. the weakest tells: another villager is warned; you hear it from them,
//      it costs them with the others, and you can take it to the fire
//   4. starting again: their own failed tries are no new cause; the careful
//      and those with no quarrel need something new between them
//   5. an observant person sees one plain sign with the invitation; an honest
//      walk to a trap line shows it too; everyone else sees nothing
// Usage: node scripts/godpath/test-plots-let-go.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Plots are let go, told and remembered');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, bs = G.betrayalState(), me = G.villagerId;
  s.day = 20;
  const [lead, a1, a2, tgt] = G.npcIds();
  const temper = {}, nt0 = G.npcTemper; G.npcTemper = (id) => temper[id] || nt0.call(G, id);
  const mb0 = G.motiveBetween, hp0 = G.harvestPull;
  G.harvestPull = () => ({ score: 0, reasons: [] });
  const goal0 = G.npcGoal; G.npcGoal = (id) => (id === lead ? 'lead' : 'feed');
  for (const id of G.npcIds()) { const p = G.vpOf(id); if (p) p.goal = id === lead ? 'lead' : 'feed'; v.trust[id] = 12; }
  const engl0 = G.npcEnglishLevel; G.npcEnglishLevel = () => 3;
  const doubts0 = G.getDoubts; G.getDoubts = () => [];
  const heat0 = G.justiceHeat; G.justiceHeat = () => 0;
  const clean = () => { bs.plots.length = 0; bs.grievances = []; bs.stoodDown = {}; bs.invites = {}; bs.cases = []; bs.brooding = null; v.talkRequests = {}; v.conflicts = []; s.day = 20; v.trust[a2] = 12; temper[lead] = 'steady'; temper[a1] = 'bold'; temper[a2] = 'bold'; };
  const arm = (target, sev) => {
    if (sev) G.recordGrievance(lead, target, 'theft', sev);
    const p = G.armPlot(lead, [a1, a2], target, Object.assign(G.motiveBetween(lead, target), {}));
    p.weakest = a2; p.inviter = a1; bs.invites = {}; G.inviteHistory(a1).pending = { defId: 'look', day: s.day, plotId: p.id };
    return p;
  };
  const day = () => { s.day++; G.npcPlotTick(); G.npcInviteTick(); };
  const pend = (p) => { const h = G.inviteHistory(p.inviter).pending; return !!h && h.plotId === p.id; };

  // 1. The bearer's plots through the same rule.
  clean(); let p = arm(me, 60);
  let days = 0, together = true;
  while (p.active && days < 20) { day(); days++; if (p.active !== pend(p)) together = false; }
  T.ok('steady plotters give it up after five days of you staying home', days === 5 && p.dissolved === 'nerve', JSON.stringify([days, p.dissolved]));
  T.ok('the invitation stands exactly as long as the plot', together);
  T.ok('it is remembered like any other', !!bs.stoodDown[lead + '>' + me] && bs.stoodDown[lead + '>' + me].refusals === 5);
  const before = bs.plots.length;
  for (let i = 0; i < 6; i++) { s.day++; G.considerBetrayalPlot(); }
  T.ok('and the same two are not back at it on the same motive', !bs.plots.slice(before).some(x => x.leader === lead && x.target === me), JSON.stringify(bs.plots.slice(before).map(x => [x.leader, x.target])));
  clean(); temper[lead] = 'bold'; p = arm(me, 60); const g0 = G.grievanceBetween(lead, me);
  day(); const quiet = G.grievanceBetween(lead, me);
  G.declineInvite(a1); day();
  T.ok('the hot take a no to their face badly, not a silence', quiet === g0 && G.grievanceBetween(lead, me) === g0 + 4, JSON.stringify([g0, quiet, G.grievanceBetween(lead, me)]));
  T.ok('and ask again while they have the nerve', p.active && pend(p));

  // 2. The reason goes.
  clean(); p = arm(me, 60); bs.grievances = []; day();
  T.ok('the quarrel mended, the plot is dropped', !p.active && p.dissolved === 'cooled');
  clean(); p = arm(me, 60); for (const id of G.npcIds()) v.trust[id] = 80; v.trust[a2] = 12; day();
  T.ok('or the village has come to stand with you', !p.active && p.dissolved === 'cooled', String(p.dissolved));
  for (const id of G.npcIds()) v.trust[id] = 12;

  // 3. The weakest tells.
  clean(); p = arm(me, 60); v.trust[a2] = 60; day();
  const first = !!(v.talkRequests[a2] || {}).plotTold; day();
  const rq = v.talkRequests[a2];
  T.ok('the one who is fond of you wants a word, after a day of carrying it', !first && rq && rq.plotTold === p.id && p.active && (G.plotWord() || {}).vid === a2, JSON.stringify(rq));
  const b0 = ((G.bondGet(lead, a2) || {}).v) || 0;
  const open = G.convoOpening ? G.convoOpening(a2) : null;
  const heard = open && /means to hurt you/.test(open.line);
  T.ok('hearing them out ends it', heard && !p.active && p.dissolved === 'told' && !pend(p) && !G.plotWord(), JSON.stringify([open && open.line, p.dissolved]));
  T.ok('they say why: the quarrel, when there is one', heard && /bad blood between you/.test(open.line), open && open.line);
  const J = G.justiceState(), crimes0 = J.crimes; J.crimes = [{ type: 'murder', witnessed: true }];
  const whys = [['ambition', 'harvest'], ['harvest'], ['prove'], ['fear', 'harvest'], []].map(m => G.plotWhy({ motive: m }));
  T.ok('or what else drives the leader, each its own, and no quarrel claimed', new Set(whys).size === 5 && /running of this place.*System pays/.test(whys[0]) && /^The System pays/.test(whys[1]) && !whys.some(w => /bad blood/.test(w)), JSON.stringify(whys));
  J.crimes = [{ type: 'murder', witnessed: false }]; const unseen = G.plotWhy({ motive: ['fear'] }); J.crimes = crimes0;
  T.ok('but never a killing nobody saw', /afraid/.test(whys[3]) && !/afraid/.test(unseen), unseen);
  const moved = (crimes) => { J.crimes = crimes; const r = G.motiveBetween(lead, me); J.crimes = crimes0; return r; };
  const none = moved([]), hid = moved([{ type: 'murder', witnessed: false }]), shown = moved([{ type: 'murder', witnessed: false }, { type: 'murder', witnessed: true }]);
  T.ok('a killing nobody saw moves nobody against you; one they saw frightens them', hid.score === none.score && !hid.reasons.includes('fear') && shown.score === none.score + 12 && shown.reasons.includes('fear'), JSON.stringify([none, hid, shown]));
  const c = bs.cases[0];
  T.ok('you can put it to the fire, and they are not in the dock', !!c && c.charge === 'plot' && c.target === me && c.accused.includes(lead) && !c.accused.includes(a2), JSON.stringify(c && [c.charge, c.accused]));
  T.ok('it costs them with the others', G.grievanceBetween(lead, a2) >= 20 && (((G.bondGet(lead, a2) || {}).v) || 0) < b0);
  G.convoGet(a2).active = true;
  const ids = G.betrayalChoices(a2).map(x => x.id);
  T.ok('the menu offers a moot and nothing about ground that was never walked', ids.some(x => /^betrayal:moot/.test(x)) && !ids.some(x => /:(site|wounds|witnesses):/.test(x)), ids.join());
  // Whatever else they came to ask, the first reply answers what they said.
  const cv = G.convoGet(a2); Object.assign(cv, { thread: 'request', want: { id: 'ask_favor', stage: 0 }, windingDown: false, choosingSubject: false, spokenBeat: null, menuPage: 0 });
  const first3 = G.convoChoices(a2).map(x => x.id);
  T.ok('and it is the first thing you can say back', /^betrayal:moot/.test(first3[0] || ''), first3.join());
  clean(); p = arm(me, 60); for (let i = 0; i < 4; i++) day();
  T.ok('control: someone with no love for you and no doubts keeps quiet', !v.talkRequests[a2]);
  clean(); p = arm(tgt, 60); const aff0 = G.pairAffinity, dec0 = G.npcInviteDecision;
  G.pairAffinity = (a, b) => (a === a2 && b === tgt ? 40 : aff0.call(G, a, b)); G.npcInviteDecision = () => ({ accept: false });
  day(); day();
  T.ok('a villager is warned the same way', !p.active && p.dissolved === 'told' && G.grievanceBetween(tgt, lead) >= 20 && G.grievanceBetween(lead, a2) >= 20, String(p.dissolved));
  G.pairAffinity = aff0; G.npcInviteDecision = dec0;

  // 4. Starting again.
  const again = (t, quarrel, then) => {
    clean(); temper[lead] = t; const pl = arm(tgt, quarrel); G.plotStandDown(pl, 'failed');
    const sd = bs.stoodDown[lead + '>' + tgt]; s.day += 2; sd.score = 20; // the motive has since grown past the old one
    if (then) G.recordGrievance(lead, tgt, then, 15);
    return G.plotNewCause(lead, tgt, sd);
  };
  T.ok('the hot with a real quarrel need only a stronger one', again('bold', 60) === true);
  T.ok('the careful wait for something new', again('cautious', 60) === false && again('cautious', 60, 'theft') === true);
  T.ok('so does anyone who had no quarrel to begin with', again('bold', 0) === false && again('bold', 0, 'theft') === true);
  T.ok('their own refused lures are not it', again('cautious', 60, 'lure_refused') === false);
  clean(); G.recordGrievance(lead, tgt, 'theft', 30); const m1 = G.motiveBetween(lead, tgt, 'lure_refused').score;
  for (let i = 0; i < 6; i++) G.recordGrievance(lead, tgt, 'lure_refused', 4);
  T.ok('nor do they add to the motive that starts a plot', G.motiveBetween(lead, tgt, 'lure_refused').score === m1 && G.motiveBetween(lead, tgt).score > m1);

  // A harvest that is worth a little more each week is not a stronger motive.
  {
    const harvest0 = G.harvestPull, ids0 = G.npcIds, acc0 = G.recruitAccomplices; let pull = 10;
    G.harvestPull = (a, b) => (a === lead && b === me ? { score: pull, reasons: ['harvest'] } : { score: 0, reasons: [] });
    G.recruitAccomplices = () => [a1, a2]; const beloved0 = G.bearerBeloved; G.bearerBeloved = () => false;
    clean(); temper[lead] = 'bold'; G.recordGrievance(lead, me, 'voted_guilty', 70);
    const tries = () => { bs.plots.forEach(x => { if (x.active) G.plotStandDown(x, 'cooled'); }); const n = bs.plots.length; s.day += 1; bs.brooding = null; G.considerBetrayalPlot(); return bs.plots.slice(n).some(x => x.leader === lead && x.target === me); };
    const first = tries(); pull = 14; const fatter = tries(); pull = 20; const fatterStill = tries();
    G.recordGrievance(lead, me, 'theft', 20); const wronged = tries();
    T.ok('the same old quarrel does not start again because the harvest grew', first && !fatter && !fatterStill, JSON.stringify([first, fatter, fatterStill]));
    T.ok('control: a fresh wrong does', wronged, String(wronged));
    G.harvestPull = harvest0; G.npcIds = ids0; G.recruitAccomplices = acc0; G.bearerBeloved = beloved0;
  }

  // 5. The sign with the invitation.
  const sp0 = G.socialPerception;
  const sign = (see, def, plotted) => {
    clean(); if (plotted) arm(me, 60);
    const h = G.inviteHistory(a1); h.pending = { defId: def, day: s.day, plotId: plotted ? bs.plots[0].id : undefined };
    G.socialPerception = () => see; return G.inviteSign(a1);
  };
  const S = { blind: sign(20, 'look', true), some: sign(35, 'look', true), most: sign(65, 'look', true), honest: sign(35, 'traps', false), plain: sign(65, 'look', false) };
  G.socialPerception = sp0;
  T.ok('nothing for someone who does not notice people', S.blind === '');
  T.ok('a plain sign for someone who does', /carrying more than usual/.test(S.some) && /went out that way earlier/.test(S.most));
  T.ok('an honest walk to a trap line looks the same', S.honest === S.some && S.plain === '', JSON.stringify(S));
  T.ok('and it never says what it means', !/plot|ambush|danger|\blie|careful|wrong/i.test(S.some + S.most));

  G.motiveBetween = mb0; G.harvestPull = hp0; G.npcGoal = goal0; G.npcTemper = nt0; G.npcEnglishLevel = engl0; G.getDoubts = doubts0; G.justiceHeat = heat0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
