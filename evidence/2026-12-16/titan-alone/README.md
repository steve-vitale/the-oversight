# A titan, alone (2026-12-16)

Steve (2026-12-16): "Yes, alone is allowed". The brief: alone, it stays
brutally hard.

Rule (roads.js `titanAlone`, titans.js `titanMusterReady`, finale-campaign.js
floors): when no fire in the region has an adult left to send, the titan
gate opens to Haven alone and says so; the finale's survivor floors are zero
for that case. The titan itself is unchanged. Proven both ways in
scripts/godpath/test-titan-alone.js (mutants titan-never-alone,
titan-always-alone, titan-alone-finale-floors).

Sim: `node scripts/titan-alone-sim.js --from 62001 --n 16 --fight <hand>`.
Each seed: a fresh run, every neighbour emptied (so `titanAlone()` is true),
the Herald next to Haven, the bearer at full health faces it alone. A bearer
who falls is succeeded (the mantle passes), so the death is read from the
change of bearer, not the successor's health (the first version of this sim
read the successor's 100 HP as a flight; fixed).

| hand | fights | slain | bearer died | fled | open | titan HP left (mean) |
|---|---|---|---|---|---|---|
| default striker (strikes, never flees) | 16 | 0 | 15 | 0 | 1 | 75% |
| capable bot | 16 | 0 | 0 | 16 | 0 | 99.7% |

Alone, nobody kills the Herald: a bearer who stands and strikes dies in 15
of 16 fights having taken a quarter of its health; the capable bot reads the
fight and leaves at once. Brutally hard, as asked. Not measured: the other
titans, a built bearer (a god-path build), the finale alone.
