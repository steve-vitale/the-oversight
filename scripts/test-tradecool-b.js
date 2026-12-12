// test-tradecool-b.js — proof for sim-tradecool-b
// (prereg evidence/2026-12-12/sim-tradecool-b-prereg.md S7).
// Gate spellings (OPT-IN === '1' named; unset/=0/other exact
// TRADESTAGE behavior: no tradeCool writes, stale record
// ignored), browser-guard form, cooldown fires (terms /
// decline re-stamp / abandonment / empty pitch), expires at
// D+3, successful yes clears, failed yes keeps, per-person
// and per-verb isolation, choosing-subject deliberate route
// kept, owned menus untouched, save/load round-trip of the
// convo record, no RNG draws, staged encounter-gear fixture
// (geared scholar WITH party — Steve 2026-11-13): real convo,
// mentioned trader, verb offered, terms, decline, verb gone,
// back after window. Analyzer --selftest required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-tradecool-b.js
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
    'gate uses house typeof-process guard, OPT-IN === 1 (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.TRADECOOL/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.TRADECOOL/g, '')),
    'no bare process.env.TRADECOOL outside the guard');
  console.log('tradecool spelling: OPT-IN (=== 1, no flip this arm)');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-tradecool-b.js'), '--selftest'],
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
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tradecool-b-unit', captureSysSay: sysLines });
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

  // ---- cooldown fires: terms stamp suppresses D..D+2, expires D+3 ----
  setCool('1'); resetConvo({ tradeCool: { trade: 43 } }); // stamped d40
  sch.day = 40; got = page(seller, crowded);
  ok(!got.includes('trade'), 'cooldown D: trade not re-injected');
  ok(got.includes('hawker'), 'per-verb isolation: hawker still staged');
  sch.day = 42; resetConvo({ tradeCool: { trade: 43 } });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'cooldown D+2: still suppressed');
  sch.day = 43; resetConvo({ tradeCool: { trade: 43 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'cooldown expires D+3: verb re-staged');

  // natural verb stripped + page-1 rank lost while cooled;
  // choosing-subject deliberate route kept
  sch.day = 41; resetConvo({ tradeCool: { trade: 43, hawker: 43 } });
  got = page(seller, ['trade', 'hawker', 'ask:personal', 'leave']);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'cooled: natural trade/hawker stripped from non-owned menu');
  resetConvo({ tradeCool: { trade: 43 }, choosingSubject: true });
  got = page(seller, ['trade', 'ask:personal', 'leave']);
  ok(got.includes('trade'), 'choosing-subject menu keeps deliberate trade route');
  resetConvo({ tradeCool: { trade: 43 } });
  got = page(seller, big);
  ok(!got.includes('trade') && got.includes('menu:more'),
    'cooled: no page-1 rank (verb gone from paged menu)');

  // resume strip: cooled verb no longer exempt
  resetConvo({ thread: 'goal', _resumedOnce: true, _resumeOwnsTid: 'goal',
    tradeCool: { trade: 43, hawker: 43 } });
  got = page(seller, ['teach', 'trade', 'hawker', 'leave']);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'cooled: resume-strip exemption withdrawn');

  // owned menus untouched: live terms yes/no never stripped
  resetConvo({ thread: 'trade', pendingTrade: { pid: 'burdock', price: 'food' },
    tradeCool: { trade: 43 } });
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
  sch.day = 41; resetConvo({ tradeCool: { trade: 43, hawker: 43 } });
  got = page(other, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'per-person isolation: other trader unaffected by seller cooldown');

  // ---- gate-off identity: stale record ignored, no writes ----
  setCool('0'); sch.day = 41; resetConvo({ tradeCool: { trade: 43, hawker: 43 } });
  got = page(seller, crowded);
  ok(got.includes('trade') && got.includes('hawker'),
    'cool =0: stale tradeCool ignored, exact TRADESTAGE menu');
  setCool(null); resetConvo({ tradeCool: { trade: 43 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'cool unset: stale tradeCool ignored');
  setCool('yes'); resetConvo({ tradeCool: { trade: 43 } });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'cool =yes (other spelling): opt-in only, ignored');

  Math.random = realRandom;
  eq(draws, 0, 'menu staging/cooldown draws no RNG either spelling');

  // ---- real sitting: terms stamp, decline re-stamps, gone, back ----
  setCool('1'); sch.day = 40; resetConvo();
  got = page(seller, crowded);
  ok(got.includes('trade'), 'real fixture: trade verb offered to mentioned trader');
  let result;
  await quietLog(async () => { result = Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade && c.pendingTrade.pid && c.pendingTrade.price,
    'picking trade lays out terms (pendingTrade pid+price)');
  eq(c.tradeCool && c.tradeCool.trade, 43, 'terms laid out stamps cooldown until D+3');
  const line = (result && (result.line || result.text)) ||
    ((c.transcript || []).filter(t => t.who === 'them').pop() || {}).text || '';
  ok(/collector|kcal|know|worth|remember/i.test(String(line)),
    'terms dialogue narrates honestly: ' + String(line).slice(0, 120));
  // abandonment: leave terms unanswered, next sitting verb gone
  sch.day = 41; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'abandoned terms: verb not re-pitched next day');
  // decline re-stamps from decline day
  sch.day = 43; resetConvo({ thread: 'trade',
    pendingTrade: { pid: c.pendingTrade ? c.pendingTrade.pid : 'burdock', price: 'food' },
    tradeCool: { trade: 43 } });
  await quietLog(async () => { Game.convoTurn(seller, 'trade_no'); });
  eq(c.tradeCool && c.tradeCool.trade, 46, 'decline re-stamps window from decline day');
  sch.day = 45; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'decline window: suppressed D+2 after decline');
  sch.day = 46; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'decline window expires: re-ask after 3 days reads human');

  // ---- successful yes clears; failed yes keeps ----
  sch.day = 50; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade, 'terms laid out again after window');
  eq(c.tradeCool && c.tradeCool.trade, 53, 'terms re-stamp cooldown');
  const pid = c.pendingTrade.pid;
  const lvlBefore = ((Game.state.codex.plants || {})[pid] || {}).level || 0;
  await quietLog(async () => { Game.convoTurn(seller, 'trade_yes'); });
  const lvlAfter = ((Game.state.codex.plants || {})[pid] || {}).level || 0;
  if (lvlAfter > lvlBefore) {
    eq(c.tradeCool && c.tradeCool.trade, undefined,
      'successful trade_yes clears cooldown (level ' + lvlBefore + '->' + lvlAfter + ')');
  } else {
    eq(c.tradeCool && c.tradeCool.trade, 53,
      'failed trade_yes keeps cooldown (no level gain)');
  }
  // hawker: terms stamp, decline re-stamp, couldn't-pay keeps
  vil.hawkerStock = vil.hawkerStock || {};
  vil.hawkerStock[seller] = { name: 'Smoked strips', kind: 'food',
    itemId: 'smoked_test', price: 300, units: 2, kcalEach: 300, sold: false };
  sch.day = 60; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  ok(c.pendingHawk, 'hawker terms laid out (pendingHawk)');
  eq(c.tradeCool && c.tradeCool.hawker, 63, 'hawker terms stamp cooldown');
  await quietLog(async () => { Game.convoTurn(seller, 'hawker_no'); });
  eq(c.tradeCool && c.tradeCool.hawker, 63, 'hawker decline same day keeps window');
  sch.day = 61; resetConvo({ tradeCool: c.tradeCool });
  got = page(seller, crowded);
  ok(!got.includes('hawker') && got.includes('trade'),
    'hawker cooled next day, trade unaffected (per-verb)');
  // sold-out empty pitch stamps
  vil.hawkerStock[seller].sold = true;
  sch.day = 70; resetConvo();
  await quietLog(async () => { Game.convoTurn(seller, 'hawker'); });
  eq(c.tradeCool && c.tradeCool.hawker, 73, 'sold-out pitch stamps cooldown');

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
  setCool('1'); sch.day = 90; resetConvo({ tradeCool: { trade: 93, hawker: 92 } });
  const saved = JSON.parse(JSON.stringify(Game.state));
  const restored = saved.village.conv[seller];
  ok(restored && restored.tradeCool && restored.tradeCool.trade === 93 &&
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
    'restored cooldown still suppresses after load');
  vil.conv[seller] = keepConv;

  console.log('test-tradecool-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
