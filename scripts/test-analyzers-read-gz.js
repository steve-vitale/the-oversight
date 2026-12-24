#!/usr/bin/env node
// test-analyzers-read-gz.js (quick): retained per-seed evidence is gzipped
// in place (the live merge f1871449bf, the 2026-12-16 archive), so every
// analyzer that reads one of those folders reads through scripts/lib/maybe-gz
// (plain file first, then <name>.gz, a missing file still throws).
//   1. maybe-gz reads a .gz in place, says a .gz-only file exists, and a
//      file with neither still throws;
//   2. none of the analyzers below reads raw fs (readFileSync/existsSync);
//   3. one real gzipped corpus is read end to end (analyze-medadmin-b).
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { execFileSync } = require('child_process');
const MG = require('./lib/maybe-gz');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('ok - ' + m); } else { fail++; console.log('FAIL - ' + m); } };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mgz-'));
try {
  fs.writeFileSync(path.join(tmp, 'a.json.gz'), zlib.gzipSync(JSON.stringify({ x: 7 })));
  ok(MG.readJson(path.join(tmp, 'a.json')).x === 7, 'a gzipped file is read under its plain name');
  ok(MG.exists(path.join(tmp, 'a.json')) && !MG.exists(path.join(tmp, 'b.json')), 'exists sees the .gz, not a file that is not there');
  let threw = false; try { MG.readText(path.join(tmp, 'b.json')); } catch (e) { threw = /ENOENT/.test(e.message); }
  ok(threw, 'a file with neither form still throws (never a silent empty read)');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

const ANALYZERS = ['analyze-askwarm-b', 'analyze-cabinet-b', 'analyze-chartercourt-b', 'analyze-courtprice-b', 'analyze-courtwarm-b',
  'analyze-delaythird-b', 'analyze-healhands-b', 'analyze-longdeadline-b', 'analyze-medadmin-b', 'analyze-medadminconfirm-b',
  'analyze-medbehind-b', 'analyze-meddedup-b', 'analyze-meddepart-b', 'analyze-medsupply-b', 'analyze-opinionrejudge-b',
  'analyze-opinionwarm-b', 'analyze-restraintrelease-b', 'analyze-shapecommit-b', 'analyze-sickconfirm-b', 'analyze-thirdfire-b',
  'analyze-thirdpace-b', 'analyze-thirdsupply-b', 'askflip-analyze-20261218', 'askgate-analyze-20261218', 'askneed-analyze-20261219',
  'askscreen-analyze-20261218', 'capdamp-analyze-20261213', 'capdamp124-analyze-20261218', 'capdamp124-screen-20261218',
  'capdamp16-analyze-20261213', 'capdampscreen-analyze-20261218', 'capdampscreen-screen-20261218', 'capflip-analyze-20261218',
  'capreserve-analyze-20261212', 'feastgate-analyze-a', 'launchsupply-analyze-20261218', 'seekdecay-analyze-20261213',
  'seekflip-analyze-20261213', 'signflip-analyze-20261212', 'analyze-charterready-b', 'deliverysuppress-census-a'];
const raw = ANALYZERS.filter(a => /\b(fs|fsx)\.(readFileSync|existsSync)\(/.test(fs.readFileSync(path.join(__dirname, a + '.js'), 'utf8')));
ok(raw.length === 0, ANALYZERS.length + ' analyzers of gzipped corpora read through maybe-gz' + (raw.length ? ' — raw: ' + raw.join(', ') : ''));

let out = '', code = 0;
try {
  out = execFileSync(process.execPath, [path.join(__dirname, 'analyze-medadmin-b.js'),
    '--after', 'evidence/2026-12-19/perseed-medadmin-b-after', '--before', 'evidence/2026-12-19/perseed-medadmin-b-before',
    '--seeds', '253107,253109'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
} catch (e) { code = e.status || 1; out = String(e.stderr || e.message); }
const gzOnly = !fs.existsSync(path.join(ROOT, 'evidence/2026-12-19/perseed-medadmin-b-after/medadmin-b-s253107-field.json'));
ok(gzOnly && code === 0 && /validityBad/.test(out), 'a real gzipped corpus reads end to end (medadmin-b, 2 seeds)' + (code ? ' — ' + out.split('\n').find(l => /Error/.test(l)) : ''));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
