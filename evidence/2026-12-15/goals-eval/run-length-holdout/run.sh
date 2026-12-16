#!/bin/bash
# $1 root, $2 tag, $3 seed
cd "$1" && SEED=$3 POLICY=capable DAYS=200 ARM=none OUT=$4/$2-$3.json node scripts/goals-probe.js > /dev/null 2>&1
