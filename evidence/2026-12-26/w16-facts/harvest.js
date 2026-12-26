'use strict';
// node harvest.js <root> <seed> <policy> <days> <out>: what every word search in talk was shown, and what it said. Read only.
const path = require('path'), fs = require('fs'); const [root, seedS, pol, daysS, out] = process.argv.slice(2); process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const S = {}, put = (k, key) => { (S[k] = S[k] || {})[key] = (S[k][key] || 0) + 1; }, ctx = [];
  const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { return f.call(this, o, arguments); }; };
  for (const n of ['convoThreadOpen', 'convoResumeOpener', 'convoGenericQ', 'startConvo', 'convoTurn']) wrap(n, function (o, a) { ctx.push(n); try { const r = o.apply(this, a);
    if (n === 'convoGenericQ' && /\?/.test(a[1] || '')) put('question', JSON.stringify([r ? r.kind : null, r ? r.q : null, a[1], this.convoGet(a[0]).thread]));
    return r; } finally { ctx.pop(); } });
  wrap('convoMatchReactive', function (o, a) { const r = o.apply(this, a); if (r && ctx[ctx.length - 1] === 'startConvo') put('reactive', JSON.stringify([r.id, a[0]])); return r; });
  wrap('convoSnippetIsRealBeat', function (o, a) { const r = o.apply(this, a), at = ctx[ctx.length - 1]; if (at === 'convoThreadOpen' || at === 'convoResumeOpener') put('kept', JSON.stringify([r, String(a[0])])); return r; });
  wrap('convoSecretFollowupLine', function (o, a) { const r = o.apply(this, a); put('secret', JSON.stringify([a[0], r])); return r; });
  wrap('beatMenuResponses', function (o, a) { const r = o.apply(this, a); const b = this.convoGet(a[0]).lastBeat; if (b) put('theorize', JSON.stringify([(r || []).some(x => x.id === 'dlg:theorize'), b.tag, String(b.line || '')])); return r; });
  const seen = {}; const T = { doubts: 0, entries: 0, noFact: 0, coverWordOnly: 0, coverFactOnly: 0, leadDiffers: 0, aloudDiffers: 0, heardAgain: 0, pressed: 0 }, ex = {};
  const note = (k, t) => { (ex[k] = ex[k] || []).length < 8 && ex[k].push(t); };
  wrap('stampHeardStory', function (o, a) { for (const d of this.state.codex.doubts || []) if (!d.resolved && d.vid === a[0] && d.kind === 'gossip' && !(a[2] && d.field && d.field !== a[2]) && d.evidence.some(e => /haven't heard/.test(e)) && d.evidence.some(e => /own story(?: \[(\w+)\])? \(day/.test(e))) { T.heardAgain++; note('heardAgain', d.evidence.join(' | ')); } return o.apply(this, a); });
  wrap('confrontDoubt', function (o, a) { T.pressed++; return o.apply(this, a); });
  wrap('endDay', function (o, a) { const r = o.apply(this, a); try { for (const d of this.state.codex.doubts || []) { if (d.theft) continue; const n = d.evidence.length; if (seen[d.id] === n) continue; if (!(d.id in seen)) T.doubts++; seen[d.id] = n;
    const lies = this.npcLies(d.vid) || {}; for (const e of d.evidence) { T.entries++; const f = (d.facts || {})[e]; if (!f) { T.noFact++; continue; } for (const [k, l] of Object.entries(lies)) { const w = e.split(this.displayName(d.vid)).join('').split(this.firstRef(d.vid)).join('').includes(l.told), b = f.field === k && String(f.value) === String(l.told); if (w && !b && f.kind !== 'seen') { T.coverWordOnly++; note('coverWordOnly', k + '=' + l.told + ': ' + e); } if (w && f.kind === 'seen' && f.field !== k) { T.coverWordOnly++; note('coverWordOnly', k + '=' + l.told + ': ' + e); } if (!w && b) { T.coverFactOnly++; note('coverFactOnly', k + '=' + l.told + ': ' + e); } } }
    const bare = { ...d, facts: undefined }; if (this.doubtIsLead(bare) !== this.doubtIsLead(d)) { T.leadDiffers++; note('leadDiffers', d.evidence.join(' | ')); } const x = this.confrontEvidenceText(bare), y = this.confrontEvidenceText(d); if (x !== y) { T.aloudDiffers++; note('aloudDiffers', x + ' => ' + y); } } } catch (e) { console.error('doubts', e.message); } return r; });
  let res; await quietLog(async () => { await setupGame(G); res = await runDays(G, { ...policy }, { days: +daysS }); });
  fs.writeFileSync(out, JSON.stringify({ seed: +seedS, pol, days: G.state.scholar.day, T, ex, S })); console.log(seedS, pol, G.state.scholar.day, JSON.stringify(T)); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
