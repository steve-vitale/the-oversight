#!/usr/bin/env bash
# Round-2 holdout (C31 skills free, C32 deeds as practice, C35 lead teaches beside):
# playloop, 64 seeds 63101-63164, 120 days, base 945a9125a0 vs cand; panel + villager counters.
cd D:/owtmp/goal/long
H=D:/owtmp/goal/long-out/h2
SEEDS=$(seq -s, 63101 63164)
set -C; until (echo "long (round-2 holdout C31/C32/C35: playloop, 120 days, seeds 63101-63164, base 945a9125a0 vs agent/goal-long $(cat $H/cand.commit)) $(date -Iseconds)" > D:/owtmp/goal/SIM-LOCK) 2>/dev/null; do sleep 30; done; set +C
echo "locked $(date -Iseconds)"
for arm in base cand; do
  R=$H/$arm; [ $arm = base ] && R=D:/owtmp/goal/long-out/base945
  echo "start panel $arm $(date -Iseconds)"
  node scripts/balance-panel.js --root $R --policies playloop --seeds $SEEDS --days 120 --par 4 --out $H/panel-$arm > $H/panel-$arm.log 2>&1
  echo "end panel $arm exit=$? $(date -Iseconds)"
  mkdir -p $H/counts-$arm
  seqs=($(seq 63101 63164))
  for ((i=0;i<64;i+=4)); do
    for s in ${seqs[@]:i:4}; do node $H/driver.js $R $s 120 > $H/counts-$arm/$s.txt 2>&1 & done; wait
  done
  echo "end counts $arm $(date -Iseconds)"
done
rm -f D:/owtmp/goal/SIM-LOCK
echo "unlocked $(date -Iseconds)"
node scripts/balance-panel.js compare --before $H/panel-base/panel.json.gz --after $H/panel-cand/panel.json.gz --out $H/compare > $H/compare.log 2>&1
echo "compare exit=$?"
