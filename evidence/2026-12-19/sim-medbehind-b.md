# sim-medbehind-b — evidence (census-first; SUBSTRATE-MISSING)

Run fleshout-loop-b-20261219T0130Z, axis winnability-chain blank
(3): fragile family parked pending medicine-behind-tender.
Prereg committed before any sim: sim-medbehind-b-prereg.md
(e4114355c, with census driver). Canon: CANON.md, DISEASES.md
(2026-11-11 regional ruin medicines verified in code), healhands
prereg+evidence. Convergence state: parked.

## Substrate honesty

SHAPED substrate: sickconfirm-selected fragile seeds 253107,
253109, 253124, 253172, 253175, 253187, 253192, 253193;
FRAGILEFLOOR=3 + HEALHANDS=1 (healhands treatment substrate),
competent, 150d death-aware, MEDBEHIND absent (census/control
leg only — no treatment leg was run, per frozen rule below).
Shaped != organic; no convergence claim; no new seed band.
Labels exact 8/8, 0 instrument errors (analyzer validity []).

## Census (Phase 1, denominators)

Daily pure-read recorder, both-legs-identical design; pooled
over 8 seeds:

- Sick seed-days 213; sick person-days 293. By name: tick fever
  204, wound fever 64, bad belly 16, food poisoning (raw) 8,
  radiation sickness 1. (bad belly / food poisoning have no
  villagerDiseaseId mapping — no medicine match exists for them
  in code at all; tick fever->disease and wound fever are the
  medicine-addressable 268 person-days.)
- **Medicine present: ZERO.** Doses ever seen at daily snapshot
  in stash pharmacy, scholar pack, or village pantry: 0 on every
  seed, every day (ever-max {} all locations, all seeds).
  Proper-medicine match person-days: stash cure 0, stash ease 0,
  pack 0, pantry 0, any location 0. Doses on sick-days 0.
- Existing path: medicDutyCureAttempt called 155 times, cured
  77 — all 77 via healing ABILITY, 0 via medicine
  (medicDutyCures medicine=0 every seed). True medicine
  say-lines 0 (the only antibiotic/label mentions in corpus are
  alien-loot flavor: Contract Quill, BEANS can).
- Tenders present: duty holder on 104/213 sick seed-days;
  medic-eligible at Haven 105/213; healing-ability holder at
  Haven 105/213; occupation medic at Haven 57/213. Per seed:
  253175 and 253187 (the two lost villages) had duty/eligible/
  ability at Haven on 0 of 19 and 0 of 44 sick seed-days — no
  healer hands at all; the other six had ability cures 1-28.
- Sits-with tend lines captured 37 (voice exists; sense below).

Supply is not thin — on this substrate it is absent. Consistent
with the known blank: ruin medicines are rare ruin loot and
villagers almost never search ruins (~1 ruin search / 2000
forages, medic-cure notes); competent scholar also never brought
a dose home in 8x~90d. No dose ever reached stash, pack, or
pantry, so there was never anything behind the tender to give.

## Verdict vs frozen rule (§14 binding, no re-score)

Prereg SUBSTRATE-MISSING rule: pooled proper-medicine sick
person-days = 0 OR doses on sick-days = 0 -> SUBSTRATE-MISSING,
NO build, NO invented supply, stop. Both are 0.
**VERDICT: SUBSTRATE-MISSING** (analyzer class same). No lever
built, no treatment leg, no flip. Kill taxonomy §14a:
SUBSTRATE-MISSING — the arm blocks on a medicine-supply
substrate (ruin-search / acquisition / deposit), then re-runs;
it is not CONCEPT-DEAD. The administration gaps that WOULD
matter once supply exists are pinned by proof (below): ease
kinds never administered to villagers, scholar-pack medicine
invisible to tenders, non-duty tender administers nothing even
with stash cure medicine present. Those are real but currently
moot — fixing them today would administer zero doses.

## Wall numbers (shaped census leg, n=8; no treatment leg)

National 6, table sat 6 (full 1, lesser 5), wins 6, wave4
unlock 6, wave5 unlock 2, wave5 faced 1, faced-or-won-early 6,
median survival 90d, lost 2, people deaths 46, sickness deaths
8, subsistence deaths 9. (Healhands treatment leg on same
substrate, for drift reference only: national 6, sat 6 lesser,
wins 6, wave5 unlock 1, median 90, lost 2, people 42, sickness
8, subsistence 8 — sickness count identical; substrate drift
small but present, e.g. 253109 now sits full.)

## Proof (scripts/test-medbehind-b.js, 27/27)

Staged average encounter (sick villager + duty tender +
medicine at Haven, seed 11 paramedic without healing ability):
existing channel cures wound fever with stash antibiotics,
exactly 1 dose consumed, voiced "gives ... the antibiotics
from the pharmacy stores. The wound fever breaks within the
day." Controls: bandage-only (ease) not administered, dose
untouched, tend daysLeft 4->3; pack antibiotics invisible,
doses untouched; wrong medicine (antiparasitic) refused, dose
not burned; no duty holder -> no administration despite stash
antibiotics, tend still happens; no medicine -> tend only.
Cure-table canon pins incl. antimalarial/cold_remedy/ORS and
radiation no-pill. No MEDBEHIND string in src/js (nothing
built; off identity exact by construction). Analyzer selftest
6/6.

## Panel (§15, instrument not judge)

medbehind-b-panel.md/.json + before/after .json.gz attached.
Identity panel (before = after = census leg; no treatment leg
exists — disclosed in builder header). Decision:
review_required (exit 2), all observed deltas 0, many metrics
not_observed (pseudo-panel). Panel does not override verdict.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal verbatim,
baseline not rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." (exit 2)

## Sense-read (verbatim)

Tend voice captured in corpus (37 sits-with lines), e.g.
"Gloria sits with Lorenzo — cool cloth, bitter tea, watching
the breathing." / "Raj sits with Aisha — cool cloth, bitter
tea, watching the breathing." People sitting with the sick,
truthful (tend = daysLeft-1), no medical-skill claim. Medicine
voice: none in corpus because no medicine existed; proof-pinned
existing line above is plain and truthful. Capture flaw
disclosed: driver medLines regex matched 'ors' substring
("doors"/"orders") — analyzer filters to true medicine lines
(0); sits-with lines unaffected.

## Village assessment

Who thrived/died: 6/8 won (national, sat; 253109 full seat),
2/8 lost — 253175 (48d, regional wave3, sickness 4,
starvation 3, people 9) and 253187 (56d, regional wave3,
sickness 1, starvation 4, wound-that-wouldn't-close 3, people
8). Both lost villages had NO medic-eligible/ability holder at
Haven on any sick day and zero duty cures; every won village
had ability cures. Sickness deaths pooled 8: 253175 4, 253193
3 (won anyway, duty on only 11/41 sick days), 253187 1.
Missing capability, in order: (1) medicine supply — zero doses
anywhere, so the Steve-ruled medicine channel cannot fire;
(2) healer presence on the two fragile villages (healhands
folk sitting did not cure); (3) administration gaps (ease/
pack/non-duty) — real, proof-pinned, moot until supply exists.
Blank filled: none shipped. Blank documented: supply is the
binding constraint; a successor arm must build/measure supply
(ruin search by villagers, scholar acquisition+deposit, trade)
before any tender-administration lever can be judged.

## Metric review

Metrics held; no re-score. Notes for next prereg: (1) daily
snapshot could miss intra-day acquire-and-use — here excluded
by medicine cures 0 + zero true medicine lines + ever-max 0 in
three locations, but a supply arm should record acquisition
events directly; (2) bad belly / food poisoning sick records
(24 person-days) have no disease-id mapping, so no medicine
could ever match them — taxonomy blank worth its own look;
(3) administration floor (>=3 pooled, >=2 seeds) was frozen
before census and never tested — keep it for the re-run after
supply exists, do not lower it to fit zero supply.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-19 — medbehind — SUBSTRATE-MISSING: zero
  medicine doses in stash/pack/pantry across 8 shaped fragile
  seeds (293 sick person-days, 268 medicine-addressable);
  duty cures 77 ability / 0 medicine. Tender-administration
  lever blocked on supply; do not re-run until supply exists
  (sim-medbehind-b evidence).
- [open] 2026-12-19 — medic supply — successor arm: villager
  ruin-search / medicine acquisition+deposit supply mechanism
  (canon: ruin medicine rare; deposit-is-consent for stash).
  Administration gaps proof-pinned ready for after: ease kinds,
  pack location, non-duty tender.
- [open] 2026-12-19 — disease taxonomy — villager sick names
  'bad belly' and 'food poisoning (raw)' map to no disease id
  (villagerDiseaseId), so cure table can never match them;
  24/293 sick person-days in census.
- [open] 2026-12-19 — instruments — medLines regex 'ors'
  substring false positives (doors/orders); filter in analyzer
  or word-boundary in driver next clone.
