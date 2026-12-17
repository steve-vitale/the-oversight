#!/bin/bash
# usage: sweep.sh <label> <root> <seeds-csv> <days> [NOFEED] [POLICY]
# Env (exported to each run): FEED_JSON SHARE_JSON NOPLAYERFEED NOVILLFEED PAR
L=$1; R=$2; SEEDS=$3; DAYS=$4; NF=$5; POL=${6:-capable}
D=D:/owtmp/w9/diag/out/$L; mkdir -p $D
export TMP=D:/owtmp/w9 TEMP=D:/owtmp/w9 ROOT=$R DAYS POLICY=$POL FEED_JSON SHARE_JSON NOPLAYERFEED NOVILLFEED D
[ -n "$NF" ] && export NOFEED=1
echo $SEEDS | tr ',' '\n' | xargs -P ${PAR:-6} -I{} bash -c 'SEED={} node D:/owtmp/w9/diag/run1.js > $D/{}.json 2>/dev/null'
cat $D/*.json > D:/owtmp/w9/diag/out/$L.jsonl
echo "done $L $(wc -l < D:/owtmp/w9/diag/out/$L.jsonl)"
