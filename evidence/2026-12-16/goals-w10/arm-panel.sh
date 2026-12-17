#!/bin/bash
# usage: none-panel.sh ROOT OUTDIR seeds...
R=$1; O=$2; shift 2; mkdir -p $O
for s in "$@"; do
  (cd $R && SEED=$s POLICY=capable DAYS=90 ARM=${ARM:-none} OUT=$O/$s.json node scripts/goals-probe.js >/dev/null 2>$O/$s.err)
  node -e "const r=require('$O/$s.json');console.log($s,r.over?r.day:'cap',r.runEnd,r.residentDays)"
done
