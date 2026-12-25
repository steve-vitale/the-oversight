#!/usr/bin/env node
// Proof: the [SLEEP] diagnostic console spam is gone, and sleep still works.
// RED on master (console.log fired every sleep); GREEN after the 2026-10-12 fix.
// Also asserts the wake line still reports honest net health (the diagnostic's
// replacement, not a hole in the accounting).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let _s = 424242;
Math.random = function () { _s |= 0; _s = (_s + 0x6D2B79F5) | 0; let t = Math.imul(_s ^ (_s >>> 15), 1 | _s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
global.fetch = (f) => Promise.resolve({ json: () => Promise.resolve(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))) });
global.localStorage = { _m: {}, getItem(k) { return (k in this._m) ? this._m[k] : null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
global.window = global;
require('./lib/whole-game')(); // every module, in index.html order
delete global.window;
const Game = globalThis.Scattering.Game;

let failures = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) failures++; }

(async () => {
  await Game.init();
  Game.genDetail = () => ({});
  Game.genRoster('Columbus, Ohio');
  Game.newGame('Columbus, Ohio', null, Game.generatedRoster[0].id);
  Game.depart();
  const says = [];
  const _say = Game.say;
  Game.say = function (...a) { says.push(String(a[0])); return _say.apply(this, a); };
  const logged = [];
  const _log = console.log;
  console.log = function (...a) { logged.push(a.map(String).join(' ')); };
  try { Game.tickAction(64); } catch (e) {}
  let wakeLine = null;
  try { Game.sleep(); } catch (e) { _log('sleep threw: ' + (e && e.message)); }
  for (const s of says) if (/Dawn\. You wake/.test(s)) wakeLine = s;
  console.log = _log;
  const sleepSpam = logged.filter(l => /\[SLEEP\]/.test(l));
  check('no [SLEEP] console lines during sleep (got ' + sleepSpam.length + ')', sleepSpam.length === 0);
  check('wake line present', !!wakeLine);
  check('wake line reports net health honestly', !!wakeLine && /\([+-]?\d+ health,/.test(wakeLine));
  if (wakeLine) _log('  wake line: ' + wakeLine.slice(0, 160));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
