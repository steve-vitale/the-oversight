#!/usr/bin/env node
// test-pantry-take.js: a take from Haven's stores says what it leaves Haven,
// in the evening header's own nights, and past the day's allowance someone
// at Haven who saw it says so by who they are (foodStore.js havenTakeWords,
// pantryTakeNote, pantryTakeOpen, pantryTakeJudge; game.js pantryNightsFor,
// takeFromPantry, takeFromPantryBulk). Agent decision 2026-12-24
// (OPEN-QUESTIONS.md), the coordinator's check 2 of the bedtime-bank drain
// (evidence/2026-12-24/bedtime-bank).
//
// Prepared scene (development seed 76106): the bearer at home in the hall,
// a pantry of plain dried meat, one villager standing beside them.
//  - the header's nights are what they were (pantryDaysEstimate factored,
//    not changed), and the take's words use the same nights;
//  - the day's allowance is a day's food (fullLine) plus the stores' plenty,
//    read at the first take, before the stores move;
//  - past it, the one who saw says the same line every time, trust -2, and
//    no die is cast; nobody near, nobody reacts; under it, nothing;
//  - a single big night no longer hides inside the 7-day average, and the
//    old 30% "Someone watches you load up" line is gone;
//  - a real save and Continue in a fresh process keeps the day's allowance
//    and what was taken; an old save without them loads clean.
// Usage: node scripts/test-pantry-take.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const clone = o => JSON.parse(JSON.stringify(o));

// A disk the real save writes to (the engine uses localStorage directly).
const blobs = new Map();
globalThis.localStorage = {
  get length() { return blobs.size; },
  key: i => [...blobs.keys()][i] ?? null,
  getItem: k => blobs.get(k) ?? null,
  removeItem: k => { blobs.delete(k); },
  setItem: (k, val) => { blobs.set(k, String(val)); },
};
const DISK = process.env.PT_DISK;

async function scene() {
  const Game = await K.load({ seed: 76106 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  const haven = (() => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = Game.tileAt(x, y); if (t && t.type === 'haven') return { x, y }; } return null; })();
  if (haven) { s.x = haven.x; s.y = haven.y; }
  s.insideHaven = true;
  s.inventory = (s.inventory || []).filter(i => !((i.kcalEach || 0) > 0));
  v.pantry = [{ name: 'Dried meat', kcalEach: 400, units: 125, kg: 0.2, foodState: 'smoked', edible: true, safe: true, spoilDay: (s.day || 1) + 60 }];
  s.kcal = 1600;
  // One villager stands beside the bearer in the hall.
  const wit = (v.roster || []).find(id => id !== Game.villagerId);
  s.mx = 5; s.my = 5;
  v.positions = { [wit]: { mx: 5, my: 6 } };
  return { Game, s, v, wit };
}

async function child() {
  const disk = JSON.parse(fs.readFileSync(DISK, 'utf8'));
  for (const [k, val] of Object.entries(disk.blobs)) blobs.set(k, val);
  const Game = await K.load({ seed: 76106 });
  const okLoad = Game.load(disk.key);
  const v = (Game.state || {}).village || {};
  const out = { loaded: okLoad === true, takeDay: v.takeDay || null, day: (Game.state.scholar || {}).day };
  if (out.loaded) {
    const rec = Game.pantryTakeOpen();
    out.afterOpen = clone(rec);
    out.note = Game.pantryTakeNote(disk.probe);
  }
  console.log('PT_CHILD ' + JSON.stringify(out));
}

async function main() {
  const { Game, s, v, wit } = await scene();
  const pantryKcal = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);

  // ---- the header's nights, factored, unchanged
  const oldEstimate = () => {
    const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
    const hist = v.burnHistory || [];
    if (!hist.length) { const pop = ((v.roster || []).length) || 12; return Math.floor(pk / Math.max(1, pop * 2000)); }
    const burn = Game.pantryNetBurn(); if (burn == null) return 999; return Math.floor(pk / burn);
  };
  const states = [[], [9000, 11000], [0, -500], [20000]];
  const same = states.every(h => { v.burnHistory = h.slice(); return Game.pantryDaysEstimate() === oldEstimate(); });
  ok('the header\'s nights are what they were (no history, a draw, covered, one day)', same);
  const pk0 = pantryKcal();
  v.burnHistory = [12000]; const one12 = Game.pantryNightsFor(pk0, 2000);
  v.burnHistory = [-1500]; const oneCov = Game.pantryNightsFor(pk0, 2000), oneCov2 = Game.pantryNightsFor(pk0, 1000);
  v.burnHistory = []; const oneNone = Game.pantryNightsFor(pk0, 2000), pop = ((v.roster || []).length) || 12;
  ok('one more mouth adds its draw to the measured one (12,000 + 2,000; covered by 1,500 then not; roster before history)',
    one12 === Math.floor(pk0 / 14000) && oneCov === Math.floor(pk0 / 500) && oneCov2 === 999 && oneNone === Math.floor(pk0 / (pop * 2000 + 2000)),
    [one12, oneCov, oneCov2, oneNone].join(','));
  v.burnHistory = [12000];
  const nightsNow = Game.pantryDaysEstimate();
  ok('scene: 50,000 kcal at a 12,000 draw is 4 nights', nightsNow === 4, String(nightsNow));
  ok('a take is priced in the same nights: "Haven has food for 4 nights; this leaves 3."',
    Game.havenTakeWords(12000) === 'Haven has food for 4 nights; this leaves 3.', Game.havenTakeWords(12000));
  ok('a take inside the night says so, never a decimal', Game.havenTakeWords(800) === "Haven has food for 4 nights; this takes less than a night of Haven's food.", Game.havenTakeWords(800));
  v.burnHistory = [-300];
  ok('Haven covering itself: no number', Game.havenTakeWords(800) === "Haven's people bring in what it eats.", Game.havenTakeWords(800));
  v.burnHistory = [12000];

  // ---- the day's allowance
  const fed = Game.fullLine();
  const realHead = Game.feedHeadroomKcal;
  Game.feedHeadroomKcal = () => 0;
  const n0 = Game.pantryTakeNote(2 * fed);
  ok('the allowance is two days of the bearer\'s food (a day eaten, a day carried) when the stores are not plentiful', n0 && n0.allow === 2 * fed && !n0.past && n0.mark === '', JSON.stringify(n0));
  const n1 = Game.pantryTakeNote(2 * fed + 400);
  ok('a take past it is marked before it is made, in its own words (Feed it keeps its own)', n1.past && n1.mark === 'More than your share for today', JSON.stringify(n1));
  Game.feedHeadroomKcal = () => 4000;
  ok('with plenty in the stores the allowance grows by the plenty', Game.pantryTakeNote(2 * fed + 400).allow === 2 * fed + 4000 && !Game.pantryTakeNote(2 * fed + 400).past);
  Game.feedHeadroomKcal = () => 0;

  // ---- the judgment, through the real takes
  const says = K.captureSays(Game);
  const trust0 = 40; v.trust = v.trust || {}; v.trust[Game.villagerId] = trust0;
  const base = { pantry: clone(v.pantry), kcal: s.kcal, inv: clone(s.inventory), trust: trust0 };
  const reset = () => { v.pantry = clone(base.pantry); s.kcal = base.kcal; s.inventory = clone(base.inv); v.trust[Game.villagerId] = base.trust; delete v.takeDay; v.takeHist = {}; v.giveHist = {}; v.takes = {}; v.gives = {}; for (const k of Object.keys(v)) if (/^theftConf/.test(k)) delete v[k]; says.length = 0; };
  const draws = () => { const real = Math.random; let n = 0; Math.random = function () { n++; return real.apply(this, arguments); }; return { done() { Math.random = real; return n; } }; };

  reset();
  Game.takeFromPantryBulk({ 0: Math.floor(2 * fed / 400) });
  ok('two days\' food: nobody says anything, trust stays', v.trust[Game.villagerId] === trust0 && !says.some(l => /\(Trust -2\.\)/.test(l)), JSON.stringify(says.slice(-3)));
  // A bank's night: 10,000 kcal in small takes, the 76106 drain (each take
  // under theftConfrontation's single-take bar, the 7-day rate under 3,000).
  reset();
  let line1 = null, trustAfter = null, nDraw = 0;
  for (let i = 0; i < 25; i++) {
    const d = draws(); const before = says.length; Game.takeFromPantry(0); const n = d.done();
    const said = says.slice(before).find(l => /\(Trust -2\.\)/.test(l));
    if (said && !line1) { line1 = said; nDraw = n; }
  }
  trustAfter = v.trust[Game.villagerId];
  const temper = Game.npcTemper(wit);
  const pool = ((((Game.data.tracks || {}).feed || {}).take || {}).lines || {})[temper] || (Game.data.tracks.feed.take.lines.default);
  const name = Game.displayName(wit);
  ok('10,000 kcal in one night: the 7-day average stays under its bar', Game.takeRate7(Game.villagerId) < 3000, String(Game.takeRate7(Game.villagerId)));
  ok('past the allowance the one who saw says so, by who they are, trust -2', !!line1 && line1.toLowerCase().indexOf(name.toLowerCase()) >= 0 && trustAfter === trust0 - 2, JSON.stringify({ line1, temper, trustAfter }));
  if (/^(A|An|The) /.test(name) && line1 && line1.indexOf(name) !== 0)
    ok('a stranger\'s description inside the sentence is lower case ("a person, maybe 60s")', line1.indexOf(name[0].toLowerCase() + name.slice(1)) > 0, line1);
  ok('their line is their temperament\'s, picked by the day, not a die', !!line1 && pool.some(p => line1.indexOf(p.split('{name}')[0].slice(0, 12)) >= 0 || line1.indexOf(p.split('{name}').slice(-1)[0].split('"')[0].slice(0, 10)) >= 0), JSON.stringify({ line1, pool }));
  ok('once a day: one line and one -2 however many takes follow', says.filter(l => /\(Trust -2\.\)/.test(l)).length === 1);
  ok('the old 30% line is gone', !says.some(l => /Someone watches you (load up|take food)/.test(l)));
  // The same situation, the same reaction.
  reset();
  let line2 = null;
  for (let i = 0; i < 25; i++) { const before = says.length; Game.takeFromPantry(0); const said = says.slice(before).find(l => /\(Trust -2\.\)/.test(l)); if (said && !line2) line2 = said; }
  ok('the same situation gives the same reaction', line2 === line1, JSON.stringify({ line1, line2 }));
  // No die in the judgment itself.
  reset();
  Game.takeFromPantryBulk({ 0: Math.floor(2 * fed / 400) });
  const d1 = draws(); const r = Game.pantryTakeJudge(4000, false); const n1d = d1.done();
  ok('the judgment draws no random number', r && r.past && r.by === wit && n1d === 0, JSON.stringify({ r, n1d }));
  // Nobody near: nobody reacts.
  reset();
  const pos = v.positions; v.positions = {};
  for (let i = 0; i < 25; i++) Game.takeFromPantry(0);
  ok('nobody near: no line, no trust change, counted alone', v.trust[Game.villagerId] === trust0 && !says.some(l => /\(Trust -2\.\)/.test(l)) && v.takeJudge.alone >= 1, JSON.stringify(v.takeJudge));
  v.positions = pos;
  // From afar (the System's reach) nobody in the hall sees the hand that takes.
  reset();
  const realAccess = Game.havenStoresAccess;
  Game.takeFromPantryBulk({ 0: Math.floor(2 * fed / 400) });
  Game.havenStoresAccess = () => 'remote';
  try { for (let i = 0; i < 12; i++) Game.takeFromPantry(0); } finally { Game.havenStoresAccess = realAccess; }
  ok('taken from afar: nobody in the hall reacts, counted away', v.trust[Game.villagerId] === trust0 && !says.some(l => /\(Trust -2\.\)/.test(l)) && v.takeJudge.away >= 1, JSON.stringify(v.takeJudge));
  // A confrontation already spoken is not repeated.
  reset();
  Game.takeFromPantryBulk({ 0: 30 });
  const conf = says.filter(l => /More than your share|that's hoarding|taking double/.test(l)).length;
  const ours = says.filter(l => /\(Trust -2\.\)/.test(l)).length;
  ok('one big grab: one voice, not two', conf + ours === 1, JSON.stringify(says.slice(-4)));

  // ---- save and Continue mid-day, in a fresh process
  reset();
  Game.feedHeadroomKcal = () => 1000;
  Game.takeFromPantryBulk({ 0: 3 });
  const rec0 = clone(v.takeDay);
  Game.feedHeadroomKcal = realHead;
  ok('scene: a first take opened the day', rec0 && rec0.taken === 1200 && rec0.allow === 2 * fed + 1000, JSON.stringify(rec0));
  blobs.clear();
  const saved = Game.save();
  const key = Game.state.runKey;
  ok('real save writes the expedition', saved === true && blobs.has(key));
  const tmp = fs.mkdtempSync(path.join(process.env.TMP || os.tmpdir(), 'pantry-take-'));
  const run = (blobsObj, probe) => {
    const f = path.join(tmp, 'disk-' + Math.random().toString(36).slice(2) + '.json');
    fs.writeFileSync(f, JSON.stringify({ blobs: blobsObj, key, probe }));
    const out = execFileSync(process.execPath, [__filename], { env: { ...process.env, PT_DISK: f }, encoding: 'utf8', maxBuffer: 1 << 26 });
    const row = out.split(/\r?\n/).find(l => l.startsWith('PT_CHILD '));
    return row ? JSON.parse(row.slice(9)) : { loaded: false, raw: out.slice(-400) };
  };
  const disk = Object.fromEntries(blobs);
  const c1 = run(disk, rec0.allow - rec0.taken + 400);
  ok('Continue in a fresh process keeps the day\'s allowance and what was taken', c1.loaded && c1.takeDay && c1.takeDay.allow === rec0.allow && c1.takeDay.taken === rec0.taken && c1.afterOpen.allow === rec0.allow, JSON.stringify(c1));
  ok('after Continue the next take is judged against the same day', c1.note && c1.note.past === true && c1.note.taken === rec0.taken, JSON.stringify(c1.note));
  const oldDisk = clone(disk);
  const blob = JSON.parse(oldDisk[key]);
  const strip = o => { if (o && typeof o === 'object') { delete o.takeDay; delete o.takeJudge; for (const k of Object.keys(o)) strip(o[k]); } };
  strip(blob);
  oldDisk[key] = JSON.stringify(blob);
  const c2 = run(oldDisk, 400);
  ok('an old save without the fields loads clean and opens a new day', c2.loaded && !c2.takeDay && c2.afterOpen && c2.afterOpen.taken === 0 && c2.afterOpen.allow > 0 && c2.note && !c2.note.past, JSON.stringify(c2));
  // ---- Feed it from the stores is a take, counted once (the gate is
  // prepared: the stores here are not plentiful, and the gate is not what
  // is under test; the draw and the count are the real feedIt's).
  {
    const realGate = Game.feedGate, realOpts = Game.feedOptions;
    v.pantry = [{ name: 'Dried meat', kcalEach: 400, units: 125, kg: 0.2, foodState: 'smoked', edible: true, safe: true, spoilDay: (s.day || 1) + 60 }];
    v.takeDay = null; v.fedDay = {};
    Game.feedGate = () => ({ ok: true, from: 'pantry', room: 100000 });
    Game.feedOptions = () => [{ id: 'none-such', kind: 'ability', kcal: 2000 }];
    let r1, r2;
    try {
      const p0 = pantryKcal();
      r1 = Game.feedIt('player', 'none-such');
      const paid = p0 - pantryKcal();
      const recF = Game.pantryTakeNote(0);
      ok('the bearer\'s Feed it from the stores counts toward the day\'s takes, once', paid >= 1800 && recF && recF.taken === paid && v.takeDay && v.takeDay.taken === paid, JSON.stringify({ paid, recF, r1 }));
      const before = v.takeDay.taken, p1 = pantryKcal();
      Game.takeFromPantry(0);
      ok('a take after it adds only its own food', v.takeDay.taken === before + (p1 - pantryKcal()), JSON.stringify(v.takeDay));
      const npc = (v.roster || []).find(id => id !== Game.villagerId && id !== wit) || wit;
      const before2 = v.takeDay.taken;
      r2 = Game.feedIt(npc, 'none-such');
      ok('a resident\'s own Feed it is not the bearer\'s take', v.takeDay.taken === before2, JSON.stringify({ r2, td: v.takeDay }));
    } finally { Game.feedGate = realGate; Game.feedOptions = realOpts; }
  }

  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { console.warn('cleanup', e.message); }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

(DISK ? child() : main()).catch(e => { console.error(e); process.exit(1); });
