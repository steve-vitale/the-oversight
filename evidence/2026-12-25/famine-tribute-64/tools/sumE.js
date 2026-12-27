// sum.js: the famine-tribute 64, read once, in the committed order
// (exposure, harm, masters and rivals, the rules, the addendum's items).
'use strict';
const fs = require('fs');
const OUT = 'D:/owtmp/w8/t64/out-e', SUF = process.argv[2] ? '-' + process.argv[2] : '';
const P = ['playloop', 'capable-answers'], S = []; for (let s = +(process.argv[3] || 81401); s <= +(process.argv[4] || 81464); s++) S.push(s);
const ld = (A, p, s) => { const f = `${OUT}/${A}-${p}-${s}${SUF}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
let st = 12345; const rnd = () => (st = (st * 1103515245 + 12345) % 2147483648) / 2147483648;
const mean = a => a.length ? a.reduce((t, x) => t + x, 0) / a.length : null;
function boot(d) { if (!d.length) return null; const bs = []; for (let b = 0; b < 4000; b++) { const s = []; for (let i = 0; i < d.length; i++) s.push(d[Math.floor(rnd() * d.length)]); bs.push(mean(s)); } bs.sort((a, b) => a - b); return { mean: +mean(d).toFixed(3), lo: +bs[100].toFixed(3), hi: +bs[3899].toFixed(3), n: d.length }; }
const med = a => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const calRD = (j, W) => { const d = (j.ledger || {}).days || []; let t = 0; for (let i = 0; i < d.length; i++) { if (d[i].day > W) break; const nx = i + 1 < d.length ? Math.min(d[i + 1].day, W + 1) : Math.min((j.day || d[i].day) + 1, W + 1); t += (d[i].heads || 0) * Math.max(0, nx - d[i].day); } return t; };
function run(j) {
  const tw = j.tw || {}, M = j.masters || {}, L = (j.ledger || {}).days || [];
  const linkDays = tw.days || [], lday = new Set(linkDays.map(d => d[0]));
  const hungryLinkDays = L.filter(d => lday.has(d.day) && d.heads > 0 && (d.end || 0) / (d.heads * 2000) < 3).length;
  // masters: per day rows [day, primary, nights, famine, pop]
  const mByDay = {}; for (const r of M.days || []) (mByDay[r[0]] = mByDay[r[0]] || []).push(r);
  const mNights = (M.days || []).map(r => r[2]); const mFam = (M.days || []).filter(r => r[3]).length;
  const masterIds = [...new Set((M.days || []).map(r => r[1]))];
  const raidsByMasters = (M.raids || []).filter(r => masterIds.includes(r[1])).length;
  const twoMasterDays = Object.values(mByDay).filter(rs => new Set(rs.map(r => r[1])).size >= 2).length;
  // settles by branch (from the settle record and the master's state that day)
  const kinds = { served: 0, starvingTake: 0, hardTake: 0, selfAsked: 0, waits: 0, short: 0, paid: 0, grain: 0 }; let took = 0, written = 0, silent = 0;
  for (const s of tw.settles || []) {
    const mr = (mByDay[s.day] || []).find(r => r[1] === s.primary) || (mByDay[s.day - 1] || []).find(r => r[1] === s.primary);
    const starving = mr ? (mr[3] || mr[2] < 0.5) : false;
    if (s.served) kinds.served++; else if (s.selfAsked) { kinds.selfAsked++; silent++; } else if (s.deferred) kinds.waits++;
    else if (s.short > 0 && s.trust === -6 && (s.took > 0 || starving)) { if (starving) kinds.starvingTake++; else kinds.hardTake++; }
    else if (s.short > 0) kinds.short++; else kinds.paid++;
    if (s.grain > 0) kinds.grain++; took += s.took || 0; written += s.arrears || 0;
  }
  const paidKcal = (tw.pays || []).reduce((t, p) => t + Math.max(0, p[1]), 0);
  // person-days away at another village's fire (time or hands for tribute)
  const awayDays = new Set((M.away || []).filter(r => masterIds.includes(r[1]) || true).map(r => r[0])).size;
  const awayMaster = new Set((M.away || []).filter(r => masterIds.includes(r[1])).map(r => r[0])).size;
  // the week before the first tribute week (first link day), Haven's nights
  const first = linkDays.length ? linkDays[0][0] : null;
  const pre = first == null ? null : (M.haven || []).filter(r => r[0] >= first - 7 && r[0] < first).map(r => r[1]);
  const preL = first == null ? null : L.filter(d => d.day >= first - 7 && d.day < first);
  return { withLink: linkDays.length ? 1 : 0, linkDays: linkDays.length, hungryLinkDays, masters: masterIds.length, mNightsMed: med(mNights), mNightsMin: mNights.length ? Math.min(...mNights) : null, mFamDays: mFam, raidsByMasters, twoMasterDays,
    kinds, took, written, paidKcal, silent, awayDays, awayMaster, bot: tw.bot || {}, first,
    preWeek: first == null ? null : { nights: pre, hungerMax: Math.max(0, ...preL.map(d => d.hungerLevel || 0)), storesEnd: preL.length ? Math.round(preL[preL.length - 1].end) : null, heads: preL.length ? preL[preL.length - 1].heads : null },
    rivalsEnd: j.rivalsEnd || [] };
}
const out = { missing: [], perBot: {} };
for (const p of P) {
  const pairs = S.filter(s => { const a = ld('baseE', p, s), b = ld('TF', p, s); if (!a) out.missing.push(`baseE-${p}-${s}`); if (!b) out.missing.push(`TF-${p}-${s}`); return a && b; });
  const g = {}; for (const s of pairs) g[s] = { base: ld('baseE', p, s), TF: ld('TF', p, s) };
  const row = { pairs: pairs.length };
  for (const A of ['base', 'TF']) {
    const rs = pairs.map(s => g[s][A]), xs = rs.map(run);
    const sumk = {}; for (const x of xs) for (const [k, v] of Object.entries(x.kinds)) sumk[k] = (sumk[k] || 0) + v;
    const botk = {}; for (const x of xs) for (const [k, v] of Object.entries(x.bot)) if (/caWeek|plTributeWeek/.test(k)) botk[k] = (botk[k] || 0) + v;
    const fell = pairs.map((s, i) => [s, rs[i], xs[i]]).filter(([, j]) => j.communityLost);
    const rivals = {}; for (const x of xs) for (const r of x.rivalsEnd) { const o = rivals[r[0]] = rivals[r[0]] || { runs: 0, pop: [], pantry: [], famine: 0, extinct: 0 }; o.runs++; o.pop.push(r[1]); o.pantry.push(r[2]); o.famine += r[3]; o.extinct += r[4]; }
    for (const o of Object.values(rivals)) { o.popMed = med(o.pop); o.pantryMed = med(o.pantry); delete o.pop; delete o.pantry; }
    row[A] = {
      exposure: { runsWithLink: xs.filter(x => x.withLink).length, runsLinkFamine: xs.filter(x => x.hungryLinkDays > 0).length, linkDays: xs.reduce((t, x) => t + x.linkDays, 0), hungryLinkDays: xs.reduce((t, x) => t + x.hungryLinkDays, 0) },
      harm: { lost: rs.filter(j => j.communityLost).length, residentDays: rs.reduce((t, j) => t + j.residentDays, 0), humanDeaths: rs.reduce((t, j) => t + (j.humanDeaths || 0), 0), wins: rs.filter(j => j.won).length },
      masters: { masterNightsMedianOfRuns: med(xs.filter(x => x.mNightsMed != null).map(x => x.mNightsMed)), masterNightsLowest: Math.min(...xs.filter(x => x.mNightsMin != null).map(x => x.mNightsMin), Infinity), masterFamineDays: xs.reduce((t, x) => t + x.mFamDays, 0), raidsByMasters: xs.reduce((t, x) => t + x.raidsByMasters, 0) },
      rivalsEnd: rivals,
      rules: { settles: sumk, kcalTaken: xs.reduce((t, x) => t + x.took, 0), kcalPaid: xs.reduce((t, x) => t + x.paidKcal, 0), kcalWrittenOwed: xs.reduce((t, x) => t + x.written, 0), silentWeeks: xs.reduce((t, x) => t + x.silent, 0), bot: botk },
      addendum: { twoMasterRuns: xs.filter(x => x.twoMasterDays > 0).length, twoMasterEnds: pairs.map((s, i) => [s, xs[i], rs[i]]).filter(([, x]) => x.twoMasterDays > 0).map(([s, x, j]) => [s, x.twoMasterDays, j.communityLost ? 'lost' : 'kept', j.won ? 'won' : '']), personDaysAway: xs.reduce((t, x) => t + x.awayDays, 0), personDaysAwayAtMaster: xs.reduce((t, x) => t + x.awayMaster, 0),
        fallen: fell.map(([s, j, x]) => ({ seed: s, endDay: j.day, scatter: j.scatterCause, firstTributeDay: x.first, weekBefore: x.preWeek })) },
    };
  }
  row.lostDiff = boot(pairs.map(s => (g[s].TF.communityLost ? 1 : 0) - (g[s].base.communityLost ? 1 : 0)));
  row.residentDaysDiff = boot(pairs.map(s => g[s].TF.residentDays - g[s].base.residentDays));
  const Ws = pairs.map(s => Math.min(g[s].base.day || 0, g[s].TF.day || 0));
  row.extraCalendar = { label: 'extra: same calendar days per pair, not the rule', residentDaysDiff: boot(pairs.map((s, i) => calRD(g[s].TF, Ws[i]) - calRD(g[s].base, Ws[i]))), lostDiff: boot(pairs.map((s, i) => ((g[s].TF.communityLost && g[s].TF.day <= Ws[i]) ? 1 : 0) - ((g[s].base.communityLost && g[s].base.day <= Ws[i]) ? 1 : 0))) };
  out.perBot[p] = row;
}
console.log(JSON.stringify(out, null, 1));
