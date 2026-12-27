#!/bin/bash
# Hunt-roll causes paired 16 (terms: evidence/2026-12-26/hunt-causes/README.md):
# base = close-defense 4d5ee82651 (agent/w13-close-read), cand = hunt-read 59a25a63ce.
# Neutrality on 93429, then seeds 93410-93425 x capable/playloop x base/cand, 125 days. Resumable.
B=D:/owtmp/w13/hk16; P=${P:-1}; mkdir -p $B/panel; : > $B/neutral.log
for arm in base cand; do
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=93429 DAYS=125 OUT=$B/n-$arm-plain.json node scripts/goals-probe.js 2>/dev/null; echo "$arm plain rc=$?" >> $B/neutral.log )
  ( cd $B/root-$arm; SIM_LANDING=varied POLICY=playloop SEED=93429 DAYS=125 OUT=$B/n-$arm-obs.json node scripts/goals-probe-hk.js 2>/dev/null; echo "$arm obs rc=$?" >> $B/neutral.log )
  node -e "const f=p=>{const j=require(p);delete j.hk;return JSON.stringify(j)};console.log('$arm',f('$B/n-$arm-plain.json')===f('$B/n-$arm-obs.json')?'IDENTICAL':'DIFFER')" >> $B/neutral.log
done
grep -q DIFFER $B/neutral.log && { echo STOPPED >> $B/neutral.log; exit 1; }
echo NEUTRAL >> $B/neutral.log
for arm in base cand; do for pol in capable playloop; do for s in $(seq 93410 93425); do echo "$arm $pol $s"; done; done; done | \
xargs -P $P -L 1 bash -c 'o=$0-$1-$2.json; [ -s D:/owtmp/w13/hk16/panel/$o ] && exit 0; cd D:/owtmp/w13/hk16/root-$0; SIM_LANDING=varied POLICY=$1 SEED=$2 DAYS=125 OUT=D:/owtmp/w13/hk16/panel/$o.tmp node scripts/goals-probe-hk.js 2> D:/owtmp/w13/hk16/panel/$0-$1-$2.err; rc=$?; [ $rc = 0 ] && mv D:/owtmp/w13/hk16/panel/$o.tmp D:/owtmp/w13/hk16/panel/$o; echo "$0 $1 $2 rc=$rc $(date +%H:%M)" >> D:/owtmp/w13/hk16/panel/done.log'
echo ALLDONE >> D:/owtmp/w13/hk16/panel/done.log
