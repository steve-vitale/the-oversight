// test-sim-doorbeat-a.js — proof for per-door beat voice (arm
// sim-doorbeat-a). All 16 temperaments x 7 doors x position
// classes truthful, beat totals re-verified by staged walks,
// DOORBEAT=0 exact old, dedupe on re-render, identity except
// say, broken-control audit, unknown-temperament fallback,
// non-self sitter, analyzer verdict fixtures.
// Usage: SEED=777004 node scripts/test-sim-doorbeat-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'doorbeat-analyze-20261206'));
const DRV = require(path.join(__dirname, 'doorbeat-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777004', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'doorbeat-proof', narration: true });
  await setupGame(Game);
  return Game;
}
function setSitter(Game, temp, name) {
  const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
  assert.ok(me, 'bearer villager exists');
  me.personality = Object.assign({}, me.personality, { temperament: temp });
  if (name) me.name = name;
  Game.tableState().seatTaker = { id: Game.villagerId, name: me.name, self: true };
  return me;
}
function walkOf(door, name, temp) {
  return { door, sitterName: name, sitterTemperament: temp };
}
// Walk a door choosing the first beat option until finals/fail.
// Returns {renders:[beatIdx...], says:[...], phase}.
async function walkDoor(Game, door) {
  const renders = [], says = [];
  const origRun = Game.tableRunBeat, origSay = Game.say;
  Game.tableRunBeat = function () {
    renders.push(Game.tableState().beat);
    return origRun.apply(Game, arguments);
  };
  Game.say = function (t) {
    if (typeof t === 'string') says.push(t);
    return origSay.apply(this, arguments);
  };
  await quietLog(async () => {
    Game.tableStartPath(door);
    for (let i = 0; i < 12; i++) {
      const T = Game.tableState();
      if (T.phase !== 'challenge') break;
      const tc = (Game.state.scholar || {}).tableChoices || {};
      const opt = (tc.options || []).find(o => String(o.id).indexOf('beat:') === 0);
      if (!opt) break;
      Game.chooseTableOption(opt.id);
    }
  });
  Game.tableRunBeat = origRun; Game.say = origSay;
  return { renders, says, phase: Game.tableState().phase };
}

(async () => {
  ok('flags: control DOORBEAT=0, armed unset; DOORCHOICE+DOORPERSON both, DOORVOICE+DOORREACT unset', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.DOORBEAT, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORTIE, undefined);
    assert.strictEqual(process.env.DOORVOICE, undefined);
    assert.strictEqual(process.env.DOORREACT, undefined);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.DOORBEAT, undefined);
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORVOICE, undefined);
    assert.strictEqual(process.env.DOORREACT, undefined);
    for (const k of ['SITVERB','TRUSTVOICE','PRIZEORDER','WAITFULL','CAPFIRST','RETEND'])
      assert.strictEqual(process.env[k], undefined, k);
    delete process.env.DOORBEAT;
  });

  await aok('default ON: _doorBeatOn true unset, false at =0', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    assert.strictEqual(Game._doorBeatOn(), true);
    process.env.DOORBEAT = '0';
    assert.strictEqual(Game._doorBeatOn(), false);
    delete process.env.DOORBEAT;
  });

  await aok('all 16 temperaments x 7 doors x positions: line truthful (claim+door+position+sitter)', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    let n = 0;
    for (const temp of AN.TEMPERAMENTS) {
      setSitter(Game, temp, 'Sitter Test');
      for (const door of AN.DOORS) {
        const total = AN.BEAT_TOTALS[door];
        for (let beat = 0; beat < total; beat++) {
          const line = Game.tableDoorBeatLine(door, beat, total);
          assert.ok(line, temp + '+' + door + '+' + beat + ' line exists');
          const a = AN.auditBeatLine(line, walkOf(door, 'Sitter Test', temp), beat);
          assert.ok(a.ok && a.parsed.temperament === temp && a.parsed.door === door &&
            a.parsed.position === AN.positionClass(door, beat) &&
            a.parsed.sitterFirst === 'Sitter',
            temp + '+' + door + '+' + beat + ' audit: ' + line + ' ' + JSON.stringify(a));
          assert.ok(!/\d/.test(line), 'no meter numbers: ' + line);
          n++;
        }
        // only-position staging (single-beat path shape)
        const only = Game.tableDoorBeatLine(door, 0, 1);
        const p = AN.parseBeatLine(only);
        assert.ok(p && p.position === 'only' && p.temperament === temp, 'only: ' + only);
        n++;
      }
    }
    assert.strictEqual(n, 16 * (3 * 5 + 4 * 2 + 7));
    setSitter(Game, 'cautious', 'Raj Test');
    console.log('  SAY: ' + Game.tableDoorBeatLine('beloved', 0, 3));
    setSitter(Game, 'withdrawn', 'Tom Test');
    console.log('  SAY: ' + Game.tableDoorBeatLine('indispensable', 1, 3));
    setSitter(Game, 'dry', 'Stan Test');
    console.log('  SAY: ' + Game.tableDoorBeatLine('feared', 2, 3));
    setSitter(Game, 'mischievous', 'Taslima Test');
    console.log('  SAY: ' + Game.tableDoorBeatLine('relay', 3, 4));
  });

  await aok('deterministic hash pick: same args same line; both phrasings reachable over days', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    setSitter(Game, 'steady', 'Sitter Test');
    const a = Game.tableDoorBeatLine('feared', 0, 3);
    assert.strictEqual(Game.tableDoorBeatLine('feared', 0, 3), a);
    const seen = new Set();
    for (let d = 1; d <= 40; d++) {
      Game.state.scholar.day = d;
      seen.add(Game.tableDoorBeatLine('feared', 0, 3));
    }
    assert.ok(seen.size >= 2, 'variant phrasings reachable: ' + [...seen].join(' | '));
    for (const line of seen) {
      const aud = AN.auditBeatLine(line, walkOf('feared', 'Sitter Test', 'steady'), 0);
      assert.ok(aud.ok, 'variant truthful: ' + line);
    }
  });

  await aok('DOORBEAT=0 exact old: no line any door/beat; unknown door/beat silent', async () => {
    const Game = await fresh();
    setSitter(Game, 'warm', 'Sitter Test');
    process.env.DOORBEAT = '0';
    for (const door of AN.DOORS)
      for (let beat = 0; beat < AN.BEAT_TOTALS[door]; beat++)
        assert.strictEqual(Game.tableDoorBeatLine(door, beat, AN.BEAT_TOTALS[door]), null, door + beat);
    delete process.env.DOORBEAT;
    assert.ok(Game.tableDoorBeatLine('beloved', 0, 3));
    assert.strictEqual(Game.tableDoorBeatLine('nowhere', 0, 3), null);
    assert.strictEqual(Game.tableDoorBeatLine('beloved', 3, 3), null);
    assert.strictEqual(Game.tableDoorBeatLine('beloved', -1, 3), null);
  });

  await aok('beat totals per door re-verified by staged walks; line per beat', async () => {
    delete process.env.DOORBEAT; delete process.env.DOORVOICE; delete process.env.DOORREACT;
    for (const door of AN.DOORS) {
      const Game = await fresh();
      setSitter(Game, 'earnest', 'Sitter Test');
      const { renders, says, phase } = await walkDoor(Game, door);
      assert.strictEqual(renders.length, AN.BEAT_TOTALS[door],
        door + ' renders ' + JSON.stringify(renders));
      assert.deepStrictEqual(renders, renders.map((_, i) => i), door + ' beat order');
      const beatLines = says.filter(s => /◈ THE BEAT —/.test(s));
      assert.strictEqual(beatLines.length, AN.BEAT_TOTALS[door],
        door + ' beat lines: ' + JSON.stringify(beatLines));
      beatLines.forEach((line, i) => {
        const a = AN.auditBeatLine(line, walkOf(door, 'Sitter Test', 'earnest'), i);
        assert.ok(a.ok, door + ' beat ' + i + ': ' + line + ' ' + JSON.stringify(a));
      });
      console.log('  ' + door + ' phase=' + phase + ' SAY: ' + beatLines[beatLines.length - 1]);
    }
  });

  await aok('dedupe: re-render same beat silent, next beat speaks', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    setSitter(Game, 'bold', 'Sitter Test');
    const says = [];
    const origSay = Game.say;
    Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
    await quietLog(async () => {
      Game.tableStartPath('feared'); // renders beat 0
      Game.tableRunBeat();           // re-render beat 0: silent
      Game.tableRunBeat();           // again: silent
      const tc = (Game.state.scholar || {}).tableChoices || {};
      const opt = (tc.options || []).find(o => String(o.id).indexOf('beat:') === 0);
      Game.chooseTableOption(opt.id); // advances, renders beat 1
    });
    Game.say = origSay;
    const beatLines = says.filter(s => /◈ THE BEAT —/.test(s));
    assert.strictEqual(beatLines.length, 2, JSON.stringify(beatLines));
    assert.ok(/first/.test(beatLines[0]) && /middle/.test(beatLines[1]),
      JSON.stringify(beatLines));
    console.log('  SAY: ' + beatLines[0]);
    console.log('  SAY: ' + beatLines[1]);
  });

  await aok('identity: feared walk armed vs =0 differs only by THE BEAT says', async () => {
    async function run(doorbeat) {
      if (doorbeat) delete process.env.DOORBEAT; else process.env.DOORBEAT = '0';
      delete process.env.DOORVOICE; delete process.env.DOORREACT;
      const Game = await fresh();
      setSitter(Game, 'bold', 'Sitter Test');
      // one eligible reactor so DOORREACT speaks in both legs
      const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId);
      others[0].dead = false; others[0].name = 'Reactor Test';
      others[0].personality = Object.assign({}, others[0].personality, { temperament: 'warm' });
      for (const v of others.slice(1)) v.dead = true;
      Game.state.village.away = {};
      const { says, phase } = await walkDoor(Game, 'feared');
      const T = Game.tableState();
      return { says, phase, path: T.path, branch: T.branch,
        meters: JSON.stringify(T.meters || {}), abils: (T.abils || []).join(',') };
    }
    const armed = await run(true), control = await run(false);
    delete process.env.DOORBEAT;
    assert.strictEqual(armed.phase, control.phase);
    assert.strictEqual(armed.path, control.path);
    assert.strictEqual(armed.branch, control.branch);
    assert.strictEqual(armed.meters, control.meters);
    assert.strictEqual(armed.abils, control.abils);
    const extra = armed.says.filter(s => control.says.indexOf(s) < 0);
    assert.strictEqual(extra.length, 3, 'exactly 3 extra says: ' + JSON.stringify(extra));
    assert.ok(extra.every(s => /◈ THE BEAT — Sitter: "Call me bold|◈ THE BEAT — Sitter: "Bold, still/.test(s)),
      JSON.stringify(extra));
    assert.strictEqual(control.says.filter(s => /◈ THE BEAT —/.test(s)).length, 0);
    for (const re of [/◈ THE DOOR —/, /AT THE DOOR —/]) {
      const a = armed.says.filter(s => re.test(s)), c = control.says.filter(s => re.test(s));
      assert.strictEqual(a.length, 1, String(re));
      assert.deepStrictEqual(a, c, String(re) + ' unchanged');
    }
    extra.forEach(s => console.log('  SAY: ' + s));
  });

  await aok('unknown temperament: fallback line, no claim', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    setSitter(Game, 'mysterious', 'Sitter Test');
    const line = Game.tableDoorBeatLine('witness', 1, 3);
    assert.ok(line && line.indexOf('The witness door') >= 0, line);
    const a = AN.auditBeatLine(line, walkOf('witness', 'Sitter Test', 'mysterious'), 1);
    assert.ok(a.ok && a.parsed.temperament === null, 'fallback no claim: ' + line);
    console.log('  SAY: ' + line);
  });

  await aok('non-self sitter: voiced by sitter temperament, scholar unnamed', async () => {
    delete process.env.DOORBEAT;
    const Game = await fresh();
    const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
    me.name = 'Scholar Test'; me.dead = false;
    const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId);
    const sitter = others[0];
    sitter.dead = false; sitter.name = 'Miriam Test';
    sitter.personality = Object.assign({}, sitter.personality, { temperament: 'sardonic' });
    Game.tableState().seatTaker = { id: sitter.id, name: sitter.name, self: false };
    const line = Game.tableDoorBeatLine('witness', 2, 3);
    assert.ok(line.indexOf('◈ THE BEAT — Miriam:') === 0, line);
    assert.ok(line.indexOf('Scholar') < 0, line);
    const a = AN.auditBeatLine(line, walkOf('witness', 'Miriam Test', 'sardonic'), 2);
    assert.ok(a.ok && a.parsed.temperament === 'sardonic' && a.parsed.position === 'last',
      JSON.stringify(a));
    console.log('  SAY: ' + line);
  });

  ok('broken control: audit flags planted untruthful lines', () => {
    const walk = walkOf('feared', 'Ruby Test', 'bold');
    const wrongTemp = '◈ THE BEAT — Ruby: "Gentle as I am, I won\'t harden — the feared door asks what my fear is for, and this is the first of these."';
    const a1 = AN.auditBeatLine(wrongTemp, walk, 0);
    assert.ok(!a1.ok && a1.why === 'temperament-mismatch', JSON.stringify(a1));
    const wrongDoor = '◈ THE BEAT — Ruby: "Call me bold; I meet the light head-on — the beloved door asks whether love can hold a room this size, and this is the first of these."';
    const a2 = AN.auditBeatLine(wrongDoor, walk, 0);
    assert.ok(!a2.ok && a2.why === 'door-mismatch', JSON.stringify(a2));
    const wrongPos = '◈ THE BEAT — Ruby: "Call me bold; I meet the light head-on — the feared door asks what my fear is for, and this is the last of these."';
    const a3 = AN.auditBeatLine(wrongPos, walk, 0);
    assert.ok(!a3.ok && a3.why === 'position-mismatch', JSON.stringify(a3));
    const wrongSitter = '◈ THE BEAT — Zoe: "Call me bold; I meet the light head-on — the feared door asks what my fear is for, and this is the first of these."';
    const a4 = AN.auditBeatLine(wrongSitter, walk, 0);
    assert.ok(!a4.ok && a4.why === 'sitter-mismatch', JSON.stringify(a4));
    const truthful = '◈ THE BEAT — Ruby: "Call me bold; I meet the light head-on — the feared door asks what my fear is for, and this is the first of these."';
    assert.ok(AN.auditBeatLine(truthful, walk, 0).ok);
  });

  ok('analyzer verdict fixtures: GO shape, re-render silence, absent-line + identity-breach NO-GO', () => {
    const line = (temp, door, pos) => '◈ THE BEAT — S: "I\'m ' + temp +
      ' — the ' + door + ' door asks, and this is the ' + pos + ' of these."';
    const row = (seed, leg, temp, door, won, withLines) => {
      const total = AN.BEAT_TOTALS[door];
      const positions = [];
      for (let b = 0; b < total; b++) positions.push(AN.positionClass(door, b));
      return { seed, leg, gameDays: 95, endReason: 'won', won,
        villageLost: false, maxWave: 5, nationalEver: true, nationalDays: 10,
        regionalEver: true, lesserEver: true, fullEver: false, satEver: true,
        seatKind: 'lesser', sitDay: 92, path: door, initialDoor: door,
        downgradeDoors: [], temperament: temp, occupation: 'x',
        personName: 'S T', personRank: 0,
        beatLines: leg === 'armed' && withLines ? positions.map(p => line(temp, door, p)) : [],
        voiceLines: [], reactLines: [],
        doorWalks: [{ seq: 0, day: 92, door, sitterId: 's', sitterName: 'S T',
          scholarId: 's', sitterTemperament: temp }],
        beatRenders: positions.map((_, b) => ({ seq: b + 1, day: 92, door, beat: b, phase: 'challenge' })),
        deaths: 10, vpDeaths: 2, starv: 0, errors: 0 };
    };
    const temps = ['bold','warm','dry','gentle'], doors = ['feared','beloved','witness','feared'];
    const control = temps.map((t, i) => row(1 + i, 'control', t, doors[i], true, false));
    const armed = temps.map((t, i) => row(1 + i, 'armed', t, doors[i], true, true));
    const v = AN.verdict(control, armed);
    assert.ok(v.go, JSON.stringify(v.primary) + JSON.stringify(v.identity));
    // re-render of beat 0 consumes no line: presence still passes
    const armedRe = armed.map(r => Object.assign({}, r));
    armedRe[0] = Object.assign({}, armed[0], {
      beatRenders: armed[0].beatRenders.concat([{ seq: 99, day: 92, door: 'feared', beat: 0, phase: 'challenge' }]) });
    const vRe = AN.verdict(control, armedRe);
    assert.ok(vRe.primary.presencePass && vRe.beat.eligibleBeats === v.beat.eligibleBeats,
      JSON.stringify(vRe.primary));
    // absent line: presence fails
    const armedMissing = armed.map(r => Object.assign({}, r));
    armedMissing[3] = Object.assign({}, armed[3], { beatLines: armed[3].beatLines.slice(1) });
    assert.ok(!AN.verdict(control, armedMissing).primary.presencePass);
    const breached = armed.map(r => Object.assign({}, r));
    breached[0].won = false;
    const v2 = AN.verdict(control, breached);
    assert.ok(!v2.go && !v2.identity.pass, 'identity breach must NO-GO');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
