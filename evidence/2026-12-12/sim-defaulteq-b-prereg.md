# sim-defaulteq-b — prereg (default-equivalence fresh confirm, post-ship)

Run Loop B arm sim-defaulteq-b, run
fleshout-loop-b-20261212T0430Z, axis winnability-chain.
Sequential arm reusing worktree `sim-roletrim-b`, branch
`sim-defaulteq2-b`, base HEAD `d6878cec0` (master incl.
ROLETRIM default-ON). **No `src/js` change and no policy
change in this arm.** If equivalence fails: stop, document
loudly, do NOT fix defaults in-arm (no frozen fix rule) —
report to coordinator. `src/js/win-plan.js` untouched
(Loop A live). Canon read first: `docs/CANON.md`,
`docs/CONVERSATIONS.md`, `docs/MEASUREMENT.md` §§9–12,
14–15, `sim-acceptration-b.md` + prereg,
`sim-roletrim-b.md`. No canon doc covers default-flip
verification; this arm invents no canon and changes no
dialogue mechanics.

## 1. Question

Acceptration pooled GO flipped TURNPICK + ENDFILLER +
ACCEPTFLOOR + ACCEPTRATION default-ON (`!== '0'`) in
`scripts/policies/competent.js`; roletrim pooled GO then
flipped ROLETRIM default-ON in `src/js/party-formal.js`.
The coordinator fresh confirm of default equivalence was
owed before ship; ship already went out (05:39Z bump), so
this is **post-ship verification on current master**:
does running with all five gates **unset** (the shipped
default a fresh process/player gets) produce exactly the
same game as running with all five **explicitly `=1`**
(the configuration the pooled GO corpora judged)?

## 2. Gate audit (pinned before corpus)

- TURNPICK / ENDFILLER / ACCEPTFLOOR / ACCEPTRATION:
  `scripts/policies/competent.js`, each
  `process.env.X !== '0'`. Policy file is node/sim-only
  (not loaded by `index.html`); browser semantics N/A.
  Node: unset ⇒ on, `=1` ⇒ on, `=0` ⇒ off, `=''` ⇒ on
  (empty string is not `'0'` — which is why Leg D must
  truly delete the vars, never set them empty; the driver
  guards on `!= null` labels and the run command uses
  `env -i` so unset is real).
- ROLETRIM: `src/js/party-formal.js` (player-facing),
  `typeof process !== 'undefined' && process.env &&
  process.env.ROLETRIM !== '0'`, catch ⇒ false. Node:
  unset ⇒ on, `=1` ⇒ on, `=0` ⇒ off. **Browser: there is
  no `process` global and no shim in `index.html`, so the
  expression evaluates false — browser-unset reads OFF,
  unlike the house default-ON pattern
  `!(typeof process !== 'undefined' && process.env &&
  process.env.X === '0')` used by e.g. RAISEVOICE /
  PRIZEORDER, which reads ON in browser.** This is pinned
  here, before corpus, as a two-part verdict (§5): node
  corpus equivalence AND browser-default audit. The proof
  script evaluates the shipped expression with `process`
  shadowed undefined and pins the actual value; it does
  not assert the hoped-for one.

## 3. Design (frozen)

- **Band 210101–210116.** Pilot paired 8
  (210101–210108); confirm 210109–210116 only if pilot
  extension rule (§5) met; judged pooled 16, else
  pilot-only FAIL. Freshness verified by this worker:
  whole-token grep for each of 210101…210116 over
  `evidence/` `*prereg*.md` (incl. journey preregs) → 0
  hits; over sim-findings + convergence tracker +
  lever-claims → 0 hits. (209 roletrim, 208 journey r349,
  206/207 Loop A.)
- Paired identical seeds, **risk-aware**, **120d
  death-aware win-truncated** (acceptration substrate:
  conversation tail + seat window need the long window).
- **Leg D (defaults, driver MODE=before):** TURNPICK,
  ENDFILLER, ACCEPTFLOOR, ACCEPTRATION, ROLETRIM all
  **unset** (env labels recorded `null`).
  **Leg E (explicit, MODE=after):** all five `=1`
  (labels `'1'`). Sole variable is gate spelling.
- Substrate pins identical both legs, inherited
  byte-preserved from the acceptration driver (cloned
  instruments, `-defaulteq-b` names, originals
  untouched): `SECONDLINK_CENSUS=1 TIERSTRIKE=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0
  FLEESTAY=narrow PARTYSTART=1 SENSEEXPED=1 SPEARGATE=1
  BOWOPEN=1 VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1`; talk/raiser and the driver's landed-
  default unset list unset both legs; ROLEFIT /
  ROLEVACANCY / ROLEPICK unset both legs (opt-in, off —
  as in the acceptration corpus; driver guard added).
  Capture ON both legs. Runs launched under `env -i`
  (PATH/HOME + named pins only) so no ambient gate leaks.
- **Equivalence definition (frozen):** per seed, the two
  per-seed JSON records are deep-equal after dropping
  exactly these label keys at any depth: `mode`, `leg`,
  `turnpickEnv`, `endfillerEnv`, `acceptfloorEnv`,
  `acceptrationEnv`, `roletrimEnv`. Everything else —
  trajectories, turn census events, wall fields, deaths,
  sysSays, census rows, hashes — must match exactly
  (canonical sorted-key JSON, sha256 reported per seed).
  Any other differing key/path is a divergence, reported
  with first-divergence path; no re-scoring, no widening
  the exclusion list after seeing data.

## 4. Analyzer (frozen)

Clone acceptration instruments with `-defaulteq-b` names
(driver, analyzer, panel builder, proof); originals
untouched. Analyzer deltas: arm `defaulteq-b`; env-label
validity exact (Leg D five labels `null`, Leg E five
`'1'`); equivalence compare per §3 with per-seed
normalized sha256 + first-divergence path; turn census /
filler / accepts / wall / raise funnel retained as
reporting (context vs acceptration pooled numbers —
different band, not a bar). Selftest: identical rows pass
equivalence; a single divergent seed (broken control:
changed trajectory field and changed turn choice) fails
equivalence and blocks pilot extension/GO; env-label
broken control fails validity; rarefied known values
retained.

## 5. Primary + frozen bars (§14 — a miss is FAIL)

**Primary: default equivalence** — unset ≡ explicit `=1`
for all five flipped gates, node corpus + browser audit.

- **PILOT EXTENSION (frozen):** confirm iff all 8 pilot
  seed pairs equivalent (§3) AND validity clean AND
  completeness/coverage clean AND Leg D convoTurns
  ≥1,000 (substrate actually staged). Any divergence ⇒
  FAIL at pilot, confirm NOT run, autopsy which
  gate/seed/path. Instrument validity failure ⇒ STOP,
  fix instrument, re-run pilot same seeds (never judged
  twice on a broken instrument).
- **GO (pooled 16), all required:** all 16 seed pairs
  equivalent; validity/completeness/coverage clean;
  residual 0; sense refusal ≤2/seed-day; Leg D
  convoTurns ≥2,000 pooled; **browser audit: ROLETRIM
  browser-unset evaluates ON** (the shipped default a
  player gets equals the judged `=1` configuration).
  Node-identical but browser-off is **FAIL (browser
  default)**, documented loudly, no in-arm fix.
- **WALL (report both legs, pooled):** national /
  second link / table offered+sat (full/lesser) / wins /
  wave-4 / wave-5 / median survival / lost / deaths /
  raise accepted. Filler share + accepts census reported
  against acceptration pooled (filler 11.8%, accepts 137,
  ratio 18.1%) as context only.
- **SENSE:** sittings quoted verbatim incl. at least one
  consequential accept taken and one role sub-menu
  sitting (all five role picks offered); judge
  robotic/repeated talk (SENSE-TESTING LAW).
- **PANEL:** balanced panel (§15) defaults-vs-explicit
  attached; evidence, never judge. Telemetry vs
  scale-wall baseline attempted; recorder-refusal
  verbatim if so (expected, predecessor precedent),
  baseline NOT rolled.
- **FAIL taxonomy (§14a):** divergence in node corpus ⇒
  gate-spelling defect (named gate/seed/path);
  browser-only failure ⇒ default-guard defect in
  `party-formal.js` (fix is coordinator's, one-line
  house-pattern guard); SUBSTRATE-MISSING if convoTurns
  under floor. No CONCEPT-DEAD reading: equivalence is a
  wiring claim, not a design concept.

## 6. Proof plan

`scripts/test-defaulteq-b.js`: for all five gates, unit
level — unset ≡ `=1` (picker sequences over menus/salts
for the four policy gates; role-menu construction for
ROLETRIM), `=0` differs; `=''` reads on for policy gates
(pinned, hence `env -i`); ROLETRIM shipped expression
evaluated with `process` undefined (browser) and pinned
to its actual value; no RNG tripwire; staged
encounter-gear fixture (geared scholar WITH PARTY, Steve
2026-11-13, never fresh solo): role sub-menu offers all
five picks unset and `=1` identically, and a conversation
sitting under defaults takes a consequential accept
sometimes (not never/always) over salts. Analyzer
`--selftest` with broken controls (§4). No concurrent
jest; `--cacheDirectory=/tmp/jest-cache-sim-defaulteq-b`
if jest needed. Seeds in small batches (≤4 parallel
driver processes; each driver sequential per leg).

## 7. Metric review placeholder

Filled in evidence: did byte-equivalence measure the
right thing (spelling vs shipped experience — incl. the
browser gap node corpora cannot see)? Is pooled-16
identity stronger than needed, or exactly the claim a
default flip makes? Convergence: converging | converged
| parked | killed-at-pilot.
