/* Random legal play through many seeds: no crash, no softlock, every run ends. */
'use strict';
const kit = require('./kit');
const S = kit.load();
const N = +(process.argv[2] || 300);
let wins = 0, errs = 0, taps = 0, forced = 0, days = 0;
const causes = {};
for (let i = 0; i < N; i++) {
  const bot = { rng: S.rng.seedFrom('rb' + i) };
  try {
    const st = kit.play({ seed: 'smoke' + i, mode: i % 5 === 0 ? 'pilot' : 'season' }, (s, en) => en[S.rng.int(bot, 0, en.length - 1)].id);
    if (st.over.won) wins++;
    causes[st.over.cause || (st.over.won ? 'won' : '?')] = (causes[st.over.cause || (st.over.won ? 'won' : '?')] || 0) + 1;
    taps += st.telemetry.taps; forced += st.telemetry.forced; days += st.day;
  } catch (e) { errs++; if (errs <= 5) console.error(e.stack.split('\n').slice(0, 4).join('\n')); }
}
console.log('runs', N, 'errors', errs, 'wins', wins, 'avg taps', (taps / N).toFixed(0), 'forced', (100 * forced / Math.max(1, taps)).toFixed(1) + '%', 'avg day', (days / N).toFixed(1));
console.log('endings', JSON.stringify(causes));
if (errs) process.exit(1);
