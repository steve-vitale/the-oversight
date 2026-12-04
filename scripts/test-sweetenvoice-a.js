// test-sweetenvoice-a.js — proof for the counter-answer voice
// (arm sim-sweetenvoice-a, run fleshout-20261204T2115Z).
// Staged pending counter per path; asserts the exact observable
// say() lines in order (answer line BEFORE formation) plus state
// effects: pantry delta, pendingCounter cleared/held, link
// formed/not, opinion nudge. Paths: sweeten-success, sweeten-fail,
// pantry-short (+retry after stocking), walk, accept, peer covenant
// accept/sweeten, peer trade accept/sweeten, no-pending silence,
// determinism. Also pins the pairconfirm2 capture artifact: its
// bucket regexes match none of the old sweeten-success/fail/walk
// lines, which is why the corpus read as silence.
// Usage: node scripts/test-sweetenvoice-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const { loadGame, setupGame } = require(path.join(__dirname, 'sim-harness'));

let pass = 0;
function ok(name, fn) { fn(); pass++; console.log('ok ' + pass + ' - ' + name); }
async function aok(name, fn) { await fn(); pass++; console.log('ok ' + pass + ' - ' + name); }

function pantryKcal(Game) {
  return (Game.state.village.pantry || []).reduce(function (t, i) {
    return t + (i.kcalEach || 0) * (i.units || 0);
  }, 0);
}
const counter = (id) => ({
  targetId: id, opts: {}, asSubordinate: true, tributeKcalPerWeek: 5000, day: 1,
  terms: "They won't bow to Haven. But they'll TAKE Haven — 5,000 kcal/week, them primary. That's the offer.",
});
const peerCounter = (kind) => (id) => ({
  targetId: id, opts: { kind: kind }, kind: kind, day: 1,
  terms: kind === 'covenant'
    ? "They'll swear the covenant — but every fire pours 2,500 kcal a week into the shared pool, not 2,000. Take it or leave it."
    : "They'll sign the charter — but the tariff is 1,200 kcal a week, not 1,000. Take it or leave it.",
});
const fat = () => [{ kcalEach: 5000, units: 4 }];   // 20,000 kcal
const thin = () => [{ kcalEach: 400, units: 2 }];   // 800 kcal

async function stage(opts) {
  const { Game } = await loadGame({ seed: 150299, mode: 'sweetenvoice-test', fullTelemetry: false });
  await setupGame(Game);
  const ov = (Game.state.otherVillages || [])[0];
  assert.ok(ov && ov.name, 'staged other village with a name');
  const sch = Game.state.scholar || (Game.state.scholar = {});
  sch.rumors = sch.rumors || [];
  ov.rumored = true;
  sch.rumors.push({ type: 'village', villageId: ov.id, delivered: true });
  ov.opinion = opts.opinion;
  Game.state.village.pantry = opts.pantry;
  Game.state.pendingCounter = opts.counter ? opts.counter(ov.id) : null;
  const lines = [];
  const origSay = Game.say;
  Game.say = function (m) { lines.push(String(m)); return origSay.apply(this, arguments); };
  return { Game: Game, ov: ov, lines: lines, nm: ov.name };
}

ok('capture artifact: pairconfirm2 bucket regexes miss old sweeten-success/fail/walk lines', function () {
  // Patterns quoted from scripts/pairconfirm2-driver-20261204.js at
  // the prereg commit. The gift line was spoken live; neither bucket
  // could see it. Formation (tribute/trust) matched linkSays.
  const counterBucket = /table is set|won't bow|they'll TAKE|counter-offer|pending counter|sweeten/i;
  const linkBucket = /link|bond|raise|polity|realm|season|tribute|trust|standing|sweeten|table is set/i;
  const oldGift = 'The gift talks. Emberhold reconsiders — at YOUR terms.';
  const oldFail = 'They take the food — all 1,500 kcal of it — and turn you away anyway.';
  const oldWalk = "You walk away from Emberhold's table. They'll remember you came — and what you wouldn't pay.";
  const formation = 'Katarina brings it home: Emberhold bows to Haven — one organization, us primary. Tribute: 4,000 kcal/week. The relationship starts at trust 30.';
  [oldGift, oldFail, oldWalk].forEach(function (l) {
    assert.strictEqual(counterBucket.test(l), false, 'counter bucket blind to: ' + l);
    assert.strictEqual(linkBucket.test(l), false, 'link bucket blind to: ' + l);
  });
  assert.strictEqual(linkBucket.test(formation), true, 'formation captured — hence "only formation narrates"');
});

(async function () {
  await aok('sweeten-success: gift line names village + 1,500 + your terms BEFORE formation; pantry -1500, link at your terms', async function () {
    const s = await stage({ opinion: 40, pantry: fat(), counter: counter });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('sweeten');
    assert.ok(ret && ret.id, 'link returned');
    assert.strictEqual(s.lines[0],
      "You send " + s.nm + " 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. " +
      s.nm + " reconsiders — at YOUR terms, Haven primary as you asked.");
    assert.ok(s.lines[1].indexOf('brings it home: ' + s.nm + ' bows to Haven') !== -1, 'formation second: ' + s.lines[1]);
    assert.ok(s.lines[1].indexOf('Tribute: 4,000 kcal/week') !== -1, 'your-terms tribute in formation');
    assert.strictEqual(pantryKcal(s.Game), before - 1500);
    assert.strictEqual(s.Game.state.pendingCounter, null);
    assert.strictEqual(ret.primary, 'haven');
    assert.strictEqual(ret.subordinate, s.ov.id);
    assert.strictEqual(s.ov.opinion, 40, 'no opinion nudge on success');
  });

  await aok('sweeten-fail: named village takes the 1,500 and refuses aloud; pantry -1500, no link, opinion -5', async function () {
    const s = await stage({ opinion: -80, pantry: fat(), counter: counter });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('sweeten');
    assert.strictEqual(ret, null);
    assert.strictEqual(s.lines.length, 1, 'exactly one line: ' + JSON.stringify(s.lines));
    assert.ok(s.lines[0].indexOf(s.nm + ' takes the food — all 1,500 kcal of it — and turns you away anyway. "') === 0, s.lines[0]);
    assert.ok(/" The gift is gone\. That's what sweeteners risk\.$/.test(s.lines[0]), s.lines[0]);
    assert.strictEqual(pantryKcal(s.Game), before - 1500, 'gift kept either way');
    assert.strictEqual(s.Game.state.pendingCounter, null);
    assert.strictEqual(s.Game.hierarchyState().length, 0, 'no link');
    assert.strictEqual(s.ov.opinion, -85);
  });

  await aok('pantry-short: speaks, keeps every kcal, offer held — then retry after stocking succeeds', async function () {
    const s = await stage({ opinion: 40, pantry: thin(), counter: counter });
    const ret = s.Game.answerCounter('sweeten');
    assert.strictEqual(ret, 'counter');
    assert.strictEqual(s.lines[0],
      "The pantry can't cover the sweetener for " + s.nm + " — only 800 kcal to hand, and Haven keeps every kcal of it until the full 1,500 can go. They watch you count. The offer stands; the table waits.");
    assert.strictEqual(pantryKcal(s.Game), 800, 'partial food NOT silently removed');
    assert.ok(s.Game.state.pendingCounter, 'offer held');
    assert.strictEqual(s.Game.hierarchyState().length, 0);
    // Stock up and answer again: the held offer is still answerable.
    s.Game.state.village.pantry.push({ kcalEach: 5000, units: 1 });
    const ret2 = s.Game.answerCounter('sweeten');
    assert.ok(ret2 && ret2.id, 'retry forms the link');
    assert.strictEqual(pantryKcal(s.Game), 800 + 5000 - 1500);
    assert.strictEqual(s.Game.state.pendingCounter, null);
  });

  await aok('walk: named table, no food moved, no link, opinion -3', async function () {
    const s = await stage({ opinion: 10, pantry: fat(), counter: counter });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('walk');
    assert.strictEqual(ret, null);
    assert.deepStrictEqual(s.lines,
      ["You walk away from " + s.nm + "'s table. They'll remember you came — and what you wouldn't pay."]);
    assert.strictEqual(pantryKcal(s.Game), before);
    assert.strictEqual(s.Game.state.pendingCounter, null);
    assert.strictEqual(s.Game.hierarchyState().length, 0);
    assert.strictEqual(s.ov.opinion, 7);
  });

  await aok('accept: answer line names whose price BEFORE formation; link on their terms (Haven subordinate, 5,000)', async function () {
    const s = await stage({ opinion: 10, pantry: fat(), counter: counter });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('accept');
    assert.ok(ret && ret.id);
    assert.strictEqual(s.lines[0],
      "You take " + s.nm + "'s terms — no gift, no haggling left. The price they named is the price Haven pays.");
    assert.ok(s.lines[1].indexOf('brings it home: Haven bows to ' + s.nm) !== -1, 'formation second: ' + s.lines[1]);
    assert.ok(s.lines[1].indexOf('Tribute: 5,000 kcal/week') !== -1, 'their-terms tribute');
    assert.strictEqual(pantryKcal(s.Game), before, 'no gift on accept');
    assert.strictEqual(s.Game.state.pendingCounter, null);
    assert.strictEqual(ret.primary, s.ov.id);
    assert.strictEqual(ret.subordinate, 'haven');
    assert.strictEqual(ret.tributeKcalPerWeek, 5000);
  });

  await aok('peer covenant accept: 2,500 pool stated in answer line (formation never states it); pool 2500', async function () {
    const s = await stage({ opinion: 10, pantry: fat(), counter: peerCounter('covenant') });
    const ret = s.Game.answerCounter('accept');
    assert.ok(ret && ret.id);
    assert.strictEqual(s.lines[0],
      "You take " + s.nm + "'s terms — the covenant stands, and every fire pours 2,500 kcal a week into the shared pool. Their price, paid weekly, in the open.");
    assert.ok(s.lines[1].indexOf('a COVENANT with ' + s.nm) !== -1, 'formation second');
    assert.strictEqual(ret.kind, 'covenant');
    assert.strictEqual(ret.poolKcalPerWeek, 2500);
    assert.strictEqual(s.Game.state.pendingCounter, null);
  });

  await aok('peer covenant sweeten-success: gift + your-terms pool 2,000 (not 2,500) before formation; pantry -1500', async function () {
    const s = await stage({ opinion: 60, pantry: fat(), counter: peerCounter('covenant') });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('sweeten');
    assert.ok(ret && ret.id);
    assert.strictEqual(s.lines[0],
      "You send " + s.nm + " 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. " +
      s.nm + " reconsiders — at YOUR terms: every fire pours 2,000 kcal a week into the pool, not 2,500.");
    assert.ok(s.lines[1].indexOf('a COVENANT with ' + s.nm) !== -1, 'formation second');
    assert.strictEqual(ret.poolKcalPerWeek, 2000);
    assert.strictEqual(pantryKcal(s.Game), before - 1500);
    assert.strictEqual(s.Game.state.pendingCounter, null);
  });

  await aok('peer trade accept: 1,200 tariff stated in answer line; tariff 1200', async function () {
    const s = await stage({ opinion: 10, pantry: fat(), counter: peerCounter('trade') });
    const ret = s.Game.answerCounter('accept');
    assert.ok(ret && ret.id);
    assert.strictEqual(s.lines[0],
      "You take " + s.nm + "'s terms — the charter stands, tariff 1,200 kcal a week. Their price, paid weekly, in the open.");
    assert.ok(s.lines[1].indexOf('a CHARTER with ' + s.nm) !== -1, 'formation second');
    assert.strictEqual(ret.kind, 'trade');
    assert.strictEqual(ret.tariffRate, 1200);
  });

  await aok('peer trade sweeten-success: gift + your-terms tariff 1,000 (not 1,200); pantry -1500', async function () {
    const s = await stage({ opinion: 60, pantry: fat(), counter: peerCounter('trade') });
    const before = pantryKcal(s.Game);
    const ret = s.Game.answerCounter('sweeten');
    assert.ok(ret && ret.id);
    assert.strictEqual(s.lines[0],
      "You send " + s.nm + " 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. " +
      s.nm + " reconsiders — at YOUR terms: tariff 1,000 kcal a week, not 1,200.");
    assert.strictEqual(ret.tariffRate, 1000);
    assert.strictEqual(pantryKcal(s.Game), before - 1500);
  });

  await aok('no pending counter: silent null, nothing moved (no offer, no narration owed)', async function () {
    const s = await stage({ opinion: 10, pantry: fat(), counter: null });
    const before = pantryKcal(s.Game);
    assert.strictEqual(s.Game.answerCounter('sweeten'), null);
    assert.deepStrictEqual(s.lines, []);
    assert.strictEqual(pantryKcal(s.Game), before);
  });

  await aok('determinism: two fresh sweeten-success stagings speak identical answer+formation lines', async function () {
    const a = await stage({ opinion: 40, pantry: fat(), counter: counter });
    a.Game.answerCounter('sweeten');
    const b = await stage({ opinion: 40, pantry: fat(), counter: counter });
    b.Game.answerCounter('sweeten');
    assert.deepStrictEqual(a.lines.slice(0, 2), b.lines.slice(0, 2));
    assert.strictEqual(pantryKcal(a.Game), pantryKcal(b.Game));
  });

  console.log('\nPASS ' + pass + '/' + pass);
})().catch(function (e) { console.error(e); process.exit(1); });
