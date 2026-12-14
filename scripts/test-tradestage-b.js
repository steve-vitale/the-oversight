// test-tradestage-b.js — proof for sim-tradestage-b
// (prereg evidence/2026-12-12/sim-tradestage-b-prereg.md S7).
// Gate spellings (pre-flip opt-in === '1' / post-flip
// default-ON !== '0'; proof detects spelling from source and
// pins the matching contract, naming which), browser-guard
// form, mention->verb reachable, resume-strip exemption,
// undiscovered/non-trader/spiritless still hidden, owned menus
// untouched, spent verb not re-injected, paging rank page 1,
// no RNG draws, staged encounter-gear fixture (geared scholar
// WITH party — Steve 2026-11-13): real convo, mentioned trader,
// verb offered, terms laid out on pick.
// Analyzer --selftest run as a child and required green.
// Real load via sim-harness (full src/js in index.html order
// minus DOM-only, seeded before eval, Game.save never stubbed).
// Run: node scripts/test-tradestage-b.js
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
function setGate(v) {
  if (v === null) delete process.env.TRADESTAGE;
  else process.env.TRADESTAGE = v;
}

(async function () {
  // ---- browser-guard form + spelling contract (detected, named) ----
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'conversation.js'), 'utf8');
  ok(/typeof process !== 'undefined' && process\.env && process\.env\.TRADESTAGE === '1'/.test(src) ||
     /typeof process !== 'undefined' && process\.env && process\.env\.TRADESTAGE !== '0'/.test(src),
    'gate uses house typeof-process guard (browser-safe)');
  ok(!/(^|[^.\w])process\.env\.TRADESTAGE/.test(src.replace(/typeof process !== 'undefined' && process\.env && process\.env\.TRADESTAGE/g, '')),
    'no bare process.env.TRADESTAGE outside the guard');
  const flipped = /process\.env\.TRADESTAGE !== '0'/.test(src);
  console.log('tradestage spelling: ' + (flipped
    ? 'DEFAULT-ON (!== 0, pooled GO flip landed)'
    : 'OPT-IN (=== 1, pre-flip)'));

  // ---- analyzer selftest green ----
  const self = execFileSync(process.execPath,
    [path.join(__dirname, 'analyze-tradestage-b.js'), '--selftest'],
    { encoding: 'utf8' });
  ok(/selftest \d+\/\d+/.test(self) && !/FAIL/.test(self),
    'analyzer --selftest green: ' + self.trim().split('\n').pop());

  // ---- staged encounter-gear fixture, shipped-default substrate ----
  for (const k of ['ROLETRIM', 'TURNPICK', 'ENDFILLER', 'ACCEPTFLOOR',
    'ACCEPTRATION', 'ROLEPICK', 'ROLEFIT', 'ROLEVACANCY',
    'COMPETENT_TALK', 'RAISER_SEAT']) delete process.env[k];
  process.env.TRADEPRICE = '1'; // substrate both legs (prereg S2)
  const { loadGame, setupGame, quietLog } = require('./sim-harness');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'tradestage-b-unit', captureSysSay: sysLines });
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

  // Seller: knowledge trader (botanist) with entrepreneurial spirit.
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
    c.replyMenu = null;
    return c;
  };
  const page = (vid, choiceIds) => ids(Game.convoMenuPage(vid, menu(choiceIds)));

  let draws = 0; const realRandom = Math.random;
  Math.random = function () { draws++; return realRandom(); };

  // ---- mention->verb guarantee on a crowded non-owned menu ----
  const crowded = ['ask:personal', 'dlg:more', 'agree', 'leave'];
  resetConvo(); setGate('1');
  let got = page(seller, crowded);
  ok(got.includes('trade'), 'gate on: mentioned trader verb injected into crowded menu');
  ok(got.includes('hawker'), 'gate on: spirit hawker verb injected into crowded menu');
  resetConvo(); setGate('0');
  got = page(seller, crowded);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'gate =0: exact old menu, no injection');
  resetConvo(); setGate(null);
  got = page(seller, crowded);
  eq(got.includes('trade'), flipped,
    'unset matches ' + (flipped ? '=1 (default-ON)' : '=0 (opt-in)'));
  setGate('yes'); resetConvo();
  got = page(seller, crowded);
  eq(got.includes('trade'), flipped, 'at =yes matches spelling');

  // ---- knowledge gating: undiscovered / non-trader / spiritless ----
  setGate('1'); resetConvo({ traderMentioned: false });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'undiscovered + unmentioned: trade stays hidden');
  ok(got.includes('hawker'), 'hawker has no discovery gate (existing behavior preserved)');
  vil.discoveries.trade = true; resetConvo({ traderMentioned: false });
  got = page(seller, crowded);
  ok(got.includes('trade'), 'discovered: trade owed without mention');
  delete vil.discoveries.trade;
  const vpOther = (Game.data.villagers || []).find(x => x.id === other);
  vpOther.formerOccupation = 'farmer'; vpOther.entrepreneurial = false;
  delete vpOther._tradeSpiritRolled;
  const cOther = Game.convoGet(other);
  Object.assign(cOther, { active: true, thread: 'small', traderMentioned: true,
    spent: {}, heldBeats: [], want: null, pendingQ: null, reactiveQ: null,
    genericQ: null, pendingTrade: null, pendingHawk: null,
    windingDown: false, spokenBeat: null, choosingSubject: false,
    _resumedOnce: false, _resumeOwnsTid: null, menuPage: 0 });
  got = page(other, crowded);
  ok(!got.includes('trade'), 'non-trader: trade stays hidden even if mentioned flag set');
  ok(!got.includes('hawker'), 'spiritless: hawker stays hidden (no RNG roll triggered)');
  eq(vpOther._tradeSpiritRolled, undefined, 'staging never rolls trade spirit (no RNG)');

  // ---- resume-strip exemption: owed survives, other pivots strip ----
  const resumeMenu = ['teach', 'theorize', 'trade', 'hawker', 'offer_help', 'leave'];
  setGate('1'); resetConvo({ thread: 'goal', _resumedOnce: true, _resumeOwnsTid: 'goal' });
  got = page(seller, resumeMenu);
  ok(got.includes('trade') && got.includes('hawker'),
    'gate on: owed trade/hawker survive resume strip');
  ok(!got.includes('teach') && !got.includes('theorize') && !got.includes('offer_help'),
    'gate on: other pivots still stripped under resume ownership');
  setGate('0'); resetConvo({ thread: 'goal', _resumedOnce: true, _resumeOwnsTid: 'goal' });
  got = page(seller, resumeMenu);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'gate =0: exact old resume strip removes trade/hawker');

  // ---- owned menus untouched ----
  setGate('1');
  resetConvo({ pendingQ: { id: 'q1', answers: [{ id: 'a', label: 'A' }] } });
  got = page(seller, ['ans:q1:a', 'leave']);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'pending question owns menu: no injection');
  resetConvo({ thread: 'trade', pendingTrade: { pid: 'burdock', price: 'food' } });
  got = page(seller, ['trade_yes', 'trade_no', 'leave']);
  ok(got.includes('trade_yes') && !got.includes('trade'),
    'pending trade terms own menu: yes/no only');
  resetConvo({ thread: 'want', want: { id: 'seek_comfort', stage: 1 } });
  got = page(seller, ['dlg:comfort', 'goon', 'leave']);
  ok(!got.includes('trade'), 'want stage owns menu: no injection');
  resetConvo({ windingDown: true });
  got = page(seller, ['leave']);
  ok(!got.includes('trade'), 'winding down: no injection');
  resetConvo({ thread: 'grief' });
  got = page(seller, crowded);
  ok(!got.includes('trade'), 'grief thread: no injection (tone)');
  resetConvo({ thread: 'secret', secretAnswered: false });
  got = page(seller, ['secret:promise', 'leave']);
  ok(!got.includes('trade'), 'unanswered secret: no injection');
  resetConvo({ thread: 'nonverbal' });
  got = page(seller, ['nv:nod', 'leave']);
  ok(!got.includes('trade'), 'nonverbal: no injection');

  // ---- spent verb not re-injected this sitting ----
  resetConvo({ spent: { trade: 1, hawker: 1 } });
  got = page(seller, crowded);
  ok(!got.includes('trade') && !got.includes('hawker'),
    'spent trade/hawker not re-injected same sitting');

  // ---- paging rank: owed verb page 1 on a >7 menu ----
  const big = ['betrayal:case', 'alive:x', 'dlg:commit', 'ask:goal',
    'offer_help', 'teach', 'invite_party', 'ask:gossip', 'trade',
    'ask:personal', 'subject', 'leave'];
  setGate('1'); resetConvo();
  got = page(seller, big);
  ok(got.includes('trade') && got.includes('menu:more'),
    'gate on: owed trade on page 1 of paged menu');
  setGate('0'); resetConvo();
  got = page(seller, big);
  ok(!got.includes('trade') && got.includes('menu:more'),
    'gate =0: rank-3 trade paged off page 1 (exact old)');

  Math.random = realRandom;
  eq(draws, 0, 'menu staging draws no RNG either spelling');

  // ---- real sitting: verb offered, terms laid out on pick ----
  setGate('1'); resetConvo();
  const offered = page(seller, crowded);
  ok(offered.includes('trade'), 'real fixture: trade verb offered to mentioned trader');
  let result;
  await quietLog(async () => { result = Game.convoTurn(seller, 'trade'); });
  ok(c.pendingTrade && c.pendingTrade.pid && c.pendingTrade.price,
    'picking trade lays out terms (pendingTrade pid+price)');
  const line = (result && (result.line || result.text)) ||
    ((c.transcript || []).filter(t => t.who === 'them').pop() || {}).text || '';
  ok(/collector|kcal|know|worth|remember/i.test(String(line)),
    'terms dialogue narrates honestly: ' + String(line).slice(0, 120));
  resetConvo({ thread: 'trade', pendingTrade: c.pendingTrade });
  got = page(seller, ['trade_yes', 'trade_no', 'leave']);
  ok(got.includes('trade_yes') && got.includes('trade_no'),
    'terms menu offers deliberate yes/no');

  console.log('test-tradestage-b ' + n + '/' + n + ' pass');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
