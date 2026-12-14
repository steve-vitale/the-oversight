// test-sim-doorfinal-a.js — proof for door finals/openLine/
// choice-say voice (arm sim-doorfinal-a). All 16 temperaments x
// 7 doors x 3 surfaces truthful, DOORFINAL=0 exact old, dedupe
// per surface, staged walks all doors to finals, rock-bottom
// opening, identity except say, invalid-choice silence + fail
// ordering pin, broken-control audit, unknown-temperament
// fallback, non-self sitter, analyzer verdict fixtures.
// Usage: SEED=777005 node scripts/test-sim-doorfinal-a.js
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const AN = require(path.join(__dirname, 'doorfinal-analyze-20261206'));
const DRV = require(path.join(__dirname, 'doorfinal-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777005', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'doorfinal-proof', narration: true });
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
function evOf(surface, door, name, temp, beat) {
  return { surface, door, sitterName: name, sitterTemperament: temp, beat };
}
const FINAL_RE = /◈ THE (OPENING|CHOICE|FINALE) —/;
// Walk a door choosing the first beat option until finals/fail.
async function walkDoor(Game, door) {
  const says = [];
  const origSay = Game.say;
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
  Game.say = origSay;
  return { says, phase: Game.tableState().phase };
}

(async () => {
  ok('flags: control DOORFINAL=0, armed unset; DOORCHOICE+DOORPERSON both, DOORVOICE+DOORREACT+DOORBEAT unset', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.DOORFINAL, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORTIE, undefined);
    for (const k of ['DOORVOICE', 'DOORREACT', 'DOORBEAT'])
      assert.strictEqual(process.env[k], undefined, k);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.DOORFINAL, undefined);
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['DOORVOICE', 'DOORREACT', 'DOORBEAT', 'SITVERB', 'TRUSTVOICE',
      'PRIZEORDER', 'WAITFULL', 'CAPFIRST', 'RETEND'])
      assert.strictEqual(process.env[k], undefined, k);
    delete process.env.DOORFINAL;
  });

  await aok('default ON: _doorFinalOn true unset, false at =0', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    assert.strictEqual(Game._doorFinalOn(), true);
    process.env.DOORFINAL = '0';
    assert.strictEqual(Game._doorFinalOn(), false);
    delete process.env.DOORFINAL;
  });

  await aok('all 16 temperaments x 7 doors x 3 surfaces: line truthful (claim+door+surface+position+sitter)', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    let n = 0;
    for (const temp of AN.TEMPERAMENTS) {
      setSitter(Game, temp, 'Sitter Test');
      for (const door of AN.DOORS) {
        for (const surface of ['open', 'final']) {
          const line = Game.tableDoorFinalLine(surface, door);
          assert.ok(line, temp + '+' + door + '+' + surface + ' line exists');
          const a = AN.auditFinalLine(line, evOf(surface, door, 'Sitter Test', temp));
          assert.ok(a.ok && a.parsed.temperament === temp && a.parsed.door === door &&
            a.parsed.surface === surface && a.parsed.sitterFirst === 'Sitter',
            temp + '+' + door + '+' + surface + ' audit: ' + line + ' ' + JSON.stringify(a));
          assert.ok(!/\d/.test(line), 'no meter numbers: ' + line);
          n++;
        }
        const total = AN.BEAT_TOTALS[door];
        for (let beat = 0; beat < total; beat++) {
          const line = Game.tableDoorFinalLine('choice', door, beat, total, 'probe-choice');
          assert.ok(line, temp + '+' + door + '+choice' + beat + ' line exists');
          const a = AN.auditFinalLine(line, evOf('choice', door, 'Sitter Test', temp, beat));
          assert.ok(a.ok && a.parsed.temperament === temp && a.parsed.door === door &&
            a.parsed.position === AN.positionClass(door, beat),
            temp + '+' + door + '+choice' + beat + ' audit: ' + line + ' ' + JSON.stringify(a));
          assert.ok(!/\d/.test(line), 'no meter numbers: ' + line);
          n++;
        }
        const only = Game.tableDoorFinalLine('choice', door, 0, 1, 'probe-choice');
        const p = AN.parseFinalLine(only);
        assert.ok(p && p.position === 'only' && p.temperament === temp, 'only: ' + only);
        n++;
      }
    }
    assert.strictEqual(n, 16 * (7 * 2 + (3 * 5 + 4 * 2) + 7));
    setSitter(Game, 'cautious', 'Raj Test');
    console.log('  SAY: ' + Game.tableDoorFinalLine('open', 'beloved'));
    setSitter(Game, 'withdrawn', 'Tom Test');
    console.log('  SAY: ' + Game.tableDoorFinalLine('choice', 'witness', 1, 3, 'x'));
    setSitter(Game, 'dry', 'Stan Test');
    console.log('  SAY: ' + Game.tableDoorFinalLine('final', 'feared'));
    setSitter(Game, 'mischievous', 'Taslima Test');
    console.log('  SAY: ' + Game.tableDoorFinalLine('final', 'relay'));
  });

  await aok('deterministic hash pick: same args same line; both phrasings reachable over days', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    setSitter(Game, 'steady', 'Sitter Test');
    const a = Game.tableDoorFinalLine('open', 'feared');
    assert.strictEqual(Game.tableDoorFinalLine('open', 'feared'), a);
    const seen = new Set();
    for (let d = 1; d <= 40; d++) {
      Game.state.scholar.day = d;
      seen.add(Game.tableDoorFinalLine('open', 'feared'));
    }
    assert.ok(seen.size >= 2, 'variant phrasings reachable: ' + [...seen].join(' | '));
    for (const line of seen) {
      const aud = AN.auditFinalLine(line, evOf('open', 'feared', 'Sitter Test', 'steady'));
      assert.ok(aud.ok, 'variant truthful: ' + line);
    }
  });

  await aok('DOORFINAL=0 exact old: no line any surface; unknown door/surface/beat silent', async () => {
    const Game = await fresh();
    setSitter(Game, 'warm', 'Sitter Test');
    process.env.DOORFINAL = '0';
    for (const door of AN.DOORS) {
      assert.strictEqual(Game.tableDoorFinalLine('open', door), null, door);
      assert.strictEqual(Game.tableDoorFinalLine('final', door), null, door);
      for (let beat = 0; beat < AN.BEAT_TOTALS[door]; beat++)
        assert.strictEqual(Game.tableDoorFinalLine('choice', door, beat, AN.BEAT_TOTALS[door], 'x'), null, door + beat);
    }
    delete process.env.DOORFINAL;
    assert.ok(Game.tableDoorFinalLine('open', 'beloved'));
    assert.strictEqual(Game.tableDoorFinalLine('open', 'nowhere'), null);
    assert.strictEqual(Game.tableDoorFinalLine('sideways', 'beloved'), null);
    assert.strictEqual(Game.tableDoorFinalLine('choice', 'beloved', 3, 3, 'x'), null);
    assert.strictEqual(Game.tableDoorFinalLine('choice', 'beloved', -1, 3, 'x'), null);
  });

  await aok('staged walks all 7 doors: opening+choice-per-beat+finale, each truthful', async () => {
    delete process.env.DOORFINAL; delete process.env.DOORVOICE;
    delete process.env.DOORREACT; delete process.env.DOORBEAT;
    for (const door of AN.DOORS) {
      const Game = await fresh();
      setSitter(Game, 'earnest', 'Sitter Test');
      const { says, phase } = await walkDoor(Game, door);
      assert.strictEqual(phase, 'finals', door + ' reaches finals, phase=' + phase);
      const lines = says.filter(s => FINAL_RE.test(s));
      const total = AN.BEAT_TOTALS[door];
      assert.strictEqual(lines.length, total + 2,
        door + ' surface lines: ' + JSON.stringify(lines));
      const surfaces = lines.map(l => AN.parseFinalLine(l).surface);
      assert.deepStrictEqual(surfaces,
        ['open'].concat(Array(total).fill('choice'), ['final']),
        door + ' surface order ' + JSON.stringify(surfaces));
      lines.forEach((line, i) => {
        const surface = surfaces[i];
        const beat = surface === 'choice' ? i - 1 : null;
        const a = AN.auditFinalLine(line, evOf(surface, door, 'Sitter Test', 'earnest', beat));
        assert.ok(a.ok, door + ' ' + surface + ' ' + i + ': ' + line + ' ' + JSON.stringify(a));
      });
      console.log('  ' + door + ' SAY: ' + lines[0]);
      console.log('  ' + door + ' SAY: ' + lines[lines.length - 1]);
    }
  });

  await aok('dedupe per surface: re-render silent; weakened re-walk + different choice speak', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    setSitter(Game, 'bold', 'Sitter Test');
    const says = [];
    const origSay = Game.say;
    Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
    await quietLog(async () => {
      Game.tableStartPath('feared');            // opening speaks
      Game._doorFinalSay('open', 'feared');     // re-render: silent
      Game.tableState().weakened = 1;
      Game._doorFinalSay('open', 'feared');     // downgrade re-walk: speaks
      Game.tableState().weakened = 0;
      const tc = (Game.state.scholar || {}).tableChoices || {};
      const opt = (tc.options || []).find(o => String(o.id).indexOf('beat:') === 0);
      Game.chooseTableOption(opt.id);           // choice at beat 0 speaks
      Game._doorFinalSay('choice', 'feared', 0, 3, opt.id.slice(5)); // same: silent
      Game._doorFinalSay('choice', 'feared', 0, 3, 'a-different-choice'); // speaks
      Game.tableFinals();                       // finale speaks
      Game.tableFinals();                       // re-render: silent
    });
    Game.say = origSay;
    const lines = says.filter(s => FINAL_RE.test(s));
    const counts = { open: 0, choice: 0, final: 0 };
    lines.forEach(l => { counts[AN.parseFinalLine(l).surface]++; });
    assert.deepStrictEqual(counts, { open: 2, choice: 2, final: 1 },
      JSON.stringify(lines));
    lines.forEach(s => console.log('  SAY: ' + s));
  });

  await aok('identity: feared walk armed vs =0 differs only by surface lines', async () => {
    async function run(doorfinal) {
      if (doorfinal) delete process.env.DOORFINAL; else process.env.DOORFINAL = '0';
      delete process.env.DOORVOICE; delete process.env.DOORREACT; delete process.env.DOORBEAT;
      const Game = await fresh();
      setSitter(Game, 'bold', 'Sitter Test');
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
    delete process.env.DOORFINAL;
    assert.strictEqual(armed.phase, control.phase);
    assert.strictEqual(armed.path, control.path);
    assert.strictEqual(armed.branch, control.branch);
    assert.strictEqual(armed.meters, control.meters);
    assert.strictEqual(armed.abils, control.abils);
    const extra = armed.says.filter(s => control.says.indexOf(s) < 0);
    assert.strictEqual(extra.length, 5, 'exactly 5 extra says: ' + JSON.stringify(extra));
    assert.ok(extra.every(s => FINAL_RE.test(s)), JSON.stringify(extra));
    assert.strictEqual(control.says.filter(s => FINAL_RE.test(s)).length, 0);
    for (const re of [/◈ THE DOOR —/, /AT THE DOOR —/, /◈ THE BEAT —/]) {
      const a = armed.says.filter(s => re.test(s)), c = control.says.filter(s => re.test(s));
      assert.ok(a.length >= 1, String(re));
      assert.deepStrictEqual(a, c, String(re) + ' unchanged');
    }
    extra.forEach(s => console.log('  SAY: ' + s));
  });

  await aok('rock-bottom assimilated opening voiced truthfully', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    setSitter(Game, 'dry', 'Sitter Test');
    const says = [];
    const origSay = Game.say;
    Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
    await quietLog(async () => {
      const T = Game.tableState();
      T.path = 'feared'; T.phase = 'challenge'; T.beat = 0;
      T.failedDoors = ['feared', 'indispensable', 'beloved', 'witness', 'defiant', 'relay'];
      Game.tableFail('proof failure');
    });
    Game.say = origSay;
    assert.strictEqual(Game.tableState().path, 'assimilated');
    assert.strictEqual(Game.tableState().phase, 'challenge');
    const opens = says.filter(s => /◈ THE OPENING —/.test(s));
    assert.strictEqual(opens.length, 1, JSON.stringify(says));
    const a = AN.auditFinalLine(opens[0], evOf('open', 'assimilated', 'Sitter Test', 'dry'));
    assert.ok(a.ok, opens[0] + ' ' + JSON.stringify(a));
    console.log('  SAY: ' + opens[0]);
  });

  await aok('invalid choice silent; fail check precedes choice voice (source order pin)', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    setSitter(Game, 'bold', 'Sitter Test');
    const says = [];
    const origSay = Game.say;
    Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
    await quietLog(async () => {
      Game.tableStartPath('feared');
      const before = says.filter(s => /◈ THE CHOICE —/.test(s)).length;
      Game.tableChoose('beat:no-such-choice');
      const after = says.filter(s => /◈ THE CHOICE —/.test(s)).length;
      assert.strictEqual(after, before, 'invalid choice must not speak');
    });
    Game.say = origSay;
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'table.js'), 'utf8');
    const failAt = src.indexOf('if (eff.fail) { this.tableFail(eff.fail); return; }');
    const voiceAt = src.indexOf("this._doorFinalSay('choice'");
    assert.ok(failAt >= 0 && voiceAt > failAt,
      'failed choices return via tableFail before the choice voice');
  });

  await aok('unknown temperament: fallback lines, no claim, all surfaces', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    setSitter(Game, 'mysterious', 'Sitter Test');
    for (const [surface, beat, total] of [['open', null, null], ['choice', 1, 3], ['final', null, null]]) {
      const line = Game.tableDoorFinalLine(surface, 'witness', beat, total, 'x');
      assert.ok(line && line.indexOf('The witness door') >= 0, line);
      const a = AN.auditFinalLine(line, evOf(surface, 'witness', 'Sitter Test', 'mysterious', beat));
      assert.ok(a.ok && a.parsed.temperament === null, 'fallback no claim: ' + line);
      console.log('  SAY: ' + line);
    }
  });

  await aok('non-self sitter: voiced by sitter temperament, scholar unnamed', async () => {
    delete process.env.DOORFINAL;
    const Game = await fresh();
    const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
    me.name = 'Scholar Test'; me.dead = false;
    const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId);
    const sitter = others[0];
    sitter.dead = false; sitter.name = 'Miriam Test';
    sitter.personality = Object.assign({}, sitter.personality, { temperament: 'sardonic' });
    Game.tableState().seatTaker = { id: sitter.id, name: sitter.name, self: false };
    const line = Game.tableDoorFinalLine('final', 'witness');
    assert.ok(line.indexOf('◈ THE FINALE — Miriam:') === 0, line);
    assert.ok(line.indexOf('Scholar') < 0, line);
    const a = AN.auditFinalLine(line, evOf('final', 'witness', 'Miriam Test', 'sardonic'));
    assert.ok(a.ok && a.parsed.temperament === 'sardonic', JSON.stringify(a));
    console.log('  SAY: ' + line);
  });

  ok('broken control: audit flags planted untruthful lines', () => {
    const ev = evOf('choice', 'feared', 'Ruby Test', 'bold', 0);
    const wrongTemp = '◈ THE CHOICE — Ruby: "Gentle as I am, I won\'t perform hardness — the feared door takes that choice the way it takes everything, watching, and that was the first of these."';
    const a1 = AN.auditFinalLine(wrongTemp, ev);
    assert.ok(!a1.ok && a1.why === 'temperament-mismatch', JSON.stringify(a1));
    const wrongDoor = '◈ THE CHOICE — Ruby: "Call me bold; I say it standing up — the beloved door carries that choice back to every watching face, and that was the first of these."';
    const a2 = AN.auditFinalLine(wrongDoor, ev);
    assert.ok(!a2.ok && a2.why === 'door-mismatch', JSON.stringify(a2));
    const wrongSurface = '◈ THE FINALE — Ruby: "Call me bold; I say it standing up — the feared door\'s finale is live, and nobody here is comfortable."';
    const a3 = AN.auditFinalLine(wrongSurface, ev);
    assert.ok(!a3.ok && a3.why === 'surface-mismatch', JSON.stringify(a3));
    const wrongPos = '◈ THE CHOICE — Ruby: "Call me bold; I say it standing up — the feared door takes that choice the way it takes everything, watching, and that was the last of these."';
    const a4 = AN.auditFinalLine(wrongPos, ev);
    assert.ok(!a4.ok && a4.why === 'position-mismatch', JSON.stringify(a4));
    const wrongSitter = '◈ THE CHOICE — Zoe: "Call me bold; I say it standing up — the feared door takes that choice the way it takes everything, watching, and that was the first of these."';
    const a5 = AN.auditFinalLine(wrongSitter, ev);
    assert.ok(!a5.ok && a5.why === 'sitter-mismatch', JSON.stringify(a5));
    const truthful = '◈ THE CHOICE — Ruby: "Call me bold; I say it standing up — the feared door takes that choice the way it takes everything, watching, and that was the first of these."';
    assert.ok(AN.auditFinalLine(truthful, ev).ok);
  });

  ok('analyzer verdict fixtures: GO shape, dedupe silence, absent-line + identity-breach NO-GO', () => {
    const line = (surface, temp, door, pos) => {
      const marker = AN.MARKERS[surface];
      const word = { open: "door's opening is said; I heard it",
        choice: 'door takes that choice, and that was the ' + pos + ' of these',
        final: "door's finale is live" }[surface];
      return '◈ ' + marker + ' — S: "I\'m ' + temp + ' — the ' + door + ' ' + word + '."';
    };
    const row = (seed, leg, temp, door, won, withLines) => {
      const total = AN.BEAT_TOTALS[door];
      const positions = [];
      for (let b = 0; b < total; b++) positions.push(AN.positionClass(door, b));
      const lines = [line('open', temp, door)]
        .concat(positions.map(p => line('choice', temp, door, p)),
          [line('final', temp, door)]);
      return { seed, leg, gameDays: 95, endReason: 'won', won,
        villageLost: false, maxWave: 5, nationalEver: true, nationalDays: 10,
        regionalEver: true, lesserEver: true, fullEver: false, satEver: true,
        seatKind: 'lesser', sitDay: 92, path: door, initialDoor: door,
        downgradeDoors: [], temperament: temp, occupation: 'x',
        personName: 'S T', personRank: 0,
        beatLines: [], voiceLines: [], reactLines: [],
        voiceN: 1, reactN: 1, beatN: total,
        finalLines: leg === 'armed' && withLines ? lines : [],
        doorWalks: [{ seq: 0, day: 92, door, weakened: 0, sitterId: 's',
          sitterName: 'S T', scholarId: 's', sitterTemperament: temp }],
        beatRenders: [], rockbottomOpens: [],
        choiceEvents: positions.map((p, b) => ({ seq: b + 1, day: 92, door,
          beat: b, phaseBefore: 'challenge', phaseAfter: 'challenge',
          failed: false, choiceId: 'c' + b, sitterId: 's', sitterName: 'S T',
          sitterTemperament: temp })),
        finalEvents: [{ seq: 99, day: 92, door, weakened: 0, sitterId: 's',
          sitterName: 'S T', sitterTemperament: temp }],
        deaths: 10, vpDeaths: 2, starv: 0, errors: 0 };
    };
    const temps = ['bold', 'warm', 'dry', 'gentle'];
    const doors = ['feared', 'beloved', 'witness', 'feared'];
    const control = temps.map((t, i) => row(1 + i, 'control', t, doors[i], true, false));
    const armed = temps.map((t, i) => row(1 + i, 'armed', t, doors[i], true, true));
    const v = AN.verdict(control, armed);
    assert.ok(v.go, JSON.stringify(v.primary) + JSON.stringify(v.identity));
    // duplicate final render dedupes: presence still passes
    const armedRe = armed.map(r => Object.assign({}, r));
    armedRe[0] = Object.assign({}, armed[0], {
      finalEvents: armed[0].finalEvents.concat([{ seq: 100, day: 92,
        door: 'feared', weakened: 0, sitterId: 's', sitterName: 'S T',
        sitterTemperament: 'bold' }]) });
    const vRe = AN.verdict(control, armedRe);
    assert.ok(vRe.primary.presencePass && vRe.final.eligible === v.final.eligible,
      JSON.stringify(vRe.primary));
    // failed choice is not eligible
    const armedFail = armed.map(r => Object.assign({}, r));
    armedFail[0] = Object.assign({}, armed[0], {
      choiceEvents: armed[0].choiceEvents.concat([{ seq: 50, day: 92,
        door: 'feared', beat: 0, phaseBefore: 'challenge', failed: true,
        choiceId: 'bad', sitterId: 's', sitterName: 'S T',
        sitterTemperament: 'bold' }]) });
    assert.strictEqual(AN.verdict(control, armedFail).final.eligible, v.final.eligible);
    // absent line: presence fails
    const armedMissing = armed.map(r => Object.assign({}, r));
    armedMissing[3] = Object.assign({}, armed[3], { finalLines: armed[3].finalLines.slice(1) });
    assert.ok(!AN.verdict(control, armedMissing).primary.presencePass);
    const breached = armed.map(r => Object.assign({}, r));
    breached[0].won = false;
    const v2 = AN.verdict(control, breached);
    assert.ok(!v2.go && !v2.identity.pass, 'identity breach must NO-GO');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
