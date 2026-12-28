// Measurement (feed lane, 2026-12-28): per night and first light, how many
// unread lines are flagged must-show, how many matter (missWeight >= 3), how
// many are offered, reachable beyond the cap, dropped; and what kinds drop.
// Usage: node measure-missed.js <root> <seed> <days> <out.json>
'use strict';
const path = require('path');
const [ROOT, seedS, daysS, OUT] = process.argv.slice(2);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { playloop } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
(async () => {
  const seed = Number(seedS), days = Number(daysS);
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const rows = [];
  const kindOf = (x) => x.e && x.e.missAsk != null ? 'ask' : x.e && (x.e.missFloor | 0) >= 3 ? 'must:' + (x.e.missWhy || '?') : 'weight';
  const take = (surface) => {
    const d = G.state.scholar.day;
    const open = (G._miss || []).filter(x => !x.seen && !x.listed && x.day <= d);
    const flagged = open.filter(x => x.e && (x.e.missFloor | 0) >= 3).length;
    const asks = open.filter(x => x.e && x.e.missAsk != null).length;
    const heavy = open.filter(x => G.missWeight(x.text, x.e) >= 3);
    const r = surface === 'night' ? G.missedTonight(d) : G.missedDawn(d);
    const offered = (r.top || []).concat(r.rest || []);
    const more = r.more || [];
    const lost = heavy.filter(x => x.dropped && !x.reachable);
    rows.push({ day: d, surface, open: open.length, flagged, asks, heavy: heavy.length, offered: offered.length, more: more.length, dropped: r.dropped,
      lostHeavy: lost.length, lostFlagged: lost.filter(x => x.e && (x.e.missFloor | 0) >= 3).length,
      lostKinds: lost.map(kindOf), lostTexts: lost.map(x => x.text.slice(0, 120)), offeredKinds: heavy.filter(x => !x.dropped || x.reachable).map(kindOf),
      trialLost: lost.some(x => /AUDIENCE TRIAL/.test(x.text)), trialOffered: offered.some(t => /AUDIENCE TRIAL/.test(t)) || more.some(t => /AUDIENCE TRIAL/.test(t)) });
  };
  const fe = G.fireEvening;
  G.fireEvening = function () { const r = fe.apply(this, arguments); try { take('night'); } catch (e) { console.warn('night take', e.message); } return r; };
  let lastDawn = -1;
  const jk = G.journeyKinds;
  G.journeyKinds = function () { const d = G.state.scholar.day; if (d !== lastDawn && (G.dayPart || 0) < 2) { lastDawn = d; try { take('dawn'); } catch (e) { console.warn('dawn take', e.message); } } return jk.apply(this, arguments); };
  await runDays(G, playloop, { days });
  require('fs').writeFileSync(OUT, JSON.stringify({ seed, days, rows }, null, 1));
  const sum = (k) => rows.reduce((t, r) => t + r[k], 0);
  console.log(JSON.stringify({ seed, takes: rows.length, flagged: sum('flagged'), heavy: sum('heavy'), offered: sum('offered'), more: sum('more'), lostHeavy: sum('lostHeavy'), lostFlagged: sum('lostFlagged'), overCapTakes: rows.filter(r => r.heavy > 5).length, flaggedOverCap: rows.filter(r => r.flagged > 5).length, maxFlagged: Math.max(0, ...rows.map(r => r.flagged)), trialLost: rows.filter(r => r.trialLost).length, trialOffered: rows.filter(r => r.trialOffered).length }));
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
