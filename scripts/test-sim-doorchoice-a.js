// test-sim-doorchoice-a.js — proof for door choice by printed
// earned standing (arm sim-doorchoice-a). Flags both legs, off
// zero-read/byte-identical, armed picks by standing (two builds
// -> two doors, tie presented-order, parse-fail fallback),
// conscript/trial/seat intact, downgrade, counters, analyzer
// pilot/verdict bars per clause, overwrite refusal.
// BEFORE+AFTER corpus.
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { spawnSync } = require('child_process');
const AN = require(path.join(__dirname, 'doorchoice-analyze-20261205'));
const DRV = require(path.join(__dirname, 'doorchoice-driver-20261205'));
const POL = require(path.join(__dirname, 'policies', 'competent'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }

ok('flags control: substrate pinned, SITVERB/WAITFULL/CORPSEGEAR/FLEESTAY/DOORCHOICE unset', () => {
  DRV.setFlags('control');
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(POL.sitVerbOn(), true);
  assert.strictEqual(process.env.WAITFULL, undefined);
  assert.strictEqual(process.env.CORPSEGEAR, undefined);
  assert.strictEqual(process.env.FLEESTAY, undefined);
  assert.strictEqual(process.env.DOORCHOICE, undefined);
  assert.strictEqual(process.env.COURT_ANSWER, '1');
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  assert.strictEqual(process.env.COUNTER_ANSWER, '1');
  assert.strictEqual(process.env.COMPETENT_TALK, '1');
  assert.strictEqual(process.env.PARTYSTART, '1');
  assert.strictEqual(process.env.TIERSTRIKE, '1');
  assert.strictEqual(process.env.RAISER_SEAT, undefined);
  assert.strictEqual(process.env.ANSWERMAIL_DRIVE, undefined);
});
ok('flags armed: DOORCHOICE=1, substrate identical', () => {
  DRV.setFlags('armed');
  assert.strictEqual(process.env.DOORCHOICE, '1');
  assert.strictEqual(process.env.SITVERB, undefined);
  assert.strictEqual(process.env.COURT_SHAPE, 'host');
  delete process.env.DOORCHOICE;
});
ok('seeds are prereg band 153101-153116', () => {
  assert.deepStrictEqual(AN.SEEDS, [153101,153102,153103,153104,153105,153106,153107,153108,
    153109,153110,153111,153112,153113,153114,153115,153116]);
});
ok('doorChoiceOn: only =1 arms', () => {
  delete process.env.DOORCHOICE; assert.strictEqual(POL.doorChoiceOn(), false);
  process.env.DOORCHOICE = '0'; assert.strictEqual(POL.doorChoiceOn(), false);
  process.env.DOORCHOICE = 'yes'; assert.strictEqual(POL.doorChoiceOn(), false);
  process.env.DOORCHOICE = '1'; assert.strictEqual(POL.doorChoiceOn(), true);
  delete process.env.DOORCHOICE;
});

// Prompt in the exact tableOfferPaths shape.
function pathsPrompt(rows) {
  // rows: [name, why, standing|null]
  const lines = rows.map(([name, why, st]) =>
    `<p><b>${st == null ? '◇' : '◈'} ${name}</b> — ${why}` +
    (st == null ? '' : ` <i>(standing: ${st})</i>`) + '</p>').join('');
  return '<p>The ring of pale light.</p><p>Choose your door.</p>' + lines;
}
function doorTc(standings, promptOverride) {
  const names = { feared: 'the Feared', beloved: 'the Beloved', witness: 'the Witness',
    assimilated: 'the Assimilated', defiant: 'the Defiant', relay: 'the Relay',
    indispensable: 'the Indispensable' };
  const ids = Object.keys(standings);
  return {
    frame: 'the Table',
    prompt: promptOverride != null ? promptOverride :
      pathsPrompt(ids.map(id => [names[id], 'why ' + id, standings[id]])),
    options: ids.map(id => ({ id: 'path:' + id, label: 'Walk the path of ' + names[id] })),
  };
}
const G = { villagerId: 'me' };

ok('off: prompt never read, ctx untouched, first option (feared)', () => {
  delete process.env.DOORCHOICE;
  let promptReads = 0;
  const tc = doorTc({ feared: 40, beloved: 95, witness: 90 });
  const realPrompt = tc.prompt;
  Object.defineProperty(tc, 'prompt', { get() { promptReads++; return realPrompt; } });
  const ctx = {};
  const pick = POL.sitVerbPickOption(tc, G, ctx);
  assert.strictEqual(pick.id, 'path:feared');
  assert.strictEqual(promptReads, 0);
  assert.deepStrictEqual(ctx, {});
});
ok('off =0/other: byte-identical first-option on every fixture shape', () => {
  for (const v of ['0', 'yes', '']) {
    process.env.DOORCHOICE = v;
    const ctx = {};
    assert.strictEqual(POL.sitVerbPickOption(
      doorTc({ feared: 10, relay: 99 }), G, ctx).id, 'path:feared');
    assert.deepStrictEqual(ctx, {});
  }
  delete process.env.DOORCHOICE;
});
ok('armed build A (beloved strongest) -> beloved, counters recorded', () => {
  process.env.DOORCHOICE = '1';
  const ctx = {};
  const pick = POL.sitVerbPickOption(
    doorTc({ feared: 62, beloved: 88, witness: 57, assimilated: 45, defiant: 40, relay: 70 }), G, ctx);
  assert.strictEqual(pick.id, 'path:beloved');
  assert.strictEqual(ctx.doorchoiceOffers, 1);
  assert.strictEqual(ctx.doorchoicePicks, 1);
  assert.strictEqual(ctx.doorchoicePath, 'beloved');
  assert.strictEqual(ctx.doorchoiceStanding, 88);
  assert.strictEqual(ctx.doorchoiceOffered, 'feared,beloved,witness,assimilated,defiant,relay');
  assert.deepStrictEqual(JSON.parse(ctx.doorchoiceStandings),
    { feared: 62, beloved: 88, witness: 57, assimilated: 45, defiant: 40, relay: 70 });
  assert.strictEqual(ctx.doorchoiceParsedAll, 1);
  assert.strictEqual(ctx.doorchoiceParseFail, undefined);
});
ok('armed build B (witness strongest) -> witness; build C (feared strongest) -> feared', () => {
  const ctxB = {};
  assert.strictEqual(POL.sitVerbPickOption(
    doorTc({ feared: 55, beloved: 60, witness: 91, assimilated: 45 }), G, ctxB).id, 'path:witness');
  assert.strictEqual(ctxB.doorchoicePath, 'witness');
  const ctxC = {};
  assert.strictEqual(POL.sitVerbPickOption(
    doorTc({ feared: 97, beloved: 60, witness: 57 }), G, ctxC).id, 'path:feared');
  assert.strictEqual(ctxC.doorchoiceStanding, 97);
});
ok('armed tie at cap -> presented order (feared first, stated)', () => {
  const ctx = {};
  assert.strictEqual(POL.sitVerbPickOption(
    doorTc({ feared: 100, beloved: 100, relay: 100 }), G, ctx).id, 'path:feared');
  const ctx2 = {};
  assert.strictEqual(POL.sitVerbPickOption(
    doorTc({ beloved: 100, witness: 100 }), G, ctx2).id, 'path:beloved');
});
ok('armed parse-fail (no standings printed) -> first option + counter, no pick', () => {
  const ctx = {};
  const tc = doorTc({ feared: null, beloved: null });
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:feared');
  assert.strictEqual(ctx.doorchoiceParseFail, 1);
  assert.strictEqual(ctx.doorchoicePicks, undefined);
  assert.strictEqual(ctx.doorchoiceOffers, 1);
});
ok('armed partial parse: picks max among parsed, parsedAll not counted', () => {
  const ctx = {};
  const tc = doorTc({ feared: 50, beloved: null, witness: 80 });
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:witness');
  assert.strictEqual(ctx.doorchoiceParsedAll, undefined);
  assert.deepStrictEqual(JSON.parse(ctx.doorchoiceStandings), { feared: 50, witness: 80 });
});
ok('armed never picks a door not offered (unearned line ignored)', () => {
  const ctx = {};
  const tc = doorTc({ feared: 50, beloved: 60 });
  tc.prompt += '<p><b>◇ the Witness</b> — You didn\'t keep the list.</p>';
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'path:beloved');
});
ok('standings parser: paths + downgrade formats, unearned skipped', () => {
  const p = pathsPrompt([['the Feared', 'footage', 62], ['the Witness', 'no list', null],
    ['the Relay', 'stage-3 (sysbond 4)', 80]]);
  assert.deepStrictEqual(POL.doorChoiceStandings(p), { feared: 62, relay: 80 });
  const d = '<p>The ring dims.</p><p><b>◇ the Beloved</b> — weakened terms (standing 43)</p>' +
    '<p><b>◇ the Defiant</b> — weakened terms (standing 15)</p>';
  assert.deepStrictEqual(POL.doorChoiceStandings(d), { beloved: 43, defiant: 15 });
  assert.deepStrictEqual(POL.doorChoiceStandings(null), {});
  assert.deepStrictEqual(POL.doorChoiceStandings(''), {});
});
ok('armed downgrade offer picks highest weakened standing', () => {
  const ctx = {};
  const tc = { frame: 'the Table',
    prompt: '<p><b>◇ the Assimilated</b> — weakened terms (standing 20)</p>' +
      '<p><b>◇ the Defiant</b> — weakened terms (standing 55)</p>',
    options: [{ id: 'downgrade:assimilated', label: 'x' }, { id: 'downgrade:defiant', label: 'y' }] };
  assert.strictEqual(POL.sitVerbPickOption(tc, G, ctx).id, 'downgrade:defiant');
  assert.strictEqual(ctx.doorchoiceDowngradeOffers, 1);
  assert.strictEqual(ctx.doorchoiceDowngradePicks, 1);
  assert.strictEqual(ctx.doorchoiceDowngradePath, 'defiant');
  assert.strictEqual(ctx.doorchoiceDowngradeStanding, 55);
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
  delete process.env.DOORCHOICE;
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
    deaths: 70, vpDeaths: 5, starv: 0, causes: {}, errors: 0 }, mut || {});
}
function armedRow(seed, doorPath, standing, maxStanding) {
  return row(seed, { path: doorPath, doorOffers: 1, doorPicks: 1, doorPath,
    doorStanding: standing, doorMaxStanding: maxStanding != null ? maxStanding : standing,
    doorOffered: ['feared', 'beloved', 'witness'],
    doorStandings: { feared: 60, beloved: 70, witness: 80 }, doorParsedAll: 1 });
}
ok('analyzer GO fixture: 3+ doors, feared <=60%, sat/wins held', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','feared','relay','beloved','witness','feared','defiant',
    'beloved','feared','witness','relay','feared','beloved','witness','feared'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i], 80));
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.gate, true);
  assert.strictEqual(v.mechanism, true);
  assert.strictEqual(v.primary.distinct, 5);
  assert.strictEqual(v.primary.feared, 5);
  assert.strictEqual(v.primary.pass, true);
  assert.strictEqual(v.secondary.pass, true);
  assert.strictEqual(v.guardrails.pass, true);
  assert.strictEqual(v.go, true);
  assert.strictEqual(AN.pilotGate(control.slice(0, 8), armed.slice(0, 8)).extend, true);
});
ok('analyzer NO-GO: all feared (game pricing) fails distinct+feared', () => {
  const control = AN.SEEDS.map(s => row(s));
  const armed = AN.SEEDS.map(s => armedRow(s, 'feared', 97));
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.primary.distinct, 1);
  assert.strictEqual(v.primary.fearedShare, 1);
  assert.strictEqual(v.primary.pass, false);
  assert.strictEqual(v.go, false);
  assert.strictEqual(AN.pilotGate(control.slice(0, 8), armed.slice(0, 8)).extend, false);
});
ok('analyzer NO-GO: variety but wins collapse', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','relay','defiant'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i % 4], 80));
  armed.forEach((r, i) => { if (i < 5) r.won = false; });
  const v = AN.verdict(control, armed);
  assert.strictEqual(v.primary.winsPass, false);
  assert.strictEqual(v.go, false);
});
ok('analyzer guardrails: vp +11 pooled breaches, starv per-seed', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','relay','defiant'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i % 4], 80));
  armed[0].vpDeaths += 11;
  let v = AN.verdict(control, armed);
  assert.strictEqual(v.guardrails.vpPass, false);
  assert.strictEqual(v.go, false);
  armed[0].vpDeaths -= 11;
  armed.forEach(r => { r.starv = 2; });
  v = AN.verdict(control, armed);
  assert.strictEqual(v.guardrails.starvPass, false);
  assert.strictEqual(v.guardrails.starvPerSeedPass, false);
});
ok('analyzer mechanism/secondary: parse rate + honesty', () => {
  const control = AN.SEEDS.map(s => row(s));
  const doors = ['beloved','witness','relay','defiant'];
  const armed = AN.SEEDS.map((s, i) => armedRow(s, doors[i % 4], 80));
  armed.forEach(r => { r.doorParsedAll = 0; });
  let v = AN.verdict(control, armed);
  assert.strictEqual(v.mechanism, false);
  armed.forEach(r => { r.doorParsedAll = 1; r.doorStanding = 50; }); // below max 80
  v = AN.verdict(control, armed);
  assert.strictEqual(v.secondary.pass, false);
  assert.strictEqual(v.go, false);
});
ok('driver refuses overwrite of existing perseed file', () => {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-doorchoice-a');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'doorchoice-control-s153101.json');
  const existed = fs.existsSync(f);
  if (!existed) fs.writeFileSync(f, '{}\n');
  try {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'doorchoice-driver-20261205.js')],
      { env: Object.assign({}, process.env, { LEG: 'control', SEEDS: '153101', DAYS: '120' }),
        encoding: 'utf8', timeout: 30000 });
    assert.strictEqual(r.status, 3);
    assert.ok(/refusing overwrite/.test(r.stderr + r.stdout));
  } finally { if (!existed) fs.unlinkSync(f); }
});

console.log('test-sim-doorchoice-a: ' + pass + '/' + pass + ' pass');
