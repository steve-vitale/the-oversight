// node dan.js <dir> <prefix>: classify bearer deaths from dprobe output.
'use strict';
const fs = require('fs');
const [dir, pre] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => f.startsWith(pre) && f.endsWith('.json'));
const rows = [];
for (const f of files) {
  const r = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'));
  for (const d of r.deaths) {
    const ring = d.ring || [];
    const lastHits = ring.filter(x => x.d === d.day);
    const fightDeath = lastHits.some(x => x.combat) && /hits you|beam|strikes you|takes you|attack/i.test((ring[ring.length - 1] || {}).say || '') || (ring.length && ring[ring.length - 1].combat);
    const row = { seed: r.seed, pol: r.pol, day: d.day, cause: d.cause, haven: d.atHaven, fight: !!fightDeath };
    if (row.fight) {
      // the fatal fight's player turns: the trailing turns on this day
      const T = (d.turns || []).filter(t => t.d === d.day);
      row.turns = T.length;
      row.startHp = T.length ? T[0].hp : null;
      row.escOffered = T.some(t => t.esc && t.esc.n > 0);
      row.escClear = T.some(t => t.esc && t.esc.clear);
      row.sealed = T.some(t => t.esc && (t.esc.sealed || t.esc.haven || t.esc.near || t.esc.arena)) || d.atHaven || /arena|contest/.test(String(d.cause));
      row.fled = T.some(t => t.fled);
      row.why = [...new Set(T.map(t => t.esc && t.esc.why).filter(Boolean))].join(' | ');
      row.policyHandled = T.filter(t => t.handled).length + '/' + T.length;
      row.lowNoRun = T.some(t => t.esc && t.esc.n > 0 && t.hp < 0.35 * (t.maxHp || 100));
      // worst monster round: HP drop between consecutive player turns, and to death
      let worst = 0; const hp = T.map(t => t.hp).concat([0]);
      for (let i = 1; i < hp.length; i++) worst = Math.max(worst, hp[i - 1] - hp[i]);
      row.worstRound = worst;
      const big = lastHits.filter(x => x.from != null && x.from - x.to >= 30);
      row.bigHit = big.length ? Math.round(Math.max(...big.map(x => x.from - x.to))) : 0;
      row.telegraphed = lastHits.some(x => (x.foes || []).some(fo => fo.tele));
      row.foes = (T[T.length - 1] || {}).foes || '';
      row.killer = ((ring[ring.length - 1] || {}).say || '').slice(0, 70);
    } else {
      row.kcal = (d.prev[0] || {}).kcal;
      row.minPrev = d.prev.length ? Math.round(Math.min(...d.prev.map(p => p.min))) : null;
      row.food = d.food; row.pantry = Math.round(d.pantry || 0);
      row.last = ((ring[ring.length - 1] || {}).say || '').slice(0, 80);
    }
    // a close call before: HP under 20 in the 3 days before, or a big fight loss lived
    row.under20Before = (d.prev || []).some(p => p.min < 20);
    rows.push(row);
  }
}
const cls = r => {
  if (!r.fight) return /starv|dehyd|thirst/.test(r.cause) ? 'needs' : 'sickness/other';
  if (r.sealed) return 'no-escape (haven/arena)';
  if (r.startHp >= 60 && r.turns <= 2) return 'sudden (>=60 HP, <=2 turns)';
  if (r.fled) return 'ran, caught';
  if (r.escOffered) return 'stayed with a way out';
  return 'no escape offered';
};
const by = {};
for (const r of rows) { const k = cls(r); (by[k] = by[k] || []).push(r); }
console.log(JSON.stringify({ deaths: rows.length, classes: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length])) }));
for (const [k, v] of Object.entries(by)) {
  console.log('\n## ' + k + ' (' + v.length + ')');
  for (const r of v) console.log(JSON.stringify(r));
}
