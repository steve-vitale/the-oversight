# journey-succession r333 — run note (lane B, leg 7 SUCCESSION)

Prereg: journey-succession-r333-prereg.md (band 118501–118508,
EARLY_KILL_DAY=40, POST_DAYS=70). Base d7879df4f.

## Verdicts (pre-registered)

- **Q1 mantle integrity: PASS.** MANTLE-FINE binding PASS (16 bearer
  deaths, same-day flips, no skipped days, no double-mantle).
  Successors playable through the sitting schedule (107 sittings).
- **Q2 NV English closer: NOT REPRODUCED — blank closed.** 0 of 8 NV
  sittings (supply sufficient, ≥3) served a quoted-English closer
  (warm/plain/shorthand/want-close/leftexit all 0). The r306 blank 3
  was closed by the r308/r313 endConvo arbitration (gesture exit +
  one-goodbye), not by the mood-goodbye pool, which still has no NV
  check of its own. No re-score: the closer verdict stands as frozen.
- **People-check blank found and FIXED [needs-eyes]:** the same leak
  one menu over. Diana (118505, Twi-only, comm=none) was offered
  `[party_role]` "Let's talk roles." in two NV sittings (d+7, d+14);
  the beat served fluent English ("Roles. Not ranks — promises.", the
  five-role list, "Scout is yours now.") to someone sharing no words.
  `partyConvoChoices` (party-formal.js) appended naming/role items to
  every in-party sitting without asking whether it was nonverbal.
  Fix: choices appender + turn wrapper gate on
  `wasNonverbal || thread === 'nonverbal'` with no interpreter
  (interpreter restores the menu — words are possible again); stale
  menu turns get the gesture fallback, no pending sub-menu planted.
  Proof red→green 4/4 cases (NV menu, NV turn guard, full-language
  control, interpreter control); regressions r306 6/6, r322 5/5,
  r67 partyname 12/12.
- **Q3 guards:** engine-grief header read (r322 metric-review
  instrument, first band): 31 grief-live sittings, warm want-close 0,
  smiling-pool 0 — r306+r322 gates hold judged on what the engine
  saw. Proxy counts alongside (smiling 4, want-close 2) are the known
  proxy breadth, now measurable against the header instead of argued.
  Double-goodbye 2/107 (r322: 2/105), grief-live 0. Analyzer:
  MOURN-TEMPLATE/MOURN-EXHAUST/REL-BOND/REL-VETERAN/DRY-CENSUS/
  HABIT-COLLISION PASS, LATELY-DISPLACER 0. REL-WITNESS
  INSUFFICIENT-DATA again (1 single-fresh draw; witness supply:
  1 witnessed person corpse of 33). CAP-NC insufficient-data.
- **Q4 people check:** transcripts read (Wanda d+3 grief, Giulia NV
  d+3, Diana NV d+7/d+14). Grief named plainly ("We lost Joseph and
  Adaeze this week. I keep setting out extra portions. Stupid."),
  closers quiet ("Thanks for... you know. Just listening."). NV
  sittings read human — gesture answers, caught words, the framed
  one-English gag — except the party menu above. Mourning shapes:
  "fire feels smaller" 5 servings panel-wide (r306 expect-fire was
  8); within-village discipline PASS, cross-village repetition is
  not visible inside one player's run.
- **Q5 census:** alive 6–10 per village at end, fallen 3–12, bearer
  deaths 1–3, integration stage 3 everywhere, week2 dead-bearer
  mentions 4–8. Villages bend, succession never breaks.

## Reachable / fun / winnable

Succession reachable organically (chain deaths on 4/8 seeds beyond
the forced kill), mantle pass legible and same-day, successor life
textured (mourning, vouchers, inherited build, NV party member now
met in gesture). Fun: grief beats close at the right temperature;
the last fluent-English leak in NV sittings found this leg is fixed.
Winnable: not this leg's question; no succession-side blocker found.

## Telemetry

2 LOUD (deaths.bearer 7.6→16, census.fallen 14.3→43, n=8) = known
SUM-vs-MEAN artifact (per-seed means 2.0 / 5.375). Baseline NOT rolled.

## Metric review

- Engine-header classification worked: guard judged on the engine
  read (0/0 over 31), proxy retained descriptive. Keep the header
  instrument in the driver clone chain.
- Q2's insufficient-data floor mattered in design but not outcome:
  NV supply was 8 sittings this band (vs ~1/105 at r322) because two
  villages carried an NV party/bond partner through the schedule.
  NV supply is roster-luck, not a rate — keep the <3 floor.
- REL-WITNESS supply still binds (1 draw). Next succession blanks:
  mourning-shape cross-village variety (descriptive only — a player
  sees one village), speak_back fluent-English coaching in NV
  sittings (Diana "Good try! Again —" reads as reveal-beat framing;
  judge on a fresh band before touching).

## Gate

check.js --only party on worktree tip: 10 passed, 2 failed
(test-social-party-betrayal-state, test-party-bond bodyguard
intercept) — both reproduced identically on master, pre-existing,
neither touches the NV gate. Full --quick not run this run (proof +
closer/party regressions above). Merged locally, pending ship;
rotation 7→4.
