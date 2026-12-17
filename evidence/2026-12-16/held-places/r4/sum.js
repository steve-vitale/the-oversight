// Summary table of a diagnosis or sweep panel: node sum.js <A.json> <B.json> <policy> [regex]. Means per run; people and bearer deaths from the run death causes.
const [fa, fb, pol, re] = process.argv.slice(2);
const L = f => require(f).runs.filter(r => r.policy === pol);
const A = L(fa), B = L(fb);
const keys = new Set(); for (const r of [...A, ...B]) for (const k of Object.keys(r.extra || {})) keys.add(k);
const m = (rs, k) => rs.reduce((t, r) => t + ((r.extra || {})[k] || 0), 0) / rs.length;
const dm = (rs, rx) => rs.reduce((t, r) => t + Object.entries(r.deaths || {}).filter(([k]) => rx.test(k)).reduce((a, [, n]) => a + n, 0), 0) / rs.length;
console.log(pol, 'runs', A.length, B.length);
console.log('peopleDeaths'.padEnd(34), dm(A, /^(player|villager):/).toFixed(2).padStart(9), dm(B, /^(player|villager):/).toFixed(2).padStart(9));
console.log('bearerDeaths'.padEnd(34), dm(A, /^player:/).toFixed(2).padStart(9), dm(B, /^player:/).toFixed(2).padStart(9));
console.log('days'.padEnd(34), (A.reduce((t, r) => t + r.days, 0) / A.length).toFixed(2).padStart(9), (B.reduce((t, r) => t + r.days, 0) / B.length).toFixed(2).padStart(9));
const rx = new RegExp(re || '.');
for (const k of [...keys].filter(k => rx.test(k)).sort()) { const a = m(A, k), b = m(B, k); if (a || b) console.log(k.padEnd(34), a.toFixed(2).padStart(9), b.toFixed(2).padStart(9)); }
