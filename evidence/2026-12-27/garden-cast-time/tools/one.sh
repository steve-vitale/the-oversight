#!/bin/bash
# one.sh ROOTNAME POLICY SEED: gsprobe7 on ct16/ROOTNAME
R=D:/owtmp/w8/ct16; OUT=$R/out-$1/$2-$3.json
export TMP=D:/owtmp/w8 TEMP=D:/owtmp/w8 SIM_LANDING=varied
[ -s $OUT ] || { SEED=$3 POLICY=$2 DAYS=120 ARM=none OUT=$OUT.part timeout 3600 node $R/$1/scripts/gsprobe7.js >/dev/null 2>$OUT.err && [ -s $OUT.part ] && mv $OUT.part $OUT; }
echo "$1 $2 $3 $([ -s $OUT ] && echo ok || echo FAIL) $(date +%H:%M)"
