#!/bin/bash
# journey-endgame r335 pass chain (lane B): pilot T(4) only.
# EXPAND to 118605-118608 ONLY after pilot analysis (prereg: engages iff
# >=1 handoff presented OR >=1 deedGate-ok day OR >=1 tribute delivery
# OR >=1 full seat priced).
cd ~/workspace/worktrees/journey2-endgame || exit 1
EVID=evidence/2026-12-05
BASE="FULLSEAT=1 VETCOMMIT=1 CAPABLE_GREEDY=1 ARMORYDRIVE=1 CAPABLE_VETGUARD=1 RELAYGREY=1"
TFLAGS="CAPSTONE=1 BUYOUT=1 BUYOUT_EARLY=1 TRIBUTE_FIRST=1"
mkdir -p $EVID/perseed-endgame-r335
echo "PASS T-PILOT START seeds=118601,118602,118603,118604 $(date -u +%H:%M:%S)" | tee $EVID/journey-endgame-r335-pass-t-pilot.log
env $BASE $TFLAGS SEEDS=118601,118602,118603,118604 EVIDDIR=$PWD/$EVID/perseed-endgame-r335 node scripts/probe-endgame-r335-20261205.js >> $EVID/journey-endgame-r335-pass-t-pilot.log 2>&1
echo "PASS-T-PILOT EXIT:$? $(date -u +%H:%M:%S)" | tee -a $EVID/journey-endgame-r335-pass-t-pilot.log
echo "CHAIN DONE $(date -u +%H:%M:%S)"
