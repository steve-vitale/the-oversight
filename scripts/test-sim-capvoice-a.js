// test-sim-capvoice-a.js — proof for capstone floor-wait
// voice (arm sim-capvoice-a). Deliverable tribute/charter/
// feast + payable-short + never-ready fixtures, CAPVOICE=0
// exact old (no line/no stamp), once-per-state-change + cap,
// truthful numbers/names, stamp save-shape, broken controls.
// Usage: SEED=777003 node scripts/test-sim-capvoice-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'capvoice-analyze-20261206'));
const DRV = require(path.join(__dirname, 'capvoice-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777003', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }
const LESSER = { seat: 'lesser', detail: {} };

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'capvoice-proof', narration: true });
  await setupGame(Game);
  return Game;
}
function rosterVillagers(Game) {
  const roster = Game.state.village.roster || [];
  return (Game.data.villagers || []).filter(v =>
    v && v.id && v.id !== Game.villagerId && roster.indexOf(v.id) >= 0 && !v.dead);
}
function setKills(Game, vids) {
  Game.state.waveKillLog = vids.map((vid, i) => ({ by: vid, w: 4, mid: 'proof-' + i, d: 40 + i }));
}
function snapOf(Game) {
  const roster = Game.state.village.roster || [];
  const away = Game.state.village.away || {};
  const seen = [];
  for (const e of (Game.state.waveKillLog || [])) {
    if (!e || !e.by || ((e.w | 0) < 4) || e.by === Game.villagerId) continue;
    if (roster.indexOf(e.by) < 0 || seen.indexOf(e.by) >= 0) continue;
    let living = true;
    try { const vp = Game.vpOf ? Game.vpOf(e.by) : null; living = !!(vp && !vp.dead); } catch (e2) {}
    if (!living) continue;
    seen.push(e.by);
    if (seen.length >= 2) break;
  }
  const capstone = {};
  for (const k of AN.ROADS) {
    const c = Game.ladderCapstoneReady(k);
    capstone[k] = { ready: !!c.ready, reason: c.reason || null,
      veterans: c.veterans != null ? c.veterans : null,
      payable: c.payable != null ? c.payable : null };
  }
  return { seat: 'lesser', capstone,
    delivered: Game.ladderCapstoneDelivered ? Game.ladderCapstoneDelivered() : null,
    payableNames: seen.map(vid => { const v = (Game.data.villagers || []).find(x => x && x.id === vid); return v && v.name ? String(v.name) : vid; }),
    presentNames: (Game.data.villagers || []).filter(v =>
      v && v.id && v.id !== Game.villagerId && !v.dead && !away[v.id]).map(v => v.name) };
}
function beat(Game) {
  const says = [];
  const orig = Game.say;
  Game.say = function (t) { if (typeof t === 'string') says.push(t); return orig.apply(this, arguments); };
  let line = null;
  try { line = Game.tableCapVoiceBeat(LESSER); } finally { Game.say = orig; }
  return { line, says };
}

(async () => {
  ok('flags: control CAPVOICE=0, armed unset; DOORCHOICE+DOORPERSON both legs', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.CAPVOICE, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.WAITFULL, undefined);
    assert.strictEqual(process.env.CAPFIRST, undefined);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.CAPVOICE, undefined);
    for (const k of ['SITVERB','TRUSTVOICE','PRIZEORDER','DOORVOICE','DOORREACT'])
      assert.strictEqual(process.env[k], undefined, k);
    delete process.env.CAPVOICE;
  });

  await aok('default ON: _capVoiceOn true unset, false at =0', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    assert.strictEqual(Game._capVoiceOn(), true);
    process.env.CAPVOICE = '0';
    assert.strictEqual(Game._capVoiceOn(), false);
    delete process.env.CAPVOICE;
  });

  await aok('deliverable tribute: line truthful (road/names/payable), stamp written', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    assert.ok(vs.length >= 3, 'roster villagers');
    setKills(Game, [vs[0].id, vs[1].id, vs[2].id]);
    const snap = snapOf(Game);
    assert.strictEqual(snap.capstone.military_tribute.payable, 3);
    const { line, says } = beat(Game);
    assert.ok(line && says.length === 1 && says[0] === line, line);
    const a = AN.auditCapVoiceLine(line, snap);
    assert.ok(a.ok && a.parsed.kind === 'deliverable', JSON.stringify(a) + ' ' + line);
    assert.ok(AN.STRICT_RE.test(line));
    const pg = Game.progState();
    assert.deepStrictEqual(JSON.parse(JSON.stringify(pg.capVoiceStamp)),
      { key: 'deliverable:military_tribute', count: 1, day: pg.capVoiceStamp.day });
    console.log('  SAY: ' + line);
  });

  await aok('once per state-change: same key silent, short transition re-voices, cap 3', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    assert.ok(beat(Game).line, 'first deliverable voices');
    assert.strictEqual(beat(Game).line, null, 'same state silent');
    // payable 2 -> 3 same road-set: still silent
    setKills(Game, [vs[0].id, vs[1].id, vs[2].id]);
    assert.strictEqual(beat(Game).line, null, 'payable growth same road-set silent');
    // scholar split: scholar + 1 villager = ready, payable 1
    setKills(Game, [Game.villagerId, vs[0].id]);
    const short = beat(Game).line;
    assert.ok(short && /short by 1/.test(short), short);
    assert.strictEqual(beat(Game).line, null, 'same shortfall silent');
    // back to deliverable (3rd line), then cap blocks the 4th
    setKills(Game, [vs[0].id, vs[1].id]);
    assert.ok(beat(Game).line, 'deliverable again voices (3)');
    setKills(Game, [Game.villagerId, vs[0].id]);
    assert.strictEqual(beat(Game).line, null, 'cap 3 blocks');
    assert.strictEqual(Game.progState().capVoiceStamp.count, 3);
    console.log('  SAY: ' + short);
  });

  await aok('payable-short fixture: numbers + scholar clause truthful', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [Game.villagerId, vs[0].id]);
    const snap = snapOf(Game);
    assert.strictEqual(snap.capstone.military_tribute.veterans, 2);
    assert.strictEqual(snap.capstone.military_tribute.payable, 1);
    const { line } = beat(Game);
    const a = AN.auditCapVoiceLine(line, snap);
    assert.ok(a.ok && a.parsed.kind === 'short', JSON.stringify(a) + ' ' + line);
    assert.ok(line.indexOf('includes you') >= 0, line);
  });

  await aok('never-ready silent; delivered silent; non-lesser silent', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    setKills(Game, []);
    assert.strictEqual(beat(Game).line, null, 'never-ready');
    assert.strictEqual(Game.progState().capVoiceStamp, undefined);
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    assert.strictEqual(Game.tableCapVoiceBeat({ seat: 'none' }), null);
    assert.strictEqual(Game.tableCapVoiceBeat({ seat: 'full' }), null);
    Game.progState().ladderCapstone = 'military_tribute';
    assert.strictEqual(beat(Game).line, null, 'already delivered');
  });

  await aok('charter + feast deliverable fixtures (ready-read stubbed, audit real)', async () => {
    delete process.env.CAPVOICE;
    for (const road of ['trade_charter', 'feast_embassy']) {
      const Game = await fresh();
      setKills(Game, []);
      const orig = Game.ladderCapstoneReady;
      Game.ladderCapstoneReady = function (kind) {
        if (kind === road) return { kind, ready: true, reason: 'ready' };
        return { kind, ready: false, reason: 'not-ready', veterans: 0, payable: 0 };
      };
      const snap = snapOf(Game);
      const { line } = beat(Game);
      const a = AN.auditCapVoiceLine(line, snap);
      assert.ok(a.ok && a.parsed.roads.join() === road, road + ' ' + JSON.stringify(a) + ' ' + line);
      assert.ok(line.indexOf('nothing more to pay') >= 0, line);
      Game.ladderCapstoneReady = orig;
      console.log('  SAY: ' + line);
    }
  });

  await aok('CAPVOICE=0 exact old: no line, no stamp, no say', async () => {
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    process.env.CAPVOICE = '0';
    const { line, says } = beat(Game);
    assert.strictEqual(line, null);
    assert.strictEqual(says.length, 0);
    assert.strictEqual(Game.progState().capVoiceStamp, undefined);
    delete process.env.CAPVOICE;
    assert.ok(beat(Game).line, 'armed voices after =0');
  });

  await aok('identity fixture: beat writes stamp only (no roster/pantry/capstone change)', async () => {
    delete process.env.CAPVOICE;
    const Game = await fresh();
    const vs = rosterVillagers(Game);
    setKills(Game, [vs[0].id, vs[1].id]);
    const before = JSON.stringify({ roster: Game.state.village.roster,
      pantry: Game.state.village.pantry, cap: Game.progState().ladderCapstone || null,
      day: Game.state.scholar.day });
    await quietLog(async () => { beat(Game); });
    const after = JSON.stringify({ roster: Game.state.village.roster,
      pantry: Game.state.village.pantry, cap: Game.progState().ladderCapstone || null,
      day: Game.state.scholar.day });
    assert.strictEqual(after, before);
  });

  ok('broken controls: audit flags wrong road/number/name/state/speaker', () => {
    const snap = { seat: 'lesser', delivered: null,
      capstone: { military_tribute: { ready: true, veterans: 3, payable: 3 },
        trade_charter: { ready: false }, feast_embassy: { ready: false } },
      payableNames: ['Ada Lovelace', 'Ben Bova'], presentNames: ['Cora Reed'] };
    const good = '◈ THE CAPSTONE DEED — Cora Reed: "The capstone deed is in our hands: the military tribute can be delivered now from Haven. Ada Lovelace and Ben Bova would be the two who leave — 3 payable veterans stand ready and the price is 2."';
    assert.ok(AN.auditCapVoiceLine(good, snap).ok);
    const wrongRoad = good.replace('the military tribute', 'the trade charter');
    assert.ok(!AN.auditCapVoiceLine(wrongRoad, snap).ok);
    const wrongNum = good.replace('3 payable', '4 payable');
    assert.strictEqual(AN.auditCapVoiceLine(wrongNum, snap).why, 'payable-numbers');
    const wrongName = good.replace('Ben Bova', 'Dan Dare');
    assert.ok(!AN.auditCapVoiceLine(wrongName, snap).ok);
    const wrongSpeaker = good.replace('Cora Reed', 'Ghost Person');
    assert.strictEqual(AN.auditCapVoiceLine(wrongSpeaker, snap).why, 'speaker-not-present');
    const shortSnap = { seat: 'lesser', delivered: null,
      capstone: { military_tribute: { ready: true, veterans: 2, payable: 1 },
        trade_charter: { ready: false }, feast_embassy: { ready: false } },
      payableNames: ['Ada Lovelace'], presentNames: ['Cora Reed'] };
    const shortGood = '◈ THE CAPSTONE DEED — Cora Reed: "The capstone deed is close and not payable: the military tribute reads ready, but only 1 of the 2 who can leave stand ready — short by 1. The count that calls it ready includes you, and you cannot be the one who leaves."';
    assert.ok(AN.auditCapVoiceLine(shortGood, shortSnap).ok);
    assert.strictEqual(AN.auditCapVoiceLine(shortGood.replace('short by 1', 'short by 2'), shortSnap).why,
      'shortfall-numbers');
    assert.ok(!AN.auditCapVoiceLine(good, shortSnap).ok, 'deliverable line on short state flagged');
    // strict regex rejects census false positives
    assert.ok(!AN.STRICT_RE.test('The tribute wagon rolled in with grain.'));
    assert.ok(!AN.STRICT_RE.test('A gift bundle was left by the door.'));
    assert.ok(AN.STRICT_RE.test('no capstone deed delivered (military tribute, trade charter, or feast embassy)'));
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
