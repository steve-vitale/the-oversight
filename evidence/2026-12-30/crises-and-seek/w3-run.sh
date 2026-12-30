#!/bin/bash
# Lone-w3 waits (line $1): 27550 and 27564 on SEAT2 29d037534e (where they were seen) and on the tip efcad089fe, read-only hook.
S=D:/owtmp/goal/fights-out/w3wait; K=D:/owtmp/goal/fights-out/known; C=$K/BASE; H=$S/hook.js; O=$S/out
if [ -f $S/runner.pid ] && kill -0 $(awk '{print $2}' $S/runner.pid) 2>/dev/null; then echo "live runner, exit"; exit 1; fi
echo "pid $$" > $S/runner.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: lone-w3 wait trace, 4 cases)"); echo "locked $L $(date -Iseconds)"
one() { R=$2; mkdir -p $O; ( cd $R && TRACE=$O node -r $H $C/scripts/balance-panel.js --child --root $R --policy playloop --seed $3 --observe 1 --days 150 --origin "Columbus, Ohio" --landing varied > $O/$1-$3.out 2> $O/$1-$3.err; echo "exit $?" >> $O/$1-$3.err ); }
for s in 27550 27564; do one SEAT2 D:/owtmp/goal/fights-out/seat/SEAT2 $s & one TIP D:/owtmp/goal/fights-out/siege/TIP $s & done; wait
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
echo done $(date -Iseconds)
