#!/bin/bash
# Pair-fault panel: seeds 78701-78716 x capable/playloop/maker/caregiver, 120 days, varied landing,
# base 12b2eed1e9 and candidate roots, the same v2 observer. Two processes at most. Resumable.
mkdir -p D:/owtmp/w13/pfc/panel; cd D:/owtmp/w13/pfc/panel
for arm in base cand; do for pol in capable playloop maker caregiver; do for s in $(seq 78701 78716); do echo "$arm $pol $s"; done; done; done | \
xargs -P 2 -L 1 bash -c 'o=$0-$1-$2.json; [ -s $o ] && exit 0; cd D:/owtmp/w13/pfc/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=120 OUT=D:/owtmp/w13/pfc/panel/$o.tmp node scripts/goals-probe-count.js 2> D:/owtmp/w13/pfc/panel/$0-$1-$2.err; rc=$?; [ $rc = 0 ] && mv D:/owtmp/w13/pfc/panel/$o.tmp D:/owtmp/w13/pfc/panel/$o; echo "$0 $1 $2 rc=$rc $(date +%H:%M)" >> D:/owtmp/w13/pfc/panel/done.log'
echo ALLDONE >> D:/owtmp/w13/pfc/panel/done.log
