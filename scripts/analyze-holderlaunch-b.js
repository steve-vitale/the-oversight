// analyze-holderlaunch-b.js — HOLDERLAUNCH+GEARACCESS pair analyzer
// (arm sim-holderlaunch-b, 16 seeds 113801-113816, pilot gate 8).
// Bars frozen in evidence/2026-12-05/sim-holderlaunch-b-prereg.md
// §2/§3: P-SPREAD any-tier seeds +>=2; P-KILLS kills after>=before
// AND kill seeds after >=2; P-IDLE B-HOLDER-IDLE stranded
// after <= before-2; G-DEATHS deaths/100d delta <=+2.0 under BOTH
// definitions (vp pooled + all deaths); G-LEAD vDie <=before+1;
// G-COMMUNITY panel communityLost 16/16, no regression_signal; W0
// validity; INSUFFICIENT if holderLaunchFires <3 OR gearaccessFires
// <3. Definitions gearaccess-identical (copy-extend of
// analyze-gearaccess-b.js; census blanks still computed/reported).
// Usage: node scripts/analyze-holderlaunch-b.js [--dir D] [--out F] [--selftest]
//        node scripts/analyze-holderlaunch-b.js compare [--before D] [--after D] [--panel F] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');

function anyTierRow(r) {
  const g = r && r.gearTier;
  return !!(g && (g.leadMult > 1 || g.allyMult > 1 || g.ally2Mult > 1 || g.ally3Mult > 1));
}

function analyzeFile(data) {
  const rows = (data.v4encounters || []).filter(r => r && (r.wave | 0) >= 4 && r.origin === 'expedition');
  const fought = rows.filter(r => (r.rounds | 0) >= 1);
  const deaths = Array.isArray(data.deaths) ? data.deaths : [];
  const vpDeaths = deaths.filter(d => d && (d.kind === 'villager' || d.kind === 'person'));
  const grants = data.gearGrants || [];
  const weaponGrants = grants.filter(g => g.weapon);
  const daily = data.gearDaily || [];
  // B-SCHOLAR-SPARE per seed: spare snapshot-days + reaches villager/armory?
  const spareDays = daily.filter(d => (d.scholarSpare || []).length > 0).length;
  const spareIds = {};
  for (const d of daily) for (const id of (d.scholarSpare || [])) spareIds[id] = (spareIds[id] || 0) + 1;
  const end = data.gearEnd || {};
  const endVillagerHeld = [];
  for (const h of (end.holders || [])) endVillagerHeld.push.apply(endVillagerHeld, (h.held || []).concat(h.stash || []));
  const spareReachedVillage = Object.keys(spareIds).some(id =>
    endVillagerHeld.includes(id) || (end.armory || []).includes(id));
  // B-UNEQUIPPED: fight-entry fighters holding tier>1 (items/stash)
  // with equipped tier 1; plus end stash holders (living).
  const unequippedRows = [];
  for (const fe of (data.gearFightEntry || [])) {
    for (const f of (fe.fighters || [])) {
      if (((f.held || []).length || (f.stash || []).length) && (f.eqTier | 0) <= 1)
        unequippedRows.push({ day: fe.day, mid: fe.mid, vid: f.vid, name: f.name, held: f.held, stash: f.stash });
    }
  }
  const endStashHolders = (end.holders || []).filter(h => !h.dead && (h.stash || []).length > 0)
    .map(h => ({ vid: h.vid, name: h.name, stash: h.stash }));
  // B-HOLDER-IDLE: equipped tier>1 >=14 snapshot-days, never in any
  // expedition fight (expFights lead/ally, any wave), seed launches >=3.
  const expFights = data.expFights || [];
  const inFight = {};
  for (const f of expFights) { inFight[f.vid] = true; for (const a of (f.allyVids || [])) inFight[a] = true; }
  const eqDays = {};
  for (const d of daily) for (const h of (d.holders || []))
    if (!h.dead && (h.eqTier | 0) > 1) eqDays[h.vid] = { name: h.name, days: ((eqDays[h.vid] || {}).days || 0) + 1 };
  const idleHolders = Object.keys(eqDays)
    .filter(vid => eqDays[vid].days >= 14 && !inFight[vid] && expFights.length >= 3)
    .map(vid => ({ vid: vid, name: eqDays[vid].name, eqDays: eqDays[vid].days, expFights: expFights.length }));
  // B-CORPSE-LEFT: weapon grants to corpse minus takes of same id
  // (count-based; end corpse snapshot as cross-check).
  const corpseGrants = weaponGrants.filter(g => g.dest === 'corpse');
  const takes = (data.gearTakes || []).filter(t => t.weapon);
  const corpseLeft = Math.max(0, corpseGrants.length - takes.length);
  // Tier strikes from rich-row logs (fought only).
  let tierStrikes = 0;
  for (const r of (data.w4dmgFights || [])) {
    if ((r.rounds | 0) < 1) continue;
    for (const ln of (r.log || [])) if (String(ln).includes('(tier x')) tierStrikes++;
  }
  const out = { seed: data.seed, days: data.days, endReason: data.endReason,
    scaleRank: data.scaleRank || null, standing: data.standing != null ? data.standing : null,
    maxWave: data.maxWave || null, won: !!data.won,
    instrumentErrors: (data.instrumentErrors || []).length,
    tierstrikeOn: !!data.tierstrikeOn, partystartOn: !!data.partystartOn,
    gearaccessOn: !!data.gearaccessOn, gearaccessEnv: data.gearaccessEnv != null ? data.gearaccessEnv : null,
    gearaccessFires: data.gearaccessFires != null ? data.gearaccessFires : null,
    holderlaunchOn: !!data.holderlaunchOn, holderlaunchEnv: data.holderlaunchEnv != null ? data.holderlaunchEnv : null,
    holderLaunchFires: data.holderLaunchFires != null ? data.holderLaunchFires : null,
    villageLost: ['village-lost', 'village-dead', 'pop-zero'].includes(data.endReason),
    deathsTotal: deaths.length, vpDeaths: vpDeaths.length, deathCauses: {},
    pool: rows.length, fought: fought.length,
    evades: rows.filter(r => (r.rounds | 0) === 0).length,
    kills: fought.filter(r => r.outcome === 'vKill').length,
    leadDeaths: fought.filter(r => r.outcome === 'vDie').length,
    anyTierRows: fought.filter(anyTierRow).length,
    tierStrikes: tierStrikes,
    grants: grants, weaponGrants: weaponGrants.length,
    grantsBySource: {}, grantsByDest: {}, weaponGrantsBySource: {}, weaponGrantsByDest: {},
    takes: takes.length, corpseGrants: corpseGrants.length, corpseLeft: corpseLeft,
    endCorpse: end.corpse || [],
    spareDays: spareDays, spareIds: spareIds, spareReachedVillage: spareReachedVillage,
    scholarSpareBlank: spareDays >= 7 && (fought.filter(anyTierRow).length === 0 || !spareReachedVillage),
    unequippedRows: unequippedRows, endStashHolders: endStashHolders,
    idleHolders: idleHolders,
    gearEnd: end,
    allyFromStartRows: fought.filter(r => r.allyFromStart).length,
    tierstrikeOnRows: fought.filter(r => r.gearTier && r.gearTier.on === true).length,
    rows: fought.map(r => ({ seed: data.seed, day: r.day, vid: r.vid, mid: r.mid, wave: r.wave,
      rounds: r.rounds | 0, outcome: r.outcome, gearTier: r.gearTier || null,
      anyTier: anyTierRow(r), logHead: (r.log || []).slice(0, 4) })) };
  for (const d of vpDeaths) out.deathCauses[d.cause || '?'] = (out.deathCauses[d.cause || '?'] || 0) + 1;
  for (const g of grants) {
    out.grantsBySource[g.source] = (out.grantsBySource[g.source] || 0) + 1;
    out.grantsByDest[g.dest] = (out.grantsByDest[g.dest] || 0) + 1;
    if (g.weapon) {
      out.weaponGrantsBySource[g.source] = (out.weaponGrantsBySource[g.source] || 0) + 1;
      out.weaponGrantsByDest[g.dest] = (out.weaponGrantsByDest[g.dest] || 0) + 1;
    }
  }
  return out;
}

function mergeCounts(perSeed, key) {
  const m = {};
  for (const s of perSeed) for (const k of Object.keys(s[key] || {})) m[k] = (m[k] || 0) + s[key][k];
  return m;
}

function analyzeDir(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  if (!files.length) throw new Error('no per-seed files in ' + dir);
  const perSeed = files.map(f => { const a = analyzeFile(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); a.file = f; return a; });
  const n = perSeed.length;
  const daysArr = perSeed.map(s => s.days).sort((a, b) => a - b);
  const totalDays = perSeed.reduce((a, s) => a + (s.days | 0), 0);
  const vp = perSeed.reduce((a, s) => a + s.vpDeaths, 0);
  const deathsAll = perSeed.reduce((a, s) => a + s.deathsTotal, 0);
  const causes = mergeCounts(perSeed, 'deathCauses');
  const causeShares = {};
  for (const k of Object.keys(causes)) causeShares[k] = vp ? +(causes[k] * 100 / vp).toFixed(1) : null;
  const weaponGrants = perSeed.reduce((a, s) => a + s.weaponGrants, 0);
  const weaponGrantSeeds = perSeed.filter(s => s.weaponGrants > 0).length;
  const anyTierSeeds = perSeed.filter(s => s.anyTierRows > 0).map(s => s.seed);
  const blanks = {
    'B-SCHOLAR-SPARE': { seeds: perSeed.filter(s => s.scholarSpareBlank).map(s => s.seed),
      stranded: perSeed.reduce((a, s) => a + Object.keys(s.spareIds).length, 0) },
    'B-UNEQUIPPED': { rows: perSeed.reduce((a, s) => a + s.unequippedRows.length, 0),
      rowSeeds: perSeed.filter(s => s.unequippedRows.length).map(s => s.seed),
      endStashSeeds: perSeed.filter(s => s.endStashHolders.length).map(s => s.seed),
      stranded: perSeed.reduce((a, s) => a + s.unequippedRows.length, 0) },
    'B-HOLDER-IDLE': { seeds: perSeed.filter(s => s.idleHolders.length).map(s => s.seed),
      holders: [].concat.apply([], perSeed.map(s => s.idleHolders.map(h => Object.assign({ seed: s.seed }, h)))),
      stranded: perSeed.reduce((a, s) => a + s.idleHolders.length, 0) },
    'B-CORPSE-LEFT': { left: perSeed.reduce((a, s) => a + s.corpseLeft, 0),
      seeds: perSeed.filter(s => s.corpseLeft > 0).map(s => s.seed),
      stranded: perSeed.reduce((a, s) => a + s.corpseLeft, 0) },
  };
  blanks['B-SCHOLAR-SPARE'].met = blanks['B-SCHOLAR-SPARE'].seeds.length >= 3;
  blanks['B-UNEQUIPPED'].met = (blanks['B-UNEQUIPPED'].rows >= 3 && blanks['B-UNEQUIPPED'].rowSeeds.length >= 2)
    || blanks['B-UNEQUIPPED'].endStashSeeds.length >= 3;
  blanks['B-HOLDER-IDLE'].met = blanks['B-HOLDER-IDLE'].seeds.length >= 3;
  blanks['B-CORPSE-LEFT'].met = blanks['B-CORPSE-LEFT'].left >= 3 && blanks['B-CORPSE-LEFT'].seeds.length >= 2;
  const supplyMet = weaponGrants >= 8 && weaponGrantSeeds >= 5;
  const metBlanks = Object.keys(blanks).filter(k => blanks[k].met);
  let censusVerdict, chosenBlank = null;
  if (supplyMet && metBlanks.length) {
    censusVerdict = 'BLANK-FOUND';
    chosenBlank = metBlanks.slice().sort((a, b) => blanks[b].stranded - blanks[a].stranded)[0];
  } else if (!supplyMet && !metBlanks.length) censusVerdict = 'DIAG-SUPPLY-RARE';
  else if (supplyMet && !metBlanks.length) censusVerdict = 'DIAG-GEAR-REACHES-FIGHTERS';
  else censusVerdict = 'BLANK-BELOW-SUPPLY-FLOOR';
  return {
    seeds: perSeed.map(s => s.seed),
    pool: perSeed.reduce((a, s) => a + s.pool, 0),
    fought: perSeed.reduce((a, s) => a + s.fought, 0),
    evades: perSeed.reduce((a, s) => a + s.evades, 0),
    kills: perSeed.reduce((a, s) => a + s.kills, 0),
    killsBySeed: Object.fromEntries(perSeed.map(s => [s.seed, s.kills])),
    killSeeds: perSeed.filter(s => s.kills > 0).map(s => s.seed),
    killSeedCount: perSeed.filter(s => s.kills > 0).length,
    idleStranded: blanks['B-HOLDER-IDLE'].stranded,
    idleSeeds: blanks['B-HOLDER-IDLE'].seeds,
    leadDeaths: perSeed.reduce((a, s) => a + s.leadDeaths, 0),
    anyTierRows: perSeed.reduce((a, s) => a + s.anyTierRows, 0),
    anyTierSeeds: anyTierSeeds, anyTierSeedCount: anyTierSeeds.length,
    anyTierRowsBySeed: Object.fromEntries(perSeed.map(s => [s.seed, s.anyTierRows])),
    tierStrikes: perSeed.reduce((a, s) => a + s.tierStrikes, 0),
    weaponGrants: weaponGrants, weaponGrantSeeds: weaponGrantSeeds,
    allGrants: perSeed.reduce((a, s) => a + s.grants.length, 0),
    grantsBySource: mergeCounts(perSeed, 'grantsBySource'),
    grantsByDest: mergeCounts(perSeed, 'grantsByDest'),
    weaponGrantsBySource: mergeCounts(perSeed, 'weaponGrantsBySource'),
    weaponGrantsByDest: mergeCounts(perSeed, 'weaponGrantsByDest'),
    takes: perSeed.reduce((a, s) => a + s.takes, 0),
    corpseGrants: perSeed.reduce((a, s) => a + s.corpseGrants, 0),
    corpseLeft: perSeed.reduce((a, s) => a + s.corpseLeft, 0),
    supplyFloor: { rule: '>=8 tier>1 weapon grants on >=5 seeds', grants: weaponGrants, seeds: weaponGrantSeeds, met: supplyMet },
    blanks: blanks, censusVerdict: censusVerdict, chosenBlank: chosenBlank,
    vpDeaths: vp, totalDays: totalDays,
    vpDeathsPer100d: totalDays ? +(vp * 100 / totalDays).toFixed(2) : null,
    deathsTotal: deathsAll,
    deathsTotalPer100d: totalDays ? +(deathsAll * 100 / totalDays).toFixed(2) : null,
    deathCausesVp: causes, deathCauseSharesVp: causeShares,
    villagesLost: perSeed.filter(s => s.villageLost).length,
    instrumentErrors: perSeed.reduce((a, s) => a + s.instrumentErrors, 0),
    tierstrikeOnRows: perSeed.reduce((a, s) => a + s.tierstrikeOnRows, 0),
    allyFromStartRows: perSeed.reduce((a, s) => a + s.allyFromStartRows, 0),
    gearaccessOnFiles: perSeed.filter(s => s.gearaccessOn).length,
    gearaccessEnvNullFiles: perSeed.filter(s => s.gearaccessEnv === null).length,
    gearaccessEnv1Files: perSeed.filter(s => s.gearaccessEnv === '1').length,
    gearaccessFires: perSeed.reduce((a, s) => a + (s.gearaccessFires || 0), 0),
    holderlaunchOnFiles: perSeed.filter(s => s.holderlaunchOn).length,
    holderlaunchEnvNullFiles: perSeed.filter(s => s.holderlaunchEnv === null).length,
    holderlaunchEnv1Files: perSeed.filter(s => s.holderlaunchEnv === '1').length,
    holderLaunchFires: perSeed.reduce((a, s) => a + (s.holderLaunchFires || 0), 0),
    tierstrikeOnFiles: perSeed.filter(s => s.tierstrikeOn).length,
    partystartOnFiles: perSeed.filter(s => s.partystartOn).length,
    wall: { national: perSeed.filter(s => s.scaleRank === 'national' || s.scaleRank === 'global').length + '/' + n,
      table: null, wins: perSeed.filter(s => s.won).length + '/' + n,
      wave4: perSeed.filter(s => (s.maxWave | 0) >= 4).length + '/' + n,
      wave5: perSeed.filter(s => (s.maxWave | 0) >= 5).length + '/' + n,
      medianSurvivalDays: daysArr.length ? daysArr[Math.floor(daysArr.length / 2)] : null,
      maxSurvivalDays: daysArr.length ? daysArr[daysArr.length - 1] : null,
      villagesLost: perSeed.filter(s => s.villageLost).length + '/' + n },
    perSeed: perSeed.map(s => ({ seed: s.seed, days: s.days, endReason: s.endReason,
      scaleRank: s.scaleRank, standing: s.standing, maxWave: s.maxWave, won: s.won,
      villageLost: s.villageLost, pool: s.pool, fought: s.fought, evades: s.evades,
      kills: s.kills, leadDeaths: s.leadDeaths, anyTierRows: s.anyTierRows,
      tierStrikes: s.tierStrikes, weaponGrants: s.weaponGrants,
      weaponGrantsBySource: s.weaponGrantsBySource, weaponGrantsByDest: s.weaponGrantsByDest,
      takes: s.takes, corpseLeft: s.corpseLeft, spareDays: s.spareDays, spareIds: s.spareIds,
      scholarSpareBlank: s.scholarSpareBlank, unequippedRows: s.unequippedRows,
      endStashHolders: s.endStashHolders, idleHolders: s.idleHolders,
      vpDeaths: s.vpDeaths, gearEnd: s.gearEnd,
      grants: s.grants })),
  };
}

function panelCommunity(panel) {
  if (!panel) return null;
  if (panel.communityLost) return panel.communityLost;
  for (const pol of (panel.policies || []))
    for (const m of (pol.metrics || []))
      if (m.id === 'communityLost')
        return { status: m.status, pairs: m.pairs, totalPairs: m.totalPairs,
          before: m.before, after: m.after, delta: m.delta, interval95: m.interval95 };
  return null;
}

function compareLegs(before, after, panel) {
  const pSpreadPass = after.anyTierSeedCount >= before.anyTierSeedCount + 2;
  const pKillsPass = after.kills >= before.kills && (after.killSeedCount || 0) >= 2;
  const pIdlePass = (after.idleStranded || 0) <= (before.idleStranded || 0) - 2;
  const primaryPass = pSpreadPass && pKillsPass && pIdlePass;
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const deathsAllDelta = (after.deathsTotalPer100d != null && before.deathsTotalPer100d != null)
    ? +(after.deathsTotalPer100d - before.deathsTotalPer100d).toFixed(2) : null;
  const gDeathsPass = deathsDelta != null && deathsDelta <= 2.0
    && deathsAllDelta != null && deathsAllDelta <= 2.0;
  const gLeadPass = after.leadDeaths <= before.leadDeaths + 1;
  const comm = panelCommunity(panel);
  const expectedPairs = (before.seeds || []).length || 16;
  const gCommunityPass = comm == null ? null
    : (comm.pairs === expectedPairs && comm.status !== 'regression_signal' && comm.status !== 'not_observed');
  const nFiles = (before.seeds || []).length;
  const w0Pass = before.instrumentErrors === 0 && after.instrumentErrors === 0 &&
    before.tierstrikeOnRows === before.fought && after.tierstrikeOnRows === after.fought &&
    before.allyFromStartRows === before.fought && after.allyFromStartRows === after.fought &&
    before.gearaccessOnFiles === 0 && before.gearaccessEnvNullFiles === nFiles &&
    after.gearaccessOnFiles === nFiles && after.gearaccessEnv1Files === nFiles &&
    before.holderlaunchOnFiles === 0 && before.holderlaunchEnvNullFiles === nFiles &&
    after.holderlaunchOnFiles === nFiles && after.holderlaunchEnv1Files === nFiles &&
    before.tierstrikeOnFiles === nFiles && after.tierstrikeOnFiles === nFiles &&
    before.partystartOnFiles === nFiles && after.partystartOnFiles === nFiles;
  const insufficient = (after.holderLaunchFires || 0) < 3 || (after.gearaccessFires || 0) < 3;
  const corePass = primaryPass && gDeathsPass && gLeadPass && w0Pass;
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (!corePass || gCommunityPass === false ? 'NO-GO'
      : (gCommunityPass === null ? 'PENDING-PANEL' : 'GO'));
  const slim = x => ({ fought: x.fought, pool: x.pool, evades: x.evades, kills: x.kills,
    killsBySeed: x.killsBySeed, leadDeaths: x.leadDeaths,
    anyTierRows: x.anyTierRows, anyTierSeeds: x.anyTierSeeds, anyTierSeedCount: x.anyTierSeedCount,
    anyTierRowsBySeed: x.anyTierRowsBySeed, tierStrikes: x.tierStrikes,
    weaponGrants: x.weaponGrants, weaponGrantsBySource: x.weaponGrantsBySource,
    weaponGrantsByDest: x.weaponGrantsByDest, takes: x.takes, corpseLeft: x.corpseLeft,
    vpDeaths: x.vpDeaths, totalDays: x.totalDays, vpDeathsPer100d: x.vpDeathsPer100d,
    deathCausesVp: x.deathCausesVp, deathCauseSharesVp: x.deathCauseSharesVp,
    villagesLost: x.villagesLost, instrumentErrors: x.instrumentErrors,
    gearaccessFires: x.gearaccessFires, holderLaunchFires: x.holderLaunchFires,
    killSeeds: x.killSeeds, killSeedCount: x.killSeedCount,
    idleStranded: x.idleStranded, idleSeeds: x.idleSeeds,
    deathsTotal: x.deathsTotal, deathsTotalPer100d: x.deathsTotalPer100d,
    wall: x.wall, perSeed: x.perSeed });
  return { verdict,
    PRIMARY: { rule: 'P-SPREAD any-tier seeds after >= before+2 AND P-KILLS kills after >= before AND kill seeds after >= 2 AND P-IDLE idle stranded after <= before-2',
      beforeSeeds: before.anyTierSeedCount, afterSeeds: after.anyTierSeedCount, pSpreadPass,
      killsBefore: before.kills, killsAfter: after.kills,
      killSeedsBefore: before.killSeeds, killSeedsAfter: after.killSeeds, pKillsPass,
      idleStrandedBefore: before.idleStranded, idleStrandedAfter: after.idleStranded,
      idleSeedsBefore: before.idleSeeds, idleSeedsAfter: after.idleSeeds, pIdlePass,
      pass: primaryPass },
    INSUFFICIENT: { rule: 'holderLaunchFires <3 OR gearaccessFires <3 on after leg',
      holderLaunchFires: after.holderLaunchFires || 0, gearaccessFires: after.gearaccessFires || 0, hit: insufficient },
    G_DEATHS: { rule: 'deaths/100d delta <= +2.0 under BOTH definitions (vp pooled AND all deaths)',
      before: before.vpDeathsPer100d, after: after.vpDeathsPer100d, delta: deathsDelta,
      beforeAll: before.deathsTotalPer100d, afterAll: after.deathsTotalPer100d, deltaAll: deathsAllDelta, pass: gDeathsPass },
    G_LEAD: { rule: 'lead deaths (vDie) after <= before+1',
      before: before.leadDeaths, after: after.leadDeaths, pass: gLeadPass },
    G_COMMUNITY: { rule: 'panel communityLost pairs == band size AND status != regression_signal AND status != not_observed',
      expectedPairs, communityLost: comm, pass: gCommunityPass },
    W0: { rule: '0 instrument errors; tierstrike on all fought+files; partystart on all files; allyFromStart all fought; gearaccess+holderlaunch flags match leg', pass: w0Pass },
    before: slim(before), after: slim(after) };
}

function selftest() {
  const assert = require('assert');
  let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
  eq(anyTierRow({ gearTier: { leadMult: 1, allyMult: 1.5, ally2Mult: 1, ally3Mult: 1 } }), true, 'ally tier row');
  eq(anyTierRow({ gearTier: { leadMult: 1, allyMult: 1, ally2Mult: 1, ally3Mult: 1 } }), false, 'tier1 row');
  eq(anyTierRow({}), false, 'no gearTier');
  const SEEDS16 = Array.from({ length: 16 }, (_, i) => i + 1);
  const mk = o => Object.assign({ seeds: SEEDS16, anyTierSeedCount: 5, kills: 2,
    vpDeathsPer100d: 10, leadDeaths: 0, instrumentErrors: 0,
    tierstrikeOnRows: 10, allyFromStartRows: 10, fought: 10,
    gearaccessOnFiles: 0, gearaccessEnvNullFiles: 16, gearaccessEnv1Files: 0,
    gearaccessFires: 0, holderlaunchOnFiles: 0, holderlaunchEnvNullFiles: 16,
    holderlaunchEnv1Files: 0, holderLaunchFires: 0,
    killSeeds: [1, 2], killSeedCount: 2, idleStranded: 10, idleSeeds: [1, 2, 3],
    deathsTotal: 120, deathsTotalPer100d: 12,
    tierstrikeOnFiles: 16, partystartOnFiles: 16,
    pool: 20, evades: 10, killsBySeed: {}, anyTierRows: 7, anyTierSeeds: [1, 2, 3, 4, 5],
    anyTierRowsBySeed: {}, tierStrikes: 30, weaponGrants: 12,
    weaponGrantsBySource: {}, weaponGrantsByDest: {}, takes: 2, corpseLeft: 0,
    vpDeaths: 100, totalDays: 1000, deathCausesVp: {}, deathCauseSharesVp: {},
    villagesLost: 4, wall: {}, perSeed: [] }, o);
  const afterGO = o => mk(Object.assign({ anyTierSeedCount: 7, kills: 3,
    killSeeds: [1, 3], killSeedCount: 2, idleStranded: 8, idleSeeds: [1, 2],
    gearaccessOnFiles: 16, gearaccessEnvNullFiles: 0, gearaccessEnv1Files: 16,
    gearaccessFires: 9, holderlaunchOnFiles: 16, holderlaunchEnvNullFiles: 0,
    holderlaunchEnv1Files: 16, holderLaunchFires: 7 }, o));
  const panelOk = { communityLost: { status: 'no_material_signal', pairs: 16, before: 0.5, after: 0.5, delta: 0 } };
  eq(compareLegs(mk({}), afterGO({}), panelOk).verdict, 'GO', 'GO shape');
  eq(compareLegs(mk({}), afterGO({}), null).verdict, 'PENDING-PANEL', 'no panel never GO');
  eq(compareLegs(mk({}), afterGO({ anyTierSeedCount: 6 }), panelOk).verdict, 'NO-GO', 'spread +1 only');
  eq(compareLegs(mk({}), afterGO({ killSeedCount: 1, killSeeds: [1] }), panelOk).verdict, 'NO-GO', 'kills one-seed pile');
  eq(compareLegs(mk({}), afterGO({ idleStranded: 9 }), panelOk).verdict, 'NO-GO', 'idle drains only 1');
  eq(compareLegs(mk({}), afterGO({ deathsTotalPer100d: 14.01 }), panelOk).verdict, 'NO-GO', 'all-deaths guardrail');
  eq(compareLegs(mk({}), afterGO({ holderLaunchFires: 2 }), panelOk).verdict, 'INSUFFICIENT-DATA', 'holder lever barely fires');
  eq(compareLegs(mk({}), afterGO({ kills: 1 }), panelOk).verdict, 'NO-GO', 'kills regress');
  eq(compareLegs(mk({}), afterGO({ vpDeathsPer100d: 12.01 }), panelOk).verdict, 'NO-GO', 'deaths guardrail');
  eq(compareLegs(mk({}), afterGO({ leadDeaths: 2 }), panelOk).verdict, 'NO-GO', 'lead guardrail');
  eq(compareLegs(mk({}), afterGO({ gearaccessFires: 2 }), panelOk).verdict, 'INSUFFICIENT-DATA', 'lever barely fires');
  eq(compareLegs(mk({}), afterGO({ instrumentErrors: 1 }), panelOk).verdict, 'NO-GO', 'W0 errors');
  eq(compareLegs(mk({}), afterGO({}), { communityLost: { status: 'regression_signal', pairs: 16 } }).verdict, 'NO-GO', 'community signal');
  console.log('analyze-holderlaunch-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  const val = (flag, dflt) => args.indexOf(flag) >= 0 ? args[args.indexOf(flag) + 1] : dflt;
  if (args[0] === 'compare') {
    const bDir = val('--before', path.join(repo, 'evidence', '2026-12-05', 'perseed-holderlaunch-b-before'));
    const aDir = val('--after', path.join(repo, 'evidence', '2026-12-05', 'perseed-holderlaunch-b-after'));
    const outFile = val('--out', path.join(repo, 'evidence', '2026-12-05', 'holderlaunch-b-compare.json'));
    const panelFile = val('--panel', null);
    const panel = panelFile ? JSON.parse(fs.readFileSync(panelFile, 'utf8')) : null;
    const res = compareLegs(analyzeDir(bDir), analyzeDir(aDir), panel);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify(Object.assign(res, { out: path.relative(repo, outFile) }), null, 2));
    return;
  }
  const dir = val('--dir', path.join(repo, 'evidence', '2026-12-05', 'perseed-holderlaunch-b-before'));
  const outFile = val('--out', path.join(repo, 'evidence', '2026-12-05', 'holderlaunch-b-before-analysis.json'));
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  const { perSeed, ...summary } = res;
  console.log(JSON.stringify(Object.assign(summary, { out: path.relative(repo, outFile) }), null, 2));
})();

module.exports = { anyTierRow, analyzeFile, analyzeDir, compareLegs, panelCommunity, selftest };
