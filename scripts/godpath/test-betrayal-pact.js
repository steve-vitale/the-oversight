// test-betrayal-pact.js: C42 (Steve 2026-12-28, two traitors striking
// together: "Yes, with a tell beforehand."). Two companions who both plan to turn on you and hold
// nothing much against each other speak of it, you see them do it (the tell),
// and on a later sweep, when one strikes, the other strikes beside them. No
// roll: who they are and who walks with you decide.
//
// Usage: node scripts/godpath/test-betrayal-pact.js [seed]
const K = require('./lib');
const T = K.reporter('Two plotters strike together, with a tell first');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 4);
  T.ok('a village to work with', ids.length >= 4, String(ids.length));
  const [a, b, c] = ids;
  const hasPact = typeof G.betrayalPactCheck === 'function';
  const temper = {};
  const t0 = G.npcTemper.bind(G);
  G.npcTemper = id => temper[id] || t0(id);
  temper[a] = 'bold'; temper[b] = 'bold'; temper[c] = 'warm';
  // The moment is held still so only the pact decides.
  let opp = 60;
  G.betrayalOpportunity = () => opp;
  const cue0 = G.betrayalCueCheck;
  G.reevaluateBetrayal = () => {}; G.betrayalCueCheck = () => {}; G.lureCheck = () => {};
  const grudge = {};
  const gb0 = G.grievanceBetween.bind(G);
  G.grievanceBetween = (x, y, k) => (grudge[x + '>' + y] || 0) + gb0(x, y, k);
  const said = [];
  const say0 = G.say.bind(G);
  G.say = (m) => { said.push(String(m)); return say0(m); };
  const setup = (party, plotters) => {
    if (G.tbfight) G.tbfight = null;
    s.health = 100; s.mx = 4; s.my = 4;
    v.party = party.slice(); v.followers = [];
    v.betray = {};
    for (const id of party) v.betray[id] = { intent: plotters.includes(id), evaluated: true, suspicion: 0, cuesSeen: [] };
    v.pact = null; v.sweepSig = null;
    said.length = 0;
  };
  const sweep = (o) => { opp = o; v.sweepSig = null; s.day = (s.day || 1) + 1; G.betrayalSweep(); };
  const hostiles = () => ((G.tbfight || {}).fighters || []).filter(x => x.kind === 'hostile').map(x => x.villagerId).sort();
  const tell = () => said.find(m => m.includes('heads together')) || null;

  // 1. Two plotters walking with you: they speak of it, and you see it.
  setup([a, b, c], [a, b]);
  sweep(60);
  const p1 = v.pact;
  T.ok('two plotters with nothing between them speak of it on a quiet sweep', !!(p1 && [p1.a, p1.b].sort().join() === [a, b].sort().join()), JSON.stringify(p1));
  T.ok('and you see it: the tell names them both', !!tell() && tell().includes(G.displayName(a)) && tell().includes(G.displayName(b)), String(tell()));
  T.ok('nobody strikes on a poor moment', !G.tbfight);
  T.ok('the tell is given once, not every sweep', (said.length = 0, sweep(60), !tell() && !!v.pact));

  // 2. A later sweep, the moment is right: both strike.
  said.length = 0;
  sweep(90);
  T.ok('when one strikes, the one they spoke with strikes beside them', JSON.stringify(hostiles()) === JSON.stringify([a, b].sort()), JSON.stringify(hostiles()));
  T.ok('the fight knows both betrayers', !!(G.tbfight && G.tbfight.betrayers && G.tbfight.betrayers.length === 2), JSON.stringify(G.tbfight && G.tbfight.betrayers));
  T.ok('the loyal one stands with you', ((G.tbfight || {}).fighters || []).some(x => x.kind === 'villager' && x.villagerId === c));
  T.ok('both are out of the party', !v.party.includes(a) && !v.party.includes(b) && v.party.includes(c), JSON.stringify(v.party));
  T.ok('the strike says the second is in it', said.some(m => m.includes('planned this together')));
  T.ok('each betrayer stands on their own tile', (() => { const h = ((G.tbfight || {}).fighters || []); const k = h.map(x => x.mx + ',' + x.my); return new Set(k).size === k.length; })());

  // 3. Spoken of on this very sweep: no tell has come yet, so one strikes alone.
  setup([a, b, c], [a, b]);
  sweep(90);
  T.ok('a pact spoken of on the striking sweep: the tell comes, one strikes alone', !!tell() && hostiles().length === 1, JSON.stringify(hostiles()));

  // 4. A grudge between them: no pact, no tell; the strike is a lone one.
  setup([a, b, c], [a, b]);
  grudge[b + '>' + a] = 25;
  sweep(60);
  T.ok('control: with a grudge between them they never speak of it', !v.pact && !tell(), JSON.stringify(v.pact));
  sweep(90);
  T.ok('and strike alone', hostiles().length === 1, JSON.stringify(hostiles()));
  grudge[b + '>' + a] = 0;

  // 5. One plotter alone: no one to speak with.
  setup([a, c], [a]);
  sweep(60);
  T.ok('one plotter has no one to speak with', !v.pact && !tell());

  // 5b. On the sweep the tell comes, it is what you see: neither plotter
  // also gives a lone cue (the real cue check runs here).
  G.betrayalCueCheck = cue0;
  setup([a, b, c], [a, b]);
  G.playerSharp = () => true;
  sweep(60);
  T.ok('the sweep the tell comes gives no lone cue from either plotter', !!tell() && said.filter(m => m.startsWith('👁')).length === 1, JSON.stringify(said.filter(m => m.startsWith('👁'))));
  G.betrayalCueCheck = () => {};

  // 6. Same scene, same people, same answer.
  const run = () => { setup([a, b, c], [a, b]); sweep(60); sweep(90); return JSON.stringify(hostiles()); };
  const r0 = run();
  T.ok('the same people in the same scene do the same thing, every time', [1, 2, 3, 4].every(() => run() === r0), r0);

  T.ok('the game has the pact', hasPact);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
