'use strict';
// node expose.js <root before> <root after> <seed> <policy> <days>: in the code BEFORE, how often each change would have acted. Read only.
const path = require('path'), fs = require('fs'); const [root, after, seedS, pol, daysS] = process.argv.slice(2);
const src = r => fs.readFileSync(path.join(r, 'src/js/truth.js'), 'utf8').replace(/\r/g, '');
const cg = JSON.parse(fs.readFileSync(path.join(after, 'src/data/characterGen.json'), 'utf8'));
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error(a); return s.slice(i, j + b.length); };
const old = Function(cut(src(root), 'const OCC_DOMAINS', 'return null;\n  };') + ';return {occDomain,OCC_DOMAINS};')();
const now = Function('Game', cut(src(after), 'const OCC_DOMAINS', 'const occDomain = (name) => occFacts(name).domain;') + ';return {occDomain,occFacts,TELL_WORDS};')({ data: { characterGen: cg } });
process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const N = { workLies: 0, workLiesOtherKind: 0, watched: 0, watchedOther: 0, stories: 0, storyAgain: 0, presses: 0, pressWithRepeat: 0, pressCoverOfOther: 0, aloud: 0, aloudOwnNote: 0, confessed: 0 }, ex = {}, pressed = new Set();
  const note = (k, t) => { (ex[k] = ex[k] || []).length < 8 && ex[k].push('d' + ((G.state.scholar || {}).day || 0) + ' ' + t); };
  const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { return f.call(this, o, arguments); }; };
  const own = e => /own story(?: \[(\w+)\])? \(day/.test(String(e)), bare = e => String(e).replace(/\(day \d+\)/, '');
  const dbt = (vid, id) => (G.state.codex.doubts || []).find(d => d.id === id && d.vid === vid);
  wrap('makeLie', function (o, a) { const r = o.apply(this, a); if (r && a[1] === 'occupation') { N.workLies++; const x = old.occDomain(r.truth), y = now.occDomain(r.truth); if (x !== y) { N.workLiesOtherKind++; note('workLies', r.truth + ' said ' + r.told + '; kind ' + x + ' / ' + y); } } return r; });
  wrap('occTellVerb', function (o, a) { const r = o.apply(this, a), y = now.TELL_WORDS[now.occFacts(a[0]).tell] || 'do the work they claim to know'; N.watched++; if (r !== y) { N.watchedOther++; note('watched', a[0] + ': ' + r + ' / ' + y); } return r; });
  wrap('stampHeardStory', function (o, a) { const D = (this.state.codex.doubts || []).filter(d => d.vid === a[0]).map(d => [d, d.evidence.filter(own).length]); const r = o.apply(this, a);
    for (const [d, n] of D) { const m = d.evidence.filter(own).length; if (m > n) { N.stories++; if (n) { N.storyAgain++; note('storyAgain', d.evidence.join(' | ')); } } } return r; });
  wrap('confrontDoubt', function (o, a) { const d = dbt(a[0], a[1]); if (d) { N.presses++; if (d.evidence.filter(own).length > 1) { N.pressWithRepeat++; note('pressWithRepeat', d.evidence.join(' | ')); }
    const lies = this.npcLies(a[0]) || {}, forms = [this.displayName(a[0]), this.firstRef(a[0])]; const f = Object.keys(lies).find(k => !lies[k].confessed && d.evidence.some(e => { let s = String(e); for (const n of forms) if (n) s = s.split(n).join(''); return s.includes(lies[k].told); }));
    if (f && d.field && f !== d.field) { N.pressCoverOfOther++; note('pressCoverOfOther', d.field + ' answered as ' + f + ': ' + d.evidence.join(' | ')); } }
    const r = o.apply(this, a); if (r && r.outcome === 'confessed') N.confessed++; return r; });
  wrap('confrontEvidenceText', function (o, a) { const r = o.apply(this, a); N.aloud++; if (/own story/.test(r)) { N.aloudOwnNote++; note('aloudOwnNote', r); } return r; });
  let res; await quietLog(async () => { await setupGame(G); res = await runDays(G, { ...policy }, { days: +daysS }); });
  console.log(JSON.stringify({ seed: +seedS, pol, days: G.state.scholar.day, end: res.endReason, N, ex })); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
