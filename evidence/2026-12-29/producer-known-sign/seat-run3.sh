#!/bin/bash
# C49 narrowed seat errand (SEAT2): re-trace 27505 27550 27562 27564 63104 63111 63129 63146 63120 63157 (trace2 hook,
# seat history), then the 64-seed holdout on fresh seeds 27601-27664 against BASE d87b5c7861 (BASE panel from line 22,
# same seeds, same collector). Case timeout 1800 s. Max 6 node processes.
S=D:/owtmp/goal/fights-out/seat; K=D:/owtmp/goal/fights-out/known; C=$K/BASE; T=$K/trace2
echo "pid $$" > $S/runner3.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: C49 SEAT2 re-traces + 64-seed holdout)"); echo "locked $L $(date -Iseconds)"
one() { mkdir -p $S/trace3/SEAT2-$1; ( cd $S/SEAT2 && TRACE=$S/trace3 node -r $T/hook.js $C/scripts/balance-panel.js --child --root $S/SEAT2 --policy playloop --seed $1 --observe 1 --days 150 --origin "Columbus, Ohio" --landing varied > $S/trace3/SEAT2-$1/case.out 2> $S/trace3/SEAT2-$1/case.err; echo "exit $?" >> $S/trace3/SEAT2-$1/case.err ); }
for s in 27505 27550 27562 27564 63104 63111 63129 63146 63120 63157; do
  while [ $(jobs -r | wc -l) -ge 6 ]; do sleep 2; done
  one $s &
done; wait
if [ ! -f $S/out-SEAT2/panel.json.gz ]; then
  cd $C && TRACE=$S/count NODE_OPTIONS="-r $K/hook.js" node scripts/balance-panel.js --root $S/SEAT2 --policies playloop --seeds $(seq -s, 27601 27664) --days 150 --par 5 --case-timeout 1800 --out $S/out-SEAT2 > $S/log-SEAT2.txt 2>&1; echo "SEAT2 exit=$? $(date -Iseconds)"
fi
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
cd $C && node scripts/balance-panel.js compare --before $S/out-BASE/panel.json.gz --after $S/out-SEAT2/panel.json.gz --out $S/cmp2 > $S/cmp2.log 2>&1; echo "cmp exit=$?"
echo done $(date -Iseconds)
