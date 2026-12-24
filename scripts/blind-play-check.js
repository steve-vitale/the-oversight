#!/usr/bin/env node
// blind-play-check.js: the two proofs for scripts/blind-play.js (w11
// 2026-12-23). Real browser; on no check list (it needs PLAYWRIGHT/CHROME).
//
// 1. Neutral: the same commands give the same saved game with and without
//    the operator logger. Three sessions of one seed and one command script
//    (title screen to day 2's night): A without the logger, B with it, C
//    without it again. A against C is the noise floor (it must be empty for
//    the claim to mean anything); A against B must be empty too. The script
//    must reach day 2, or the check fails as vacuous.
// 2. Leak: everything the player was shown, in all three sessions, is a
//    line from blind-play's fixed list (screenshot paths, ok, noted,
//    running/ended, the five questions); no word of the page's own text
//    (as the operator log saw it) appears in it unless it is in that fixed
//    list; the player's folder holds only screenshots. A control feeds a
//    line of page text through the same check and must be caught.
//
//   PLAYWRIGHT=<playwright package> CHROME=<chromium exe> node scripts/blind-play-check.js [--seed 101]
'use strict';
const fs = require('fs');
const path = require('path');
const BP = require('./blind-play');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const SEED = String(arg('seed', '101'));
let pass = 0, fail = 0;
const ok = (name, cond, info) => { if (cond) { pass++; console.log('ok   ' + name); } else { fail++; console.log('FAIL ' + name + (info === undefined ? '' : ' — ' + JSON.stringify(info).slice(0, 600))); } };

// Title screen to the second night, as a player would press it (390x844).
const SCRIPT = [
  ['tap', 195, 316], ['tap', 195, 381], ['tap', 100, 570], ['tap', 195, 372],
  ['tap', 195, 220], ['tap', 195, 330], ['tap', 195, 730], ['swipe', 195, 700, 195, 200], ['tap', 195, 520], ['tap', 195, 680], ['tap', 195, 800],
  ['type', 'Check run'], ['tap', 195, 294], ['tap', 195, 554], ['tap', 195, 376], ['tap', 195, 480],
  ['tap', 195, 745], ['tap', 195, 490], ['tap', 195, 553], ['tap', 195, 612], ['tap', 325, 800], ['tap', 195, 393], ['tap', 195, 796], ['tap', 195, 745],
  ['tap', 285, 560], ['tap', 195, 745], ['tap', 195, 468], ['tap', 195, 570], ['tap', 325, 800], ['tap', 195, 796], ['tap', 195, 745],
  ['back'], ['tap', 5, 5],
];
const ANSWER = 'check answer';

function rmrf(p) { fs.rmSync(p, { recursive: true, force: true }); }
async function session(name, noLog, script = SCRIPT) {
  rmrf(path.join(BP.ODIR, name)); rmrf(path.join(BP.PDIR, name));
  const shown = [];
  const cmd = async (args) => { const o = await BP.run(args); shown.push(o); return o; };
  const up = await cmd(['start', name, '--seed', SEED].concat(noLog ? ['--no-log'] : []));
  if (up.trim() !== BP.SAY.started) throw Error('session ' + name + ' did not start; see its daemon.log');
  for (const step of script) {
    // An action that ends the day says ok and asks at once; a blocked one
    // only asks, and is pressed again once the questions are answered.
    let o = await cmd(step.map(String)), done = o.startsWith(BP.SAY.ok + '\n');
    for (let guard = 0; guard < 12 && o.includes(BP.SAY.ask); guard++) {
      const pending = o.split('\n').map(l => /^([1-5])\. /.exec(l)).filter(Boolean).map(m => m[1]);
      o = await cmd(['answer', pending[0], ANSWER + ' ' + pending[0]]);
      if (!o.includes(BP.SAY.ask) && !done) { o = await cmd(step.map(String)); done = o.startsWith(BP.SAY.ok + '\n'); }
    }
    await cmd(['look']);
  }
  await cmd(['note', 'a check note']);
  await cmd(['status']);
  const saves = (await BP.request(name, { verb: '__saves' })).saves || {};
  await cmd(['stop']);
  return { shown: shown.join(''), saves };
}
function diff(a, b, at = '', out = []) {
  if (out.length > 20) return out;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || (a === null) !== (b === null)) { out.push(at || '/'); return out; }
  if (a && typeof a === 'object') { for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) diff(a[k], b[k], at + '/' + k, out); return out; }
  if (a !== b) out.push(at || '/');
  return out;
}
const parse = saves => { const o = {}; for (const [k, v] of Object.entries(saves)) { try { o[k] = JSON.parse(v); } catch (e) { o[k] = v; } } return o; };

(async () => {
  const A = await session('neutral-a', true);
  const B = await session('neutral-b', false);
  const C = await session('neutral-c', true);
  // Control: drop one real press (Day 1's cautious taste) and the saved game
  // must differ, or the comparison could not see a change at all.
  const D = await session('neutral-d', true, SCRIPT.filter(st => !(st[0] === 'tap' && st[1] === 195 && st[2] === 393)));
  const pa = parse(A.saves), pb = parse(B.saves), pc = parse(C.saves);
  const sum = p => Object.keys(p).map(k => k + (p[k] && p[k].scholar ? ' day ' + p[k].scholar.day + ' kcal ' + Math.round(p[k].scholar.kcal) : ''));
  console.log('A', JSON.stringify(sum(pa))); console.log('B', JSON.stringify(sum(pb))); console.log('C', JSON.stringify(sum(pc)));
  const L = fs.readFileSync(path.join(BP.ODIR, 'neutral-b', 'operator.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const days = L.filter(r => r.kind === 'snapshot').map(r => r.day);
  ok('the script reaches day 2 or later (not vacuous)', Math.max(0, ...days) >= 2, days);
  ok('a saved game exists', Object.keys(pa).some(k => /^scattering-save-/.test(k)), Object.keys(pa));
  ok('noise floor: the same commands without the logger give the same saved game twice', diff(pa, pc).length === 0, diff(pa, pc));
  ok('neutral: with the logger the saved game is the same', diff(pa, pb).length === 0, diff(pa, pb));
  ok('neutral control: one press fewer gives a different saved game', diff(pa, parse(D.saves)).length > 0);
  ok('the logged session answered the day\'s questions (they gate the run)', L.filter(r => r.kind === 'answer').length >= 5, L.filter(r => r.kind === 'answer').length);

  // Leak.
  const fixed = new Set();
  for (const l of Object.values(BP.SAY).concat(BP.QUESTIONS)) for (const w of l.toLowerCase().match(/[a-z]{5,}/g) || []) fixed.add(w);
  const pageWords = new Set();
  for (const r of L) for (const t of [r.screenText || ''].concat((r.offers || []).map(o => o.text || ''))) for (const w of t.toLowerCase().match(/[a-z]{5,}/g) || []) if (!fixed.has(w)) pageWords.add(w);
  ok('the operator log saw page text to check against', pageWords.size > 50, pageWords.size);
  const leakCheck = shown => {
    const bad = [];
    for (const line of shown.split('\n').filter(Boolean)) {
      if (!BP.playerLineOk(line)) bad.push('not a fixed line: ' + line.slice(0, 80));
      const lw = line.replace(/^[A-Za-z]:\/\S+$/, '').toLowerCase().match(/[a-z]{5,}/g) || [];
      for (const w of lw) if (pageWords.has(w)) bad.push('page word "' + w + '" in: ' + line.slice(0, 80));
    }
    return bad;
  };
  for (const [n, s] of [['A', A], ['B', B], ['C', C], ['D', D]]) ok(`leak: session ${n} showed the player only fixed lines, no page words`, leakCheck(s.shown).length === 0, leakCheck(s.shown).slice(0, 5));
  const sample = (L.find(r => (r.screenText || '').length > 40) || {}).screenText || '';
  ok('leak control: a line of page text fed through the same check is caught', leakCheck(sample.slice(0, 80)).length > 0, sample.slice(0, 80));
  const files = fs.readdirSync(path.join(BP.PDIR, 'neutral-b'));
  ok('the player\'s folder holds only screenshots', files.length > 0 && files.every(f => /^screen-\d{5}\.png$/.test(f)), files.filter(f => !/^screen-\d{5}\.png$/.test(f)));
  const lines = B.shown.split('\n').filter(Boolean);
  ok('the player saw screenshot paths, ok lines and the questions', lines.some(l => /screen-\d{5}\.png$/.test(l)) && lines.includes(BP.SAY.ok) && lines.some(l => l === '1. ' + BP.QUESTIONS[0]), lines.slice(0, 8));
  console.log(`blind-play-check: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
