# sim-sweetenvoice-a — the sweeten answer's voice (Loop A fleshout-20261204T2115Z)

Axis: scale-onramp. Arm: sim-sweetenvoice-a. Blank: tracker next
blank #3 / findings 2026-12-04 dialogue/voice — "sweeten
counter-answer has no spoken line; formation is narrated by a named
villager next day but the sweetening itself is silent"
(pairconfirm2 §Sense-test / Next blanks #2).

## Pre-registration (written BEFORE any fixture or corpus run)

- Primary metric: staged-fixture observable `say()` line capture for
  all five `answerCounter` paths — sweeten-success, sweeten-fail,
  pantry-short, walk, accept — in order, with state effects
  (pantry delta, pendingCounter cleared/held, link formed/not,
  opinion nudge). Observable lines, not return values
  (proof-of-effect).
- GO threshold: every path speaks in the live UI channel (`say()` →
  narration log, refreshed by app.js counter buttons) naming, where
  the scholar knows it, the village, the 1,500 kcal gift (sweeten
  paths), and whose terms outcome follows — before/independent of
  the formation line, with no duplicate/conflicting narration.
  A path that is silent, anonymous where a name is known, or
  dishonest about food moved is a defect to fill in this arm.
- Diagnosis questions: (a) is the player told the offer was made
  (amount, who, terms) before formation, in the live channel?
  (b) does the formation line duplicate/conflict? (c) was the
  pairconfirm2 silence a capture artifact (driver bucket patterns)?
- Horizon/seeds/policies: no corpus planned. This is a voice line,
  not a balance lever; pairconfirm2's corpus lines are reused for
  sense-test. If a corpus proves necessary: 8-seed pilot max,
  sense-test only, no confirm spend on a voice line
  (MEASUREMENT §§9–12, 14–15).
- Scope: `src/js/hierarchy.js` voice only (+ proof/evidence).
  Sibling sim-counterrejudge-a owns competent.js/policy + counter
  corpus; Loop B owns winnability. app.js read-only unless a proven
  defect (report instead). Peer covenant/trade counters share
  `answerCounter` — same treatment if same blank.
- Canon: docs/CANON.md ("No silent actions. Every action narrates
  honestly, including failures."), docs/CONVERSATIONS.md (replies
  belong to the spoken exchange; no template spam).

## Diagnosis

(pending fixture)

## Before / after lines

(pending)

## Village sense-test

(pending)

## Wall numbers

(pending — state none run and why if no corpus)

## Metric review

(pending)

## Findings for the coordinator

(pending)
