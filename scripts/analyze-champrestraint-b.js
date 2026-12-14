// analyze-champrestraint-b.js — restraint-on-pair analyzer
// (arm sim-champrestraint-b, 16 seeds 114401-114416, 3 legs).
// Bars frozen in evidence/2026-12-05/sim-champrestraint-b-prereg.md
// §2/§3: P-SPREAD any-tier seeds +>=2; P-KILLS kills after>=before
// AND kill seeds after >=2; P-IDLE B-HOLDER-IDLE stranded
// after <= before-2; G-DEATHS deaths/100d delta <=+2.0 under BOTH
// definitions (vp pooled + all deaths); G-LEAD vDie <=before+1;
// G-COMMUNITY panel communityLost 16/16, no regression_signal; W0
// validity; INSUFFICIENT if holderLaunchFires <3 OR gearaccessFires
// <3. Definitions gearaccess-identical (copy-extend of
// analyze-gearaccess-b.js; census blanks still computed/reported).
// Usage: node scripts/analyze-standing199-b.js [--dir D] [--out F] [--selftest]
//        node scripts/analyze-standing199-b.js compare [--before D] [--after D] [--panel F] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');

function anyTierRow(r) {
  const g = r && r.gearTier;
  return !!(g && (g.leadMult > 1 || g.allyMult > 1 || g.ally2Mult > 1 || g.ally3Mult > 1));
}


// ---- STANDING199 pin census ----
function classifyVoice(line) {
  const l = String(line || '');
  if (/bread alone/i.test(l)) return 'cap-beat';
  if (/fifth draft stays/i.test(l)) return 'hold-beat-5';
  if (/next act is/i.test(l)) return 'hold-beat-4';
  if (/carry a weapon/i.test(l)) return 'villager-shortfall';
  if (/hefts the|someone says at the fire|carrying this, I'm carrying/i.test(l)) return 'holder-launch';
  if (/blood your fighters|armor the village|put weapons in hands|learn their tricks/i.test(l)) return 'bar-line-other';
  return 'other';
}
function pinCensus(data) {
  const daily = Array.isArray(data.pinDaily) ? data.pinDaily : null;
  if (!daily) return null;
  const pin = daily.filter(d => d && d.pinKind);
  const kinds = {}; const binding = { armor: 0, weapons: 0, tricks: 0, veterans: 0 };
  const soleBinding = { armor: 0, weapons: 0, tricks: 0, veterans: 0 };
  let defer5Days = 0;
  for (const d of pin) {
    kinds[d.pinKind] = (kinds[d.pinKind] || 0) + 1;
    if (d.pinKind === 'defer5' && d.rd5) {
      defer5Days++;
      for (const b of (d.rd5.short || [])) if (binding[b] != null) binding[b]++;
      if ((d.rd5.short || []).length === 1 && soleBinding[d.rd5.short[0]] != null) soleBinding[d.rd5.short[0]]++;
    }
  }
  // spells: consecutive snapshot rows (cadence may skip a day; a gap
  // in day numbers >1 breaks the spell honestly)
  const spells = [];
  let cur = null;
  for (let i = 0; i < daily.length; i++) {
    const d = daily[i];
    if (d && d.pinKind) {
      if (cur && d.day === cur.endDay + 1) { cur.endDay = d.day; cur.days++; cur.kinds[d.pinKind] = (cur.kinds[d.pinKind] || 0) + 1; cur.last = d; }
      else { if (cur) spells.push(cur); cur = { startDay: d.day, endDay: d.day, days: 1, kinds: {}, last: d, first: d }; cur.kinds[d.pinKind] = 1; }
    } else if (cur) { cur.ending = d; spells.push(cur); cur = null; }
  }
  if (cur) { cur.ending = null; spells.push(cur); }
  const lost = ['village-lost', 'village-dead', 'pop-zero'].includes(data.endReason);
  const spellRows = spells.map(sp => {
    let endKind, cause = null;
    if (!sp.ending) endKind = lost ? 'village-lost' : 'horizon-end';
    else if (sp.ending.gated >= 200) {
      endKind = 'released-up';
      const a = sp.last, b = sp.ending;
      cause = { rawDelta: b.raw - a.raw, cappedDelta: b.capped - a.capped,
        veterans: [a.rd5 ? a.rd5.veterans : null, b.rd5 ? b.rd5.veterans : null],
        armored: [a.rd5 ? a.rd5.armored : null, b.rd5 ? b.rd5.armored : null],
        armed: [a.rd5 ? a.rd5.armed : null, b.rd5 ? b.rd5.armed : null],
        tricks: [a.rd5 ? a.rd5.tricks : null, b.rd5 ? b.rd5.tricks : null],
        shortBefore: a.rd5 ? a.rd5.short : null, peakAfter: b.peak };
    } else if (sp.ending.gated < 199) endKind = lost && sp.endDay >= (data.days - 2) ? 'village-lost' : 'fell-back';
    else endKind = 'unclassified-ending';
    return { startDay: sp.startDay, endDay: sp.endDay, days: sp.days, kinds: sp.kinds,
      endKind: endKind, cause: cause,
      lastPin: { raw: sp.last.raw, capped: sp.last.capped, gated: sp.last.gated,
        rd5: sp.last.rd5, deficits: sp.last.deficits, vetNames: sp.last.vetNames } };
  });
  const voice = {};
  for (const v of (data.pinSays || [])) { const c = classifyVoice(v.line); voice[c] = (voice[c] || 0) + 1; }
  const pinDaySet = new Set(pin.map(d => d.day));
  const voiceOnPinDays = (data.pinSays || []).filter(v => pinDaySet.has(v.day)).length;
  const maxDef = { armor: 0, weapons: 0, tricks: 0, veterans: 0 };
  let rawMax = null, cappedMax = null;
  for (const d of pin) {
    for (const k of Object.keys(maxDef)) maxDef[k] = Math.max(maxDef[k], (d.deficits || {})[k] || 0);
    rawMax = rawMax == null ? d.raw : Math.max(rawMax, d.raw);
    cappedMax = cappedMax == null ? d.capped : Math.max(cappedMax, d.capped);
  }
  // champion launches: expFights lead+ally appearances per vid
  const champ = {};
  for (const f of (data.expFights || [])) {
    if (f.vid) champ[f.vid] = (champ[f.vid] || 0) + 1;
    for (const a of (f.allyVids || [])) champ[a] = (champ[a] || 0) + 1;
  }
  const nameOf = {};
  for (const d of (data.gearDaily || [])) for (const h of (d.holders || [])) nameOf[h.vid] = h.name;
  const champions = Object.keys(champ).map(vid => ({ vid: vid, name: nameOf[vid] || null, launches: champ[vid] }))
    .sort((a, b) => b.launches - a.launches).slice(0, 6);
  return { snapshotDays: daily.length, pinDays: pin.length, pinSeed: pin.length > 0,
    kinds: kinds, unclassified: kinds.unclassified || 0,
    defer5Days: defer5Days, binding: binding, soleBinding: soleBinding,
    spells: spellRows, spellCount: spellRows.length,
    endings: spellRows.reduce((m, sp) => { m[sp.endKind] = (m[sp.endKind] || 0) + 1; return m; }, {}),
    maxDeficits: maxDef, rawMaxAtPin: rawMax, cappedMaxAtPin: cappedMax,
    voice: voice, voiceOnPinDays: voiceOnPinDays,
    holderVoiceLines: (data.pinSays || []).filter(v => classifyVoice(v.line) === 'holder-launch').map(v => v.line),
    gateVoiceLines: (data.pinSays || []).filter(v => ['hold-beat-5','cap-beat','villager-shortfall'].includes(classifyVoice(v.line))).map(v => ({ day: v.day, cls: classifyVoice(v.line), line: v.line })),
    champions: champions,
    standingDist: daily.reduce((m, d) => { const g = d.gated; const b = g >= 200 ? '>=200' : g === 199 ? '199' : g >= 100 ? '100-198' : g === 99 ? '99' : '<99'; m[b] = (m[b] || 0) + 1; return m; }, {}) };
}
function pinAggregate(perSeed) {
  const pins = perSeed.map(s => s.pin).filter(Boolean);
  const agg = { filesWithPinDaily: pins.length, pinSeeds: pins.filter(p => p.pinSeed).length,
    pinDays: pins.reduce((a, p) => a + p.pinDays, 0),
    kinds: {}, unclassified: pins.reduce((a, p) => a + p.unclassified, 0),
    defer5Days: pins.reduce((a, p) => a + p.defer5Days, 0),
    binding: { armor: 0, weapons: 0, tricks: 0, veterans: 0 },
    soleBinding: { armor: 0, weapons: 0, tricks: 0, veterans: 0 },
    spells: pins.reduce((a, p) => a + p.spellCount, 0), endings: {}, voice: {},
    voiceOnPinDays: pins.reduce((a, p) => a + p.voiceOnPinDays, 0),
    snapshotDays: pins.reduce((a, p) => a + p.snapshotDays, 0),
    standingDist: {} };
  for (const p of pins) {
    for (const k of Object.keys(p.kinds)) agg.kinds[k] = (agg.kinds[k] || 0) + p.kinds[k];
    for (const k of Object.keys(agg.binding)) { agg.binding[k] += p.binding[k]; agg.soleBinding[k] += p.soleBinding[k]; }
    for (const k of Object.keys(p.endings)) agg.endings[k] = (agg.endings[k] || 0) + p.endings[k];
    for (const k of Object.keys(p.voice)) agg.voice[k] = (agg.voice[k] || 0) + p.voice[k];
    for (const k of Object.keys(p.standingDist)) agg.standingDist[k] = (agg.standingDist[k] || 0) + p.standingDist[k];
  }
  return agg;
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
    standing199On: !!data.holderlaunchOn, standing199Env: data.holderlaunchEnv != null ? data.holderlaunchEnv : null, // corpus fields keep arm-1 names
    holderLaunchFires: data.holderLaunchFires != null ? data.holderLaunchFires : null,
    champrestraintOn: !!data.champrestraintOn, champrestraintEnv: data.champrestraintEnv != null ? data.champrestraintEnv : null,
    champRestraintFires: data.champRestraintFires != null ? data.champRestraintFires : null,
    champRestraintLog: data.champRestraintLog || [],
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
    pin: pinCensus(data),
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
    pin: pinAggregate(perSeed),
    instrumentErrors: perSeed.reduce((a, s) => a + s.instrumentErrors, 0),
    tierstrikeOnRows: perSeed.reduce((a, s) => a + s.tierstrikeOnRows, 0),
    allyFromStartRows: perSeed.reduce((a, s) => a + s.allyFromStartRows, 0),
    gearaccessOnFiles: perSeed.filter(s => s.gearaccessOn).length,
    gearaccessEnvNullFiles: perSeed.filter(s => s.gearaccessEnv === null).length,
    gearaccessEnv1Files: perSeed.filter(s => s.gearaccessEnv === '1').length,
    gearaccessFires: perSeed.reduce((a, s) => a + (s.gearaccessFires || 0), 0),
    standing199OnFiles: perSeed.filter(s => s.standing199On).length,
    standing199EnvNullFiles: perSeed.filter(s => s.standing199Env === null).length,
    standing199Env1Files: perSeed.filter(s => s.standing199Env === '1').length,
    holderLaunchFires: perSeed.reduce((a, s) => a + (s.holderLaunchFires || 0), 0),
    champrestraintOnFiles: perSeed.filter(s => s.champrestraintOn).length,
    champrestraintEnvNullFiles: perSeed.filter(s => s.champrestraintEnv === null).length,
    champrestraintEnv1Files: perSeed.filter(s => s.champrestraintEnv === '1').length,
    champRestraintFires: perSeed.reduce((a, s) => a + (s.champRestraintFires || 0), 0),
    champRestraintLog: [].concat.apply([], perSeed.map(s => s.champRestraintLog.map(g => Object.assign({ seed: s.seed }, g)))),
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
      vpDeaths: s.vpDeaths, gearEnd: s.gearEnd, pin: s.pin,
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

function compareLegs(before, unrestrained, after, panel) {
  // Frozen bars: sim-champrestraint-b-prereg.md §3.
  const pSpreadPass = after.anyTierSeedCount >= before.anyTierSeedCount + 2;
  const pKillsPass = after.kills >= before.kills && (after.killSeedCount || 0) >= 2 &&
    after.kills >= 0.5 * unrestrained.kills;
  const pIdlePass = (after.idleStranded || 0) <= (before.idleStranded || 0) - 2 ||
    (after.idleStranded || 0) <= 1;
  const primaryPass = pSpreadPass && pKillsPass && pIdlePass;
  const deathsDelta = (after.vpDeathsPer100d != null && before.vpDeathsPer100d != null)
    ? +(after.vpDeathsPer100d - before.vpDeathsPer100d).toFixed(2) : null;
  const deathsAllDelta = (after.deathsTotalPer100d != null && before.deathsTotalPer100d != null)
    ? +(after.deathsTotalPer100d - before.deathsTotalPer100d).toFixed(2) : null;
  const gVpPass = deathsDelta != null && deathsDelta <= 2.0;
  const villagesDelta = (after.villagesLost | 0) - (before.villagesLost | 0);
  const gVillagesPass = villagesDelta <= 2 && after.villagesLost <= unrestrained.villagesLost + 1;
  const gLeadAbsPass = after.leadDeaths <= before.leadDeaths + 1 &&
    after.leadDeaths <= unrestrained.leadDeaths;
  const rate = x => x.fought > 0 ? x.leadDeaths / x.fought : null;
  const rateB = rate(before), rateU = rate(unrestrained), rateA = rate(after);
  const gLeadRatePass = rateA != null &&
    (rateB == null ? rateA <= 0.05 : rateA <= rateB + 0.02) &&
    (rateU == null ? true : rateA <= rateU + 0.01);
  const comm = panelCommunity(panel);
  const expectedPairs = (before.seeds || []).length || 16;
  const gCommunityPass = comm == null ? null
    : (comm.pairs === expectedPairs && comm.status !== 'regression_signal' && comm.status !== 'not_observed');
  const nFiles = (before.seeds || []).length;
  const legW0 = (x, pair, restraint) =>
    x.instrumentErrors === 0 && x.tierstrikeOnRows === x.fought &&
    x.allyFromStartRows === x.fought &&
    x.gearaccessOnFiles === (pair ? nFiles : 0) &&
    (pair ? x.gearaccessEnv1Files === nFiles : x.gearaccessEnvNullFiles === nFiles) &&
    x.standing199OnFiles === (pair ? nFiles : 0) &&
    (pair ? x.standing199Env1Files === nFiles : x.standing199EnvNullFiles === nFiles) &&
    x.champrestraintOnFiles === (restraint ? nFiles : 0) &&
    (restraint ? x.champrestraintEnv1Files === nFiles : x.champrestraintEnvNullFiles === nFiles) &&
    x.tierstrikeOnFiles === nFiles && x.partystartOnFiles === nFiles;
  const w0Pass = legW0(before, false, false) && legW0(unrestrained, true, false) &&
    legW0(after, true, true);
  const insufficient = (after.holderLaunchFires || 0) < 3 || (after.gearaccessFires || 0) < 3 ||
    (after.champRestraintFires || 0) < 3;
  const corePass = primaryPass && gVpPass && gVillagesPass && gLeadAbsPass && gLeadRatePass && w0Pass;
  const verdict = insufficient ? 'INSUFFICIENT-DATA'
    : (!corePass || gCommunityPass === false ? 'NO-GO'
      : (gCommunityPass === null ? 'PENDING-PANEL' : 'ENABLE-GO'));
  const slim = x => ({ fought: x.fought, pool: x.pool, evades: x.evades, kills: x.kills,
    killsBySeed: x.killsBySeed, leadDeaths: x.leadDeaths,
    leadRate: rate(x) == null ? null : +(rate(x) * 100).toFixed(2),
    anyTierRows: x.anyTierRows, anyTierSeeds: x.anyTierSeeds, anyTierSeedCount: x.anyTierSeedCount,
    anyTierRowsBySeed: x.anyTierRowsBySeed, tierStrikes: x.tierStrikes,
    weaponGrants: x.weaponGrants, weaponGrantsBySource: x.weaponGrantsBySource,
    weaponGrantsByDest: x.weaponGrantsByDest, takes: x.takes, corpseLeft: x.corpseLeft,
    vpDeaths: x.vpDeaths, totalDays: x.totalDays, vpDeathsPer100d: x.vpDeathsPer100d,
    deathCausesVp: x.deathCausesVp, deathCauseSharesVp: x.deathCauseSharesVp,
    villagesLost: x.villagesLost, pin: x.pin || null, instrumentErrors: x.instrumentErrors,
    gearaccessFires: x.gearaccessFires, holderLaunchFires: x.holderLaunchFires,
    champRestraintFires: x.champRestraintFires, champRestraintLog: x.champRestraintLog,
    killSeeds: x.killSeeds, killSeedCount: x.killSeedCount,
    idleStranded: x.idleStranded, idleSeeds: x.idleSeeds,
    deathsTotal: x.deathsTotal, deathsTotalPer100d: x.deathsTotalPer100d,
    wall: x.wall, perSeed: x.perSeed });
  return { verdict,
    PRIMARY: { rule: 'P-SPREAD any-tier seeds after >= before+2 AND P-KILLS kills after >= before, kill seeds >=2, kills >=50% unrestrained AND P-IDLE idle after <= before-2 or <=1',
      beforeSeeds: before.anyTierSeedCount, unrestrainedSeeds: unrestrained.anyTierSeedCount,
      afterSeeds: after.anyTierSeedCount, pSpreadPass,
      killsBefore: before.kills, killsUnrestrained: unrestrained.kills, killsAfter: after.kills,
      killSeedsBefore: before.killSeeds, killSeedsUnrestrained: unrestrained.killSeeds,
      killSeedsAfter: after.killSeeds, pKillsPass,
      idleStrandedBefore: before.idleStranded, idleStrandedUnrestrained: unrestrained.idleStranded,
      idleStrandedAfter: after.idleStranded, pIdlePass, pass: primaryPass },
    INSUFFICIENT: { rule: 'holderLaunchFires <3 OR gearaccessFires <3 OR champRestraintFires <3 on after leg',
      holderLaunchFires: after.holderLaunchFires || 0, gearaccessFires: after.gearaccessFires || 0,
      champRestraintFires: after.champRestraintFires || 0, hit: insufficient },
    G_VP: { rule: 'vp deaths/100d after-before <= +2.0',
      before: before.vpDeathsPer100d, unrestrained: unrestrained.vpDeathsPer100d,
      after: after.vpDeathsPer100d, delta: deathsDelta, pass: gVpPass },
    G_VILLAGES: { rule: 'villages lost after <= before+2 AND <= unrestrained+1',
      before: before.villagesLost, unrestrained: unrestrained.villagesLost,
      after: after.villagesLost, delta: villagesDelta, pass: gVillagesPass },
    ALL_DEATHS_DIAGNOSTIC: { rule: 'all-deaths/100d reported ONLY, NOT a guardrail (counts monster deaths)',
      before: before.deathsTotalPer100d, unrestrained: unrestrained.deathsTotalPer100d,
      after: after.deathsTotalPer100d, delta: deathsAllDelta, pass: null },
    G_LEAD_ABS: { rule: 'lead deaths after <= before+1 AND after <= unrestrained',
      before: before.leadDeaths, unrestrained: unrestrained.leadDeaths,
      after: after.leadDeaths, pass: gLeadAbsPass },
    G_LEAD_RATE: { rule: 'lead/fought after <= before rate+2pp (before fought=0: <=5%) AND <= unrestrained rate+1pp',
      beforeRatePct: rateB == null ? null : +(rateB * 100).toFixed(2),
      unrestrainedRatePct: rateU == null ? null : +(rateU * 100).toFixed(2),
      afterRatePct: rateA == null ? null : +(rateA * 100).toFixed(2),
      foughtBefore: before.fought, foughtUnrestrained: unrestrained.fought, foughtAfter: after.fought,
      pass: gLeadRatePass },
    G_COMMUNITY: { rule: 'panel communityLost pairs == band size AND status != regression_signal AND status != not_observed',
      expectedPairs, communityLost: comm, pass: gCommunityPass },
    W0: { rule: '0 instrument errors; substrate rows/files; leg flags match corpus fields all 3 legs', pass: w0Pass },
    before: slim(before), unrestrained: slim(unrestrained), after: slim(after) };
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
    gearaccessFires: 0, standing199OnFiles: 0, standing199EnvNullFiles: 16,
    standing199Env1Files: 0, holderLaunchFires: 0,
    champrestraintOnFiles: 0, champrestraintEnvNullFiles: 16, champrestraintEnv1Files: 0,
    champRestraintFires: 0, champRestraintLog: [], villagesLost: 4,
    killSeeds: [1, 2], killSeedCount: 2, idleStranded: 10, idleSeeds: [1, 2, 3],
    deathsTotal: 120, deathsTotalPer100d: 12,
    tierstrikeOnFiles: 16, partystartOnFiles: 16,
    pool: 20, evades: 10, killsBySeed: {}, anyTierRows: 7, anyTierSeeds: [1, 2, 3, 4, 5],
    anyTierRowsBySeed: {}, tierStrikes: 30, weaponGrants: 12,
    weaponGrantsBySource: {}, weaponGrantsByDest: {}, takes: 2, corpseLeft: 0,
    vpDeaths: 100, totalDays: 1000, deathCausesVp: {}, deathCauseSharesVp: {},
    villagesLost: 4, wall: {}, perSeed: [], pin: { pinDays: 10, unclassified: 0, endings: { 'released-up': 1 } } }, o);
  const afterGO = o => mk(Object.assign({ anyTierSeedCount: 7, kills: 3,
    killSeeds: [1, 3], killSeedCount: 2, idleStranded: 8, idleSeeds: [1, 2],
    gearaccessOnFiles: 16, gearaccessEnvNullFiles: 0, gearaccessEnv1Files: 16,
    gearaccessFires: 9, standing199OnFiles: 16, standing199EnvNullFiles: 0,
    standing199Env1Files: 16, holderLaunchFires: 7,
    champrestraintOnFiles: 16, champrestraintEnvNullFiles: 0,
    champrestraintEnv1Files: 16, champRestraintFires: 5, leadDeaths: 0 }, o));
  const unrestrainedGO = o => afterGO(Object.assign({
    champrestraintOnFiles: 0, champrestraintEnvNullFiles: 16,
    champrestraintEnv1Files: 0, champRestraintFires: 0,
    kills: 4, leadDeaths: 1, fought: 20, tierstrikeOnRows: 20, allyFromStartRows: 20 }, o));
  const panelOk = { communityLost: { status: 'no_material_signal', pairs: 16, before: 0.5, after: 0.5, delta: 0 } };
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({}), panelOk).verdict, 'ENABLE-GO', 'ENABLE-GO shape');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({}), null).verdict, 'PENDING-PANEL', 'no panel never GO');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ anyTierSeedCount: 6 }), panelOk).verdict, 'NO-GO', 'spread +1 only');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ killSeedCount: 1, killSeeds: [1] }), panelOk).verdict, 'NO-GO', 'kills one-seed pile');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ idleStranded: 9 }), panelOk).verdict, 'NO-GO', 'idle drains only 1');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ deathsTotalPer100d: 99 }), panelOk).verdict, 'ENABLE-GO', 'all-deaths diagnostic only, never judged');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ villagesLost: 7 }), panelOk).verdict, 'NO-GO', 'villages +3 fails cost guardrail');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ villagesLost: 5 }), panelOk).verdict, 'ENABLE-GO', 'villages within before+2 and unrestrained+1');
  eq(classifyVoice('📡 The fifth draft stays in the wings — blood your fighters (1 of 2 veterans).'), 'hold-beat-5', 'voice hold beat');
  eq(classifyVoice('Ana hefts the Phase blade. "x"'), 'holder-launch', 'voice holder');
  const pc = pinCensus({ endReason: 'horizon', days: 10, pinSays: [], expFights: [],
    pinDaily: [ { day: 1, gated: 150, pinKind: null }, { day: 2, gated: 199, pinKind: 'defer5', raw: 260, capped: 240, rd5: { short: ['veterans'], veterans: 1 }, deficits: { veterans: 1 } },
      { day: 3, gated: 199, pinKind: 'defer5', raw: 260, capped: 240, rd5: { short: ['veterans'], veterans: 1 }, deficits: { veterans: 1 } },
      { day: 4, gated: 240, pinKind: null, raw: 260, capped: 240, peak: 5, rd5: { short: [], veterans: 2 } } ] });
  eq(pc.pinDays, 2, 'pin census days'); eq(pc.spells[0].endKind, 'released-up', 'pin release classified');
  eq(pc.binding.veterans, 2, 'pin binding veterans');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ holderLaunchFires: 2 }), panelOk).verdict, 'INSUFFICIENT-DATA', 'holder lever barely fires');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ kills: 1 }), panelOk).verdict, 'NO-GO', 'kills regress');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ vpDeathsPer100d: 12.01 }), panelOk).verdict, 'NO-GO', 'deaths guardrail');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ leadDeaths: 2 }), panelOk).verdict, 'NO-GO', 'lead guardrail');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ gearaccessFires: 2 }), panelOk).verdict, 'INSUFFICIENT-DATA', 'lever barely fires');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ instrumentErrors: 1 }), panelOk).verdict, 'NO-GO', 'W0 errors');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({}), { communityLost: { status: 'regression_signal', pairs: 16 } }).verdict, 'NO-GO', 'community signal');
  eq(compareLegs(mk({}), unrestrainedGO({ leadDeaths: 0 }), afterGO({ leadDeaths: 1 }), panelOk).verdict, 'NO-GO', 'lead abs vs unrestrained');
  eq(compareLegs(mk({ leadDeaths: 1, fought: 100, tierstrikeOnRows: 100, allyFromStartRows: 100 }), unrestrainedGO({ leadDeaths: 5, fought: 100, tierstrikeOnRows: 100, allyFromStartRows: 100 }), afterGO({ leadDeaths: 2, fought: 10 }), panelOk).G_LEAD_RATE.pass, false, 'lead rate vs before+2pp');
  eq(compareLegs(mk({}), unrestrainedGO({ kills: 10 }), afterGO({ kills: 4 }), panelOk).verdict, 'NO-GO', 'kills retention <50% unrestrained');
  eq(compareLegs(mk({ idleStranded: 2 }), unrestrainedGO({}), afterGO({ idleStranded: 1 }), panelOk).PRIMARY.pIdlePass, true, 'idle floor <=1');
  eq(compareLegs(mk({}), unrestrainedGO({}), afterGO({ champRestraintFires: 2 }), panelOk).verdict, 'INSUFFICIENT-DATA', 'restraint barely fires');
  console.log('analyze-champrestraint-b selftest: ' + n + ' checks PASS');
  return true;
}

if (require.main === module) (function () {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { selftest(); return; }
  const repo = path.join(__dirname, '..');
  const val = (flag, dflt) => args.indexOf(flag) >= 0 ? args[args.indexOf(flag) + 1] : dflt;
  if (args[0] === 'compare') {
    const bDir = val('--before', path.join(repo, 'evidence', '2026-12-05', 'perseed-champrestraint-b-before'));
    const aDir = val('--after', path.join(repo, 'evidence', '2026-12-05', 'perseed-champrestraint-b-after'));
    const outFile = val('--out', path.join(repo, 'evidence', '2026-12-05', 'champrestraint-b-compare.json'));
    const panelFile = val('--panel', null);
    const panel = panelFile ? JSON.parse(fs.readFileSync(panelFile, 'utf8')) : null;
    const uDir = val('--unrestrained', path.join(repo, 'evidence', '2026-12-05', 'perseed-champrestraint-b-unrestrained'));
    const res = compareLegs(analyzeDir(bDir), analyzeDir(uDir), analyzeDir(aDir), panel);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
    console.log(JSON.stringify(Object.assign(res, { out: path.relative(repo, outFile) }), null, 2));
    return;
  }
  const dir = val('--dir', path.join(repo, 'evidence', '2026-12-05', 'perseed-champrestraint-b-before'));
  const outFile = val('--out', path.join(repo, 'evidence', '2026-12-05', 'champrestraint-b-before-analysis.json'));
  const res = analyzeDir(dir);
  fs.writeFileSync(outFile, JSON.stringify(res, null, 2) + '\n');
  const { perSeed, ...summary } = res;
  console.log(JSON.stringify(Object.assign(summary, { out: path.relative(repo, outFile) }), null, 2));
})();

module.exports = { anyTierRow, analyzeFile, analyzeDir, compareLegs, panelCommunity, selftest, pinCensus, pinAggregate, classifyVoice };
