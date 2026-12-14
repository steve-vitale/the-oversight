# Seasoning / non-staging census — PREREG (arm sim-seasoning-a)

Run: fleshout-20261205T0915Z (Loop A). Axis: scale-onramp.
Tree slug sim-seasoning2-a (retry; first registration reaped
mid-checkout). Base: rebased onto master 4a5fc9025
(sim-sitverb-a evidence; SITVERB default OFF in this base,
sibling sim-sitflip-a flipping default ON elsewhere — not
touched). DIAGNOSTIC census, no lever pre-committed.

## Question
Court staging incidence on recent bands: courtconfirm
12/16, courtshape 14/16, deedgate national-ever 14/16.
The ~2/16 seeds that never stage a court are unclassified:
honest failure, seasoning throughput arithmetic, silent
stall/bug, or pre-staging voice blank? Name the binding
gate, with day evidence, for every non-staging seed.

## Canon / code read before prereg (verified in-tree)
- docs/CANON.md, docs/SCALE.md, docs/MEASUREMENT.md
  §§9-15, evidence sim-{courtshape,deedgate,courtconfirm}-a.
- hierarchy.js `_checkNational()`: stages iff not
  nationalLive/pendingNational, not scaleRefused, scholar
  not exiled, networkLive && day-networkLiveDay >= 30
  (one rung per season), and a polity candidate exists
  whose shape is not `_natDefer`-deferred past today.
  Dissolution/exile beat-death handled before the gate.
- `_linkSeasoned(link, forConquest, forPolity)`: active,
  age >= 30d, and trust >= 40 (conquered: age only;
  mercyUntil / succgrace / succpolity waivers for polity
  membership — env gates default OFF here except mercy).
- Roads: LEAD >=3 seasoned active subordinates of Haven;
  COVENANT/TRADE >=3 seasoned peer links of that kind;
  BELONG subordinate in good standing (trust>=50,
  arrears 0, age>=14) to a primary whose realm >=4
  (primary+Haven+foreign subs). Shape priority
  lead > belong > covenant > trade.
- Voice: formation "seasons" line fires once at the 3rd
  subordinate / 3rd peer bond if polity doesn't qualify;
  `_trustDriftWatch` warns once when a seasoned-age
  lead/peer link crosses trust below 40 after being above
  (young links and never-above links initialize silent);
  `_courtWaitingVoice` covers staged-pending only (>=7d
  waited). Hypothesis to test, not assumed: a village
  stuck at <3 subordinates, or with a 3rd link that never
  reached trust 40, hears nothing naming the shortfall.

## Design (frozen)
- Fresh band 151101-151116 (16 seeds). Freshness
  RE-VERIFIED in-tree 2026-12-05 after rebase:
  `grep -R -E '15110[1-9]|15111[0-6]' evidence
  --include='*.md'` = zero hits. Sibling sitverb band
  151001-151016 present in its prereg, no collision.
- One leg, competent policy, horizon 150d death-aware
  (§10 reachability: national/table; dead villages stop).
- Flags pinned explicit every leg: SITVERB=0 (default
  flipping ON in sibling tree; census must not truncate
  at sit/win — sat 0 expected), COMPETENT_TALK=1,
  PARTYSTART=1, TIERSTRIKE=1, COUNTER_ANSWER=1,
  COURT_ANSWER=1, COURT_SHAPE=host. RAISER_SEAT /
  ANSWERMAIL_DRIVE unset (driver deletes).
- Pilot §9: first 8 seeds (151101-151108) first. Extend
  to full 16 iff pilot corpus 8/8, 0 instrument errors,
  and the pure classifier assigns a named binding gate
  to 100% of pilot non-staged days. A silent-stall
  candidate in pilot stops extension until inspected
  (that inspection is a finding, not a re-score).
  Judged on full 16. Incidence ~2/16 expected from
  predecessor bands; zero non-stagers in pilot does NOT
  stop extension (incidence needs the full band).
- Instrument: copy-extend deedgate driver
  (scripts/seasoning-driver-20261205.js): daily census
  adds per-link formed day, a/b, kind, primary/
  subordinate, status, age, trust, arrears, conquered,
  seasoned (engine `_linkSeasoned`), mercyUntil;
  state._natDefer, exiled, scaleRefused, networkLiveDay,
  standing, polity candidate (shape/size), foreign
  polities; scholar.prog table fields (deedgate-corrected
  reads). Record-only wraps incl stageNationalBeat /
  answerNationalChoice. Say bucket: court/season/trust/
  realm/link/bond/drift/cooling lines for sense-test.
- Analyzer scripts/seasoning-analyze-20261205.js holds
  the PURE classifier (no game eval): binding gate for
  every day, per-road distances, near-miss at horizon,
  seed classification. Proof
  scripts/test-sim-seasoning-a.js BEFORE corpus
  (classifier fixtures for every gate + live-engine
  gate checks), must pass again post-corpus.

## Binding-gate taxonomy (frozen, precedence = engine)
Per day, first match wins:
1. staged-or-national (pendingNational or nationalLive)
2. refused (scaleRefused)
3. exiled (scholar.exiled)
4. no-network (!networkLive)
5. rung-season (day-networkLiveDay < 30; days left named)
6. shape-deferred (polity candidate exists, its shape
   deferred past today; defer-until named)
7. silent-stall-candidate (polity candidate exists, all
   preconditions met, no staging — engine should have
   staged; day evidence required, inspect before claim)
8. no-polity, sub-gated by closest road (below).

Road distance (all roads reported daily; closest =
smallest qualifying deficit, tie-break smallest total
capped shortfall, tie-break lead>belong>covenant>trade):
- lead: active subs, seasoned subs, deficit 3-seasoned;
  per unseasoned active sub: age-short max(0,30-age),
  trust-short max(0,40-trust) (0 if conquered).
- covenant/trade: same over peer links of that kind.
- belong: best subordinate link (if any): trust-short
  max(0,50-trust), arrears, age-short max(0,14-age),
  realm-size short max(0,4-(2+foreign subs)); no
  subordinate link = road absent (deficit infinite).

## Seed classification (frozen)
Non-staging = stageNationalBeat calls 0 all run.
Primary class, first match:
- (c) silent stall/bug: >=1 silent-stall-candidate day
  not explained by same-day staging order (census is
  end-of-day; a candidate first true on day D must stage
  by D+1 daily tick — candidate days with a following
  census day still unstaged count), or defer/refused/
  exile state with no voicing in says. Fix only if
  trivial, with proof; [needs-eyes] if feel/UI.
- (a) honest failure: village lost, or never held >=2
  active Haven links (any road) on any day — the realm
  was never within one link of forming; death/shortfall
  named with days.
- (b) throughput arithmetic: survived (or lived >=100d)
  and came within one qualifying link (max seasoned
  lead/peer count >=2, or >=3 active subs/peers, or
  belong deficit <=1) yet never qualified — exact lever
  numbers at closest day and horizon (counts, ages,
  trusts, shortfalls, days at each binding gate).
- (a/b) residual honest/throughput: anything else,
  named by its binding-gate day counts + near-miss;
  forcing it into (a) or (b) without the numbers is a
  classification failure (DIAG bar miss).
Voice flag (orthogonal, reported per non-stager):
- (d) pre-staging voice blank: during the binding-gate
  period (<3 subs/peers, or trust-short link(s)), zero
  say lines naming the shortfall (formation-seasons line,
  drift warning, or equivalent), counted from the say
  bucket with the search pattern stated in evidence.
  Remedy allowed in-run ONLY if small: default-ON
  opt-out voice + paired byte-identical-trajectory proof
  (dedicated RNG / no main-stream draw); otherwise a
  documented finding for coordinator. No bar/price/gate
  change either way.

## Bars (frozen, §14 binding)
- DIAG-GO (primary): every non-staging seed classified
  to a named binding gate with day evidence (gate day
  counts, first/last binding day, near-miss distance at
  horizon, closest-approach day), 0 instrument errors,
  corpus 16/16. If zero non-stagers: DIAG-GO requires
  staging incidence + gate census for all 16 stated
  (the blank is then incidence, named as such).
- Census completeness: polity first day, networkLiveDay,
  standing at horizon, link age/trust/seasoned series
  (daily census), binding gate each non-staged day,
  survival of non-stagers vs stagers — all reported.
- Wall numbers: staged / answered / national-ever /
  table-offered (scholar.prog tableWaiting+announced) /
  sat (tableDone; 0 expected SITVERB=0) / wins,
  wave4/5 unlocked, median survival (gameDays).
- Sense-test: read non-stager transcripts (say bucket),
  quote the lines a player would hear about the realm
  (or their absence, with counts). Villagers-as-people
  check on those lines.
- Panel §15: only if a before/after game-code change
  lands (voice fix); diagnostic-only = no panel, stated.
- Telemetry-check vs scale-wall baseline: attempted,
  reported, baseline NOT rolled by this arm.
- Metric review section mandatory. Convergence state
  reported. No win price / deed gate / seasoning bar
  touched. Findings list for coordinator in evidence
  (goal hidden_files not edited by this worker).
