#!/bin/bash
# a 16 per its TERMS.txt: $AA vs $BB, seeds $LO-$HI, 130 days (goals-probe: one runDays call), 3 at once, observer $PROBE
export TMP=D:/owtmp/w12 TEMP=D:/owtmp/w12 SIM_LANDING=varied
one(){ arm=$1 pol=$2 s=$3 obs=$4; mkdir -p $O/$arm; f=$O/$arm/$pol-$s-obs$obs; [ -s $f.json ] && return
  if [ $obs = 1 ]; then pre="-r $PROBE"; else pre=""; fi
  (cd D:/owtmp/w12/roots/$arm && ROOT=D:/owtmp/w12/roots/$arm PKGOUT=$f.pkg.json OUT=$f.json SEED=$s DAYS=130 POLICY=$pol ARM=none node $pre scripts/goals-probe.js > $f.log 2>&1) || echo "FAIL $arm $pol $s $obs"; echo "done $arm $pol $s $obs"; }
export -f one; export O PROBE
{ for arm in $AA $BB; do for pol in capable playloop; do echo "$arm $pol $LO 0"; done; done
  for s in $(seq $LO $HI); do for arm in $AA $BB; do for pol in capable playloop; do echo "$arm $pol $s 1"; done; done; done; } | xargs -P 3 -L 1 bash -c 'one $0 $1 $2 $3'
echo S16DONE
