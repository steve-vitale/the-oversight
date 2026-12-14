// test-tradecool2-b.js — proof for sim-tradecool2-b
// (prereg evidence/2026-12-12/sim-tradecool2-b-prereg.md S7).
// Gate spellings (OPT-IN '1'=3-day unchanged + '2'=2-day named;
// unset/=0/other exact TRADESTAGE behavior: no tradeCool
// writes, stale record ignored), browser-guard form, =2
// cooldown fires (terms / decline re-stamp / abandonment /
// empty pitch), suppressed rest of D + D+1, re-staged D+2,
// =1 window unchanged (suppressed D..D+2, back D+3),
// successful yes clears (trade + hawker), failed yes keeps,
// per-person and per-verb isolation, choosing-subject
// deliberate route kept, owned menus untouched, save/load
// round-trip of the convo record, no RNG draws, staged
// encounter-gear fixture (geared scholar WITH party — Steve
// 2026-11-13): real convo, mentioned trader, verb offered,
// terms, decline, verb gone next day, back D+2. Analyzer
// --selftest required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-tradecool2-b.js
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
function setCool(v) {
  if (v === null) delete process.env.TRADECOOL;
  else process.env.TRADECOOL = v;
}
function setStage(v) {
  if (v === null) delete process.env.TRADESTAGE;
  else process.env.TRADESTAGE = v;
}

(async function () {
  // ---- browser-guard form + spelling contract ----
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'conversation.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.TRADECOOL === '1'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 1 (3-day, browser-safe)');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.TRADECOOL === '2'/.test(src),
    'gate uses house typeof-process guard, OPT-IN === 2 (2-day, browser-safe)');
  ok(/tradeCoolWindow/.test(src), 'window length read from guarded spelling');
  ok(!/(^|[^.\w])process\.env\.TRADECOOL/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.TRADECOOL/g, '')),
    'no bare process.env.TRADECOOL outside the guard');
  console.log('tradecool spelling: OPT-IN (=== 1 is 3-day, === 2 is 2-day, no flip this arm)');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-tradecool2-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, substrate both gates ----
  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  process.env.TRADEPRICE = '1'; // substrate both legs (prereg S2)
  setStage('1');
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tradecool2-b-unit', captureSysSay: sysLines });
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
  eq(Game.hasDiscovered('trade'), false, 'trade undiscovered at fixture start');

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
    c.replyMenu = null;
    return c;
  };
  const page = (vid, choiceIds) => ids(Game.convoMenuPage(vid, menu(choiceIds)));
  const crowded = ['ask:personal', 'dlg:more', 'agree', 'leave'];
  const big = ['betrayal:case', 'alive:x', 'dlg:commit', 'ask:goal',
    'offer_help', 'teach', 'invite_party', 'ask:gossip', 'trade',
    'ask:personal', 'subject', 'leave'];

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- baseline: staged verb offered, cool unset ----
  setCool(null); sch.day = 40; resetConvo();
  let got = page(seller, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'cool unset: TRADESTAGE guarantee injects owed verbs (control shape)');

  // ---- =2 cooldown fires: suppresses rest of D + D+1, back D+2 ----
  setCool('2'); eq(Game.tradeCoolWindow(), 2, '=2 window is 2 days');
  resetConvo({ tradeCool: { trade: 42 } }); // stamped d40 under =2
  sch.day = 40; got = page(seller, crowded);
  ok(!got.includes('trade'), '=2 cooldown rest of D: trade not re-injected');
  ok(got.includes('hawker'), 'per-verb isolation: hawker still staged');
  sch.day = 41; resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, crowded);
  ok(!got.includes('trade'), '=2 cooldown D+1: still suppressed');
  sch.day = 42; resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), '=2 cooldown expires: verb re-staged D+2');
  resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, big);
  ok(got.includes('trade'), '=2 re-staged D+2: owed trade ranked page 1 of paged menu');

  // natural verb stripped + page-1 rank lost while cooled;
  // choosing-subject deliberate route kept
  sch.day = 41; resetConvo({ tradeCool: { trade: 42, hawker: 42 } });
  got = page(seller, ['trade', 'hawker', 'ask:personal', 'leave']);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'cooled: natural trade/hawker stripped from non-owned menu');
  resetConvo({ tradeCool: { trade: 42 }, choosingSubject: true });
  got = page(seller, ['trade', 'ask:personal', 'leave']);
  ok(got.includes('trade'), 'choosing-subject menu keeps deliberate trade route');
  resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, big);
  ok(!got.includes('trade') && got.includes('menu:more'),
    'cooled: no page-1 rank (verb gone from paged menu)');

  // resume strip: cooled verb no longer exempt
  resetConvo({ thread: 'goal', _resumedOnce: true, _resumeOwnsTid: 'goal',
    tradeCool: { trade: 42, hawker: 42 } });
  got = page(seller, ['teach', 'trade', 'hawker', 'leave']);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'cooled: resume-strip exemption withdrawn');

  // owned menus untouched: live terms yes/no never stripped
  resetConvo({ thread: 'trade', pendingTrade: { pid: 'burdock', price: 'food' },
    tradeCool: { trade: 42 } });
  got = page(seller, ['trade_yes', 'trade_no', 'leave']);
  ok(got.includes('trade_yes') && got.includes('trade_no'),
    'owned terms menu untouched by cooldown');

  // ---- per-person isolation ----
  const vpOther = (Game.data.villagers || []).find(x => x.id === other);
  vpOther.formerOccupation = 'botanist'; vpOther.entrepreneurial = true;
  const cOther = Game.convoGet(other);
  Object.assign(cOther, { active: true, thread: 'small', traderMentioned: true,
    spent: {}, heldBeats: [], want: null, pendingQ: null, reactiveQ: null,
    genericQ: null, pendingTrade: null, pendingHawk: null,
    windingDown: false, spokenBeat: null, choosingSubject: false,
    _resumedOnce: false, _resumeOwnsTid: null, menuPage: 0 });
  delete cOther.tradeCool;
  sch.day = 41; resetConvo({ tradeCool: { trade: 42, hawker: 42 } });
  got = page(other, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'per-person isolation: other trader unaffected by seller cooldown');

  // ---- gate-off identity: stale record ignored, no writes ----
  setCool('0'); sch.day = 41; resetConvo({ tradeCool: { trade: 42, hawker: 42 } });
  got = page(seller, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'cool =0: stale tradeCool ignored, exact TRADESTAGE menu');
  setCool(null); resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'cool unset: stale tradeCool ignored');
  setCool('yes'); resetConvo({ tradeCool: { trade: 42 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'cool =yes (other spelling): opt-in only, ignored');

  Math.random = realRandom;
  eq(draws, 0, 'menu staging/cooldown draws no RNG either spelling');
  setCool('1'); eq(Game.tradeCoolWindow(), 3, '=1 window is 3 days (unchanged)');
  setCool(null); eq(Game.tradeCoolWindow(), 0, 'unset window 0 (gate off)');
  setCool('0'); eq(Game.tradeCoolWindow(), 0, '=0 window 0 (gate off)');
  setCool('3'); eq(Game.tradeCoolWindow(), 0, '=3 other spelling window 0 (opt-in only)');
  ok(!Game.tradeCoolOn(), '=3 other spelling: gate off');

  // ---- real sitting (=2): terms stamp, decline re-stamps, gone, back D+2 ----
  setCool('2'); sch.day = 40; resetConvo();
  got = page(seller, crowded);
  ok(got.includes('trade'), 'real fixture: trade verb offered to mentioned trader');
  let result;
  await quietLog(async () => { result = Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade && c.pendingTrade.pid && c.pendingTrade.price,
    'picking trade lays out terms (pendingTrade pid+price)');
  eq(c.tradeCool && c.tradeCool.trade, 42, '=2 terms laid out stamps cooldown until D+2');
  const line = (result && (result.line || result.text)) ||
    ((c.transcript || []).filter(t => t.who === 'them').pop() || {}).text || '';
  ok(/collector|kcal|know|worth|remember/i.test(String(line)),
    'terms dialogue narrates honestly: ' + String(line).slice(0, 120));
  // abandonment: leave terms unanswered, next sitting verb gone
  sch.day = 41; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'abandoned terms: verb not re-pitched next day');
  // decline re-stamps from decline day
  sch.day = 42; resetConvo({ thread: 'trade',
    pendingTrade: { pid: c.pendingTrade ? c.pendingTrade.pid : 'burdock', price: 'food' },
    tradeCool: { trade: 42 } });
  await quietLog(async () => { Game.convoTurn(seller, 'trade_no'); });
  eq(c.tradeCool && c.tradeCool.trade, 44, '=2 decline re-stamps window from decline day');
  sch.day = 43; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('trade'), '=2 decline window: suppressed day after decline');
  sch.day = 44; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(got.includes('trade'), '=2 decline window expires D+2: re-ask reads human');

  // ---- =1 window unchanged: real terms stamp D+3, back D+3 ----
  setCool('1'); sch.day = 40; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade, '=1 real fixture: terms laid out');
  eq(c.tradeCool && c.tradeCool.trade, 43, '=1 terms stamp exactly D+3 (unchanged)');
  sch.day = 42; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('trade'), '=1 cooldown D+2: still suppressed (unchanged)');
  sch.day = 43; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(got.includes('trade'), '=1 cooldown expires D+3: re-staged (unchanged)');
  c.saidLinesConvo = []; c.saidLines = []; if (c.transcript) c.transcript.length = 0;

  // ---- successful yes clears; failed yes keeps ----
  setCool('2'); sch.day = 50; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade, 'terms laid out again after window');
  eq(c.tradeCool && c.tradeCool.trade, 52, '=2 terms re-stamp cooldown');
  const pid = c.pendingTrade.pid;
  const lvlBefore = ((Game.state.codex.plants || {})[pid] || {}).level || 0;
  await quietLog(async () => { Game.convoTurn(seller, 'trade_yes'); });
  const lvlAfter = ((Game.state.codex.plants || {})[pid] || {}).level || 0;
  if (lvlAfter > lvlBefore) {
    eq(c.tradeCool && c.tradeCool.trade, undefined,
      'successful trade_yes clears cooldown (level ' + lvlBefore + '->' + lvlAfter + ')');
  } else {
    eq(c.tradeCool && c.tradeCool.trade, 52,
      'failed trade_yes keeps cooldown (no level gain)');
  }
  // hawker: terms stamp, decline re-stamp, couldn't-pay keeps
  vil.hawkerStock = vil.hawkerStock || {};
  vil.hawkerStock[seller] = { name: 'Smoked strips', kind: 'food',
    itemId: 'smoked_test', price: 300, units: 2, kcalEach: 300, sold: false };
  sch.day = 60; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  ok(c.pendingHawk, 'hawker terms laid out (pendingHawk)');
  eq(c.tradeCool && c.tradeCool.hawker, 62, '=2 hawker terms stamp cooldown');
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_no'); });
  eq(c.tradeCool && c.tradeCool.hawker, 62, 'hawker decline same day keeps window');
  sch.day = 61; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('hawker') && got.includes('trade'),
    'hawker cooled next day, trade unaffected (per-verb)');
  // hawker successful buy clears
  vil.hawkerStock[seller].sold = false;
  sch.day = 65; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  ok(c.pendingHawk, 'hawker terms laid out again after window');
  eq(c.tradeCool && c.tradeCool.hawker, 67, '=2 hawker terms re-stamp');
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_yes'); });
  eq(c.tradeCool && c.tradeCool.hawker, undefined,
    'successful hawker_yes clears cooldown (ware bought)');
  // sold-out empty pitch stamps
  vil.hawkerStock[seller].sold = true;
  sch.day = 70; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  eq(c.tradeCool && c.tradeCool.hawker, 72, '=2 sold-out pitch stamps cooldown');
  // nothing-known empty pitch stamps: scholar knows other's
  // whole pool deep, so tradeable list is honestly empty
  const otherPool = Game.traderKnowledge(other, true) || [];
  const savedPlants = {};
  Game.state.codex.plants = Game.state.codex.plants || {};
  for (const pid2 of otherPool) {
    savedPlants[pid2] = Game.state.codex.plants[pid2];
    Game.state.codex.plants[pid2] = Object.assign({}, savedPlants[pid2], { level: 3 });
  }
  eq((Game.traderKnowledge(other) || []).length, 0,
    'other has nothing tradeable for empty-pitch check');
  Object.assign(cOther, { active: true, thread: 'small', pendingTrade: null,
    pendingHawk: null, spent: {}, traderMentioned: true });
  delete cOther.tradeCool;
  sch.day = 75;
  await quietLog(async () => { Game.convoTurn(other, 'trade'); });
  eq(cOther.tradeCool && cOther.tradeCool.trade, 77,
    '=2 nothing-known pitch stamps cooldown');
  for (const pid2 of otherPool) {
    if (savedPlants[pid2]) Game.state.codex.plants[pid2] = savedPlants[pid2];
    else delete Game.state.codex.plants[pid2];
  }

  // ---- gate-off handlers write nothing (identity) ----
  setCool(null); sch.day = 80; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade, 'cool unset: terms still laid out (TRADESTAGE shape)');
  eq(c.tradeCool, undefined, 'cool unset: no tradeCool write on terms');
  await quietLog(async () => { Game.convoTurn(seller, 'trade_no'); });
  eq(c.tradeCool, undefined, 'cool unset: no tradeCool write on decline');
  setCool('0'); resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  eq(c.tradeCool, undefined, 'cool =0: no tradeCool write on hawker pitch');

  // ---- save/load round-trip: convo record is village state ----
  setCool('2'); sch.day = 90; resetConvo({ tradeCool: { trade: 92, hawker: 92 } });
  const saved = JSON.parse(JSON.stringify(Game.state));
  const restored = saved.village.conv[seller];
  ok(restored && restored.tradeCool && restored.tradeCool.trade === 92 &&
     restored.tradeCool.hawker === 92,
    'tradeCool survives JSON state serialization (save/load)');
  const keepConv = vil.conv[seller];
  vil.conv[seller] = restored;
  Object.assign(restored, { active: true, thread: 'small', choosingSubject: false,
    windingDown: false, spokenBeat: null, pendingQ: null, reactiveQ: null,
    genericQ: null, pendingTrade: null, pendingHawk: null,
    traderMentioned: true, spent: {}, want: null, menuPage: 0,
    inviteSpoken: false, bondProposalSpoken: false, linkRaiseSpoken: false });
  sch.day = 91;
  got = page(seller, crowded);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'restored =2 cooldown still suppresses after load (D+1)');
  setCool(null);
  got = page(seller, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'restored record ignored gate-off (exact TRADESTAGE)');
  setCool('2'); sch.day = 92;
  got = page(seller, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'restored =2 cooldown expires D+2 after load');
  vil.conv[seller] = keepConv;

  console.log('test-tradecool2-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
