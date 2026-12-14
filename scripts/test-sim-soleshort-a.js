// test-sim-soleshort-a.js — proof for sole-shortfall capstone
// delivery actor (arm sim-soleshort-a). SOLESHORT unset/=0
// identity (zero Game reads/writes); in-window strict-sole and
// capstone+scale delivered; broken controls (waves unmet /
// peak<3 / preview ready / payable-short / already-delivered /
// refusal stands) -> no delivery, no spam. Real-game delivery
// voiced truthfully.
// Usage: SEED=777011 node scripts/test-sim-soleshort-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const { soleShortOn, soleShortWindow, soleShortVerb } =
  require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777011', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function setEnv(v) { if (v == null) delete process.env.SOLESHORT; else process.env.SOLESHORT = v; }

function throwingGame() {
  return new Proxy({}, { get(t, k) { throw new Error('read:' + String(k)); } });
}
// Scripted fake: defaults are IN WINDOW (strict sole).
function fakeGame(opts) {
  opts = opts || {};
  const calls = [];
  const deed = Object.assign({ ok: true, waves: true, contests: true,
    crises: true, stageOk: true, foodDeeds: true, scale: true },
    opts.deed || {});
  return { calls, over: !!opts.over,
    state: { scholar: { day: 80 } },
    progState: () => ({ tableDone: !!opts.tableDone }),
    tableSeat: () => ({ seat: opts.seat || 'lesser',
      detail: { ladderPeakStage: opts.peak != null ? opts.peak : 3 } }),
    tablePreview: () => (opts.previewReady ? { seat: 'lesser', ready: true } : null),
    deedGateReady: () => deed,
    ladderCapstoneDelivered: () => opts.delivered || null,
    ladderCapstoneReady: kind => (opts.ready || { military_tribute: { ready: true, payable: 2 } })[kind] || { ready: false },
    ladderDeliverCapstone: kind => { calls.push(kind);
      return opts.deliverResult || { ok: true, kind }; } };
}

async function main() {
  ok('identity: SOLESHORT unset = off, zero reads/writes', () => {
    setEnv(null); assert.strictEqual(soleShortOn(), false);
    const ctx = {};
    assert.strictEqual(soleShortVerb(throwingGame(), ctx), null);
    assert.deepStrictEqual(ctx, {});
  });
  ok('identity: SOLESHORT=0 = off, zero reads/writes', () => {
    setEnv('0'); assert.strictEqual(soleShortOn(), false);
    const ctx = {};
    assert.strictEqual(soleShortVerb(throwingGame(), ctx), null);
    assert.deepStrictEqual(ctx, {});
  });
  ok('in-window strict sole (scale met) -> delivered, scale stamped 1', () => {
    setEnv('1'); assert.strictEqual(soleShortOn(), true);
    const g = fakeGame({}); const ctx = {};
    assert.deepStrictEqual(soleShortWindow(g), { scale: true, peak: 3 });
    assert.strictEqual(soleShortVerb(g, ctx), 'military_tribute');
    assert.deepStrictEqual(g.calls, ['military_tribute']);
    assert.strictEqual(ctx.soleshortDelivered, 'military_tribute');
    assert.strictEqual(ctx.soleshortScaleAtDelivery, 1);
    assert.strictEqual(ctx.soleshortDay, 80);
    assert.strictEqual(ctx.soleshortAttempts, 1);
  });
  ok('in-window capstone+scale (scale unmet) -> delivered, scale stamped 0', () => {
    setEnv('1');
    const g = fakeGame({ deed: { ok: false, scale: false } }); const ctx = {};
    assert.strictEqual(soleShortVerb(g, ctx), 'military_tribute');
    assert.strictEqual(ctx.soleshortScaleAtDelivery, 0);
  });
  ok('broken control: any non-scale deed term unmet -> no delivery', () => {
    setEnv('1');
    for (const term of ['waves', 'contests', 'crises', 'stageOk', 'foodDeeds']) {
      const deed = { ok: false }; deed[term] = false;
      const g = fakeGame({ deed }); const ctx = {};
      assert.strictEqual(soleShortVerb(g, ctx), null, term);
      assert.deepStrictEqual(g.calls, [], term);
      assert.deepStrictEqual(ctx, {}, term);
    }
  });
  ok('broken control: peak<3 / preview ready / seat not lesser -> no delivery', () => {
    setEnv('1');
    for (const opts of [{ peak: 2 }, { previewReady: true },
                        { seat: 'none' }, { seat: 'full' }]) {
      const g = fakeGame(opts); const ctx = {};
      assert.strictEqual(soleShortVerb(g, ctx), null, JSON.stringify(opts));
      assert.deepStrictEqual(g.calls, []);
      assert.deepStrictEqual(ctx, {});
    }
  });
  ok('broken control: payable-short / not-ready / delivered / done / over -> none', () => {
    setEnv('1');
    for (const opts of [
      { ready: { military_tribute: { ready: true, payable: 1 } } },
      { ready: {} },
      { delivered: 'military_tribute' }, { tableDone: true }, { over: true }]) {
      const g = fakeGame(opts); const ctx = {};
      assert.strictEqual(soleShortVerb(g, ctx), null, JSON.stringify(opts));
      assert.deepStrictEqual(g.calls, []);
      assert.deepStrictEqual(ctx, {});
    }
  });
  ok('broken control: honest refusal stands, one attempt, no fallthrough', () => {
    setEnv('1');
    const g = fakeGame({ ready: { military_tribute: { ready: true, payable: 2 },
        feast_embassy: { ready: true } },
      deliverResult: { ok: false, kind: 'military_tribute', reason: 'veterans-short' } });
    const ctx = {};
    assert.strictEqual(soleShortVerb(g, ctx), null);
    assert.deepStrictEqual(g.calls, ['military_tribute']);
    assert.strictEqual(ctx.soleshortFailed, 1);
    assert.strictEqual(ctx.soleshortDelivered, undefined);
  });
  ok('feast road in window (tribute not ready) -> feast delivered', () => {
    setEnv('1');
    const g = fakeGame({ ready: { feast_embassy: { ready: true } } });
    assert.strictEqual(soleShortVerb(g, {}), 'feast_embassy');
    assert.deepStrictEqual(g.calls, ['feast_embassy']);
  });

  // Real harness: stage sole-shortfall window, delivery is real.
  await aok('real game: in-window delivery pays veterans, voices truthfully', async () => {
    setEnv('1');
    const { Game } = await loadGame({ seed: SEED, mode: 'soleshort-proof', narration: true });
    await setupGame(Game);
    const roster = Game.state.village.roster || [];
    const vs = (Game.data.villagers || []).filter(v =>
      v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
    assert.ok(vs.length >= 3, 'fixture villagers');
    Game.state.waveKillLog = [vs[0].id, vs[1].id, vs[2].id]
      .map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
    const read = Game.ladderCapstoneReady('military_tribute');
    assert.ok(read.ready && read.payable >= 2, 'tribute deliverable: ' + JSON.stringify(read));
    // Stage window reads (fixture); delivery itself is real.
    const origSeat = Game.tableSeat, origDeed = Game.deedGateReady,
      origPv = Game.tablePreview;
    Game.tableSeat = () => ({ seat: 'lesser', detail: { ladderPeakStage: 3 } });
    Game.deedGateReady = () => ({ ok: false, waves: true, contests: true,
      crises: true, stageOk: true, foodDeeds: true, scale: false });
    Game.tablePreview = () => null;
    const says = []; const origSay = Game.say;
    Game.say = function (a) { if (typeof a === 'string') says.push(a); return origSay.apply(this, arguments); };
    const ctx = {}; let got = null;
    await quietLog(async () => { got = soleShortVerb(Game, ctx); });
    assert.strictEqual(got, 'military_tribute');
    assert.strictEqual(ctx.soleshortScaleAtDelivery, 0);
    assert.strictEqual(Game.ladderCapstoneDelivered(), 'military_tribute');
    const rosterAfter = Game.state.village.roster || [];
    assert.ok(rosterAfter.indexOf(vs[0].id) < 0 && rosterAfter.indexOf(vs[1].id) < 0,
      'two veterans paid away');
    assert.ok(rosterAfter.indexOf(vs[2].id) >= 0, 'third veteran stays');
    const trib = says.find(s => /◈ THE TRIBUTE —/.test(s));
    assert.ok(trib, 'tribute voiced: ' + JSON.stringify(says));
    assert.ok(/walk out of Haven/.test(trib), 'voice names the cost');
    assert.ok(says.some(s => /world holds its breath/.test(s)), 'mercy line voiced');
    // Waves-unmet dawn after delivery would not re-deliver; also
    // already-delivered guard: second call is a no-op, no spam.
    const ctx2 = {}; let again = 'x';
    await quietLog(async () => { again = soleShortVerb(Game, ctx2); });
    Game.tableSeat = origSeat; Game.deedGateReady = origDeed;
    Game.tablePreview = origPv; Game.say = origSay;
    assert.strictEqual(again, null); assert.deepStrictEqual(ctx2, {});
  });
  await aok('real game: SOLESHORT=0 leaves deliverable capstone undelivered', async () => {
    setEnv('0');
    const { Game } = await loadGame({ seed: SEED, mode: 'soleshort-proof-off', narration: true });
    await setupGame(Game);
    const roster = Game.state.village.roster || [];
    const vs = (Game.data.villagers || []).filter(v =>
      v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
    Game.state.waveKillLog = [vs[0].id, vs[1].id]
      .map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
    assert.ok(Game.ladderCapstoneReady('military_tribute').ready);
    const ctx = {};
    assert.strictEqual(soleShortVerb(Game, ctx), null);
    assert.strictEqual(Game.ladderCapstoneDelivered(), null);
    assert.deepStrictEqual(ctx, {});
  });
  setEnv(null);
  console.log(pass + '/' + pass + ' PASS');
}
main().catch(e => { console.error(e.stack); process.exitCode = 1; });
