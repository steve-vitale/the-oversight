// test-sim-trustvoice-a.js — proof for trust-window voice
// truthfulness (arm sim-trustvoice-a). Formation line names the
// binding term (young vs old-cold vs mixed), young-link drift
// watch fires once per crossing, TRUSTVOICE=0 exact old,
// identity except say, broken-control audit. Prints lines for
// sense-read. Usage: SEED=777001 node scripts/test-sim-trustvoice-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'trustvoice-analyze-20261205'));
const DRV = require(path.join(__dirname, 'trustvoice-driver-20261205'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777001', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const OLD_FORMATION = "Three fires bow to Haven. But a realm isn't leverage — it's seasons. These bonds are young; tend them, keep the trust, and the court will come.";
const OLD_DRIFT_LEAD = (nm) => `⚠️ ${nm}'s fire is drifting from ours — their speaker doesn't linger at the gate the way they used to, and nobody over there says why. Bonds don't mend themselves; a tended fire remembers who fed it.`;

function logText(Game) {
  return (Game.log || []).map(e => (e && typeof e === 'object')
    ? (e.text || e.msg || e.message || '') : String(e == null ? '' : e)).filter(t => t);
}
function formationLines(Game) { return logText(Game).filter(t => /three fires bow/i.test(t)); }
function driftLines(Game) { return logText(Game).filter(t => /drifting from ours|bond with .* cooling/i.test(t)); }

async function fresh(day) {
  const { Game } = await loadGame({ seed: SEED, mode: 'trustvoice-proof', narration: true });
  await setupGame(Game);
  Game.state.scholar = Game.state.scholar || {};
  Game.state.scholar.day = day;
  Game.state.networkLive = true;
  Game.state.accordUnanswered = false;
  Game.state.otherVillages = Game.state.otherVillages || [];
  const m = Game.mshipState(); m.links = [];
  return Game;
}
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
async function formThird(Game, id, name) {
  addVillage(Game, id, name);
  await quietLog(async () => { Game._formLink(id, { tributeKcalPerWeek: 4000 }, null); });
  return formationLines(Game);
}

(async () => {
  ok('flags: control TRUSTVOICE=0, armed unset (default ON), substrate pinned', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.TRUSTVOICE, '0');
    assert.strictEqual(process.env.SITVERB, '0');
    assert.strictEqual(process.env.COURT_SHAPE, 'host');
    DRV.setFlags('armed');
    assert.strictEqual(process.env.TRUSTVOICE, undefined);
    for (const k of ['RETEND', 'RETEND2', 'DOORPERSON', 'CAPFIRST', 'RAISER_SEAT'])
      assert.strictEqual(process.env[k], undefined, k);
  });

  await aok('default ON: _trustVoiceOn true unset, false at =0', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(100);
    assert.strictEqual(Game._trustVoiceOn(), true);
    process.env.TRUSTVOICE = '0';
    assert.strictEqual(Game._trustVoiceOn(), false);
    delete process.env.TRUSTVOICE;
  });

  await aok('formation young-only: youth honestly claimed', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(100);
    addSub(Game, 100, 'alpha', 'Alphafire', 5, 45);
    addSub(Game, 100, 'beta', 'Betafire', 10, 30);
    const lines = await formThird(Game, 'gamma', 'Gammafire');
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(/these bonds are young/i.test(lines[0]));
    assert.ok(!/gone cold|old and cold/i.test(lines[0]));
  });

  await aok('formation old-cold single (age118/trust19): named, no youth claim', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(145);
    addSub(Game, 145, 'stone', 'Stonebridge', 118, 19);
    addSub(Game, 145, 'ember', 'Emberhold', 60, 55);
    const lines = await formThird(Game, 'gamma', 'Gammafire');
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(lines[0].indexOf('Stonebridge') >= 0, 'names old-cold fire');
    assert.ok(!/these bonds are young/i.test(lines[0]), 'no all-young claim');
    assert.ok(/cold|trust/i.test(lines[0]) && /tend/i.test(lines[0]));
  });

  await aok('formation old-cold two: both named (mixed with new young bond)', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(120);
    addSub(Game, 120, 'stone', 'Stonebridge', 90, 28);
    addSub(Game, 120, 'ember', 'Emberhold', 70, 19);
    const lines = await formThird(Game, 'gamma', 'Gammafire');
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(lines[0].indexOf('Stonebridge') >= 0 && lines[0].indexOf('Emberhold') >= 0);
    assert.ok(!/these bonds are young/i.test(lines[0]));
  });

  await aok('formation conquered old trust-short is NOT old-cold (age-only bar)', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(120);
    addSub(Game, 120, 'taken', 'Takenfire', 90, 15, { conquered: true });
    addSub(Game, 120, 'beta', 'Betafire', 10, 30);
    const lines = await formThird(Game, 'gamma', 'Gammafire');
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(lines[0].indexOf('Takenfire') < 0, 'conquered fire not blamed for trust');
  });

  await aok('opt-out formation: TRUSTVOICE=0 exact old string on old-cold fixture', async () => {
    process.env.TRUSTVOICE = '0';
    const Game = await fresh(145);
    addSub(Game, 145, 'stone', 'Stonebridge', 118, 19);
    addSub(Game, 145, 'ember', 'Emberhold', 60, 55);
    const lines = await formThird(Game, 'gamma', 'Gammafire');
    assert.deepStrictEqual(lines, [OLD_FORMATION]);
    delete process.env.TRUSTVOICE;
  });

  await aok('drift young lead: once >=40 crossing below 40 fires once, re-arms above', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(50);
    const link = addSub(Game, 50, 'stone', 'Stonebridge', 10, 45);
    Game._trustDriftWatch(); // init above, silent
    assert.strictEqual(driftLines(Game).length, 0);
    link.trust = 39; Game._trustDriftWatch();
    let lines = driftLines(Game);
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(/before the bond has even seasoned/.test(lines[0]));
    Game._trustDriftWatch(); // no repeat while below
    assert.strictEqual(driftLines(Game).length, 1);
    link.trust = 44; Game._trustDriftWatch(); // re-arm silent
    assert.strictEqual(driftLines(Game).length, 1);
    // count say calls directly: emit may collapse identical log lines
    let sayDrift = 0; const origSay = Game.say;
    Game.say = function (t) { if (typeof t === 'string' && /drifting from ours/.test(t)) sayDrift++; return origSay.apply(this, arguments); };
    link.trust = 38; Game._trustDriftWatch(); // second crossing fires
    Game.say = origSay;
    assert.strictEqual(sayDrift, 1, 'second crossing fires once more');
    assert.strictEqual(link.history.filter(h => h.kind === 'drift').length, 2);
  });

  await aok('drift formed-at-30 decay: never rose, stays silent', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(50);
    const link = addSub(Game, 50, 'stone', 'Stonebridge', 5, 30);
    Game._trustDriftWatch();
    link.trust = 25; Game._trustDriftWatch();
    link.trust = 12; Game._trustDriftWatch();
    assert.strictEqual(driftLines(Game).length, 0);
  });

  await aok('drift young peer: cooling-before-seasoned line', async () => {
    delete process.env.TRUSTVOICE;
    const Game = await fresh(50);
    addVillage(Game, 'peer', 'Peerfire');
    const link = { id: 'link_peer', kind: 'covenant', a: 'haven', b: 'peer',
      trust: 46, arrears: 0, history: [], status: 'active', day: 38, pendingDemand: null };
    Game.hierarchyState().push(link);
    Game._trustDriftWatch();
    link.trust = 39; Game._trustDriftWatch();
    const lines = driftLines(Game);
    assert.strictEqual(lines.length, 1);
    console.log('  SAY: ' + lines[0]);
    assert.ok(/cooling before it has even seasoned/.test(lines[0]));
  });

  await aok('opt-out drift: young crossing silent, old crossing exact old line', async () => {
    process.env.TRUSTVOICE = '0';
    const Game = await fresh(50);
    const link = addSub(Game, 50, 'stone', 'Stonebridge', 10, 45);
    Game._trustDriftWatch();
    link.trust = 39; Game._trustDriftWatch();
    assert.strictEqual(driftLines(Game).length, 0, 'young silent when off');
    Game.state.scholar.day = 85; // age 45
    link.trust = 45; Game._trustDriftWatch(); // init above at seasoned age
    link.trust = 39; Game._trustDriftWatch();
    assert.deepStrictEqual(driftLines(Game), [OLD_DRIFT_LEAD('Stonebridge')]);
    delete process.env.TRUSTVOICE;
  });

  await aok('identity: same fixture both legs, outcomes equal except say', async () => {
    async function run(tv) {
      if (tv) delete process.env.TRUSTVOICE; else process.env.TRUSTVOICE = '0';
      const Game = await fresh(145);
      const stone = addSub(Game, 145, 'stone', 'Stonebridge', 118, 45);
      addSub(Game, 145, 'ember', 'Emberhold', 60, 55);
      const young = addSub(Game, 145, 'young', 'Youngfire', 10, 45);
      Game._trustDriftWatch();
      stone.trust = 19; young.trust = 39;
      Game._trustDriftWatch();
      const lines = await formThird(Game, 'gamma', 'Gammafire');
      const snap = Game.hierarchyState().map(l => ({
        sub: l.subordinate, trust: l.trust, status: l.status,
        seasoned: Game._linkSeasoned(l, !!l.conquered, true),
      })).sort((a, b) => String(a.sub).localeCompare(String(b.sub)));
      return { snap, polity: Game.polityOf('haven'), lines, drift: driftLines(Game).length };
    }
    const armed = await run(true);
    const control = await run(false);
    delete process.env.TRUSTVOICE;
    assert.deepStrictEqual(armed.snap, control.snap);
    assert.deepStrictEqual(armed.polity, control.polity);
    assert.notDeepStrictEqual(armed.lines, control.lines);
    assert.strictEqual(armed.drift, 2); // old stone + young
    assert.strictEqual(control.drift, 1); // old stone only
  });

  ok('broken control: audit flags planted misnamed line, clears truthful', () => {
    const links = [
      { primary: 'haven', subordinate: 'stone', name: 'Stonebridge', age: 118, trust: 19, conquered: false, seasoned: false },
      { primary: 'haven', subordinate: 'ember', name: 'Emberhold', age: 60, trust: 55, conquered: false, seasoned: true },
      { primary: 'haven', subordinate: 'gamma', name: 'Gammafire', age: 0, trust: 30, conquered: false, seasoned: false },
    ];
    const bad = AN.auditFormation({ day: 145, line: OLD_FORMATION, links });
    assert.strictEqual(bad.misnamed, true);
    assert.strictEqual(bad.truthful, false);
    const good = AN.auditFormation({ day: 145, links,
      line: "Three fires bow to Haven. But a realm isn't leverage — it's seasons. Stonebridge has stood with us past a season and still doesn't trust us enough to season. Young bonds need time; that one needs tending. Keep its trust warm and the court will come." });
    assert.strictEqual(good.misnamed, false);
    assert.strictEqual(good.truthful, true);
    const d = AN.auditDrift({ day: 50, links: [{ name: 'Youngfire', age: 12, trust: 39 }],
      line: "⚠️ Youngfire's fire is drifting from ours before the bond has even seasoned — x" });
    assert.strictEqual(d.young, true);
    assert.strictEqual(d.honest, true);
  });

  console.log('PASS ' + pass + '/' + pass + ' (seed ' + SEED + ')');
})().catch(e => { console.error(e.stack); process.exit(1); });
