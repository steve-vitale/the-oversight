// vetpair-analyze-20261212.js — pair-hunt verdict
// (arm sim-vetpair-a). Bars frozen in
// evidence/2026-12-12/sim-vetpair-a-prereg.md.
// Usage: node scripts/vetpair-analyze-20261212.js [seedsCsv] [outJson]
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
  r.vp = { plans: st.vetpairPlans || 0, voices: st.vetpairVoices || 0,
    launches: st.vetpairLaunches || 0, fallbacks: st.vetpairFallbacks || 0,
    contacts: st.vetpairContacts || 0, standdowns: st.vetpairStanddowns || 0 };
  r.vpLines = (j.says || []).filter(s =>
    /blooded on the fourth|walks with me|second, or I|none of the blood/i
      .test(s.line)).map(s => ({ day: s.day, line: s.line }));
  return r;
}
function flagsExact(rows, leg) {
  return rows.every(r => {
    const f = r.flags; if (!f) return false;
    return f.vetpair === (leg === 'treatment' ? '1' : '0') &&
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
  p.vp = {};
  for (const k of ['plans','voices','launches','fallbacks','contacts','standdowns'])
    p.vp[k] = rows.reduce((t, r) => t + r.vp[k], 0);
  p.peoplePerRun = rows.length ? +(p.personDeaths / rows.length).toFixed(3) : null;
  return p;
}
function judge(control, treatment, judgedN) {
  const c = pooled(control, 'control'), t = pooled(treatment, 'treatment');
  const gate = c.errors === 0 && t.errors === 0 && c.flagsOk && t.flagsOk &&
    c.residual === 0 && t.residual === 0 && c.n === judgedN && t.n === judgedN;
  const mechanism = t.vp.plans > 0 && t.vp.launches > 0 &&
    Object.values(c.vp).every(x => x === 0) && t.vp.voices <= t.vp.plans;
  const primary = t.wave5 >= c.wave5 + 2 && t.vets2ever >= c.vets2ever &&
    t.livingAtSitSum >= c.livingAtSitSum;
  const guardrails = t.wins >= c.wins && t.national >= c.national &&
    t.sat >= c.sat && t.lost <= c.lost &&
    t.medianGameDays >= c.medianGameDays - 3 && t.starvation <= c.starvation;
  const people = t.peoplePerRun <= c.peoplePerRun + 0.5;
  const pilotKill = !gate || t.vp.plans === 0 || t.vp.launches === 0 ||
    t.wins <= c.wins - 2 || t.national <= c.national - 2 ||
    t.lost >= c.lost + 2 || t.peoplePerRun > c.peoplePerRun + 1.0 ||
    t.starvation >= c.starvation + 3;
  return { verdict: (gate && mechanism && primary && guardrails && people)
      ? 'GO' : 'NO-GO',
    gate, mechanism, primary, guardrails, people, pilotKill,
    control: c, treatment: t };
}
if (require.main === module) {
  const seeds = (process.argv[2] || '').split(',').map(Number).filter(Boolean);
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-12',
    'perseed-vetpair-a');
  const load = leg => seeds.map(seed => classify(JSON.parse(
    fs.readFileSync(path.join(dir, 'vetpair-' + leg + '-s' + seed + '.json'), 'utf8'))));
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
      livingAtSit: r.livingAtSit, defer5Days: r.defer5Days, vp: r.vp,
      personDeaths: r.personDeaths, starvation: r.starvation,
      errors: r.errors }));
  console.log(JSON.stringify({ verdict: out.verdict, gate: out.gate,
    mechanism: out.mechanism, primary: out.primary,
    guardrails: out.guardrails, people: out.people,
    pilotKill: out.pilotKill, control: out.control,
    treatment: out.treatment }, null, 2));
}
module.exports = { classify, pooled, judge, flagsExact };
