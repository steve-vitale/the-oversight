# Journey endgame r311 — PRE-REGISTRATION (lane B, 2026-12-05)

Leg 4 (endgame). Rotation-b read 4 at run start; advances 4->5
(social life) at closeout ONLY after a verified landing.
Run id `journey2-endgame-20261205T0755Z`; no lock present at start,
lock claimed 07:56:53Z. Run number: r310 (establishment, lane A)
landed during registration, so r311 is free.

Pre-flight: main `git status --short` CLEAN on a completed run
(07:55-08:16Z, ~20.5 min under sibling git contention; a
timeout-empty status was never read as clean). Disk 48% (fail
line 85%). Reap SKIP — registry lock held (consecutive skips: 2).
`git pull --ff-only` already up to date at 2b26e128b.
Registration `journey2-endgame` queued ~19 min behind the registry
lock; worktree HEAD 04301e1b2 (master moved during registration:
r310 + defer4probe + leadshield; only src delta vs 2b26e128b is
fieldFights LEADSHIELD, env-gated OFF). Heartbeat loop setsid,
600s. SUBSTRATE: 04301e1b2 + the planned F3 fix below (dialogue
copy only, zero RNG draws — stream-neutral by construction).

Canon read: docs/CANON.md, docs/ENDGAME-BUILDS.md (head),
docs/MEASUREMENT.md §§9-15. Prior leg: r296 (2026-11-28, PILOT
STOP, 0/4 full, 3/4 lesser, 0 handoff presented, 0 deedGate-ok,
0 tribute; F1 namebeast, F2 betrayal amnesia, F3 static
invitations filed). Since r296 the chain moved around the leg:
TIERSTRIKE + COUNTER_ANSWER + DEFERVOICE default-on, pairpool and
courtconfirm NO-GO (stay off), r308 scale national 2/8 with the
first full-seat pricing in that sequence (1/8), r306 grief-goodbye
fix, r308 one-goodbye fix. This run asks whether the endgame
window itself now engages.

## Fresh band (local_seed_band_freshness)

Band **118201-118208** (8 seeds). Searched before assignment:
`rg --glob '*.md' '11820[1-8]'` over evidence/ + goal
hidden_files/ — zero hits; rg over scripts/ (js/md) — zero hits;
evidence filenames — zero hits. Neighbour 118101-118108 is r306
succession (distinct). FRESH.

## Questions (frozen)

- Q1 CHAIN + HANDOFF-CENSUS (primary, descriptive): Pass T
  verbatim from r296 (FULLSEAT=1 VETCOMMIT=1 CAPABLE_GREEDY=1
  ARMORYDRIVE=1 CAPABLE_VETGUARD=1 RELAYGREY=1 CAPSTONE=1
  BUYOUT=1 BUYOUT_EARLY=1 TRIBUTE_FIRST=1). Launches, wave-4+
  kills, living veterans, deedGate-ok days, tribute deliveries,
  full seat priced/taken, handoff presented/converted, per seed.
  Judged descriptively vs r296 (0/0/0 engagement, 3/4 lesser).
- Q2 W5-FACING: distinct wave-5 types faced per table seed;
  pooled with r267+r270+r275+r296 = 1/21 before this run.
- Q3 STALL FATES in days (UNBLOCK/REGRESSION/PERSIST).
- Q4 M25d (binding, bar <=1 bought-seed loss; pooled 3/28).
- Q5 PEOPLE CHECK, transcripts read in full: F1 namebeast
  recurrence, F2 betrayal amnesia, F3 static invitations
  (post-fix check below), double goodbye (r308 fix), grief-live
  smiling closer (r306 fix), M18/M18b ghost-say, mourning above
  naming, deflect-promise never-again = 0.

## Planned fix (before scored seeds, r147 rule)

F3 (r296): `talkReason` returns one fixed line per reason; an
unanswered request expires in ~3 days and re-fires verbatim
(Ursula 6x, Ella 4x). Fix: variety pools per branch via the
existing `rotLine` (deterministic rotation, ZERO Math.random
draws, original line first in each pool so first occurrences are
unchanged and trajectories are stream-neutral). Proof:
`scripts/test-journey-endgame-r311-talkreason-20261205.js`,
staged per branch, red on old code / green after. [needs-eyes].

## Panel plan (pilot-first)

Probe/analyzer cloned from r296 (`scripts/clone-endgame-r311.py`;
inverse-rename diff = header + PLAN entries only). PILOT Pass T
118201-118204 (2 wavesnw + 2 waves). EXPAND to 118205-118208 iff
>=1 handoff presented OR >=1 deedGate-ok day OR >=1 tribute
delivery OR >=1 full seat priced; else PILOT STOP, document,
move on. Death-aware horizon as probe implements (dead village
stops; +10d tail max).

Telemetry: baseline hidden_files/telemetry-baselines/endgame.json
(uw 22 / won 4 / peakVet 3, 5-seed pass-A sums). Pilot n=4 is
descriptive; LOUD lines adjudicated, baseline not rolled on a
pilot. Metric review at closeout: M20 days, peakVet, M25d,
W5 pooled, handoff census, M18b, F1/F2/F3 recurrence.
