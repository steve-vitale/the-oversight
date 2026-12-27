#!/bin/bash
cd D:/owtmp/w13/fu/gcp
for pol in capable playloop; do for s in 79301 79302 79303 79304; do echo "$pol $s"; done; done | \
xargs -P 2 -L 1 bash -c 'cd D:/owtmp/w13/fu/root-cand; SIM_LANDING=varied POLICY=$0 SEED=$1 DAYS=120 OUT=D:/owtmp/w13/fu/gcp/$0-$1.json node scripts/goals-probe-gc.js 2>/dev/null; echo "$0 $1 rc=$?" >> D:/owtmp/w13/fu/gcp/done.log'
echo ALLDONE >> D:/owtmp/w13/fu/gcp/done.log
