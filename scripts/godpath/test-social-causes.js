// test-social-causes.js: THE SOCIAL COIN FLIPS ARE PEOPLE NOW (dice census
// #8, 2026-12-17). Steve: "very few things in this should be dice driven."
// Each decision below used to be a bare or weighted coin; now it is read
// from the person (temperament, loyalty, grievances, what they saw, who they
// trust). Each claim pins one cause and a contrast, and repeats the call to
// show there is no coin left (the same person in the same spot answers the
// same way every time).
//   1. betrayal intent: the score decides (BETRAY_RESOLVE), not a roll
//   2. reevaluateBetrayal: a starving pantry re-asks once a day, no 15% coin
//   3. betrayalSweep: runs when the scene changed, not on 30% of turns
//   4. the strike: opportunity plus nerve, not a 50% coin
//   5. temptTick: offered when they see you hungry, once per hunger
//   6. considerBetrayalPlot: a grievance broods by temperament; a beloved
//      calm player is never plotted against
//   7. leadershipFriction: every order a contender sees (in sight, or
//      both home at Haven) adds heat; they say it once a day
//   8. naming: a holdout gives way after their temperament's days, sooner
//      when a friend backs the name
//   9. checkObedience: reluctance from trust, temperament, grievance and
//      asks, not a 40% coin
//  10. tallyVotes: who is at the fire attends, not an 88% coin
//  11. theftConfrontation: the witness with the nerve speaks; no 35% slide
// Usage: node scripts/godpath/test-social-causes.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Social decisions come from the people');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 6);
  T.ok('a village to work with', ids.length >= 6, String(ids.length));
  const [a, b, c, d, e, f] = ids;
  // Temperament, goal and needs are read through these; pin them per case.
  const temper = {}, goal = {};
  const t0 = G.npcTemper.bind(G), g0 = G.npcGoal.bind(G);
  G.npcTemper = id => temper[id] || t0(id);
  G.npcGoal = id => goal[id] || g0(id);
  const needs = id => G.npcNeeds(id);
  const same = (fn, n) => { const r0 = JSON.stringify(fn()); for (let i = 0; i < (n || 12); i++) if (JSON.stringify(fn()) !== r0) return false; return true; };

  // 1. Intent.
  temper[a] = 'prickly'; goal[a] = 'survive'; needs(a).hunger = 90; needs(a).fear = 0;
  temper[b] = 'warm'; goal[b] = 'belong'; needs(b).hunger = 10; needs(b).fear = 0;
  T.ok('a starving prickly survivor plans it, every time', same(() => G.betrayalIntent(a, true)) && G.betrayalIntent(a, true) === true);
  T.ok('a warm one who wants to belong never does', same(() => G.betrayalIntent(b, true)) && G.betrayalIntent(b, true) === false);
  {
    // the middle of the scale: a prickly one with no pressing goal plans it
    // only once hunger tips the sum past the line (BETRAY_RESOLVE).
    const dk0 = G.npcDark; G.npcDark = () => null;
    temper[c] = 'prickly'; goal[c] = 'record'; needs(c).fear = 0;
    needs(c).hunger = 10;
    const fed = G.betrayalIntent(c, true);
    needs(c).hunger = 90;
    const starving = G.betrayalIntent(c, true);
    T.ok('a fed prickly one holds back; starving, the same person plans it', fed === false && starving === true, JSON.stringify([fed, starving]));
    G.npcDark = dk0; needs(c).hunger = 10;
  }

  // 2. Reevaluate under a low pantry: once a day, the day's state decides.
  const tw0 = G.travelingWith;
  G.travelingWith = () => [a, b];
  v.pantryKcal = 1000;
  const ps = G.partyState();
  ps.betray = {};
  let calls = 0;
  const bi0 = G.betrayalIntent;
  G.betrayalIntent = function () { calls++; return bi0.apply(this, arguments); };
  G.reevaluateBetrayal(); G.reevaluateBetrayal(); G.reevaluateBetrayal();
  T.ok('a low pantry re-asks each traveller once a day', calls === 2, String(calls));
  T.ok('and the starving prickly one turns; the warm one does not', G.partyBetrayalState(a).intent === true && G.partyBetrayalState(b).intent === false);
  v.pantryKcal = 50000; ps.betray = {}; calls = 0;
  G.reevaluateBetrayal();
  T.ok('a full pantry asks no one', calls === 0, String(calls));
  G.betrayalIntent = bi0;

  // 3-4. The sweep and the strike.
  let reev = 0, struck = [];
  const re0 = G.reevaluateBetrayal, nb0 = G.npcBetrays, opp0 = G.betrayalOpportunity, cue0 = G.betrayalCueCheck, lure0 = G.lureCheck;
  G.reevaluateBetrayal = function () { reev++; };
  G.betrayalCueCheck = () => {}; G.lureCheck = () => {};
  G.npcBetrays = vid => { struck.push(vid); };
  let opp = 60;
  G.betrayalOpportunity = () => opp;
  G.tbfight = null;
  ps.sweepSig = null;
  G.betrayalSweep(); G.betrayalSweep(); G.betrayalSweep();
  T.ok('the same scene is weighed once', reev === 1, String(reev));
  s.day = (s.day || 1) + 1;
  G.betrayalSweep();
  T.ok('a new day is a new scene', reev === 2, String(reev));
  s.health = 25;
  G.betrayalSweep();
  T.ok('your health dropping past a line is a new scene', reev === 3, String(reev));
  s.health = 100;
  // Strike: a planner past opportunity 70 strikes when opportunity + nerve reaches 85.
  ps.betray = { [a]: { intent: true, evaluated: true, suspicion: 0, cuesSeen: [] }, [b]: { intent: true, evaluated: true, suspicion: 0, cuesSeen: [] } };
  G.travelingWith = () => [b];
  temper[b] = 'steady'; needs(b).hunger = 10;
  const sweepAt = (o) => { opp = o; struck = []; ps.sweepSig = null; G.betrayalSweep(); return struck.slice(); };
  T.ok('a steady planner does not strike at opportunity 75', same(() => sweepAt(75), 6) && sweepAt(75).length === 0);
  T.ok('a steady planner strikes at 85', sweepAt(85).length === 1);
  temper[b] = 'bold';
  T.ok('a bold planner strikes at 75, every time', same(() => sweepAt(75), 6) && sweepAt(75).length === 1);
  temper[b] = 'cautious';
  T.ok('a cautious planner waits past 85', sweepAt(85).length === 0 && sweepAt(95).length === 1);
  T.ok('below opportunity 70 no one strikes', (temper[b] = 'bold', sweepAt(65).length === 0));
  G.reevaluateBetrayal = re0; G.npcBetrays = nb0; G.betrayalOpportunity = opp0; G.betrayalCueCheck = cue0; G.lureCheck = lure0;
  G.travelingWith = tw0;

  // 5. Temptation: they see you hungry.
  v.corruption = { [c]: 80, [d]: 60 };
  let near = [c, d];
  const w0 = G.witnesses;
  G.witnesses = () => near;
  const cap = G.kcalCap();
  const offers = () => (s.inventory || []).length;
  s.inventory = [];
  s.kcal = cap * 0.8; s._temptedHunger = false;
  G.temptTick();
  T.ok('fed: no offer', offers() === 0);
  s.kcal = cap * 0.1;
  G.temptTick(); G.temptTick(); G.temptTick();
  T.ok('hungry with a corrupt neighbour watching: one offer for that hunger', offers() === 1, String(offers()));
  const mem = JSON.stringify((G.getPerson(c) || {}).memories || G.state.village.memories || '');
  s.kcal = cap * 0.6; G.temptTick();
  s.kcal = cap * 0.1; G.temptTick();
  T.ok('eat past half full, and the next hunger is a new chance', offers() === 2, String(offers()));
  near = [];
  s.kcal = cap * 0.6; G.temptTick(); s.kcal = cap * 0.1; G.temptTick();
  T.ok('no corrupt neighbour in sight: no offer', offers() === 2, String(offers()));
  void mem;
  G.witnesses = w0;
  s.inventory = [];

  // 6. Plots brood.
  const bst = G.betrayalState();
  bst.plots = []; bst.brooding = null;
  const mb0 = G.motiveBetween, ra0 = G.recruitAccomplices, ap0 = G.armPlot;
  let armed = [];
  G.motiveBetween = (x, y) => ({ score: (x === e && y === f) ? 80 : 0, reasons: ['test'] });
  G.recruitAccomplices = () => [a, b];
  G.armPlot = (l, acc, tgt) => { armed.push([l, tgt, s.day]); };
  const plotDays = (tmp) => {
    temper[e] = tmp; armed = []; bst.brooding = null; bst.plots = [];
    const d0 = Math.max(10, s.day || 10);
    for (let k = 0; k < 5 && !armed.length; k++) { s.day = d0 + k; G.considerBetrayalPlot(); }
    return armed.length ? armed[0][2] - d0 + 1 : null;
  };
  T.ok('a bold ringleader arms the first day', plotDays('bold') === 1, String(plotDays('bold')));
  T.ok('a steady one on the second', plotDays('steady') === 2, String(plotDays('steady')));
  T.ok('a cautious one on the third', plotDays('cautious') === 3, String(plotDays('cautious')));
  // A grievance that breaks a day starts over.
  temper[e] = 'cautious'; armed = []; bst.brooding = null;
  s.day = 40; G.considerBetrayalPlot(); s.day = 42; G.considerBetrayalPlot(); s.day = 43; G.considerBetrayalPlot();
  T.ok('a broken spell of brooding starts over', armed.length === 0, JSON.stringify(armed));
  // Beloved and calm: a player-targeted plot never arms.
  G.motiveBetween = (x, y) => ({ score: (x === e && y === G.villagerId) ? 90 : 0, reasons: ['test'] });
  temper[e] = 'bold';
  for (const id of v.roster) v.trust[id] = 80;
  const jh0 = G.justiceHeat; G.justiceHeat = () => 0;
  armed = []; bst.brooding = null;
  for (let k = 0; k < 6; k++) { s.day = 50 + k; G.considerBetrayalPlot(); }
  T.ok('a beloved, calm player is never plotted against', armed.length === 0, JSON.stringify(armed));
  for (const id of v.roster) v.trust[id] = 20;
  armed = []; bst.brooding = null;
  for (let k = 0; k < 3; k++) { s.day = 60 + k; G.considerBetrayalPlot(); }
  T.ok('control: a distrusted player is', armed.length >= 1 && armed[0][1] === G.villagerId, JSON.stringify(armed));
  G.justiceHeat = jh0; G.motiveBetween = mb0; G.recruitAccomplices = ra0; G.armPlot = ap0;
  bst.plots = []; bst.brooding = null;

  // 7. Leadership friction.
  goal[c] = 'lead'; temper[c] = 'bold';
  v.contendArc = {}; v.heat = {}; v.frictionDay = {};
  for (const id of ids) if (id !== c) goal[id] = goal[id] || 'belong';
  near = [c];
  G.witnesses = () => near;
  const ma0 = G.mootAttends; let home = false;
  G.mootAttends = () => home; // you out in the world: only sight counts
  const heat = () => (v.heat || {})[c] || 0;
  s.day = 70; v.trust[c] = 30; v.challenge = null;
  G.leadershipFriction(a, 'patrol'); G.leadershipFriction(b, 'patrol'); G.leadershipFriction(d, 'patrol');
  T.ok('a bold contender bristles at every order they watch you give', heat() === 3, String(heat()));
  T.ok('and says it once that day (one trust cost, not three)', v.trust[c] === 28, String(v.trust[c]));
  T.ok('three orders over their head and they challenge you', !!v.challenge && v.challenge.cid === c, JSON.stringify(v.challenge));
  v.challenge = null;
  s.day = 71; near = [];
  G.leadershipFriction(a, 'patrol');
  T.ok('one who did not see it does not', heat() === 3, String(heat()));
  near = [c];
  G.leadershipFriction(a, 'patrol');
  T.ok('the next day they see it again and it stings again', heat() === 4 && v.trust[c] === 26, JSON.stringify([heat(), v.trust[c]]));
  v.challenge = null;
  s.day = 72; near = []; home = true;
  G.leadershipFriction(a, 'patrol');
  T.ok('both home at Haven, the order is given in front of them: it stings', heat() === 5, String(heat()));
  v.challenge = null;
  G.mootAttends = ma0;
  G.witnesses = w0;

  // 8. Naming.
  {
    const ev = { proposals: {} };
    const roster = [a, b, c, d];
    ev.proposals[a] = 'Greyback'; ev.proposals[b] = 'Greyback'; ev.proposals[c] = 'Old Teeth'; ev.proposals[d] = 'Old Teeth'; ev.proposals[G.villagerId] = 'Greyback';
    temper[c] = 'bold'; temper[d] = 'steady';
    const pa0 = G.pairAffinity; G.pairAffinity = () => 0;
    s.day = 100; ev.argueSince = null;
    const after = (days) => { for (let k = 0; k <= days; k++) { s.day = 100 + k; G.namingConverge(ev, roster); } return [ev.proposals[c], ev.proposals[d]]; };
    const r2 = after(2);
    T.ok('two days in, the holdouts still hold', r2[0] === 'Old Teeth' && r2[1] === 'Old Teeth', JSON.stringify(r2));
    const r3 = after(3);
    T.ok('a steady holdout comes round on day three; a bold one holds', r3[1] === 'Greyback' && r3[0] === 'Old Teeth', JSON.stringify(r3));
    const r12 = after(12);
    T.ok('the bold one comes round on day twelve', r12[0] === 'Greyback', JSON.stringify(r12));
    // A friend backing the name halves the hold.
    ev.proposals[c] = 'Old Teeth'; ev.argueSince = null;
    G.pairAffinity = (x, y) => ((x === c && y === a) || (x === a && y === c)) ? 40 : 0;
    const rf = after(6);
    T.ok('with a friend backing the name, the bold one comes round by day six', rf[0] === 'Greyback', JSON.stringify(rf));
    G.pairAffinity = pa0;
  }

  // 9. Obedience.
  {
    const gb0 = G.grievanceBetween;
    let griev = 0;
    G.grievanceBetween = () => griev;
    v.assignments = {};
    const ask = (id, trust) => { v.trust[id] = trust; v.asksToday = null; return G.checkObedience(id).ok; };
    temper[a] = 'steady'; needs(a).hunger = 10; needs(a).fear = 0;
    temper[b] = 'prickly'; needs(b).hunger = 10; needs(b).fear = 0;
    T.ok('a steady resident at trust 30 says yes, every time', same(() => ask(a, 30)) && ask(a, 30) === true);
    T.ok('a prickly one at trust 25 says no, every time', same(() => ask(b, 25)) && ask(b, 25) === false);
    T.ok('the same prickly one at trust 38 says yes', ask(b, 38) === true);
    T.ok('at trust 30 the prickly one says no where the steady one says yes', ask(b, 30) === false && ask(a, 30) === true);
    griev = 30;
    T.ok('a grievance against you turns the steady one at trust 30', ask(a, 30) === false);
    griev = 0;
    v.trust[a] = 30; v.asksToday = null;
    const seq = [G.checkObedience(a).ok, G.checkObedience(a).ok, G.checkObedience(a).ok, G.checkObedience(a).ok];
    T.ok('ask the same person again and again in a day and they stop saying yes', seq[0] === true && seq[seq.length - 1] === false, JSON.stringify(seq));
    G.grievanceBetween = gb0;
  }

  // 10. Moot attendance.
  {
    v.away = { [b]: { purpose: 'forage', sinceDay: s.day, duration: 3 } };
    v.health = Object.assign({}, v.health, { [a]: 100, [c]: 10, [d]: 100 });
    for (const id of [a, c, d]) { try { G.npcSetNode(id, 4, 4); } catch (er) { /* fixture */ } }
    try { G.npcSetNode(e, 2, 6); } catch (er) { /* fixture */ }
    v.health[e] = 100;
    T.ok('home and on their feet: at the moot', G.mootAttends(a) === true && G.mootAttends(d) === true);
    T.ok('away on a trip: not at the moot', G.mootAttends(b) === false);
    T.ok('badly hurt: not at the moot', G.mootAttends(c) === false);
    T.ok('out at another node: not at the moot', G.mootAttends(e) === false);
    const cs = { accused: [f], belief: {}, bribes: [], exposedBribes: [] };
    const t1 = G.tallyVotes(cs, false), t2 = G.tallyVotes(cs, false);
    T.ok('the same people come every time', JSON.stringify(t1.present) === JSON.stringify(t2.present) && t1.present.includes(a) && !t1.present.includes(b) && !t1.present.includes(c), JSON.stringify(t1.present));
    s.insideHaven = true;
    T.ok('you are at the moot when you are home', G.tallyVotes(cs, false).playerVoter === true);
    s.insideHaven = false;
    const pt0 = G.playerTile; G.playerTile = () => ({ type: 'forest_floor' });
    T.ok('and not when you are out', G.tallyVotes(cs, false).playerVoter === false);
    G.playerTile = pt0;
    v.away = {};
  }

  // 11. Theft confrontation.
  {
    const trustAt = {};
    const run = (wit) => {
      G.witnesses = () => wit;
      Object.assign(v.trust, trustAt);
      const day = s.day; v['theftConf' + day] = {};
      // the confronter is the one who remembers calling you out
      let who = null; const rem0 = G.remember;
      G.remember = (id, kind) => { if (kind === 'confronted_theft') who = id; };
      try { G.theftConfrontation(6000); } finally { G.remember = rem0; }
      run.who = who;
      return who != null;
    };
    const tr0 = G.takeRate7; G.takeRate7 = () => 0;
    const gb0 = G.grievanceBetween; G.grievanceBetween = () => 0;
    temper[a] = 'bold'; trustAt[a] = 20; needs(a).hunger = 80; needs(a).fear = 0;
    temper[b] = 'gentle'; trustAt[b] = 70; needs(b).hunger = 10; needs(b).fear = 0;
    T.ok('a bold, hungry witness calls out a big take, every time', run([a]) && run([a]) && run([a]));
    T.ok('a gentle witness who trusts you lets it slide, every time', !run([b]) && !run([b]) && !run([b]));
    needs(a).fear = 90; temper[a] = 'cautious'; needs(a).hunger = 10; trustAt[a] = 40;
    T.ok('a frightened cautious witness keeps quiet', !run([a]));
    temper[a] = 'bold'; needs(a).fear = 0; needs(a).hunger = 80; trustAt[a] = 20;
    run([b, a]);
    T.ok('with both watching, the one with the nerve speaks', run.who === a, String(run.who));
    G.takeRate7 = tr0; G.grievanceBetween = gb0; G.witnesses = w0;
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
