#!/usr/bin/env node
// test-talk-request-shown.js: someone who has something to say to you says so
// on their card (havenLife.js havenPersonActs, the Talk row). The national-drop
// diagnostic (2026-12-28, evidence/2026-12-28/long-villager-parity) found a
// villager's link idea (bond-initiation.js stageLinkRaise) lived only on the
// field's Talk badge; it keeps two days, and most died unheard. On the real
// engine:
//   a villager who raises a link idea shows "They want a word with you" on
//   their Talk row; others do not;
//   talking to them hears it (the idea is the conversation's opener) and the
//   row goes back to plain;
//   an idea left two days expires (npcLinkRaiseTick) and the row goes plain.
//   node scripts/godpath/test-talk-request-shown.js
//   node scripts/godpath/test-talk-request-shown.js --control   # the row never says it: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('talk-request-shown' + (CONTROL ? ' (control)' : ''));
  const G = await K.load({ seed: 6303 });
  K.newRun(G);
  if (CONTROL) {
    const orig = G.havenPersonActs;
    G.havenPersonActs = function (vid) { return orig.call(this, vid).map(a => a.id === 'talk' && a.sub ? Object.assign({}, a, { sub: '10 kcal' }) : a); };
  }
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  s.kcal = 3000;
  const ovs = G.state.otherVillages || [];
  const village = ovs.find(o => o && o.id !== 'haven' && !(G.linkWith && G.linkWith(o.id)));
  const raiser = v.roster.find(x => x !== me && G.npcAge(x) >= 18);
  // Their goal is to make Haven known beyond the fire (villager-goals.js build_standing), the drive a link idea needs.
  const w = G.vgoalWeights; G.vgoalWeights = function (x) { return (x === raiser || x === other) ? Object.assign({}, w.call(this, x), { build_standing: 2 }) : w.call(this, x); };
  const other = v.roster.find(x => x !== me && x !== raiser && G.npcAge(x) >= 18);
  T.ok('a village to raise and two villagers', !!village && !!raiser && !!other, [!!village, raiser, other]);
  const talkRow = vid => (G.havenPersonActs(vid) || []).find(a => a.id === 'talk') || {};
  T.ok('no one wants a word to start', !/want a word/.test(talkRow(raiser).sub || '') && !/want a word/.test(talkRow(other).sub || ''), [talkRow(raiser).sub]);
  v.trust = v.trust || {}; v.trust[raiser] = 40;
  G.recordVillageLore(raiser, village.id, { how: 'visit' });
  const p = G.stageLinkRaise(raiser, village.id);
  T.ok('the villager raises the link idea (the real staging)', !!p && !!G.pendingLinkRaise(raiser), p);
  T.ok('their Talk row says they want a word', /want a word/.test(talkRow(raiser).sub || ''), talkRow(raiser).sub);
  T.ok('the row still names the talk\'s cost', /10 kcal/.test(talkRow(raiser).sub || ''), talkRow(raiser).sub);
  T.ok('someone with nothing to say shows plain', talkRow(other).sub === '10 kcal', talkRow(other).sub);
  const r = G.havenPersonDo(raiser, 'talk');
  T.ok('talking to them opens a conversation', !!(r && r.ok), r);
  const tq = (v.talkRequests || {})[raiser];
  T.ok('the idea is heard in it (the request is delivered)', !tq || !!tq.delivered, tq);
  const ts = G.havenTalkState ? G.havenTalkState(raiser) : null;
  T.ok('the conversation offers the link answers', !!ts && (ts.choices || []).some(c => /^link:/.test(c.id)), ts && (ts.choices || []).map(c => c.id));
  if (G.havenTalkEnd) G.havenTalkEnd(raiser);
  T.ok('heard: the row is plain again', !/want a word/.test(talkRow(raiser).sub || ''), talkRow(raiser).sub);
  // An idea nobody hears keeps two days.
  G.declineLinkRaise && G.pendingLinkRaise(raiser) && G.declineLinkRaise(raiser);
  delete (v.talkRequests || {})[other];
  v.trust[other] = 40;
  const vil2 = ovs.find(o => o && o.id !== 'haven' && o.id !== village.id && !(G.linkWith && G.linkWith(o.id))) || village;
  G.recordVillageLore(other, vil2.id, { how: 'visit' });
  const p2 = G.stageLinkRaise(other, vil2.id);
  T.ok('a second idea, unheard, shows', !!p2 && /want a word/.test(talkRow(other).sub || ''), [!!p2, talkRow(other).sub]);
  s.day += 3; G.npcLinkRaiseTick();
  T.ok('after two days it is gone, and the row says nothing', !G.pendingLinkRaise(other) && !/want a word/.test(talkRow(other).sub || ''), [!!G.pendingLinkRaise(other), talkRow(other).sub]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
