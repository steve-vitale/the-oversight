#!/usr/bin/env node
// Building your party at Haven (the agreed sketch's people list).
// Game.partyCandidates() says who is home, out or with you, and what stands
// between you and asking each person along, by the party's own gates:
// before the System, the follower line (party.js followerCheck: trust 50,
// two followers); after it, inviteToParty's gates before its decision
// (party unlocked, not held home, partyTrustFloor, room in the party).
// It must agree with inviteToParty's own refusals.
// Usage: node scripts/test-green-haven-people.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('green-haven-people');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  T.ok('the field can say who could travel with you', typeof G.partyCandidates === 'function');
  if (typeof G.partyCandidates !== 'function') return T.done();
  const v = G.state.village, s = G.state.scholar;
  const of = (vid) => G.partyCandidates().people.find(p => p.vid === vid);
  const live = (v.roster || []).filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const [a, b, c, d, e] = live;
  T.ok('the run has five of Haven\'s people', !!e, live.length);
  if (!e) return T.done();
  v.trust = v.trust || {};
  for (const id of live) v.trust[id] = 10;

  T.section('before the System: people come along on their own');
  G.state.systemArrived = false;
  let h = G.partyCandidates();
  T.ok('nobody is asked before the System; the line is the follower line', h.formal === false && h.line === 50 && h.cap === 2, h);
  T.ok('everyone is home, and a stranger is not ready', of(a).where === 'home' && of(a).ready === 'not_yet', of(a));
  T.ok('trust shows as words, never the number', of(a).words && !/\d/.test(of(a).words), of(a).words);
  v.trust[a] = 50;
  T.ok('at the follower line they may come along on their own', of(a).ready === 'may_come', of(a));
  v.trust[a] = 49;
  T.ok('one short of the line they are not ready', of(a).ready === 'not_yet', of(a));
  v.trust[a] = 60;
  G.partyState().followers.push(b, c);
  T.ok('two followers already: with you, following', of(b).where === 'with_you' && of(b).ready === 'following', of(b));
  T.ok('with two following, nobody else comes', of(a).ready === 'full', of(a));
  v.followers = [];

  T.section('after the System: you ask, in conversation');
  G.state.systemArrived = true;
  v.partyUnlocked = false;
  T.ok('before the party exists, nobody can be asked', of(a).ready === 'no_party', of(a));
  T.ok('and the party code refuses the same', /no formal party/i.test(G.inviteToParty(a).msg || ''), G.inviteToParty(a));
  v.partyUnlocked = true; s.codexUnlocked = true;
  h = G.partyCandidates();
  T.ok('the line is the party\'s trust floor, the room its cap', h.open && h.line === G.partyTrustFloor() && h.cap === G.partyCap(), h);
  v.trust[a] = G.partyTrustFloor() - 1;
  T.ok('under the trust floor: not yet', of(a).ready === 'not_yet', of(a));
  const r = G.inviteToParty(a);
  T.ok('and asking refuses on trust', !r.ok && /KNOW/.test(r.msg || ''), r);
  v.trust[a] = G.partyTrustFloor();
  T.ok('at the trust floor: you can ask', of(a).ready === 'ask', of(a));

  v.sentHome = v.sentHome || {};
  v.sentHome[d] = { need: 'food', owed: 2, made: 0, storesDays: 1e9 };
  v.trust[d] = 80;
  T.ok('sent home to help: held, in their own words', of(d).ready === 'held' && /Not yet/.test(of(d).holdSay || ''), of(d));
  delete v.sentHome[d];

  v.away = v.away || {};
  v.away[e] = { nx: v.px, ny: v.py, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 4 };
  T.ok('one out foraging is out', of(e).where === 'out', of(e));

  v.party = []; for (const id of [b, c, d].slice(0, G.partyCap())) v.party.push(id);
  T.ok('a full party: with you, in the party', of(b).where === 'with_you' && of(b).ready === 'party', of(b));
  T.ok('and with the party full nobody else can be asked', of(a).ready === 'full', of(a));
  T.ok('the party code refuses the same', /full/i.test(G.inviteToParty(a).msg || ''), G.inviteToParty(a));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
