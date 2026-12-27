#!/usr/bin/env node
// test-send-home-bot.js: the bots send a companion home only where the
// person card offers it (the row shows only when their work really goes
// undone, party.js partyCostLine) and only on an evening the stores read
// under 3 days (capable.js and playloop.js sendHomeWhenOffered). Rebuilt
// w12 2026-12-26 with the send-home rebuild: the bots weigh it where it is
// offered, not on an empty pantry alone.
'use strict';
const K = require('./lib');
const T = K.reporter('test-send-home-bot');
const CAP = require('../policies/capable');
const PL = require('../policies/playloop');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead).slice(0, 2);
  const [a, b] = people;
  G.state.systemArrived = true; v.partyUnlocked = true; v.partyMax = 3;
  const day = () => G.state.scholar.day || 0;
  // PREPARED: what the stores read (the evening header's days)
  let days = 1;
  const est0 = G.pantryDaysEstimate;
  G.pantryDaysEstimate = function () { return days; };
  // work missed: a forager away with you at two dawns this week
  const missing = id => { v.lastWork = v.lastWork || {}; v.lastWork[id] = { kind: 'FORAGE', day: day() - 3 }; v.missedDawns = v.missedDawns || {}; v.missedDawns[id] = [day() - 1, day()]; };
  const notMissing = id => { if (v.missedDawns) delete v.missedDawns[id]; };

  T.section('capable');
  let ctx = {};
  v.party = [a]; v.followers = []; notMissing(a);
  CAP.sendHomeWhenOffered(G, ctx);
  T.ok('their work is not missed: no row, nothing pressed, though the stores read low', v.party.includes(a) && !ctx.sendHomeDone && !ctx.sendHomeFailed, JSON.stringify(ctx));
  missing(a); days = 4;
  CAP.sendHomeWhenOffered(G, ctx);
  T.ok('the row shows, but the stores read 3 days or more: nothing pressed', v.party.includes(a) && !ctx.sendHomeDone, JSON.stringify(ctx));
  days = 2;
  CAP.sendHomeWhenOffered(G, ctx);
  T.ok('the row shows and the stores read low: sent home from the card', !v.party.includes(a) && ctx.sendHomeDone === 1, JSON.stringify({ party: v.party, ctx }));
  v.party = [a]; v.sentHome = {}; ctx = {};
  const acts0 = G.havenPersonActs;
  G.havenPersonActs = undefined;
  try { CAP.sendHomeWhenOffered(G, ctx); } finally { G.havenPersonActs = acts0; }
  T.ok('a game without the card: nothing pressed, the evening counted', v.party.includes(a) && ctx.sendHomeNoChoice === 1, JSON.stringify(ctx));
  v.party = [];

  T.section('playloop (through the person card)');
  const P = PL.field.surface(G);
  G.state.systemArrived = false;
  const st0 = P.status;
  let pdays = 1;
  P.status = function () { return Object.assign({}, st0.call(this), { pantryDays: pdays }); };
  ctx = {};
  v.followers = [b]; notMissing(b);
  PL.staff.sendHomeWhenOffered(P, ctx);
  T.ok('no row: the follower stays, nothing pressed', v.followers.includes(b) && !ctx.plSendHome && !ctx.plSendHomeFailed && !ctx.plSendHomeEvenings, JSON.stringify(ctx));
  missing(b); pdays = 5;
  PL.staff.sendHomeWhenOffered(P, ctx);
  T.ok('the row shows, the stores read well: not pressed', v.followers.includes(b) && !ctx.plSendHome, JSON.stringify(ctx));
  pdays = 1;
  PL.staff.sendHomeWhenOffered(P, ctx);
  T.ok('the row shows, the stores read low: sent home from their card', !v.followers.includes(b) && ctx.plSendHome === 1, JSON.stringify({ f: v.followers, ctx }));
  P.status = st0;
  G.pantryDaysEstimate = est0;
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
