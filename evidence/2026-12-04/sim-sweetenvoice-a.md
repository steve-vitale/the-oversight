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

Staged fixture (seed 150299, Emberhold, fat/thin pantry, opinion
staged per path; full say() capture in order) on the base commit,
before any edit:

(a) **The player WAS told — thinly.** Sweeten-success spoke in the
live channel (`say()` → narration log; app.js counter buttons call
`Game.answerCounter(...)` then `refresh()`, app.js:17004-17006)
BEFORE formation, same call: "The gift talks. Emberhold reconsiders
— at YOUR terms." But it never confirmed the 1,500 kcal left the
pantry (only the button label said so, pre-click), and never said
what "your terms" concretely were. **Accept was the truly silent
path**: no answer line at all, formation only — and peer formation
never states the price accepted (covenant pool 2,500 / charter
tariff 1,200 appear nowhere in any spoken line). Sweeten-fail spoke
but anonymously ("They take the food…"). Walk was already good and
is kept verbatim.

(b) **Formation does not duplicate or conflict** — it narrates the
link (who bows, tribute, trust 30, named villager brings it home);
the answer line narrates the answer (gift/price/whose terms).
Complementary, in that order. Pairconfirm2's "next day" formation
was policy timing (counter staged d7, answered d8), not engine
delay: answer + formation speak in the same call.

(c) **Pairconfirm2 silence was a capture artifact.** Its driver
buckets (scripts/pairconfirm2-driver-20261204.js:80-81):
counterSays `/table is set|won't bow|they'll TAKE|counter-offer|pending counter|sweeten/i`,
linkSays `/link|bond|raise|polity|realm|season|tribute|trust|standing|sweeten|table is set/i`.
Neither matches "The gift talks. … reconsiders — at YOUR terms.",
the sweeten-fail line, or the walk line — 3 of 5 answer paths were
invisible to the corpus (0 "gift talks" in all 32 per-seed files),
while formation matched linkSays via tribute/trust. Hence "only
formation narrates." Capture fix needed in future counter drivers:
add `gift talks|takes the food|walk away from|take .*'s terms|can't cover the sweetener`
(sibling sim-counterrejudge-a already told to capture 'gift talks';
the other three phrases are the rest of the blind spot). Pinned in
proof ok 1.

**Defect found staging pantry-short:** with 800 kcal in the pantry,
sweeten removed all 800 silently, then said "only 800 kcal to
hand… The offer stands; the table waits." — implying a retry was
possible with food Haven no longer had. Fixed in-arm (pre-check:
Haven keeps every kcal until the full 1,500 can go; retry after
stocking proven, proof ok 4). This is the one behavior change;
all other paths move exactly the same food/opinion/links as base.

Siblings checked: peer covenant/trade counters stage at
hierarchy.js `_stagePeerCounter` (~3301) and resolve through the
same `answerCounter` — same blank, same treatment (proof ok 7-10).
Other callers: app.js buttons (refresh shows say lines, no defect,
app.js untouched); policies call accept/sweeten/walk only.

## Before / after lines

Before (base, staged fixture):
- sweeten-success: `The gift talks. Emberhold reconsiders — at YOUR terms.` → formation.
- sweeten-fail: `They take the food — all 1,500 kcal of it — and turn you away anyway. "…" The gift is gone. That's what sweeteners risk.`
- pantry-short: `The pantry can't cover the sweetener — only 800 kcal to hand. They watch you count. The offer stands; the table waits.` (and the 800 kcal silently gone)
- walk: `You walk away from Emberhold's table. They'll remember you came — and what you wouldn't pay.` (kept)
- accept: *(silent)* → formation only. Peer accept: *(silent)* → formation, pool/tariff never stated.

After (this arm, proof-pinned exact):
- sweeten-success: `You send Emberhold 1,500 kcal of Haven's food — no strings, just weight behind your words. The gift talks. Emberhold reconsiders — at YOUR terms, Haven primary as you asked.` → formation (tribute 4,000). Peer: `…at YOUR terms: every fire pours 2,000 kcal a week into the pool, not 2,500.` / `…tariff 1,000 kcal a week, not 1,200.`
- sweeten-fail: `Emberhold takes the food — all 1,500 kcal of it — and turns you away anyway. "…" The gift is gone. That's what sweeteners risk.`
- pantry-short: `The pantry can't cover the sweetener for Emberhold — only 800 kcal to hand, and Haven keeps every kcal of it until the full 1,500 can go. They watch you count. The offer stands; the table waits.` (pantry untouched)
- walk: unchanged.
- accept: `You take Emberhold's terms — no gift, no haggling left. The price they named is the price Haven pays.` → formation (Haven bows, 5,000). Peer covenant: `You take Emberhold's terms — the covenant stands, and every fire pours 2,500 kcal a week into the shared pool. Their price, paid weekly, in the open.` Peer trade: `…the charter stands, tariff 1,200 kcal a week. Their price, paid weekly, in the open.`

State effects unchanged except pantry-short: sweeten ±1,500 both
ways, fail opinion -5, walk -3, accept/sweeten-success link terms
identical to base (proof ok 2-10). Knowledge-gating: lines name
only the village the scholar already has a counter with and prices
already on the table — nothing new revealed.

## Village sense-test

Read as a player at the table: counter staged ("They won't bow to
Haven. But they'll TAKE Haven — 5,000 kcal/week, them primary."),
then the answer now completes the exchange in the same breath —
you send the food and hear it land, or you take their price and
hear that it's theirs, then the named villager brings the link
home. No template spam: one answer line + formation, each doing a
different job; hierarchy accept deliberately omits the tribute
number formation is about to state, peer accept carries its number
because formation never does. The pantry-short line now tells the
truth about Haven's jars. Remaining roughness (not this blank):
sweeten-fail reasons quote can read "A speaks for Haven" when the
representative's display name is a description ("A person, maybe
50s") — judgeLink reasons naming, separate voice blank.

## Wall numbers

None run, by prereg: voice line, no balance lever; pairconfirm2
corpus reused for sense-test (national/table/wins 0/16 both legs
there, unchanged by narration). No panel (§15) — no metric moved;
the pantry-short pre-check only stops a silent partial drain on a
path the competent policy walks away from below 12,000 kcal, so no
corpus cell should move. Convergence: converged for this blank
(all five paths speak; capture blind spot named for the sibling).

## Metric review

Metric held: staged-fixture line capture judged exactly as
pre-registered; GO met (every path names village/gift/terms in the
live channel before formation). The metric caught more than the
blank as filed — accept silence and the pantry-short drain — both
inside the pre-registered "silent, anonymous, or dishonest about
food moved" defect clause, not a re-score. Note for next runs:
say-capture buckets are part of the instrument; a bucket that
cannot see a line manufactures a voice gap (or hides one). Future
counter drivers should capture by verb-window (lines spoken during
answerCounter) rather than keyword buckets.

## Findings for the coordinator

- [fixed] 2026-12-04 — dialogue/voice — sweeten was never silent
  live; pairconfirm2 buckets missed gift/fail/walk lines (capture
  artifact). Real blanks were accept silence, peer price never
  stated, sweeten not confirming the 1,500, fail anonymity — all
  filled, hierarchy.js voice only, [needs-eyes] (this arm).
- [fixed] 2026-12-04 — hierarchy — pantry-short sweeten silently
  removed the partial food while saying the offer stands; now
  pre-checked, Haven keeps its kcal, retry works (this arm).
- [open] 2026-12-04 — instruments — counter say-capture needs
  verb-window capture or the five phrases above; keyword buckets
  blind to 3/5 answer paths (this arm; sibling told 'gift talks').
- [open] 2026-12-04 — hierarchy — answerCounter(unknown) falls
  through to walk (opinion -3): no live caller passes anything but
  accept/sweeten/walk, but a typo'd future caller walks the table
  silently. Guard is a one-liner; left out of voice scope (this arm).
- [open] 2026-12-04 — dialogue/voice — judgeLink reasons quote
  "A speaks for Haven" when rep display name is descriptive
  (this arm).
- [open] 2026-12-04 — tests — scripts/test-counterclose-a.js fails
  on base (RAISER_SEAT talkScore +35 back in competent.js vs the
  test's no-op pin; ok 1-7 pass, revert pin fails 35 !== 0).
  Pre-existing, competent.js is sibling-owned; not touched here.

## Proof and landing

- Prereg commit 69535adb7 (before fixture). Voice commit a6bfab19c
  [needs-eyes]: src/js/hierarchy.js + scripts/test-sweetenvoice-a.js.
- Proof `node scripts/test-sweetenvoice-a.js` 12/12 PASS after the
  change (capture artifact, 5 paths, peer accept/sweeten x2,
  pantry-short retry, no-pending, determinism). No corpus run.
- Index clobber struck after both safe-commits (staged-deleted /
  MM); repaired via `git ls-tree -r HEAD -- <paths> | git
  update-index --add --index-info`, status verified clean, diff
  HEAD empty. Commit contents verified via git diff --stat vs base.
