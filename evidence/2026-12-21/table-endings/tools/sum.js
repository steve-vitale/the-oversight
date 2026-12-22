// node sum.js dir [label]  -> endings, downgrade reasons, Table detail (w5-r4)
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const D = require('D:/owtmp/w5/t10d/src/data/table-beats.json');
const reasonKinds = [];
for (const [pid, p] of Object.entries(D.paths)) {
  if (p.barFail) reasonKinds.push([p.barFail.slice(0, 40), 'bar']);
  for (const r of (p.reads || [])) if (r.short) reasonKinds.push([r.short.slice(0, 40), 'read-short']);
  if (p.stakeFail) reasonKinds.push([p.stakeFail.slice(0, 40), 'stake']);
  for (const l of (p.limits || [])) if (l.fail) reasonKinds.push([l.fail.slice(0, 40), 'limit']);
}
function kind(reason) {
  if (/the table wanted/.test(reason)) return 'bar';
  for (const [t, k] of reasonKinds) if (reason.indexOf(t) >= 0) return k;
  if (/backfires|hollow mid-merge|curdled|cage closed|convicted you|closed ranks|audience turned/.test(reason)) return 'limit';
  if (/price you could not pay|no one left to name/.test(reason)) return 'price-unpayable';
  return 'other:' + reason.slice(0, 50);
}
function ending(o) {
  const re = o.tp.runEndFull, sc = o.tp.scatter;
  if (!o.over) return { cat: sc ? 'still-going(scattered)' : 'still-going', day: o.day };
  const r = re ? re.reason : '?';
  if (r === 'table-won') return { cat: 'table-won', day: re.day, sub: (re.winTier || '') + ' ' + (re.path || '') };
  if (r === 'table-downgraded') return { cat: 'table-downgraded', day: re.day };
  if (r === 'sad-winners') return { cat: 'rock-bottom', day: re.day };
  if (r === 'village-lost' || r === 'lone-death') {
    let cause = r === 'lone-death' ? 'lone-death:' + (re.why || '') : (re.why || '?');
    if (sc) cause = 'raid-broke-haven(' + (sc.cause || 'raid') + ' d' + sc.day + ')->' + cause;
    if (re.why === 'scattered' && !sc) cause = 'famine';
    if (re.why === 'last-bearer') cause = 'last-bearer:' + (re.cause || '?');
    return { cat: 'haven-lost', day: re.day, sub: cause };
  }
  return { cat: 'other:' + r, day: re && re.day };
}
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
const rows = [];
for (const f of files) {
  let o; try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.log('bad', f); continue; }
  const e = ending(o), tl = o.tp.tl, T = o.tp.table;
  const firstFail = (T.fails || [])[0] || null;
  const firstClose = (T.closes || [])[0] || null;
  const w0 = (tl.walks || [])[0] || null;
  rows.push({ f, seed: o.seed, policy: o.policy, region: o.start && o.start.region, season: o.start && o.start.season, end: e,
    announce: tl.announceDay, sit: tl.sit ? tl.sit.day : null, seat: T.seat, door: w0 ? w0.path : null, branch: w0 ? w0.branch : null, open: w0 && w0.opening ? w0.opening.open : null,
    terms: w0 && w0.opening ? w0.opening.terms.map(t => t.fact + '=' + t.have + ':' + t.n).join(' ') : null,
    failKind: firstFail ? kind(firstFail.reason) : null, failBeat: firstFail ? firstFail.beat : null, failReason: firstFail ? firstFail.reason : null,
    close: firstClose ? (firstClose.have - firstClose.bar) : null, closeBar: firstClose ? firstClose.bar : null, closeHave: firstClose ? firstClose.have : null,
    walks: (tl.walks || []).map(w => w.path).join('>'), result: T.result, oracle: tl.oracle || null, strong: tl.strong || null, ss: tl.strongSearches || null, ctx: o.tp.ctx,
    sitDoors: tl.sit ? tl.sit.doors : null, sitSnap: tl.sit ? tl.sit.snap : null, endSnap: o.tp.end, pressure: o.pressure, alive: o.alive, maxRoster: o.maxRoster, hungry: o.hungry, residentDays: o.residentDays, lowPantryDays: o.lowPantryDays, deathCauses: o.deathCauses, samples: tl.samples });
}
module.exports = { rows, kind };
if (require.main === module) {
  for (const pol of [...new Set(rows.map(r => r.policy))]) {
    const R = rows.filter(r => r.policy === pol);
    console.log(`\n== ${pol} (${R.length} runs, ${dir}) ==`);
    const by = {};
    for (const r of R) { const k = r.end.cat + (r.end.cat === 'haven-lost' ? ' / ' + r.end.sub.replace(/ d\d+/, '') : ''); (by[k] = by[k] || []).push(r.end.day); }
    for (const [k, ds] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) { ds.sort((a, b) => a - b); console.log(`${String(ds.length).padStart(3)}  ${k.padEnd(60)} days ${ds.join(',')}`); }
    const sat = R.filter(r => r.sit != null);
    console.log(`sat at the Table: ${sat.length}; seats ${JSON.stringify(sat.reduce((m, r) => (m[r.seat] = (m[r.seat] || 0) + 1, m), {}))}; sit days ${sat.map(r => r.sit).sort((a, b) => a - b).join(',')}`);
    const fk = {}; for (const r of sat) { const k = r.failKind || (r.result === 'won' ? 'won' : 'none'); fk[k] = (fk[k] || 0) + 1; }
    console.log('first-door result by kind:', JSON.stringify(fk));
    for (const r of sat) console.log(`  ${r.seed} ${r.region}/${r.season} sit d${r.sit} ${r.seat} door=${r.door}/${r.branch} open=${r.open} close=${r.closeHave}/${r.closeBar} -> ${r.result} ${r.failKind || ''}@b${r.failBeat == null ? '-' : r.failBeat} walks=${r.walks} | ${r.terms}${r.oracle ? ' | oracle ' + (r.oracle.win ? 'WIN' : 'no') + ' m' + r.oracle.margin + ' n' + r.oracle.nodes + (r.oracle.capped ? ' CAP' : '') + ' ' + r.oracle.ms + 'ms' : ''}`);
  }
}
