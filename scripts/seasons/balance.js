/* Balance band: how often each bot policy wins a Season, fresh Codex and full Codex.
 * Usage: node scripts/seasons/balance.js [runs=200] [policy=strong] [--full] [--pilot] [--json] */
'use strict';
const kit = require('./kit');
const { makeBot, POLICIES } = require('./bots');
const S = kit.load();
const args = process.argv.slice(2);
const N = +(args.find(a => /^\d+$/.test(a)) || 200);
const policy = args.find(a => POLICIES[a]) || 'strong';
const full = args.includes('--full'), pilot = args.includes('--pilot');
function fullCodex() {
  const c = {};
  for (const m of S.content.monsters) { c[m.id] = {}; for (const a of m.attacks) c[m.id][a.name] = 1; }
  return c;
}
const meta = full ? { codex: fullCodex(), runs: 5 } : { runs: 5 };
const out = { runs: N, policy, full, pilot, wins: 0, tiers: [0, 0, 0, 0], endings: {}, days: 0, taps: 0, forced: 0, fights: 0, turns: [], alive: 0, lvl: 0, cls: 0, asc: 0, errors: 0, byRegion: {}, sideDark: 0 };
for (let i = 0; i < N; i++) {
  let st;
  try { st = kit.play({ seed: 'bal' + i, mode: pilot ? 'pilot' : 'season' }, makeBot(policy, POLICIES[policy], i), meta); }
  catch (e) { out.errors++; if (out.errors < 4) console.error(e.stack.split('\n').slice(0, 3).join('\n')); continue; }
  const o = st.over;
  const r = out.byRegion[st.region] = out.byRegion[st.region] || { n: 0, w: 0 };
  r.n++;
  if (o.won) { out.wins++; r.w++; if (o.tierIndex >= 0) out.tiers[o.tierIndex]++; }
  const cause = o.won ? 'won' : o.cause || '?';
  out.endings[cause] = (out.endings[cause] || 0) + 1;
  out.days += st.day; out.taps += st.telemetry.taps; out.forced += st.telemetry.forced;
  out.fights += st.telemetry.fights; out.turns.push(...st.telemetry.fightTurns);
  out.alive += o.alive || 0; out.lvl += st.you.lvl; if (st.you.cls) out.cls++; if (st.you.asc) out.asc++;
  if (o.side === 'dark') out.sideDark++;
}
const n = N - out.errors;
const avgT = out.turns.reduce((a, b) => a + b, 0) / Math.max(1, out.turns.length);
const summary = {
  policy, codex: full ? 'full' : 'fresh', mode: pilot ? 'pilot' : 'season', runs: N, errors: out.errors,
  winPct: +(100 * out.wins / n).toFixed(1), tiers: out.tiers, endings: out.endings,
  avgDay: +(out.days / n).toFixed(1), avgTaps: Math.round(out.taps / n), forcedPct: +(100 * out.forced / Math.max(1, out.taps)).toFixed(1),
  fightsPerRun: +(out.fights / n).toFixed(1), turnsPerFight: +avgT.toFixed(2), aliveAtEnd: +(out.alive / n).toFixed(1),
  avgLvl: +(out.lvl / n).toFixed(1), classPct: Math.round(100 * out.cls / n), ascPct: Math.round(100 * out.asc / n),
  byRegion: Object.fromEntries(Object.entries(out.byRegion).map(([k, v]) => [k, Math.round(100 * v.w / v.n) + '% of ' + v.n])),
};
console.log(JSON.stringify(summary, null, args.includes('--json') ? 0 : 1));
if (out.errors) process.exit(1);
