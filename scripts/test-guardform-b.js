// test-guardform-b.js — proof for sim-guardform-b
// (prereg evidence/2026-12-12/sim-guardform-b-prereg.md).
// Browser-default guard-form audit: enumerate EVERY
// process.env gate site in src/js/*.js from source (future
// gates are caught: an unclassified gate fails this proof),
// classify each gate (a) intended default-ON for players /
// (b) opt-in lever / (c) kill-switch / (d) layered-param-
// retired, evaluate each (a) gate's shipped expression form
// browser-sim (process undefined, Function-shadowed, the
// defaulteq technique) + node unset/=0/=1, assert no (a)
// gate is browser-OFF. Broken control: the pre-fix ROLETRIM
// expression (6741bfe70^) must evaluate browser-OFF here.
// Run: node scripts/test-guardform-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

// (a) intended default-ON for players. Evidence per gate is
// in evidence/2026-12-12/sim-guardform-b.md table; forms are
// house `!(... === '0')`, off-flag `... === '0'` (feature on
// when flag false), or PLENTYDEPRI/DEPOSITGATE typeof-guarded
// `!== '0'`. All must read ON with process undefined.
const A = ['ACCEPTVOICE','BEAM_FATIGUE','BONDVOICE2','BROADCASTGRANT',
'CAPVOICE','CHARTERVOICE','CISTERNCHECK_GATE','CORPSEGEAR','COURTVOICE',
'DEFERVOICE','DEPARTBEAT','DOORBEAT','DOORFINAL','DOORREACT','DOORVOICE',
'EXPOSURE','FOCUSGROUP_CLOSE','FOODVOICE2_GATE','FUNERALMEND','GEARVOICE',
'GRANTVOICE','MERGEREVAL','NOTHINGEDIBLE_VOICEGATE','PARTYSTART',
'PHANTOMFOOD_FIX','PITKNOWLEDGE','PRIZEORDER','RACKSVOICE_GATE',
'RACKSVOICE_REMINDER','RAISEVOICE','RETARGET_GATE','ROLETRIM',
'SHOWENDVOICE','SUMMONSVOICE','TIERSTRIKE','TRADE_POOL_GROWTH',
'TRUSTVOICE','VETVOICE','WHIFFGUARD','PLENTYDEPRI','DEPOSITGATE'];
// (b) intended opt-in (default OFF everywhere; === '1' /
// FRAGILESWEEP+RANGERSTAMP classified (b) by Loop B
// coordinator 2026-12-12 after Loop A landed both opt-in
// (596fc47e8/bc0c799b6) — proof caught them unclassified.
// WINDOWRESTRAINT classified (b) by sim-windowrestraint-a
// (opt-in layered on FRAGILESWEEP, === '1'); same run
// classified HOLDERBYPASS (b) — landed opt-in === '1'
// after the audit, proof was red on base without it.
// 'narrow' positive form correct; VETSHAPE ((...) === '1')).
const B = ['ALLYSLOT3','ANSWERMAIL_DRIVE','BOWKNOW','BOWOPEN','CAPDOOR',
'CAPDRAW2','CELLGATE','CHAMPRESTRAINT','COMPWIDE','DEEDPARTY','DMGPIN',
'DOORFLEE2','FIGHTALLY2','FIGHTOPEN','FIRSTCONTACT','FLEEGUARD',
'FLEEREPAIR2','FLEEREPAIR3','FLEESTAY','FOODLEVER_R5','FRAGILESWEEP',
'GEARACCESS',
'GUNRATE','HOLDERBYPASS','HOLDERLAUNCH','HOLDERSUCC','HPGATE','HYPOFLOOR','KILLBUNDLE',
'LAUNCHREPEAT','LEADERHPGATE','LEADERPROJ','LEADSHIELD','LEND',
'MEETSUPPLY','NODEWITNESS','PARTYSIZE4','PINQUAD','PLANRESEED',
'PROFILEGATE4','RANGERSTAMP','REALARMOR','REARM_CELLS','SENSEEXPED',
'SIGNLAUNCH',
'SIGNSCHOLAR','SPEARGATE','SUCCGRACE','SUCCPOLITY','TELEMETRY_FULL',
'TIER4POOL','TRICKOPEN','TRUSTREMIND','VETREENGAGE','VETSEEK','VETSHAPE',
'VETTRICK','W5SEEK','WILDAVOID','WINDOWRESTRAINT'];
// (c) kill-switches: _OFF === '1' / MECHANIC === 'off';
// feature ON in browser because the off-flag reads false.
const C = ['CISTERNCHECK_OFF','FINISHLOG_OFF','MECHANIC','TALETELL_OFF',
'TRICKTAG_OFF','VETKILLTALE_OFF'];
// (d) layered default-ON inside an opt-in parent
// (INITSTAMP under W5SEEK; STAY* inside FLEESTAY=narrow —
// parent flip is a separate enablement call, not a guard
// defect), numeric tuning params (browser gets code
// default), PLANFIX retired no-op guard.
const D = ['INITSTAMP','STAYVOICE','STAYSEVERITY','STAYREPEAT',
'CELLGATE_FLOOR','W5BLOODED_DMG','W5BLOODED_IN','WAVE_EXTRA_CAP',
'PLANFIX'];
const CLASS = {};
for (const g of A) CLASS[g] = 'a';
for (const g of B) CLASS[g] = 'b';
for (const g of C) CLASS[g] = 'c';
for (const g of D) CLASS[g] = 'd';
eq(Object.keys(CLASS).length, A.length + B.length + C.length + D.length,
  'classification lists are disjoint');

// ---- enumerate from source ----
const srcDir = path.join(__dirname, '..', 'src', 'js');
const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.js')).sort();
const sites = []; let commentLines = 0;
const fileLines = {};
for (const f of files) {
  const lines = fs.readFileSync(path.join(srcDir, f), 'utf8').split('\n');
  fileLines[f] = lines;
  lines.forEach((line, i) => {
    if (!line.includes('process.env')) return;
    if (line.trim().startsWith('//')) { commentLines++; return; }
    for (const m of line.matchAll(/process\.env\.([A-Z_0-9]+)\s*(===|!==|!=)?\s*('[^']*')?/g))
      sites.push({ g: m[1], f, l: i + 1, op: m[2] || '', v: m[3] || '', line: line.trim() });
  });
}
const found = [...new Set(sites.map(s => s.g))].sort();
eq(found.length, Object.keys(CLASS).length,
  'gate count match: found ' + found.length + ' vs classified ' + Object.keys(CLASS).length);
for (const g of found) ok(CLASS[g], 'gate classified: ' + g);
for (const g of Object.keys(CLASS)) ok(found.includes(g), 'classified gate still in source: ' + g);
console.log('sites=' + sites.length + ' gates=' + found.length +
  ' commentLines=' + commentLines + ' a=' + A.length + ' b=' + B.length +
  ' c=' + C.length + ' d=' + D.length);

// ---- browser has no process, no shim; all src/js shipped ----
const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
ok(!/window\.process|globalThis\.process/.test(indexHtml), 'index.html defines no process shim');
for (const f of files) ok(indexHtml.includes(f), 'shipped to browser: ' + f);

// ---- expression evaluation (defaulteq technique) ----
const evalGate = (expr, proc) => new Function('process', 'return (' + expr + ');')(proc);
const house = g => "!(typeof process !== 'undefined' && process.env && process.env." + g + " === '0')";
const offFlag = g => "(typeof process !== 'undefined' && process.env && process.env." + g + " === '0')";
const optIn = g => "(typeof process !== 'undefined' && process.env && process.env." + g + " === '1')";
// broken control: pre-fix ROLETRIM form must read browser-OFF
eq(evalGate("typeof process !== 'undefined' && process.env && process.env.ROLETRIM !== '0'", undefined),
  false, 'BROKEN CONTROL: pre-fix ROLETRIM positive !==0 form is browser-OFF (audit catches it)');
eq(evalGate(house('ROLETRIM'), undefined), true, 'fixed ROLETRIM house form browser-ON');

// ---- per-site form + polarity ----
let aBrowserOn = 0;
for (const s of sites) {
  const cls = CLASS[s.g];
  if (cls === 'a' && (s.g === 'PLENTYDEPRI' || s.g === 'DEPOSITGATE')) {
    // typeof-undefined return-true guard within 3 lines above
    const above = fileLines[s.f].slice(Math.max(0, s.l - 4), s.l - 1).join('\n');
    ok(/typeof process === 'undefined'\) return true/.test(above),
      s.g + ' ' + s.f + ':' + s.l + ' !== form guarded by typeof-undefined return true');
    eq(s.op, '!==', s.g + ' op is !==');
  } else if (cls === 'a') {
    eq(s.op + s.v, "==='0'", s.g + ' ' + s.f + ':' + s.l + ' (a) form is ===0, never positive !==0/===1');
    // polarity: house-negated, off/legacy var, early return,
    // or set-false — anything else needs human review
    ok(/!\(typeof process/.test(s.line) || /off|legacy/i.test(s.line) ||
       /if \(.*=== '0'\) return/.test(s.line) || /= false/.test(s.line) ||
       /return typeof process/.test(s.line),
      s.g + ' ' + s.f + ':' + s.l + ' (a) polarity negated/off/early-return: ' + s.line);
  } else if (cls === 'b') {
    ok(s.op + s.v === "==='1'" || s.op + s.v === "==='narrow'" ||
       (s.g === 'VETSHAPE' && s.op === ''),
      s.g + ' ' + s.f + ':' + s.l + ' (b) opt-in form');
  } else if (cls === 'c') {
    ok(s.op + s.v === "==='1'" || s.op + s.v === "==='off'",
      s.g + ' ' + s.f + ':' + s.l + ' (c) kill-switch form');
  }
  // no positive !== '0' anywhere except the two guarded (a) gates
  if (s.op === '!==' && s.v === "'0'")
    ok(s.g === 'PLENTYDEPRI' || s.g === 'DEPOSITGATE',
      'positive !==0 only PLENTYDEPRI/DEPOSITGATE: ' + s.g + ' ' + s.f + ':' + s.l);
}

// ---- (a) semantics table: browser ON, node unset/=1 ON, =0 OFF ----
for (const g of A) {
  if (g === 'PLENTYDEPRI' || g === 'DEPOSITGATE') {
    const fn = new Function('process',
      "if (typeof process === 'undefined') return true; return !process.env || process.env." + g + " !== '0';");
    eq(fn(undefined), true, g + ' browser ON');
    eq(fn({ env: {} }), true, g + ' node unset ON');
    eq(fn({ env: { [g]: '1' } }), true, g + ' node =1 ON');
    eq(fn({ env: { [g]: '0' } }), false, g + ' node =0 OFF (exact old)');
  } else {
    eq(evalGate(house(g), undefined), true, g + ' house form browser ON');
    eq(evalGate(house(g), { env: {} }), true, g + ' node unset ON');
    eq(evalGate(house(g), { env: { [g]: '1' } }), true, g + ' node =1 ON');
    eq(evalGate(house(g), { env: { [g]: '0' } }), false, g + ' node =0 OFF (exact old)');
    eq(evalGate(offFlag(g), undefined), false, g + ' off-flag false in browser (feature ON)');
  }
  aBrowserOn++;
}
eq(aBrowserOn, A.length, 'every (a) gate evaluated browser-ON');
// (b) opt-in reads OFF in browser and node-unset, ON only =1
for (const g of B) {
  if (g === 'VETSHAPE') continue; // ((...) === '1') shape, checked below
  eq(evalGate(optIn(g), undefined), false, g + ' (b) browser OFF (intended opt-in)');
  eq(evalGate(optIn(g), { env: {} }), false, g + ' (b) node unset OFF');
  eq(evalGate(optIn(g), { env: { [g]: '1' } }), true, g + ' (b) node =1 ON');
}
eq(evalGate("((typeof process !== 'undefined' && process.env && process.env.VETSHAPE) === '1')", undefined),
  false, 'VETSHAPE compound form browser OFF (opt-in)');
eq(evalGate("((typeof process !== 'undefined' && process.env && process.env.VETSHAPE) === '1')",
  { env: { VETSHAPE: '1' } }), true, 'VETSHAPE node =1 ON');
// (c) kill-switch off-flag false in browser (feature ON)
for (const g of C) {
  const v = g === 'MECHANIC' ? "'off'" : "'1'";
  const expr = "(typeof process !== 'undefined' && process.env && process.env." + g + " === " + v + ")";
  eq(evalGate(expr, undefined), false, g + ' (c) kill-switch not engaged in browser');
  eq(evalGate(expr, { env: {} }), false, g + ' (c) node unset not engaged');
}
// (d) layered house forms are browser-ON as expressions;
// their parents are opt-in, so the feature stays off for
// players until a parent enablement flip (filed, not fixed)
for (const g of ['INITSTAMP', 'STAYVOICE', 'STAYSEVERITY', 'STAYREPEAT'])
  eq(evalGate(house(g), undefined), true, g + ' (d) layered house form browser-ON (parent opt-in)');
// bare process.env opt-ins are short-circuit-safe in browser
// only because their parent reads false first (fragile if
// parent flips — filed in evidence, untouched per prereg)
for (const g of ['SIGNSCHOLAR', 'SIGNLAUNCH', 'COMPWIDE']) {
  const s = sites.find(x => x.g === g);
  ok(s && !s.line.includes('typeof process'), g + ' bare process.env (parent short-circuit) at ' + s.f + ':' + s.l);
}
console.log('test-guardform-b: ' + n + '/' + n + ' PASS — ' + sites.length +
  ' sites, ' + found.length + ' gates (a=' + A.length + ' browser-ON, b=' +
  B.length + ' opt-in, c=' + C.length + ' kill-switch, d=' + D.length +
  ' layered/param/retired), 0 (a) gates browser-OFF');
