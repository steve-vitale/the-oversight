// Round-5 busy-work comparison: headline numbers per probe dir, and the new
// cards (shown, pressed, which choice, changed state). node r5cmp.js dir...
const fs = require('fs'), path = require('path');
const BOOK = /^(havenLifeLog\.|saveSeq$|scholar\.playstyle$|scholar\.week1$|village\.asksToday$|village\.lastRefusal$)/;
const fam = k => k.split(':').slice(0, 2).join(':');
const NEW = {
  'wave call (w7)': { press: /^havenGatherDo:wave/, show: /^gather:wave/ },
  "season's put-by (w9)": { press: /^havenAnswer:putby/, show: /^ask:putby$/ },
  'glaze (w9)': { press: /^gardenDo:glaze/, show: /^garden:glaze/ },
  'fewer mouths (w12)': { press: /^havenAnswer:mouths/, show: /^ask:mouths$/ },
  'merit claim (w12)': { press: /^havenAnswer:merit/, show: /^ask:merit$/ },
  "rival's envoy (w8)": { press: /^havenAnswer:tribute/, show: /^ask:tribute$/ },
  'blocked fire rows': { press: /^havenGatherDo:/, show: /^gather:.*:blocked$/, pressOnlyBlocked: true },
  'whole-stay forage (w10)': { press: /^fieldDo:(work|known)/, field: /^(work|known)$/ },
};
for (const dir of process.argv.slice(2)) {
  let days = 0, runs = 0, evenings = 0, asksSum = 0, n = 0, noEff = 0, rep = 0, same = 0, wins = 0;
  const byFam = {}, off = {}, field = {}, card = {};
  for (const f of fs.readdirSync(dir).filter(f => /^\d+\.json$/.test(f))) {
    const R = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); runs++; days += R.end.day; if (R.end.won) wins++;
    evenings += R.daysRun || 0;
    for (const x of (R.asksPerEvening || [])) asksSum += x;
    for (const [k, v] of Object.entries(R.offered || {})) off[k] = (off[k] || 0) + v;
    for (const [k, v] of Object.entries(R.fieldShown || {})) field[k] = (field[k] || 0) + v;
    for (const p of R.presses) {
      const real = (p.ch || []).filter(x => !BOOK.test(x));
      n++; if (!real.length) noEff++; if (p.rep && !real.length) rep++; if (p.rep && p.same && !real.length) same++;
      const b = byFam[fam(p.k)] || (byFam[fam(p.k)] = { n: 0, noEff: 0 }); b.n++; if (!real.length) b.noEff++;
      for (const [name, c] of Object.entries(NEW)) {
        if (!c.press.test(p.k)) continue;
        if (c.pressOnlyBlocked && !(p.card && p.card.row && p.card.row.ok === false)) continue;
        const cb = card[name] || (card[name] = { n: 0, changed: 0, choices: {} });
        cb.n++; if (real.length) cb.changed++; const ch = p.k.split(':').slice(2).join(':') || p.k.split(':')[1]; cb.choices[ch] = (cb.choices[ch] || 0) + 1;
      }
    }
  }
  const askEv = Object.entries(off).filter(([k]) => /^ask:/.test(k)).reduce((s, [, v]) => s + v, 0);
  console.log('\n==', dir, JSON.stringify({ runs, days, wins, evenings, presses: n, perDay: +(n / days).toFixed(2), noEffect: +(noEff / n).toFixed(3), repeatNoops: rep, sameDayRepeatNoops: same, asksPerEvening: +(askEv / Math.max(1, evenings)).toFixed(2), asksShownTotal: askEv }));
  console.log('by verb (per day, no-effect share):', Object.entries(byFam).sort((a, b) => b[1].n - a[1].n).slice(0, 18).map(([k, b]) => `${k} ${(b.n / days).toFixed(3)}/${Math.round(100 * b.noEff / b.n)}%`).join(' | '));
  for (const [name, c] of Object.entries(NEW)) {
    let shown = 0; if (c.show) shown = Object.entries(off).filter(([k]) => c.show.test(k)).reduce((s, [, v]) => s + v, 0); if (c.field) shown = Object.entries(field).filter(([k]) => c.field.test(k)).reduce((s, [, v]) => s + v, 0);
    const cb = card[name] || { n: 0, changed: 0, choices: {} };
    console.log(`  ${name.padEnd(26)} shown ${String(shown).padStart(5)} (${(shown / Math.max(1, evenings)).toFixed(3)}/evening) pressed ${cb.n} changed ${cb.n ? Math.round(100 * cb.changed / cb.n) : '-'}% choices ${JSON.stringify(cb.choices)}`);
  }
}
