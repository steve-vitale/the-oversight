#!/bin/bash
# chain-garden.sh: the garden sow 16 as committed (evidence/2026-12-25/garden-sow-16),
# after gate 32 ends: patch the root a48c962dad -> 5dc32199f3, verify, neutrality
# (gsprobe2 vs hprobe10, 79801, both bots), candidate arm; patch back, verify, base arm.
cd D:/owtmp/w8/gs16; L=D:/owtmp/w8/gs16/chain.log
export TMP=D:/owtmp/w8 TEMP=D:/owtmp/w8 SIM_LANDING=varied GIT_NO_LAZY_FETCH=1
R=D:/owtmp/w8/gs16/root; DECL="scripts/policies/competent.js scripts/gsprobe2.js scripts/hprobe10.js"
until grep -q "base done" D:/owtmp/w8/g32/chain.log || grep -q "FAILED" D:/owtmp/w8/g32/chain.log; do sleep 60; done
until [ -f D:/owtmp/w8/gs16/GO ]; do sleep 60; done
echo "start $(date)" >> $L
ver(){ (cd C:/ow/w8 && python D:/owtmp/w8/tw16/tools/verify.py $R $1 $DECL > D:/owtmp/w8/gs16/verify-$1.json 2>>$L)
  node -e "const v=require('D:/owtmp/w8/gs16/verify-$1.json');const u=v.undeclared;process.exit(v.zeroDifference&&!u.missing.length&&!u.extra.length&&!u.different.length?0:1)"; }
bash D:/owtmp/w8/tw16/tools/patch.sh $R a48c962dad 5dc32199f3 >> $L 2>&1
if ! ver 5dc32199f3; then echo "cand verify FAILED $(date)" >> $L; exit 1; fi
echo "cand verified $(date)" >> $L
mkdir -p neut
for P in playloop capable-answers; do for H in hprobe10 gsprobe2; do OUT=neut/$H-$P.json
  [ -s $OUT ] || SEED=79801 POLICY=$P DAYS=120 ARM=none OUT=$OUT.part timeout 3600 node $R/scripts/$H.js >/dev/null 2>$OUT.err && [ -s $OUT.part ] && mv $OUT.part $OUT; done; done
if ! node neutcmp.js >> $L 2>&1; then echo "neutrality FAILED $(date): not run" >> $L; exit 1; fi
echo "neutral $(date)" >> $L
bash run.sh jobs-cand.txt 2 > run-cand.log 2>&1; echo "cand done $(date)" >> $L
bash D:/owtmp/w8/tw16/tools/patch.sh $R 5dc32199f3 a48c962dad >> $L 2>&1
if ! ver a48c962dad; then echo "base verify FAILED $(date)" >> $L; exit 1; fi
echo "base verified $(date)" >> $L
bash run.sh jobs-base.txt 2 > run-base.log 2>&1; echo "base done $(date)" >> $L
