#!/usr/bin/env node
'use strict';
// test-far-copy.js (quick): the earlier copy lies in IndexedDB where there is
// one (farCopy.js), and nothing gets worse where there is none, or where it
// refuses, fails or stays silent (docs/TIME-SETTLEMENT.md). The database here
// is a stand-in whose commit can be held; the real one is played by the
// far-copy scenes of screen-truth-check.js. Every reload is a fresh process.
//   node scripts/godpath/test-far-copy.js [scenario]
const K = require('./lib'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const RUN = 'scattering-save-v1-', COPY = 'scattering-earlier-save-', DISK = process.env.FAR_COPY_DISK;
const blobs = new Map(), records = new Map();
let limit = Infinity, mode = 'works', opens = 0, held = [];
const used = () => { let n = 0; for (const [k, v] of blobs) n += k.length + v.length; return n; };
globalThis.localStorage = {
  get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, removeItem: k => { blobs.delete(k); },
  setItem(k, v) { v = String(v); const was = blobs.has(k) ? k.length + blobs.get(k).length : 0; if (used() - was + k.length + v.length > limit) throw Error('QuotaExceededError (prepared)'); blobs.set(k, v); },
};
const later = f => setImmediate(f), call = (o, n) => o[n] && o[n]();
const base = {
  objectStoreNames: [], createObjectStore() {},
  transaction() {
    const tx = { error: null }; let commit = () => {};
    const ask = (work, writes) => { const q = {}; commit = () => { if (writes && mode === 'fails') { tx.error = Error('no room (prepared)'); return call(tx, 'onabort'); } q.result = work(); call(tx, 'oncomplete'); }; return q; };
    tx.objectStore = () => ({
      put: r => ask(() => { records.set(r.key, Object.assign({}, r)); }, true), delete: k => ask(() => { records.delete(k); }, true), get: k => ask(() => records.get(k)),
    });
    later(() => { if (mode === 'silent') return; if (mode === 'held') held.push(() => commit()); else commit(); });
    return tx;
  },
};
const idb = { open() { opens++; const q = {}; later(() => { if (mode === 'silent') return; if (mode === 'refuses') { q.error = Error('refused (prepared)'); return call(q, 'onerror'); } q.result = base; call(q, 'onupgradeneeded'); call(q, 'onsuccess'); }); return q; } };
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); } };
const settle = async () => { for (let i = 0; i < 12; i++) await new Promise(r => later(r)); };
const hurry = f => { const t = globalThis.setTimeout; globalThis.setTimeout = (g, ms) => t(g, ms === 10000 ? 20 : ms); return f().finally(() => { globalThis.setTimeout = t; }); };
const gaveUp = async () => { await new Promise(r => setTimeout(r, 200)); await settle(); }; // past the shortened 10 seconds
const key = () => [...blobs.keys()].find(k => k.startsWith(RUN)), day = v => { try { return JSON.parse(v).scholar.day; } catch (e) { return null; } };
const near = k => blobs.get(COPY + k) || '', isTicket = v => v.length > 0 && v.length < 200 && !!JSON.parse(v).far;
async function saveDays(G, days) { for (const d of days) { G.state.scholar.day = d; if (G.save() !== true) throw Error('prepared save failed'); await settle(); } }
async function play(days) { const G = await K.load({ seed: 7 }); K.newRun(G); await saveDays(G, days || [5, 6, 7]); return G; }
const spoil = k => blobs.set(k, 'x'.repeat(50));
const list = G => G.listSaves({ includeStale: true });

async function brokenBy(breakIt, said) {
  const G = await play([5, 6]), k = key(), S = globalThis.Scattering, warned = [], w = console.warn; let told = [];
  console.warn = (...a) => { warned.push(a.join(' ')); }; G.onSave = (note, r) => told.push([note, r]); breakIt(S);
  G.state.scholar.day = 7; const r = G.save(); G.state.scholar.day = 8; const r2 = G.save(); console.warn = w; await settle();
  ok(r === true && r2 === true && day(blobs.get(k)) === 8, 'the save is written, and save() says so', [r, r2, day(blobs.get(k))]);
  ok(told.length === 2 && told.every(([n, x]) => n === null && x === true) && !S.state.unsavedNote(), 'the player is not told a save failed', told);
  ok(day(near(k)) === 7, 'the save before it is kept whole in the small store', near(k).length);
  const f = S.state.copyFailures(); ok(f.fellBack === 2 && f.failed === 0 && said.test(f.last.what), 'both failures of the larger store are counted', f);
  ok(warned.filter(x => /^\[godpath\] \[save\]/.test(x) && said.test(x)).length === 1, 'and warned of once, through GP.warn', warned); spoil(k);
}
const first = {
  async kept() {
    await play(); const k = key();
    ok(isTicket(near(k)) && day((records.get(k) || {}).raw) === 6, 'the save before this one lies in the far store, and the near one holds a ticket', near(k).length);
    ok(day(blobs.get(k)) === 7, 'the save itself is where it always was');
    spoil(k);
  },
  async plainLetters() {
    const G = await play([5]), odd = 'caf\u00e9 \u2014 \u201cyes\u201d \ud83d\udd25 \u2028 \\u2014 \ud800 \u0416';
    G.state.odd = { [odd]: [odd] }; const was = JSON.stringify(G.state.odd); G.save(); const raw = blobs.get(key());
    ok(!/[^\x00-\xff]/.test(raw), 'a save is written in plain letters');
    ok(JSON.stringify(JSON.parse(raw).odd) === was && G.load(key()) && JSON.stringify(G.state.odd) === was, 'and every dash, quote and picture reads back as it was');
    blobs.set(key(), JSON.stringify(JSON.parse(raw))); ok(/[^\x00-\xff]/.test(blobs.get(key())) && G.load(key()) && JSON.stringify(G.state.odd) === was, 'a save from before, written as it came, opens the same');
  },
  async readable() { await play(); ok(isTicket(near(key())), 'a run with its copy in the far store'); },
  async closedPartWay() {
    const G = await play([5, 6]), k = key(); mode = 'held'; await saveDays(G, [7, 8]);
    ok(day(blobs.get(k)) === 8 && day(records.get(k).raw) === 5 && isTicket(near(k)), 'closed before the copy was finished: the save is whole, the older copy untouched');
    spoil(k);
  },
  async closedAtTheFirst() { // the first far copy of a run that already had a near one
    delete globalThis.indexedDB; const G = await play([5, 6, 7]), k = key(); ok(day(near(k)) === 6, 'a run from before had its copy near');
    globalThis.indexedDB = idb; mode = 'held'; await saveDays(G, [8]);
    ok(day(near(k)) === 6, 'closed before the first far copy was finished: the near one is still whole'); spoil(k);
  },
  async cameLater() { delete globalThis.indexedDB; const G = await play([5, 6]), k = key(); globalThis.indexedDB = idb; await saveDays(G, [7]); ok(isTicket(near(k)) && day(records.get(k).raw) === 6, 'and once finished the near room is given back'); spoil(k); },
  async missing() { delete globalThis.indexedDB; await play(); const k = key(); ok(day(near(k)) === 6 && !records.size, 'no IndexedDB: the copy is kept as before'); spoil(k); },
  async refuses() { mode = 'refuses'; const G = await play(), k = key(); ok(day(near(k)) === 6, 'IndexedDB refused: the copy is kept as before'); const n = opens; await saveDays(G, [8, 9]); ok(opens === n && day(near(k)) === 8, 'and it is not asked again', opens - n); spoil(k); },
  async fails() { const G = await play([5, 6]), k = key(); mode = 'fails'; await saveDays(G, [7]); ok(day(near(k)) === 6, 'a copy that will not fit there is kept as before'); await saveDays(G, [8]); ok(day(near(k)) === 7, 'and so are the next'); spoil(k); },
async silent() {
    mode = 'silent'; let G;
    await hurry(async () => { G = await play([5]); await gaveUp(); });
    ok(near(key()).length > 200, 'IndexedDB never answers: the copy is kept as before');
    const n = opens; await saveDays(G, [6, 7]); ok(day(near(key())) === 6 && opens === n, 'and so are the next, without asking it again', opens - n); spoil(key());
  },
  async ended() {
    const G = await play(), k = key(), rec = records.get(k); G.wipe(); ok(!near(k), 'the end of a run takes its ticket at once'); await settle();
    ok(!records.has(k), 'and its copy'); records.set(k, rec); // as if the phone had failed to remove it
    ok(!list(G).length && !G.copiesWaiting(), 'a copy still lying there is not looked for');
  },
  async endedWhileKeeping() {
    const G = await play([5, 6]), k = key(); mode = 'held'; await saveDays(G, [7]); G.wipe();
    for (let i = 0; i < 6; i++) { for (const f of held.splice(0)) f(); await settle(); }
    ok(!near(k) && !records.has(k), 'a copy still being written when the run ends does not outlive it', [...records.keys()]);
  },
  // farCopy.js itself is missing, or throws (w16 2026-12-27)
  async gone() { await brokenBy(S => { delete S.farCopy; }, /broken/); },
  async throwing() { await brokenBy(S => { for (const op of Object.keys(S.farCopy)) S.farCopy[op] = () => { throw Error(op + ' (prepared)'); }; }, /broken/); },
  async endedGone() {
    const G = await play(), k = key(); const S = globalThis.Scattering; delete S.farCopy;
    G.wipe(); ok(!blobs.has(k) && !near(k), 'without farCopy.js the end of a run still takes the save and its ticket');
    ok(blobs.has('scattering-save-tombstone-' + k), 'and still marks the run dead');
    ok(!JSON.parse(blobs.get('scattering-saves-index') || '[]').some(i => i.key === k), 'and takes it off the list');
    G.over = null; ok(G.save() === 'tombstoned' && !blobs.has(k), 'so another tab cannot bring it back', blobs.has(k));
  },
  async allWipedGone() { const G = await play(), k = key(); delete globalThis.Scattering.farCopy; G.wipeAllSaves(); ok(blobs.has('scattering-save-tombstone-' + k) && !near(k) && !blobs.has(k), 'nor does wiping every save stop half way'); },
  async fullGone() { // room is needed while another run's copy lies in a store that is gone
    const G = await play(), k = key(); spoil(k); K.newRun(G); await saveDays(G, [2, 3]); delete globalThis.Scattering.farCopy;
    const mine = G.state.runKey, t = near(k); limit = used() + 10; G.state.scholar.day = 4; G.state.big = 'y'.repeat(200); const r = G.save();
    ok(r === true || r === false, 'a full store beside it is still answered', r); ok(near(k) === t, 'and the other run\'s ticket stays', near(k)); limit = Infinity; ok(G.save() === true && day(blobs.get(mine)) === 4, 'with room the save is written');
  },
  async noRoomForIt() {
    const G = await play([5]), k = key(), S = globalThis.Scattering; delete globalThis.indexedDB; blobs.delete(COPY + k); limit = used() + 2000; G.state.scholar.day = 6;
    ok(G.save() === true && day(blobs.get(k)) === 6 && !near(k), 'no room for the copy: the save is written and says so'); const f = S.state.copyFailures();
    ok(f.failed === 1 && f.last && /no room to keep/.test(f.last.what), 'and the lost copy is counted by itself', f); G.save(); ok(S.state.copyFailures().failed === 2, 'every time');
    ok(!/copyFail/.test(blobs.get(k)), 'and never written into the save');
  },
  async countsNothing() { await play(); const f = globalThis.Scattering.state.copyFailures(); ok(f.failed + f.fellBack + f.faults === 0 && f.last === null, 'nothing wrong, nothing counted', f); },
  async newRun() {
    const G = await play(), k = key(); K.newRun(G);
    ok(!near(k), 'a new run finds no spare of an older one'); await settle(); ok(!records.has(k) && blobs.has(k), 'the older run keeps its save, and its spare is gone'); spoil(k);
  },
  async newRunBesideDamaged() {
    const G = await play(), k = key(); spoil(k); K.newRun(G); await saveDays(G, [2, 3]); await settle();
    ok(isTicket(near(k)) && day(records.get(k).raw) === 6, 'a new run leaves the copy that is all that is left of another, looked at or not');
  },
  async full() {
    const G = await play(), k = key(), t = near(k); limit = used(); G.state.big = 'y'.repeat(9000);
    ok(G.save() === false && near(k) === t && records.has(k), 'a full store does not give up a ticket: it takes no room');
    G.state.big = 'y'.repeat(20); // short by less than the ticket itself takes
    ok(G.save() === false && near(k) === t && records.has(k), 'not even when the ticket would just make the room');
  },
  async wipedAll() { const G = await play(); G.wipeAllSaves(); await settle(); ok(!records.size && ![...blobs.keys()].some(b => b.startsWith(COPY)), 'wiping every save takes the copies there too'); },
  async otherTab() { const G = await play(); G.state.saveSeq = 1; blobs.set(key(), ''); ok(G.save() === 'stale', 'an older tab cannot write over a run whose newer copy is known'); },
};
const then = {
  offers: d => async G => {
    const k = key() || list(G)[0].key;
    if (ticketed()) { ok(G.copiesWaiting() === true && opens === 0, 'the title knows there is a copy to ask for'); await G.recallCopies(); ok(!G.copiesWaiting(), 'and has its answer'); }
    const l = list(G); ok(l.length === 1 && l[0].earlier && l[0].day === d && l[0].setAside, `day ${d} is offered, the damaged save set aside`, l);
    ok(G.load(k) && G.state.scholar.day === d, 'and it opens');
    await saveDays(G, [20, 21]); ok(list(G)[0].day === 21 && !list(G)[0].earlier, 'and the run goes on saving');
  },
  async untouched(G) { ok(G.copiesWaiting() === false && list(G)[0].day === 7 && opens === 0, 'a save that can be read: the far store is never asked', opens); },
  async noAnswer(G) {
    mode = 'silent'; await hurry(() => G.recallCopies()); let l = list(G);
    ok(!l.length && !!G.takeQuarantineNotice(), 'no answer: the damage is said, nothing is offered', l);
    ok(ticketed() && records.size === 1, 'and nothing is thrown away'); await hurry(async () => { K.newRun(G); await gaveUp(); }); ok(ticketed(), 'not even by a new run');
    mode = 'works'; await G.recallCopies(); l = list(G); ok(l.some(s => s.earlier && s.day === 6), 'asked again with an answer, it is offered', l);
  },
  async nothing(G) { ok(!G.copiesWaiting() && !list(G).length, 'nothing is offered'); },
  async onlyNew(G) { ok(!G.copiesWaiting() && !list(G).some(s => s.earlier), 'damaged later, the older run has no spare to come back from', list(G)); },
  async both(G) { await G.recallCopies(); const l = list(G); ok(l.length === 2 && l.some(s => s.earlier && s.day === 6) && l.some(s => !s.earlier), 'both runs are offered', l); },
  async lost(G) { records.clear(); await G.recallCopies(); ok(!list(G).length && !!G.takeQuarantineNotice() && !G.copiesWaiting(), 'a ticket with no copy behind it: the damage is said, nothing is offered'); },
};
const ticketed = () => [...blobs].some(([k, v]) => k.startsWith(COPY) && v.length < 200);
const SCENES = {
  kept: ['kept', then.offers(6)], 'plain-letters': ['plainLetters'], readable: ['readable', then.untouched], 'closed-part-way': ['closedPartWay', then.offers(5)], 'closed-at-the-first': ['closedAtTheFirst', then.offers(6)],
  'came-later': ['cameLater', then.offers(6)], missing: ['missing', then.offers(6), 'missing'], refuses: ['refuses', then.offers(8), 'refuses'], fails: ['fails', then.offers(7)], silent: ['silent', then.offers(6)],
  'no-answer': ['kept', then.noAnswer], lost: ['kept', then.lost], ended: ['ended', then.nothing], 'ended-while-keeping': ['endedWhileKeeping'], 'new-run': ['newRun', then.onlyNew],
  'new-run-beside-damaged': ['newRunBesideDamaged', then.both], full: ['full'], 'wiped-all': ['wipedAll'], 'other-tab': ['otherTab'],
  gone: ['gone', then.offers(7), 'missing'], throwing: ['throwing', then.offers(7), 'missing'], 'ended-gone': ['endedGone', then.nothing], 'all-wiped-gone': ['allWipedGone', then.nothing], 'full-gone': ['fullGone'], 'no-room-for-it': ['noRoomForIt'], 'counts-nothing': ['countsNothing'],
};
async function main() {
  const [scene, half] = process.argv.slice(2);
  if (half) {
    globalThis.indexedDB = idb;
    const [a, b, how] = SCENES[scene];
    if (half === 'before') { await first[a](); fs.writeFileSync(DISK, JSON.stringify([[...blobs], [...records]])); }
    else {
      const [l, r] = JSON.parse(fs.readFileSync(DISK, 'utf8')); for (const [k, v] of l) blobs.set(k, v); for (const [k, v] of r) records.set(k, v);
      if (how === 'missing') delete globalThis.indexedDB; else if (how) mode = how;
      await b(await K.load({ seed: 7 }));
    }
    process.exit(fail ? 1 : 0);
  }
  let bad = 0, n = 0;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'far-copy-'));
  for (const s of scene ? [scene] : Object.keys(SCENES)) for (const h of SCENES[s][1] ? ['before', 'after'] : ['before']) {
    const r = cp.spawnSync(process.execPath, [__filename, s, h], { encoding: 'utf8', maxBuffer: 20e6, env: Object.assign({}, process.env, { FAR_COPY_DISK: path.join(dir, s + '.json') }) });
    const lines = r.stdout.split('\n').filter(l => /^  (ok|FAIL)/.test(l));
    n += lines.filter(l => /^  ok/.test(l)).length;
    console.log(s + '\n' + lines.join('\n'));
    if (r.status !== 0 || !lines.length) { bad++; if (!lines.some(l => /FAIL/.test(l))) console.log('  FAIL ' + s + ' ' + h + ' stopped: ' + r.stderr.slice(-600)); }
  }
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nfar-copy: ${n} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}
main().catch(e => { console.error(e.stack); process.exit(1); });
