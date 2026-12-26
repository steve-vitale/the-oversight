#!/bin/bash
# Skill-evolution 16: seeds 79301-79316 x capable/playloop/maker/caregiver, 120 days, varied landing,
# base (lead/next f68a0f3f3b) and candidate roots, the same evo-count observer. Two processes at most. Resumable.
mkdir -p D:/owtmp/w13/fu/panel; cd D:/owtmp/w13/fu/panel
for arm in base cand; do for pol in capable playloop maker caregiver; do for s in $(seq 79301 79316); do echo "$arm $pol $s"; done; done; done | \
xargs -P 2 -L 1 bash -c 'o=$0-$1-$2.json; [ -s $o ] && exit 0; cd D:/owtmp/w13/fu/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=120 OUT=D:/owtmp/w13/fu/panel/$o.tmp node scripts/goals-probe-evo.js 2> D:/owtmp/w13/fu/panel/$0-$1-$2.err; rc=$?; [ $rc = 0 ] && mv D:/owtmp/w13/fu/panel/$o.tmp D:/owtmp/w13/fu/panel/$o; echo "$0 $1 $2 rc=$rc $(date +%H:%M)" >> D:/owtmp/w13/fu/panel/done.log'
echo ALLDONE >> D:/owtmp/w13/fu/panel/done.log
