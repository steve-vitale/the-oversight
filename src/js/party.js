// @ontology
// system: party
// description: Party system. Companions travel and fight with you.
// provides:
//   - inviteToParty(vid)
//   - dismissFromParty(vid) -> a member asked to leave: trust falls, and the gossip that follows has a cause (who they are, how they felt), never a roll
//   - partyNoteMissedDawn(vid), partyMissedTrips(vid) -> n, partyPatientAtHaven(vid) -> vid|null: dawns they were away from Haven with you (objMaybeDepart could start no trip of theirs) in the last 7 days, counted only if they had been making food trips; someone at Haven sick or under 70
//   - partyWorkUndone(vid) -> ['sickroom'|work words]: the Haven work that really goes undone while they are with you: food trips missed at 2+ dawns away with you; the sickroom when they are the only medic, someone at Haven needs tending and they have been gone with you
//   - partyCostLine(vid) -> string|null: the plain line naming it, null when there is none; the send-home row shows only with it, as its sub
//   - sendHomeNeed(vid) -> 'sickroom'|'food'|null, partyStoresDays(vid) -> days|null, sendHomeHoldWhy(vid) -> {holds, need, runsLeft, storesNoBetter, patient}, sendHomeFoodOwed(vid) -> bool, sendHomeHolds(vid) -> bool, sendHomeRefusal(vid) -> words|null, sendHomeTripMade(vid, kind): the hold and the refusal read one object
//   - sendHome(vid) -> {ok, msg, need}: a follower or member whose work goes undone goes home to help; no trust lost; the words are theirs; owed = the trips missed, at most SEND_HOME_RUNS_MAX (3)
//   - npcLeavesParty(vid, reason), partyLeaveCheck() -> a member leaves when trust falls below the join line or fear passes 85 (not mid-fight; a would-be betrayer stays)
//   - partyState()
//   - partyMembers()
//   - inParty(vid)
//   - partyCap()
//   - partyFull()
//   - partyTrustFloor()
//   - travelingWith()
//   - placePartyAtPlayer()
//   - partyHud()
//   - togglePartyPanel()
//   - isPartyPanelOpen()
//   - partyMemberStatus(vid)
//   - partyPanelHTML()
//   - allyStripHTML()
//   - partyRows() -> [{vid, key, name, hp, maxHp, cond: ok/hurt/critical/down, sick, statuses, fled, role}]: the panel (out of a fight) and the ally strip (in one) as data for the play loop
//   - groupWithYou() -> you plus the people travelling with you
//   - placeCover(tx, ty) -> 1 when 15+ of the place's 81 squares are trees, walls or tents
//   - monsterSenses(mdef) -> nose (scentHunter 2) + ears (follows 1) + hunger (hungry/pack 1)
//   - groupNoiseReach(n, cover, senses) -> squares farther a group is noticed from (0-3)
//   - noiseReachOf(mdef) -> the same for the group with you where you stand
//   - trailClock(), trailLay(tx, ty, n), trailScentOf(e, now), trailScent(tx, ty) -> a group's trail and how fresh it is
//   - trailPull(m) -> the neighbouring place a monster follows the trail to, or null
//   - villagersHeard(m, mdef, ids) -> {heard, vid}: whether a monster hears villagers on its ground and who it goes for
//   - groundOf(id) -> the ground somebody stands on; whoever travels with you is where you are
//   - nobodyNear(who), eyesAwake(who), eyesNight() -> a night alone with Eyes in the Back, the bearer's and a villager's
//   - restedHere(ticks, abed) -> the bearer rested this long where they stand (Wanderlust's itch; abed: before nightfall, taken on waking); leftGround() -> they walked off it; itchParts() -> the same for villagers, once a day part; newGround(who) -> somebody with Wanderlust stood where they never had
//   - eyesBehind() -> 'player' | villager id | null: who here can't be walked up on; eyesSaw(who) -> their warning on record, and what it taught them
//   - monsterComing() -> {m, mdef, dx, dy, seen} | null: the monster on the next ground over that hears you (checkEncounter)
//   - meatScent() -> 0-2: how strongly you smell of raw meat, carried or lying dead here
//   - meatDraw(mdef) -> what that is worth to this monster: all of it to a nose, 1 to a hungry or pack hunter, 0 to the rest
//   - meatHunterNear(x, y) -> the nearest night hunter with its nose on that ground, or null
//   - knowsMeatSmell() -> you have learned what raw meat brings in at night: woken by it, or told by someone who was
//   - villagerNightScent(vid, x, y) -> null | {m, kind}: the same night for someone out on an expedition with raw meat (villager-agency.js expeditionLeg)
//   - meatTale(vid) -> someone comes home without their meat and tells it; the hall and you know from then on
//   - nightScent() -> null | {m, kind}: asleep in the open with raw meat, what is near and hunts it comes in (Game.sleep)
//   - tbPanicRead(h) -> {act: 'broken'|'freeze'|null, why} / tbNerve(h) -> {sum, line} / tbFear(h): whether a villager hostile has had enough (tbBroken: wounds, what they saw, and being frightened, against their nerve) or freezes from a hard blow (no roll)
//   - tbPanicBearing(h) -> how a villager hostile looks, in words anyone can see ('frightened', 'close to giving up', 'shaken', 'set on this')
// rules:
//   - cost_is_said: when someone starts following or the party enrols them, one plain line names the work nobody does while they are with you; only real work, and nothing when there is none (agent decision 2026-12-25) (code: partyWorkUndone, partyCostLine, followerCheck, unlockPartySystem, inviteToParty)
//   - send_home_is_a_cause: sent home to help, a person does not follow or join again while the hold lasts: for the sickroom while someone they could tend is at Haven; for food until they have made the trips they missed (at most 3) or the stores read better to them than when they were sent, whichever first; their refusal says the same cause, never a timer or a figure (agent decisions 2026-12-25/26) (code: sendHome, sendHomeHoldWhy, sendHomeRefusal, sendHomeTripMade, followerCheck, inviteToParty)
//   - panic_from_causes: a villager hostile breaks when tbNerve's sum (wounds, what they saw, +0.15 when frightened: fear 50 and up) passes their nerve (bold 0.88, steady 0.7, cautious 0.55), then kneels, runs or is gone by where they stand; freezes once a fight when the blow since their last turn took their shock line of them (cautious 0.15, bold 0.4, else 0.25, lower by fear / 200); one rule with w15's giving up, joined 2026-12-27 (Steve 2026-12-17 "Very few things dice-driven.") (code: party.js)
//   - meat_smells: raw meat is one more way to be found, by day on the move and by night asleep in the open; smoked or dried meat does not smell, a fire fed to last holds it off, nothing near means nothing comes (the next ground, two for a true nose on a strong smell); no roll (code: meatDraw, meatHunterNear, nightScent)
//   - meat_smells_for_all: someone out overnight with raw meat is found by the same noses; whoever has learned it, from a night of their own or from the hall, keeps a fire (code: villagerNightScent, meatTale)
//   - learned_first: the warning before sleep is said only once you know; the first time, the waking teaches it (code: knowsMeatSmell, game.js sleepPreview)
//   - cues_lures_from_causes: a plotter gives a cue when alone with you weighing the moment (opportunity above 0; a composed one at CUE_COMPOSED), once a day, the cue fitting the scene; you see it when sharp, when it is blatant or once you have caught them before; a lure comes after lurePatience days at Haven with you, its line from the pantry or their nerves; no coin (code: betrayalCueCheck, lureCheck, lurePatience; dice census 2026-12-18)
//   - one_bearer_body: formal and traveling companions exclude the current bearer by canonical ID and deduplicate real members, including after succession (code: partyMembers, travelingWith)
//   - party_panel_truth: member status via displayName (knowledge-gated); HP from v.health (persistent, default/cap 100) or the live fighter in combat; conditions from real tracked state only (v.sick; hp-derived hurt/critical<=20) (code: partyMemberStatus, partyPanelHTML, Steve 2026-10-09)
//   - ally_strip: in-combat ally strip uses the enemy line's visual language; downed allies greyed with X, never silently dropped (code: allyStripHTML, Steve 2026-10-09)
//   - party_noise: a group is noticed from farther (every two people past the first add a square, thick ground takes one back, a sharp hunter hears a crowd one further); no roll (code: groupNoiseReach, noiseReachOf, Steve 2026-12-17)
//   - party_trail: a group of two or more leaves a trail where it went, scent 2 per person past the first, fading one per world tick; a monster that hunts by ear or nose follows it when scent plus senses reach 4, instead of drifting (code: trailLay, trailPull, wanderWorldMonsters, Steve 2026-12-17)
//   - heard_not_rolled: villagers on a monster's ground are heard by its own ground (territorial) or by people plus senses beating the ground's cover; a hunter goes for the weakest; one who got away today is lost to it (code: villagersHeard, villagerMonsterTick, review 2026-12-17)
//   - (monster_coming) nothing appears from nowhere on entering a place: a monster on the next ground over comes onto yours when your noise (people with you, eating loud, thicket or rubble, the dark without a bearing (Star Navigation and travel.lost take part of it off); quiet movement takes one off) and its senses reach 3, one more in thick ground; the keenest comes, in from its side (a territorial monster or the grazing deer keeps its own ground); eyes at least as sharp as its stealth read it first and it does not come; no coin (dice census 2026-12-17) (code: monsterComing, game.js checkEncounter)
// consumes:
//   - state.party
//   - state.trail, state.trailClock
// ============ PARTY SYSTEM ============
// Formal parties are a SYSTEM UNLOCK (day 7+). Before that, people follow you
// informally — high trust, their own choice, no UI, no cap. Just relationships.
//
// The System gamifies what was already happening organically. That's the joke.
// It's also slightly invasive, which is very on-brand.
//
// PK IS ON. Both ways:
// - You can invite someone, lure them somewhere isolated, and kill them.
// - They can do the same to you. Trust is not safety. It's a number that
//   makes you FEEL safe. The most dangerous backstabber is the one you trust.
//
// Self-attaching module: loaded after game.js, adds/wraps Game methods.
// All game logic lives here — game.js is untouched (sibling agents own it).

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  // BETRAYAL WITHOUT COINS (dice census #8, 2026-12-17). BETRAY_RESOLVE: the
  // betrayalIntent score (temperament, goal, hunger, fear, a dark nature)
  // at which a traveller plans it. The old coin planned it with chance
  // score/100; 40 is where the same people, on the same played days, plan
  // it as often as the coin did (playloop 9103-9104, 2,039 resident-days
  // sampled: the coin expects 119 plans, score 40+ gives 120, 50+ only 17;
  // evidence 2026-12-17/social-causes). BETRAY_STRIKE: opportunity
  // plus nerve needed to strike; the old coin struck half the time past 70,
  // so a steady person now waits for 85 (alone with you, you hurt, a full
  // pack) and the bold or starving strike at 75.
  const BETRAY_RESOLVE = 40, BETRAY_STRIKE = 85;
  // CUES AND LURES WITHOUT COINS (dice census, 2026-12-18; were an 18% coin
  // per sweep, a 50% coin to notice and a 20% coin per sweep at Haven).
  // CUE_COMPOSED: the opportunity at which a composed plotter (cautious,
  // withdrawn, sardonic, steady) shows it too; LURE_PATIENCE: days at Haven
  // with you before an ordinary plotter asks you somewhere alone. Set by
  // the lab (evidence/2026-12-18/trial-cues-lures).
  const CUE_COMPOSED = 75, LURE_PATIENCE = 3;
  // PACT_GRUDGE (C42): two plotters walking with you speak of it together
  // only while neither holds this much against the other (grievanceBetween;
  // 20 is where betrayal.js motiveBetween already names it a grievance).
  const PACT_GRUDGE = 20;
  // NERVE: how much somebody who came at you can take before they give up or
  // run (tbBroken): the share of their own body lost, plus what they saw of
  // their side; the one who began it counts for more. The three nerves are the
  // old health lines (bold 12%, steady 30%, cautious 45%) read as losses.
  const NERVE = { bold: 0.88, steady: 0.7, cautious: 0.55, seen: { fell: 0.25, knelt: 0.2, ran: 0.15 }, leader: 2 };
  // After this many noes a plotter stops asking you out (lead 2026-12-24).
  const LURE_NOS = 3;
  // Eyes in the Back, a night with nobody near (agent decision, 2026-12-25):
  // the rest it costs, the bearer's and a villager's alike, out of 100; and
  // what it adds to a villager's need for company (two day parts' worth).
  const EYES_REST = 15, EYES_LONELY = 12;
  // Wanderlust (agent decision, 2026-12-25): the card's own five, in rest out
  // of 100, and its own two parts of the day. Under this health nobody walks
  // for pleasure (the garden's own line for too hurt to work).
  const ITCH = 5, ITCH_PARTS = 2, UNFIT = 40;
  if (!Game) return;

  // PARTY PANEL (Steve 2026-10-09): the 👥 HUD chip toggles a compact
  // member-status popover. UI-only state — lives here, not in the save.
  let partyPanelOpen = false;

  // The food work someone with you can miss, in the words the cost line uses.
  const PARTY_FOOD_WORK = { FORAGE: 'foraging', HUNT: 'hunting', TRAPS: 'trap lines', FISH: 'fishing' };
  const PARTY_NUM = { 2: 'two', 3: 'three' };
  // SEND_HOME_RUNS_MAX: the most trips a person sent home for food owes
  // before they will come along again. An agent's choice (w12 2026-12-26),
  // not a measured number: the 7-day window can show up to 7 missed dawns,
  // and 3 keeps the hold to about half a week of trips. In OPEN-QUESTIONS.
  const SEND_HOME_RUNS_MAX = 3;
  const methods = {
    EYES_REST, ITCH,

    // ---------- STATE ----------

    partyState() {
      const v = this.state.village;
      v.party = v.party || [];
      v.followers = v.followers || [];
      v.betray = v.betray || {};
      if (v.partyMax == null) v.partyMax = 3;
      return v;
    },

    partyUnlocked() {
      // Steve's decision 2026-10-04: formal party = System arrival + real codex
      // unlock (same moment) + a very slight trust barrier per person — you
      // have to at least KNOW them.
      return !!(this.state.village.partyUnlocked && this.state.systemArrived && this.state.scholar.codexUnlocked);
    },

    partyMembers() {
      const v = this.partyState();
      return [...new Set(v.party || [])].filter(id => id !== this.villagerId && (v.roster || []).includes(id));
    },

    inParty(vid) {
      return this.partyMembers().includes(vid);
    },

    isFollower(vid) {
      const v = this.partyState();
      return (v.followers || []).includes(vid) && !this.inParty(vid);
    },

    partyCap() {
      return this.partyState().partyMax || 3;
    },

    partyFull() {
      return this.partyMembers().length >= this.partyCap();
    },

    // everyone traveling with you, formal or informal
    // eyesBehind(): who here can't be walked up on (Eyes in the Back): the
    // bearer, or somebody on the road beside you, on the same ground. The beast
    // is already here when this is asked; it only decides whether it comes as a
    // surprise. -> 'player', a villager's id, or null.
    eyesBehind() {
      if (this.giftOn('eyes_in_back')) return 'player';
      return this.travelingWith().find(id => { const n = this.groundOf(id); return n.nx === this.map.px && n.ny === this.map.py && this.giftOn('eyes_in_back', id); }) || null;
    },
    // They saw it for the group: on record, and a lesson when nothing else
    // would have warned you.
    eyesSaw(who) {
      if (who !== 'player') this.villagerAbilityEffect(who, 'eyes_in_back', { warned: true });
      if (!(this.hasStatus && this.hasStatus('scholar', 'eurika')) && this.giftTaught) this.giftTaught(who, 'eyes_in_back', 'road', 'guard');
    },
    // groundOf(id): the ground somebody stands on. Whoever travels with you is
    // where you are; the map keeps them at Haven (npcNode), because nothing
    // moves a companion's place on it when you walk.
    groundOf(id) {
      const away = ((this.state.village || {}).away || {})[id];
      return id === this.villagerId || (!away && this.travelingWith().includes(id)) ? { nx: this.map.px, ny: this.map.py } : this.npcNode(id);
    },
    // nobodyNear(who): are they alone on their ground? The same question for the
    // bearer and a villager: no other living person on the same map tile.
    nobodyNear(who) {
      const v = this.state.village || {}, me = this.villagerId, id = who === 'player' ? me : who;
      const at = x => this.groundOf(x), a = at(id);
      return !(v.roster || []).some(x => { if (x === id || (this.vpOf(x) || {}).dead) return false; const b = at(x); return b.nx === a.nx && b.ny === a.ny; });
    },
    // eyesAwake(who): a night alone with Eyes in the Back: they never close.
    eyesAwake(who) { return this.giftOn('eyes_in_back', who) && this.nobodyNear(who); },
    // WANDERLUST. Resting in one place for more than two parts of the day's
    // light chafes, and ground never stood on lifts. A night's sleep is not
    // counted, nor work, nor a watch, nor lying up hurt or sick.
    _roams(who) { return who === 'player' ? !!(this.hasAbility && this.hasAbility('wanderer')) : this.npcHasAbility(who, 'wanderer'); },
    _unfit(who) {
      const v = this.state.village || {}, s = this.state.scholar || {};
      if (who === 'player') return (s.health || 0) < UNFIT || !!(this.sickDiseases && this.sickDiseases().length);
      return !!(v.sick || {})[who] || ((v.health || {})[who] == null ? 100 : v.health[who]) < UNFIT;
    },
    _stay(who, day) {
      const all = this.state.wander = this.state.wander || {}, r = all[who] = all[who] || {};
      if (r.day !== day) { r.day = day; r.sat = 0; r.itched = false; }
      return r;
    },
    leftGround() { const r = ((this.state.wander) || {}).player; if (r) r.at = null; },
    // Called when the bearer has spent ticks doing nothing but rest. abed: the
    // hours slept before nightfall; sleep takes the cost on waking.
    restedHere(ticks, abed) {
      if (!(ticks > 0) || !this._roams('player') || this._unfit('player') || (this.inCombat && this.inCombat()) || this.dayPart >= 3) return false;
      const s = this.state.scholar, r = this._stay('player', s.day), here = this.map.px + ',' + this.map.py;
      if (r.at !== here) { r.at = here; r.sat = 0; r.told = false; }
      r.sat += ticks / this.TIME.TICKS_PER_PART;
      if (r.sat <= ITCH_PARTS || r.itched) return false;
      r.itched = true; r.glad = false;
      if (abed) return true;
      const was = s.energy || 0;
      s.energy = Math.max(0, was - ITCH);
      if (!r.told) { r.told = true; this.say("Your feet won't lie still. You've looked at this same patch of ground too long, and the rest isn't resting you."); }
      this.tele('wander_itch', { who: 'player', lost: was - s.energy });
      return true;
    },
    // Once a day part: whoever has it at Haven and is only resting.
    itchParts() {
      const v = this.state.village || {};
      if (this.dayPart >= 3) return;
      for (const id of (v.roster || [])) {
        if (id === this.villagerId || (this.vpOf(id) || {}).dead || !this._roams(id)) continue;
        const r = this._stay(id, this.state.scholar.day);
        if ((v.away || {})[id] || this.travelingWith().includes(id)) { r.sat = 0; r.told = false; continue; }
        const job = ((v.assignments || {})[id] || {}).task, o = this.objOf ? this.objOf(id) : null;
        const resting = job ? job === 'rest' : !!(o && o.kind === 'REST');
        if (!resting || this._unfit(id)) continue;
        r.sat += 1;
        if (r.sat <= ITCH_PARTS || r.itched) continue;
        r.itched = true;
        const n = this.npcNeeds(id), was = n.energy || 0;
        n.energy = Math.max(0, was - ITCH);
        this.villagerAbilityEffect(id, 'wanderer', { itch: was - n.energy });
        if (!r.told && this.playerAtHaven && this.playerAtHaven()) { r.told = true; this.say(`${this.displayName(id)} has been resting all day and looks worse for it. They keep getting up to look at the treeline.`); }
      }
    },
    // Somebody stood on ground they never had before.
    newGround(who) {
      if (!this._roams(who)) return false;
      const r = this._stay(who, this.state.scholar.day);
      if (r.lifted === r.day) return false;
      r.lifted = r.day;
      const n = who === 'player' ? this.state.scholar : this.npcNeeds(who), was = n.energy || 0;
      n.energy = Math.min(100, was + ITCH);
      if (who !== 'player') { this.villagerAbilityEffect(who, 'wanderer', { lift: n.energy - was }); return true; }
      if (!r.glad) { r.glad = true; this.say("You've never stood here before. Something in you stands up straighter."); }
      this.tele('wander_lift', { who, gained: n.energy - was });
      return true;
    },
    // eyesNight(): at dawn, what such a night took from a villager: as much rest
    // as it takes from the bearer (sleep, game.js), and they feel the lack of
    // company, which is the need the bearer has no number for.
    eyesNight() {
      const v = this.state.village || {};
      for (const id of (v.roster || [])) {
        if (id === this.villagerId || (this.vpOf(id) || {}).dead || !this.eyesAwake(id)) continue;
        const n = this.npcNeeds(id), was = n.energy || 0;
        n.energy = Math.max(0, was - EYES_REST); n.social = Math.min(100, (n.social || 0) + EYES_LONELY);
        this.tele('eyes_alone', { who: id, lost: was - n.energy });
      }
    },
    travelingWith() {
      const v = this.partyState();
      const set = new Set([...this.partyMembers(), ...(v.followers || [])]);
      return [...set].filter(id => id !== this.villagerId && (v.roster || []).includes(id));
    },

    // ---------- SYSTEM ARRIVAL: PARTY UNLOCK ----------
    // Wrapped onto checkSystemArrival below.

    unlockPartySystem() {
      const v = this.partyState();
      if (v.partyUnlocked) return;
      v.partyUnlocked = true;
      v.partyMax = 3;
      // The System formalizes what was already happening: followers become party.
      const converted = [];
      for (const fid of [...(v.followers || [])]) {
        if (v.party.length < v.partyMax && (v.roster || []).includes(fid)) {
          v.party.push(fid);
          converted.push(fid);
        }
      }
      v.followers = (v.followers || []).filter(id => !v.party.includes(id));
      this.say('🎉 "OH! One more thing! We noticed some of you have been... traveling together! In little groups! How ORGANIC! How INEFFICIENT!"');
      this.say('"So we made it OFFICIAL! The PARTY SYSTEM! Up to THREE companions! Formal! Tracked! With a UI! The audience can see your party composition now! Very important for the betting markets!"');
      if (converted.length) {
        const names = converted.map(id => this.displayName(id)).join(', ');
        this.say(`"We've auto-enrolled your current traveling companions: ${names}! You're welcome! (They can leave anytime. Probably.)"`);
        for (const id of converted) this.partySayCost(id);
      }
      this.say('"Choose wisely! Or don\'t! Betrayal arcs test VERY well with our demographics!"');
      this.say('A new option appears when you look at people: invite them to your party.');
      // the concept is learned — but the invite itself lives in conversation,
      // not on a button. You ask people. Like a person.
      try { this.discover('party'); } catch (e) {}
    },

    maybeRaisePartyCap() {
      const v = this.partyState();
      const day = this.state.scholar.day;
      if (day >= 14 && v.partyMax < 4) {
        v.partyMax = 4;
        this.say('📺 SYSTEM: "AUDIENCE EXPANSION! Your party cap is now FOUR! The people demanded bigger ensembles! Don\'t let us down!"');
      }
      if (day >= 30 && v.partyMax < 5) {
        v.partyMax = 5;
        this.say('📺 SYSTEM: "SEASON FINALE APPROACHES! Party cap raised to FIVE! Go out with a BANG! (Figuratively. Mostly.)"');
      }
    },

    // ---------- INVITES ----------
    // SLIGHT TRUST GATE (Steve 2026-10-04): the System formalizes a party, and
    // it insists you at least KNOW the person. Trust 20 — a conversation or
    // two above stranger. Trust still affects whether they SAY yes; this is
    // whether the System allows the formal invite at all.
    partyTrustFloor() { return 20; },

    inviteToParty(vid) {
      const v = this.partyState();
      const dname = this.displayName(vid);
      // SELF-INVITE GUARD (journey establishment r51, 2026-10-28): the
      // roster includes the bearer, so nothing upstream stops vid from
      // being the bearer — and the decision path happily accepts, pushing
      // you into your own party. You are already the one doing the
      // inviting; refuse before any system/trust/decision check.
      if (vid === this.villagerId) return { ok: false, msg: `That's you. You're already the one doing the inviting.` };
      if (!this.state.systemArrived || !v.partyUnlocked) {
        return { ok: false, msg: 'There\'s no formal party yet. People just... come with you, or don\'t. (The System hasn\'t gamified friendship.)' };
      }
      if (!this.state.scholar.codexUnlocked) {
        return { ok: false, msg: 'The Codex isn\'t real yet. The System can\'t formalize what it can\'t track.' };
      }
      if (this.inParty(vid)) return { ok: false, msg: `${dname} is already in your party.` };
      if (this.partyFull()) {
        return { ok: false, msg: `Party's full (${this.partyCap()}). The System is very firm about this. Dismiss someone first.` };
      }
      if (!(v.roster || []).includes(vid)) return { ok: false, msg: 'They\'re not here.' }
      // Sent home to help: not while the hold lasts; the words read the same
      // cause (sendHomeHoldWhy, via sendHomeRefusal).
      const shRec = (v.sentHome || {})[vid], shWhy = this.sendHomeHoldWhy(vid);
      if (this.sendHomeHolds(vid)) {
        const msg = this.sendHomeRefusal(vid);
        this.say(`${dname} shakes their head. ${msg}`);
        return { ok: false, msg };
      }
      // the hold ended because others filled the stores first: nothing owed, and they say so
      if (shRec && shRec.need === 'food' && (shWhy.runsLeft || 0) > 0) this.say(`${dname}: "Others have filled the stores since I came home. I can come."`);

      const trust = (v.trust && v.trust[vid]) || 10;
      if (trust < this.partyTrustFloor()) {
        return { ok: false, msg: `The System squints. "You don't really KNOW ${dname} yet. Talk to them first — the party UI needs a person, not a stranger." (${this.trustGapWords ? this.trustGapWords(trust, this.partyTrustFloor(), 'to join you') : ''})` };
      }
      const temp = this.npcTemper(vid);
      const goal = this.npcGoal(vid);
      const mood = this.npcMood ? this.npcMood(vid) : 'steady';
      const vp = this.vpOf ? this.vpOf(vid) : {};

      // Backstabbers ALWAYS accept. They want proximity. This is the trap.
      const intent = this.betrayalIntent(vid);
      if (intent) {
        v.party.push(vid);
        v.followers = (v.followers || []).filter(id => id !== vid);
        this.setEngaged(vid, 2);
        const eager = [
          `"Yes. Absolutely. I've been hoping you'd ask." (A little too quickly.)`,
          `"Finally. I was wondering when you'd see my value."`,
          `"I'd love to. Lead the way." (They're already checking your pack.)`,
        ];
        const line = eager[Math.floor(Math.random() * eager.length)];
        this.say(`🤝 ${dname} joins your party. ${line}`);
        this.sysSay(`${dname.toUpperCase()} HAS JOINED THE PARTY! The audience coos!`);
        this.partySayCost(vid);
        // The conversation transcript shows the VOICED line — the bare
        // summary only ever reached the main log, so the player never heard
        // the acceptance in the chat (socialite playtest 2026-10-07).
        return { ok: true, msg: line };
      }

      // Acceptance: the shared character decision (tackle-invite
      // 2026-10-27) — temperament, trust, the bond built during the
      // run, the stakes of joining (party size, fear), goal and mood,
      // clamped 5-95. The weights below are the fallback only, used
      // if the decision function is unavailable; they mirror the
      // pre-tackle-invite formula exactly.
      let decision = null;
      try { decision = (this.npcInviteDecision && this.npcInviteDecision(vid, this.villagerId, { kind: 'party' })) || null; } catch (e) { decision = null; }
      let chance = 35 + trust * 0.4;
      if (temp === 'bold' || temp === 'warm') chance += 15;
      if (temp === 'prickly' || temp === 'withdrawn') chance -= 20;
      if (temp === 'cautious') chance -= 10;
      if (goal === 'alone') chance -= 40;
      if (goal === 'belong' || goal === 'protect' || goal === 'feed') chance += 15;
      if (goal === 'escape') chance -= 15;
      if (mood === 'scared' || mood === 'grieving') chance -= 10;
      if (mood === 'cheerful') chance += 10;
      chance = Math.max(5, Math.min(95, chance));

      if (decision ? decision.accept : (Math.random() * 100 < chance)) {
        v.party.push(vid);
        v.followers = (v.followers || []).filter(id => id !== vid);
        this.setEngaged(vid, 2);
        const yes = [
          `"Okay. Yeah. I trust you."`,
          `"Someone should watch your back. Might as well be me."`,
          `"Alright. But I'm not carrying your stuff."`,
          `"...Fine. This had better be worth it."`,
        ];
        const line = yes[Math.floor(Math.random() * yes.length)];
        this.say(`🤝 ${dname} joins your party. ${line}`);
        this.sysSay(`${dname.toUpperCase()} HAS JOINED THE PARTY!`);
        this.partySayCost(vid);
        // Voiced line goes to the transcript (see backstabber branch above).
        return { ok: true, msg: line };
      }
      // Refusal. Contextual, not a wall.
      // REFUSAL VARIETY (journey-endgame r156, 2026-11-07): each branch
      // is a small pool, picked by _hashStr(vid:branch:day) — a pure
      // function of villager, branch and day, never Math.random, so the
      // pick consumes no seeded-stream draw and cannot swing
      // identical-seed trajectories. The pilot proved the single-line
      // form robotic: six low-trust villagers refused a party invite
      // with the identical sentence on seed 89701.
      const pickNo = (branch, pool) => {
        const h = this._hashStr ? this._hashStr(vid + ':joinrefuse:' + branch + ':' + this.state.scholar.day) : 0;
        return pool[h % pool.length];
      };
      const no = goal === 'alone'
        ? pickNo('alone', [
          `"I work alone. Nothing personal. ...It's a little personal."`,
          `"Alone's how I stay alive. Don't take it personal."`,
          `"I don't do parties. ...It's not you. It's the party."`,
        ])
        : trust < 30
          ? pickNo('lowtrust', [
            `"I don't know you well enough for that. Ask me again when we've survived something together."`,
            `"We've barely spoken. Ask me after we've bled together."`,
            `"You want me to follow you into the dark? Earn that first."`,
          ])
          : temp === 'cautious'
            ? pickNo('cautious', [
              `"Out there? With YOU leading? ...Let me think about it."`,
              `"With you leading? ...Give me a day to think."`,
              `"Out there? I'd rather not die today, thanks."`,
            ])
            : pickNo('busy', [
              `"Not right now. I've got my own things to handle."`,
              `"Another time. The village needs me here."`,
              `"I can't. Not today. Ask me when the work's done."`,
            ]);
      this.say(`${dname} shakes their head. ${no}`);
      // The contextual refusal goes to the transcript — the player is looking
      // at the chat, not the main log. A bare "X declined." with no reason
      // read as broken (socialite playtest 2026-10-07).
      return { ok: false, msg: no };
    },

    dismissFromParty(vid) {
      const v = this.partyState();
      const dname = this.displayName(vid);
      if (!this.inParty(vid)) return { ok: false, msg: 'They\'re not in your party.' };
      v.party = v.party.filter(id => id !== vid);
      this.bumpTrust(vid, -8);
      const temp = this.npcTemper(vid);
      const line = temp === 'prickly' || temp === 'bold'
        ? `"Fine. Your loss." (They'll remember this.)`
        : temp === 'warm' || temp === 'gentle'
          ? `"Oh. ...Okay. I understand." (They don't, quite.)`
          : `"Alright."`;
      this.say(`You ask ${dname} to leave the party. ${line}`);
      // Dismissal stings. Whether they talk about it is who they are and
      // how they took it, not a roll (agent decision 2026-12-25): the
      // prickly and the bold say it aloud ("They'll remember this"), and
      // so does anyone already scared or grieving, who takes it as being
      // cast off. The warm, the gentle and the steady keep it to themselves.
      let mood = 'steady';
      try { mood = (this.npcMood && this.npcMood(vid)) || 'steady'; } catch (e) { console.warn('[party] dismiss mood', e && e.message); }
      const cause = (temp === 'prickly' || temp === 'bold') ? 'took it hard'
        : (mood === 'scared' || mood === 'grieving') ? 'felt cast off' : null;
      if (cause) this.seedGossip('dismissed', { generous: -8, honest: -4 }, [vid]);
      v.dismissals = v.dismissals || [];
      v.dismissals.push({ vid, day: this.state.scholar.day, cause });
      if (v.dismissals.length > 20) v.dismissals.shift();
      try { this.tele('party_dismiss', { vid, cause }); } catch (e) { console.warn('[party] dismiss tele', e && e.message); }
      return { ok: true, msg: `${dname} left the party.`, cause };
    },

    // ---------- WHAT IT COSTS, AND SENDING THEM HOME (agent decisions 2026-12-25/26) ----------
    // Seed 89334: a follower spent twelve days engaged beside the bearer
    // while Haven starved; nothing said what that cost and nothing could
    // send him home. The rebuild (w12 2026-12-26, proposal c7713ef000 as
    // approved): the cost is said, and the button offered, only when the
    // work really goes undone, read from what happened, never from a job:
    //  - food: they were away from Haven with you at 2 or more dawns in the
    //    last 7 (objMaybeDepart could not start a trip of theirs), and they
    //    had been making food trips before (v.lastWork). A player who starts
    //    the day at Haven loses none: companions there make their own trips.
    //  - the sickroom: they are the only medic who could tend, someone at
    //    Haven is sick or under 70, and they have been away with you at a
    //    dawn in the last 7 (the person card is Haven's, so "while you are
    //    away" is read from the dawns they were gone, not from where you
    //    stand tonight).
    partyNoteMissedDawn(vid) {
      try {
        if ((this.dayPart || 0) !== 0) return;
        const v = this.state.village || {};
        const withYou = (v.party || []).includes(vid) || (v.followers || []).includes(vid);
        if (!withYou) return;
        const day = (this.state.scholar || {}).day || 0;
        v.missedDawns = v.missedDawns || {};
        const ds = v.missedDawns[vid] || (v.missedDawns[vid] = []);
        if (ds[ds.length - 1] !== day) ds.push(day);
        while (ds.length && ds[0] < day - 6) ds.shift();
      } catch (e) { console.warn('[party] missed dawn', e && e.message); }
    },
    // partyMissedTrips(vid): the food trips this person could not make in
    // the last 7 days because they were away with you; 0 unless they had
    // been making food trips before.
    partyMissedTrips(vid) {
      const v = this.state.village || {};
      const day = (this.state.scholar || {}).day || 0;
      const w = (v.lastWork || {})[vid];
      if (!w || !PARTY_FOOD_WORK[w.kind]) return 0;
      const ds = ((v.missedDawns || {})[vid] || []).filter(d => d >= day - 6);
      return ds.length;
    },
    partyPatientAtHaven(vid) {
      const v = this.state.village || {};
      const withYou = this.travelingWith ? this.travelingWith() : [];
      return (v.roster || []).find(id => id !== vid && !withYou.includes(id) && !(v.away || {})[id] && !((this.getPerson(id) || {}).dead) &&
        ((v.sick || {})[id] || (id !== this.villagerId && (v.health || {})[id] != null && v.health[id] < 70))) || null;
    },
    partyWorkUndone(vid) {
      const v = this.state.village || {};
      const out = [];
      try {
        const gone = (((v.missedDawns || {})[vid]) || []).some(d => d >= ((this.state.scholar || {}).day || 0) - 6);
        if (gone && this.isMedicDutyEligible && this.isMedicDutyEligible(vid) && this.partyPatientAtHaven(vid)) {
          const withYou = this.travelingWith ? this.travelingWith() : [];
          const other = (v.roster || []).some(id => id !== vid && id !== this.villagerId && !withYou.includes(id) &&
            !(v.away || {})[id] && !((this.getPerson(id) || {}).dead) && this.isMedicDutyEligible(id));
          if (!other) out.push('sickroom');
        }
      } catch (e) { console.warn('[party] undone medic', e && e.message); }
      try {
        if (this.partyMissedTrips(vid) >= 2) out.push(PARTY_FOOD_WORK[(v.lastWork || {})[vid].kind]);
      } catch (e) { console.warn('[party] undone work', e && e.message); }
      return out;
    },
    partyCostLine(vid) {
      const undone = this.partyWorkUndone(vid);
      if (!undone.length) return null;
      let nm = 'they';
      try { nm = this.firstRef ? this.firstRef(vid) : String(this.displayName(vid)).split(' ')[0]; } catch (e) { console.warn('[party] cost name', e && e.message); }
      const parts = undone.map(u => u === 'sickroom' ? 'nobody keeps the sickroom while you are out' : `nobody goes ${u === 'trap lines' ? 'out to the trap lines' : u} in their place`);
      // "the person in their 40s, with freckles" closes its aside before the verb
      if (nm.indexOf(',') >= 0) nm += ',';
      return `While ${nm} is with you, ${parts.join(', and ')}.`;
    },
    partySayCost(vid) {
      let line = null;
      try { line = this.partyCostLine(vid); } catch (e) { console.warn('[party] cost line', e && e.message); }
      if (!line) return null;
      const v = this.state.village;
      v.partyCostSaid = (v.partyCostSaid || 0) + 1;
      this.say('🏠 ' + line);
      return line;
    },
    // sendHomeNeed(vid): what Haven needs them home for, from the work that
    // goes undone: 'sickroom' first, then 'food', or null (no button).
    sendHomeNeed(vid) {
      const u = this.partyWorkUndone(vid);
      if (u.includes('sickroom')) return 'sickroom';
      return u.length ? 'food' : null;
    },
    // partyStoresDays(vid): how many days the stores last to this person, or
    // null when they cannot read them (objResourceBelief).
    partyStoresDays(vid) {
      try {
        const b = this.objResourceBelief ? this.objResourceBelief(vid) : null;
        if (b && !b.unknown && b.pantryDays != null) return b.pantryDays;
      } catch (e) { console.warn('[party] stores belief', e && e.message); }
      return null;
    },
    // sendHomeHoldWhy(vid): THE HOLD FOLLOWS ITS CAUSE AND ENDS WITH IT, and
    // the refusal reads this same object, so words and hold cannot part.
    //  - sickroom: while someone they could tend is at Haven, sick or under 70;
    //  - food: until they have made the trips they missed while with you
    //    (owed, at most SEND_HOME_RUNS_MAX), or the stores read better to them
    //    than when they were sent, whichever first. A belief they cannot read
    //    never holds them; only the trips do then.
    sendHomeHoldWhy(vid) {
      const v = this.state.village || {};
      const rec = (v.sentHome || {})[vid];
      if (!rec) return { holds: false };
      if (rec.need === 'sickroom') {
        const p = this.partyPatientAtHaven(vid);
        return { holds: !!p, need: 'sickroom', patient: p };
      }
      const runsLeft = Math.max(0, (rec.owed || 0) - (rec.made || 0));
      const now = this.partyStoresDays(vid);
      const storesBetter = now != null && rec.storesDays != null && now > rec.storesDays;
      const storesNoBetter = now != null && rec.storesDays != null && !storesBetter;
      return { holds: runsLeft > 0 && !storesBetter, need: 'food', runsLeft, storesNoBetter };
    },
    // sendHomeFoodOwed(vid): sent home to help with food, they know why they
    // came home: while the hold lasts (runs owed, the stores they believe in
    // no better than when they left) their own pick leans to food work
    // (villager-objectives.js objPick, as the feed goal does).
    sendHomeFoodOwed(vid) {
      const why = this.sendHomeHoldWhy(vid);
      return !!(why.holds && why.need === 'food');
    },
    sendHomeHolds(vid) {
      const why = this.sendHomeHoldWhy(vid);
      if (!why.holds) { const v = this.state.village || {}; if (v.sentHome) delete v.sentHome[vid]; }
      return !!why.holds;
    },
    // sendHomeRefusal(vid): what they say when asked along again while the
    // hold lasts, from sendHomeHoldWhy; null when nothing holds them.
    sendHomeRefusal(vid) {
      const why = this.sendHomeHoldWhy(vid);
      if (!why.holds) return null;
      if (why.need === 'sickroom') {
        let nm = 'someone';
        try { nm = this.firstRef ? this.firstRef(why.patient) : String(this.displayName(why.patient)).split(' ')[0]; } catch (e) { console.warn('[party] refusal name', e && e.message); }
        return `"Not while ${nm} still needs tending."`;
      }
      const n = why.runsLeft;
      const runs = (n === 1 ? 'one more run' : (PARTY_NUM[n] || String(n)) + ' more runs');
      return `"Not yet. I've ${runs} to make for the pantry first${why.storesNoBetter ? ', and the stores look no better than when I left' : ''}."`;
    },
    // a food trip made from Haven while the hold lasts (villager-objectives.js objDepart)
    sendHomeTripMade(vid, kind) {
      try {
        const rec = ((this.state.village || {}).sentHome || {})[vid];
        if (rec && rec.need === 'food' && PARTY_FOOD_WORK[kind]) rec.made = (rec.made || 0) + 1;
      } catch (e) { console.warn('[party] trip made', e && e.message); }
    },
    sendHome(vid) {
      const v = this.partyState();
      const member = this.inParty(vid);
      const follower = (v.followers || []).includes(vid);
      if (!member && !follower) return { ok: false, msg: 'They are not with you.' };
      const need = this.sendHomeNeed(vid);
      if (!need) return { ok: false, msg: 'Haven is not missing their work.' };
      const dname = this.displayName(vid);
      const owed = need === 'food' ? Math.min(SEND_HOME_RUNS_MAX, this.partyMissedTrips(vid)) : 0;
      if (member) {
        v.party = v.party.filter(id => id !== vid);
        try { if (this.clearRole) this.clearRole(vid); } catch (e) { console.warn('[party] home role', e && e.message); }
      }
      v.followers = (v.followers || []).filter(id => id !== vid);
      if (v.followMind) v.followMind[vid] = 0;
      v.sentHome = v.sentHome || {};
      v.sentHome[vid] = { need, owed, made: 0, storesDays: need === 'food' ? this.partyStoresDays(vid) : null, day: this.state.scholar.day };
      if (v.missedDawns) delete v.missedDawns[vid];
      // They know why they came home: a trip they had in mind while with you is
      // weighed again from Haven (a perception, as any news is to the brain).
      try {
        const o = this.objOf ? this.objOf(vid) : null;
        if (o && o.state === 'ready') { o.kind = 'idle'; o.state = 'idle'; }
        if (this.vbrainMarkPerception) this.vbrainMarkPerception(vid, 'sent_home');
      } catch (eP) { console.warn('[party] home pick', eP && eP.message); }
      // Their engagement from walking beside you runs out on its own (a part or two).
      const temp = this.npcTemper(vid);
      const what = need === 'sickroom' ? 'someone needs tending' : 'the pantry needs filling';
      const What = what.charAt(0).toUpperCase() + what.slice(1);
      const line = temp === 'prickly' || temp === 'bold' ? `"Fine. Somebody has to. ${What}."`
        : temp === 'warm' || temp === 'gentle' ? `"Of course. ${What}. Be careful out there."`
          : `"Right. ${What}. I'll see to it."`;
      let ref = dname;
      try { if (this.firstRef) ref = this.firstRef(vid); } catch (e) { console.warn('[party] home name', e && e.message); }
      this.say(`🏠 You send ${ref} home to help. ${line}`);
      v.sentHomeCount = (v.sentHomeCount || 0) + 1;
      try { this.tele('send_home', { vid, need, owed, was: member ? 'party' : 'follower' }); } catch (e) { console.warn('[party] home tele', e && e.message); }
      return { ok: true, msg: line, need };
    },

    npcLeavesParty(vid, reason) {
      const v = this.partyState();
      if (!this.inParty(vid)) return;
      v.party = v.party.filter(id => id !== vid);
      const dname = this.displayName(vid);
      const lines = {
        scared: `"I can't do this anymore. I'm sorry. I'm going back."`,
        angry: `"I'm done. Don't ask me why. You know why."`,
        goal: `"I need to handle something on my own. Don't wait up."`,
        trust: `"I don't trust you anymore. That's it. That's the whole reason."`,
      };
      this.say(`🚶 ${dname} leaves your party. ${lines[reason] || lines.goal}`);
      // The role they held goes with them (party-formal.js).
      try { if (this.clearRole) this.clearRole(vid); } catch (e) { console.warn('[party] leave role', e); }
      if (reason === 'angry' || reason === 'trust') this.bumpTrust(vid, -10);
    },

    // A party member leaves for a reason they can say (2026-12-17; the
    // formal party had no way out but death, betrayal or dismissal, and
    // npcLeavesParty was never called). The same causes as a pre-System
    // follower drifting off (followerCheck): trust fallen below the line it
    // took to join (partyTrustFloor), or terror (fear past 85). Not mid-
    // fight; a member planning betrayal stays (it wants proximity). People,
    // not dice: the check reads their trust and fear, nothing rolls.
    partyLeaveCheck() {
      if (!this.state.systemArrived) return [];
      if (this.tbfight && !this.tbfight.over) return [];
      const v = this.partyState();
      const trust = v.trust || {};
      const floor = this.partyTrustFloor ? this.partyTrustFloor() : 30;
      const out = [];
      for (const vid of [...(v.party || [])]) {
        let intent = null;
        try { intent = this.betrayalIntent ? this.betrayalIntent(vid) : null; } catch (e) { console.warn('[party] leave intent', e); }
        if (intent) continue;
        const t = trust[vid] === undefined ? 10 : trust[vid];
        let n = null;
        try { n = this.npcNeeds ? this.npcNeeds(vid) : null; } catch (e) { console.warn('[party] leave needs', e); }
        const why = t < floor ? 'trust' : (n && n.fear > 85) ? 'scared' : null;
        if (!why) continue;
        this.npcLeavesParty(vid, why);
        out.push({ vid, why });
        try { this.tele('party_leave', { vid, why }); } catch (e) { console.warn('[party] leave tele', e); }
      }
      return out;
    },

    // ---------- PRE-SYSTEM FOLLOWERS ----------
    // No UI. No cap. Just relationships. High trust + compatible goals.

    followerCheck() {
      const v = this.partyState();
      if (this.state.systemArrived) return; // post-System uses formal parties
      const fols = v.followers || [];
      if (fols.length >= 2) return;
      const trust = v.trust || {};
      for (const rid of (v.roster || [])) {
        if (rid === this.villagerId) continue;
        if (fols.includes(rid) || this.inParty(rid)) continue;
        // Sent home to help: not while that need lasts.
        if (this.sendHomeHolds(rid)) continue;
        // FOLLOWER THRESHOLD (longsim trust 2026-10-11): was 65 — unreachable
        // in the 6-day pre-System window through normal play (measured 0
        // volunteers in 8x30d competent sims, max day-6 trust 56), so the
        // "I'm coming with you" beat was dead in practice. 50 is the
        // 'friendly' band floor and sits above the 40 words-cap: deeds, not
        // just talk, earn a follower.
        if ((trust[rid] || 10) < 50) continue;
        if (this.npcGoal(rid) === 'alone') continue;
        // No roll (Steve 2026-12-17: "ver few things in this should be
        // 'dice3 driven"): a person's mind to come along grows each day by
        // how far their trust runs past the line and who they are
        // (migration.json followers), and at 1 they say so.
        const FC = ((((this.data || {}).migration) || {}).followers) || {};
        let temper = 'steady';
        try { temper = (this.npcTemper && this.npcTemper(rid)) || 'steady'; } catch (e) { console.warn('[party] follower temper', e && e.message); }
        const tf = (FC.temper || {})[temper] != null ? FC.temper[temper] : 1;
        v.followMind = v.followMind || {};
        v.followMind[rid] = (v.followMind[rid] || 0) + (FC.base || 0) * (1 + ((trust[rid] || 10) - 50) / 50) * tf;
        if (v.followMind[rid] >= 1) {
          v.followMind[rid] = 0;
          v.followers.push(rid);
          const dname = this.displayName(rid);
          const lines = [
            `"I'm coming with you." (No discussion. Just fact.)`,
            `"You shouldn't go out there alone. I'm coming."`,
            `"I want to see what's out there too. Lead on."`,
          ];
          this.say(`🚶 ${dname}: ${lines[Math.floor(Math.random() * lines.length)]}`);
          this.partySayCost(rid);
        }
      }
      // Followers drift off: trust cratered, or terror.
      for (const fid of [...(v.followers || [])]) {
        const t = (trust[fid] || 10);
        const n = this.npcNeeds(fid);
        if (t < 40 || (n && n.fear > 85)) {
          v.followers = v.followers.filter(id => id !== fid);
          this.say(`${this.displayName(fid)} hangs back. "I'll... catch up later." They don't.`);
        }
      }
    },

    // ---------- TRAVEL WITH PARTY ----------

    placePartyAtPlayer() {
      const v = this.partyState();
      v.positions = v.positions || {};
      const px = this.state.scholar.mx ?? 4, py = this.state.scholar.my ?? 4;
      let detail = null;
      try { detail = this.genDetail(this.map.px, this.map.py); } catch (e) {}
      const freeNear = () => {
        for (let r = 1; r <= 3; r++) {
          const opts = [];
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            const nx = px + dx, ny = py + dy;
            if (nx < 0 || nx > 8 || ny < 0 || ny > 8 || (nx === px && ny === py)) continue;
            if (detail) {
              const cell = detail[ny] && detail[ny][nx];
              if (cell && this.cellProps(cell).blocks) continue;
            }
            opts.push({ mx: nx, my: ny });
          }
          if (opts.length) return opts[Math.floor(Math.random() * opts.length)];
        }
        return { mx: px, my: py };
      };
      for (const vid of this.travelingWith()) {
        const spot = freeNear();
        v.positions[vid] = { mx: spot.mx, my: spot.my };
        // They're WITH you now — engaged, not wandering.
        this.setEngaged(vid, 3);
      }
    },

    // ---------- PARTY BANTER ----------
    // Members comment on things. They talk to each other, not just you.

    partyBanter(trigger) {
      const members = this.partyMembers();
      if (!members.length) return;
      if (Math.random() < 0.45) return; // not every time. restraint.
      const vid = members[Math.floor(Math.random() * members.length)];
      const dname = this.displayName(vid);
      const temp = this.npcTemper(vid);
      const pools = {
        travel: [
          `"Huh. Never been this way before."`,
          temp === 'cautious' ? `"This feels exposed. Let's not linger."` : `"Smell that? Something's different here."`,
          temp === 'bold' ? `"Finally. I was getting bored."` : `"Stay close, yeah?"`,
        ],
        combat: [
          `"Stay behind me!"`,
          temp === 'cautious' ? `"I didn't sign up for THIS."` : `"Come on then!"`,
          `"Watch its ${Math.random() < 0.5 ? 'left' : 'right'} side!"`,
        ],
        night: [
          `"I hate how quiet it gets."`,
          temp === 'warm' ? `"At least we're together."` : `"Eyes open."`,
        ],
        victory: [
          `"We make a good team."`,
          temp === 'dry' ? `"That was almost fun."` : `"Ha! Did you see that?!"`,
        ],
        food: [
          temp === 'practical' || temp === 'steady' ? `"We should ration this."` : `"I'm starving. Just saying."`,
        ],
      };
      const pool = pools[trigger];
      if (!pool || !pool.length) return;
      const line = pool[Math.floor(Math.random() * pool.length)];
      this.say(`💬 ${dname}: ${line}`);
      // Sometimes two members exchange a line. The party has its own life.
      if (members.length >= 2 && Math.random() < 0.3) {
        const other = members.find(id => id !== vid);
        const oname = this.displayName(other);
        const replies = [`"Agreed."`, `"You would say that."`, `"Ha!"`, `"...Yeah."`];
        this.say(`💬 ${oname}: ${replies[Math.floor(Math.random() * replies.length)]}`);
      }
    },

    // ---------- BETRAYAL ----------
    // Trust is not safety. Betrayal runs on personality + desperation +
    // opportunity. A high-trust backstab is MORE devastating, not less likely.

    // partyBetrayalState: per-traveler backstab state. RENAMED (break-it
    // 2026-10-08): the old name `betrayalState(vid)` was shadowed by
    // betrayal.js's betrayalState() (village plot/case state, no args, loaded
    // later) — every party call site got the SHARED village object instead of
    // per-vid state, so intent was global, evaluated never cached, and
    // betrayalCueCheck crashed on bs.cuesSeen.length (undefined).
    partyBetrayalState(vid) {
      const v = this.partyState();
      v.betray[vid] = v.betray[vid] || { intent: false, evaluated: false, suspicion: 0, cuesSeen: [] };
      return v.betray[vid];
    },

    // Do they plan to betray you? Evaluated on join, re-evaluated when desperate.
    betrayalIntent(vid, force) {
      const bs = this.partyBetrayalState(vid);
      if (bs.evaluated && !force) return bs.intent;
      bs.evaluated = true;
      const temp = this.npcTemper(vid);
      const goal = this.npcGoal(vid);
      const needs = this.npcNeeds(vid);
      let score = 0;
      // Personality: the cold and the hungry-eyed.
      if (temp === 'prickly') score += 25;
      if (temp === 'intense') score += 20;
      if (temp === 'restless') score += 10;
      if (temp === 'warm' || temp === 'gentle') score -= 30;
      if (temp === 'steady') score -= 10;
      // Goals: desperation and ambition.
      if (goal === 'survive') score += 25;
      if (goal === 'lead') score += 20;
      if (goal === 'escape') score += 10;
      if (goal === 'belong' || goal === 'protect' || goal === 'feed') score -= 20;
      // Desperation: a starving person does starving-person math.
      if (needs && (needs.hunger || 0) > 80) score += 25;
      if (needs && (needs.fear || 0) > 85) score += 10;
      // DARK: the malicious ones were already doing this math. The benign
      // ones never do — they're unsettling, not dangerous.
      const dark = this.npcDark ? this.npcDark(vid) : null;
      if (dark && dark.kind === 'malicious') score += 45;
      // NOTE: trust is deliberately NOT a factor. High trust doesn't protect you.
      // The System finds this hilarious.
      // NO COIN (dice census #8, 2026-12-17; Steve: "very few things in this
      // should be dice driven"): the score IS the person. Someone whose
      // temperament, goal, hunger and fear reach BETRAY_RESOLVE plans it;
      // below that they do not. A starving prickly survivor plans it; a warm
      // one who wants to belong never does.
      bs.score = score;
      bs.intent = score >= BETRAY_RESOLVE;
      return bs.intent;
    },

    reevaluateBetrayal() {
      // Desperation changes people. Re-check when the village is starving:
      // once a day each, while the pantry is low, they do the math again with
      // today's hunger and fear (betrayalIntent). No coin: the day's state
      // decides (dice census #8).
      const v = this.state.village;
      const pantryLow = (v.pantryKcal || 99999) < 2000;
      if (!pantryLow) return;
      const day = (this.state.scholar || {}).day || 0;
      for (const vid of this.travelingWith()) {
        const bs = this.partyBetrayalState(vid);
        if (bs.intent || bs.reevalDay === day) continue;
        bs.reevalDay = day;
        this.betrayalIntent(vid, true);
      }
    },

    // Is the moment right? Isolation + your weakness + something worth taking.
    betrayalOpportunity(vid) {
      // HAVEN COORD (fix 2026-10-07): haven is the tile with type 'haven'
      // (world center since the map rework) — never hardcode coordinates.
      let atHaven = false;
      try { const t = this.playerTile(); atHaven = !!(t && (t.type === 'haven' || t.isHaven)); } catch (e) {}
      if (atHaven) return 0; // too many witnesses at home
      const vpos = (this.state.village.positions || {});
      let witnesses = 0;
      for (const [rid, pos] of Object.entries(vpos)) {
        if (rid === vid || rid === this.villagerId) continue;
        if (!(this.state.village.roster || []).includes(rid)) continue;
        witnesses++;
      }
      if (witnesses > 1) return 0;
      let score = 50; // isolated is already tempting
      const hp = this.state.scholar.health || 100;
      if (hp < 60) score += 25;
      if (hp < 30) score += 15;
      // What's in your pack? Worth killing for?
      const inv = this.state.scholar.inventory || [];
      const foodUnits = inv.filter(i => i.kcal > 0).reduce((a, i) => a + (i.units || 1), 0);
      if (foodUnits >= 5) score += 15;
      if (witnesses === 0) score += 10;
      return Math.min(100, score);
    },

    // Warning signs. NOT from the trust meter — from watching.
    // Observant/social player intelligences pick these up more often.
    // NO COIN (dice census, 2026-12-18): a plotter gives themself away when
    // they are alone with you weighing the moment (betrayalOpportunity above
    // 0) and do not strike; a composed one (cautious, withdrawn, sardonic,
    // steady) only once the moment is good (CUE_COMPOSED). One cue a day
    // each. The cue is what they are doing: a rock when you are hurt, your
    // pack when you carry food, else the treeline or a wish to split up.
    // You see it when your mind is sharp, when it is blatant (asking twice,
    // the rock, splitting up), or once you have caught them at it before.
    betrayalCueCheck() {
      const day = (this.state.scholar || {}).day || 0;
      for (const vid of this.travelingWith()) {
        const bs = this.partyBetrayalState(vid);
        if (!bs.intent || bs.cuesSeen.length >= 3 || bs.cueDay === day) continue;
        const opp = this.betrayalOpportunity(vid);
        if (opp <= 0) continue;
        const tm = this.npcTemper(vid);
        if ((tm === 'cautious' || tm === 'withdrawn' || tm === 'sardonic' || tm === 'steady') && opp < CUE_COMPOSED) continue;
        const dname = this.displayName(vid);
        const cues = [
          `${dname} has been watching your pack a little too closely.`,
          `${dname} keeps checking the treeline — not for monsters. For witnesses.`,
          `${dname} asked what's in your pack. Twice. Casually.`,
          `You catch ${dname} weighing something in their hand. A rock. They put it down when you look.`,
          `${dname} suggested splitting up. "Cover more ground." Alone. In the woods.`,
        ];
        const sc = this.state.scholar || {};
        const food = (sc.inventory || []).filter(i => i && i.kcal > 0).reduce((a, i) => a + (i.units || 1), 0);
        const want = [];
        if ((sc.health || 100) < 60) want.push(3);
        if (food >= 5) want.push(0, 2);
        const idx = want.concat([1, 4, 0, 2, 3]).find(i => !bs.cuesSeen.includes(i));
        if (idx == null) continue;
        bs.cuesSeen.push(idx);
        bs.cueDay = day;
        bs.suspicion = Math.min(100, bs.suspicion + 30);
        const sharp = this.playerSharp ? this.playerSharp() : false;
        if (sharp || idx === 2 || idx === 3 || idx === 4 || (bs.cuesNoticed || 0) > 0) {
          bs.cuesNoticed = (bs.cuesNoticed || 0) + 1;
          this.say(`👁 ${cues[idx]} (Something feels off.)`);
        }
      }
    },

    playerSharp() {
      // Observant/social intelligence notices betrayal cues.
      // Check abilities and cognitive style.
      try {
        if (this.giftOn('night_eyes') || this.giftOn('eyes_in_back')) return true;
      } catch (e) {}
      return false;
    },

    // The NPC strikes. No more warnings.
    // opts.reason: 'cold' (calculated betrayal — the default), 'snap' (cornered
    // and desperate, e.g. the intimidate breaking point: no arithmetic, just
    // terror with hands), 'rage' (provoked swing, e.g. a bold villager pushed
    // too far: fury, not calculation).
    npcBetrays(vid, opts) {
      opts = opts || {};
      if (this.tbfight) return; // not mid-fight
      const v = this.partyState();
      const dname = this.displayName(vid);
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      if (opts.reason === 'snap') {
        // Cornered swing: there is no plan here. Don't narrate one.
        this.say(`🔪 ${dname} isn't thinking anymore. No plan in their eyes — just the corner you backed them into.`);
        this.say(`${dname}: ${pick([
          `"GET OFF — GET AWAY FROM ME!"`,
          `"I can't — I can't do this anymore!"`,
          `"You did this. YOU did this."`,
        ])}`);
      } else if (opts.reason === 'rage') {
        // Provoked swing: fury, not math.
        this.say(`🔪 ${dname}'s control snaps. Not calculation — fury.`);
        this.say(`${dname}: ${pick([
          `"You wanted a fight? HERE'S your fight."`,
          `"I've had ENOUGH of you."`,
          `"Come on, then. COME ON."`,
        ])}`);
      } else {
        this.say(`🔪 ${dname}'s expression changes. Not anger — arithmetic.`);
        const lines = [
          `"Nothing personal. I need what's in your pack more than you do."`,
          `"You should've seen this coming. That's the worst part — you COULD have."`,
          `"The System loves a betrayal arc. I'm just giving the audience what they want."`,
        ];
        this.say(`${dname}: ${pick(lines)}`);
      }
      // The one they spoke of it with moves too (C42).
      const partner = opts.partner || null;
      if (partner) this.say(`🔪 ${this.displayName(partner)} is already moving. They planned this together.`);
      // They're out of the party. They're a hostile now.
      v.party = (v.party || []).filter(id => id !== vid && id !== partner);
      v.followers = (v.followers || []).filter(id => id !== vid && id !== partner);
      if (partner && v.pact) v.pact = null;
      this.startBetrayalCombat(vid, { aggressor: 'npc', partner });
    },

    // YOU strike first. The classic MMO move.
    playerAttacks(vid) {
      if (this.over) return false; // the dead don't start fights
      if (this.tbfight) { this.say('Not in the middle of a fight.'); return false; }
      const v = this.partyState();
      const dname = this.displayName(vid);
      const wasParty = this.inParty(vid);
      const wasFollower = this.isFollower(vid);
      this.say(`⚔ You turn on ${dname}.`);
      const lines = [
        `No warning. That's the point.`,
        `Your hands move before your conscience catches up.`,
        `They see it in your face a half-second before. Too late.`,
      ];
      this.say(lines[Math.floor(Math.random() * lines.length)]);
      v.party = (v.party || []).filter(id => id !== vid);
      v.followers = (v.followers || []).filter(id => id !== vid);
      this._betrayAggressor = 'player';
      this._betrayVictimWasParty = wasParty || wasFollower;
      // THE LEDGER (audit 2026-10-14): turning on someone who walked with
      // you is a betrayal on the record — the Table's 'betrayed' signal
      // (table.js tableBranch, ledger.js endingFrame) had no writer. Attacking
      // a villager outside your party is assault, not betrayal: not counted.
      if (wasParty || wasFollower) {
        try { if (this.ledgerAdd) this.ledgerAdd('betrayed', 1); } catch (e) { console.warn('ledgerAdd betrayed failed', e); }
      }
      this.startBetrayalCombat(vid, { aggressor: 'player' });
      return true;
    },

    // Betrayal combat: no monster. You, the betrayer, and whoever's still loyal.
    startBetrayalCombat(vid, opts) {
      opts = opts || {};
      const s = this.state.scholar;
      const px = s.mx ?? 4, py = s.my ?? 4;
      const vp = this.vpOf(vid);
      const detail = this.genDetail(this.map.px, this.map.py);
      const blocked = (x, y) => {
        const cell = detail[y] && detail[y][x];
        return this.cellProps(cell).blocks;
      };
      // BETRAYAL SPAWN (Steve 2026-10-06): every fighter gets their OWN tile.
      // Same stacking bug class as the uprising fix (justice.js ff9daaf): the
      // old code called freeSpotNear fresh per fighter with the same anchor
      // and no occupancy tracking, so the betrayer and every loyal party
      // member stacked on ONE tile. Door tiles are never spawn points: the
      // door is the player's way out, it stays clear.
      const taken = new Set([px + ',' + py]);
      const freeSpotNear = (cx, cy) => {
        for (let r = 1; r <= 4; r++) {
          for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx < 0 || nx > 8 || ny < 0 || ny > 8 || taken.has(nx + ',' + ny)) continue;
            const cell = detail[ny] && detail[ny][nx];
            if (cell === 'door') continue; // the escape stays clear
            if (!blocked(nx, ny)) { taken.add(nx + ',' + ny); return { x: nx, y: ny }; }
          }
        }
        // No free tile in range: ring-offset fallback so fighters never stack.
        const fb = { x: Math.max(0, Math.min(8, cx + taken.size)), y: Math.max(0, Math.min(8, cy)) };
        taken.add(fb.x + ',' + fb.y);
        return fb;
      };
      const fighters = [];
      fighters.push({
        key: 'p', kind: 'player', name: 'You', emoji: '🧑',
        hp: s.health, maxHp: this.maxHealth ? this.maxHealth() : 100,
        speed: this.playerSpeed(), mx: px, my: py,
        alive: true, fled: false, moveLeft: 0, acted: false, aimed: false,
      });
      const temp = this.npcTemper(vid);
      const betrayer = this.tbHumanFighter(vid, 'hostile', freeSpotNear(px + 2, py), {
        ai: temp === 'bold' ? 'brave' : temp === 'cautious' ? 'cautious' : 'brave', betrayal: true,
      });
      if (!betrayer) return null;
      fighters.push(betrayer);
      // C42: a partner in it strikes beside them, on your other side.
      let second = null;
      if (opts.partner && opts.partner !== vid) {
        const t2 = this.npcTemper(opts.partner);
        second = this.tbHumanFighter(opts.partner, 'hostile', freeSpotNear(px - 2, py), {
          ai: t2 === 'cautious' ? 'cautious' : 'brave', betrayal: true,
        });
        if (second) fighters.push(second);
      }
      for (const pid of this.partyMembers()) {
        if (pid === vid || (second && pid === opts.partner)) continue;
        const ally = this.tbHumanFighter(pid, 'villager', freeSpotNear(px - 1, py + 1));
        if (ally) fighters.push(ally);
      }
      this.tbPlaceHumans(fighters, 8);
      if (!fighters.includes(betrayer)) return null;
      // FLAG HYGIENE (flesh-out loop 2026-10-07): this fight bypasses
      // startCombat — reset per-fight combat flags or the last fight's
      // rage/trade/debt would leak in for free.
      // STALE CHORUS (break-it persistence 2026-10-09, sibling sweep): same
      // bypass class — a belltoad pack left over from a previous fight must
      // not answer the call in the betrayal fight's round 2.
      this.resetPerFightFlags();
      this._pendingPack = null;
      this.tbfight = {
        fighters,
        order: (globalThis.Scattering.combat || {}).turnOrder
          ? globalThis.Scattering.combat.turnOrder(fighters)
          : fighters.map(f => f.key),
        turnIdx: 0, round: 1,
        over: false, result: null,
        betrayal: true, betrayer: vid, aggressor: opts.aggressor || 'npc',
        betrayers: second && fighters.includes(second) ? [vid, opts.partner] : [vid],
      };
      try { this.villageEvent('betrayal'); } catch (e) {}
      // WITNESSED DUEL (brawler loop 2026-10-10): the challenge dare
      // (war_cry.challenge) promised a witnessed, non-lethal bout "when
      // hands are thrown." An outstanding dare (memory 'you_challenged',
      // <=3 days old) against this betrayer gives the fight TERMS:
      // witnessed, to yield. Mark it so the aftermath honors the terms —
      // and so breaking them (a killing) has teeth. The dare is the
      // player's to spend: it resolves when the duel does.
      let duel = null;
      try {
        const mems = ((((this.state || {}).village || {}).memory || {})[vid]) || [];
        const day = ((this.state || {}).scholar || {}).day || 0;
        const dare = mems.filter(m => m && m.t === 'you_challenged' && day - (m.day || 0) <= 3).pop();
        if (dare) duel = { challenged: vid, day: dare.day };
      } catch (e) {}
      if (duel) {
        this.tbfight.duel = duel;
        const dname = this.displayName(vid);
        this.say(`🤝 THE DARE STANDS. You challenged ${dname} in front of everyone — witnessed, to yield, non-lethal. The village is watching. Hold to the terms.`);
        try { this.remember(vid, 'duel_terms', 'fighting you under the challenge terms: witnessed, to yield'); } catch (e) {}
      }
      // The opening is an ATTACK, not a murder — the outcome isn't known yet.
      // If it becomes a killing, the aftermath upgrades the village's read.
      try { this.observe(opts.aggressor === 'player' ? 'attack' : 'fight', { target: vid }); } catch (e) {}
      this.say(`⚔ BETRAYAL. ${opts.aggressor === 'player' ? 'You started this.' : 'They started this.'} Turn-based now.`);
      this.sysSay(opts.aggressor === 'player'
        ? 'OH!!! THE PLAYER IS DOING A MURDER!!! The audience is LOSING ITS MIND!!!'
        : 'BETRAYAL ARC!!! We CALLED it!!! The gamblers who bet on treachery are RICH!!!');
      this.audioEvent('combatStart');
      // Seed aftermath context at combat START so flee outcomes still resolve.
      this._lastBetrayal = {
        betrayer: vid, aggressor: opts.aggressor || 'npc',
        witnesses: fighters.filter(x => x.kind === 'villager' && x.alive).map(x => x.villagerId),
        betrayerDead: false, duel: duel,
      };
      this.tbfight.turnIdx = -1;
      // OPENING TURNS (same as startCombat): if the betrayer is faster than
      // you, they open — run AI turns until it's your turn. Without this the
      // fight soft-locks on "Not your turn" forever (r36: same stall class as
      // the uprising, which froze the sim's day clock).
      this.tbBeginTurn(); // no-op until a turn lands; tbAdvance calls it on arrival
      if (!this.tbIsPlayerTurn()) {
        this.tbGo();
      }
      return this.tbfight;
    },

    // WITNESSED DUEL (brawler loop 2026-10-10): the dare is spent once the
    // duel resolves (yield or death). Remove the outstanding 'you_challenged'
    // entry so a stale dare can't bless a second fight — and record how the
    // bout actually ended. On flee/routed the dare stands (hands thrown, but
    // the bout went unanswered).
    _duelResolveDare(duel) {
      if (!duel || !duel.challenged) return;
      try {
        const v = this.state.village || {};
        const mems = (v.memory || {})[duel.challenged] || [];
        v.memory[duel.challenged] = mems.filter(m => !(m && m.t === 'you_challenged' && (m.day || 0) === duel.day));
        this.remember(duel.challenged, 'duel_fought', 'the challenge dare was answered under the terms');
      } catch (e) {}
    },

    // Aftermath: who saw, who tells, what it costs.
    betrayalAftermath() {
      const f = this._lastBetrayal;
      if (!f) return;
      const v = this.state.village;
      const betrayer = f.betrayer, aggressor = f.aggressor;
      const bname = this.displayName(betrayer);
      // Witnesses: surviving loyal party members who were in the fight.
      const witnesses = (f.witnesses || []).filter(id => (v.roster || []).includes(id));
      if (aggressor === 'player') {
        // DEAD vs ALIVE is the whole story: a fled or yielded victim is a
        // living witness, not a corpse. The journal must never confess to a
        // killing that didn't happen — it contradicts the fight two lines up.
        const dead = !!f.betrayerDead;
        const playerFled = !!f.playerFled;
        if (playerFled) {
          // FLEE TRUTH (brawler loop 2026-10-08): YOU ran. The victim is
          // alive, in the village, and will tell it first. The old code
          // narrated the victim fleeing and the journal lied about beating
          // them until they ran — when it was you who ran.
          this.say(`You ran. ${bname} is still there — alive, in the village. They'll tell it first, and they'll tell it loud.`);
          if (witnesses.length) {
            this.seedGossip('attack', { honest: -25, generous: -20, brave: -8, competent: -2 }, witnesses);
            this.say(`They saw you start it — and run from it. ${witnesses.map(id => this.displayName(id)).join(', ')} saw. The village will hear.`);
          } else {
            try {
              if (this.journalNote) this.journalNote('people', betrayer, `I started a fight with ${bname} and ran. They'll tell it first.`);
            } catch (e) {}
          }
        } else if (witnesses.length) {
          if (dead) {
            this.seedGossip('murder', this.murderDims(betrayer), witnesses);
            this.say(`They saw. ${witnesses.map(id => this.displayName(id)).join(', ')} saw what you did. The village will hear.`);
          } else {
            // Assault, not murder — and the victim is alive to tell it themselves.
            this.seedGossip('attack', { honest: -25, generous: -20, brave: 5, competent: 0 }, witnesses);
            this.say(`They saw what you did to ${bname} — and ${bname} is alive to tell it. The village will hear.`);
          }
        } else if (dead) {
          // No witnesses. But the journal knows.
          v.unsolved = v.unsolved || [];
          v.unsolved.push({ who: betrayer, day: this.state.scholar.day });
          this.say(`${bname} is gone. No one saw. The woods keep your secret — for now.`);
          try {
            if (this.journalNote) this.journalNote('people', betrayer, `I killed them. No witnesses. I don't want to write why.`);
          } catch (e) {}
        } else {
          // No witnesses — but the victim ran, alive. They know what you did.
          // The village will notice the absence; you know exactly why.
          this.say(`${bname} ran. No one saw it happen — but THEY did. They're out there now, and they know exactly what you did.`);
          try {
            if (this.journalNote) this.journalNote('people', betrayer, `They got away. I beat them until they ran. If they talk, the village hears it from them first.`);
          } catch (e) {}
        }
        // Everyone's trust in you takes a hit once gossip spreads — handled by gossip dims.
        // Immediate: surviving party members lose trust NOW.
        for (const wid of witnesses) this.bumpTrust(wid, -25);
      } else {
        // NPC betrayed you. You survived (or your party killed them).
        if (witnesses.length) {
          this.seedGossip('betrayed', { honest: -5, competent: -10 }, witnesses);
          this.say(`The village hears how ${bname} turned on you. "You bring killers into your party," someone mutters.`);
          for (const wid of witnesses) this.bumpTrust(wid, -8);
        }
      }
      // The betrayer is dead or fled — clean up betrayal state.
      if (v.betray) delete v.betray[betrayer];
      this._lastBetrayal = null;
      this._betrayAggressor = null;
    },

    // ---------- LURE ----------
    // "Hey, I found something in the woods. Come see." Is it real? Or a trap?

    lureCheck() {
      const v = this.partyState();
      // One lure at a time, and it passes (w11 2026-12-24; it was never
      // cleared, so a run saw one lure at most): at the next dawn, or once
      // the one who asked is no longer with you (left the party, left Haven,
      // died). Their days at Haven then count again from nothing.
      // HAVEN COORD (fix 2026-10-07): tile type, not coordinates.
      let atHaven = false;
      try { const t = this.playerTile(); atHaven = !!(t && (t.type === 'haven' || t.isHaven)); } catch (e) {}
      if (v.lure) {
        const L = v.lure;
        const with_ = this.travelingWith().includes(L.vid);
        // You went out alone with them: not a no. Out with the whole party
        // around you is not what they asked ("Just us"): still a no.
        if (!atHaven && with_ && this.betrayalOpportunity(L.vid) > 0) L.went = true;
        if (((this.state.scholar || {}).day || 0) > L.day || !with_) {
          delete v.lure;
          // TOLD NO (lead 2026-12-24: one plotter asked 38 times in a run):
          // each day you stayed at Haven instead, they grow warier and wait
          // twice as long; after the third no they stop asking and think it
          // over (betrayalIntent re-read from who they are today). If their
          // reasons hold, the plot lives on without the invitation: the
          // strike still needs you away from Haven (betrayalSweep).
          if (!L.went && with_) {
            const bs = this.partyBetrayalState(L.vid);
            bs.lureNos = (bs.lureNos || 0) + 1;
            bs.lureWait = (bs.lureWait || this.lurePatience(L.vid)) * 2;
            if (bs.lureNos >= LURE_NOS) { bs.lureDone = true; this.betrayalIntent(L.vid, true); }
          }
        } else return;
      }
      if (!atHaven) return;
      // PATIENCE (no coin): at Haven there are too many eyes. Each day a
      // plotter spends at Haven with you counts; at lurePatience days they
      // ask you somewhere alone. The line is what is on their mind: an
      // empty pantry (a cache), their own nerves (air), else something found.
      const day = this.state.scholar.day || 0;
      for (const vid of this.travelingWith()) {
        const bs = this.partyBetrayalState(vid);
        if (!bs.intent || bs.lureDone) continue;
        if (bs.lureDay !== day) { bs.lureDay = day; bs.lureDays = (bs.lureDays || 0) + 1; }
        // Never sooner than they waited the first time (not a timer: a
        // hungrier day later does not shorten the wait).
        if (bs.lureDays < Math.max(this.lurePatience(vid), bs.lureWait || 0)) continue;
        bs.lureWait = Math.max(bs.lureWait || 0, bs.lureDays);
        bs.lureDays = 0;
        const dname = this.displayName(vid);
        const lures = [
          `"Hey — I found something in the woods. Come see? Just us."`,
          `"There's a cache out there, I'm sure of it. Help me carry it back?"`,
          `"Walk with me? I need air. And... I want to show you something."`,
        ];
        let li = 0;
        try { if ((this.pantryDaysEstimate ? this.pantryDaysEstimate() : 99) < 3) li = 1; } catch (e) { console.warn('[party] lure pantry', e); }
        const tm = this.npcTemper(vid);
        if (li === 0 && (tm === 'anxious' || tm === 'withdrawn' || tm === 'restless')) li = 2;
        v.lure = { vid, day };
        this.say(`🪤 ${dname}: ${lures[li]}`);
        // Asked before: the line lets you notice they keep asking, and
        // names nothing more than that.
        const fn = dname.split(' ')[0];
        this.say(bs.lureNos ? `(${fn} asks again if you'll come out alone. Go with ${fn}, or stay at Haven.)` : `(Go out with ${fn}, or stay at Haven.)`);
        break;
      }
    },

    // lurePatience(vid): days at Haven with you before this plotter lures
    // you out: the bold, the intense, the prickly and the malicious sooner;
    // the careful and the kind later; a starving one a day sooner.
    lurePatience(vid) {
      const t = this.npcTemper(vid);
      let p = LURE_PATIENCE;
      if (t === 'bold' || t === 'intense' || t === 'prickly') p -= 1;
      if (t === 'cautious' || t === 'anxious' || t === 'warm' || t === 'gentle') p += 1;
      const dark = this.npcDark ? this.npcDark(vid) : null;
      if (dark && dark.kind === 'malicious') p -= 1;
      const n = this.npcNeeds(vid) || {};
      if ((n.hunger || 0) > 80) p -= 1;
      return Math.max(1, p);
    },

    // ---------- OPPORTUNITY SWEEP ----------
    // Called on travel arrival and batch turns. The world does its math.

    betrayalSweep() {
      if (this.tbfight) return; // never interrupt an active fight
      // WHAT THEY SAW (dice census #8): the sweep used to run on 30% of batch
      // turns, a coin. Now it runs when the scene changed: a new day, a new
      // node, your health or your pack crossing a line they would weigh, or
      // the number of eyes around you. Nothing new to see, nothing to decide.
      try {
        const s = this.state.scholar || {};
        const hp = s.health || 100;
        const inv = s.inventory || [];
        const food = inv.filter(i => i && i.kcal > 0).reduce((a, i) => a + (i.units || 1), 0);
        let eyes = 0;
        try { eyes = ((this.witnesses && this.witnesses(6)) || []).length; } catch (e) { eyes = 0; }
        const sig = [s.day || 0, (this.map || {}).px, (this.map || {}).py, hp < 30 ? 2 : hp < 60 ? 1 : 0, food >= 5 ? 1 : 0, Math.min(2, eyes)].join('|');
        const pv = this.partyState();
        if (pv.sweepSig === sig) return;
        pv.sweepSig = sig;
      } catch (e) { console.warn('[party] sweep scene', e); }
      this.reevaluateBetrayal();
      // The pact first: on the sweep two speak of it, that is what you see,
      // not a lone cue from either of them (betrayalPactCheck sets cueDay).
      const pactNow = this.betrayalPactCheck();
      this.betrayalCueCheck();
      this.lureCheck();
      // Does anyone strike?
      for (const vid of this.travelingWith()) {
        const bs = this.partyBetrayalState(vid);
        if (!bs.intent) continue;
        const opp = this.betrayalOpportunity(vid);
        // NERVE (dice census #8; was a 50% coin past opportunity 70): the
        // moment has to be good enough for who they are. The bold and the
        // starving move on a worse moment; the careful wait for a better one.
        if (opp >= 70 && opp + this.betrayalNerve(vid) >= BETRAY_STRIKE) {
          // A pact spoken of on an earlier sweep (the tell came first): the
          // partner strikes with them. Spoken of only now: no tell yet, alone.
          const partner = pactNow ? null : this.betrayalPartner(vid);
          this.npcBetrays(vid, partner ? { partner } : undefined);
          return; // one betrayal at a time. obviously.
        }
      }
    },

    // betrayalPactCheck (C42; Steve 2026-12-28, two traitors striking
    // together: "Yes, with a tell beforehand."): two people walking with you who both plan it and
    // hold nothing much against each other (PACT_GRUDGE) speak of it, and you
    // see them do it: the tell. Recorded once (partyState().pact). Returns
    // true when the pact was spoken of on this sweep. No roll: who they are
    // and who walks with you decide.
    betrayalPactCheck() {
      const pv = this.partyState();
      const day = ((this.state || {}).scholar || {}).day || 0;
      if (pv.pact && this.betrayalPartner(pv.pact.a)) return false;
      pv.pact = null;
      const plotters = this.travelingWith().filter(id => this.partyBetrayalState(id).intent);
      for (let i = 0; i < plotters.length; i++) for (let j = i + 1; j < plotters.length; j++) {
        const a = plotters[i], b = plotters[j];
        let g = 0;
        try { g = Math.max(this.grievanceBetween(a, b), this.grievanceBetween(b, a)); } catch (e) { console.warn('[party] pact grievance', e); continue; }
        if (g >= PACT_GRUDGE) continue;
        pv.pact = { a, b, day };
        for (const id of [a, b]) { const bs = this.partyBetrayalState(id); bs.suspicion = Math.min(100, (bs.suspicion || 0) + 30); bs.cueDay = day; }
        this.say(`👁 ${this.displayName(a)} and ${this.displayName(b)} fall a few steps behind, heads together. They stop talking when you look back, and both glance at your pack.`);
        return true;
      }
      return false;
    },

    // betrayalPartner(vid): the one vid spoke of it with, while both still
    // walk with you and both still plan it; else null.
    betrayalPartner(vid) {
      const pact = this.partyState().pact;
      if (!pact || (pact.a !== vid && pact.b !== vid)) return null;
      const other = pact.a === vid ? pact.b : pact.a;
      const tw = this.travelingWith();
      if (!tw.includes(vid) || !tw.includes(other)) return null;
      if (!this.partyBetrayalState(vid).intent || !this.partyBetrayalState(other).intent) return null;
      return other;
    },

    // betrayalNerve(vid): how much worse a moment this person will take.
    betrayalNerve(vid) {
      const temp = this.npcTemper(vid);
      const needs = this.npcNeeds(vid) || {};
      let n = 0;
      if (temp === 'bold' || temp === 'intense' || temp === 'prickly') n += 10;
      if (temp === 'cautious' || temp === 'anxious' || temp === 'warm' || temp === 'gentle') n -= 10;
      if ((needs.hunger || 0) > 80) n += 10;
      if ((needs.fear || 0) > 85) n -= 5;
      const dark = this.npcDark ? this.npcDark(vid) : null;
      if (dark && dark.kind === 'malicious') n += 10;
      return n;
    },

    // ---------- UI HELPERS ----------

    partyButtonHtml(vid) {
      const v = this.partyState();
      const sys = !!this.state.systemArrived;
      let html = '';
      if (!sys) {
        // Pre-System: no formal party. But you can see who's following you.
        if (this.isFollower(vid)) {
          html += ` <span class="small" style="opacity:.8">🚶 following you</span>`;
          if (this.partyCostLine(vid)) html += ` <button class="btn sm ghost" data-act="sendHome">🏠 Send home to help</button>`;
        }
        return html;
      }
      if (!v.partyUnlocked) return html;
      if (this.inParty(vid)) {
        const word = this.standWord ? this.standWord(vid) : '';
        html += ` <span class="small" style="opacity:.8">👥 in your party${word ? ' · out there: ' + word : ''}</span>`;
        if (this.partyCostLine(vid)) html += ` <button class="btn sm ghost" data-act="sendHome">🏠 Send home to help</button>`;
        html += ` <button class="btn sm ghost" data-act="dismissParty">🚶 Ask to leave</button>`;
        // NOTE: no Attack button here anymore — attack lives on the person
        // card as a deliberate two-tap action. No duplication.
      } else if ((v.roster || []).includes(vid)) {
        // NOTE: no Invite button — invites happen in conversation
        // ("Want to come with me?"), discovered via the System unlock.
        // If the party is full, say so quietly.
        if (this.partyFull()) html += ` <span class="small" style="opacity:.8">👥 party full (${this.partyCap()}/${this.partyCap()})</span>`;
      }
      return html;
    },

    partyHud() {
      if (!this.partyUnlocked()) return '';
      const n = this.partyMembers().length;
      const names = this.partyMembers().map(id => this.displayName(id).split(' ')[0]).join(', ');
      // PARTY PANEL (Steve 2026-10-09): the chip is a toggle — tap to expand
      // the member-status popover. Wired via a delegated [data-partychip]
      // listener in app.js (survives re-renders).
      const chip = `<span class="small" data-partychip="1" style="opacity:.8;cursor:pointer" title="${names ? 'With you: ' + names + ' — tap for status' : 'No companions'}">👥 ${n}/${this.partyCap()}</span>`;
      return `<span style="position:relative;display:inline-block">${chip}${this.partyPanelHTML()}</span>`;
    },

    togglePartyPanel() {
      partyPanelOpen = !partyPanelOpen;
      return partyPanelOpen;
    },

    isPartyPanelOpen() { return partyPanelOpen; },

    // partyMemberStatus: the truth about one member, for the panel.
    // Out of combat: persistent villager state (v.health default 100, cap
    // 100 — heal caps there, hurtVillager floors at 0). In combat: the live
    // fighter's HP — that's what's real while steel is out.
    partyMemberStatus(vid) {
      const v = (this.state || {}).village || {};
      let hp = (v.health || {})[vid];
      let maxHp = Math.max(100, Math.round(hp || 0)); // someone sound reads whole; a bigger body reads bigger, never as a hurt one
      try {
        const tf = this.tbfight;
        if (tf && tf.fighters) {
          const f = tf.fighters.find(x => x.villagerId === vid && (x.kind === 'villager' || x.kind === 'player'));
          if (f && f.hp != null) { hp = f.hp; maxHp = f.maxHp || 100; }
        }
      } catch (e) {}
      if (hp == null || hp === undefined) hp = 100;
      hp = Math.max(0, Math.round(hp));
      const sick = ((v.sick || {})[vid]) || null;
      const cond = hp <= 20 ? 'critical' : hp < 50 ? 'hurt' : 'ok';
      return { vid, name: this.displayName(vid), hp, maxHp, sick, cond };
    },

    _pesc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },

    // partyPanelHTML: the popover. Compact rows — name (displayName, so
    // knowledge-gating holds), honest HP bar + number, condition icons from
    // REAL tracked state only (v.sick; hp-derived hurt/critical). No invented
    // conditions. Empty when the toggle is off.
    partyPanelHTML() {
      if (!partyPanelOpen || !this.partyUnlocked()) return '';
      const members = this.partyMembers();
      if (!members.length) {
        return `<div class="party-pop"><div class="pp-title">👥 Party <span class="pp-x" data-partychip="1" title="close">✕</span></div>` +
          `<div class="pp-empty">No companions. Invite someone from their person card.</div></div>`;
      }
      const rows = members.map(id => {
        const m = this.partyMemberStatus(id);
        const frac = Math.max(0, Math.min(1, m.hp / (m.maxHp || 1)));
        const icons = [];
        if (m.sick) icons.push(`<span title="${this._pesc(m.sick.name || 'sick')}">🤒</span>`);
        if (m.cond === 'critical') icons.push(`<span title="critical — ${m.hp} HP">🆘</span>`);
        else if (m.cond === 'hurt') icons.push(`<span title="hurt">🩸</span>`);
        const sickLine = m.sick ? `<div class="pp-sick">🤒 ${this._pesc(m.sick.name || 'sick')}</div>` : '';
        return `<div class="pp-row${m.cond === 'critical' ? ' pp-crit' : ''}">` +
          `<span class="pp-name">${this._pesc(m.name)}</span>` +
          `<span class="pp-hpbar${m.cond !== 'ok' ? ' low' : ''}"><span style="width:${Math.round(frac * 100)}%"></span></span>` +
          `<span class="pp-hp">${m.hp}</span>` +
          `<span class="pp-cond">${icons.join('')}</span></div>${sickLine}`;
      }).join('');
      return `<div class="party-pop"><div class="pp-title">👥 Party <span class="pp-x" data-partychip="1" title="close">✕</span></div>${rows}</div>`;
    },

    // allyStripHTML: in-combat ally awareness, called from the combat UI.
    // Same visual language as the enemy line (name + cc-hpbar). Downed allies
    // read clearly — greyed with ✖, never silently dropped.
    allyStripHTML() {
      const tf = this.tbfight;
      if (!tf || !tf.fighters) return '';
      const allies = tf.fighters.filter(f => f.kind === 'villager' && f.villagerId);
      if (!allies.length) return '';
      const rows = allies.map(f => {
        const frac = Math.max(0, Math.min(1, (f.hp || 0) / (f.maxHp || 1)));
        const down = !f.alive || (f.hp || 0) <= 0;
        // Wounded/dying must read clearly: down > critical(<=25%) > hurt(<50%).
        const mark = down ? ' ✖' : (frac <= 0.25 ? ' 🆘' : (frac < 0.5 ? ' 🩸' : ''));
        return `<span class="cs-ally${down ? ' down' : ''}">${this._pesc(f.emoji || '🧍')} ${this._pesc(f.name || 'ally')}` +
          ` <span class="cc-hpbar"><span style="width:${Math.round(frac * 100)}%"></span></span>${mark}</span>`;
      }).join(' · ');
      return `🛡 ${rows}`;
    },

    // partyRows(): the panel and the ally strip as data, for the play loop's
    // screens (playloop-fight.js). In a fight: every villager on your side,
    // the fallen too (allyStripHTML's set), health from the live fighter.
    // Out of one: the party (partyPanelHTML's set: unlocked, members). Each
    // row: partyMemberStatus plus what they carry (seShown) and whether they
    // are down; sickness by its diagnosed name only, else 'sick'.
    partyRows() {
      const tf = this.tbfight;
      const fighting = !!(tf && tf.fighters && !tf.over);
      let ids;
      if (fighting) ids = tf.fighters.filter(f => f.kind === 'villager' && f.villagerId).map(f => f.villagerId);
      else ids = this.partyUnlocked && this.partyUnlocked() ? this.partyMembers() : [];
      return [...new Set(ids)].map(vid => {
        const m = this.partyMemberStatus(vid);
        const f = fighting ? tf.fighters.find(x => x.kind === 'villager' && x.villagerId === vid) : null;
        const person = this.getPerson ? this.getPerson(vid) : null;
        let statuses = [];
        try { statuses = this.seShown ? this.seShown(f || person || null).slice() : []; } catch (e) { console.warn('[party] rows statuses', e); }
        const down = !!(f && (!f.alive || (f.hp || 0) <= 0));
        const sick = m.sick ? (m.sick.diagnosed || 'sick') : null;
        // Their role in a named party (party-formal.js; the classic card's chip), read, never made.
        const rk = ((this.state.village || {}).partyRoles || {})[vid] || null;
        const rd = rk && this.roleBonus ? this.roleBonus(rk) : null;
        return { vid, key: f ? f.key : null, name: m.name, hp: m.hp, maxHp: m.maxHp, cond: down ? 'down' : m.cond, sick, statuses, fled: !!(f && f.fled), role: rd ? rd.name : null };
      });
    },

    // ---------- GIVING UP (w15 2026-12-24) ----------
    // One person kneeling used to end the fight for everybody, whoever they
    // were, on a 55% roll: in 915 measured uprisings 2.4 others were still up,
    // nine in ten of them unhurt. Each decides alone now.
    // tbLeader: who began it. The one who brought the case against you, when
    // they are here; otherwise the one the mob formed behind (justice.js sorts
    // the boldest, then the least trusting, first).
    tbLeader(f, peek) {
      if (!f) return null;
      if (f.leader === undefined) {
        const theirs = f.uprisingAttackers || f.betrayers || (f.betrayer ? [f.betrayer] : []);
        const cases = (((this.state.village || {}).betrayal || {}).cases || []).filter(c => c && c.accuser && (c.accused || []).includes(this.villagerId));
        const brought = cases.length ? cases[cases.length - 1].accuser : null;
        const who = theirs.includes(brought) ? brought : (theirs[0] || null);
        if (peek) return who; // a look settles nothing
        f.leader = who;
      }
      return f.leader;
    },
    // tbSeen: what this person has watched happen to their own side: who fell,
    // who gave up, who ran. Out of sight is not seen; a body or somebody on
    // their knees can still be come upon later, one who ran cannot.
    tbSeen(h, peek) {
      // peek: what they would make of it now, written nowhere (a read of the
      // board must change nothing; the memory moves only on their turn).
      const f = this.tbfight, saw = peek ? Object.assign({}, h._saw || {}) : (h._saw = h._saw || {});
      for (const o of f.fighters) {
        if (o === h || !o.villagerId || o.alienPid || (o.kind !== 'hostile' && o.kind !== 'kneeling')) continue;
        const now = !o.alive ? 'fell' : o.fled ? 'ran' : o.kind === 'kneeling' ? 'knelt' : null;
        if (!now || saw[o.key] === now || saw[o.key] === 'fell' || saw[o.key] === 'missed') continue;
        if (this.canSee(h.mx, h.my, o.mx, o.my)) saw[o.key] = now;
        else if (now === 'ran') saw[o.key] = 'missed';
      }
      return saw;
    },
    // tbBroken: have they had enough? The share of themselves they have lost,
    // plus what they saw, against their nerve.
    tbBroken(h) {
      const n = this.tbNerve(h);
      return n.sum > n.line;
    },
    // tbTheirFoes: who a person who came at you is up against.
    tbTheirFoes(h) {
      return this.tbfight.fighters.filter(o => o.alive && !o.fled && o.key !== h.key && (o.kind === 'player' || o.kind === 'villager'));
    },
    // tbGround: the squares they can stand on this turn, with the steps they
    // have and what is in the way.
    tbGround(h) {
      const seen = new Set([h.mx + ',' + h.my]), out = [{ x: h.mx, y: h.my }];
      let edge = out.slice();
      for (let i = h._rooted ? 0 : this.seSteps(h); i > 0 && edge.length; i--) {
        const next = [];
        for (const q of edge) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const x = q.x + dx, y = q.y + dy, k = x + ',' + y;
          if (seen.has(k) || !this.tbCanOccupy(h, x, y)) continue;
          seen.add(k); next.push({ x, y });
        }
        out.push(...next); edge = next;
      }
      return out;
    },
    // tbWhomTheyGoFor: of those they can strike this turn, whoever has hurt
    // them most (h._hurt, game.js tbDamage). A friend of yours who stands in
    // the way hitting them is somebody to deal with. Nobody has: whoever is
    // nearest, and you before anybody as near, since it is you they came for.
    tbWhomTheyGoFor(h) {
      const D = globalThis.Scattering.combat.distanceToBody, foes = this.tbTheirFoes(h), hurt = h._hurt || {};
      const first = (a, b) => (b.kind === 'player') - (a.kind === 'player');
      if (foes.some(o => hurt[o.key] > 0)) {
        const ground = this.tbGround(h);
        const hit = foes.filter(o => hurt[o.key] > 0 && ground.some(q => D(q.x, q.y, o) <= 1));
        if (hit.length) return hit.sort((a, b) => (hurt[b.key] - hurt[a.key]) || first(a, b))[0];
      }
      return foes.sort((a, b) => (D(h.mx, h.my, a) - D(h.mx, h.my, b)) || first(a, b))[0] || null;
    },
    // tbWayClear: the ground they can reach this turn with nobody of yours
    // beside it, the farthest from all of you. null: hemmed in.
    tbWayClear(h) {
      const D = globalThis.Scattering.combat.distanceToBody, foes = this.tbTheirFoes(h);
      let best = null, bestD = 1;
      for (const q of this.tbGround(h)) {
        const d = Math.min(...foes.map(o => D(q.x, q.y, o)));
        if (d > bestD) { bestD = d; best = q; }
      }
      return best;
    },
    // tbKneel: they are out of it, on the ground where they were. Nobody's
    // target and nobody's threat; the fight goes on until nobody is in it.
    tbKneel(h, said) {
      h._yielded = h.yielded = h.knelt = true;
      h.kind = 'kneeling';
      h.telegraph = null;
      if (said) this.say(said);
      this.tbEndCheck();
    },
    // tbStrikeKneeling: striking somebody who has given up. It lands as any
    // blow does, they do not rise for it, and it is no defence of yourself:
    // a crime, known to whoever saw it (justice.js reads x.yielded).
    tbStrikeKneeling(key) {
      const f = this.tbfight, t = f && this.tbFighter(key);
      if (!t || t.kind !== 'kneeling' || !t.alive) return false;
      const seen = f.fighters.some(x => x !== t && x.kind !== 'player' && x.alive && !x.fled && x.villagerId && !x.alienPid && this.canSee(x.mx, x.my, t.mx, t.my));
      t.kind = 'hostile';
      let ok = false;
      try { ok = this.tbPlayerStrike(key); } finally { if (t.alive && !f.over) t.kind = 'kneeling'; }
      if (ok !== false && this.recordCrime && !t.raider) this.recordCrime('attack', { victim: t.villagerId, witnessed: seen });
      return ok;
    },

    // ---------- PANIC, READ (one rule with GIVING UP) ----------
    // w13 2026-12-26 and w15 2026-12-24, joined 2026-12-27 (agent decision):
    // whether a person who came at you has had enough is tbBroken, their
    // wounds and what they watched happen to their side against their nerve,
    // with fear counted in. Run, kneel or flee is then where they stand
    // (tbHostileTurn). Freeze is the one other answer: a hard blow locks them
    // up, once a fight. No roll anywhere; the same person in the same state
    // does the same thing, and how they look says it (tbPanicBearing).
    // tbNerve(h) -> {sum, line}: what they have taken, against their nerve.
    tbNerve(h, peek) {
      const f = this.tbfight, temp = h.temper || (this.npcTemper ? this.npcTemper(h.villagerId) : 'steady'), lead = f ? this.tbLeader(f, peek) : null;
      let sum = 1 - Math.max(0, h.hp) / (h.maxHp || 1);
      if (f) for (const [key, how] of Object.entries(this.tbSeen(h, peek))) {
        const o = f.fighters.find(x => x.key === key);
        sum += (NERVE.seen[how] || 0) * (o && o.villagerId === lead ? NERVE.leader : 1);
      }
      if (this.tbFear(h) >= 50) sum += 0.15; // the frightened (the bearing's word, fear 50 and up) break sooner
      return { sum, line: NERVE[temp] || NERVE.steady };
    },
    tbFear(h) {
      let fear = 0;
      try { fear = (this.npcNeeds && h.villagerId ? (this.npcNeeds(h.villagerId) || {}).fear : 0) || 0; } catch (e) { console.warn('[panic] fear', e); }
      return fear;
    },
    // tbPanicRead(h) -> {act: 'broken'|'freeze'|null, why}
    tbPanicRead(h) {
      const hpFrac = h.maxHp ? h.hp / h.maxHp : 1;
      const temp = this.npcTemper ? this.npcTemper(h.villagerId) : 'steady';
      const fear = this.tbFear(h);
      const shock = h.maxHp ? Math.max(0, ((h._hpPrev == null ? h.maxHp : h._hpPrev) - h.hp) / h.maxHp) : 0;
      const shockAt = (temp === 'cautious' ? 0.15 : temp === 'bold' ? 0.4 : 0.25) - fear / 200;
      if (!h._yielded && this.tbBroken(h)) return { act: 'broken', why: 'had enough' };
      if (!h._froze && hpFrac < 0.5 && shock > 0 && shock >= shockAt) return { act: 'freeze', why: 'shock' };
      return { act: null, why: 'holding', fear, hpFrac };
    },
    // tbPanicBearing(h) -> how a villager hostile carries themselves, in words
    // anyone can see: their face and their fight, never their temper's name.
    tbPanicBearing(h) {
      if (!h || h.kind !== 'hostile' || !h.villagerId || h.alienPid) return '';
      if (h.enraged) return 'past hearing anyone';
      if (this.tbFear(h) >= 50) return 'frightened';
      if (h._froze) return 'shaken';
      let n = null;
      try { n = this.tbNerve(h, true); } catch (e) { console.warn('[panic] bearing nerve', e); }
      if (n && n.sum >= n.line - 0.1) return 'close to giving up';
      return 'set on this';
    },

    // ---------- HOSTILE TURN ----------
    // A betrayer's combat AI: human, not monster. Closes distance, strikes,
    // flees when losing. Never heals you — that's the whole point.
    tbHostileTurn(h) {
      const f = this.tbfight;
      if (!f || f.over || h.knelt) return;
      const S_combat = globalThis.Scattering.combat || {};
      const blocked = (x, y) => !this.tbCanOccupy(h, x, y);
      const foe = this.tbWhomTheyGoFor(h);
      if (!foe) return;
      const hpFrac = h.hp / h.maxHp;
      const temp = h.temper || (this.npcTemper ? this.npcTemper(h.villagerId) : 'steady');
      const bold = temp === 'bold', cautious = temp === 'cautious';
      // PANIC, READ (w13 2026-12-26; Steve 2026-12-17: "Very few things
      // dice-driven."): yield, freeze and flee come from who they are and the
      // state they are in (tbPanicRead), not a coin. Read before the blow
      // they just took is forgotten.
      const panic = this.tbPanicRead(h, foe);
      h._hpPrev = h.hp;

      // BEG: first time they're really hurt, the person comes out.
      // Nobody wants to be here. Not even them.
      if (!h._begged && hpFrac < 0.6) {
        h._begged = true;
        const begs = [
          `"Please. Please don't —" ${h.name} is backing away, hands up.`,
          `"Stop! STOP!" ${h.name}'s voice cracks. They're crying now.`,
          `"I don't want to do this!" ${h.name} is shaking. Everyone is shaking.`,
        ];
        this.say(`🔪 ${this.raiderLine(h, 'hurt') || begs[Math.floor(Math.random() * begs.length)]}`);
        // begging costs them the turn. they're not fighting right now.
        if (this.tbEndCheck()) return;
        return;
      }
      // BROKEN: they have had enough (tbBroken: their own wounds, and what they
      // have watched happen to their side). Each decides alone, and nothing is
      // rolled. One with nobody on them is gone. One with somebody beside them
      // and open ground to reach goes for it, and is gone next turn unless they
      // are caught. One who is caught, held or hemmed in gives up.
      if (panic.act === 'broken') {
        const near = this.tbTheirFoes(h).some(o => S_combat.distanceToBody(h.mx, h.my, o) <= 1);
        const way = near && !h._running && !h._rooted ? this.tbWayClear(h) : null;
        if (way) {
          h._running = true;
          h.mx = way.x; h.my = way.y;
          this.say(`🔪 ${h.name} turns and runs for it, both hands out in front of them.`);
          return;
        }
        if (near || h._rooted) {
          const yields = [
            `${h.name} drops to their knees. "I yield. I YIELD. Please."`,
            `${h.name} throws their hands up. "Done. I'm done. You win." They're sobbing.`,
            `"No more." ${h.name} sinks down, done fighting. Done with all of it.`,
          ];
          this.tbKneel(h, `🔪 ${this.raiderLine(h, 'yield') || yields[Math.floor(Math.random() * yields.length)]}`);
          return;
        }
        h.fled = true;
        this.say(`🔪 ${this.raiderLine(h, 'flee') || `${h.name} breaks and runs — sobbing, stumbling, gone into the trees.`}`);
        const v = this.state.village;
        // A raider who runs goes home; they are nobody Haven has lost.
        if (!h.raider) (v.fledBetrayers = v.fledBetrayers || []).push({ vid: h.villagerId, day: this.state.scholar.day });
        if (this.tbEndCheck()) return;
        return;
      }
      // FREEZE: a blow that lands hard locks them up, once a fight.
      // (Cautious freeze sooner, the frightened sooner still.)
      if (panic.act === 'freeze') {
        h._froze = true;
        const fr = [
          `${h.name} freezes. Just... stops. Staring at nothing.`,
          `${h.name} can't move. Panic has them by the throat.`,
        ];
        this.say(`🔪 ${this.raiderLine(h, 'freeze') || fr[Math.floor(Math.random() * fr.length)]}`);
        if (this.tbEndCheck()) return;
        return;
      }
      // DESPERATE FIGHT: they don't want this. Nobody does. But they're here.
      let moves = 0;
      while (moves < (h._rooted ? 0 : this.seSteps(h))) {
        const d = Math.max(Math.abs(foe.mx - h.mx), Math.abs(foe.my - h.my));
        if (d <= 1) break;
        // Round what is in the way, their own side too, as beasts and your
        // friends go. A straight line only left half a mob standing in a queue.
        const to = S_combat.stepToward(h.mx, h.my, foe.mx, foe.my, blocked, null, this.tbGridMax());
        if (!to) break;
        h.mx = to.x; h.my = to.y; moves++;
      }
      const d2 = Math.max(Math.abs(foe.mx - h.mx), Math.abs(foe.my - h.my));
      if (d2 <= 1) {
        const wb = Math.round((h.wbonus || 0) / 2);
        const dmg = (S_combat.roll ? S_combat.roll(h.dmg || [6, 12]) : 8) + wb;
        // Not cool verbs. Desperate ones.
        // NOTE on keying: templates are NAME-FREE ({n}/{t} placeholders) so
        // the fight-scoped pickFresh cycle ('humanRetaliate' on tbfight._fresh)
        // dedupes the TEMPLATE across speakers — no identical line from 2+
        // attackers in one scene, deterministically, until all 16 are used.
        // (Embedding h.name in the pool defeats the cycle: "Malik swings…"
        // !== "Rosa swings…" as tracked text. Per-fighter keys can't fix it
        // either: 4 attackers > N verbs, and random first-picks still collide.)
        // Pool is deep (16) so a full uprising brawl (~11-13 barks) never
        // exhausts it.
        const tgt = foe.kind === 'player' ? 'you' : foe.name;
        const verbs = [
          `{n} swings wildly at {t} — eyes shut, screaming.`,
          `{n} lashes out, panicking. It connects anyway. That's the worst part.`,
          `{n} fights like a cornered animal. Because that's what this is.`,
          `{n} throws themself at {t}, all elbows and terror.`,
          `{n} swings and misses, swings again — crying now, still swinging.`,
          `{n} gets a hand on {t} and doesn't let go. None of this is fighting. It's drowning.`,
          `{n} hits {t} with the flat panic of someone who has never done this before.`,
          `{n} screams while they swing — at {t}, at themselves, at the whole night.`,
          `{n} lunges, off-balance, desperate to end it before they have to feel it.`,
          `{n}'s hands are shaking so hard the blow lands sideways. It still lands.`,
          `{n} doesn't aim. Aiming would mean deciding. They just swing.`,
          `{n} catches {t} with a wild backhand and looks horrified at their own arm.`,
          `{n} barrels into {t} shoulder-first, the way you'd shove a door that's stuck.`,
          `{n} swings at {t} and keeps swinging after it lands, like stopping would be worse.`,
          `{n} grabs for {t}'s weapon hand and they go down together, scrabbling.`,
          `{n} strikes at {t} with a sound caught between a sob and a snarl.`,
        ];
        this.say(`🔪 ${this.raiderLine(h, 'strike', tgt) || this.pickFresh(verbs, 'humanRetaliate').replace('{n}', () => h.name).replace("{t}'s", () => (tgt === 'you' ? 'your' : tgt + "'s")).replace('{t}', () => tgt)}`);
        this.tbDamage(foe.key, dmg, h.name, h.key);
        // PIERCE (brawler break-it 2026-10-10): hostile attackers have no
        // mdef so pierce is 0 — math unchanged — but the keyed source lets
        // the justice.js enrage hook match by key instead of by name.
        // Hurting someone costs the hurter too. Even them.
      } else {
        // Same fight-scoped no-repeat semantics as the attack verbs above.
        const circ = [
          `{n} backs off, breathing hard, looking for a way out that isn't through you.`,
          `{n} circles — not hunting an opening. Looking for an exit.`,
          `{n} keeps their distance, eyes flicking past you to the dark behind you.`,
          `{n} feints toward you, then checks themself — they don't want to close.`,
          `{n} paces a wide arc, weapon low. Stalling. Hoping you'll run first.`,
          `{n} glances over their shoulder. Whatever they're looking for, it isn't you.`,
        ];
        this.say(`🔪 ${this.raiderLine(h, 'close') || this.pickFresh(circ, 'humanCircle').replace('{n}', () => h.name)}`);
      }
      if (this.tbEndCheck()) return;
    },

    // ---------- NOISE AND TRAIL (review 2026-12-17) ----------
    // Steve 2026-12-17: "threat an sale with paarty but dont make it a
    // guarantee. more party makes more noise and leaves more of a trail."
    // and "ver few things in this should be 'dice3 driven". So nothing here
    // rolls: who hears whom comes from how many people move together, how
    // thick the ground is, and how the monster hunts.

    // How many people move with you: you, your party and your followers.
    groupWithYou() {
      try { return 1 + this.travelingWith().length; } catch (e) { console.warn('[party] group', e); return 1; }
    },
    // Thick ground muffles a group: a place where 15 or more of its 81
    // squares are trees, walls or tents (most forest floor; not the open
    // creek, meadow or trail edge).
    placeCover(tx, ty) {
      let n = 0;
      try {
        const d = this.genDetail(tx, ty);
        for (const row of d || []) for (const c of row || []) if (c === 'tree' || c === 'bigtree' || c === 'wall' || c === 'tent') n++;
      } catch (e) { console.warn('[party] cover', e); }
      return n >= 15 ? 1 : 0;
    },
    // How it hunts: a nose (the scent hunters), a follower's ears, and a
    // hunter's hunger (hungry or pack monsters listen for prey).
    monsterSenses(mdef) {
      mdef = mdef || {};
      let s = 0;
      if (mdef.scentHunter) s += 2;
      if (mdef.follows === true) s += 1;
      const ag = String(mdef.aggression || ''), bh = String(mdef.behavior || '');
      if (ag === 'hungry' || ag === 'pack' || bh === 'pack') s += 1;
      return s;
    },
    // How many squares farther off a group is noticed: every two people
    // past the first add one, thick ground takes one back, and a sharp
    // hunter hears a crowd one further. Never below 0, never past 3.
    groupNoiseReach(n, cover, senses) {
      n = Math.max(1, n | 0);
      let r = Math.floor((n - 1) / 2) - (cover ? 1 : 0) + (n >= 3 && (senses || 0) >= 2 ? 1 : 0);
      return Math.max(0, Math.min(3, r));
    },
    // The same for the group with you, in the place you stand.
    noiseReachOf(mdef) {
      return this.groupNoiseReach(this.groupWithYou(), this.placeCover(this.map.px, this.map.py), this.monsterSenses(mdef));
    },

    // A trail: each place a group passes keeps its scent. A lone walker
    // leaves none; each person past the first adds two. It fades by one each
    // time the world moves (worldTick: every place you enter).
    trailClock() { return (this.state && this.state.trailClock) || 0; },
    trailLay(tx, ty, n) {
      n = n | 0;
      if (n < 2 || tx == null || ty == null) return;
      const T = this.state.trail || (this.state.trail = {});
      const now = this.trailClock();
      for (const k of Object.keys(T)) if (this.trailScentOf(T[k], now) <= 0) delete T[k];
      T[tx + ',' + ty] = { n, at: now };
    },
    trailScentOf(e, now) {
      if (!e) return 0;
      return Math.max(0, 2 * ((e.n | 0) - 1) - ((now == null ? this.trailClock() : now) - (e.at | 0)));
    },
    trailScent(tx, ty) {
      const T = (this.state && this.state.trail) || {};
      return this.trailScentOf(T[tx + ',' + ty]);
    },
    // Where a wanderer that hunts by ear or nose goes next: the neighbouring
    // place where the trail is fresher than here and strong enough for its
    // senses (scent + senses >= 4). Null when it has nothing to follow.
    trailPull(m) {
      if (!m || m.lairOf || m.titan || m.lingering || m.networkNode || m.heldPlace || m.held || m.lostYou) return null;
      let mdef = null;
      try { mdef = (this.data.monsters || []).find(d => d.id === m.id) || null; } catch (e) { console.warn('[party] trail mdef', e); }
      if (!mdef) return null;
      const senses = this.monsterSenses(mdef);
      if (senses < 1) return null;
      const here = this.trailScent(m.tx, m.ty);
      let best = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m.tx + dx, y = m.ty + dy;
        if (x < 0 || x > 8 || y < 0 || y > 8) continue;
        const sc = this.trailScent(x, y);
        if (sc <= here || sc + senses < 4) continue;
        if (this.isSafeTile && this.isSafeTile(x, y)) continue;
        if (this.monsterAt && this.monsterAt(x, y)) continue;
        if (!best || sc > best.scent) best = { x, y, scent: sc, dx, dy };
      }
      return best;
    },

    // A monster on the next ground over that hears you come
    // (checkEncounter, review 2026-12-17: encounters come from the monsters
    // on the map, not from a per-entry coin). How loud you are: the people
    // with you; eating loud (loud_chewer's noisyUntil); crashing through a
    // thicket or rubble, or slipping over open meadow; blundering in the
    // dark (a bearing, navigate_night or Owl's Ledger, takes that away);
    // moving quiet (Soft Step's travel.encounter_chance, the ghost weave's
    // travel.encounter) takes one off each. It hears you when that and its
    // senses (plus your skunk scent, to a nose) reach 3, plus one in thick
    // ground. The keenest of those comes. If your eyes (bird_whisperer and
    // third_eye's monster.detect_chance, night_eyes and night_spot after
    // dark, combat.ambush_avoid) are at least as sharp as it is stealthy
    // (how it hunts), you read it first: seen, it does not come.
    // Raw meat on you is one more thing it can find you by (meatDraw).
    // Returns {m, mdef, dx, dy, seen} or null.
    // MEAT SMELLS (blind study 1 item N, 2026-12-23: "I slept next to a dead
    // deer and nothing came"). How strongly you smell of raw meat: 0 nothing,
    // 1 some (half a kilo), 2 a carcass's worth (four kilos). Carcasses and
    // cleaned or raw cuts count, in the pack or lying dead on this ground;
    // cooked counts half; smoked, dried or salted meat not at all. Meat gone
    // off smells double.
    meatScent() {
      const s = this.state.scholar || {}, day = s.day || 0;
      const kgOf = it => {
        if (!it || it.foodKind !== 'meat' || !((it.units == null ? 1 : it.units) > 0)) return 0;
        const st = String(it.foodState || '');
        if (st === 'preserved' || st === 'pemmican' || st === 'rendered' || /smoked|dried|jerky|salted/i.test(String(it.name || ''))) return 0;
        const each = Number(it.kg) > 0 ? Number(it.kg) : ((it.hiddenKcal || it.kcalEach || 0) / 1500);
        return each * (it.units || 1) * (st === 'cooked' ? 0.5 : 1) * (it.spoilDay != null && it.spoilDay <= day ? 2 : 1);
      };
      let kg = (s.inventory || []).reduce((n, it) => n + kgOf(it), 0);
      for (const c of ((this.corpses ? this.corpses() : this.state.corpses) || [])) {
        if (c && c.node && c.node.x === this.map.px && c.node.y === this.map.py) kg += (c.items || []).reduce((n, it) => n + kgOf(it), 0);
      }
      // and what the people with you carry of a kill (killCarry.js)
      const mates = (this.state.village || {}).killShares || [];
      if (mates.length) { const w = this.travelingWith(); kg += mates.reduce((n, q) => n + (w.includes(q.vid) ? kgOf(q.item) : 0), 0); }
      return kg >= 4 ? 2 : kg >= 0.5 ? 1 : 0;
    },
    // What that is worth to this one: a nose takes all of it, a hungry or
    // pack hunter a little, the rest do not care.
    meatDraw(mdef, scent) {
      const k = scent == null ? this.meatScent() : scent;
      if (!k || !mdef) return 0;
      if (mdef.scentHunter) return k;
      return mdef.aggression === 'hungry' || mdef.aggression === 'pack' || mdef.behavior === 'pack' ? 1 : 0;
    },
    // The nearest meat-hunter abroad at night with its nose on (px, py), or null.
    // scent: how strongly it smells there (yours when not given).
    meatHunterNear(px, py, scent) {
      const near = [];
      for (const m of (this.worldMonsters ? this.worldMonsters() : [])) {
        if (!m || m.lairOf || m.titan || m.lingering || m.networkNode || m.heldPlace || m.held || m.holds || m.lostYou || m.raidBorn || m.headliner || m.campaign || m.claimsGround || m.broodOf) continue;
        const mdef = (this.data.monsters || []).find(d => d.id === m.id);
        if (!mdef || mdef.activity === 'diurnal') continue;
        const mst = m.stance || (this.stanceFor ? this.stanceFor(mdef) : '');
        if (mst === 'territorial' || mst === 'grazing') continue;
        const draw = this.meatDraw(mdef, scent), d = Math.max(Math.abs(px - m.tx), Math.abs(py - m.ty));
        if (!draw || d > (draw >= 2 ? 2 : 1)) continue;
        near.push({ m, mdef, d, draw });
      }
      near.sort((a, b) => a.d - b.d || b.draw - a.draw || (String(a.m.id) < String(b.m.id) ? -1 : 1));
      return near.length ? near[0].m : null;
    },
    // ASLEEP IN THE OPEN WITH MEAT (Game.sleep, in the dark hours, once a
    // night): the nearest meat-hunter abroad within its nose of you comes in:
    // the next ground over, two for a true nose on a strong smell. A fire fed
    // to last keeps it at the edge. Otherwise you wake with it there; go back
    // to sleep with it still there and it takes the meat and goes.
    // No roll: nothing near, nothing comes.
    // -> null | {m, kind: 'kept'|'woke'|'took'}
    knowsMeatSmell() {
      const s = this.state.scholar || {}, l = (this.state.village || {}).meatLessons || {};
      return !!(s.meatLesson || l[this.villagerId]);
    },
    // Out overnight with raw meat, the same as you: the same noses, the same
    // reach, once a night. Someone who has learned it keeps a fire and it
    // stays at the edge. Otherwise it is on their ground, and what follows is
    // the ordinary meeting (expeditionLeg); what is left of the meat is its.
    villagerNightScent(vid, x, y) {
      const st = this.agencyState ? this.agencyState() : null, ex = st && st.exped && st.exped[vid], day = (this.state.scholar || {}).day || 0;
      if (this.dayPart !== 3 || !ex || ex.scentNight === day || !(ex.meat || []).length || this.isSafeTile(x, y) || (this.map.px === x && this.map.py === y)) return null;
      const kg = ex.meat.reduce((n, c) => n + ((c && c.kcal) || 0) / 1500 + ((c && c.unknown) || []).reduce((a, u) => a + (Number(u.kg) > 0 ? u.kg * (u.units || 1) : (u.hiddenKcal || 0) / 1500), 0), 0);
      const scent = kg >= 4 ? 2 : kg >= 0.5 ? 1 : 0;
      const m = scent ? this.meatHunterNear(x, y, scent) : null;
      if (!m || (m.tx === this.map.px && m.ty === this.map.py)) return null;
      ex.scentNight = day;
      const v = this.state.village, l = v.meatLessons || (v.meatLessons = {});
      if (l[vid] || v.meatKnown) { this.tele('meat_scent', { id: m.id, kind: 'kept', who: vid }); return { m, kind: 'kept' }; }
      l[vid] = day;
      const ox = m.tx, oy = m.ty;
      m.tx = x; m.ty = y;
      this.touchTileScene(ox, oy); this.touchTileScene(x, y);
      this.tele('meat_scent', { id: m.id, kind: 'woke', who: vid });
      return { m, kind: 'woke' };
    },
    meatTale(vid) {
      const v = this.state.village, s = this.state.scholar;
      const first = !v.meatKnown;
      v.meatKnown = v.meatKnown || s.day || 1; v.meatTale = null;
      if (vid === this.villagerId) return;
      const pr = this.getPerson && this.getPerson(vid);
      if (pr && pr.dead) { s.meatLesson = s.meatLesson || s.day || 1; return; } // the hall still remembers it
      const nm = this.callName ? this.callName(vid) : 'Someone';
      if (first || !s.meatLesson) this.say(`${nm.charAt(0).toUpperCase() + nm.slice(1)} is home without the meat. "I woke up and it was standing over the bag," comes out at last. "It smelled it. You want a fire that lasts, or you want no meat."`);
      s.meatLesson = s.meatLesson || s.day || 1;
    },
    nightScent() {
      const s = this.state.scholar || {}, px = this.map.px, py = this.map.py;
      if (this.dayPart !== 3 || this.over || (this.inCombat && this.inCombat()) || this.isSafeTile(px, py)) return null;
      const here = this.monsterAt(px, py);
      if (here) {
        if (!here.scented || here.scented !== s.day || s.scentTook === s.day || here.lostYou) return null;
        s.scentTook = s.day;
        return this._scentTakes(here);
      }
      if (s.scentNight === s.day || !this.meatScent()) return null;
      const m = this.meatHunterNear(px, py);
      if (!m) return null;
      const name = this.monsterDisplayName(m.id);
      s.scentNight = s.day;
      s.meatLesson = s.meatLesson || s.day || 1;
      if (this.sleepQuality() === 'fireside' && this.fireLastsTillDawn()) {
        this.say(`In the night something circles the fire: ${name}. It wants the meat. It does not want the fire. By and by it goes.`);
        this.tele('meat_scent', { id: m.id, kind: 'kept' });
        return { m, kind: 'kept' };
      }
      const ox = m.tx, oy = m.ty, dx = Math.sign(px - ox), dy = Math.sign(py - oy);
      m.tx = px; m.ty = py; m.mx = dx > 0 ? 0 : dx < 0 ? 8 : 4; m.my = dy > 0 ? 0 : dy < 0 ? 8 : 4;
      m.scented = s.day;
      this.touchTileScene(ox, oy); this.touchTileScene(px, py); this.syncMonsterAlias();
      this.say(`You wake with a start. Something has followed the smell of the meat in: ${name}.`);
      this.tele('meat_scent', { id: m.id, kind: 'woke' });
      return { m, kind: 'woke' };
    },
    _scentTakes(m) {
      const s = this.state.scholar, raw = it => it && it.foodKind === 'meat' && /^(carcass|cleaned|raw|)$/.test(String(it.foodState || '')) && !/smoked|dried|jerky|salted/i.test(String(it.name || ''));
      const lost = (s.inventory || []).filter(raw);
      s.inventory = (s.inventory || []).filter(it => !raw(it));
      for (const c of ((this.corpses ? this.corpses() : s.corpses) || [])) {
        if (c && c.node && c.node.x === this.map.px && c.node.y === this.map.py && c.items) c.items = c.items.filter(it => !raw(it));
      }
      const nm = this.monsterDisplayName(m.id);
      this.removeWorldMonster(m);
      this.say(lost.length ? `You sleep on. By morning the raw meat is gone out of your pack, and so is ${nm}.` : `You sleep on. By morning ${nm} has eaten what lay here and gone.`);
      this.tele('meat_scent', { id: m.id, kind: 'took', rows: lost.length });
      return { m, kind: 'took' };
    },
    monsterComing() {
      const sc = this.state.scholar || {};
      const px = this.map.px, py = this.map.py;
      const tile = (this.playerTile && this.playerTile()) || {};
      const night = !!(this.isNight && this.isNight());
      let noise = this.groupWithYou();
      // SOFT STEP WITH YOU (villager-learning.js): a companion who moves
      // quiet (their soft_step, travel.encounter_chance) adds no noise.
      try {
        if (this.npcLaneTarget) {
          for (const id of this.travelingWith()) {
            if (this.noteWorkedTask) this.noteWorkedTask(id, 'road');
            if (this.npcLaneTarget(id, 'travel.encounter_chance', 1) < 1) { noise -= 1; this.npcSkillUse(id, 'soft_step', 1); }
          }
        }
      } catch (e) { console.warn('[party] quiet companions', e); }
      if (sc.noisyUntil && sc.noisyUntil >= sc.day) noise += 2;

      if (tile.type === 'thicket' || tile.type === 'ruin') noise += 1;
      else if (tile.type === 'meadow') noise -= 1;
      try {
        // Blundering in the dark: a full point; a bearing (Star Navigation,
        // navigate_night) takes it to 0.7, travel.lost (its L3, -0.5) takes
        // half a point more, both together 0.2; Owl's Ledger, none. (The old
        // night surcharge x1.5 / x1.35 / x1.25 / x1.10, as noise.)
        if (night && !(this.techniqueActive && this.techniqueActive('owls_ledger'))) {
          const nav = !!(this.hasKnowledgeUnlock && this.hasKnowledgeUnlock('navigate_night'));
          noise += Math.max(0, (nav ? 0.7 : 1) + Math.min(0, this.modTarget('travel.lost', 0)));
        }
        if (this.modTarget('travel.encounter_chance', 1) < 1) noise -= 1;
        const S = globalThis.Scattering;
        if (S && S.modifiers && S.modifiers.resolve(1, 'travel.encounter', S.modifiers.collectModifiers(sc, this.data.abilities, this.data.synergies), {}) < 1) noise -= 1;
      } catch (e) { console.warn('[party] coming noise', e); }
      const need = 3 + this.placeCover(px, py);
      let best = null;
      for (const m of (this.worldMonsters ? this.worldMonsters() : [])) {
        if (!m || m.lairOf || m.titan || m.lingering || m.networkNode || m.heldPlace || m.held || m.holds || m.lostYou || m.raidBorn || m.headliner || m.campaign) continue;
        const dx = px - m.tx, dy = py - m.ty;
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1) continue;
        const mdef = (this.data.monsters || []).find(d => d.id === m.id);
        if (!mdef) continue;
        // A territorial monster (or the grazing deer) keeps its own ground:
        // it answers you on it, not next door.
        const mst = m.stance || (this.stanceFor ? this.stanceFor(mdef) : '');
        if (mst === 'territorial' || mst === 'grazing') continue;
        const score = noise + this.monsterSenses(mdef) + (sc.skunkScent > 0 && mdef.scentHunter ? 2 : 0) + this.meatDraw(mdef);
        if (score < need) continue;
        if (!best || score > best.score) best = { m, mdef, dx: Math.sign(dx), dy: Math.sign(dy), score };
      }
      if (!best) return null;
      let sight = 0, eyes = 0;
      try {
        sight = this.modTarget('monster.detect_chance', 0) + this.modTarget('combat.ambush_avoid', 0);
        if (night && this.giftOn && this.giftOn('night_eyes')) sight += eyes = 0.3;
        if (night) sight += this.modTarget('monster.night_detect', 0);
      } catch (e) { console.warn('[party] coming sight', e); }
      const STEALTH = { ambush: 0.35, pack: 0.3, swarm: 0.25, snake: 0.25, territorial: 0.15, curious: 0.15, drifter: 0.1 };
      const st = STEALTH[String(best.mdef.behavior || '')];
      const reads = x => x > 0 && x >= (st == null ? 0.2 : st);
      best.seen = reads(sight);
      if (best.seen && eyes && !reads(sight - eyes)) best.by = 'night_eyes'; // they are why you saw it first
      return best;
    },

    // Villagers on a monster's ground (villagerMonsterTick): does it hear
    // them, and who does it go for? A territorial monster knows its own
    // ground; any other hears them when their noise and its senses beat the
    // thickness of the ground (people + senses > cover: one person alone in
    // thick woods slips by a monster that does not hunt by ear or nose; two
    // are heard, and anyone in the open). A hunter (hungry or pack) goes for the weakest of them;
    // any other for the first it meets. Someone who got away from it today
    // is lost to it (the escape rule, as for you).
    villagersHeard(m, mdef, ids) {
      mdef = mdef || {};
      const day = (this.state.scholar || {}).day || 0;
      const lost = (m && m.lostVids) || {};
      const here = (ids || []).filter(id => lost[id] !== day);
      if (!here.length) return { heard: false, why: 'lost' };
      const st = m.stance || (this.stanceFor ? this.stanceFor(mdef) : '');
      const territorial = st === 'territorial' || String(mdef.behavior || '') === 'territorial' || String(mdef.aggression || '') === 'territorial';
      const cover = this.placeCover(m.tx, m.ty), senses = this.monsterSenses(mdef);
      if (!territorial && here.length + senses <= cover) return { heard: false, why: 'quiet', n: here.length, cover, senses };
      const ag = String(mdef.aggression || ''), bh = String(mdef.behavior || '');
      let vid = here[0];
      if (ag === 'hungry' || ag === 'pack' || bh === 'pack') {
        const hp = ((this.state.village || {}).health) || {};
        const hpOf = id => (hp[id] === undefined ? 100 : Number(hp[id]) || 0);
        for (const id of here) if (hpOf(id) < hpOf(vid)) vid = id;
      }
      return { heard: true, vid, n: here.length, cover, senses, territorial };
    },
  };

  // Attach.
  Object.assign(Game, methods);

  // ---------- WRAPPERS ----------
  // Hook into existing flows without editing game.js.

  const origCheckSystemArrival = Game.checkSystemArrival;
  Game.checkSystemArrival = function () {
    const wasArrived = !!this.state.systemArrived;
    const r = origCheckSystemArrival.call(this);
    // Party unlock fires on the same beat as arrival.
    if (this.state.systemArrived && !wasArrived) {
      try { this.unlockPartySystem(); } catch (e) {}
    }
    // Cap raises at progression milestones.
    if (this.state.systemArrived) {
      try { this.maybeRaisePartyCap(); } catch (e) {}
    }
    return r;
  };

  const origTravelTo = Game.travelTo;
  Game.travelTo = function (x, y, force, combatExit) {
    const fromX = this.map ? this.map.px : null, fromY = this.map ? this.map.py : null;
    const r = origTravelTo.call(this, x, y, force, combatExit);
    try {
      // ARRIVAL-ONLY (break-it travel 2026-10-08): the engine can refuse
      // (null: game over / mid-combat / invalid target) or return a blockage
      // object, and a pit trap can kill mid-arrival (over). The old wrapper
      // ran the party side effects on EVERY call — so blocked-travel taps
      // farmed betrayal rolls for free (betrayalSweep's 50% strike roll) and
      // travel banter fired without moving. Side effects only on a real
      // arrival: standing on the destination node, alive.
      if (this.map.px === x && this.map.py === y && !this.over) {
        // A group leaves a trail where it went (NOISE AND TRAIL above).
        try {
          const n = this.groupWithYou();
          if (n >= 2) { if (fromX != null) this.trailLay(fromX, fromY, n); this.trailLay(x, y, n); }
        } catch (e) { console.warn('[party] trail', e); }
        // Party travels WITH you. They're at your new node, near you.
        this.placePartyAtPlayer();
        this.partyBanter('travel');
        // Arrival at a new node: betrayal math runs.
        this.betrayalSweep();
      }
    } catch (e) {}
    return r;
  };

  // The trail's clock: the world moves when you enter a place (worldTick).
  const origWorldTick = Game.worldTick;
  if (typeof origWorldTick === 'function') {
    Game.worldTick = function () {
      this.state.trailClock = (this.state.trailClock || 0) + 1;
      return origWorldTick.apply(this, arguments);
    };
  }

  const origStartCombat = Game.startCombat;
  Game.startCombat = function (monsterId) {
    const r = origStartCombat.apply(this, arguments);
    try {
      const f = this.tbfight;
      if (f && !f.betrayal) {
        // Party members are WITH you — they join even beyond the 4-square radius.
        const existing = new Set(f.fighters.map(x => x.villagerId).filter(Boolean));
        const existingKeys = new Set(f.fighters.map(x => x.key));
        const detail = this.genDetail(this.map.px, this.map.py);
        const px = this.state.scholar.mx ?? 4, py = this.state.scholar.my ?? 4;
        const joined = [];
        for (const pid of this.partyMembers()) {
          if (existing.has(pid)) continue;
          const pos = (this.state.village.positions || {})[pid];
          const ally = this.tbHumanFighter(pid, 'villager', pos || {mx:px,my:py});
          if (ally) { f.fighters.push(ally); existing.add(pid); joined.push(ally.name); }
        }
        // Said once they are in it (review 2026-12-17: the fight's first
        // line used to say "You're on your own." while five of them fought).
        if (joined.length) this.say(`${joined.join(', ')} ${joined.length > 1 ? 'are' : 'is'} with you.`);
        this.tbPlaceHumans(f.fighters, this.tbGridMax());
        if (f.fighters.some(x => !existingKeys.has(x.key))) {
          // Keep the actor selected by the opening turn when joined allies re-sort initiative.
          const curKey = f.order ? f.order[f.turnIdx] : null;
          f.order = (globalThis.Scattering.combat || {}).turnOrder
            ? globalThis.Scattering.combat.turnOrder(f.fighters)
            : f.fighters.map(x => x.key);
          if (curKey != null) {
            const ni = f.order.indexOf(curKey);
            if (ni >= 0) f.turnIdx = ni;
          }
        }
        this.partyBanter('combat');
      }
    } catch (e) {}
    return r;
  };

  const origNpcBatchTurn = Game.npcBatchTurn;
  Game.npcBatchTurn = function () {
    const r = origNpcBatchTurn.call(this);
    try {
      // Pre-System: followers volunteer.
      this.followerCheck();
      // Post-System: a member whose trust fell below the line it took to
      // join, or who is past terror, leaves the party (npcLeavesParty).
      this.partyLeaveCheck();
      // Betrayal math ticks in the background, when the scene has changed
      // (betrayalSweep reads what they saw; no coin, dice census #8).
      this.betrayalSweep();
      // Party members stay near you on batch turns — they travel WITH you,
      // not wander off. (Engagement already pins them; this is the leash.)
      const vpos = (this.state.village.positions || {});
      const px = this.state.scholar.mx ?? 4, py = this.state.scholar.my ?? 4;
      for (const vid of this.travelingWith()) {
        const pos = vpos[vid];
        if (!pos) continue;
        const d = Math.max(Math.abs(pos.mx - px), Math.abs(pos.my - py));
        if (d > 3) {
          // drift back toward you. they're with you, not gone.
          pos.mx = Math.max(0, Math.min(8, pos.mx + Math.sign(px - pos.mx)));
          pos.my = Math.max(0, Math.min(8, pos.my + Math.sign(py - pos.my)));
        }
      }
    } catch (e) {}
    return r;
  };

  const origTbVillagerFalls = Game.tbVillagerFalls;
  Game.tbVillagerFalls = function (t) {
    // Capture betrayal context BEFORE the original cleans up.
    const f = this.tbfight;
    const wasBetrayal = !!(f && f.betrayal);
    const vid = t.villagerId;
    const wasHostile = t.kind === 'hostile';
    // Who's still standing to witness?
    let witnesses = [];
    if (f) {
      witnesses = f.fighters
        .filter(x => x.kind === 'villager' && x.alive && x.villagerId !== vid)
        .map(x => x.villagerId);
    }
    const r = origTbVillagerFalls.call(this, t);
    try {
      const v = this.partyState();
      // Remove from party/followers — the dead don't travel.
      v.party = (v.party || []).filter(id => id !== vid);
      v.followers = (v.followers || []).filter(id => id !== vid);
      if (wasBetrayal) {
        this._lastBetrayal = Object.assign(this._lastBetrayal || {}, {
          betrayer: f.betrayer, aggressor: f.aggressor,
          // A partner's fall (C42) is not the betrayer's death.
          betrayerDead: (wasHostile && (!f.betrayer || vid === f.betrayer)) || !!(this._lastBetrayal || {}).betrayerDead, witnesses,
        });
        // Defer aftermath until combat fully resolves — see tbEnd wrapper.
      } else if (t.kind === 'villager') {
        // A party member died fighting monsters beside you. Grief, not suspicion.
        if (this._wasInParty && this._wasInParty[vid]) {
          this.say(`You carry the weight of it. They died beside you.`);
        }
      }
    } catch (e) {}
    return r;
  };

  // Track party membership at combat start for death messaging.
  const _origTbBeginTurn = Game.tbBeginTurn;
  Game.tbBeginTurn = function () {
    try {
      this._wasInParty = {};
      const f = this.tbfight;
      if (f) for (const x of f.fighters) {
        if (x.kind === 'villager' && x.villagerId) this._wasInParty[x.villagerId] = true;
      }
    } catch (e) {}
    return _origTbBeginTurn.call(this);
  };

  // Combat end: run betrayal aftermath.
  // tbEndCheck ends combat when no MONSTERS fight — a pure betrayal fight
  // would end instantly. Wrap it: in betrayal fights, hostiles are the enemy.
  const origTbEndCheck = Game.tbEndCheck;
  Game.tbEndCheck = function () {
    const f = this.tbfight;
    if (f && !f.over && (f.betrayal || f.raid || f.fighters.some(x => x.knelt && x.alive))) {
      const p = this.tbFighter('p');
      const hostilesAlive = f.fighters.some(x => (x.kind === 'hostile' || (x.kind === 'monster' && !f.betrayal)) && x.alive && !x.fled && !x.knelt);
      if (!hostilesAlive && f.raid && p && p.alive) { this.tbEnd('raid_won'); return true; }
      if (!hostilesAlive && !f.raid) {
        // Betrayer dead or fled. Resolve as a win (you survived) or routed.
        // Nobody is left in it. Any who gave up are alive and here to be answered for.
        const betrayer = f.fighters.find(x => x.kind === 'hostile');
        const knelt = f.fighters.some(x => x.knelt && x.alive);
        this.tbEnd(knelt ? 'betrayal_yielded' : betrayer && !betrayer.alive ? 'betrayal_won' : 'betrayal_routed');
        return true;
      }
      if (p && (!p.alive || p.fled)) {
        if (!p.alive) {
          this.state.scholar.health = Math.max(0, p.hp);
          if (this.maybeCheatDeath && this.maybeCheatDeath()) {
            p.hp = this.state.scholar.health;
            if (p.hp > 0) { p.alive = true; this.say('You refuse to stay down. The fight goes on.'); return false; }
          }
          this.tbEnd('lost');
        } else {
          // FLEE TRUTH (brawler loop 2026-10-08): the aftermath must know the
          // PLAYER ran — otherwise it narrates the victim fleeing and the
          // journal lies ("I beat them until they ran").
          f.playerFled = true;
          this.tbEnd('fled');
        }
        return true;
      }
      return false;
    }
    return origTbEndCheck.call(this);
  };

  // tbEnd: betrayal results skip the monster-loot path (no mdef to read).
  const origTbEnd = Game.tbEnd;
  Game.tbEnd = function (result) {
    const f = this.tbfight;
    const wasBetrayalFight = !!(f && f.betrayal);
    // The fight is done: who knelt is one of those who came at you again, to
    // the wounds, the trust and the case that follow.
    for (const x of (f && f.fighters) || []) if (x.kind === 'kneeling') x.kind = 'hostile';
    // These endings bypass core tbEnd. Persist real HP before any roster
    // removal/succession, including fled allies and direct HP-changing verbs.
    if (f && !f.over) for (const person of f.fighters || []) this.tbSyncHumanHealth(person);
    // A RAID (raidFight.js): the band is dead, gone or on its knees; or the
    // bearer is out of it, and Haven's line finishes it with whoever is left.
    if (f && f.raid && !f.over) {
      if (result !== 'fled' && result !== 'lost') {
        // However it stopped, whoever is still up has gone home.
        for (const x of f.fighters) if (x.raider && x.alive && !x.knelt) x.fled = true;
        f.over = true; f.result = result;
        try { this.noteWhoStood(f); } catch (e) { console.warn('[raidFight] who stood', e); }
        if (this.clearTelegraph) this.clearTelegraph();
        const p = this.tbFighter('p');
        if (p) this.state.scholar.health = Math.max(0, p.hp);
        for (const v of f.fighters) if (v.kind === 'villager' && v.alive && !v.fled) this.tbVillagerSyncPos(v);
        this.tele('combat_end', { result, php: p ? Math.round(p.hp || 0) : null });
        this.audioEvent('victory');
        this.raidFightDone(f);
        this.tbfight = null;
        try { this.checkPromises('fight'); } catch (e) { console.warn('[raidFight] promises', e); }
        return;
      }
      this.raidFightHandOver(f, result);
      for (const x of f.fighters) if (x.raider && x.alive) x.fled = true;
    }
    // FLEE TRUTH (brawler loop 2026-10-08): carry who-fled into the aftermath
    // before the fight object is cleared.
    if (wasBetrayalFight && result === 'fled' && this._lastBetrayal) {
      this._lastBetrayal.playerFled = !!(f && f.playerFled);
    }
    if (wasBetrayalFight && (result === 'betrayal_won' || result === 'betrayal_routed' || result === 'betrayal_yielded')) {
      f.over = true; f.result = result;
      if (this.clearTelegraph) this.clearTelegraph();
      const s = this.state.scholar;
      const p = this.tbFighter('p');
      if (p) s.health = Math.max(0, p.hp);
      for (const v of f.fighters) {
        if (v.kind === 'villager' && v.alive && !v.fled) this.tbVillagerSyncPos(v);
      }
      // The one who yielded: alive, broken, in the village. Everyone knows.
      const yielder = f.fighters.find(x => x.kind === 'hostile' && x.yielded && x.alive);
      if (result === 'betrayal_yielded' && yielder) {
        const yname = this.displayName(yielder.villagerId);
        // WITNESSED DUEL (brawler loop 2026-10-10): the dare's terms held —
        // to yield, witnessed, non-lethal. Winner takes respect, loser takes
        // humility (REP, never trust — canon). A fought bout is still grim,
        // but it's not an ambush: the terror fallout is softer.
        if (f.duel) {
          const wit = f.fighters.filter(x => x.kind === 'villager' && x.alive && !x.fled).map(x => x.villagerId);
          this.say(`${yname} yields — on their knees, in front of everyone. The dare is answered. The bout is over.`);
          this.sysSay('A YIELD! The duel ends as promised — non-lethal, witnessed. The gamblers pay out.');
          try {
            // The winner (you, standing) takes respect; the yielder takes humility.
            this.seedGossip('duel_won', { brave: 6, competent: 2 }, wit);
            this.seedGossip('duel_lost', { brave: -4 }, wit);
            for (const wid of wit) this.bumpTrust(wid, -10);
            this.bumpTrust(yielder.villagerId, -20);
            try { this.remember(yielder.villagerId, 'lost_duel', 'yielded to you under the challenge terms, witnessed'); } catch (e2) {}
            // The dare is spent — hands were thrown, terms held.
            this._duelResolveDare(f.duel);
          } catch (e) {}
          try { this.addTrauma(8); } catch (e) {}
          this.tbfight = null;
          try { const bv = this.state.village; if (bv.betray) delete bv.betray[yielder.villagerId]; } catch (e) {}
          this._lastBetrayal = null;
          this._betrayAggressor = null;
          return;
        }
        this.say(`${yname} is alive. Shaking. They won't look at you. Nobody will, for a while.`);
        this.sysSay('AND THEY YIELD! The audience... doesn\'t know how to feel about this one. The gamblers are refunding bets.');
        // Yielding is witnessed by everyone still standing — terror spreads.
        const rose = !!(this._lastBetrayal && this._lastBetrayal.uprising);
        try {
          const wit = f.fighters.filter(x => x.kind === 'villager' && x.alive && !x.fled).map(x => x.villagerId);
          this.seedGossip('attack', { honest: -25, generous: -20, brave: 5, competent: 0 }, wit);
          for (const wid of wit) this.bumpTrust(wid, -20);
          // Whoever yielded fears you now. That's a relationship now.
          // (A whole uprising has its own price for that, in justice.js uprisingAftermath.)
          if (!rose) for (const y of f.fighters) if (y.yielded && y.alive && y.villagerId) this.bumpTrust(y.villagerId, -40);
        } catch (e) {}
        try { this.addTrauma(12); } catch (e) {}
        // They stay in the village. That's worse, somehow.
        this.tbfight = null;
        // The yield aftermath above is complete (terror seeded, trust cratered).
        // Skip the generic betrayalAftermath: it would narrate a killing that
        // didn't happen. Just clean up the betrayal state.
        const bv = this.state.village;
        for (const y of f.fighters) if (bv.betray && y.yielded && y.alive && y.villagerId) delete bv.betray[y.villagerId];
        // An uprising that gave up has an ending of its own, written and never
        // reached: this return cleared what it reads before it ran.
        if (rose) this.uprisingAftermath();
        this._lastBetrayal = null;
        this._betrayAggressor = null;
        return;
      }
      if (result === 'betrayal_won') {
        this.audioEvent('victory');
        const bname = f.betrayer ? this.displayName(f.betrayer) : 'them';
        if (f.aggressor === 'player') {
          this.say(`It's done. ${bname} is dead. Your hands won't stop shaking.`);
          // UNSOLVED (Steve 2026-10-06): a killing nobody saw leaves no heat —
          // the same rule unwitnessed murder follows (justiceHeat: the village
          // doesn't know, so no heat — the crime stays on the books for the
          // detective/moot path). The opening 'attack' crime was recorded at
          // fight start, before witnesses were knowable; if the victim died
          // unseen, mark it unsolved too. A living victim (yield/flee) tells
          // everyone themselves — those stay witnessed.
          try {
            const seen = f.fighters.some(x => x.kind === 'villager' && x.alive && !x.fled && x.villagerId && x.villagerId !== f.betrayer);
            if (!seen && f.betrayer) {
              const j = this.justiceState();
              for (const c of (j.crimes || [])) {
                if (c.type === 'attack' && c.victim === f.betrayer && !c.caseId && c.witnessed !== false) c.witnessed = false;
              }
            }
            // WITNESSED DUEL (brawler loop 2026-10-10): the terms were
            // non-lethal. A witnessed killing under a sworn dare is
            // oath-breaking — the village names it. Teeth for the terms.
            if (f.duel && seen && f.betrayer) {
              const wit = f.fighters.filter(x => x.kind === 'villager' && x.alive && !x.fled).map(x => x.villagerId);
              this.seedGossip('duel_broken', { honest: -20, generous: -10, brave: -5 }, wit);
              for (const wid of wit) this.bumpTrust(wid, -15);
              this.say(`The terms were YIELD. Everyone saw that. You swore a witnessed bout and brought home a corpse.`);
              this._duelResolveDare(f.duel);
            }
          } catch (e) {}
        } else {
          this.say(`${bname} is down. You survived their knife. Barely feels like winning.`);
        }
        this.sysSay('The audience is SILENT. Then: scattered applause. Betrayal arcs are complicated, emotionally.');
        try { this.checkPromises('fight'); } catch (e) {}
      } else {
        this.say('They got away. Into the trees. You\'ll be looking over your shoulder for a while.');
        this.sysSay('They RAN! The sequel writes itself! The gamblers are already taking odds on the rematch!');
        // A fled betrayer doesn't come home. They're out there now.
        const fled = f.fighters.find(x => x.kind === 'hostile' && x.fled && x.villagerId);
        if (fled) {
          const v = this.state.village;
          // NON-DEATH REMOVAL CLEANUP (sim-nondeathplan-b,
          // 2026-11-17): the fled betrayer leaves through the one
          // removal choke point — the old direct roster filter
          // bypassed removeVillager entirely, so their plan entry
          // would linger and they would miss every other removal
          // hygiene (exiles ledger, positions, sick, doubts). The
          // party/followers filters below stay: removeVillager does
          // not clean those.
          try { if (this.removeVillager) this.removeVillager(fled.villagerId, 'fled'); } catch (e) { console.warn('tbEnd fled cleanup failed', e); }
          if (v.positions) delete v.positions[fled.villagerId];
          v.party = (v.party || []).filter(id => id !== fled.villagerId);
          v.followers = (v.followers || []).filter(id => id !== fled.villagerId);
        }
      }
      // LOOT-AS-ACTION (Steve 2026-10-06): no auto-loot. The betrayal-kill path
      // missed the loot-as-action pass (f870716) — it vacuumed the victim's
      // pack straight into the player's inventory at tbEnd. Their carried
      // things go on the corpse instead; the player opens the pack
      // deliberately (corpseTakeItem/corpseUseItem/corpseEatItem). The corpse
      // was registered at the killing blow in tbDamage.
      try {
        const dead = f.fighters.find(x => x.kind === 'hostile' && !x.alive);
        if (dead && dead.villagerId && this.corpses) {
          const vp = this.vpOf(dead.villagerId);
          const carried = (vp && vp.items) || [];
          if (carried.length) {
            const corpse = this.corpses().find(c => c.kind === 'person' && c.villagerId === dead.villagerId && !c.buried);
            if (corpse) {
              for (const itemId of carried) {
                const idef = (this.data.items || []).find(i => i.id === itemId) || {};
                corpse.items.push({
                  plantId: itemId, itemId,
                  name: idef.name || String(itemId).replace(/_/g, ' '),
                  units: 1, kcalEach: idef.kcalEach || 0,
                  spoilDay: 9999, unit: 'piece', kg: idef.kg || 0.3,
                  prep: 'Carried. Now it is a question.',
                });
              }
              vp.items = [];
              this.say(`Their pack is there, on the body. What is in it is yours to take — or to leave with them.`);
            }
          }
        }
      } catch (e) {}
      this.tbfight = null;
      try { this.betrayalAftermath(); } catch (e) {}
      return;
    }
    // FLEE TRUTH (brawler loop 2026-10-08): a betrayal fight is a person fight —
    // the shared 'fled' path's "You escape. The thicket keeps its secrets." is
    // monster fiction. Swap it for the person-fight line; the aftermath below
    // tells the real story.
    let r;
    if ((wasBetrayalFight || (f && f.raid)) && result === 'fled') {
      const _say = this.say, raid = !wasBetrayalFight;
      this.say = function (s) {
        if (String(s) === 'You escape. The thicket keeps its secrets.') {
          if (raid) return; // said already, where they ran
          return _say.call(this, 'You run. The fight — and the person you started it with — is behind you.');
        }
        return _say.call(this, s);
      };
      try { r = origTbEnd.call(this, result); } finally { this.say = _say; }
    } else {
      r = origTbEnd.call(this, result);
    }
    // BETRAYAL FLEE (Steve 2026-10-06): game.js's flee-by-door path stashes
    // 'hostile' fighters as "waiting monsters" with id = monsterId. Betrayal
    // fighters are villagers — they have NO monsterId — so the stash holds
    // {id:undefined} and the next door exit calls startCombat(undefined),
    // which falls back to 'bulldozer': a phantom monster spawned by a social
    // fight (same bug class as the justice.js uprising fix, ff9daaf). The
    // betrayer is socially resolved by betrayalAftermath; strip the id-less
    // entries so no phantom spawns. Real monster stashes (from other fights)
    // pass through untouched.
    if (wasBetrayalFight && result === 'fled') {
      try {
        const st = this.state.doorFledMonsters;
        if (Array.isArray(st) && st.length) {
          const kept = st.filter(m => m && m.id);
          this.state.doorFledMonsters = kept.length ? kept : null;
        }
      } catch (e) {}
    }
    try {
      // Non-betrayal fight that had betrayal context pending: still run aftermath.
      if (this._lastBetrayal && !this.tbfight) this.betrayalAftermath();
    } catch (e) {}
    return r;
  };

  // tbDamage: hostile deaths never reach tbVillagerFalls (kind is 'hostile',
  // not 'villager'). Route them through so roster/party cleanup + aftermath run.
  const origTbDamage = Game.tbDamage;
  Game.tbDamage = function (targetKey, dmg, sourceLabel, sourceKey, opts) {
    const t = this.tbFighter(targetKey);
    const wasHostile = !!(t && t.kind === 'hostile' && t.alive && !t.raider);
    const r = origTbDamage.call(this, targetKey, dmg, sourceLabel, sourceKey, opts);
    try {
      if (wasHostile && t && !t.alive && !t._fallsHandled) {
        t._fallsHandled = true;
        this.tbVillagerFalls(t);
      }
    } catch (e) {}
    return r;
  };

})();
