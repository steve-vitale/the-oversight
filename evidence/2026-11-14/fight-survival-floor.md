# Fight survival floor: OVE-52 regression fix (2026-11-14)

Branch claude/phase0-truth-20261114. Carrier identified by sim-transplant15c (OVE-52 js alone: 4/8 -> 1/8).

## Cause
OVE-52 let personal species knowledge and confidence lower the HP line at which a villager leaves a lost fight, required HP below that line even when the field engine read the fight as hopeless, and retagged steady villagers as 'brave'. Veterans stayed and died.

## Change
- fighterState: leave line = max(personality curve, pre-Phase-5 line by temperament); curve.rawLine keeps the personality curve; ai tag is temperament again.
- fighterShouldFlee: floor flee always leaves; a fight read as lost with certainty is left at any HP.
- fieldFights: the shared curve can only raise the morale break point.

## A/B (not a holdout)
competent, 150 days, seeds 190391-190398, COMPETENT_SIT_POLICIES= (seat-taking off, to match the band's survival measure), one process per seed, scripts/sweep-compare.js. Base = this branch before the fix.

```
BASE
  [competent seed 190391] days=64 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190392] days=143 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190393] days=135 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190394] days=146 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190395] days=150 end=survived wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190396] days=128 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190397] days=128 end=village-lost wave=5 arc=4 rank=regional table=1 won=0
  [competent seed 190398] days=91 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
FIX
  [competent seed 190391] days=150 end=survived wave=5 arc=4 rank=regional table=1 won=0
  [competent seed 190392] days=138 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190393] days=116 end=village-lost wave=5 arc=4 rank=regional table=1 won=0
  [competent seed 190394] days=150 end=survived wave=5 arc=4 rank=regional table=1 won=0
  [competent seed 190395] days=98 end=village-lost wave=4 arc=3 rank=village table=0 won=0
  [competent seed 190396] days=150 end=survived wave=5 arc=4 rank=regional table=1 won=0
  [competent seed 190397] days=138 end=village-lost wave=4 arc=4 rank=regional table=1 won=0
  [competent seed 190398] days=150 end=survived wave=5 arc=4 rank=regional table=1 won=0
```

Survived to day 150: base 1/8, fix 4/8. Wave 5 reached: base 1/8, fix 5/8. Seed 190395 goes the other way (150 -> 98 days).

## Tests changed on purpose
- scripts/test-fight-brain-knowledge-probe.js: three assertions encoded 'a knower holds in a hopeless fight'; now assert the knower leaves and the leave line never drops for knowledge.
- scripts/test-person-trust-20261108.js: FORAGE errand baseline re-pinned 2 -> 1 on seed 84101.

## Owed before merge
- Observer-neutral balance proof refresh (scripts/balance-proof-update.js) and phone-frame receipts: both stale on dcae77800 in this checkout before these changes.
- 64-seed holdout on the livelihood panel.
