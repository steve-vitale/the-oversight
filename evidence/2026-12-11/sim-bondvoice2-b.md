# sim-bondvoice2-b — evidence (bond-proposal + link-decline voice)

**Verdict: NO-GO at pilot on the frozen bars** (prereg
`sim-bondvoice2-b-prereg.md` §5) — **flipped to opt-in**
(`BONDVOICE2=1` required; unset/`=0` exact old) under the frozen
enablement rule. No confirm spend (§9 extension rule: pilot
identity failure ⇒ STOP). The variety itself worked exactly as
designed — pilot 188101–188108 paired, risk-aware, 120d
death-aware, sole variable `BONDVOICE2=0` vs unset on the
pre-talkflip base: **bond stagings 34 before / 32 after, distinct
lines 3 → 6, max share 41.2% → 21.9%, consecutive-verbatim
6 → 0, same-speaker verbatim 0, truth audit 100%** — but
**identity 7/8 modulo the voice strip**, and stagings themselves
diverged on the one seed (188103: 9 vs 7). Guardrails held
(wins 7/8 both, national 0/8 both, median 91d both, lost 1/8
both; wave-5 5→6 and standing 515 max both are the diverged
seed, not a lever effect claim).

**Mechanism (investigated same-run, §14):** bond-proposal lines
are nameless and repeat-prone (same proposer re-asks after the
2d expiry; 188103 one villager staged 7 of 9). A staged line
rides the talk-request opener and the bond beat, both gated by
the conversation run-ledger (`convoWouldBlock`, 48-entry,
whole-line key for lines ≤260 chars): a verbatim repeat is
ledger-blocked — opener skipped, request undelivered, beat held
— while a fresh wording is spoken. Variety therefore changes
ledger-block frequency, which changes which conversations
happen, trust/social outcomes, and the RNG stream. On 188103
the before leg repeated a line at d15/d18 (blocked chain), the
after leg spoke fresh wordings; first state divergence d20–21
(aid-quest offer before-only), ending standing 199 vs 320,
wave 4 vs 5. Same-leg rerun of 188103 was byte-identical, so
this is causal text coupling, not nondeterminism. Raisevoice
escaped it because link-raise lines embed the village name and
memory tiers, so exact repeats were already rare. **Identity
(byte-exact modulo voice strip) + variety + consecutive-verbatim
0 are jointly impossible on a nameless ledger-coupled surface**
— the ledger key is the whole line, so any wording change that
breaks a repeat also breaks the block pattern. Kill class:
**METRIC-BROKEN** (the identity bar, copied from raisevoice,
cannot pass on this surface regardless of the concept's merit),
not CONCEPT-DEAD. The arm returns to the queue for a re-prereg
with outcome-equivalence bars (guardrails + variety + truth,
identity dropped or scoped to non-ledger surfaces); that is a
new run, not a re-score of this one.

**Instrument-repair disclosure:** first pilot before-leg seed
188102 overflowed the inherited sysSay capture cap (10,000 vs
20,495 calls), breaking capture-completeness validity. Fix:
cap 60,000 in the cloned driver only, pilot corpora discarded,
both legs re-run on the same seeds, bars unchanged. The
identity failure above is from the re-run corpora.

## Frozen bars (pilot 8; pooled bars judged at pilot per extension rule)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | pooled stagings <30 | pilot alone 34/32 | not hit |
| VARIETY | stagings equal; distinct ≥1.5× and ≥5; share ≤40% and < before; consec + same-speaker 0 | **34 vs 32 (188103 diverged)**; 3→6; 41.2%→21.9%; 0/0 | **fail (equality)** |
| DECLINE | ≥8 field or staged-proof-only | 0 declines both legs | staged-proof-only |
| TRUTH | 100% audit | truthBad 0; before all old-pool | pass |
| IDENTITY | 8/8 pilot modulo strip incl seq | **7/8** (188103) | **fail** |
| GUARDRAILS | wins/national/wave5 ≥ −1, median ≥ −5d, lost ≤ +1 | zero/positive delta | pass |
| SENSE | distinct lines like people | below | pass |
| Validity | labels, capture, 0 errors, allFights | clean after cap repair | pass |

Field-exposure honesty: link-decline replies staged **0** in
the field (risk-aware talk takes zero turns on this base;
sibling talkflip has since landed on master and answers raises
— a re-prereg on the new base may stage declines), and
refused-memory bond lines staged **0** (no proposal was ever
answered, so no prior refusal exists in the field). Both pools
are **staged-proof-only**. Surface (c) village-link idea lines
was audit-closed: `linkRaiseLine` already 6/`how` + memory
pools from sim-raisevoice-b; no work invented.

Proof `scripts/test-bondvoice2-b.js` **132/132** post-rebase
(onto talkflip master `93759ad32`) and post-flip
(encounter-gear fixture; fresh / refused-memory / decline pools
6/6 variants each staged through real verbs, variant 0 old
verbatim, old indices preserved, decline village-name truth
scanned against every other village, mechanics unchanged —
cooldown, expiry, accept/decline records, trust −1; gate-off
unset and `=0` exact old pool/pick/verbatim; 0 RNG draws;
broken controls — audit catches memory-without-prior +
wrong-village decline, `BONDVOICE2` grep-confined to
bond-initiation.js, no new persisted state). Analyzer
`--selftest` **6/6**.

## Wall numbers (pilot, both legs, risk-aware, pre-talkflip base)

National **0/8 both**, table — (sitting not observed), wins
**7/8 both**, wave-4 8/8 both, wave-5 5/8 before / 6/8 after
(diverged seed), median survival **91d both**, max 113d, lost
**1/8 both** (188104, d63), max standing 515 both, max active
links **1 both**, deaths 831 before / 830 after. Same wall
shape as raisevoice: lesser road won at regional scale,
national never approached. This arm makes no wall claim.

## Sense-testing — bond dialogue (after leg, all 6 distinct read)

Before, one villager asking seven times rotated three sentences
and repeated themselves verbatim twice in a row at least once
(consecutive-verbatim 6/34 pilot). After, the same ask sounds
like a person choosing words: "I keep thinking we look out for
each other anyway. Make it real? Stick with me." (7) / "No
speeches. You're who I want at my back. Will you be bonded with
me?" (5) / "When it goes bad out there, I want us answering for
each other. Bond with me?" (3), alongside the three originals.
No line claims a prior ask, a name, or a numeral it cannot
prove. The refused-memory and decline wordings read clean in
staged proof ("You said not then. Is it still no?" / "Fine. We
leave {V} be — for now.") but were never field-spoken — stated
plainly, not claimed.

## Village assessment

7/8 won the lesser road d89–113; 188104 lost d63 (standing 125,
1 bond staging). Bond stagings 0–9/seed (188108 staged none and
won d94 at standing 200; 188103 staged 9 before-leg). Who
thrived: 188102 (standing 515, wave 5, d103), 188101 (465, w5,
d113). Asking is constant, answering absent on this base —
proposals expire unanswered and the same villager re-asks,
which is exactly the repetition this arm widened. Blank
documented, not filled: the widening is opt-in until a
re-prereg judges it on outcome-equivalence bars (and, on the
talkflip base, with declines and refusals actually staging).

## Panel + telemetry

Balanced panel (§15) pilot attached (`bondvoice2-b-panel.md`):
win rate 0.875=0.875, national 0=0, village deaths/run
103.875→103.75, community loss 0.125=0.125 — no material
signal on observed metrics, decision `review_required` on
unobserved metrics only. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows carry
top-level anchorCommit, so they are sweep recorder rows, not
runs." Baseline not re-seeded.

## Metric review (§14)

Distinct + max-share + consecutive-verbatim measured the right
thing and moved cleanly. The identity bar did not: copied from
raisevoice, it assumes voice text is outcome-neutral, which is
false wherever the conversation run-ledger gates a nameless
repeat-prone line — there, variety *is* a (small, benign)
mechanics change. Proposed revision for the NEXT run (not a
re-score): drop byte identity for ledger-coupled voice
surfaces; judge variety + truth + guardrails (wins/national/
median/lost within frozen deltas) + stagings within a frozen
band, on the talkflip base where declines/refusals stage.
Convergence: **killed-at-pilot** (METRIC-BROKEN), opt-in flip
landed, finding open.

## Findings (coordinator appends to sim-findings.md)

- [open] 2026-12-11 — bond voice — bond-proposal opener +
  link-decline widening built and proof-green (6/6 pools,
  truth-audited, `BONDVOICE2=1` opt-in after pilot NO-GO) but
  NOT default-ON: pilot identity 7/8 because nameless bond
  lines repeat into the conversation run-ledger, so variety
  changes ledger-block frequency and diverges outcomes
  (sim-bondvoice2-b, METRIC-BROKEN). Re-prereg with
  outcome-equivalence bars on the talkflip base (declines +
  refused-memory should stage there); band 188101–188116 pilot
  half spent, confirm half 188109–188116 untouched.
- [open] 2026-12-11 — bond voice — `acceptBondProposal` reply
  (1 verbatim line) and `linkAcceptLine` pools (2/`how`) still
  verbatim; same ledger-coupling caution applies to any future
  widening. Village-link idea lines audit-closed (raisevoice).

## Files

Prereg `sim-bondvoice2-b-prereg.md`; pilot corpora
`perseed-bondvoice2-b-{before,after}/` (16 files); analysis
`bondvoice2-b-pilot-analysis.json`; panel `bondvoice2-b-panel.md`
+ `.json` + `-{before,after}.json.gz`. Code
`src/js/bond-initiation.js` (voice only, opt-in); instruments
`scripts/bondvoice2-field-driver-b.js`,
`scripts/analyze-bondvoice2-b.js`,
`scripts/build-bondvoice2-b-panels.js`, proof
`scripts/test-bondvoice2-b.js` 132/132. Zero
plan/hunt/table/hierarchy/competent changes. Rebasing onto
talkflip master clean; no push/bump/live-verify — coordinator
merges --ff-only, merged locally pending ship.
