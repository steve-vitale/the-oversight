// seekflip-analyze-20261213.js — capped-stack flip
// verdict (arm sim-seekflip-a). Bars frozen in
// evidence/2026-12-13/sim-seekflip-a-prereg.md.
// Usage: node scripts/seekflip-analyze-20261213.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
const MG = require('./lib/maybe-gz'); // per-seed evidence may be gzipped in place
const fs = require('fs');
const W = require(path.join(__dirname, 'wave5gate-analyze-20261212'));

function classify(j) {
  const r = W.classifySeed(j);
  const rows = (j.daily || []).filter(d => d.gate && d.day <= r.endDay)
    .map(d => d.gate);
  r.leg = j.leg;
  r.maxLivingVets = rows.reduce((m, g) => Math.max(m, g.w4KillersLiving || 0), 0);
  r.vets2ever = r.maxLivingVets >= 2;
  r.killersAll = rows.reduce((m, g) => Math.max(m, g.w4KillersAll || 0), 0);
  r.livingAtSit = rows.length ? (rows[rows.length - 1].w4KillersLiving || 0) : 0;
  r.defer5Days = r.gate.defer5Days || 0;
  const st = j.stats || {};
  r.va = { asks: st.vetaskAsks || 0, voices: st.vetaskVoices || 0,
    launches: st.vetaskLaunches || 0, trios: st.vetaskTrios || 0,
    blocks: st.vetaskBlocks || 0, contacts: st.vetaskContacts || 0,
    standdowns: st.vetaskStanddowns || 0,
    gateW4: st.vetaskGateW4 || 0, gateTrick: st.vetaskGateTrick || 0,
    gateAvoid: st.vetaskGateAvoid || 0, gateOther: st.vetaskGateOther || 0 };
  r.seek = { signsNoted: st.seekSignsNoted || 0,
    directed: st.seekDirectedLaunches || 0,
    blind: st.seekBlindLaunches || 0,
    armorBlocks: st.seekArmorBlocks || 0,
    voices: st.seekVoices || 0 };
  r.sw = { legBoosts: st.signWeightLegBoosts || 0,
    picks: st.signWeightPicks || 0,
    signSpecies: st.signWeightSignSpecies || 0,
    trickKnown: st.signWeightTrickKnown || 0,
    voices: st.signWeightVoices || 0 };
  r.sd = { stamps: st.seekDecayStamps || 0,
    voices: st.seekDecayVoices || 0,
    legsSkipped: st.seekDecayLegsSkipped || 0,
    picksSkipped: st.seekDecayPicksSkipped || 0,
    unstamped: st.seekDecayUnstampedContacts || 0 };
  r.vaLines = (j.says || []).filter(s =>
    /straight out at Haven|stands down|second, or I|none of the blood|walk that sign|hunt the sign|fourth-draft country|fresh sign|kin of it|court it again|one meeting on this sign/i
      .test(s.line)).map(s => ({ day: s.day, line: s.line }));
  return r;
}
function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    const stack = leg === 'treatment' ? '1' : null;
    return f.seekdecay === stack &&
      f.signweight === stack &&
      f.seekcontact === stack &&
      f.vetask === stack &&
      f.capvoice == null && f.capvoicetruth == null &&
      ['capspend','fragilefloor','chartercourt','tradepeer']
        .every(k => f[k] === '0') &&
      f.vetpair == null && f.soleshort === '0' &&
      ['w5seek','deedparty','meetsupply','signscholar','firstcontact',
       'holderbypass','askvoice','initstamp'].every(k => f[k] == null) &&
      ['signlaunch','compwide','holdersucc','rangerstamp','fragilesweep',
       'windowrestraint','vetseek','vettrick','vetreengage']
        .every(k => f[k] === '0');
  });
}
function pooled(rows, leg) {
  const p = W.pooled(rows);
  delete p.stackSilent; delete p.flagsOk;
  p.flagsOk = flagsExact(rows, leg);
  p.vets2ever = rows.filter(r => r.vets2ever).length;
  p.maxLivingVetsSum = rows.reduce((t, r) => t + r.maxLivingVets, 0);
  p.livingAtSitSum = rows.reduce((t, r) => t + r.livingAtSit, 0);
  p.killersAllSum = rows.reduce((t, r) => t + r.killersAll, 0);
  p.defer5Days = rows.reduce((t, r) => t + r.defer5Days, 0);
  p.va = {};
  for (const k of ['asks','voices','launches','trios','blocks','contacts','standdowns','gateW4','gateTrick','gateAvoid','gateOther'])
    p.va[k] = rows.reduce((t, r) => t + r.va[k], 0);
  p.seek = {};
  for (const k of ['signsNoted','directed','blind','armorBlocks','voices'])
    p.seek[k] = rows.reduce((t, r) => t + r.seek[k], 0);
  p.sw = {};
  for (const k of ['legBoosts','picks','signSpecies','trickKnown','voices'])
    p.sw[k] = rows.reduce((t, r) => t + r.sw[k], 0);
  p.sd = {};
  for (const k of ['stamps','voices','legsSkipped','picksSkipped','unstamped'])
    p.sd[k] = rows.reduce((t, r) => t + r.sd[k], 0);
  p.contactRate = p.va.launches ? +(p.va.contacts / p.va.launches).toFixed(3) : null;
  p.contactsPerDirected = p.seek.directed ? +(p.va.contacts / p.seek.directed).toFixed(3) : null;
  p.faced5Seeds = rows.filter(r => r.facedEver > 0).length;
  p.lesser = p.sat - rows.filter(r => r.sat && r.fullEver).length;
  p.gateRate = p.va.launches ? +(p.va.gateW4 / p.va.launches).toFixed(3) : null;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function judge(control, treatment, judgedN) {
  const c = pooled(control, 'control'), t = pooled(treatment, 'treatment');
  const bySeed = {};
  for (const r of control) bySeed[r.seed] = r;
  const heavyLost = treatment.filter(r => r.lost &&
    bySeed[r.seed] && !bySeed[r.seed].lost && r.va.contacts >= 4)
    .map(r => r.seed);
  const contactSeeds = treatment.filter(r => r.va.contacts >= 1)
    .map(r => ({ seed: r.seed, contacts: r.va.contacts,
      launches: r.va.launches, directed: r.seek.directed,
      picks: r.sw.picks, sd: r.sd, lost: r.lost, won: r.won,
      national: r.national, fullEver: r.fullEver, wave5: r.wave5,
      personDeaths: r.personDeaths,
      controlPersonDeaths: bySeed[r.seed] ? bySeed[r.seed].personDeaths : null,
      controlLost: bySeed[r.seed] ? bySeed[r.seed].lost : null,
      controlWon: bySeed[r.seed] ? bySeed[r.seed].won : null }));
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === judgedN && t.n === judgedN &&
    Object.values(c.va).every(x => x === 0) &&
    Object.values(c.seek).every(x => x === 0) &&
    Object.values(c.sw).every(x => x === 0) &&
    Object.values(c.sd).every(x => x === 0);
  const mechanism = t.va.launches >= 3 && t.seek.directed >= 2 &&
    t.seek.directed + t.seek.blind === t.va.launches &&
    t.va.contacts >= Math.ceil(t.va.launches / 2) &&
    t.va.contacts >= c.va.contacts + 3 &&
    t.sw.picks >= 1 && t.sd.stamps >= 1;
  const primary = t.wins >= c.wins - 1 &&
    t.national >= c.national - 1 &&
    t.fullEver >= c.fullEver - 1 && t.wave5 >= c.wave5 - 1 &&
    t.personDeaths <= Math.ceil(c.personDeaths * 1.10);
  const guardrails = t.lost <= c.lost + 1 && t.sat >= c.sat - 1 &&
    t.medianGameDays >= c.medianGameDays - 5 &&
    t.personDeaths <= Math.ceil(c.personDeaths * 1.10);
  const people = t.personDeaths <= Math.ceil(c.personDeaths * 1.10);
  const conversionCost = heavyLost.length === 0;
  const pilotKill = !gate || heavyLost.length > 0 ||
    t.wins <= c.wins - 2 || t.national <= c.national - 2 ||
    t.lost >= c.lost + 2 ||
    t.personDeaths > Math.ceil(c.personDeaths * 1.25) ||
    t.medianGameDays < c.medianGameDays - 10;
  return { verdict: (gate && mechanism && primary && guardrails &&
      conversionCost) ? 'GO' : 'NO-GO',
    gate, mechanism, primary, guardrails, people, conversionCost,
    heavyLost, contactSeeds, pilotKill, control: c, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-13',
    'perseed-seekflip-a');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    MG.readText(path.join(dir, 'seekflip-' + leg + '-s' + seed + '.json')))));
  const control = load('control'), treatment = load('treatment');
  const out = { seeds, control, treatment,
    ...judge(control, treatment, seeds.length) };
  if (process.argv[3]) fs.writeFileSync(process.argv[3],
    JSON.stringify(out, null, 2) + '\n');
  for (const r of [...control, ...treatment])
    console.log(JSON.stringify({ seed: r.seed, leg: r.leg, cls: r.gate.cls,
      unlockDay: r.gate.unlockDay, sitDay: r.sitDay, won: r.won,
      national: r.national, full: r.fullEver, wave5: r.wave5,
      maxLivingVets: r.maxLivingVets, killersAll: r.killersAll,
      livingAtSit: r.livingAtSit, defer5Days: r.defer5Days, va: r.va, seek: r.seek, sw: r.sw, sd: r.sd, vaLines: r.vaLines,
      personDeaths: r.personDeaths, starvation: r.starvation,
      errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    mechanism: out.mechanism, primary: out.primary,
    guardrails: out.guardrails, people: out.people,
    conversionCost: out.conversionCost, heavyLost: out.heavyLost,
    contactSeeds: out.contactSeeds,
    pilotKill: out.pilotKill, control: out.control,
    treatment: out.treatment }, null, 2));
}
module.exports = { classify, pooled, judge, flagsExact };
