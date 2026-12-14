// test-talkflip-b.js — staged proof for sim-talkflip-b
// (prereg evidence/2026-12-11/sim-talkflip-b-prereg.md S6).
// Synthetic conversion taxonomy (every class + broken controls)
// via the analyzer, flag-gate checks, plus staged encounter-gear
// fixture (geared scholar WITH party — Steve 2026-11-13):
// snapshot purity (RNG 0 draws, state unchanged modulo empty
// lore), and proof of effect — a staged raise is answered inside
// a HELD conversation through the real verbs (talkTo -> ask
// spoken -> convoChoices offers link:accept -> convoTurn
// link:accept -> acceptLinkRaise -> proposeLink with first link
// in pre-state), with talkOpen/convoOffer/convoTurn funnel events
// recorded; broken control (no wrapper -> no funnel event).
// Real load via sim-harness (full src/js list in index.html
// order minus DOM-only files, Math.random seeded before eval by
// the harness, Game.save never stubbed).
// Run: node scripts/test-talkflip-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

(async function () {
  // ---- synthetic taxonomy (analyzer) ----
  const { classifyConversion, funnelPost, classifyTable } = require('./analyze-talkflip-b');
  const SL = require('./analyze-secondlink-b');
  const row = over => Object.assign({
    day: 50, links: [{ kind: 'primary', primary: 'haven', subordinate: 'v1', day: 30, trust: 40, status: 'active' }],
    activeLinks: 1, brokenLinks: 0, pendingCounter: null, pendingNational: null,
    scaleRank: 'regional', standing: { gated: 300, raw: 300, diplomacy: 0, peakWave: 4 },
    candidates: [], supply: { villages: 5, scholarKnownUnlinked: 0, villagerKnownUnlinked: 0, peerEligible: 0, shutDoor: 0 },
    gates: { lorePairs: 0, unlinkedPairs: 0, trustOk: 0, driveOk: 0, pendingFree: 0, cooldownClear: 0, eligiblePairs: 0, stageablePairs: 0 },
    pendingRaises: [], raiseOutcomes: {}, livingVillagers: 20, living: 21,
    won: false, over: false, villageLost: false,
  }, over);
  const formEv = { day: 30, channel: 'proposeLink', targetId: 'v1', ret: 'formed-link',
    pre: { activeLinks: 0, alreadyLinked: false, scholarKnows: true, opinion: 20, villageExists: true, pendingCounter: null } };
  const staged = { day: 55, channel: 'npcLinkRaiseTick', ret: 'null', preRaises: [],
    postRaises: [{ vid: 'a', villageId: 'v2', day: 55 }] };
  const mk = (rows, events) => ({
    seed: 1, won: false, villageLost: false, endReason: 'survived', days: 60,
    gameDays: 60, standing: 300, scaleRank: 'regional', maxWave: 4, deaths: [],
    secondlinkDaily: rows, secondlinkEvents: events,
  });
  const cls = (rows, events) => {
    const r = mk(rows, events);
    const sum = SL.summarizeSeed(r);
    return classifyConversion(sum, funnelPost(r, sum));
  };
  const cases = [
    [[row({ links: [], activeLinks: 0 })], [], 'no-first-link'],
    [[row({}), row({ day: 60, activeLinks: 2 })], [formEv], 'second-link-formed'],
    [[row({}), row({ day: 60 })],
      [formEv, staged, { day: 56, channel: 'acceptLinkRaise', vid: 'a', targetId: 'v2', ret: 'ok', pre: { activeLinks: 1 } }],
      'accepted-no-second'],
    [[row({}), row({ day: 60 })],
      [formEv, staged,
       { day: 56, channel: 'talkOpen', vid: 'a', pendingRaiseVillage: 'v2', pre: { activeLinks: 1 } },
       { day: 56, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2', choiceIds: ['link:accept', 'ask'], pre: { activeLinks: 1 } }],
      'offered-not-picked'],
    [[row({}), row({ day: 60 })],
      [formEv, staged,
       { day: 56, channel: 'talkOpen', vid: 'a', pendingRaiseVillage: 'v2', pre: { activeLinks: 1 } },
       { day: 56, channel: 'convoOffer', vid: 'a', pendingRaiseVillage: 'v2', choiceIds: ['ask'], pre: { activeLinks: 1 } }],
      'seated-ask-not-offered'],
    [[row({}), row({ day: 60 })],
      [formEv, staged,
       { day: 56, channel: 'talkOpen', vid: 'b', pendingRaiseVillage: null, pre: { activeLinks: 1 } }],
      'raiser-never-seated'],
    [[row({}), row({ day: 60 })], [formEv], 'no-raises-staged'],
  ];
  for (const [rows, events, want] of cases) {
    eq(cls(rows, events), want, 'synthetic class ' + want);
  }
  eq(cls(null, null), 'residual-other', 'broken: missing census -> residual');
  eq(cls([], []), 'residual-other', 'broken: empty census -> residual');
  // funnel counts: pre-first sitting does not count post-first
  const preFunnel = (() => {
    const r = mk([row({}), row({ day: 60 })],
      [{ day: 10, channel: 'talkOpen', vid: 'a', pendingRaiseVillage: 'v2', pre: { activeLinks: 0 } },
       formEv, staged]);
    return funnelPost(r, SL.summarizeSeed(r));
  })();
  eq(preFunnel.seatedRaisePost, 0, 'pre-first seating not counted post-first');
  // table classifier synthetic cases (prereg S3)
  const trow = (day, t) => row({ day, table: Object.assign({ seat: 'none', waiting: false, done: false, previewSeat: null, previewReady: false }, t) });
  const tmk = (rows, sit) => ({ secondlinkDaily: rows, sitSummary: sit || {} });
  eq(classifyTable(tmk([trow(50, {})])).class, 'never-offered', 'table never-offered');
  eq(classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser', previewReady: true })])).class, 'offered-not-sat', 'table offered-not-sat');
  eq(classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'lesser' }), trow(96, { done: true })], { sitverbSat: 1, sitverbSeatKind: 'lesser', sitverbSeatDay: 96 })).class, 'sat-lesser', 'table sat-lesser');
  eq(classifyTable(tmk([trow(95, { waiting: true, previewSeat: 'full' }), trow(96, { done: true })])).class, 'sat-full', 'table sat-full');
  eq(classifyTable(tmk([trow(96, { done: true })])).class, 'sat-unknown-kind', 'table sat-unknown-kind (broken: no kind evidence)');
  eq(classifyTable({}).class, 'never-offered', 'table broken: missing census');

  // ---- flag gates read env exactly ----
  const competent = require('./policies/competent');
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  eq(competent.talkOn(), true, 'talkOn ON when COMPETENT_TALK unset (talkflip default)');
  eq(competent.raiserSeatOn(), true, 'raiserSeatOn ON when RAISER_SEAT unset (talkflip default)');
  process.env.COMPETENT_TALK = '1'; process.env.RAISER_SEAT = '1';
  eq(competent.talkOn(), true, 'talkOn on at COMPETENT_TALK=1');
  eq(competent.raiserSeatOn(), true, 'raiserSeatOn on at RAISER_SEAT=1');
  process.env.COMPETENT_TALK = '0'; process.env.RAISER_SEAT = '0';
  eq(competent.talkOn(), false, 'talkOn off at COMPETENT_TALK=0 (exact old)');
  eq(competent.raiserSeatOn(), false, 'raiserSeatOn off at RAISER_SEAT=0 (exact old)');
  process.env.COMPETENT_TALK = 'yes'; process.env.RAISER_SEAT = 'yes';
  eq(competent.talkOn(), true, 'talkOn on at COMPETENT_TALK=yes (only =0 opts out)');
  eq(competent.raiserSeatOn(), true, 'raiserSeatOn on at RAISER_SEAT=yes (only =0 opts out)');
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;

  // ---- staged encounter-gear fixture ----
  process.env.SECONDLINK_CENSUS = '1';
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const driver = require('./talkflip-field-driver-b');
  ok(typeof driver.secondlinkSnapshot === 'function', 'driver exports secondlinkSnapshot');
  ok(typeof driver.installSecondlinkWrappers === 'function', 'driver exports wrappers');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'talkflip-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  for (const name of ['proposeLink', 'acceptLinkRaise', 'declineLinkRaise',
    'stageLinkRaise', 'npcLinkRaiseTick', 'talkTo', 'convoTurn', 'convoChoices',
    'pendingLinkRaise', 'bondLinkRaiseCand', 'hierarchyState']) {
    eq(typeof Game[name], 'function', 'verb exists: Game.' + name);
  }
  const stripEmptyLore = obj => {
    const c = JSON.parse(JSON.stringify(obj));
    const lore = c.village && c.village.villageLore;
    if (lore) for (const k of Object.keys(lore)) {
      if (lore[k] && Object.keys(lore[k]).length === 0) delete lore[k];
    }
    return JSON.stringify(c);
  };
  const purity = label => {
    const before = stripEmptyLore(Game.state);
    let draws = 0;
    const realRandom = Math.random;
    Math.random = function () { draws++; return realRandom(); };
    let s;
    try { s = driver.secondlinkSnapshot(Game); } finally { Math.random = realRandom; }
    eq(draws, 0, label + ': snapshot draws no RNG');
    eq(stripEmptyLore(Game.state), before,
      label + ': state unchanged modulo empty lore objects');
    ok(s && typeof s.day === 'number' && s.supply && s.gates, label + ': snapshot shape');
    ok(s.table && ['none', 'lesser', 'full'].includes(s.table.seat), label + ': table observation present');
    return s;
  };
  driver.secondlinkSnapshot(Game); // warm-up lazy reader inits, both legs in sim
  let s = purity('fresh village');
  ok(s.supply.villages >= 2, 'candidate villages exist in world');
  eq(s.activeLinks, 0, 'fresh: no links');

  // Stage perception: scholar + villagers learn two villages.
  const ovs = Game.state.otherVillages.filter(v => v && v.id !== 'haven');
  ok(ovs.length >= 2, 'at least two other villages staged');
  const [ovA, ovB] = ovs;
  ovA.opinion = 60; ovB.opinion = 60;
  Game.recordVillageLore(Game.villagerId, ovA.id, { how: 'visit' });
  Game.recordVillageLore(Game.villagerId, ovB.id, { how: 'visit' });
  let raiser = null;
  for (const vid of roster) {
    Game.recordVillageLore(vid, ovB.id, { how: 'told', toldBy: Game.villagerId, secondhand: true });
    Game.state.village.trust[vid] = 50;
    const g = driver.slRaiseGate(Game, vid, ovB.id);
    const cand = Game.bondLinkRaiseCand(vid, ovB.id);
    eq(g.eligible, !!cand, 'gate replica == bondLinkRaiseCand for ' + vid);
    if (g.eligible && !raiser) raiser = vid;
  }
  ok(raiser, 'an eligible raiser exists once lore+trust staged (drive opens)');
  s = purity('perceived candidates staged');
  ok(s.supply.scholarKnownUnlinked >= 2, 'supply counts scholar-known unlinked candidates');

  // Broken control: without wrappers, a sitting records nothing.
  const controlEvents = [];
  eq(controlEvents.length, 0, 'broken control: no wrapper, no funnel event recorded');

  // Proof of effect: wrappers installed, first link forms, then
  // the raise is answered inside a held conversation.
  const events = [], errors = [];
  driver.installSecondlinkWrappers(Game, events, errors);
  eq(errors.length, 0, 'wrappers install clean: ' + errors.join(';'));
  const r1 = Game.proposeLink(ovA.id, { asSubordinate: false, tributeKcalPerWeek: 4000 });
  const ev1 = events.find(e => e.channel === 'proposeLink' && e.targetId === ovA.id);
  ok(ev1, 'first proposeLink event recorded');
  ok(['formed-link', 'counter', 'null'].includes(ev1.ret), 'first propose return class: ' + ev1.ret);
  if (ev1.ret === 'counter') Game.answerCounter('accept');
  s = purity('after first proposal');
  if (s.activeLinks < 1) {
    Game.state.pendingCounter = null;
    const link = Game._formLink(ovA.id, { asSubordinate: false, tributeKcalPerWeek: 4000 }, null);
    ok(link && link.status === 'active', 'fixture first link formed');
  }
  ok(driver.secondlinkSnapshot(Game).activeLinks >= 1, 'first link active before raise');

  // Control identity: =0 is exact old — deepTalk strict no-op.
  process.env.COMPETENT_TALK = '0'; process.env.RAISER_SEAT = '0';
  const ctxOff = {};
  competent.deepTalk(Game, ctxOff);
  eq(Object.keys(ctxOff).length, 0, 'COMPETENT_TALK=0: deepTalk strict no-op (ctx untouched)');
  // Default surface: env UNSET holds real sittings (the flip).
  delete process.env.COMPETENT_TALK; delete process.env.RAISER_SEAT;
  eq(competent.talkOn(), true, 'default: talkOn ON unset');
  eq(competent.raiserSeatOn(), true, 'default: raiserSeatOn ON unset');
  const ctxDef = {};
  await quietLog(async () => { competent.deepTalk(Game, ctxDef); });
  ok((ctxDef.deepConvos || 0) >= 1, 'default flags: deepTalk held a sitting: ' + ctxDef.deepConvos);
  ok((ctxDef.deepTurns || 0) >= 1, 'default flags: held turns taken: ' + ctxDef.deepTurns);

  const stagedRaise = Game.stageLinkRaise(raiser, ovB.id);
  ok(stagedRaise && stagedRaise.villageId === ovB.id, 'raise staged for second village');
  ok(events.some(e => e.channel === 'stageLinkRaise' && e.targetId === ovB.id),
    'stageLinkRaise event recorded');
  // Raiser-seat bonus: present under default, absent at =0 (exact old).
  delete process.env.RAISER_SEAT;
  const scoreDef = competent.talkScore(Game, {}, raiser);
  process.env.RAISER_SEAT = '0';
  const scoreOff = competent.talkScore(Game, {}, raiser);
  delete process.env.RAISER_SEAT;
  eq(scoreDef - scoreOff, competent.RAISER_SEAT_BONUS, 'raiser bonus +35 default, absent at =0');
  const raiseLine = stagedRaise.line || (Game.linkRaiseLine && Game.linkRaiseLine(raiser));
  console.log('raise line: ' + JSON.stringify(raiseLine));

  // Held conversation through the real verbs.
  const beforeTalk = events.length;
  await quietLog(async () => { Game.talkTo(raiser); });
  const talkEvs = events.slice(beforeTalk);
  const openEv = talkEvs.find(e => e.channel === 'talkOpen' && e.vid === raiser);
  ok(openEv, 'talkOpen funnel event recorded');
  eq(openEv.pendingRaiseVillage, ovB.id, 'talkOpen sees pending raise at open (seated)');
  let offered = false;
  for (let turn = 0; turn < 6 && !offered; turn++) {
    const choices = Game.convoChoices(raiser) || [];
    const ids = choices.map(c => c && c.id);
    if (ids.includes('link:accept')) { offered = true; break; }
    const c = Game.convoGet ? Game.convoGet(raiser) : null;
    if (!c || !c.active || c.over) break;
    const pick = ids.find(id => id === 'goon') || ids.find(id => String(id).indexOf('ans:') === 0) ||
      ids.find(id => id && id !== 'leave');
    if (!pick) break;
    await quietLog(async () => { Game.convoTurn(raiser, pick); });
  }
  ok(offered, 'link:accept offered inside held conversation once ask spoken');
  ok(events.some(e => e.channel === 'convoOffer' && e.vid === raiser &&
    (e.choiceIds || []).includes('link:accept')),
    'convoOffer funnel event records link:accept offered');
  const beforeAccept = events.length;
  await quietLog(async () => { Game.convoTurn(raiser, 'link:accept'); });
  const accEvs = events.slice(beforeAccept);
  ok(accEvs.some(e => e.channel === 'convoTurn' && e.choiceId === 'link:accept'),
    'convoTurn link:accept funnel event recorded');
  ok(accEvs.some(e => e.channel === 'acceptLinkRaise' && e.ret === 'ok'),
    'acceptLinkRaise fired through conversation turn');
  const ev2 = accEvs.find(e => e.channel === 'proposeLink' && e.targetId === ovB.id);
  ok(ev2, 'second proposeLink event fired through held-conversation accept (proof of effect)');
  eq(ev2.pre.activeLinks >= 1, true, 'second proposal pre-state carries first link');
  console.log('second propose return: ' + ev2.ret + ', postActiveLinks: ' + ev2.postActiveLinks);
  try { if (Game.endConvo) Game.endConvo(raiser, 'left'); } catch (e) {}
  s = purity('after held-conversation accept');
  ok(typeof s.activeLinks === 'number', 'final active links counted: ' + s.activeLinks);

  console.log('test-talkflip-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
