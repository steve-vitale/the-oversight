// test-sim-doorreact-a.js — proof for villager door reaction (arm
// sim-doorreact-a). Each door reaction truthful (16 temperaments x
// 7 doors staged), sitter/scholar/dead/away excluded, no-eligible
// silence, DOORREACT=0 exact old, identity except say, broken-
// control audit, unknown-temperament fallback, non-self sitter.
// Usage: SEED=777003 node scripts/test-sim-doorreact-a.js
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'doorreact-analyze-20261206'));
const DRV = require(path.join(__dirname, 'doorreact-driver-20261206'));
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
const SEED = parseInt(process.env.SEED || '777003', 10);
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

async function fresh() {
  const { Game } = await loadGame({ seed: SEED, mode: 'doorreact-proof', narration: true });
  await setupGame(Game);
  return Game;
}
// Stage: scholar is sitter; exactly one eligible reactor (temp/name);
// every other villager dead. Returns {me, reactor}.
function stageSolo(Game, temp, reactorName, sitterName) {
  const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
  assert.ok(me, 'bearer villager exists');
  if (sitterName) me.name = sitterName;
  me.dead = false;
  const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId);
  assert.ok(others.length >= 2, 'villagers exist');
  const reactor = others[0];
  reactor.dead = false;
  reactor.name = reactorName;
  reactor.personality = Object.assign({}, reactor.personality, { temperament: temp });
  for (const v of others.slice(1)) v.dead = true;
  Game.state.village.away = {};
  Game.tableState().seatTaker = { id: Game.villagerId, name: me.name, self: true };
  return { me, reactor };
}
function walkOf(Game, door, eligible) {
  const st = Game.tableSeatTaker();
  return { door, sitterId: st.id, sitterName: st.name, scholarId: Game.villagerId,
    eligible: eligible.map(v => ({ id: v.id, name: v.name,
      temperament: v.personality && v.personality.temperament })) };
}

(async () => {
  ok('flags: control DOORREACT=0, armed unset; DOORCHOICE+DOORPERSON both, DOORVOICE unset', () => {
    DRV.setFlags('control');
    assert.strictEqual(process.env.DOORREACT, '0');
    assert.strictEqual(process.env.DOORCHOICE, '1');
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORTIE, undefined);
    assert.strictEqual(process.env.DOORVOICE, undefined);
    DRV.setFlags('armed');
    assert.strictEqual(process.env.DOORREACT, undefined);
    assert.strictEqual(process.env.DOORPERSON, '1');
    assert.strictEqual(process.env.DOORVOICE, undefined);
    for (const k of ['SITVERB','TRUSTVOICE','PRIZEORDER','WAITFULL','CAPFIRST','RETEND'])
      assert.strictEqual(process.env[k], undefined, k);
    delete process.env.DOORREACT;
  });

  await aok('default ON: _doorReactOn true unset, false at =0', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    assert.strictEqual(Game._doorReactOn(), true);
    process.env.DOORREACT = '0';
    assert.strictEqual(Game._doorReactOn(), false);
    delete process.env.DOORREACT;
  });

  await aok('all 16 temperaments x 7 doors: reaction truthful (reactor+claim+sitter+door)', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    let n = 0;
    for (const temp of AN.TEMPERAMENTS) {
      const { reactor } = stageSolo(Game, temp, 'Reactor Test', 'Sitter Test');
      for (const door of AN.DOORS) {
        const line = Game.tableDoorReactLine(door);
        assert.ok(line, temp + '+' + door + ' line exists');
        const a = AN.auditReactLine(line, walkOf(Game, door, [reactor]));
        assert.ok(a.ok && a.parsed.temperament === temp && a.parsed.door === door &&
          a.parsed.reactorName === 'Reactor Test' && a.parsed.sitterFirst === 'Sitter',
          temp + '+' + door + ' audit: ' + line + ' ' + JSON.stringify(a));
        assert.ok(!/\d/.test(line), 'no meter numbers: ' + line);
        n++;
      }
    }
    assert.strictEqual(n, 112);
    stageSolo(Game, 'warm', 'Declan Test', 'Zoe Test');
    console.log('  SAY: ' + Game.tableDoorReactLine('beloved'));
    stageSolo(Game, 'anxious', 'Mina Test', 'Raj Test');
    console.log('  SAY: ' + Game.tableDoorReactLine('feared'));
    stageSolo(Game, 'dry', 'Stan Test', 'Tom Test');
    console.log('  SAY: ' + Game.tableDoorReactLine('witness'));
  });

  await aok('DOORREACT=0 exact old: no line for any door', async () => {
    const Game = await fresh();
    stageSolo(Game, 'warm', 'Reactor Test', 'Sitter Test');
    process.env.DOORREACT = '0';
    for (const door of AN.DOORS)
      assert.strictEqual(Game.tableDoorReactLine(door), null, door);
    delete process.env.DOORREACT;
    assert.ok(Game.tableDoorReactLine('beloved'));
  });

  await aok('exclusions: dead and away villagers never react', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    const { reactor } = stageSolo(Game, 'bold', 'Alive Test', 'Sitter Test');
    const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId && v.id !== reactor.id);
    // others are staged dead; revive one as away, one stays dead —
    // the only eligible reactor must still be Alive Test every door.
    others[0].dead = false; others[0].name = 'Away Test';
    others[0].personality = Object.assign({}, others[0].personality, { temperament: 'gentle' });
    Game.state.village.away = { [others[0].id]: { since: 1 } };
    others[1].name = 'Dead Test';
    others[1].personality = Object.assign({}, others[1].personality, { temperament: 'gentle' });
    for (const door of AN.DOORS) {
      const line = Game.tableDoorReactLine(door);
      assert.ok(line.indexOf('Alive Test:') >= 0, door + ': ' + line);
      assert.ok(line.indexOf('Away Test') < 0 && line.indexOf('Dead Test') < 0, line);
    }
    console.log('  SAY: ' + Game.tableDoorReactLine('feared'));
  });

  await aok('no eligible villager: honest silence (null), sitter/scholar never react', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    const { reactor } = stageSolo(Game, 'warm', 'Reactor Test', 'Sitter Test');
    reactor.dead = true; // only scholar/sitter remains living+present
    for (const door of AN.DOORS)
      assert.strictEqual(Game.tableDoorReactLine(door), null, door);
  });

  await aok('non-self sitter: another villager reacts, sitter+scholar excluded', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
    me.name = 'Scholar Test'; me.dead = false;
    const others = (Game.data.villagers || []).filter(v => v.id !== Game.villagerId);
    const sitter = others[0], reactor = others[1];
    sitter.dead = false; sitter.name = 'Miriam Test';
    sitter.personality = Object.assign({}, sitter.personality, { temperament: 'sardonic' });
    reactor.dead = false; reactor.name = 'Reacting Test';
    reactor.personality = Object.assign({}, reactor.personality, { temperament: 'earnest' });
    for (const v of others.slice(2)) v.dead = true;
    Game.state.village.away = {};
    Game.tableState().seatTaker = { id: sitter.id, name: sitter.name, self: false };
    const line = Game.tableDoorReactLine('witness');
    assert.ok(line.indexOf('Reacting Test:') >= 0, line);
    assert.ok(line.indexOf('Miriam walks the witness door') >= 0, line);
    assert.ok(line.indexOf('Scholar') < 0, line);
    const a = AN.auditReactLine(line, walkOf(Game, 'witness', [reactor]));
    assert.ok(a.ok && a.parsed.temperament === 'earnest', JSON.stringify(a));
    console.log('  SAY: ' + line);
  });

  await aok('unknown temperament: fallback line, no claim', async () => {
    delete process.env.DOORREACT;
    const Game = await fresh();
    const { reactor } = stageSolo(Game, 'mysterious', 'Reactor Test', 'Sitter Test');
    const line = Game.tableDoorReactLine('witness');
    assert.ok(line && line.indexOf('Sitter walks the witness door') >= 0, line);
    const a = AN.auditReactLine(line, walkOf(Game, 'witness', [reactor]));
    assert.ok(a.ok && a.parsed.temperament === null, 'fallback no claim: ' + line);
    console.log('  SAY: ' + line);
  });

  await aok('identity: tableStartPath armed vs =0 differs only by AT THE DOOR say', async () => {
    async function run(doorreact) {
      if (doorreact) delete process.env.DOORREACT; else process.env.DOORREACT = '0';
      delete process.env.DOORVOICE;
      const Game = await fresh();
      stageSolo(Game, 'warm', 'Reactor Test', 'Sitter Test');
      const me = (Game.data.villagers || []).find(v => v.id === Game.villagerId);
      me.personality = Object.assign({}, me.personality, { temperament: 'bold' });
      const says = [];
      const origSay = Game.say;
      Game.say = function (t) { if (typeof t === 'string') says.push(t); return origSay.apply(this, arguments); };
      await quietLog(async () => { Game.tableStartPath('feared'); });
      const T = Game.tableState();
      return { says, path: T.path, phase: T.phase, branch: T.branch,
        meters: JSON.stringify(T.meters || {}), abils: (T.abils || []).join(',') };
    }
    const armed = await run(true), control = await run(false);
    delete process.env.DOORREACT;
    assert.strictEqual(armed.path, control.path);
    assert.strictEqual(armed.phase, control.phase);
    assert.strictEqual(armed.branch, control.branch);
    assert.strictEqual(armed.meters, control.meters);
    assert.strictEqual(armed.abils, control.abils);
    const extra = armed.says.filter(s => control.says.indexOf(s) < 0);
    assert.strictEqual(extra.length, 1, 'exactly one extra say: ' + JSON.stringify(extra));
    assert.ok(/AT THE DOOR — Reactor Test: "I'm warm/.test(extra[0]), extra[0]);
    assert.strictEqual(control.says.filter(s => /AT THE DOOR —/.test(s)).length, 0);
    // DOORVOICE sitter line present and identical in both legs.
    const dvA = armed.says.filter(s => /◈ THE DOOR —/.test(s));
    const dvC = control.says.filter(s => /◈ THE DOOR —/.test(s));
    assert.strictEqual(dvA.length, 1); assert.deepStrictEqual(dvA, dvC);
    console.log('  SAY: ' + dvA[0]);
    console.log('  SAY: ' + extra[0]);
  });

  ok('broken control: audit flags planted untruthful lines', () => {
    const walk = { door: 'feared', sitterId: 's1', sitterName: 'Ruby Test',
      scholarId: 's1', eligible: [{ id: 'r1', name: 'Reactor Test', temperament: 'bold' }] };
    const wrongTemp = '◈ AT THE DOOR — Reactor Test: "Gentle as I am — Ruby walks the feared door, and I felt safer."';
    const a1 = AN.auditReactLine(wrongTemp, walk);
    assert.ok(!a1.ok && a1.why === 'temperament-mismatch', JSON.stringify(a1));
    const wrongDoor = '◈ AT THE DOOR — Reactor Test: "Call me bold — Ruby walks the beloved door, and evidence."';
    const a2 = AN.auditReactLine(wrongDoor, walk);
    assert.ok(!a2.ok && a2.why === 'door-mismatch', JSON.stringify(a2));
    const sitterReacts = '◈ AT THE DOOR — Ruby Test: "Call me bold — Ruby walks the feared door, and I felt safer."';
    const a3 = AN.auditReactLine(sitterReacts, walk);
    assert.ok(!a3.ok && a3.why === 'reactor-not-eligible', JSON.stringify(a3));
    const wrongSitter = '◈ AT THE DOOR — Reactor Test: "Call me bold — Zoe walks the feared door, and I felt safer."';
    const a4 = AN.auditReactLine(wrongSitter, walk);
    assert.ok(!a4.ok && a4.why === 'sitter-mismatch', JSON.stringify(a4));
    const truthful = '◈ AT THE DOOR — Reactor Test: "Call me bold — I held my breath anyway — Ruby walks the feared door, and I felt safer and ashamed of feeling safer."';
    assert.ok(AN.auditReactLine(truthful, walk).ok);
  });

  ok('analyzer verdict fixtures: GO shape, honest silence, identity-breach NO-GO', () => {
    const row = (seed, leg, temp, door, won, eligible) => ({ seed, leg, gameDays: 95,
      endReason: 'won', won, villageLost: false, maxWave: 5, nationalEver: true,
      nationalDays: 10, regionalEver: true, lesserEver: true, fullEver: false,
      satEver: true, seatKind: 'lesser', sitDay: 92, path: door, initialDoor: door,
      downgradeDoors: [], temperament: 'bold', occupation: 'x', personName: 'S T',
      personRank: 0,
      reactLines: leg === 'armed' && eligible
        ? ['◈ AT THE DOOR — R T: "I\'m ' + temp + ' — S walks the ' + door + ' door, and feeling."'] : [],
      voiceLines: [], doorWalks: [{ day: 92, door, sitterId: 's', sitterName: 'S T',
        scholarId: 's', eligible: eligible ? [{ id: 'r', name: 'R T', temperament: temp }] : [] }],
      deaths: 10, vpDeaths: 2, starv: 0, errors: 0 });
    const temps = ['bold','warm','dry','gentle'], doors = ['feared','beloved','witness','feared'];
    const control = temps.map((t, i) => row(1 + i, 'control', t, doors[i], true, true));
    const armed = temps.map((t, i) => row(1 + i, 'armed', t, doors[i], true, true));
    const v = AN.verdict(control, armed);
    assert.ok(v.go, JSON.stringify(v.primary) + JSON.stringify(v.identity));
    // honest silence: eligible pool empty, no line — presence still passes
    const armedSilent = armed.map(r => Object.assign({}, r));
    armedSilent[3] = row(4, 'armed', 'gentle', 'feared', true, false);
    const vS = AN.verdict(control, armedSilent);
    assert.ok(vS.primary.presencePass && vS.primary.honestSilences === 1, JSON.stringify(vS.primary));
    // dishonest silence: eligible present, line missing — presence fails
    const armedMissing = armed.map(r => Object.assign({}, r));
    armedMissing[3] = Object.assign({}, armed[3], { reactLines: [] });
    assert.ok(!AN.verdict(control, armedMissing).primary.presencePass);
    const breached = armed.map(r => Object.assign({}, r));
    breached[0].won = false;
    const v2 = AN.verdict(control, breached);
    assert.ok(!v2.go && !v2.identity.pass, 'identity breach must NO-GO');
  });

  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
