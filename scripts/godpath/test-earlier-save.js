#!/usr/bin/env node
'use strict';
// test-earlier-save.js (quick): a save that cannot be read costs one save, not
// the run (docs/TIME-SETTLEMENT.md, The save before this one). Every reload is
// a fresh process that gets only the bytes left on "disk". What happened before
// the app was closed is played in one process, a new run on a cleared disk each
// time: a load apiece was half this test's minutes (w16 2026-12-27).
//   node scripts/godpath/test-earlier-save.js [scenario]
const K = require('./lib'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const RUN = 'scattering-save-v1-', COPY = 'scattering-earlier-save-', ASIDE = 'scattering-save-quarantine-scattering-save-v1-';
const DISK = process.env.EARLIER_SAVE_DISK;
const blobs = new Map();
let limit = Infinity, onWrite = null;
const used = () => { let n = 0; for (const [k, v] of blobs) n += k.length + v.length; return n; };
globalThis.localStorage = {
  get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, removeItem: k => { blobs.delete(k); },
  setItem(k, v) { v = String(v); const was = blobs.has(k) ? k.length + blobs.get(k).length : 0; if (used() - was + k.length + v.length > limit) throw Error('QuotaExceededError (prepared)'); blobs.set(k, v); if (onWrite) onWrite(k, v); },
};
const runKey = () => [...blobs.keys()].find(k => k.startsWith(RUN)) || ([...blobs.keys()].find(k => k.startsWith(COPY)) || '').slice(COPY.length);
const get = () => { for (const [k, v] of JSON.parse(fs.readFileSync(DISK, 'utf8'))) blobs.set(k, v); };
const break1 = { corrupt: v => v.slice(0, v.length >> 1) + '\u0000' + v.slice((v.length >> 1) + 40), truncated: v => v.slice(0, v.length >> 1), empty: () => '', 'not-a-save': () => '{"hello":1}', 'part-missing': v => { const s = JSON.parse(v); delete s.scholar; return JSON.stringify(s); } };
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m + (x === undefined ? '' : ' :: ' + JSON.stringify(x))); } };

// Three committed saves of one run: day 5, then day 6, then day 7.
let game = null;
async function play(days) {
  const G = game || (game = await K.load({ seed: 7 })); K.newRun(G);
  for (const d of days || [5, 6, 7]) { G.state.scholar.day = d; if (G.save() !== true) throw Error('prepared save failed'); }
  return G;
}
const reload = async () => { get(); return K.load({ seed: 7 }); };
const list = G => G.listSaves({ includeStale: true });

const first = { // what happened before the app was closed
  async plain() { await play(); },
  async night() {
    const G = await play([5]), s = G.state.scholar, wrote = [];
    s.dayTicks = 511; s.actionClock = 0; G.dayPart = 3; s.kcal = 2400; s.hydration = 100; s.health = 100;
    G.save();
    const pre = G.progDaily, post = G.overtimeTick;
    G.progDaily = function () { const r = pre.apply(this, arguments); this.state.probe = { pre: 1 }; this.save(); return r; };
    G.overtimeTick = function () { const r = post.apply(this, arguments); (this.state.probe = this.state.probe || {}).post = 1; this.save(); return r; };
    onWrite = (k, v) => { if (k.startsWith(COPY) || k.startsWith(RUN)) wrote.push(JSON.parse(v)); };
    try { G.tickAction(1); G.save(); } finally { G.progDaily = pre; G.overtimeTick = post; }
    ok(wrote.length >= 3 && wrote.some(w => w.probe), 'a night was slept and saved', wrote.length);
    ok(wrote.every(w => !!(w.probe || {}).pre === !!(w.probe || {}).post), 'neither the save nor its copy ever holds the middle of a night');
  },
  async ended() {
    const G = await play(), k = runKey(), old = blobs.get(COPY + k);
    ok(!!old, 'the run had an earlier copy');
    G.wipe();
    ok(!blobs.has(COPY + k) && !blobs.has(k), 'the end of a run takes its earlier copy with it');
    blobs.set(COPY + k, old); // as if the phone had failed to remove it
  },
  async deletedDamaged() {
    const G = await play(), k = runKey(), old = blobs.get(COPY + k);
    blobs.set(k, 'x'); list(G); G.deleteSave(k);
    ok(!blobs.has(COPY + k), 'deleting a damaged run takes its earlier copy too');
    blobs.set(COPY + k, old);
  },
  async wipedAll() { const G = await play(); blobs.set(COPY + 'forgotten', '{}'); /* a run the index lost */ G.wipeAllSaves(); ok(![...blobs.keys()].some(k => k.startsWith(COPY) || k.startsWith(RUN)), 'wiping every save takes the copies'); },
  async newRun() {
    const G = await play(), k = runKey(); K.newRun(G);
    ok(blobs.has(k) && !blobs.has(COPY + k), 'a new run leaves the old run its save, not its earlier copy');
    blobs.set(k, 'x');
  },
  async newRunBesideDamaged() { // only the copy is left of the first run when a second begins
    const G = await play(), k = runKey(); blobs.set(k, 'x'.repeat(50));
    K.newRun(G); G.state.scholar.day = 2; G.save(); G.save();
    ok(G.state.runKey !== k && blobs.has(COPY + k), 'a new run leaves the copy that is all that is left of another');
  },
  async fullBesideDamaged() { // and when the second needs the room
    const G = await play(), k = runKey(); blobs.set(k, 'x'.repeat(50));
    K.newRun(G); G.state.scholar.day = 2; G.save(); G.save();
    const own = COPY + G.state.runKey;
    ok(blobs.has(COPY + k) && blobs.has(own), 'the second run has a spare, the first only its copy');
    limit = used() + 100; G.state.big = 'y'.repeat(5000); G.state.scholar.day = 3;
    ok(G.save() === true && !blobs.has(own) && blobs.has(COPY + k), 'a full store takes the spare, never the copy that is the run');
    limit = used(); G.state.big = 'y'.repeat(20000);
    ok(G.save() === false && blobs.has(COPY + k) && JSON.parse(blobs.get(G.state.runKey)).scholar.day === 3, 'with no spare left the save fails and says so, and both runs keep what they had');
    limit = Infinity;
  },
  async playedOn() { // the bytes went bad while the run was still open
    const G = await play(), k = runKey(); blobs.set(k, 'x'.repeat(50)); G.state.scholar.day = 8;
    ok(G.save() === true, 'a damaged save on disk never stops the next one');
    ok(JSON.parse(blobs.get(COPY + k)).scholar.day === 6, 'damaged bytes never replace the good copy');
    ok([...blobs].some(([a, b]) => a.startsWith(ASIDE) && b === 'x'.repeat(50)), 'the damaged bytes are set aside before they are written over');
    const half = JSON.parse(blobs.get(k)); delete half.village; blobs.set(k, JSON.stringify(half)); G.state.scholar.day = 9;
    ok(G.save() === true && JSON.parse(blobs.get(COPY + k)).scholar.day === 6 && JSON.parse(blobs.get(k)).scholar.day === 9, 'nor does a save with a part missing');
    ok(G.takeQuarantineNotice() === null, 'nothing was lost, so nothing is announced');
  },
  async otherTab() {
    const G = await play(), k = runKey(); G.state.saveSeq = 1; blobs.set(k, '');
    ok(G.save() === 'stale', 'an older tab cannot write over a run whose newer copy is known');
  },
  async full() {
    const G = await play([5]), k = runKey(), warn = console.warn, said = []; console.warn = (...a) => said.push(a.join(' '));
    const size = () => JSON.stringify(G.state).length;
    blobs.delete(COPY + k); limit = used() + 2000; G.state.scholar.day = 6;
    ok(G.save() === true && !blobs.has(COPY + k) && JSON.parse(blobs.get(k)).scholar.day === 6, 'no room for a copy: the save itself still succeeds');
    G.state.scholar.day = 7; G.save();
    ok(said.filter(s => /no room to keep/.test(s)).length === 1, 'the missing copy is reported once, not at every save', said);
    limit = Infinity; G.state.scholar.day = 8; G.save();
    ok(blobs.has(COPY + k), 'with room again the copy is kept again');
    limit = used() + 100; G.state.big = 'y'.repeat(5000); G.state.scholar.day = 9;
    ok(G.save() === true && JSON.parse(blobs.get(k)).scholar.day === 9 && !blobs.has(COPY + k), 'a save that needs the room takes it from the copy');
    ok(list(G).length === 1 && list(G)[0].day === 9, 'and it is listed');
    limit = Infinity; delete G.state.big; G.state.scholar.day = 10; G.save(); G.state.scholar.day = 11; G.save();
    const before = [blobs.get(k), blobs.get(COPY + k)]; limit = used(); G.state.big = 'y'.repeat(size() * 3); G.state.scholar.day = 12;
    ok(G.save() === false && blobs.get(k) === before[0] && blobs.get(COPY + k) === before[1], 'a save that cannot fit at all fails as before and costs neither the save nor the copy');
    console.warn = warn; limit = Infinity;
  },
};
const then = { // a fresh process opens what is left
  async readable(G) { const l = list(G); ok(l.length === 1 && !l[0].earlier && l[0].day === 7, 'a save that can be read is offered as it is', l); ok(G.load(runKey()) && G.state.scholar.day === 7, 'and it is the one that loads'); },
  async earlier(G, how) {
    const k = runKey(), bytes = blobs.get(k), copy = blobs.get(COPY + k), a = list(G), n = G.takeQuarantineNotice(), b = list(G);
    ok(a.length === 1 && a[0].earlier === true && a[0].day === 6, how + ': the save before it is offered, with its own day', a);
    ok(b.length === 1 && b[0].earlier === true && b[0].day === 6, how + ': still offered at the next look', b);
    ok(!!n && n.key === k, how + ': the damage is announced', n);
    if (bytes) ok([...blobs].some(([x, v]) => x.startsWith(ASIDE) && v === bytes) && a[0].setAside, how + ': the damaged save is set aside byte for byte');
    else ok(!a[0].setAside, how + ': nothing is claimed to be set aside');
    ok(G.load(k) === true && G.state.scholar.day === 6 && G.state.saveSeq === JSON.parse(copy).saveSeq, how + ': Continue opens that whole save');
    G.state.scholar.day = 8; ok(G.save() === true, how + ': the run saves again');
    const c = list(G); ok(c.length === 1 && !c[0].earlier && c[0].day === 8, how + ': and is an ordinary save again', c);
    blobs.set(k, ''); const d = list(G); ok(d.length === 1 && d[0].earlier && !d[0].setAside, how + ': emptied later, the older set-aside bytes are not claimed for it', d);
  },
  async none(G, how) { const k = runKey(), l = list(G); ok(!l.length && !G.load(k), how + ': nothing is offered and nothing loads', l); },
  async onlyNew(G) { const old = [...blobs].find(([k, v]) => k.startsWith(RUN) && v === 'x')[0], l = list(G); ok(l.length === 1 && l[0].key !== old && !l[0].earlier && !G.load(old), 'with a new run begun, a damaged old one has no copy to come back from', l); },
  async bothRuns(G, how) {
    const l = list(G), old = l.find(s => s.earlier), now = l.find(s => !s.earlier);
    ok(l.length === 2 && old && old.day === 6 && now, how + ': both runs are offered, the damaged one from its copy', l);
    ok(G.load(old.key) && G.state.scholar.day === 6, how + ': and it opens');
  },
  async bothBad(G) {
    const k = runKey(), bytes = blobs.get(k), l = list(G), n = G.takeQuarantineNotice();
    ok(!l.length && !G.load(k), 'both damaged: no expedition is offered', l);
    ok(!!n && [...blobs].some(([x, v]) => x.startsWith(ASIDE) && v === bytes), 'both damaged: it is announced and set aside');
  },
  async newer(G) { const k = runKey(), l = list(G); ok(l.length === 1 && l[0].stale && !l[0].earlier && !G.load(k), 'a save from a newer version is left alone, never answered with an earlier copy', l); },
  async lostIndex(G) { const l = list(G); ok(l.length === 1 && l[0].earlier && l[0].day === 6 && G.load(l[0].key), 'the copy is found even when the index is gone', l); },
};
const cur = f => () => { const k = runKey(); blobs.set(k, f(blobs.get(k))); };
const SCENES = {
  readable: ['plain', null, 'readable'], night: ['night'], 'played-on': ['playedOn'], 'other-tab': ['otherTab'], full: ['full'], 'wiped-all': ['wipedAll'],
  ended: ['ended', null, 'none'], 'deleted-damaged': ['deletedDamaged', null, 'none'], 'new-run': ['newRun', null, 'onlyNew'], 'new-run-beside-damaged': ['newRunBesideDamaged', null, 'bothRuns'], 'full-beside-damaged': ['fullBesideDamaged', null, 'bothRuns'],
  'both-bad': ['plain', () => { const k = runKey(); blobs.set(k, 'x'); blobs.set(COPY + k, blobs.get(COPY + k).slice(0, 500)); }, 'bothBad'],
  newer: ['plain', cur(v => JSON.stringify(Object.assign(JSON.parse(v), { version: 999 }))), 'newer'],
  'lost-index': ['plain', () => { blobs.delete(runKey()); blobs.delete('scattering-saves-index'); }, 'lostIndex'],
};
for (const [how, f] of Object.entries(break1)) SCENES[how] = ['plain', cur(f), 'earlier'];

// Every scene's before, one after another. 'full' leads: a missing copy is
// reported once a session, and it counts the report.
async function before(dir, names) {
  for (const s of names.filter(n => n === 'full').concat(names.filter(n => n !== 'full'))) {
    blobs.clear(); limit = Infinity; onWrite = null;
    console.log('SCENE ' + s);
    await first[SCENES[s][0]]();
    if (SCENES[s][1]) SCENES[s][1]();
    fs.writeFileSync(path.join(dir, s + '.json'), JSON.stringify([...blobs]));
    console.log('PLAYED ' + s);
  }
}

async function main() {
  const [scene, half] = process.argv.slice(2);
  if (scene === '--before') { await before(half, process.argv.slice(4)); process.exit(fail ? 1 : 0); }
  if (half === 'after') { await then[SCENES[scene][2]](await reload(), scene); process.exit(fail ? 1 : 0); }
  let bad = 0, n = 0;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'earlier-save-')), names = scene ? [scene] : Object.keys(SCENES);
  const child = (args, disk) => cp.spawnSync(process.execPath, [__filename, ...args], { encoding: 'utf8', maxBuffer: 20e6, env: Object.assign({}, process.env, { EARLIER_SAVE_DISK: disk }) });
  const told = (what, out, r, needed) => {
    const lines = out.split('\n').filter(l => /^  (ok|FAIL)/.test(l));
    n += lines.filter(l => /^  ok/.test(l)).length; bad += lines.filter(l => /^  FAIL/.test(l)).length;
    if (lines.length) console.log(what + '\n' + lines.join('\n'));
    if (needed && !lines.length) { bad++; console.log('  FAIL ' + what + ': no check ran' + (r.stderr ? ' :: ' + r.stderr.slice(-600) : '')); }
    else if (r.status !== 0 && !lines.some(l => /FAIL/.test(l))) { bad++; console.log('  FAIL ' + what + ' stopped: ' + r.stderr.slice(-600)); }
  };
  const b = child(['--before', dir, ...names], '');
  for (const s of names) {
    const part = (b.stdout.split('SCENE ' + s + '\n')[1] || '').split('\nSCENE ')[0], played = part.includes('PLAYED ' + s);
    told(s, part, { status: played ? 0 : 1, stderr: b.stderr }, !SCENES[s][2]);
    if (SCENES[s][2] && played) { const r = child([s, 'after'], path.join(dir, s + '.json')); told(s, r.stdout, r, true); }
  }
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nearlier-save: ${n} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}
main().catch(e => { console.error(e.stack); process.exit(1); });
