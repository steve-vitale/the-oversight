#!/usr/bin/env node
'use strict';
// world-lines-probe.js (world lane 2026-12-28): what the engine-only parts
// of the world lane's systems say, and whether the play loop would show it.
// The classic view showed these parts only as message lines in its log. The
// play loop shows a line under the screen that was pressed, or, unread, at
// night and first light when it matters (systemFeed.js missWeight >= 3); the
// rest are only in the classic log. Every method a system's file puts on
// Game is wrapped so that log lines said inside its outermost call are that
// system's. A play-loop bot plays the run.
//   node scripts/world-lines-probe.js SEED DAYS OUTFILE [systems...]
// Seeds must not be goal seeds (5001-5016) or confirm seeds (50101-50164).
const fs = require('fs'), path = require('path');
const [seed, days, outFile] = [+process.argv[2] || 31401, +process.argv[3] || 30, process.argv[4]];
if ((seed >= 5001 && seed <= 5016) || (seed >= 50101 && seed <= 50164)) throw Error('not on goal or confirm seeds');
const FILES = { comms: 'comms.js', relay: 'relay-ext.js', 'relay-dialogue': 'relay-dialogue.js', roads: 'roads.js', corruption: 'corruption.js', justice: 'justice.js' };
const want = process.argv.slice(5).length ? process.argv.slice(5) : Object.keys(FILES);
(async () => {
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const { playloop } = require('./policies/playloop.js');
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const own = [];
  for (const sys of want) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', FILES[sys]), 'utf8');
    const names = new Set();
    for (const m of src.matchAll(/^\s{2,8}([A-Za-z_$][\w$]*)\s*(?::\s*function\s*)?\([^)]*\)\s*\{/gm)) if (!['if', 'for', 'while', 'switch', 'catch', 'function', 'return'].includes(m[1])) names.add(m[1]);
    for (const n of names) if (typeof G[n] === 'function') own.push([sys, n]);
  }
  let depth = 0; const tags = new Map(), calls = {};
  for (const [sys, n] of own) {
    const f = G[n];
    G[n] = function () {
      calls[n] = (calls[n] || 0) + 1;
      if (depth) return f.apply(this, arguments);
      depth++; const l0 = G.log || [], last = l0.length ? l0[l0.length - 1] : null;
      try { return f.apply(this, arguments); }
      finally {
        // The log is capped (old entries shift off): walk back to the entry
        // that was last before the call.
        depth--; const log = G.log || [];
        for (let i = log.length - 1; i >= 0 && log[i] !== last; i--) if (!tags.has(log[i])) tags.set(log[i], sys);
      }
    };
  }
  await quietLog(() => runDays(G, playloop, { days }));
  const per = {};
  for (const [e, sys] of tags) {
    const text = G.playLine ? G.playLine(e) : String((e && e.text) || e);
    const p = per[sys] = per[sys] || { lines: 0, filtered: 0, matters: 0, routine: 0, routineSamples: {}, mattersSamples: {} };
    p.lines++;
    if (!text) { p.filtered++; continue; }
    const w = G.missWeight(text, e);
    const key = text.replace(/\d+/g, '#').slice(0, 90);
    if (w >= 3) { p.matters++; p.mattersSamples[key] = (p.mattersSamples[key] || 0) + 1; }
    else { p.routine++; p.routineSamples[key] = (p.routineSamples[key] || 0) + 1; }
  }
  const out = { seed, days, dayEnd: G.state.scholar.day, over: !!G.over, wrapped: own.length, tagged: tags.size, logLen: (G.log || []).length, calls: Object.entries(calls).sort((a, b) => b[1] - a[1]).slice(0, 12), per };
  const txt = JSON.stringify(out, null, 1);
  if (outFile) fs.writeFileSync(outFile, txt); else console.log(txt);
})().catch(e => { console.error(e); process.exit(1); });
