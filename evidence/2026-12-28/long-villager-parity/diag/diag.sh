#!/usr/bin/env bash
# Diagnostic: which of C31/C32/C35 keeps Haven at regional scale. cand root with one change undone (SIM_MUTANT), on the seeds that fell from national/global to regional.
cd D:/owtmp/goal/long
H3=D:/owtmp/goal/long-out/h3; SEEDS=$(cat $H3/seeds.txt)
set -C; until (echo "long (diagnostic: national-scale drop, cand with one change undone x3, playloop 120 days, $(echo $SEEDS | tr ',' '\n' | wc -l) seeds of 63101-63164) $(date -Iseconds)" > D:/owtmp/goal/SIM-LOCK) 2>/dev/null; do sleep 2; done; set +C
echo "locked $(date -Iseconds)"
for m in c32 c35 c31; do
  echo "start $m $(date -Iseconds)"
  SIM_MUTANT=$H3/m-$m.json node scripts/balance-panel.js --root D:/owtmp/goal/long-out/h2/cand --policies playloop --seeds $SEEDS --days 120 --par 4 --out $H3/panel-$m > $H3/panel-$m.log 2>&1
  echo "end $m exit=$? $(date -Iseconds)"
done
mkdir -p $H3/trace
echo "start trace $(date -Iseconds)"
for s in 63101 63108; do for arm in base cand; do R=D:/owtmp/goal/long-out/h2/cand; [ $arm = base ] && R=D:/owtmp/goal/long-out/base945; node $H3/trace.js $R $s 120 > $H3/trace/$arm-$s.txt 2>&1 & done; done; wait
echo "end trace $(date -Iseconds)"
rm -f D:/owtmp/goal/SIM-LOCK; echo "unlocked $(date -Iseconds)"
