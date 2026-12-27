#!/usr/bin/env node
// test-send-home.js: someone with you costs Haven work only when their work
// really goes undone, and then you can send them home to help (party.js
// partyNoteMissedDawn, partyWorkUndone, partyCostLine, sendHome,
// sendHomeHoldWhy, sendHomeRefusal, sendHomeTripMade, dismissFromParty;
// havenLife.js the person card). Rebuilt w12 2026-12-26 (proposal
// c7713ef000 as approved): the hold ends with its cause, and the refusal
// reads the same cause.
// Agent decision 2026-12-25 after seed 89334: a follower became a party
// member without being asked and stood beside the bearer twelve days while
// Haven starved; nothing said what that cost and nothing could send him home.
'use strict';
const K = require('./lib');
const T = K.reporter('test-send-home');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const H = { x: v.px ?? 4, y: v.py ?? 4 };
  G.map.px = H.x; G.map.py = H.y;
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead).slice(0, 4);
  T.ok('four residents to work with', people.length === 4, String(people.length));
  const [a, b, c, d] = people;
  const first = id => { const r = G.firstRef(id); return r.indexOf(',') >= 0 ? r + ',' : r; };
  const said = [];
  const say0 = G.say;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const temper0 = G.npcTemper;
  const tempers = {};
  G.npcTemper = function (id) { return tempers[id] || temper0.call(this, id); };
  const goal0 = G.npcGoal;
  G.npcGoal = function (id) { return people.includes(id) ? 'belong' : goal0.call(this, id); };
  const fill = () => { v.pantry = []; G.stockPantry(400000, 'Foraged food', { foodKind: 'plant' }); };
  const bare = () => { v.pantry = []; };
  v.trust = v.trust || {};
  for (const id of people) v.trust[id] = 70;
  v.health = v.health || {}; v.sick = {};
  for (const id of people) v.health[id] = 100;
  const noMedic = () => { for (const id of (v.roster || [])) { const p = G.getPerson(id); if (p && id !== G.villagerId) p.formerOccupation = 'clerk'; } v.medicDuty = null; };
  noMedic();
  const day = () => G.state.scholar.day || 0;
  const follow = (id) => { v.followMind = v.followMind || {}; v.followMind[id] = 1; said.length = 0; G.followerCheck(); return (v.followers || []).includes(id); };

  // dawns away with you: the real path once (objMaybeDepart, away from
  // Haven at dawn), then set directly
  const missed = (id, n) => { v.missedDawns = v.missedDawns || {}; v.missedDawns[id] = []; for (let i = n - 1; i >= 0; i--) v.missedDawns[id].push(day() - i); };
  // PREPARED belief: what the stores read to each person (objResourceBelief)
  const beliefs = {};
  const belief0 = G.objResourceBelief;
  G.objResourceBelief = function (id) { return id in beliefs ? (beliefs[id] == null ? { unknown: true } : { pantryDays: beliefs[id] }) : belief0.apply(this, arguments); };

  T.section('1. what it costs: said only when the work really goes undone');
  G.state.systemArrived = false;
  v.followers = []; v.party = []; v.lastWork = {}; v.missedDawns = {};
  T.ok('a follower with no work on record joins with no cost line', follow(a) && !said.some(s => s.includes('is with you')), JSON.stringify(said));
  // the work they last went out to do is recorded where they set out
  v.followers = [];
  fill();
  v.nodePos = v.nodePos || {}; v.nodePos[b] = { nx: H.x, ny: H.y }; if (v.away) delete v.away[b];
  Object.assign(G.objOf(b), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: H.x, ty: Math.max(0, H.y - 1), companion: null, targetVid: null, solo: true, tightened: false });
  const danger0 = G.objDanger;
  G.objDanger = function () { return { verdict: 'go' }; };
  G.objMaybeDepart(b, G.npcNode(b), true, H.x, H.y);
  G.objDanger = danger0;
  T.ok('setting out to forage is recorded as their work', ((v.lastWork || {})[b] || {}).kind === 'FORAGE', JSON.stringify((v.lastWork || {})[b]));
  if (v.away) delete v.away[b];
  v.nodePos[b] = { nx: H.x, ny: H.y };
  T.ok('a forager who has lost no dawns with you: no line (their trips go on)', follow(b) && !said.some(s => s.includes('is with you')), JSON.stringify(said));
  // away from Haven with you at dawn: a day of their own lost
  const dp0 = G.dayPart;
  G.dayPart = 0; G.objMaybeDepart(b, G.npcNode(b), false, H.x, H.y);
  G.dayPart = 1; G.objMaybeDepart(b, G.npcNode(b), false, H.x, H.y);
  G.dayPart = dp0;
  T.ok('away at dawn with you: the dawn is counted once, a later part is not', ((v.missedDawns || {})[b] || []).length === 1, JSON.stringify(v.missedDawns));
  T.ok('at home at dawn: nothing counted', (() => { const n0 = ((v.missedDawns || {})[a] || []).length; G.dayPart = 0; v.followers = [a, b]; G.objMaybeDepart(a, G.npcNode(a), true, H.x, H.y); G.dayPart = dp0; return ((v.missedDawns || {})[a] || []).length === n0; })());
  T.ok('one dawn lost: still no line', G.partyCostLine(b) === null, String(G.partyCostLine(b)));
  missed(b, 2);
  T.ok('two dawns lost, a forager: the line names the foraging nobody does', G.partyCostLine(b) === `While ${first(b)} is with you, nobody goes foraging in their place.`, String(G.partyCostLine(b)));
  v.missedDawns[b] = [day() - 9, day() - 8];
  T.ok('dawns from more than a week ago are not counted', G.partyCostLine(b) === null, String(G.partyCostLine(b)));
  missed(a, 3); delete v.lastWork[a];
  T.ok('dawns lost by someone who made no food trips: no line', G.partyCostLine(a) === null);
  v.followers = []; v.missedDawns = {};

  // the only medic
  G.getPerson(c).formerOccupation = 'nurse';
  v.medicDuty = c;
  const eligible = people.filter(id => G.isMedicDutyEligible(id));
  T.ok('one medic at Haven', eligible.length === 1 && eligible[0] === c, JSON.stringify(eligible));
  missed(c, 1);
  T.ok('the only medic, gone with you, nobody hurt: no line', G.partyCostLine(c) === null, String(G.partyCostLine(c)));
  if (v.away) delete v.away[a];
  v.health[a] = 50;
  T.ok('someone at Haven under 70: the sickroom is named', G.partyCostLine(c) === `While ${first(c)} is with you, nobody keeps the sickroom while you are out.`, String(G.partyCostLine(c)));
  G.getPerson(d).formerOccupation = 'nurse';
  T.ok('with a second medic at Haven the sickroom is not named', G.partyCostLine(c) === null, String(G.partyCostLine(c)));
  G.getPerson(d).formerOccupation = 'clerk';
  v.missedDawns = {};
  T.ok('never gone with you: the sickroom is not named', G.partyCostLine(c) === null);
  v.health[a] = 100;

  T.section('2. the button only when the line is true');
  v.party = []; v.followers = [b, a]; missed(b, 2); v.lastWork[b] = { kind: 'FORAGE', day: day() - 2 };
  const row = id => (G.havenPersonActs(id) || []).find(x => x.id === 'sendhome');
  T.ok('their work goes undone: the row, its sub the same plain line', !!row(b) && row(b).sub === G.partyCostLine(b), JSON.stringify(row(b)));
  T.ok('a follower whose work is not missed: no row', !row(a), JSON.stringify(row(a)));
  T.ok('the classic card: the button only with the line', (() => { const sa = G.state.systemArrived; G.state.systemArrived = false; try { return String(G.partyButtonHtml(b)).includes('data-act="sendHome"') && !String(G.partyButtonHtml(a)).includes('data-act="sendHome"'); } finally { G.state.systemArrived = sa; } })());
  T.ok('sendHome refuses when Haven is not missing their work', G.sendHome(a).ok === false && (v.followers || []).includes(a));

  T.section('3. the hold follows its cause, and the refusal reads the same cause');
  tempers[b] = 'warm';
  beliefs[b] = 1.5;
  const t0 = v.trust[b];
  said.length = 0;
  const r = G.sendHome(b);
  T.ok('sent home for food, owing the 2 trips they missed', r.ok && r.need === 'food' && v.sentHome[b].owed === 2 && v.sentHome[b].made === 0 && v.sentHome[b].storesDays === 1.5, JSON.stringify(v.sentHome[b]));
  T.ok('no trust lost', v.trust[b] === t0);
  T.ok('their words, shaped by who they are', said.some(s => s.includes(`You send ${G.firstRef(b)} home to help.`) && s.includes('Be careful out there')), JSON.stringify(said));
  T.ok('asked along: "two more runs", and the stores look no better to them', G.sendHomeRefusal(b) === `"Not yet. I've two more runs to make for the pantry first, and the stores look no better than when I left."`, String(G.sendHomeRefusal(b)));
  T.ok('they do not follow while it holds', !follow(b));
  // a trip made from Haven, through the real departure
  if (v.away) delete v.away[b];
  v.nodePos[b] = { nx: H.x, ny: H.y };
  Object.assign(G.objOf(b), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: H.x, ty: Math.max(0, H.y - 1), companion: null, targetVid: null, solo: true, tightened: false });
  G.objDanger = function () { return { verdict: 'go' }; };
  G.objMaybeDepart(b, G.npcNode(b), true, H.x, H.y);
  G.objDanger = danger0;
  if (v.away) delete v.away[b];
  T.ok('one trip made: "one more run"', /one more run to make/.test(String(G.sendHomeRefusal(b))), String(G.sendHomeRefusal(b)));
  G.sendHomeTripMade(b, 'VISIT');
  T.ok('a visit is not a food trip', v.sentHome[b].made === 1);
  beliefs[b] = null;
  T.ok('stores they cannot read: no word about them, the trips still hold', G.sendHomeRefusal(b) === `"Not yet. I've one more run to make for the pantry first."`, String(G.sendHomeRefusal(b)));
  beliefs[b] = 2.5;
  T.ok('the stores read better to them than when they were sent: free', !G.sendHomeHolds(b) && !(v.sentHome || {})[b]);
  T.ok('and they follow again', follow(b));
  v.followers = [];
  // the trips end it too, and the most owed is 3
  v.followers = [b]; missed(b, 6); beliefs[b] = 1;
  G.sendHome(b);
  T.ok('six dawns missed: they owe 3 trips, the most', v.sentHome[b].owed === 3, JSON.stringify(v.sentHome[b]));
  G.sendHomeTripMade(b, 'HUNT'); G.sendHomeTripMade(b, 'FISH');
  T.ok('two made: still held', G.sendHomeHolds(b));
  G.sendHomeTripMade(b, 'TRAPS');
  T.ok('three made: free, though the stores look no better', !G.sendHomeHolds(b));
  // words and hold cannot part: over many states the refusal is said exactly when the hold holds
  let parted = 0;
  for (const owed of [0, 1, 2, 3]) for (const made of [0, 1, 2, 3]) for (const now of [null, 1, 2, 3]) {
    v.sentHome = { [b]: { need: 'food', owed, made, storesDays: 2, day: day() } };
    beliefs[b] = now;
    const why = G.sendHomeHoldWhy(b), words = G.sendHomeRefusal(b);
    if (!!why.holds !== !!words) parted++;
    if (words && /no better/.test(words) !== !!why.storesNoBetter) parted++;
    if (words && !new RegExp((why.runsLeft === 1 ? 'one more run' : (['', '', 'two', 'three'][why.runsLeft]) + ' more runs')).test(words)) parted++;
  }
  T.ok('the refusal and the hold read one cause in every state', parted === 0, String(parted));
  v.sentHome = {};
  // through the party invite
  G.state.systemArrived = true; G.state.scholar.codexUnlocked = true; v.partyUnlocked = true;
  v.party = []; v.followers = [];
  v.sentHome = { [b]: { need: 'food', owed: 2, made: 0, storesDays: 2, day: day() } }; beliefs[b] = 2;
  said.length = 0;
  const inv = G.inviteToParty(b);
  T.ok('asked into the party while held: refused in the hold\'s own words', !inv.ok && inv.msg === G.sendHomeRefusal(b) && said.some(s => s.includes(inv.msg)), JSON.stringify({ inv, said: said.slice(-2) }));
  v.sentHome = {};
  // the sickroom
  v.party = []; v.followers = [c]; missed(c, 1); v.health[d] = 50;
  const rs = G.sendHome(c);
  T.ok('the only medic sent home for the sickroom', rs.ok && rs.need === 'sickroom', JSON.stringify(rs));
  T.ok('asked along: they name who needs tending', G.sendHomeRefusal(c) === `"Not while ${G.firstRef(d)} still needs tending."`, String(G.sendHomeRefusal(c)));
  v.health[d] = 100;
  T.ok('nobody needs tending: free', !G.sendHomeHolds(c));
  noMedic();
  G.objResourceBelief = belief0;

  // dismissal gossip by cause
  const gossip = [];
  const seed0 = G.seedGossip;
  G.seedGossip = function (kind, w, ids) { gossip.push({ kind, ids }); };
  const mood0 = G.npcMood;
  const moods = {};
  G.npcMood = function (id) { return moods[id] || 'steady'; };
  const rand0 = Math.random;
  let draws = 0;
  try {
    v.party = [c, d];
    tempers[c] = 'prickly'; tempers[d] = 'warm';
    Math.random = function () { draws++; return rand0(); };
    const x1 = G.dismissFromParty(c);
    const x2 = G.dismissFromParty(d);
    Math.random = rand0;
    T.ok('prickly takes it hard: the gossip has its cause', x1.cause === 'took it hard' && gossip.length === 1 && gossip[0].ids[0] === c, JSON.stringify({ x1, gossip }));
    T.ok('warm and steady keep it to themselves', x2.cause === null && gossip.length === 1, JSON.stringify({ x2, gossip }));
    T.ok('no roll decides it', draws === 0, String(draws));
    v.party = [d]; moods[d] = 'grieving';
    const x3 = G.dismissFromParty(d);
    T.ok('grieving, they feel cast off and it is said aloud', x3.cause === 'felt cast off' && gossip.length === 2, JSON.stringify({ x3, gossip }));
    T.ok('each dismissal and its cause is listed', (v.dismissals || []).length === 3 && v.dismissals.map(x => x.cause).join('|') === 'took it hard||felt cast off', JSON.stringify(v.dismissals));
  } finally { Math.random = rand0; G.seedGossip = seed0; G.npcMood = mood0; }

  T.section('4. where you already tap them');
  v.party = [c]; v.followers = [a]; v.lastWork = { [c]: { kind: 'HUNT', day: day() - 3 }, [a]: { kind: 'FORAGE', day: day() - 3 } }; missed(c, 2); missed(a, 2);
  const actsOf = id => (G.havenPersonActs(id) || []).map(x => x.id);
  T.ok('a party member\'s card: send home and leave the party', actsOf(c).includes('sendhome') && actsOf(c).includes('dismiss'), JSON.stringify(actsOf(c)));
  T.ok('a follower\'s card: send home only', actsOf(a).includes('sendhome') && !actsOf(a).includes('dismiss'), JSON.stringify(actsOf(a)));
  T.ok('someone not with you: neither', !actsOf(d).includes('sendhome') && !actsOf(d).includes('dismiss'), JSON.stringify(actsOf(d)));
  const pr = G.havenPersonDo(c, 'sendhome');
  T.ok('the card\'s one press sends them home through the engine', pr.ok && !(v.party || []).includes(c) && pr.result.need === 'food', JSON.stringify(pr));

  G.say = say0; G.npcTemper = temper0; G.npcGoal = goal0;
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
