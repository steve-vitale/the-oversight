// What a place teaches (ledger C3): lessons credited to places per run, and
// every codex gain counted by where it happened (a place, or Haven).
// Env: SEEDS, DAYS, OUT. Writes once, on purpose, into this folder.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison, printTable } = require(R + 'sweep-compare.js');
const pl = require(R + 'policies/playloop.js').playloop;

// Every codex gain, at a place or at Haven, read from the same stores the
// lessons read (journeys.js knowSnap), sampled at the end of each day.
let gains = { place: 0, haven: 0 };
const origSetup = pl.setup;
pl.setup = function (G, ...a) {
  gains = { place: 0, haven: 0 };
  const ed = G.endDay;
  const count = () => Object.values(G.state.places || {}).reduce((n, r) => n + (r.learned || []).length, 0);
  let lastPlace = 0, lastAll = null;
  const all = () => {
    const c = G.state.codex || {};
    let n = 0;
    for (const d of ['plants', 'animals', 'trees']) for (const e of Object.values(c[d] || {})) n += (e && e.level) || 0;
    for (const d of ['recipes', 'techniques', 'people']) n += Object.keys(c[d] || {}).length;
    for (const e of Object.values(c.monsters || {})) n += 1 + Object.keys((e && e.patterns) || {}).length;
    n += Object.keys(G.state.monsterCounters || {}).length;
    return n;
  };
  if (ed) G.endDay = function () {
    const r = ed.apply(this, arguments);
    try {
      const a = all(), p = count();
      if (lastAll != null) { const dp = p - lastPlace; gains.place += dp; gains.haven += Math.max(0, (a - lastAll) - dp); }
      lastAll = a; lastPlace = p;
    } catch (e) { console.warn('[place-teaches driver]', e.message); }
    return r;
  };
  return origSetup ? origSetup.apply(this, [G, ...a]) : undefined;
};

(async () => {
  const rep = await runComparison({
    label: 'C3 place lessons', seeds: (process.env.SEEDS || '7,42,99,1234,555,777,2026,31337').split(',').map(Number),
    policies: ['playloop'], days: Number(process.env.DAYS || 30),
    extraMetrics: (Game) => {
      const byKind = {};
      let lessons = 0, places = 0;
      for (const r of Object.values(Game.state.places || {})) {
        const l = r.learned || [];
        if (l.length) places++;
        lessons += l.length;
        for (const x of l) byKind['lesson_' + x.d] = (byKind['lesson_' + x.d] || 0) + 1;
      }
      const days = (Game.state.scholar || {}).day || 1;
      return Object.assign({ lessons, placesTaught: places, lessonsPerDay: +(lessons / days).toFixed(2), gainsAtPlaces: gains.place, gainsAtHaven: gains.haven }, byKind);
    },
  });
  printTable(rep);
  fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1));
  console.log('wrote', process.env.OUT);
})().catch(e => { console.error(e); process.exit(1); });
