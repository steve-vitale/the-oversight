// Herd-met days per holder, by region and policy (agent tool, read-only).
const fs = require('fs'), dir = process.argv[2] || 'D:/owtmp/w13/hd/panel';
const rows = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const j = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')), H = j.herdmet || {};
  const nd = o => Object.keys(o || {}).length;
  const vDays = Object.values(H.v || {}).map(nd), pwDays = Object.values(H.partyWith || {}).map(nd);
  rows.push({ f, policy: j.policy, seed: j.seed, region: (j.start || {}).region, days: H.days, bearer: nd((H.p || {}).p), residents: vDays.length, resDays: vDays.reduce((a, b) => a + b, 0), resMax: Math.max(0, ...vDays), party: pwDays.length, partyDays: pwDays.reduce((a, b) => a + b, 0), kinds: H.kinds, errs: H.errs });
}
const by = k => { const m = {}; for (const r of rows) (m[r[k]] = m[r[k]] || []).push(r); return m; };
const sum = (a, k) => a.reduce((n, r) => n + (r[k] || 0), 0);
console.log('runs', rows.length, 'errs', sum(rows, 'errs'));
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const line = (name, a) => console.log(`${name.padEnd(24)} runs ${String(a.length).padStart(2)}  days ${sum(a, 'days')}  bearer herd-met days ${sum(a, 'bearer')} (median ${med(a.map(r => r.bearer))}, runs with any ${a.filter(r => r.bearer).length})  residents met ${sum(a, 'residents')} people, ${sum(a, 'resDays')} days (max one person ${Math.max(0, ...a.map(r => r.resMax))})  walked-with ${sum(a, 'party')} people, ${sum(a, 'partyDays')} days`);
line('ALL', rows);
for (const [k, a] of Object.entries(by('region')).sort()) line('region ' + k, a);
for (const [k, a] of Object.entries(by('policy')).sort()) line('policy ' + k, a);
const kinds = {}; for (const r of rows) for (const [k, n] of Object.entries(r.kinds || {})) kinds[k] = (kinds[k] || 0) + n;
console.log('animal marks', JSON.stringify(kinds));
