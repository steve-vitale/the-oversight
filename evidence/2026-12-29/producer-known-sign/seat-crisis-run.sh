#!/bin/bash
# C49 line $1: which crises each run weathers (read-only crisis hook), BASE d87b5c7861 vs SEAT2 29d037534e, 11 seeds x 2.
S=D:/owtmp/goal/fights-out/seat; K=D:/owtmp/goal/fights-out/known; C=$K/BASE; H=$S/crisis/hook.js; O=$S/crisis/out
if [ -f $S/crisis/runner.pid ] && kill -0 $(awk '{print $2}' $S/crisis/runner.pid) 2>/dev/null; then echo "live runner, exit"; exit 1; fi
echo "pid $$" > $S/crisis/runner.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: C49 crisis trace, 22 cases)"); echo "locked $L $(date -Iseconds)"
one() { R=$S/$1; [ $1 = BASE ] && R=$C; mkdir -p $O/$1-$2; ( cd $R && TRACE=$O node -r $H $C/scripts/balance-panel.js --child --root $R --policy playloop --seed $2 --observe 1 --days 150 --origin "Columbus, Ohio" --landing varied > $O/$1-$2/case.out 2> $O/$1-$2/case.err; echo "exit $?" >> $O/$1-$2/case.err ); }
for r in BASE SEAT2; do for s in 27505 27550 27562 27564 63104 63111 63120 63129 63146 63157 27606; do
  while [ $(jobs -r | wc -l) -ge 6 ]; do sleep 2; done; one $r $s &
done; done; wait
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
echo done $(date -Iseconds)
