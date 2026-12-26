'use strict';
// RAW SCENE (w11 2026-12-26, the lead's call 4; agent decision, not Steve's
// words). Prepared scene, labelled: bitter manioc is met (identified at L1,
// the row built by the game's own forage item builder) and one root is
// eaten raw by the single Eat (eatOne). Nothing is stubbed: the gut's own
// exposure decides. Each bite starts from health 100, no illness, no kcal.
// A bite that brings fever is then followed through its course (the fever's
// own dayPart ticks, nothing else), and the eater's outcome is recorded.
// It describes the candidate {0.35, 12}; nothing is tuned on it.
// usage: node evidence/2026-12-26/manioc/rawscene.js [bites=200] [seed=20261231]
const K = require('../../../scripts/godpath/lib');
(async () => {
  const N = +(process.argv[2] || 200), seed = +(process.argv[3] || 20261231);
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, C = G.state.codex.plants = G.state.codex.plants || {};
  const plant = G.data.plants.find(p => p.id === 'bitter_cassava');
  const rows = [];
  for (let i = 0; i < N; i++) {
    C.bitter_cassava = { level: 1 };
    const it = G.foodForageItem(plant, true, 1, plant.caloriesPerUnit, s.day || 1);
    s.inventory = s.inventory.filter(x => !(x.kcalEach > 0)); s.inventory.push(it);
    s.health = 100; s.kcal = 0; s.statuses = [];
    const shown = String(G.foodMarker(it) || '');
    G.eatOne(s.inventory.indexOf(it));
    const afterBite = s.health, kcal = s.kcal;
    const fever = !!(G.hasStatus && G.hasStatus('scholar', 'disease'));
    let low = afterBite, parts = 0;
    while (fever && G.hasStatus('scholar', 'disease') && parts < 24) { G.tickStatuses('scholar', 'dayPart'); parts++; low = Math.min(low, s.health); }
    rows.push({ shownAtId: /Risky/.test(shown), harmed: afterBite < 100, afterBite, fever, parts, low, kcal });
  }
  const harmed = rows.filter(r => r.harmed), ok = rows.filter(r => !r.harmed);
  const avg = (a, f) => a.length ? (a.reduce((t, r) => t + f(r), 0) / a.length) : 0;
  const out = {
    scene: 'bitter manioc identified at L1, one root eaten raw, from health 100', seed, bites: N,
    dangerShownAtIdentification: rows.filter(r => r.shownAtId).length,
    harmed: harmed.length, harmedShare: +(harmed.length / N).toFixed(3),
    biteHarmHP: harmed.length ? 100 - harmed[0].afterBite : 0,
    fevers: rows.filter(r => r.fever).length,
    feverDayParts: +avg(harmed, r => r.parts).toFixed(2),
    lowestHealthWhenHarmed: harmed.length ? Math.min(...harmed.map(r => r.low)) : null,
    meanHPLostWhenHarmed: +avg(harmed, r => 100 - r.low).toFixed(2),
    meanHPLostPerBite: +avg(rows, r => 100 - r.low).toFixed(2),
    deaths: rows.filter(r => r.low <= 0).length,
    kcalPerBiteUnharmed: +avg(ok, r => r.kcal).toFixed(1), kcalPerBiteHarmed: +avg(harmed, r => r.kcal).toFixed(1),
  };
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
