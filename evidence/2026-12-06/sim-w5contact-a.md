# Wave-5 supply-vs-contact census — EVIDENCE (arm sim-w5contact-a)

Run: fleshout-20261206T0415Z (Loop A), axis scale-onramp.
Base HEAD 3b5ebdb8a; prereg 799ba66a8 frozen before corpus,
build ed3e48bc8. DIAGNOSTIC ONLY, scripts-only, zero src/js.
Fresh band 169101-169116 single leg x 120d death-aware
win-truncated, door substrate (DOORCHOICE=1 DOORPERSON=1,
DOORVOICE/DOORREACT default ON, WAITFULL/CAPFIRST OFF
asserted = sit-first), cloned fullseat driver +
scripts/w5contact-driver-20261206.js (daily w5 supply/
known/seek census, raw-state reads; spawn/cast/expedition/
deed/field/kill event wraps) / w5contact-analyze-20261206.js.
Pilot 169101-169108 extension rule MET (errors 0, sat 8/8,
residual 0) — confirm run, judged on full 16. Proof
scripts/test-sim-w5contact-a.js 18/18 pre-corpus (incl.
broken controls: unclassifiable/snapshot-less ->
residual-unclassified; planted supply/seek/contact classes
exact) and 18/18 post-corpus. Panel §15 not run per frozen
prereg (pure diag, no before/after). Telemetry: attempted
vs scale-wall baseline — REFUSED (recorder-corpus, exit 2,
known); baseline NOT rolled.

## Verdict vs prereg (metric binding §14)
- **GATE: PASS.** Corpus 16/16, instrument errors 0,
  sat 16/16 (bar >=8), lesser sitters 15 (bar >=6).
- **PRIMARY: PASS.** Classification completeness 15/15
  lesser sitters into named classes (100%, bar >=90%),
  residual-unclassified 0 (cap <=1), every sat seed has
  sit snapshot + offer day.
- **Answer: it is all three, in sequence — unlock timing
  first, no seek second, incidental contact third.**
  Seek-no-contact is empty: nobody seeks wave-5 at all.

## Class distribution (lesser denom 15, offer->sit window)
contact-insufficient 5, no-supply 5 (never-unlocked 4,
unlocked-no-spawn-or-cast 1), supply-no-seek 2,
other-named:w5-deed-met 3, seek-no-contact 0,
residual-unclassified 0. Plus 1 full-seat sitter
(169105, faced 2). Faced distinct w5 at sit: 0 on 7/15
lesser, 1 on 5/15, >=2 on 3/15 — the w5 slot blocks
12/15 lesser sitters on this band (fullseat: 11/13).

## Why, in mechanism terms
1. **The floor-wait is mostly pre-unlock.** Offer d32-92
   (median window 45d), but wave 5 unlocked only d59-90
   (12/16; never on 4) — typically 13-17 days before the
   sit, not at the offer. The 4 never-unlocked villages
   all sat pinned at standing exactly 199 (the defer cap
   below t5=200) with w4 faced 2-5: the veteran-pair pin,
   not a spawn failure. 169111 unlocked ON sit day d90
   (standing 199 -> 336 that dawn) — supply arrived the
   morning they sat. Once unlocked, supply machinery
   works: post-unlock spawns 29/55 w5 (53%, the 55% ratio),
   casts 22/46 w5, an alive w5 on 55% of post-unlock
   census days, pool = 6 species (cancellation, editor,
   rerun, spoiler, timeslot, network_note; titans
   finale/nielsen excluded by design). Supply is thin
   only because the unlocked runway is short: contact-
   insufficient villages had 4-8 alive-w5 census days in
   window; deed-met villages had 10-34 (unlock->sit
   27-41d vs 14-17d).
2. **Nobody seeks wave-5.** Across all 16 windows: 259
   expedition attempts, 165 launches, exactly 2
   w5-directed seeks — both on 169109, both incidental
   (generic launch whose target tile happened to hold an
   editor; plan target null). Plan-target-w5 holder-days:
   0/16 seeds. Win plans never carry needWave 5 (launch
   plan targets seen: null or wave-3 species); plan stages
   in window are hunt/party/standing/table aimed at older
   waves. Known/rumored at offer: faced/slain/lastSeen/
   know-holders all empty on 14/16 (2 seeds had 1 faced
   pre-offer). There is no hunt-what-you-heard channel
   for wave-5 because, pre-unlock, there is nothing heard,
   and post-unlock no system retargets anyone at it.
3. **Contact is incidental and rates ~1 distinct per
   fortnight.** First w5 deed fight lands 2-15d after
   unlock with no seek behind it (scholar wandering /
   generic expeditions / wanderers). Villages with
   ~2 weeks of runway face exactly 1 (5/5 contact-
   insufficient, all also no-seek-in-window); villages
   with 4+ weeks face 2-4 and clear the slot. Field
   outcomes vs w5 pooled: vFlee 7, vKill 1, vDie 1 —
   facing counts on flee, so the deed does not need
   kills, only meetings. Distance-to-full D at sit:
   contact-insufficient 2-5, no-supply 2-5, supply-no-
   seek 2, deed-met 1 (capstone/national still block
   them) — w5 is one of two remaining paperwork items,
   never the only one.

## Wall numbers (16 seeds, single leg)
National-ever 11/16, regional 16/16, lesser-ever 16/16,
full-ever 1/16, sat 16/16 (15 lesser + 1 full, sit
d90-108), wins 16/16 (feared 9, beloved 6, witness 1),
wave4 16/16, wave5-unlocked 12/16, median gameDays 90,
median window 45d, villages lost 0/16, vp deaths 87
pooled, starvation 4 pooled, all deaths 1,266. No
horizon truncations: every seed sat and won.

## Sense-test (says read across the corpus)
Villagers DO voice the unlock gate, loudly and by name —
48 fifth-draft voice lines, e.g. 169101 d61 Valeria:
"Muirne killed a fourth-draft beast and lived — one of
the two blooded fighters the fifth draft waits for. We
need a second, alive at the same time as Muirne." The
unlock beat fires on all 12 unlocking seeds ("Meet the
PRODUCERS."). But the full-seat deed itself — 2 distinct
wave-5 faced — is voiced NOWHERE during the window: the
"ledger still wants: only 1 of 2 different wave-5
monsters faced" line appears 16 times, 15 of them at the
sit audit itself, after the seat is taken. No villager
ever says they want, need, or are going after a second
Producer; hunt voice in window is generic (animals,
relief beats, wave-3 plan targets). The deed is
invisible to the village until the audit reads it back.
That matches the instrument: planTargetW5 = 0 everywhere
because no belief state anywhere holds "we need another
wave-5 face."

## Village assessment
Who thrived: everyone — 16/16 sat and won, 11/16
national, 1 full seat. Who died: no village; 87 villager
deaths pooled across winning runs. The blank documented
(not filled — diag): lesser sitters miss wave-5 not
because Producers are absent once released, nor because
seekers fail to find them, but because release comes
~2 weeks before the day-90 floor (or never, at the 199
pin), nobody is ever tasked with meeting them, and
incidental meetings rate one distinct face per runway.
The villages that clear the slot are simply the ones
whose unlock came early or whose sit came late.

## Named next lever (recommendation only, no build)
**Seek, not supply.** Supply machinery is honest once
unlocked (53% spawn share, 55% alive-days); adding spawn
share would not fix a 14-day runway with zero seekers.
Ranked: (1) a w5 seek drive for villages holding a
lesser offer / post-unlock — hunt-what-you-heard seeded
from the unlock beat itself (the village was TOLD the
Producers exist; a plan target/needWave-5 retarget on
unlock, or a deed-aware voice + drive during the
floor-wait, is the missing belief); (2) unlock timing —
the 199 pin holds 4/16 villages out entirely and delays
the rest; any veteran-pair relief moves the whole
distribution, but that is the standing gate, a bigger
call; (3) supply density last — only if a seek drive
lands and seek-no-contact appears. Capstone roads
(fullseat lever 2) remain co-binding: deed-met sitters
still sat lesser at D=1.

## Findings for coordinator
- [open] 2026-12-06 — table/w5contact — supply-vs-contact
  census (sim-w5contact-a): lesser 15 classified
  (contact-insufficient 5, no-supply 5 [never-unlocked
  at standing-199 pin 4, unlock-on-sit-day 1],
  supply-no-seek 2, w5-deed-met 3, seek-no-contact 0,
  residual 0); unlock d59-90 vs sit d90-108 (runway
  13-17d typical); 2 incidental seeks in 165 window
  launches, plan-target-w5 holder-days 0/16; post-unlock
  supply honest (spawn 53% w5, alive 55% census days);
  w5 deed voiced only at sit audit (15/16 ledger lines).
  Next lever: w5 seek drive post-unlock / lesser-offer,
  then 199-pin timing; supply density last.

## Metric review (§14)
Metrics held. Two honest caveats: (1) supply-available
counts a cast draw or one alive census day as supply —
generous; a stricter supply-days>=3 bar would move the
2 supply-no-seek seeds toward no-supply, so read the
split as "supply existed but was thin," with census-days
(4-8) as the real quantity. (2) Seek is defined by
launched expeditions only; scholar wandering that meets
a Producer is contact without seek by construction —
that is the finding, not a blind spot, but a future
seek-drive arm should also instrument scholar movement
intent. Contact-insufficient as a primary class partly
absorbs supply-no-seek (all 5 carry no-seek subflag);
the class distribution understates the seek gap — the
pooled seek count (2/165 launches, both incidental) is
the number to carry forward. Convergence: converging —
full-seat conversion now has a named mechanism chain
(199 pin -> late unlock -> no seek -> one incidental
face), not converged.
