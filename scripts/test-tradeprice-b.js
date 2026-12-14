// test-tradeprice-b.js — proof for sim-tradeprice-b
// (prereg evidence/2026-12-12/sim-tradeprice-b-prereg.md S7).
// Gate spellings (pre-flip opt-in === '1' / post-flip
// default-ON !== '0'; proof detects spelling and pins the
// matching contract, naming which), exact-old decline-always
// + initiation 50 when off, price-aware accepts/declines per
// frozen thresholds, hidden ware-truth never read, fail-open
// on absent stamp, raise/ans/teach/ask never displaced, no
// RNG, staged encounter-gear fixture (geared scholar WITH
// party — Steve 2026-11-13): real pendingTrade/pendingHawk,
// affordable accepted, hungry/poor declined, raise answered.
// Analyzer --selftest run as a child and required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-tradeprice-b.js
'use strict';
const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };
const competent = require('./policies/competent');
const menu = ids => ids.map(id => ({ id, label: id }));
function setGate(v) {
  if (v === null) delete process.env.TRADEPRICE;
  else process.env.TRADEPRICE = v;
}
function clearSubstrate() {
  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT'])
    delete process.env[k];
}
const tp = over => Object.assign({
  kind: 'trade', priceKind: 'food', priceKcal: 300, pid: 'burdock',
  plantLevel: 0, teachableSurplus: 0, pantryKcal: 100000,
  pantryDays: 2, living: 25, scholarKcal: 2000, scholarCap: 2400,
  finishedKcal: 3000, wareName: null, wareKind: null,
  warePriceKcal: 0, wareValueKcal: 0, alreadyCarries: false,
  savvy: 0,
}, over || {});
const TRADE_MENU = ['trade_yes', 'trade_no', 'leave'];
const HAWK_MENU = ['hawker_yes', 'hawker_no', 'leave'];

(async function () {
  clearSubstrate();
  eq(typeof competent.tradepriceOn, 'function', 'tradepriceOn exists');
  eq(typeof competent.tradepriceContext, 'function', 'tradepriceContext exists');
  eq(typeof competent.tradepriceAccepts, 'function', 'tradepriceAccepts exists');

  // ---- gate spelling contract (detected, named) ----
  setGate(null);
  const flipped = competent.tradepriceOn() === true;
  console.log('tradeprice spelling: ' + (flipped
    ? 'DEFAULT-ON (!== 0, pooled GO flip landed)'
    : 'OPT-IN (=== 1, pre-flip)'));
  setGate('1'); eq(competent.tradepriceOn(), true, 'on at =1');
  setGate('0'); eq(competent.tradepriceOn(), false, 'off at =0 (exact old)');
  setGate('yes'); eq(competent.tradepriceOn(), flipped, 'at =yes matches spelling');
  setGate(''); eq(competent.tradepriceOn(), flipped, "at ='' matches spelling (why corpus deletes vars)");

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- gate off: exact old decline-always + initiation 50 ----
  setGate('0');
  eq(competent.talkChoiceScore('trade'), 50, 'off: trade initiation unknown 50');
  eq(competent.talkChoiceScore('hawker'), 50, 'off: hawker initiation unknown 50');
  eq(competent.talkChoiceScore('trade_yes'), 34, 'off: trade_yes 34');
  eq(competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'x@1#1', __tradePrice: tp() }).id, 'trade_no',
    'off: decline-always even with affordable stamp');
  eq(competent.pickTalkChoice(menu(HAWK_MENU),
    { __salt: 'x@1#1', __tradePrice: tp({ kind: 'hawker', wareKind: 'tool', warePriceKcal: 400 }) }).id,
    'hawker_no', 'off: hawker decline-always');
  setGate(null);
  eq(competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'x@1#1', __tradePrice: tp() }).id,
    flipped ? 'trade_yes' : 'trade_no',
    'unset pick matches ' + (flipped ? '=1 (default-ON)' : '=0 (opt-in)'));

  // ---- gate on: initiation 62, below ask/teach/ans/raise ----
  setGate('1');
  eq(competent.talkChoiceScore('trade'), 62, 'on: trade initiation 62');
  eq(competent.talkChoiceScore('hawker'), 62, 'on: hawker initiation 62');
  ok(competent.talkChoiceScore('trade') > competent.talkChoiceScore('dlg:more'),
    'initiation above generic engage 60');
  ok(competent.talkChoiceScore('trade') < competent.talkChoiceScore('ask') &&
     competent.talkChoiceScore('trade') < competent.talkChoiceScore('teach') &&
     competent.talkChoiceScore('trade') < competent.talkChoiceScore('ans:q:a') &&
     competent.talkChoiceScore('trade') < competent.talkChoiceScore('link:accept'),
    'initiation below ask/teach/ans/link:accept');

  // ---- price-aware trade accepts/declines (frozen thresholds) ----
  const pickTrade = stamp => competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'x@1#1', __tradePrice: stamp }).id;
  eq(pickTrade(tp()), 'trade_yes', 'food affordable+margin: accept');
  eq(pickTrade(tp({ scholarKcal: 1099 })), 'trade_no', 'food hungry scholar (<1100): decline');
  eq(pickTrade(tp({ scholarKcal: 1100 })), 'trade_yes', 'food at 1100 reserve boundary: accept');
  eq(pickTrade(tp({ pantryDays: 0.99 })), 'trade_no', 'food thin pantry (<1.0d): decline');
  eq(pickTrade(tp({ pantryDays: 1.0 })), 'trade_yes', 'food at 1.0 pantry-day boundary: accept');
  eq(pickTrade(tp({ priceKind: 'trust', priceKcal: 0, scholarKcal: 100, pantryDays: 0 })),
    'trade_yes', 'trust price: accept even hungry/poor (free)');
  eq(pickTrade(tp({ priceKind: 'trust', plantLevel: 3 })), 'trade_no',
    'already deep (level 3): decline, nothing to buy');
  eq(pickTrade(tp({ priceKind: 'knowledge', priceKcal: 0, teachableSurplus: 1 })),
    'trade_yes', 'knowledge with teachable surplus: accept');
  eq(pickTrade(tp({ priceKind: 'knowledge', priceKcal: 0, teachableSurplus: 0 })),
    'trade_no', 'knowledge without surplus: decline');
  eq(pickTrade(tp({ priceKind: 'mystery' })), 'trade_no', 'unknown price kind: decline');
  eq(pickTrade(null), 'trade_no', 'no stamp: fail open to old decline');
  eq(pickTrade(tp({ kind: 'hawker' })), 'trade_no', 'kind mismatch: fail open to old decline');

  // ---- price-aware hawker accepts/declines ----
  const pickHawk = stamp => competent.pickTalkChoice(menu(HAWK_MENU),
    { __salt: 'x@1#1', __tradePrice: stamp }).id;
  const tool = over => tp(Object.assign({ kind: 'hawker', priceKind: null,
    wareName: 'Crude bow', wareKind: 'tool', warePriceKcal: 400,
    priceKcal: 400 }, over || {}));
  eq(pickHawk(tool()), 'hawker_yes', 'tool affordable+need: accept');
  eq(pickHawk(tool({ finishedKcal: 399 })), 'hawker_no', 'cannot pay finished food: decline');
  eq(pickHawk(tool({ finishedKcal: 1199 })), 'hawker_no', 'price over 1/3 finished: decline');
  eq(pickHawk(tool({ finishedKcal: 1200 })), 'hawker_yes', 'price at 1/3 boundary: accept');
  eq(pickHawk(tool({ alreadyCarries: true })), 'hawker_no', 'duplicate tool: decline');
  eq(pickHawk(tool({ pantryDays: 0.74 })), 'hawker_no', 'tool from thin pantry: decline');
  eq(pickHawk(tool({ scholarKcal: 799 })), 'hawker_no', 'tool while hungry: decline');
  const strips = over => tool(Object.assign({ wareName: 'Smoked strips',
    wareKind: 'food', warePriceKcal: 500, priceKcal: 500,
    wareValueKcal: 600, scholarKcal: 100, pantryDays: 0 }, over || {}));
  eq(pickHawk(strips()), 'hawker_yes', 'food ware at discount: accept even hungry');
  eq(pickHawk(strips({ wareValueKcal: 574 })), 'hawker_no',
    'steep food ware (<1.15x value): decline');
  eq(pickHawk(strips({ wareValueKcal: 575 })), 'hawker_yes',
    'food ware at 1.15x boundary: accept');

  // ---- never displaces raise/ans/teach/ask ----
  eq(competent.pickTalkChoice(menu(['link:accept', 'trade_yes', 'trade_no', 'leave']),
    { __salt: 'x', __tradePrice: tp() }).id, 'link:accept',
    'raise never displaced by trade accept');
  eq(competent.pickTalkChoice(menu(['ans:q:a', 'hawker_yes', 'hawker_no', 'leave']),
    { __salt: 'x', __tradePrice: tool() }).id, 'ans:q:a',
    'ans never displaced by hawker accept');
  eq(competent.pickTalkChoice(menu(['teach', 'trade', 'leave']),
    { __salt: 'x' }).id, 'teach', 'teach not displaced by initiation');
  // ask (68) vs trade (62): rotation band may vary by salt, but
  // score order is pinned above; raise/ans are the hard bars.

  // ---- hidden ware-truth never read ----
  const src = fs.readFileSync(path.join(__dirname, 'policies', 'competent.js'), 'utf8');
  const ctxSrc = src.slice(src.indexOf('function tradepriceContext'),
    src.indexOf('function tradepriceAccepts'));
  ok(ctxSrc.length > 0 && !/\.scam/.test(ctxSrc),
    'tradepriceContext source reads no hidden ware-truth field');
  ok(!/\.scam/.test(src.slice(src.indexOf('TRADEPRICE (sim-tradeprice-b'),
    src.indexOf('ROLEPICK (sim-rolepick-b'))),
    'whole TRADEPRICE block reads no hidden ware-truth field');

  Math.random = realRandom;
  eq(draws, 0, 'picker path draws no RNG either spelling');

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-tradeprice-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, shipped-default substrate ----
  clearSubstrate();
  setGate('1');
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tradeprice-b-unit', captureSysSay: sysLines });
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
  // Village margin + body fullness + finished pack food.
  vil.pantry = vil.pantry || [];
  vil.pantry.push({ name: 'Test stores', kcalEach: 1000, units: 200 });
  sch.inventory = sch.inventory || [];
  sch.inventory.push({ itemId: 'smoked_test', name: 'Smoked strips',
    kcalEach: 300, units: 10, prep: 'smoked' });
  sch.kcal = 2000;
  const plants = (Game.data.plants || []).map(p => p.id);
  ok(plants.length >= 2, 'plant pool present');
  const offeredPid = plants.find(pid => {
    const e = ((Game.state.codex || {}).plants || {})[pid];
    return !e || (e.level || 0) < 3;
  });
  const convo = Game.convoGet(seller);
  convo.thread = 'trade';
  convo.pendingTrade = { pid: offeredPid, price: 'food' };
  convo.pendingHawk = null;
  let stamp = competent.tradepriceContext(Game, seller);
  ok(stamp && stamp.kind === 'trade' && stamp.priceKind === 'food' &&
     stamp.priceKcal === 300, 'real stamp reads pending trade terms');
  ok(stamp.pantryDays >= 1 && stamp.scholarKcal === 2000,
    'real stamp reads pantry margin + body kcal');
  eq(competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'trade_yes',
    'staged affordable food-price deal: accept');
  sch.kcal = 500;
  stamp = competent.tradepriceContext(Game, seller);
  eq(competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'trade_no',
    'staged hungry scholar: decline');
  sch.kcal = 2000;
  convo.pendingTrade = { pid: offeredPid, price: 'trust' };
  stamp = competent.tradepriceContext(Game, seller);
  eq(competent.pickTalkChoice(menu(TRADE_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'trade_yes',
    'staged trust-price deal: accept');
  // Hawker: fair tool accepted; steep duplicate/hungry declined.
  convo.thread = null; convo.pendingTrade = null; convo.pendingHawk = true;
  vil.hawkerStock = vil.hawkerStock || {};
  vil.hawkerStock[seller] = { kind: 'tool', itemId: 'test_tool_xyz',
    name: 'Test tool', price: 400, sold: false, kg: 0.5,
    scam: { kind: 'overprice', truePrice: 100 } };
  stamp = competent.tradepriceContext(Game, seller);
  ok(stamp && stamp.kind === 'hawker' && stamp.warePriceKcal >= 400 &&
     stamp.finishedKcal >= 3000, 'real stamp reads ware + finished food');
  eq(competent.pickTalkChoice(menu(HAWK_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'hawker_yes',
    'staged fair-price ware accepted (hidden truth not read)');
  vil.hawkerStock[seller].price = 5000;
  stamp = competent.tradepriceContext(Game, seller);
  eq(competent.pickTalkChoice(menu(HAWK_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'hawker_no',
    'staged steep ware declined on quoted price alone');
  // Raise still answered beside a live deal.
  eq(competent.pickTalkChoice(menu(['link:accept', 'hawker_yes', 'hawker_no', 'leave']),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'link:accept',
    'raise answered before hawker decision');
  // Gate off on the real stamp: exact old decline.
  setGate('0');
  vil.hawkerStock[seller].price = 400;
  stamp = competent.tradepriceContext(Game, seller);
  eq(competent.pickTalkChoice(menu(HAWK_MENU),
    { __salt: 'real@1#1', __tradePrice: stamp }).id, 'hawker_no',
    'gate =0 on real fixture: exact old decline-always');

  console.log('test-tradeprice-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
