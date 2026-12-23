// medadminconfirm-screen-lean-b.js — lean SCREEN instrument for
// sim-medadminconfirm-b (prereg amendment 1). Selection only:
// same env substrate + competent, 60d screen horizon (amendment 2) as full driver, daily
// pure-read med snapshot, no recorder wrappers. Output one JSON
// row per seed to stdout. Env gates mirror full driver screen.
'use strict';
const path = require('path');
const REPO = path.join(__dirname, '..');
const { loadGame, setupGame, runDays, quietLog } = require(path.join(REPO, 'scripts', 'sim-harness'));
const { competent } = require(path.join(REPO, 'scripts', 'policies', 'competent'));

const SEEDS = (process.env.SEEDS || '').split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite);
function median(xs) {
  const a = xs.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
async function oneSeed(seed) {
  const { Game } = await loadGame({ seed, mode: 'fragilefloor-screen', fullTelemetry: false });
  await setupGame(Game);
  let cabinetCensus = null;
  try {
    for (let cy = 0; cy < 9 && !cabinetCensus; cy++) for (let cx = 0; cx < 9; cx++) {
      const t = Game.tileAt(cx, cy);
      if (t && t.type === 'ruin') {
        const meds = (t.loot || []).map(id => Game.scavengeItem(id)).filter(it => it && it.medType);
        cabinetCensus = { x: cx, y: cy, bottles: meds.length,
          doses: meds.reduce((a, it) => a + (it.doses || 2), 0),
          kinds: meds.map(it => it.medType) };
        break;
      }
    }
  } catch (e) {}
  if (process.env.CENSUS_ONLY === '1') {
    return { seed, censusOnly: true,
      censusBottles: cabinetCensus ? cabinetCensus.bottles : null,
      censusKinds: cabinetCensus ? cabinetCensus.kinds : null,
      qualified: false, lean: true, screenDays: 0 };
  }
  let sickPD = 0, stashMatchPD = 0, lastDay = -1;
  const wrapped = Object.assign({}, competent, {
    daily: function (Gm, ctx) {
      try { return competent.daily(Gm, ctx); } finally {
        try {
          const v = (Game.state || {}).village || {};
          const d = (Game.state.scholar || {}).day || 0;
          if (d === lastDay) return;
          lastDay = d;
          const stash = {};
          for (const i of ((v.stash || {}).medicine || []))
            if (i && i.medType && (i.doses || 0) > 0) stash[i.medType] = (stash[i.medType] || 0) + i.doses;
          const kinds = ['antibiotics', 'antiparasitic', 'antimalarial', 'cold_remedy', 'bandage', 'ors'];
          for (const id of Object.keys(v.sick || {})) {
            sickPD++;
            const rec = v.sick[id] || {};
            let did = null;
            try { did = Game.villagerDiseaseId ? Game.villagerDiseaseId(rec) : null; } catch (e) {}
            if (!did) continue;
            const hit = kinds.some(k => (stash[k] || 0) > 0 &&
              ['cure', 'ease'].includes(Game.cureEffectFor(did, k)));
            if (hit) stashMatchPD++;
          }
        } catch (e) {}
      }
    },
  });
  let result = null;
  await quietLog(async () => { result = await runDays(Game, wrapped, { days: 60, sampleEvery: 1 }); });
  const v = (Game.state || {}).village || {};
  const sm = result.samples || {};
  const pantry = new Map(sm.pantry || []), pop = new Map(sm.pop || []);
  const vals = [];
  for (const [d, kcal] of pantry) if (d >= 20 && d <= 50) vals.push(kcal / Math.max(pop.get(d) || 1, 1));
  const pc = vals.length ? Math.round(median(vals)) : null;
  const st = v.medSupplyStats || null;
  const deposited = st ? (st.dosesDeposited || 0) : 0;
  const deaths = ((sm.deaths) || []).filter(d => d.kind === 'villager' || d.kind === 'person');
  return {
    seed, pc2050: pc,
    tier: pc != null && pc < 1000 ? 'A' : (pc != null && pc < 2000 ? 'B' : 'C'),
    dosesDeposited: deposited, stashMatchPD, sickPersonDays: sickPD,
    qualified: deposited >= 3 && stashMatchPD >= 3 && sickPD >= 10,
    days: result.days, won: !!Game.won, lost: !!Game.villageLost,
    scaleRank: (() => { try { return Game.scaleRank ? Game.scaleRank() : null; } catch (e) { return null; } })(),
    peopleDeaths: deaths.length, instrumentErrors: 0,
    censusBottles: cabinetCensus ? cabinetCensus.bottles : null,
    censusKinds: cabinetCensus ? cabinetCensus.kinds : null,
    searches: st ? (st.searches || 0) : 0,
    notices: st ? (st.notices || 0) : 0,
    lean: true, screenDays: 60,
  };
}
(async function () {
  const gates = [['FRAGILEFLOOR', '3'], ['HEALHANDS', '1'], ['MEDSUPPLY', '1'],
    ['MEDDEPART', '1'], ['CABINETPOOL', '1']];
  for (const [k, want] of gates)
    if (process.env[k] !== want) { console.error('LEAN STOP: ' + k + ' must be ' + want); process.exit(2); }
  if (process.env.MEDADMIN != null) { console.error('LEAN STOP: MEDADMIN must be absent'); process.exit(2); }
  if (!SEEDS.length) { console.error('LEAN STOP: SEEDS required'); process.exit(2); }
  for (const seed of SEEDS) {
    const row = await oneSeed(seed);
    console.log(JSON.stringify(row));
  }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
