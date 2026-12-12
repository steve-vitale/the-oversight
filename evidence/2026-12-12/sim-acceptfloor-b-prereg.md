# sim-acceptfloor-b — prereg (consequential-accept floor + rarefied distinct)

Run Loop B arm sim-acceptfloor-b, run fleshout-b-20261212T0230Z,
axis winnability-chain. Worktree `sim-acceptfloor-b`, base HEAD
`0dd36645c`. **Policy-side only** (`scripts/policies/competent.js`
talk-picker region + cloned instruments); zero `src/js`.
Canon read first: `docs/CANON.md`, `docs/CONVERSATIONS.md`
(replies belong to the spoken exchange; a question/invitation/
live request owns its decision menu; short real beats long loop;
silence and leaving are options), `docs/MEASUREMENT.md`
§§9–12, 14–15. No canon doc covers bot turn-picking; this arm
invents no canon and changes no dialogue mechanics — only which
offered choice the competent policy takes. Heartbeat attempt at
start stalled on registry lock (>120s, skipped); noted, retry
during run, not blocking.

## 1. Substrate finding + question

Predecessor `evidence/2026-12-11/sim-combofill-b.md`:
TURNPICK=1+ENDFILLER=1 pooled 16 filler share **9.9%** vs
42.3% control, entropy +0.388, recap+silence 6 vs 4,442,
national 13=13, wins 15 vs 16, deaths −1.4% — **NO-GO on one
bar**: raw distinct kinds 239 vs 257 (bar ≥ control−5). Its
metric review named two defects, and this arm is that frozen
successor, not a re-score: (a) raw distinct is confounded by
turn volume (treatment 9,994 turns vs control 14,905 by
design; control rarefied to treatment volume ≈222 < 239);
(b) consequential accepts went to exactly zero —
`dlg:commit` 277→0, `betrayal:accept` 255→0,
`secret:promise` 42→0 (574→0 pooled) while
`betrayal:decline` went 0→199. Mechanism: ranking scores
accepts 34 (`talkChoiceScore`), decline/deflect ids ~50–52,
rotation band floor 40 excludes accepts, and end-on-filler
ends the sitting before the accept is ever reached. A scholar
who declines every betrayal and never commits or promises is
a fixed character, not a person (Steve ruling: invitations
should sometimes be taken — villagers choose by character).

Question: **does adding a deliberate-accept floor
(ACCEPTFLOOR=1) on top of the proven combo restore
consequential accepts to a people-like sometimes-rate,
without giving back the filler win, entropy, or any
guardrail (national/second/wins/raise/deaths)?** Sole
variable: control `TURNPICK=1 ENDFILLER=1 ACCEPTFLOOR=0`
(the combo exactly as proven), treatment
`TURNPICK=1 ENDFILLER=1 ACCEPTFLOOR=1`. Talk/raiser
default-ON substrate both legs; all other substrate env
pins inherited byte-preserved from the combofill driver.

## 2. Lever design (frozen before corpus)

New opt-in `ACCEPTFLOOR=1` in `scripts/policies/competent.js`,
talk-picker region only (`acceptfloorOn()`,
`isConsequentialAccept()`, promotion inside
`pickTalkChoiceBase` TURNPICK branch; sibling arm
sim-rolefit-b owns the rolepick region — diff kept minimal
and disjoint). `ACCEPTFLOOR` unset/`=0` = exact current
behavior. No RNG draws anywhere.

- **Eligible accepts (frozen set):** `dlg:commit`,
  `betrayal:accept`, `secret:promise` — the three kinds the
  combo zeroed. `trade_yes`/`hawker_yes` are **excluded,
  deliberately**: they are price-bearing economic accepts
  (knowledge price in food/trust, hawker goods possibly
  overpriced/scam — `src/js/conversation.js` trade/hawker
  threads) and the picker sees only (choices, seen) — no
  price, no pantry, no need. A blind sometimes-buy is not a
  deliberate decision, it is a coin flip with the village's
  food; the three included kinds are social acts whose
  label *is* the decision ("I'll do it" / "All right, let's
  go" / "That stays between us"). Trade/hawker never-accept
  stays a documented blank for a price-aware picker, not
  fixed blind here.
- **Trigger:** TURNPICK ranking's base pick scores ≤60
  (decline/deflect/engage-thread tier: `betrayal:decline`
  50, `dlg:cant` 52, `secret:deflect`/`secret:silence` 50,
  `dlg:more`/`dlg:react` 60, unknown substantive 50) AND a
  live (unseen, non-structural) eligible accept is on the
  same menu. Never displaces `link:accept` (100), `ans:*`
  (90), comfort/help/heed/stay (82), `teach` (78), canon
  questions (72), `ask` (68), `agency:ask` (64) — raise
  answering and answering their question always win.
  Rationale for ≤60 rather than decline-only: on commit
  menus the ranking usually picks engage-thread turns
  (`dlg:more`/`dlg:react`, 60) and the sitting ends before
  a cant-vs-commit turn ever arrives — that is how commit
  reached exactly 0. Sometimes committing instead of
  asking for more talk is the people-like act.
- **Deliberate fraction (frozen):** deterministic hash of
  sitting salt + accept id (`talkHash(seen.__salt + '|' +
  acceptId)`, salt = who@day#sitting, already stamped by
  `holdConversation`): `dlg:commit` and `secret:promise`
  promote when `hash % 3 === 0` (**1/3** of sittings);
  `betrayal:accept` promotes when `hash % 4 === 0`
  (**1/4**). Betrayal is smaller because accepting is
  going along with a plot invitation — ambush-adjacent,
  the dangerous accept (betrayal.js pending-invite menu;
  acceptInvite can spring a plot ambush) — a competent
  person sometimes goes, more often than not says "not
  this time", and the guardrails (deaths ≤+10%, wins,
  lost) judge whether 1/4 is already too brave. Commit/
  promise are bounded social costs (a tracked obligation;
  a confidence kept) at 1/3. Per-sitting hash: the same
  sitting re-offers the same answer (character today),
  different person/day/sitting varies — sometimes, never
  always, never never. Multiple eligible accepts live:
  first in menu order whose hash passes wins; none pass →
  base pick untouched.
- **Interaction:** ACCEPTFLOOR without TURNPICK does
  nothing (promotion lives in the ranking branch; `=0`
  TURNPICK = exact old picker regardless). ENDFILLER
  unchanged: filler-only menus contain no accepts, so
  ending never cuts a live accept.

## 3. Analyzer change (frozen)

Clone combofill instruments with `-acceptfloor-b` names
(driver, analyzer, panel builder, proof); originals
untouched. Analyzer adds:
- **Rarefied distinct kinds:** expected distinct kinds when
  rarefying the larger turn corpus to the smaller leg's
  turn count, hypergeometric expectation
  E = Σ_k [1 − C(N−n_k, m)/C(N, m)], m = min(N_before,
  N_after), computed in log space (sum of logs, shorter of
  n_k/m terms). The smaller leg's rarefied value is its raw
  distinct. Reported both legs + m. Selftest includes
  known-value checks and broken controls (rarefied of a
  uniform corpus, rarefy-to-self = raw distinct, miss
  control flips the bar).
- **Consequential-accept census:** per-kind counts for the
  3 accepts + decline counterparts (`betrayal:decline`,
  `dlg:cant`, `secret:deflect`, `secret:silence`) both
  legs; pooled accepts, accept/(accept+counterparts)
  ratio. Counterpart set frozen here.
- Env-label validity extended: `acceptfloorEnv` exact
  (`'0'` control / `'1'` treatment), arm `acceptfloor-b`,
  turnpick/endfiller `'1'`/`'1'` both legs.

## 4. Design + sizing + substrate

- **Band 200101–200116.** Pilot paired 8 (200101–200108),
  confirm 200109–200116 only if pilot extension rule (§5)
  met; judged pooled 16, else pilot-only NO-GO/
  killed-at-pilot. Freshness re-verified here: whole-token
  grep `20010[1-9]|20011[0-6]` over `evidence/` `*.md` → 0
  hits; over convergence tracker + lever-claims → only this
  run's own coordinator claim naming the band.
- Paired identical seeds, **risk-aware**, **120d
  death-aware win-truncated** (predecessor horizon:
  first-link + national + seat window; conversation tail
  needs the long window).
- Pool sizing (§14b): combo treatment `betrayal:decline`
  199 pooled ⇒ betrayal trigger pool ~200, 1/4 ⇒ ~50
  accepts from that kind alone if the pool holds;
  `dlg:cant` 572 treatment ⇒ commit menus are common;
  secret pool smallest (42 control-old accepts) — each-kind
  >0 is the binding sub-bar for secret, judged pooled
  only. GO floor ≥50 pooled accepts is ~1/4 of the
  betrayal pool alone — sized to the pool, not aspirational.

## 5. Primary definition + frozen bars (§14 — a miss is NO-GO)

**Primary: consequential accepts restored** (pooled count +
ratio + each kind >0) **with the combo win retained**
(filler share, rarefied distinct, entropy). Co-primary:
guardrails (conversion/lives), validity, sense.

- **PILOT EXTENSION (frozen):** confirm iff pilot treatment
  filler share **≤20%** AND **≤ control +3pp** AND pilot
  pooled consequential accepts **≥20** AND pilot
  accept/(accept+counterparts) **≥10%** AND pilot
  guardrails hold (below, n=8) AND validity clean. Else
  NO-GO killed-at-pilot, confirm NOT run. (Rarefied/
  entropy/each-kind judged pooled — noisier at n=8, secret
  pool too small to gate pilot on.) Instrument validity
  failure ⇒ STOP, fix, re-run pilot same seeds.
- **GO (pooled 16), all required:**
  - filler share **≤20%** AND **≤ control +3pp**;
  - rarefied distinct **≥ control-rarefied −5**;
  - consequential accepts pooled **≥50** AND
    accept/(accept+decline counterparts) **≥10%** AND
    **each of the 3 kinds >0**;
  - entropy **≥ control −0.05 bits**;
  - guardrails hold; completeness/coverage/validity/
    sense clean (below).
  GO pilot-only not claimable.
- **GUARDRAILS (pooled; pilot same form):** national ≥
  control −1, second-link ≥ control −1, wins ≥ control −1,
  lost ≤ control +1, median survival ≥ control −5d,
  post-first raise accepted ≥ control −3, **deaths pooled
  ≤ control +10%**. Breach ⇒ NO-GO.
- **INSUFFICIENT:** treatment convoTurns <2,000 pooled (or
  <1,000 pilot) ⇒ INSUFFICIENT-DATA, never GO.
- **COMPLETENESS/COVERAGE/VALIDITY:** residual 0, census
  contiguous ≥ gameDays−2, exact seed sets, arm
  `acceptfloor-b`, policy risk-aware, censusEnv '1',
  turnpickEnv '1' + endfillerEnv '1' both legs,
  acceptfloorEnv '0' control / '1' treatment, talk/raiser
  env null both legs, capture complete (sysSays length ==
  sysSayCalls, cap 60,000), 0 instrument errors, table
  fields present.
- **SENSE:** sittings quoted verbatim both legs incl. at
  least one treatment sitting where a consequential accept
  was taken and one where it was declined; judge
  robotic/repeated talk (SENSE-TESTING LAW); refusal spam
  ≤2/seed-day. Rolepick census document-only.
- **WALL:** national / table offered+sat (full/lesser) /
  wins / wave-4 / wave-5 / median survival / lost / deaths
  / raise accepted, both legs, every report.
- **PANEL:** balanced panel (§15, `scripts/balance-panel.js`
  compare) attached; evidence, never judge. Telemetry vs
  scale-wall baseline attempted
  (`scripts/telemetry-check.js --baseline
  ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/telemetry-baselines/scale-wall.json
  --current '<perseed glob>' --metrics
  national,table,wins,exiled`); LOUD lines reported,
  recorder-refusal verbatim if so, baseline NOT rolled.
- **NO-GO taxonomy (§14a):** CONCEPT-DEAD if accepts stay
  ~0 despite trigger menus firing, or accepts restore but
  guardrails breach (bravery bought with lives/conversion);
  SUBSTRATE-MISSING if accept menus never reach the picker;
  METRIC-BROKEN only with named mechanism.

## 6. Enablement (frozen)

Pooled GO ⇒ flip **all three** defaults in competent.js to
default-ON (`TURNPICK`, `ENDFILLER`, `ACCEPTFLOOR`:
`!== '0'`, `=0` exact old for each), update proofs, commit
in this branch after corpus. (Combo vs old-default already
proven pooled in sim-combofill-b; this arm proves the floor
delta on top; coordinator fresh-confirms default
equivalence.) Pooled NO-GO / killed-at-pilot ⇒ all three
stay opt-in `=== '1'`, no default change, evidence lands.

## 7. Proof plan

`scripts/test-acceptfloor-b.js`: gate semantics (unset/=0
exact old sequence; =1 promotes; TURNPICK=0+ACCEPTFLOOR=1
exact old); accept-sometimes/decline-sometimes across salts
(both outcomes occur, neither 100%, fractions near 1/3 and
1/4); `ans:*`/`link:accept`/`teach` never displaced; no RNG
(Math.random tripwire); env contrast demonstrating failure
on old behavior (ACCEPTFLOOR=0 sequence has zero accepts on
the same menus where =1 takes some); staged encounter-gear
fixture (geared scholar + party, Steve 2026-11-13, never
fresh solo) showing a commit/promise actually taken in a
sitting and a pending raise still answered. Analyzer
`--selftest` with broken controls (rarefied known values,
accept-floor miss, share miss, validity label). Inherited
`test-combofill-b.js`, `test-turnpick-b.js`,
`test-endfiller-b.js` re-run (adjust only if a GO default
flip requires, saying so). No concurrent jest;
`--cacheDirectory=/tmp/jest-cache-sim-acceptfloor-b` if
jest needed. Seeds in small parallel batches (≤4).

## 8. Metric review placeholder

Filled in evidence: did rarefied distinct + accept floor
measure people-like talk or just picker mechanics? Did
sometimes-accepting cost trust/conversion or lives?
Convergence: converging | converged | parked |
killed-at-pilot.
