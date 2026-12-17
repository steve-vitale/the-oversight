// test-court-free.js: THE PHYSICAL BEARER COURTS THE MAGIC-FREE (ambition.js
// courtFree, capable.js capableTalk ctx.capCourt; coordinator Q1 b,
// 2026-12-17). The village hands the System to whoever trusts the bearer
// most (ledger.js playerDeath), so a physical bearer who wants a physical heir
// spends the evening's talk on the people who hold no magic. Claims:
//   1. the physical arm sets the court rule; the none arm and the ordinary
//      bot do not
//   2. after the System arrives, a person who holds no magic is courted and a
//      magic holder is not; before it arrives, nobody is (everyone is free)
//   3. COURT_FREE=0 turns it off
//   4. the evening's talk seeks the magic-free person out: with the rule they
//      are one of the two talked to nearly every evening even once they
//      trust the bearer, where the plain bot turns to whoever trusts least
//   5. the gift: while the most trusting magic-free person present trusts the
//      bearer no more than the most trusting magic holder (both at 90), the
//      bearer gives them a meal and they rise above; once above, no gift;
//      COURT_FREE=0 gives nothing
//   6. the reference bot's day runs the gift (reference.js daily)
// Usage: node scripts/godpath/test-court-free.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Court the magic-free');
const A = require('../policies/ambition');
const CAP = require('../policies/capable');
const COMP = require('../policies/competent');

(async () => {
  const seed = Number(process.argv[2]) || 9102;
  const Game = await K.load({ seed });
  K.newRun(Game);
  const isMagic = (id) => { const d = Game.abilityDef && Game.abilityDef(id); return !!(d && d.lane === 'magic'); };
  const ids = Game.npcIds().filter(id => id !== Game.villagerId);
  const free = ids.filter(id => Game.villagerRefusesSystem(id).refuses);
  T.ok('this seed has a villager who refuses the System', free.length > 0, JSON.stringify({ seed, free: free.length }));
  if (!free.length) { T.done(); return; }
  const r = free[0];

  // 1. Who sets the rule.
  const saved = process.env.AMBITION_PATH;
  const ctxPhys = {}, ctxNone = {}, ctxPlain = {};
  process.env.AMBITION_PATH = 'physical'; A.godIntent(Game, ctxPhys);
  process.env.AMBITION_PATH = 'none'; A.godIntent(Game, ctxNone);
  delete process.env.AMBITION_PATH; A.godIntent(Game, ctxPlain);
  if (saved != null) process.env.AMBITION_PATH = saved;
  T.ok('the physical arm courts; the none arm and the ordinary bot do not', typeof ctxPhys.capCourt === 'function' && !ctxNone.capCourt && !ctxPlain.capCourt);

  // 2. Before and after the System.
  const before = ids.map(id => A.courtFree(Game, id));
  Game.state.systemArrived = true;
  Game.grantVillagerKnacks();
  const v = Game.state.village;
  const holder = ids.find(id => ((v.npcAbilities || {})[id] || []).some(isMagic));
  T.ok('before the System nobody is courted (everyone is free)', before.every(x => x === 0), JSON.stringify(before));
  T.ok('after it, the magic-free are courted and a magic holder is not', A.courtFree(Game, r) > 0 && !!holder && A.courtFree(Game, holder) === 0, JSON.stringify({ free: A.courtFree(Game, r), holder, held: A.courtFree(Game, holder) }));

  // 3. The off switch.
  process.env.COURT_FREE = '0';
  const off = A.courtFree(Game, r);
  delete process.env.COURT_FREE;
  T.ok('COURT_FREE=0 courts nobody', off === 0);

  // 4. The evening's talk, recorded without holding the conversation (so the
  // evenings are the same for both arms). The free person already trusts the
  // bearer (70) and the rest less (30): the plain bot spends its talk on whoever
  // trusts least, so only the court keeps seeking the heir out.
  v.trust = v.trust || {};
  for (const id of ids) v.trust[id] = id === r ? 70 : 30;
  const real = COMP.holdConversation;
  let talked = [];
  COMP.holdConversation = (G, c, vid) => { talked.push(vid); };
  const evenings = (ctx) => { let n = 0; for (let i = 0; i < 12; i++) { talked = []; CAP.capableTalk(Game, ctx); if (talked.includes(r)) n++; } return n; };
  const withCourt = evenings({ capCourt: ctxPhys.capCourt });
  const without = evenings({});
  COMP.holdConversation = real;
  T.ok('the bearer seeks the magic-free person out nearly every evening, more than without the rule', withCourt >= 11 && withCourt > without, JSON.stringify({ withCourt, without, of: 12 }));

  // 5. The gift.
  const s = Game.state.scholar;
  s.kcal = Game.kcalCap ? Game.kcalCap() : 3000;
  s.inventory.unshift({ itemId: 'test_stew', name: 'stew', kcalEach: 1500, units: 12, foodState: 'cooked', harvestShares: { [Game.villagerId]: 1 } }); // the bearer's own food
  v.away = {};
  for (const id of ids) v.trust[id] = 90;
  const gift = (env, c) => { if (env) process.env.COURT_FREE = env; else delete process.env.COURT_FREE; const before = v.trust[r]; A.courtGift(Game, c); delete process.env.COURT_FREE; return { before, after: v.trust[r], tries: c.ambCourtTries || 0, gifts: c.ambCourtGifts || 0 }; };
  const off2 = gift('0', { capCourt: ctxPhys.capCourt });
  const on = gift(null, { capCourt: ctxPhys.capCourt });
  T.ok('tied at 90 with the magic holders, the magic-free person is given a meal and rises above them', on.gifts === 1 && on.after > 90, JSON.stringify(on));
  const again = gift(null, { capCourt: ctxPhys.capCourt });
  T.ok('once above them, no further gift; with COURT_FREE=0, none at all', again.tries === 0 && again.gifts === 0 && off2.gifts === 0 && off2.after === off2.before, JSON.stringify({ again, off2 }));

  // 6. Wired into the reference bot's day.
  const REF = require('../policies/reference');
  const ref = REF.reference || REF;
  const realGift = A.courtGift; let called = 0;
  A.courtGift = () => { called++; };
  process.env.AMBITION_PATH = 'physical';
  try { ref.daily(Game, {}); } catch (e) { console.warn('reference day: ' + e.message); }
  if (saved != null) process.env.AMBITION_PATH = saved; else delete process.env.AMBITION_PATH;
  A.courtGift = realGift;
  T.ok('the reference bot\'s day runs the court gift', called === 1, JSON.stringify({ called }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
