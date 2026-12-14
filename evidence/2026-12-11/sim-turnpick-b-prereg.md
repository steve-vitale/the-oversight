# sim-turnpick-b — prereg (conversation turn-pick variety, policy-side)

Run `fleshout-loop-b-20261211T2230Z`, Loop B arm sim-turnpick-b, axis
winnability-chain (2030Z blank 1). Worktree `sim-turnpick-b`, base HEAD
`6e1eb19c1` (= master at start). **Policy-side only**
(`scripts/policies/competent.js` picker + paging shortcut); zero
`src/js` changes; touch NO win-plan.js/table.js (Loop A live on
launchpool/signlaunch). Canon read first (`docs/CANON.md`), then
`docs/CONVERSATIONS.md` (replies belong to the spoken exchange; a
question owns its menu; silence/leaving are options; short real beats
long loop), substrate `evidence/2026-12-11/sim-talkflip-b.md` + prereg.
No canon doc covers bot turn-picking; this arm invents no canon and
changes no dialogue mechanics — only which offered choice the competent
policy takes.

## 1. Substrate finding + question

talkflip-b (pooled 16 paired, risk-aware, talk+raiser default ON):
national 14/16, second link 16/16, raises accepted 47/50 staged
post-first. Residual sense blank: recap 2,256 + silence 2,200 +
`menu:more` 1,439 = 5,895/14,355 convoTurns (**41.1%**), then
`party_role` 1,082. Mechanism, read in code: `pickTalkChoice` ranks
ans > teach > gq > ask > **`live[0]` fallthrough** — whatever the menu
builder lists first (recap/silence/party_role/`betrayal:accept` 258×)
is what the scholar "says"; and `conversation-pages.js` pages through
EVERY menu page (each page turn = a `menu:more` convoTurn) before
choosing, even when the answer is on page one. A transcript reads as a
scholar who mostly recaps, sits silent, and flips menus between the
moments that matter.

Question: **does a ranked, people-like picker (answer/raise first,
substantive thread choices next, recap/silence last-resort only, no
menu paging when a strong choice is already on page one unless a link
raise is pending) cut the recap+silence+menu:more share materially and
raise turn-kind entropy, WITHOUT starving raise acceptance / national
conversion?** Gate `TURNPICK`: treatment = UNSET (new default),
control = `TURNPICK=0` (exact old picker + exact old paging).
Enablement rule (frozen): GO ⇒ stays default-ON (`!== '0'`);
NO-GO/killed-at-pilot ⇒ revert to opt-in (`=== '1'`) in this branch
before landing, evidence still lands.

## 2. Build (frozen scope)

`scripts/policies/competent.js` only:
- `turnpickOn()` gate + `talkChoiceScore(id)` ranking: `link:accept`
  top (raise answering never starved), `ans:*`, comfort/help, teach,
  `gq:*`, ask/agency-ask, thread-engaging `dlg:more/react/theorize/
  doubt`, invite, unknown substantive ids mid, consequential accepts
  (`betrayal:accept`, `dlg:commit`, `secret:promise`, trade/hawker
  yes) and `party_role*` demoted below substantive talk, `recap`/
  `silence`/`nv:*` last-resort. No-repeat-per-sitting (`seen`) kept.
  Deterministic hash rotation among near-top substantive candidates
  (salt = vid+day+sitting count via `seen.__salt`; NO RNG draws — sim
  stream untouched). `ans:*`/`link:accept` never rotated away.
- Paging shortcut in `holdConversation`: if page one already offers a
  strong pick (score ≥ ask tier) AND no pending link raise for this
  villager (`Game.pendingLinkRaise`, fail-open to full paging on any
  doubt/error), take it without paging. Pending raise ⇒ exact old
  full paging + `link:accept` ranked first. `TURNPICK=0` ⇒ exact old
  path byte-for-byte in behavior.
- Export `turnpickOn`, `talkChoiceScore` for proof.

## 3. Instrument (frozen shape)

- Driver: clone `scripts/talkflip-field-driver-b.js` →
  `scripts/turnpick-field-driver-b.js`; arm/mode/file-prefix renamed;
  sole variable `TURNPICK` (before/control `=0`, after/treatment
  UNSET; guards refuse other combos; `COMPETENT_TALK`/`RAISER_SEAT`
  UNSET both legs — the talkflip default is substrate now, recorded
  as `turnpickEnv`). Everything else byte-preserved (substrate pins,
  census ON, capture ON, funnel recorders, table observation).
- Analyzer `scripts/analyze-turnpick-b.js` (+`--selftest`): talkflip
  lineage required-not-copied where possible + turn-kind census from
  `secondlinkEvents` convoTurn choiceIds (share of recap+silence+
  menu:more, distinct kinds, Shannon entropy bits, top-10 kinds),
  raise funnel, wall both legs, frozen bars, validity.
- Panel builder clone of talkflip pattern; proof
  `scripts/test-turnpick-b.js` (gate semantics; control identity:
  `TURNPICK=0` picker = old ans>teach>gq>ask>live[0] on synthetic
  menus; treatment ranking: link:accept > ans > substantive > recap/
  silence, recap/silence only when nothing substantive, rotation
  deterministic + varies by salt, no RNG; staged encounter-gear
  fixture — geared scholar + party, Steve 2026-11-13 — real verbs:
  held conversation under default picks substantive over recap when
  both offered, staged raise still answered `link:accept` through
  paging, `TURNPICK=0` broken-control picks old fallthrough).

## 4. Design + sizing + substrate

- **Pilot 8 paired seeds 189101–189108; confirm 189109–189116 only if
  pilot extension rule (§5) met; judged pooled 16, else pilot-only
  NO-GO/killed-at-pilot.** Freshness: whole-token grep
  `18910[1-9]|18911[0-6]` over `evidence/*/sim-*-prereg.md` + scripts
  + docs → **0 hits** (checked 2026-12-11 before sims); no forbidden
  list names this band; sibling live bands (Loop A launchpool/
  signlaunch, bondvoice2 1881xx) do not overlap. Suggested band stands.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (talkflip/linktalk horizon: contains first-link +
  national + seat window; turn-share needs the long conversation
  tail, §10). Substrate pins identical both legs, exactly talkflip
  §4. Sole variable: `TURNPICK` `=0` vs unset.
- Pool sizing (§14b): control share expected ~41% (talkflip treatment
  leg = this arm's control behavior); GO bar ≤25% is ~16pp inside the
  addressable pool; menu:more alone is ~10pp and paging shortcut
  addresses most of it mechanically.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: pooled recap+silence+menu:more share of convoTurns**
(all-run, both legs same census). Co-primary: distinct turn kinds +
Shannon entropy (bits) of choiceId distribution; raise acceptance
(post-first accepted/staged); national + second-link seeds.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment share
  ≤30% AND ≤ control −8pp AND pilot guardrails hold (below, n=8).
  Instrument validity failure ⇒ STOP, fix, re-run pilot same seeds.
- **GO (pooled 16):** treatment share **≤25%** AND **≤ control −10pp**
  AND entropy **≥ control +0.15 bits** AND distinct kinds ≥ control
  AND guardrails hold AND validity clean. GO pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥ control −1,
  second-link ≥ control −1, wins ≥ control −1, lost ≤ control +1,
  median survival ≥ control −5d, post-first raise accepted ≥
  control −3 (raise channel not collapsed). Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment convoTurns <2,000 pooled (or <1,000
  pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** as talkflip §5 (residual 0,
  census contiguous ≥ gameDays−2, exact seed sets, arm `turnpick-b`,
  policy risk-aware, censusEnv '1', control turnpickEnv '0' /
  treatment null, talk/raiser env null both legs, capture complete,
  substrate labels exact, 0 instrument errors, table fields present).
- **SENSE:** dialogue quoted verbatim both legs; treatment transcript
  sample read as a person (varied substantive turns, recap/silence
  rare and situational); refusal spam ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never judge.
  Telemetry vs scale-wall baseline attempted; recorder-refusal
  reported verbatim if so, baseline not re-seeded.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if share/entropy don't move
  despite picker firing; SUBSTRATE-MISSING if strong-pick/paging path
  never fires; METRIC-BROKEN only with named mechanism. Guardrail
  breach with share GO = NO-GO (variety bought with conversion).

## 6. Proof plan

`scripts/test-turnpick-b.js` per §3, pre- and post-corpus; analyzer
`--selftest`; inherited `test-talkflip-b.js` re-run (picker-adjacent).
No concurrent jest; `--cacheDirectory=/tmp/jest-cache-sim-turnpick-b`.

## 7. Metric review placeholder

Filled in evidence: did share+entropy measure people-like talk or
just menu mechanics? Did variety cost conversion? Convergence:
converging | converged | parked | killed-at-pilot.
