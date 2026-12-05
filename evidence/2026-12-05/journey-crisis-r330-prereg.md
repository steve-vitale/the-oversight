# Journey crisis r330 — PREREGISTRATION (Lane B, leg 6) — frozen before play

**Run:** `playtest-loop2-20261205T2255Z-crisis-r329` lock (number taken as
r330: lane A landing claimed r329 concurrently, 23:03Z pilot log).
**Base:** master `ad7c66bcd`. **Rotation-b:** read 6 (crisis); writes 7.
**Infra:** no lock present; main clean; disk 50%; reap SKIP (registry lock
held, 3 consecutive — alert noted, not this run's holder); register
`journey2-crisis` took ~19 min under sibling load, exit 0; heartbeat +
setsid hbloop (600s) started. Canon: CANON.md manifest + r318 prereg/run
note read in full.

## Leg question (binding)

Crisis leg on a FRESH band, competent policy, carried bars as regression
guards, r318's two filed defects as named blank candidates:

1. **GRIEF-CLOSER (r318 filed):** "Good — grief, settled" with zero grief
   content in the sitting (14622 d10) — thread-close attribution counts
   murder/moot beats toward the grief thread. Does a fabricated closer
   (closer naming a thread with no same-topic beat in the sitting) recur?
   Count + adjudicate every "settled" closer in pilot transcripts.
2. **FIGHT-STALL altClose probe burn (r318 filed lever):** cornered player,
   altClose burns ~7 failed tbPlayerMove probes per call, 2 calls = stall
   day. Bar below; if it recurs, build r318's named lever (cap altClose to
   one rejected probe per call) + proof + same-seed confirm. If pilot is
   stall-clean, the lever stays filed (no substrate change without a
   firing instance this run) unless the grief closer also stays clean and
   time remains — then stage it anyway as the blank, disclosed.
3. **Carried bars** on current master (doorperson/prizeorder/stayrepeat/
   launchcapture/scholarshow flips since r318 must not reopen them).
4. Village census + people check in full (sense-testing law).

Interesting iff: any carried bar misses (name mechanism, fix if fixable),
OR fabricated closer recurs (fix + proof + same-seed confirm), OR stall
recurs (altClose cap). Pilot clean on all → document, close, no panel
(§9 pilot-first).

## Pre-registered metrics (binding, §14)

- **FIGHT-STALL-FIGHT / TRAVEL**: 0 stall-days (≥10 failed calls/day).
- **DOWNEDTWICE**: 0 duplicate groups. Instrument change disclosed:
  analyzer clone excludes multi-head succession lines ("head goes down /
  next in line takes the lead") per r318 metric review 1 — distinct heads,
  not a villager downed twice. Raw lines still adjudicated if flagged.
- **C3b-TRANSCRIPT**: 0 false settlements (TRUE adjudicated per r298 rule)
  AND 0 fabricated closers (closer naming grief/debt/etc. with no
  same-topic beat in the sitting — r318 metric review 2, counted here as
  TRUE candidates, adjudicated in full).
- **DRY** 0, **WRAP** 0 unmarked, **M12** 0, **fabricHits** 0.
- **GRIEF-RESUME**: generic resume lines counted + adjudicated; bar ≥1
  empty/fabricated → fix decision.

## Policy (frozen)

- Pilot seeds **14631–14634** (Des Moines / Little Rock / Jackson /
  Charleston), DAYCAP=150, death-aware, competent policy: r318 driver
  cloned verbatim except r330 naming + ORIGINS extended; analyzer cloned
  except naming + DOWNEDTWICE exclusion above.
- Freshness: exact-token grep `\b1463[1-4]\b` over all
  `evidence/*/journey-*-prereg.md` + `sim-*-prereg.md` — no hits.
- Corpus: hidden_files `evidence/2026-12-05/crisis-r330-pilot/`.
- If a fix lands: proof red→green, relevant regressions, same-seed
  confirm re-run, bars re-judged on confirm corpus.
- Gating freeze stands; no win price / deed gate / toughness tuning.
  Perception law stands. No telemetry swap.

## Metric review (carried)

1. DOWNEDTWICE exclusion implemented this run (above) — verify it does
   not mask a real duplicate: any excluded line counted and reported.
2. C3b closer bucket: fabricated-closer adjudication manual this run;
   analyzer change proposed only if it recurs.
3. FIGHT-STALL probes-per-call reporting still owed (r318 item 3).
4. Analyzer skip-empty guard still owed.
