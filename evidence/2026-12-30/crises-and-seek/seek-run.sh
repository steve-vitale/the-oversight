#!/bin/bash
# seekMet holdout (line $1): efcad089fe (TIP) vs a2ecda501e (CAND), playloop 150d, fresh seeds 27701-27764, one collector (TIP's), par 6, sequential.
S=D:/owtmp/goal/fights-out/seek; T=D:/owtmp/goal/fights-out/siege/TIP
if [ -f $S/runner.pid ] && kill -0 $(awk '{print $2}' $S/runner.pid) 2>/dev/null; then echo "live runner, exit"; exit 1; fi
echo "pid $$" > $S/runner.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: seekMet holdout, 64 seeds x 2 roots, 6 node)"); echo "locked $L $(date -Iseconds)"
for R in TIP CAND; do RR=$T; [ $R = CAND ] && RR=$S/CAND
  if [ ! -f $S/out-$R/panel.json.gz ]; then ( cd $T && node scripts/balance-panel.js --root $RR --policies playloop --seeds $(seq -s, 27701 27764) --days 150 --par 6 --case-timeout 1800 --out $S/out-$R > $S/log-$R.txt 2>&1 ); echo "$R exit=$? $(date -Iseconds)"; fi
done
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
( cd $T && node scripts/balance-panel.js compare --before $S/out-TIP/panel.json.gz --after $S/out-CAND/panel.json.gz --out $S/cmp > $S/cmp.log 2>&1 ); echo "cmp exit=$?"
echo done $(date -Iseconds)
