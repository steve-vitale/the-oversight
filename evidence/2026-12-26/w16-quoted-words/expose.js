'use strict';
// node expose.js <root before> <root after> <seed> <policy> <days>: in the code BEFORE, how often each of the three changes would have acted. Read only.
const path = require('path'), fs = require('fs'); const [root, after, seedS, pol, daysS] = process.argv.slice(2);
const src = fs.readFileSync(path.join(after, 'src/js/conversation.js'), 'utf8').replace(/\r/g, '');
const lift = n => { const i = src.indexOf(`\n    ${n}(`), j = src.indexOf('\n    },\n', i); if (i < 0 || j < 0) throw Error(n); return eval('({' + src.slice(i, j) + '\n    }})')[n]; };
process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const bye = lift('convoIsGoodbyeLine'), spoken = lift('convoSpokenOnly'), flora = lift('convoNoteFlora');
  const N = { talks: 0, turns: 0, byeKept: 0, byeQuoted: 0, byeOther: 0, narrQuoted: 0, resumes: 0, look: 0, lines: 0, wordOnly: 0, kindOnly: 0, plantDiffers: 0, bothGreen: 0, teaches: 0, teachDiffers: 0 }, ex = {}; const day = () => G.state.scholar.day;
  const note = (k, t) => { (ex[k] = ex[k] || []).length < 6 && ex[k].push('d' + day() + ' ' + t); };
  const ctx = []; let turn = null; const shadow = {};
  const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { return f.call(this, o, arguments); }; };
  for (const n of ['convoThreadOpen', 'convoLastThreadSnippet', 'convoResumeOpener', 'convoCloseLine']) wrap(n, function (o, a) { ctx.push(n); try { const r = o.apply(this, a); if (n === 'convoResumeOpener' && r) N.resumes++; return r; } finally { ctx.pop(); } });
  wrap('convoSnippetIsRealBeat', function (o, a) {
    const r = o.apply(this, a), at = ctx[ctx.length - 1];
    if (r && bye.call(G, a[0])) { const k = at === 'convoThreadOpen' ? 'byeKept' : at === 'convoResumeOpener' ? 'byeQuoted' : 'byeOther'; N[k]++; note(k, a[0]); }
    else if (r && at === 'convoResumeOpener' && !G.convoSnippetIsHook(a[0]) && spoken(a[0]) !== String(a[0]).replace(/"/g, '')) { N.narrQuoted++; note('narrQuoted', a[0]); }
    return r; });
  wrap('convoDriftNote', function (o, a) { const r = o.apply(this, a); if (r) { N.look++; note('look', r); } return r; });
  wrap('startConvo', function (o, a) { const r = o.apply(this, a); if (r) N.talks++; return r; });
  wrap('convoNoteFlora', function (o, a) {
    const [vid, text] = a, c = this.convoGet(vid), r = o.apply(this, a); if (!text) return r;
    const old = c.floraMentioned; let pid = null;
    if (turn && turn.vid === vid) { if (c.pendingTrade && c.pendingTrade !== turn.trade) pid = c.pendingTrade.pid; const t = ((this.state.village.taughtByPlayer || {})[vid] || []); if (turn.id === 'teach' && t.length > turn.taught) pid = t[t.length - 1]; }
    else if (c.thread === 'taughtref' && old && old.pid) pid = old.pid; // the opener's own plant
    const sh = { floraMentioned: null }; const want = flora.call({ convoGet: () => Object.assign(sh, { want: c.want, thread: c.thread }), data: this.data, convoGetFavor: this.convoGetFavor && (v => this.convoGetFavor(v)), npcGoal: v => this.npcGoal(v) }, vid, pid) || sh.floraMentioned;
    shadow[vid] = want; N.lines++;
    if (old && !want) { N.wordOnly++; note('wordOnly', '[' + c.thread + '] ' + text); } else if (!old && want) { N.kindOnly++; note('kindOnly', '[' + c.thread + '] ' + text); } else if (old && want) { if ((old.pid || null) !== (want.pid || null)) { N.plantDiffers++; note('plantDiffers', '[' + c.thread + '] ' + (old.pid || '-') + ' / ' + (want.pid || '-') + ' ' + text); } else N.bothGreen++; }
    return r; });
  wrap('convoTurn', function (o, a) {
    const vid = a[0], c = this.convoGet(vid); N.turns++;
    if (a[1] === 'teach') { N.teaches++; const f = c.floraMentioned, w = shadow[vid] || null, k = x => !x ? 'none' : x.pid || 'green'; if (k(f) !== k(w)) { N.teachDiffers++; note('teachDiffers', k(f) + ' / ' + k(w)); } }
    const was = turn; turn = { vid, id: a[1], trade: c.pendingTrade, taught: ((this.state.village.taughtByPlayer || {})[vid] || []).length };
    try { return o.apply(this, a); } finally { turn = was; } });
  let res; await quietLog(async () => { await setupGame(G); res = await runDays(G, { ...policy }, { days: +daysS }); });
  console.log(JSON.stringify({ seed: +seedS, pol, days: day(), end: res.endReason, N, ex })); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
