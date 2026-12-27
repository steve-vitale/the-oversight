#!/usr/bin/env node
// test-trust-screen.js: a trust change printed as a number in a log line is
// said in words where the line reaches a screen (systemFeed.js screenWords,
// coordinator 2026-12-25). The log keeps the number. Every trust-number form
// found in src goes through the converter and no digit may survive next to
// "trust"; a line whose numbers are not trust comes through unchanged; the
// missed list still ranks on the original line.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./lib');
const T = K.reporter('test-trust-screen');
const ROOT = path.resolve(__dirname, '..', '..');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7), narration: true });
  K.newRun(G);
  const W = t => G.screenWords(t);
  const left = /\b[Tt]rust( (in|with) [^:()]{1,40}:)? ?[+\u2212-]?\s?\d/;

  T.section('1. every trust-number form in src');
  const FORM = /[Tt]rust (?:(?:in|with) [^:()`'"]{1,40}: )?[+\u2212-]\s?(?:\d|\$\{)/;
  const dir = path.join(ROOT, 'src', 'js');
  let n = 0, bad = [];
  for (const f of fs.readdirSync(dir).filter(x => /\.js$/.test(x))) {
    fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).forEach((line, i) => {
      if (/^\s*\/\//.test(line) || !FORM.test(line)) return;
      for (const sign of ['+', '-']) {
        const text = line.replace(/\$\{[^}]*\}/g, '7').replace(/([Tt]rust [+\u2212-])7/g, '$1' + (sign === '-' ? '6' : '9'));
        n++;
        const out = W(text);
        if (left.test(out)) bad.push(`${f}:${i + 1}: ${out.trim().slice(0, 160)}`);
      }
    });
  }
  T.ok(`forms found in src (${n / 2} lines)`, n >= 200, String(n / 2));
  T.ok('no digit survives next to trust after the converter', bad.length === 0, bad.slice(0, 5).join(' | '));

  T.section('2. the known forms, by example');
  T.ok('"(Trust +5.)" -> "(Trust grows a little.)"', W('They count it. (Trust +5.)') === 'They count it. (Trust grows a little.)', W('They count it. (Trust +5.)'));
  T.ok('"Trust -20." -> "Trust falls."', W('Caught red-handed! Trust -20.') === 'Caught red-handed! Trust falls.', W('Caught red-handed! Trust -20.'));
  T.ok('"trust +3 with each" keeps the rest', W('(Trust +3 with each, 1,000 kcal.)') === '(Trust grows a little with each, 1,000 kcal.)', W('(Trust +3 with each, 1,000 kcal.)'));
  T.ok('"(aid, trust -15)" lower case', W('REFUSED the call (aid, trust -15).') === 'REFUSED the call (aid, trust falls).', W('REFUSED the call (aid, trust -15).'));
  T.ok('"(Trust in you: -8.)"', W('They were there. (Trust in you: -8.)') === 'They were there. (Trust in you falls.)', W('They were there. (Trust in you: -8.)'));
  T.ok('a minus sign (U+2212) too', !left.test(W('trust \u221212')), W('trust \u221212'));

  T.section('3. other numbers come through unchanged');
  for (const s of ['Village meal at Ashford: +400 kcal.', 'The speaker laughs. (Tension +10.)', 'returns hurt (health 45/100)', 'Trust is slow here; 3 days at least.', 'Donated a fish (+250 kcal). They will remember this.', 'Day 4 · 12 people'])
    T.ok(`unchanged: "${s}"`, W(s) === s, W(s));
  T.ok('mixed: the trust number goes, the kcal stays', W('2,000 kcal walks to their fire. (Trust +8.)') === '2,000 kcal walks to their fire. (Trust grows.)', W('2,000 kcal walks to their fire. (Trust +8.)'));

  T.section('3b. a choice card names its trust cost in words');
  const stake = G.challengeStake({ trust: 3, kcal: -250, trauma: 3 }, {});
  T.ok('"trust grows a little", the kcal and trauma unchanged', /trust grows a little/.test(stake) && !left.test(stake) && /-250 kcal|−250 kcal/.test(stake) && /3 trauma/.test(stake), stake);
  T.ok('a fall too', /trust falls a little/.test(G.challengeStake({ trust: -2 }, {})), G.challengeStake({ trust: -2 }, {}));
  T.section('4. the log keeps the number; the missed list ranks on it');
  const line = 'Vera was hurt in the raid while you were away. (Trust -6.)';
  G.say(line);
  const e = (G.log || [])[G.log.length - 1];
  T.ok('the log entry keeps "(Trust -6.)"', String((e && e.text) || e).includes('(Trust -6.)'), JSON.stringify(e));
  const mw = G.missWeight;
  const seen = [];
  G.missWeight = function (t) { seen.push(t); return mw.call(this, t); };
  let r;
  try { r = G.missedTake(null, 5, 'night'); } finally { G.missWeight = mw; }
  T.ok('missWeight read the original line', seen.some(t => t.includes('(Trust -6.)')), JSON.stringify(seen.slice(-3)));
  const shown = (r.top || []).concat(r.rest || []);
  T.ok('and the list shows it in words', shown.some(t => t.includes('(Trust falls a little.)')) && !shown.some(t => left.test(t)), JSON.stringify(shown));
  T.ok('playShow says it in words', G.playShow([{ text: line, e }], 'place').includes('(Trust falls a little.)'));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
