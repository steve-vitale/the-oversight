// test-sim-doorperson-a.js — proof for door tie-break by
// scholar temperament (arm sim-doorperson-a). Flags both legs,
// DOORPERSON off/=0 byte-identical to prior behavior
// (doorchoice + doortie paths, identity never read),
// DOORCHOICE off prompt-never-read regardless of DOORPERSON,
// tied-pool-only pick, strictly-highest never overridden,
// affinity fixtures per door family (7 doors), missing/
// unknown temperament fallback, both-on precedence,
// conscript/trial/seat intact, counters, analyzer pilot/
// verdict bars per clause. BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const assert = require('assert');
const AN = require(path.join(__dirname, 'doorperson-analyze-20261205'));
const DRV = require(path.join(__dirname, 'doorperson-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: DOORCHOICE=1 DOORTIE=1, DOORPERSON unset, substrate', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.DOORCHOICE, '1');
  assert.strictEqual(process.env.DOORTIE, '1');
  assert.strictEqual(POL.doorTieOn(), true);
  assert.strictEqual(process.env.DOORPERSON, undefined);
  assert.strictEqual(POL.doorPersonOn(), false);
  for (const k of ['SITVERB','CORPSEGEAR','GRANTVOICE','BROADCASTGRANT','PRIZEORDER',
    'WAITFULL','CAPFIRST','RETEND','RETEND2','FLEESTAY','RAISER_SEAT','ANSWERMAIL_DRIVE'])
    assert.strictEqual(process.env[k], undefined, k);
  assert.strictEqual(POL.sitVerbOn(), true);
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
});
ok('flags armed: DOORCHOICE=1 DOORPERSON=1 DOORTIE unset, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.DOORCHOICE, '1');
  assert.strictEqual(process.env.DOORPERSON, '1');
  assert.strictEqual(POL.doorPersonOn(), true);
  assert.strictEqual(process.env.DOORTIE, undefined);
  assert.strictEqual(POL.doorTieOn(), false);
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  delete process.env.DOORCHOICE; delete process.env.DOORPERSON;
});
ok('seeds are prereg band 159101-159116', () => {
  assert.deepStrictEqual(AN.SEEDS, [159101,159102,159103,159104,159105,159106,159107,159108,
    159109,159110,159111,159112,159113,159114,159115,159116]);
});
ok('doorPersonOn: only =1 arms', () => {
  delete process.env.DOORPERSON; assert.strictEqual(POL.doorPersonOn(), false);
  process.env.DOORPERSON = '0'; assert.strictEqual(POL.doorPersonOn(), false);
  process.env.DOORPERSON = 'yes'; assert.strictEqual(POL.doorPersonOn(), false);
  process.env.DOORPERSON = '1'; assert.strictEqual(POL.doorPersonOn(), true);
  delete process.env.DOORPERSON;
});
ok('affinity table: 16 temperaments, each a full 7-door ranking', () => {
  const doors = ['feared','indispensable','beloved','witness','assimilated','defiant','relay'];
  assert.strictEqual(Object.keys(POL.DOORPERSON_RANK).length, 16);
  for (const [t, rank] of Object.entries(POL.DOORPERSON_RANK)) {
    assert.strictEqual(rank.length, 7, t);
    assert.deepStrictEqual(rank.slice().sort(), doors.slice().sort(), t);
  }
});

// Prompt in the exact tableOfferPaths shape.
const NAMES = { feared: 'the Feared', indispensable: 'the Indispensable',
  beloved: 'the Beloved', witness: 'the Witness', assimilated: 'the Assimilated',
  defiant: 'the Defiant', relay: 'the Relay' };
function doorTc(rows, kind) {
  kind = kind || 'path';
  const lines = rows.map(([id, st]) =>
    `<p><b>${st == null ? '◇' : '◈'} ${NAMES[id]}</b> — why line here.` +
    (st == null ? '' : ` <i>(standing: ${st})</i>`) + '</p>').join('');
  return { frame: 'the Table',
    prompt: '<p>The ring waits. Seven doors.</p>' + lines,
    options: rows.filter(r => r[1] != null)
      .map(([id]) => ({ id: kind + ':' + id, label: 'Walk the path of ' + NAMES[id] })) };
}
function scholar(temperament, extra) {
  return { villagerId: 'me', getPerson: id => id === 'me' ? Object.assign({
    name: 'Test Scholar', formerOccupation: 'nurse',
    personality: { temperament, sharing: 'generous', curiosity: 'curious' } }, extra || {}) : null };
}
const TIED = () => doorTc([['feared',100],['beloved',100],['witness',75],
  ['assimilated',60],['defiant',46],['relay',50]]);
const TIED3 = () => doorTc([['feared',100],['beloved',100],['witness',100],
  ['assimilated',60],['defiant',46],['relay',50]]);

ok('DOORCHOICE off + DOORPERSON=1: prompt never read, identity never read, ctx untouched', () => {
  delete process.env.DOORCHOICE; process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  let promptReads = 0, personReads = 0;
  const tc = TIED(); const realPrompt = tc.prompt;
  Object.defineProperty(tc, 'prompt', { get() { promptReads++; return realPrompt; } });
  const G = { villagerId: 'me', getPerson: () => { personReads++; return null; } };
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(promptReads, 0);
  assert.strictEqual(personReads, 0);
  assert.deepStrictEqual(ctx, {});
});
ok('DOORPERSON off/=0 + DOORCHOICE=1: byte-identical doorchoice, identity never read, no doorperson ctx', () => {
  process.env.DOORCHOICE = '1'; delete process.env.DOORTIE;
  for (const val of [undefined, '0']) {
    if (val === undefined) delete process.env.DOORPERSON; else process.env.DOORPERSON = val;
    let personReads = 0;
    const G = { villagerId: 'me', getPerson: () => { personReads++; return null; } };
    const ctx = {};
    assert.strictEqual(POL.sitVerbPickOption(TIED(), G, ctx).id, 'path:feared');
    assert.strictEqual(ctx.doorchoicePath, 'feared');
    assert.strictEqual(personReads, 0);
    assert.strictEqual(Object.keys(ctx).filter(k => k.indexOf('doorperson') === 0).length, 0);
  }
});
ok('DOORPERSON off + DOORTIE=1: doortie path unchanged (why-count beloved), no doorperson ctx', () => {
  process.env.DOORCHOICE = '1'; process.env.DOORTIE = '1'; delete process.env.DOORPERSON;
  const tc = doorTc([['feared',100],['beloved',100]]);
  tc.prompt = '<p><b>◈ the Feared</b> — 46 distinct monsters. <i>(standing: 100)</i></p>' +
    '<p><b>◈ the Beloved</b> — Viewership 77, fan favor 27. <i>(standing: 100)</i></p>';
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('bold'), ctx).id, 'path:beloved');
  assert.strictEqual(ctx.doortieChosen, 'beloved');
  assert.strictEqual(Object.keys(ctx).filter(k => k.indexOf('doorperson') === 0).length, 0);
  delete process.env.DOORTIE;
});
ok('armed gentle scholar: tied feared/beloved -> beloved, counters', () => {
  process.env.DOORCHOICE = '1'; process.env.DOORPERSON = '1'; delete process.env.DOORTIE;
  const ctx = {};
  const pick = POL.sitVerbPickOption(TIED(), scholar('gentle'), ctx);
  assert.strictEqual(pick.id, 'path:beloved');
  assert.strictEqual(ctx.doorchoicePath, 'beloved');
  assert.strictEqual(ctx.doorchoiceStanding, 100);
  assert.strictEqual(ctx.doorpersonEvaluated, 1);
  assert.strictEqual(ctx.doorpersonTiedPool, 2);
  assert.strictEqual(ctx.doorpersonTiedSet, 'feared,beloved');
  assert.strictEqual(ctx.doorpersonTemperament, 'gentle');
  assert.strictEqual(ctx.doorpersonSharing, 'generous');
  assert.strictEqual(ctx.doorpersonCuriosity, 'curious');
  assert.strictEqual(ctx.doorpersonOccupation, 'nurse');
  assert.strictEqual(ctx.doorpersonChosen, 'beloved');
  assert.strictEqual(ctx.doorpersonRank, 0);
  assert.strictEqual(ctx.doorpersonChanged, 1);
  assert.strictEqual(ctx.doorpersonFallback, undefined);
});
ok('armed bold scholar: same tie, different person -> feared', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(TIED(), scholar('bold'), ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonChosen, 'feared');
  assert.strictEqual(ctx.doorpersonChanged, 0);
});
ok('armed affinity fixtures: each of 7 doors wins a tied pool for its temperament', () => {
  const cases = [
    ['bold', 'feared'], ['steady', 'indispensable'], ['warm', 'beloved'],
    ['dry', 'witness'], ['anxious', 'assimilated'], ['prickly', 'defiant'],
    ['withdrawn', 'relay'],
  ];
  for (const [temp, door] of cases) {
    const rows = ['feared','indispensable','beloved','witness','assimilated','defiant','relay']
      .map(id => [id, 100]);
    const ctx = {};
    const pick = POL.sitVerbPickOption(doorTc(rows), scholar(temp), ctx);
    assert.strictEqual(pick.id, 'path:' + door, temp);
    assert.strictEqual(ctx.doorpersonTiedPool, 7, temp);
    assert.strictEqual(ctx.doorpersonRank, 0, temp);
  }
});
ok('armed three-way tie: witness-leaning scholar walks witness', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(TIED3(), scholar('sardonic'), ctx).id, 'path:witness');
  assert.strictEqual(ctx.doorpersonTiedSet, 'feared,beloved,witness');
});
ok('armed strictly-highest never overridden by temperament', () => {
  const ctx = {};
  const tc = doorTc([['feared',100],['beloved',99],['witness',98]]);
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('gentle'), ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonTiedPool, 1);
  assert.strictEqual(ctx.doorpersonChanged, 0);
  const ctx2 = {};
  const tc2 = doorTc([['feared',99],['beloved',100]]);
  assert.strictEqual(POL.sitVerbPickOption(tc2, scholar('bold'), ctx2).id, 'path:beloved');
  assert.strictEqual(ctx2.doorpersonTiedPool, 1);
});
ok('armed missing person -> presented order in tied pool + fallback counted', () => {
  const ctx = {};
  const G = { villagerId: 'me', getPerson: () => null };
  assert.strictEqual(POL.sitVerbPickOption(TIED(), G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonFallback, 1);
  assert.strictEqual(ctx.doorpersonTemperament, 'missing');
  assert.strictEqual(ctx.doorpersonRank, -1);
});
ok('armed unknown temperament -> presented order + fallback, raw recorded', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(TIED(), scholar('sparkly'), ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonFallback, 1);
  assert.strictEqual(ctx.doorpersonTemperament, 'sparkly');
});
ok('armed getPerson throws -> fallback, no crash', () => {
  const ctx = {};
  const G = { villagerId: 'me', getPerson: () => { throw new Error('boom'); } };
  assert.strictEqual(POL.sitVerbPickOption(TIED(), G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonFallback, 1);
});
ok('both-on precedence: DOORPERSON over DOORTIE (bold scholar, beloved why-count)', () => {
  process.env.DOORCHOICE = '1'; process.env.DOORPERSON = '1'; process.env.DOORTIE = '1';
  const tc = doorTc([['feared',100],['beloved',100]]);
  tc.prompt = '<p><b>◈ the Feared</b> — 46 distinct monsters. <i>(standing: 100)</i></p>' +
    '<p><b>◈ the Beloved</b> — Viewership 77, fan favor 27. <i>(standing: 100)</i></p>';
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('bold'), ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorpersonChosen, 'feared');
  assert.strictEqual(ctx.doortieEvaluated, undefined);
  delete process.env.DOORTIE;
});
ok('armed parse-fail -> first option + counter, no doorperson pick', () => {
  const ctx = {};
  const tc = doorTc([['feared',null],['beloved',null]]);
  tc.options = [{ id: 'path:feared' }, { id: 'path:beloved' }];
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('gentle'), ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorchoiceParseFail, 1);
  assert.strictEqual(ctx.doorpersonEvaluated, undefined);
});
ok('armed partial parse: unparsed door never in tied pool', () => {
  const ctx = {};
  const tc = doorTc([['feared',100],['beloved',null],['witness',100]]);
  tc.options = [{ id: 'path:feared' }, { id: 'path:beloved' }, { id: 'path:witness' }];
  // beloved unparsed/excluded; gentle ranks witness above feared.
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('gentle'), ctx).id, 'path:witness');
  assert.strictEqual(ctx.doorpersonTiedSet, 'feared,witness');
  assert.strictEqual(ctx.doorchoiceParsedAll, undefined);
});
ok('armed downgrade offer: temperament picks inside tied pool, downgrade counters', () => {
  const ctx = {};
  const tc = doorTc([['assimilated',60],['defiant',60]], 'downgrade');
  assert.strictEqual(POL.sitVerbPickOption(tc, scholar('prickly'), ctx).id, 'downgrade:defiant');
  assert.strictEqual(ctx.doorpersonDowngradeEvaluated, 1);
  assert.strictEqual(ctx.doorpersonDowngradeTiedPool, 2);
  assert.strictEqual(ctx.doorpersonDowngradeChosen, 'defiant');
  assert.strictEqual(ctx.doorpersonDowngradeTemperament, 'prickly');
  assert.strictEqual(ctx.doorchoiceDowngradePath, 'defiant');
});
ok('conscript/seat/trial carve-outs intact armed', () => {
  const G = scholar('gentle');
  let tc = { frame: 'x', prompt: '', options: [{ id: 'conscript:yes' }, { id: 'conscript:no' }] };
  assert.strictEqual(POL.sitVerbPickOption(tc, G, {}).id, 'conscript:no');
  tc = { frame: 'x', prompt: '', options: [{ id: 'seat:other' }, { id: 'seat:me' }] };
  assert.strictEqual(POL.sitVerbPickOption(tc, G, {}).id, 'seat:me');
  tc = { frame: 'x', prompt: '', options: [{ id: 'beat:trial' }, { id: 'path:feared' }] };
  assert.strictEqual(POL.sitVerbPickOption(tc, G, {}).id, 'path:feared');
});

// Analyzer fixtures: rows via classifySeed-shaped objects fed
// directly to pilotGate/verdict through summarize-compatible rows.
function row(seed, pathDoor, opts) {
  opts = opts || {};
  return { seed, leg: opts.leg || 'armed', days: 95, gameDays: 95, waitDawns: 0,
    waited: false, endReason: 'won', won: opts.won !== false,
    villageLost: !!opts.lost, maxWave: 5, nationalEver: true, nationalDays: 10,
    regionalEver: true, endRank: 'national',
    seatDays: { none: 0, lesser: 5, full: 0 }, lesserEver: true, fullEver: false,
    waitingEver: true, announcedEver: true, satEver: opts.sat !== false,
    previewReadyDays: 3, firstReadyDay: 90, takeSeatCalls: 1, deliverCalls: 0,
    chooseCalls: 5, path: pathDoor, sitDay: 92, seatKind: 'lesser',
    deliveredKind: null, deedOkDays: 0, firstDeedOkDay: null,
    capDelivered: false, deedOkPayableAtSit: false, deliveredBeforeSit: false,
    doorOffers: 1, doorPicks: 1, doorPath: pathDoor, doorStanding: 100,
    doorOffered: ['feared','beloved','witness'], doorStandings: { feared: 100, beloved: 100, witness: 100 },
    doorMaxStanding: 100, doorParsedAll: 1, doorParseFail: 0,
    doorDowngradeOffers: 0, doorDowngradePicks: 0, doorDowngradePath: null,
    tieEvaluated: 0, tieTiedPool: null, tieTiedSet: [], tieSignals: null,
    tieChosen: null, tieSignal: null, tieChanged: 0,
    tieDowngradeEvaluated: 0, tieDowngradeTiedPool: null, tieDowngradeChosen: null,
    personEvaluated: 1, personTiedPool: 3,
    personTiedSet: ['feared','beloved','witness'],
    personTemperament: opts.temp || 'warm', personSharing: 'fair',
    personCuriosity: 'curious', personOccupation: 'nurse', personName: 'T',
    personChosen: pathDoor, personRank: 0, personChanged: pathDoor === 'feared' ? 0 : 1,
    personFallback: opts.fallback || 0,
    personDowngradeEvaluated: 0, personDowngradeTiedPool: null,
    personDowngradeChosen: null,
    livingEnd: 10, pantryEnd: 1000, deaths: 80, vpDeaths: opts.vp != null ? opts.vp : 4,
    starv: opts.starv || 0, causes: {}, errors: opts.errors || 0 };
}
function band(doors, opts) {
  return doors.map((d, i) => row(159101 + i, d, opts));
}
ok('analyzer pilot gate: distinct>=2 + max<=6 extends; swapped-degenerate does not', () => {
  const control = band(Array(8).fill('beloved'), { leg: 'control' });
  const varied = band(['feared','beloved','witness','feared','beloved','feared','beloved','witness']);
  assert.strictEqual(AN.pilotGate(control, varied).extend, true);
  const swapped = band(Array(8).fill('beloved'));
  const pg = AN.pilotGate(control, swapped);
  assert.strictEqual(pg.armedDistinct, 1);
  assert.strictEqual(pg.extend, false);
  const skewed = band(['beloved','beloved','beloved','beloved','beloved','beloved','beloved','feared']);
  assert.strictEqual(AN.pilotGate(control, skewed).extend, false); // max 7 > 6
});
ok('analyzer verdict GO: distinct 3, max share <=60%, mechanism+guardrails pass', () => {
  const control = band(Array(16).fill('beloved'), { leg: 'control' });
  const armed = band(['feared','beloved','witness','feared','beloved','feared','beloved','witness',
    'feared','beloved','feared','beloved','witness','feared','beloved','feared']);
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.gate, true);
  assert.strictEqual(v.mechanism, true);
  assert.strictEqual(v.primary.distinct, 3);
  assert.strictEqual(v.primary.maxSharePass, true);
  assert.strictEqual(v.secondary.pass, true);
  assert.strictEqual(v.guardrails.pass, true);
  assert.strictEqual(v.go, true);
});
ok('analyzer verdict NO-GO clauses: distinct 2 / max share / fallback / guardrail', () => {
  const control = band(Array(16).fill('beloved'), { leg: 'control' });
  const two = band(['feared','beloved'].concat(Array(14).fill('beloved')));
  let v = AN.verdict(control, two);
  assert.strictEqual(v.primary.distinctPass, false);
  assert.strictEqual(v.primary.maxSharePass, false);
  assert.strictEqual(v.go, false);
  const fb = band(['feared','beloved','witness'].concat(Array(13).fill('feared')));
  fb[0].personFallback = 1;
  v = AN.verdict(control, fb);
  assert.strictEqual(v.mechanism, false);
  assert.strictEqual(v.go, false);
  const starv = band(['feared','beloved','witness','feared','beloved','feared','beloved','witness',
    'feared','beloved','feared','beloved','witness','feared','beloved','feared']);
  starv.forEach(r => { r.starv = 1; });
  v = AN.verdict(control, starv);
  assert.strictEqual(v.guardrails.pass, false);
  assert.strictEqual(v.go, false);
});
ok('analyzer classifySeed: doorperson ctx fields recorded', () => {
  const j = { seed: 159101, leg: 'armed', daily: [], calls: {}, deaths: [],
    instrumentErrors: [], days: 95, gameDays: 95, endReason: 'won', won: true,
    villageLost: false, maxWave: 5, tableDone: true,
    ctx: { doorchoiceOffers: 1, doorchoicePicks: 1, doorchoicePath: 'witness',
      doorchoiceStanding: 100, doorchoiceOffered: 'feared,beloved,witness',
      doorchoiceStandings: '{"feared":100,"beloved":100,"witness":100}',
      doorchoiceParsedAll: 1, sitverbPath: 'witness', sitverbSeatKind: 'lesser',
      sitverbSeatDay: 92, doorpersonEvaluated: 1, doorpersonTiedPool: 3,
      doorpersonTiedSet: 'feared,beloved,witness', doorpersonTemperament: 'dry',
      doorpersonSharing: 'secretive', doorpersonCuriosity: 'skeptical',
      doorpersonOccupation: 'archivist', doorpersonName: 'Wren',
      doorpersonChosen: 'witness', doorpersonRank: 0, doorpersonChanged: 1 } };
  const r = AN.classifySeed(j);
  assert.strictEqual(r.personTemperament, 'dry');
  assert.strictEqual(r.personChosen, 'witness');
  assert.deepStrictEqual(r.personTiedSet, ['feared','beloved','witness']);
  assert.strictEqual(r.doorMaxStanding, 100);
});

delete process.env.DOORCHOICE; delete process.env.DOORPERSON; delete process.env.DOORTIE;
console.log('test-sim-doorperson-a: ' + pass + '/' + pass + ' pass');
