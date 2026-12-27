#!/bin/bash
# calm 16 per evidence/2026-12-27/w12-calm/TERMS.txt: cA vs cB, 92001-92016, 130 days, 3 at once
export TMP=D:/owtmp/w12 TEMP=D:/owtmp/w12 SIM_LANDING=varied O=D:/owtmp/w12/c16
one(){ arm=$1 pol=$2 s=$3 obs=$4; f=$O/$arm/$pol-$s-obs$obs; [ -s $f.json ] && return
  if [ $obs = 1 ]; then pre="-r D:/owtmp/w12/obs/calm-probe.js"; else pre=""; fi
  (cd D:/owtmp/w12/roots/$arm && ROOT=D:/owtmp/w12/roots/$arm PKGOUT=$f.pkg.json OUT=$f.json SEED=$s DAYS=130 POLICY=$pol ARM=none node $pre scripts/goals-probe.js > $f.log 2>&1) || echo "FAIL $arm $pol $s $obs"; }
export -f one
{ for arm in cA cB; do for pol in capable playloop; do echo "$arm $pol 92001 0"; done; done
  for s in $(seq 92001 92016); do for arm in cA cB; do for pol in capable playloop; do echo "$arm $pol $s 1"; done; done; done; } | xargs -P 3 -L 1 bash -c 'one $0 $1 $2 $3'
echo C16DONE
