// test-sim-trustremind-a.js — proof for periodic trust-shortfall
// reminder (arm sim-trustremind-a). Old-cold fires named, young/
// warm/conquered/subordinate/mercy silent, cadence cap,
// one-per-day queue, same-day drift deferral, default OFF
// exact old (pilot NO-GO flip), TRUSTREMIND=1 opt-in, identity except say, broken-control audit.
// Prints lines for sense-read.
// Usage: SEED=777001 node scripts/test-sim-trustremind-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'trustremind-analyze-20261206'));
const DRV = require(path.join(__dirname, 'trustremind-driver-20261206'));
const { loadGame, setupGame } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777001', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh(day) {
  const { Game } = await loadGame({ seed: SEED, mode: 'trustremind-proof', narration: true });
  await setupGame(Game);
  Game.state.scholar = Game.state.scholar || {};
  Game.state.scholar.day = day;
  Game.state.networkLive = true;
  Game.state.accordUnanswered = false;
  Game.state.otherVillages = Game.state.otherVillages || [];
  const m = Game.mshipState(); m.links = [];
  // count say calls directly: log emit may collapse identical lines
  Game._said = [];
  const origSay = Game.say;
  Game.say = function (t) {
    if (typeof t === 'string') Game._said.push(t);
    return origSay.apply(this, arguments);
  };
  return Game;
}
function reminders(Game) { return Game._said.filter(t => /trust that's short/i.test(t)); }
function addVillage(Game, id, name) {
  if (!Game.state.otherVillages.find(v => v.id === id))
    Game.state.otherVillages.push({ id, name, alive: true });
}
function addSub(Game, day, id, name, age, trust, extra) {
  addVillage(Game, id, name);
  const link = Object.assign({ id: 'link_' + id, primary: 'haven', subordinate: id,
    trust, tributeKcalPerWeek: 4000, tributePaidWeek: -1, arrears: 0,
    obligations: ['tribute', 'aid'], history: [], status: 'active',
    day: day - age, pendingDemand: null, theirSpeaker: null }, extra || {});
  Game.hierarchyState().push(link);
  return link;
}
function addPeer(Game, day, id, name, age, trust, extra) {
  addVillage(Game, id, name);
  const link = Object.assign({ id: 'link_' + id, kind: 'covenant', a: 'haven', b: id,
    trust, arrears: 0, history: [], status: 'active', day: day - age,
    pendingDemand: null }, extra || {});
  Game.hierarchyState().push(link);
  return link;
}

(async () => {
  ok('flags: control TRUSTREMIND=0, armed =1 opt-in, substrate pinned', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.TRUSTREMIND, '0');
    assert.strictEqual(process.env.TRUSTVOICE, undefined);
    assert.strictEqual(process.env.SITVERB, '0');
    assert.strictEqual(process.env.COURT_SHAPE, 'host');
    DRV.setFlags('armed');
    assert.strictEqual(process.env.TRUSTREMIND, '1');
    assert.strictEqual(process.env.TRUSTVOICE, undefined);
    for (const k of ['RETEND', 'RETEND2', 'DOORPERSON', 'CAPFIRST', 'RAISER_SEAT'])
      assert.strictEqual(process.env[k], undefined, k);
  });

  await aok('default OFF (pilot NO-GO flip): _trustRemindOn false unset/=0, true at =1', async () => {
    delete process.env.TRUSTREMIND;
    const Game = await fresh(100);
    assert.strictEqual(Game._trustRemindOn(), false);
    process.env.TRUSTREMIND = '0';
    assert.strictEqual(Game._trustRemindOn(), false);
    process.env.TRUSTREMIND = '1';
    assert.strictEqual(Game._trustRemindOn(), true);
    delete process.env.TRUSTREMIND;
  });

  await aok('old-cold lead (age114/trust34, Emberhold shape): fires named, no digits, tend verb', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(150);
    const link = addSub(Game, 150, 'ember', 'Emberhold', 114, 34);
    Game._trustRemindWatch();
    const lines = reminders(Game);
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(lines[0].indexOf('Emberhold') >= 0);
    assert.ok(!/\d/.test(lines[0]), 'no meter numbers');
    assert.ok(/tend/i.test(lines[0]));
    assert.ok(!/young/i.test(lines[0]), 'no youth claim');
    assert.strictEqual(link._trustRemindDay, 150);
    assert.strictEqual(link.history.filter(h => h.kind === 'remind').length, 1);
  });

  await aok('old-cold peer: fires league copy', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    addPeer(Game, 100, 'peer', 'Peerfire', 60, 25);
    Game._trustRemindWatch();
    const lines = reminders(Game);
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(lines[0].indexOf('Peerfire') >= 0 && /league/i.test(lines[0]));
  });

  await aok('young cold silent (drift window, no double voice); fires at season boundary', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    addSub(Game, 100, 'stone', 'Stonebridge', 29, 20);
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 0);
    Game.state.scholar.day = 101; // age 30
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 1);
  });

  await aok('warm old silent; conquered silent; subordinate-Haven silent; mercy-held silent', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    addSub(Game, 100, 'warm', 'Warmfire', 90, 55);
    addSub(Game, 100, 'taken', 'Takenfire', 90, 15, { conquered: true });
    addVillage(Game, 'lord', 'Lordfire');
    Game.hierarchyState().push({ id: 'link_lord', primary: 'lord', subordinate: 'haven',
      trust: 20, arrears: 0, history: [], status: 'active', day: 10, pendingDemand: null });
    addSub(Game, 100, 'merc', 'Mercyfire', 90, 20, { mercyUntil: 130 });
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 0);
    Game.state.scholar.day = 131; // mercy expired, still cold
    Game._trustRemindWatch();
    const lines = reminders(Game);
    assert.strictEqual(lines.length, 1);
    assert.ok(lines[0].indexOf('Mercyfire') >= 0);
  });

  await aok('cadence: no refire at +29, refire at +30, variant alternates', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    addSub(Game, 100, 'ember', 'Emberhold', 60, 30);
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 1);
    Game.state.scholar.day = 129;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 1, 'silent inside the season');
    Game.state.scholar.day = 130;
    Game._trustRemindWatch();
    const lines = reminders(Game);
    assert.strictEqual(lines.length, 2);
    console.log('  SAY: ' + lines[1]);
    assert.notStrictEqual(lines[0], lines[1], 'ordinal rotation alternates copy');
    Game.state.scholar.day = 160;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 3);
    assert.strictEqual(reminders(Game)[2], lines[0], 'third reminder returns to first variant');
  });

  await aok('one per day: two due links queue across days, longest-due first', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    const a = addSub(Game, 100, 'alpha', 'Alphafire', 90, 20);
    const b = addSub(Game, 100, 'beta', 'Betafire', 40, 20);
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 1, 'one reminder day one');
    assert.ok(reminders(Game)[0].indexOf('Alphafire') >= 0, 'earliest-formed first');
    assert.strictEqual(b._trustRemindDay, undefined, 'queued link unstamped');
    Game.state.scholar.day = 101;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 2);
    assert.ok(reminders(Game)[1].indexOf('Betafire') >= 0);
    assert.strictEqual(a._trustRemindDay, 100);
    assert.strictEqual(b._trustRemindDay, 101);
  });

  await aok('same-day drift deferral: crossing voiced, reminder waits a season', async () => {
    process.env.TRUSTREMIND = '1';
    const Game = await fresh(100);
    const link = addSub(Game, 100, 'stone', 'Stonebridge', 60, 45);
    Game._trustDriftWatch(); // init above
    link.trust = 35;
    Game._trustDriftWatch(); // crossing fires drift line + note today
    assert.strictEqual(Game._said.filter(t => /drifting from ours/.test(t)).length, 1);
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 0, 'no echo same day');
    assert.strictEqual(link._trustRemindDay, 100, 'cadence stamped by deferral');
    Game.state.scholar.day = 129;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 0);
    Game.state.scholar.day = 130;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 1, 'still cold a season later: reminded');
  });

  await aok('opt-out: default OFF exact old (no line, no stamp, no note)', async () => {
    delete process.env.TRUSTREMIND;
    const Game = await fresh(150);
    const link = addSub(Game, 150, 'ember', 'Emberhold', 114, 34);
    Game._trustRemindWatch();
    Game.state.scholar.day = 200;
    Game._trustRemindWatch();
    assert.strictEqual(reminders(Game).length, 0);
    assert.strictEqual(link._trustRemindDay, undefined);
    assert.strictEqual(link._trustRemindCount, undefined);
    assert.strictEqual(link.history.length, 0);
    delete process.env.TRUSTREMIND;
  });

  await aok('identity: same fixture both legs, outcomes equal except say/stamps', async () => {
    async function run(on) {
      if (on) process.env.TRUSTREMIND = '1'; else delete process.env.TRUSTREMIND;
      const Game = await fresh(100);
      addSub(Game, 100, 'ember', 'Emberhold', 80, 30);
      addPeer(Game, 100, 'peer', 'Peerfire', 50, 55);
      for (let d = 100; d <= 165; d++) {
        Game.state.scholar.day = d;
        Game._trustDriftWatch();
        Game._trustRemindWatch();
      }
      const snap = Game.hierarchyState().map(l => ({
        id: l.id, trust: l.trust, status: l.status,
        seasoned: Game._linkSeasoned(l, !!l.conquered, true),
      })).sort((x, y) => x.id.localeCompare(y.id));
      return { snap, polity: Game.polityOf('haven'), n: reminders(Game).length };
    }
    const armed = await run(true);
    const control = await run(false);
    delete process.env.TRUSTREMIND;
    assert.deepStrictEqual(armed.snap, control.snap);
    assert.deepStrictEqual(armed.polity, control.polity);
    assert.strictEqual(control.n, 0);
    assert.strictEqual(armed.n, 3, 'd100/d130/d160 monthly reminders');
  });

  ok('broken control: audit flags planted reminder naming warm/young fire', () => {
    const links = [
      { id: 'link_warm', primary: 'haven', subordinate: 'warm', name: 'Warmfire', age: 90, trust: 55, conquered: false, mercyUntil: null },
      { id: 'link_young', primary: 'haven', subordinate: 'young', name: 'Youngfire', age: 10, trust: 20, conquered: false, mercyUntil: null },
      { id: 'link_ember', primary: 'haven', subordinate: 'ember', name: 'Emberhold', age: 114, trust: 34, conquered: false, mercyUntil: null },
    ];
    const badWarm = AN.auditReminder({ day: 150, links,
      line: "⚠️ Warmfire has bowed past a season — it's the trust that's short. Tend that fire." });
    assert.strictEqual(badWarm.truthful, false);
    const badYoung = AN.auditReminder({ day: 150, links,
      line: "⚠️ Youngfire has bowed past a season — it's the trust that's short. Tend that fire." });
    assert.strictEqual(badYoung.truthful, false);
    const good = AN.auditReminder({ day: 150, links,
      line: "⚠️ Emberhold has bowed past a season and still keeps its distance — the bond is old enough; it's the trust that's short. Tend that fire: grain, a visit, a kept promise. Waiting won't warm it." });
    assert.strictEqual(good.truthful, true);
    const digits = AN.auditReminder({ day: 150, links,
      line: "⚠️ Emberhold trust 34 — it's the trust that's short. Tend that fire." });
    assert.strictEqual(digits.truthful, false, 'meter numbers leak = untruthful audit');
    // pool/coverage instrument: 40 eligible days, fire on day 0 of episode
    const run = { daily: Array.from({ length: 40 }, (_, i) => ({ day: 100 + i,
      links: [{ id: 'link_ember', other: 'ember', primary: 'haven', status: 'active',
        age: 60 + i, trust: 30, conquered: false, mercyUntil: null }] })) };
    const pool = AN.poolAndCoverage(run, [{ linkId: 'link_ember', day: 100 }]);
    assert.strictEqual(pool.eligibleDays, 40);
    assert.strictEqual(pool.coveredDays, 30);
    assert.strictEqual(pool.longUnreminded.length, 0);
    const silent = AN.poolAndCoverage(run, []);
    assert.strictEqual(silent.coverage, 0);
    assert.strictEqual(silent.longUnreminded.length, 1);
  });

  console.log('PASS ' + pass + '/' + pass + ' (seed ' + SEED + ')');
})().catch(e => { console.error(e.stack); process.exit(1); });
