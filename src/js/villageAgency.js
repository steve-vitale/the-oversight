// @ontology
// system: villageAgency
// description: Foreign villages as players — inner life (famine, succession, schism), splinter events, petition-to-join beats, rumor-carried internal events.
// provides:
//   - villageAgencyDaily()
//   - fireWaitDays() -> 2: how long someone waits at your fire for an answer; fireWaitWords(n) -> 'two days'; fireWaitSays(openDay) -> the card's line, "They'll wait two days for an answer.", from the same number, so words and rule cannot differ
//   - fireWaitOver(openDay, day) -> bool: someone waiting at your fire for an answer has waited two days and walks home; the begging speaker's rule, shared by the aid offer and the aid beg (safetynets.js aidCardsWaitOut)
//   - ensureFaces(v)
//   - vaLivingFaceNames(v) -> [first name]: a village's living grown people in roster order (its faces are drawn from them)
//   - havenRoom()
//   - openPetition(pet)
//   - petitionInterview(petitionId, qid)
//   - conductPetitionMoot(petitionId)
//   - answerPetition(petitionId, how)
//   - petitionFoodWords(pet) -> {text, now, withThem, comeIn, n}: what the petition card says about food: the nights Haven's stores last as things stand and with the ones who would come in (beds allowing), each eating a full day's food, by the join card's own count (membership.js havenNightsWithOneMore). Advice only (w10 2026-12-24)
//   - aidVillage(villageId, kcal)
//   - answerBeg(how)
//   - answerRaidDefense(how)
//   - answerSuccession(how)
//   - stageSuccessionBeat(villageId)
//   - queueVillageEventRumor(villageId, kind, opts)
//   - fireSplinter(villageId, cause)
//   - _vaInner(v)
//   - _vaSimInner(v)
//   - _vaStartSuccession(v, cause)
//   - vaLeaderDeathCause(v) -> 'famine' | 'quarrel' | 'door' | null: what kills a neighbour's leader today
//   - _vaResolveSuccession(v, backedIdx)
//   - _vaPickSplinterCause(v)
//   - _vaSplinterMembers(v, n)
//   - _vaMakeSplinterVillage(v, remainers, cause, kcal, day)
//   - _vaUniqueVillageName(base)
//   - _vaNameAmbiguous(a, b)
//   - _vaStripNameMark(s)
//   - _vaPetitionScore(vid, pet, ppm, mood)
//   - _vaPetitionLean(vid, pet) -> one voter's lean from causes (belly, fear, a tie to the petitioners' village); replaces the per-voter coin
//   - _vaFinishPetition(pet, playerAccept)
//   - _vaAdmitPetitioners(pet)
//   - _vaTurnAway(pet, why)
//   - _vaPetitionConsequences(pet, accepted)
//   - _vaWaitedForVote(pet): after the moot, the petitioners wait fireWaitDays for your vote, then walk as they would before one, at that cost; said once if you are at Haven; an older save's petition closes quietly (agent decision 2026-12-26)
//   - _vaFamineAct(v)
//   - _vaStageBeg(v)
//   - _vaStageRaidDefense(v)
//   - _vaRumorText(v, kind, wrong, opts)
//   - _vaPantryPerMouth()
// rules:
//   - petition_lean_from_causes: each petition voter's lean is their belly, their fear and any tie to the petitioners' home village; the count draws no random number (code: _vaPetitionScore, _vaPetitionLean; dice census follow-up 2026-12-18)
//   - camera_rule: max 3 named faces per village (speaker, leader, champion); every beat goes through them, everything else via rumors (code: villageAgency.js)
//   - petition_never_silent: intake is always a played beat with a vote; never silent population ticks (code: villageAgency.js)
//   - merge_brings_roofs: a collapse-merge petition is voted on even when Haven is full and admits everyone; each admitted person adds a bed (mshipState().mergedRoofs, read by housingCap) (code: villageAgency.js — conductPetitionMoot, _vaAdmitPetitioners)
//   - cap_is_ceiling: havenRoom() admits up to housingCap() (membership.js: max of shelters and the havenGrowth.js tier ladder 12/16/20/24) — the number the Haven UI shows (code: villageAgency.js — havenRoom)
//   - knowledge_never_gates: a starving stranger doesn't check your codex; no beat here is knowledge-gated (code: villageAgency.js)
//   - reactive_not_calendar: schisms, succession, famine fire from conditions (hunger, tension, leader death), never timers (code: villageAgency.js)
//   - they_eat_too: unapproached villages burn pantry daily (pop × 120 kcal net) — static pantries froze their inner lives (0/120 beg/raid answers). Approached villages run the catch-up sim instead. (code: _vaSimInner, util audit 2026-10-10)
//   - petition_no_link_needed: splinter breakaways petition at your fire whether or not the parent village is linked — PROGRESSION.md §10; the interview beat is built for strangers. (code: fireSplinter, util audit 2026-10-10)
//   - rumors_delayed_wrong: internal events arrive delayed, possibly wrong, never omniscience — only for known villages (code: villageAgency.js)
//   - evil_is_legitimate: a cannibal splinter is content, not a bug; accepting them has real, lasting consequences (code: villageAgency.js)
//   - names_are_unambiguous: a schism fire takes its cause's banner as a standalone name ("The Red Table", never "Emberhold the Red Table") and retries numbered ("The Red Table II") on exact or near-duplicate collisions — a rumor naming a fire points at exactly one fire; the lineage lives in the rumor copy ("A faction of X has split") (code: _vaMakeSplinterVillage, _vaUniqueVillageName, travel lever r3 2026-10-11)
// consumes:
//   - state.otherVillages[].faces, state.otherVillages[].inner, state.otherVillages[].famine
//   - state.pendingPetition, state.petitionQueue, state.pendingBeg, state.pendingRaidDefense, state.pendingSuccession
//   - state.scholar.rumors (type 'village_event')
// UI CONTRACT (app.js workstream — same pattern as pendingAccord/answerAccord):
//   - state.pendingPetition = {id, petitioners:[{name, age, occupation, temperament, corruption}], cause, originVillage, originName, day, interviews:[], interviewBonus, vote, awaitingPlayerVote}
//     choices: petitionInterview(id,'why'|'bring'|'cause'|'origin') (max 3), conductPetitionMoot(id), answerPetition(id,'accept'|'reject')
//   - state.pendingBeg = {villageId, speaker, amount, day} -> answerBeg('give'|'refuse')
//   - state.pendingRaidDefense = {villageId, champion, raiders:[names], demand, day} -> answerRaidDefense('give'|'hold'|'fight')
//   - state.pendingSuccession = {villageId, claimants:[{name, idx}], day} -> answerSuccession('backA'|'backB'|'extort'|'stayOut')
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var HOME = 'haven';

  var CAUSES = {
    cannibal: 'cannibal',
    'famine-flight': 'famine-flight',
    hardline: 'hardline',
    peaceful: 'peaceful',
    'succession-loser': 'succession-loser',
  };

  // MOOT_SPEECHES (journey-social 2026-10-12 r7): petition-moot speeches used
  // to be ONE template per cause — two cannibal moots back-to-back played the
  // same lines verbatim. Now each cause×side is a no-repeat pool. The
  // anchors are the original lines; the rest are plain human words in the
  // same register. 'other' covers hardline/peaceful/succession-loser and any
  // future cause.
  var MOOT_SPEECHES = {
    cannibal: {
      'for': [
        `"I'm not saying I trust them. I'm saying I remember being hungry."`,
        `"Hunger makes monsters of anyone. The question is what they do now that they're fed."`,
        `"If we turn away everyone who's done terrible things to survive, we turn away half the road. Maybe ourselves."`,
        `"They walked away from it. That's the part I'm voting on."`,
      ],
      against: [
        `"They EAT people. I don't care how hungry the road made them. No."`,
        `"You don't un-eat a person. Some roads don't come back."`,
        `"Let them in and every night we sleep wondering who's on the menu."`,
        `"I buried people the road took. I won't break bread with the road."`,
      ],
    },
    'famine-flight': {
      'for': [
        `"They're starving. That's the whole story. Feed them."`,
        `"Hunger is the one thing every one of us understands. No translation needed."`,
        `"We have food. They don't. That's not a hard question."`,
      ],
      against: [
        `"Hungry mouths don't stop being hungry. They just become our hungry mouths."`,
        `"Feel sorry all you want — the pantry counts, not the heart."`,
        `"Take them in and we're all on short rations by winter."`,
      ],
    },
    other: {
      'for': [
        `"A fire's for sharing. That's the whole point of it."`,
        `"We were strangers once too. Somebody's fire took us in."`,
        `"Strong hands. That's what I see. Strong hands."`,
        `"Turn them away and we sleep warm knowing we could have helped. I don't want that sleep."`,
      ],
      against: [
        `"More mouths. Less food. You do the math."`,
        `"Every bowl we share is a bowl we don't have. Winter remembers."`,
        `"Strangers bring trouble with them. Always have."`,
        `"Our own go hungry some nights. Our own. First."`,
      ],
    },
  };

  function firstOf(name) { return String(name || 'Ash').split(' ')[0]; }

  var methods = {
    // ensureFaces: the camera rule — max 3 named faces per village
    // (speaker, leader, champion). Every beat goes through these three.
    // THE FACES ARE ITS PEOPLE (F2, 2026-12-30; Steve: "Rivals need to play
    // the game like any other village."): each face is a living, grown
    // person on the village's roster, in roster order. A village with no
    // roster yet gets its people first (genVillageRoster, as catchUpSim and
    // rivals do), so no face is an invented name. Was: faces drawn on day 0
    // before any roster existed, from invented names, never checked again;
    // a champion who was nobody never stood (evidence/2026-12-30).
    // SUCCESSION: a face who died or left is replaced when next read by the
    // first living person in roster order who holds no other face; the
    // leader waits while the fire's own succession is under way. The
    // village's news records it (Haven hears it as it hears their news).
    ensureFaces(v) {
      if (!v) return null;
      if (!Array.isArray(v.roster) && !v.extinct && typeof this.genVillageRoster === 'function') {
        try { this.genVillageRoster(v); } catch (e) { console.warn('[villageAgency] faces roster', e && e.message); }
      }
      var names = this.vaLivingFaceNames(v);
      if (!v.faces) {
        v.faces = { leader: { name: names[0] || null }, speaker: { name: names[1] || names[0] || null }, champion: { name: names[2] || names[1] || names[0] || null } };
        return v.faces;
      }
      var inner = v.inner || {};
      var keys = ['leader', 'speaker', 'champion'];
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k], cur = v.faces[key];
        if (cur && cur.name && names.indexOf(firstOf(cur.name)) >= 0) continue;
        if (key === 'leader' && inner.crisis && inner.crisis.type === 'succession') continue;
        if (!names.length) continue;
        var held = keys.filter(function (o) { return o !== key && v.faces[o] && v.faces[o].name; }).map(function (o) { return firstOf(v.faces[o].name); });
        var next = names.filter(function (n) { return held.indexOf(n) < 0; })[0] || names[0];
        v.faces[key] = { name: next };
        if (key === 'leader') v.faces.leaderTemper = null;
        v.news = v.news || [];
        if (v.news.length < 20) v.news.push((key === 'leader' ? '🔥 ' + next + ' holds the fire now.' : key === 'champion' ? '🛡️ ' + next + ' stands for them now.' : '🗣️ ' + next + ' speaks for them now.'));
      }
      return v.faces;
    },
    // vaLivingFaceNames(v): the first names of a village's living, grown
    // people (16 and over, as the faces always were), in roster order.
    vaLivingFaceNames(v) {
      var names = [];
      var roster = ((v && v.roster) || []).filter(function (p) { return p && p.alive !== false && !p.left && (p.age || 20) >= 16; });
      for (var i = 0; i < roster.length; i++) {
        var nm = firstOf(roster[i].name);
        if (nm && names.indexOf(nm) < 0) names.push(nm);
      }
      return names;
    },

    // _vaInner: hidden inner-life state. Tension 0-100, driven by hunger,
    // crisis, and drift. Reactive, never calendar-scripted.
    _vaInner(v) {
      if (!v.inner) {
        v.inner = {
          tension: 10 + R() * 20,
          famineDays: 0,
          fragility: 0.3 + R() * 0.6,
          crisis: null,
          splinterCooldownUntil: 0,
          begCooldownUntil: 0,
          runnerSent: false,
        };
      }
      return v.inner;
    },

    // villageAgencyDaily: every known village lives its own day. Rides
    // hierarchyDaily (which rides membershipDaily at the day boundary).
    // fireWaitOver(openDay, day): a person who came to your fire for an
    // answer waits two days, then walks home. One waiting rule for every
    // card a neighbour brings in person (the begging speaker here, the aid
    // offer and the aid beg in safetynets.js). No roll.
    fireWaitDays() { return 2; },
    fireWaitWords(n) {
      return ({ 1: 'a day', 2: 'two days', 3: 'three days', 4: 'four days' })[n] || (n + ' days');
    },
    fireWaitOver(openDay, day) {
      return day - (openDay || 0) >= this.fireWaitDays();
    },
    // fireWaitSays(openDay): what the card says while they wait, the days
    // left by the same count fireWaitOver closes on.
    fireWaitSays(openDay, who) {
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) { console.warn('[villageAgency] wait day', e); }
      // not yet heard (hierarchy.js silenceWaitOut): the whole wait is ahead
      var left = openDay == null ? this.fireWaitDays() : this.fireWaitDays() - (day - openDay);
      return left > 0 ? (who || 'They') + '\'ll wait ' + this.fireWaitWords(left) + ' for an answer.' : '';
    },

    villageAgencyDaily() {
      var ovs = [];
      try { ovs = this.state.otherVillages || []; } catch (e) {}
      for (var i = 0; i < ovs.length; i++) {
        try { this._vaSimInner(ovs[i]); } catch (e) {}
      }
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      // a petition ignored for 3 days walks — never a silent limbo
      try {
        var pet = this.state.pendingPetition;
        if (pet && !pet.vote && !pet.awaitingPlayerVote && day - (pet.day || 0) >= 3) {
          this._vaTurnAway(pet, 'waited');
        } else if (pet && pet.awaitingPlayerVote && (!pet.waitsAtFire || this.fireWaitOver(pet.mootDay, day))) {
          // SILENCE IS AN ANSWER (agent decision 2026-12-26): after the moot
          // they wait for your vote as long as anyone waits at your fire,
          // then walk as they would before one, at that cost. A petition from
          // an older save closes quietly.
          this._vaWaitedForVote(pet);
        }
      } catch (e) {}
      // an unanswered begging speaker walks after 2 days
      try {
        var pb = this.state.pendingBeg;
        if (pb && this.fireWaitOver(pb.day, day)) {
          this.state.pendingBeg = null;
          var bv = this._otherVillage(pb.villageId);
          this.say(`${pb.speaker} waits ${this.fireWaitWords(this.fireWaitDays())} at your fire, getting thinner. Nobody answers. They walk back to ${(bv && bv.name) || 'their fire'} with nothing. They'll remember the silence.`);
          try { if (this._nudgeOpinion) this._nudgeOpinion(pb.villageId, -4); } catch (e) {}
        }
      } catch (e) {}
      // an unanswered raid at the treeline doesn't wait — they take and go
      try {
        var pr = this.state.pendingRaidDefense;
        if (pr && day > (pr.day || 0)) {
          this.state.pendingRaidDefense = null;
          var taken = 0;
          try { taken = this._removePantryKcal ? (this._removePantryKcal(800) || 0) : 0; } catch (e) {}
          var rv = this._otherVillage(pr.villageId);
          this.say(`🌙 You weren't at the treeline. ${pr.champion} of ${(rv && rv.name) || 'nowhere'} didn't wait — they hit the stores and melted back into the dark with ${taken.toLocaleString()} kcal. The village will talk about this for a long time.`);
          try { if (this._nudgeOpinion) this._nudgeOpinion(pr.villageId, -5); } catch (e) {}
          try { if (this.journalNote) this.journalNote('village', 'raid', `Unanswered raid from ${(rv && rv.name) || 'unknown'}: ${taken} kcal taken.`); } catch (e) {}
        }
      } catch (e) {}
      // a succession beat unanswered resolves without you, said aloud
      try {
        var ps = this.state.pendingSuccession;
        if (ps) {
          var sv = this._otherVillage(ps.villageId);
          if (!sv || !sv.inner || !sv.inner.crisis) {
            this.state.pendingSuccession = null;
            this.say(`Word comes from ${(sv && sv.name) || 'the other fire'}: it resolved without you. Whatever happens there now happens without Haven's hand in it.`);
          }
        }
      } catch (e) {}
    },

    // _vaSimInner: one lived day of inner life for a foreign village.
    _vaSimInner(v) {
      if (!v || v.id === HOME) return;
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var inner = this._vaInner(v);
      this.ensureFaces(v);
      // THEY EAT TOO (util audit 2026-10-10): unapproached villages held
      // static pantries forever — no drain, no famine, tension decaying to
      // zero — so their whole inner life (famine → beg/raid beats, tension →
      // schism → petitions) sat frozen: 0/120 beg/raid answers, petitions
      // only via the dead link gate. PROGRESSION.md §6: other villages run
      // the same game. Mouths eat: pop × ~120 kcal/day net shortfall (they
      // forage too — this is the gap, not the whole need). Approached
      // villages run the catch-up sim instead; never double-drain.
      if (!v.generated) {
        var mouths = v.population || 8;
        v.pantryKcal = Math.max(0, (v.pantryKcal || 0) - mouths * 120);
      }
      var starving = (v.pantryKcal || 0) <= 0;

      // FAMINE: real pantries starve for real. Unapproached villages hold
      // static pantries, so their famine arrives abstractly — turf played
      // out — and sets the pantry empty for real (the catch-up sim will
      // starve them by its own rules when you arrive; aid refills it).
      if (starving) inner.famineDays++; else inner.famineDays = 0;
      // Hungry days under the leader they have now (reset at a succession).
      if (starving) inner.leaderHungry = (inner.leaderHungry | 0) + 1; else inner.leaderHungry = 0;
      if (!v.famine && inner.famineDays >= 2) {
        v.famine = { since: day, severity: 1 };
        inner.tension = Math.min(100, inner.tension + 25);
        this.queueVillageEventRumor(v.id, 'famine', {});
      }
      // A played-out turf (no roll): tension and fragility held together wear
      // the turf down, one playedOutDays-th a day; worn through, famine.
      var LD = ((((this.data || {}).migration) || {}).leaderDeath) || {};
      if (!v.generated && !v.famine && inner.tension >= 70 && inner.fragility >= 0.6) inner.turfWorn = (inner.turfWorn || 0) + 1 / Math.max(1, LD.playedOutDays || 10);
      if (!v.generated && !v.famine && (inner.turfWorn || 0) >= 1) {
        inner.turfWorn = 0;
        v.famine = { since: day, severity: 1, abstract: true };
        v.pantryKcal = Math.min(v.pantryKcal || 0, 1500);
        inner.famineDays = 2;
        inner.tension = Math.min(100, inner.tension + 20);
        this.queueVillageEventRumor(v.id, 'famine', {});
      }
      if (v.famine && !starving && (v.pantryKcal || 0) > 6000) {
        v.famine = null;
        inner.tension = Math.max(0, inner.tension - 15);
      }

      // SUCCESSION: the leader dies of something that happened to them
      // (coordinator 2026-12-17: "A leader dies of something that happened to
      // them"; no roll): a famine long enough to starve the one who eats last,
      // a quarrel that festers into a killing, or a bold leader who goes out
      // to the thing at their door (vaLeaderDeathCause).
      if (inner.tension >= (LD.coupAt || 101)) inner.tenseDays = (inner.tenseDays || 0) + 1; else inner.tenseDays = 0;
      if (!inner.crisis) {
        var why = this.vaLeaderDeathCause(v);
        if (why) this._vaStartSuccession(v, why);
      } else {
        var c = inner.crisis;
        if (day - c.since >= c.resolveIn) {
          var winner = this._vaResolveSuccession(v, 0);
          // the pending beat dies aloud, not silently
          try {
            if (this.state.pendingSuccession && this.state.pendingSuccession.villageId === v.id) {
              this.state.pendingSuccession = null;
              this.say(`Word from ${v.name}: ${winner} holds the fire now. It resolved without you.`);
            }
          } catch (e) {}
        } else if (!inner.runnerSent) {
          // linked villages send a runner asking for backing
          var linked = null;
          try { linked = this.linkWith(v.id); } catch (e) {}
          if (linked && day - c.since >= (LD.runnerDays || 2)) {
            inner.runnerSent = true;
            this.stageSuccessionBeat(v.id);
            var faces = this.ensureFaces(v);
            var how = { famine: 'starved giving their share away', quarrel: 'killed in the quarrel at the fire', door: 'went out to the thing at our door and did not come back' }[c.cause] || 'is dead';
            this.say(`🏃 A runner from ${v.name} comes in muddy and breathless. "${faces.leader.name} ${how}, and the fire's got two mouths arguing over it. ${v.name} is asking Haven to back a claimant."`);
          }
        }
      }

      // TENSION drift: hunger and crisis feed it, calm starves it.
      var d = (starving ? 3 : -1.2) + (v.famine ? 2 : 0) + (inner.crisis ? 2 : -0.4) + (R() * 2 - 1);
      inner.tension = Math.max(0, Math.min(100, inner.tension + d));

      // SCHISM: the faction breaks. Reactive — tension is earned, not timed.
      if (inner.tension >= 80 && day >= inner.splinterCooldownUntil && (v.population || 0) >= 8) {
        this.fireSplinter(v.id, null);
      }

      // FAMINE ACTS: beg or raid. Played beats, throttled.
      // KNOWER LEDGER (2026-10-29): the actor is the foreign village —
      // it begs/raids Haven only if IT knows Haven (its own traced lore:
      // a visit, a returned traveler, a bond). The old read of the
      // player's flag let a village that never met Haven act on Haven.
      if (v.famine) {
        try { if (this.villageKnowsVillage(v.id, 'haven')) this._vaFamineAct(v); } catch (e) {}
      }
    },

    // vaLeaderDeathCause(v): what kills another village's leader today, if
    // anything (migration.json leaderDeath): famine for starveDays, tension
    // at coupAt for coupDays, or a monster crisis at their door for doorDays
    // with a leader at least boldAt bold. Pure.
    vaLeaderDeathCause(v) {
      var LD = ((((this.data || {}).migration) || {}).leaderDeath) || {};
      var inner = (v && v.inner) || {};
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) { console.warn('[villageAgency] day', e && e.message); }
      if (v.famine && (inner.leaderHungry | 0) >= (LD.starveDays || 999)) return 'famine';
      if ((inner.tenseDays | 0) >= (LD.coupDays || 999)) return 'quarrel';
      if (v.crisis && v.crisis.kind === 'monster' && v.crisis.since != null && day - Math.max(v.crisis.since, inner.leaderFrom || 0) >= (LD.doorDays || 999)) {
        var lb = 0.5;
        try { if (this.villageLeaderBold) lb = this.villageLeaderBold(v); } catch (e) { console.warn('[villageAgency] leader bold', e && e.message); }
        if (lb >= (LD.boldAt != null ? LD.boldAt : 2)) return 'door';
      }
      return null;
    },

    // _vaStartSuccession: the leader is dead; claimants circle the fire.
    _vaStartSuccession(v, cause) {
      var inner = this._vaInner(v);
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var faces = this.ensureFaces(v);
      // The leader is a person on their roster: they die (cause, day, one
      // fewer), as a death of hunger or old age is kept (game.js catchUpSim).
      try {
        var lp = (v.roster || []).find(function (p) { return p && p.alive !== false && !p.left && firstOf(p.name) === faces.leader.name; });
        if (lp) {
          lp.alive = false; lp.deathDay = day; lp.cause = 'leader-' + (cause || 'death');
          v.population = Math.max(0, (v.population || 0) - 1);
          v.news = v.news || [];
          if (v.news.length < 20) v.news.push('💀 ' + faces.leader.name + ', who led them, died on day ' + day + '.');
        }
      } catch (e) { console.warn('[villageAgency] leader death', e && e.message); }
      var claimants = [], tempers = [], claimantIds = [];
      try {
        var roster = (v.roster || []).filter(function (p) { return p && p.alive !== false && !p.left && (p.age || 20) >= 18; });
        for (var i = 0; i < roster.length && claimants.length < 3; i++) {
          var nm = firstOf(roster[i].name);
          if (nm !== faces.leader.name && claimants.indexOf(nm) < 0) { claimants.push(nm); tempers.push(roster[i].temperament || 'steady'); claimantIds.push(roster[i].id || null); }
        }
      } catch (e) { console.warn('[villageAgency] claimants', e && e.message); }
      // Claimants are their people only (was: invented names made up two).
      // With nobody left to claim it, the faces rule finds who holds the fire.
      if (!claimants.length) { faces.leader = { name: null }; faces.leaderTemper = null; this.ensureFaces(v); return; }
      // WHO LEADS DECIDES (raid design, Steve 2026-12-17): each claimant is
      // who they are; the one who wins leads the village's choices, raids
      // on Haven among them (raidSources.js villageLeaderBold).
      // The quarrel lasts while the claimants argue: two days a claimant.
      inner.crisis = { type: 'succession', since: day, resolveIn: 2 + 2 * claimants.length, claimants: claimants, claimantIds: claimantIds, tempers: tempers, deadLeader: faces.leader.name, cause: cause || null };
      inner.tenseDays = 0; inner.leaderHungry = 0; inner.leaderFrom = day;
      inner.tension = Math.min(100, inner.tension + 20);
      inner.runnerSent = false;
      this.queueVillageEventRumor(v.id, 'succession', {});
    },

    // _vaResolveSuccession: the fire is held. backedIdx picks the winner;
    // 0 = the strongest claimant (the natural outcome).
    _vaResolveSuccession(v, backedIdx) {
      var inner = this._vaInner(v);
      var c = inner.crisis;
      if (!c) return null;
      var winner = c.claimants[backedIdx] || c.claimants[0];
      var faces = this.ensureFaces(v);
      faces.leader = { name: winner };
      faces.leaderTemper = (c.tempers || [])[c.claimants.indexOf(winner)] || null;
      // Who lost the fire is kept: they feel it (membership.js villageTroubleFor).
      var wi = c.claimants.indexOf(winner);
      inner.lastSuccession = { day: (this.state.scholar || {}).day || 0, winner: winner,
        loserIds: (c.claimantIds || []).filter(function (id, k) { return id && k !== wi; }) };
      inner.crisis = null;
      inner.tension = Math.max(0, inner.tension - 25);
      return winner;
    },

    // stageSuccessionBeat: the played beat — back a claimant, extort, or stay out.
    stageSuccessionBeat(villageId) {
      var v = null;
      try { v = this._otherVillage(villageId); } catch (e) {}
      if (!v || !v.inner || !v.inner.crisis) return null;
      var c = v.inner.crisis;
      this.state.pendingSuccession = {
        villageId: v.id,
        claimants: c.claimants.map(function (nm, i) { return { name: nm, idx: i, temperament: (c.tempers || [])[i] || null }; }),
        day: (this.state.scholar || {}).day || 0,
      };
      return true;
    },

    // answerSuccession: backA/backB (aid — the winner owes you), extort
    // (evil is legitimate: tribute for backing), stayOut (it resolves alone).
    answerSuccession(how) {
      var ps = this.state.pendingSuccession;
      if (!ps) return null;
      this.state.pendingSuccession = null;
      var v = null;
      try { v = this._otherVillage(ps.villageId); } catch (e) {}
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      if (!v || !v.inner || !v.inner.crisis) {
        this.say(`The moment's passed — word comes that it resolved without you.`);
        return 'passed';
      }
      var nm = v.name || 'the village';
      // BUILD-GATED (plan Phase 4, 2026-11-14): the one helper may open an
      // answer the holder's build earns (challengeOptions.js). A locked or
      // unknown answer is refused aloud and the beat stays open.
      if (typeof how === 'string' && how.indexOf('build.') === 0) {
        var bo = null;
        try { bo = this.challengeAnswer ? this.challengeAnswer('succession', how.slice(6)) : null; } catch (e) { console.warn('[villageAgency] succession build answer', e); }
        if (!bo) { this.state.pendingSuccession = ps; return null; }
        var bs = bo.site || {};
        var readWin = this._vaResolveSuccession(v, 0);
        try { if (this._nudgeOpinion) this._nudgeOpinion(v.id, bs.opinion || 12); } catch (e) { console.warn('[villageAgency] succession opinion', e); }
        var readLink = null;
        try { readLink = this.linkWith(v.id); } catch (e) { console.warn('[villageAgency] succession link', e); }
        if (readLink) readLink.trust = Math.min(100, (readLink.trust || 0) + (bs.trust || 10));
        this.say(`You don't pick a side. You listen to the runners, and you name the one ${nm} is already following: ${readWin}. By the time Haven's word arrives it reads like prophecy, and nobody walks away sore. (Opinion +${bs.opinion || 12}${readLink ? ', trust +' + (bs.trust || 10) : ''}.)`);
        try { if (this.journalNote) this.journalNote('village', 'succession', `Read ${nm}'s succession and named ${readWin} before the fire decided.`); } catch (e) { console.warn('[villageAgency] succession journal', e); }
        return 'read';
      }
      if (how === 'stayOut') {
        this.say(`Haven stays out of ${nm}'s fire-fight. Whatever happens there happens without you — and they'll remember you weren't there.`);
        try { if (this.journalNote) this.journalNote('village', 'succession', `Stayed out of ${nm}'s succession.`); } catch (e) {}
        return 'stayed-out';
      }
      if (how === 'extort') {
        var paid = Math.min(2000, Math.max(0, v.pantryKcal || 0));
        v.pantryKcal = Math.max(0, (v.pantryKcal || 0) - paid);
        if (paid > 0) {
          try {
            var vp = this.state.village || {}; vp.pantry = vp.pantry || [];
            if (this.tallySource) this.tallySource('tribute', 'extort', paid);
            this.depositPantryPieces(vp, { name: 'Tribute — ' + nm, kcalEach: paid, units: 1, spoilDay: day + 14, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500); // in pieces, as tribute grain (agent/w10-granary-pieces)
          } catch (e) {}
        }
        var winner = this._vaResolveSuccession(v, 0);
        try { if (this._nudgeOpinion) this._nudgeOpinion(v.id, -15); } catch (e) {}
        var link = null;
        try { link = this.linkWith(v.id); } catch (e) {}
        if (link) link.trust = Math.max(0, (link.trust || 0) - 10);
        this.say(`Haven names its price: ${paid.toLocaleString()} kcal for Haven's backing. ${nm} pays — what choice do they have? ${winner} holds the fire now, and hates the price of it. (Opinion -15${link ? ', trust -10' : ''}.)`);
        try { if (this.journalNote) this.journalNote('village', 'succession', `Extorted ${nm}'s succession: ${paid} kcal for backing ${winner}.`); } catch (e) {}
        // The moral ledger (2026-11-14): extortion is taking. The Table reads it.
        try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'extorted:' + v.id); } catch (e) { console.warn('ledger extorted', e); }
        return 'extorted';
      }
      var idx = how === 'backB' ? 1 : 0;
      var win = this._vaResolveSuccession(v, idx);
      try { if (this._nudgeOpinion) this._nudgeOpinion(v.id, 8); } catch (e) {}
      var lk = null;
      try { lk = this.linkWith(v.id); } catch (e) {}
      if (lk) lk.trust = Math.min(100, (lk.trust || 0) + 8);
      var loser = ps.claimants[(idx + 1) % ps.claimants.length];
      this.say(`Haven backs ${win}. Runners carry the word, and ${win} holds the fire with Haven's name behind them. ${loser ? loser.name + ' walks — and will remember who chose.' : ''} (Opinion +8${lk ? ', trust +8' : ''}.)`);
      try { if (this.journalNote) this.journalNote('village', 'succession', `Backed ${win} in ${nm}'s succession.`); } catch (e) {}
      return 'backed';
    },

    // _vaPickSplinterCause: what the faction became. Hunger erodes norms
    // (CORRUPTION.md) — a starving village grows cannibals; a sated one
    // grows raiders, peacemakers, or losers.
    _vaPickSplinterCause(v) {
      var inner = this._vaInner(v);
      var starving = (v.pantryKcal || 0) <= 0 || !!v.famine;
      var r = R();
      if (starving) {
        if (r < 0.45) return 'cannibal';
        if (r < 0.75) return 'famine-flight';
        return 'hardline';
      }
      if (inner.crisis) return 'succession-loser';
      if (r < 0.15) return 'cannibal';
      if (r < 0.45) return 'hardline';
      if (r < 0.70) return 'peaceful';
      return 'famine-flight';
    },

    // _vaSplinterMembers: the breakaways are NAMED individuals, drawn from
    // their roster when they have one. They leave the roster as leavers,
    // not deaths — the parent village's news says so.
    _vaSplinterMembers(v, n) {
      var out = [];
      try {
        var roster = (v.roster || []).filter(function (p) { return p && p.alive !== false && !p.left && (p.age || 20) >= 14; });
        for (var i = 0; i < roster.length && out.length < n; i++) {
          var p = roster[i];
          out.push({ name: p.name || 'Ash River', age: p.age || 30, id: p.id || null, fromTemper: p.temperament || null });
          p.left = true;
          p.cause = 'schism';
          v.news = v.news || [];
          if (v.news.length < 20) v.news.push(`🚶 ${firstOf(p.name)} left with the schism.`);
        }
      } catch (e) {}
      var guard = 0;
      while (out.length < n && guard++ < 30) {
        var nm = 'Ash River';
        try { var g = this.genNameForOrigin('village', true); if (g && g.name) nm = g.name; } catch (e2) {}
        out.push({ name: nm, age: 18 + Math.floor(R() * 30), id: null });
      }
      var occs = ['forager', 'hunter', 'fisher', 'cook', 'minder', 'trapper', 'healer', 'scavenger'];
      var temps = ['steady', 'warm', 'cautious', 'bold', 'prickly', 'withdrawn'];
      for (var j = 0; j < out.length; j++) {
        out[j].occupation = occs[Math.floor(R() * occs.length)];
        out[j].temperament = temps[Math.floor(R() * temps.length)];
      }
      return out;
    },

    // _vaMakeSplinterVillage: the half that doesn't petition becomes a new
    // fire in the world — a live village, not a rumor. It keeps playing.
    _vaMakeSplinterVillage(v, remainers, cause, kcal, day) {
      // The splinter takes the cause's banner as its own name — "The Red
      // Table", never "Emberhold the Red Table". The parent keeps its name,
      // and the schism rumor carries the lineage ("A faction of Emberhold has
      // split — ... they call the new fire The Red Table"), so a rumor that
      // names a fire always points at exactly one fire. (travel lever r3,
      // 2026-10-11: unambiguous village names)
      var banner = {
        cannibal: 'The Red Table', 'famine-flight': 'The Hungry Road',
        hardline: 'The Bloodied', peaceful: 'The Quiet Ones',
        'succession-loser': 'The Cast Out',
      }[cause] || 'Splinter';
      var id = 'village_spl_' + day + '_' + Math.floor(R() * 100000);
      var nv = {
        id: id,
        name: this._vaUniqueVillageName(banner),
        x: Math.min(8, (v.x ?? 4) + 1), y: v.y ?? 4,
        day: 0,
        population: Math.max(2, remainers.length),
        pantryKcal: Math.max(0, kcal || 0),
        knowledge: v.knowledge || 0,
        generated: false, rumored: false,
        isSplinter: true, splinterCause: cause, parentVillage: v.id, foundedDay: day,
        opinion: cause === 'hardline' ? -10 : 0,
      };
      // Its people are the ones who walked (was: no roster, invented faces).
      nv.roster = (remainers || []).map(function (r, i) { return { id: r.id || (id + '_p' + i), name: r.name, age: r.age || 30, alive: true, partner: null, children: [], temperament: r.fromTemper || r.temperament || null }; });
      nv.population = Math.max(nv.roster.length, nv.population);
      this.ensureFaces(nv);
      try { (this.state.otherVillages || []).push(nv); } catch (e) {}
      return nv;
    },

    // _vaUniqueVillageName: village names must be unambiguous in-world. A
    // rumor that "Emberhold has bound Stonebridge" has to point at exactly
    // one fire, so a new fire's name may be neither an exact duplicate nor a
    // near-duplicate (one name containing the other, case-insensitive) of
    // any name already in state.otherVillages. Collisions retry with a
    // numbered mark — base, "base II", "base III" ... — so a second schism
    // of the same cause is "The Red Table II", not a twin. (travel lever r3)
    _vaStripNameMark(s) {
      // the sanctioned ordinal mark: "The Red Table II" is kin of
      // "The Red Table", not a near-duplicate of it.
      return String(s || '').toLowerCase().trim()
        .replace(/\s+(ii|iii|iv|ix|v|vi|vii|viii|x)$/, '')
        .replace(/\s+#\d+$/, '');
    },
    _vaNameAmbiguous(a, b) {
      var x = String(a || '').toLowerCase().trim(), y = String(b || '').toLowerCase().trim();
      if (!x || !y) return false;
      if (x === y) return true;
      if (this._vaStripNameMark(x) === this._vaStripNameMark(y)) return false; // ordinal-marked kin: the sanctioned disambiguator
      return x.indexOf(y) >= 0 || y.indexOf(x) >= 0;
    },
    _vaUniqueVillageName(base) {
      var taken = [];
      try { taken = (this.state.otherVillages || []).map(function (w) { return w && w.name; }).filter(Boolean); } catch (e) {}
      var ROMAN = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
      var cands = [base];
      for (var r = 0; r < ROMAN.length; r++) cands.push(base + ' ' + ROMAN[r]);
      for (var n = 11; n < 200; n++) cands.push(base + ' #' + n);
      for (var i = 0; i < cands.length; i++) {
        var bad = false;
        for (var j = 0; j < taken.length; j++) {
          if (this._vaNameAmbiguous(cands[i], taken[j])) { bad = true; break; }
        }
        if (!bad) return cands[i];
      }
      return base + ' #' + Math.floor(R() * 1000000); // unreachable
    },

    // fireSplinter: THE SCHISM. A faction breaks away from a linked village.
    // Half the breakaways petition to join YOU (played beat); the rest
    // become a new village. Hardliners don't petition — they want blood,
    // not your fire. Reactive: call this from tension, or force a cause.
    fireSplinter(villageId, forcedCause) {
      var v = null;
      try { v = this._otherVillage(villageId); } catch (e) {}
      if (!v) return null;
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var inner = this._vaInner(v);
      this.ensureFaces(v);
      var cause = forcedCause && CAUSES[forcedCause] ? forcedCause : this._vaPickSplinterCause(v);
      var pop = v.population || 8;
      var n = Math.min(6, Math.max(3, Math.floor(pop / 2)));
      n = Math.min(n, Math.max(2, pop - 6)); // the parent stays viable
      if (n < 2) return null;
      var members = this._vaSplinterMembers(v, n);
      if (cause === 'cannibal') {
        for (var ci = 0; ci < members.length; ci++) members[ci].corruption = 40 + Math.floor(R() * 20);
      }
      v.population = Math.max(6, pop - members.length);
      var takeKcal = Math.floor((v.pantryKcal || 0) * 0.25);
      v.pantryKcal = Math.max(0, (v.pantryKcal || 0) - takeKcal);
      inner.tension = Math.max(0, inner.tension - 40);
      inner.splinterCooldownUntil = day + 30;

      var petitioners = [], remainers = members;
      // PETITION WITHOUT LINK (util audit 2026-10-10): petitioners used to
      // require a hierarchy link with the parent village — but links never
      // form in organic play (0/120 runs), so the whole petition beat
      // (interview, moot, vote) sat dead behind a dead prerequisite.
      // PROGRESSION.md §10: breakaways petition at your fire — they're
      // named, interviewed, voted on. Strangers is the point; the interview
      // beat exists precisely for people you don't know yet.
      if (cause !== 'hardline') {
        var half = Math.ceil(members.length / 2);
        petitioners = members.slice(0, half);
        remainers = members.slice(half);
      }
      var nv = this._vaMakeSplinterVillage(v, remainers, cause, Math.floor(takeKcal / 2), day);
      this.queueVillageEventRumor(v.id, 'schism', { cause: cause, newVillageId: nv.id });

      var faces = v.faces || {};
      var cLine = {
        cannibal: `A faction of ${v.name} has turned cannibal — and split. The eaters walked.`,
        'famine-flight': `${v.name} is coming apart from hunger — a faction walked, looking for a fire that feeds.`,
        hardline: `${v.name} has split over blood — the hardliners walked, and they didn't walk far.`,
        peaceful: `${v.name} has split over the spear — the ones who wouldn't raid walked.`,
        'succession-loser': `${v.name}'s fire-fight is over, and the losers walked rather than kneel.`,
      }[cause] || `${v.name} has split.`;
      this.say(`💔 ${cLine} ${nv.name} is a new fire in the world now — ${nv.population} people under ${(nv.faces || {}).champion ? nv.faces.champion.name : 'a new name'}.`);
      try { if (this.journalNote) this.journalNote('village', 'schism', `${v.name} split (${cause}). ${nv.name} formed; ${petitioners.length} petition at Haven's fire.`); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'schism:' + v.id + ':' + cause); } catch (e) {}

      if (petitioners.length) {
        this.openPetition({
          id: 'pet_' + day + '_' + v.id,
          petitioners: petitioners, cause: cause,
          originVillage: v.id, originName: v.name,
          day: day, interviews: [],
        });
      } else if (cause === 'hardline') {
        this.say(`They didn't come to your fire. Hardliners don't ask — ${(nv.faces || {}).champion ? nv.faces.champion.name : 'their champion'} is building something out there, and it isn't a farm.`);
      }
      return { cause: cause, petitioners: petitioners, newVillage: nv };
    },

    // openPetition: THEY arrive at YOUR fire. Named, interviewed, voted on —
    // never a silent population tick. If a petition is already pending, the
    // newcomers queue — one thing at a time at the fire.
    openPetition(pet) {
      pet = pet || {};
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      pet.id = pet.id || ('pet_' + day + '_' + Math.floor(R() * 100000));
      pet.day = day;
      pet.interviews = pet.interviews || [];
      pet.maxInterviews = 3;
      if (this.state.pendingPetition) {
        this.state.petitionQueue = this.state.petitionQueue || [];
        this.state.petitionQueue.push(pet);
        var qn = pet.petitioners.length;
        this.say(`More travelers at the treeline — ${qn} of them — but there's already a petition at your fire. One thing at a time. They make camp outside to wait.`);
        return pet.id;
      }
      this.state.pendingPetition = pet;
      var names = pet.petitioners.map(function (p) { return p.name; }).join(', ');
      var speaker = pet.petitioners[0] || { name: 'Ash' };
      var sf = firstOf(speaker.name);
      var origin = pet.originName || 'another fire';
      this.say(`🌒 Dusk. They come out of the treeline in a knot — ${pet.petitioners.length} of them, thin and road-worn — and stop at the edge of your firelight like they're not sure they're allowed closer. The oldest steps forward. "${speaker.name}. From ${origin}." A pause. "We're asking for a fire."`);
      var causeLine = {
        cannibal: `"We ate people," ${sf} says, before anyone asks. "At ${origin}, when the food ran out. I'm not asking you to like it. I'm asking for a fire." Nobody at your fire speaks. Somebody's spoon stops halfway to their mouth.`,
        'famine-flight': `"${origin} is eating bark and calling it dinner," ${sf} says. "We left before we started looking at each other like food."`,
        peaceful: `"${origin} voted for the raid," ${sf} says. "We voted no. We're done voting."`,
        'succession-loser': `"We backed the wrong fire and it burned us," ${sf} says. "${origin} isn't ours anymore."`,
        collapse: `"${origin} is finished," ${sf} says. "This is all of us. We'd rather be Haven than be nothing." Behind them, their fire's last coals are wrapped in a pot.`,
      }[pet.cause] || `"We need a fire," ${sf} says.`;
      this.say(causeLine);
      this.say(`They're named, every one: ${names}. Your move — ask them questions (up to three), call a MOOT on it, or turn them away at the edge of the firelight.`);
      try { if (this.journalNote) this.journalNote('village', 'petition', `${pet.petitioners.length} petitioners from ${origin} (${pet.cause}): ${names}.`); } catch (e) {}
      try { if (this.drama) this.drama('social', { type: 'petition', n: pet.petitioners.length }); } catch (e) {}
      return pet.id;
    },

    // petitionInterview: the played interview. Three questions max — the
    // village gets restless. Answers are honest; some move the room.
    petitionInterview(petitionId, qid) {
      var pet = this.state.pendingPetition;
      if (!pet || pet.id !== petitionId) return null;
      if (['why', 'bring', 'cause', 'origin'].indexOf(qid) < 0) return null;
      if (pet.interviews.indexOf(qid) >= 0) { this.say(`You already asked that.`); return null; }
      if (pet.interviews.length >= pet.maxInterviews) {
        this.say(`They've answered enough — the village is getting restless. Call the moot, or turn them away.`);
        return null;
      }
      pet.interviews.push(qid);
      var speaker = pet.petitioners[0] || { name: 'Ash' };
      var sf = firstOf(speaker.name);
      var origin = pet.originName || 'another fire';
      var bonus = 0, text = '';
      if (qid === 'why') {
        var staying = {
          cannibal: 'staying meant getting hungry enough to do it again',
          'famine-flight': 'staying meant watching the old ones go hollow',
          peaceful: "staying meant holding a spear for something we didn't choose",
          'succession-loser': 'staying meant kneeling to the winners',
        }[pet.cause] || 'staying meant dying slow';
        text = `"Because ${staying}," ${sf} says. No performance in it. Just the truth, said plain.`;
        bonus = 2;
      } else if (qid === 'bring') {
        var skills = pet.petitioners.map(function (p) { return `${firstOf(p.name)} ${p.occupation || 'survived'}`; }).join(', ');
        var useful = pet.petitioners.some(function (p) { return ['hunter', 'fisher', 'cook', 'trapper', 'healer', 'forager'].indexOf(p.occupation) >= 0; });
        text = `"Hands," ${sf} says. "${skills}." ${useful ? 'A couple of your people glance at each other — those are useful hands.' : ''}`;
        bonus = useful ? 4 : 1;
      } else if (qid === 'cause') {
        if (pet.cause === 'cannibal') {
          text = `${sf} doesn't look away. "Three of them. Two were already dead — the hunger took them and we... didn't waste them. The third —" A long pause. "The third we don't talk about. Not yet. Maybe not ever." The fire feels very small.`;
          bonus = -3;
        } else if (pet.cause === 'peaceful') {
          text = `"We wouldn't raid," ${sf} says. "That's the whole of it. Make of that what you want."`;
          bonus = 2;
        } else if (pet.cause === 'succession-loser') {
          text = `"We chose wrong," ${sf} says. "That's the whole of it."`;
          bonus = 1;
        } else {
          text = `"Nothing to confess," ${sf} says. "We're just hungry."`;
          bonus = 2;
        }
      } else if (qid === 'origin') {
        var faces = null;
        try { var ov = this._otherVillage(pet.originVillage); faces = ov ? this.ensureFaces(ov) : null; } catch (e) {}
        var pop = '?';
        try { pop = (this._otherVillage(pet.originVillage) || {}).population || '?'; } catch (e) {}
        text = `"${origin}," ${sf} says. "${pop} people, ${faces ? faces.leader.name : 'someone'} holding the fire. Good ground, bad luck."`;
        bonus = 1;
      }
      pet.interviewBonus = (pet.interviewBonus || 0) + bonus;
      this.say(text);
      return true;
    },

    // petitionFoodWords(pet): what the petition card says about food, by
    // the join card's own count (membership.js havenNightsWithOneMore: the
    // evening header's draw with the newcomers' need added), so the two
    // cards and the header agree (the lead 2026-12-24: a whole village asked
    // at the fire and the card never said what taking them in would cost).
    // The nights the stores last as things stand, and with everyone who
    // would come in: all of them for a merging village (it brings its own
    // roofs), otherwise as many as Haven has beds for (_vaAdmitPetitioners
    // takes havenRoom() of them), each eating a full day's food. The game
    // moves no food with petitioners, so the card claims none. Advice only:
    // it changes no choice and refuses no one. Pure.
    petitionFoodWords(pet) {
      var p = pet || {};
      var n = (p.petitioners || []).length;
      var room = n;
      if (!p.mergeVillage) { try { room = Math.max(0, Math.min(n, this.havenRoom() | 0)); } catch (e) { console.warn('[petition] room', e && e.message); room = n; } }
      var comeIn = room;
      var pk = 0;
      try { var v = this.state.village || {}; for (var i = 0; i < (v.pantry || []).length; i++) pk += (v.pantry[i].kcalEach || 0) * (v.pantry[i].units || 1); } catch (e) { console.warn('[petition] stores', e && e.message); }
      var now = null, withThem = null;
      try { now = this.havenNightsWithOneMore ? this.havenNightsWithOneMore(0) : null; withThem = this.havenNightsWithOneMore ? this.havenNightsWithOneMore(comeIn) : null; } catch (e) { console.warn('[petition] nights', e && e.message); }
      var nights = function (k) { return k === 1 ? '1 night' : k + ' nights'; };
      var who = comeIn === n ? (n === 1 ? 'them' : 'all ' + n + ' of them') : 'those ' + comeIn;
      var beds = '';
      if (!p.mergeVillage && comeIn < n) beds = comeIn <= 0 ? 'Every bed in Haven is taken. ' : 'Haven has beds for ' + comeIn + ' of the ' + n + '. ';
      var text;
      if (pk <= 0) text = beds + 'Haven has no stores put by' + (comeIn > 0 ? ', and ' + who + ' would eat a full day\'s food each.' : '.');
      else if (comeIn <= 0) text = beds + (now == null ? 'The stores are not being drawn on.' : 'The stores hold ' + nights(now) + ' as things stand.');
      else if (now == null && withThem == null) text = beds + 'The stores are not being drawn on, even with ' + who + ' in.';
      else text = beds + 'The stores hold ' + (now == null ? 'steady' : nights(now)) + ' as things stand, ' + nights(withThem) + ' with ' + who + ' in, each eating a full day\'s food.';
      return { text: text, now: now, withThem: withThem, comeIn: comeIn, n: n };
    },

    // _vaPantryPerMouth: days of food per mouth — the room's real arithmetic.
    _vaPantryPerMouth() {
      var kcal = 0, mouths = 1;
      try {
        var v = this.state.village || {};
        kcal = this.pantryKcalLive ? this.pantryKcalLive(v) : (v.pantryKcal || 0);
        mouths = Math.max(1, (v.roster || []).length);
      } catch (e) {}
      return kcal / mouths / 2000;
    },

    // _vaMootSpeech: rotate the petition-moot speech pool. Keyed on the
    // village (the moot is one room, one rotation — not per speaker), so
    // consecutive moots never parrot each other.
    _vaMootSpeech(cause, side) {
      var key = (cause === 'cannibal' || cause === 'famine-flight') ? cause : 'other';
      var pool = ((MOOT_SPEECHES[key] || {})[side]) || MOOT_SPEECHES.other[side];
      try {
        var v = this.state.village || {};
        v.mootSpeechRot = v.mootSpeechRot || {};
        var rk = key + ':' + side;
        var i = v.mootSpeechRot[rk] || 0;
        v.mootSpeechRot[rk] = i + 1;
        return pool[i % pool.length];
      } catch (e) { return pool[0]; }
    },

    // _vaPetitionScore: one voter's heart, honestly computed. Temperament,
    // food pressure, the cause, fear, what the interview revealed, the
    // room's weather, and what the voter carries in (_vaPetitionLean).
    // Nobody is unbribable by hunger; nobody is safe.
    _vaPetitionScore(vid, pet, ppm, mood) {
      var s = 0;
      var temp = 'steady';
      try { temp = this.npcTemper(vid) || 'steady'; } catch (e) {}
      s += { warm: 12, gentle: 8, bold: 4, steady: 2, restless: 2, intense: 0, dry: 0, anxious: -4, cautious: -4, withdrawn: -6, prickly: -8, dark: 6 }[temp] || 0;
      if (ppm < 3) s -= 15; else if (ppm < 7) s -= 5; else if (ppm > 14) s += 5;
      if (pet.cause === 'cannibal') {
        s -= 25;
        if (temp === 'dark') s += 14; // the corrupt recognize their own
        var brave = 0;
        try { brave = (this.repOf(vid) || {}).brave || 0; } catch (e) {}
        s += brave > 25 ? 6 : (brave < 0 ? -8 : 0);
      } else if (pet.cause === 'famine-flight') s += 8;
      else if (pet.cause === 'peaceful') s += 4;
      // a whole village combining brings its hands, tools and roofs
      // (2026-11-18: six merge moots in four runs all failed on the dice)
      else if (pet.cause === 'collapse') s += 6;
      s += (pet.interviewBonus || 0);
      s += mood * 0.3;
      // was R() * 20 - 10, a coin per voter (dice census follow-up,
      // 2026-12-18: "very few things dice-driven"): the voter's own belly,
      // nerves and ties to where the petitioners come from
      s += this._vaPetitionLean(vid, pet);
      return s;
    },
    // _vaPetitionLean(vid, pet): what one voter carries into a petition
    // moot, from causes. An empty belly says no to another mouth (-6) and a
    // full one gives a little (+2); a frightened voter is wary of strangers
    // (fear 60+, -5); a voter who came from the petitioners' village knows
    // these people (+10). No random number.
    _vaPetitionLean(vid, pet) {
      var s = 0;
      try {
        var n = this.npcNeeds ? this.npcNeeds(vid) : {};
        var hunger = n.hunger || 0;
        if (hunger >= 70) s -= 6; else if (hunger <= 30) s += 2;
        if ((n.fear || 0) >= 60) s -= 5;
        var p = this.getPerson ? this.getPerson(vid) : null;
        if (p && p.homeVillage && pet && pet.originName && p.homeVillage === pet.originName) s += 10;
      } catch (e) { console.warn('[petition] lean', e); }
      return s;
    },

    // conductPetitionMoot: the village votes. Speeches first (the drama),
    // then the count — and the moot turns to you. Knowledge never gates:
    // a starving stranger doesn't check your codex.
    conductPetitionMoot(petitionId) {
      var pet = this.state.pendingPetition;
      if (!pet || pet.id !== petitionId) return null;
      if (pet.vote) return pet.vote;
      var room = this.havenRoom();
      var names = pet.petitioners.map(function (p) { return firstOf(p.name); }).join(', ');
      // A MERGE BRINGS ITS OWN ROOFS (2026-11-18, the lead's reading of
      // Steve's "they might combine with yours"): a whole village combining
      // carries its shelters, so a full Haven can still vote on it.
      if (room <= 0 && !pet.mergeVillage) {
        // GRAMMAR (journey-social 2026-10-11): "Wren hear it plain" was
        // wrong — the verb must agree with the petitioner count.
        var hearVerb = pet.petitioners.length === 1 ? 'hears' : 'hear';
        this.say(`There's no room — every bed's full, every bowl spoken for. What would the moot even vote on? ${names} ${hearVerb} it plain. It's not unkind. It's full.`);
        return { room: 0 };
      }
      this.say(`You call a moot on it. The fire gets built up. The petitioners sit just outside the light, trying not to look like they're listening.`);
      try { if (this.drama) this.drama('social', { type: 'moot', caller: 'You' }); } catch (e) {}
      var voters = [];
      try { voters = this.npcIds(); } catch (e) {}
      // who is at the fire: home and on their feet (mootAttends, the trial's
      // own rule; was an 88% coin per voter, dice census #8 follow-up)
      var self = this;
      var present = voters.filter(function (id) { try { return self.mootAttends ? self.mootAttends(id) : true; } catch (eA) { console.warn('[petition] attends', eA); return false; } });
      var mood = 0;
      try { mood = this.villageMood(); } catch (e) {}
      var ppm = this._vaPantryPerMouth();
      var votes = [], accept = 0;
      for (var i = 0; i < present.length; i++) {
        var vid = present[i];
        if (vid === this.villagerId) continue;
        var s = this._vaPetitionScore(vid, pet, ppm, mood);
        var vv = s > 0 ? 'accept' : 'reject';
        if (vv === 'accept') accept++;
        votes.push({ vid: vid, vote: vv, score: Math.round(s) });
      }
      // the speeches — within-village drama, played
      var forV = votes.filter(function (x) { return x.vote === 'accept'; }).sort(function (a, b) { return b.score - a.score; })[0];
      var agV = votes.filter(function (x) { return x.vote === 'reject'; }).sort(function (a, b) { return a.score - b.score; })[0];
      var tag = function (id) { try { return this.whoTag(id); } catch (e) { return 'Someone'; } }.bind(this);
      var cap = function (s) { try { return this.capFirst(s); } catch (e) { return s; } }.bind(this);
      if (forV) {
        var fLine = this._vaMootSpeech(pet.cause, 'for');
        this.say(`${cap(tag(forV.vid))} stands. ${fLine}`);
      }
      if (agV) {
        var aLine = this._vaMootSpeech(pet.cause, 'against');
        this.say(`${cap(tag(agV.vid))} stands. ${aLine}`);
      }
      var need = Math.floor((present.length + 1) / 2) + 1;
      // playerVoted: the count must name only cast votes (break-it social r13
      // 2026-10-11) — the exiled aren't at the fire, so their seat stays empty.
      pet.vote = { votes: votes, accept: accept, need: need, present: present.length, forId: forV && forV.vid, againstId: agV && agV.vid, playerVoted: false };
      var playerVoter = !(this.state.scholar || {}).exiled;
      if (playerVoter) {
        this.say(`The moot turns to you. Your vote matters here — and everyone will remember it.`);
        pet.awaitingPlayerVote = true;
        // they wait at the fire for your vote as for any answer (fireWaitOver)
        pet.mootDay = (this.state.scholar || {}).day || 0; pet.waitsAtFire = true;
        return { awaitingPlayerVote: true, acceptSoFar: accept, need: need };
      }
      return this._vaFinishPetition(pet, 0);
    },

    // answerPetition: 'accept'/'reject' — your vote in the moot, or turning
    // them away at the door before any moot is called.
    answerPetition(petitionId, how) {
      var pet = this.state.pendingPetition;
      if (!pet || pet.id !== petitionId) return null;
      if (how === 'reject' && !pet.vote && !pet.awaitingPlayerVote) {
        return this._vaTurnAway(pet, 'door');
      }
      // BUILD-GATED (plan Phase 4, 2026-11-14): see answerSuccession. Vouching
      // is a vote to take them in that also turns up to site.votes - 1 of the
      // voices against; the count is still taken aloud and can still fail.
      if (pet.awaitingPlayerVote && typeof how === 'string' && how.indexOf('build.') === 0) {
        var bo = null;
        try { bo = this.challengeAnswer ? this.challengeAnswer('petition', how.slice(6)) : null; } catch (e) { console.warn('[villageAgency] petition build answer', e); }
        if (!bo) return null;
        var turn = Math.max(0, ((bo.site || {}).votes || 1) - 1), turned = 0;
        var pv = (pet.vote && pet.vote.votes) || [];
        for (var ti = 0; ti < pv.length && turned < turn; ti++) {
          if (pv[ti] && pv[ti].vote !== 'accept') { pv[ti].vote = 'accept'; turned++; }
        }
        if (pet.vote) { pet.vote.accept = (pet.vote.accept || 0) + turned; pet.vote.playerVoted = true; }
        pet.awaitingPlayerVote = false;
        this.say(`You stand and put your own name under theirs: whatever they do in Haven, they do on your word.${turned ? ' ' + turned + ' of the voices against sit back down.' : ' Nobody against them moves.'}`);
        return this._vaFinishPetition(pet, 1);
      }
      if (pet.awaitingPlayerVote && (how === 'accept' || how === 'reject')) {
        pet.awaitingPlayerVote = false;
        if (pet.vote) pet.vote.playerVoted = true; // the seat counts: they voted (break-it social r13)
        // THE ROOM REMEMBERS: your vote lands socially, like every moot.
        try {
          var me = this.villagerId;
          if (how === 'accept') {
            var ag = pet.vote && pet.vote.againstId;
            if (ag && !this.isPlayer(ag)) this.recordGrievance(ag, me, 'voted_for_petitioners', 14);
          } else {
            var fo = pet.vote && pet.vote.forId;
            if (fo && !this.isPlayer(fo)) this.recordGrievance(fo, me, 'turned_away_petitioners', 12);
          }
        } catch (e) {}
        return this._vaFinishPetition(pet, how === 'accept' ? 1 : 0);
      }
      return null;
    },

    // _vaFinishPetition: the count, said aloud. Then the consequence.
    _vaFinishPetition(pet, playerAccept) {
      var v = pet.vote || { accept: 0, present: 0 };
      // HONEST COUNT (break-it social r13 2026-10-11): the old total counted
      // the player even when they never voted (the exiled aren't at the fire)
      // — the announced "Y against" included a vote that doesn't exist, and
      // the threshold was computed against a phantom voter. Count only cast
      // votes: the player's seat counts when they actually voted.
      var playerVoted = !!(v.playerVoted || playerAccept);
      var acceptVotes = v.accept + (playerAccept ? 1 : 0);
      var total = v.present + (playerVoted ? 1 : 0);
      var need = Math.floor(total / 2) + 1;
      var accepted = acceptVotes >= need;
      var counter = 'Someone';
      try {
        var pool = (v.votes || []).map(function (x) { return x.vid; });
        counter = this.whoTag(pool[0] || this.npcIds()[0]);
      } catch (e) {}
      this.say(`The fire is built high. Nobody speaks while the count is taken.`);
      this.say(`${this.capFirst(counter)} counts on their fingers, twice. Then, to the fire: "${acceptVotes} for taking them in. ${total - acceptVotes} against."`);
      try { if (this.drama) this.drama('social', { type: 'vote', guilty: acceptVotes, total: total }); } catch (e) {}
      // TRUST r6 (moot afterlife): the moot leaves a social trace. Every
      // voter remembers how they voted and how it went — the justice moot
      // has had moot_vote memories forever; the petition moot had none, so
      // the village talked about nothing the day after. Telltale-theater:
      // the read site is convoWhatsAlive via MEM_LABELS['petition_moot']
      // (convo-scene.js). No trust moves here — the vote is the village's
      // decision, not a deed of the player's (trust != rep, canon).
      try {
        var _outcome6 = accepted ? 'the moot took them in' : 'the moot turned them away';
        var _votes6 = (v.votes || []);
        for (var _mi6 = 0; _mi6 < _votes6.length; _mi6++) {
          var _mv6 = _votes6[_mi6];
          if (!_mv6 || !_mv6.vid) continue;
          var _how6 = _mv6.vote === 'accept' ? 'voted to take them in' : 'voted to turn them away';
          this.remember(_mv6.vid, 'petition_moot', _how6 + ' — ' + _outcome6);
        }
      } catch (e) {}
      // the loudest loser speaks — the drama doesn't end at the count
      try {
        var loserVotes = (v.votes || []).filter(function (x) { return (x.vote === 'accept') !== accepted; })
          .sort(function (a, b) { return Math.abs(b.score) - Math.abs(a.score); })[0];
        if (loserVotes) {
          var lt = this.whoTag(loserVotes.vid);
          this.say(accepted
            ? `${this.capFirst(lt)} looks at the fire a long moment. "Fine. But when the food runs short, remember whose idea this was."`
            : `${this.capFirst(lt)} exhales. "Good. I hope the road's kinder to them than we were."`);
        }
      } catch (e) {}
      if (accepted) return this._vaAdmitPetitioners(pet);
      return this._vaTurnAway(pet, 'moot');
    },

    // _vaAdmitPetitioners: they join. Real villagers — hydrated persons,
    // roster seats, wary trust, their corruption crossing with them.
    // The cap is the ceiling: only havenRoom() are admitted, said aloud.
    _vaAdmitPetitioners(pet) {
      var room = this.havenRoom();
      // a merging village brings its own roofs: everyone can come, and each
      // admitted person adds their bed to Haven (mshipState().mergedRoofs)
      if (pet.mergeVillage) room = pet.petitioners.length;
      var admitted = pet.petitioners.slice(0, Math.max(0, room));
      var left = pet.petitioners.slice(admitted.length);
      var v = this.state.village || {};
      var newIds = [];
      for (var i = 0; i < admitted.length; i++) {
        var p = admitted[i];
        var id = 'ptn_' + pet.id + '_' + i;
        var seed = {
          id: id, name: p.name, age: p.age || 30,
          formerOccupation: p.occupation || 'survivor',
          personality: { temperament: p.temperament || 'steady' },
          line: 'Came to Haven\'s fire from ' + (pet.originName || 'another fire') + '.',
        };
        var hydrated = null;
        try { hydrated = this.hydrateSeed(seed); } catch (e) {}
        if (!hydrated || !hydrated.id) continue;
        try {
          if (!this.data.villagers.some(function (x) { return x.id === hydrated.id; })) this.data.villagers.push(hydrated);
        } catch (e) {}
        v.rosterChars = v.rosterChars || {};
        v.rosterChars[hydrated.id] = hydrated;
        v.roster = v.roster || [];
        if (v.roster.indexOf(hydrated.id) < 0) v.roster.push(hydrated.id);
        v.trust = v.trust || {};
        v.trust[hydrated.id] = 5; // wary newcomer — trust is earned
        try {
          var goalIds = (this.data.characterGen.goals || []).map(function (g) { return g.id; }).filter(function (x) { return x !== 'lead'; });
          v.bgGoals = v.bgGoals || {};
          if (goalIds.length) v.bgGoals[hydrated.id] = goalIds[Math.floor(R() * goalIds.length)];
        } catch (e) {}
        try {
          v.bgIntel = v.bgIntel || {};
          v.bgIntel[hydrated.id] = { primary: 'steady', secondary: 'practical' };
        } catch (e) {}
        if (pet.cause === 'cannibal' && p.corruption) {
          try { if (this.addNpcCorruption) this.addNpcCorruption(hydrated.id, p.corruption, 'cannibal past'); } catch (e) {}
        }
        newIds.push(hydrated.id);
      }
      // the sponsor remembers standing for them (once — not per head)
      try {
        if (pet.vote && pet.vote.forId && !this.isPlayer(pet.vote.forId)) this.bumpTrust(pet.vote.forId, 2);
      } catch (e) {}
      var adNames = admitted.map(function (p) { return p.name; }).join(', ');
      var allNames = pet.petitioners.map(function (p) { return p.name; }).join(', ');
      // A VILLAGE COMBINES WITH HAVEN (Steve 2026-11-18): a collapse
      // petition is the whole village. The admitted leave it; once none are
      // left there, it is gone into Haven. The rest stay home.
      if (pet.mergeVillage) {
        try {
          var mo = (this.state.otherVillages || []).find(function (x) { return x.id === pet.originVillage; });
          if (mo && admitted.length) {
            mo.population = Math.max(0, (mo.population | 0) - admitted.length);
            mo.lostToHaven = (mo.lostToHaven | 0) + admitted.length;
            if ((mo.population | 0) <= 0) { mo.extinct = true; mo.emptiedDay = (this.state.scholar || {}).day || 0; mo.mergedInto = 'haven'; }
            var mm = this.mshipState ? this.mshipState() : null;
            if (mm) { mm.migrants = (mm.migrants || 0) + admitted.length; mm.merged = (mm.merged || 0) + 1; mm.mergedRoofs = (mm.mergedRoofs || 0) + admitted.length; }
          }
        } catch (e) { console.warn('[villageAgency] merge', e); }
      }
      if (admitted.length) {
        this.say(`The fire makes room. ${adNames} — said aloud, so the village learns the names. They're Haven's now, for better or worse.`);
        if (pet.mergeVillage) this.say(`They come with what they could carry: hides, poles, the bones of their shelters. Haven has ${admitted.length} more ${admitted.length === 1 ? 'bed' : 'beds'} by dark.`);
        if (pet.mergeVillage && !left.length) this.say(`${pet.originName || 'Their fire'} is not a village anymore. It is part of Haven.`);
        if (pet.cause === 'cannibal' && newIds.length) {
          this.say(`Nobody says it, but everyone thinks it: there are eaters at the fire now. The village will watch them. So will you.`);
        }
        if (left.length && !pet.mergeVillage && this.migrantLands) {
          // no bed for them: they land in a real village, never into nothing
          for (var li = 0; li < left.length; li++) this.migrantLands({ name: left[li].name, age: left[li].age, temperament: left[li].fromTemper || left[li].temperament, from: pet.originVillage }, 'left', pet.originVillage);
        }
        if (left.length) {
          var leftNames = left.map(function (p) { return firstOf(p.name); }).join(', ');
          this.say(`${leftNames} — there's no room. Every bed's full. They nod like they expected it, and walk on into the dark.`);
        }
      } else {
        // NAMELESS-ADMISSION FIX (sim-namelessadm-b 2026-11-13, finding
        // #2309): the moot can vote yes at room > 0 and the beds fill
        // before the vote lands — a visitor invite or an arrival takes the
        // last bed, and the petition never expires once the moot is held
        // (villageAgencyDaily only walks a petition with no vote). Admitting
        // nobody must not claim the fire made room for blank names. Say the
        // turn-away plainly, naming them; the left line would only repeat
        // it, so it stays silent here.
        this.say(`The moot said yes — but the beds filled while the count was taken. ${allNames} — there's no room after all. They nod like they expected it, and walk on into the dark.`);
      }
      // Consequences follow what actually happened, not the vote: nobody
      // admitted means nobody harbored — the world reacts to a turn-away.
      this._vaPetitionConsequences(pet, newIds.length > 0);
      this.state.pendingPetition = null;
      // the queue moves: one thing at a time at the fire
      try {
        var q = this.state.petitionQueue || [];
        if (q.length) this.openPetition(q.shift());
      } catch (e) {}
      try { if (this.journalNote) this.journalNote('village', 'petition', newIds.length ? `Admitted ${newIds.length}: ${adNames} (${pet.cause}).` : `Moot said yes but no room: ${allNames} turned away (${pet.cause}).`); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'petition-accepted:' + pet.id + ':' + pet.cause + ':' + newIds.length); } catch (e) {}
      try { if (newIds.length && this.recordMoment) this.recordMoment(`Haven took in ${newIds.length} from ${pet.originName || 'another fire'}.`); } catch (e) {}
      return { accepted: true, admitted: newIds };
    },

    // _vaTurnAway: they walk. Said aloud — never silent. The origin village
    // hears, and judges.
    _vaWaitedForVote(pet) {
      var quiet = !pet.waitsAtFire, here = false;
      try { here = !!(this.playerAtHaven && this.playerAtHaven()); } catch (e) { console.warn('[villageAgency] vote wait presence', e); }
      var speaker = firstOf((pet.petitioners[0] || {}).name);
      var realSay = this.say, realCons = this._vaPetitionConsequences, realDeed = this.applicantDeed;
      this.say = function () {};
      if (quiet) { this._vaPetitionConsequences = function () {}; this.applicantDeed = null; }
      try { this._vaTurnAway(pet, 'waited'); } finally { this.say = realSay; this._vaPetitionConsequences = realCons; this.applicantDeed = realDeed; }
      if (!quiet && here) this.say(`They waited ${this.fireWaitWords(this.fireWaitDays())} for your vote. Nobody gave it. ${speaker} nods — not angry, just done — and they walk.`);
    },

    _vaTurnAway(pet, why) {
      var speaker = firstOf((pet.petitioners[0] || {}).name);
      if (why === 'waited') {
        this.say(`They waited three days at the edge of your fire. Nobody called the moot. ${speaker} nods — not angry, just done — and they walk.`);
      } else if (why === 'door') {
        this.say(`You turn them away at the edge of the firelight. ${speaker} holds your eyes a moment, then nods. "Thanks for the fire, anyway." They walk.`);
      } else {
        this.say(`The moot votes no. ${speaker} nods like they expected it. "Thanks for the fire, anyway." They walk.`);
      }
      // they rejoin the remnant fire if it exists, else walk on
      try {
        var ovs = this.state.otherVillages || [];
        var remnant = null;
        for (var i = 0; i < ovs.length; i++) {
          if (ovs[i].isSplinter && ovs[i].parentVillage === pet.originVillage) { remnant = ovs[i]; break; }
        }
        if (pet.mergeVillage) {
          // a collapse petition turned away goes home to what is left of it
        } else if (remnant) {
          remnant.population += pet.petitioners.length;
          this.say(`Word later: they walked to ${remnant.name}. Another fire in the world, whether you wanted it or not.`);
        } else if (this.migrantLands) {
          // PEOPLE ARE FINITE (2026-11-17): with no remnant fire they land in
          // a real village, never into nothing.
          for (var pi = 0; pi < pet.petitioners.length; pi++) this.migrantLands({ name: pet.petitioners[pi].name, age: pet.petitioners[pi].age, temperament: pet.petitioners[pi].fromTemper || pet.petitioners[pi].temperament, from: pet.originVillage }, 'left', pet.originVillage);
        }
      } catch (e) {}
      this._vaPetitionConsequences(pet, false);
      // Hungry people of theirs turned away at Haven's door: their home is told.
      if (pet.cause === 'famine-flight' && pet.originVillage) { try { if (this.applicantDeed) this.applicantDeed(pet.originVillage, 'turnedAway'); } catch (e) { console.warn('[villageAgency] petition deed', e); } }
      this.state.pendingPetition = null;
      try {
        var q = this.state.petitionQueue || [];
        if (q.length) this.openPetition(q.shift());
      } catch (e) {}
      try { if (this.journalNote) this.journalNote('village', 'petition', `Turned away ${pet.petitioners.length} petitioners from ${pet.originName || 'another fire'} (${pet.cause}).`); } catch (e) {}
      return { accepted: false };
    },

    // _vaPetitionConsequences: accepting has real consequences. Mouths to
    // feed are automatic (they're roster now). Reputation follows them:
    // other villages react to what you harbored — opinion moves on every
    // known fire, and the village talks.
    _vaPetitionConsequences(pet, accepted) {
      var delta = 0, note = '';
      if (accepted) {
        if (pet.cause === 'cannibal') { delta = -12; note = 'harboring eaters'; }
        else if (pet.cause === 'famine-flight') { delta = 3; note = 'feeding the hungry'; }
        else if (pet.cause === 'peaceful') { delta = 2; note = 'sheltering the peacemakers'; }
      } else {
        if (pet.cause === 'cannibal') { delta = 2; note = 'clean hands'; }
        else if (pet.cause === 'famine-flight') { delta = -4; note = 'turned away the hungry'; }
      }
      if (delta) {
        var ovs = [];
        try { ovs = this.state.otherVillages || []; } catch (e) {}
        for (var i = 0; i < ovs.length; i++) {
          var vv = ovs[i];
          if (!vv || vv.id === pet.originVillage) continue;
          // KNOWER LEDGER (2026-10-29): "every village that knows you"
          // means villages whose own lore holds Haven — not villages the
          // player happens to know.
          var known = false;
          try { known = this.villageKnowsVillage(vv.id, 'haven'); } catch (e) {}
          if (!known) continue;
          try { if (this._nudgeOpinion) this._nudgeOpinion(vv.id, delta); } catch (e) {}
        }
        this.say(delta < 0
          ? `Word will travel: Haven is ${note}. Other fires will remember. (Opinion ${delta} with every village that knows you.)`
          : `Word will travel: Haven is ${note}. (Opinion +${delta} with every village that knows you.)`);
      }
      // the origin fire judges separately — you sheltered their schism
      try {
        if (pet.originVillage && this._nudgeOpinion) {
          if (accepted && pet.cause === 'succession-loser') this._nudgeOpinion(pet.originVillage, -6);
          else if (accepted && pet.cause === 'cannibal') this._nudgeOpinion(pet.originVillage, -5);
          else if (!accepted && pet.cause === 'cannibal') this._nudgeOpinion(pet.originVillage, 2);
        }
      } catch (e) {}
      // the village talks: harboring cannibals moves how they see you
      try {
        if (accepted && pet.cause === 'cannibal' && this.seedGossip) {
          var hearers = (this.npcIds ? this.npcIds() : []).slice(0, 4);
          this.seedGossip('harbor_cannibals', { who: this.villagerId, honest: -10, trustworthy: -8 }, hearers);
        }
        // TRUST r6 (moot afterlife): the village talks about the moot, not
        // just the cannibals — but ONLY when a moot actually happened
        // (pet.vote exists). A petition that walked unanswered ('waited') or
        // was turned away at the door was never the village's decision, and
        // gossip about it would be fiction. Rep dims only — gossip moves
        // REP, never trust (canon).
        if (pet.vote && this.seedGossip) {
          var hearers6 = (this.npcIds ? this.npcIds() : []).slice(0, 3);
          var me6 = this.villagerId;
          if (accepted && pet.cause === 'famine-flight') this.seedGossip('took_in_hungry', { who: me6, generous: 6 }, hearers6);
          else if (accepted && pet.cause === 'peaceful') this.seedGossip('sheltered_peacemakers', { who: me6, generous: 4 }, hearers6);
          else if (accepted && pet.cause === 'succession-loser') this.seedGossip('took_in_losers', { who: me6, generous: 3 }, hearers6);
          else if (!accepted && pet.cause === 'famine-flight') this.seedGossip('turned_away_hungry', { who: me6, generous: -6 }, hearers6);
          else if (!accepted && pet.cause === 'peaceful') this.seedGossip('turned_away_peacemakers', { who: me6, generous: -4 }, hearers6);
          else if (!accepted && pet.cause === 'succession-loser') this.seedGossip('turned_away_losers', { who: me6, generous: -3 }, hearers6);
          else if (!accepted && pet.cause === 'cannibal') this.seedGossip('refused_eaters', { who: me6, brave: 4 }, hearers6);
        }
      } catch (e) {}
    },

    // havenRoom: beds left. Never negative, never silent.
    // The cap is housingCap() (membership.js): the higher of shelter-built
    // housing and the haven tier ladder (havenGrowth.js havenPopCap) — the
    // same number the Haven UI shows. (A duplicate havenPopCap used to live
    // here, shadowing havenGrowth's and ignoring shelters.)
    havenRoom() {
      var cap = 12;
      if (typeof this.housingCap === 'function') cap = this.housingCap();
      else if (typeof this.havenPopCap === 'function') cap = this.havenPopCap();
      var pop = 0;
      try { pop = (this.state.village.roster || []).length; } catch (e) {}
      return Math.max(0, cap - pop);
    },

    // aidVillage: send real food to a starving or crisis-hit village.
    // Played, costly, remembered. Aid can end a famine outright.
    aidVillage(villageId, kcal) {
      var v = null;
      try { v = this._otherVillage(villageId); } catch (e) {}
      if (!v) { this.say(`No such village.`); return null; }
      kcal = Math.max(0, Math.round(kcal || 0));
      if (!kcal) return null;
      var removed = 0;
      try { removed = this._removePantryKcal ? (this._removePantryKcal(kcal) || 0) : 0; } catch (e) {}
      if (!removed) { this.say(`The pantry can't spare it — the jars echo. Aid is real food or it isn't aid.`); return false; }
      v.pantryKcal = (v.pantryKcal || 0) + removed;
      var inner = this._vaInner(v);
      inner.tension = Math.max(0, inner.tension - 15);
      var famineEnded = false;
      if (v.famine && (v.pantryKcal || 0) > 6000) { v.famine = null; famineEnded = true; }
      try { if (this._nudgeOpinion) this._nudgeOpinion(villageId, 10); } catch (e) {}
      var link = null;
      try { link = this.linkWith(villageId); } catch (e) {}
      if (link) link.trust = Math.min(100, (link.trust || 0) + 5);
      var nm = v.name || 'them';
      this.say(`A runner leaves Haven with ${removed.toLocaleString()} kcal for ${nm}. ${famineEnded ? 'Their jars fill. The famine breaks — they will not forget who fed them.' : 'Every kcal of it real.'} (Opinion +10${link ? ', trust +5' : ''}.)`);
      try { if (this.journalNote) this.journalNote('village', 'aid', `Sent ${removed} kcal to ${nm}${famineEnded ? ' — famine broken' : ''}.`); } catch (e) {}
      try { if (this.fedVillage) this.fedVillage(villageId, removed); } catch (e) { console.warn('[ledger] fed', e); }
      try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'aid:' + villageId + ':' + removed); } catch (e) {}
      return true;
    },

    // _vaFamineAct: a starving village acts — beg or raid. Throttled,
    // channeled through known villages only. Never silent, never both.
    _vaFamineAct(v) {
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      if (this.state.pendingBeg || this.state.pendingRaidDefense) return;
      var inner = this._vaInner(v);
      if (day < (inner.begCooldownUntil || 0)) return;
      var linked = null;
      try { linked = this.linkWith(v.id); } catch (e) {}
      // THE VILLAGE CHOOSES (minds.js 2026-11-14): beg, raid or endure,
      // scored by who this village is (bold, proud, giving) and what it
      // thinks of Haven — the decision core's idea at village grain. The
      // old dice remain only as the fallback when minds.js is absent.
      var choice;
      if (typeof this.vaFamineChoice === 'function') choice = this.vaFamineChoice(v, !!linked);
      else {
        var p = linked ? 0.25 : 0.08;
        if (R() > p) choice = 'endure';
        else {
          var raidP = (v.opinion || 0) < -10 ? 0.6 : 0.25;
          if (v.isSplinter && v.splinterCause === 'hardline') raidP = 0.8;
          choice = R() < raidP ? 'raid' : 'beg';
        }
      }
      if (choice === 'endure') return;
      inner.begCooldownUntil = day + 14;
      if (choice === 'raid') {
        // RAIDS HAVE A KNOWN SOURCE (Steve 2026-12-17): a hungry village
        // that chooses spears does not appear at the treeline tonight; its
        // resolve grows (raidSources.js), and Haven hears it building.
        this._vaRaidResolve(v, 'famineChoice');
      }
      else this._vaStageBeg(v);
    },

    // _vaGuardRaidStage(v): the one famine-channel raid-stage gate
    // (raiddensity r16 2026-10-15). Returns 'raid' when the raid may stage,
    // 'beg' when the doubled watch converts it into a beg, 'none' when the
    // beg's own cooldown blocks that too — and the watch does the talking.
    // The 14-day per-village beg throttle is the NORMAL beg cooldown: the
    // famine beat never stages both, never goes ungated, never goes silent.
    // A double watch Haven keeps (raidSources.js raidCheck 'watch') is the
    // same watch: the spears that come and see it ask instead.
    _vaGuardRaidStage(v) {
      try {
        var _watch = ((this.state.village || {}).raidWatchUntil || 0) >= ((this.state.scholar || {}).day || 0);
        if (!_watch && (!this._raidCooldownYoung || !this._raidCooldownYoung())) return 'raid';
      } catch (e) { return 'raid'; }
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var inner = null;
      try { inner = this._vaInner(v); } catch (e) {}
      if (inner && day < (inner.begCooldownUntil || 0)) {
        this.say(`🌙 Torches on the doubled watch all night — and ${v.name} knows what's waiting at the treeline. They know asking again this soon buys nothing either. The night stays quiet, and the watch explains why.`);
        try { if (this.journalNote) this.journalNote('village', 'raid', `Famine raid from ${v.name} died on the doubled watch — beg cooldown still owed, no beat staged.`); } catch (e) {}
        return 'none';
      }
      this.say(`🌙 Torches on the doubled watch all night — ${v.name} heard what's waiting at the treeline. Come morning a thinner speaker walks in alone instead of the spears. "We saw your torches," they say. "We're asking. Not taking."`);
      this._vaStageBeg(v);
      return 'beg';
    },

    // _vaStageBeg: their speaker at your fire, thin. Played.
    _vaStageBeg(v) {
      var faces = this.ensureFaces(v);
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      this.state.pendingBeg = { villageId: v.id, speaker: faces.speaker.name, amount: 1500, day: day };
      this.say(`🥣 ${faces.speaker.name} of ${v.name} walks into your firelight alone, thinner than you remember. "Our jars are empty," they say. No preamble. "I'm asking for food."`);
      try { if (this.journalNote) this.journalNote('village', 'beg', `${faces.speaker.name} of ${v.name} begs food at Haven's fire.`); } catch (e) {}
    },

    // answerBeg: give (real food, real gratitude) or refuse (real cold).
    answerBeg(how) {
      var pb = this.state.pendingBeg;
      if (!pb) return null;
      this.state.pendingBeg = null;
      var v = null;
      try { v = this._otherVillage(pb.villageId); } catch (e) {}
      var nm = (v && v.name) || 'their fire';
      // BUILD-GATED (plan Phase 4, 2026-11-14): see answerSuccession.
      if (typeof how === 'string' && how.indexOf('build.') === 0) {
        var bo = null;
        try { bo = this.challengeAnswer ? this.challengeAnswer('beg', how.slice(6)) : null; } catch (e) { console.warn('[villageAgency] beg build answer', e); }
        if (!bo) { this.state.pendingBeg = pb; return null; }
        var bs = bo.site || {};
        if (v) {
          v.pantryKcal = (v.pantryKcal || 0) + (bs.feed || 0);
          var binner = this._vaInner(v);
          binner.tension = Math.max(0, binner.tension + (bs.tension || 0));
          if (v.famine && (v.pantryKcal || 0) > 6000) v.famine = null;
        }
        try { if (this._nudgeOpinion) this._nudgeOpinion(pb.villageId, bs.opinion || 0); } catch (e) { console.warn('[villageAgency] beg opinion', e); }
        var blink = null;
        try { blink = this.linkWith(pb.villageId); } catch (e) { console.warn('[villageAgency] beg link', e); }
        if (blink) blink.trust = Math.min(100, (blink.trust || 0) + (bs.trust || 0));
        this.say(`You don't open the pantry. You take ${pb.speaker} out past the fence and walk your own patches with them until dark: what to pull, what to leave, what will be there again in a week. They go home carrying less than they asked for and knowing how to find the rest. (Opinion +${bs.opinion || 0}${blink ? ', trust +' + (bs.trust || 0) : ''}; Haven's pantry untouched.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'beg-taught:' + pb.villageId); } catch (e) { console.warn('[villageAgency] beg ledger', e); }
        return 'taught';
      }
      if (how === 'give') {
        var removed = 0;
        try { removed = this._removePantryKcal ? (this._removePantryKcal(pb.amount) || 0) : 0; } catch (e) {}
        if (!removed) {
          this.say(`You'd give — but the pantry can't spare it. ${pb.speaker} sees it in your face before you say it. That's almost worse.`);
          try { if (this._nudgeOpinion) this._nudgeOpinion(pb.villageId, -3); } catch (e) {}
          return false;
        }
        if (v) {
          v.pantryKcal = (v.pantryKcal || 0) + removed;
          var inner = this._vaInner(v);
          inner.tension = Math.max(0, inner.tension - 12);
          if (v.famine && (v.pantryKcal || 0) > 6000) v.famine = null;
          try { if (this.fedVillage) this.fedVillage(pb.villageId, removed); } catch (e) { console.warn('[ledger] fed', e); }
        }
        try { if (this._nudgeOpinion) this._nudgeOpinion(pb.villageId, 10); } catch (e) {}
        var link = null;
        try { link = this.linkWith(pb.villageId); } catch (e) {}
        if (link) link.trust = Math.min(100, (link.trust || 0) + 5);
        this.say(`You load ${removed.toLocaleString()} kcal onto ${pb.speaker}'s back. They don't say thank you — not in words. They just stand there a moment, holding it like it's heavier than food. (Opinion +10${link ? ', trust +5' : ''}.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'beg-gave:' + pb.villageId + ':' + removed); } catch (e) {}
        return true;
      }
      this.say(`You refuse. ${pb.speaker} nods — once — and walks back into the dark with nothing. The fire feels colder after.`);
      try { if (this._nudgeOpinion) this._nudgeOpinion(pb.villageId, -8); } catch (e) {}
      try { if (this.applicantDeed) this.applicantDeed(pb.villageId, 'begRefused'); } catch (e) { console.warn('[villageAgency] beg deed', e); }
      // hunger doesn't take no for an answer: 30% they come back with spears.
      // raiddensity r16 2026-10-15: the comeback rides the guarded gate too —
      // inside the doubled-watch window the spears don't come (the beg's own
      // cooldown is still owed here, so the watch fiction stands alone).
      // RAIDS HAVE A KNOWN SOURCE (Steve 2026-12-17: no dice): a refusal
      // feeds their resolve (raidSources.js); whether spears follow is who
      // they are, said aloud before they come.
      if (v) this._vaRaidResolve(v, 'begRefused');
      try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'beg-refused:' + pb.villageId); } catch (e) {}
      return false;
    },

    // _vaRaidResolve(v, why): a famine choice or a refused beg adds to that
    // village's resolve to raid (migration.json raids.famineChoice /
    // begRefused), weighed by who they are (raidSources.js reads it).
    _vaRaidResolve(v, why) {
      try {
        var A = ((this.data.migration || {}).raids) || {};
        var RS = this.raidState ? this.raidState() : null;
        if (!RS || !v) return;
        var s = RS.villages[v.id] = RS.villages[v.id] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
        var ch = this.vaCharacter ? this.vaCharacter(v) : { bold: 0.5, giving: 0.5 };
        s.intent = +((s.intent || 0) + (A[why] || 0.2) * (ch.bold + 0.25)).toFixed(4);
      } catch (e) { console.warn('[villageAgency] raid resolve', e && e.message); }
    },

    // _vaStageRaidDefense: their champion at your treeline. Played standoff.
    // The raiders are that village's own people who would come
    // (raidSources.js villageRaidParty: its leader, champion and bold).
    _vaStageRaidDefense(v) {
      try { if (this._raidCooldownSet) this._raidCooldownSet(); } catch (e) {}
      var faces = this.ensureFaces(v);
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var party = [];
      try { party = this.villageRaidParty ? this.villageRaidParty(v, { haven: true }) : []; } catch (e) { console.warn('[villageAgency] raid party', e && e.message); }
      var champ = faces.champion.name;
      var raiders = party.filter(function (p) { return firstOf(p.name) !== firstOf(champ); }).map(function (p) { return firstOf(p.name); });
      var demand = Math.round(Math.max(2000, (v.population | 0) * 2000 * ((((this.data.migration || {}).raids) || {}).demandDays || 1)));
      this.state.pendingRaidDefense = { villageId: v.id, champion: champ, raiders: raiders, party: party.map(function (p) { return { id: p.id, name: p.name, temperament: p.temperament }; }), demand: demand, day: day };
      this.say(`🌙 Night. Shouts from the treeline — ${faces.champion.name} of ${v.name} with ${raiders.length} others, and they're not here to talk. "Your pantry or your blood. Choose." (They want ~${demand.toLocaleString()} kcal.)`);
      try { if (this.journalNote) this.journalNote('village', 'raid', `${faces.champion.name} of ${v.name} raids Haven's treeline — demands ~${demand} kcal.`); } catch (e) { console.warn('[villageAgency] journalNote', e); }
    },

    // answerRaidDefense: give (they leave, they'll be back), hold (the
    // standoff — they count your spears, you count theirs), fight (blood,
    // mirrored from the conquest raid's own costs).
    answerRaidDefense(how) {
      var pr = this.state.pendingRaidDefense;
      if (!pr) return null;
      this.state.pendingRaidDefense = null;
      var v = null;
      try { v = this._otherVillage(pr.villageId); } catch (e) {}
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var nm = (v && v.name) || 'nowhere';
      var op = function (d) { try { if (this._nudgeOpinion) this._nudgeOpinion(pr.villageId, d); } catch (e) {} }.bind(this);
      // BUILD-GATED (plan Phase 4, 2026-11-14): see answerSuccession.
      if (typeof how === 'string' && how.indexOf('build.') === 0) {
        var bo = null;
        try { bo = this.challengeAnswer ? this.challengeAnswer('raid', how.slice(6)) : null; } catch (e) { console.warn('[villageAgency] raid build answer', e); }
        if (!bo) { this.state.pendingRaidDefense = pr; return null; }
        var bs = bo.site || {};
        if (bs.outcome === 'haggled') {
          var hpay = 0;
          try { hpay = this._removePantryKcal ? (this._removePantryKcal(Math.round((pr.demand || 2000) * (bs.pay || 0.4))) || 0) : 0; } catch (e) { console.warn('[villageAgency] raid haggle pay', e); }
          if (v) v.pantryKcal = (v.pantryKcal || 0) + hpay;
          op(bs.opinion || 0);
          this.say(`You walk out with empty hands and a number. ${pr.champion} laughs at it. Then stops laughing. Spears are a bad way to carry food and you both know it. ${hpay.toLocaleString()} kcal changes hands, well under what they came for, and they leave thinking it was their idea. (Opinion ${bs.opinion || 0}.)`);
          try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'raid-haggled:' + pr.villageId + ':' + hpay); } catch (e) { console.warn('[villageAgency] raid ledger', e); }
          return 'haggled';
        }
        op(bs.opinion || 0);
        this.say(`You walk out to the treeline alone. No line behind you, no torches. "${pr.champion}," you say, and wait. They count one. They look at how you are standing, and they count again. "...Not tonight." Nobody bled, and nobody in Haven had to hold a spear. (Opinion ${bs.opinion || 0}.)`);
        try { if (this.recordMoment) this.recordMoment(`Stood alone at the treeline against ${nm}. They left.`); } catch (e) { console.warn('[villageAgency] raid moment', e); }
        return 'stared';
      }
      if (how === 'give') {
        var removed = 0;
        try { removed = this._removePantryKcal ? (this._removePantryKcal(pr.demand) || 0) : 0; } catch (e) {}
        if (v) v.pantryKcal = (v.pantryKcal || 0) + removed;
        op(-5);
        this.say(`You pay. ${removed.toLocaleString()} kcal changes hands in the dark, and ${pr.champion}'s people melt back into the trees with it. They'll be back — hunger doesn't learn manners. (Opinion -5.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'raid-gave:' + pr.villageId + ':' + removed); } catch (e) {}
        return 'gave';
      }
      if (how === 'hold') {
        // THE LINE THEY COUNT (sense review 2026-12-17: hold won free, the
        // whole roster counted, sick and away included): Haven's able
        // people at home, its wall and a double watch (raidSources.js
        // havenAsSeen) against the people who came.
        var fighters = 0;
        try { fighters = this.havenAsSeen ? this.havenAsSeen().strength : (this.state.village.roster || []).length; } catch (e) { console.warn('[villageAgency] hold count', e && e.message); }
        var theirs = pr.raiders.length + 1;
        this.say(`You walk out to the treeline with everyone who can hold a spear. "${pr.champion}," you call. "Count them." They count. You count them back.`);
        if (fighters >= theirs) {
          op(-3);
          this.say(`${pr.champion} looks at your line a long moment. "...Not tonight." They melt back into the trees. Nobody bled. Everybody understands what almost happened. (Opinion -3.)`);
          try { if (this.recordMoment) this.recordMoment(`Haven held the treeline against ${nm} — no blood.`); } catch (e) {}
          return 'held';
        }
        var taken = 0;
        try { taken = this._removePantryKcal ? (this._removePantryKcal(1500) || 0) : 0; } catch (e) {}
        if (v) v.pantryKcal = (v.pantryKcal || 0) + taken;
        op(-10);
        this.say(`They come anyway — you're outnumbered and they know it. The scuffle is short and ugly. They take ${taken.toLocaleString()} kcal for your defiance, on top of everything. (Opinion -10.)`);
        // TAKEN BY FORCE (Steve 2026-11-17): they take people too.
        try { if (this.carryOff) this.carryOff(pr.villageId, ((this.data.migration || {}).overrunTakes) | 0); } catch (e) { console.warn('[villageAgency] overrun carry-off', e && e.message); }
        try { if (this.journalNote) this.journalNote('village', 'raid', `Held the treeline vs ${nm}, outnumbered — lost ${taken} kcal.`); } catch (e) {}
        // A HUMAN RAID CAN BREAK HAVEN TOO (Steve 2026-12-16: "if there's a
        // monster or human raid ... scatter"): outnumbered by
        // migration.json scatter.humanBreakRatio to one, the line breaks and
        // Haven scatters (scatter.js), as a monster rout does.
        try {
          var left = 0, ratio = (((this.data.migration || {}).scatter) || {}).humanBreakRatio || 2;
          try { left = this.havenAsSeen ? this.havenAsSeen().able : (this.state.village.roster || []).filter(function (id) { return id !== this.villagerId; }, this).length; } catch (e2) { left = 0; }
          if (this.scatterHaven && theirs >= ratio * Math.max(1, left)) { if (this.scatterHaven('human', { village: pr.villageId })) return 'scattered'; }
        } catch (e) { console.warn('[villageAgency] overrun scatter', e && e.message); }
        return 'overrun';
      }
      // fight: blood. Muster like the conquest raid; pay like it too. With
      // you at Haven it is fought on the board (raidFight.js); away, the line
      // fights it without you.
      if (this.raidOnBoard && this.raidOnBoard()) return this.startRaidFight(pr, v);
      var muster = [];
      try { muster = this._musterAway ? this._musterAway(4, 'defense') : []; } catch (e) {}
      if (muster.length < 2) {
        this.say(`Not enough fighters to drive them off — Haven needs at least two besides you. The treeline holds its breath. (Give, or hold.)`);
        this.state.pendingRaidDefense = pr; // the beat stays open
        return 'no-fighters';
      }
      // REAL FIGHTS (sense review 2026-12-17: fight was a dice table; Steve:
      // "ver few things in this should be 'dice3 driven"): each of Haven's
      // fighters meets one of theirs, blow by blow (fieldFight), the rest of
      // the line beside them. Who falls, who runs and who is hurt is what
      // the fights did. Their people are people: hale and armed like a
      // villager (migration.json raids.raider).
      var foes = this._raidFoes(pr, v);
      if (this.havenArmsUp) this.havenArmsUp(muster);
      return this._raidSettle(pr, v, foes, this._raidLineFight(v, foes, muster));
    },

    // _raidFoes: who came, champion first, by name and roster id.
    _raidFoes(pr, v) {
      var foes = [{ name: pr.champion, temperament: 'bold' }].concat((pr.party || []).filter(function (p) { return firstOf(p.name) !== firstOf(pr.champion); }));
      if (foes.length < pr.raiders.length + 1) foes = [{ name: pr.champion, temperament: 'bold' }].concat(pr.raiders.map(function (n) { return { name: n }; }));
      // WHO THEY ARE BY NAME (rivals.js, raid deaths carry their killer):
      // a foe without an id is found on their roster by first name.
      try {
        for (var fx = 0; fx < foes.length; fx++) {
          if (foes[fx].id || !v) continue;
          var fnm = firstOf(foes[fx].name);
          var fp = (v.roster || []).find(function (p) { return p && p.alive !== false && firstOf(p.name) === fnm && !foes.some(function (o) { return o.id === p.id; }); });
          if (fp) foes[fx] = Object.assign({}, foes[fx], { id: fp.id, temperament: foes[fx].temperament || fp.temperament });
        }
      } catch (e) { console.warn('[villageAgency] raid foe ids', e && e.message); }
      return foes;
    },

    // _raidLineFight: each of Haven's line against one of theirs, one at a
    // time. A foe already met (foe.hp, from the board) fights with what is left.
    _raidLineFight(v, foes, muster, o) {
      // o (raidSources.js strikeMeet, F1): {cause, cornered}; the defence's own call passes none.
      var cause = (o && o.cause) || 'raid-defense', cornered = !(o && o.cornered === false);
      var RD = ((((this.data.migration || {}).raids) || {}).raider) || {};
      var dead = [], wounded = [], fled = [], theirDead = 0, theirFled = 0, standing = foes.length;
      var fallenFoes = [];
      var most = RD.hpMax || 90;
      var hpBefore = {};
      var hh = (this.state.village || {}).health || {};
      for (var hi = 0; hi < muster.length; hi++) hpBefore[muster[hi]] = hh[muster[hi]] == null ? 100 : hh[muster[hi]];
      var line = muster.slice();
      for (var fi = 0; fi < foes.length && line.length; fi++) {
        var foe = foes[fi];
        var vid = line[fi % line.length];
        var bold = /bold|hotheaded|reckless/.test(String(foe.temperament || '')) ? 1 : 0;
        // WHAT THEY HAVE ON THEM (theirThings.js): the weapon adds to each blow as
        // Haven's adds to theirs (fieldFights.js), and the armour takes the same
        // share off each blow as it would off Haven's: said as health, since
        // nothing in that fight reads a foe's armour. One in armour that stops
        // half takes twice the hitting.
        var gear = this.raiderGear ? this.raiderGear(v, foe) : { melee: 0, ranged: 0, armor: 0 };
        var arm = Math.round((gear.melee + gear.ranged) / 2) + bold * 2, hard = 1 / (1 - this.armorReduction(gear.armor, 0));
        var mdef = { id: 'raider_human', name: foe.name || 'a raider', hp: [Math.round((RD.hpMin || 70) * hard), Math.round((RD.hpMax || 90) * hard)], speed: RD.speed || 3, wave: 1, armor: 0, behavior: 'territorial', aggression: 'hungry', size: 1,
          attack: { name: 'spear', damage: [(RD.dmgMin || 6) + arm, (RD.dmgMax || 12) + arm], pattern: { type: 'melee' }, telegraph: 'They square up.' } };
        mdef.attacks = [mdef.attack];
        var hm = { id: 'raider_human', hp: Math.round((foe.hp || most) * hard), maxHp: Math.round(most * hard), tx: 0, ty: 0, human: true };
        var allies = line.filter(function (x) { return x !== vid; }).slice(0, 1);
        var rec = null;
        try { rec = this.fieldFight(vid, mdef, hm, { allies: allies.length, allyVids: allies, cornered: cornered, allyCause: cause }); } catch (e) { console.warn('[villageAgency] raid fight', e && e.message); }
        if (!rec || !rec.outcome) continue;
        try { this.hurtVillager(vid, rec.vTaken, cause, rec, { killerId: foe.id || null, killerName: foe.name || null }); } catch (e) { console.warn('[villageAgency] raid hurt', e && e.message); }
        // Their people fought too: the same fight deeds as Haven's (rivals.js).
        try { if (this.rivalCreditFight && v && foe.id && rec.outcome !== 'vKill') this.rivalCreditFight(v, foe.id, rec.outcome === 'vDie' ? 'fight_won' : 'fight_survived'); } catch (e) { console.warn('[villageAgency] raid rival deed', e && e.message); }
        if (rec.outcome === 'vKill') { theirDead++; standing--; if (foe.id) fallenFoes.push(foe.id); }
        else if (rec.outcome === 'mFlee') { theirFled++; standing--; }
        else if (rec.outcome === 'vDie') { dead.push(vid); line = line.filter(function (x) { return x !== vid; }); }
        else if (rec.outcome === 'vFlee') { fled.push(vid); line = line.filter(function (x) { return x !== vid; }); }
        // The one who stood beside them can fall too (fieldFight settles the
        // ally's blows): they are dead in this fight, not hurt, and off the line.
        for (var ai = 0; ai < allies.length; ai++) {
          var av = allies[ai], ah = hh[av];
          if (dead.indexOf(av) < 0 && ((ah != null && ah <= 0) || (this.state.village.roster || []).indexOf(av) < 0)) { dead.push(av); line = line.filter(function (x) { return x !== av; }); }
        }
      }
      for (var wi = 0; wi < muster.length; wi++) {
        var w0 = muster[wi];
        if (dead.indexOf(w0) >= 0) continue;
        var hnow = hh[w0] == null ? 100 : hh[w0];
        if (hnow < hpBefore[w0]) wounded.push(w0);
      }
      return { dead: dead, wounded: wounded, fled: fled, theirDead: theirDead, theirFled: theirFled, fallenFoes: fallenFoes, standing: standing, left: line.length };
    },

    // _raidSettle: what a raid fought out leaves, whoever fought it: their dead
    // off their roster, the feeling at both fires, and the stores if the line broke.
    // t: _raidLineFight's tally, or the board's (raidFight.js).
    _raidSettle(pr, v, foes, t) {
      var nm = (v && v.name) || 'nowhere';
      var op = function (d) { try { if (this._nudgeOpinion) this._nudgeOpinion(pr.villageId, d); } catch (e) { console.warn('[villageAgency] raid opinion', e && e.message); } }.bind(this);
      var dead = t.dead, wounded = t.wounded, fled = t.fled, theirDead = t.theirDead, theirFled = t.theirFled, fallenFoes = t.fallenFoes;
      if (v) {
        v.population = Math.max(0, (v.population || 0) - theirDead);
        try {
          // The ones who fell, by name (was: the first foes with an id,
          // whoever had died).
          for (var ri = 0; ri < (v.roster || []).length; ri++) {
            var rp = v.roster[ri];
            if (rp && rp.alive !== false && fallenFoes.indexOf(rp.id) >= 0) rp.alive = false;
          }
        } catch (e) { console.warn('[villageAgency] raid their dead', e && e.message); }
        if (this.raidDeadThings) this.raidDeadThings(v, foes, fallenFoes);
        var inner = this._vaInner(v);
        inner.tension = Math.min(100, inner.tension + 20);
      }
      op(-25);
      var costLine = (dead.length ? dead.length + ' dead' : 'no dead') + (wounded.length ? ', ' + wounded.length + ' hurt' : ', none hurt') + (fled.length ? ', ' + fled.length + ' fell back' : '');
      if (t.standing > t.left) {
        // They outlast the line: the fight was lost.
        var taken2 = 0;
        try { taken2 = this._removePantryKcal ? (this._removePantryKcal(pr.demand || 2000) || 0) : 0; } catch (e) { console.warn('[villageAgency] raid lost pay', e && e.message); }
        if (v) v.pantryKcal = (v.pantryKcal || 0) + taken2;
        this.say(`⚔️ The line breaks. ${costLine}; ${theirDead} of theirs down. ${pr.champion}'s people take ${taken2.toLocaleString()} kcal and go. (Opinion -25.)`);
        try { if (this.journalNote) this.journalNote('village', 'raid', `Lost the fight with ${nm}: ${costLine}; ${theirDead} of theirs dead.`); } catch (e) { console.warn('[villageAgency] raid journal', e && e.message); }
        try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'raid-lost:' + pr.villageId); } catch (e) { console.warn('[villageAgency] raid ledger', e && e.message); }
        return 'lost';
      }
      // Their champion may be one of those who did not get up.
      var champ = foes.find(function (x) { return firstOf(x.name) === firstOf(pr.champion); });
      var bearer = champ && champ.id && fallenFoes.indexOf(champ.id) >= 0 ? (theirDead < foes.length ? 'Whoever got away carries the hate back to ' + nm + '.' : 'Nobody is left to carry it back to ' + nm + '. They will count who is missing.') : pr.champion + ' carries the hate back to ' + nm + ' personally.';
      this.say(`⚔️ You drive them off. The cost, said plainly: ${costLine}. ${theirDead} of theirs don't get up${theirFled ? ', ' + theirFled + ' ran' : ''}${t.theirKnelt ? ', ' + t.theirKnelt + ' gave up and ' + (t.theirKnelt === 1 ? 'was' : 'were') + ' let go' : ''}. ${bearer} (Opinion -25.)`);
      try { if (this.journalNote) this.journalNote('village', 'raid', `Drove off ${nm}'s raid: ${costLine}; ${theirDead} of theirs dead.`); } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('villageAgency', 'raid-fought:' + pr.villageId); } catch (e) {}
      return 'fought';
    },

    // queueVillageEventRumor: their inner life reaches you through the rumor
    // pipeline — delayed, possibly wrong, never omniscience. Only villages
    // you know (heard-of or visited). Linked fires travel faster and truer.
    queueVillageEventRumor(villageId, kind, opts) {
      opts = opts || {};
      var v = null;
      try { v = this._otherVillage(villageId); } catch (e) {}
      if (!v) return null;
      // KNOWER LEDGER (2026-10-29): the hearer here IS the player — event
      // rumors arrive at Haven's fire — so the knower is explicitly the
      // player. The bare-flag read is gone; the audience is unchanged
      // (visited / delivered-rumor villages).
      var known = false;
      try { known = this.knowsVillage(v, (typeof this.playerKnowerId === 'function') ? this.playerKnowerId() : undefined); } catch (e) {}
      if (!known) return null; // never omniscience
      var day = 0;
      try { day = (this.state.scholar || {}).day || 0; } catch (e) {}
      var linked = null;
      try { linked = this.linkWith(v.id); } catch (e) {}
      var delay = linked ? 1 + Math.floor(R() * 2) : 2 + Math.floor(R() * 3);
      var wrong = R() < (linked ? 0.2 : 0.35);
      var text = this._vaRumorText(v, kind, wrong, opts);
      if (!text) return null;
      var s = this.state.scholar || {};
      s.rumors = s.rumors || [];
      s.rumors.push({ type: 'village_event', kind: kind, villageId: v.id, text: text, day: day, deliverDay: day + delay, wrong: wrong, delivered: false });
      return true;
    },

    // _vaRumorText: the traveler's word. Wrong variants are plausible, not
    // random — the distortion has a shape, and visiting corrects it.
    _vaRumorText(v, kind, wrong, opts) {
      opts = opts || {};
      var faces = this.ensureFaces(v) || { leader: { name: 'Ash' }, speaker: { name: 'Ash' }, champion: { name: 'Ash' } };
      var nm = v.name || 'a village';
      var dir = 'the wilds';
      try { dir = this.directionTo(4, 4, v.x ?? 4, v.y ?? 4); } catch (e) {}
      if (kind === 'famine') {
        if (wrong) return `A traveler swears ${nm}, ${dir}, is feasting — a whole elk, they say. (They're wrong. ${nm} is starving.)`;
        return `A traveler from ${dir} says ${nm} is starving — ${faces.speaker.name}'s been seen counting empty jars, and the fires have gone quiet.`;
      }
      if (kind === 'succession') {
        var c = (v.inner && v.inner.crisis) || { claimants: ['Ash', 'River'], deadLeader: faces.leader.name };
        if (wrong) return `Word from ${nm}: ${c.deadLeader} was killed — ${c.claimants[0] || 'someone'} did it, they say. (The truth: dead is dead; the killing part is gossip.)`;
        return `Word from ${nm}: ${c.deadLeader} is dead, and ${(c.claimants || []).slice(0, 2).join(' and ')} both claim the fire. ${nm} is choosing — or fighting.`;
      }
      if (kind === 'schism') {
        var cause = opts.cause || 'unknown';
        var causeWord = { cannibal: 'the eaters walked', 'famine-flight': 'the hungry walked', hardline: 'the hardliners walked', peaceful: 'the peacemakers walked', 'succession-loser': 'the losers walked' }[cause] || 'a faction walked';
        var nv = null;
        try { nv = this._otherVillage(opts.newVillageId); } catch (e) {}
        if (wrong) return `A traveler says ${nm} burned — the whole fire, gone. (Wrong. It split: ${causeWord}. ${nv ? nv.name + ' is the new fire.' : ''})`;
        return `${nm} has split — ${causeWord}. ${nv ? 'They call the new fire ' + nv.name + '.' : ''} Half of them were headed this way, or so the traveler says.`;
      }
      return null;
    },
  };

  for (var k in methods) G[k] = methods[k];

  // ---------- WRAPS ----------

  // hierarchyDaily rides membershipDaily at the day boundary. The villages'
  // inner lives ride with it — one lived day per village per day.
  var _hierarchyDaily = G.hierarchyDaily;
  if (_hierarchyDaily) {
    G.hierarchyDaily = function () {
      var r = _hierarchyDaily.apply(this, arguments);
      try { if (this.villageAgencyDaily) this.villageAgencyDaily(); } catch (e) {}
      return r;
    };
  }

  // deliverVillageRumors: one rumor a day. Village-event rumors queue behind
  // discovery rumors and deliver when due — delayed by deliverDay, which the
  // queue sets at event time.
  var _deliverVillageRumors = G.deliverVillageRumors;
  if (_deliverVillageRumors) {
    G.deliverVillageRumors = function () {
      var r = _deliverVillageRumors.apply(this, arguments);
      try {
        if (r) return r; // one rumor a day
        var s = this.state.scholar || {};
        var day = s.day || 0;
        var rumors = s.rumors || [];
        for (var i = 0; i < rumors.length; i++) {
          var ru = rumors[i];
          if (ru && ru.type === 'village_event' && !ru.delivered && (ru.deliverDay || 0) <= day) {
            ru.delivered = true;
            this.say(`🧳 ${ru.text}`);
            try { if (this.journalNote) this.journalNote('village', 'rumor', ru.text); } catch (e) {}
            return true;
          }
        }
      } catch (e) {}
      return false;
    };
  }
})();
