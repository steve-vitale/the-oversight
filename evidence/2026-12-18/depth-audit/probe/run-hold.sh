#!/bin/bash
# job: <kind> <tree> <policy|cohort> <seed> [env]
until [ -f D:/owtmp/w7/depth/SCANDONE ]; do sleep 20; done
export TMP=D:/owtmp/w7 TEMP=D:/owtmp/w7
export O=D:/owtmp/w7/depth/hold; mkdir -p $O
job(){ kind=$1; tree=$2; pol=$3; s=$4; ex=$5; D=D:/owtmp/w7/depth/$tree; tag=$(echo $tree | sed 's/h-old-newscripts/old/; s/t-18abe05c3/new/')
  if [ $kind = lab ]; then cd $D && node scripts/fight-parity.js --arm grid --seeds 16 --cohort $pol > $O/lab-$tag-$pol.json 2> $O/lab-$tag-$pol.err; return; fi
  f=$O/run-$tag-$pol${ex:+-$ex}-$s.json; [ -s $f ] && return
  cd $D && env ${ex:+$ex=1} SEED=$s POLICY=$pol DAYS=120 OUT=$f node scripts/dprobe.js > $O/run-$tag-$pol${ex:+-$ex}-$s.log 2>&1; }
export -f job
xargs -P 3 -L 1 bash -c 'job $0 $1 $2 $3 $4' < D:/owtmp/w7/depth/jobs-holdout.txt
touch D:/owtmp/w7/depth/HOLDDONE
