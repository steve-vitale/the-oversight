// node agg.js <outBase> [tags...]  per tag x policy: asks/day, presses/day, cold days and causes, endings
const fs = require('fs'), path = require('path');
const [OB, ...tags0] = process.argv.slice(2);
const tags = tags0.length ? tags0 : fs.readdirSync(OB);
const out = {};
for (const tag of tags) {
  const dir = path.join(OB, tag); if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const k = tag + ' ' + r.policy; const o = out[k] = out[k] || { runs: 0, days: 0, asks: 0, presses: 0, donate: 0, coldDays: 0, coldRuns: 0, causes: {}, endings: {}, lost: 0, cut: 0, burned: 0, errors: 0, perSeed: [] };
    const pr = Object.values(r.presses || {}).reduce((a, b) => a + b, 0);
    o.runs++; o.days += r.days; o.asks += r.asks; o.presses += pr; o.donate += (r.presses || {}).donateWood || 0;
    o.coldDays += r.coldDays; if (r.coldDays) o.coldRuns++; o.cut += r.cut || 0; o.burned += r.burned || 0; o.errors += (r.errors || []).length;
    for (const [c, n] of Object.entries(r.causes || {})) o.causes[c] = (o.causes[c] || 0) + n;
    const end = r.runEnd ? (r.runEnd.reason || 'ended') : (r.villageLost ? 'lost' : 'going');
    o.endings[end] = (o.endings[end] || 0) + 1; if (r.villageLost) o.lost++;
    o.perSeed.push([r.seed, r.days, r.asks, pr, r.coldDays, end]);
  }
}
for (const [k, o] of Object.entries(out)) {
  console.log(`${k}: runs ${o.runs} days ${o.days} asks/day ${(o.asks / o.days).toFixed(3)} presses/day ${(o.presses / o.days).toFixed(3)} (donate ${o.donate}) cold days ${o.coldDays} in ${o.coldRuns} runs ${JSON.stringify(o.causes)} cut/day ${(o.cut / o.days).toFixed(2)} burned/day ${(o.burned / o.days).toFixed(2)} endings ${JSON.stringify(o.endings)} errors ${o.errors}`);
}
if (process.env.SEEDS) for (const [k, o] of Object.entries(out)) console.log(k, JSON.stringify(o.perSeed.sort((a, b) => a[0] - b[0])));
