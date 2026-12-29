#!/usr/bin/env bash
# Round-2 holdout again, with the talk fix (havenLife.js Talk row says who wants a word; playloop hears them first):
# playloop, 64 seeds 63101-63164, 120 days. base = 945a9125a0 + the same bot; cand = agent/goal-long 26defc5b7b.
cd D:/owtmp/goal/long
H=D:/owtmp/goal/long-out/h4; Q=D:/owtmp/goal/SIM-QUEUE; TAG="round-2 holdout with the talk fix"
SEEDS=$(seq -s, 63101 63164)
myturn() { grep -v '^#' $Q | grep -v ' done$' | head -1 | grep -q "$TAG"; }
set -C; until myturn && (echo "long ($TAG: playloop, 120 days, seeds 63101-63164, base 945a9125a0+bot vs $(cat $H/cand.commit)) $(date -Iseconds)" > D:/owtmp/goal/SIM-LOCK) 2>/dev/null; do sleep 20; done; set +C
echo "locked $(date -Iseconds)"
for arm in basebot cand; do
  R=$H/$arm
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
sed -i "/$TAG/s/\$/ done/" $Q
rm -f D:/owtmp/goal/SIM-LOCK
echo "unlocked $(date -Iseconds)"
node scripts/balance-panel.js compare --before $H/panel-basebot/panel.json.gz --after $H/panel-cand/panel.json.gz --out $H/compare > $H/compare.log 2>&1
echo "compare exit=$?"
