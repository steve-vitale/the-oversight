// test-tradegiveup-b.js — proof for sim-tradegiveup-b
// (prereg evidence/2026-12-12/sim-tradegiveup-b-prereg.md S7).
// Gate spelling (OPT-IN TRADEGIVEUP=1; unset/=0/other exact
// current behavior: no tradeGiveUp writes, stale record
// ignored, old decline lines), browser-guard form, seller
// declined 3x then rests 30d voiced (fails gate-off / old
// code), rest honored past cooldown expiry, expiry resets
// count, success clears count+rest, failed yes counts,
// unanswered terms + empty pitch do not count, per-person /
// per-verb isolation, choosing-subject deliberate ask kept,
// owned menus untouched, give-up suppresses without
// TRADECOOL, save/load round-trip, no RNG draws, staged
// encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13). Analyzer --selftest required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-tradegiveup-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const menu = ids => ids.map(id => ({ id, label: id }));
const ids = choices => (choices || []).map(ch => ch.id);
function setGiveUp(v) {
  if (v === null) delete process.env.TRADEGIVEUP;
  else process.env.TRADEGIVEUP = v;
}
function setCool(v) {
  if (v === null) delete process.env.TRADECOOL;
  else process.env.TRADECOOL = v;
}

(async function () {
  // ---- browser-guard form + spelling contract ----
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'conversation.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.TRADEGIVEUP === '1'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 1 (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.TRADEGIVEUP/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.TRADEGIVEUP/g, '')),
    'no bare process.env.TRADEGIVEUP outside the guard');
  console.log('tradegiveup spelling: OPT-IN (=== 1 only, no flip this arm)');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-tradegiveup-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, substrate gates ----
  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  process.env.TRADEPRICE = '1'; // substrate both legs (prereg S2)
  process.env.TRADESTAGE = '1';
  setCool('2');
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tradegiveup-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join(';')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const vil = Game.state.village;
  const roster = (vil.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  sch.health = Game.maxHealth ? Game.maxHealth() : 100;
  sch.codexUnlocked = true;
  vil.partyUnlocked = true; Game.state.systemArrived = true;
  const [seller, other] = roster;
  vil.party = [seller, other];
  vil.partyName = 'The Hearth';
  ok(Game.partyUnlocked() && Game.inParty(seller), 'formal party staged, seller in party');
  vil.pantry = vil.pantry || [];
  vil.pantry.push({ name: 'Test stores', kcalEach: 1000, units: 200 });
  sch.inventory = sch.inventory || [];
  sch.inventory.push({ itemId: 'smoked_test', name: 'Smoked strips',
    kcalEach: 300, units: 10, prep: 'smoked' });
  sch.kcal = 2000;
  sch.day = 40;

  const vp = (Game.data.villagers || []).find(x => x.id === seller);
  ok(!!vp, 'seller person record present');
  vp.formerOccupation = 'botanist';
  vp.entrepreneurial = true;
  ok(Game.isKnowledgeTrader(seller), 'seller is a knowledge trader');
  ok((Game.traderKnowledge(seller) || []).length > 0, 'seller has tradeable plants');
  vil.discoveries = vil.discoveries || {};
  delete vil.discoveries.trade;

  const c = Game.convoGet(seller);
  const resetConvo = over => {
    Object.assign(c, {
      active: true, thread: 'small', depth: 0, choosingSubject: false,
      windingDown: false, spokenBeat: null, pendingQ: null, reactiveQ: null,
      genericQ: null, pendingTrade: null, pendingHawk: null,
      traderMentioned: true, spent: {}, heldBeats: [], want: null,
      wantAfterSecret: false, secretAnswered: false,
      _resumedOnce: false, _resumeOwnsTid: null, menuPage: 0,
      inviteSpoken: false, bondProposalSpoken: false, linkRaiseSpoken: false,
    }, over || {});
    if (!over || !('tradeCool' in over)) delete c.tradeCool;
    if (!over || !('tradeGiveUp' in over)) delete c.tradeGiveUp;
    c.replyMenu = null;
    c.said = {}; c.saidLines = []; c.saidLinesConvo = []; c.transcript = [];
    if (vil.convoRunLines) vil.convoRunLines.length = 0; // fixture: fresh sitting, no-repeat ledger cleared
    return c;
  };
  const page = (vid, choiceIds) => ids(Game.convoMenuPage(vid, menu(choiceIds)));
  const crowded = ['ask:personal', 'dlg:more', 'agree', 'leave'];
  const lastLine = result => String(((c.transcript || []).map(t => t.text || '').join(' ')) || (result && (result.line || result.text)) || '');
  const stock = price => {
    vil.hawkerStock = vil.hawkerStock || {};
    vil.hawkerStock[seller] = { name: 'Smoked strips', kind: 'food',
      itemId: 'smoked_test', price: price || 300, units: 2, kcalEach: 300, sold: false };
  };
  const declineHawker = async day => {
    sch.day = day; stock(); resetConvo({ tradeGiveUp: c.tradeGiveUp, tradeCool: c.tradeCool });
    let r;
    await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
    ok(c.pendingHawk, 'hawker terms laid out d' + day);
    await quietLog(async () => { r = Game.convoTurn(seller, 'hawker_no'); });
    return lastLine(r);
  };

  // ---- gate OFF: declines write nothing, old line, no rest ----
  setGiveUp(null); sch.day = 40; resetConvo();
  let line = await declineHawker(40);
  eq(c.tradeGiveUp, undefined, 'gate unset: no tradeGiveUp write on decline');
  ok(/No hurry/.test(line), 'gate unset: old decline line kept: ' + line.slice(0, 80));
  line = await declineHawker(43);
  line = await declineHawker(46);
  eq(c.tradeGiveUp, undefined, 'gate unset: 3 declines still write nothing (old code shape)');
  sch.day = 49; resetConvo({ tradeCool: c.tradeCool });
  let got = page(seller, crowded);
  ok(got.includes('hawker'), 'gate unset: hawker re-pitched after cooldown (metronome intact)');
  setGiveUp('0'); resetConvo({ tradeGiveUp: { hawker: { n: 3, until: 99 } } });
  sch.day = 50; got = page(seller, crowded);
  ok(got.includes('hawker'), 'gate =0: stale tradeGiveUp record ignored');
  setGiveUp('yes'); resetConvo({ tradeGiveUp: { hawker: { n: 3, until: 99 } } });
  got = page(seller, crowded);
  ok(got.includes('hawker'), 'gate =yes (other spelling): opt-in only, ignored');
  ok(!Game.tradeGiveUpOn(), 'gate =yes: tradeGiveUpOn false');

  // ---- gate ON: 3 declines -> voiced give-up + 30d rest ----
  setGiveUp('1'); ok(Game.tradeGiveUpOn(), 'gate =1: tradeGiveUpOn true');
  sch.day = 40; resetConvo();
  line = await declineHawker(40);
  eq(c.tradeGiveUp.hawker.n, 1, '1st decline counted');
  eq(c.tradeGiveUp.hawker.until, undefined, '1st decline: no rest yet');
  ok(/No hurry/.test(line), '1st decline: ordinary line: ' + line.slice(0,200));
  line = await declineHawker(43);
  eq(c.tradeGiveUp.hawker.n, 2, '2nd decline counted');
  sch.day = 44; resetConvo({ tradeGiveUp: c.tradeGiveUp, tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('hawker') && got.includes('trade'),
    'cooldown day: hawker cooled, trade unaffected (per-verb)');
  sch.day = 46; resetConvo({ tradeGiveUp: c.tradeGiveUp, tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(got.includes('hawker'), 'after 2 declines + cooldown: hawker may pitch again');
  line = await declineHawker(46);
  eq(c.tradeGiveUp.hawker.n, 3, '3rd decline counted');
  eq(c.tradeGiveUp.hawker.until, 76, '3rd decline: verb rests until decline day + 30');
  ok(/stop bringing it up/.test(line), '3rd decline voiced as giving up: ' + line.slice(0, 100));

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };
  for (const day of [47, 49, 60, 75]) {
    sch.day = day; resetConvo({ tradeGiveUp: c.tradeGiveUp, tradeCool: c.tradeCool });
    got = page(seller, crowded);
    ok(!got.includes('hawker'), 'give-up rest d' + day + ': hawker not re-pitched (past cooldown)');
    ok(got.includes('trade'), 'give-up rest d' + day + ': trade verb unaffected (per-verb)');
  }
  sch.day = 60; resetConvo({ tradeGiveUp: c.tradeGiveUp, choosingSubject: true });
  got = page(seller, ['hawker', 'ask:personal', 'leave']);
  ok(got.includes('hawker'), 'choosing-subject menu keeps deliberate ask during rest');
  sch.day = 60; resetConvo({ thread: 'trade', pendingHawk: true,
    tradeGiveUp: c.tradeGiveUp });
  got = page(seller, ['hawker_yes', 'hawker_no', 'leave']);
  ok(got.includes('hawker_yes') && got.includes('hawker_no'),
    'owned terms menu untouched by give-up rest');
  Math.random = realRandom;
  eq(draws, 0, 'give-up menu suppression draws no RNG');

  // per-person isolation
  const vpOther = (Game.data.villagers || []).find(x => x.id === other);
  vpOther.formerOccupation = 'botanist'; vpOther.entrepreneurial = true;
  const cOther = Game.convoGet(other);
  Object.assign(cOther, { active: true, thread: 'small', traderMentioned: true,
    spent: {}, heldBeats: [], want: null, pendingQ: null, reactiveQ: null,
    genericQ: null, pendingTrade: null, pendingHawk: null,
    windingDown: false, spokenBeat: null, choosingSubject: false,
    _resumedOnce: false, _resumeOwnsTid: null, menuPage: 0 });
  delete cOther.tradeCool; delete cOther.tradeGiveUp;
  sch.day = 60; got = page(other, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'per-person isolation: other trader unaffected by seller give-up');

  // expiry: back at until day, count reset
  sch.day = 76; resetConvo({ tradeGiveUp: c.tradeGiveUp });
  got = page(seller, crowded);
  ok(got.includes('hawker'), 'rest expiry d76: hawker may pitch again (fresh try)');
  eq(c.tradeGiveUp.hawker, undefined, 'rest expiry resets the count record');
  line = await declineHawker(76);
  eq(c.tradeGiveUp.hawker.n, 1, 'decline after expiry counts from 1');
  ok(/No hurry/.test(line), 'decline after expiry: ordinary line again');

  // ---- success clears count + rest ----
  sch.day = 80; resetConvo({ tradeGiveUp: { hawker: { n: 2 } } }); stock();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  ok(c.pendingHawk, 'hawker terms for success-clear check');
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_yes'); });
  eq(c.tradeGiveUp && c.tradeGiveUp.hawker, undefined,
    'successful hawker_yes clears decline count');
  sch.day = 90; resetConvo({ tradeGiveUp: { hawker: { n: 3, until: 120 } } }); stock();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_yes'); });
  eq(c.tradeGiveUp && c.tradeGiveUp.hawker, undefined,
    'successful buy during rest (deliberate ask) clears rest');

  // ---- failed yes counts as decline ----
  sch.day = 130; resetConvo({ tradeGiveUp: { hawker: { n: 2 } } }); stock(999999);
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  ok(c.pendingHawk, 'hawker terms for failed-yes check');
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_yes'); });
  eq(c.tradeGiveUp.hawker.n, 3, 'failed hawker_yes (could not pay) counts as decline');
  eq(c.tradeGiveUp.hawker.until, 160, 'failed yes as 3rd decline triggers rest');

  // ---- unanswered terms + empty pitch do not count ----
  sch.day = 170; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade, 'trade terms laid out (unanswered check)');
  eq(c.tradeGiveUp, undefined, 'terms laid out: no give-up count');
  sch.day = 173; resetConvo({ tradeCool: c.tradeCool });
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  eq(c.tradeGiveUp, undefined, 'abandoned terms again: still no count (no answer is not a no)');
  vil.hawkerStock[seller].sold = true;
  sch.day = 176; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  eq(c.tradeGiveUp, undefined, 'sold-out empty pitch: no give-up count');

  // ---- trade_no trigger voiced ----
  sch.day = 180; resetConvo({ tradeGiveUp: { trade: { n: 2 } },
    thread: 'trade', pendingTrade: { pid: 'burdock', price: 'food' } });
  let r;
  await quietLog(async () => { r = Game.convoTurn(seller, 'trade_no'); });
  eq(c.tradeGiveUp.trade.until, 210, '3rd trade decline rests trade verb 30d');
  ok(/won't keep asking/.test(lastLine(r)),
    '3rd trade decline voiced as giving up: ' + lastLine(r).slice(0, 100));
  sch.day = 190; resetConvo({ tradeGiveUp: c.tradeGiveUp });
  got = page(seller, crowded);
  ok(!got.includes('trade') && got.includes('hawker'),
    'trade resting: trade stripped, hawker unaffected');

  // ---- give-up suppresses without TRADECOOL ----
  setCool(null); sch.day = 190; resetConvo({ tradeGiveUp: { hawker: { n: 3, until: 220 } } });
  got = page(seller, crowded);
  ok(!got.includes('hawker'), 'give-up rest suppresses even with TRADECOOL off');
  setCool('2');

  // ---- save/load round-trip ----
  sch.day = 200; resetConvo({ tradeGiveUp: { hawker: { n: 3, until: 230 }, trade: { n: 1 } } });
  const saved = JSON.parse(JSON.stringify(Game.state));
  const restored = saved.village.conv[seller];
  ok(restored && restored.tradeGiveUp && restored.tradeGiveUp.hawker.until === 230,
    'tradeGiveUp survives JSON state serialization (save/load)');
  const keepConv = vil.conv[seller];
  vil.conv[seller] = restored;
  Object.assign(restored, { active: true, thread: 'small', choosingSubject: false,
    windingDown: false, spokenBeat: null, pendingQ: null, reactiveQ: null,
    genericQ: null, pendingTrade: null, pendingHawk: null,
    traderMentioned: true, spent: {}, want: null, menuPage: 0,
    inviteSpoken: false, bondProposalSpoken: false, linkRaiseSpoken: false });
  delete restored.tradeCool;
  sch.day = 210; got = page(seller, crowded);
  ok(!got.includes('hawker'), 'restored give-up rest still suppresses after load');
  setGiveUp(null); got = page(seller, crowded);
  ok(got.includes('hawker'), 'restored record ignored gate-off (exact current behavior)');
  setGiveUp('1'); sch.day = 230; got = page(seller, crowded);
  ok(got.includes('hawker'), 'restored rest expires at until day after load');
  vil.conv[seller] = keepConv;

  console.log('test-tradegiveup-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
