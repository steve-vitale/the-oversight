#!/bin/bash
A=$1; S=$2; ST=$A; [ "$A" = none ] && ST=
SEED=$S POLICY=capable DAYS=60 STRIP=$ST OUT=C:/Users/Steve/oversight/evidence/2026-12-15/paths-audit/ablation/$A-$S.json node probe.js > ablation/$A-$S.log 2>&1
