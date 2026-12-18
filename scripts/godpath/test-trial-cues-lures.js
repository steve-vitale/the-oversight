// test-trial-cues-lures.js: THE TRIAL ROOM, THE CUES AND THE LURES ARE
// CAUSES NOW (dice census, 2026-12-18; the dice D8 left: tallyVotes'
// trialSwing / noise / wild day, betrayalCueCheck's 18% and 50% coins,
// lureCheck's 20% coin). Each claim pins one cause and a contrast, and
// repeats the call to show no coin is left.
//   1. trialRoomRaw: a killing or an exile within TRIAL_RAW_DAYS leaves the
//      room raw; nothing else does, and an older one has cooled
//   2. conductTrial passes the raw room to the count; the count draws no
//      random number and a raw room convicts a case a calm room acquits
//   3. trialVoterLean: temperament, a grievance against the accused
//      (capped), an empty belly on a food charge
//   4. betrayalCueCheck: a plotter weighing the moment gives a cue, once a
//      day; a composed one only at a good moment; the cue fits the scene;
//      you see it when sharp, when it is blatant, or once you have caught
//      them before
//   5. lureCheck: days at Haven with you up to lurePatience, then the ask;
//      the line is what is on their mind
//   6. the petition moot: who is at the fire is mootAttends, not a coin
// Usage: node scripts/godpath/test-trial-cues-lures.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Trial room, cues and lures come from causes');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 6);
  T.ok('a village to work with', ids.length >= 6, String(ids.length));
  const [a, b, c, d, e, f] = ids;
  const temper = {};
  const t0 = G.npcTemper.bind(G);
  G.npcTemper = id => temper[id] || t0(id);
  const needs = id => G.npcNeeds(id);
  const counting = (fn) => { const R0 = Math.random; let n = 0; Math.random = () => { n++; return R0(); }; try { fn(); } finally { Math.random = R0; } return n; };

  // 1. The raw room.
  {
    const bs = G.betrayalState();
    bs.trauma = [];
    T.ok('no trauma: the room is calm', G.trialRoomRaw() === false);
    bs.trauma = [{ day: s.day, kind: 'killed' }];
    T.ok('a killing today: the room is raw', G.trialRoomRaw() === true);
    bs.trauma = [{ day: s.day - 2, kind: 'exile' }];
    T.ok('an exile two days back: still raw', G.trialRoomRaw() === true);
    bs.trauma = [{ day: s.day - 3, kind: 'exile' }];
    T.ok('three days back: it has cooled', G.trialRoomRaw() === false);
    bs.trauma = [{ day: s.day, kind: 'quarrel' }];
    T.ok('a fresh trauma that is no death or exile: calm', G.trialRoomRaw() === false);
    bs.trauma = [];
  }

  // 2-3. The count.
  const pa0 = G.pairAffinity, vm0 = G.villageMood, sw0 = G.switchboardTalkerCost, gb0 = G.grievanceBetween, ma0 = G.mootAttends;
  const five = new Set([a, b, c, d, e]);
  G.pairAffinity = () => 0; G.villageMood = () => 0; G.switchboardTalkerCost = () => false; G.mootAttends = id => five.has(id);
  let griev = {};
  G.grievanceBetween = (x, y) => griev[x + '>' + y] || 0;
  {
    v.groups = [];
    for (const id of [a, b, c, d, e]) { temper[id] = 'steady'; needs(id).hunger = 10; }
    const mk = (belief, charge) => ({ accused: [f], belief: Object.fromEntries([a, b, c, d, e].map(id => [id, belief])), bribes: [], exposedBribes: [], charge: charge || 'assault' });
    const cs = mk(20);
    let calm, raw;
    const draws = counting(() => { calm = G.tallyVotes(cs, false); raw = G.tallyVotes(cs, true); });
    T.ok('the count draws no random number', draws === 0, String(draws));
    T.ok('a case the calm room acquits, a raw room convicts', calm.guilty === 0 && raw.guilty === 5, JSON.stringify([calm.guilty, raw.guilty]));
    T.ok('and the same room votes the same every time', JSON.stringify(G.tallyVotes(cs, true).votes) === JSON.stringify(raw.votes) && JSON.stringify(G.tallyVotes(cs, false).votes) === JSON.stringify(calm.votes));
    // conductTrial hands the raw room to the count.
    const tv0 = G.tallyVotes; let seen = [];
    G.tallyVotes = function (cc, w) { seen.push(w); return tv0.apply(this, arguments); };
    const ft0 = G.finishTrial; G.finishTrial = () => ({ stub: true });
    const ex0 = s.exiled; s.exiled = true; // no player vote: the count runs alone
    G.betrayalState().trauma = [];
    G.conductTrial(mk(20));
    G.betrayalState().trauma = [{ day: s.day, kind: 'killed' }];
    const craw = mk(20); G.conductTrial(craw);
    G.betrayalState().trauma = [];
    s.exiled = ex0; G.finishTrial = ft0; G.tallyVotes = tv0;
    T.ok('conductTrial: calm after nothing, raw after a killing', JSON.stringify(seen) === JSON.stringify([false, true]) && craw.trial.wildDay === true, JSON.stringify(seen));
    // 3. The voter's own lean.
    temper[a] = 'prickly'; temper[b] = 'warm'; temper[c] = 'steady';
    const cs0 = mk(0);
    T.ok('temperament: the prickly lean to guilty, the warm to acquit, the steady neither', G.trialVoterLean(a, cs0) === -6 && G.trialVoterLean(b, cs0) === 6 && G.trialVoterLean(c, cs0) === 0, JSON.stringify([G.trialVoterLean(a, cs0), G.trialVoterLean(b, cs0), G.trialVoterLean(c, cs0)]));
    griev[c + '>' + f] = 30;
    T.ok('a grievance against the accused leans guilty (30 -> -10)', G.trialVoterLean(c, cs0) === -10, String(G.trialVoterLean(c, cs0)));
    griev[c + '>' + f] = 90;
    T.ok('and it is capped (90 -> -15)', G.trialVoterLean(c, cs0) === -15, String(G.trialVoterLean(c, cs0)));
    griev = {};
    needs(c).hunger = 80;
    T.ok('a hungry voter leans guilty on a theft charge, not on another', G.trialVoterLean(c, mk(0, 'theft')) === -5 && G.trialVoterLean(c, mk(0, 'assault')) === 0);
    needs(c).hunger = 10;
    // The lean moves a vote: a warm voter with a weak case against acquits; a grudge convicts.
    temper[d] = 'warm'; griev[d + '>' + f] = 60;
    const t3 = G.tallyVotes(mk(-3), false);
    const vd = t3.votes.find(x => x.vid === d), vb = t3.votes.find(x => x.vid === b);
    T.ok('on a weak case: the warm voter acquits, the warm one with a grudge convicts', vb.vote === 'acquit' && vd.vote === 'guilty', JSON.stringify([vb, vd]));
    griev = {};
  }
  G.pairAffinity = pa0; G.villageMood = vm0; G.switchboardTalkerCost = sw0; G.grievanceBetween = gb0;

  // 4. Cues.
  const tw0 = G.travelingWith, op0 = G.betrayalOpportunity, sh0 = G.playerSharp, say0 = G.say;
  let opp = 50, sharp = false; const said = [];
  G.travelingWith = () => [a];
  G.betrayalOpportunity = () => opp;
  G.playerSharp = () => sharp;
  G.say = function (m) { said.push(String(m)); return say0.apply(this, arguments); };
  const ps = G.partyState();
  const fresh = () => { ps.betray = {}; const bs = G.partyBetrayalState(a); bs.intent = true; return bs; };
  const foodRow = (n) => ({ name: 'Trail mix', units: n, kcal: 150, kcalEach: 150, kg: 0.1 });
  {
    temper[a] = 'bold'; s.health = 100; s.inventory = [];
    let bs = fresh();
    const draws = counting(() => G.betrayalCueCheck());
    T.ok('a bold plotter weighing the moment gives a cue, no draw', bs.cuesSeen.length === 1 && draws === 0, JSON.stringify([bs.cuesSeen, draws]));
    G.betrayalCueCheck(); G.betrayalCueCheck();
    T.ok('one cue a day', bs.cuesSeen.length === 1, JSON.stringify(bs.cuesSeen));
    s.day += 1; G.betrayalCueCheck(); s.day -= 1;
    T.ok('the next day, another', bs.cuesSeen.length === 2, JSON.stringify(bs.cuesSeen));
    bs = fresh(); opp = 0; G.betrayalCueCheck();
    T.ok('no moment worth weighing (opportunity 0): no cue', bs.cuesSeen.length === 0);
    temper[a] = 'cautious'; opp = 50; bs = fresh(); G.betrayalCueCheck();
    T.ok('a composed (cautious) plotter hides it at a middling moment', bs.cuesSeen.length === 0);
    opp = 80; bs = fresh(); G.betrayalCueCheck();
    T.ok('and shows it at a good one', bs.cuesSeen.length === 1);
    temper[a] = 'bold'; opp = 50;
    s.health = 40; bs = fresh(); G.betrayalCueCheck();
    T.ok('you are hurt: the cue is the rock', bs.cuesSeen[0] === 3, JSON.stringify(bs.cuesSeen));
    s.health = 100; s.inventory = [foodRow(6)]; bs = fresh(); G.betrayalCueCheck();
    T.ok('you carry food: the cue is your pack', bs.cuesSeen[0] === 0, JSON.stringify(bs.cuesSeen));
    s.inventory = []; bs = fresh(); said.length = 0; G.betrayalCueCheck();
    T.ok('otherwise the treeline, and a subtle cue goes unseen by a dull mind', bs.cuesSeen[0] === 1 && !said.some(l => /^\u{1F441}/u.test(l)), JSON.stringify(bs.cuesSeen));
    sharp = true; bs = fresh(); said.length = 0; G.betrayalCueCheck();
    T.ok('a sharp mind sees the subtle cue', said.some(l => /^\u{1F441}/u.test(l)));
    sharp = false; s.health = 40; bs = fresh(); said.length = 0; G.betrayalCueCheck();
    T.ok('the rock is blatant: seen without a sharp mind', bs.cuesSeen[0] === 3 && said.some(l => /^\u{1F441}/u.test(l)));
    s.health = 100; s.day += 1; said.length = 0; G.betrayalCueCheck(); s.day -= 1;
    T.ok('caught once, the subtle cue after it is seen too', bs.cuesSeen[1] === 1 && said.some(l => /^\u{1F441}/u.test(l)), JSON.stringify(bs.cuesSeen));
  }

  // 5. Lures.
  const pt0 = G.playerTile, dk0 = G.npcDark, pd0 = G.pantryDaysEstimate;
  let tile = { type: 'haven' }, dark = null, pantryDays = 30;
  G.playerTile = () => tile;
  G.npcDark = () => dark;
  G.pantryDaysEstimate = () => pantryDays;
  {
    temper[a] = 'steady'; needs(a).hunger = 10;
    T.ok('lurePatience: steady 3, bold 2, cautious 4', G.lurePatience(a) === 3 && (temper[a] = 'bold', G.lurePatience(a) === 2) && (temper[a] = 'cautious', G.lurePatience(a) === 4));
    temper[a] = 'bold'; dark = { kind: 'malicious' }; needs(a).hunger = 90;
    T.ok('a malicious, starving bold one: the floor of 1', G.lurePatience(a) === 1, String(G.lurePatience(a)));
    dark = null; needs(a).hunger = 10; temper[a] = 'steady';
    const day0 = s.day;
    let bs = fresh(); delete ps.lure; said.length = 0;
    const draws = counting(() => { G.lureCheck(); G.lureCheck(); });
    T.ok('day 1 at Haven (asked twice): no lure, no draw', !ps.lure && bs.lureDays === 1 && draws === 0, JSON.stringify([bs.lureDays, draws]));
    s.day = day0 + 1; G.lureCheck();
    T.ok('day 2: still no lure', !ps.lure && bs.lureDays === 2);
    s.day = day0 + 2; G.lureCheck();
    T.ok('day 3 (a steady one\'s patience): the lure, "found something"', !!ps.lure && ps.lure.vid === a && said.some(l => /found something/.test(l)));
    delete ps.lure; bs = fresh(); s.day = day0;
    tile = { type: 'forest_floor' }; G.lureCheck();
    T.ok('away from Haven: the days do not count', !(bs.lureDays > 0));
    tile = { type: 'haven' };
    temper[a] = 'anxious'; bs = fresh(); bs.lureDays = 3; said.length = 0; G.lureCheck();
    T.ok('an anxious plotter asks for air', !!ps.lure && said.some(l => /need air/.test(l)), said.join(' | '));
    delete ps.lure; pantryDays = 2; temper[a] = 'steady'; bs = fresh(); bs.lureDays = 2; said.length = 0; G.lureCheck();
    T.ok('an emptying pantry: the cache line', !!ps.lure && said.some(l => /cache/.test(l)), said.join(' | '));
    delete ps.lure; s.day = day0;
  }
  G.playerTile = pt0; G.npcDark = dk0; G.pantryDaysEstimate = pd0;
  G.travelingWith = tw0; G.betrayalOpportunity = op0; G.playerSharp = sh0; G.say = say0;

  // 6. The petition moot.
  {
    const home = new Set([a, b, c]);
    G.mootAttends = id => home.has(id);
    G.state.pendingPetition = { id: 'p-test', petitioners: [{ name: 'Ada Stone' }], cause: 'peaceful' };
    const hr0 = G.havenRoom; G.havenRoom = () => 3;
    const r1 = G.conductPetitionMoot('p-test');
    const present1 = (G.state.pendingPetition.vote || r1 || {}).present;
    G.state.pendingPetition = { id: 'p-test2', petitioners: [{ name: 'Ada Stone' }], cause: 'peaceful' };
    const r2 = G.conductPetitionMoot('p-test2');
    const present2 = (G.state.pendingPetition.vote || r2 || {}).present;
    T.ok('the petition moot is those at the fire (3 home), every time', present1 === 3 && present2 === 3, JSON.stringify([present1, present2]));
    G.havenRoom = hr0; G.state.pendingPetition = null;
    // each voter's lean is causes, not a coin (was R() * 20 - 10)
    const pet = { cause: 'peaceful', originName: 'Ashford', petitioners: [] };
    const nd = G.npcNeeds(a), h0 = nd.hunger, f0 = nd.fear;
    const gp0 = G.getPerson;
    nd.hunger = 50; nd.fear = 0;
    const base = G._vaPetitionLean(a, pet);
    nd.hunger = 85;
    const hungry = G._vaPetitionLean(a, pet);
    nd.hunger = 50; nd.fear = 70;
    const afraid = G._vaPetitionLean(a, pet);
    nd.fear = 0;
    G.getPerson = id => (id === a ? Object.assign({}, gp0.call(G, id) || {}, { homeVillage: 'Ashford' }) : gp0.call(G, id));
    const kin = G._vaPetitionLean(a, pet);
    const rolls = counting(() => { G._vaPetitionScore(a, pet, 10, 0); G._vaPetitionScore(a, pet, 10, 0); });
    const same = G._vaPetitionScore(a, pet, 10, 0) === G._vaPetitionScore(a, pet, 10, 0);
    G.getPerson = gp0; nd.hunger = h0; nd.fear = f0;
    T.ok('a petition voter leans from causes: belly, nerves, a tie to the petitioners\' village', hungry === base - 6 && afraid === base - 5 && kin === base + 10, JSON.stringify({ base, hungry, afraid, kin }));
    T.ok('the petition score draws no random number and repeats', rolls === 0 && same, String(rolls));
  }
  G.mootAttends = ma0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
