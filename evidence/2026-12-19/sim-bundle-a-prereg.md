# sim-bundle-a — PREREG (frozen before sims)

Run fleshout-20261219T0442Z, Loop A, axis scale-onramp, arm
sim-bundle-a. Base HEAD 66b77a526. CENSUS, measurement only,
ZERO src/js change expected; any fix idea is a documented next
blank, no flip. Question (0315Z blank 2): sim-fullprice-a found
capstone-undelivered 411/411 window seed-days, with
trade_charter:no-sealed-charter 411/411 and
feast_embassy:no-bundle-feast 411/411 (military_tribute
veterans-short 382 is the vetpair arm's, not duplicated here).
WHY are the feast + charter bundles never delivered — supply,
policy verb, gate, timing, or voicing?

Canon read: docs/CANON.md manifest; docs/TABLE.md (feast is an
optional bundle deed on the ladder, not a seat gate, TABLE.md:77);
docs/MEASUREMENT.md §§9-15; sim-fullprice-a prereg + evidence
fully. Grep of docs/ for bundle/capstone/feast_embassy/
trade_charter: no canon doc covers the bundle sheet, the sealed
charter, or capstone delivery as a design — docs/TABLE.md and
docs/SCALE.md touch them only in passing. The requirements live
in code (below). No canon invented.

## Code terms observed (read-only, enumerated from source)

FEAST EMBASSY. Ready iff feast-log bundle flag exists AND ladder
stage >= 3 (src/js/ladder.js:501-512 ladderCapstoneReady;
_ladderFeastBundleDone ladder.js:257 scans state.feastLog for
bundle===true). Bundle flag is written only by (a) hostFeast
(src/js/game.js:33113; sheet computed game.js:33365 from the
items pantryDraw actually SERVED; complete sheet stamps
entry.bundle/bundleStage/bundleContributions) or (b)
feastBundleBuyOut (game.js:32974: 8,000 kcal pantryDraw at
Haven, not exiled/over, once per stage; stamps bundle:true,
buyout:true). Sheet (game.js:32895 feastBundleDefs, 32936
feastBundleCheck): 12 contributions, any 6 distinct complete;
one served item fills at most one slot, first match wins in def
order (crafted_centrepiece=pemmican, monster_meat, hunted_meat
raw/cleaned/carcass animal, cooked_meat, preserved_food,
garden_harvest, medicine_brewed=medicinal plant cooked,
explorers_rare=idDifficulty>=4 plant, foraged_feast=any plant/
nut) + 3 state facts (guest_of_honor=star guest showed,
kept_recipe=codex recipe level>=1, keepsake_channel=feastSurge
armed). Served items are NOT chosen for the sheet: pantryDraw
(game.js:31368) is fresh-first (spoilDay asc, kcalEach asc,
slabs>2000 last), cost max(1500, 400*(invited+1)) kcal.
Delivery itself (table.js ladderDeliverCapstone feast_embassy
branch) is free once ready. Policy: competent eveningFeast
(scripts/policies/competent.js:445, dusk, armed/14d cadence,
pantry>=cost*1.5) + surplusFeast (competent.js:601, opt-in
COMPETENT_SURPLUS_FEAST=1, shipped OFF) call hostFeast;
feastBundleBuyOut has NO policy caller (grep: only app.js:17083
Haven button). Player voicing: Haven ladder bar shows buy-out
button while stage bundle open + "the feast bundle is open"
(app.js:17668-17679), capstone Deliver buttons only when ready
(app.js:17685-17691), refusal sentences on click (app.js:17088);
feastPlan bundle preview exists in engine (game.js:33070) —
whether any UI renders the sheet/count is checked in sense test.
Capstone voice (table.js tableCapVoiceBeat) names only READY
roads; a never-ready feast/charter road is never voiced there.

TRADE CHARTER. Ready iff >=1 active trade link with
chartered===true AND scale national|global (ladder.js:514-520;
_ladderCharteredTradeLinks ladder.js:267). chartered=true is
set ONLY in hierarchy.js answerNationalChoice trade branch
(~3378-3430: sign/bargain seal every _peerLinks('trade') link,
tariff 1000/1500) — and only if >=3 trade bonds still hold at
answer time, else "the charter is never sealed" and pending
clears. The trade court stages only via _tradePolity
(hierarchy.js:2574 area: >=3 seasoned trade peer links;
seasoned = age>=30d AND trust>=40, _linkSeasoned
hierarchy.js:243) AND only if no higher-priority polity
qualifies first: _havenPolity order lead > belong > covenant >
trade (hierarchy.js _havenPolity). Once nationalLive via any
shape, stageNationalBeat never re-stages (guard
state.nationalLive/pendingNational), so a village that goes
national lead/belong/covenant can NEVER seal a charter after.
Policy: answerPendingCourt (competent.js:807) answers trade
with 'sign' (COURT_ANSWERS competent.js:796) — the answer verb
exists; CHARTERCOURT pursuit is opt-in =1, shipped OFF
(competent.js:975). Delivery free once ready.

## Design

Fresh organic band 284101-284108. Freshness: whole-token grep
\b28410[1-8]\b over evidence preregs + scripts/*.js = 0 hits;
over evidence/**/*.md = 0 hits; convergence-tracker.md = 0
hits; over tracked *.json: 0 hits printed before 100s timeout
(partial — recorded honestly, md/js/tracker complete). Vetpair
arm band not in claim file (TBD); coordinator suggestion
283101-108 for vetpair, this arm takes 284101-108, no overlap
by construction.
Policy/env: fullprice driver cloned verbatim (r244-r251
control, ARM=B, MUSTER_HOLD=sitting, muster+march ON,
STAGE_CAPSTONE off, capstone delivery verb as fullprice) +
daily bundle census snapshot + verb-attempt wraps (hostFeast,
feastBundleBuyOut, ladderDeliverCapstone, answerNationalChoice,
proposeTrade/proposeCovenant if present — pure logging,
forward exactly). Shipped defaults: flipped stacks unset=ON,
still-opt-ins unset=off (fullprice pin list verbatim, incl.
CHARTERCOURT/COMPETENT_SURPLUS_FEAST untouched-unset=off;
envState recorded). env -i run. Horizon DAYCAP=140
death-aware (fullprice precedent: lesser priced d29-46, sat
d90-98, national d58-85 — 140 contains the bundle window with
tail; never fixed 200). Pilot 284101-284103 first (driver
clean, census rows present, teleOnly 0, booksClose), then
284104-284108. Neutrality: BUNDLE_CENSUS=0 skips the new
snapshot+wraps; one pilot seed re-run census-off, headline
(day/won/pop/deaths/rank/seat/delivered) must equal census-on.

Daily per village (bundle corpus JSON): day, rank, seat,
tableDone/won/over/exiled, popAlive, ladder stage/peak,
capstone ready objects verbatim (feast/charter/tribute),
delivered+day; FEAST: pantryKcal, pantry item count, sheet
potential strict (feastBundleCheck over ALL pantry items,
star=invitable guest exists, surge=armed) + potential upper
(star=surge=true), draw-preview sheet (pantryDraw on a copy at
feast cost for roster heads, star/surge strict), feastLog
entries (day/quality/bundle/bundleStage/buyout/contributions),
feastDay, armed surge, recipe-known flag; CHARTER: links by
kind (active/seasoned/chartered counts for trade/covenant/
lead-sub/belong), trade link rows (other/trust/age/seasoned/
chartered/status), polity qualifiers (lead/belong/covenant/
trade each null-or-size), pendingNational shape+day,
nationalLive+day, scaleRefused. Verb attempts logged with
day/arg/result-ok/reason.

## Frozen taxonomy + bars

Per seed per bundle, mutually exclusive, priority order:

FEAST: delivered-feast_embassy >
assembled-ready-undelivered (bundle flag ever AND stage>=3 on
any day at/after first bundle day, feast not delivered) >
assembled-stage-short (bundle flag ever, stage never >=3
at/after) > supply-exists-never-assembled (potential-strict
count>=6 on >=1 day, no bundle flag) >
supply-never-exists (potential-strict <6 every day).
Tags: feasts-held:N, max-served-sheet (from feastLog
contributions where present; else draw-preview max),
buyout-affordable-days (pantry>=8000), buyout-attempts:N,
hostFeast-attempts/refusals, draw-preview-complete-days,
first-potential-day, first-bundle-day, delivered-other:<kind>.

CHARTER: delivered-trade_charter >
sealed-ready-undelivered (chartered>=1 ever AND scale
national|global on any day at/after first sealed day) >
sealed-scale-short (chartered>=1 ever, scale never) >
trade-polity-qualified-never-sealed (_tradePolity non-null
>=1 day, chartered never) >
trade-links-active3-never-seasoned3 (max active trade>=3,
max seasoned<3) > trade-links-sparse (max active trade 1-2) >
trade-links-never-formed (max active trade 0).
Tags: national-shape staged/answered, other-polity-qualified
days by shape, max trade trust/age, proposeTrade attempts,
court answers, first-trade-link/seasoned3/polity/sealed days,
delivered-other:<kind>.

Timing per seed: first potential/qualified day vs lesser-priced
day vs sat/end day (window truncation check).
PRIMARY GO: 8/8 seeds classified for BOTH bundles, 0
unclassified (missing rows/fields = unclassified), dominant
class named per bundle with seed counts. NO-GO: any
unclassified; instrument gap named.
Guardrails: wall reported (national-ever/final, lesser+full
priced/sat, wins, wave5 fights/faced, median survival day,
people living, lost=deaths, exiled); identity/sanity
(teleOnly, booksClose, census rows = days, envState all
unset, neutrality headline equality); sense test on feast/
charter/table voices in captures/transcripts (is the bundle
requirement ever voiced before ready? sheet count shown?
robotic/repeated lines quoted).
Panel §15: census has no treatment; identity panel
(before=after=census leg, medbehind-b/fullprice precedent).
Panel is instrument, not judge; never fake a compare.
Telemetry: attempt verbatim vs scale-wall baseline on per-seed
trust JSONs; recorder refusal quoted, baseline NOT rolled.
Proof: scripts/test-sim-bundle-a.js — classifier on staged
fixtures for every class above + unclassified detection.
Metric-review section mandatory in evidence.
