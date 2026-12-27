'use strict';
// node expose.js <root> <root after> <seed> <policy> <days>: how often each of the three changes is met in play. Counts only, no outcomes. Read only.
const path = require('path'), fs = require('fs'); const [root, after, seedS, pol, daysS] = process.argv.slice(2);
const cg = JSON.parse(fs.readFileSync(path.join(after, 'src/data/characterGen.json'), 'utf8'));
const find = (o, k) => { if (!o || typeof o !== 'object') return null; if (o[k] && typeof o[k] === 'object') return o; for (const v of Object.values(o)) { const r = find(v, k); if (r) return r; } return null; };
const qs = cg.convo.questions.filter(q => q.recallAsks), asks = qs.flatMap(q => Object.keys(q.recallAsks).map(a => String((q.recalls && q.recalls[a]) || q.recall || "").replace(/"/g, "").split('{region}')).filter(p => p.join('')));
const isAsk = l => asks.some(p => p.every(x => l.includes(x))), myst = Object.values(find(cg, 'mysteries').mysteries).flat(), isMyst = l => myst.some(x => l.includes(x));
const src = fs.readFileSync(path.join(__dirname, 'keptcount.js'), 'utf8'), empty = Function(src.slice(src.indexOf('const ANSWER'), src.indexOf('for (const dir')) + ';return ANSWER.concat(TELLER);')();
process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const N = { talks: 0, askOpeners: 0, askOpenersAnswerable: 0, gqPressed: 0, askOpenersAnswered: 0, menus: 0, theorizeOffered: 0, theorizeMarked: 0, theorizePressed: 0, theorizePressedOnMarked: 0, resumed: 0, resumedOnEmpty: 0 }, ex = [], open = {};
  const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { return f.call(this, o, arguments); }; };
  let opLine = null;
  wrap('convoOpening', function (o, a) { const r = o.apply(this, a); opLine = r && r.line ? String(r.line) : null; return r; });
  wrap('convoResumeOpener', function (o, a) { const r = o.apply(this, a); if (r && r.line) { N.resumed++; const t = String(r.line); if (empty.some(x => t.includes(x.slice(0, 40)))) { N.resumedOnEmpty++; if (ex.length < 6) ex.push(t.slice(0, 160)); } } return r; });
  wrap('startConvo', function (o, a) { opLine = null; const r = o.apply(this, a); if (r) { N.talks++; open[a[0]] = false; if (opLine && isAsk(opLine)) { N.askOpeners++; const c = this.convoGet(a[0]); if (c.genericQ) { N.askOpenersAnswerable++; open[a[0]] = true; } } } return r; });
  wrap('beatMenuResponses', function (o, a) { const r = o.apply(this, a), b = this.convoGet(a[0]).lastBeat, off = (r || []).some(x => x.id === 'dlg:theorize'); if (b) { N.menus++; if (off) N.theorizeOffered++; if (isMyst(String(b.line || ''))) N.theorizeMarked++; } return r; });
  wrap('convoTurn', function (o, a) { const id = String(a[1]), c = this.convoGet(a[0]); if (/^gq:/.test(id)) { N.gqPressed++; if (open[a[0]]) N.askOpenersAnswered++; } open[a[0]] = false; if (id === 'dlg:theorize') { N.theorizePressed++; if (c.lastBeat && isMyst(String(c.lastBeat.line || ''))) N.theorizePressedOnMarked++; } return o.apply(this, a); });
  await quietLog(async () => { await setupGame(G); await runDays(G, { ...policy }, { days: +daysS }); });
  console.log(JSON.stringify({ root: path.basename(root), seed: +seedS, pol, N, ex })); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
