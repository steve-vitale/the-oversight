#!/usr/bin/env node
// test-phone-fixes-browser.js: the full check list's door to
// scripts/phone-fixes-browser.js (w11 phone fixes, 2026-12-23), the only
// check that kills mutants phone-line-open-uncapped and
// arrival-playloop-render-unmarked: an opened line scrolls inside itself and
// keeps "Go to the fire" on a 390x736/390x844 screen, and the arrival
// cinematic does not replay on a play-loop save. Both are layout and DOM
// facts a node harness cannot see (src/js/playloop.js draws them).
//
// It needs Playwright's Chromium. Found, in order: PLAYWRIGHT (the package
// path, as phone-fixes-browser.js reads it), a plain require('playwright'),
// then the npm cache's npx installs (where `npx playwright` puts it). When
// Chromium is the package's own, else CHROME, else the newest headless
// shell in Playwright's browser cache (a package newer than the cached
// browser looks for a build that is not there). When none is found, or
// Chromium will not start, it prints an explicit SKIP line
// with the reason and exits 0: a machine without a browser does not fail the
// list, and the SKIP says the two mutants went unchecked. With a browser,
// the proof's own exit code is the result.
//
//   node scripts/test-phone-fixes-browser.js [--heights 736,844]
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PROOF = path.join(__dirname, 'phone-fixes-browser.js');

function candidates() {
  const out = [];
  if (process.env.PLAYWRIGHT) out.push({ from: 'PLAYWRIGHT', path: process.env.PLAYWRIGHT });
  try { out.push({ from: "require('playwright')", path: path.dirname(require.resolve('playwright/package.json')) }); } catch (e) { /* not installed beside the repo: try the npx cache */ }
  const caches = [];
  if (process.env.LOCALAPPDATA) caches.push(path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx'));
  caches.push(path.join(os.homedir(), '.npm', '_npx'));
  for (const c of caches) {
    let dirs = [];
    try { dirs = fs.readdirSync(c); } catch (e) { continue; }
    for (const d of dirs) {
      const p = path.join(c, d, 'node_modules', 'playwright');
      if (fs.existsSync(path.join(p, 'package.json'))) out.push({ from: 'npx cache', path: p });
    }
  }
  return out;
}

// Chromium builds in Playwright's browser cache, newest first.
function cachedShells() {
  const roots = [];
  if (process.env.LOCALAPPDATA) roots.push(path.join(process.env.LOCALAPPDATA, 'ms-playwright'));
  roots.push(path.join(os.homedir(), '.cache', 'ms-playwright'), path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'));
  const out = [];
  for (const r of roots) {
    let dirs = [];
    try { dirs = fs.readdirSync(r).filter(d => /^chromium_headless_shell-\d+$/.test(d) || /^chromium-\d+$/.test(d)); } catch (e) { continue; }
    dirs.sort((a, b) => +b.split('-')[1] - +a.split('-')[1]);
    for (const d of dirs) {
      for (const exe of ['chrome-headless-shell-win64/chrome-headless-shell.exe', 'chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-win/chrome.exe', 'chrome-linux/chrome']) {
        const p = path.join(r, d, exe);
        if (fs.existsSync(p)) out.push(p);
      }
    }
  }
  return out;
}

// The first candidate whose Chromium starts (a child process, so a broken
// install cannot hang this one).
function findBrowser() {
  const tried = [];
  const exes = [process.env.CHROME || null].concat(process.env.CHROME ? [] : cachedShells());
  for (const c of candidates()) for (const exe of exes) {
    const probe = `const pw=require(${JSON.stringify(c.path)});pw.chromium.launch(Object.assign({headless:true},process.env.PF_EXE?{executablePath:process.env.PF_EXE}:{})).then(b=>b.close()).then(()=>process.exit(0),e=>{console.error(String(e&&e.message||e).split('\\n')[0]);process.exit(3)})`;
    const r = spawnSync(process.execPath, ['-e', probe], { encoding: 'utf8', timeout: 60000, env: Object.assign({}, process.env, exe ? { PF_EXE: exe } : {}) });
    if (r.status === 0) return { found: Object.assign({ exe }, c), tried };
    tried.push(`${c.from} ${c.path}${exe ? ' with ' + exe : ''}: ${((r.stderr || '').trim().split('\n')[0]) || 'exit ' + r.status}`);
  }
  return { found: null, tried };
}

const { found, tried } = findBrowser();
if (!found) {
  console.log('SKIP - no Playwright Chromium on this machine, so phone-fixes-browser.js did not run and mutants phone-line-open-uncapped and arrival-playloop-render-unmarked are unchecked here.' + (tried.length ? ' Tried: ' + tried.join('; ') : ' Set PLAYWRIGHT to the playwright package (npx playwright install chromium).'));
  process.exit(0);
}
console.log(`browser: ${found.from} (${found.path})${found.exe ? ' with ' + found.exe : ''}`);
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'phone-fixes-'));
const args = [PROOF, '--out', out].concat(process.argv.slice(2));
const r = spawnSync(process.execPath, args, { cwd: ROOT, env: Object.assign({}, process.env, { PLAYWRIGHT: found.path }, found.exe ? { CHROME: found.exe } : {}), stdio: 'inherit', timeout: 600000 });
try { fs.rmSync(out, { recursive: true, force: true }); } catch (e) { console.warn('could not remove ' + out + ': ' + e.message); }
process.exit(r.status == null ? 1 : r.status);
