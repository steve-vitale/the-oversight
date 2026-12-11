// test-sim-capdeliver-a.js — proof for capstone delivery
// actor during floor-wait (arm sim-capdeliver-a).
// CAPDELIVER unset/=0 identity (zero Game reads/writes),
// deliverable -> delivered once + voiced in-world,
// not-deliverable / payable-short / seat-not-lesser /
// already-delivered -> no delivery, no spam; broken
// controls (refusal stands, one attempt per dawn).
// Usage: SEED=777011 node scripts/test-sim-capdeliver-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const { capDeliverOn, capDeliverVerb } = require(path.join(__dirname, 'policies', 'competent'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777011', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
function setEnv(v) { if (v == null) delete process.env.CAPDELIVER; else process.env.CAPDELIVER = v; }

// Fake Game: every property access throws (identity proof).
function throwingGame() {
  return new Proxy({}, { get(t, k) { throw new Error('read:' + String(k)); } });
}
// Fake Game with scripted reads for gate tests.
function fakeGame(opts) {
  const calls = [];
  return { calls, over: !!opts.over,
    state: { scholar: { day: 55 } },
    progState: () => ({ tableDone: !!opts.tableDone }),
    tableSeat: () => ({ seat: opts.seat || 'lesser', detail: {} }),
    ladderCapstoneDelivered: () => opts.delivered || null,
    ladderCapstoneReady: kind => (opts.ready || {})[kind] || { ready: false },
    ladderDeliverCapstone: kind => { calls.push(kind);
      return opts.deliverResult || { ok: true, kind }; } };
}

async function main() {
  ok('identity: CAPDELIVER unset = off, zero reads/writes', () => {
    setEnv(null); assert.strictEqual(capDeliverOn(), false);
    const ctx = {};
    assert.strictEqual(capDeliverVerb(throwingGame(), ctx), null);
    assert.deepStrictEqual(ctx, {});
  });
  ok('identity: CAPDELIVER=0 = off, zero reads/writes', () => {
    setEnv('0'); assert.strictEqual(capDeliverOn(), false);
    const ctx = {};
    assert.strictEqual(capDeliverVerb(throwingGame(), ctx), null);
    assert.deepStrictEqual(ctx, {});
  });
  ok('armed deliverable tribute -> delivered, ctx stamped', () => {
    setEnv('1'); assert.strictEqual(capDeliverOn(), true);
    const g = fakeGame({ ready: { military_tribute: { ready: true, payable: 3 } } });
    const ctx = {};
    assert.strictEqual(capDeliverVerb(g, ctx), 'military_tribute');
    assert.deepStrictEqual(g.calls, ['military_tribute']);
    assert.strictEqual(ctx.capdeliverDelivered, 'military_tribute');
    assert.strictEqual(ctx.capdeliverDay, 55);
    assert.strictEqual(ctx.capdeliverAttempts, 1);
  });
  ok('armed feast ready (tribute not) -> feast delivered', () => {
    setEnv('1');
    const g = fakeGame({ ready: { feast_embassy: { ready: true } } });
    assert.strictEqual(capDeliverVerb(g, {}), 'feast_embassy');
    assert.deepStrictEqual(g.calls, ['feast_embassy']);
  });
  ok('not-deliverable -> no delivery, no ctx spam', () => {
    setEnv('1');
    const g = fakeGame({ ready: {} }); const ctx = {};
    assert.strictEqual(capDeliverVerb(g, ctx), null);
    assert.deepStrictEqual(g.calls, []); assert.deepStrictEqual(ctx, {});
  });
  ok('broken control: payable-short tribute (scholar split) NOT delivered', () => {
    setEnv('1');
    const g = fakeGame({ ready: { military_tribute: { ready: true, payable: 1 } } });
    const ctx = {};
    assert.strictEqual(capDeliverVerb(g, ctx), null);
    assert.deepStrictEqual(g.calls, []); assert.deepStrictEqual(ctx, {});
  });
  ok('seat not lesser (none/full) -> no delivery', () => {
    setEnv('1');
    for (const seat of ['none', 'full']) {
      const g = fakeGame({ seat, ready: { military_tribute: { ready: true, payable: 2 } } });
      assert.strictEqual(capDeliverVerb(g, {}), null);
      assert.deepStrictEqual(g.calls, []);
    }
  });
  ok('already delivered / table done / over -> no re-delivery', () => {
    setEnv('1');
    const ready = { military_tribute: { ready: true, payable: 2 } };
    for (const opts of [{ delivered: 'military_tribute' }, { tableDone: true }, { over: true }]) {
      const g = fakeGame(Object.assign({ ready }, opts));
      assert.strictEqual(capDeliverVerb(g, {}), null);
      assert.deepStrictEqual(g.calls, []);
    }
  });
  ok('broken control: honest refusal stands, one attempt, no fallthrough', () => {
    setEnv('1');
    const g = fakeGame({ ready: { military_tribute: { ready: true, payable: 2 },
        feast_embassy: { ready: true } },
      deliverResult: { ok: false, kind: 'military_tribute', reason: 'veterans-short' } });
    const ctx = {};
    assert.strictEqual(capDeliverVerb(g, ctx), null);
    assert.deepStrictEqual(g.calls, ['military_tribute']); // feast not tried same dawn
    assert.strictEqual(ctx.capdeliverFailed, 1);
    assert.strictEqual(ctx.capdeliverDelivered, undefined);
  });

  // Real harness: deliverable tribute delivered + voiced.
  await aok('real game: floor-wait delivery pays veterans, voices truthfully', async () => {
    setEnv('1');
    const { Game } = await loadGame({ seed: SEED, mode: 'capdeliver-proof', narration: true });
    await setupGame(Game);
    const roster = Game.state.village.roster || [];
    const vs = (Game.data.villagers || []).filter(v =>
      v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
    assert.ok(vs.length >= 3, 'fixture villagers');
    Game.state.waveKillLog = [vs[0].id, vs[1].id, vs[2].id]
      .map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
    const read = Game.ladderCapstoneReady('military_tribute');
    assert.ok(read.ready && read.payable >= 2, 'tribute deliverable: ' + JSON.stringify(read));
    // Stage the floor-wait seat (fixture; delivery itself is real).
    const origSeat = Game.tableSeat;
    Game.tableSeat = () => ({ seat: 'lesser', detail: {} });
    const says = []; const origSay = Game.say;
    Game.say = function (a) { if (typeof a === 'string') says.push(a); return origSay.apply(this, arguments); };
    const ctx = {};
    let got = null;
    await quietLog(async () => { got = capDeliverVerb(Game, ctx); });
    Game.tableSeat = origSeat; Game.say = origSay;
    assert.strictEqual(got, 'military_tribute');
    assert.strictEqual(Game.ladderCapstoneDelivered(), 'military_tribute');
    const rosterAfter = Game.state.village.roster || [];
    assert.ok(rosterAfter.indexOf(vs[0].id) < 0 && rosterAfter.indexOf(vs[1].id) < 0,
      'two veterans paid away');
    assert.ok(rosterAfter.indexOf(vs[2].id) >= 0, 'third veteran stays');
    const trib = says.find(s => /◈ THE TRIBUTE —/.test(s));
    assert.ok(trib, 'tribute voiced: ' + JSON.stringify(says));
    assert.ok(/walk out of Haven/.test(trib), 'voice names the cost');
    assert.ok(says.some(s => /world holds its breath/.test(s)), 'mercy line voiced');
    // Second dawn: already delivered, no re-delivery, no spam.
    const ctx2 = {}; let again = 'x';
    Game.tableSeat = () => ({ seat: 'lesser', detail: {} });
    await quietLog(async () => { again = capDeliverVerb(Game, ctx2); });
    Game.tableSeat = origSeat;
    assert.strictEqual(again, null); assert.deepStrictEqual(ctx2, {});
  });
  await aok('real game: CAPDELIVER=0 leaves deliverable capstone undelivered', async () => {
    setEnv('0');
    const { Game } = await loadGame({ seed: SEED, mode: 'capdeliver-proof-off', narration: true });
    await setupGame(Game);
    const roster = Game.state.village.roster || [];
    const vs = (Game.data.villagers || []).filter(v =>
      v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
    Game.state.waveKillLog = [vs[0].id, vs[1].id]
      .map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
    assert.ok(Game.ladderCapstoneReady('military_tribute').ready);
    const ctx = {};
    assert.strictEqual(capDeliverVerb(Game, ctx), null);
    assert.strictEqual(Game.ladderCapstoneDelivered(), null);
    assert.deepStrictEqual(ctx, {});
  });
  setEnv(null);
  console.log(pass + '/' + pass + ' PASS');
}
main().catch(e => { console.error(e.stack); process.exitCode = 1; });
