// test-sim-doorvoice-a.js — proof for door voice (arm
// sim-doorvoice-a). All 16 temperaments x 7 doors truthful,
// DOORVOICE=0 exact old, identity except say, broken-control
// audit, unknown-temperament fallback, non-self sitter.
// Usage: SEED=777002 node scripts/test-sim-doorvoice-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'doorvoice-analyze-20261206'));
const DRV = require(path.join(__dirname, 'doorvoice-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777002', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'doorvoice-proof', narration: true });
  await setupGame(Game);
  return Game;
}
function setSitter(Game, temp, name) {
  const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
  assert.ok(me, 'bearer villager exists');
  me.personality = Object.assign({}, me.personality, { temperament: temp });
  if (name) me.name = name;
  const T = Game.tableState();
  T.seatTaker = { id: Game.villagerId, name: me.name, self: true };
  return me;
}

(async () => {
  ok('flags: control DOORVOICE=0, armed unset; DOORCHOICE+DOORPERSON both legs', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.DOORVOICE, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORTIE, undefined);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.DOORVOICE, undefined);
    assert.strictEqual(process.env.DOORPERSON, '1');
    for (const k of ['SITVERB','TRUSTVOICE','PRIZEORDER','WAITFULL','CAPFIRST','RETEND'])
      assert.strictEqual(process.env[k], undefined, k);
    delete process.env.DOORVOICE;
  });

  await aok('default ON: _doorVoiceOn true unset, false at =0', async () => {
    delete process.env.DOORVOICE;
    const Game = await fresh();
    assert.strictEqual(Game._doorVoiceOn(), true);
    process.env.DOORVOICE = '0';
    assert.strictEqual(Game._doorVoiceOn(), false);
    delete process.env.DOORVOICE;
  });

  await aok('all 16 temperaments x 7 doors: line truthful (claim+door)', async () => {
    delete process.env.DOORVOICE;
    const Game = await fresh();
    let n = 0;
    for (const temp of AN.TEMPERAMENTS) {
      setSitter(Game, temp, 'Test Sitter');
      for (const door of AN.DOORS) {
        const line = Game.tableDoorVoiceLine(door);
        assert.ok(line, temp + '+' + door + ' line exists');
        const a = AN.auditVoiceLine(line, { temperament: temp, door });
        assert.ok(a.ok && a.parsed.temperament === temp && a.parsed.door === door,
          temp + '+' + door + ' audit: ' + line);
        assert.ok(!/\d/.test(line), 'no meter numbers: ' + line);
        n++;
      }
    }
    assert.strictEqual(n, 112);
    setSitter(Game, 'bold', 'Ruby Test');
    console.log('  SAY: ' + Game.tableDoorVoiceLine('feared'));
    setSitter(Game, 'gentle', 'Aurora Test');
    console.log('  SAY: ' + Game.tableDoorVoiceLine('feared'));
    setSitter(Game, 'dry', 'Andres Test');
    console.log('  SAY: ' + Game.tableDoorVoiceLine('witness'));
  });

  await aok('DOORVOICE=0 exact old: no line for any door', async () => {
    const Game = await fresh();
    setSitter(Game, 'warm', 'Test Sitter');
    process.env.DOORVOICE = '0';
    for (const door of AN.DOORS)
      assert.strictEqual(Game.tableDoorVoiceLine(door), null, door);
    delete process.env.DOORVOICE;
    assert.ok(Game.tableDoorVoiceLine('beloved'));
  });

  await aok('unknown temperament: fallback line, no claim', async () => {
    delete process.env.DOORVOICE;
    const Game = await fresh();
    setSitter(Game, 'mysterious', 'Test Sitter');
    const line = Game.tableDoorVoiceLine('witness');
    assert.ok(line && line.indexOf('I walk the witness door') >= 0, line);
    const a = AN.auditVoiceLine(line, { temperament: 'mysterious', door: 'witness' });
    assert.ok(a.ok && a.parsed.temperament === null, 'fallback no claim');
    console.log('  SAY: ' + line);
  });

  await aok('non-self sitter voiced by sitter temperament+name', async () => {
    delete process.env.DOORVOICE;
    const Game = await fresh();
    const other = (Game.data.villagers || []).find(v => v.id !== Game.villagerId && !v.dead);
    assert.ok(other, 'villager sitter exists');
    other.personality = Object.assign({}, other.personality, { temperament: 'sardonic' });
    other.name = 'Miriam Test';
    Game.tableState().seatTaker = { id: other.id, name: other.name, self: false };
    const line = Game.tableDoorVoiceLine('witness');
    assert.ok(line.indexOf('Miriam:') >= 0 && line.indexOf("I'm sardonic") >= 0, line);
    console.log('  SAY: ' + line);
  });

  await aok('identity: tableStartPath armed vs =0 differs only by THE DOOR say', async () => {
    async function run(doorvoice) {
      if (doorvoice) delete process.env.DOORVOICE; else process.env.DOORVOICE = '0';
      const Game = await fresh();
      setSitter(Game, 'bold', 'Ruby Test');
      const says = [];
      const origSay = Game.say;
      Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
      await quietLog(async () => { Game.tableStartPath('feared'); });
      const T = Game.tableState();
      return { says, path: T.path, phase: T.phase, branch: T.branch,
        meters: JSON.stringify(T.meters || {}), abils: (T.abils || []).join(',') };
    }
    const armed = await run(true), control = await run(false);
    delete process.env.DOORVOICE;
    assert.strictEqual(armed.path, control.path);
    assert.strictEqual(armed.phase, control.phase);
    assert.strictEqual(armed.branch, control.branch);
    assert.strictEqual(armed.meters, control.meters);
    assert.strictEqual(armed.abils, control.abils);
    const extra = armed.says.filter(s => control.says.indexOf(s) < 0);
    assert.strictEqual(extra.length, 1, 'exactly one extra say: ' + JSON.stringify(extra));
    assert.ok(/THE DOOR — Ruby: "Call it bold/.test(extra[0]), extra[0]);
    assert.strictEqual(control.says.filter(s => /THE DOOR —/.test(s)).length, 0);
    console.log('  SAY: ' + extra[0]);
  });

  ok('broken control: audit flags planted untruthful lines', () => {
    const wrongTemp = '◈ THE DOOR — Ruby: "I\'m gentle with people — I walk the feared door because a shield nobody believes in protects no one."';
    const a1 = AN.auditVoiceLine(wrongTemp, { temperament: 'bold', door: 'feared' });
    assert.ok(!a1.ok && a1.why === 'temperament-mismatch', JSON.stringify(a1));
    const wrongDoor = '◈ THE DOOR — Ruby: "Call it bold if you like — I walk the beloved door because love."';
    const a2 = AN.auditVoiceLine(wrongDoor, { temperament: 'bold', door: 'feared' });
    assert.ok(!a2.ok && a2.why === 'door-mismatch', JSON.stringify(a2));
    const truthful = '◈ THE DOOR — Ruby: "Call it bold if you like; I don\'t do halfway — I walk the feared door because a shield nobody believes in protects no one."';
    assert.ok(AN.auditVoiceLine(truthful, { temperament: 'bold', door: 'feared' }).ok);
  });

  ok('analyzer verdict fixtures: GO shape and identity-breach NO-GO', () => {
    const row = (seed, leg, temp, door, won) => ({ seed, leg, gameDays: 95,
      endReason: 'won', won, villageLost: false, maxWave: 5, nationalEver: true,
      nationalDays: 10, regionalEver: true, lesserEver: true, fullEver: false,
      satEver: true, seatKind: 'lesser', sitDay: 92, path: door, initialDoor: door,
      downgradeDoors: [], temperament: temp, occupation: 'x', personName: 'T S',
      personRank: 0, tiedSet: [door],
      voiceLines: leg === 'armed'
        ? ['◈ THE DOOR — T: "I\'m ' + temp + ' — I walk the ' + door + ' door because reasons."'] : [],
      deaths: 10, vpDeaths: 2, starv: 0, errors: 0 });
    const temps = ['bold','warm','dry'], doors = ['feared','beloved','witness'];
    const control = temps.map((t, i) => row(1 + i, 'control', t, doors[i], true));
    const armed = temps.map((t, i) => row(1 + i, 'armed', t, doors[i], true));
    // pad to gate sat>=4 pilot scale: verdict uses full16=false, gate sat>=4
    control.push(row(4, 'control', 'warm', 'beloved', true));
    armed.push(row(4, 'armed', 'warm', 'beloved', true));
    const v = AN.verdict(control, armed);
    assert.ok(v.go, JSON.stringify(v.primary) + JSON.stringify(v.identity));
    const breached = armed.map(r => Object.assign({}, r));
    breached[0].won = false;
    const v2 = AN.verdict(control, breached);
    assert.ok(!v2.go && !v2.identity.pass, 'identity breach must NO-GO');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
