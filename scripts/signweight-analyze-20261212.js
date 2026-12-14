// signweight-analyze-20261212.js — sign-weight verdict
// (arm sim-signweight-a). Bars frozen in
// evidence/2026-12-12/sim-signweight-a-prereg.md.
// Usage: node scripts/signweight-analyze-20261212.js [seedsCsv] [outJson]
'use strict';
const path = require('path');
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
  r.vaLines = (j.says || []).filter(s =>
    /straight out at Haven|stands down|second, or I|none of the blood|walk that sign|hunt the sign|fourth-draft country|fresh sign|kin of it/i
      .test(s.line)).map(s => ({ day: s.day, line: s.line }));
  return r;
}
function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.signweight === (leg === 'treatment' ? '1' : null) &&
      f.seekcontact === '1' &&
      f.vetask === '1' &&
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
  p.contactRate = p.va.launches ? +(p.va.contacts / p.va.launches).toFixed(3) : null;
  p.gateRate = p.va.launches ? +(p.va.gateW4 / p.va.launches).toFixed(3) : null;
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function judge(control, treatment, judgedN) {
  const c = pooled(control, 'control'), t = pooled(treatment, 'treatment');
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === judgedN && t.n === judgedN;
  const mechanism = t.va.launches > 0 &&
    Object.values(c.sw).every(x => x === 0) &&
    t.seek.directed >= 1 &&
    t.seek.directed + t.seek.blind === t.va.launches &&
    t.sw.picks >= 1;
  const primary = t.va.contacts >= Math.ceil(t.va.launches / 2) &&
    t.va.contacts >= c.va.contacts + 3;
  const guardrails = t.wave5 >= c.wave5 - 1 &&
    t.wins >= c.wins - 1 && t.national >= c.national - 1 &&
    t.fullEver >= c.fullEver - 1 &&
    t.sat >= c.sat - 1 && t.lost <= c.lost + 1 &&
    t.medianGameDays >= c.medianGameDays - 5;
  const people = t.personDeaths <= Math.ceil(c.personDeaths * 1.10);
  const pilotKill = !gate || t.va.launches < 2 ||
    t.wins <= c.wins - 2 || t.national <= c.national - 2 ||
    t.lost >= c.lost + 2 ||
    t.personDeaths > Math.ceil(c.personDeaths * 1.25) ||
    t.medianGameDays < c.medianGameDays - 10;
  return { verdict: (gate && mechanism && primary && guardrails && people)
      ? 'GO' : 'NO-GO',
    gate, mechanism, primary, guardrails, people, pilotKill,
    control: c, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-signweight-a');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    fs.readFileSync(path.join(dir, 'signweight-' + leg + '-s' + seed + '.json'), 'utf8'))));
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
      livingAtSit: r.livingAtSit, defer5Days: r.defer5Days, va: r.va, seek: r.seek, sw: r.sw, vaLines: r.vaLines,
      personDeaths: r.personDeaths, starvation: r.starvation,
      errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    mechanism: out.mechanism, primary: out.primary,
    guardrails: out.guardrails, people: out.people,
    pilotKill: out.pilotKill, control: out.control,
    treatment: out.treatment }, null, 2));
}
module.exports = { classify, pooled, judge, flagsExact };
