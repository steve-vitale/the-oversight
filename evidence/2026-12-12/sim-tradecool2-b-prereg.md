# sim-tradecool2-b — prereg (2-day TRADECOOL window successor)

Loop B arm sim-tradecool2-b, run fleshout-loop-b-20261212T1230Z,
axis winnability-chain. Worktree `sim-tradecool2-b`, base
`0c82b48b1` (sim-askvoice-a evidence tip). Canon read first
(`docs/CANON.md`), then `docs/CONVERSATIONS.md` (a price/live
request owns its decision menu; replies belong to the spoken
exchange; short real beats long loop; "No repeats, ever";
final `convoMenuPage` filter runs after additive injectors),
`docs/MEASUREMENT.md` §§9–12, 14–15, predecessors
`sim-tradecool-b.md` + `-prereg.md` and `sim-tradestage-b.md`
in full, and current TRADECOOL code in
`src/js/conversation.js` (`tradeCoolOn` ~line 1619).
**No canon doc covers trade pricing** (predecessors stated);
conversation canon governs menu ownership/no-repeats. This
arm invents no canon, changes no dialogue text, touches only
`src/js/conversation.js` game code (ships to phone ⇒
`[needs-eyes]` on the game-code commit) plus cloned
instruments. `src/js/win-plan.js` (Loop A territory) NOT
touched; TRADEPRICE score in competent.js NOT
touched/retuned.

## 1. Substrate finding + question

Predecessor sim-tradecool-b pilot 227101–227108: the 3-day
per-person+verb decline/terms memory worked mechanically —
within-window repeat terms 48→0, max declines per
person+verb 8→4, filler 13.09% vs 13.96% (−0.87pp,
menu:more kept), accepted retained 6/10 (60%), successful
6/10 — but it was killed at pilot: people deaths 56 vs
guardrail cap 55 (sole miss, seed-flip villages both legs)
and terms retained only 26/65 = 40.0%, exactly the pilot
floor and below the pooled GO rate (≥50%). Cadence read
human (227108 greta_hansen hawker terms d23/27/31/35
treatment vs daily d23–34 control; decline honored, re-ask
after window, success clears). The predecessor metric
review named the successor explicitly: "A shorter window
(2d) or success/affordability-aware re-ask would be a new
mechanism and a new prereg, not a re-score" and "Next arm
options, in order: (a) 2-day window … fresh band, same
bars". This arm is that successor, option (a) only —
affordability-aware re-ask is NOT built here.

Question: **does a 2-day decline/terms memory — terms laid
out on day D suppress re-staging for the rest of D and
D+1, re-staged from D+2 — retain more terms/accepts than
the 3-day window did (terms ≥50% pooled GO rate) while
still breaking the daily robotic re-pitching (within-window
repeats, max declines, filler bars unchanged)?**

## 2. Lever design (frozen before corpus)

New opt-in spelling **`TRADECOOL=2`** in
`src/js/conversation.js`, selecting a 2-day window. It does
NOT change existing behavior for any other spelling:

- `TRADECOOL=1` stays exactly the predecessor 3-day window
  (stamp `day+3`, suppressed while `day < day+3`, re-staged
  D+3) — byte-for-byte the same stamp arithmetic.
- `TRADECOOL=2` stamps `day+2` (suppressed rest of D and
  D+1, re-staged from D+2).
- Unset / `=0` / any other value = exact current TRADESTAGE
  behavior (no state writes, no menu reads of cooldown
  state — identity proven in proof §7, including a stale
  `tradeCool` record in a save).
- House guard form: `typeof process !== 'undefined' &&
  process.env && (process.env.TRADECOOL === '1' ||
  process.env.TRADECOOL === '2')` in try/catch,
  browser-safe default OFF. Window length is read from the
  same guarded spelling (`'2'` → 2, `'1'` → 3); no bare
  `process.env.TRADECOOL` outside the guard.
- Everything else is the predecessor mechanism unchanged:
  memory `c.tradeCool[verb] = untilDay` on the per-villager
  convo record (village state, survives save/load);
  per-person+verb; written only from witnessed sittings
  with that person (terms laid out / decline re-stamp /
  empty pitch nothing-known or sold-out); a SUCCESSFUL deal
  clears (trade_yes ok/taught-wrong/level gained, hawker_yes
  with `hawkerBuy` truthy), failed yes keeps; while cooled,
  the verb is not owed (no injection / resume exemption /
  page-1 rank) and is stripped from non-owned menus even
  when naturally included, EXCEPT choosing-subject menus
  (deliberate player initiation); owned menus (pending
  terms/question/ask/want/closing) untouched, yes/no to
  live terms never stripped; silent suppression (decline
  already voiced, honoring it is the continuity); no new
  dialogue text; no RNG draws.
- Layered on TRADESTAGE as before; corpus substrate pins
  TRADESTAGE=1 both legs regardless.

**Substrate: `TRADEPRICE=1` + `TRADESTAGE=1` BOTH legs**
(predecessor substrate carried whole). **Sole variable:
control TRADECOOL UNSET (TRADESTAGE as killed at pilot) vs
treatment `TRADECOOL=2`.** Note the control is NOT the
3-day window: bars are the predecessor's frozen bars
against the same unstaged-restraint control, so the 2-day
window must clear the same retention/repetition/filler/
guardrail bars the 3-day window was judged against — no
bar is loosened because the window shortened.

## 3. Design + sizing + substrate (frozen)

- **Pilot 8 paired seeds 230101–230108; confirm
  230109–230116 only if pilot extension (§5) met; judged
  pooled 16, else killed-at-pilot.**
- **Band freshness verified BEFORE corpus:** whole-token
  grep `\b2301(0[1-9]|1[0-6])\b` over
  `evidence/*/sim-*-prereg.md` + `evidence/*/journey-*-prereg.md`
  (worktree), goal `hidden_files/sim-findings.md`,
  `hidden_files/convergence-tracker.md`, and
  `hidden_files/lever-claims/` — 2,590 files scanned, zero
  hits except this run's own claim file
  (`fleshout-loop-b-20261212T1230Z.json`, which names band
  230101–230116 as ours). No collision.
- Paired identical seeds, **risk-aware**, **120d death-aware
  win-truncated** (predecessor horizon).
- **Substrate = predecessor pins exactly, both legs:**
  `ROLEFIT`/`ROLEVACANCY`/`ROLETRIM`/`TURNPICK`/`ENDFILLER`/
  `ACCEPTFLOOR`/`ACCEPTRATION`/`ROLEPICK`/`COMPETENT_TALK`/
  `RAISER_SEAT` all UNSET (labels `null`); census ON
  (`SECONDLINK_CENSUS=1`), capture cap 250,000 both legs,
  `TIERSTRIKE=1 GEARACCESS=1 HOLDERLAUNCH=1 PARTYSTART=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 VETREENGAGE=1
  PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1`, `FLEESTAY=narrow`,
  `LEADSHIELD=0`, funnel recorders, table observation; every
  other predecessor unset-guard preserved verbatim. Runs
  under `env -i` discipline (only PATH/HOME + named pins).
  Driver guards refuse every other combination. **Plus
  `TRADEPRICE=1` and `TRADESTAGE=1` both legs** (§2).
- **Sole variable:** control `TRADECOOL` **UNSET** vs
  treatment `TRADECOOL=2`.
- Pool sizing (§14b, honest): control is the predecessor
  control shape (terms 65, accepted 10, successful 10,
  filler 13.96% on its pilot band); fresh band variance is
  large, so retention bars are ratios against the paired
  control with absolute floors, not absolutes alone.
  Cooldown arithmetic: daily terms bursts cut to one per
  2 days (vs one per 3) ⇒ terms retention plausibly above
  the 3-day arm's 40%, accepted retention higher (accepts
  delayed ≤1d, clears on success); filler should fall
  toward the unstaged share as cooled menus lose 1–2
  content verbs, but less than at 3 days. If the control
  pool itself is near-zero on this band (terms <12 pooled),
  that is substrate-insufficient, never re-scored.

## 4. Instrument (frozen shape)

Clone tradecool instruments with `tradecool2` names,
originals untouched:

- Driver `scripts/tradecool2-field-driver-b.js`: arm
  `tradecool2-b`, prefix `tradecool2-b`, modes `before`
  (TRADECOOL unset) / `after` (=2) / `equiv` (unset,
  identity leg only — TRADECOOL=0 vs unset, as predecessor).
  Guards: `TRADEPRICE=1` AND `TRADESTAGE=1` required BOTH
  legs; TRADECOOL sole variable (after requires exactly
  `'2'`); all predecessor substrate guards verbatim.
  Trade recorder retained identical both legs (offered-union
  trade ids picker-seen, pre/post pending context, outcome;
  never records `ware.scam`); `tradecoolEnv` label retained.
  Events carry `vid` + `day` — repeat census needs no
  recorder change.
- Analyzer `scripts/analyze-tradecool2-b.js` (+`--selftest`
  broken controls incl. terms-retention miss, accepted
  miss, filler breach, repeat-cap breach, within-window
  repeat breach, people-deaths breach, validity labels incl.
  spelled substrate/TRADESTAGE/TRADEPRICE/TRADECOOL labels,
  equivalence divergence): predecessor census/filler/
  guardrails/wall + trade census both legs + repeat census
  (per seed+vid+verb: terms count, decline count, max
  declines, **within-window repeat terms defined for the
  2-day window: terms again with day-gap <2 from previous
  terms for same person+verb without intervening successful
  yes** — i.e. same-day or next-day re-pitch counts; a
  D+2 re-ask (gap exactly 2) is the designed cadence and
  does NOT count) + hawker yes-no-ware census + deaths
  split people vs monster + env-label validity (tradecool
  `null` control / `'2'` treatment, tradestage `'1'` BOTH,
  tradeprice `'1'` both, substrate eight `null` both) +
  `--equiv` deep-equal dropping only {mode, leg,
  tradecoolEnv}. The within-window gap constant is the
  ONLY analyzer formula change from the predecessor (3→2),
  because the bar's definition references window length;
  the bar value (≤10% of treatment terms) is unchanged.
- Panel builder clone `scripts/build-tradecool2-b-panels.js`;
  proof `scripts/test-tradecool2-b.js` (§7).

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

Bars carried EXACTLY from tradecool prereg §5; nothing
loosened for the shorter window. Only the within-window
repeat definition is re-stated for 2 days (§4).

**Primary: repetition cut with deal flow retained** —
filler share (treatment vs paired staged control) AND
terms/accepted/successful retention vs control, with the
repeat census as mechanism co-bar. Initiation offered
(picker-seen) by kind reported both legs every time.

**Filler definition — KEPT, explicitly:** filler =
(`recap` + `silence` + `menu:more`) / total convoTurn
turns. NOT redefined. Recap+silence share reported
secondary both legs.

- **PILOT EXTENSION (frozen):** confirm iff ALL of —
  control terms ≥6 (pool exists) AND treatment terms
  **≥40% of control** AND ≥6 AND treatment accepted
  **≥50% of control** AND ≥3 AND treatment successful ≥2
  AND filler **≤ control +1pp** AND treatment max declines
  per seed+person+verb **≤ max(4, ⌈control max / 2⌉)** AND
  within-window (gap <2d, §4) repeat terms **≤10% of
  treatment terms** AND pilot guardrails hold AND validity
  clean (capture cap rule included). Instrument validity
  failure ⇒ STOP, no confirm spend.
- **GO (pooled 16):** control terms ≥12 AND treatment
  terms **≥50% of control** AND ≥12 AND treatment accepted
  **≥50% of control** AND ≥8 AND treatment successful
  **≥50% of control** AND ≥5 AND filler **≤ control**
  (no-worse) AND repeat cap as pilot form AND
  within-window (gap <2d) repeats ≤10% of treatment terms
  AND guardrails hold AND validity clean. GO pilot-only
  not claimable.
- **INSUFFICIENT-POOL (frozen):** pooled control terms
  <12 (or pilot control terms <6) ⇒ substrate-insufficient
  NO-GO, gate stays opt-in, census is the finding — never
  re-scored.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **people deaths
  (kind villager/person only) ≤ max(control × 1.10,
  control + 5)**; monster deaths census only, both legs.
  Breach ⇒ NO-GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `tradecool2-b`, policy risk-aware, censusEnv `1`,
  tradecoolEnv `null` control / `'2'` treatment,
  tradestageEnv `'1'` both, tradepriceEnv `'1'` both,
  rolefit/rolevacancy/roletrim/turnpick/endfiller/
  acceptfloor/acceptration/rolepick/talk/raiser env `null`
  both, capture complete at cap 250,000, 0 instrument
  errors, table fields present.
- **SENSE:** trade sittings/terms contexts quoted both
  legs; judged honestly — repetition actually drops (same
  person+verb terms spacing quoted: D, D+2, D+4… cadence
  vs daily control), conversations read like people
  (decline honored next day, re-ask day after, deal
  clears), hawker yes-no-ware census reported with the
  same-sitting seen-exclusion check. Refusal spam
  ≤2/seed-day.
- **PANEL:** balanced panel (§15) attached; evidence, never
  judge. Telemetry vs scale-wall baseline attempted;
  recorder-refusal reported verbatim if so (expected,
  predecessor precedent), baseline NOT rolled. LOUD lines
  investigated same-run.
- **WALL:** national/table(full/lesser)/wins/wave-4/wave-5/
  median/lost/people+monster deaths, both legs, every
  report. Shaped-substrate risk-aware villages — no
  organic-convergence claim.
- **NO-GO taxonomy (§14a):** SUBSTRATE-MISSING /
  substrate-insufficient if control pool < floor;
  CONCEPT-DEAD if repetition/filler do not fall or deal
  flow collapses below retention (2-day cooldown as built
  does not pay); guardrail breach likewise.

## 6. Enablement rule (frozen)

- **NO flip this arm regardless of verdict.** TRADECOOL
  stays opt-in (`'1'` = 3-day, `'2'` = 2-day) even on
  pooled GO; TRADESTAGE stays opt-in `=== '1'` (its own
  frozen rule stands; predecessor NO-GOs are not overturned
  by this arm). Enablement of the staging+cooldown pair,
  and which window ships if either, is a later decision on
  pooled evidence, not this arm's to take.
- TRADEPRICE enablement is NOT decided here either.

## 7. Proof plan

`scripts/test-tradecool2-b.js`, pre-corpus: gate spellings
(`'1'` and `'2'` named opt-in; unset/`=0`/other exact
TRADESTAGE behavior incl. no `tradeCool` writes on decline
and stale `tradeCool` ignored); browser-guard form (source
check: typeof-process guard, no bare
`process.env.TRADECOOL`); **`=1` window unchanged** (terms
on D ⇒ suppressed rest of D, D+1, D+2; re-staged D+3;
stamp exactly `day+3`); **`=2` window** (terms on D ⇒
suppressed rest of D and D+1, re-staged D+2 page 1; stamp
exactly `day+2`); decline re-stamps from decline day (both
spellings); abandonment (terms, no answer) cools down;
empty pitch (nothing-known / sold-out) cools down;
successful yes clears (trade level gain and hawker buy),
failed yes keeps; per-person isolation and per-verb
isolation; choosing-subject route kept; owned menus
untouched (pending terms yes/no never stripped);
gate-off identity incl. stale record + no writes;
save/load round-trip (`tradeCool` survives JSON state
serialization and still suppresses after restore under
`=2`, and is ignored gate-off); no RNG draws (Math.random
tripwire on menu builds + handlers gate on/off); staged
encounter-gear fixture — geared scholar WITH PARTY (Steve
2026-11-13, never fresh solo), real convo with a mentioned
trader under `=2`: verb offered, terms laid out, decline,
verb gone next sitting/day, back D+2. Analyzer
`--selftest` broken controls (incl. within-window gap
definition: gap-1 counts, gap-2 does not, post-success
does not). Inherited proofs green: `test-tradecool-b.js`,
`test-tradestage-b.js`, `test-tradeprice-b.js`. Node
harness: eval FULL `src/js` in index.html order minus
DOM-only, seed Math.random BEFORE eval, never stub
`Game.save` (via sim-harness). No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-tradecool2-b` if
needed.

## 8. Metric review placeholder

Filled in evidence: did the 2-day window retain more terms
than 3-day did at the same bars, and at what repetition/
filler cost? Did filler (menu:more kept) measure paging
restraint or trajectory noise? Did the repeat census (max
declines, within-window gap<2 repeats) capture the robotic
pattern at the shorter window? Convergence: converging |
converged | parked | killed-at-pilot.
