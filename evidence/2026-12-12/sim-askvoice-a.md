# Faced-aware ask wording + voiced residual companion block — EVIDENCE (arm sim-askvoice-a)

Run fleshout-20261212T1015Z Loop A, axis scale-onramp.
Base ea1eb8566, prereg 5e4a2ce10 frozen before corpus,
lever+instruments 7f2e353a9 [needs-eyes]. Fresh band
225101-225116 verified (word-boundary grep evidence md /
docs / scripts no hits, perseed filenames none, live
claims Loop B 226/227 + sibling 223). Paired ASKVOICE
0 vs 1 on companionsupply armed substrate (W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 SIGNLAUNCH=0 HOLDERSUCC=0
RANGERSTAMP=0 FIRSTCONTACT=1 HOLDERBYPASS=1 DEEDPARTY=1,
INITSTAMP default), 120d death-aware, competent.
Pilot 8 both legs GO shape, extended pooled 16 both legs
(32/32, errors 0). Proof scripts/test-sim-askvoice-a.js
15/15 pre+post corpus; existing deedparty proof 8/8,
companionsupply proof 15/15. Summaries askvoice-
{pilot,pooled}-summary.json; perseed-askvoice-a/ (32
files). §15 panel attached (askvoice-panel-{before,
after}.json.gz, compare md/json — see Panel). Telemetry
vs scale-wall baseline attempted — REFUSED recorder-
corpus exit 2 (known); baseline NOT rolled. Heartbeat
registry lock jam (>120s, known) until runtime restart
mid-panel; heartbeat OK after, panel rebuilt; index
clobber after safe-commits, repaired per AGENTS.md.
win-plan.js only game-code file; conversation.js /
competent.js untouched.

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0, classifier residual 0 both legs
(216 classified seed-days each, buckets identical),
equal n. (a) TRUTHFULNESS pass: armed ask lines 10,
claimed class == ledger faced5 at say time 10/10
(ok 10, bad 0, unparsed 0); contact floor met (10 >= 6).
Control defect baseline: ok 1, bad 4 ("a second Producer
faced" at faced 0), unparsed/neutral 5 — the exact
companionsupply sense blank, now measured at 4/10 lines.
Ask by class armed: faced0 9, faced1 1, faced>=2 0
(corpus; faced>=2 pool proof-covered only — w5seekTick
stands holder down at deed-met, so dawn ask normally
never fires there). (b) BLOCK VOICE pass: block lines
captured 6 == deedpartyBlockVoices 6 == residual
block-days 6 == raw residual events 6; control block
lines/voices 0 (residual counted 6, silent); spurious 0,
no duplicate seed-day. All 6 residual days were in pilot
seeds (225102 x3, 225103 x2, 225105 x1); extension added
none. (c) IDENTITY pass: per-seed legs identical on all
20 identity fields (won/national/sat/full/deed/faced/
wave5/lost/gameDays/deaths person+total+starvation/
sweeps/blocks/noCompanion/launches/widened/fallbacks/
voices/residual/initStamps), zero diffs — voice does
not perturb RNG/state. (d) VARIETY pass: distinct
normalized templates 4, max share 0.40 (bar >=3, <=0.67).
(e) GUARDRAILS flat: every wall number equal both legs.
VOICE counts pass: ask lines 10 = deedpartyVoices 10
both legs; sweep voices 6 = sweeps 6; stamp lines 9 =
initStamps 9. Pilot read (8): GO already (truth 7/7,
block 6=6, identity exact, ask 7 all faced0, control
bad 3). GO earns default-ON decision by coordinator;
no default flipped in this arm (ASKVOICE stays opt-in,
layered under DEEDPARTY+W5SEEK which are themselves
opt-in — players do not get this by default).

## Wall numbers (pooled 16, judged n; control = armed)

national 13/16, sat/table 16/16, full-ever 1/16 (daily-
census read), wins 16/16, wave5-unlocked 10/16, faced
capped-2 12, faced pooled 21, deed-met at sit 6/16,
deed-met ever 6/16, median gameDays 92, lost 0,
starvation 0, total deaths 1321 (person 88, non-person
1233), sweeps 6, firstContact blocks 3, noCompanion 3,
deedparty launches 10 (widened 10, fallbacks 1), ask
voices 10, residual companion blocks 6, initStamps 9.
Organic read, plain: voice-only change on an opt-in
substrate — no convergence claim. Ordinary villages on
this band sit lesser mostly; full seat gated first by
wave-5 unlock (6/16 never), then deed contact (6/10
unlocked deed-met at sit). Same choke order as
companionsupply; this arm removes only the untruthful/
silent voice at that choke.

## Sense-test (lines read, not just counted)

Faced 0 (9 lines, all truthful who/walks/count):
- 225103 d55: Boris asks Emma straight out: "The ledger
  wants two different Producers faced and we've faced
  none yet. I won't meet the first one alone. Walk with
  me?" Emma picks up their weapon. "Then we walk."
- 225102 d85: Caleb finds Vasyl at Haven. "Not one
  Producer faced yet, and the full seat wants two
  different kinds. Come and be seen by the first one
  with me — we don't have to kill it." Vasyl agrees:
  "Together, then."
- 225105 d69: "I need somebody beside me when a Producer
  looks at us," Raul says to Mara. "We've faced none yet
  — meeting the first Producer counts, even if we run."
Faced 1 (1 line):
- 225114 d60: Dawit asks Elena straight out: "One
  Producer faced, one to go — the ledger wants a second
  Producer faced, and I won't meet it alone. Walk with
  me?" Elena picks up their weapon. "Then we walk."
Faced >=2: no corpus line (standdown, above); proof
fixture: "The deed is met — two different Producers
faced," Colleen says to Frank. "I'm walking out anyway,
and I'd rather have somebody beside me when one looks
at us." — claims nothing the ledger still wants.
Block lines (6, all three templates fired):
- 225102 d61: Cormac asks around Haven: "Who walks out
  with me today?" Nobody asked can walk. "Then I wait,"
  Cormac says. "I won't go alone."
- 225103 d59: "I need somebody beside me out there,"
  Boris says at Haven, asking around. No one asked can
  go today, so Boris stays, weapon in hand, watching
  the edge of Haven.
- 225102 d90: Caleb asks at Haven for a companion for
  the walk out, and everybody asked has to stay today.
  "Tomorrow, then," Caleb says. "I'll ask again."
Sense verdict: villagers read as people here — Boris
asks Emma d55, then is blocked d58/d59 and says so out
loud both days instead of silently not walking; Caleb
asks Vasyl d85, blocked d89/d90 voiced both days.
Persistence voiced, not robotic repeat: three distinct
block shapes across 6 lines, no line claims a companion
who did not walk, no count word lies. One nit: block template 2 "watching the edge of
Haven" is narrator color, not a claimed action — honest
enough, flagged for eyes.

## Panel (§15)

review_required screen (16 paired competent cases,
ASKVOICE declared intervention flag; first panel build
killed by runtime restart at 13/17 jobs, /tmp cache lost,
rebuilt both legs): every observed metric delta exactly
0 — table win/entry/sitting 1 = 1, national 0.8125 =
0.8125, village deaths 82.5625 = 82.5625/run (cross-
checks analyzer 1321/16), player deaths 2.1875 = 2.1875,
community loss 0 = 0. review_required is the screen
label (luck percentiles insufficient/not_observed), no
regression_watch. Panel is the instrument, prereg bars
the judge (§15) — verdict above stands; panel confirms
identity modulo voice at village level.

## Village assessment

225102 is the arm working: Cormac blocked d61 voiced,
Caleb asks Vasyl truthfully at faced 0 d85, blocked
d89/d90 voiced both days, village sat lesser d90 —
a watcher now hears why nobody walked. 225114 shows
the faced-1 pool in the wild (Dawit/Elena d60, deed
later met). Who thrived/died: identical both legs by
construction (identity bar) — this arm changes what is
said, not who lives. Blanks filled: "second Producer"
at faced 0 (4/10 control lines untruthful -> 0/10);
silent residual companion block (6 days silent control
-> 6 voiced armed, exactly on residual days). Blank
documented: faced>=2 ask pool corpus-unreached
(standdown makes it defensive only); firstContact
companion blocks (3) and sweep-blocked days remain
voiced only by sweep/stamp lines, not a block line —
different residual, successor candidate if silence
there is judged the defect.

## Successor lever (smallest first, named not landed)

1. Default-ON decision for ASKVOICE (coordinator): GO
   on frozen bars pooled, identity exact — but it only
   matters if/when DEEDPARTY+W5SEEK stack defaults move
   (stackenable arm owns that); flipping ASKVOICE alone
   changes nothing for players today.
2. Voiced firstContact companion block (3 days here) —
   same sense shape, different function; only if
   coordinator judges that silence a defect too.
3. Wave-5 unlock remains first gate (6/16 never) —
   next axis pressure there, not more voice.

## Metric review (§14)

Bars held and bit: truthfulness audit via faced5-at-say-
time caught the control defect exactly (4 bad) and
armed zero; identity bar is the right judge for voice
(any outcome delta would be a defect, and none occurred
across 20 fields x 16 seeds). Weakness: faced-class
contact is lopsided (9/1/0) — asks cluster at faced 0
because holders ask before first contact; faced>=2
truthfulness rests on proof fixture, not corpus, and
the prereg contact floor (>=6 total) does not guarantee
per-class contact. Next voice prereg: per-class floors
or explicit proof-only disclosure per class (done here
in evidence, not in bars). Block contact (6) exceeded
companionsupply residual expectation (2/16) because
residual counter now counts dawn-ask residual directly
rather than bucket companion days (3) — sharper
instrument, note for successors cloning this analyzer.
Convergence: converged on ask/block voice truthfulness
for this substrate; NOT converged on full seat — choke
order wave-5 unlock > deed contact > companion.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — ASKVOICE GO pooled 16
  (sim-askvoice-a, band 225101-116): truth 10/10 armed
  vs control bad 4/10 at faced 0, block voice 6 = residual
  block-days 6 (control silent 6), identity exact 20
  fields x 16 seeds, variety 4 distinct max share 0.40,
  wall flat (national 13, sat 16, full 1, wins 16, wave5
  10, deed 6, median 92, deaths 1321 person 88). Opt-in
  stays; default decision only meaningful with stack.
- [open] 2026-12-12 — win-plan — faced>=2 ask pool
  corpus-unreached (w5seek standdown at deed-met);
  proof-covered only. Residual counter
  deedpartyResidualBlocks (both legs) counts dawn-ask
  residual directly: 6 vs bucket companion days 3 —
  successors should use the counter, not the bucket.
