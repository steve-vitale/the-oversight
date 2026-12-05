// test-sim-doortie-a.js — proof for door tie-break by
// why-line count (arm sim-doortie-a). Flags both legs,
// DOORTIE off byte-identical to doorchoice, DOORCHOICE
// off prompt-never-read regardless of DOORTIE, tie-break
// fixtures (two village stories -> two tied doors,
// strictly-highest never overridden, signal tie presented
// order, parse-fail fallback, downgrade no-signal),
// conscript/trial/seat intact, counters, analyzer
// pilot/verdict bars per clause, overwrite refusal.
// BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'doortie-analyze-20261205'));
const DRV = require(path.join(__dirname, 'doortie-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: DOORCHOICE=1, DOORTIE/SITVERB/WAITFULL/CORPSEGEAR/FLEESTAY/RETEND unset', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.DOORCHOICE, '1');
  assert.strictEqual(POL.doorChoiceOn(), true);
  assert.strictEqual(process.env.DOORTIE, undefined);
  assert.strictEqual(POL.doorTieOn(), false);
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(POL.sitVerbOn(), true);
  assert.strictEqual(process.env.WAITFULL, undefined);
  assert.strictEqual(process.env.CORPSEGEAR, undefined);
  assert.strictEqual(process.env.FLEESTAY, undefined);
  assert.strictEqual(process.env.RETEND, undefined);
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('flags armed: DOORCHOICE=1 DOORTIE=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.DOORCHOICE, '1');
  assert.strictEqual(process.env.DOORTIE, '1');
  assert.strictEqual(POL.doorTieOn(), true);
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  delete process.env.DOORCHOICE; delete process.env.DOORTIE;
});
ok('seeds are prereg band 156101-156116', () => {
  assert.deepStrictEqual(AN.SEEDS, [156101,156102,156103,156104,156105,156106,156107,156108,
    156109,156110,156111,156112,156113,156114,156115,156116]);
});
ok('doorTieOn: only =1 arms', () => {
  delete process.env.DOORTIE; assert.strictEqual(POL.doorTieOn(), false);
  process.env.DOORTIE = '0'; assert.strictEqual(POL.doorTieOn(), false);
  process.env.DOORTIE = 'yes'; assert.strictEqual(POL.doorTieOn(), false);
  process.env.DOORTIE = '1'; assert.strictEqual(POL.doorTieOn(), true);
  delete process.env.DOORTIE;
});

// Prompt in the exact tableOfferPaths shape, real why lines.
const WHY = {
  feared: n => `${n} distinct monsters faced blow-by-blow. The footage exists, and it plays unasked.`,
  indispensable: n => `Full seat. The food truth shared ${n} times — they need the teacher, not just the trick.`,
  beloved: (vw, ff) => `Viewership ${vw}, fan favor ${ff} — the galaxy's favorite, by the numbers.`,
  witness: n => `${n} exposures on the record. The docket is real.`,
  assimilated: () => `Always open. The table takes anyone — that's what makes it a trap, and what makes it safe.`,
  defiant: n => `Defiance ${n} on the record. The 'no' is earned.`,
  relay: (stage, bond) => `Stage-${stage} neural integration. The matrix doesn't care about your kingdom — it cares how deep you are. (sysbond ${bond})`,
};
const NAMES = { feared: 'the Feared', indispensable: 'the Indispensable',
  beloved: 'the Beloved', witness: 'the Witness', assimilated: 'the Assimilated',
  defiant: 'the Defiant', relay: 'the Relay' };
// rows: [[id, why, standing|null], ...] in presented order
function doorTc(rows, promptOverride) {
  const lines = rows.map(([id, why, st]) =>
    `<p><b>${st == null ? '◇' : '◈'} ${NAMES[id]}</b> — ${why}` +
    (st == null ? '' : ` <i>(standing: ${st})</i>`) + '</p>').join('');
  return {
    frame: 'the Table',
    prompt: promptOverride != null ? promptOverride :
      '<p>The ring of pale light. The too-many-angled faces. The trillions of eyes.</p>' +
      '<p>The ring waits. Seven doors — some open, some priced beyond you. The choice is which risk you take.</p>' + lines,
    options: rows.filter(r => r[2] != null)
      .map(([id]) => ({ id: 'path:' + id, label: 'Walk the path of ' + NAMES[id] })),
  };
}
const G = { villagerId: 'me' };
// Village A: audience story (153101-shaped). Village B: war story.
function villageA() {
  return doorTc([
    ['feared', WHY.feared(46), 100],
    ['indispensable', 'The Indispensable needs a full seat — the galaxy must actually need you, not just notice you.', null],
    ['beloved', WHY.beloved(77, 27), 100],
    ['witness', WHY.witness(5), 75],
    ['assimilated', WHY.assimilated(), 60],
    ['defiant', WHY.defiant(4), 46],
    ['relay', WHY.relay(3, 0), 50],
  ]);
}
function villageB() {
  return doorTc([
    ['feared', WHY.feared(52), 100],
    ['beloved', WHY.beloved(18, 2), 100],
    ['witness', WHY.witness(9), 97],
    ['assimilated', WHY.assimilated(), 45],
    ['defiant', WHY.defiant(7), 48],
    ['relay', WHY.relay(3, 1), 50],
  ]);
}

ok('DOORCHOICE off + DOORTIE=1: prompt never read, ctx untouched, first option', () => {
  delete process.env.DOORCHOICE; process.env.DOORTIE = '1';
  let promptReads = 0;
  const tc = villageA();
  const realPrompt = tc.prompt;
  Object.defineProperty(tc, 'prompt', { get() { promptReads++; return realPrompt; } });
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(promptReads, 0);
  assert.deepStrictEqual(ctx, {});
  delete process.env.DOORTIE;
});
ok('DOORTIE off + DOORCHOICE=1: byte-identical doorchoice (tie -> feared, no doortie ctx)', () => {
  process.env.DOORCHOICE = '1'; delete process.env.DOORTIE;
  for (const tc of [villageA(), villageB()]) {
    const ctx = {};
    assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
    assert.strictEqual(ctx.doorchoicePath, 'feared');
    assert.strictEqual(ctx.doorchoiceStanding, 100);
    assert.strictEqual(Object.keys(ctx).filter(k => k.indexOf('doortie') === 0).length, 0);
  }
  process.env.DOORTIE = '0';
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(villageA(), G, ctx).id, 'path:feared');
  assert.strictEqual(Object.keys(ctx).filter(k => k.indexOf('doortie') === 0).length, 0);
  delete process.env.DOORTIE;
});
ok('armed village A (audience story): tied-max feared/beloved -> beloved, counters', () => {
  process.env.DOORCHOICE = '1'; process.env.DOORTIE = '1';
  const ctx = {};
  const pick = POL.sitVerbPickOption(villageA(), G, ctx);
  assert.strictEqual(pick.id, 'path:beloved');
  assert.strictEqual(ctx.doorchoicePath, 'beloved');
  assert.strictEqual(ctx.doorchoiceStanding, 100);
  assert.strictEqual(ctx.doortieEvaluated, 1);
  assert.strictEqual(ctx.doortieTiedPool, 2);
  assert.strictEqual(ctx.doortieTiedSet, 'feared,beloved');
  assert.deepStrictEqual(JSON.parse(ctx.doortieSignals), { feared: 46, beloved: 104 });
  assert.strictEqual(ctx.doortieChosen, 'beloved');
  assert.strictEqual(ctx.doortieSignal, 104);
  assert.strictEqual(ctx.doortieChanged, 1);
});
ok('armed village B (war story): same tie, different story -> feared', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(villageB(), G, ctx).id, 'path:feared');
  assert.deepStrictEqual(JSON.parse(ctx.doortieSignals), { feared: 52, beloved: 20 });
  assert.strictEqual(ctx.doortieChosen, 'feared');
  assert.strictEqual(ctx.doortieChanged, 0);
});
ok('armed three-way tie: witness story can win the signal', () => {
  const ctx = {};
  const tc = doorTc([
    ['feared', WHY.feared(20), 97],
    ['beloved', WHY.beloved(15, 3), 97],
    ['witness', WHY.witness(30), 97],
    ['assimilated', WHY.assimilated(), 42],
  ]);
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:witness');
  assert.strictEqual(ctx.doortieTiedPool, 3);
  assert.strictEqual(ctx.doortieTiedSet, 'feared,beloved,witness');
});
ok('armed strictly-highest never overridden by signal', () => {
  const ctx = {};
  const tc = doorTc([
    ['feared', WHY.feared(10), 100],
    ['beloved', WHY.beloved(90, 40), 99],
    ['witness', WHY.witness(50), 98],
  ]);
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doortieTiedPool, 1);
  assert.strictEqual(ctx.doortieChanged, 0);
});
ok('armed signal tie -> presented order', () => {
  const ctx = {};
  const tc = doorTc([
    ['feared', WHY.feared(30), 100],
    ['beloved', WHY.beloved(20, 10), 100],
  ]);
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doortieChanged, 0);
});
ok('armed parse-fail (no standings) -> first option + counter, no doortie pick', () => {
  const ctx = {};
  const tc = doorTc([['feared', WHY.feared(46), null], ['beloved', WHY.beloved(77, 27), null]]);
  tc.options = [{ id: 'path:feared' }, { id: 'path:beloved' }];
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorchoiceParseFail, 1);
  assert.strictEqual(ctx.doorchoicePicks, undefined);
  assert.strictEqual(ctx.doortieEvaluated, undefined);
});
ok('armed partial parse: unparsed door never in tied pool', () => {
  const ctx = {};
  const tc = doorTc([
    ['feared', WHY.feared(46), 100],
    ['beloved', WHY.beloved(77, 27), null],
    ['witness', WHY.witness(60), 100],
  ]);
  tc.options = [{ id: 'path:feared' }, { id: 'path:beloved' }, { id: 'path:witness' }];
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:witness');
  assert.strictEqual(ctx.doortieTiedSet, 'feared,witness');
  assert.strictEqual(ctx.doorchoiceParsedAll, undefined);
});
ok('signals parser: why counts summed, standing excluded, assimilated 0', () => {
  const tc = villageA();
  assert.deepStrictEqual(POL.doorTieSignals(tc.prompt),
    { feared: 46, indispensable: 0, beloved: 104, witness: 5,
      assimilated: 0, defiant: 4, relay: 3 });
  assert.deepStrictEqual(POL.doorTieSignals(null), {});
  assert.deepStrictEqual(POL.doorTieSignals(''), {});
});
ok('armed downgrade: no why signal -> tied presented order, counters', () => {
  const ctx = {};
  const tc = { frame: 'the Table',
    prompt: '<p><b>◇ the Assimilated</b> — weakened terms (standing 55)</p>' +
      '<p><b>◇ the Defiant</b> — weakened terms (standing 55)</p>',
    options: [{ id: 'downgrade:assimilated', label: 'x' }, { id: 'downgrade:defiant', label: 'y' }] };
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'downgrade:assimilated');
  assert.strictEqual(ctx.doorchoiceDowngradePath, 'assimilated');
  assert.strictEqual(ctx.doortieDowngradeEvaluated, 1);
  assert.strictEqual(ctx.doortieDowngradeTiedPool, 2);
  assert.strictEqual(ctx.doortieDowngradeChosen, 'assimilated');
});
ok('carve-outs intact armed: conscript:no, seat:player, never beat:trial', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption({ frame: 'x', prompt: '',
    options: [{ id: 'conscript:yes' }, { id: 'conscript:no' }] }, G, ctx).id, 'conscript:no');
  assert.strictEqual(POL.sitVerbPickOption({ frame: 'x', prompt: '',
    options: [{ id: 'seat:other' }, { id: 'seat:me' }] }, G, ctx).id, 'seat:me');
  assert.strictEqual(POL.sitVerbPickOption({ frame: 'x', prompt: '',
    options: [{ id: 'beat:trial' }, { id: 'beat:mercy' }] }, G, ctx).id, 'beat:mercy');
  assert.deepStrictEqual(ctx, {});
});
ok('armed non-door beats keep first-option, no counters', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption({ frame: 'the Feared', prompt: 'beats',
    options: [{ id: 'kill' }, { id: 'spare' }] }, G, ctx).id, 'kill');
  assert.deepStrictEqual(ctx, {});
  delete process.env.DOORCHOICE; delete process.env.DOORTIE;
});

// ---- analyzer fixtures ----
function row(seed, mut) {
  return Object.assign({ seed, leg: 'x', days: 120, gameDays: 95, waitDawns: 0, waited: false,
    endReason: 'won', won: true, villageLost: false, maxWave: 5, nationalEver: true,
    nationalDays: 10, regionalEver: true, seatDays: { none: 0, lesser: 1, full: 0 },
    lesserEver: true, fullEver: false, waitingEver: true, announcedEver: true,
    satEver: true, previewReadyDays: 1, path: 'feared', sitDay: 92, seatKind: 'lesser',
    doorOffers: 0, doorPicks: 0, doorPath: null, doorStanding: null, doorOffered: [],
    doorStandings: null, doorMaxStanding: null, doorParsedAll: 0, doorParseFail: 0,
    doorDowngradeOffers: 0, doorDowngradePicks: 0, doorDowngradePath: null,
    tieEvaluated: 0, tieTiedPool: null, tieTiedSet: [], tieSignals: null,
    tieChosen: null, tieSignal: null, tieChanged: 0,
    tieDowngradeEvaluated: 0, tieDowngradeTiedPool: null, tieDowngradeChosen: null,
    deaths: 70, vpDeaths: 5, starv: 0, causes: {}, errors: 0 }, mut || {});
}
function armedRow(seed, doorPath, standing, maxStanding) {
  return row(seed, { path: doorPath, doorOffers: 1, doorPicks: 1, doorPath,
    doorStanding: standing, doorMaxStanding: maxStanding != null ? maxStanding : standing,
    doorOffered: ['feared', 'beloved', 'witness'],
    doorStandings: { feared: 100, beloved: 100, witness: 80 }, doorParsedAll: 1,
    tieEvaluated: 1, tieTiedPool: 2, tieTiedSet: ['feared', 'beloved'],
    tieSignals: { feared: 46, beloved: 104 }, tieChosen: doorPath,
    tieSignal: 104, tieChanged: doorPath !== 'feared' ? 1 : 0 });
}
ok('analyzer GO fixture: 3+ doors, feared <=60%, mechanism/tie held', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','feared','beloved','beloved','witness','feared','beloved',
    'beloved','feared','witness','beloved','feared','beloved','witness','feared'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i], 100));
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.gate, true);
  assert.strictEqual(v.mechanism, true);
  assert.strictEqual(v.tiedShare, 1);
  assert.strictEqual(v.primary.distinct, 3);
  assert.strictEqual(v.primary.feared, 5);
  assert.strictEqual(v.primary.pass, true);
  assert.strictEqual(v.secondary.pass, true);
  assert.strictEqual(v.guardrails.pass, true);
  assert.strictEqual(v.go, true);
  assert.strictEqual(AN.pilotGate(control.slice(0, 8), armed.slice(0, 8)).extend, true);
});
ok('analyzer NO-GO: beloved sweeps (signal scale) fails distinct', () => {
  const control = AN.SEEDS.map(s => row(s));
  const armed = AN.SEEDS.map(s => armedRow(s, 'beloved', 100));
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.primary.distinct, 1);
  assert.strictEqual(v.primary.fearedShare, 0);
  assert.strictEqual(v.primary.pass, false);
  assert.strictEqual(v.go, false);
  // pilot variety signal present (non-feared) -> extend rule met on pilot slice
  assert.strictEqual(AN.pilotGate(control.slice(0, 8), armed.slice(0, 8)).extend, true);
});
ok('analyzer NO-GO: all feared fails distinct+feared, pilot no-extend', () => {
  const control = AN.SEEDS.map(s => row(s));
  const armed = AN.SEEDS.map(s => armedRow(s, 'feared', 100));
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.primary.distinct, 1);
  assert.strictEqual(v.primary.fearedShare, 1);
  assert.strictEqual(v.go, false);
  assert.strictEqual(AN.pilotGate(control.slice(0, 8), armed.slice(0, 8)).extend, false);
});
ok('analyzer mechanism: tied pool absent / parse rate fail', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','feared','beloved'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i % 4], 100));
  armed.forEach(r => { r.tieTiedPool = 1; });
  let v = AN.verdict(control, armed);
  assert.strictEqual(v.tiedShare, 0);
  assert.strictEqual(v.mechanism, false);
  armed.forEach(r => { r.tieTiedPool = 2; r.doorParsedAll = 0; });
  v = AN.verdict(control, armed);
  assert.strictEqual(v.mechanism, false);
  armed.forEach(r => { r.doorParsedAll = 1; r.tieEvaluated = 0; });
  v = AN.verdict(control, armed);
  assert.strictEqual(v.mechanism, false);
});
ok('analyzer secondary/guardrails: below-max pick, vp +11, starv per-seed', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','feared','beloved'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i % 4], 100));
  armed.forEach(r => { r.doorStanding = 80; });
  let v = AN.verdict(control, armed);
  assert.strictEqual(v.secondary.pass, false);
  armed.forEach(r => { r.doorStanding = 100; });
  armed[0].vpDeaths += 11;
  v = AN.verdict(control, armed);
  assert.strictEqual(v.guardrails.vpPass, false);
  assert.strictEqual(v.go, false);
  armed[0].vpDeaths -= 11;
  armed.forEach(r => { r.starv = 2; });
  v = AN.verdict(control, armed);
  assert.strictEqual(v.guardrails.starvPass, false);
  assert.strictEqual(v.guardrails.starvPerSeedPass, false);
});
ok('analyzer pilot gate: wins collapse blocks extension', () => {
  const control = AN.SEEDS.slice(0, 8).map(s => row(s));
  const armed = AN.SEEDS.slice(0, 8).map((s, i) =>
    armedRow(s, i % 2 ? 'beloved' : 'feared', 100));
  armed.forEach((r, i) => { if (i < 3) r.won = false; });
  assert.strictEqual(AN.pilotGate(control, armed).extend, false);
});
ok('driver refuses overwrite of existing perseed file', () => {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-doortie-a');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'doortie-control-s156101.json');
  const existed = fs.existsSync(f);
  if (!existed) fs.writeFileSync(f, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'doortie-driver-20261205.js')],
      { env: Object.assign({}, process.env, { LEG: 'control', SEEDS: '156101', DAYS: '120' }),
        encoding: 'utf8', timeout: 30000 });
    assert.strictEqual(r.status, 3);
    assert.ok(/refusing overwrite/.test(r.stderr + r.stdout));
  } finally { if (!existed) fs.unlinkSync(f); }
});

console.log('test-sim-doortie-a: ' + pass + '/' + pass + ' pass');
