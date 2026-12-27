#!/bin/bash
# chain.sh: the cast-time 16. Baseline aaaea4b231, candidate ebfdea2fb0 (agent/w8-cast-time), gsprobe7 on both, seeds 91401-91416, both bots, 120 days, varied. Three nodes at most.
R=D:/owtmp/w8/ct16; L=$R/chain.log; echo "start $(date)" >> $L
for x in "base aaaea4b231" "cand ebfdea2fb0"; do set -- $x
  (cd C:/ow/w8 && GIT_NO_LAZY_FETCH=1 python D:/owtmp/w8/tw16/tools/verify.py $R/$1 $2 scripts/gsprobe7.js > $R/verify-$1.json 2>>$L)
  node -e "const v=require('$R/verify-$1.json');const u=v.undeclared;process.exit(v.zeroDifference&&!u.missing.length&&!u.extra.length&&!u.different.length?0:1)" || { echo "verify $1 FAILED $(date)" >> $L; exit 1; }
  echo "verified $1 $(date)" >> $L; done
{ for S in $(seq 91401 91416); do for P in playloop capable-answers; do echo "base $P $S"; echo "cand $P $S"; done; done; } | xargs -P ${PAR:-3} -L 1 bash $R/one.sh >> $L 2>&1
echo "all done $(date)" >> $L
