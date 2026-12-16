#!/bin/bash
cd "$(git rev-parse --show-toplevel)" && SIM_MUTANT=$3/$1.json SEED=$2 POLICY=capable DAYS=200 ARM=none OUT=$3/$1-$2.json node scripts/goals-probe.js > /dev/null 2>&1
