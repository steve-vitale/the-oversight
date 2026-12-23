# Journey social life r373 — evidence (Lane B, leg 5, 2026-12-18)

Adoption closeout: original run `journey2-20261218T1955Z-r373-social`
died after pilot (VM restart ~22:15Z; heartbeat stale 39m, no live
coordinator). Stale-lock recovery by
`journey2-20261218T2255Z-r373-social-adopt`; pilot corpus adopted
unmodified, fix arm + confirm run by adopter. Prereg:
journey-social-life-r373-prereg.md (bars frozen before pilot).
Seed-band note: sim-askgate-a claimed 270101-116 at 22:47Z, after this
prereg froze 270101-108 at 20:42Z; bars are absolute, no seed selection
changed. Askgate/opinionwarm/healhands landings since base are opt-in,
no default flip; confirm ran on r373 base + fix below.

## Verdict: NO-GO (pilot F6, confirm TRAIL) — F6 fix landed, confirm F6 GO

Pilot 270101-104 (pre-fix): F6 dry=1 sole binding miss; all other
binding bars GO (RESUME-WINDDOWN 0/78, RECAP-TAUT 0, M4-SPLIT conv 6≤12,
DOOR-DILUTION 0, M12-native max1/0/exits132, TRAIL distinct27 max2,
OUTING attempts58, BLOCKED-FORAGE other0, F5W 3≥1, RESUME-MISMATCH 0).
Confirm 270105-108 (fixed code): F6 dry=0 GO; TRAIL maxRecurrence=5>4
NO-GO (seed 270106, 36 presses, 12 distinct — pool cycles repeat over
a high-outing seed; not the fix surface). All other binding bars GO
(WINDDOWN 0/71, TAUT 0, M4 conv 4, DOOR 0, M12 max1/0/exits96,
OUTING 62, BLOCKED other0, F5W 1, MISMATCH 0).
No re-scoring: two binding misses stand as NO-GO.

## F6 attribution + fix (named sites, red→green)

Wild: seed 270103 d29 gen_gxuhnd2. Bridge beat, then goon revealed a
held ask beat (q_hope) whose question text was ledger-blocked. Goon
substituted the unfinished stub but pendingQ stayed hung — menu offered
q_hope answers to a question never spoken (blind ask). Player answered;
specific react blocked, single generic fallback "Huh. Okay." blocked
and unchecked, sayLine dry-replaced it. Three guards, all no-RNG,
common path trajectory-neutral:
1. convoAnswerReactLine: ordered 8-variant ack pool, first unblocked
   wins; all-blocked → honest silence, never dry.
2. Goon ask reveal: blocked question speaks under a fresh framing
   (first unblocked of 5); every framing blocked → pendingQ un-hung,
   stub stands, no blind answers.
3. Tail question queue: ledger-aware candidate pick (r224 pattern).
Proof: scripts/test-journey-social-r373-blindask-20261218.js red 8/14
→ green 14/14. Regressions: test-answer-react-r20 updated to pool
expectation 21/21; r224 curious-ledger-pick green; r219 goon-ask-tag
27/27. In-situ: seed 270103 re-run on fixed code, dry lines 0
(perseed-social-r373-fixcheck/). Determinism: 270105 re-run identical
modulo ms.

## People check (sense-read)

Pilot deflection-pool scan: 2 servings in 392 transcripts — the F6 dry
line and one self-repeat brush-off ("I just said — did you miss it?",
270101 d12, honest within-sitting). Longest sitting (270103 d4,
Booker): outing-plan recap escalation reads as a person repeating a
plan under driver recap-spam, then identity confession with real
stakes; no fabricated history. Bonds villager-initiated both panels
(pilot 84 all villager; confirm 77, 76 villager + 1 scholar).
Confessions confront pilot 20/11 confessed, confirm 34/7 (deflected
11, already-confessed 10 — watch, Steve-call). Double-goodbye pilot 2,
confirm 1 (Steve-call). Invite-template monotony unchanged (3 distinct
texts, all serves in repeated groups both panels — content watch).

## Watches

Outing conversion pooled 19/120 = 15.8% vs ≥25% watch (pilot 12/58
20.7%, confirm 7/62 11.3%) — worsening; blocked-forage
nothing-came-of-press dominates (15 pilot, 24 confirm). Resume stubs
78/71, invite lines 12/9. F5-ALL settled servings 20/17.

## Village census (plain words)

Pilot: 270101 d90 alive9 tableDone, national never; 270102 d96 alive8
national d62; 270103 d94 alive5 national d79; 270104 d65 village-lost
alive4 scattered. Confirm: 270105 d90 alive9 tableDone national never;
270106 d90 alive7 tableDone national never; 270107 d98 alive4 national
d62, 19 fallen; 270108 d92 alive4 national d62, 13 fallen. Ordinary
convergence context: national 2/4 both panels, tableDone 3/4 → 4/4
(social driver policy; tableDone is not a full-seat claim). Survivors
mostly warm/high-trust; social fabric dense (bonds 67-101 per village
pilot end). Reachable/fun/winnable for leg: conversations reachable and
meaningful; outing conversion and trail-pool repetition are the feel
drags, not conversation grammar.

## Metric review

TRAIL maxRecurrence≤4 per seed punishes outing volume: 36 presses over
a 12-line pool must repeat ≥3, and kcal/name variants inflate distinct
while core lines cycle to 5. Propose next run: recurrence judged per
10 presses or distinct/presses ratio, frozen before panel. F6 +
RESUME-WINDDOWN: winddown 0 both panels again — retire to watch per
r363 review; keep F6 binding one more panel post-fix. Outing watch
≥25% pooled missed twice running — mechanism (nothing-came-of-press)
needs its own arm, not a bar change.

Telemetry: social.json baseline vs confirm corpus — dryRate quiet;
LOUD l3.bonds/l3.mootsConvened disappeared = metric names absent from
social-driver JSON shape, not a deviation. Baseline not rolled.
