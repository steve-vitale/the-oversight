// @ontology
// system: field-fights
// description: Off-screen blow-by-blow fights for villager-vs-monster meetings. Real rounds, real stats, the monster's real attack data — never an outcome table. (Steve 2026-10-08: "It should be a fight. A hard one.")
// provides:
//   - fieldFight(vid, mdef, m, opts)
// rules:
//   - rounds: initiative by speed each round; the monster acts with its real attack data (name, damage range, pattern, pack, thrash); the villager strikes with the tactical formula roll([4+wb, 8+wb]), wb = round(wbonus/2). Villager initiative uses villagerSpeed (age, wounds, temperament — 2..4), not a flat 3. (code: fieldFight, 2026-10-13)
//   - volley: a ranged weapon + real ammo opens the fight at range before round 1 — shots = min(ammo, clamp(1+floor(range/monster speed),1,4)), each shot costs 1 ammo, hit chance 0.85-0.06xrange (+tracking), damage lroll([4+wbR,8+wbR]) on the lead; the volley can drive the pack off (mBreak) or drop the lead (vKill). Supersedes the 2026-10-09 "range is meaningless" rule. (code: fieldFight, blitz-combatstats 2026-10-13)
//   - field wounds carry (code: fieldFight): a Haven ally enters at their real village.health and a surviving ally's wounds settle through the fight's sealed record, so wounds carry into the next fight, including turn-based fights (tackle-wound2 2026-10-27; Muse call under standing intent, NOT a Steve ruling).
//   - morale: flee is driven by wounds + bravery + temperament, never a flat roll. (code: fieldFight)
//   - arena: opts.noFlee seals a contest arena — no mid-fight flight; hopeless/low-HP no longer auto-flee, the fight runs to vKill/vDie/mFlee, and the round cap becomes a judges' call for the less-bloodied. Wild fights keep the believable flight. (code: fieldFight, Gap 4 2026-10-10)
//   - pack: the lead IS the world-monster entity (members[0]) — wound it and the pack breaks, kill it and the pack dies/scatters with it; members never promote. (code: fieldFight)
//   - hard: an average villager vs a real monster usually gets hurt, driven off, or killed. (code: fieldFight)
//   - record: every fight returns rounds, wounds both ways, and outcome — feeds deeds, gossip, scars. (code: fieldFight)
//   - cheap: round cap 15, no grid, no UI. (code: fieldFight)
//   - alreadyDead: a world-monster entity with hp<=0 is a corpse, not a fight — early exit, no rewards. (code: fieldFight)
//   - plan_reseed_sighting: every live contact (evade, or a fight of any outcome but alreadyDead) stamps the type's sighting day for the re-seed's liveness rule (code: fieldFight, winPlanNoteSighting, sim-reseed-b finding #2626). Flag-gated; a no-op with PLANRESEED unset.
//   - awareness: the pre-fight evade check ("saw it, gave it room") decides contact, not outcome. (code: fieldFight)
//   - determinism: opts.rng supplies every random draw (the contest engine's seeded resolution stream) — without it, Math.random/combat.roll exactly as before; the live path is untouched. (code: fieldFight, break-it 2026-10-08)
//   - gear: the villager re-equips at fight entry (villagerGearUp, acquire=false — deterministic, no mid-fight crafting) and strikes with the tactical formula; equipped armor absorbs via diminishing returns (r = P/(P+20); absorb = min(hit-1, round(hit*r)) — at least 1 always lands) — mirroring the tactical engine, never full immunity. (code: fieldFight, 2026-10-09)
//   - ally gear parity (code: fieldFight, WINFIELD-DMG 2026-11-03): the ally re-equips at join and strikes with their own weapon on the same tactical formula, and their own armor absorbs hits on them on the same curve — the old flat [3,6] ally strike and unarmored ally body made every party solo in practice.
//   - party morale (code: fieldFight, WINFIELD-DMG 2026-11-03): with a live ally standing, hopeless/winning compare party HP pool vs total incoming, not the leader alone. Solo fights are unchanged.
//   - aid_allies_from_start: allied aid parties already at the door (opts.allyFromStart) join from round 1 as real combatants — they came to fight, not to watch; foreign allies carry their own names via opts.foreignAllies. (code: fieldFight, comms 2026-10-10)
//   - smoke_draws_company: the signal fire's attention arrives as real pack members (opts.packBonus) — blow by blow, never a modifier. (code: fieldFight, comms 2026-10-10)
//   - foreign_ally_fall: a fallen foreign ally lands on the inter-village link via aidAllyDown (trust, gossip, debt forgiven in blood) — not on a villager record. (code: fieldFight, comms 2026-10-10)
//   - field_medicine: once per fight, when hurt (<60% of max), the villager binds the wound instead of striking — +20 HP, the strike is spent, narrated. The player's "Heal 20 HP, once per day part", honestly translated off-screen (a field fight is the unit of a day's violence). (code: fieldFight, structural-combat 2026-10-10)
//   - (field_causes) whether a villager sees the monster first is their attention against its stealth (the modelled evade score, built up as wariness meeting by meeting: it fills by that edge each meeting and they read the monster first when it fills, a new villager starting half-wary), and where its blows fall between them and their allies is its attention share spent blow by blow (a hunter goes for the ally with least left, anything else the strongest standing); no coin (dice census 2026-12-17) (code: fieldFight)
// consumes:
//   - Scattering.combat.roll
//   - village health, agency xp, equipment, monsters data
/* FIELD FIGHTS — src/js/fieldFights.js
 *
 * Steve (2026-10-08): "Why are you treating monster encounters like rng?
 * It should be a fight. A hard one." Villager-vs-monster meetings are not
 * outcome tables — not flat, not stat-weighted. They are blow-by-blow
 * fights with real stats and the monster's real behaviors, resolved
 * off-screen in ticks.
 *
 * What "real" means here:
 * - The monster acts with its REAL attack data from monsters.json: name,
 *   damage range, pattern, speed, pack, wave. The Highbeam Deer's antler
 *   thrash (roll([10,16]), every turn, in addition to the beam) is ported
 *   verbatim from tbAntlerThrash — closing in has a price here too.
 * - The villager strikes with the TACTICAL formula, verbatim:
 *   roll([4+wb, 8+wb]), wb = round(wbonus/2) ("helpers, not heroes").
 * - Initiative is speed vs speed every round (monster mdef.speed vs the
 *   villager's villagerSpeed — age, wounds, temperament — 2..4, not the old
 *   flat 3).
 * - Fleeing is morale, not dice: wounds taken vs bravery XP and
 *   temperament. Monsters break too — wound the lead and the pack's
 *   coordination breaks (their documented weakness).
 *
 * Deliberate scope boundaries (documented, not oversights):
 * - No grid/telegraphs: off-screen fights have no squares to dodge on.
 *   Pattern type flavors the record text, not the math.
 * (2026-10-09: the old "no armor modeling" boundary is gone — villagers
 * wear armor now, and the fight respects it with the tactical engine's
 * own flat reduction.)
 * - Pack members beyond the lead are ephemeral: the world-monster entity
 *   persists the lead's wounds; the pack scatters or dies with it.
 *
 * Every fight returns a record: rounds, wounds both ways, outcome, and a
 * short log. Callers feed it to deeds, gossip, scars, corpses. No silent
 * outcomes.
 *
 * Self-attaching module. Load after villager-agency.js (uses agency xp).
 * Chain-safe: all Game methods are called via this.* at fight time.
 */
(function (_g) {
  'use strict';
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var roll = function (range) {
    try {
      if (_g.Scattering && _g.Scattering.combat && _g.Scattering.combat.roll)
        return _g.Scattering.combat.roll(range);
    } catch (e) {}
    return range[0] + Math.floor(R() * (range[1] - range[0] + 1));
  };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  var MAX_ROUNDS = 15;

  var methods = {
    // trickSummary(rec): compact trick-execution summary for the kill log.
    // Prefers rec.trickLog (every executed trick, in order); falls back to
    // the legacy per-type flags. Used by recordWaveKill call sites that hold
    // the fight rec — links a kill to the counterplay that produced it
    // (KILL ATTRIBUTION 2026-10-13).
    trickSummary: function (rec) {
      try {
        if (!rec) return null;
        if (rec.trickLog && rec.trickLog.length) return rec.trickLog.join(',');
        var t = [];
        if (rec.trickShouts) t.push('shoutx' + rec.trickShouts);
        if (rec.trickStill) t.push('still');
        if (rec.trickDance) t.push('dance');
        return t.length ? t.join(',') : null;
      } catch (e) { return null; }
    },
    // trickSummaryFor(f, mid): COUNTERWIRE (2026-10-16) — the TB-path
    // per-monster trick summary. checkMonsterCounter logs performances
    // per species (f.trickLogByMid); a trick performed on one species in a
    // multi-species fight must not attribute to another's kill.
    trickSummaryFor: function (f, mid) {
      try {
        if (!f || !mid) return null;
        var per = (f.trickLogByMid || {})[mid];
        return (per && per.length) ? per.join(',') : null;
      } catch (e) { return null; }
    },
    // villagerTrickAction(vid, mdef, fctx) -> {type, why} or null
    // COUNTER EXECUTION (2026-10-13): the village knows this beast's trick —
    // perform it. Same beats the player gets, same costs, same caps (parity,
    // Steve 2026-10-13 — no NPC advantage). fctx: {round, vHp, vHpMax, lead,
    // rec, vp, members}. Returns null when the kind needs a grid/telegraph/
    // segments the abstract model lacks — those are documented as
    // un-actuatable, never faked.
    // ACTUABLE: shout (belltoad, hummice), offer_food (lockpick_raccoon),
    // spool feed-waits, chorus dance, buffering stand-still; COUNTERWIRE
    // (2026-10-16): redactor quiet-starve, gavel confess, focus_group bore-out,
    // terms_of_service examine/loophole, callback farewell, ad_break look-away,
    // strike meet-demand, suburb leave, eulogy contradict, algorithm tank,
    // congregation argue, nielsen fight-boring, spoiler prone, network_note
    // bad-note; APEXHOOK (2026-10-16): eater poison, influencer focus_followers,
    // audit inefficient, reunion improvise (wait:reunion-novel), editor
    // continuity, cancellation offscript.
    // UN-ACTUABLE: move_windup/move_x2/sidestep/keep_distance (need grid),
    // strike_windup/strike_recovery/strike_first (need telegraph state),
    // strike_nonhead (needs segments), fresh_weapon (needs mid-fight swap),
    // wait vs heckler/moderator (shame/mute not in field model),
    // blindside/face_it/eyes (no shadow-side/facing/called-shots off-screen),
    // rerun/timeslot/finale/finale_crew/finale_opening (need journal/venue/
    // sacrifice — documented in evidence/2026-10-16/sim-counterwire.md).
    villagerTrickAction: function (vid, mdef, fctx) {
      try {
        var mid = mdef.id;
        var known12 = this.monsterCounterKnown ? this.monsterCounterKnown(mid) : false;
        var knownSig = !!((this.state.villagerTricks || {})[mid]);
        if (!known12 && !knownSig) return null;
        var rec = fctx.rec || {};
        var members = fctx.members || [];
        var msig = (members[0] || {});
        // ---- FIGHT-OPENING EXECUTION (2026-10-16, FIGHTOPEN=1; default OFF)
        // The execensus census measured the execution funnel's sharpest
        // break: 65% of post-learning wave-4/5 field fights end with
        // CONDITIONS-NEVER-MET. The trick gates assume multi-round fights
        // (congregation/argue needs round%3===0; editor/continuity and
        // cancellation/offscript need 2 strikes; reunion/novelty needs 2
        // strikes; audit/jank needs round%3===0) but hyper-lethal wave-4/5
        // field fights are one-round massacres. The villagers KNOW the
        // tricks — so a fighter who knows the trick OPENS with its first
        // action on round 1 instead of a doomed strike. Same action the
        // later-round gate would have returned (same why), same costs:
        // the opening IS the fighter's round-1 action — the fight loop's
        // trickAct branch means no strike that round (parity, Steve
        // 2026-10-13 — no NPC advantage; the player spends round 1 on the
        // same trick if they choose it). Wave>=4 is the fight-shape proxy:
        // wave-3 fights run 4-6 rounds, long enough for the multi-round
        // gates to fire on their own — no opener needed there.
        // Openers actuate (each mechanically real in the abstract model):
        // - congregation/argue: rec.trickArgue persists until the next
        //   round%3===1 beam check (sigW4FieldMonster consumes it there) —
        //   the beam never falls on round 1 (villager wins initiative) or
        //   round 4. "Bound by liturgy, it MUST engage the argument."
        // - reunion/novelty: round-1 non-strike pushes the mirror's wear
        //   (0.85^(n-2) from the 3rd strike) from round 3 to round 4. "Do
        //   something you have never done" FIRST.
        // - editor/continuity: actionKinds opens non-strike, so any
        //   editorCuts check fails ("the scissors can't cut cleanly").
        // - cancellation/offscript: variety from round 1 — the stamp on
        //   round 4 finds no script to cancel.
        // - audit/inefficient: rec.trickInefficient banks until audit day
        //   (round 3) — the clipboard finds nothing to tax.
        // Dishonest as openers, documented never faked: influencer (on
        // round 1 fol=0 — no follower exists to hunt), eater/poison
        // (material gate, not multi-round), spoiler/prone (spN%4===3 timing
        // tied to the prophecy schedule), nielsen (already opens boring),
        // bad_note (already fires round 1), shout/meet_demand (reactive,
        // not openings — parity), gavel/confess (needs an active trial),
        // eulogy/contradict (already every round), suburb/leave (already
        // round 1), ad_break/look_away and chorus_line/dance (schedule-
        // timed), herald/finale/rerun/timeslot/finale_crew/finale_opening
        // (the engine's documented un-actuatable gap).
        try {
          if ((typeof process !== 'undefined' && process.env && process.env.FIGHTOPEN === '1') &&
              fctx.round === 1 && knownSig && ((mdef.wave || 1) >= 4)) {
            if (mid === 'congregation') return { type: 'argue', why: 'congregation-heresy' };
            if (mid === 'reunion') return { type: 'wait', why: 'reunion-novel' };
            if (mid === 'editor') return { type: 'continuity', why: 'editor-continuity' };
            if (mid === 'cancellation') return { type: 'offscript', why: 'cancellation-offscript' };
            if (mid === 'audit') return { type: 'inefficient', why: 'audit-jank' };
          }
        } catch (e) {}
        // ---- waves 1-2: the counter field ----
        if (known12 && mdef.counter) {
          var kind = mdef.counter.kind;
          if (kind === 'shout') {
            var used = rec.trickShouts || 0;
            // PARITY: 2/fight cap, costs the strike — exactly tbPlayerShout.
            // A fighter's judgment: bellow when the sonic attack is hurting
            // you and you need breathing room. Not an opening — a reaction.
            // (Shouting twice then fleeing without striking is worse than
            // just fighting; the strike is the default.)
            if (used < 2 && fctx.vHp < fctx.vHpMax * 0.75) {
              return { type: 'shout', why: mdef.counter.trick };
            }
          }
          if (kind === 'offer_food') {
            // PARITY: costs 1 real food unit + the action, monster bolts —
            // exactly tbPlayerOfferFood. No food, no bribe.
            if (this.villagerHasFood && this.villagerHasFood(vid)) {
              return { type: 'offer_food', why: mdef.counter.trick };
            }
          }
          // strike_lead: already the field-fight default (targets lead).
        }
        // ---- wave-3 signatures: village-learned counterplay ----
        if (knownSig) {
          if (mid === 'spool' && fctx.round <= 3) {
            // Feed it nothing while it records — the replay is silence.
            // (sigW3bFieldMonster records rec.mDealt delta; 0 dealt = 0 back.)
            return { type: 'wait', why: 'spool-record' };
          }
          if (mid === 'chorus_line' && (fctx.round % 4 === 0)) {
            // Dance on the downbeat — the kick catches air. (Beat tracks the
            // round in the common case; a stunned round desyncs it — honest
            // mistimed dance, documented.)
            return { type: 'dance', why: 'chorus-downbeat' };
          }
          if (mid === 'buffering' && fctx.vHp < fctx.vHpMax * 0.6) {
            // Stand still — it aims where you'll be. Whiff.
            return { type: 'wait', why: 'buffering-still' };
          }
          // ---- COUNTERWIRE (2026-10-16): the unwired six ----
          if (mid === 'redactor' && (rec.redactorQuiet | 0) < 3) {
            // Go quiet — starve the redaction. Two quiet turns thin its
            // attacks; a third starves it out. (Striking feeds it: every
            // wound gets un-written, so the quiet IS the fight.)
            return { type: 'wait', why: 'redactor-quiet' };
          }
          if (mid === 'gavel' && msig.sigG && msig.sigG.trial && !rec.trickConfess) {
            // Confess first — out loud, where everyone can hear. The verdict
            // falls lighter; the confession stays on the record.
            // ONCE PER TRIAL (sim-gavelconfess-a 2026-10-25): the fired flag
            // rec.trickConfess is set by the confess branch and cleared only
            // when the verdict consumes it, so a trial stretched by a
            // stunned/skipped verdict round no longer confesses twice.
            // A new trial after a consumed verdict may confess again.
            return { type: 'confess', why: 'gavel-confess' };
          }
          if (mid === 'focus_group') {
            // Be deliberately boring — three rounds and the murmur loses
            // interest and LEAVES. (Striking is entertainment.)
            return { type: 'bore', why: 'focus-boring' };
          }
          if (mid === 'terms_of_service') {
            // READ IT — spend turns examining; the loophole clause dismisses
            // it outright. (Striking the scroll just adds to the bill.)
            return { type: 'examine', why: 'tos-read' };
          }
          if (mid === 'callback' && !rec.trickMourned) {
            // The funeral: speak to it AS the person, say the goodbye
            // properly, and it loses coherence — the face can't borrow a
            // swing from someone who's been mourned.
            return { type: 'farewell', why: 'callback-funeral' };
          }
          if (mid === 'ad_break' && (fctx.round % 4 === 0) && !rec.trickUnwatched) {
            // Look away when the break runs — the ad's power is that you
            // WATCH. Unwatched, the healing never lands.
            return { type: 'look_away', why: 'adbreak-unwatched' };
          }
          // ---- COUNTERWIRE (2026-10-16): wave-4 counterplay ----
          if (mid === 'strike' && !rec.trickStoodDown && fctx.vHp < fctx.vHpMax * 0.6 &&
              this.villagerHasFood && this.villagerHasFood(vid)) {
            // Meet ONE demand — do the work yourself, manually, at real cost
            // (1 food + the action). The picket stands down a round.
            // Reactive (hurting), not an opening — parity with shout.
            return { type: 'meet_demand', why: 'strike-demand' };
          }
          if (mid === 'suburb' && fctx.round === 1) {
            // You can't kill a suburb — LEAVE. Navigation is victory; the
            // fight is a timer. The correct move, round one.
            return { type: 'leave', why: 'suburb-leave' };
          }
          if (mid === 'eulogy') {
            // Contradict the narration with your actions: it says you run,
            // you advance. Three true contradictions and the story dismisses
            // you kindly.
            return { type: 'contradict', why: 'eulogy-contradict' };
          }
          if (mid === 'algorithm' && !(rec.algorithmTank > 0)) {
            // Lose on purpose — tank the prediction. Two rounds of
            // deliberately soft predictions, then strike while the model is
            // mushy. (The hook halves its damage while the tank holds.)
            return { type: 'wait', why: 'algorithm-tank' };
          }
          if (mid === 'congregation' && (fctx.round % 3 === 0)) {
            // Argue theology — it MUST engage, bound by liturgy. Argued the
            // round before the beam, the beam never falls.
            return { type: 'argue', why: 'congregation-heresy' };
          }
          // ---- COUNTERWIRE (2026-10-16): wave-5 counterplay ----
          if (mid === 'nielsen') {
            var _niR = 40;
            try { _niR = (rec.sigW5 && rec.sigW5.niR != null) ? rec.sigW5.niR : 40; } catch (e) {}
            // FIGHT BORING — the smallest, dullest actions starve it of
            // viewers. Boring until the eye closes (ratings <= 10), then
            // strike while it's shut. (The hook already rewards dealing
            // nothing with -6 ratings/round; this gate just chooses it.)
            if (_niR > 10) return { type: 'wait', why: 'nielsen-boring' };
          }
          if (mid === 'spoiler' && !rec.trickProne) {
            var _spN = 0;
            try { _spN = (rec.sigW5 && rec.sigW5.spN) || 0; } catch (e) {}
            // Fulfill the spoiler on YOUR terms: fall PRONE, deliberately,
            // the round before the announcement comes due (spN%4===3 — the
            // flag must be set before the monster phase evaluates it).
            if (_spN % 4 === 3) return { type: 'prone', why: 'spoiler-prone' };
          }
          if (mid === 'network_note' && !rec.badNotePlanted) {
            // Give it BAD notes — plant ‘the wolf should be SMALLER’ and the
            // memo 'fixes' the enemy into uselessness on the next buff note.
            return { type: 'bad_note', why: 'networknote-badnote' };
          }
          // ---- APEXHOOK (2026-10-16): the apex-killer subset. The 0815Z
          // counterwire arm left these knowledge-only ("no abstract-model
          // hook"); the apexpredators diagnostic named them the teeth
          // killing villages. Each gate is canon-faithful from the
          // species' weaknesses + signature mechanics.
          if (mid === 'eater' && this.villagerHasSpoiledFood && this.villagerHasSpoiledFood(vid)) {
            // Poison the meal — it can't tell good food from bad. Feed it
            // the spoiled meal and it vomits out of the fight. Fresh food
            // would just feed it (the gate refuses: no spoiled, no trick).
            return { type: 'poison', why: 'eater-poison' };
          }
          if (mid === 'influencer') {
            // Kill the followers first — each focus takes one fan-creature
            // out, shrinking the Ratio buff (consumed in sigW4FieldMonster).
            var _inFol = 0;
            try {
              var _st4i = rec.sigW4 || {};
              _inFol = Math.max(0, Math.min(4, Math.floor(fctx.round / 2)) - (_st4i.inFolKilled | 0));
            } catch (e) {}
            if (_inFol > 0) return { type: 'focus_followers', why: 'influencer-followers' };
          }
          if (mid === 'audit' && (fctx.round % 3 === 0)) {
            // Be inefficient ON PURPOSE — audit day. Deliberate jank: the
            // clipboard finds nothing to tax (consumed in sigW4FieldMonster).
            return { type: 'inefficient', why: 'audit-jank' };
          }
          if (mid === 'reunion') {
            // Do something you have never done — novelty breaks the mirror.
            // When the strikes are about to wear thin (2 thrown, last was a
            // strike), improvise instead of throwing the weakened third.
            var _rStrikes = rec.strikesThrown | 0;
            var _rAk = rec.actionKinds || [];
            var _rLast = _rAk.length ? _rAk[_rAk.length - 1] : 'strike';
            if (_rStrikes >= 2 && _rLast === 'strike') return { type: 'wait', why: 'reunion-novel' };
          }
          if (mid === 'editor' || mid === 'cancellation') {
            // Contradict yourself / go off-script — break the pattern. When
            // the last two actions were both strikes (a script forming),
            // do something unexpected instead.
            var _pAk = rec.actionKinds || [];
            if (_pAk.length >= 2 && _pAk[_pAk.length - 1] === 'strike' && _pAk[_pAk.length - 2] === 'strike') {
              return mid === 'editor'
                ? { type: 'continuity', why: 'editor-continuity' }
                : { type: 'offscript', why: 'cancellation-offscript' };
            }
          }
        }
        return null;
      } catch (e) { return null; }
    },
    // villagerHasFood(vid): honest food check for the offer_food trick —
    // mirrors tbPlayerOfferFood's kcalEach>0 test against the villager's
    // own items.
    villagerHasFood: function (vid) {
      try {
        var S = _g.S || ((_g.Scattering || {}).S) || {};
        var vp = ((this.data.villagers || []).find(function (x) { return x.id === vid; }) ||
                  (this.data.background_survivors || []).find(function (x) { return x.id === vid; })) || {};
        var items = vp.items || [];
        for (var i = 0; i < items.length; i++) {
          var ent = items[i], eid = null, u = 1;
          if (typeof ent === 'string') { eid = ent; }
          else if (ent) { eid = ent.itemId || ent.id; u = ent.units || 1;
            if ((ent.kcalEach || 0) > 0 && u > 0) return true; }
          if (eid) {
            for (var d = 0; d < (this.data.items || []).length; d++) {
              if (this.data.items[d].id === eid && (this.data.items[d].kcalEach || 0) > 0 && u > 0) return true;
            }
          }
        }
        return false;
      } catch (e) { return false; }
    },
    // villagerHasSpoiledFood(vid): honest spoiled-food check for the eater's
    // 'poison the meal' trick — mirrors villagerHasFood's kcalEach>0 test,
    // but the meal must be SPOILED (isSpoiled). The eater can't tell good
    // food from bad, but the poison has to be IN the meal — fresh food just
    // feeds it.
    villagerHasSpoiledFood: function (vid) {
      try {
        var vp = ((this.data.villagers || []).find(function (x) { return x.id === vid; }) ||
                  (this.data.background_survivors || []).find(function (x) { return x.id === vid; })) || {};
        var items = vp.items || [];
        for (var i = 0; i < items.length; i++) {
          var ent = items[i];
          if (!ent || typeof ent === 'string') continue;
          if ((ent.kcalEach || 0) > 0 && this.isSpoiled && this.isSpoiled(ent)) return true;
        }
        return false;
      } catch (e) { return false; }
    },
    // villagerSpendSpoiledFood(vid): consume 1 unit of spoiled food.
    // Returns the food name or null.
    villagerSpendSpoiledFood: function (vid) {
      try {
        var vp = null;
        var vl = this.data.villagers || [];
        for (var vi = 0; vi < vl.length; vi++) if (vl[vi].id === vid) vp = vl[vi];
        if (!vp) { var bs = this.data.background_survivors || []; for (var bi = 0; bi < bs.length; bi++) if (bs[bi].id === vid) vp = bs[bi]; }
        if (!vp || !vp.items) return null;
        for (var i = 0; i < vp.items.length; i++) {
          var ent = vp.items[i];
          if (!ent || typeof ent === 'string') continue;
          if ((ent.kcalEach || 0) > 0 && this.isSpoiled && this.isSpoiled(ent)) {
            var nm = ent.name || 'spoiled food';
            ent.units = (ent.units || 1) - 1;
            if (ent.units <= 0) vp.items.splice(i, 1);
            return nm;
          }
        }
        return null;
      } catch (e) { return null; }
    },
    // villagerSpendFood(vid): consume 1 unit of the first food found.
    // Returns the food name or null.
    villagerSpendFood: function (vid) {
      try {
        var vp = null;
        var vl = this.data.villagers || [];
        for (var vi = 0; vi < vl.length; vi++) if (vl[vi].id === vid) vp = vl[vi];
        if (!vp) { var bs = this.data.background_survivors || []; for (var bi = 0; bi < bs.length; bi++) if (bs[bi].id === vid) vp = bs[bi]; }
        if (!vp || !vp.items) return null;
        for (var i = 0; i < vp.items.length; i++) {
          var ent = vp.items[i], eid = null, u = 1, nm = 'food';
          if (typeof ent === 'string') { eid = ent; }
          else if (ent) {
            eid = ent.itemId || ent.id; u = ent.units || 1; nm = ent.name || nm;
            if ((ent.kcalEach || 0) > 0 && u > 0) {
              ent.units = u - 1;
              if (ent.units <= 0) vp.items.splice(i, 1);
              return nm;
            }
            continue;
          }
          if (eid) {
            for (var d = 0; d < (this.data.items || []).length; d++) {
              var def = this.data.items[d];
              if (def.id === eid && (def.kcalEach || 0) > 0 && u > 0) {
                if (typeof ent === 'string') vp.items.splice(i, 1);
                return def.name || nm;
              }
            }
          }
        }
        return null;
      } catch (e) { return null; }
    },
    // fieldFight(vid, mdef, m, opts) -> record
    //   vid: villager id. mdef: monster definition (monsters.json).
    //   m: world-monster entity or null (ephemeral meeting). Wounds persist
    //      onto m.hp when the monster lives.
    //   opts.allyCause: the death cause an ally's blows are settled under
    //      (villageAgency _raidLineFight: a raid); default 'monster'.
    //   opts.awareness: run the pre-fight evade check ("saw it, gave it
    //      room"). Decides CONTACT, not outcome.
    // Returns: { outcome, rounds, vTaken, mDealt, vHpLeft, mHpLeft,
    //   packCount, log[] }
    //   outcome: 'evade' | 'vKill' | 'mFlee' | 'vFlee' | 'vDie'
    fieldFight: function (vid, mdef, m, opts) {
      opts = opts || {};
      mdef = mdef || {};
      // DETERMINISM (contest engine, break-it 2026-10-08): off-screen
      // contest resolution must be deterministic (same state -> same fate,
      // no hidden rolls, no save-scum). opts.rng supplies EVERY random draw
      // in the fight; without it the live path is untouched (module R /
      // combat.roll, i.e. Math.random, exactly as before).
      var RR = opts.rng || R;
      var lroll = opts.rng ? function (range) { return range[0] + Math.floor(RR() * (range[1] - range[0] + 1)); } : roll;
      var rec = {
        outcome: null, rounds: 0, vTaken: 0, mDealt: 0,
        vHpLeft: 0, mHpLeft: 0, packCount: 1, log: [],
        allyDealt: 0, ally2Dealt: 0, ally3Dealt: 0, calledHelp: false, allyVid: null, ally2Vid: null, ally3Vid: null, fleeHopeless: null, fleeHpFrac: null,
        everWinning: false, everHopeless: false, minHpFrac: 1,
        // FIGHTBLEND-B (sim-fightblend-b, 2026-11-08): parallel
        // protection-4 incoming totals (see the monster-phase P4 block
        // and the morale read below). The morale read judges the HP
        // trajectory as if protection were 4; vTakenP4/allyTakenP4 are
        // its accumulators. vHpHypoLeft/allyHpHypoLeft are set at the
        // close (record-only).
        vTakenP4: 0, allyTakenP4: 0, ally2TakenP4: 0, ally3TakenP4: 0, vHpHypoLeft: null, allyHpHypoLeft: null, ally2HpHypoLeft: null, ally3HpHypoLeft: null,
        // REALARMOR (sim-realarmor-b): parallel incoming totals mitigated
        // with each target's ACTUAL armor protection (same pre-armor
        // total and exclusions as the P4 totals above). Recorded always;
        // read by the morale race only when REALARMOR=1 (see below).
        vTakenReal: 0, allyTakenReal: 0, ally2TakenReal: 0, ally3TakenReal: 0, realArmor: null,
        // TWOBLOW (sim-twoblow-a, 2026-10-31): the committed-finish
        // window's audit fields. committedFinish/ committedRounds are
        // set at the in-round break check; twoblowLastTwo/twoblowSum
        // track the lead's last two proven strikes live; the commit-*
        // fields snapshot the gate inputs at the moment it fires, so
        // a reader can verify the gate without re-deriving it.
        committedFinish: false, committedRounds: 0, twoblowLastTwo: null, twoblowSum: null,
        twoblowCommitMhp: null, twoblowCommitVhpFrac: null, twoblowCommitSum: null,
        // CONTACTFINISH (sim-contactfinish-a, 2026-10-31): audit fields
        // for the contact-finish rule at the volley-break block below.
        // Attempted = the rule fired (a closing strike was rolled);
        // Kill = that strike dropped the beast. Read by the
        // contactfinish recorder; no engine code reads them back.
        contactFinishAttempted: false, contactFinishKill: false,
        contactFinishWeapon: null, contactFinishDmg: null,
        contactFinishInstrument: null, contactFinishBeastHp: null,
        // FINISHERSIZE (sim-finishersize-a, 2026-11-06): audit fields
        // for the committed finish on a beast met below its break
        // line. fsMetBelowBreak/fsMeetHp/fsMeetFrac/fsEntryVhpFrac
        // record the contact evaluation; fsNoCommitWhy names the
        // blocking gate when the fighter does not commit; the commit
        // itself snapshots kind ('met-below-break'), the beast's HP
        // and the contact strike at commit time, rounds held, and
        // whether the 3-round cap lapsed it. Record-only except the
        // commit's own gates below; no other engine code reads them.
        fsMetBelowBreak: false, fsMeetHp: null, fsMeetFrac: null,
        fsEntryVhpFrac: null, fsNoCommitWhy: null,
        committedFinishKind: null, fsCommitMhp: null, fsCommitStrike: null,
        fsCommitRounds: 0, fsLapsed: false, fsHoldLogged: false,
        // CHORUS-HOLD (sim-chorus-a, 2026-10-31): audit count of
        // dance-round holds at the break check (see the break check
        // below). A committed fighter holds through a downbeat
        // dance round instead of losing the finish to it; the count
        // proves the branch fired and nowhere else it could fire
        // from (dance rounds exist only for chorus_line).
        chorusHoldRounds: 0,
        // MONSTER COMMITMENT (Steve 2026-11-02): count of break-check
        // holds where a committed beast stayed instead of fleeing.
        committedHold: 0,
        // PARTY SIZE (sim-partyfinish-a, 2026-10-28): the mustered party
        // (leader + opts.allies) for honest kill narration — a party kill
        // must never read as a solo kill (fieldFightSummary used to say
        // "alone" for every vKill, including 3-fighter sortie kills).
        partySize: Math.max(1, (opts.allies || 0) + 1),
        // FINISHLOG (2026-11-05): per-round finish records, one entry per
        // round (see _flCloseRound). Record-only; no engine code reads it.
        roundsDetail: [],
        // FOODGATE-INSTR (sim-foodgate-instr-a, finding #2557-A):
        // food-gate instrumentation on the encounter row. foodTier /
        // hungerStart are filled live below (fight-start values, read
        // directly — never via gpF, which is null when the fighter
        // holds no field abilities); the foodgate* flags are copied
        // live from the per-fight godpath state after each fieldAct
        // call. Record-only; no engine code reads them back.
        foodTier: null, hungerStart: null, holdsRage: false, gpActive: false,
        foodgateTierBlocked: null, foodgateTierBlockedRound: null, foodgateTierBlockedCount: 0,
        foodgatePayBlocked: 0, foodgatePayBlockedRage: false, foodgatePayBlockedFirst: null,
        rageFired: false, carrierRageHeld: false, carrierRageFired: false,
        // LEADSHIELD2 (sim-leadshield2-b): all-fight conjunction
        // counters, record-only in BOTH env modes (the before leg
        // prices the conjunction with the shield off). No engine
        // code reads them back; no RNG is drawn. shapeWounded: lead
        // alive <=40 HP beside a live ally of strictly higher tier
        // multiplier at any check point (door entry / blow
        // resolution / morale entry). leadAimedWoundedBlows: blows
        // reaching target resolution aimed at a <=40 HP lead.
        // eligibleBlows: subset with an eligible ally (tier higher
        // AND HP greater) — would fire at LEADSHIELD=1, wave>=4.
        // fleeBeforeBlow / fleeBeforeEligibleBlow are closed at the
        // fight's end from outcome + counters.
        leadShieldFires: 0,
        leadShield: { fires: 0, shapeWounded: false,
          leadAimedWoundedBlows: 0, eligibleBlows: 0,
          fleeBeforeBlow: false, fleeBeforeEligibleBlow: false },
        // FLEESTAY (sim-fleestay-b): stay-decision counters,
        // record-only in BOTH env modes (before leg prices the
        // eligible pool with the lever off). No engine code reads
        // them back; no RNG. checks: morale checks round>=2 at
        // wave>=4 expedition scope. shapeChecks: party>=2 live with
        // a tier>1 weapon among them. hopelessShapeChecks: shape +
        // P4 race hopeless. eligibleChecks: hopeless shape passing
        // the clearly-winnable real-numbers margin (would fire at
        // FLEESTAY=1). fires: hopeless suppressed. firstEligible:
        // race inputs at the first eligible check.
        fleeStay: { on: false, narrow: false, checks: 0, shapeChecks: 0,
          hopelessShapeChecks: 0, eligibleChecks: 0, narrowChecks: 0,
          fires: 0, eligibleRow: false, firstEligible: null },
        // TRICKOPEN (sim-trickopen-a): trick-opening counters,
        // record-only in BOTH env modes. eligibleRounds: lead
        // performed a known trick at wave>=4 with a live ally.
        // fires: rounds where an ally strike actually doubled.
        // bonusDmg: extra damage the window added.
        trickOpen: { on: false, eligibleRounds: 0, fires: 0, bonusDmg: 0 },
      };
      // LEARN-VS-FIGHT JUDGMENT (Steve 2026-10-13): default is learn-first.
      // It's much less risky to learn about a monster (observe, track,
      // survive) than to go straight for the kill. The villager OVERRIDES
      // the cautious default and engages when:
      // - the trick is known (they know how to fight it), OR
      // - they're in a party (opts.allies — combined strength they assess), OR
      // - the first damage exchange shows good odds (checked in morale).
      // Situational judgment, never automatic. The non-lethal observation
      // path is HOW they learn; this is WHEN they choose learning over killing.
      try {
        var _trickKnown = this.villageKnowsTrick ? this.villageKnowsTrick(mdef.id) : false;
        var _partySize = opts.allies || 0;
        // Phase 5: personal know.fought (via fighterState) is its own engage
        // reason — distinct from village-shared villageKnowsTrick.
        var _foughtSpecies = false;
        var _fs0 = null;
        try {
          if (this.fighterState) {
            _fs0 = this.fighterState(vid, { foeId: mdef.id, noFlee: !!opts.noFlee });
            _foughtSpecies = !!(_fs0.species && _fs0.species.fought);
          }
        } catch (e2) { _foughtSpecies = false; _fs0 = null; }
        rec._fighterState = _fs0;
        if (_trickKnown) {
          rec.intent = 'engage'; rec.intentWhy = 'trick-known';
        } else if (_foughtSpecies) {
          rec.intent = 'engage'; rec.intentWhy = 'species-fought';
        } else if (_partySize > 0) {
          rec.intent = 'engage'; rec.intentWhy = 'party';
        } else {
          rec.intent = 'learn'; rec.intentWhy = 'learn-first';
        }
      } catch (e) { rec.intent = 'engage'; rec.intentWhy = 'fallback'; }
      // GEAR-UP (Steve 2026-10-09): re-equip only, never acquisition — a
      // fighter doesn't whittle a spear mid-fight. Deterministic (autoEquip
      // has no RNG), so seeded contest fights stay deterministic.
      try { if (this.villagerGearUp) this.villagerGearUp(vid, false); } catch (e) {}
      var atk = mdef.attack || {};
      var dmgRange = (atk.damage && atk.damage.length === 2) ? atk.damage : [6, 10];
      var atkName = atk.name || 'attack';
      var roundAtkName = atkName; // this round's actual move (multi-move)
      var mSpeed = mdef.speed || 3;
      var wave = mdef.wave || 1;
      // AID (comms 2026-10-10): the signal fire's smoke draws company — the
      // pack is really bigger, blow by blow, not a modifier.
      var packN = Math.max(1, (mdef.pack || 1) + (opts.packBonus || 0));

      // ---- villager stats (real) ----
      var vv = this.state.village || {};
      var vHpMax = this.villagerMaxHealth ? this.villagerMaxHealth(vid) : 100;
      var vHp = (vv.health && vv.health[vid] !== undefined) ? vv.health[vid] : 100;
      var vHpStart = vHp;
      var vBeamTaken = 0; // landed light, after all defenses; not raw attack damage
      if (vHp > vHpMax) vHpMax = vHp;
      // VILLAGER COMBAT SPEED (blitz-combatstats 2026-10-13): the flat 3 was
      // a lie — villagers move at different paces. villagerSpeed derives
      // initiative from age, wounds, and temperament (2..4), on the same
      // scale as the monster speeds.
      var vSpeed = 3;
      try { if (this.villagerSpeed) vSpeed = this.villagerSpeed(vid) || 3; } catch (e) {}
      var bravery = 0, temper = 'steady', potential = false, wb = 0, varmor = 0;
      // TIERSTRIKE (sim-gearup-b2; ENABLED BY DEFAULT
      // sim-tierrejudge-b, 2026-12-04 — the fresh-band re-judge under
      // the tierconfirm-b §7 revised bar passed ENABLE-GO on seeds
      // 112901-112916: wave-4 kills 1 -> 7 (rate 0.045 -> 0.318),
      // any-tier median party dpr 77.25 -> 241.75, deaths guardrail
      // held under all five definitions incl. villager+person-only):
      // gear tier scales strike damage. Flag read once, here; the
      // multiplier is computed with the gear below. TIERSTRIKE=0
      // turns it off (future before/after work needs it). Off-mode
      // (TIERSTRIKE=0) the multiplier stays exactly 1 and no strike
      // line below fires — byte-identical to the old default-off
      // behavior by construction.
      var tierStrikeOn = true, gearTier = 1, gearTierMult = 1;
      try { if (typeof process !== 'undefined' && process.env && process.env.TIERSTRIKE === '0') tierStrikeOn = false; } catch (e) { tierStrikeOn = true; }
      // REALARMOR (sim-realarmor-b): the hopeless/winning morale race
      // judges incoming damage as if armor were protection 4 (the P4
      // parallel totals). With REALARMOR=1 the race instead reads the
      // parallel totals mitigated with each fighter's ACTUAL armor
      // protection — a party in hide armor stops deciding to run as
      // if it wore a flannel shirt. Env-gated, OFF by default: in the
      // browser `process` is undefined, so the flag is never on there;
      // with it unset the race reads the P4 totals exactly as before
      // and no new RNG is drawn (off-mode byte-identical decisions).
      var realArmorOn = false;
      try { realArmorOn = (typeof process !== 'undefined' && process.env && process.env.REALARMOR === '1'); } catch (e) { realArmorOn = false; }
      // LEADSHIELD (sim-leadshield-b; wave-gated sim-leadshield2-b):
      // the armed ally interposes for a badly wounded lead whose
      // weapon tier is below the ally's — the pairpool death shape
      // (tier-1 lead, armed ally, lead takes the 60% share and dies
      // beside a healthy damage-dealer; the only interposition in
      // this engine was the lead bodyguarding the ally). Env-gated,
      // OFF by default: in the browser `process` is undefined, so
      // the flag is never on there; with it unset the interpose
      // branch below is unreachable and no RNG is drawn (off-mode
      // outcome/log byte-identical to pair-only). WAVE-GATE
      // (leadshield2): interpose only at monster wave>=4 — the
      // priced shape; the ungated lever fired in wave-1-3 /
      // non-expedition fights the instrument never counted and
      // churned trajectories (pilot villages 4/8 -> 6/8 with zero
      // counted wave-4 fires). Counters below run at every wave in
      // both modes so contact is priced, not guessed.
      var leadShieldOn = false;
      try { leadShieldOn = (typeof process !== 'undefined' && process.env && process.env.LEADSHIELD === '1'); } catch (e) { leadShieldOn = false; }
      // FLEESTAY (sim-fleestay-b): geared-party stay decision. The
      // P4 hopeless race makes parties visibly winning on real
      // numbers run (tierrejudge winnable flees 4/15); REALARMOR's
      // every-party race fix paid in lead deaths/villages
      // (realarmor2 NO-GO). FLEESTAY suppresses hopeless ONLY at
      // expedition wave>=4, party>=2 live, a tier>1 weapon in the
      // party, and a clearly-winnable real-numbers margin (see the
      // morale block). Env-gated, OFF by default: browser process
      // undefined = off; unset/=0 outcome+log+RNG byte-identical
      // (counters record-only both modes). Default-narrow flip
      // measured three times and reverted every time per frozen
      // enablement: sim-flipconfirm-b pilot NO-GO (metric-broken
      // w4+ kills -3), sim-fliprejudge-b pilot NO-GO on absolute
      // guardrails (lead +5, vp/100d +1.03) despite expedition
      // vKill +2, and sim-narrowflip-b pooled NO-GO pricing
      // narrow singly as default on the CORPSEGEAR-default-ON
      // substrate (band 124301-124316: fires 28 scope-clean,
      // guardrails all flat/negative, but primary expedition
      // vKill delta +1 vs frozen bar +2). Narrow remains opt-in
      // FLEESTAY=narrow, broad FLEESTAY=1 refused.
      var fleeStayOn = false, fleeStayNarrow = false;
      try { fleeStayOn = (typeof process !== 'undefined' && process.env &&
        (process.env.FLEESTAY === '1' || process.env.FLEESTAY === 'narrow'));
        fleeStayNarrow = (typeof process !== 'undefined' && process.env &&
        process.env.FLEESTAY === 'narrow'); } catch (e) { fleeStayOn = false; fleeStayNarrow = false; }
      // STAYVOICE (sim-stayvoice-b): wound-aware narrow-stay voice.
      // Default ON inside FLEESTAY=narrow only; STAYVOICE=0 restores
      // the exact single clean-winning line. Broad FLEESTAY=1 keeps
      // the old line (refused scope, not polished here); FLEESTAY
      // unset never fires, so the default game is byte-identical.
      // Voice-only: the pick is a deterministic hash of speaker/day/
      // monster/kind/temperament — no RNG drawn, no state written
      // beyond the log line + record-only fleeStay.voice below.
      var stayVoiceOn = false;
      try { stayVoiceOn = fleeStayNarrow && !(typeof process !== 'undefined' && process.env &&
        process.env.STAYVOICE === '0'); } catch (e) { stayVoiceOn = false; }
      // STAYSEVERITY (sim-stayseverity-b): severity-calibrated
      // narrow-stay voice. Default ON inside FLEESTAY=narrow +
      // STAYVOICE-on only; STAYSEVERITY=0 restores the exact
      // stayvoice lines (same pools, same hash pick). A scratch
      // (hp/max >= 0.80) is spoken as a scratch, never bleeding;
      // a heavy wound (< 0.40) keeps strong wording. Voice-only:
      // deterministic hash, no RNG, no state beyond the log line
      // + record-only fleeStay.voice.severity below.
      var staySeverityOn = false;
      try { staySeverityOn = stayVoiceOn && !(typeof process !== 'undefined' && process.env &&
        process.env.STAYSEVERITY === '0'); } catch (e) { staySeverityOn = false; }
      // STAYREPEAT (sim-stayrepeat-b): clause/tail rotation inside
      // the severity narrow-stay voice. Default ON inside
      // FLEESTAY=narrow + STAYVOICE-on + STAYSEVERITY-on only;
      // STAYREPEAT=0 restores the exact stayseverity lines (same
      // pools, same hash picks, no memory read or written). The
      // stateless hash repeated clauses robotically ("It got me
      // good" 4/9 corpus lines, tails x2 — stayseverity sense
      // read); rotation is per-village least-used counts in
      // state._stayRepeatVoice (corpse-take/grant shape-rotation
      // precedent, defervoice least-spoken shape), hash tiebreak
      // on the same offsets, so a slot's first pick is byte-
      // identical to the hash pick and only would-be repeats
      // deflect. Voice-only: no RNG drawn, pools/tier thresholds
      // frozen, rotation chooses only within the described
      // person's own tier pool.
      var stayRepeatOn = false;
      try { stayRepeatOn = staySeverityOn && !(typeof process !== 'undefined' && process.env &&
        process.env.STAYREPEAT === '0'); } catch (e) { stayRepeatOn = false; }
      rec.fleeStay.on = !!fleeStayOn;
      rec.fleeStay.narrow = !!fleeStayNarrow;
      // TRICKOPEN (sim-trickopen-a): a known trick performed by
      // the lead OPENS the beast for the party — ally strikes
      // that round deal x2. Vettrick measured the gap: the
      // trick spends the lead's action (parity, unchanged)
      // and the party got nothing for it, so trick-known
      // geared parties fled/died at the old rate. Env-gated,
      // OFF by default: browser process undefined = off;
      // unset/=0 no multiplier, no log line, no RNG drawn
      // (counters record-only both modes).
      var trickOpenOn = false;
      try { trickOpenOn = (typeof process !== 'undefined' && process.env &&
        process.env.TRICKOPEN === '1'); } catch (e) { trickOpenOn = false; }
      rec.trickOpen.on = !!trickOpenOn;
      try { bravery = (((this.agencyOf(vid) || {}).xp || {})[vid] || {}).bravery || 0; } catch (e) {}
      // CONTESTS (Steve 2026-10-08): the crowd's roar steadies the arm —
      // watcher's cheer arrives as real bravery, not win-odds.
      try { if (opts.braveryBonus) bravery += opts.braveryBonus; } catch (e) {}
      try { temper = this.npcTemper(vid) || 'steady'; } catch (e) {}
      try { potential = !!((this.agencyState() || {}).potential || {})[vid]; } catch (e) {}
      try {
        var S = _g.S || ((_g.Scattering || {}).S) || {};
        var vp = ((this.data.villagers || []).find(function (x) { return x.id === vid; }) ||
                  (this.data.background_survivors || []).find(function (x) { return x.id === vid; })) || {};
        // RANGED COUNTS (2026-10-09, SUPERSEDED for the opening by the
        // 2026-10-13 volley): off-screen fights have no grid, so mid-melee
        // range was meaningless — a spear is a spear. Melee + ranged both
        // contribute, halved like the tactical engine's "helpers, not heroes"
        // rule (wb = round((melee+ranged)/2)). threatLevel sums the two
        // WITHOUT halving — that's a threat rating, not a damage formula.
        // The volley above is the bow's distinct identity; this fold-in only
        // governs the close-in rounds.
        if (S.equipment && S.equipment.weaponBonusOf)
          wb = Math.round(((S.equipment.weaponBonusOf(vp, this.data.items, 'melee') || 0) +
                           (S.equipment.weaponBonusOf(vp, this.data.items, 'ranged') || 0)) / 2);
        // TIERSTRIKE (sim-gearup-b2): the fighter's tier is the best
        // tier among their equipped weapons — a weapon def's tier is
        // def.tier || def.lootTier || 1 (only the 7 alien weapons carry
        // either field; ordinary weapons are tier 1). Multiplier
        // 1 + 0.5*(tier-1): T1 x1.0, T2 x1.5, T3 x2.0, T4 x2.5.
        // The fold-in above is untouched (un-halving stays a later
        // option); this scales the rolled strike, same idiom as the
        // ability strikeMult / Blooded / DMGPIN multipliers.
        try {
          var _tsDefs = this.data.items || [];
          var _tsDefOf = function (id) { for (var _di = 0; _di < _tsDefs.length; _di++) if (_tsDefs[_di].id === id) return _tsDefs[_di]; return null; };
          var _tsTierOf = function (ent) { if (!ent) return 1; var _d = _tsDefOf(ent.itemId || ent.id); if (!_d) return 1; return (_d.tier || _d.lootTier || 1); };
          var _tsEq = vp.equipped || {};
          gearTier = Math.max(_tsTierOf(_tsEq.melee || _tsEq.weapon), _tsTierOf(_tsEq.ranged));
          gearTierMult = 1 + 0.5 * (gearTier - 1);
          rec.gearTier = { on: !!tierStrikeOn, leadTier: gearTier, leadMult: gearTierMult, allyMult: 1, ally2Mult: 1, ally3Mult: 1 };
        } catch (e) {}
        // ARMOR (Steve 2026-10-09): equipped armor absorbs, mirroring the
        // tactical engine's diminishing-returns curve (r = P/(P+20)).
        // Villagers wear armor now — the fight must respect it.
        if (S.equipment && S.equipment.armorOf)
          varmor = S.equipment.armorOf(vp, this.data.items) || 0;
      } catch (e) {}

      // VILLAGER ABILITIES (parity 2026-10-10, Worker A): the System grants
      // villagers abilities for real deeds (villagerGainXP) — but nothing
      // ever READ them (npcHasAbility was only consulted for phoenix_clause
      // burn eligibility). A granted ability that never fires is a lie. Each
      // held ability below translates its player-facing effect into the
      // off-screen fight's own terms. All draws go through lroll/RR so the
      // contest engine's seeded resolution path stays deterministic.
      var vAbs = [];
      try {
        if (typeof this.npcHasAbility === 'function')
          vAbs = (typeof this.npcOwnedIds === 'function') ? this.npcOwnedIds(vid)
            : (((this.state.village || {}).npcAbilities || {})[vid] || []).slice(); // unified tracks: skills count
      } catch (e) {}
      var vHasAb = function (id) { return vAbs.indexOf(id) >= 0; };
      // GOD-PATH VERBS (parity 2026-10-14): the subclass actives and
      // passives a villager holds, in this engine's terms (godpath.js
      // fieldBegin/fieldAct/...). null when they hold none.
      var GPf = (_g.Scattering || {}).Godpath || null, gpF = null;
      try { if (GPf && GPf.fieldBegin) gpF = GPf.fieldBegin(this, vid, vAbs); } catch (e) { console.warn('[godpath] fieldBegin', e); }
      if (gpF && gpF.armorAdd) varmor += gpF.armorAdd; // chitin_skin's armor.flat, held
      if (gpF) gpF.beast = mdef.id;
      rec.realArmor = { on: !!realArmorOn, leadArmor: varmor }; // REALARMOR audit (sim-realarmor-b)
      var gpC = function (extra) {
        var c = { round: rec.rounds, vHp: vHp, vHpMax: vHpMax, allyIn: allyIn, allyHp: allyHp, allyMax: allyMax, RR: RR, lroll: lroll, vName: vName, mName: mName, log: rec.log, members: members };
        for (var k in (extra || {})) c[k] = extra[k];
        return c;
      };
      // FOODGATE-INSTR (sim-foodgate-instr-a, finding #2557-A): fill
      // the fight-start food values. Tier comes from the live
      // fieldBegin state when it exists (the exact tier fieldAct
      // gates on); hunger is the fighter's live hunger at fight
      // start. Both are pure reads — no RNG, no state writes. Runs
      // before the alreadyDead / awareness early returns below, so
      // even a no-contact meeting carries its food values.
      try {
        rec.gpActive = !!gpF;
        rec.holdsRage = vAbs.indexOf('rage') >= 0;
        rec.foodTier = gpF ? (gpF.tier || 'secure') : (this.villageFoodTier ? this.villageFoodTier() : 'secure');
        var _fgN = (this.npcNeeds ? this.npcNeeds(vid) : null);
        rec.hungerStart = _fgN ? (_fgN.hunger || 0) : null;
      } catch (e) { console.warn('[foodgate] fill', e); }
      // one-shot ability state, reset per fight
      var abAim = false, abAimed = false, abWarCried = false, abScreamed = false,
          abBraced = false, abDebtSettled = false, abStun = 0, abRoundTaken = 0,
          abLastRoundTaken = 0, abHaymakerRound = false, abMedicated = false,
          abDrewFire = false, abBodyguarded = false, abRallied = false,
          leadShieldTold = false, ffBlows = 0;
      // ABILITY TRANSLATION, WAVE 2 (lootabilities Arm 4, 2026-10-31): the
      // combat cards the field engine never read — freeze_tag, tripwire,
      // shoulder_check, hogtie, come_get_some, leech, brawler_instinct,
      // intimidating_presence, peacemaker — translated below with the same
      // card semantics abilityActions.js uses for the player (see the
      // villager-phase chain). Board effects, not damage multipliers.
      var abFroze = false, abTied = false, abShoved = false, abGoaded = false,
          abStared = false, abPeaced = false, abReadFight = false, abLeechTold = false,
          abFrozenN = 0, abBoundN = 0, abGoadN = 0, abExposedN = 0;
      var abNight = false;
      try { abNight = this.isNight ? this.isNight() : false; } catch (e) {}

      // ---- monster stats (real) ----
      var hpDef = mdef.hp || [20, 20];
      var members = [];
      for (var pi = 0; pi < packN; pi++) {
        var php = (m && pi === 0 && m.hp !== undefined && m.hp !== null) ? m.hp : lroll(hpDef);
        var pmax = (m && pi === 0 && m.maxHp) ? m.maxHp : Math.max(php, hpDef[1] || hpDef[0]);
        members.push({ hp: php, maxHp: pmax, alive: php > 0 });
      }
      // CONTACTREC (sim-contactrec-a, 2026-10-31): pure logging emission
      // ONLY. The recorder cannot see opening HP on ephemeral (m=null)
      // meetings from its pre-call capture, so the record carries it:
      // members[0] is the fight's own opening body, before ambush,
      // volley, or any round. These two keys are read by no engine
      // code, draw no RNG, and write no state — every return path
      // below carries them unchanged.
      rec.mHpStart = members[0].hp;
      rec.mMaxHp = members[0].maxHp;
      // Original body draw, before ambush/volley/any damage. Unknown saved
      // maxima cannot invent an unwounded encounter.
      var huntOpening = { actorMaxHp: vHpMax, allies: Math.max(0, opts.allies || 0),
        pack: vAbs.indexOf('pack_hunt') >= 0, lost: false, prey: { monster: mdef.id, hp: members[0].hp,
        full: m && m.hp != null ? Number.isFinite(m.maxHp) && m.hp === m.maxHp : true } };
      rec.packCount = packN;
      var mBreak = wave >= 2 ? 0.15 : 0.25; // nastier things hold longer
      // MONSTER COMMITMENT (Steve 2026-11-02): monsters do NOT flee —
      // players, animals, and alien players can, but a monster stays
      // committed to the fight unless its kind carries an explicit flee
      // component (mdef.flee, default off; lockpick_raccoon is the
      // named example). The generic flee line below — volley drive-off,
      // in-round break check, round-cap disengagement — fires only for
      // flee-component monsters. Per-monster counter dismissals
      // (offer_food, poison meal, boredom, loophole) are the designed
      // exits of those specific monsters and are untouched, as are the
      // player-chosen stare-down / walk-in resolutions and the sealed
      // arena judges' call.
      var mCanFlee = !!(mdef && mdef.flee);

      var vAlive = vHp > 0;
      var mName = 'something';
      try { mName = this.monsterNoun ? this.monsterNoun(mdef.id) : (mdef.id || 'something'); } catch (e) {}
      // GAP-W4-NARR #424: monsterNoun returns the proper name bare
      // ("The Redactor") once the System has arrived, so blindly
      // prefixing "the " prints "the The Redactor". articlePhrase
      // composes the article correctly for both cases.
      var mPhrase = 'something';
      try { mPhrase = this.articlePhrase ? this.articlePhrase(mName) : ('the ' + mName); } catch (e) { mPhrase = 'the ' + mName; }
      var mPhraseCap = 'Something';
      try { mPhraseCap = this.articlePhrase ? this.articlePhrase(mName, true) : ('The ' + mName); } catch (e) { mPhraseCap = 'The ' + mName; }
      var vName = 'Someone';
      // NAME-AWARE (villager-depth 2026-10-12): displayName().split(' ')[0]
      // collapses an unknown villager's "A woman, maybe 30s" to bare "A" in
      // fight logs. firstRef never does — prefer it for non-player villagers.
      var _G = this;
      var refName = function (id) {
        try {
          if (_G.firstRef && id !== _G.villagerId) return _G.firstRef(id);
          return _G.displayName ? _G.displayName(id).split(' ')[0] : 'Someone';
        } catch (e) { return 'Someone'; }
      };
      try { vName = refName(vid); } catch (e) {}

      // CLASS VISIBILITY (lootabilities Arm 5, 2026-10-31): when a godpath
      // field verb fires for a classed villager, the log line names them —
      // villager + class/subclass + effect (parity: the player sees their
      // own class on their verb lines). SURFACING ONLY: gpTag rewrites
      // log strings after the fact; it draws no RNG and no engine code
      // reads rec.log to decide anything, so outcomes cannot move.
      var ffClassLine = null;
      try { if (GPf && GPf.classLine) ffClassLine = GPf.classLine(vid); } catch (e) { console.warn('[godpath] classLine', e); }
      if (!ffClassLine) {
        try {
          if (GPf && GPf.classify && GPf.data) {
            var _fc = GPf.classify(vAbs);
            if (_fc && _fc.path && _fc.subclass) {
              var _fd = GPf.data() || {}, _fp = ((_fd.paths || {})[_fc.path] || {});
              var _fs = ((_fp.subclasses || {})[_fc.subclass] || {}).name;
              var _fg = String(((_fp.god || {}).name || _fc.path)).replace(/^The /, 'the ');
              if (_fs) ffClassLine = _fs + ' of ' + _fg;
            }
          }
        } catch (e) { console.warn('[godpath] classify tag', e); }
      }
      var ffClassTag = ffClassLine ? ' [' + vName + ' — ' + ffClassLine + ']' : '';
      if (ffClassLine) rec.classLine = ffClassLine;
      var gpTag = function (from) {
        if (!ffClassTag) return;
        for (var ti = Math.max(0, from | 0); ti < rec.log.length; ti++) {
          if (rec.log[ti].indexOf(ffClassTag) < 0) rec.log[ti] += ffClassTag;
        }
      };
      // WAVE-2 ABILITY HELPERS (Arm 4): kcal costs are the card's own,
      // read from abilities.json and paid the godpath way — the villager's
      // own hunger (kcal/25), refused at the same hunger>=80 gate the
      // godpath villager verbs use (godpath.js vCanPay/vPay parity).
      var ffKcal = function (id, actId) {
        try { return _G.useKcalFor ? _G.useKcalFor(vid, id, actId) : 0; } // the one price of a use (foodPower.js)
        catch (e) { console.warn('[fieldAbilities] kcal lookup', e); }
        return 0;
      };
      // A gift that takes no turn here still takes its food (foodPower.js).
      var ffFeed = function (id, act) { return !G.feedUse || G.feedUse(vid, id, act); };
      var ffCanPay = function (kcal) {
        if (!kcal) return true;
        try {
          if (typeof _G.npcNeeds === 'function') {
            var n = _G.npcNeeds(vid);
            if (n && ((n.hunger || 0) + kcal / 25) >= 80) return false;
          }
        } catch (e) { console.warn('[fieldAbilities] canPay', e); }
        return true;
      };
      var ffPay = function (kcal) {
        if (!kcal) return;
        try {
          _G.burnFood(vid, kcal);
        } catch (e) { console.warn('[fieldAbilities] pay', e); }
      };
      var ffModAdd = function (id, target) {
        try {
          var defs2 = _G.data.abilities || [];
          for (var mi2 = 0; mi2 < defs2.length; mi2++) {
            if (defs2[mi2].id !== id) continue;
            var mods = defs2[mi2].modifiers || [], sum = 0;
            for (var mj2 = 0; mj2 < mods.length; mj2++)
              if (mods[mj2] && mods[mj2].target === target && mods[mj2].op === 'add') sum += mods[mj2].value || 0;
            return sum;
          }
        } catch (e) { console.warn('[fieldAbilities] mod lookup', e); }
        return 0;
      };
      // A stare's weight: the card's own, then their held magic on the same
      // number (social.intimidate: war_cry, Fear Itself), the bearer's way.
      var ffIntim = function () {
        var base = ffModAdd('intimidating_presence', 'social.intimidate');
        try { return Math.max(0, _G.magicTarget ? _G.magicTarget(vid, 'social.intimidate', base) : base); }
        catch (e) { console.warn('[fieldAbilities] intimidate', e); return base; }
      };
      var ffHasRope = function () {
        try {
          var items = (vp && vp.items) || [];
          for (var ri = 0; ri < items.length; ri++) {
            var ent = items[ri], eid = (typeof ent === 'string') ? ent : (ent && (ent.itemId || ent.id));
            if (eid === 'rope_50ft') return true;
          }
        } catch (e) { console.warn('[fieldAbilities] rope check', e); }
        return false;
      };
      var ffSpendRope = function () {
        try {
          var items = (vp && vp.items) || [];
          for (var ri2 = 0; ri2 < items.length; ri2++) {
            var ent2 = items[ri2], eid2 = (typeof ent2 === 'string') ? ent2 : (ent2 && (ent2.itemId || ent2.id));
            if (eid2 !== 'rope_50ft') continue;
            if (typeof ent2 === 'string') items.splice(ri2, 1);
            else { ent2.units = Math.max(0, (ent2.units || 1) - 1); if (ent2.units <= 0) items.splice(ri2, 1); }
            return true;
          }
        } catch (e) { console.warn('[fieldAbilities] rope spend', e); }
        return false;
      };
      // FIRED RECORD (r103 instrument, 2026-11-05): every vHasAb firing point
      // in this fight calls ffFired(id) where its effect actually applies, so
      // the record names which held abilities/skills changed the fight. The
      // telemetry-hooks wrap on fieldFight emits one skill_used row per
      // unique id. Record-only: no RNG, no state writes, no behaviour change.
      // On the fight's own record, and on the same telemetry a villager's
      // cast writes anywhere else (a brace, a cry or a tag off-screen was
      // used, and nothing said so).
      var ffFired = function (id) {
        try { (rec.ffFired || (rec.ffFired = [])).push(id); G.villagerAbilityEffect(vid, id, { field: true });
          // a gift used is practice (villager-magic.js); hearing them coming is not a use
          if (id !== 'echo_location') G.practiceGift(vid, id, 2, vHp <= vHpMax / 2 ? 'guard' : 'strike'); }
        catch (e) { console.warn('[fieldAbilities] fired record', e); }
      };
      // "Controlled" in the tactical engine's own terms (tbPlayerShove /
      // tbPlayerBind gates): stunned, rooted, bound, blinded or hesitating.
      // Off-screen those states are: a stun landing this round or queued
      // for the next, the freeze root, the hogtie bind, the godpath blind
      // (Pocket Sand) and the Bird Strike harry window.
      var ffControlled = function () {
        return !!((typeof mStunnedThisRound !== 'undefined' && mStunnedThisRound) || abStun > 0 || abFrozenN > 0 || abBoundN > 0 ||
          (gpF && (((gpF.blindUntil || 0) >= (typeof round !== 'undefined' ? round : 0)) || ((gpF.birdsUntil || 0) >= (typeof round !== 'undefined' ? round : 0)))));
      };
      var ffBlinded = function () {
        return !!((gpF && (((gpF.blindUntil || 0) >= (typeof round !== 'undefined' ? round : 0)) || ((gpF.birdsUntil || 0) >= (typeof round !== 'undefined' ? round : 0)))));
      };

      // ALREADY DEAD (break-it combat 2026-10-09): a world-monster entity
      // with hp<=0 is a corpse, not a fight. Reachable: a vFlee round can
      // coincide with the lead falling, so the world keeps a 0-hp monster.
      // Without this, the next encounter "killed" it again — full cheer,
      // +trust, and a hero deed for beating a body. No rewards for a corpse.
      if (m && m.hp !== undefined && m.hp !== null && m.hp <= 0) {
        rec.outcome = 'alreadyDead';
        rec.rounds = 0; rec.vTaken = 0; rec.mDealt = 0;
        rec.vHpLeft = vHp; rec.mHpLeft = 0;
        rec.log.push(vName + ' finds ' + mPhrase + ' already dead — nothing to fight.');
        return rec;
      }

      // ---- awareness: contact check, not outcome ----
      // REAL inputs, not a flat roll: the villager's tracking XP (paying
      // attention) vs the monster's stealth profile (behavior, speed,
      // notice range, size). A hushwolf (pack, fast, long notice range)
      // is nearly impossible to spot first — the silence is the weapon.
      // A bulldozer (territorial, big, loud) is often heard coming.
      if (opts.awareness) {
        var tracking = 0;
        try { tracking = (((this.agencyOf(vid) || {}).xp || {})[vid] || {}).tracking || 0; } catch (e) {}
        var mBehavior = mdef.behavior || 'territorial';
        var behaviorMod = { ambush: -0.15, pack: -0.10, swarm: -0.05, snake: -0.05,
          territorial: 0.05, curious: 0.05, drifter: 0.10 }[mBehavior];
        if (behaviorMod === undefined) behaviorMod = 0;
        // EYES IN THE BACK, theirs or somebody's beside them: what lies in wait
        // gets nothing for hiding, and deeper on, neither does anything that
        // comes quietly. It is no easier to see than a thing that never hid.
        var _hid = 0, _eyes = null;
        if (behaviorMod < 0) {
          _eyes = [vid].concat(opts.allyVids || []).find(id => this.giftOn('eyes_in_back', id) && (mBehavior === 'ambush' || this.npcAbilityLevel(id, 'eyes_in_back') >= 2)) || null;
          if (_eyes) { _hid = behaviorMod; behaviorMod = 0; }
        }
        var mNotice = (mdef.encounter && mdef.encounter.noticeRange) || 5;
        var mSize = mdef.size || 1;
        var evade = 0.35 + Math.min(0.30, tracking * 0.01) + behaviorMod
          - 0.02 * mSpeed - 0.03 * mNotice + 0.05 * mSize
          + (potential ? 0.05 : 0);
        // ABILITIES: game_sense reads the sign; tracker knows the patterns;
        // echo_location hears in the dark. Real attention, not luck.
        if (vHasAb('game_sense')) { evade += 0.10; ffFired('game_sense'); }
        if (vHasAb('tracker')) { evade += 0.05; ffFired('tracker'); }
        if (vHasAb('echo_location') && abNight) { evade += 0.10; ffFired('echo_location'); }
        // DETECTION, HELD (godpath-buff 2026-10-14): the monster.detect_chance
        // modifiers a villager holds (bird_whisperer, third_eye, beast_calm)
        // read here the way they read for the player: seen first, given room.
        var _bareEvade = evade, _hidEvade = evade + _hid;
        if (gpF && _eyes) { try { _hidEvade = GPf.fieldEvade(gpF, _hidEvade); } catch (e) { console.warn('[godpath] fieldEvade hid', e); } }
        _hidEvade = clamp(_hidEvade, 0.05, 0.90);
        if (gpF) { try { _bareEvade = clamp(GPf.fieldEvade(gpF, evade, true), 0.05, 0.90); evade = GPf.fieldEvade(gpF, evade); } catch (e) { console.warn('[godpath] fieldEvade', e); } }
        evade = clamp(evade, 0.05, 0.90);
        // WHO SEES WHOM FIRST (Steve 2026-12-17: "ver few things in this
        // should be 'dice3 driven"): the villager's attention against the
        // monster's stealth, both modelled above, is the share of meetings
        // they read first. It builds as wariness: every meeting adds their
        // edge (being walked up on makes you watch harder), and when it
        // fills they see the thing first and give it room, spending it. A
        // new villager starts half-wary, so an edge of even or better reads
        // the first meeting. No coin.
        var _seenFirst = evade >= 0.5;
        try {
          var _ag = this.agencyOf(vid);
          if (_ag) {
            if (!_ag.wary) _ag.wary = {};
            var _w = (_ag.wary[vid] == null ? 0.5 : Number(_ag.wary[vid]) || 0) + evade;
            _seenFirst = _w >= 1;
            if (_seenFirst && gpF) GPf.fieldSeenFirst(gpF, _w - evade, _bareEvade);
            // without those eyes, would it have been on them first?
            if (_seenFirst && _eyes && _w - evade + _hidEvade < 1) {
              (rec.ffFired || (rec.ffFired = [])).push('eyes_in_back');
              this.villagerAbilityEffect(_eyes, 'eyes_in_back', { field: true });
              this.giftTaught(_eyes, 'eyes_in_back', 'road', 'guard');
              rec.log.push((_eyes === vid ? vName : this.displayName(_eyes)) + ' turned round before there was anything to hear.');
            }
            _ag.wary[vid] = _seenFirst ? _w - 1 : _w;
          }
        } catch (e) { console.warn('[field] wariness', e); }
        if (_seenFirst) {
          rec.outcome = 'evade';
          rec.vHpLeft = vHp; rec.mHpLeft = members[0].hp;
          try { GPf?.finishFieldEscape(this, vid, huntOpening, rec, !!opts.noFlee); } catch (e) { console.warn('[godpath] field evasion', e); }
          rec.log.push(vName + ' saw ' + mPhrase + ' in time and gave it room.');
          // PLANRESEED (sim-reseed-b, finding #2626): a live
          // sighting — the type was seen alive today. The stamp is
          // the re-seed's liveness half; the method itself is
          // flag-gated (a no-op with PLANRESEED unset).
          try { if (this.winPlanNoteSighting) this.winPlanNoteSighting(mdef && mdef.id, vid, 'evaded', []); } catch (e) {}
          return rec;
        }
        rec.log.push(vName + ' walks straight into ' + mPhrase + '. No avoiding it.');
        // ABILITY — AMBUSH (lay_wait): they were waiting too. Contact was
        // made, but the monster didn't see THEM first: one free opening
        // strike before round 1, the tactical formula, verbatim.
        if (vHasAb('ambush') && ffFeed('ambush', 'set_ambush')) {
          ffFired('ambush');
          var _od = lroll([4 + wb, 8 + wb]);
          // TIERSTRIKE (sim-gearup-b2): the ambush is the lead's own strike.
          if (tierStrikeOn && gearTierMult !== 1) _od = Math.round(_od * gearTierMult);
          members[0].hp -= _od; rec.mDealt += _od;
          if (members[0].hp <= 0) members[0].alive = false;
          rec.log.push(vName + ' was already waiting — ambush! Opening strike for ' + _od + '.');
        }
      }

      // RANGED OPENING VOLLEY (blitz-combatstats 2026-10-13): supersedes the
      // 2026-10-09 "RANGED COUNTS" rule ("off-screen fights have no grid, so
      // range is meaningless — a spear is a spear"). That made a bow a bigger
      // club: its whole contribution folded into melee damage. A bow is not
      // a bigger club — it's distance. The fight now OPENS at range:
      //
      // - Before round 1, the archer looses while the monster closes. Shots =
      //   min(arrows on hand, clamp(1 + floor(range / monster speed), 1, 4)):
      //   a fast monster closes before the second arrow is nocked (hushwolf
      //   speed 5 vs a range-5 bow: 2 shots); a slow one lets you rain
      //   (bulldozer speed 2 vs a range-5 bow: 3 shots). The cap keeps the
      //   volley an opening, not the fight.
      // - Each shot costs 1 real ammo from the villager's own items — the
      //   quiver empties, honestly. No arrows, no volley (narrated, never
      //   silent).
      // - Hit chance: 0.85 − 0.06×range (longer = riskier; range-5 bow ~55%),
      //   +min(0.15, tracking XP ×0.005) — attention pays. A miss is narrated
      //   and the arrow is still spent: wasted shots are the archer's risk.
      // - A hit lands the tactical formula on the RANGED half only:
      //   lroll([4+wbR, 8+wbR]), wbR = round(rangedBonus/2).
      // - Volley damage hits the LEAD — so a good volley can drive the pack
      //   off before contact (mBreak) or drop it outright (vKill). Softening
      //   at range is the bow's identity. The melee fold-in stays (2026-10-09
      //   rule kept) — the bow still helps up close, just not as a club.
      // - Determinism: every draw goes through lroll/RR (contest engine's
      //   seeded stream), so seeded contest fights stay deterministic.
      rec.volley = null;
      // CONTACTFINISH (sim-contactfinish-a, 2026-10-31): the fighter's
      // ammo count BEFORE the volley spends any of it. The
      // contact-finish universe judges a ranged weapon by ammo held
      // at contact (ammoAtContact), not by what survives a volley of
      // misses; this variable carries that count to the break block.
      var _cfAmmoBefore = null;
      try {
        var _rw = (S.equipment && S.equipment.rangedWeaponOf)
          ? S.equipment.rangedWeaponOf(vp, this.data.items) : null;
        var _rwId = _rw ? (_rw.itemId || _rw.id) : null;
        var _rdef = null;
        if (_rwId) {
          for (var _di = 0; _di < (this.data.items || []).length; _di++) {
            if (this.data.items[_di].id === _rwId) { _rdef = this.data.items[_di]; break; }
          }
        }
        var _w = (_rdef && _rdef.weapon) || null;
        var _ammoId = _w ? _w.ammo : null;
        // SEARVOICE (sim-searvoice-a, findings #2623 + 2026-11-21
        // narration): a searcaster is a fusion-cell gun, not a bow —
        // the volley and dry lines below branch on _isGun so the gun
        // reads as a gun (trigger / discharge / cells spent).
        // CROSSVOICE (sim-crossvoice-a, searvoice §5/§6 leftover):
        // the same defect class on crossbow and sling — the volley
        // and dry lines also branch on _isCrossbow / _isSling so a
        // crossbow reads as a crossbow (crank / bolt) and a sling as
        // a sling (whirl / stone). Bow lines survive byte-identical
        // for bows (the else branch). Narration only: shots, hit
        // chance, damage and ammo spend are untouched. Default ON,
        // no env gate.
        var _isGun = (_rwId === 'searcaster');
        var _isCrossbow = (_rwId === 'crossbow');
        var _isSling = (_rwId === 'sling' || _rwId === 'phase_sling');
        if (_w && _ammoId) {
          var _range = _w.range || 3;
          var _rBonus = (_w.bonus || 0);
          var _wbR = Math.round(_rBonus / 2);
          // count the villager's own ammo (entries carry {itemId, units})
          var _ammoIdx = [];
          var _ammoN = 0;
          var _vitems = vp.items || [];
          for (var _ai = 0; _ai < _vitems.length; _ai++) {
            var _ent = _vitems[_ai], _eid = null, _mat = null, _u = 1;
            if (typeof _ent === 'string') { _eid = _ent; }
            else if (_ent) { _eid = _ent.itemId || _ent.id; _mat = _ent.material; _u = _ent.units || 1; }
            if (_eid === _ammoId || _mat === _ammoId) { _ammoIdx.push(_ai); _ammoN += _u; }
          }
          _cfAmmoBefore = _ammoN;
          var _maxShots = clamp(1 + Math.floor(_range / Math.max(1, mSpeed)), 1, 4);
          var _shots = Math.min(_ammoN, _maxShots);
          // CELLGATE (sim-cellgate-a, finding #2599): a searcaster lead
          // holds fire below wave 4 — the bundle's cells survive the
          // first low-wave fight. Env-gated: CELLGATE=1. Other weapons
          // are untouched; a cell-less gun still says "no fusion cells"
          // (that line lives in the _shots < 1 branch below, which is
          // why the hold needs cells to save).
          // CELLGATE_FLOOR (sim-cellgate-floor-b, finding line 2716):
          // CELLGATE_FLOOR=N moves the hold's wave floor (default 4 =
          // current behavior when unset; N clamped to 1..5, anything
          // else falls back to 4). CELLGATE=1 is still required — the
          // floor alone never gates anything. The hold line names the
          // live floor, so a wave-3 hold under floor 3 reads "below
          // wave 3". No default flip in this arm: unset means floor 4.
          var _cgFloor = 4;
          try { var _cgF = parseInt(process.env.CELLGATE_FLOOR, 10); if (_cgF >= 1 && _cgF <= 5) _cgFloor = _cgF; } catch (e2) {}
          var _cgHold = false;
          try { _cgHold = (typeof process !== 'undefined' && process.env && process.env.CELLGATE === '1') && _rwId === 'searcaster' && wave < _cgFloor && _ammoN > 0; } catch (e2) {}
          if (_cgHold) {
            rec.log.push(vName + ' holds the Searcaster — the beast is below wave ' + _cgFloor + ', and the cells are saved for harder prey.');
            rec.volley = { shots: 0, hits: 0, dmg: 0, ammoLeft: _ammoN };
          } else if (_shots < 1) {
            // #2593 (sim-speargate-a): name the weapon's ACTUAL ammo —
            // a searcaster takes fusion cells, a crossbow bolts, a sling
            // stones — not "arrows" for all of them. The plural comes
            // from the ammo item's own data name (Arrow -> arrows,
            // Crossbow bolt -> crossbow bolts, Stone -> stones, Fusion
            // cell -> fusion cells); unknown ammo falls back to "arrows".
            var _ammoName = 'arrows';
            try {
              for (var _di3 = 0; _di3 < (this.data.items || []).length; _di3++) {
                if (this.data.items[_di3].id === _ammoId) {
                  var _an = String(this.data.items[_di3].name || _ammoId).toLowerCase();
                  if (_an) _ammoName = _an + 's';
                  break;
                }
              }
            } catch (e) {}
            if (_isGun) {
              rec.log.push(vName + ' has ' + (_rdef.name || 'a gun') + ' but no ' + _ammoName + ' — the trigger clicks on nothing.');
            } else if (_isCrossbow) {
              rec.log.push(vName + ' has ' + (_rdef.name || 'a crossbow') + ' but no ' + _ammoName + ' — the crank clicks on nothing.');
            } else if (_isSling) {
              rec.log.push(vName + ' has ' + (_rdef.name || 'a sling') + ' but no ' + _ammoName + ' — the pouch hangs empty.');
            } else {
              rec.log.push(vName + ' has ' + (_rdef.name || 'a bow') + ' but no ' + _ammoName + ' — the string stays drawn, useless.');
            }
            rec.volley = { shots: 0, hits: 0, dmg: 0, ammoLeft: _ammoN };
          } else {
            var _hitP = clamp(0.85 - 0.06 * _range, 0.35, 0.85);
            var _tracking = 0;
            try { _tracking = (((this.agencyOf(vid) || {}).xp || {})[vid] || {}).tracking || 0; } catch (e) {}
            _hitP += Math.min(0.15, _tracking * 0.005);
            var _vh = 0, _vdmg = 0;
            if (_isGun) {
              rec.log.push(vName + ' sees ' + mPhrase + ' coming and raises the ' + (_rdef.name || 'Searcaster') + ' — the fight opens at range (' + _shots + ' shot' + (_shots === 1 ? '' : 's') + ').');
            } else if (_isCrossbow) {
              rec.log.push(vName + ' sees ' + mPhrase + ' coming and cranks a bolt into place — the fight opens at range (' + _shots + ' shot' + (_shots === 1 ? '' : 's') + ').');
            } else if (_isSling) {
              rec.log.push(vName + ' sees ' + mPhrase + ' coming and whirls the ' + (_rdef.name || 'Sling') + ' — the fight opens at range (' + _shots + ' shot' + (_shots === 1 ? '' : 's') + ').');
            } else {
              rec.log.push(vName + ' sees ' + mPhrase + ' coming and nocks an arrow — the fight opens at range (' + _shots + ' shot' + (_shots === 1 ? '' : 's') + ').');
            }
            for (var _s = 0; _s < _shots; _s++) {
              // spend one ammo, honestly — the quiver empties
              var _spent = false;
              for (var _ki = _ammoIdx.length - 1; _ki >= 0 && !_spent; _ki--) {
                var _ee = _vitems[_ammoIdx[_ki]];
                if (typeof _ee === 'string') { _vitems.splice(_ammoIdx[_ki], 1); _spent = true; }
                else if (_ee) {
                  _ee.units = Math.max(0, (_ee.units || 1) - 1);
                  if (_ee.units <= 0) _vitems.splice(_ammoIdx[_ki], 1);
                  _spent = true;
                }
              }
              _ammoN--;
              if (RR() < _hitP) {
                var _vd = lroll([4 + _wbR, 8 + _wbR]);
                // TIERSTRIKE (sim-gearup-b2): the volley shot scales with
                // the ranged weapon's own tier, not the lead's best tier.
                if (tierStrikeOn && _rdef) { var _tsT = (_rdef.tier || _rdef.lootTier || 1); if (_tsT > 1) _vd = Math.round(_vd * (1 + 0.5 * (_tsT - 1))); }
                members[0].hp -= _vd; rec.mDealt += _vd; _vh++; _vdmg += _vd;
                if (members[0].hp <= 0) members[0].alive = false;
                if (_isGun) {
                  rec.log.push('  the ' + (_rdef.name || 'Searcaster') + ' fires — it takes ' + mPhrase + ' for ' + _vd + ' (' + Math.max(0, members[0].hp) + ' left).');
                } else if (_isCrossbow) {
                  rec.log.push('  loosed — the bolt takes ' + mPhrase + ' for ' + _vd + ' (' + Math.max(0, members[0].hp) + ' left).');
                } else if (_isSling) {
                  rec.log.push('  loosed — the stone takes ' + mPhrase + ' for ' + _vd + ' (' + Math.max(0, members[0].hp) + ' left).');
                } else {
                  rec.log.push('  loosed — it takes ' + mPhrase + ' for ' + _vd + ' (' + Math.max(0, members[0].hp) + ' left).');
                }
              } else {
                if (_isGun) {
                  rec.log.push('  fires wide — the discharge scorches the dirt beside ' + mPhrase + '. (cell spent)');
                } else if (_isCrossbow) {
                  rec.log.push('  loosed wide — the bolt buries itself in the dirt. (spent)');
                } else if (_isSling) {
                  rec.log.push('  loosed wide — the stone skips away into the dirt. (spent)');
                } else {
                  rec.log.push('  loosed wide — the arrow buries itself in the dirt. (spent)');
                }
              }
              if (members[0].hp <= 0) break;
            }
            rec.volley = { shots: _shots, hits: _vh, dmg: _vdmg, ammoLeft: Math.max(0, _ammoN) };
            if (_isGun) {
              rec.log.push(vName + ' lowers the ' + (_rdef.name || 'Searcaster') + ' — ' + mPhrase + ' is on them now. (' + _vh + '/' + _shots + ' hit)');
            } else if (_isCrossbow) {
              rec.log.push(vName + ' lowers the ' + (_rdef.name || 'Crossbow') + ' — ' + mPhrase + ' is on them now. (' + _vh + '/' + _shots + ' hit)');
            } else if (_isSling) {
              rec.log.push(vName + ' lowers the ' + (_rdef.name || 'Sling') + ' — ' + mPhrase + ' is on them now. (' + _vh + '/' + _shots + ' hit)');
            } else {
              rec.log.push(vName + ' lowers the bow — ' + mPhrase + ' is on them now. (' + _vh + '/' + _shots + ' hit)');
            }
          }
        }
      } catch (e) { /* no ranged kit, no volley — the fight starts as before */ }

      // THE VOLLEY CAN END THE FIGHT (Steve 2026-10-13, drive-off at range):
      // the volley hits the lead — if it drops below the pack's break line
      // the pack scatters before contact; if the lead dies, the pack dies
      // with it. A bow should feel like range, not like a club you hold.
      if (members[0].hp <= 0) {
        rec.outcome = 'vKill';
        for (var _vj = 0; _vj < members.length; _vj++) { members[_vj].hp = 0; members[_vj].alive = false; }
        rec.log.push('The lead never reached ' + vName + ' — it fell to the volley, and the pack\'s coordination shatters with it.');
      } else if ((members[0].hp / members[0].maxHp) < mBreak) {
        // FINISHERSIZE (sim-finishersize-a, 2026-11-06): the beast is
        // below its break line at contact — record the meeting for the
        // committed-finish funnel (the analyzer's below-break set).
        // Post-volley HP here; the contact finish below further
        // requires mDealt === 0, i.e. a true untouched meeting.
        rec.fsMetBelowBreak = true;
        rec.fsMeetHp = members[0].hp;
        rec.fsMeetFrac = members[0].hp / members[0].maxHp;
        rec.fsEntryVhpFrac = vHp / vHpMax;
        // CORNERED PARTY HOLD (sim-partyfinish-a, 2026-10-28): a beast
        // already below the break line when a mustered, armed party
        // corners it at the treeline (opts.cornered, set ONLY by
        // lingererSortie) does not get the free zero-round flight —
        // provided nobody has dealt damage yet this fight (rec.mDealt
        // === 0, so a volley drive-off still flees: the bow itself
        // dropped it below the line). The hold lasts exactly one
        // round: the in-round break check after round 1, vFlee, vDie,
        // and every signature path are untouched, and arena (noFlee)
        // fights never reach this branch's hold. Risk-weighted
        // finish (Steve 2026-10-27), not unconditional: the party
        // still has to survive round 1, and a beast the party cannot
        // kill in that round flees after it, as before. Wild chance
        // meetings (cornered unset) keep the free flee exactly.
        var _corneredHold = !!opts.cornered && (opts.allies || 0) >= 1 && wb > 0
          && rec.mDealt === 0 && !opts.noFlee;
        if (_corneredHold) {
          rec.corneredHold = true;
          rec.fsNoCommitWhy = 'cornered';
          rec.log.push(vName + ' and their party have ' + mPhrase + ' cornered at the treeline — broken, but it cannot simply slip away before a blow.');
        } else {
          // CONTACTFINISH (sim-contactfinish-a, 2026-10-31): a beast met
          // already below its break line used to flee for free, and the
          // narration always credited "the bow" — including fighters
          // holding no bow, or a bow with no arrows (spikecontact:
          // 20/20 drive-off lines lie, 13/13 on this arm's baseline
          // band). Two changes in this branch, and nowhere else:
          // (1) HONEST NARRATION, every wave: a remaining drive-off
          // names the weapon actually held, or credits none at all.
          // The old line's shapes ("drove ... off", "broke before it
          // ever closed") are kept so log analyzers still recognize
          // a drive-off; only the false bow credit is removed.
          // (2) THE FINISH STRIKE, wave >= 3 only: when the fighter
          // holds a finish instrument (coordinator decision,
          // spear-counts-as-melee: equipped/carried melee, a spear
          // in the ranged slot — weapon.type 'melee', range 2 — or
          // a ranged weapon with ammoAtContact > 0) and no volley
          // damage has landed (a true contact meeting, mDealt 0),
          // the fighter instead spends one real action — closes
          // and strikes, one plain tactical roll lroll([4+wb, 8+wb])
          // with the engine's own wb fold-in, no ability multipliers,
          // no ally strike, no second strike. If it kills, the
          // beast dies (vKill, pack convention as for a volley
          // kill, same settlement path as any vKill). If it does
          // not kill, the beast flees as before and the fight
          // ENDS — no chase, no continued round. THE BEAST CANNOT
          // HIT BACK: it is already below its break line and
          // turning to run, which is why the old rule gave it a
          // free flight; no round runs, so no monster attack phase
          // exists in this exchange, and the fighter takes no
          // damage from an attempt. The break line, the 60% HP
          // gate, the twoblow rule, chorus-hold, and sealed arenas
          // are all untouched; wave-1/2 meetings keep their outcome
          // and gain only the honest line.
          var _cf = null;
          try {
            var _cfEq = (S.equipment || {});
            var _cfDefs = this.data.items || [];
            var _cfDefOf = function (id) { for (var _di2 = 0; _di2 < _cfDefs.length; _di2++) if (_cfDefs[_di2].id === id) return _cfDefs[_di2]; return null; };
            var _cfIsRanged = function (d) { return !!(_cfEq.isRangedWeapon ? _cfEq.isRangedWeapon(d) : (d && d.weapon && ((d.weapon.range || 1) > 1))); };
            var _cfMeleeEnt = _cfEq.meleeWeaponOf ? _cfEq.meleeWeaponOf(vp, _cfDefs) : (vp.equipped && (vp.equipped.melee || vp.equipped.weapon));
            var _cfMeleeDef = _cfMeleeEnt ? _cfDefOf(_cfMeleeEnt.itemId || _cfMeleeEnt.id) : null;
            var _cfRangedEnt = _cfEq.rangedWeaponOf ? _cfEq.rangedWeaponOf(vp, _cfDefs) : (vp.equipped && vp.equipped.ranged);
            var _cfRangedDef = _cfRangedEnt ? _cfDefOf(_cfRangedEnt.itemId || _cfRangedEnt.id) : null;
            var _cfCarried = null;
            var _cfVitems = vp.items || [];
            // Carried means in the pack but NOT equipped: equipped items
            // also sit in the pack list, and counting them as "carried"
            // would swallow the spear-in-ranged-slot class below (an
            // equipped spear would label 'melee' instead of 'spear').
            var _cfMeleeId = _cfMeleeEnt ? (_cfMeleeEnt.itemId || _cfMeleeEnt.id) : null;
            var _cfRangedId = _cfRangedEnt ? (_cfRangedEnt.itemId || _cfRangedEnt.id) : null;
            for (var _ci = 0; _ci < _cfVitems.length && !_cfCarried; _ci++) {
              var _ce = _cfVitems[_ci];
              var _cid = (typeof _ce === 'string') ? _ce : (_ce && (_ce.itemId || _ce.id));
              if (!_cid || _cid === _cfMeleeId || _cid === _cfRangedId) continue;
              var _cd = _cfDefOf(_cid);
              if (!_cd || !_cd.weapon) continue;
              if (_cd.weapon.type === 'melee' || !_cfIsRanged(_cd)) _cfCarried = _cd;
            }
            if (_cfMeleeDef) _cf = { kind: 'melee', def: _cfMeleeDef };
            else if (_cfCarried) _cf = { kind: 'melee', def: _cfCarried };
            else if (_cfRangedDef && _cfRangedDef.weapon && _cfRangedDef.weapon.type === 'melee') _cf = { kind: 'spear', def: _cfRangedDef };
            else if (_cfRangedDef && _cfAmmoBefore != null && _cfAmmoBefore > 0) _cf = { kind: 'ranged', def: _cfRangedDef };
          } catch (e) { _cf = null; }
          var _cfW = _cf ? String(_cf.def.name || 'a weapon') : null;
          if (_cfW) _cfW = _cfW.charAt(0).toLowerCase() + _cfW.slice(1);
          if (wave >= 3 && _cf && rec.mDealt === 0 && !opts.noFlee && members[0].hp > 0) {
            var _cfVd = lroll([4 + wb, 8 + wb]);
            // TIERSTRIKE (sim-gearup-b2): the finish strike is the lead's
            // own weapon strike — same tier scaling as the round strikes.
            if (tierStrikeOn && gearTierMult !== 1) _cfVd = Math.round(_cfVd * gearTierMult);
            rec.contactFinishAttempted = true;
            rec.contactFinishWeapon = _cf.def.name || null;
            rec.contactFinishInstrument = _cf.kind;
            rec.contactFinishBeastHp = members[0].hp;
            rec.contactFinishDmg = _cfVd;
            members[0].hp -= _cfVd; rec.mDealt += _cfVd;
            if (members[0].hp <= 0) {
              rec.outcome = 'vKill';
              for (var _cj = 0; _cj < members.length; _cj++) { members[_cj].hp = 0; members[_cj].alive = false; }
              rec.contactFinishKill = true;
              rec.log.push(vName + ' does not let it slip away — they close in and strike with the ' + _cfW + ' for ' + _cfVd + ' — ' + mPhrase + ' falls. (Contact finish)');
            } else {
              // FINISHERSIZE (sim-finishersize-a, 2026-11-06): the
              // COMMITTED finish — Steve 2026-10-27, defenders finish a
              // crippled beast they meet if they can, risk-weighted not
              // unconditional. One contact strike cannot finish a 41-HP
              // beast; the fighter (or the party beside them) keeps
              // striking it while they hold above the morale floor. The
              // commit fires only when the kill is in sight: the beast's
              // remaining HP is within three of the proven blow just
              // landed (a 41-HP beast commits at ~29 left; a 125-HP
              // beast at ~113 does not), the fighter is at >= 60% HP,
              // and intent is engage — the twoblow gate's own gates,
              // reused verbatim. The kill, if it comes, comes from real
              // strikes in the following rounds; the 3-round cap (morale
              // section) lapses the commit, and the 40% companion floor
              // still ends the fight below it. No RNG drawn here, no
              // state written beyond the fight record.
              var _fsTail = members[0].hp <= 3 * _cfVd;
              var _fsHpOk = (vHp / vHpMax) >= 0.60;
              var _fsIntentOk = rec.intent === 'engage';
              if (_fsTail && _fsHpOk && _fsIntentOk) {
                rec.committedFinish = true; rec.committedFinishKind = 'met-below-break';
                rec.fsCommitMhp = members[0].hp; rec.fsCommitStrike = _cfVd; rec.fsCommitRounds = 0;
                rec.log.push(vName + ' sees it — ' + mPhrase + ' is broken and close enough to finish. They hold the line to end it. (Committed finish, met-below-break)');
              } else if (!_fsTail) { rec.fsNoCommitWhy = 'above-tail'; }
              else if (!_fsHpOk) { rec.fsNoCommitWhy = 'low-hp'; }
              else if (!_fsIntentOk) { rec.fsNoCommitWhy = 'intent'; }
              if (mCanFlee && !rec.committedFinish) {
                rec.outcome = 'mFlee';
                rec.log.push(vName + ' closes in and strikes with the ' + _cfW + ' for ' + _cfVd + ' (' + members[0].hp + ' left) — but ' + mPhrase + ' breaks away all the same.');
              } else if (mCanFlee) {
                rec.log.push(vName + ' closes in and strikes with the ' + _cfW + ' for ' + _cfVd + ' (' + members[0].hp + ' left) — it tries to break away, but ' + vName + ' is on it and does not let go. (Committed finish)');
              } else {
                // MONSTER COMMITMENT (Steve 2026-11-02): a committed beast
                // takes the finish strike and stays — the fight proceeds
                // to rounds, no outcome set.
                rec.log.push(vName + ' closes in and strikes with the ' + _cfW + ' for ' + _cfVd + ' (' + members[0].hp + ' left) — but ' + mPhrase + ' holds its ground, wounded, and still coming. (Committed)');
              }
            }
          } else if (_cf) {
            // FINISHERSIZE: the contact finish did not fire — name why.
            if (!rec.fsNoCommitWhy) rec.fsNoCommitWhy = (wave < 3) ? 'wave' : (rec.mDealt !== 0 ? 'volley-damage' : 'arena');
            if (mCanFlee) {
              rec.outcome = 'mFlee';
              rec.log.push(vName + ' drove ' + mPhrase + ' off with the ' + _cfW + ' — it broke before it ever closed.');
            } else {
              rec.log.push(vName + ' drove at ' + mPhrase + ' with the ' + _cfW + ' — it staggers, holds its ground, and keeps coming. (Committed)');
            }
          } else {
            // FINISHERSIZE: no finish instrument held — name why.
            if (!rec.fsNoCommitWhy) rec.fsNoCommitWhy = (wave < 3) ? 'wave' : 'no-instrument';
            if (mCanFlee) {
              rec.outcome = 'mFlee';
              rec.log.push(vName + ' drove ' + mPhrase + ' off — it broke before it ever closed.');
            } else {
              rec.log.push(vName + ' drove at ' + mPhrase + ' — it staggers, holds its ground, and keeps coming. (Committed)');
            }
          }
        }
      }

      // ---- rounds ----
      // RISK TOLERANCE (Steve 2026-10-09): flee is a SITUATIONAL decision, not
      // a flat HP line. "Maybe die today or definitely die tomorrow" — after
      // day 7 the System taught them the waves only get harder, so they hold
      // longer. Armed villagers trust their gear; allies nearby steady them.
      // Nobody's damage or stats change — hand to hand is supposed to be hard.
      // Death packs are just where gear logically ends up, never a goal.
      var vBreak = clamp(0.5 - Math.min(0.3, bravery * 0.015) - (temper === 'bold' ? 0.1 : 0) + (temper === 'cautious' ? 0.1 : 0), 0.15, 0.6);
      // Phase 5: shared fighterState bends the morale floor the same way TB
      // bends fleeLine — personal know.fought / fear / confidence, not a
      // second private formula. Curve.fleeLine is the shared "do I run?"
      // depth; vBreak still absorbs gear/ally/day hold bonuses below.
      var _fsMorale = rec._fighterState || null;
      try {
        if (!_fsMorale && this.fighterState) {
          _fsMorale = this.fighterState(vid, { foeId: mdef.id, noFlee: !!opts.noFlee });
          rec._fighterState = _fsMorale;
        }
      } catch (e) { _fsMorale = null; }
      if (_fsMorale && _fsMorale.curve && _fsMorale.curve.fleeLine != null) {
        // Blend: keep situational hold math, anchor the floor on the shared curve.
        // The shared curve can make a fighter more careful, never less: the
        // blend only raises the break point (see fighterState SURVIVAL FLOOR).
        var _rawLine = _fsMorale.curve.rawLine != null ? _fsMorale.curve.rawLine : _fsMorale.curve.fleeLine;
        vBreak = clamp(Math.max(vBreak, (vBreak + _rawLine) / 2), 0.15, 0.6);
      }
      var holdBonus = 0;
      if (wb > 0) holdBonus += 0.08;                        // armed: trust the gear
      var allies = Math.max(0, opts.allies || 0);
      // ALLYSLOT3 (sim-allyslot3-b, finding #2515): the engine slice
      // follows the sense — 3 only when the flag is on (the sense only
      // ever returns a 3rd id for a launched quad). Off-mode this is
      // exactly the old slice(0, 2).
      var _slot3Cap = 2;
      try { if (typeof process !== 'undefined' && process.env && process.env.ALLYSLOT3 === '1') _slot3Cap = 3; } catch (e) {}
      var allyVids = (opts.allyVids || []).slice(0, _slot3Cap);
      // FLEDKIND (w13, lead 2026-12-24): someone who fled this kind of beast
      // hopeless today does not join a fight with it again today, unless it
      // comes to Haven.
      try {
        if (mdef && mdef.id && typeof this.fledKindToday === 'function' && !(this.fightAtHaven && this.fightAtHaven(vid))) {
          var _fkMid = mdef.id, _fkSelf = this;
          var _fkKeep = allyVids.filter(function (id) { return !_fkSelf.fledKindToday(id, _fkMid); });
          if (_fkKeep.length !== allyVids.length) {
            rec.fledKindStayed = allyVids.length - _fkKeep.length;
            allies = Math.max(0, allies - rec.fledKindStayed);
            allyVids = _fkKeep;
          }
        }
      } catch (e) { console.warn('[fieldFight] fled kind', e); }
      holdBonus += Math.min(0.12, allies * 0.04);            // allies nearby steady them
      // PARTY-BOND (2026-10-12): bond with the people beside you steadies
      // further — earned, not given. Capped; the ward's village pool stacks.
      try {
        if (typeof this.bondCombatBonus === 'function' && vid && vid !== 'player') {
          var _bb = this.bondCombatBonus(vid, allyVids);
          if (_bb > 0.02) {
            var _an = 'your people';
            try {
              var _fa0 = (opts.foreignAllies || {})[allyVids[0]];
              _an = (_fa0 && _fa0.name) || (this.displayName ? this.displayName(allyVids[0]).split(' ')[0] : 'your people');
            } catch (e2) {}
            rec.log.push(vName + ' and ' + _an + ' have bled together — it steadies them.');
          }
          holdBonus += _bb;
        }
        if (typeof this.villageBondBonus === 'function') holdBonus += this.villageBondBonus();
      } catch (e) {}
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      if (day >= 7) holdBonus += 0.08;                       // post-System desperation
      if (gpF && gpF.holdBonus) holdBonus += gpF.holdBonus;  // RALLY AURA held (godpath.js)
      var _bareBreak = clamp(vBreak - holdBonus + ((gpF && gpF.holdBonus) || 0), 0.05, 0.6); // where they'd break without it
      vBreak = clamp(vBreak - holdBonus, 0.05, 0.6);
      // PARTY-UP (Steve 2026-10-09): when the trajectory turns hopeless and
      // help is near, they shout instead of scattering. One ally answers per
      // fight — a second pair of hands, off-balance, exposed (no armor).
      // FIGHTALLY2 (sim-fightallycap-b, 2026-11-17, finding #2496): the
      // second ally slot. The fight engine used to model ONE ally
      // (allyVid/allyHp) — a 4th party member travelled but could never
      // join a fight. With FIGHTALLY2=1 a second companion can join and
      // fight alongside the first, with their own body, gear, and wound
      // settlement. Env-gated default-OFF: in the browser `process` is
      // undefined, so the flag is never on there; with it unset every
      // branch below is unreachable and no new RNG is drawn (off-mode
      // is byte-identical to the single-ally engine).
      var ally2On = false;
      try { ally2On = (typeof process !== 'undefined' && process.env && process.env.FIGHTALLY2 === '1'); } catch (e) { ally2On = false; }
      var ally2In = false, ally2Hp = 0, ally2Max = 70, ally2Vid = null, ally2Name = 'Someone';
      var ally2EntryHp = 0, ally2Wb = null, ally2Armor = 0, ally2StrikeMult = 1, ally2TierMult = 1, ally2Called = false;
      // ALLYSLOT3 (sim-allyslot3-b, finding #2515): the third ally slot.
      // Same shape as the second slot (own body, gear, wound settlement),
      // gated on ALLYSLOT3=1. The slot only ever fills from a launched
      // quad — the sense returns a 3rd id only for one — so a third
      // ally here is always a launch companion, never a bystander.
      // Off-mode (ally3On false) every branch below is unreachable and
      // no new RNG is drawn (byte-identical to the two-ally engine).
      var ally3On = false;
      try { ally3On = (typeof process !== 'undefined' && process.env && process.env.ALLYSLOT3 === '1'); } catch (e) { ally3On = false; }
      var ally3In = false, ally3Hp = 0, ally3Max = 70, ally3Vid = null, ally3Name = 'Someone';
      var ally3EntryHp = 0, ally3Wb = null, ally3Armor = 0, ally3StrikeMult = 1, ally3TierMult = 1, ally3Called = false;
      var helpCalled = false, allyIn = false, allyHp = 0;
      // JOINENDLINES (sim-joinendlines-a, 2026-10-29): true only when the
      // hopeless-shout branch below fired this fight — NOT for
      // allyFromStart joins (helpCalled is set by both paths). The two
      // narration-only end lines below gate on this flag, so unjoined
      // and allyFromStart endings were byte-unchanged by that arm;
      // SOLOENDLINES (sim-soloendlines-a) adds the matching solo lines
      // in the same two branches, gated on !shoutJoined && !allyFromStart.
      var shoutJoined = false;
      var wardCarries = [];
      var allyMax = 70, allyVid = null, allyName = 'Someone';
      // FIELD-WOUND CARRYOVER (tackle-wound2, 2026-10-27): a field-fight ally
      // is a real villager body, not a fixed 70-health extra. A Haven ally
      // enters at their real village.health (default 100, the game's usual
      // default for a villager with no health entry) so the wounds they take
      // are wounds to that body — and at the fight's end the surviving
      // ally's wounds settle through the same once-only sealed record the
      // lead uses, so they carry into whatever fight comes next, including
      // turn-based fights (whose entry already reads village.health).
      // Foreign allies keep the old 70 body: their health lives in another
      // village, not in village.health, so there is nothing honest to carry.
      // This is a Muse call under standing intent (villagers follow the
      // same rules as the player), NOT a Steve ruling — Steve can overrule it.
      var allyEntryHp = 0;
      // WINFIELD-DMG (2026-11-03): the ally's real gear, computed at join
      // (same entry gear-up the leader gets, acquire=false). Null = no
      // villager record (foreign ally) — those keep the old flat strike
      // and no armor, since there is no gear to read. allyStrikeMult is
      // the ally's own fed/held strike multiplier (the leader's strikes
      // pass through GPf.fieldStrike and pick up the fed overcharge
      // x1.3; the ally's never did, so an equally fed ally hit at x1.0).
      // Read from the ally's own fieldBegin state — numbers only, no
      // counter consumption (no harry/birds side effects borrowed
      // from the leader's state).
      var allyWb = null, allyArmor = 0, allyStrikeMult = 1, allyTierMult = 1;
      // FIGHTALLY2: allyGear used to write the single ally's gear into
      // shared closure vars — a second call would have overwritten the
      // first ally's numbers. It now RETURNS the gear read ({wb, armor,
      // strikeMult} or null for a foreign ally / no villager record, who
      // keeps the old flat strike and no armor), and each join site
      // assigns it to its own ally's vars. Same reads, same values.
      var allyGear = function (id) {
        try {
          if ((opts.foreignAllies || {})[id]) return null;
          if (_G.villagerGearUp) _G.villagerGearUp(id, false);
          var ap = ((_G.data.villagers || []).find(function (x) { return x.id === id; }) ||
                    (_G.data.background_survivors || []).find(function (x) { return x.id === id; })) || null;
          if (!ap) return null;
          var _wb = 0, _armor = 0, _mult = 1, _tier = 1, _tierMult = 1;
          if (S.equipment && S.equipment.weaponBonusOf)
            _wb = Math.round(((S.equipment.weaponBonusOf(ap, _G.data.items, 'melee') || 0) +
                                 (S.equipment.weaponBonusOf(ap, _G.data.items, 'ranged') || 0)) / 2);
          else _wb = 0;
          // TIERSTRIKE (sim-gearup-b2): the ally's own best-weapon tier,
          // same rule as the lead (def.tier || def.lootTier || 1).
          try {
            var _tDefs = _G.data.items || [];
            var _tDefOf = function (id) { for (var _tdi = 0; _tdi < _tDefs.length; _tdi++) if (_tDefs[_tdi].id === id) return _tDefs[_tdi]; return null; };
            var _tTierOf = function (ent) { if (!ent) return 1; var _td = _tDefOf(ent.itemId || ent.id); if (!_td) return 1; return (_td.tier || _td.lootTier || 1); };
            var _tEq = ap.equipped || {};
            _tier = Math.max(_tTierOf(_tEq.melee || _tEq.weapon), _tTierOf(_tEq.ranged));
            _tierMult = 1 + 0.5 * (_tier - 1);
          } catch (e) {}
          if (S.equipment && S.equipment.armorOf) _armor = S.equipment.armorOf(ap, _G.data.items) || 0;
          try {
            var _aAbs = [];
            if (typeof _G.npcHasAbility === 'function')
              _aAbs = (typeof _G.npcOwnedIds === 'function') ? _G.npcOwnedIds(id)
                : (((_G.state.village || {}).npcAbilities || {})[id] || []).slice();
            if (GPf && GPf.fieldBegin) {
              var _aGp = GPf.fieldBegin(_G, id, _aAbs);
              if (_aGp) _mult = ((_aGp.strikeMult || 1) * (_aGp.power || 1));
            }
          } catch (e) {}
          return { wb: _wb, armor: _armor, strikeMult: _mult, tierMult: _tierMult, tier: _tier };
        } catch (e) { return null; }
      };
      // anyAllyLive(): FIGHTALLY2 — "someone stands beside them" reads
      // either slot. Off-mode (ally2On false) this is exactly the old
      // ally1 check.
      var anyAllyLive = function () {
        return (allyIn && allyHp > 0) || (ally2On && ally2In && ally2Hp > 0) || (ally3On && ally3In && ally3Hp > 0);
      };
      // liveAllyName(): the standing ally's name for the shared-stance
      // lines (shield wall, rally) — the first slot when it stands.
      var liveAllyName = function () {
        if (allyIn && allyHp > 0) return allyName;
        if (ally2On && ally2In && ally2Hp > 0) return ally2Name;
        if (ally3On && ally3In && ally3Hp > 0) return ally3Name;
        return allyName;
      };
      // LEADSHIELD2 shape check (record-only): lead alive <=40 HP
      // beside a live in-fight ally of strictly higher tier
      // multiplier. Ally HP superiority is eligibility, not shape.
      // Called at door-join entry, monster-phase blow resolution,
      // morale entry (catches wounded-by-the-blow then flee before
      // the next monster phase), and fight close.
      var _lsNoteShape = function () {
        try {
          if (rec.leadShield.shapeWounded) return;
          if (!(vHp > 0 && vHp <= 40)) return;
          if ((allyIn && allyHp > 0 && allyTierMult > gearTierMult) ||
              (ally2On && ally2In && ally2Hp > 0 && ally2TierMult > gearTierMult) ||
              (ally3On && ally3In && ally3Hp > 0 && ally3TierMult > gearTierMult))
            rec.leadShield.shapeWounded = true;
        } catch (e) {}
      };
      var allyBody = function (id) {
        try {
          if ((opts.foreignAllies || {})[id]) return { entry: 70, max: 70 };
          var hv = ((_G.state.village || {}).health || {})[id];
          if (hv === undefined || hv === null) return { entry: 100, max: 100 };
          var e = Number(hv);
          if (!Number.isFinite(e) || e <= 0) return { entry: 100, max: 100 };
          return { entry: e, max: Math.max(100, e) };
        } catch (e) { return { entry: 70, max: 70 }; }
      };
      // AID (comms 2026-10-10): allied parties already at the door join from
      // round 1 — they came to fight, not to watch. A new combatant, same as
      // the hopeless-branch ally below.
      // A volley can end it before anybody is in reach: then they came, and
      // stood ready, and there was nothing left to charge.
      var _doorLate = ' is already at the door, and it is over before they can close.';
      var _doorLate2 = ' is already at the door too, and never gets to swing.';
      if (opts.allyFromStart && allies > 0 && allyVids.length) {
        helpCalled = true; allyIn = true;
        allyVid = allyVids.shift(); allies--;
        var _ab0 = allyBody(allyVid); allyHp = _ab0.entry; allyMax = _ab0.max; allyEntryHp = _ab0.entry;
        rec.allyTakenP4 = 0; rec.allyTakenReal = 0; // FIGHTBLEND-B/REALARMOR: a new ally starts new parallel totals.
        var _g0 = allyGear(allyVid);
        if (_g0) { allyWb = _g0.wb; allyArmor = _g0.armor; allyStrikeMult = _g0.strikeMult; allyTierMult = _g0.tierMult || 1; }
        // FIGHTALLY2: with the second slot on, the second ally at the
        // door charges in too — same body/gear read, same trust bump,
        // same "already at the door" line. Off-mode this block never
        // runs (ally2On false) and the single join above is untouched.
        if (ally2On && allies > 0 && allyVids.length) {
          ally2Called = true; ally2In = true;
          ally2Vid = allyVids.shift(); allies--;
          var _ab0b = allyBody(ally2Vid); ally2Hp = _ab0b.entry; ally2Max = _ab0b.max; ally2EntryHp = _ab0b.entry;
          rec.ally2TakenP4 = 0; rec.ally2TakenReal = 0;
          var _g0b = allyGear(ally2Vid);
          if (_g0b) { ally2Wb = _g0b.wb; ally2Armor = _g0b.armor; ally2StrikeMult = _g0b.strikeMult; ally2TierMult = _g0b.tierMult || 1; }
          try {
            var _fa0b = (opts.foreignAllies || {})[ally2Vid];
            ally2Name = (_fa0b && _fa0b.name) || opts.allyName || refName(ally2Vid);
          } catch (e) {}
          rec.ally2Vid = ally2Vid;
          rec.ally2Joined = true;
          rec.log.push(ally2Name + (rec.outcome ? _doorLate2 : ' is already at the door too — charges in with ' + vName + '!'));
          try { if (this.bumpTrust) this.bumpTrust(ally2Vid, 1); } catch (e) {}
        }
        // ALLYSLOT3: with the third slot on, the third ally at the door
        // charges in too — same body/gear read, same trust bump, same
        // "already at the door" line. Off-mode this block never runs.
        if (ally3On && allies > 0 && allyVids.length) {
          ally3Called = true; ally3In = true;
          ally3Vid = allyVids.shift(); allies--;
          var _ab0c = allyBody(ally3Vid); ally3Hp = _ab0c.entry; ally3Max = _ab0c.max; ally3EntryHp = _ab0c.entry;
          rec.ally3TakenP4 = 0; rec.ally3TakenReal = 0;
          var _g0c = allyGear(ally3Vid);
          if (_g0c) { ally3Wb = _g0c.wb; ally3Armor = _g0c.armor; ally3StrikeMult = _g0c.strikeMult; ally3TierMult = _g0c.tierMult || 1; }
          try {
            var _fa0c = (opts.foreignAllies || {})[ally3Vid];
            ally3Name = (_fa0c && _fa0c.name) || opts.allyName || refName(ally3Vid);
          } catch (e) {}
          rec.ally3Vid = ally3Vid;
          rec.ally3Joined = true;
          rec.log.push(ally3Name + (rec.outcome ? _doorLate2 : ' is already at the door too — charges in with ' + vName + '!'));
          try { if (this.bumpTrust) this.bumpTrust(ally3Vid, 1); } catch (e) {}
        }
        try {
          var _fa0 = (opts.foreignAllies || {})[allyVid];
          allyName = (_fa0 && _fa0.name) || opts.allyName || refName(allyVid);
        } catch (e) {}
        rec.calledHelp = true;
        rec.allyVid = allyVid;
        rec.log.push(allyName + (rec.outcome ? _doorLate : ' is already at the door — charges in with ' + vName + '!'));
        try { if (this.bumpTrust) this.bumpTrust(allyVid, 1); } catch (e) {}
      }
      _lsNoteShape(); // LEADSHIELD2: entry shape (door party, wounded lead)
      // DMGPIN (sim-dmgpin-b, finding #2605/#2619): a pinned quad
      // strikes as one unit. The gate is computed ONCE, here, after
      // the door block and before the round loop — so only a FULL
      // pinned trio that entered AT THE DOOR qualifies (a trio that
      // joins later through the shout ladder never sees this flag:
      // allyVid/ally2Vid/ally3Vid are null until the door sets them).
      // Wave-gated to wave >= 4: the lever's question is the wave-4+
      // door kill, and the canon-anchored wave-1 duel balance ("fair,
      // not free") is never touched. Env-gated, OFF by default: in
      // the browser `process` is undefined, so the flag is never on
      // there; with it unset this block is unreachable and no new
      // RNG is drawn (off-mode is byte-identical). DMGPIN without
      // PINQUAD is inert by construction — pinnedQuadAllies returns
      // [] when the pin is off, so the trio can never match.
      var dmgPinOn = false;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.DMGPIN === '1' &&
            mdef && ((mdef.wave | 0) >= 4) && typeof this.pinnedQuadAllies === 'function') {
          var _dmgPin = this.pinnedQuadAllies(vid) || [];
          dmgPinOn = _dmgPin.length === 3 && allyVid === _dmgPin[0] && ally2Vid === _dmgPin[1] && ally3Vid === _dmgPin[2];
        }
      } catch (e) { dmgPinOn = false; }
      // DMGPIN: the once-per-fight narration for the coordinated
      // strikes, in the same shape as the blooded line.
      var dmgPinTell = function () {
        if (!rec.dmgPinTold) {
          rec.dmgPinTold = true;
          rec.log.push('The pinned quad fights as one — every strike lands with the unit\'s weight behind it. (Coordinated strikes x2)');
        }
      };
      // DOORFLEE2 (sim-doorflee2-b, finding #2619): the staying lever's
      // gate, computed ONCE here beside DMGPIN, on the same terms —
      // only a FULL pinned trio that entered AT THE DOOR qualifies
      // (a trio that joins later through the shout ladder never sees
      // this flag: allyVid/ally2Vid/ally3Vid are null until the door
      // sets them). Wave-gated >= 4 and door-gated on
      // opts.allyFromStart. Env-gated, OFF by default: in the
      // browser `process` is undefined, so the flag is never on
      // there; with it unset the hold below is unreachable and no
      // new RNG is drawn (off-mode is byte-identical). This REPLACES
      // the DOORFLEE hold (sim-doorflee-b pilot NO-GO: the
      // leader-next-round guard let the leader survive one round
      // and die two rounds later — 3 hold deaths on 8 held doors).
      // The DOORFLEE2 hold keeps only the leader-survival rule
      // below; the DOORFLEE env flag is no longer read.
      var doorflee2On = false, doorFlee2Quad = false;
      try {
        doorflee2On = (typeof process !== 'undefined' && process.env && process.env.DOORFLEE2 === '1');
        if (doorflee2On && mdef && ((mdef.wave | 0) >= 4) && opts.allyFromStart && typeof this.pinnedQuadAllies === 'function') {
          var _df2Pin = this.pinnedQuadAllies(vid) || [];
          doorFlee2Quad = _df2Pin.length === 3 && allyVid === _df2Pin[0] && ally2Vid === _df2Pin[1] && ally3Vid === _df2Pin[2];
        }
      } catch (e) { doorflee2On = false; doorFlee2Quad = false; }
      // FLEEGUARD (sim-fleeguard-b, finding #2602): the live-numbers
      // guard on the hopeless read, generalized from the DOORFLEE2
      // door hold to every wild wave-4+ fight. The hopeless read
      // judges the fight as if the leader wore protection 4 — on the
      // measured band leads wear protection 27–37, so the imagined
      // damage runs ~3x the real damage and a party that is winning
      // on live numbers reads as hopeless and runs (sharpest case:
      // monster 0.8 rounds from death, lead 5.7 rounds from dropping,
      // still fled). The guard re-reads the SAME race on live
      // numbers below, only while the P4 read actually said hopeless.
      // Wave-gated >= 4 (the measured band; wave 1–3 balance never
      // touched). Env-gated, OFF by default: in the browser `process`
      // is undefined, so the flag is never on there; with it unset
      // the hold below is unreachable and no new RNG is drawn
      // (off-mode is byte-identical). It does NOT replace DOORFLEE2:
      // a pinned door quad that DOORFLEE2 already held has hopeless
      // false by the time this block runs, so the two never stack.
      var fleeguardOn = false;
      try {
        fleeguardOn = (typeof process !== 'undefined' && process.env && process.env.FLEEGUARD === '1') && mdef && ((mdef.wave | 0) >= 4);
      } catch (e) { fleeguardOn = false; }
      // HYPOFLOOR (sim-hypofloor-b, finding #2619): floor each
      // fighter's hypothetical HP at 0 in the P4 morale pool, on the
      // same terms as DOORFLEE2 — only a FULL pinned trio that
      // entered AT THE DOOR qualifies (a trio that joins later
      // through the shout ladder never sees this flag:
      // allyVid/ally2Vid/ally3Vid are null until the door sets
      // them). Wave-gated >= 4 and door-gated on
      // opts.allyFromStart. The P4 read imagines protection 4, so a
      // geared leader's hypothetical HP goes deeply negative after
      // a few rounds and drags the whole quad's pooled survival
      // below the kill horizon even when the quad is winning on
      // live numbers — the record fields already floor the same
      // hypothetical HP at 0 for reporting (vHpHypoLeft below);
      // the floor extends that convention into the decision. The
      // floor attacks the flee at its source (the misread) while
      // the DOORFLEE2 hold catches the fights that still read
      // hopeless even floored — the caution from doorflee-b §1 is
      // why the two ship together, not the floor alone (floored
      // rtd ~7.8 vs a 9.7-round kill horizon on 106830 d105).
      // Env-gated, OFF by default: in the browser `process` is
      // undefined, so the flag is never on there; with it unset the
      // pool below is byte-identical and no new RNG is drawn.
      // Independent of DOORFLEE2: its own flag, so the proof can
      // isolate the floor from the hold.
      var hypoFloorOn = false, hypoFloorQuad = false;
      try {
        hypoFloorOn = (typeof process !== 'undefined' && process.env && process.env.HYPOFLOOR === '1');
        if (hypoFloorOn && mdef && ((mdef.wave | 0) >= 4) && opts.allyFromStart && typeof this.pinnedQuadAllies === 'function') {
          var _hfPin = this.pinnedQuadAllies(vid) || [];
          hypoFloorQuad = _hfPin.length === 3 && allyVid === _hfPin[0] && ally2Vid === _hfPin[1] && ally3Vid === _hfPin[2];
        }
      } catch (e) { hypoFloorOn = false; hypoFloorQuad = false; }
      // ABILITY — TRIPWIRE (lootabilities Arm 4): the card is strung BEFORE
      // the monster moves ("the next monster that moves is stunned"). A
      // field fight has no approach march to model, so the wire is strung
      // as the fight opens and the monster's first attack phase is the
      // one it eats: abStun 1, exactly the tactical stun, paid at the
      // card's 40 kcal.
      if (vHasAb('tripwire') && ffCanPay(ffKcal('tripwire', 'string'))) {
        ffPay(ffKcal('tripwire', 'string'));
        abStun += 1;
        ffFired('tripwire');
        rec.log.push(vName + ' had strung a wire at ankle height before it closed — the first rush will eat dirt. (Tripwire)');
      }
      // TWOBLOW (sim-twoblow-a, 2026-10-31): the lead's last two
      // proven strikes this fight (vd > 0, lead-strike else-branch
      // only — volley, ambush opening, shoulder-check collision and
      // ally strikes never enter), plus this round's struck flag.
      var twoblowLast = [];
      var vStruckThisRound = false;
      // CHORUS-HOLD (sim-chorus-a, 2026-10-31): whether this round's
      // villager action was a downbeat dance. Reset each round;
      // set in the dance trick branch. Read at the break check,
      // where rec.trickDance has already been cleared.
      var dancedThisRound = false;
      // FINISHLOG (2026-11-05): per-round close helper. _flStart holds the
      // round-open snapshot; _flCloseRound pushes one entry per round with
      // end-of-round HPs and that round's damage/tricks/abilities.
      // Record-only: no RNG, no state writes, no outcome reads. When
      // FINISHLOG_OFF=1 the capture is skipped entirely.
      var _flOn = true;
      try { _flOn = !(this.finishLogOff && this.finishLogOff()); } catch (e) { _flOn = true; }
      var _flStart = null;
      var _flCloseRound = function () {
        try {
          if (!_flOn || !_flStart) return;
          var _last = rec.roundsDetail[rec.roundsDetail.length - 1];
          if (_last && _last.round === _flStart.round) return;
          var _allyTakenNow = (allyEntryHp > 0) ? Math.max(0, allyEntryHp - Math.max(0, allyHp)) : 0;
          // FIGHTALLY2: the second ally's per-round taken, same shape.
          var _ally2TakenNow = (ally2EntryHp > 0) ? Math.max(0, ally2EntryHp - Math.max(0, ally2Hp)) : 0;
          // ALLYSLOT3: the third ally's per-round taken, same shape.
          var _ally3TakenNow = (ally3EntryHp > 0) ? Math.max(0, ally3EntryHp - Math.max(0, ally3Hp)) : 0;
          var _mHpTotal = 0;
          for (var _mi = 0; _mi < members.length; _mi++) _mHpTotal += Math.max(0, members[_mi].hp);
          rec.roundsDetail.push({
            round: _flStart.round,
            vHpStart: _flStart.vHp, mHpStart: _flStart.mHp, allyHpStart: _flStart.allyHp,
            ally2HpStart: _flStart.ally2Hp,
            ally3HpStart: _flStart.ally3Hp,
            vHpEnd: Math.max(0, vHp), mHpEnd: Math.max(0, members[0].hp), allyHpEnd: (allyEntryHp > 0 ? allyHp : null),
            ally2HpEnd: (ally2EntryHp > 0 ? ally2Hp : null),
            ally3HpEnd: (ally3EntryHp > 0 ? ally3Hp : null),
            mHpTotalEnd: _mHpTotal,
            dealt: rec.mDealt - _flStart.mDealt, taken: rec.vTaken - _flStart.vTaken,
            allyDealt: rec.allyDealt - _flStart.allyDealt, allyTaken: _allyTakenNow - _flStart.allyTaken,
            ally2Dealt: rec.ally2Dealt - (_flStart.ally2Dealt || 0), ally2Taken: _ally2TakenNow - (_flStart.ally2Taken || 0),
            ally3Dealt: rec.ally3Dealt - (_flStart.ally3Dealt || 0), ally3Taken: _ally3TakenNow - (_flStart.ally3Taken || 0),
            abilities: (rec.ffFired || []).slice(_flStart.ffN),
            tricks: (rec.trickLog || []).slice(_flStart.trickN),
          });
        } catch (e) {}
      };
      // Damage dealt before round 1 (opening volley / closing strike):
      // the per-round deltas sum to damageDealt minus this, stated here so
      // the books balance without re-deriving the volley.
      if (_flOn) rec.flPreRoundDealt = rec.mDealt;
      if (GPf && GPf.fieldFeud && !rec.outcome) abStun += GPf.fieldFeud(mdef.id, members, rec.log); // a quarrel left over from last time
      for (var round = 1; round <= MAX_ROUNDS && !rec.outcome; round++) {
        rec.rounds = round;
        // FINISHERSIZE (sim-finishersize-a, 2026-11-06): the commit's
        // 3-round cap is decided here, at the top of the round, before
        // anyone acts — a lapsed commit never buys another strike.
        // fsCommitRounds counts rounds already held under the commit
        // (incremented at the break check below); at the top of the
        // 4th held round the commit lapses and normal morale decides.
        // Once-only (!fsLapsed): if twoblow later re-commits the
        // fighter, that is twoblow's rule working, not this commit
        // re-forming — the lapse line must not repeat every round.
        if (rec.committedFinish && rec.committedFinishKind === 'met-below-break' && !rec.fsLapsed && (rec.fsCommitRounds | 0) >= 3) {
          rec.committedFinish = false; rec.fsLapsed = true;
          rec.log.push(vName + ' has held three rounds and ' + mPhrase + ' is still standing — the finish slips away. They fall back to their own judgment. (Committed finish lapsed)');
        }
        // PATIENT-AIM ROUND-START HP (r104): full health is judged at the
        // START of the round, before anyone acts. The monster usually hits
        // first (initiative: monster speed vs villager 2-4), so judging live
        // HP at the villager's action made the aim unreachable against
        // anything faster than them — a full-HP villager facing a fresh
        // monster could never take the aim (0/12 probe fights, 0 fires in
        // 101 r103 skill_used rows). The card's "full health, fresh
        // monster" is about how the round opens, not about winning initiative.
        var vHpRoundStart = vHp;
        // FINISHLOG: round-open snapshot (before any damage this round).
        try {
          if (_flOn) _flStart = { round: round, vHp: vHp, mHp: members[0].hp, allyHp: (allyEntryHp > 0 ? allyHp : null), ally2Hp: (ally2EntryHp > 0 ? ally2Hp : null), ally3Hp: (ally3EntryHp > 0 ? ally3Hp : null), mDealt: rec.mDealt, vTaken: rec.vTaken, allyDealt: rec.allyDealt, ally2Dealt: rec.ally2Dealt, ally3Dealt: rec.ally3Dealt, allyTaken: (allyEntryHp > 0) ? Math.max(0, allyEntryHp - Math.max(0, allyHp)) : 0, ally2Taken: (ally2EntryHp > 0) ? Math.max(0, ally2EntryHp - Math.max(0, ally2Hp)) : 0, ally3Taken: (ally3EntryHp > 0) ? Math.max(0, ally3EntryHp - Math.max(0, ally3Hp)) : 0, ffN: (rec.ffFired || []).length, trickN: (rec.trickLog || []).length };
        } catch (e) { _flStart = null; }
        abRoundTaken = 0;
        vStruckThisRound = false;
        dancedThisRound = false;
        // ABILITY — HAYMAKER (throw_haymaker): every 3rd round the villager
        // winds up — the strike below lands double, but the windup leaves
        // them open (the monster's hits land +2 this round). The telegraph
        // is the price.
        abHaymakerRound = (round % 3 === 0) && vHasAb('haymaker') && ffFeed('haymaker', 'throw_haymaker');
        // HAYMAKER-FIRED (r103 instrument): the windup is the use — the
        // strike below is its payoff, the monster's +2 this round its price.
        if (abHaymakerRound) ffFired('haymaker');
        // ABILITY stuns (war_cry / scream_cheese): the monster hesitates —
        // its whole attack phase is skipped this round.
        var mStunnedThisRound = false;
        if (abStun > 0) {
          abStun--; mStunnedThisRound = true;
          rec.log.push('R' + round + ': ' + mPhrase + ' hesitates — ' + vName + ' bought a breath.');
        }
        // SIGNATURE MECHANICS, WAVE 3 BATCH C (sigW3c 2026-10-10): the same
        // hook path as the tactical engine (MonsterBehaviorHooks), translated
        // to the abstract round model. sigFx carries per-round effects the
        // branches below apply at their marked points.
        var sigFx = { mSkip: false, vMiss: false, mDmgBonus: 0 };
        try { if (this.sigW3cFieldRound) this.sigW3cFieldRound(mdef, vid, round, rec, sigFx, { RR: RR, lroll: lroll, vName: vName, mName: mName, members: members }); } catch (e) {}
        if (sigFx.mSkip) mStunnedThisRound = true;
        var mInit = mSpeed + RR() * 2, vInit = vSpeed + RR() * 2;
        var mFirst = mInit >= vInit;
        var acted = [mFirst ? 'm' : 'v', mFirst ? 'v' : 'm'];
        for (var ai = 0; ai < 2; ai++) {
          if (acted[ai] === 'm' && !mStunnedThisRound) {
            // every live pack member acts — pack hunters hunt as a pack
            for (var mi = 0; mi < members.length; mi++) {
              // the lead fell earlier this round: the pack's coordination is
              // gone — the rest scatter, they don't keep swinging (2026-10-14)
              if (members[mi].hp <= 0 || !vAlive || vHp <= 0 || members[0].hp <= 0) continue;
              // SIGNATURE MECHANICS (sigW3a.js, wave 3 batch A 2026-10-10):
              // the monster's real signature runs off-screen too — villagers
              // face the same fight. Consumes the member's action when it
              // returns true (its narration lands in rec.log).
              var _sigCtx = { vHp: vHp, wb: wb };
              var _sigDone = false;
              try { if (this.sigFieldMonster) _sigDone = !!this.sigFieldMonster(mdef, members[mi], _sigCtx, { vid: vid, vName: vName, mName: mName, round: round, RR: RR, lroll: lroll }, rec); } catch (e) {}
              vHp = _sigCtx.vHp; wb = _sigCtx.wb;
              if (vHp <= 0) vAlive = false;
              if (_sigDone) continue;
              // MULTI-MOVE (2026-10-12): the monster's real kit, not just the
              // legacy slot — villagers face the same varied fight. Range
              // conditions are abstracted off-screen; hp-gates are honored.
              var rDmgRange = dmgRange, rAtkName = atkName, rAttack = mdef.attack || {};
              try {
                var _kit = (mdef.attacks && mdef.attacks.length ? mdef.attacks : []).filter(function(a){ return a && a.name && a.damage; });
                if (_kit.length > 1) {
                  var _mHpFrac = 1;
                  try { _mHpFrac = members[mi].hp / members[mi].maxHp; } catch (e0) {}
                  var _legal = _kit.filter(function(a){
                    var c = a.condition || {};
                    if (c.hpBelow != null && !(_mHpFrac < c.hpBelow)) return false;
                    if (c.hpAbove != null && !(_mHpFrac > c.hpAbove)) return false;
                    return true;
                  });
                  var _pool = _legal.length ? _legal : _kit.slice(0, 1), _tot = 0, _k;
                  for (_k = 0; _k < _pool.length; _k++) _tot += (_pool[_k].weight || 1);
                  var _r = RR() * _tot, _c = _pool[0];
                  for (_k = 0; _k < _pool.length; _k++) { _r -= (_pool[_k].weight || 1); if (_r <= 0) { _c = _pool[_k]; break; } }
                  rAtkName = _c.name; rAttack = _c;
                  rDmgRange = (_c.damage && _c.damage.length === 2) ? _c.damage : dmgRange;
                }
              } catch (e) {}
              roundAtkName = rAtkName;
              var d = lroll(rDmgRange);
              // HIGHBEAM (verbatim behavior): the antlers thrash anyone
              // adjacent IN ADDITION to the beam. Closing in has a price.
              var thrash = 0;
              if (mdef.id === 'gallowdeer') thrash = lroll([10, 16]);
              // Keep the selected attack's light separate from physical antlers.
              // Only landed bearer damage enters the Army pain pool.
              var beamShare = /beam|sweep/i.test(String((rAttack.pattern || {}).type || '')) || /beam|\bray\b|laser|glare|searchlight/i.test(rAtkName)
                ? (thrash > 0 ? d / Math.max(1, d + thrash) : 1) : 0;
              var total = d + thrash;
              // SIG W3C (2026-10-10): signature bonus damage (callback borrowed
              // swing, buffering predicted strike) — blow by blow, not a table.
              if (sigFx.mDmgBonus) total += sigFx.mDmgBonus;
              // ABILITY — HAYMAKER windup: the big swing leaves them open.
              if (abHaymakerRound) total += 2;
              // SIGNATURE MECHANICS (sigW3b, Steve 2026-10-10): wave-3 batch-B
              // signature layer (spool/chorus_line/terms_of_service) in
              // villager field fights — the same hook path as the tactical
              // engine. The module owns all state on rec.sigW3b.
              try {
                if (typeof this.sigW3bFieldMonster === 'function') {
                  var _sig = this.sigW3bFieldMonster(mdef, rec, {
                    total: total, round: round, rr: RR, lroll: lroll,
                    vName: vName, mName: mName
                  });
                  if (typeof _sig === 'number') total = _sig;
                }
              } catch (e) {}
              // SIGNATURE MECHANICS (sigW4, Steve 2026-10-11): wave-4
              // "The Mirror Draft" signature layer (congregation/strike/
              // influencer/audit/reunion/suburb/eulogy/algorithm/eater) in
              // villager field fights. The module owns all state on rec.sigW4.
              try {
                if (typeof this.sigW4FieldMonster === 'function') {
                  var _sig4 = this.sigW4FieldMonster(mdef, rec, {
                    total: total, round: round, rr: RR, lroll: lroll,
                    vName: vName, mName: mName
                  });
                  if (typeof _sig4 === 'number') total = _sig4;
                }
              } catch (e) {}
              // SIGNATURE MECHANICS (sigW5, Steve 2026-10-11): wave-5
              // "The Producers" signature layer (cancellation/editor/rerun/
              // spoiler/timeslot/nielsen/finale/network_note) in villager
              // field fights. The module owns all state on rec.sigW5.
              try {
                if (typeof this.sigW5FieldMonster === 'function') {
                  var _sig5 = this.sigW5FieldMonster(mdef, rec, {
                    total: total, round: round, rr: RR, lroll: lroll,
                    vName: vName, mName: mName
                  });
                  if (typeof _sig5 === 'number') total = _sig5;
                }
              } catch (e) {}
              // COUNTERWIRE (2026-10-16): the redactor starves. Two
              // consecutive quiet turns thin its attacks (halved) — the
              // third starves it out (handled in the wait resolution).
              // Defensive disruption, never a damage buff.
              try {
                if (mdef.id === 'redactor' && (rec.redactorQuiet | 0) >= 2 && total > 0) {
                  var _preR = total;
                  total = Math.floor(total / 2);
                  rec.log.push(vName + '\u2019s quiet starves the redaction — ' + mPhrase + '\u2019s attacks come thin. ' + _preR + ' \u2192 ' + total + '.');
                }
              } catch (e) {}
              // COUNTER EXECUTION (2026-10-13): the villager's trick disrupts.
              // PARITY — these are defensive disruptions, never damage buffs.
              // Shout: the bellow broke the sonic attack — halved.
              // Stand-still (buffering): it struck where they were going to
              // be — whiff, negated. Dance (chorus downbeat): the kick
              // catches air — negated (the port returns ONLY the kick on
              // downbeat rounds, so zeroing is exact, not approximate).
              try {
                if (rec.trickDisrupt && total > 0) {
                  var _preT = total;
                  total = Math.floor(total / 2);
                  rec.log.push(vName + "'s bellow broke the chorus — " + mPhrase + "'s note dies mid-croak. " + _preT + ' → ' + total + '.');
                }
                if (rec.trickStill && total > 0) {
                  var _preS = total;
                  total = 0;
                  rec.trickStill = 0;
                  rec.log.push(vName + ' stands perfectly still — ' + mPhrase + ' strikes where they were going to be. Whiff. (' + _preS + ' avoided)');
                }
                if (rec.trickDance && mdef.id === 'chorus_line' && total > 0) {
                  var _preD = total;
                  total = 0;
                  rec.log.push(vName + ' dances on the downbeat — the kick catches air. (' + _preD + ' avoided)');
                }
              } catch (e) {}
              // ABILITY — FREEZE TAG root / HOGTIE bind (lootabilities
              // Arm 4): a rooted beast's lunge comes short and a bound
              // beast thrashes against the rope — the same blow, halved,
              // while the root/bind lasts. Board effects (the monster's
              // reach and freedom), not a villager damage number.
              if (abFrozenN > 0 && total > 0) {
                var _preF = total;
                total = Math.max(1, Math.ceil(total / 2));
                if (total < _preF) rec.log.push('  rooted in frozen ground, its lunge comes short. ' + _preF + ' → ' + total + '. (Freeze Tag)');
              }
              if (abBoundN > 0 && total > 0) {
                var _preB = total;
                total = Math.max(1, Math.ceil(total / 2));
                if (total < _preB) rec.log.push('  bound fast, it thrashes against the rope — the blow lands thin. ' + _preB + ' → ' + total + '. (Hogtie)');
              }
              // ABILITY — PEACEMAKER exposure (Arm 4): a failed Walk In
              // leaves them exposed, off-balance — the next blow lands
              // a quarter harder, the tactical card's stated price.
              if (abExposedN > 0 && total > 0) {
                abExposedN--;
                total = Math.round(total * 1.25);
                rec.log.push('  still off-balance from the failed parley, ' + vName + ' takes it worse. (Peacemaker — exposed)');
              }
              // PARTY-UP: the pack splits its attention — the ally who rushed
              // in draws some of the hits (in their own armor, WINFIELD-DMG).
              // FIGHTALLY2: the 40% ally share is a TOTAL across the live
              // allies — a second ally spreads the blows, never deletes
              // them (the leader still takes 60%). The blow's target is
              // picked among the live allies only when it lands on one,
              // so off-mode (one live ally at most) draws no new RNG.
              // TANK — DRAW FIRE (2026-10-12): the taunter makes themselves
              // the problem. The beast's eye stays on them: ally hit share
              // 40% -> 10%. Honest: it doesn't reduce damage, it moves it.
              var _allyShare = 0.4;
              var _wardAegis = !!(gpF && gpF.aegis > 0), _wardVia = null, _wardAllyVid = allyVid;
              var _liveAllies = [];
              if (allyIn && allyHp > 0) _liveAllies.push(1);
              if (ally2On && ally2In && ally2Hp > 0) _liveAllies.push(2);
              if (ally3On && ally3In && ally3Hp > 0) _liveAllies.push(3);
              if (gpF && _liveAllies.length) { try { _allyShare = GPf.fieldAllyShare(gpF, _allyShare); } catch (e) { console.warn('[godpath] ally share', e); } }
              if (vHasAb('draw_fire') && _liveAllies.length && !abDrewFire) {
                abDrewFire = true;
                ffFired('draw_fire');
                _allyShare = 0.1;
                rec.log.push(vName + ' draws its eye — "Me. I\'m the problem." The beast turns.');
              }
              // ABILITY — COME GET SOME (lootabilities Arm 4): the goaded,
              // blinded beast lurches toward the sound — toward the
              // villager who made it. Its next phase ignores the ally
              // entirely (share 0), the draw_fire mirror: attention moved,
              // no damage changed.
              if (abGoadN > 0 && _liveAllies.length) _allyShare = 0;
              // WHERE THE BLOW FALLS (no coin, 2026-12-17): its attention
              // share, modelled above (draw_fire, goad, the god-path share),
              // is spent blow by blow in order: over a fight the allies take
              // that share of its blows, and you can count which ones.
              ffBlows++;
              var hittingAlly = _liveAllies.length > 0 && Math.floor(ffBlows * _allyShare) > Math.floor((ffBlows - 1) * _allyShare);
              // The blow's target, resolved only when it lands on an ally.
              // Index _liveAllies (never hardcode slot numbers): with a
              // third slot the live pair can be (1,3) or (2,3), and a
              // hardcoded 1/2 pick can land on a downed ally (#2634).
              var _hitAllyIdx = 0;
              // Which ally: a hunter (pack, ambush, swarm, snake) goes for the
              // one with least left; anything else turns on the one still
              // standing strongest. Who they are, not a pick.
              if (hittingAlly) {
                if (_liveAllies.length >= 2) {
                  var _hunts = ['pack', 'ambush', 'swarm', 'snake'].indexOf(mdef.behavior || 'territorial') >= 0;
                  var _hpOf = function (i) { return i === 3 ? ally3Hp : (i === 2 ? ally2Hp : allyHp); };
                  _hitAllyIdx = _liveAllies.slice().sort(function (a, b) { return _hunts ? (_hpOf(a) - _hpOf(b)) : (_hpOf(b) - _hpOf(a)); })[0];
                } else _hitAllyIdx = _liveAllies[0];
              }
              var _hIdx = _hitAllyIdx || 1;
              var _hVid = _hIdx === 3 ? ally3Vid : (_hIdx === 2 ? ally2Vid : allyVid);
              var _hName = _hIdx === 3 ? ally3Name : (_hIdx === 2 ? ally2Name : allyName);
              var _hArmor = _hIdx === 3 ? ally3Armor : (_hIdx === 2 ? ally2Armor : allyArmor);
              var _hHp = _hIdx === 3 ? ally3Hp : (_hIdx === 2 ? ally2Hp : allyHp);
              if (_wardAegis && _allyShare === 0 && Math.floor(ffBlows * 0.4) > Math.floor((ffBlows - 1) * 0.4)) {
                _wardVia = 'aegis_link';
                if (_liveAllies.length) _wardAllyVid = _liveAllies[0] === 3 ? ally3Vid : (_liveAllies[0] === 2 ? ally2Vid : allyVid);
              }
              // TANK — BODYGUARD (2026-10-12): once per fight, a blow falling
              // on the ally lands on the guard instead. "Not them."
              if (hittingAlly && vHasAb('bodyguard') && !abBodyguarded) {
                abBodyguarded = true;
                ffFired('bodyguard');
                hittingAlly = false;
                _wardVia = 'bodyguard';
                _wardAllyVid = _hVid;
                rec.log.push(vName + ' steps into the blow meant for ' + _hName + '. Not them.');
              }
              // LEADSHIELD (sim-leadshield-b; wave-gated +
              // all-fight counting sim-leadshield2-b): the reverse
              // interposition, for the pairpool death shape only. A
              // blow aimed at a badly wounded lead (HP <= 40 — every
              // pooled lead death was at <=38 HP at the killing blow)
              // is taken instead by a live ally carrying a strictly
              // higher weapon tier than the lead and standing
              // healthier than the lead: the armed companion steps
              // between their leader and the beast. The blow then
              // runs the ally's own armor/worn-damage path below —
              // damage is moved, never deleted. Runs after bodyguard,
              // so a wounded lead who just stepped in for the armed
              // ally gets pulled back behind them. Voiced once per
              // fight; repeats counted on rec.leadShieldFires.
              // WAVE-GATE: fires only at monster wave>=4 (the priced
              // pool); wave-1-3 blows are counted, never interposed.
              // Counters run in both env modes, every wave: aimed
              // wounded blows and eligible blows price the
              // conjunction whether or not the shield may act.
              // No RNG draw; off-mode outcome/log unchanged.
              _lsNoteShape();
              if (!hittingAlly && total > 0 && vHp > 0 && vHp <= 40) {
                rec.leadShield.leadAimedWoundedBlows++;
                var _lsBest = null;
                for (var _lsi = 0; _lsi < _liveAllies.length; _lsi++) {
                  var _lsIdx = _liveAllies[_lsi];
                  var _lsTier = _lsIdx === 3 ? ally3TierMult : (_lsIdx === 2 ? ally2TierMult : allyTierMult);
                  var _lsHp = _lsIdx === 3 ? ally3Hp : (_lsIdx === 2 ? ally2Hp : allyHp);
                  if (!(_lsTier > gearTierMult) || !(_lsHp > vHp)) continue;
                  if (!_lsBest || _lsTier > _lsBest.tier || (_lsTier === _lsBest.tier && _lsHp > _lsBest.hp))
                    _lsBest = { idx: _lsIdx, tier: _lsTier, hp: _lsHp };
                }
                if (_lsBest) rec.leadShield.eligibleBlows++;
                if (leadShieldOn && wave >= 4 && _lsBest) {
                  hittingAlly = true;
                  _hitAllyIdx = _lsBest.idx;
                  _hIdx = _lsBest.idx;
                  _hVid = _hIdx === 3 ? ally3Vid : (_hIdx === 2 ? ally2Vid : allyVid);
                  _hName = _hIdx === 3 ? ally3Name : (_hIdx === 2 ? ally2Name : allyName);
                  _hArmor = _hIdx === 3 ? ally3Armor : (_hIdx === 2 ? ally2Armor : allyArmor);
                  _hHp = _lsBest.hp;
                  rec.leadShieldFires = (rec.leadShieldFires | 0) + 1;
                  rec.leadShield.fires = rec.leadShieldFires;
                  if (!leadShieldTold) {
                    leadShieldTold = true;
                    rec.log.push(_hName + ' steps between ' + vName + ' and ' + mPhrase + '. "Behind me. You\'ve taken enough."');
                  }
                }
              }
              if (!hittingAlly && gpF && total > 0) {
                var beamDamage = beamShare > 0 ? Math.min(d, total) : 0;
                var _gpLogN1 = rec.log.length;
                try { total = GPf.fieldIncoming(gpF, total, gpC({ round: round, attack: rAttack, beamDamage: beamDamage })); } catch (e) { console.warn('[godpath] incoming', e); }
                gpTag(_gpLogN1);
              }
              // FIGHTBLEND-B (sim-fightblend-b, 2026-11-08): the parallel
              // protection-4 incoming total — the morale read's denominator
              // (and, via vHpStart, its numerator). The monster-phase total
              // as it stands after board/ability modifiers but before armor
              // absorption, mitigated AS IF protection were 4. wornDamage,
              // unbreakable brace, and shield wall are NOT applied (the
              // (b) raw read's and midshape's exclusions), and no RNG draw
              // is made — re-running wornDamage would split the streams.
              var _p4Total = 0;
              if (total > 0) {
                var _p4Pierce = 0;
                try { _p4Pierce = (mdef && mdef.pierce) || 0; } catch (e) {}
                var _p4r = this.armorReduction(4, _p4Pierce);
                _p4Total = total - Math.min(total - 1, Math.round(total * _p4r));
              }
              // REALARMOR (sim-realarmor-b): the same parallel total
              // mitigated with the TARGET's actual armor protection
              // (lead varmor / ally _hArmor — the values the live
              // absorption below uses), same pierce hook and same
              // exclusions as the P4 total. No RNG draw. Accumulated
              // beside the P4 totals; the morale race reads it only
              // when REALARMOR=1.
              var _realTotal = 0;
              if (total > 0) {
                var _realPierce = 0;
                try { _realPierce = (mdef && mdef.pierce) || 0; } catch (e) {}
                var _realR = this.armorReduction(hittingAlly ? _hArmor : varmor, _realPierce);
                _realTotal = total - Math.min(total - 1, Math.round(total * _realR));
              }
              if (!hittingAlly && varmor > 0 && total > 0) {
                // ARMOR (Steve 2026-10-09; retuned sim-survivaltime-b
                // 2026-11-06): diminishing-returns curve, mirroring the
                // tactical engine via the shared armorReduction helper —
                // every point of protection matters, full immunity
                // unreachable, at least 1 lands. Same pierce hook
                // (mdef.pierce, 0 = none).
                var pierce = 0;
                try { pierce = (mdef && mdef.pierce) || 0; } catch (e) {}
                var r = this.armorReduction(varmor, pierce);
                var absorbed = Math.min(total - 1, Math.round(total * r));
                total = total - absorbed;
                rec.log.push(vName + "'s gear absorbs " + absorbed + '.');
                if (gpF) GPf.fieldArmour(gpF, absorbed);
              }
              // WINFIELD-DMG (2026-11-03): the same curve for the ally.
              // The old code skipped armor entirely on ally hits, so a
              // villager wearing T4 armor died to unarmored 50-70 hits
              // in 1-2 rounds. "Villagers wear armor now — the fight
              // must respect it" applies to the second fighter too.
              if (hittingAlly && _hArmor > 0 && total > 0) {
                var pierceA = 0;
                try { pierceA = (mdef && mdef.pierce) || 0; } catch (e) {}
                var rA = this.armorReduction(_hArmor, pierceA);
                var absorbedA = Math.min(total - 1, Math.round(total * rA));
                total = total - absorbedA;
                rec.log.push(_hName + "'s gear absorbs " + absorbedA + '.');
              }
              total = this.wornDamage(hittingAlly ? _hVid : vid, total, { rng: RR, log: rec.log, scene: 'field' });
              // BLOODED (sim-wave5kill-a): the incoming half in the
              // field — a Producer's blow lands half as hard on a
              // blooded village's fighters, after armor. Village
              // fighters only (leader + village ally; a foreign ally
              // was never taught — opts.foreignAllies marks them).
              // Placed after wornDamage — like brace / shield wall, and
              // after the FIGHTBLEND P4 parallel total, which keeps its
              // own pre-armor read — so every downstream split and
              // accounting sees the reduced number, once.
              if (total > 0 && (mdef && (mdef.wave | 0)) === 5 && !(hittingAlly && (opts.foreignAllies || {})[_hVid]) && this.villageBlooded && this.villageBlooded()) {
                try {
                  var _bim = (typeof this.bloodedCfg === 'function' ? this.bloodedCfg().inMult : 0.75) || 0.75;
                  var _bpre = total;
                  total = Math.max(1, Math.round(total * _bim));
                  if (total < _bpre && !rec.bloodedTold) {
                    rec.bloodedTold = true;
                    rec.log.push('R' + round + ': ' + this.bloodedLine());
                  }
                } catch (e) { console.warn('[blooded] field incoming', e); }
              }
              if (hittingAlly) {
                // ABILITY — LEECH (lootabilities Arm 4): the stance the
                // card promises — when an ally near the holder takes
                // damage, the holder takes half of it. "They owe you.
                // (They know it.)" Passive here the way bodyguard and
                // draw_fire already are in this engine: the stance is
                // renewed as the fight moves, no separate turn to spend
                // off-screen.
                // FIGHTALLY2: the blow lands on the resolved target
                // (_hIdx/_hVid/_hName/_hHp) — either ally. _hHp is the
                // target's HP for this block and is written back to
                // its slot at the block's end.
                var _leechShare = 0;
                if (vHasAb('leech') && total > 0) _leechShare = Math.floor(total / 2);
                // DOWNEDTWICE (#2634): remember whether the target was
                // live before this blow — the fall below fires only on
                // the transition to 0, never on a re-hit at 0 HP.
                var _hWasLive = _hHp > 0;
                _hHp -= (total - _leechShare);
                if (_leechShare > 0) {
                  vHp -= _leechShare; rec.vTaken += _leechShare; abRoundTaken += _leechShare;
                  if (vHp <= 0) vAlive = false;
                  if (!abLeechTold) { abLeechTold = true; ffFired('leech'); try { if (this.villagerAbilityEffect) this.villagerAbilityEffect(vid, 'leech', { field: true, ward: _hVid || null, took: _leechShare }); } catch (eLr) { console.warn('[fieldAbilities] leech record', eLr); } }
                  rec.log.push('R' + round + ': ' + rAtkName + ' hits ' + _hName + ' for ' + (total - _leechShare) + ' (' + Math.max(0, _hHp) + ' left) — ' + vName + ' takes the other half, ' + _leechShare + ', on their own body. (Leech)');
                } else {
                  rec.log.push('R' + round + ': ' + rAtkName + ' hits ' + _hName + ' for ' + total + ' (' + Math.max(0, _hHp) + ' left)');
                }
                // SEENBLOW (w13, lead 2026-12-24): the hardest blow seen to
                // land in this fight, on anyone in it.
                if (total > (rec.hardestSeen | 0)) rec.hardestSeen = total;
                // FIGHTBLEND-B: the P4 parallel total splits with the hit —
                // leech moves half the blow onto the leader, at the P4 rate,
                // firing exactly when the mitigated leech split fires.
                var _p4Leech = (vHasAb('leech') && total > 0) ? Math.floor(_p4Total / 2) : 0;
                rec.vTakenP4 += _p4Leech;
                if (_hIdx === 3) rec.ally3TakenP4 += (_p4Total - _p4Leech);
                else if (_hIdx === 2) rec.ally2TakenP4 += (_p4Total - _p4Leech);
                else rec.allyTakenP4 += (_p4Total - _p4Leech);
                // REALARMOR: same split at the real-armor rate.
                var _realLeech = (vHasAb('leech') && total > 0) ? Math.floor(_realTotal / 2) : 0;
                rec.vTakenReal += _realLeech;
                if (_hIdx === 3) rec.ally3TakenReal += (_realTotal - _realLeech);
                else if (_hIdx === 2) rec.ally2TakenReal += (_realTotal - _realLeech);
                else rec.allyTakenReal += (_realTotal - _realLeech);
                // GOD-PATH HOLD (fieldAllyDown) is singular by design —
                // it only ever knew the one ally. The second slot
                // bypasses it (documented in the prereg).
                if (_hHp <= 0 && gpF && _hIdx === 1) {
                  var _gpLogN2 = rec.log.length;
                  try { var _gpHold = GPf.fieldAllyDown(gpF, gpC({ round: round })); if (_gpHold) _hHp = _gpHold; } catch (e) { console.warn('[godpath] ally down', e); }
                  gpTag(_gpLogN2);
                }
                if (_hWasLive && _hHp <= 0) {
                  huntOpening.lost = true;
                  if (_hIdx === 3) ally3In = false; else if (_hIdx === 2) ally2In = false; else allyIn = false;
                  rec.log.push(_hName + ' goes down!');
                  // AID (comms 2026-10-10): a foreign ally's fall lands on the
                  // link — trust, gossip, debt forgiven in blood — not on a
                  // villager record.
                  try {
                    var _fad = (opts.foreignAllies || {})[_hVid];
                    if (_fad && this.aidAllyDown) this.aidAllyDown(_fad.villageId, _fad.face, _hName);
                    else if (_hVid && this.hurtVillager) this.hurtVillager(_hVid, 30, opts.allyCause || 'monster', this.sealDamageResult({}, [[_hVid, 30]]),
                      // HURTID (2026-10-22, #788): the 9th 'monster' site — thread the field-fight monster through damageContext like the game.js cluster.
                      { monsterId: (mdef && mdef.id) || null, monsterName: mName || null });
                  } catch (e) {}
                }
                // FIGHTALLY2: write the target's HP back to its slot.
                if (_hIdx === 3) ally3Hp = _hHp; else if (_hIdx === 2) ally2Hp = _hHp; else allyHp = _hHp;
              } else {
                // ABILITY — UNBREAKABLE (brace): the player's brace is a 60%
                // reduction on the next hit, bought with a turn. Off-screen
                // there's no turn to spend — the villager braces once per
                // fight, reactively, the first hit after they've felt the
                // monster's strength (vHp < max): same 60% reduction, same
                // once-per-fight honesty.
                if (!abBraced && vHasAb('unbreakable') && total > 0 && vHp < vHpMax && ffFeed('unbreakable', 'brace')) {
                  abBraced = true;
                  ffFired('unbreakable');
                  var _pre = total;
                  total = Math.round(total * 0.4);
                  rec.log.push(vName + ' braces — takes it on the shoulder, rolling with it. ' + _pre + ' → ' + total + '. (Unbreakable)');
                }
                // TANK — SHIELD WALL (2026-10-12): shoulder to shoulder, the
                // line braces as one. While an ally stands with them, blows
                // land softer (-25%, min 1). The wall holds together or not
                // at all — no ally, no wall.
                if (vHasAb('shield_wall') && anyAllyLive() && total > 0) {
                  var _pre2 = total;
                  total = Math.max(1, Math.round(total * 0.75));
                  // r103: record only where the blow actually softened.
                  if (total < _pre2) { ffFired('shield_wall'); rec.log.push(vName + ' holds the line with ' + liveAllyName() + ' — ' + _pre2 + ' → ' + total + '. (Shield Wall)'); }
                }
                vHp -= total; rec.vTaken += total; abRoundTaken += total;
                // FIGHTBLEND-B: the P4 parallel total lands on the leader.
                rec.vTakenP4 += _p4Total;
                rec.vTakenReal += _realTotal; // REALARMOR parallel total
                vBeamTaken += Math.max(0, Math.min(total, Math.round(total * beamShare)));
                if (_wardVia && _wardAllyVid && total > 0 && mdef.id && !wardCarries.some(x => x.ally === _wardAllyVid))
                  wardCarries.push({ ally: _wardAllyVid, via: _wardVia, wound: total, day: day });
                rec.log.push('R' + round + ': ' + rAtkName + ' hits ' + vName + ' for ' + total + ' (' + Math.max(0, vHp) + ' left)');
                if (total > (rec.hardestSeen | 0)) rec.hardestSeen = total; // SEENBLOW
              }
            }
            // COME GET SOME (Arm 4): the goad spends itself on the phase
            // it drew — one lurch toward the sound, then it's spent.
            if (abGoadN > 0) abGoadN--;
            // PACK-WIDE CHORUS BREAK (2026-10-25, sim-belltoad-fix-a):
            // the shout disrupts the whole chorus — every pack member's
            // next attack is halved, matching the counter text ("the
            // note dies mid-croak", "scatter the choir"). Clear only
            // once the full monster phase has acted, not after the
            // first member's swing. A lone monster is unchanged: one
            // member, one halved attack, then clear.
            rec.trickDisrupt = 0;
          } else {
            // Ordinary damage can exhaust HP before the round-end flag
            // update. The dead cannot strike; existing death prevention
            // still resolves at the end of the round, as for signature hits.
            if (!vAlive || vHp <= 0) continue;
            var lead = null;
            for (var li = 0; li < members.length; li++) { if (members[li].hp > 0) { lead = members[li]; break; } }
            if (!lead) break;
            // COUNTER EXECUTION (2026-10-13): the village knows the trick —
            // perform it. Same costs as the player (the trick spends the
            // action: no strike that round), same caps. Parity, no advantage.
            var trickAct = null;
            try {
              trickAct = this.villagerTrickAction(vid, mdef, { round: round, vHp: vHp, vHpMax: vHpMax, lead: lead, rec: rec, vp: vp, members: members });
            } catch (e) { trickAct = null; }
            // TRICKOPEN: eligibility priced both modes; the
            // window itself only when the flag is on. trickAct
            // non-null already requires village trick/counter
            // knowledge (perception-clean); a live ally must
            // stand to use the opening. Dismissal tricks that
            // break out of the round (offer_food/poison) never
            // reach an ally strike, so they never fire.
            var trickOpenRound = false;
            try {
              if (trickAct && ((mdef.wave | 0) >= 4) && anyAllyLive()) {
                rec.trickOpen.eligibleRounds++;
                trickOpenRound = !!trickOpenOn;
              }
            } catch (e) { trickOpenRound = false; }
            // GOD-PATH VERB (parity 2026-10-14): free verbs (Foresight, Coin
            // Guard, Stoke) ride along; a turn verb spends the action.
            var gpOut = null;
            if (!trickAct && gpF) {
              var _gpLogN3 = rec.log.length;
              try {
                gpOut = GPf.fieldAct(gpF, gpC({ round: round, lead: lead, mStunned: mStunnedThisRound, taken: rec.vTaken, beamTaken: vBeamTaken }));
                if (gpOut.vHp != null) vHp = gpOut.vHp;
                // GEARTIER-A (abilities pass): a mend that runs to the
                // ally lands on the ally's real body, capped by the
                // fight's allyMax (the ally block below reads allyHp).
                if (gpOut.allyHp != null && allyIn) allyHp = gpOut.allyHp;
                if (gpOut.abStun) abStun += gpOut.abStun;
                if (gpOut.selfHit) { vHp -= gpOut.selfHit; rec.vTaken += gpOut.selfHit; } // Retribution's quarter
                if (gpOut.dealt) rec.mDealt += gpOut.dealt;
                if (gpOut.extraAlly && allyIn && allyHp > 0) {
                  for (var _xa = 0; _xa < gpOut.extraAlly && lead.hp > 0; _xa++) {
                    var _xad = lroll([3, 6]);
                    lead.hp -= _xad; rec.mDealt += _xad; rec.allyDealt += _xad;
                    if (lead.hp <= 0) lead.alive = false;
                    rec.log.push('R' + round + ': ' + allyName + ' strikes again for ' + _xad + ' (' + Math.max(0, lead.hp) + ' left)');
                  }
                }
              } catch (e) { console.warn('[godpath] fieldAct', e); gpOut = null; }
              gpTag(_gpLogN3);
            }
            // FOODGATE-INSTR (sim-foodgate-instr-a, finding #2557-A):
            // copy the live gate flags onto the record every round, so
            // every return path below carries the latest values. Runs
            // whether or not fieldAct ran this round (a trick can
            // displace it — finding #2558 — and the flags persist on
            // gpF). First-bite wins for kind/round/first-pay; counts
            // accumulate; fire flags are sticky.
            try {
              if (gpF) {
                if (gpF.tierBlocked && !rec.foodgateTierBlocked) { rec.foodgateTierBlocked = gpF.tierBlocked; rec.foodgateTierBlockedRound = gpF.tierBlockedRound; }
                if (gpF.tierBlockedCount) rec.foodgateTierBlockedCount = gpF.tierBlockedCount;
                if (gpF.payBlocked) rec.foodgatePayBlocked = gpF.payBlocked;
                if (gpF.payBlockedRage) rec.foodgatePayBlockedRage = true;
                if (gpF.payBlockedFirst && !rec.foodgatePayBlockedFirst) rec.foodgatePayBlockedFirst = { id: gpF.payBlockedFirst.id, actId: gpF.payBlockedFirst.actId, kcal: gpF.payBlockedFirst.kcal, hunger: gpF.payBlockedFirst.hunger };
                if (gpF.rageFired) rec.rageFired = true;
                if (gpF.carrierRage) rec.carrierRageHeld = true;
                if (gpF.carrierRageFired) rec.carrierRageFired = true;
              }
            } catch (e) { console.warn('[foodgate] copy', e); }
            if (gpOut && gpOut.consumed) {
              // the verb was the action this round (narrated in fieldAct)
              // APEXHOOK (2026-10-16): track the verb for the editor/
              // cancellation pattern checks.
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            } else if (trickAct) {
              // APEXHOOK (2026-10-16): track the trick verb for the editor/
              // cancellation pattern checks (a trick is never 'strike').
              try { (rec.actionKinds || (rec.actionKinds = [])).push(trickAct.type); } catch (e) {}
              // KILL ATTRIBUTION (2026-10-13): per-run trick-execution tally.
              // Non-persisted (Game._trickTally), gated with _attrKills — never
              // touches RNG, logic, or save state.
              try {
                if (this._attrKills !== false) {
                  var _tt = this._trickTally || (this._trickTally = {});
                  var _tk = trickAct.type === 'wait' ? ('wait:' + (trickAct.why || 'x')) : trickAct.type;
                  _tt[_tk] = (_tt[_tk] || 0) + 1;
                }
              } catch (e) {}
              // Per-fight trick log on the rec (ungated, like the other rec
              // flags — it's the fight record, not telemetry). trickSummary
              // reads this to link kills to the counterplay involved.
              try { (rec.trickLog || (rec.trickLog = [])).push(trickAct.type === 'wait' ? ('wait:' + (trickAct.why || 'x')) : trickAct.type); } catch (e) {}
              if (trickAct.type === 'shout') {
                rec.trickShouts = (rec.trickShouts || 0) + 1;
                rec.trickDisrupt = 1; // the chorus's next attacks are halved — every pack member's note dies mid-croak, cleared after the full monster phase
                rec.log.push('R' + round + ': ' + vName + ' cups their hands and BELLOWS — raw noise, no words. (' + (trickAct.why || 'the trick') + ' — ' + rec.trickShouts + '/2)');
              } else if (trickAct.type === 'offer_food') {
                var _fname = (this.villagerSpendFood ? this.villagerSpendFood(vid) : null) || 'food';
                rec.log.push('R' + round + ': ' + vName + ' tosses ' + _fname + ' — it CANNOT resist. Drops everything mid-scamper, stuffs its cheeks, bolts.');
                rec.outcome = 'mFlee';
                break;
              } else if (trickAct.type === 'wait') {
                if (trickAct.why === 'spool-record') {
                  // The sigW3b port records rec.mDealt delta; 0 dealt = the
                  // replay is silence. Feeding it nothing IS the trick.
                  rec.log.push('R' + round + ': ' + vName + ' gives the spool nothing — waits, breathes, checks a strap. (Feeding it silence.)');
                } else if (trickAct.why === 'redactor-quiet') {
                  // REDACTOR: go quiet. Two quiet turns thin its attacks;
                  // a third starves it out (starve-out lands here, in the
                  // villager phase — the fight simply ends).
                  rec.redactorQuiet = (rec.redactorQuiet || 0) + 1;
                  rec.log.push('R' + round + ': ' + vName + ' goes quiet — no strikes, no shouts, nothing to redact. (' + rec.redactorQuiet + '/3)');
                  if (rec.redactorQuiet >= 3) {
                    rec.outcome = 'mFlee';
                    rec.log.push('R' + round + ': the Redactor starves — nothing left to redact. It folds out of the fight. (Starved out.)');
                  }
                } else if (trickAct.why === 'algorithm-tank') {
                  // ALGORITHM: lose on purpose. Two rounds of deliberately
                  // soft predictions (its damage halved in sigW4FieldMonster
                  // while the tank holds), then strike while the model is mushy.
                  rec.algorithmTank = 2;
                  rec.log.push('R' + round + ': ' + vName + ' stands there and takes it soft — deliberately. (Tanking the prediction.)');
                } else if (trickAct.why === 'nielsen-boring') {
                  // NIELSEN: FIGHT BORING. The smallest, dullest action —
                  // the hook already converts dealing nothing into -6
                  // ratings/round; the eye closes at 0.
                  rec.log.push('R' + round + ': ' + vName + ' does the smallest, dullest thing. Somewhere, a ratings graph sags. (Fighting boring.)');
                } else if (trickAct.why === 'reunion-novel') {
                  // REUNION (apexhook): do something you have never done.
                  // Novelty breaks the mirror — it has nothing to wear. The
                  // strike count resets; the worn-thin strikes are forgotten.
                  rec.strikesThrown = 0;
                  rec.log.push('R' + round + ': ' + vName + ' does something they have never done — stands on one foot and recites a poem mid-fight. The Reunion falters; it has nothing to wear. (Novelty.)');
                } else {
                  rec.trickStill = 1; // buffering: it aims where you'll be — whiff
                  rec.log.push('R' + round + ': ' + vName + ' stands perfectly still. Gives it nothing to predict.');
                }
              } else if (trickAct.type === 'dance') {
                rec.trickDance = 1; // the downbeat kick catches air
                dancedThisRound = true; // CHORUS-HOLD: read at the break check
                rec.log.push('R' + round + ': ' + vName + ' dances on the downbeat.');
              } else if (trickAct.type === 'confess') {
                // GAVEL: confess first — out loud, where everyone can hear.
                // Costs the action; the verdict falls lighter (halved in
                // sigFieldGavel). Witnesses remember: the confession is on
                // the record (state counter, readable by sims/gossip).
                rec.trickConfess = 1;
                try { this.state.gavelConfessions = (this.state.gavelConfessions || 0) + 1; } catch (e) {}
                rec.log.push('R' + round + ': ' + vName + ' confesses first — out loud, where everyone can hear. The gavel pauses. (The confession is on the record.)');
              } else if (trickAct.type === 'bore') {
                // FOCUS GROUP: be deliberately boring. Three consecutive
                // boring rounds and the murmur loses interest and LEAVES.
                rec.focusBore = (rec.focusBore || 0) + 1;
                var _boreLines = ['recites bus schedules. The eye-heads droop.', 'counts ceiling tiles. A mouth-head yawns.', 'describes paint drying, in detail. The murmur thins.'];
                rec.log.push('R' + round + ': ' + vName + ' is deliberately boring — ' + _boreLines[Math.min(2, rec.focusBore - 1)] + ' (' + rec.focusBore + '/3)');
                if (rec.focusBore >= 3) {
                  rec.outcome = 'mFlee';
                  rec.log.push('R' + round + ': the murmur drifts off — nobody is watching. They LEAVE. (Bored out of the room.)');
                }
              } else if (trickAct.type === 'examine') {
                // TERMS OF SERVICE: READ IT. Two examining turns and the
                // loophole clause surfaces — the scroll dismisses itself.
                rec.tosRead = (rec.tosRead || 0) + 1;
                rec.log.push('R' + round + ': ' + vName + ' reads the fine print — squinting at the crawling clauses. (' + rec.tosRead + '/2)');
                if (rec.tosRead >= 2) {
                  rec.outcome = 'mFlee';
                  rec.log.push('R' + round + ': ' + vName + ' finds it — the loophole clause. \u2018...hereby DISMISSED.\u2019 The scroll folds itself away.');
                }
              } else if (trickAct.type === 'farewell') {
                // CALLBACK: the funeral. Speak to it AS the person, say the
                // goodbye properly — it loses coherence (face-shift bonus
                // disabled in sigW3cFieldRound for the rest of the fight).
                rec.trickMourned = 1;
                rec.log.push('R' + round + ': ' + vName + ' speaks to the face — as THEM, the way they laughed — and says the goodbye properly. The face loses coherence.');
              } else if (trickAct.type === 'look_away') {
                // AD BREAK: the ad's power is that you WATCH. Look away on
                // the break round — unwatched, the healing never lands
                // (consumed in sigW3cFieldRound).
                rec.trickUnwatched = 1;
                rec.log.push('R' + round + ': ' + vName + ' looks away. The break runs to dead air.');
              } else if (trickAct.type === 'meet_demand') {
                // STRIKE: meet ONE demand — do the grid's job yourself,
                // manually and costly. Costs 1 real food + the action; the
                // picket stands down a round (consumed in sigW4FieldMonster).
                var _mfood = (this.villagerSpendFood ? this.villagerSpendFood(vid) : null) || 'food';
                rec.trickStoodDown = 1;
                rec.log.push('R' + round + ': ' + vName + ' does the grid\u2019s job — manually, with ' + _mfood + '. The picket stands down a round. (Scabbing.)');
              } else if (trickAct.type === 'leave') {
                // SUBURB: you can't kill it — LEAVE. Navigation is victory;
                // the fight is a timer. vFlee = walked out alive (the
                // correct move, narrated).
                rec.outcome = 'vFlee';
                rec.fleeWise = true;
                rec.log.push('R' + round + ': ' + vName + ' reads the sterile streets — you can\u2019t kill a suburb. They walk out. (Navigation is victory.)');
                // FLEEREPAIR3 (sim-fleerepair3-b, finding #2500): the
                // leave used to set the outcome without ending the
                // round, so the monster phase still ran and the
                // departed villager ate a parting hit — 52/52 staged
                // leave-first wise leaves took one, and 4 wounded
                // leavers died walking out. With the flag on, the
                // fight ends here, the offer_food/poison shape: you
                // cannot be hit by a street you have left. A hit
                // that landed BEFORE the leave (monster won
                // initiative) still stands — only the parting hit
                // goes. Default OFF; `process` is undefined in the
                // browser, so the lever is off there.
                if (typeof process !== 'undefined' && process.env && process.env.FLEEREPAIR3 === '1') break;
              } else if (trickAct.type === 'contradict') {
                // EULOGY: contradict the narration with your actions — it
                // says you run, you advance. Each contradiction restores a
                // verse (consumed in sigW4FieldMonster); three true
                // contradictions and the story dismisses you kindly.
                rec.trickContradict = 1;
                var _conLines = ['it says ' + vName + ' runs — ' + vName + ' advances.', 'it says ' + vName + ' falters — ' + vName + ' stands straighter.', 'it says ' + vName + ' begs — ' + vName + ' laughs.'];
                var _conN = (rec.eulogyContradicts || 0);
                rec.log.push('R' + round + ': ' + vName + ' contradicts the narration — ' + _conLines[Math.min(2, _conN)]);
              } else if (trickAct.type === 'argue') {
                // CONGREGATION: heresy — argue theology; bound by liturgy,
                // it MUST engage the argument instead of the beam (consumed
                // in sigW4FieldMonster on the beam round).
                rec.trickArgue = 1;
                rec.log.push('R' + round + ': ' + vName + ' argues theology — transubstantiation, the liturgy of the lost. It MUST engage.');
              } else if (trickAct.type === 'prone') {
                // SPOILER: fulfill the prophecy on YOUR terms — fall prone,
                // deliberately. The announcement is satisfied cheaply; the
                // voiceover gains no weight (consumed in sigW5FieldMonster).
                rec.trickProne = 1;
                rec.log.push('R' + round + ': ' + vName + ' falls PRONE — deliberately, on their own terms. The prophecy is satisfied cheaply.');
              } else if (trickAct.type === 'bad_note') {
                // NETWORK NOTE: give it BAD notes — plant ‘the wolf should
                // be SMALLER’; the next buff note misfires into uselessness
                // (consumed in sigW5FieldMonster).
                rec.trickBadNote = 1; rec.badNotePlanted = 1;
                rec.log.push('R' + round + ': ' + vName + ' leans to the memo: \u2018the wolf should be SMALLER.\u2019 It writes it down.');
              } else if (trickAct.type === 'poison') {
                // EATER (apexhook): poison the meal. It can't tell good food
                // from bad — it gorges on the spoiled meal and VOMITS out of
                // the fight. Non-lethal by design (the trick is the meal,
                // not the kill).
                var _pfood = (this.villagerSpendSpoiledFood ? this.villagerSpendSpoiledFood(vid) : null) || 'spoiled meat';
                rec.outcome = 'mFlee';
                rec.log.push('R' + round + ': ' + vName + ' hurls ' + _pfood + ' — rancid, crawling. The Eater gorges, gags, and VOMITS out of the fight. (Poisoned meal.)');
                break;
              } else if (trickAct.type === 'focus_followers') {
                // INFLUENCER (apexhook): kill the followers first. The
                // villager spends the round hunting fan-creatures — each
                // focus takes one out, shrinking the Ratio buff (consumed
                // in sigW4FieldMonster via st.inFolKilled).
                var _st4f = rec.sigW4 || (rec.sigW4 = {});
                _st4f.inFolKilled = (_st4f.inFolKilled | 0) + 1;
                rec.log.push('R' + round + ': ' + vName + ' ignores the ring light and hunts the followers — a phone clatters, a fan-creature drops. (' + _st4f.inFolKilled + ' down.)');
              } else if (trickAct.type === 'inefficient') {
                // AUDIT (apexhook): be inefficient ON PURPOSE. Deliberate,
                // visible jank on audit day — the clipboard finds nothing to
                // tax. Clears any pending tax; the flag is consumed in
                // sigW4FieldMonster.
                rec.trickInefficient = 1;
                rec.auditTaxRounds = 0;
                rec.log.push('R' + round + ': ' + vName + ' is deliberately inefficient — fumbles the grip, dawdles, does everything the slow way. (Nothing to tax.)');
              } else if (trickAct.type === 'continuity') {
                // EDITOR (apexhook): contradict yourself — break the cut. Do
                // something utterly unexpected so the film doesn't match; the
                // scissors can't cut cleanly (consumed in the strike block
                // via rec.actionKinds).
                rec.log.push('R' + round + ': ' + vName + ' does something utterly unexpected — mid-fight, inexplicable. The film strips flutter, confused. (Continuity error.)');
              } else if (trickAct.type === 'offscript') {
                // CANCELLATION (apexhook): go off-script. Improvise — use the
                // round in a way never intended. There is no script to cancel
                // (consumed in sigW5FieldMonster via rec.actionKinds).
                rec.log.push('R' + round + ': ' + vName + ' goes off-script — improvises, wild and unplanned. There is nothing to cancel.');
              }
            } else if (!abMedicated && vHasAb('field_medicine') && vHp > 0 && vHp < vHpMax * 0.6 && ffFeed('field_medicine')) {
              abMedicated = true;
              ffFired('field_medicine');
              var _mh = Math.min(20, vHpMax - vHp);
              vHp += _mh;
              rec.log.push('R' + round + ': ' + vName + ' stops mid-fight and binds the wound — field medicine, +' + _mh + ' HP.');
              // HEALING DEED (XP coverage, 2026-11-05): binding a wound in a
              // fight is healing work — the deed credits the doer.
              try { if (this.creditDeed) this.creditDeed(vid, 'healing'); } catch (e) { console.warn('[tracks] field medicine deed', e); }
              try { (rec.actionKinds || (rec.actionKinds = [])).push('heal'); } catch (e) {}
            // ABILITY — PATIENT AIM (take_aim): the patient hunter's call.
            // Full health, fresh monster: spend this turn going still. The
            // next strike is 2.5x and cannot miss — the exposure is the
            // rounds already survived un-aimed.
            } else if (!abAimed && vHasAb('patient_aim') && !abAim && vHpRoundStart >= vHpMax && lead.hp > lead.maxHp * 0.5 && ffFeed('patient_aim', 'take_aim')) {
              abAimed = true; abAim = true;
              ffFired('patient_aim');
              rec.log.push('R' + round + ': ' + vName + ' goes still. Breath slows. The world narrows to the target. (Take Aim — next shot 2.5x)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('aim'); } catch (e) {}
            // ABILITY — FREEZE TAG (lootabilities Arm 4): the card roots a
            // monster for 2 rounds; it can still attack adjacent targets.
            // Off-screen there is no movement phase to root, so the root
            // reads as board position: its next attack phase is lost
            // outright (it cannot close), and while the root lasts its
            // lunges come short (halved, in the monster phase above).
            // Once per fight, the card's turn and 40 kcal.
            } else if (!abFroze && vHasAb('freeze_tag') && ffCanPay(ffKcal('freeze_tag', 'tag'))) {
              abFroze = true; ffPay(ffKcal('freeze_tag', 'tag'));
              abFrozenN = 2; abStun += 1;
              ffFired('freeze_tag');
              rec.log.push('R' + round + ': ' + vName + ' slaps a palm to it and yells "YOU\'RE IT!" — it locks in place, rooted where it stands. (Freeze Tag: rooted 2 rounds)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — HOGTIE (Arm 4): the tactical gate, verbatim — a
            // controlled (stunned/rooted/bound/blinded/hesitating),
            // size-1 monster, and one real coil of rope out of the
            // villager's own pack, consumed. Bound 3 rounds: it cannot
            // run (the break check below honors the rope) and its blows
            // land halved against the rope; it can still attack, exactly
            // as the card says.
            } else if (!abTied && vHasAb('hogtie') && ffControlled() && (mdef.size || 1) <= 1 && ffHasRope() && ffCanPay(ffKcal('hogtie', 'bind'))) {
              abTied = true; ffPay(ffKcal('hogtie', 'bind')); ffSpendRope();
              abBoundN = 3;
              ffFired('hogtie');
              rec.log.push('R' + round + ': ' + vName + ' gets the rope around it while it can\'t fight back — hogtied, three rounds, going nowhere. (Hogtie)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — SHOULDER CHECK (Arm 4): the tactical gate,
            // verbatim — a controlled, size-1 monster. The shove is
            // displacement: the beast is put where the villager wants
            // it and loses its next attack phase regaining its feet;
            // slammed into a packmate, both take the collision
            // (lroll [2,5], the tactical slam in field numbers).
            } else if (!abShoved && vHasAb('shoulder_check') && ffControlled() && (mdef.size || 1) <= 1 && ffCanPay(ffKcal('shoulder_check', 'shove'))) {
              abShoved = true; ffPay(ffKcal('shoulder_check', 'shove'));
              abStun += 1;
              ffFired('shoulder_check');
              var _shoveLine = 'R' + round + ': ' + vName + ' puts a shoulder into it and it goes where THEY want — stumbling, off its line. (Shoulder Check)';
              var _shoveOther = null;
              for (var _so = 0; _so < members.length; _so++) { if (members[_so] !== lead && members[_so].hp > 0) { _shoveOther = members[_so]; break; } }
              if (_shoveOther) {
                var _sc1 = lroll([2, 5]), _sc2 = lroll([2, 5]);
                lead.hp -= _sc1; rec.mDealt += _sc1; if (lead.hp <= 0) lead.alive = false;
                _shoveOther.hp -= _sc2; if (_shoveOther.hp <= 0) _shoveOther.alive = false;
                _shoveLine += ' It slams into its packmate — collision, ' + _sc1 + ' and ' + _sc2 + '.';
              }
              rec.log.push(_shoveLine);
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — COME GET SOME (Arm 4): the tactical gate — a
            // BLINDED monster (Pocket Sand grit, the birds in its eyes).
            // The noise is made; the blind thing lurches toward it on
            // its next phase, onto the villager and away from the ally
            // (the goad flag in the monster phase above).
            } else if (!abGoaded && vHasAb('come_get_some') && ffBlinded() && ffCanPay(ffKcal('come_get_some', 'goad'))) {
              abGoaded = true; ffPay(ffKcal('come_get_some', 'goad'));
              abGoadN = 1;
              ffFired('come_get_some');
              rec.log.push('R' + round + ': ' + vName + ' makes exactly the right noise — the blind thing lurches toward the sound, toward THEM. (Come Get Some)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — INTIMIDATING PRESENCE / Stare Down (Arm 4): the
            // tactical check, verbatim — 50% plus the card's own
            // social.intimidate modifier (0.25), capped 0.95; fearless
            // foes are immune and the turn is still spent, honestly.
            // Success is a disengage, not a kill: the beast backs off
            // (mFlee) and stays out there, unwounded by the stare.
            } else if (!abStared && vHasAb('intimidating_presence') && round <= 2 && ffFeed('intimidating_presence', 'stare_down')) {
              abStared = true;
              ffFired('intimidating_presence');
              var _sr = mdef.alienPid && this.apStareRead ? this.apStareRead(mdef.alienPid, members[0], ffIntim()) : null;
              if (_sr) {
                // A stranger answers by who they are and how hurt (alienPlayers.js).
                if (_sr.turns) {
                  rec.outcome = 'mFlee'; rec.staredDown = true;
                  rec.log.push('R' + round + ': ' + vName + ' locks eyes and doesn\'t look away. They back off, and go. (Stare Down)');
                  break;
                }
                abStun = Math.max(abStun, 1);
                rec.log.push('R' + round + ': ' + vName + ' locks eyes. They hold it, and miss their moment. (Stare Down)');
              } else if (mdef.fearless || mdef.campaignOnly) {
                rec.log.push('R' + round + ': ' + vName + ' locks eyes with it. It doesn\'t blink. This one doesn\'t know fear — or doesn\'t care. (Stare Down — truly fearless)');
              } else if (RR() < Math.min(0.95, 0.5 + ffIntim())) {
                rec.outcome = 'mFlee'; rec.staredDown = true;
                rec.log.push('R' + round + ': ' + vName + ' locks eyes and doesn\'t look away. It falters — then backs off, disengaging. Smart. (Stare Down — it backed down)');
                break;
              } else {
                rec.log.push('R' + round + ': ' + vName + ' locks eyes. It meets the stare and holds. Respect — but it\'s not backing down. (Stare Down — it held)');
              }
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — PEACEMAKER / Walk In (Arm 4): the tactical talk
            // check at the card's own 35% (the player's drama bonus is a
            // scholar-side number; the villager walks in at the base
            // rate). Success: the fight ends peacefully, mFlee with no
            // kill and no loot of war. Failure: exposed — the next blow
            // lands a quarter harder (monster phase above). Round 1
            // only: you walk into a fight as it starts, not as it ends.
            } else if (!abPeaced && vHasAb('peacemaker') && !mdef.campaignOnly && round === 1 && ffFeed('peacemaker', 'walk_in')) {
              abPeaced = true;
              ffFired('peacemaker');
              if (RR() < 0.35) {
                rec.outcome = 'mFlee'; rec.peaceful = true;
                rec.log.push('R' + round + ': ' + vName + ' walks in open-handed, talking — low, steady, unafraid. And impossibly, it listens. It stands down. (Peacemaker: Walk In)');
                break;
              }
              abExposedN = 1;
              rec.log.push('R' + round + ': ' + vName + ' walks in open-handed — and it goes wrong. It doesn\'t want peace. They\'re exposed, off-balance. (Walk In — failed)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            // ABILITY — BRAWLER'S INSTINCT / Read the Fight (Arm 4):
            // the card, verbatim — spend the turn reading the fight,
            // +2 speed for the rest of it. Field initiative is rolled
            // from vSpeed every round, so the +2 lands in the engine's
            // own terms from the next round on.
            } else if (!abReadFight && vHasAb('brawler_instinct') && ffFeed('brawler_instinct', 'read_fight')) {
              abReadFight = true;
              vSpeed += 2;
              ffFired('brawler_instinct');
              rec.log.push('R' + round + ': ' + vName + ' reads the fight as it moves — the body tells them what the mouth won\'t. Quicker from here. (Brawler\'s Instinct: +2 speed)');
              try { (rec.actionKinds || (rec.actionKinds = [])).push('ability'); } catch (e) {}
            } else {
              var vd = lroll([4 + wb, 8 + wb]); // tactical formula, verbatim
              var abNote = '';
              // TIERSTRIKE (sim-gearup-b2): gear tier scales the strike.
              if (tierStrikeOn && gearTierMult !== 1) { vd = Math.round(vd * gearTierMult); abNote += ' (tier x' + gearTierMult.toFixed(1) + ')'; }
              // SIG W3C (2026-10-10): buffering mirage — the strike lands on
              // the brightest frame (where it was), not the faintest (where it is).
              if (sigFx.vMiss && RR() < 0.5) { vd = 0; abNote += ' (bright frame — mirage miss)'; }
              if (abAim) { vd = Math.round(vd * 2.5); abAim = false; abNote += ' (aimed 2.5x)'; }
              // ABILITY — HAYMAKER: the windup is the telegraph; the landing
              // is the punctuation.
              if (abHaymakerRound) { vd = vd * 2; abNote += ' (HAYMAKER x2)'; }
              // ABILITY — STALK: the stalker's opening — first blood, +4.
              if (round === 1 && vHasAb('stalk')) { ffFired('stalk'); vd += 4; abNote += ' (stalker\'s opening +4)'; }
              // ABILITY — DEAD AIM: the executioner's shot — a wounded lead
              // gets the patient kill.
              if (lead.hp < lead.maxHp * 0.35 && vHasAb('dead_aim') && ffFeed('dead_aim', 'dead_aim_shot')) { ffFired('dead_aim'); vd = vd * 2; abNote += ' (dead aim x2)'; }
              // ABILITY — BLOOD TRAIL: the blood tells everything — follow
              // it in, +2 against a bleeding lead.
              else if (lead.hp < lead.maxHp * 0.5 && vHasAb('blood_trail')) { ffFired('blood_trail'); vd += 2; abNote += ' (blood trail +2)'; }
              // ABILITY — TRADE OF BLOWS (settle_debt): every hit taken is a
              // hit given back with interest. Once per fight.
              if (!abDebtSettled && vHasAb('trade_of_blows') && abLastRoundTaken > 20 && ffFeed('trade_of_blows', 'settle_debt')) {
                abDebtSettled = true; ffFired('trade_of_blows'); vd = Math.round(vd * 1.5); abNote += ' (debt settled 1.5x)';
              }
              // APEXHOOK (2026-10-16): the apex-trick villager-damage effects.
              // The sigW4/sigW5 ports arm flags on the rec; the effects land
              // HERE, on the villager's strike (their "best trick") — the
              // honest port of the TB mechanics. Defensive disruptions, never
              // damage buffs (parity).
              // EDITOR: the cut — the swing hits the cutting-room floor. But
              // a villager who did something contradictory (last action not a
              // strike) breaks continuity — the scissors can't cut cleanly.
              if (rec.editorCuts) {
                rec.editorCuts = 0;
                var _akE = rec.actionKinds || [];
                var _lastE = _akE.length ? _akE[_akE.length - 1] : 'strike';
                if (_lastE !== 'strike') {
                  rec.log.push('R' + round + ': CUT — but the film doesn\u2019t match. ' + vName + ' did something unexpected; the scissors can\u2019t cut cleanly. (Continuity error.)');
                } else {
                  vd = 0;
                  rec.log.push('R' + round + ': CUT — ' + vName + '\u2019s swing hits the cutting-room floor. It never happened.');
                }
              }
              // CANCELLATION: under review — the tricks are un-taught.
              if (rec.cancelStrip) { vd = Math.round(vd * 0.7); abNote += ' (under review — un-taught)'; }
              // AUDIT: the tax — best trick at half strength.
              if ((rec.auditTaxRounds | 0) > 0) { rec.auditTaxRounds--; vd = Math.round(vd / 2); abNote += ' (audited — half strength)'; }
              // REUNION: the mirror — repeated strikes wear thin (TB:
              // 0.85^(n-2) for the nth strike, n>=3). Novelty (the
              // wait:reunion-novel trick) resets the count.
              if (mdef.id === 'reunion' && (rec.strikesThrown | 0) >= 3) {
                vd = Math.max(1, Math.round(vd * Math.pow(0.85, (rec.strikesThrown | 0) - 2)));
                abNote += ' (mirrored — worn thin)';
              }
              // APEXHOOK: track the strike for the reunion mirror + the
              // editor/cancellation pattern checks.
              try { (rec.actionKinds || (rec.actionKinds = [])).push('strike'); } catch (e) {}
              rec.strikesThrown = (rec.strikesThrown | 0) + 1;
              if (gpF) { var _gpLogN4 = rec.log.length; try { var _vd0 = vd; vd = GPf.fieldStrike(gpF, vd, gpC({ round: round, lead: lead, mStunned: mStunnedThisRound })); if (vd !== _vd0) abNote += ' (x' + (vd / Math.max(1, _vd0)).toFixed(1) + ')'; } catch (e) { console.warn('[godpath] fieldStrike', e); } gpTag(_gpLogN4); }
              // BLOODED (sim-wave5kill-a): the outgoing half in the
              // field — a blooded village's strikes land harder on
              // Producers (wave 5). Applied here, after every other
              // strike modifier, so the twoblow window and the damage
              // log both see the blooded number. The volley is untouched.
              if ((mdef && (mdef.wave | 0)) === 5 && vd > 0 && this.villageBlooded && this.villageBlooded()) {
                try {
                  var _bdm = (typeof this.bloodedCfg === 'function' ? this.bloodedCfg().dmgMult : 1.5) || 1.5;
                  vd = Math.round(vd * _bdm);
                  if (!rec.bloodedTold) {
                    rec.bloodedTold = true;
                    rec.log.push('R' + round + ': ' + this.bloodedLine());
                  }
                } catch (e) { console.warn('[blooded] field strike', e); }
              }
              // DMGPIN (sim-dmgpin-b): the pinned quad strikes as one —
              // every strike lands with the unit's weight behind it.
              // x2 on the rolled strike, after every other modifier
              // (so the twoblow window and the damage log both see the
              // doubled number, the same placement BLOODED uses).
              // Strikes only: the volley, the ambush opening, the
              // contact finish and ability-touch damage are untouched.
              if (dmgPinOn && vd > 0) {
                vd = Math.round(vd * 2);
                abNote += ' (pinned quad x2)';
                dmgPinTell();
              }
              // TWOBLOW (sim-twoblow-a, 2026-10-31): a proven blow is
              // vd > 0 after every multiplier, as actually landed.
              // A 0-damage swing (mirage miss, editor cut) proves
              // nothing and neither enters the window nor counts as
              // this round's strike for gate 5.
              if (vd > 0) {
                twoblowLast.push(vd);
                if (twoblowLast.length > 2) twoblowLast.shift();
                vStruckThisRound = true;
                rec.twoblowLastTwo = twoblowLast.slice();
                rec.twoblowSum = twoblowLast.length === 2 ? twoblowLast[0] + twoblowLast[1] : null;
              }
              lead.hp -= vd; rec.mDealt += vd;
              if (lead.hp <= 0) lead.alive = false;
              rec.log.push('R' + round + ': ' + vName + ' strikes for ' + vd + abNote + ' (' + Math.max(0, lead.hp) + ' left)');
            }
            // the ally fights too — a second pair of hands, off-balance from
            // rushing in. A new combatant, not a buff to anyone's stats.
            // WINFIELD-DMG (2026-11-03): the ally strikes with their OWN
            // weapon on the same tactical formula as the leader
            // ([4+wb, 8+wb], wb = halved fold-in). The old flat [3,6]
            // made a machete ally deal ~4/round while the same machete
            // in the leader's hands dealt ~24 — the "party" was solo
            // in practice. Foreign allies (no gear record) keep [3,6].
            if (allyIn && allyHp > 0 && lead.hp > 0) {
              var ad = (allyWb != null) ? lroll([4 + allyWb, 8 + allyWb]) : lroll([3, 6]);
              if (allyWb != null && allyStrikeMult !== 1) ad = Math.round(ad * allyStrikeMult);
              // TIERSTRIKE (sim-gearup-b2): the ally's own gear tier.
              if (allyWb != null && tierStrikeOn && allyTierMult !== 1) ad = Math.round(ad * allyTierMult);
              // BLOODED (sim-wave5kill-a): the ally's strike, same rule.
              // Village allies only — a foreign ally was never taught by
              // the village's veterans (opts.foreignAllies marks them).
              // The Live Broadcast echo below is the ability's own damage
              // and stays unmodified.
              if ((mdef && (mdef.wave | 0)) === 5 && ad > 0 && allyWb != null && !(opts.foreignAllies || {})[allyVid] && this.villageBlooded && this.villageBlooded()) {
                try {
                  var _bdm2 = (typeof this.bloodedCfg === 'function' ? this.bloodedCfg().dmgMult : 1.5) || 1.5;
                  ad = Math.round(ad * _bdm2);
                  if (!rec.bloodedTold) {
                    rec.bloodedTold = true;
                    rec.log.push('R' + round + ': ' + this.bloodedLine());
                  }
                } catch (e) { console.warn('[blooded] field ally strike', e); }
              }
              // DMGPIN (sim-dmgpin-b): the first ally's strike, same rule.
              if (dmgPinOn && ad > 0) { ad = Math.round(ad * 2); dmgPinTell(); }
              // TRICKOPEN: the lead's trick opened it — this
              // ally strike lands in the window (x2).
              if (trickOpenRound && ad > 0) {
                rec.trickOpen.bonusDmg += ad;
                if (!rec.trickOpen._loggedRound || rec.trickOpen._loggedRound !== round) {
                  rec.trickOpen._loggedRound = round;
                  rec.trickOpen.fires++;
                  rec.log.push('R' + round + ': the trick opens it — ' + vName + ' holds its attention and the party strikes through the gap. (trick opening x2)');
                }
                ad = Math.round(ad * 2);
              }
              lead.hp -= ad; rec.mDealt += ad; rec.allyDealt += ad;
              if (lead.hp <= 0) lead.alive = false;
              rec.log.push('R' + round + ': ' + allyName + ' strikes for ' + ad + (allyStrikeMult !== 1 ? ' (x' + allyStrikeMult.toFixed(1) + ')' : '') + (tierStrikeOn && allyTierMult !== 1 ? ' (tier x' + allyTierMult.toFixed(1) + ')' : '') + (dmgPinOn ? ' (pinned x2)' : '') + ' (' + Math.max(0, lead.hp) + ' left)');
              // GEARTIER-A (abilities pass): Live Broadcast — the ally
              // fights louder for two rounds. The counter is set by
              // fieldAct on the call round and consumed here, one
              // extra strike per round, so the call round counts as
              // round one of the two.
              if (gpF && gpF.broadcastN > 0 && lead.hp > 0) {
                gpF.broadcastN--;
                var _bd = (allyWb != null) ? lroll([4 + allyWb, 8 + allyWb]) : lroll([3, 6]);
                if (allyWb != null && allyStrikeMult !== 1) _bd = Math.round(_bd * allyStrikeMult);
                // TIERSTRIKE (sim-gearup-b2): the broadcast echo is the
                // same ally's extra strike — it scales with their tier.
                if (allyWb != null && tierStrikeOn && allyTierMult !== 1) _bd = Math.round(_bd * allyTierMult);
                // DMGPIN (sim-dmgpin-b): the broadcast echo is the same
                // ally's extra strike — it doubles with the rest.
                if (dmgPinOn && _bd > 0) { _bd = Math.round(_bd * 2); dmgPinTell(); }
                lead.hp -= _bd; rec.mDealt += _bd; rec.allyDealt += _bd;
                if (lead.hp <= 0) lead.alive = false;
                rec.log.push('R' + round + ': ' + allyName + ' strikes again, louder — ' + _bd + (dmgPinOn ? ' (pinned x2)' : '') + ' (' + Math.max(0, lead.hp) + ' left). (Live Broadcast)');
              }
            }
            // FIGHTALLY2: the second ally fights too — same tactical
            // formula on their OWN weapon, same blooded rule, their own
            // dealt tally (rec.ally2Dealt) feeding the shared
            // rec.allyDealt total. Live Broadcast stays the first
            // ally's echo (singular by design, like the god-path hooks).
            if (ally2On && ally2In && ally2Hp > 0 && lead.hp > 0) {
              var ad2 = (ally2Wb != null) ? lroll([4 + ally2Wb, 8 + ally2Wb]) : lroll([3, 6]);
              if (ally2Wb != null && ally2StrikeMult !== 1) ad2 = Math.round(ad2 * ally2StrikeMult);
              // TIERSTRIKE (sim-gearup-b2): the second ally's own gear tier.
              if (ally2Wb != null && tierStrikeOn && ally2TierMult !== 1) ad2 = Math.round(ad2 * ally2TierMult);
              if ((mdef && (mdef.wave | 0)) === 5 && ad2 > 0 && ally2Wb != null && !(opts.foreignAllies || {})[ally2Vid] && this.villageBlooded && this.villageBlooded()) {
                try {
                  var _bdm2b = (typeof this.bloodedCfg === 'function' ? this.bloodedCfg().dmgMult : 1.5) || 1.5;
                  ad2 = Math.round(ad2 * _bdm2b);
                  if (!rec.bloodedTold) {
                    rec.bloodedTold = true;
                    rec.log.push('R' + round + ': ' + this.bloodedLine());
                  }
                } catch (e) { console.warn('[blooded] field ally2 strike', e); }
              }
              // DMGPIN (sim-dmgpin-b): the second ally's strike, same rule.
              if (dmgPinOn && ad2 > 0) { ad2 = Math.round(ad2 * 2); dmgPinTell(); }
              // TRICKOPEN: the lead's trick opened it — this
              // ally strike lands in the window (x2).
              if (trickOpenRound && ad2 > 0) {
                rec.trickOpen.bonusDmg += ad2;
                if (!rec.trickOpen._loggedRound || rec.trickOpen._loggedRound !== round) {
                  rec.trickOpen._loggedRound = round;
                  rec.trickOpen.fires++;
                  rec.log.push('R' + round + ': the trick opens it — ' + vName + ' holds its attention and the party strikes through the gap. (trick opening x2)');
                }
                ad2 = Math.round(ad2 * 2);
              }
              lead.hp -= ad2; rec.mDealt += ad2; rec.allyDealt += ad2; rec.ally2Dealt += ad2;
              if (lead.hp <= 0) lead.alive = false;
              rec.log.push('R' + round + ': ' + ally2Name + ' strikes for ' + ad2 + (ally2StrikeMult !== 1 ? ' (x' + ally2StrikeMult.toFixed(1) + ')' : '') + (tierStrikeOn && ally2TierMult !== 1 ? ' (tier x' + ally2TierMult.toFixed(1) + ')' : '') + (dmgPinOn ? ' (pinned x2)' : '') + ' (' + Math.max(0, lead.hp) + ' left)');
            }
            // ALLYSLOT3: the third ally fights too — same tactical
            // formula on their OWN weapon, same blooded rule, their own
            // dealt tally (rec.ally3Dealt) feeding the shared
            // rec.allyDealt total.
            if (ally3On && ally3In && ally3Hp > 0 && lead.hp > 0) {
              var ad3 = (ally3Wb != null) ? lroll([4 + ally3Wb, 8 + ally3Wb]) : lroll([3, 6]);
              if (ally3Wb != null && ally3StrikeMult !== 1) ad3 = Math.round(ad3 * ally3StrikeMult);
              // TIERSTRIKE (sim-gearup-b2): the third ally's own gear tier.
              if (ally3Wb != null && tierStrikeOn && ally3TierMult !== 1) ad3 = Math.round(ad3 * ally3TierMult);
              if ((mdef && (mdef.wave | 0)) === 5 && ad3 > 0 && ally3Wb != null && !(opts.foreignAllies || {})[ally3Vid] && this.villageBlooded && this.villageBlooded()) {
                try {
                  var _bdm3b = (typeof this.bloodedCfg === 'function' ? this.bloodedCfg().dmgMult : 1.5) || 1.5;
                  ad3 = Math.round(ad3 * _bdm3b);
                  if (!rec.bloodedTold) {
                    rec.bloodedTold = true;
                    rec.log.push('R' + round + ': ' + this.bloodedLine());
                  }
                } catch (e) { console.warn('[blooded] field ally3 strike', e); }
              }
              // DMGPIN (sim-dmgpin-b): the third ally's strike, same rule.
              if (dmgPinOn && ad3 > 0) { ad3 = Math.round(ad3 * 2); dmgPinTell(); }
              // TRICKOPEN: the lead's trick opened it — this
              // ally strike lands in the window (x2).
              if (trickOpenRound && ad3 > 0) {
                rec.trickOpen.bonusDmg += ad3;
                if (!rec.trickOpen._loggedRound || rec.trickOpen._loggedRound !== round) {
                  rec.trickOpen._loggedRound = round;
                  rec.trickOpen.fires++;
                  rec.log.push('R' + round + ': the trick opens it — ' + vName + ' holds its attention and the party strikes through the gap. (trick opening x2)');
                }
                ad3 = Math.round(ad3 * 2);
              }
              lead.hp -= ad3; rec.mDealt += ad3; rec.allyDealt += ad3; rec.ally3Dealt += ad3;
              if (lead.hp <= 0) lead.alive = false;
              rec.log.push('R' + round + ': ' + ally3Name + ' strikes for ' + ad3 + (ally3StrikeMult !== 1 ? ' (x' + ally3StrikeMult.toFixed(1) + ')' : '') + (tierStrikeOn && ally3TierMult !== 1 ? ' (tier x' + ally3TierMult.toFixed(1) + ')' : '') + (dmgPinOn ? ' (pinned x2)' : '') + ' (' + Math.max(0, lead.hp) + ' left)');
            }
          }
        }
        // ---- morale: situational, never a flat roll ----
        // KNOWLEDGE AGGREGATOR (2026-10-12): the village learns together — a
        // villager who lives through the round brings the monster's move home.
        if (vAlive && vHp > 0 && roundAtkName && roundAtkName !== 'attack') {
          try {
            var _vp = this.state.villagePatterns || (this.state.villagePatterns = {});
            var _ve = _vp[mdef.id] || (_vp[mdef.id] = {});
            _ve[roundAtkName] = true;
          } catch (e) {}
        }
        if (vHp <= 0 && gpF) {
          var _gpLogN5 = rec.log.length;
          try {
            var _gpHp = GPf.fieldCheatDeath(gpF, gpC({ round: round }));
            if (_gpHp) {
              vHp = _gpHp; vAlive = true;
              if (gpF.shedGear) { wb = 0; varmor = gpF.armorAdd || 0; gearTier = 1; gearTierMult = 1; gpF.shedGear = false; }
            }
          } catch (e) { console.warn('[godpath] cheat death', e); }
          gpTag(_gpLogN5);
        }
        if (vHp <= 0) { vAlive = false; rec.outcome = 'vDie'; break; }
        if (vHp / vHpMax < rec.minHpFrac) rec.minHpFrac = vHp / vHpMax;
        _lsNoteShape(); // LEADSHIELD2: wounded-by-the-blow shape, before any flee below
        // TWOBLOW COMPANION (sim-twoblow-a, 2026-10-31; retained from
        // fieldfinish2): a committed fighter holds to 40%, not to
        // the 5% winning floor. Additional, never a replacement for
        // normal morale; the lead-fell kill below still takes
        // precedence (members[0].hp > 0 guard), and sealed arenas
        // are untouched.
        if (rec.committedFinish && !opts.noFlee && members[0].hp > 0 && (vHp / vHpMax) < 0.40) {
          rec.outcome = 'vFlee'; rec.fleeHpFrac = vHp / vHpMax;
          rec.log.push(vName + ' is past holding even a finished fight — they run while running still works. (Committed-finish floor)');
          break;
        }
        // COUNTER EXECUTION (2026-10-13): the dance is a per-round flag — a
        // mistimed dance (monster went first) must not leak into a later
        // downbeat. Clear after the round's phases all ran.
        rec.trickDance = 0;
        // THE LEAD FELL THIS ROUND (unified tracks 2026-10-14): decide it
        // before morale. Morale reads the first LIVE member, so a lead
        // dropped by the villager's blow (haymaker x2) could still read as
        // "hopeless" against the pack-mates and end in vFlee with the lead
        // at 0 HP (a zombie entity). Surfaced once villagers learned track
        // skills before the System's arrival.
        if (members[0].hp <= 0) {
          rec.outcome = 'vKill';
          for (var mz = 0; mz < members.length; mz++) { members[mz].hp = 0; members[mz].alive = false; }
          rec.log.push('The lead falls — the pack\'s coordination shatters. The rest scatter or die.');
          break;
        }
        // SITUATIONAL MORALE (Steve 2026-10-09): after a couple of rounds the
        // trajectory is legible. Winning -> commit (only the floor breaks
        // them). Hopeless and alone -> believable flight. Hopeless with help
        // near -> shout instead of scattering.
        var fleeAt = vBreak, hopeless = false, winning = false;
        // SHOUTREC (sim-shoutrec-a, 2026-10-29): per-round cumulative
        // damage totals at morale entry (after the action phase).
        // Record only — no RNG, no stat, no decision reads this array.
        try { (rec.roundTotals = rec.roundTotals || []).push({ round: round, mDealt: rec.mDealt, vTaken: rec.vTaken, allyDealt: rec.allyDealt, allyTaken: rec.allyTaken }); } catch (e) {}
        // FINISHLOG: the round's action phase is done (nothing after this
        // point in the round deals damage), so close the round record here.
        try { if (_flOn) _flCloseRound(); } catch (e) {}
        if (round >= 2) {
          var mlead = null;
          for (var lj = 0; lj < members.length; lj++) { if (members[lj].hp > 0) { mlead = members[lj]; break; } }
          if (mlead) {
            // REALARMOR (sim-realarmor-b): with the lever on, the race
            // reads the real-armor parallel totals; off, the P4 totals
            // exactly as before. Everything below (hypo HP, party pool,
            // 0.85 hopeless / 1.1 winning margins) is unchanged.
            var _raceV = realArmorOn ? rec.vTakenReal : rec.vTakenP4;
            var _raceA1 = realArmorOn ? rec.allyTakenReal : rec.allyTakenP4;
            var _raceA2 = realArmorOn ? rec.ally2TakenReal : rec.ally2TakenP4;
            var _raceA3 = realArmorOn ? rec.ally3TakenReal : rec.ally3TakenP4;
            var vDpr = rec.mDealt / round, mDpr = _raceV / round;
            var rtk = mlead.hp / Math.max(1, vDpr);  // rounds to drop the lead
            // FIGHTBLEND-B (sim-fightblend-b, 2026-11-08): the morale read
            // runs on the HYPOTHETICAL trajectory — the HP the fighter
            // would have if every blow had landed through protection 4
            // (vHpStart minus the P4 total), against the P4 incoming rate.
            // The live HP still carries the worn protection; only the
            // judgment imagines protection 4. The party variant uses the
            // hypothetical ally HP the same way.
            var vHpHypo = vHpStart - _raceV;
            // HYPOFLOOR (sim-hypofloor-b): a fighter cannot be "more
            // than dead" in the imagined fight — floor each
            // hypothetical HP at 0 so one deeply-negative term stops
            // dragging the pooled survival below the kill horizon.
            // Gated on hypoFloorQuad (same door terms as DOORFLEE2);
            // off-mode is byte-identical.
            if (hypoFloorQuad && vHpHypo < 0) vHpHypo = 0;
            var rtd = vHpHypo / Math.max(1, mDpr);   // rounds until the villager drops (as if prot 4)
            // WINFIELD-DMG (2026-11-03): with a live ally standing, the
            // honest comparison is the PARTY's survival against the
            // beast's TTK — two bodies, total incoming — not the
            // leader's alone. mDealt already counts party damage, so
            // only the survival side changes. Solo fights are identical.
            // FIGHTALLY2: the party's survival pool — leader plus each
            // live ally's hypothetical HP, against the party's total
            // incoming rate. With only the first ally live this is
            // algebraically the old formula.
            var _partyHpHypo = vHpHypo, _partyTakenP4 = _raceV;
            if (allyIn && allyHp > 0 && allyEntryHp > 0) {
              _partyHpHypo += hypoFloorQuad ? Math.max(0, allyEntryHp - _raceA1) : (allyEntryHp - _raceA1);
              _partyTakenP4 += _raceA1;
            }
            if (ally2On && ally2In && ally2Hp > 0 && ally2EntryHp > 0) {
              _partyHpHypo += hypoFloorQuad ? Math.max(0, ally2EntryHp - _raceA2) : (ally2EntryHp - _raceA2);
              _partyTakenP4 += _raceA2;
            }
            if (ally3On && ally3In && ally3Hp > 0 && ally3EntryHp > 0) {
              _partyHpHypo += hypoFloorQuad ? Math.max(0, ally3EntryHp - _raceA3) : (ally3EntryHp - _raceA3);
              _partyTakenP4 += _raceA3;
            }
            if (_partyTakenP4 !== _raceV) {
              rtd = _partyHpHypo / Math.max(1, _partyTakenP4 / round);
            }
            hopeless = rtd < rtk * 0.85;              // losing before the lead falls — slow bleeds count (loosened 2026-10-13, was 0.6)
            // COUNTERWIRE (2026-10-16): trick-aware morale. A villager
            // performing a KNOWN trick (rec.trickLog non-empty) is not
            // losing the damage race — they are playing the trick's game
            // (redactor quiet, eulogy contradict...), which deliberately
            // skips strikes. Calling that hopeless fled them mid-trick.
            // They hold the line while they have the HP to see it through
            // (>25%); below that, normal morale applies. Death (vHp<=0) is
            // still honest and separate.
            if (hopeless && rec.trickLog && rec.trickLog.length && vHp > vHpMax * 0.25) {
              hopeless = false;
              rec.log.push(vName + ' holds the line — working the trick, not the damage race.');
            }
            // WINFIELD-DMG (2026-11-03): the same hold for a fighter who
            // KNOWS the trick but has not performed it yet. The round-2
            // damage race cannot see the trick's effect — congregation
            // argue first fires on round 3, after the round-2 hopeless
            // check — so a knowledgeable villager fled before ever
            // using the counterplay they knew. Hold on the same terms
            // (>25% HP); below that, normal morale applies. Floor flee
            // and death are untouched, and fighters who know no trick
            // (intentWhy !== 'trick-known') are byte-identical.
            if (hopeless && !(rec.trickLog && rec.trickLog.length) && rec.intentWhy === 'trick-known' && vHp > vHpMax * 0.25) {
              hopeless = false;
              rec.log.push(vName + ' holds the line — they know how this one is fought, and have not had their turn to prove it.');
            }
            winning = rtk <= rtd * 1.1;              // drops the lead first (or trades)
            if (winning) rec.everWinning = true;
            if (hopeless) rec.everHopeless = true;
          }
        }
        // FINISHERSIZE (sim-finishersize-a, 2026-11-06): the committed
        // finish, kept. A fighter who committed at contact holds while
        // the kill is still in sight — the 3-round cap is decided at
        // the top of the round (see there), so the hold here is only
        // the morale half: the hopeless flee is suppressed while the
        // fighter holds above the 40% companion floor. Death, the
        // floor itself, and the 5% winning floor below all still apply,
        // and a trick round still spends the round (a Eulogy dismissal
        // still dismisses — the commit never touches signature exits).
        // Twoblow commits are untouched (kind !== 'met-below-break').
        if (rec.committedFinish && rec.committedFinishKind === 'met-below-break' && members[0].hp > 0 && !opts.noFlee && (vHp / vHpMax) >= 0.40) {
          if (hopeless && !rec.fsHoldLogged) {
            rec.fsHoldLogged = true;
            rec.log.push(vName + ' holds — ' + mPhrase + ' is broken and almost down. They are not letting it walk away. (Committed finish)');
          }
          hopeless = false;
          fleeAt = 0.05;
        }
        // DOORFLEE2 (sim-doorflee2-b, finding #2619): a pinned quad at a
        // door holds while the LIVE race says it is winning AND the
        // LEADER themself can survive the whole remaining fight. The
        // hopeless read above judges the fight as if everyone's armor
        // were protection 4 — on a door, where the party wears tier
        // armor (protection ~33 lets through ~20% of a blow,
        // protection 4 lets through ~68%), the imagined damage runs
        // ~3x the real damage, the leader's imagined health goes
        // deeply negative after a few rounds, and that negative
        // number drags the whole four-person party's pooled survival
        // below the kill horizon — so a quad that is actually winning
        // (monster 1-3 rounds from death, three allies nearly
        // untouched) reads as hopeless and runs. The hold re-reads
        // the SAME race on live numbers — live party HP left against
        // live damage taken per round, same 1.1 winning margin — and
        // only while the quad is a pinned door fight (doorFlee2Quad)
        // and the P4 read actually said hopeless. The guard is
        // LEADER-SURVIVAL-ONLY: the leader's live HP must exceed
        // their incoming rate times the rounds left to kill
        // (vHp > leaderRate * rtk) — the leader must plausibly
        // survive the whole remaining fight, not just the next round.
        // The DOORFLEE guard (vHp > leaderRate, one round of
        // foresight) let the leader survive the next round and die
        // two rounds later on 3 of 8 held doors, so it is replaced,
        // not kept alongside. The hold never touches learn-first
        // withdrawal, death, signature exits, or sealed arenas. A
        // quad that is losing on live numbers flees exactly as
        // before. No RNG is drawn; off-mode (DOORFLEE2 unset) never
        // reaches this block.
        if (doorFlee2Quad && !opts.noFlee && rec.intent !== 'learn' && hopeless && round >= 2 && members[0].hp > 0) {
          var _df2Lead = null;
          for (var _df2j = 0; _df2j < members.length; _df2j++) { if (members[_df2j].hp > 0) { _df2Lead = members[_df2j]; break; } }
          if (_df2Lead) {
            var _df2Entry = vHpStart + Math.max(0, allyEntryHp) + Math.max(0, ally2EntryHp) + Math.max(0, ally3EntryHp);
            var _df2Live = Math.max(0, vHp) + Math.max(0, allyHp) + Math.max(0, ally2Hp) + Math.max(0, ally3Hp);
            var _df2TakenRate = Math.max(0, _df2Entry - _df2Live) / round;
            var _df2Rtk = _df2Lead.hp / Math.max(1, rec.mDealt / round);
            var _df2Rtd = _df2TakenRate > 0 ? _df2Live / _df2TakenRate : Infinity;
            var _df2LeaderRate = Math.max(0, vHpStart - vHp) / round;
            if (_df2Rtk <= _df2Rtd * 1.1 && vHp > _df2LeaderRate * _df2Rtk) {
              if (!rec.doorHoldLogged) {
                rec.doorHoldLogged = true;
                rec.log.push(vName + ' holds the door — the fight is theirs on the numbers they can see, and the quad is not leaving it. (Door hold)');
              }
              rec.doorHold = (rec.doorHold | 0) + 1;
              hopeless = false;
              winning = true;
              rec.everWinning = true;
              fleeAt = 0.05;
            }
          }
        }
        // FLEEGUARD (sim-fleeguard-b, finding #2602): the live-numbers
        // guard on the hopeless read, generalized from the DOORFLEE2
        // door hold to every wild wave-4+ fight. The hopeless read
        // above judges the fight as if everyone's armor were
        // protection 4 — where the party wears tier armor the
        // imagined damage runs ~3x the real damage, so a party that
        // is actually winning (monster 1–3 rounds from death, the
        // leader healthy on live numbers) reads as hopeless and runs.
        // The hold re-reads the SAME race on live numbers — live
        // party HP left against live damage taken per round, same 1.1
        // winning margin — and only while the P4 read actually said
        // hopeless. The guard is LEADER-SURVIVAL-ONLY (the DOORFLEE2
        // lesson): the leader's live HP must exceed their incoming
        // rate times the rounds left to kill (vHp > leaderRate *
        // rtk) — the leader must plausibly survive the whole
        // remaining fight, not just the next round. The hold never
        // touches the bravery floor ("past holding"), learn-first
        // withdrawal, death, signature exits, or sealed arenas. A
        // party losing on live numbers flees exactly as before. No
        // RNG is drawn; off-mode (FLEEGUARD unset) never reaches
        // this block.
        if (fleeguardOn && !opts.noFlee && rec.intent !== 'learn' && hopeless && round >= 2 && members[0].hp > 0) {
          var _fgLead = null;
          for (var _fgj = 0; _fgj < members.length; _fgj++) { if (members[_fgj].hp > 0) { _fgLead = members[_fgj]; break; } }
          if (_fgLead) {
            var _fgEntry = vHpStart + Math.max(0, allyEntryHp) + Math.max(0, ally2EntryHp) + Math.max(0, ally3EntryHp);
            var _fgLive = Math.max(0, vHp) + Math.max(0, allyHp) + Math.max(0, ally2Hp) + Math.max(0, ally3Hp);
            var _fgTakenRate = Math.max(0, _fgEntry - _fgLive) / round;
            var _fgRtk = _fgLead.hp / Math.max(1, rec.mDealt / round);
            var _fgRtd = _fgTakenRate > 0 ? _fgLive / _fgTakenRate : Infinity;
            var _fgLeaderRate = Math.max(0, vHpStart - vHp) / round;
            if (_fgRtk <= _fgRtd * 1.1 && vHp > _fgLeaderRate * _fgRtk) {
              if (!rec.fleeguardHoldLogged) {
                rec.fleeguardHoldLogged = true;
                rec.log.push(vName + ' holds — the numbers they can see say this fight is theirs, and they are not leaving it. (Live-numbers guard)');
              }
              rec.fleeguardHold = (rec.fleeguardHold | 0) + 1;
              hopeless = false;
              winning = true;
              rec.everWinning = true;
              fleeAt = 0.05;
            }
          }
        }
        // FLEESTAY (sim-fleestay-b): geared-party stay decision +
        // denominator counters (record-only both env modes). Scope:
        // expedition origin only (opts.expedition, passed solely by
        // expeditionMonster — the leadshield2 scope-leak lesson),
        // wave>=4, round>=2 morale check. Shape: party>=2 live and
        // a tier>1 weapon multiplier among the live party. Eligible:
        // shape + P4 hopeless + clearly winnable on REAL numbers —
        // rtkReal (monster lead HP / party dpr, tier multipliers
        // already in rec.mDealt) <= 6, party survival margin
        // rtkReal*1.5 <= rtdRealParty (live party HP / actual taken
        // rate through real armor), leader survival margin
        // vHp > leaderRealRate * rtkReal * 1.25 (realarmor2: pooled
        // race can read winning while the front person dies). Fire
        // (FLEESTAY=1, or FLEESTAY=narrow with leader margin
        // >=2.0 — sim-narrowstay-b: fleestay2 fatal tail sat at
        // margin 1.51/1.79, kills median 4.68; narrow keeps the
        // broad eligible denominator, narrowChecks counts the
        // margin>=2.0 subset): hopeless suppressed, fleeAt 0.05,
        // voiced once per fight by the lead. No RNG drawn; a later
        // round failing the test flees exactly as today. Ordinary
        // (un-geared / solo / non-expedition / wave<4) parties never
        // reach the fire branch.
        if (!opts.noFlee && opts.expedition === true && wave >= 4 && round >= 2 && members[0].hp > 0 && vHp > 0) {
          rec.fleeStay.checks++;
          var _fstLive = 1, _fstMaxMult = gearTierMult || 1;
          var _fstLiveHp = Math.max(0, vHp), _fstEntryHp = vHpStart;
          if (allyIn && allyHp > 0) { _fstLive++; _fstLiveHp += allyHp; _fstEntryHp += Math.max(0, allyEntryHp); if ((allyTierMult || 1) > _fstMaxMult) _fstMaxMult = allyTierMult; }
          if (ally2In && ally2Hp > 0) { _fstLive++; _fstLiveHp += ally2Hp; _fstEntryHp += Math.max(0, ally2EntryHp); if ((ally2TierMult || 1) > _fstMaxMult) _fstMaxMult = ally2TierMult; }
          if (ally3In && ally3Hp > 0) { _fstLive++; _fstLiveHp += ally3Hp; _fstEntryHp += Math.max(0, ally3EntryHp); if ((ally3TierMult || 1) > _fstMaxMult) _fstMaxMult = ally3TierMult; }
          if (_fstLive >= 2 && _fstMaxMult > 1) {
            rec.fleeStay.shapeChecks++;
            if (hopeless && rec.intent !== 'learn') {
              rec.fleeStay.hopelessShapeChecks++;
              var _fstDpr = rec.mDealt / round;
              var _fstRtk = _fstDpr > 0 ? members[0].hp / _fstDpr : Infinity;
              var _fstTakenRate = Math.max(0, _fstEntryHp - _fstLiveHp) / round;
              var _fstRtd = _fstTakenRate > 0 ? _fstLiveHp / _fstTakenRate : Infinity;
              var _fstLeaderRate = Math.max(0, vHpStart - vHp) / round;
              var _fstLeaderMargin = (_fstLeaderRate * _fstRtk) > 0 ? vHp / (_fstLeaderRate * _fstRtk) : Infinity;
              if (_fstRtk <= 6 && _fstRtk * 1.5 <= _fstRtd && vHp > _fstLeaderRate * _fstRtk * 1.25) {
                rec.fleeStay.eligibleChecks++;
                if (_fstLeaderMargin >= 2.0) rec.fleeStay.narrowChecks++;
                rec.fleeStay.eligibleRow = true;
                if (!rec.fleeStay.firstEligible) {
                  rec.fleeStay.firstEligible = { round: round,
                    rtkReal: +_fstRtk.toFixed(2),
                    rtdRealParty: isFinite(_fstRtd) ? +_fstRtd.toFixed(2) : 'Inf',
                    leaderMargin: isFinite(_fstLeaderMargin) ? +_fstLeaderMargin.toFixed(2) : 'Inf',
                    partyLive: _fstLive, maxTierMult: _fstMaxMult,
                    monsterHp: members[0].hp, partyDpr: +_fstDpr.toFixed(2),
                    leadHp: vHp };
                }
                if (fleeStayOn && (!fleeStayNarrow || _fstLeaderMargin >= 2.0)) {
                  rec.fleeStay.fires++;
                  if (!rec.fleeStayTold) {
                    rec.fleeStayTold = true;
                    // STAYVOICE (sim-stayvoice-b): read the party's
                    // real wound state at the fire moment — lead +
                    // every joined ally slot (a down ally keeps its
                    // vid/name with hp<=0 after allyIn clears).
                    // Wounded = joined and hp < max; down = hp<=0.
                    // Recorded in BOTH voice modes (record-only) so
                    // the analyzer can join fire -> line and prove
                    // the named person was actually hurt.
                    var _svMembers = [{ id: vid, name: vName, role: 'speaker',
                      hp: vHp, max: vHpMax, entry: vHpStart,
                      wounded: vHp < vHpMax, down: vHp <= 0 }];
                    if (allyVid) _svMembers.push({ id: allyVid, name: allyName, role: 'companion',
                      hp: allyHp, max: allyMax, entry: allyEntryHp,
                      wounded: allyHp < allyMax, down: allyHp <= 0 });
                    if (ally2Vid) _svMembers.push({ id: ally2Vid, name: ally2Name, role: 'companion',
                      hp: ally2Hp, max: ally2Max, entry: ally2EntryHp,
                      wounded: ally2Hp < ally2Max, down: ally2Hp <= 0 });
                    if (ally3Vid) _svMembers.push({ id: ally3Vid, name: ally3Name, role: 'companion',
                      hp: ally3Hp, max: ally3Max, entry: ally3EntryHp,
                      wounded: ally3Hp < ally3Max, down: ally3Hp <= 0 });
                    var _svSpeakerW = _svMembers[0].wounded;
                    var _svDown = null, _svCompW = null;
                    for (var _svi = 1; _svi < _svMembers.length; _svi++) {
                      var _svm = _svMembers[_svi];
                      if (_svm.down && !_svDown) _svDown = _svm;
                      if (_svm.wounded && !_svm.down &&
                          (!_svCompW || (_svm.hp / Math.max(1, _svm.max)) < (_svCompW.hp / Math.max(1, _svCompW.max))))
                        _svCompW = _svm;
                    }
                    var _svKind = _svDown ? 'down'
                      : (_svSpeakerW && _svCompW) ? 'both'
                      : _svCompW ? 'companion'
                      : _svSpeakerW ? 'speaker' : 'clean';
                    var _svNamed = _svDown || _svCompW || null;
                    // STAYSEVERITY tiers (frozen prereg §2): light
                    // hp/max >= 0.80 (scratch words only), hurt
                    // 0.40-0.80 (hurt/bleeding), heavy < 0.40
                    // (strong wording required), down hp<=0.
                    // Recorded in BOTH severity modes (record-only).
                    var _svTier = function (m) {
                      if (!m || !m.wounded) return null;
                      if (m.down) return 'down';
                      var r = m.hp / Math.max(1, m.max);
                      return r >= 0.80 ? 'light' : r >= 0.40 ? 'hurt' : 'heavy';
                    };
                    var _svSpeakerTier = _svTier(_svMembers[0]);
                    var _svNamedTier = _svTier(_svNamed);
                    var _svLine = vName + ' looks at ' + mPhrase +
                      ', at the gear in their hands, and shakes their head. "No. We are winning this. We stay." (Stay decision)';
                    var _svShape = -1;
                    // STAYREPEAT record (both legs, record-only):
                    // pool indices actually spoken in the severity
                    // composition; nulls outside it / when a slot
                    // is not spoken. Before leg records its hash
                    // indices with on:false.
                    var _svRepeat = { on: false, speakerClause: null,
                      namedClause: null, tail: null, shape: null };
                    if (stayVoiceOn) {
                      var _svName = _svNamed ? _svNamed.name : '';
                      var _svPools = {
                        down: [
                          '"' + _svName + ' is down. We are not leaving them. We stay."',
                          '"No. Not with ' + _svName + ' on the ground. We stay."',
                          '"' + _svName + ' went down beside us. We finish this beside them. We stay."',
                        ],
                        both: [
                          '"' + _svName + ' is hurt. So am I. We are still standing — we stay."',
                          '"I know, ' + _svName + '. I am hurt too. Hold on — we stay and finish this."',
                          '"' + _svName + ' is bleeding, I am bleeding, and we are still here. We stay."',
                          '"We are both hurt, ' + _svName + '. Running hurt is how it picks us off. We stay."',
                        ],
                        companion: [
                          '"' + _svName + ' is hurt. Running with ' + _svName + ' bleeding is how we lose them. We stay."',
                          '"I see it, ' + _svName + '. Hold on. We stay — this ends here, not on the road home."',
                          '"' + _svName + ' is bleeding and we are still standing. No. We stay."',
                          '"Not while ' + _svName + ' is hurt and that thing can follow. We stay."',
                        ],
                        speaker: [
                          '"I am hurt. I am still standing. We stay."',
                          '"It got me. It does not get the rest of us. We stay."',
                          '"I am bleeding, not beaten. We finish this. We stay."',
                          '"Do not count me out yet. We stay."',
                        ],
                        clean: [
                          '"No. We are winning this. We stay."',
                          '"No. Look at it — we are winning. We stay."',
                          '"We are not running from a fight we are winning. We stay."',
                          '"No. This one is ours. We stay."',
                        ],
                      };
                      var _svPool = _svPools[_svKind];
                      // Deterministic rotation: hash of stable
                      // speaker/day/monster/kind/temperament. No RNG.
                      var _svKey = String(vid) + '|' + day + '|' + String(mdef.id || '') +
                        '|' + _svKind + '|' + String(temper || '');
                      var _svHash = 0;
                      for (var _svk = 0; _svk < _svKey.length; _svk++)
                        _svHash = ((_svHash * 31) + _svKey.charCodeAt(_svk)) >>> 0;
                      _svShape = _svHash % _svPool.length;
                      var _svPrefix = (_svKind === 'clean')
                        ? vName + ' looks at ' + mPhrase + ', at the gear in their hands, and shakes their head. '
                        : (_svNamed
                          ? vName + ' looks at ' + mPhrase + ', then at ' + _svNamed.name + ', and shakes their head. '
                          : vName + ' looks at ' + mPhrase + ', at the gear in their hands, and shakes their head. ');
                      var _svSpoken = _svPool[_svShape];
                      if (staySeverityOn && (_svKind === 'both' ||
                          _svKind === 'companion' || _svKind === 'speaker')) {
                        // STAYSEVERITY composition: per-person
                        // clauses calibrated to each described
                        // person's own tier; hash-rotated templates
                        // + resolve tails. Down/clean pools above
                        // are unchanged (already severity-true).
                        var _svSpeakerClauses = {
                          light: ['It scratched me', 'It only marked me',
                            'I took a knock', 'It grazed me'],
                          hurt: ['I am hurt', 'I am bleeding',
                            'It got me good', 'I am hurt but standing'],
                          heavy: ['I am badly hurt', 'I am bleeding hard',
                            'I am barely standing', 'It hurt me bad'],
                        };
                        var _svNamedClauses = {
                          light: [_svName + ' is scratched',
                            _svName + ' took a knock',
                            _svName + ' is only marked',
                            _svName + ' is grazed'],
                          hurt: [_svName + ' is hurt',
                            _svName + ' is bleeding',
                            _svName + ' is hurt but standing',
                            _svName + ' is bleeding but standing'],
                          heavy: [_svName + ' is badly hurt',
                            _svName + ' is bleeding hard',
                            _svName + ' is barely standing',
                            _svName + ' is hurt bad'],
                        };
                        var _svTails = ['We stay.',
                          'Hold on — we stay and finish this.',
                          'Running now is how it picks us off. We stay.',
                          'No. We stay.',
                          'We finish this here. We stay.',
                          'Not on the road home. We stay.'];
                        // STAYREPEAT picks: least-used index per
                        // slot (speaker clause by tier, named
                        // clause by tier, tail, shape by kind),
                        // hash-offset tiebreak identical to the
                        // old pick when counts are fresh, last
                        // pick excluded from the candidate set
                        // (at a cycle boundary counts equalize
                        // and least-used alone could re-pick the
                        // clause just spoken). Counts within a
                        // slot differ by at most 1, consecutive
                        // picks in a slot never repeat, and max
                        // share is ceil(N/pool)/N. With
                        // STAYREPEAT=0 (or no state) every pick is
                        // exactly the old hash pick.
                        _svRepeat.on = !!stayRepeatOn;
                        var _svMem = null;
                        if (stayRepeatOn) {
                          try {
                            var _svSt = this.state || (this.state = {});
                            _svMem = _svSt._stayRepeatVoice ||
                              (_svSt._stayRepeatVoice = { counts: {}, last: {} });
                            if (!_svMem.counts) _svMem.counts = {};
                            if (!_svMem.last) _svMem.last = {};
                          } catch (e) { _svMem = null; }
                        }
                        var _svPick = function (key, len, salt) {
                          if (!_svMem) return salt % len;
                          var counts = _svMem.counts[key];
                          if (!Array.isArray(counts) || counts.length !== len) {
                            counts = [];
                            for (var _svi2 = 0; _svi2 < len; _svi2++) counts.push(0);
                            _svMem.counts[key] = counts;
                          }
                          var min = Infinity, cand = [];
                          for (var _svi3 = 0; _svi3 < len; _svi3++)
                            if (counts[_svi3] < min) min = counts[_svi3];
                          for (var _svi4 = 0; _svi4 < len; _svi4++)
                            if (counts[_svi4] === min) cand.push(_svi4);
                          if (cand.length > 1 && _svMem.last[key] != null) {
                            var _svF = cand.filter(function (i) {
                              return i !== _svMem.last[key]; });
                            if (_svF.length) cand = _svF;
                          }
                          var idx = cand[salt % cand.length];
                          counts[idx]++;
                          _svMem.last[key] = idx;
                          return idx;
                        };
                        _svShape = _svPick('shape:' + _svKind, 4, _svHash);
                        _svRepeat.shape = _svShape;
                        var _svSpeakerPool = _svSpeakerClauses[_svSpeakerTier] ||
                          _svSpeakerClauses.heavy;
                        var _svS = '';
                        if (_svSpeakerTier) {
                          _svRepeat.speakerClause = _svPick(
                            'speaker:' + _svSpeakerTier,
                            _svSpeakerPool.length, _svHash >>> 3);
                          _svS = _svSpeakerPool[_svRepeat.speakerClause];
                        }
                        var _svC = '';
                        if (_svNamedTier && _svNamedClauses[_svNamedTier]) {
                          _svRepeat.namedClause = _svPick(
                            'named:' + _svNamedTier,
                            _svNamedClauses[_svNamedTier].length, _svHash >>> 5);
                          _svC = _svNamedClauses[_svNamedTier][_svRepeat.namedClause];
                        }
                        // Tail counts only when actually spoken:
                        // both always, companion shapes 0-1,
                        // speaker shape 0 (other shapes carry
                        // fixed endings).
                        var _svTailSpoken = _svKind === 'both' ||
                          (_svKind === 'companion' && _svShape <= 1) ||
                          (_svKind === 'speaker' && _svShape === 0);
                        var _svTail;
                        if (_svTailSpoken) {
                          _svRepeat.tail = _svPick('tail', _svTails.length,
                            _svHash >>> 7);
                          _svTail = _svTails[_svRepeat.tail];
                        } else {
                          _svTail = _svTails[(_svHash >>> 7) % _svTails.length];
                        }
                        var _svLower = function (s) {
                          return s.replace(/^(It|I took)/, function (w) {
                            return w.toLowerCase(); });
                        };
                        if (_svKind === 'both') {
                          _svSpoken = '"' + [
                            _svC + '. ' + _svS + '. ' + _svTail,
                            _svS + '. ' + _svC + '. ' + _svTail,
                            _svC + ', and ' + _svLower(_svS) + '. ' + _svTail,
                            _svS + ', and ' + _svC + '. ' + _svTail,
                          ][_svShape] + '"';
                        } else if (_svKind === 'companion') {
                          _svSpoken = '"' + [
                            _svC + '. ' + _svTail,
                            'I see it, ' + _svName + '. ' + _svC + '. ' + _svTail,
                            _svC + ' — running now is how we lose them. We stay.',
                            _svC + '. Not while that thing can follow. We stay.',
                          ][_svShape] + '"';
                        } else {
                          _svSpoken = '"' + [
                            _svS + '. ' + _svTail,
                            _svS + '. It does not get the rest of us. We stay.',
                            _svS + ' — not beaten. We stay.',
                            _svS + '. Do not count me out yet. We stay.',
                          ][_svShape] + '"';
                        }
                      }
                      _svLine = _svPrefix + _svSpoken + ' (Stay decision)';
                    }
                    rec.fleeStay.voice = { speakerId: vid, speakerName: vName,
                      day: day, round: round, kind: stayVoiceOn ? _svKind : 'old',
                      woundKind: _svKind, shape: _svShape,
                      namedId: _svNamed ? _svNamed.id : null,
                      namedName: _svNamed ? _svNamed.name : null,
                      severity: { speaker: _svSpeakerTier, named: _svNamedTier },
                      repeat: _svRepeat,
                      members: _svMembers, line: _svLine };
                    rec.log.push(_svLine);
                  }
                  hopeless = false;
                  winning = true;
                  rec.everWinning = true;
                  fleeAt = 0.05;
                }
              }
            }
          }
        }
        // LEARN-VS-FIGHT (Steve 2026-10-13): the situational override. A
        // learning villager reads the first exchange — good odds → commit
        // to the kill. Not winning after the opening → withdraw with the
        // observation (you're here to learn, not to die).
        if (rec.intent === 'learn' && round >= 2 && winning) {
          rec.intent = 'engage'; rec.intentWhy = 'good-exchange';
          rec.log.push(vName + ' reads the fight — the odds are good. Committing to the kill.');
        }
        // Learning permits wild withdrawal, never an exit from a sealed arena.
        if (!opts.noFlee && rec.intent === 'learn' && round >= 3 && !winning && !rec.outcome) {
          rec.outcome = 'vFlee'; rec.fleeLearn = true; rec.fleeHpFrac = vHp / vHpMax;
          rec.log.push(vName + ' has seen enough — withdraws to report back. (Learn-first: not winnable, not worth the blood.)');
          break;
        }
        if (winning) {
          fleeAt = 0.05;
        } else if (hopeless && !helpCalled && allies > 0 && allyVids.length && rec.intent !== 'learn') {
          helpCalled = true; allyIn = true;
          allyVid = allyVids.shift(); allies--;
          var _ab1 = allyBody(allyVid); allyHp = _ab1.entry; allyMax = _ab1.max; allyEntryHp = _ab1.entry;
          rec.allyTakenP4 = 0; rec.allyTakenReal = 0; // FIGHTBLEND-B/REALARMOR: a new ally starts new parallel totals.
          var _g1 = allyGear(allyVid);
          if (_g1) { allyWb = _g1.wb; allyArmor = _g1.armor; allyStrikeMult = _g1.strikeMult; allyTierMult = _g1.tierMult || 1; }
          // AID (comms 2026-10-10): foreign allies carry their own names.
          try {
            var _fa2 = (opts.foreignAllies || {})[allyVid];
            allyName = (_fa2 && _fa2.name) || opts.allyName || refName(allyVid);
          } catch (e) {}
          rec.calledHelp = true;
          rec.allyVid = allyVid;
          shoutJoined = true;
          rec.log.push(vName + ' is losing — shouts for help! ' + allyName + ' charges in!');
          // SHOUTREC (sim-shoutrec-a, 2026-10-29): shout-moment
          // snapshot — the engine's own morale inputs at the shout.
          // Record only; nothing in the engine reads these fields.
          try {
            var _sm = null;
            for (var _sj = 0; _sj < members.length; _sj++) { if (members[_sj].hp > 0) { _sm = members[_sj]; break; } }
            rec.shoutRound = round;
            rec.shoutMhp = _sm ? _sm.hp : null;
            rec.shoutMmax = _sm ? _sm.maxHp : null;
            rec.shoutVhp = vHp;
            rec.shoutVhpMax = vHpMax;
            rec.shoutMdealt = rec.mDealt;
            rec.shoutVtaken = rec.vTaken;
            rec.shoutAllyDealt = rec.allyDealt;
            rec.shoutMbreak = mBreak;
            rec.shoutFleeAt = fleeAt;
            rec.shoutVbreak = vBreak;
          } catch (e) {}
          // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
          try { if (this.bumpTrust) this.bumpTrust(allyVid, 1, 'answered a call for help'); } catch (e) {}
        } else if (hopeless && helpCalled && ally2On && !ally2Called && allies > 0 && allyVids.length && rec.intent !== 'learn') {
          // FIGHTALLY2 — THE SECOND SHOUT (finding #2496): the trajectory
          // is hopeless AGAIN with the first ally already in, and a second
          // companion is still at hand. The fighter shouts again instead
          // of running — the second ally charges in on the same terms as
          // the first (real body, own gear, trust bump). One shout per
          // ally; when no ally remains, the hopeless-and-alone branch
          // below decides the flight, exactly as before.
          ally2Called = true; ally2In = true;
          ally2Vid = allyVids.shift(); allies--;
          var _ab2 = allyBody(ally2Vid); ally2Hp = _ab2.entry; ally2Max = _ab2.max; ally2EntryHp = _ab2.entry;
          rec.ally2TakenP4 = 0; rec.ally2TakenReal = 0;
          var _g2 = allyGear(ally2Vid);
          if (_g2) { ally2Wb = _g2.wb; ally2Armor = _g2.armor; ally2StrikeMult = _g2.strikeMult; ally2TierMult = _g2.tierMult || 1; }
          try {
            var _fa2b = (opts.foreignAllies || {})[ally2Vid];
            ally2Name = (_fa2b && _fa2b.name) || opts.allyName || refName(ally2Vid);
          } catch (e) {}
          rec.ally2Vid = ally2Vid;
          rec.ally2Joined = true;
          rec.shout2Round = round;
          rec.log.push(vName + ' is still losing — shouts again! ' + ally2Name + ' charges in!');
          try { if (this.bumpTrust) this.bumpTrust(ally2Vid, 1, 'answered a call for help'); } catch (e) {}
        } else if (hopeless && helpCalled && ally2Called && ally3On && !ally3Called && allies > 0 && allyVids.length && rec.intent !== 'learn') {
          // ALLYSLOT3 — THE THIRD SHOUT (finding #2515): the trajectory
          // is hopeless AGAIN with two allies already in, and the third
          // launch companion is still at hand. The fighter shouts a
          // third time instead of running — the third ally charges in
          // on the same terms as the first two (real body, own gear,
          // trust bump). One shout per ally; when no ally remains, the
          // hopeless-and-alone branch below decides the flight.
          ally3Called = true; ally3In = true;
          ally3Vid = allyVids.shift(); allies--;
          var _ab3 = allyBody(ally3Vid); ally3Hp = _ab3.entry; ally3Max = _ab3.max; ally3EntryHp = _ab3.entry;
          rec.ally3TakenP4 = 0; rec.ally3TakenReal = 0;
          var _g3 = allyGear(ally3Vid);
          if (_g3) { ally3Wb = _g3.wb; ally3Armor = _g3.armor; ally3StrikeMult = _g3.strikeMult; ally3TierMult = _g3.tierMult || 1; }
          try {
            var _fa3b = (opts.foreignAllies || {})[ally3Vid];
            ally3Name = (_fa3b && _fa3b.name) || opts.allyName || refName(ally3Vid);
          } catch (e) {}
          rec.ally3Vid = ally3Vid;
          rec.ally3Joined = true;
          rec.shout3Round = round;
          rec.log.push(vName + ' is still losing — shouts a third time! ' + ally3Name + ' charges in!');
          try { if (this.bumpTrust) this.bumpTrust(ally3Vid, 1, 'answered a call for help'); } catch (e) {}
        } else if (hopeless) {
          // HOPELESS AND ALONE (break-it contests r11 2026-10-10): the
          // trajectory is legible (drops long before the lead falls) and no
          // help is coming — alone, or help already went down. Holding to
          // the bravery floor here doesn't turn it around; it turns a
          // survivable flight into a death. Believable flight: they run
          // while running still works. (Rally fires first when an ally stands
          // with them — held for someone, not for pride; war_cry next —
          // a held line, not a held delusion.)
          // ABILITY — WAR CRY (bellow): once per fight, when the trajectory
          // turns hopeless, the cry steadies the arm and staggers the
          // monster — it hesitates (loses its next attack) and the flee
          // line drops: they hold longer. It's not the volume. It's the
          // promise. Fires instead of fleeing this round; the next round
          // decides again, honestly.
          // ABILITY — RALLY (shieldbearer): once per fight, when the trajectory
          // turns hopeless and an ally stands beside them, they do not run.
          // Not volume like war_cry, no stun — they hold because someone is
          // standing with them. Fires instead of fleeing this round; the
          // next round decides again, honestly. "For them."
          if (!abRallied && vHasAb('rally') && anyAllyLive() && !opts.noFlee) {
            abRallied = true;
            ffFired('rally');
            rec.log.push(vName + ' looks at ' + liveAllyName() + ' standing with them — and does not run. For them. (Rally)');
          } else if (!abWarCried && vHasAb('war_cry') && !opts.noFlee && ffFeed('war_cry', 'bellow')) {
            abWarCried = true; abStun = 1;
            ffFired('war_cry');
            fleeAt = Math.max(0.05, fleeAt - 0.15);
            rec.log.push(vName + ' BELLOWS — not volume, a promise. ' + mPhraseCap + ' falters. They hold the line a little longer. (War Cry)');
          } else if (this.contestFleeSealed ? this.contestFleeSealed({ noFlee: !!opts.noFlee }) : opts.noFlee) {
            if (!rec.gateShut) { rec.gateShut = true; rec.log.push(vName + ' sees how this ends — but the gate is shut. No running.'); }
          } else {
            // Phase 5: same fighterShouldFlee answer TB uses for hopeless.
            var _hpFracH = vHp / vHpMax;
            var _fsH = rec._fighterState;
            try {
              if (this.fighterState) {
                _fsH = this.fighterState(vid, {
                  foeId: mdef.id, hp: vHp, maxHp: vHpMax, noFlee: !!opts.noFlee,
                });
                rec._fighterState = _fsH;
              }
            } catch (e) {}
            var _runH = _fsH && this.fighterShouldFlee
              ? this.fighterShouldFlee(_fsH, { hopeless: true, certain: true, winning: false, hpFrac: _hpFracH })
              : true;
            if (_runH) {
              rec.outcome = 'vFlee'; rec.fleeHopeless = true; rec.fleeHpFrac = _hpFracH;
              if (rec.intent === 'learn') rec.fleeLearn = true;
              rec.log.push(vName + ' sees how this ends — and runs while running still works.');
              break;
            }
          }
        }
        // RALLY AURA learns when they stand where they would have run without
        // it: past the line they'd have had, everyone runs. No draw.
        if (gpF && vHp > 0 && (vHp / vHpMax) >= fleeAt && !(this.contestFleeSealed ? this.contestFleeSealed({ noFlee: !!opts.noFlee }) : opts.noFlee)) {
          var _bareLine = fleeAt === vBreak ? _bareBreak : fleeAt === Math.max(0.05, vBreak - 0.15) ? Math.max(0.05, _bareBreak - 0.15) : 0;
          GPf.fieldHeld(gpF, vHp / vHpMax, _bareLine);
        }
        if ((vHp / vHpMax) < fleeAt) {
          // ABILITY — SCREAM CHEESE (scream): once per fight, hurting, the
          // scream comes out — "AAAAA! The milk is cheese now!" — and the
          // monster reels, dizzy. It loses its next attack. The throat
          // hurts. Worth it.
          if (!abScreamed && vHasAb('scream_cheese') && ffFeed('scream_cheese', 'scream')) {
            abScreamed = true; abStun = 1;
            ffFired('scream_cheese');
            rec.log.push(vName + ' SCREAMS — the milk is cheese now! ' + mPhraseCap + ' reels, dizzy. (Scream Cheese)');
          }
          // ARENA PROTOCOL: sealed — past the sane line, still in. The
          // crowd leans in. (Logged once; the log feeds gossip.)
          // Phase 5: single contestFleeSealed gate (shared with TB).
          if (this.contestFleeSealed ? this.contestFleeSealed({ noFlee: !!opts.noFlee }) : opts.noFlee) {
            if (!rec.pastSense) { rec.pastSense = true; rec.log.push(vName + ' is past the point of sense and still standing.'); }
          } else {
            var _hpFracF = vHp / vHpMax;
            var _fsF = rec._fighterState;
            try {
              if (this.fighterState) {
                _fsF = this.fighterState(vid, {
                  foeId: mdef.id, hp: vHp, maxHp: vHpMax, noFlee: !!opts.noFlee,
                });
                rec._fighterState = _fsF;
              }
            } catch (e) {}
            var _runF = _fsF && this.fighterShouldFlee
              ? this.fighterShouldFlee(_fsF, {
                  hopeless: !!hopeless, winning: !!winning, hpFrac: _hpFracF, floorFlee: true,
                })
              : true;
            if (_runF) {
              rec.outcome = 'vFlee'; rec.fleeHopeless = hopeless; rec.fleeHpFrac = _hpFracF;
              if (rec.intent === 'learn') rec.fleeLearn = true;
              // JOINENDLINES (sim-joinendlines-a, 2026-10-29): narration
              // only — the floor flee after a shout previously ended with
              // no line at all (the ally's "charges in!" was the last
              // line). Names the answer as a past act, so the line stays
              // honest even if the ally has since gone down.
              if (shoutJoined) rec.log.push(allyName + ' answered ' + vName + '\'s shout, but ' + vName + ' is past holding — they run while running still works.');
              // SOLOENDLINES (sim-soloendlines-a, 2026-10-29): narration
              // only — the same floor flee in a SOLO fight previously ended
              // with no line at all. Same line minus the ally clause; never
              // fires on shout-joined fights (they have their line above)
              // nor on allyFromStart fights (out of scope, unchanged).
              else if (!opts.allyFromStart) rec.log.push(vName + ' is past holding — they run while running still works.');
              break;
            }
          }
        }
        // THE LEAD FALLS: the pack coordinates through the lead animal —
        // the world-monster entity IS members[0]. Wound it below the break
        // line and the pack breaks (mFlee); kill it and the pack dies or
        // scatters with it — members never promote to a second lead.
        // (Tactical-engine parity: "without the lead, the pack melts away";
        // data: hushwolf weakness "broken coordination (wound the lead)".)
        if (members[0].hp <= 0) {
          rec.outcome = 'vKill';
          for (var mj = 0; mj < members.length; mj++) { members[mj].hp = 0; members[mj].alive = false; }
          rec.log.push('The lead falls — the pack\'s coordination shatters. The rest scatter or die.');
          break;
        }
        // HOGTIE (Arm 4): a bound beast cannot run — the break check is
        // skipped while the rope holds. It can still fight, and when the
        // rope's rounds run out the break check decides as before.
        if (abBoundN <= 0 && (members[0].hp / members[0].maxHp) < mBreak) {
          // FINISHERSIZE (sim-finishersize-a, 2026-11-06): count this
          // round as held under a met-below-break commit — the cap is
          // decided at the top of the next round (see there). A bound
          // (hogtied) round skips this whole check and does not count;
          // the beast cannot flee while bound anyway.
          if (rec.committedFinish && rec.committedFinishKind === 'met-below-break') rec.fsCommitRounds = (rec.fsCommitRounds | 0) + 1;
          // CHORUS-HOLD (sim-chorus-a, 2026-10-31): a fighter who
          // already committed does NOT lose the finish to a downbeat
          // dance round. The dance consumed the whole turn, so the
          // twoblow gate's struck-this-round condition cannot fire
          // on that round — but the dance was defensive (the kick
          // catches air), not a disengagement, and the proven blows
          // survive it (twoblowLast is not reset by a dance round).
          // So the commitment persists across exactly the dance
          // round: the beast does not flee, the loop continues, and
          // the next strike round re-gates honestly (a 0-damage
          // strike there still lets the beast flee). Narrow by
          // construction: dance rounds exist only for chorus_line,
          // and the hold requires a PRIOR commitment (which itself
          // required >= 60% HP, engage intent, wave >= 3) — it never
          // creates a commitment and never re-imposes or relaxes
          // any gate. The 40% companion floor above still fires
          // first if breached; sealed arenas are untouched.
          if (rec.committedFinish && dancedThisRound && members[0].hp > 0 && !opts.noFlee) {
            rec.chorusHoldRounds = (rec.chorusHoldRounds | 0) + 1;
            rec.log.push(vName + ' holds through the downbeat — ' + mPhrase + ' is still two blows from falling, and the dance was the price of staying in it. (Committed finish, chorus hold)');
          } else {
          // TWOBLOW (sim-twoblow-a, 2026-10-31): the committed finish
          // within two blows. The break line, the 60% fighter-HP gate,
          // the engage intent, the struck-this-round gate and the
          // sealed-arena exclusion are all UNCHANGED from fieldfinish2;
          // only gate 2 changes, from one proven blow to the last two
          // proven blows — and only for wave-3+ beasts, so wave-1/2
          // fights are byte-identical to baseline. When it fires the
          // round loop continues and the kill, if it comes, comes
          // from real strikes in the following rounds, never from a
          // table roll.
          var _tbGate = wave >= 3 && members[0].hp > 0 && twoblowLast.length === 2 &&
            (twoblowLast[0] + twoblowLast[1]) >= members[0].hp &&
            (vHp / vHpMax) >= 0.60 && rec.intent === 'engage' && vStruckThisRound && !opts.noFlee;
          // FINISHERSIZE (sim-finishersize-a, 2026-11-06): a live
          // met-below-break commit holds the beast the same way the
          // two-blow gate does — while the commit is live (the top-of-
          // round lapse already ended it past 3 held rounds, so the
          // <= 3 here is belt-and-braces). It never creates a commit,
          // never re-imposes or relaxes any gate.
          var _fsGate = rec.committedFinish && rec.committedFinishKind === 'met-below-break' &&
            members[0].hp > 0 && (rec.fsCommitRounds | 0) <= 3 && !opts.noFlee;
          if (_tbGate) {
            rec.committedFinish = true; rec.committedRounds = (rec.committedRounds | 0) + 1;
            // FINISHERSIZE: a twoblow firing takes the commitment over —
            // the fighter's hold is now justified by the two-blow rule,
            // not by the met-below-break window, so the FS cap stops
            // counting and the FS lapse can never fire on it again.
            // (Without this the kind would keep reading 'met-below-break'
            // while twoblow did the work, and a lapsed commit could
            // re-form and lapse again every round — log spam, muddy audit.)
            rec.committedFinishKind = 'two-blow';
            rec.twoblowLastTwo = twoblowLast.slice(); rec.twoblowSum = twoblowLast[0] + twoblowLast[1];
            rec.twoblowCommitMhp = members[0].hp; rec.twoblowCommitVhpFrac = vHp / vHpMax;
            rec.twoblowCommitSum = twoblowLast[0] + twoblowLast[1];
            rec.log.push(vName + ' holds — ' + mPhrase + ' is two blows from falling, and they are still strong enough to finish it. (Committed finish, two-blow)');
          } else if (_fsGate) {
            rec.log.push(vName + ' holds — ' + mPhrase + ' is broken and almost down, and they are still strong enough to finish it. (Committed finish, met-below-break)');
          } else if (!mCanFlee) {
          // MONSTER COMMITMENT (Steve 2026-11-02): a committed beast
          // does not break — no outcome set, no break, the loop
          // continues to a kill, a death, or the fighter walking away.
          rec.committedHold = (rec.committedHold | 0) + 1;
          rec.log.push(mPhraseCap + ' is wounded past its line — and holds its ground. It is not leaving. (Committed)');
          } else {
          rec.outcome = 'mFlee';
          // JOINENDLINES (sim-joinendlines-a, 2026-10-29): narration
          // only — a drive-off after a shout previously ended with no
          // line at all (a log reader could not tell the beast fled).
          // Names the answer as a past act, so the line stays honest
          // even if the ally has since gone down.
          if (shoutJoined) rec.log.push(mPhraseCap + ' breaks — wounded past its line, it turns and runs. ' + allyName + ' answered ' + vName + '\'s shout.');
          // SOLOENDLINES (sim-soloendlines-a, 2026-10-29): narration
          // only — a solo drive-off previously ended with no line at
          // all (a log reader could not tell the beast fled). Same line
          // minus the ally clause; never fires on shout-joined fights
          // (they have their line above) nor on allyFromStart fights.
          else if (!opts.allyFromStart) rec.log.push(mPhraseCap + ' breaks — wounded past its line, it turns and runs.');
          break;
          } // else (TWOBLOW gate did not fire): the flight stands.
          } // else (CHORUS-HOLD did not fire): the twoblow gate decides.
        }
        // ABILITY bookkeeping: the debt of this round settles the next.
        abLastRoundTaken = abRoundTaken;
        // WAVE-2 ABILITY bookkeeping (Arm 4): the freeze root and the
        // hogtie bind burn down a round at a time.
        if (abFrozenN > 0) abFrozenN--;
        if (abBoundN > 0) abBoundN--;
      }
      // FINISHLOG (2026-11-05): close the terminal round when it broke
      // before the morale-entry close above (kill, death, stare-down,
      // peacemaker). Record-only; nothing reads these fields.
      try { if (_flOn && rec.rounds > 0) _flCloseRound(); } catch (e) {}
      if (!rec.outcome) {
        // round cap: the worse-off side disengages
        if (_flOn) rec.roundCap = true;
        var vFrac = vHp / vHpMax, mFrac = members[0].hp / members[0].maxHp;
        // ARENA PROTOCOL (Gap 4, 2026-10-10): sealed — nobody disengages.
        // The judges call it for the less-bloodied (duelFight precedent).
        if (opts.noFlee) {
          rec.judges = true;
          rec.outcome = (vFrac <= mFrac) ? 'vFlee' : 'mFlee';
          rec.log.push('Fifteen rounds, no finish — the judges give it to the less-bloodied.');
        } else if (!mCanFlee) {
          // MONSTER COMMITMENT (Steve 2026-11-02): a committed beast
          // never disengages — the fighter walks away and the beast
          // holds the field. Same deed credit as a beast flight
          // (fight_survived), honest narration.
          rec.outcome = 'vFlee';
          rec.log.push('Neither gives after ' + MAX_ROUNDS + ' rounds — ' + vName + ' walks away. ' + mPhraseCap + ' holds the field; it is not leaving. (Committed)');
        } else {
          rec.outcome = (vFrac <= mFrac) ? 'vFlee' : 'mFlee';
          rec.log.push('Neither gives after ' + MAX_ROUNDS + ' rounds — the worse-off side disengages.');
        }
      }

      rec.vHpLeft = Math.max(0, vHp);
      rec.mHpLeft = Math.max(0, members[0].hp);
      if (gpF) GPf.fieldEnd(gpF, rec, members);
      // wounds persist onto the world entity — part of the world, not RNG
      try { if (m && rec.outcome !== 'vKill') m.hp = rec.mHpLeft; } catch (e) {}
      // VILLAGER XP (Steve 2026-10-09): fighting teaches. Kills teach double.
      // (vDie earns nothing -- the dead are done learning.)
      try {
        // PARITY (2026-10-14): the player's deed table, same n and caps —
        // a kill is fight_won, a fight walked away from (fled, driven off,
        // evaded) is fight_survived.
        if (vid && vid !== 'player' && this.creditDeed) {
          // A deed can heal on the spot (hearth keepsake: +3 after a fight
          // lived through). The fight's wounds settle later against the
          // sealed start health, so carry that heal into the seal below
          // instead of letting it read as a stale settlement.
          // Nobody hurt yet has no entry: the fight read 100 (vHpStart), and the
          // heal writes their first one, so it is measured from what was read
          // (w9 2026-12-26: from no entry the heal went unseen and the wound was
          // refused as stale for anyone whose ceiling is over 100).
          var _hv = this.state.village || {}, _hBefore = (_hv.health || {})[vid];
          if (_hBefore === undefined) _hBefore = vHpStart;
          if (rec.outcome === 'vKill') this.creditDeed(vid, 'fight_won');
          else if (rec.outcome === 'vFlee' || rec.outcome === 'mFlee' || rec.outcome === 'evade') this.creditDeed(vid, 'fight_survived');
          var _hAfter = (_hv.health || {})[vid];
          if (_hBefore !== undefined && _hAfter !== undefined && _hAfter > _hBefore) rec.deedHeal = _hAfter - _hBefore;
        }
        // SYNERGY (2026-11-05): a fight won with an ability in play teaches
        // more — the deed for the win, the bonus for the ability that fired.
        // The gifts they paid for (godpath.js fieldAct: Rage, Static Toss...)
        // are kept on gpF.used, not ffFired, and count the same: the bearer's
        // and an ally's do on the board.
        if (vid && vid !== 'player' && rec.outcome === 'vKill' && ((rec.ffFired || []).length || (gpF && Object.keys(gpF.used || {}).length)) && this.creditSynergy) {
          try { this.creditSynergy(vid, 'fight_with_ability'); } catch (e) { console.warn('[tracks] fight synergy', e); }
        }
        // VILLAGER KNOWLEDGE (parity 2026-10-14): whoever fought beside them
        // watched their abilities work — what each does (L2).
        if (vid && vid !== 'player' && this.npcWitnessAbility && (opts.allyVids || []).length) {
          for (var _wi = 0; _wi < vAbs.length; _wi++) this.npcWitnessAbility(vAbs[_wi], opts.allyVids, vid);
        }
      } catch (e) { console.warn('[tracks] field fight deed', e); }
      // NON-LETHAL COUNTER LEARNING (Steve 2026-10-13): surviving teaches
      // the trick. A villager who lives through an encounter with a
      // trick-bearing beast brings home an observation — two observations
      // and the village pieces together the counter, no kill required. The
      // dead tell no tales (vDie excluded); kills teach via the slain path.
      try {
        if (vid && vid !== 'player' && this.noteVillagerTrickObservation &&
            (rec.outcome === 'vFlee' || rec.outcome === 'mFlee' || rec.outcome === 'evade')) {
          this.noteVillagerTrickObservation(vid, mdef.id);
        }
      } catch (e) {}
      // NODE-MATE/DEFENDER WITNESS CHANNEL (2026-10-16, sim-nodewitness,
      // NODEWITNESS=1): the dead tell no tales — but the living who stood
      // on the same node watched it happen. At kill time the field-fight
      // context knows who is there: roster node-mates on the monster's
      // tile (the wild path's npcIds, the raid path's defenders at Haven)
      // read live via npcsOnNode, plus the party-wired ally still
      // standing. One witnessed kill = one observation credit via
      // noteNodeWitnessKill (game.js) — non-lethal learning: nobody is
      // asked to flee, the witnesses were already there. The fight is
      // synchronous inside the encounter tick, so nobody has moved since
      // the encounter staged the scene. Zero trace when NODEWITNESS is
      // unset (the flag short-circuits before any state read).
      try {
        if (vid && vid !== 'player' && rec.outcome === 'vDie' && this.noteNodeWitnessKill &&
            typeof process !== 'undefined' && process.env && process.env.NODEWITNESS === '1') {
          var _nw = [];
          var _nwRoster = [];
          try { _nwRoster = ((this.state.village || {}).roster) || []; } catch (e) {}
          if (m && typeof m.tx === 'number' && typeof m.ty === 'number' && this.npcsOnNode) {
            var _nm = [];
            try { _nm = this.npcsOnNode(m.tx, m.ty) || []; } catch (e) {}
            for (var _ni = 0; _ni < _nm.length; _ni++) {
              var _w = _nm[_ni];
              if (_w && _w !== vid && _w !== 'player' && _nwRoster.indexOf(_w) >= 0 && _nw.indexOf(_w) < 0) _nw.push(_w);
            }
          }
          try {
            if (helpCalled && allyIn && allyHp > 0 && allyVid && allyVid !== vid && _nw.indexOf(allyVid) < 0) _nw.push(allyVid);
            // FIGHTALLY2: the second ally stood there too.
            if (ally2On && helpCalled && ally2In && ally2Hp > 0 && ally2Vid && ally2Vid !== vid && _nw.indexOf(ally2Vid) < 0) _nw.push(ally2Vid);
            // ALLYSLOT3: the third ally stood there too.
            if (ally3On && helpCalled && ally3In && ally3Hp > 0 && ally3Vid && ally3Vid !== vid && _nw.indexOf(ally3Vid) < 0) _nw.push(ally3Vid);
          } catch (e) {}
          if (_nw.length) this.noteNodeWitnessKill(vid, mdef.id, _nw);
        }
      } catch (e) {}
      // PARTY-BOND (2026-10-12): surviving together is the practice. The pair
      // bond grows; the village pool grows when a shieldbearer anchors it.
      // Death grieves proportionally — the pair is gone, the survivors' other
      // bonds scale by survivors/party. Grief, not amnesia.
      // SHIELDBEARER PATH (2026-10-12 rework): the System watches who bleeds
      // beside whom — bond thresholds earn the path's abilities.
      try {
        if (vid && vid !== 'player') {
          var _allyAlive = helpCalled && allyIn && allyHp > 0 && allyVid;
          var _allyDied = helpCalled && !allyIn && allyHp <= 0 && allyVid;
          // FIGHTALLY2: the second ally's pair-bond with the leader is
          // its own bond — two pair calls, never a triple (the bond
          // ledger is pairwise by construction).
          var _ally2Alive = ally2On && helpCalled && ally2In && ally2Hp > 0 && ally2Vid;
          var _ally2Died = ally2On && helpCalled && !ally2In && ally2Hp <= 0 && ally2Vid;
          var _ally3Alive = ally3On && helpCalled && ally3In && ally3Hp > 0 && ally3Vid;
          var _ally3Died = ally3On && helpCalled && !ally3In && ally3Hp <= 0 && ally3Vid;
          if (rec.outcome === 'vKill' || rec.outcome === 'mFlee' || rec.outcome === 'vFlee') {
            if (_allyAlive && this.noteSharedFight) this.noteSharedFight([vid, allyVid]);
            if (_ally2Alive && this.noteSharedFight) this.noteSharedFight([vid, ally2Vid]);
            if (_ally3Alive && this.noteSharedFight) this.noteSharedFight([vid, ally3Vid]);
            if (this.noteShieldbearerOffer) this.noteShieldbearerOffer(vid);
            if (this.noteVillageBondFight) this.noteVillageBondFight();
          } else if (rec.outcome === 'vDie') {
            if (this.noteBondGrief) this.noteBondGrief(vid, (_allyAlive ? [allyVid] : []).concat(_ally2Alive ? [ally2Vid] : []).concat(_ally3Alive ? [ally3Vid] : []));
          }
          if (_allyDied && this.noteBondGrief) this.noteBondGrief(allyVid, [vid]);
          if (_ally2Died && this.noteBondGrief) this.noteBondGrief(ally2Vid, [vid]);
          if (_ally3Died && this.noteBondGrief) this.noteBondGrief(ally3Vid, [vid]);
        }
      } catch (e) {}
      var _gpLogN6 = rec.log.length;
      try { GPf?.finishFieldEscape(this, vid, huntOpening, rec, !!opts.noFlee); } catch (e) { console.warn('[godpath] field escape', e); }
      try { if (GPf && GPf.finishFieldWardRescue) GPf.finishFieldWardRescue(this, vid, wardCarries, rec,
        { id: allyVid, alive: helpCalled && allyIn && allyHp > 0 }); }
      catch (e) { console.warn('[godpath] field protection outcome', e); }
      try { if (GPf && GPf.finishFieldApexHunt) GPf.finishFieldApexHunt(this, vid, huntOpening, rec,
        // FIGHTALLY2: intact means every JOINED ally still stands — a
        // never-joined second slot is not a casualty. Off-mode
        // (ally2Vid null) this is exactly the old read.
        { packUsed: !!(gpF && gpF.used.pack_hunt), intact: !helpCalled || (((!allyVid) || (allyIn && allyHp > 0)) && ((!ally2Vid) || (ally2In && ally2Hp > 0)) && ((!ally3Vid) || (ally3In && ally3Hp > 0))) }); }
      catch (e) { console.warn('[godpath] field hunt outcome', e); }
      gpTag(_gpLogN6);
      // FIELD-WOUND CARRYOVER (tackle-wound2): the surviving Haven ally's
      // wounds settle here, through the same once-only sealed record as the
      // lead's — one entry per person, so a caller settling the lead can
      // never double-apply the ally, and a later caller settling the ally
      // finds the entry already used. A downed ally is excluded: their fall
      // already settled as the flat 30 during the fight. Foreign allies,
      // the player, and the lead themselves are excluded (the lead's entry
      // is the one above; the player's wounds travel through scholar.health).
      var allyTaken = 0, allySettles = false;
      // FIGHTALLY2: the second ally's wounds settle on their own body,
      // through their own once-only sealed entry — never folded into
      // the first ally's total, never double-applied.
      var ally2Taken = 0, ally2Settles = false;
      // ALLYSLOT3: the third ally's wounds settle on their own body,
      // through their own once-only sealed entry — never folded into
      // another ally's total, never double-applied.
      var ally3Taken = 0, ally3Settles = false;
      try {
        var _roster = ((this.state.village || {}).roster || []);
        allyTaken = helpCalled ? Math.max(0, allyEntryHp - Math.max(0, allyHp)) : 0;
        allySettles = !!(helpCalled && allyIn && allyHp > 0 && allyVid && allyVid !== vid &&
          allyVid !== this.villagerId && !(opts.foreignAllies || {})[allyVid] &&
          _roster.indexOf(allyVid) >= 0 && allyTaken > 0);
        ally2Taken = (ally2On && helpCalled) ? Math.max(0, ally2EntryHp - Math.max(0, ally2Hp)) : 0;
        ally2Settles = !!(ally2On && helpCalled && ally2In && ally2Hp > 0 && ally2Vid && ally2Vid !== vid &&
          ally2Vid !== this.villagerId && !(opts.foreignAllies || {})[ally2Vid] &&
          _roster.indexOf(ally2Vid) >= 0 && ally2Taken > 0);
        ally3Taken = (ally3On && helpCalled) ? Math.max(0, ally3EntryHp - Math.max(0, ally3Hp)) : 0;
        ally3Settles = !!(ally3On && helpCalled && ally3In && ally3Hp > 0 && ally3Vid && ally3Vid !== vid &&
          ally3Vid !== this.villagerId && !(opts.foreignAllies || {})[ally3Vid] &&
          _roster.indexOf(ally3Vid) >= 0 && ally3Taken > 0);
      } catch (e) { allySettles = false; ally2Settles = false; ally3Settles = false; }
      rec.allyTaken = helpCalled ? Math.max(0, allyEntryHp - Math.max(0, allyHp)) : 0;
      rec.allyHpLeft = helpCalled ? Math.max(0, allyHp) : null;
      rec.allyEntryHp = helpCalled ? allyEntryHp : null;
      rec.ally2Taken = (ally2On && helpCalled) ? Math.max(0, ally2EntryHp - Math.max(0, ally2Hp)) : 0;
      rec.ally2HpLeft = (ally2On && helpCalled) ? Math.max(0, ally2Hp) : null;
      rec.ally2EntryHp = (ally2On && helpCalled) ? ally2EntryHp : null;
      rec.ally3Taken = (ally3On && helpCalled) ? Math.max(0, ally3EntryHp - Math.max(0, ally3Hp)) : 0;
      rec.ally3HpLeft = (ally3On && helpCalled) ? Math.max(0, ally3Hp) : null;
      rec.ally3EntryHp = (ally3On && helpCalled) ? ally3EntryHp : null;
      // FIGHTBLEND-B: record-only — the hypothetical trajectory at the close.
      rec.vHpHypoLeft = Math.max(0, vHpStart - rec.vTakenP4);
      rec.allyHpHypoLeft = helpCalled ? Math.max(0, allyEntryHp - rec.allyTakenP4) : null;
      rec.ally2HpHypoLeft = (ally2On && helpCalled) ? Math.max(0, ally2EntryHp - rec.ally2TakenP4) : null;
      rec.ally3HpHypoLeft = (ally3On && helpCalled) ? Math.max(0, ally3EntryHp - rec.ally3TakenP4) : null;
      rec.allyWoundsSettled = allySettles;
      rec.ally2WoundsSettled = ally2Settles;
      rec.ally3WoundsSettled = ally3Settles;
      // REAR GUARD (sim-gaps-ghost, 2026-10-29): the mustered fighters
      // who never joined the blows are not ghosts — they marched, and
      // they stood the rear through the fight. allyVids here holds
      // exactly the leftovers: every join path shifts its fighter out
      // (allyFromStart, hopeless shout), so what remains never got a
      // "charges in!" line. Name them once, at the close, so a reader
      // of the fight log can account for every named marcher. Sortie
      // (cornered) fights only — no other caller sets cornered, and
      // no other fight's narration changes. Log + record field only:
      // no RNG, no stat, no outcome touched, and nothing in the engine
      // reads rec.log to decide anything, so this cannot move a number.
      try {
        if (opts.cornered && allyVids && allyVids.length) {
          var _rearVids = [], _rearNames = [];
          for (var _ri = 0; _ri < allyVids.length; _ri++) {
            var _rn = refName(allyVids[_ri]);
            if (_rn && _rn !== 'Someone') { _rearVids.push(allyVids[_ri]); _rearNames.push(_rn); }
          }
          if (_rearNames.length) {
            rec.rearGuard = _rearVids.slice();
            rec.log.push(_rearNames.join(' and ') + ' stood the rear through it, watching the treeline behind them.');
          }
        }
      } catch (e) { console.warn('[rearGuard]', e); }
      // LEADSHIELD2 close (record-only): final shape read, then
      // flee-before-blow from outcome + counters. A shape row that
      // fled with zero wounded lead-aimed blows never gave the
      // shield a blow to take; eligible variant likewise.
      _lsNoteShape();
      rec.leadShield.fleeBeforeBlow = !!(rec.leadShield.shapeWounded &&
        rec.outcome === 'vFlee' && rec.leadShield.leadAimedWoundedBlows === 0);
      rec.leadShield.fleeBeforeEligibleBlow = !!(rec.leadShield.shapeWounded &&
        rec.outcome === 'vFlee' && rec.leadShield.eligibleBlows === 0);
      // FINISHLOG (2026-11-05): emit the fight_finish record for wave-4+
      // fights (finishLogField filters by wave). Record-only; the returned
      // record is unchanged.
      // TIERSTRIKE (sim-gearup-b2): refresh the record with the final
      // ally multipliers (they are assigned at the join sites, after
      // the early rec.gearTier write at the lead gear read).
      try { if (rec.gearTier) { rec.gearTier.allyMult = allyTierMult; rec.gearTier.ally2Mult = ally2TierMult; rec.gearTier.ally3Mult = ally3TierMult; } } catch (e) {}
      try { if (_flOn && this.finishLogField) this.finishLogField(rec, { vid: vid, mdef: mdef, wave: wave, vHpStart: vHpStart, vHpMax: vHpMax, wb: wb, varmor: varmor, vAbs: vAbs }); } catch (e) { console.warn('[finishLog] field', e); }
      var _deedHeal = rec.deedHeal || 0;
      var _sealEntries = [[vid, rec.vTaken,
        vid !== 'player' && vid !== this.villagerId ? { start: vHpStart + _deedHeal, end: rec.vHpLeft > 0 ? Math.min(Math.max(vHpMax, vHpStart + _deedHeal), rec.vHpLeft + _deedHeal) : rec.vHpLeft } : null]];
      if (allySettles) _sealEntries.push([allyVid, allyTaken, { start: allyEntryHp, end: Math.max(0, allyHp) }]);
      if (ally2Settles) _sealEntries.push([ally2Vid, ally2Taken, { start: ally2EntryHp, end: Math.max(0, ally2Hp) }]);
      if (ally3Settles) _sealEntries.push([ally3Vid, ally3Taken, { start: ally3EntryHp, end: Math.max(0, ally3Hp) }]);
      var _sealed = this.sealDamageResult(rec, _sealEntries);
      if (allySettles) {
        try { this.hurtVillager(allyVid, allyTaken, opts.allyCause || 'monster', rec, { monsterId: (mdef && mdef.id) || null, monsterName: mName || null }); } catch (e) {}
      }
      if (ally2Settles) {
        try { this.hurtVillager(ally2Vid, ally2Taken, opts.allyCause || 'monster', rec, { monsterId: (mdef && mdef.id) || null, monsterName: mName || null }); } catch (e) {}
      }
      if (ally3Settles) {
        try { this.hurtVillager(ally3Vid, ally3Taken, opts.allyCause || 'monster', rec, { monsterId: (mdef && mdef.id) || null, monsterName: mName || null }); } catch (e) {}
      }
      // PLANRESEED (sim-reseed-b, finding #2626): a live contact
      // with this type — the village saw it alive today (vKill /
      // vFlee / mFlee / vDie all count; the alreadyDead early return
      // above never reaches here). The stamp is the re-seed's
      // liveness half; the method itself is flag-gated (a no-op with
      // PLANRESEED unset).
      // SIGNSEEN (w13, lead 2026-12-24): the sign carries what the
      // witnesses saw: how many fought, the beast's HP as they left it and
      // what they took off it, what it did to them and how fast, the
      // hardest blow, who died, and whether they fled it hopeless.
      var _seen = null;
      try {
        var _sIn = [[true, vHpStart, rec.outcome === 'vDie' ? 0 : Math.max(0, vHp)]];
        if (allyEntryHp > 0) _sIn.push([true, allyEntryHp, Math.max(0, allyHp)]);
        if (ally2EntryHp > 0) _sIn.push([true, ally2EntryHp, Math.max(0, ally2Hp)]);
        if (ally3EntryHp > 0) _sIn.push([true, ally3EntryHp, Math.max(0, ally3Hp)]);
        var _sTaken = 0, _sDied = 0;
        for (var _si = 0; _si < _sIn.length; _si++) { _sTaken += Math.max(0, _sIn[_si][1] - _sIn[_si][2]); if (_sIn[_si][2] <= 0) _sDied++; }
        var _sLeft = 0;
        for (var _sm = 0; _sm < members.length; _sm++) _sLeft += Math.max(0, members[_sm].hp || 0);
        _seen = { n: _sIn.length, rounds: rec.rounds | 0, dealt: rec.mDealt | 0, mHpLeft: _sLeft, taken: _sTaken,
          hardest: rec.hardestSeen | 0, died: _sDied, fled: rec.outcome === 'vFlee' && !!rec.fleeHopeless, outcome: rec.outcome };
      } catch (e) { console.warn('[fieldFight] sign seen', e); _seen = null; }
      try { if (this.winPlanNoteSighting) this.winPlanNoteSighting(mdef && mdef.id, vid, 'met', [allyVid, ally2Vid, ally3Vid], _seen); } catch (e) {}
      // FLEDKIND: everyone who left this fight hopeless and alive.
      try {
        if (_seen && _seen.fled && this.noteFledKind && mdef && mdef.id)
          this.noteFledKind(mdef.id, [vid, allyEntryHp > 0 && allyHp > 0 ? allyVid : null,
            ally2EntryHp > 0 && ally2Hp > 0 ? ally2Vid : null, ally3EntryHp > 0 && ally3Hp > 0 ? ally3Vid : null]);
      } catch (e) { console.warn('[fieldFight] note fled kind', e); }
      return _sealed;
    },

    // fieldFightSummary(rec, vName, mName) -> one honest sentence for gossip/news
    fieldFightSummary: function (rec, vName, mName) {
      var r = rec.rounds;
      var rounds = r + ' round' + (r === 1 ? '' : 's');
      // mName may already carry its own article ("The Loud Beast" via
      // monsterNoun) — never double it. (longsim wave lever 2026-10-11:
      // awayNews read "the The Loud Beast".)
      var bare = String(mName || 'beast').replace(/^(the|a|an)\s+/i, '');
      var The = 'The ' + bare, the = 'the ' + bare;
      if (rec.outcome === 'alreadyDead')
        return The + ' was already dead when ' + vName + ' found it — old news, not a kill.';
      if (rec.outcome === 'vKill') {
        // PARTY HONESTY (sim-partyfinish-a, 2026-10-28): a kill by a
        // party reads as a party kill; recs without party info (old
        // callers, unit fixtures) keep the exact old "alone" line.
        var _party = (rec.partySize | 0) >= 2 ? ' with their party' : ' alone';
        var _corner = rec.corneredHold ? ' Cornered at the treeline, it could not slip away before a blow.' : '';
        return vName + ' killed ' + the + _party + ' — ' + rounds + ', ' + rec.vTaken + ' taken. Word travels fast.' + _corner;
      }
      if (rec.outcome === 'mFlee') {
        // HONEST (flesh-out r16 arm C 2026-10-13, SENSE-TESTING): an mFlee
        // with no damage taken is not a mauling — 237/8-run "bloodied but
        // breathing" beats fired on 0-round, 0-damage stand-downs. Same
        // class as the r4 vFlee fix above.
        if ((rec.vTaken | 0) <= 0)
          return vName + ' stared down ' + the + ' and it backed off — ' + rounds + ', not a scratch on them.';
        return vName + ' stood down ' + the + ' and kept walking — ' + rounds + ', bloodied but breathing.';
      }
      if (rec.outcome === 'vFlee') {
        // HONEST (longsim wave lever r4 2026-10-12): a vFlee with no damage
        // taken is not a mauling — "mauled (-0 health)" was a lie. The
        // villager got clear unharmed.
        if ((rec.vTaken | 0) <= 0)
          return The + ' came for ' + vName + ' and missed — they got clear over ' + rounds + ', unharmed. They\'re lucky to be breathing.';
        return The + ' mauled ' + vName + ' (-' + rec.vTaken + ' health) over ' + rounds + '. They\'re lucky to be breathing.';
      }
      if (rec.outcome === 'vDie')
        return The + ' killed ' + vName + ' in ' + rounds + '. The village mourns.';
      return vName + ' met ' + the + ' and walked away from it.';
    },
  };
  Object.assign(G, methods);
})(typeof window !== 'undefined' ? window : global);
