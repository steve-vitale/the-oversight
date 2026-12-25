#!/usr/bin/env node
'use strict';
// test-unsaved-note.js (quick): a save that fails is told at once, with the day
// really saved, and is still known after a reload (docs/TIME-SETTLEMENT.md, A
// save that fails). The reload is a fresh process that gets only the bytes
// left on "disk". The screen half is screen-truth-check.js, scenes unsaved-*.
//   node scripts/godpath/test-unsaved-note.js [scenario]
const K = require('./lib'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const RUN = 'scattering-save-v1-', NOTE = 'scattering-unsaved', DISK = process.env.UNSAVED_NOTE_DISK;
const blobs = new Map();
let limit = Infinity;
const used = () => { let n = 0; for (const [k, v] of blobs) n += k.length + v.length; return n; };
globalThis.localStorage = {
  get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, removeItem: k => { blobs.delete(k); },
  setItem(k, v) { v = String(v); const was = blobs.has(k) ? k.length + blobs.get(k).length : 0; if (used() - was + k.length + v.length > limit) throw Error('QuotaExceededError (prepared)'); blobs.set(k, v); },
};
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); } };
const told = [];
async function game() { const G = await K.load({ seed: 7 }); G.onSave = (n, saved) => told.push([n, saved]); return G; }
async function run(day) { const G = await game(); K.newRun(G); G.state.scholar.day = day; if (G.save() !== true) throw Error('prepared save failed'); return G; }
const last = () => told[told.length - 1];
// PREPARED: not one free character, no earlier copy to give up, and a run that
// has grown since its last save.
function full(G) { for (const k of [...blobs.keys()]) if (k.startsWith('scattering-earlier-save-')) blobs.delete(k); limit = used(); G.state.padding = 'y'.repeat(4000); }
const same = (n, saved, reached) => !!n && n.saved === saved && n.reached === reached;

const first = {
  async night() {
    const G = await run(12), s = G.state.scholar, k = G.state.runKey;
    ok(last()[0] === null && last()[1] === true && G.unsavedNote() === null, 'a good save is told as good and leaves no note', last());
    s.dayTicks = 511; s.actionClock = 0; G.dayPart = 3; s.kcal = 2400; s.hydration = 100; s.health = 100; G.save();
    full(G); told.length = 0;
    G.tickAction(1); G.save();
    ok(s.day === 13, 'the night was slept', s.day);
    ok(!told.some(([n, r]) => r === 'deferred' && n), 'a save put off to the end of the night is not told as failed', told);
    ok(last()[1] === false && last()[0].key === k && last()[0].why === 'room' && same(last()[0], 12, 13), 'the first save after it fails, and is told with the day really saved', last());
    ok(same(G.unsavedNote(), 12, 13), 'a store with no free character still holds the note', G.unsavedNote());
    ok(used() <= limit, 'the note took only the room kept for it', { used: used(), limit });
    ok(JSON.parse(blobs.get(k)).scholar.day === 12, 'and the saved day was not touched');
  },
  async saysAgain() { const G = await run(12); full(G); G.state.scholar.day = 13; G.save(); G.state.scholar.day = 15; G.save(); ok(same(last()[0], 12, 15) && same(G.unsavedNote(), 12, 15), 'each failed save brings the note up to date', last()); limit = Infinity; G.save(); ok(last()[0] === null && G.unsavedNote() === null, 'a save that succeeds ends it'); },
  async neverSaved() {
    const G = await game(); K.newRun(G); full(G);
    for (const k of [...blobs.keys()]) if (k.startsWith(RUN) || k === 'scattering-saves-index') blobs.delete(k);
    limit = used(); G.save();
    ok(last()[1] === false && last()[0].saved === null, 'a run never saved is told so, not given a day', last());
  },
  async otherRun() {
    const G = await run(12), k = G.state.runKey; full(G); G.state.scholar.day = 14; G.save(); limit = Infinity;
    K.newRun(G); if (G.state.runKey === k) throw Error('the same run'); G.save();
    ok(last()[0] === null && G.unsavedNote() && G.unsavedNote().key === k, 'another run saving well does not hide what the first one lost', G.unsavedNote());
    G.deleteSave(k); ok(G.unsavedNote() === null, 'deleting that run takes its note');
  },
  async ended() { const G = await run(12); full(G); G.state.scholar.day = 13; G.save(); G.wipe(); ok(G.unsavedNote() === null, 'a run that ends takes its note'); },
  async wipedAll() { const G = await run(12); full(G); G.state.scholar.day = 13; G.save(); G.wipeAllSaves(); ok(!blobs.has(NOTE), 'wiping every save takes the note and its room'); },
  async otherTab() {
    const G = await run(12), k = G.state.runKey, newer = JSON.parse(blobs.get(k)); newer.saveSeq = (G.state.saveSeq || 0) + 5; blobs.set(k, JSON.stringify(newer)); G.save();
    ok(last()[1] === 'stale' && last()[0].why === 'stale' && G.unsavedNote() === null, 'an older tab is told why, and the newer tab’s run is not marked', last());
  },
  async brokenNight() {
    const G = await run(12), s = G.state.scholar, warn = console.warn; console.warn = () => {}; s.dayTicks = 511; s.actionClock = 0; G.dayPart = 3; s.kcal = 2400; s.hydration = 100; s.health = 100;
    Object.defineProperty(s, 'kcal', { configurable: true, enumerable: true, get: () => 2400, set() { throw Error('prepared'); } });
    try { G.tickAction(1); } catch (e) { if (e.message !== 'prepared') throw e; }
    G.save(); console.warn = warn;
    ok(last()[1] === 'settlement_failed' && last()[0].why === 'settlement_failed' && last()[0].saved === 12, 'a night that broke is told with the day before it as saved', last());
  },
};
// Three kinds of store that hold nothing. Nothing at all (every sim) is quiet;
// one that is there and refuses is reported. The player is told either way.
const STORES = {
  noStore: [() => { delete globalThis.localStorage; }, 0],
  storeRefuses: [() => Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw Error('SecurityError (prepared)'); } }), 1],
  storeIsNull: [() => { globalThis.localStorage = null; }, 1],
};
for (const [name, [set, reports]] of Object.entries(STORES)) first[name] = async () => {
  const G = await game(), warn = console.warn, said = []; set(); told.length = 0;
  console.warn = (...x) => said.push(x.join(' '));
  try { K.newRun(G); G.save(); G.state.scholar.day = 3; G.save(); } finally { console.warn = warn; }
  const saves = said.filter(x => x.startsWith('[save]'));
  ok(reports ? saves.some(x => /dropEarlierCopies/.test(x)) && saves.some(x => /failed save/.test(x)) : said.length === 0, reports ? 'a store that refuses is reported' : 'no store at all is no error: nothing is printed', said);
  ok(told.length > 0 && told.every(([n, r]) => r === 'deferred' || (r === false && n && n.why === 'blocked')) && same(last()[0], null, 3) && last()[0].savedBefore === false, 'and the player is told: the browser keeps nothing, and nothing is saved yet', told);
};
first.blockedLater = async () => {
  const G = await run(12), warn = console.warn; STORES.storeRefuses[0]();
  console.warn = () => {}; try { G.state.scholar.day = 13; G.save(); } finally { console.warn = warn; }
  ok(last()[1] === false && last()[0].why === 'blocked' && last()[0].savedBefore === true, 'blocked after a good save: it does not claim that nothing was saved', last());
};
const then = {
  async night(G) {
    const n = G.unsavedNote(), l = G.listSaves({ includeStale: true });
    ok(same(n, 12, 13), 'after a reload the note is still there', n);
    ok(l.length === 1 && l[0].key === n.key && l[0].day === 12, 'and names the run on the list, with its saved day', l);
    ok(G.load(n.key) && G.state.scholar.day === 12 && same(G.unsavedNote(), 12, 13), 'Continue opens the saved day; the note goes only with a good save');
    ok(G.save() === true && G.unsavedNote() === null, 'and then it goes');
  },
};
async function main() {
  const [scene, half] = process.argv.slice(2);
  if (half) {
    if (half === 'before') { await first[scene](); fs.writeFileSync(DISK, JSON.stringify([...blobs])); }
    else { for (const [k, v] of JSON.parse(fs.readFileSync(DISK, 'utf8'))) blobs.set(k, v); await then[scene](await game()); }
    process.exit(fail ? 1 : 0);
  }
  let bad = 0, n = 0;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unsaved-note-'));
  for (const s of scene ? [scene] : Object.keys(first)) for (const h of then[s] ? ['before', 'after'] : ['before']) {
    const r = cp.spawnSync(process.execPath, [__filename, s, h], { encoding: 'utf8', maxBuffer: 20e6, env: Object.assign({}, process.env, { UNSAVED_NOTE_DISK: path.join(dir, s + '.json') }) });
    const lines = r.stdout.split('\n').filter(l => /^  (ok|FAIL)/.test(l));
    n += lines.filter(l => /^  ok/.test(l)).length;
    console.log(s + '\n' + lines.join('\n'));
    if (r.status !== 0 || !lines.length) { bad++; if (!lines.some(l => /FAIL/.test(l))) console.log('  FAIL ' + s + ' ' + h + ' stopped: ' + r.stderr.slice(-600)); }
  }
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nunsaved-note: ${n} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}
main().catch(e => { console.error(e.stack); process.exit(1); });
