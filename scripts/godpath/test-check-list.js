#!/usr/bin/env node
'use strict';
// check.js runs each test once, drops none, and names a failure as it happens
// (w16 2026-12-24). On its own small tree of tests, so nothing here is slow.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const K = require('./lib'), T = K.reporter('check list');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-check-list-'));
const put = (rel, text) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const real = fs.readFileSync(path.join(K.ROOT, 'scripts/check.js'), 'utf8');
const check = (...a) => { const r = cp.spawnSync(process.execPath, [path.join(tmp, 'scripts/check.js'), '--jobs', '1', ...a], { encoding: 'utf8', timeout: 60000 }); return { code: r.status, out: r.stdout + r.stderr, lines: r.stdout.split(/\r?\n/).filter(Boolean) }; };
// Every run leaves a line, so a second run of the same test shows.
const ran = path.join(tmp, 'ran.txt'), test = (n, end) => put('scripts/' + n, `require('fs').appendFileSync(${JSON.stringify(ran)}, ${JSON.stringify(n)} + '\\n');${end || ''}`);
const runs = (...a) => { fs.writeFileSync(ran, ''); const r = check(...a); return Object.assign(r, { ran: fs.readFileSync(ran, 'utf8').split('\n').filter(Boolean) }); };
try {
  put('scripts/check.js', real);
  test('godpath/validate.js'); test('godpath/ladder.js');
  test('godpath/test-once.js'); test('godpath/test-twice.js'); test('godpath/test-long.js'); test('godpath/test-parked.js');
  test('test-plain.js'); test('test-fast.js'); test('test-bad.js', "console.log('why it broke');process.exit(1);"); test('test-out.js');
  test('test-patient.js', 'setTimeout(() => {}, 2500);'); test('test-hung.js', 'setTimeout(() => {}, 2500);');
  put('scripts/green-list.txt', ['scripts/godpath/test-twice.js quick', 'scripts/godpath/test-long.js slow', 'scripts/test-bad.js quick', 'scripts/test-plain.js', 'scripts/test-fast.js quick', 'scripts/test-fast.js', 'scripts/test-out.js quick', 'scripts/test-patient.js limit:30  # measured 2.5s', 'scripts/test-hung.js'].join('\n') + '\n');
  put('scripts/green-list-quarantine.txt', 'scripts/test-out.js  # parked\n');
  const has = (r, n) => r.ran.filter(x => x === n).length;

  const quick = runs('--quick');
  T.ok('quick: a listed godpath test runs once', has(quick, 'godpath/test-twice.js') === 1, quick.ran.join(' '));
  T.ok('quick: so do the unlisted one, and one listed twice', has(quick, 'godpath/test-once.js') === 1 && has(quick, 'test-fast.js') === 1, quick.ran.join(' '));
  T.ok('quick: it says how many it dropped', /\n  1 listed twice, run once\n/.test(quick.out), quick.lines.slice(0, 3).join(' | '));
  T.ok('quick: a godpath test marked slow is left to the full run', has(quick, 'godpath/test-long.js') === 0 && has(quick, 'test-plain.js') === 0);
  T.ok('quarantined tests stay out', has(quick, 'test-out.js') === 0);
  const full = runs();
  const all = ['godpath/validate.js', 'godpath/ladder.js', 'godpath/test-once.js', 'godpath/test-twice.js', 'godpath/test-long.js', 'godpath/test-parked.js', 'test-plain.js', 'test-fast.js', 'test-bad.js', 'test-patient.js', 'test-hung.js'];
  T.ok('full: every test, each once', full.ran.slice().sort().join() === all.slice().sort().join(), full.ran.join(' '));

  // named while the rest still runs: before the dots of what follows it
  const at = quick.out.indexOf('failed: scripts/test-bad.js (exit 1'), after = quick.out.slice(at).split('\n')[1] || '';
  T.ok('a failure is named as it happens, before the tests after it', at > 0 && /^\.+$/.test(after) && at < quick.out.indexOf('why it broke'), quick.out.slice(0, 600));
  T.ok('and the end still shows what it printed, and fails the run', /  FAIL scripts\/test-bad\.js \(exit 1/.test(quick.out) && quick.code === 1);
  const listed = check('--quick', '--list').lines.map(l => l.split(' ')[0]).sort().join();
  T.ok('--list names just what quick runs', listed === quick.ran.map(x => 'scripts/' + x).sort().join(), listed);

  const short = check('--only', 'scripts/test-', '--timeout', '1').out;
  T.ok('a test with its own limit gets that long; one without is stopped, and that fails', !/test-patient/.test(short) && /FAIL scripts\/test-hung\.js/.test(short), short.slice(0, 500));

  // control: without the step that joins them, both are run twice
  const old = real.replace('jobs = [...byFile.values()];', '');
  put('scripts/check.js', old);
  const twice = runs('--quick');
  T.ok('control: with the names left as listed, it runs twice', old !== real && has(twice, 'godpath/test-twice.js') === 2, twice.ran.join(' '));

  // the real lists: no test named by either is lost, none is named twice
  put('scripts/check.js', real);
  const mine = (...a) => cp.spawnSync(process.execPath, [path.join(K.ROOT, 'scripts/check.js'), '--list', ...a], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean).map(l => l.split(' ')[0]);
  const read = f => fs.readFileSync(path.join(K.ROOT, 'scripts', f), 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(Boolean).map(l => l.split(/\s+/)[0]);
  const parked = new Set(read('green-list-quarantine.txt'));
  const want = new Set(['scripts/godpath/validate.js', 'scripts/godpath/ladder.js', ...fs.readdirSync(__dirname).filter(f => /^test-.*\.js$/.test(f)).map(f => 'scripts/godpath/' + f), ...read('green-list.txt').filter(f => !parked.has(f) && fs.existsSync(path.join(K.ROOT, f)))]);
  const got = mine();
  T.ok(`the full run holds all ${want.size} tests, each once`, got.length === want.size && got.every(f => want.has(f)), JSON.stringify({ got: got.length, missing: [...want].filter(f => !got.includes(f)).slice(0, 5) }));
  T.ok('quick is a part of it', mine('--quick').every(f => want.has(f)));
} finally {
  if (!path.basename(tmp).startsWith('oversight-check-list-')) throw Error('Refuse cleanup outside the owned temporary directory');
  fs.rmSync(tmp, { recursive: true });
}
T.done();
