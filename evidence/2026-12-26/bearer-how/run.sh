#!/bin/bash
# Same-results check: 4 seeds, base and candidate roots, plain goals-probe. Two processes at a time.
B=D:/owtmp/w13/hw; mkdir -p $B/out
for arm in base cand; do for j in "capable 79721" "capable 79722" "playloop 79723" "playloop 79724"; do echo "$arm $j"; done; done | \
xargs -P 2 -L 1 bash -c 'cd D:/owtmp/w13/hw/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=120 OUT=D:/owtmp/w13/hw/out/$0-$1-$2.json node scripts/goals-probe.js 2>/dev/null; echo "$0 $1 $2 rc=$?" >> D:/owtmp/w13/hw/out/done.log'
for j in "capable 79721" "capable 79722" "playloop 79723" "playloop 79724"; do set -- $j; node -e "const a=require('D:/owtmp/w13/hw/out/base-$1-$2.json'),b=require('D:/owtmp/w13/hw/out/cand-$1-$2.json');console.log('$1 $2',JSON.stringify(a)===JSON.stringify(b)?'IDENTICAL':'DIFFER')" >> D:/owtmp/w13/hw/out/done.log; done
echo ALLDONE >> D:/owtmp/w13/hw/out/done.log
