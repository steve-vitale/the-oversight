#!/bin/bash
# C49 line $1: plan diagnosis of 27606 (SEAT2 sat 272 days without the Table; BASE won d101) on BASE and SEAT2 (2 cases,
# read-only plan hook plus the counter hook), then goals-eval --par 6 on the frozen SEAT2 root (29d037534e).
S=D:/owtmp/goal/fights-out/seat; K=D:/owtmp/goal/fights-out/known; C=$K/BASE; H=$S/diag/plan-hook.js; O=$S/diag2
if [ -f $S/runner4.pid ] && kill -0 $(awk '{print $2}' $S/runner4.pid) 2>/dev/null; then echo "live runner, exit"; exit 1; fi
echo "pid $$" > $S/runner4.pid
L=$(D:/owtmp/goal/fights-out/waitslot.sh $1 "fights (queue line $1: C49 27606 diagnosis + goals-eval)"); echo "locked $L $(date -Iseconds)"
one() { R=$S/$1; [ $1 = BASE ] && R=$C; mkdir -p $O/$1-$2; ( cd $R && TRACE=$O node -r $H $C/scripts/balance-panel.js --child --root $R --policy playloop --seed $2 --observe 1 --days 150 --origin "Columbus, Ohio" --landing varied > $O/$1-$2/case.out 2> $O/$1-$2/case.err; echo "exit $?" >> $O/$1-$2/case.err ); }
one BASE 27606 & one SEAT2 27606 & wait
echo "diag done $(date -Iseconds)"
mkdir -p $S/goals; ( cd $S/SEAT2 && node scripts/goals-eval.js --par 6 --out $S/goals/run > $S/goals/goals.txt 2>&1; echo "goals exit=$? $(date -Iseconds)" )
D:/owtmp/goal/fights-out/donelock.sh $1 "$L" "fights (queue line $1"
echo done $(date -Iseconds)
