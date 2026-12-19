#!/bin/bash
# job: <tree> <policy> <seed>    (tree dir under D:/owtmp/w7/cal)
export TMP=D:/owtmp/w7 TEMP=D:/owtmp/w7 SIM_LANDING=varied
export O=${O:-D:/owtmp/w7/cal/out}; mkdir -p $O
job(){ tree=$1; pol=$2; s=$3; D=D:/owtmp/w7/cal/$tree
  f=$O/run-$tree-$pol-$s.json; [ -s $f ] && return
  cd $D && SEED=$s POLICY=$pol DAYS=${DAYS:-150} OUT=$f node scripts/dprobe.js > $O/run-$tree-$pol-$s.log 2>&1; }
export -f job
xargs -P 3 -L 1 bash -c 'job $0 $1 $2' < ${JOBS:-D:/owtmp/w7/cal/jobs.txt}
touch $O/PANELDONE
