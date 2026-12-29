// @ontology
// system: villager-agency
// description: Villager AI. Villagers act on their own with goals and routines.
// provides:
//   - agencyState(vid)
//   - agencyTick()
//   - agencyOf(vid)
//   - agencyScore(vid)
//   - recordDeed(vid, deed)
//   - startExpedition(vid)
//   - fighterState(vid, opts)
//   - contestFleeSealed(opts)
//   - fighterShouldFlee(st, sit)
//   - applyFighterState(f, foeId)
// rules:
//   - (none documented)
//   - (expedition_meets_what_is_there) an expedition leg meets the world monster standing on its ground that hears the walkers (party.js villagersHeard), not a per-leg coin and a pick from the wave pool; killed it leaves the map, got away from it has lost them for the day (dice census 2026-12-17) (code: expeditionLeg, expeditionMonsterHere, expeditionMonster)
// consumes:
//   - village.villagers
/* VILLAGER AGENCY — src/js/villager-agency.js
 *
 * Steve: "Villagers need to be encountering these and more as they wander
 * about the world... Some of them need to be like most our players would be.
 * Skilled, independent, generally benign, and willing to explore far and
 * really become someone in the world. I want people to feel like they can
 * be outshone by someone more talented and hardworking than they are,
 * someone more clever."
 *
 * Villagers are independent players, not set dressing. This module builds
 * on the existing npcNodeTravel away-system (game.js) with:
 *
 * 1. RANGING — real range profiles per villager (homebody / forager /
 *    wanderer / explorer), derived from temperament, goal, age, and
 *    occupation aptitude. Multi-day expeditions with real distance from
 *    Haven. Far = danger = sometimes they don't come back, and that's a
 *    story the village tells.
 * 2. INDEPENDENT PROGRESSION — explorers gain XP (tracking, survival,
 *    bravery), knowledge (plants, monsters, places), scars, and integration
 *    (fed into the existing npcLadderDaily so slot moments fire through the
 *    same visible beats). They come back CHANGED, with things to teach.
 * 3. OUTSHINING — deeds are recorded, scored, and surfaced honestly through
 *    gossip, say-lines, and show narration (recordMoment). A few villagers
 *    per game carry hidden high-potential seeds (talented / hardworking /
 *    clever) — never displayed, only visible through deeds. Rising stars
 *    with the 'lead' goal accumulate contender heat through the existing
 *    leadership machinery. Being outpaced by an NPC is a feature.
 * 4. INTEGRATION — the mantle: deeds earn trust, so the village's choice of
 *    successor (playerDeath sorts by trust) naturally favors the explorer
 *    who became someone.
 *
 * Nothing here is artificial: achievements come from the sim doing real
 * things (expedition legs, encounter rolls, returns), reported honestly.
 * The game never rubs it in — the village just talks about what happened.
 *
 * Self-attaching module. Load after ledger.js (recordMoment, playerDeath,
 * progState). Chain-safe wraps throughout.
 */
(function () {
  'use strict';
  var _g = (typeof globalThis !== 'undefined') ? globalThis : (typeof global !== 'undefined' ? global : {});
  var G = (_g.Scattering && _g.Scattering.Game) ? _g.Scattering.Game : null;
  if (!G) return;
  var R = Math.random;
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  // pickW: weighted pick (longsim agency r4 2026-10-11). wf maps each item
  // to a non-negative weight; weight 0 items are excluded, all-zero falls
  // back to uniform pick so the draw never fails.
  var pickW = function (a, wf) {
    var tot = 0, ws = [];
    for (var i = 0; i < a.length; i++) {
      var w = Math.max(0, wf(a[i]) || 0);
      ws.push(w); tot += w;
    }
    if (tot <= 0) return pick(a);
    var r = R() * tot;
    for (var j = 0; j < a.length; j++) {
      r -= ws[j];
      if (r <= 0) return a[j];
    }
    return a[a.length - 1];
  };

  // Occupations whose hands know the wild. Ranging aptitude, not a class.
  var RANGY_OCC = {
    hunting_guide: 1, park_ranger: 1, wildlife_biologist: 1, forester: 1,
    surveyor: 1, trail_crew: 1, search_rescue: 1, fisherman: 1, farmer: 1,
    rancher: 1, geologist: 1, backpacking_guide: 1, smoke_jumper: 1,
  };

  var DEED_MAG = {
    monster_kill: 10, rescue: 8, cache_haul: 6, stood_down: 4,
    mapped_far: 3, survived_hurt: 2, taught: 1,
  };

  var methods = {

    // ---------- FIGHTER STATE (VILLAGER-BRAIN Phase 5) ----------
    // One shared read for both fight brains: HP fraction, fear/confidence
    // from recent outcomes, learned species knowledge for *this* foe, and
    // personality curve params (fleeLine / aiTag) — not the old 3-bucket
    // collapse alone. Field morale and TB hopeless/reactive flee both ask
    // the same question through fighterShouldFlee.
    //
    // opts: { foeId|species, hp, maxHp, noFlee }
    fighterState(vid, opts) {
      opts = opts || {};
      var foeId = opts.foeId || opts.species || null;
      var a = null;
      try { a = this.agencyOf(vid); } catch (e) { a = null; }
      var know = (a && a.know && a.know[vid]) || { fought: [] };
      var foughtList = know.fought || [];
      var fought = !!(foeId && foughtList.indexOf(foeId) !== -1);
      var scars = (a && a.scars && a.scars[vid]) || [];
      var bravery = ((a && a.xp && a.xp[vid]) || {}).bravery || 0;
      var temper = 'steady';
      try { temper = this.npcTemper(vid) || 'steady'; } catch (e) {}

      var hp, maxHp;
      if (opts.hp != null) {
        hp = Number(opts.hp);
        maxHp = Number(opts.maxHp != null ? opts.maxHp : Math.max(100, hp));
      } else {
        hp = ((this.state.village || {}).health || {})[vid];
        if (hp === undefined || hp === null) hp = 100;
        hp = Number(hp);
        maxHp = Math.max(100, hp);
      }
      if (!Number.isFinite(hp)) hp = 100;
      if (!Number.isFinite(maxHp) || maxHp <= 0) maxHp = 100;
      var hpFrac = hp / Math.max(1, maxHp);

      // Fear / confidence from recent outcomes + temperament + this foe.
      var fear = 0.2;
      fear += Math.min(0.35, scars.length * 0.08);
      try {
        var needs = this.npcNeeds && this.npcNeeds(vid);
        if (needs && needs.fear != null) {
          fear = Math.max(fear, Math.min(1, (needs.fear || 0) / 100));
        }
      } catch (e) {}
      try {
        if (this.isPostFleeResting && this.isPostFleeResting(vid)) {
          fear = Math.min(1, fear + 0.25);
        }
      } catch (e) {}

      var confidence = 0.35 + Math.min(0.35, bravery * 0.02);
      if (temper === 'bold' || temper === 'intense') confidence += 0.12;
      if (temper === 'cautious' || temper === 'withdrawn' || temper === 'guarded') confidence -= 0.12;
      // Lived contact with this species steadies the hand.
      if (fought) {
        confidence = Math.min(1, confidence + 0.2);
        fear = Math.max(0, fear - 0.15);
      }
      // Mauled: scarred survivor of this species — respect without panic erase.
      var mauled = !!(fought && scars.length > 0);
      if (mauled) {
        fear = Math.min(1, fear + 0.1);
        confidence = Math.max(0, confidence - 0.05);
      }
      fear = Math.max(0, Math.min(1, fear));
      confidence = Math.max(0, Math.min(1, confidence));

      // Curve params from the one personality read (not spawn-time 3-bucket).
      var fleeLine = 0.52;
      if (temper === 'bold') fleeLine = 0.38;
      else if (temper === 'intense') fleeLine = 0.42;
      else if (temper === 'prickly') fleeLine = 0.45;
      else if (temper === 'cautious' || temper === 'withdrawn' || temper === 'guarded') fleeLine = 0.62;
      else if (temper === 'suspicious' || temper === 'cynical') fleeLine = 0.55;
      fleeLine += (fear - 0.3) * 0.25;
      fleeLine -= (confidence - 0.4) * 0.25;
      // Phase 5 channel: personal know.fought bends the flee line.
      // 0.14 (not 0.12) keeps a clear band at common probe HPs (30%/45%)
      // after fear/confidence drift — and we round to 3dp so float edges
      // like 0.30000000000000004 cannot flip fighterShouldFlee.
      if (fought) fleeLine -= 0.14;
      fleeLine = Math.round(Math.max(0.15, Math.min(0.75, fleeLine)) * 1000) / 1000;

      // SURVIVAL FLOOR (2026-11-14): lived knowledge and confidence may make
      // a villager hold a line longer in a fight that is still live, but
      // never stay in a LOST one longer than they did before Phase 5.
      // Letting know.fought lower the leave line (and retag steady people as
      // 'brave') was the carrier of the survival collapse on the matched
      // band (4/8 -> 1/8, sim-transplant15c): veterans stayed and died.
      // rawLine keeps the personality curve for readers that only ever make
      // a fighter more careful; fleeLine is what every leave decision uses.
      var rawLine = fleeLine;
      var legacyLine = temper === 'bold' ? 0.4 : temper === 'cautious' ? 0.5 : 0.7;
      fleeLine = Math.max(rawLine, legacyLine);

      // The tag is personality, as before Phase 5; knowledge reaches the
      // fight through speciesFought, not by turning helpers into chargers.
      // Bravery comes from temperament only (a low lived line must not make
      // a steady villager 'brave'); caution still comes from fear of the
      // unknown (a high personality line) or a careful temperament, as on
      // master, so frightened helpers still run in the first round.
      var aiTag = 'helpful';
      if (temper === 'bold' || temper === 'intense') aiTag = 'brave';
      else if (rawLine >= 0.58 || temper === 'cautious' || temper === 'withdrawn' || temper === 'guarded') aiTag = 'cautious';

      // knowsTricks stays false here — villageKnowsTrick is a different
      // (village-shared) channel; Phase 5's personal channel is know.fought.
      return {
        vid: vid,
        hpFrac: hpFrac,
        fear: fear,
        confidence: confidence,
        temperament: temper,
        curve: { fleeLine: fleeLine, rawLine: rawLine, aiTag: aiTag },
        species: {
          id: foeId,
          fought: fought,
          mauled: mauled,
          knowsTricks: false,
        },
        noFlee: this.contestFleeSealed(opts),
      };
    },

    // Single contest/arena gate — both brains call this instead of each
    // privately OR-ing arenaContest / noFlee flags.
    contestFleeSealed(opts) {
      opts = opts || {};
      if (opts.noFlee) return true;
      try { if ((this.state || {}).arenaContest) return true; } catch (e) {}
      try {
        if (opts.fight && opts.fight.noFlee) return true;
      } catch (e) {}
      try { if ((this.tbfight || {}).noFlee) return true; } catch (e) {}
      return false;
    },

    // Shared "do I run?" — TB hopeless/reactive and field morale ask this.
    // sit: { hopeless, winning, hpFrac, floorFlee }
    fighterShouldFlee(st, sit) {
      sit = sit || {};
      if (!st || st.noFlee) return false;
      var hpFrac = sit.hpFrac != null ? sit.hpFrac : st.hpFrac;
      if (!Number.isFinite(hpFrac)) return false;
      var fleeLine = (st.curve && st.curve.fleeLine != null) ? st.curve.fleeLine : 0.5;
      // Past the caller's own break point (the field engine's fleeAt already
      // folds in gear, allies and the day): leave, as before Phase 5.
      if (sit.floorFlee) return true;
      if (sit.winning && hpFrac >= 0.05) return false;
      // A fight read as lost with certainty is left at any HP.
      if (sit.hopeless && sit.certain) return true;
      if (sit.hopeless && hpFrac < fleeLine) return true;
      return false;
    },

    // Stamp shared state onto a TB fighter so villagerDecide (pure) and
    // hopeless/ability paths read the same curves without a Game handle.
    applyFighterState(f, foeId) {
      if (!f || !f.villagerId) return null;
      var foe = foeId || null;
      if (!foe) {
        try {
          var fighters = ((this.tbfight || {}).fighters) || [];
          for (var i = 0; i < fighters.length; i++) {
            var o = fighters[i];
            if (!o || !o.alive || o.fled) continue;
            if (o.kind === 'monster' || o.kind === 'hostile') {
              foe = o.id || (o.mdef && o.mdef.id) || null;
              if (foe) break;
            }
          }
        } catch (e) {}
      }
      var st = this.fighterState(f.villagerId, {
        foeId: foe,
        hp: f.hp,
        maxHp: f.maxHp,
        noFlee: !!(this.tbfight && this.tbfight.noFlee),
        fight: this.tbfight || null,
      });
      f._fighterState = st;
      f.ai = st.curve.aiTag;
      f.fleeLine = st.curve.fleeLine;
      f.fighterFear = st.fear;
      f.fighterConfidence = st.confidence;
      f.speciesFought = st.species.fought;
      f.speciesMauled = st.species.mauled;
      return st;
    },

    // ---------- STATE ----------
    agencyState() {
      var v = this.state.village;
      v.agency = v.agency || {};
      var a = v.agency;
      a.profiles = a.profiles || {};
      a.potential = a.potential || {};
      a.exped = a.exped || {};
      a.know = a.know || {};
      a.xp = a.xp || {};
      a.tier = a.tier || {};
      a.scars = a.scars || {};
      a.ach = a.ach || [];
      a.stats = a.stats || {};
      a.teachable = a.teachable || {};
      a.lessons = a.lessons || {}; // villager->villager field lessons (longsim agency r2 2026-10-11)
      // transfer high-potential seeds planted at genRoster time
      if (this._pendingPotential && !a._potTransferred) {
        for (var i = 0; i < this._pendingPotential.length; i++) {
          var e = this._pendingPotential[i];
          if (e && e.id) a.potential[e.id] = e.kind;
        }
        a._potTransferred = true;
      }
      return a;
    },
    // FLEDKIND (w13, lead 2026-12-24): who fled which kind of beast
    // hopeless today. Kept by day like the post-flee rest; it never
    // outlives the day.
    noteFledKind(mid, vids) {
      if (!mid) return;
      var day = this.postFleeRestDay ? this.postFleeRestDay() : 0;
      this._fledKind = this._fledKind || {};
      for (var i = 0; i < (vids || []).length; i++) {
        var id = vids[i];
        if (!id || id === 'player' || id === this.villagerId) continue;
        var e = this._fledKind[id];
        if (!e || e.day !== day) e = this._fledKind[id] = { day: day, mids: [] };
        if (e.mids.indexOf(mid) === -1) e.mids.push(mid);
      }
    },
    fledKindToday(vid, mid) {
      var e = this._fledKind && this._fledKind[vid];
      if (!e || !mid) return false;
      var day = this.postFleeRestDay ? this.postFleeRestDay() : 0;
      return e.day === day && e.mids.indexOf(mid) !== -1;
    },
    // A fight is at Haven when the one it came for stands on Haven's ground.
    fightAtHaven(vid) {
      try {
        var v = this.state.village || {};
        var hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        if (!vid || vid === 'player' || vid === this.villagerId) return !!(this.map && this.map.px === hx && this.map.py === hy);
        var n = this.npcNode ? this.npcNode(vid) : null;
        return !n || (n.nx === hx && n.ny === hy);
      } catch (e) { console.warn('[agency] fight at haven', e); return true; }
    },
    agencyOf(vid) {
      var a = this.agencyState();
      if (!a.stats[vid]) a.stats[vid] = { expeditions: 0, monsterKills: 0, caches: 0, nodes: {} };
      if (!a.know[vid]) a.know[vid] = { plants: 0, monsters: 0, places: [], fought: [] };
      if (!a.know[vid].fought) a.know[vid].fought = []; // monster species they actually fought (teachable)
      if (!a.xp[vid]) a.xp[vid] = { tracking: 0, survival: 0, bravery: 0 };
      if (!a.tier[vid]) a.tier[vid] = 0;
      if (!a.scars[vid]) a.scars[vid] = [];
      return a;
    },

    // ---------- 1. RANGE PROFILES ----------
    // How far does this person go? Answered by who they are, not dice.
    npcRangingApt(vid) {
      var vp = this.vpOf(vid) || {};
      var score = 0;
      var occ = vp.occupationId || '';
      if (RANGY_OCC[occ]) score += 2;
      if (vp.knowsSnare) score += 1;
      try {
        var tags = [];
        // BREAK-IT abilities r6 2026-10-11 (sibling sweep): the stale
        // this.data.occupations path made odef {} forever, so no occupation
        // ever scored its +2 teachTags ranging bonus. Same class as the
        // ledger.js succession bug fixed the same run.
        var odef = (((this.data.characterGen || {}).occupations) || []).find(function (o) { return o.id === occ; }) || {};
        tags = odef.teachTags || [];
        if (tags.some(function (t) { return /track|forag|surviv|hunt|trail|wild/i.test(t); })) score += 2;
      } catch (e) {}
      var intel = vp.intelligence || {};
      if (intel.secondary === 'observant' || intel.primary === 'observant') score += 1;
      return score;
    },
    npcRangeProfile(vid) {
      var a = this.agencyState();
      if (a.profiles[vid]) return a.profiles[vid];
      var temp = 'steady';
      try { temp = this.npcTemper(vid); } catch (e) {}
      var goal = null;
      try { goal = this.npcGoal(vid); } catch (e) {}
      var vp = this.vpOf(vid) || {};
      var age = vp.age || 35;
      var score = 0;
      if (temp === 'bold' || temp === 'restless') score += 2;
      else if (temp === 'intense') score += 1;
      else if (temp === 'cautious' || temp === 'withdrawn') score -= 2;
      else if (temp === 'gentle') score -= 1;
      if (goal === 'explore') score += 2;
      else if (goal === 'prove' || goal === 'lead' || goal === 'escape') score += 1;
      else if (goal === 'heal' || goal === 'protect') score -= 1;
      if (age < 30) score += 1;
      else if (age > 55) score -= 2;
      else if (age > 45) score -= 1;
      score += this.npcRangingApt(vid);
      if (a.potential[vid]) score += 2; // the driven go farther
      var prof = score >= 5 ? 'explorer' : score >= 2 ? 'wanderer' : score >= -1 ? 'forager' : 'homebody';
      a.profiles[vid] = prof;
      return prof;
    },
    npcMaxDist(vid) {
      var p = this.npcRangeProfile(vid);
      var d = p === 'explorer' ? 6 : p === 'wanderer' ? 3 : p === 'forager' ? 1 : 0;
      // HOLDERLAUNCH (sim-holderlaunch-b): a homebody (range 0)
      // carrying an equipped tier>1 weapon can walk WITH a party —
      // range floor 1, party travel only in effect (the shared
      // target comes from the leader; solo ranging still needs the
      // profile gates elsewhere). Without this the profile-gate
      // waiver in findCompanion is dead: companionLaunchable and
      // startExpedition both refuse maxD < 1. Env-gated OFF;
      // off = profile range exactly, byte-identical.
      if (d < 1) {
        try {
          if (typeof process !== 'undefined' && process.env && process.env.HOLDERLAUNCH === '1') {
            var person = null;
            try { person = this.getPerson ? this.getPerson(vid) : null; } catch (e) {}
            if (!person) { try { person = this.vpOf ? this.vpOf(vid) : null; } catch (e) {} }
            if (person && !person.dead && person.equipped) {
              var items = (this.data && this.data.items) || [];
              var slots = ['melee', 'ranged'];
              for (var i = 0; i < slots.length && d < 1; i++) {
                var e = person.equipped[slots[i]];
                var iid = e && (e.itemId || e.id);
                if (!iid) continue;
                for (var j = 0; j < items.length; j++) {
                  var def = items[j];
                  if (def && def.id === iid) {
                    if (def.weapon && ((def.tier || def.lootTier || 1) > 1)) d = 1;
                    break;
                  }
                }
              }
            }
          }
        } catch (e) {}
      }
      return d;
    },

    // ---------- 2. EXPEDITIONS ----------
    // Hooked after npcNodeTravel (once per day-part). Explorers and wanderers
    // leave for multi-day expeditions; legs resolve encounters with real stakes.
    agencyTick() {
      if (this.over) return;
      var v = this.state.village;
      var a = this.agencyState();
      var hx = v.px ?? 4, hy = v.py ?? 4;
      var roster = v.roster || [];
      var playerAtHaven = (this.map.px === hx && this.map.py === hy);
      // What raw meat brings in at night travels by telling, both ways.
      if (playerAtHaven) {
        try {
          if (v.meatTale) this.meatTale(v.meatTale);
          else if (this.knowsMeatSmell && this.knowsMeatSmell()) v.meatKnown = v.meatKnown || (this.state.scholar.day || 1);
          else if (v.meatKnown) this.state.scholar.meatLesson = this.state.scholar.day || 1;
        } catch (e) { console.warn('[agency] meat known', e); }
      }
      if (playerAtHaven && v.waterTales) for (var wt of Object.keys(v.waterTales)) if (!(v.away || {})[wt]) this.waterTale(wt);
      for (var i = 0; i < roster.length; i++) {
        var rid = roster[i];
        if (rid === this.villagerId) continue;
        var vp = null;
        try { vp = this.vpOf(rid); } catch (e) {}
        if (vp && vp.dead) continue;
        try { if (this.isEngaged(rid)) continue; } catch (e) {}
        var ex = a.exped[rid];
        var away = (v.away || {})[rid];
        if (ex) {
          // base npcNodeTravel may have brought them home (duration elapsed)
          if (!away) { this.expeditionReturn(rid, playerAtHaven); continue; }
          this.expeditionLeg(rid, hx, hy, playerAtHaven);
          continue;
        }
        // at home: consider departing. Only wanderers/explorers range;
        // foragers use the base forage loop, homebodies stay.
        var prof = this.npcRangeProfile(rid);
        var _hbBypass = false;
        if (prof !== 'wanderer' && prof !== 'explorer') {
          // PROFILEGATE (sim-profilegate-a): a bid-and-selected
          // party_launch plan is a commitment the dawn scorer already
          // made; the profile gate must not veto it. The holder still
          // faces every other launch condition downstream (Haven,
          // night, danger, objectives, and startExpedition's
          // sick / range-0 / hurt<70 checks) — only the profile
          // skip is bypassed, and only for today's party_launch
          // commit. The commit is read only; no new state, no RNG.
          var _pgLaunch = false;
          try {
            if (typeof this.vbrainCommit === 'function') {
              var _pgc = this.vbrainCommit(rid);
              _pgLaunch = !!(_pgc && _pgc.day === ((this.state.scholar || {}).day || 0) && _pgc.winPlanAction === 'party_launch');
            }
          } catch (e) {}
          // HOLDERBYPASS (sim-holderbypass-a): INITSTAMP stamps
          // forager-profile w5seek holders (rangers are out/
          // engaged at the stamp tick; ranking cannot fix it —
          // sim-rangerstamp-a), and this profile skip then keeps
          // winPlanHavenTick — and the FIRSTCONTACT dawn ask —
          // from ever evaluating for them. A stamped holder
          // knows their own errand, so their own w5seek plan
          // (read only, no roster scan) bypasses ONLY this
          // profile skip; every other gate stands (Haven node,
          // night, indoor objective, danger trigger, and all
          // firstContactDawnAsk terms). Default ON
          // (sim-stackflip-a) under W5SEEK; opt-out
          // HOLDERBYPASS=0 (or W5SEEK=0) exact old behavior.
          // Browser-safe: no process at all reads ON.
          if (!_pgLaunch) {
            try {
              if (!(typeof process !== 'undefined' && process.env &&
                  (process.env.W5SEEK === '0' || process.env.HOLDERBYPASS === '0'))) {
                var _hbPlan = (v.winPlan || {})[rid];
                if (_hbPlan && _hbPlan.w5seek && (_hbPlan.needWave | 0) === 5) {
                  _hbBypass = true;
                  var _hbStats = v.winPlanStats || (v.winPlanStats = {});
                  _hbStats.holderBypassTicks = (_hbStats.holderBypassTicks || 0) + 1;
                }
              }
            } catch (e) {}
          }
          if (!_pgLaunch && !_hbBypass) continue;
        }
        var node = null;
        try { node = this.npcNode(rid); } catch (e) { continue; }
        if (!node || node.nx !== hx || node.ny !== hy) continue;
        var night = false;
        try { night = this.isNight(); } catch (e) {}
        if (night) continue;
        // OBJECTIVES (villager-objectives.js): the objective system owns the
        // door. Indoor-objective holders don't get expeditions, and expedition
        // launches respect the village danger level (tighten/defer territory
        // means nobody walks far today). Chain-safe: module may be absent.
        try {
          if (this.objOf) {
            var oo = this.objOf(rid);
            // Indoor errands normally block ranging — except a dawn-brain
            // EXPEDITION commitment, which materializes as a short chore hold
            // so the legacy lottery RNG stays intact until this tick launches.
            var _brainExped = false;
            try {
              if (typeof this.vbrainCommit === 'function') {
                var _bc = this.vbrainCommit(rid);
                _brainExped = !!( _bc && _bc.kind === 'EXPEDITION' && _bc.day === ((this.state.scholar || {}).day || 0) );
              }
            } catch (e2) {}
            if (oo && oo.indoor && oo.state === 'indoor' && !_brainExped) continue;
          }
          // TRIGGER REGISTRY (rogue P0-5): the village-danger expedition
          // gate lives in the npc-triggers.js registry row
          // 'expedition_launch' — same predicate, same threshold.
          if (this.npcTrigger && this.npcTrigger(rid, 'expedition_launch')) continue;
        } catch (e) {}
        // WIN PLAN stage updates still run here (gear/beat/companion state),
        // but departure strategy no longer re-decides on this tick when the
        // villager brain owns dawn (VILLAGER-BRAIN phase 1). Chain-safe.
        try { if (this.winPlanHavenTick) this.winPlanHavenTick(rid, hx, hy); } catch (e) {}
        // HOLDERBYPASS narrow fallthrough: a bypass-only holder
        // came here so the dawn ask could evaluate — nothing
        // more. No depart re-decide, no wanderer-chance lottery
        // (a forager gains no solo ranging from the bypass).
        if (_hbBypass) continue;
        if (typeof this.vbrainOwnsDawn === 'function' && this.vbrainOwnsDawn()) {
          // One brain: honor today's dawn commitment only. No chance roll,
          // no winPlanDepart re-decide — those feed the dawn pass instead.
          try {
            if (typeof this.vbrainExecuteDepart === 'function') {
              var _vbd = this.vbrainExecuteDepart(rid, hx, hy, playerAtHaven);
              if (_vbd === 'hold' || _vbd === 'launch') continue;
            }
          } catch (e) {}
          continue;
        }
        try {
          if (this.winPlanDepart) {
            var _wpd = this.winPlanDepart(rid, hx, hy, playerAtHaven);
            if (_wpd === 'hold' || _wpd === 'launch') continue;
          }
        } catch (e) {}
        var chance = prof === 'explorer' ? 0.09 : 0.045;
        if (a.potential[rid]) chance *= 1.6;
        if (R() < chance) this.startExpedition(rid, hx, hy, playerAtHaven);
      }
      // WIN PLAN BONDS (winnability push track 2, Arm 4 blueprint):
      // once per tick the plan-holders home at Haven tend marginal
      // bonds and stand down a window-threatening hungry muster.
      // Weekly / one-shot guards live inside the ticks; calling them
      // every tick is safe and keeps no per-villager state.
      try { if (this.winPlanBondsTick) this.winPlanBondsTick(hx, hy); } catch (e) {}
      try { if (this.winPlanMusterTick) this.winPlanMusterTick(hx, hy); } catch (e) {}
      // rising stars with the 'lead' goal: the village starts looking at them.
      // The existing contender-heat machinery takes it from there.
      try { this.agencyLeadershipTick(); } catch (e) {}
      // the village talks about what its people did. Ambient, honest.
      try { if (playerAtHaven && R() < 0.12) this.agencyDeedTalk(); } catch (e) {}
    },
    startExpedition(vid, hx, hy, announce, opts) {
      // HAVEN MEDIC DUTY (sim-medicduty-a): voluntary expeditions are
      // blocked for the duty holder — the camp healer stays at Haven.
      // DIRECTED win-plan launches (opts.tx set, win-plan.js:419) are
      // exempt: the plan's path to the table is not the duty's to veto.
      // Blocked first, before gear-up/heal-check, so a blocked holder
      // burns no gear or care on a trip that never launches.
      try {
        const directed = !!(opts && opts.tx != null && opts.ty != null);
        if (!directed && this.medicDutyHolder && this.medicDutyHolder() === vid) {
          const vv = this.state.village || {};
          vv.medicDutyBlocked = (vv.medicDutyBlocked || 0) + 1;
          return;
        }
      } catch (e) {}
      var a = this.agencyOf(vid);
      var st = this.agencyState();
      // COMPANIONGUARD (sim-companionguard-b, SHIPPED UNCONDITIONAL
      // on GO 2026-11-16: the env gate was removed — a companion call
      // must not clobber a live expedition, in the browser as in the
      // sims). When a villager is already out on a trip of their own,
      // skip them — they keep their trip and the party goes with
      // whoever is available. Returns BEFORE gear-up / heal-check, so
      // a skipped companion burns no gear or care on a trip that
      // never launches. The village counter mirrors medicDutyBlocked
      // so the instrument can cross-check skips.
      try {
        if (st.exped && st.exped[vid]) {
          var vvc = this.state.village || {};
          vvc.companionGuardSkips = (vvc.companionGuardSkips || 0) + 1;
          return;
        }
      } catch (e) {}
      // GEAR-UP + HEAL CHECK (Steve 2026-10-09): expeditions arm up from the
      // village's gear and don't walk out hurt when help is at hand. A hurt
      // villager with no healer sits this cycle out (rest, try tomorrow).
      try { if (this.villagerGearUp) this.villagerGearUp(vid, true); } catch (e) {}
      try {
        if (this.villagerHealCheck) {
          var nm0 = 'Someone';
          try { nm0 = this.displayName(vid).split(' ')[0]; } catch (e2) {}
          if (this.villagerHealCheck(vid, nm0)) return;
        }
      } catch (e) {}
      // SICK (crisis leg 2026-10-22): the feverish stay home — parity with
      // the objective departure gate (objMaybeDepart). A sick villager
      // doesn't shoulder a pack for a multi-day expedition at any severity;
      // the fire's care is days away. (villagerHealCheck above only sees
      // wound HP.)
      try { if ((this.state.village.sick || {})[vid]) return; } catch (e) {}
      if (this.caseHolds && this.caseHolds(vid)) return; // named in a case, and staying for it (betrayal.js)
      var maxD = this.npcMaxDist(vid);
      if (maxD < 1) return;
      // BOW (sim-bowopen-a, finding #2544): the launched party opens
      // ranged — stage a bow for a bowless departing villager BEFORE
      // pocketing ammo, so the staged bow gets its arrows. Env-gated
      // BOWOPEN=1 inside villagerStageBow; off is a no-op.
      try { if (this.villagerStageBow) this.villagerStageBow(vid); } catch (e) {}
      // AMMO (gap-ammo 2026-10-27): the expedition is really launching —
      // pocket stones / craft a batch from the pile before leaving.
      try { if (this.villagerPocketAmmo) this.villagerPocketAmmo(vid); } catch (e) {}
      // target: a node out there, at real distance — unless the caller
      // supplies one (WIN PLAN party launch: inviter + companion share
      // the target so their legs stay together and the fight engine can
      // find the party). Shared-target callers pass {tx, ty, duration}.
      var dist = 1 + Math.floor(R() * maxD);
      var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
      var d = pick(dirs);
      var tx = Math.max(0, Math.min(8, hx + d[0] * dist)); // 9x9 world (2026-10-07)
      var ty = Math.max(0, Math.min(8, hy + d[1] * dist)); // 9x9 world (2026-10-07)
      // SPATIAL SENSE (villager-brain): where they range is their own
      // choice from their own map — ground they have not seen, or ground
      // where they met something worth going back for. The draw above
      // stays as the fallback (brain absent / seam off) and sets how far
      // they are willing to go this time.
      if (!(opts && opts.tx != null && opts.ty != null)) {
        try {
          var _spot = (typeof this.vbrainSpatialTarget === 'function')
            ? this.vbrainSpatialTarget(vid, 'expedition', hx, hy, Math.max(1, dist)) : null;
          if (_spot) { tx = _spot.tx; ty = _spot.ty; dist = Math.max(1, _spot.dist); }
        } catch (e) { console.warn('[agency] expedition target', e); }
      }
      var duration = 8 + Math.floor(R() * 13); // 2-5 days of parts
      if (opts && opts.tx != null && opts.ty != null) {
        tx = Math.max(0, Math.min(8, opts.tx));
        ty = Math.max(0, Math.min(8, opts.ty));
        dist = Math.max(1, Math.abs(tx - hx) + Math.abs(ty - hy));
        if (opts.duration != null) duration = opts.duration;
      }
      st.exped[vid] = {
        tx: tx, ty: ty, dist: dist, legs: 0,
        sinceDay: this.state.scholar.day, sincePart: this.dayPart,
        duration: duration, finds: [], encounters: [],
      };
      // mark away so the base loop treats them as gone (it handles the clock;
      // we handle the meaning). Base return just brings them home; we narrate.
      var v = this.state.village;
      v.away = v.away || {};
      v.away[vid] = {
        nx: tx, ny: ty, purpose: 'expedition',
        sinceDay: this.state.scholar.day, sincePart: this.dayPart, duration: duration,
      };
      try { this.npcSetNode(vid, tx > hx ? hx + 1 : tx < hx ? hx - 1 : hx, ty > hy ? hy + 1 : ty < hy ? hy - 1 : hy); } catch (e) {}
      a.stats[vid].expeditions++;
      var nm = '';
      try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
      if (announce) {
        var lines = [
          `${nm} shoulders a pack. "Going far this time. Don't wait up."`,
          `${nm} is leaving — not foraging. Really leaving. "I'll bring back something worth the walk."`,
          `"${dist > 3 ? 'Gone a while' : 'Out past the ridge'}," ${nm} says, already walking. "If I'm not back in a few days... well. I'll be back."`,
        ];
        this.say('🎒 ' + pick(lines));
      }
      // LONGSIM trust r2 (2026-10-11): departures are gossip-worthy news —
      // seed two witnesses so the rumor can actually travel (was heard: [],
      // born dead — the village never learned anyone had left). Same pattern
      // as the objective-departure path in villager-objectives.js.
      // DEPARTURE-PURPOSE (journey landing r32 2026-10-20): a multi-day
      // expedition is not a walk-out — mark it so the gossip render tells
      // the truth ("set out on a long trek", not "walked away").
      // TRIGGER REGISTRY (rogue P0-5): the witness shuffle + seeding lives
      // in the npc-triggers.js registry row 'departure'.
      try { if (this.npcTrigger) this.npcTrigger(vid, 'departure', { dims: { who: vid, purpose: 'expedition' } }); } catch (e) {}
    },
    // PINQUAD (sim-pinquaddoor-b, finding #2619): pin a launched quad.
    // A launch is a one-dawn decision re-scored daily, so the party
    // dissolves before the fight (the sense returns whoever is still
    // standing together — fresh band: 3 quads launched, 0 three-vid
    // encounters). The pin records the launch AS the party: launcher +
    // three named companions, written onto EACH member's current
    // expedition record. The sense + the door read the pin, not the
    // churned same-target scan. Lifetime is the expedition record
    // itself: expeditionReturn deletes the record (pin dies when the
    // fighter comes home); a re-launch overwrites it (newest pin
    // wins). Only the launch sites call this, only for exactly three
    // companions. Env-gated: off = no pin ever written, byte-identical.
    pinQuadParty(launcher, companions) {
      var on = false;
      try { on = (typeof process !== 'undefined' && process.env && process.env.PINQUAD === '1'); } catch (e) {}
      if (!on) return false;
      if (!launcher || !companions || companions.length !== 3) return false;
      var st = null;
      try { st = this.agencyState ? this.agencyState() : null; } catch (e) { return false; }
      if (!st || !st.exped) return false;
      var party = [launcher].concat(companions.slice(0, 3));
      for (var i = 0; i < party.length; i++) {
        var ex = st.exped[party[i]];
        if (!ex) continue; // a member whose expedition never started carries no pin
        ex.pinnedParty = party.slice();
      }
      return true;
    },
    // PINQUAD: the fighter's pinned companions — the pin on their own
    // expedition record, minus the fighter, filtered to alive + on the
    // roster, in pinned order. [] with no pin / PINQUAD off. The ONLY
    // exclusion is death: a companion whose own expedition record
    // churned or ended still counts as travelling (the pin is the
    // commitment — the known fiction cost of this lever, see the
    // prereg). Never the scholar (the player's own party system is
    // separate). Pure read: no RNG, no state writes.
    pinnedQuadAllies(vid) {
      var on = false;
      try { on = (typeof process !== 'undefined' && process.env && process.env.PINQUAD === '1'); } catch (e) {}
      if (!on) return [];
      var st = null;
      try { st = this.agencyState ? this.agencyState() : null; } catch (e) { return []; }
      if (!st || !st.exped || !st.exped[vid] || !st.exped[vid].pinnedParty) return [];
      var pin = st.exped[vid].pinnedParty;
      var v = null;
      try { v = this.state && this.state.village; } catch (e) { return []; }
      var roster = (v && v.roster) || [];
      var out = [];
      for (var i = 0; i < pin.length; i++) {
        var rid = pin[i];
        if (!rid || rid === vid) continue;
        if (rid === this.villagerId) continue;
        if (roster.indexOf(rid) === -1) continue;
        var alive = true;
        try { var p = this.vpOf ? this.vpOf(rid) : null; alive = !!(p && !p.dead); } catch (e) { alive = true; }
        if (!alive) continue;
        out.push(rid);
      }
      return out;
    },
    expeditionLeg(vid, hx, hy, playerAtHaven) {
      var st = this.agencyState();
      var a = this.agencyOf(vid);
      var ex = st.exped[vid];
      if (!ex) return;
      ex.legs++;
      // HOMEWARD (w13, lead 2026-12-24): the line nobody walks out under
      // (villagerHealCheck: below it you rest or are healed first) holds out
      // there too. Someone who falls below it turns for home, by the same
      // judgement for everyone; out there no healer is at hand. They walk
      // home a node a leg and meet only what stands on that ground.
      try {
        var _hv = ((this.state.village || {}).health || {})[vid];
        var _hpNow = (_hv === undefined || _hv === null) ? 100 : Number(_hv);
        if (!ex.homeward && Number.isFinite(_hpNow) && _hpNow < this.fitToRangeHp()) {
          ex.homeward = true; ex.tx = hx; ex.ty = hy;
          var _aw = ((this.state.village || {}).away || {})[vid];
          if (_aw) { _aw.nx = hx; _aw.ny = hy; }
          ex.encounters.push('turned for home hurt (' + Math.round(_hpNow) + ')');
          var _vv0 = this.state.village; _vv0.homewardTurns = (_vv0.homewardTurns || 0) + 1;
        }
        if (ex.homeward) {
          var _hn = this.npcNode ? this.npcNode(vid) : null;
          if (_hn && _hn.nx === hx && _hn.ny === hy) {
            try { delete ((this.state.village || {}).away || {})[vid]; } catch (e2) { console.warn('[agency] homeward away', e2); }
            this.expeditionReturn(vid, playerAtHaven);
            return;
          }
        }
      } catch (e) { console.warn('[agency] homeward', e); }
      // move a node toward the target (they're out there, living)
      var node = null;
      try { node = this.npcNode(vid); } catch (e) { return; }
      var nx = node.nx, ny = node.ny;
      if (nx !== ex.tx || ny !== ex.ty) {
        nx += Math.sign(ex.tx - nx); ny += Math.sign(ex.ty - ny);
        nx = Math.max(0, Math.min(8, nx)); ny = Math.max(0, Math.min(8, ny)); // 9x9 world (2026-10-07)
        try { this.npcSetNode(vid, nx, ny); } catch (e) {}
        var walked = Math.abs(nx - hx) + Math.abs(ny - hy);
        if (!ex.far || walked > ex.far.d) ex.far = { nx: nx, ny: ny, d: walked };
        var key = nx + ',' + ny;
        a.stats[vid].nodes[key] = true;
        // SPATIAL SENSE: ground walked is ground known.
        try { if (this.newGround && this.vbrainPlaceVisits && !(nx === hx && ny === hy) && this.vbrainPlaceVisits(vid, nx, ny) === 0) this.newGround(vid); } catch (e) { console.warn('[agency] new ground', e); } // Wanderlust (party.js)
        try { if (this.vbrainNotePlace) this.vbrainNotePlace(vid, nx, ny); } catch (e) { console.warn('[agency] note place', e); }
      }
      // REARM-WITNESS (sim-rearm-witness-b): standing on this node, the
      // walker sees what's here — a wild corpse holding a loaded gun is
      // a take, through the shared transfer (REARM_CELLS=1, channel
      // 'expedition'). Once per leg, on the node they stand on whether
      // they moved this leg or were already at the target. The step
      // itself is a pure node-match scan, no RNG.
      try { if (this.villagerRearmExpeditionStep) this.villagerRearmExpeditionStep(vid, nx, ny); } catch (e) {}
      var dist = Math.abs(nx - hx) + Math.abs(ny - hy);
      // XP accrues just for being out there and paying attention
      var mult = st.potential[vid] ? 2 : 1;
      a.xp[vid].tracking += mult;
      a.xp[vid].survival += mult;
      // VILLAGER XP (Steve 2026-10-09): ranging the wild is field work.
      try { if (this.creditDeed) this.creditDeed(vid, 'discovery'); } catch (e) { console.warn('[tracks] expedition deed', e); }
      // one draw per leg: what else the leg turns up (cache, sign,
      // stranger) when no monster on this ground hears them.
      var roll = R();
      // WHAT THEY MEET IS WHAT IS THERE (Steve 2026-12-17: "ver few
      // things in this should be 'dice3 driven"): a monster on the ground
      // they stand on that hears them (party.js villagersHeard: the
      // walkers, the ground's cover, its senses; got-away-today kept), not
      // a per-leg coin and a pick from the wave pool. The live game's
      // SIGNWEIGHT leg-chance boost and SEEKDECAY's leg decay raised and
      // lowered that coin; with no coin they change no leg outcome, so
      // they no longer count anything here (merge review 2026-12-23).
      // The directed sign walk that fed them (VETASK seekSign) is
      // unreachable until it is rebound to the calendar (agent/w13-vetask).
      // RAW MEAT AT NIGHT (party.js villagerNightScent, 2026-12-23): the rule
      // you sleep under. Woken with it there, they meet it as they meet
      // anything; if it is still standing after, the meat is its.
      var _sc = null;
      try { _sc = this.villagerNightScent ? this.villagerNightScent(vid, nx, ny) : null; } catch (e) { console.warn('[agency] night scent', e); }
      if (_sc && _sc.kind === 'woke') {
        this.expeditionMonster(vid, dist, playerAtHaven, _sc.m);
        if (st.exped[vid] === ex && this.worldMonsters().indexOf(_sc.m) >= 0) { ex.meat = []; ex.meatLost = _sc.m.id; }
        return;
      }
      var _met = this.expeditionMonsterHere ? this.expeditionMonsterHere(vid, nx, ny) : null;
      if (_met) { this.expeditionMonster(vid, dist, playerAtHaven, _met); return; }
      if (roll < 0.14) { this.expeditionCache(vid, dist); return; }
      if (roll < 0.14 + 0.22) { this.expeditionSign(vid, dist); return; }
      if (roll < 0.14 + 0.22 + 0.07) { this.expeditionStranger(vid, dist); return; }
      // tier check: sustained ranging changes people
      this.agencyTierCheck(vid, playerAtHaven);
    },
    // FIELD FIGHTS (Steve 2026-10-08): expedition meetings are real
    // blow-by-blow fights — real stats, the monster's real attack data.
    // The old flat death/hurt/evade/kill rolls are gone. The pre-fight
    // awareness check ("saw it, gave it room") stays — it decides contact,
    // not outcome. Once steel is crossed, the fight decides.
    // The world monster on this ground that hears the walkers, or null.
    // Titans and network nodes are faced by a coalition, never a ranger;
    // a monster standing on your own tile is your fight.
    expeditionMonsterHere(vid, nx, ny) {
      var list = [];
      try { list = this.worldMonsters ? this.worldMonsters() : []; } catch (e) { console.warn('[agency] world monsters', e); return null; }
      var ids = [vid];
      try { ids = [vid].concat((this.npcsOnNode ? this.npcsOnNode(nx, ny) : []).filter(function (x) { return x !== vid; })); } catch (e) { console.warn('[agency] on node', e); }
      for (var i = 0; i < list.length; i++) {
        var wm = list[i];
        if (!wm || wm.tx !== nx || wm.ty !== ny || wm.titan || wm.networkNode) continue;
        if (this.map && wm.tx === this.map.px && wm.ty === this.map.py) continue;
        var mdef = (this.data.monsters || []).find(function (d) { return d.id === wm.id; }) || {};
        var h = null;
        try { h = this.villagersHeard ? this.villagersHeard(wm, mdef, ids) : { heard: true, vid: vid }; } catch (e) { console.warn('[agency] heard', e); h = null; }
        if (h && h.heard && h.vid === vid) return wm;
      }
      return null;
    },
    expeditionMonster(vid, dist, playerAtHaven, world) {
      // POST-FLEE REST (sim-postflee-a 2026-10-25): a critically wounded
      // fleer fights nothing for the rest of the day. The entry check
      // precedes all agency reads, so it holds even when agency state is
      // uninitialized in a probe process.
      if (this.isPostFleeResting && this.isPostFleeResting(vid)) return;
      // TABLE SANCTITY (2026-10-12, Steve): while the table sits, the world
      // holds its breath — expeditions meet nothing out there. The village
      // is at the table or watching it; every stake is the table's own.
      // TRIGGER REGISTRY (rogue P0-5): the hard gate lives in the
      // npc-triggers.js registry row 'table_sits' — tableActive() unchanged.
      if (this.npcTrigger && this.npcTrigger(null, 'table_sits')) return;
      var a = this.agencyOf(vid);
      var st = this.agencyState();
      var pool = [];
      try { pool = this.monsterWavePool ? this.monsterWavePool() : (this.data.monsters || []); }
      catch (e) { pool = this.data.monsters || []; }
      if (!pool.length) return;
      // MEETSUPPLY (sim-meetsupply-a): sign ground is Producer
      // country. A directed deed party (expedition stamped
      // meetSign from a perceived sign) standing within 1 of
      // the sign node, sign still fresh (<=14d), meets a
      // Producer with probability 0.50 (uniform among wave-5
      // in the pool — any Producer, never ledger-targeted),
      // else the old uniform pick. One extra draw only here.
      // A monster on the map (expeditionMonsterHere): that one, no pick.
      var m = null;
      if (world) m = (this.data.monsters || []).find(function (d) { return d.id === world.id; }) || null;
      if (!m) try {
        var _msOn = !(typeof process !== 'undefined' && process.env && (process.env.MEETSUPPLY === '0' || process.env.W5SEEK === '0')); // default ON (sim-stackflip-a), browser-safe
        var _ex0 = st.exped && st.exped[vid];
        var _ms = _msOn && _ex0 && _ex0.meetSign;
        if (_ms) {
          var _node = this.npcNode ? this.npcNode(vid) : null;
          var _day = ((this.state || {}).scholar || {}).day || 0;
          if (_node && Math.abs(_node.nx - _ms.x) <= 1 && Math.abs(_node.ny - _ms.y) <= 1 && _day - _ms.day <= 14) {
            // C49: the sign's own wave (a wave-3 or wave-4 kind the seat lacks, or a Producer).
            var _sw = (_ms.wave | 0) || 5;
            var _w5 = pool.filter(function (x) { return x && (x.wave | 0) === _sw; });
            if (_w5.length && R() < 0.50) {
              m = pick(_w5);
              try {
                var _vv = this.state.village || {};
                _vv.winPlanStats = _vv.winPlanStats || {};
                _vv.winPlanStats.meetSignGroundPicks = (_vv.winPlanStats.meetSignGroundPicks || 0) + 1;
                _vv.winPlanStats.meetSignGroundW5 = (_vv.winPlanStats.meetSignGroundW5 || 0) + 1;
              } catch (e) {}
            }
          }
        }
      } catch (e) { m = null; }
      // SIGNWEIGHT (sim-signweight-a): sign ground is wave-4
      // country. Seekcontact pooled: directed trio walked
      // fresh sign 17/17, gateW4 70, contacts 1 — the uniform
      // pool pick drowned the sign, and the gate's SEEK opens
      // only on a trick the village knows. A directed trio
      // (seekSign stamp from perceived sign) within 1 node
      // of the sign, age <=21d, meets with p=0.60 a wave-4
      // species whose trick the village knows (sign species
      // weighted 3x — the beast they walked to find is
      // likeliest; its kin hold the same ground). No
      // trick-known wave-4 in pool: the sign species itself
      // (gate trick-holds honestly, observation teaches).
      // Default ON layered on SEEKCONTACT + VETASK
      // (sim-seekflip-a flip); any of the three =0
      // draws nothing, exact old. Browser = ON.
      // MEETSUPPLY above keeps precedence (a
      // Producer pick is never overwritten). Perception-
      // clean: stamp + standing node + village trick
      // knowledge only; never worldMonsters/spawn tables.
      if (!m) {
        try {
          var _swOn = !(typeof process !== 'undefined' && process.env &&
            (process.env.SIGNWEIGHT === '0' || process.env.SEEKCONTACT === '0' ||
             process.env.VETASK === '0'));
          var _swEx2 = _swOn && st.exped && st.exped[vid] && st.exped[vid].seekSign;
          // SEEKDECAY (sim-seekdecay-a): after this launch's
          // first SEEK contact, the weighted pick decays to
          // zero for the walk — no draw, uniform pick below.
          if (_swEx2 && !(typeof process !== 'undefined' && process.env &&
              process.env.SEEKDECAY === '0') &&
              (_swEx2.seekDecayContacts || 0) >= 1) {
            var _sdNode = this.npcNode ? this.npcNode(vid) : null;
            var _sdDay = ((this.state || {}).scholar || {}).day || 0;
            if (_sdNode && Math.abs(_sdNode.nx - _swEx2.x) <= 1 &&
                Math.abs(_sdNode.ny - _swEx2.y) <= 1 &&
                _sdDay - _swEx2.day <= 21) {
              try {
                var _sdV2 = this.state.village || {};
                _sdV2.winPlanStats = _sdV2.winPlanStats || {};
                _sdV2.winPlanStats.seekDecayPicksSkipped = (_sdV2.winPlanStats.seekDecayPicksSkipped || 0) + 1;
              } catch (e) {}
            }
            _swEx2 = null;
          }
          if (_swEx2) {
            var _swNode = this.npcNode ? this.npcNode(vid) : null;
            var _swDay = ((this.state || {}).scholar || {}).day || 0;
            if (_swNode && Math.abs(_swNode.nx - _swEx2.x) <= 1 &&
                Math.abs(_swNode.ny - _swEx2.y) <= 1 && _swDay - _swEx2.day <= 21 &&
                R() < 0.60) {
              var _swSelf = this;
              var _swKnown = pool.filter(function (x) {
                return x && (x.wave | 0) === 4 && _swSelf.villageKnowsTrick &&
                  _swSelf.villageKnowsTrick(x.id);
              });
              var _swSignDef = null;
              for (var _swi = 0; _swi < pool.length; _swi++)
                if (pool[_swi] && pool[_swi].id === _swEx2.mid) { _swSignDef = pool[_swi]; break; }
              if (_swKnown.length) {
                m = pickW(_swKnown, function (x) { return x.id === _swEx2.mid ? 3 : 1; });
              } else if (_swSignDef) {
                m = _swSignDef;
              }
              if (m) {
                var _swTrick = !!(this.villageKnowsTrick && this.villageKnowsTrick(m.id));
                try {
                  var _swV2 = this.state.village || {};
                  _swV2.winPlanStats = _swV2.winPlanStats || {};
                  var _swSt = _swV2.winPlanStats;
                  _swSt.signWeightPicks = (_swSt.signWeightPicks || 0) + 1;
                  if (m.id === _swEx2.mid) _swSt.signWeightSignSpecies = (_swSt.signWeightSignSpecies || 0) + 1;
                  if (_swTrick) _swSt.signWeightTrickKnown = (_swSt.signWeightTrickKnown || 0) + 1;
                } catch (e) {}
                // Voice once per member expedition, truthful:
                // sign beast vs kin, trick claimed only if known.
                try {
                  var _swExp = st.exped[vid];
                  if (_swExp && !_swExp.signWeightVoiced && this.say) {
                    _swExp.signWeightVoiced = true;
                    var _swNm = 'Someone';
                    try { _swNm = this.displayName(vid); } catch (e) {}
                    var _swSrc = '';
                    try { _swSrc = _swEx2.source ? this.displayName(_swEx2.source) : ''; } catch (e) {}
                    var _swWhere = _swSrc ? ' where ' + _swSrc + ' said it would be' : ' right on the sign';
                    var _swLine = (m.id === _swEx2.mid)
                      ? '◈ ' + _swNm + ': "Fresh sign — and the beast itself,' + _swWhere + '.' +
                        (_swTrick ? ' We know its trick. Three strong, on purpose."' :
                          ' We don\'t know its trick yet. Eyes open."')
                      : '◈ ' + _swNm + ': "Fresh sign, and kin of it on the same ground' +
                        (_swSrc ? ' ' + _swSrc + ' marked' : '') + '.' +
                        (_swTrick ? ' This one\'s trick we know. On purpose, three strong."' :
                          ' Eyes open."');
                    this.say(_swLine);
                    try {
                      var _swV3 = this.state.village || {};
                      _swV3.winPlanStats = _swV3.winPlanStats || {};
                      _swV3.winPlanStats.signWeightVoices = (_swV3.winPlanStats.signWeightVoices || 0) + 1;
                    } catch (e) {}
                  }
                } catch (e) {}
              }
            }
          }
        } catch (e) { m = null; }
      }
      // VETTRICK (sim-vettrick-a): a vetseek trio ranges where
      // its trick-known target's sign is known — p=0.50 that
      // species instead of the uniform pick (MEETSUPPLY idiom
      // above; plan.target alone is a label, ranging is how a
      // target preference expresses). Target came from heard
      // channels only (vetseekHeardTarget); trick rechecked
      // here. One extra draw only when eligible; env-off
      // draws nothing, exact old.
      if (!m) {
        try {
          var _vtOn = (typeof process !== 'undefined' && process.env && process.env.VETSEEK === '1' && process.env.VETTRICK === '1');
          if (_vtOn) {
            var _vtV = (this.state || {}).village || {};
            var _vtPlan = (_vtV.winPlan || {})[vid] || null;
            if (_vtPlan && _vtPlan.vetseek && _vtPlan.target &&
                this.villageKnowsTrick && this.villageKnowsTrick(_vtPlan.target)) {
              var _vtDef = null;
              for (var _vti = 0; _vti < pool.length; _vti++)
                if (pool[_vti] && pool[_vti].id === _vtPlan.target) { _vtDef = pool[_vti]; break; }
              if (_vtDef && R() < 0.50) {
                m = _vtDef;
                try {
                  _vtV.winPlanStats = _vtV.winPlanStats || {};
                  _vtV.winPlanStats.vettrickPicks = (_vtV.winPlanStats.vettrickPicks || 0) + 1;
                } catch (e) {}
              }
            }
          }
        } catch (e) { m = null; }
      }
      // Default (no directed pick above): what they meet follows what
      // they can track (villager-brain, integration) — one draw from this
      // module's stream, weighted by the ranger's own tracking skill,
      // fight memory and the kill the village lacks.
      if (!m) {
        var _qRoll = R();
        try { m = (typeof this.vbrainExpeditionQuarry === 'function') ? this.vbrainExpeditionQuarry(vid, pool, _qRoll) : null; }
        catch (e) { console.warn('[agency] expedition quarry', e); m = null; }
        if (!m) m = pool[Math.min(pool.length - 1, Math.floor(_qRoll * pool.length))];
      }
      // MEETSUPPLY: a directed party that meets a Producer
      // anywhere on the trip does not claim an empty return.
      try {
        var _msw = st.exped && st.exped[vid] && st.exped[vid].meetSign;
        if (_msw && (m.wave | 0) === ((_msw.wave | 0) || 5) && st.exped) {
          var _holder = _msw.holder;
          if (_holder) for (var _k in st.exped) {
            var _e2 = st.exped[_k];
            if (_e2 && _e2.meetSign && _e2.meetSign.holder === _holder) _e2.meetSign.metW5 = true;
          }
        }
      } catch (e) {}
      var mName = 'something';
      try { mName = this.encDescribeMonster ? this.encDescribeMonster(m) : (m.unknown || 'something'); } catch (e) {}
      var nm = '';
      try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
      // PARTY WIRING (Steve 2026-10-12): villagers fight together — nearby
      // villagers (same outdoor crew, in earshot) arrive as allies through
      // the fieldFight machinery. Trust-ordered: friends answer, strangers
      // don't. The depth probe measured calledHelp 0/531 before this.
      // WIN PLAN pre-fight gate: outmatched -> go back for help (no
      // fight, plan falls back to gathering); seeking -> walk in on
      // purpose (awareness evade skipped). Null = the old path, untouched.
      var _wpg = null;
      try { _wpg = this.winPlanFightGate ? this.winPlanFightGate(vid, m) : null; } catch (e) { _wpg = null; }
      if (_wpg && _wpg.avoid) {
        try { if (st.exped[vid]) st.exped[vid].encounters.push('gave ' + (m.id || 'it') + ' room — not ready alone, going back for help'); } catch (e) {}
        // MEETSUPPLY: saw it, gave it room, lived to tell —
        // that is Producer sign with a place and a source.
        try { if (this.winPlanNoteSighting) this.winPlanNoteSighting(m.id, vid, 'gave-room', []); } catch (e) {}
        return;
      }
      var _wpSeek = !!(_wpg && _wpg.seek);
      var allyVids = [];
      try { allyVids = this.villagerFightAllies ? this.villagerFightAllies(vid) : []; } catch (e) { allyVids = []; }
      // PINQUAD (sim-pinquaddoor-b, finding #2619): a pinned quad enters
      // at the door. The third ally's only other entry is a third
      // hopeless round (rounds 2, 3, 4) and live wave-4 fights end
      // first (designated band: max 1 shout in all 8 three-vid
      // fights) — so the pinned trio is already at the door when the
      // fight opens, through the ported ALLYSLOT3 door block. Only a
      // FULL pinned trio opens the door: a non-pinned three-vid
      // meeting (co-location accident) does not. The door opens only
      // here, on the launch route — the wild/patrol routers sense the
      // pin but get no door.
      var _pinDoor = false;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.PINQUAD === '1' && allyVids.length === 3 && typeof this.pinnedQuadAllies === 'function') {
          var _pinned = this.pinnedQuadAllies(vid) || [];
          _pinDoor = _pinned.length === 3 && allyVids[0] === _pinned[0] && allyVids[1] === _pinned[1] && allyVids[2] === _pinned[2];
        }
      } catch (e) { _pinDoor = false; }
      // PARTYSTART (sim-damage-b, lever A DAMAGE; ENABLED BY DEFAULT
      // sim-partystart-enable-b, 2026-11-28 — the 1345Z confirm passed
      // ENABLE-GO on a fresh 16-seed band: median party dpr 34.75 ->
      // 76.66, first wave-4 kill, deaths guardrail held): the
      // expedition party launched together to hunt this monster —
      // the launch companions fight from round 1 (allyFromStart)
      // instead of standing by until the lead's morale read turns
      // hopeless on round 2+ and shouts them in one per round. The
      // winflee band measured allies answering on rounds 3-4 while
      // the party dealt 20-90 damage/round against a ~111 kill line;
      // the committed-corpus counterfactual puts allies-from-round-1
      // at +20% mean party dpr. PARTYSTART=0 turns it off (future
      // before/after work needs it). Off-mode (PARTYSTART=0) is
      // byte-identical to the old default-off behavior: _pinDoor ||
      // false === _pinDoor, no new RNG, no state writes. The flag
      // only opens the door at this expedition call site — the TB
      // engine and the aid/wild routers never see it.
      var _partyStart = true;
      try { if (typeof process !== 'undefined' && process.env && process.env.PARTYSTART === '0') _partyStart = false; } catch (e) { _partyStart = true; }
      // POST-FLEE REST: entry HP, so a vFlee below 25% of max can be
      // recognized after the fight's wounds land (max = max(100, entry)).
      var _pfEntryHp = 100;
      try { var _vh = (this.state.village || {}).health || {}; if (_vh[vid] !== undefined) _pfEntryHp = _vh[vid]; } catch (e) {}
      // HPGATE (sim-hpgate-b, finding #2619): HP-gate door parties.
      // A pinned quad does not walk into a wave-4+ door with a member
      // inside one round of death. The evidence: doorflee-b §6 S7 — a
      // third ally entered a door at 3 HP (9 HP armed); doorflee2-b
      // §6 S7 — leaders at 26 HP (died the next day) and 25 HP (fled
      // round 1); hypofloor-b §4 — a leader at 21 HP dying next round
      // while the monster hits 22-25 a round. The floor is 25 HP —
      // one round of focused wave-4 damage (MONSTER-WAVES.md: wave-4
      // damage 35-95, a 4-6 round fight) — for the WHOLE party,
      // leader + all three pinned allies, read live at the door. A
      // member below 25 HP cannot survive even the first exchange,
      // let alone the kill horizon. The gate is read HERE, at the
      // door-open decision, not at launch: the exhibit members were
      // near-dead AT THE DOOR (the 3-HP ally was hurt in the same
      // day's earlier door), so a launch-time gate cannot catch the
      // evidence. When it fires the party gives the monster room —
      // the existing avoid verb, not a fight relabelled: no fight,
      // no flee, no death — and the agency counter lets the driver
      // census it. Env-gated OFF by default; no RNG is drawn;
      // off-mode is byte-identical (the whole block needs HPGATE=1
      // AND a pinned door, and _pinDoor is false without PINQUAD).
      var _hpGate = null;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.HPGATE === '1' &&
            _pinDoor && m && ((m.wave | 0) >= 4)) {
          var _hgHealth = (this.state.village || {}).health || {};
          var _hgParty = [vid].concat(this.pinnedQuadAllies(vid) || []);
          for (var _hgi = 0; _hgi < _hgParty.length; _hgi++) {
            var _hgId = _hgParty[_hgi];
            var _hgHp = (_hgHealth[_hgId] !== undefined) ? _hgHealth[_hgId] : 100;
            if (_hgHp < 25) { _hpGate = { id: _hgId, hp: _hgHp }; break; }
          }
        }
      } catch (e) { _hpGate = null; }
      if (_hpGate) {
        try { st.hpgateFires = (st.hpgateFires | 0) + 1; } catch (e) {}
        try {
          var _hgNm = '';
          try { _hgNm = this.displayName(_hpGate.id); } catch (e) { _hgNm = 'Someone'; }
          var _hgNote = 'gave ' + (m.id || 'it') + ' room — ' + _hgNm + ' is too hurt to hold a door (' + _hpGate.hp + ' HP)';
          if (st.exped[vid]) st.exped[vid].encounters.push(_hgNote);
          // GATEAVOID (sim-gateavoid-b, finding #2695): the durable
          // gate-avoid log. The expedition note above is deleted
          // with the expedition record when the leader comes home
          // (expeditionReturn) or dies (expedDeath), so the
          // end-of-run census cannot attribute a single fire from
          // it — the leaderproj NO-GO (METRIC-BROKEN) saw 9 fires
          // as 1 note. The log entry is written HERE, at fire
          // time, onto the agency state (which survives return
          // and death), with the day + monster + kind so the
          // census can match it to the door it refused. The
          // array is created lazily, ONLY inside a gate-fire
          // block: with all gates off the key never exists and
          // the game is byte-identical. No RNG is drawn.
          var _hgDay = 0;
          try { _hgDay = (this.state.scholar && this.state.scholar.day) || 0; } catch (e) { _hgDay = 0; }
          var _hgLog = st.gateAvoids || (st.gateAvoids = []);
          _hgLog.push({ day: _hgDay, vid: vid, mid: m.id || null, kind: 'hold', name: _hgNm, hp: _hpGate.hp, projHp2: null, note: _hgNote });
        } catch (e) {}
        return;
      }
      // LEADERHPGATE (sim-leaderhpgate-b, finding #2619): the
      // leader-HP gate. A pinned quad does not walk into a wave-4+
      // door with its LEADER inside one round of death. The evidence
      // (hpgate-b §5 sense test): the d57 reunion flee was really
      // the leader collapsing — Patrick 67 → 44 → 22 HP in two
      // rounds under focused monster damage (22–25/round, hypofloor-b
      // §4) — while Victor, the whole-party gate's trigger at 23 HP,
      // was never hit. The trigger (any member < 25) and the
      // mechanism (leader HP collapse) coincided without being the
      // same thing. This gate reads the LEADER only, live at the
      // door, strict < 25 — the same number as HPGATE, the same
      // door-open decision, the same avoid verb (no fight, no flee,
      // no death) and the same counter shape. Env-gated OFF by
      // default; no RNG is drawn; off-mode is byte-identical (the
      // whole block needs LEADERHPGATE=1 AND a pinned door).
      // SUBSUMPTION, stated here so the prereg can price it: the
      // HPGATE block above checks [leader, ...pinned] in order and
      // fires on ANY member < 25, so with HPGATE=1 on the same leg
      // this gate's condition (leader < 25) is already covered —
      // its marginal fires are expected to be 0, and the arm's
      // yield is the leader-projection diagnostic (see the
      // analyzer's S10): whether a PROJECTION gate (leader HP after
      // one/two rounds of focused wave-4 damage) would have a pool
      // the < 25 floor never touches. The gate is placed AFTER
      // HPGATE deliberately: an additional gate alongside the
      // whole-party floor, so its counter measures marginal fires
      // only — never stealing attribution from HPGATE's census.
      var _lhGate = null;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.LEADERHPGATE === '1' &&
            _pinDoor && m && ((m.wave | 0) >= 4)) {
          var _lhHealth = (this.state.village || {}).health || {};
          var _lhHp = (_lhHealth[vid] !== undefined) ? _lhHealth[vid] : 100;
          if (_lhHp < 25) { _lhGate = { id: vid, hp: _lhHp }; }
        }
      } catch (e) { _lhGate = null; }
      if (_lhGate) {
        try { st.leaderhpgateFires = (st.leaderhpgateFires | 0) + 1; } catch (e) {}
        try {
          var _lhNm = '';
          try { _lhNm = this.displayName(_lhGate.id); } catch (e) { _lhNm = 'Someone'; }
          var _lhNote = 'gave ' + (m.id || 'it') + ' room — ' + _lhNm + ' is too hurt to lead a door (' + _lhGate.hp + ' HP)';
          if (st.exped[vid]) st.exped[vid].encounters.push(_lhNote);
          // GATEAVOID (sim-gateavoid-b, finding #2695): the durable
          // gate-avoid log — same shape as the HPGATE block above
          // (kind 'lead'); written at fire time onto the agency
          // state, which survives expeditionReturn and expedDeath.
          var _lhDay = 0;
          try { _lhDay = (this.state.scholar && this.state.scholar.day) || 0; } catch (e) { _lhDay = 0; }
          var _lhLog = st.gateAvoids || (st.gateAvoids = []);
          _lhLog.push({ day: _lhDay, vid: vid, mid: m.id || null, kind: 'lead', name: _lhNm, hp: _lhGate.hp, projHp2: null, note: _lhNote });
        } catch (e) {}
        return;
      }
      // LEADERPROJ (sim-leaderproj-b, finding #2619): the
      // leader-PROJECTION gate. A pinned quad does not walk into a
      // wave-4+ door with its LEADER projected at or below the
      // 25-HP floor within two rounds of focused wave-4 damage
      // (~25 HP/round, hypofloor-b §4). The evidence
      // (leaderhpgate-b §9 + S10): on band 107375-107382 the
      // projection census would have touched 4 of the 6 fought
      // doors — the d108 leader death (Petra entered at 64 HP,
      // projected 14 HP after two rounds, died round 7 with the
      // monster at 44 HP) and the d147 flee (Vitalina entered at
      // 51 HP, projected 1 HP, fled at 16 HP) — doors no < 25
      // floor ever refuses, because the leader walks in healthy
      // and collapses in the fight. The gate reads the LEADER's
      // live HP at the door, projects it two rounds forward at
      // 25/round, and refuses when the projection is at or below
      // the 25-HP floor (leader HP <= 75). Same avoid verb as the
      // floors (no fight, no flee, no death), same counter shape.
      // Env-gated OFF by default; no RNG is drawn; off-mode is
      // byte-identical (the whole block needs LEADERPROJ=1 AND a
      // pinned door). Placed AFTER LEADERHPGATE deliberately, so
      // its counter measures marginal fires only — a door HPGATE
      // or LEADERHPGATE already refused is never counted here.
      // The projection is a forecast, not a fact: the monster may
      // not focus the leader, and the quad may kill first — the
      // pilot prices whether refusing these doors buys fewer
      // flees/deaths per door, not whether the forecast is exact.
      var _lpGate = null;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.LEADERPROJ === '1' &&
            _pinDoor && m && ((m.wave | 0) >= 4)) {
          var _lpHealth = (this.state.village || {}).health || {};
          var _lpHp = (_lpHealth[vid] !== undefined) ? _lpHealth[vid] : 100;
          var _lpProj = _lpHp - 50;
          if (_lpProj <= 25) { _lpGate = { id: vid, hp: _lpHp, proj: _lpProj }; }
        }
      } catch (e) { _lpGate = null; }
      if (_lpGate) {
        try { st.leaderprojFires = (st.leaderprojFires | 0) + 1; } catch (e) {}
        try {
          var _lpNm = '';
          try { _lpNm = this.displayName(_lpGate.id); } catch (e) { _lpNm = 'Someone'; }
          var _lpNote = 'gave ' + (m.id || 'it') + ' room — ' + _lpNm + ' is too hurt to lead a door (projected ' + _lpGate.hp + ' HP, ' + _lpGate.proj + ' HP in two rounds)';
          if (st.exped[vid]) st.exped[vid].encounters.push(_lpNote);
          // GATEAVOID (sim-gateavoid-b, finding #2695): the durable
          // gate-avoid log — same shape as the floor gates above
          // (kind 'proj', projHp2 carries the two-round forecast);
          // written at fire time onto the agency state, which
          // survives expeditionReturn and expedDeath.
          var _lpDay = 0;
          try { _lpDay = (this.state.scholar && this.state.scholar.day) || 0; } catch (e) { _lpDay = 0; }
          var _lpLog = st.gateAvoids || (st.gateAvoids = []);
          _lpLog.push({ day: _lpDay, vid: vid, mid: m.id || null, kind: 'proj', name: _lpNm, hp: _lpGate.hp, projHp2: _lpGate.proj, note: _lpNote });
        } catch (e) {}
        return;
      }
      // CHAMPRESTRAINT (sim-champrestraint-b, tracker blank #1):
      // lead protection for champion parties. The standing199
      // corpus: 5 wave-4 lead deaths after HOLDERLAUNCH+GEARACCESS,
      // 4 in round 1 taking 14-37 damage — leads wounded
      // mid-expedition (launch already blocks health <70; fight
      // entry HP is village health verbatim) meeting another
      // wave-4 beast while the tier-weapon ally keeps the party
      // strong enough to stay out. When a party carrying an
      // equipped tier>1 weapon meets a wave-4+ monster and the
      // leader is below 40 health (one round of wave-4 damage,
      // 35-95), the champion calls it: give it room, walk home,
      // voiced by name — no fight, no flee, no death, no RNG.
      // Ordinary parties (no tier holder) keep today's behavior;
      // attribution stays on the holderlaunch pair. Env-gated
      // OFF by default; off = no writes, no counter key,
      // byte-identical.
      var _crGate = null;
      try {
        if (typeof process !== 'undefined' && process.env && process.env.CHAMPRESTRAINT === '1' &&
            m && ((m.wave | 0) >= 4)) {
          var _crHealth = (this.state.village || {}).health || {};
          var _crHp = (_crHealth[vid] !== undefined) ? _crHealth[vid] : 100;
          if (_crHp < 40) {
            var _crParty = [vid].concat(allyVids || []);
            var _crHolder = null;
            for (var _cri = 0; _cri < _crParty.length && !_crHolder; _cri++) {
              var _crP = null;
              try { _crP = this.getPerson ? this.getPerson(_crParty[_cri]) : null; } catch (e2) {}
              if (!_crP) { try { _crP = this.vpOf ? this.vpOf(_crParty[_cri]) : null; } catch (e2) {} }
              if (!_crP || _crP.dead || !_crP.equipped) continue;
              var _crItems = (this.data && this.data.items) || [];
              var _crSlots = ['melee', 'ranged'];
              for (var _crs = 0; _crs < _crSlots.length && !_crHolder; _crs++) {
                var _crE = _crP.equipped[_crSlots[_crs]];
                var _crIid = _crE && (_crE.itemId || _crE.id);
                if (!_crIid) continue;
                for (var _crj = 0; _crj < _crItems.length; _crj++) {
                  var _crD = _crItems[_crj];
                  if (_crD && _crD.id === _crIid) {
                    if (_crD.weapon && ((_crD.tier || _crD.lootTier || 1) > 1)) _crHolder = _crParty[_cri];
                    break;
                  }
                }
              }
            }
            if (_crHolder) _crGate = { holder: _crHolder, hp: _crHp };
          }
        }
      } catch (e) { _crGate = null; }
      if (_crGate) {
        try { st.champRestraintFires = (st.champRestraintFires | 0) + 1; } catch (e) {}
        var _crLeadNm = 'Someone', _crHolderNm = 'Someone';
        try { _crLeadNm = this.displayName(vid).split(' ')[0]; } catch (e) {}
        try { _crHolderNm = this.displayName(_crGate.holder).split(' ')[0]; } catch (e) {}
        var _crNote = 'gave ' + (m.id || 'it') + ' room — ' + _crLeadNm +
          ' is too hurt to lead this fight (' + _crGate.hp + ' HP); ' +
          _crHolderNm + ' called the walk home';
        try {
          if (st.exped[vid]) {
            st.exped[vid].encounters.push(_crNote);
            // cut the expedition short — the body insists (expedHurt shape)
            st.exped[vid].duration = Math.min(st.exped[vid].duration, st.exped[vid].legs + 1);
          }
        } catch (e) {}
        try {
          var _crDay = (this.state.scholar && this.state.scholar.day) || 0;
          var _crLog = st.gateAvoids || (st.gateAvoids = []);
          _crLog.push({ day: _crDay, vid: vid, mid: m.id || null, kind: 'restraint',
            name: _crLeadNm, hp: _crGate.hp, projHp2: null, note: _crNote });
        } catch (e) {}
        try {
          if (this.say) this.say(_crGate.holder === vid
            ? _crLeadNm + ' looks down at their own wounds and shakes their head. "Not like this. We walk home while we can still walk."'
            : _crHolderNm + ' looks at ' + _crLeadNm +
              '\'s wounds and shakes their head. "Not like this. We walk home while we can still walk."');
        } catch (e) {}
        return;
      }
      // FLEESTAY (sim-fleestay-b): expedition origin tag — the only
      // caller that passes it; the stay decision is scoped to
      // expedition fights and every other origin stays inert.
      var rec = this.fieldFight(vid, m, null, { awareness: !_wpSeek, allies: allyVids.length, allyVids: allyVids, allyFromStart: (_pinDoor || _partyStart), expedition: true });
      try { if (this.winPlanNoteFight) this.winPlanNoteFight(vid, allyVids); } catch (e) {}
      // The monster on the map (expeditionMonsterHere) answers for the
      // fight: killed, it is gone from the map; got away from, it has lost
      // them for today (party.js villagersHeard reads lostVids).
      if (world) {
        try {
          if (rec.outcome === 'vKill') { if (this.removeWorldMonster) this.removeWorldMonster(world); }
          else if (rec.outcome === 'vFlee' || rec.outcome === 'evade') { world.lostVids = world.lostVids || {}; world.lostVids[vid] = (this.state.scholar || {}).day || 0; }
        } catch (e) { console.warn('[agency] world monster after fight', e); }
      }
      // The village hears about a rescue — gossip fodder, honestly sourced.
      // "Mara ran into the treeline when she heard James scream."
      if (rec.calledHelp && rec.allyVid) {
        try {
          var _rw = (this.state.village.roster || []).filter(function (id) { return id !== vid && id !== rec.allyVid; });
          for (var _ri = _rw.length - 1; _ri > 0; _ri--) { var _rj = Math.floor(R() * (_ri + 1)); var _rt = _rw[_ri]; _rw[_ri] = _rw[_rj]; _rw[_rj] = _rt; /* sim audit 2026-10-14: was `_rw[_ri] = _rj; _rw[_j] = _rt` (ReferenceError — rescue gossip never spread) */ }
          this.seedGossip('rescue', { who: rec.allyVid, for: vid }, _rw.slice(0, 2));
        } catch (e) {}
      }
      var fightNote = rec.rounds + ' rounds' + (rec.vTaken ? ', ' + rec.vTaken + ' taken' : '');
      if (rec.outcome === 'evade') {
        // saw it, gave it room, lived. That's a kind of knowledge.
        a.know[vid].monsters++;
        a.xp[vid].tracking += 2 * (st.potential[vid] ? 2 : 1);
        st.exped[vid].encounters.push('evaded ' + (m.id || 'it'));
        // A hard beast seen and given room is a reason, not just a
        // sighting: it seeds a gather plan for that species and ground.
        try { if (this.winPlanSeedFromFight) this.winPlanSeedFromFight(vid, m, 'evaded'); } catch (e) {}
        return;
      }
      // contact: they fought. Fighting teaches, whatever the ending.
      // (2026-10-08: wins and drive-offs used to walk away unwounded —
      // the record said "44 taken" while health never moved. Every
      // outcome now pays the fight's real price through the hurt pipeline.)
      a.know[vid].monsters++;
      if (rec.outcome === 'vKill') {
        try { this.hurtVillager(vid, rec.vTaken, 'monster', rec); } catch (e) { console.warn('[agency] expedition kill wound', e); }
        // WAVE GATE (break-it 2026-10-09): village-wide kill minimums —
        // see resolveWildMonsterEncounter. The expedition's kill counts too.
        try { this.recordWaveKill(m.id, vid, 'agency', this.trickSummary ? this.trickSummary(rec) : null); } catch (e) {}
        try { if (this.winPlanNoteKill) this.winPlanNoteKill(vid, m); } catch (e) {}
        // MAP MEMORY (villager-mapmem 2026-10-13): the kill used to leave no
        // body at all — the meat vanished. Now the body is really there
        // (registerDeath with node override, real rot clock, real meat
        // entry), and the killer remembers where. Kills are resources.
        try {
          var _kn = this.npcNode ? this.npcNode(vid) : null;
          var _carried = null;
          if (this.mapmemNoteKill && _kn) _carried = this.mapmemNoteKill(vid, m, _kn);
          // (r12 2026-10-17): the killer butchered on the spot — the meat
          // rides home in the expedition's pack, not on a corpse the rot
          // beats. Unknown flesh arrives as 0-kcal testable, per the
          // knowledge law.
          if (_carried && st.exped[vid]) {
            st.exped[vid].meat = st.exped[vid].meat || [];
            st.exped[vid].meat.push(_carried);
          }
        } catch (e) {}
        // KILL LOOT (Steve 2026-10-09): the killer loots the body — the
        // System's gift goes in their pack and they re-equip on the spot.
        var lootNote = '';
        try {
          var dropId = this.villagerKillLoot ? this.villagerKillLoot(vid, m) : null;
          if (dropId) {
            var ldef = (this.data.items || []).find(function (d) { return d.id === dropId; }) || {};
            lootNote = ' Took ' + (ldef.name || 'something strange') + ' off the body.';
            if (this.villagerGearUp) this.villagerGearUp(vid, false);
          }
        } catch (e) {}
        a.know[vid].monsters++;
        a.xp[vid].bravery += 3 * (st.potential[vid] ? 2 : 1);
        a.stats[vid].monsterKills++;
        // FOUGHT, not just seen (gap-breadth 2026-10-10): a kill means they
        // can TEACH the species later — earned monster knowledge, one
        // species per lesson, declining by construction.
        if (m.id && a.know[vid].fought.indexOf(m.id) === -1) a.know[vid].fought.push(m.id);
        st.exped[vid].encounters.push('killed ' + (m.id || 'it') + ' (' + fightNote + ')' + (lootNote ? ' —' + lootNote : ''));
        // PARTY WIRING: the "alone" copy is a lie when someone answered the
        // shout — name the rescuer honestly.
        var aloneNote = ' — alone — ';
        if (rec.calledHelp && rec.allyVid) {
          try { aloneNote = ' — with ' + this.displayName(rec.allyVid).split(' ')[0] + ' charging in when it turned — '; } catch (e) {}
        }
        this.recordDeed(vid, 'monster_kill', `${nm} killed ${mName} out past the ridge${aloneNote}and walked home. ${fightNote}.`, 10);
        return;
      }
      if (rec.outcome === 'mFlee') {
        try { this.hurtVillager(vid, rec.vTaken, 'monster', rec); } catch (e) { console.warn('[agency] expedition drive-off wound', e); }
        a.xp[vid].bravery += 1;
        // stood it down = real contact = teachable (gap-breadth 2026-10-10).
        // Evades are just sightings — they stay flavor, never knowledge.
        if (m.id && a.know[vid].fought.indexOf(m.id) === -1) a.know[vid].fought.push(m.id);
        st.exped[vid].encounters.push('stood down ' + (m.id || 'it') + ' (' + fightNote + ')');
        this.recordDeed(vid, 'stood_down', `${nm} stood down ${mName} and kept walking. ${fightNote}.`, 4);
        return;
      }
      if (rec.outcome === 'vDie') return this.expedDeath(vid, mName, nm, playerAtHaven, m.id);
      // vFlee: real wounds from the real fight, then the hurt pipeline
      try { this.hurtVillager(vid, rec.vTaken, 'monster', rec); } catch (e) { console.warn('[agency] expedition flee wound', e); }
      // POST-FLEE REST: fled at or below 25% of max — flag the day's rest and
      // log it in the expedition encounters list, never a silent save.
      var _pfRest = false;
      try {
        var _vh2 = (this.state.village || {}).health || {};
        var _endHp = (_vh2[vid] !== undefined) ? _vh2[vid] : 0;
        if (_endHp / Math.max(100, _pfEntryHp) <= 0.25) _pfRest = this.markPostFleeRest ? !!this.markPostFleeRest(vid) : false;
      } catch (e) {}
      if (_pfRest && st.exped[vid]) st.exped[vid].encounters.push('fled ' + (m.id || 'it') + ' — staying out of sight for the rest of the day, too hurt to meet it again');
      // Fled a hard beast: that is the plan's seed — go back geared, and
      // not alone. (Wave-gated inside winPlanSeedFromFight.)
      try { if (this.winPlanSeedFromFight) this.winPlanSeedFromFight(vid, m, 'fled'); } catch (e) {}
      return this.expedHurt(vid, mName + ' (' + fightNote + ')', nm);
    },
    expedHurt(vid, mName, nm) {
      var a = this.agencyOf(vid);
      var st = this.agencyState();
      var scar = pick(['a limp that comes back in the cold', 'three white lines across the forearm', 'a flinch at sudden movement', 'a missing tip of the left ear']);
      a.scars[vid].push(scar);
      a.xp[vid].bravery += 2;
      if (st.exped[vid]) {
        st.exped[vid].encounters.push('hurt');
        // cut the expedition short — the body insists
        st.exped[vid].duration = Math.min(st.exped[vid].duration, st.exped[vid].legs + 1);
      }
      this.recordDeed(vid, 'survived_hurt', `${nm} came back mauled by ${mName} and alive. ${scar.charAt(0).toUpperCase() + scar.slice(1)} now.`, 2);
    },
    expedDeath(vid, mName, nm, playerAtHaven, monsterId) {
      var st = this.agencyState();
      var char = {};
      try { char = (this.data.villagers || []).find(function (x) { return x.id === vid; }) || {}; } catch (e) {}
      var v = this.state.village;
      try {
        // EXPEDID (2026-10-25, #1047): thread the killer's roster id through,
        // mirroring the hurtVillager path — registerDeath carries monsterId
        // (corpse + tele wave) and the fallen push below carries it too.
        // The display name stays mName, so a generated village-name alias
        // still displays exactly as before; only the plumbing now says
        // which species wore it. An absent monsterId lands null, as before.
        this.registerDeath({ kind: 'villager', villagerId: vid, name: char.name || nm, cause: mName, killerId: null,
          monsterId: monsterId || null, monsterName: mName });
      } catch (e) {}
      try { this.removeVillager(vid, 'killed'); } catch (e) {}
      // MEMORIAL ROLL (2026-10-25, #1047): expedition deaths never pushed
      // v.fallen — the roll missed them entirely. Mirror hurtVillager's
      // fallen push field for field, so the threaded monsterId lands in
      // the fallen entry, not just the corpse.
      try { v.fallen = v.fallen || []; v.fallen.push({ villagerId: vid, day: this.state.scholar.day, cause: mName, name: this.fallenName(vid), monsterId: monsterId || null, monsterName: mName }); } catch (e) {}
      delete st.exped[vid];
      if (v.away) delete v.away[vid];
      // TRIGGER REGISTRY (rogue P0-5): death reactions (gossip + moment +
      // grief voice) live in the npc-triggers.js registry row 'death' —
      // same handlers, same order, same conditions.
      // DEATH NEWS (w9 2026-12-25): the row speaks when Haven hears, not before.
      var _dn = this.deathNewsOf ? this.deathNewsOf(vid) : null;
      if (_dn && !_dn.heard) _dn.trigger = { mName: mName, nm: nm };
      else { try { if (this.npcTrigger) this.npcTrigger(vid, 'death', { mName: mName, nm: nm, playerAtHaven: playerAtHaven }); } catch (e) { console.warn('[agency] death row', e); } }
    },
    expeditionCache(vid, dist) {
      var st = this.agencyState();
      var kcal = Math.round((300 + R() * 900) * (1 + dist * 0.15));
      st.exped[vid].finds.push({ kcal: kcal });
      var a = this.agencyOf(vid);
      a.stats[vid].caches++;
      a.xp[vid].survival += 2 * (st.potential[vid] ? 2 : 1);
      // a ruin searched: practice for old_world_cache (tracks.json practice, Steve 2026-12-28)
      try { if (this.deedPractice) this.deedPractice(vid, 'ruin_search'); } catch (eP) { console.warn('[agency] cache practice', eP); }
      if (kcal > 1200) {
        var nm = '';
        try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
        this.recordDeed(vid, 'cache_haul', `${nm} found a cache out there — enough to matter.`, 6);
      }
    },
    expeditionSign(vid, dist) {
      var a = this.agencyOf(vid);
      var st = this.agencyState();
      // reading the wild: plants, tracks, places. This is how knowledge grows.
      var what = R();
      if (what < 0.45) {
        a.know[vid].plants++;
        a.xp[vid].tracking += 1;
        // LONGSIM lever 3 (2026-10-11): a teachable plant-lesson entry every
        // 2nd plant discovery (was every 3rd). Baseline: 7 entries / 20 runs
        // x200d — the villager->player plant-teach path was nearly dead.
        // Declining-by-construction is unchanged: one entry still spends one
        // unique plant lesson (agencyTeachPlant).
        if (a.know[vid].plants % 2 === 0) {
          st.teachable[vid] = st.teachable[vid] || [];
          st.teachable[vid].push({ topic: 'plants', day: this.state.scholar.day });
        }
      } else if (what < 0.75) {
        a.know[vid].monsters++;
      } else {
        var places = ['a burned farmhouse', 'an old trapline', 'a spring that runs clear', 'a ridge with a view for miles', 'a cellar full of jars'];
        var pl = pick(places);
        if (a.know[vid].places.indexOf(pl) === -1) a.know[vid].places.push(pl);
      }
      this.agencyTierCheck(vid, false);
    },
    expeditionStranger(vid, dist) {
      var a = this.agencyOf(vid);
      var nm = '';
      try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
      // someone else is out there. Sometimes that's a story.
      if (R() < 0.25) {
        this.recordDeed(vid, 'rescue', `${nm} found someone lost out past the ridge and walked them to shelter.`, 8);
      }
      a.xp[vid].survival += 1;
    },
    agencyTierCheck(vid, announce) {
      var a = this.agencyOf(vid);
      var st = this.agencyState();
      var xp = a.xp[vid];
      var total = xp.tracking + xp.survival + xp.bravery;
      var tier = total >= 120 ? 3 : total >= 60 ? 2 : total >= 25 ? 1 : 0;
      if (tier > a.tier[vid]) {
        a.tier[vid] = tier;
        // feed the visible ladder: their integration climbs, slot moments fire
        // through the existing beats (progression.js npcLadderDaily).
        try {
          var pg = this.progState();
          pg.npcInteg = pg.npcInteg || {};
          pg.npcInteg[vid] = (pg.npcInteg[vid] || 5) + 6;
        } catch (e) {}
        var nm = '';
        try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
        var lines = [
          `${nm} came back different. Quieter. Surer. The wild is writing on them.`,
          `Something in ${nm}'s eyes has changed. They've seen enough out there to stop being afraid of the dark.`,
          `${nm} doesn't boast. They don't have to. Everyone can see it.`,
        ];
        if (announce) this.say('◈ ' + pick(lines));
        try { this.seedGossip('changed', { who: vid }, []); } catch (e) {}
      }
    },
    expeditionReturn(vid, playerAtHaven) {
      var st = this.agencyState();
      var a = this.agencyOf(vid);
      var ex = st.exped[vid];
      delete st.exped[vid];
      if (!ex) return;
      // HEARD (w13): home from an expedition, they tell what they saw.
      try { if (this.winPlanTellerHome) this.winPlanTellerHome(vid); } catch (eH) { console.warn('[agency] teller home', eH); }
      // MEETSUPPLY: a directed holder who met no Producer
      // says so on coming home (no-op otherwise).
      try { if (this.winPlanMeetReturn) this.winPlanMeetReturn(vid, ex); } catch (e) {}
      var nm = '';
      try { nm = this.displayName(vid); } catch (e) { nm = 'Someone'; }
      // Water they felt out there: from the farthest ground they stood on.
      if (ex.far) { try { this.dowserHome(vid, ex.far, playerAtHaven); } catch (e) { console.warn('[agency] dowser home', e); } }
      // Their meat was taken in the night: told now, or when you are next home.
      if (ex.meatLost) { try { if (playerAtHaven) this.meatTale(vid); else this.state.village.meatTale = vid; } catch (e) { console.warn('[agency] meat tale', e); } }
      // bring home the food
      var total = 0;
      for (var i = 0; i < (ex.finds || []).length; i++) total += ex.finds[i].kcal || 0;
      if (total > 0) {
        try { this.stockPantry(total, 'Expedition haul'); } catch (e) {}
      }
      // (r12 2026-10-17): the killer's butchered meat comes home too.
      // Known-safe meat feeds the pantry; unrevealed flesh arrives as
      // 0-kcal testable items — the knowledge law holds, transport is not
      // consumption, and the cautious-test loop can now see field meat.
      var meatKcal = 0, meatUnknown = 0;
      try {
        for (var mi = 0; mi < ((ex.meat || []).length); mi++) {
          var mm = ex.meat[mi];
          if (!mm) continue;
          if (mm.kcal) meatKcal += mm.kcal;
          for (var ui = 0; ui < ((mm.unknown || []).length); ui++) {
            var uitem = mm.unknown[ui];
            var vv = this.state.village;
            vv.pantry = vv.pantry || [];
            var hexist = null;
            try {
              hexist = (this.stacksMatch && vv.pantry.find(function (p) { return this.stacksMatch(p, uitem); }.bind(this))) || null;
            } catch (e2) {}
            if (hexist) {
              hexist.units = (hexist.units || 1) + (uitem.units || 1);
              // MERGE HONESTY (journey-deepening r19 2026-10-19): hiddenKcal
              // is the value-bearing field on 0-kcal unknown flesh — the
              // reveal distributes it over ALL units. Sum it, or the second
              // haul's energy silently vanishes at reveal (measured: 2x1400
              // hauls merged revealed 560, not 1120).
              hexist.hiddenKcal = (hexist.hiddenKcal || 0) + (uitem.hiddenKcal || 0);
            }
            else vv.pantry.push(uitem);
            meatUnknown++;
          }
        }
        if (meatKcal > 0) this.stockPantry(meatKcal, 'Expedition meat', { raw: true });
      } catch (e) {}
      var dist = ex.dist || 1;
      if (dist >= 4) this.recordDeed(vid, 'mapped_far', `${nm} walked farther than anyone's gone and came back with the map in their head.`, 3);
      // TRUST LEDGER (journey landing r12 2026-10-13): reason attributed.
      try { this.bumpTrust(vid, 1, 'came back from an expedition'); } catch (e) {}
      // the return is news, if you're there to see it
      if (playerAtHaven) {
        var bits = [];
        if (total > 0) bits.push(`+${total} kcal for the pantry`);
        if (meatKcal > 0) bits.push(`+${meatKcal} kcal of meat`);
        if (meatUnknown > 0) bits.push(`strange meat (unknown flesh — test it cautiously)`);
        if ((ex.encounters || []).length) bits.push(`${ex.encounters.length} ${ex.encounters.length === 1 ? 'story' : 'stories'}`);
        if (a.scars[vid].length) bits.push('a new scar');
        // (exphurt-land-a): a hurt return reads as hurt. The homecoming
        // line is the return's lasting meaning and never mentioned the
        // hurt that cut the trip short — append a hurt clause when the
        // returnee is hurt AT return (hp 1..7, the shouldHurtReturn
        // gate; encounters-includes-'hurt' is deliberately NOT the
        // predicate, so a villager hurt mid-trip but healed before
        // return reads as healthy). Healthy returns never reach this
        // push, so their template stays byte-identical; the
        // direction draw below is untouched and still drawn once.
        var hpAtReturn = (this.state.village.health || {})[vid];
        if (typeof hpAtReturn === 'number' && hpAtReturn >= 1 && hpAtReturn <= 7) bits.push('hurt on the way home');
        var suffix = bits.length ? ` (${bits.join(', ')})` : '. "Nothing out there but weather."';
        var dirs = ['north', 'south', 'east', 'west'];
        this.say(`🧭 ${nm} is back from ${dist >= 4 ? 'far past' : 'past'} the ${pick(dirs)}${suffix} (Ask them what they saw.)`);
      }
      // their knowledge is askable now
      var v = this.state.village;
      v.explorerNews = v.explorerNews || {};
      v.explorerNews[vid] = { day: this.state.scholar.day, agency: true, dist: dist };
      // LONGSIM trust r2 (2026-10-11): the return is news — seed two
      // witnesses so the rumor can travel (was heard: [], born dead).
      // TRIGGER REGISTRY (rogue P0-5): the witness shuffle + seeding lives
      // in the npc-triggers.js registry row 'return'.
      try { if (this.npcTrigger) this.npcTrigger(vid, 'return'); } catch (e) {}
    },

    // ---------- 3. DEEDS & OUTSHINING ----------
    // recordDeed: the sim did something real. Report it honestly through
    // THREE channels (Steve's surfacing direction, 2026-10-04):
    //   1. THE LIVING CODEX — the village's book remembers who did what.
    //      Synced within the village; later multi-village sync reads this.
    //      A deed is a codex entry, not just a rumor.
    //   2. THE CONTEST — deeds move a villager's viewership. The leaderboard
    //      ranks villagers; being outshone becomes VISIBLE: she's above you.
    //   3. THE BROADCAST — big deeds air. The village watches the footage;
    //      the galaxy sees it too.
    // Gossip then points at things the player can VERIFY — check the codex,
    // check the board, remember the footage. That's what makes being
    // outshone undeniable instead of hearsay.
    //
    // Play-your-own-game (Steve's philosophy): public surfacing pushes
    // DIFFERENTIATION, not imitation. Deed texts celebrate distinct lanes
    // ("Mara's the one who walks far") — identity, not rank-chasing.
    recordDeed(vid, type, text, magnitude) {
      // TRIGGER REGISTRY (rogue P0-5): the deed surfacing (deed ledger +
      // living Codex + contest viewership board + broadcast + gossip +
      // moment + overheard say) lives in the npc-triggers.js registry row
      // 'deed' — same handlers, same order, same conditions. The magnitude
      // resolution stays here (DEED_MAG is module scope); the row receives
      // the resolved mag. This signature is unchanged for all callers.
      var mag = magnitude || DEED_MAG[type] || 2;
      if (this.npcTrigger) return this.npcTrigger(vid, 'deed', { type: type, text: text, mag: mag });
    },
    // codexDeeds: the village's book of who did what. Read by the codex UI.
    codexDeeds() {
      try { return ((this.state.codex || {}).deeds || []).slice(); }
      catch (e) { return []; }
    },
    // npcViewership: per-villager contest score. Deeds move it; the board ranks it.
    npcViewership(vid) {
      try {
        var vv = this.state.village;
        vv.npcViewership = vv.npcViewership || {};
        if (vv.npcViewership[vid] == null) {
          vv.npcViewership[vid] = 5 + Math.floor((((vv.trust || {})[vid] || 10)) / 12);
        }
        return vv.npcViewership[vid];
      } catch (e) { return 5; }
    },
    // playerBoardScore: your own standing — notable moments plus what you've learned.
    playerBoardScore() {
      try {
        var pg = this.progState ? this.progState() : {};
        var n = ((pg.moments || []).length);
        var breadth = 0;
        try { breadth = this.codexBreadth ? this.codexBreadth() : 0; } catch (e) {}
        return 5 + n * 2 + Math.floor(breadth / 3);
      } catch (e) { return 5; }
    },
    // villagerBoard: THE contest board, per villager, high→low. The player is
    // a row like everyone else. She's above you — visible, verifiable.
    villagerBoard() {
      var rows = [];
      try {
        var self = this;
        var roster = (this.state.village.roster || []);
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          try { var vp = this.vpOf(id); if (vp && vp.dead) continue; } catch (e) {}
          var isYou = (id === this.villagerId);
          var nm = 'Someone';
          try { nm = isYou ? 'You' : this.displayName(id); } catch (e) {}
          var score = isYou ? this.playerBoardScore() : this.npcViewership(id);
          // trend: recent deeds rising?
          var recent = 0;
          try {
            var st = this.agencyState();
            for (var j = 0; j < st.ach.length; j++) {
              var d = st.ach[j];
              if (d.vid === id && (this.state.scholar.day - d.day) <= 3) recent += d.mag;
            }
          } catch (e) {}
          rows.push({ vid: id, name: nm, score: score, you: isYou, trend: recent >= 8 ? '▲' : '' });
        }
      } catch (e) {}
      rows.sort(function (a, b) { return b.score - a.score; });
      return rows;
    },
    agencyScore(vid) {
      var st = this.agencyState();
      var score = 0;
      for (var i = 0; i < st.ach.length; i++) if (st.ach[i].vid === vid) score += st.ach[i].mag;
      var s = (st.stats[vid] || {});
      score += (s.expeditions || 0) * 2 + (s.monsterKills || 0) * 8;
      score += Object.keys(s.nodes || {}).length;
      var a = st; // tier lives keyed by vid
      score += ((a.tier || {})[vid] || 0) * 4;
      return score;
    },
    // ambient: the village talks about its people. You overhear.
    agencyDeedTalk() {
      var st = this.agencyState();
      var recent = st.ach.filter(function (d) { return (this.state.scholar.day - d.day) <= 2; }.bind(this));
      if (!recent.length) return;
      var d = pick(recent);
      var roster = (this.state.village.roster || []).filter(function (id) { return id !== this.villagerId && id !== d.vid; }.bind(this));
      if (!roster.length) return;
      var teller = pick(roster);
      var tn = '', dn = '';
      try { tn = this.displayName(teller); dn = this.displayName(d.vid); } catch (e) { return; }
      var lines = [
        `You catch ${tn} telling the fire about ${dn}. "${d.text.split('—')[0].trim()}" The story's already growing.`,
        `${tn} shakes their head, admiring. "Did you hear what ${dn} did?" You hadn't. Now you have.`,
        `Someone's retelling it again — ${dn}, out past the ridge. ${tn} says "${dn} would've gone farther if we'd let them."`,
      ];
      // big deeds are verifiable: the gossip points at the codex and the board.
      if (d.mag >= 6) lines.push(`${tn} is going on about ${dn} again. "Don't believe me? It's in the Codex. Check the board — ${dn.split(' ')[0]}'s above half the village."`);
      this.say(pick(lines));
    },
    agencyLeadershipTick() {
      var v = this.state.village;
      if (v.challenge) return;
      var roster = v.roster || [];
      for (var i = 0; i < roster.length; i++) {
        var id = roster[i];
        if (id === this.villagerId) continue;
        var goal = null;
        try { goal = this.npcGoal(id); } catch (e) {}
        if (goal !== 'lead') continue;
        var score = this.agencyScore(id);
        // THE CONTENDER CHOOSES (minds.js 2026-11-14): standing 20+ is the
        // gate; whether they press today is theirs — bold, distrustful of
        // the bearer, standing high. Old 10% dice only without minds.js.
        var presses = score >= 20 && (typeof this.contenderPresses === 'function' ? this.contenderPresses(id, score) : R() < 0.10);
        if (presses) {
          v.heat = v.heat || {};
          v.heat[id] = (v.heat[id] || 0) + 1;
          var nm = '';
          try { nm = this.displayName(id); } catch (e) { nm = 'Someone'; }
          this.say(`${nm} doesn't say much lately. Doesn't have to — people are starting to look at them when decisions get made.`);
          if ((v.heat[id] || 0) >= 3 && !v.challenge) {
            v.challenge = { cid: id, task: 'forage', age: 0 };
            this.say(`${nm} steps closer. "We need to talk. About who's actually running things here."`);
          }
        }
      }
    },

    // ---------- 4. TEACHING: what they learned out there ----------
    // Explorers come back with knowledge the player can ask for. Earned,
    // specific, through conversation — never passive.
    npcFieldLessons(vid) {
      var st = this.agencyState();
      var lessons = [];
      var t = st.teachable[vid] || [];
      if (t.length) lessons.push({ topic: 'plants', n: t.length });
      // MONSTER LESSONS (gap-breadth 2026-10-10): only species they FOUGHT
      // and you haven't learned yet — the lesson is real or it doesn't exist.
      var teachableMonsters = this.agencyTeachableMonsters(vid);
      if (teachableMonsters.length) lessons.push({ topic: 'monsters', n: teachableMonsters.length });
      var k = (st.know[vid] || {});
      if ((k.places || []).length) lessons.push({ topic: 'places', n: k.places.length });
      var v = this.state.village;
      if (v.explorerNews && v.explorerNews[vid]) lessons.push({ topic: 'expedition', n: 1 });
      return lessons;
    },
    // agencyTeachableMonsters: fought species the player hasn't learned.
    // 'observed'/'slain' = already known — never re-taught (declining).
    agencyTeachableMonsters(vid) {
      var st = this.agencyState();
      var fought = ((st.know[vid] || {}).fought) || [];
      var cxm = (this.state.codex || {}).monsters || {};
      return fought.filter(function (mid) {
        var e = cxm[mid] || {};
        return !(e.stage === 'observed' || e.stage === 'slain');
      });
    },
    // agencyFieldTeachable — FIELD-ASK GATE (journey-establishment r135
    // 2026-11-13): the field ask is offered only when the teach block can
    // teach something right now. npcFieldLessons counts stale entries
    // (teachable-plant entries whose plants the player already knows;
    // fought species already observed/slain in the codex), so the ask
    // used to fire dry and close with "There's more, but that's for
    // another fire." — a promise of more when there is nothing more
    // (r134 panel: 12x; r135-before: 6 of 13 asks). This mirrors the teach
    // block in agencyTurn exactly (monster > plant > place > generic
    // monsters>=2 fallback): a teachable monster, a teachable plant AND
    // an untaught plant in the data pool, a known place, or 2+ fought
    // species for the generic line. Pure reads, no RNG, no writes — the
    // menu and the turn see the same state.
    agencyFieldTeachable(vid) {
      try {
        if (this.agencyTeachableMonsters(vid).length) return true;
        var st = this.agencyState();
        var k = (st.know[vid] || {});
        if ((k.places || []).length) return true;
        if ((k.monsters || 0) >= 2) return true;
        var t = st.teachable[vid] || [];
        if (t.length) {
          var plants = this.data.plants || [];
          var cx = (this.state.codex || {}).plants || {};
          for (var i = 0; i < plants.length; i++) {
            var p = plants[i];
            if (p && p.id && !((cx[p.id] || {}).level >= 1)) return true;
          }
        }
        return false;
      } catch (e) { return false; }
    },
    agencyChoices(vid) {
      try {
        var lessons = this.npcFieldLessons(vid);
        if (!lessons.length) return [];
        var v = this.state.village;
        if (v.explorerNews && v.explorerNews[vid] && v.explorerNews[vid].agency) {
          return [{ id: 'agency:ask_expedition', label: '"What did you see out there?"' }];
        }
        // FIELD-ASK GATE (journey-establishment r135 2026-11-13): an
        // exhausted topic offers a pivot or exit, not a filler choice
        // (CONVERSATIONS.md). When nothing is teachable right now, the
        // field ask is not offered — the villager's other choices stand.
        if (!this.agencyFieldTeachable(vid)) return [];
        // LABEL HONESTY (journey-establishment r27 2026-10-23): the ask
        // teaches monster > plant > place in priority order, but the old
        // label always promised "from the wild" — a farmhouse or a cellar
        // isn't the wild, and four runs of sense-reads flagged it. The
        // label now names what's actually on offer.
        return [{ id: 'agency:ask_field', label: this.agencyAskFieldLabel(vid) }];
      } catch (e) { return []; }
    },
    // agencyAskFieldLabel: topic-aware label for the field-teach ask. Shared
    // by agencyChoices (the menu) and agencyTurn (the transcript echo) so
    // the player line in the transcript always matches the label picked.
    agencyAskFieldLabel(vid) {
      try {
        var lessons = this.npcFieldLessons(vid) || [];
        var hasWild = lessons.some(function (l) { return l && (l.topic === 'monsters' || l.topic === 'plants'); });
        var hasPlaces = lessons.some(function (l) { return l && l.topic === 'places'; });
        if (!hasWild && hasPlaces) return '"What places have you found out there?"';
      } catch (e) {}
      return '"Teach me something from the wild."';
    },
    agencyTurn(vid, choiceId) {
      var st = this.agencyState();
      var nm = '';
      // SENSE (longsim agency r2): firstRef, never split(' ')[0] — a stranger
      // descriptor's first word is bare "A" ("A taught you"), but firstRef
      // gives the distinguishing descriptor.
      try { nm = this.firstRef ? this.firstRef(vid) : this.displayName(vid); } catch (e) { nm = 'They'; }
      if (choiceId === 'agency:ask_expedition' || choiceId === 'agency:ask_field') {
        var v = this.state.village;
        var k = st.know[vid] || { plants: 0, monsters: 0, places: [] };
        // LABEL TIMING (journey-establishment r27 2026-10-23): the label is
        // computed BEFORE any lesson is consumed — the teach block below
        // spends entries (places.pop()), and a post-teach label would always
        // read the pool one lesson late (places-only pools echoed the wild
        // label). The menu (agencyChoices) and the turn share agencyAskFieldLabel.
        var youLabel = choiceId === 'agency:ask_expedition'
          ? '"What did you see out there?"' : this.agencyAskFieldLabel(vid);
        // ONE ASK, ONE LESSON (journey-succession 2026-10-12): the old path
        // fired agencyTeachMonster AND agencyTeachPlant in the same ask —
        // each permanently spent a teachable entry — then shuffled and spoke
        // only one line. Two lessons burned, one delivered. Now exactly one
        // lesson per ask (monster > plant > place); each resource is spent
        // once, including places, which used to be an infinite faucet (the
        // same ridge "shown on the map" forever).
        var taughtMid = null, taughtPlant = null, taughtPlace = null;
        // real teaching: monster lore from someone who fought it. One
        // species per ask; the lesson lands as 'observed' — you've learned
        // it the way the village learns things: through talk. The line names
        // the species: each lesson is specific, never a generic repeat.
        try { taughtMid = this.agencyTeachMonster(vid); } catch (e) {}
        // real teaching: one plant identification per earned lesson entry.
        // The entry is SPENT — talk doesn't print knowledge (gap-breadth
        // 2026-10-10; the old path re-taught forever on k.plants>=3).
        // The line names the plant taught: specific beats repeat.
        if (!taughtMid && (st.teachable[vid] || []).length) {
          try {
            if (this.agencyTeachPlant(vid)) taughtPlant = st.lastTaughtPlantName || 'a plant';
          } catch (e) {}
        }
        if (!taughtMid && !taughtPlant && (k.places || []).length) {
          taughtPlace = k.places.pop();
        }
        var lineText = null;
        if (taughtMid) {
          // PER-MONSTER LESSON (journey establishment r6 2026-10-12): the
          // teacher's real tell, not the old generic template.
          lineText = this.agencyMonsterLessonLine(taughtMid);
        } else if (taughtPlant) {
          lineText = this.convoTeachPlantLine(vid, taughtPlant);
        } else if (taughtPlace) {
          lineText = this.convoTeachPlaceLine(vid, taughtPlace);
        } else if ((k.monsters || 0) >= 2) {
          lineText = `"Saw things with too many joints. Give them room. That's the whole lesson."`;
        }
        if (v.explorerNews) delete v.explorerNews[vid];
        // HONESTY (longsim agency 2026-10-11): the 'taught' deed and the
        // teaching trust bump fire only when something was actually taught.
        // Baseline: 133 of 160 asks recorded the deed with no lesson behind
        // it — the village's book must not lie about its people.
        var actuallyTaught = !!(taughtMid || taughtPlant || taughtPlace);
        if (actuallyTaught) {
          try { this.bumpTrust(vid, 2); } catch (e) {}
          try { this.recordDeed(vid, 'taught', `${nm} taught you something from the wild.`, 1); } catch (e) {}
          if ((taughtMid || taughtPlant) && typeof this.addGrounding === 'function') this.addGrounding(2, 'teaching', vid, { save: false });
        }
        // TRANSCRIPT (longsim agency 2026-10-11): agency turns bypassed the
        // convoTurn wrapper, so teaching conversations left no trace in the
        // dialogue transcript/history. Speak through sayLine — the single
        // emission choke point — which pushes the transcript entry and
        // enforces the no-repeat invariant (per-convo + run-wide ledgers).
        // The player line is pushed ONLY when the NPC has something to say —
        // the old path pushed it first, so an exhausted ask left a naked
        // player echo in the transcript (sense-caught 2026-10-12: "Teach me
        // something from the wild." with no reply, repeated).
        var c = null;
        try { c = this.convoGet(vid); } catch (e) {}
        // (youLabel computed at the top of this branch — see LABEL TIMING.)
        // The player line lands BEFORE the NPC answers (reading order), but
        // is pulled back on the noop path — an exhausted ask leaves no
        // naked player echo in the transcript.
        var youEntry = { who: 'you', text: youLabel };
        if (c) c.transcript.push(youEntry);
        var spokenText = null;
        if (lineText) {
          // AGENCY PLACE (journey-succession r161): the place line is a
          // diegetic act — the place was already spent (popped) and the
          // 'taught' deed fires on it — so it rides the r86/r157
          // exemption from the run-ledger block. The place pool is five
          // shared strings, so two villagers sharing the same real
          // place compose the identical line; without the exemption the
          // second one dry-replaces ("...Sorry, lost my train of
          // thought.") while the place is already lost and the deed
          // recorded. A repeated place from another villager reads as
          // the same lesson from another person, not a parrot bug (the
          // r86 justification, verbatim). Monster/plant lines cannot
          // collide (codex-deduped), so only the place branch is exempt.
          var placeAct = !!taughtPlace;
          // DRY3 (journey-social r235 2026-11-17): the lesson line reaches
          // sayLine with no pre-check — a run-blocked lesson dry-replaces,
          // and sayLine returns the dry line truthy, so the handler reports
          // the lesson as spoken while the transcript holds the dry line
          // (r234: 2 servings, both expedition asks). The collision is
          // real: the fallback line is ONE fixed string for every villager
          // with k.monsters>=2 and nothing teachable (the "codex-deduped"
          // comment above does not cover it). Pre-check the exact line
          // sayLine would ledger; when blocked, skip sayLine and fall to
          // the r193 closer pool (already pre-checked) or the honest noop
          // below. The place branch keeps its diegeticAct exemption (deed
          // fired, place spent) and skips the check.
          var lessonBlocked = false;
          try { lessonBlocked = !placeAct && typeof this.convoWouldBlock === 'function' && this.convoWouldBlock(vid, lineText); } catch (e) { lessonBlocked = false; }
          if (!lessonBlocked) {
            try { if (this.sayLine(vid, lineText, placeAct ? { diegeticAct: true } : undefined)) spokenText = lineText; } catch (e) { spokenText = null; }
          }
        }
        var closedOut = false;
        if (!spokenText) {
          // nothing new (or the line was a blocked repeat): honest closers,
          // tried in order THROUGH the no-repeat ledger, so the view and the
          // transcript can never disagree (sense-caught 2026-10-11: the old
          // fallback returned a ledger-blocked line, so the view showed it
          // while the transcript denied it).
          // CLOSER POOL (journey-succession r193 2026-11-13): the loop used
          // to call sayLine per closer and treat ANY truthy return as
          // success — but sayLine RETURNS the dry line when the ledger
          // blocks a closer, so a blocked first closer spoke "...Sorry,
          // lost my train of thought." while the handler reported the
          // closer as spoken (panel seed 34242, Carlos d48: preRun=true,
          // fellBack=true — the exact split the comment above claims
          // cannot happen). Same class as warn-details (r186), confront
          // (r187), deflect_q (r192 F1) and dlg:doubt (r192 F3). The
          // picker pre-checks each closer with convoWouldBlock and speaks
          // the first one the ledger would NOT refuse; all blocked falls
          // through to the honest noop below, never the dry line. Ordered
          // pool, original first, no RNG — the clean-ledger common path
          // still speaks the original closer verbatim.
          var closers = [
            '"There\'s more, but that\'s for another fire."',
            '"That\'s everything I brought back. The rest is just walking."',
            '"I\'ve told you everything I know about that."',
          ];
          var closerLine = null;
          for (var ci = 0; ci < closers.length; ci++) {
            try { if (!this.convoWouldBlock(vid, closers[ci])) { closerLine = closers[ci]; break; } } catch (e) { closerLine = closers[ci]; break; }
          }
          if (closerLine) {
            try { if (this.sayLine(vid, closerLine, { aside: true })) { spokenText = closerLine; closedOut = true; } } catch (e) {}
          }
        }
        if (!spokenText) {
          // even the closers are exhausted: honest noop — the player echo is
          // pulled back out (object identity, robust against the 200-cap
          // shift), no transcript void. The choice should never have been
          // offered (agencyChoices gates on npcFieldLessons), but a silent
          // player echo is worse than a silent no-op.
          if (c) { var xi = c.transcript.indexOf(youEntry); if (xi !== -1) c.transcript.splice(xi, 1); }
          var noChoices = [];
          try { noChoices = this.convoChoices(vid); } catch (e) {}
          return { ended: true, line: null, choices: [], noop: true, transcript: c ? c.transcript.slice() : [] };
        }
        // SPENT (journey-succession 2026-10-12): a closer means the pool is
        // dry for this sitting — "I've told you everything" must not loop.
        if (closedOut) {
          try { this.convoSpendChoice(vid, choiceId); } catch (e) {}
        }
        var choices = [];
        try { choices = this.convoChoices(vid); } catch (e) {}
        if (taughtMid || taughtPlant) {
          try { this.save(); } catch (e) { console.warn('[grounding] settled lesson save', e); }
        }
        return { line: spokenText, choices: choices, ended: false, transcript: c ? c.transcript.slice() : [] };
      }
      return null;
    },
    // teachPlantLine — the spoken line for a villager->player plant lesson
    // (longsim agency r6 2026-10-12). Varies off the player's READ NEED
    // (wound/hunger/novice/general), parallel to r5's teachChoreLine for the
    // villager->villager chore: a hurt player gets shown wound herbs, a
    // hungry one gets shown food, a novice gets the beginner's tour. The
    // wound/hunger frames only fire when the picked plant actually fits —
    // a wound claim on a food plant would be a lie the player might act on —
    // so the need is the conjunction of (player state) x (plant properties).
    // Novice is about the teaching, not the plant, so it needs no fit.
    // Pure string building, no RNG — narration-only, sim trajectories
    // unchanged.
    teachPlantLine(nm, plantName, need) {
      var shown = plantName || 'a plant';
      var codexName = plantName || 'plant';
      var codexBit = `(Codex: ${codexName} identified.)`;
      if (need === 'wound') return `📖 ${nm} shows you ${shown} — which leaves to press on a wound. You won't forget it now. ${codexBit}`;
      if (need === 'hunger') return `📖 ${nm} shows you ${shown} — where it grows, what's safe to eat. You won't forget it now. ${codexBit}`;
      if (need === 'novice') return `📖 ${nm} walks you through ${shown} — leaf, stem, smell, the beginner's tour. You won't forget it now. ${codexBit}`;
      return `📖 ${nm} shows you ${shown} — leaf, stem, smell. You won't forget it now. ${codexBit}`;
    },
    // convoTeachPlantLine — VARIETY (journey-deepening r125 2026-11-10):
    // the transcript line for a plant lesson was ONE fixed frame ("This
    // one — X. Leaf, stem, smell..."), so a teach-heavy sitting repeated
    // it verbatim with only the plant swapped (panel: 7x in one sitting).
    // Eight frames now (r283: the 4-frame pool cycled inside one sitting
    // — Ines taught 11 plants, frames 0 x3, 1 x3, 2 x2, 3 x3 — so the
    // pool widened instead of the rotation being repaired), picked by
    // FRAME-INDEX rotation on the villager's convo state: convoPick dedupes by TEXT, which can never see a frame
    // repeat (the plant differs each time), so the used frame indices are
    // tracked instead — an unused frame is picked at random, and the pool
    // resets only once all eight have been used. One sitting never repeats
    // a frame until the pool cycles. The plant name stays in every frame
    // — the lesson stays specific. Falls back to the original frame when
    // the convo state is unavailable. (The narration line, teachPlantLine
    // above, already varies by need — this is the conversation transcript
    // line, which is what the player actually reads.)
    convoTeachPlantLine(vid, plantName) {
      const plant = plantName || 'a plant';
      const frames = [
        `"This one — ${plant}. Leaf, stem, smell. You won't forget it now."`,
        `"${plant} — crush the leaf, smell it, taste the stem. That's how you know it."`,
        `"This one is ${plant}. Look at the leaf, feel the stem, breathe it in. It'll stick."`,
        `"${plant}. Remember the leaf, the stem, the smell — that's the whole of it."`,
        `"See how ${plant} grows — low, where the damp holds. That's the first thing to learn about it."`,
        `"${plant} — the root's the honest part. Dig a little and you'll know it anywhere."`,
        `"${plant}. Crush it between your fingers first — the smell tells you before the taste does."`,
        `"This is ${plant}. The leaf tells you the season, the stem tells you the ground. Learn both."`,
      ];
      let used = null;
      try {
        const c = this.convoGet ? this.convoGet(vid) : null;
        if (c) { c.teachFramesUsed = c.teachFramesUsed || []; used = c.teachFramesUsed; }
      } catch (e) { used = null; }
      if (!used) return frames[Math.floor(Math.random() * frames.length)];
      const fresh = frames.map((_, i) => i).filter(i => used.indexOf(i) === -1);
      if (!fresh.length) used.length = 0;
      const pool = fresh.length ? fresh : frames.map((_, i) => i);
      const idx = pool[Math.floor(Math.random() * pool.length)];
      used.push(idx);
      return frames[idx];
    },
    // convoTeachPlaceLine — VARIETY (journey-deepening r183 2026-11-11):
    // the transcript line for a place lesson was ONE fixed frame ("<place>
    // — I'll show you on the map sometime. It's real."), so a sitting with
    // two place lessons repeated it verbatim with only the place swapped
    // (r130: Brooklyn d45, 2x in one sitting). Eight frames now (r283:
    // same pool-cycling cause as the plant pool — the 4-frame pool cycled
    // inside teach-heavy sittings), picked by FRAME-INDEX rotation on the
    // villager's convo state — the same shape
    // as convoTeachPlantLine (r125): an unused frame is picked at random,
    // and the pool resets only once all eight have been used. One sitting
    // never repeats a frame until the pool cycles. The place name stays in
    // every frame — the lesson stays specific. The four wordings are the
    // ones the r129/r130 analyzer already normalizes (PLACE_FRAME_PATTERNS).
    // Falls back to a random frame when the convo state is unavailable.
    // A separate ledger key from the plant one (teachPlaceFramesUsed), so
    // the two rotations never interfere.
    convoTeachPlaceLine(vid, placeName) {
      const place = placeName || 'a place';
      const frames = [
        `"${place} — trace it with your finger. That's where it is, and it's real."`,
        `"${place} — I'll mark it on your map when we're back. It's real, I've stood there."`,
        `"${place} — walk it with me sometime and you'll know the ground. It's real."`,
        `"${place} — remember the shape of it. It's real, and it's worth knowing."`,
        `"${place} — I know it by the sound of it, the way the wind moves through. You'll hear it too."`,
        `"When you reach ${place}, look for the high ground first. That's how you find your way back."`,
        `"${place} — it's a half-day's walk when your legs are fresh, longer when they're not. Pace yourself."`,
        `"I stood at ${place} in the rain once. It's real — wet, cold, and worth the walk."`,
      ];
      let used = null;
      try {
        const c = this.convoGet ? this.convoGet(vid) : null;
        if (c) { c.teachPlaceFramesUsed = c.teachPlaceFramesUsed || []; used = c.teachPlaceFramesUsed; }
      } catch (e) { used = null; }
      if (!used) return frames[Math.floor(Math.random() * frames.length)];
      const fresh = frames.map((_, i) => i).filter(i => used.indexOf(i) === -1);
      if (!fresh.length) used.length = 0;
      const pool = fresh.length ? fresh : frames.map((_, i) => i);
      const idx = pool[Math.floor(Math.random() * pool.length)];
      used.push(idx);
      return frames[idx];
    },
    agencyTeachPlant(vid) {
      // an explorer teaches you one plant they actually learned. Concrete,
      // from the data pool, only if you don't know it yet. Each lesson
      // SPENDS one earned teachable entry (gap-breadth 2026-10-10):
      // declining returns, not an infinite talk faucet.
      var st = this.agencyState();
      var t = st.teachable[vid] || [];
      st.lastTaughtPlantName = null; // read by agencyTurn for the spoken line
      if (!t.length) return false;
      var plants = this.data.plants || [];
      var cx = this.state.codex || {};
      cx.plants = cx.plants || {};
      var cands = plants.filter(function (p) { return p && p.id && !((cx.plants[p.id] || {}).level >= 1); });
      if (!cands.length) return false;
      // SPEND-ON-DELIVERY (journey-establishment r135 2026-11-13): the
      // entry is spent only when a lesson actually lands — the old order
      // shifted first, so a dry teach burned an entry for nothing.
      t.shift();
      var p = pick(cands);
      // READ THE PLAYER (longsim agency r6 2026-10-12): the teacher sees
      // who's in front of them — hurt, hungry, or green — and frames the
      // lesson accordingly. Computed BEFORE the codex write so the novice
      // read reflects pre-lesson teaching experience. Zero RNG draws, no
      // state writes: narration-only by construction.
      //
      // NOVICE is "new to being taught the wild" (taught-source lessons < 3),
      // not codex breadth: the player outgrows breadth<8 before the first
      // ask (fireside/shared teach fast), but the first few direct lessons
      // are still the beginner's tour. Wound/hunger frames only fire when
      // the picked plant actually fits — a wound claim on a food plant
      // would be a lie the player might act on.
      var need = null;
      try {
        var _pid = this.villagerId;
        var _h = ((this.state.village || {}).health || {})[_pid];
        var _wounded = (_h !== undefined ? _h : 100) < 40; // open-wounds threshold (disease vector)
        var _hungry = false;
        try { _hungry = (this.npcNeeds(_pid).hunger || 0) >= 60; } catch (e2) {}
        var _taughtCount = 0;
        try {
          var _cpl = (this.state.codex || {}).plants || {};
          for (var _k in _cpl) if (_cpl[_k] && _cpl[_k].source === 'taught') _taughtCount++;
        } catch (e2) {}
        var _novice = _taughtCount < 3;
        var _isMed = !!(p && p.medicinal);
        var _isFood = false;
        try {
          if (p && (p.edibility === 'safe' || p.edibility === 'caution') && (p.caloriesPerUnit || 0) > 0) _isFood = true;
          else if (p) for (var _ui = 0; _ui < (p.uses || []).length; _ui++) if (p.uses[_ui].kind === 'food') { _isFood = true; break; }
        } catch (e2) {}
        if (_wounded && _isMed) need = 'wound';
        else if (_hungry && _isFood) need = 'hunger';
        else if (_novice) need = 'novice';
      } catch (e) {}
      cx.plants[p.id] = { level: 1, source: 'taught' };
      st.lastTaughtPlantName = p.name || p.id;
      // AGENCY-TEACH HONESTY (journey deepening r12 2026-10-15): teaching the
      // player a plant proves the teacher knows it. Record it in
      // village.taught so plantsKnownBy covers it — otherwise the
      // conversation teach-back menu later offers the SAME plant back with
      // "I never knew that" reactions (sense-caught 8504-d45: Monique
      // taught Chinese Chive, then the player "taught" it back to her).
      try { if (this.villagerLearnsPlant) this.villagerLearnsPlant(vid, p.id, 'taught'); } catch (e2) {}
      var nm = '';
      try { nm = this.firstRef ? this.firstRef(vid) : this.displayName(vid); } catch (e) { nm = 'They'; } // firstRef: never bare "A" for stranger descriptors
      this.say(this.teachPlantLine(nm, p.name, need));
      return true;
    },
    // agencyTeachVillager: the HAVEN_CHORE 'teach' chore made real (longsim
    // agency r2 2026-10-11). A villager who knows plants (the identity
    // system: familiar/taught/plantKnowledge via plantsKnownBy) shows a
    // fellow villager one they don't know yet: villagerLearnsPlant lands
    // the identity with source 'taught' — the same real teaching the
    // duty-system 'teach' task does, but ambient, not assigned. The learner
    // also gains one tracking xp (fieldcraft, the way discoveries earn it)
    // and a real lesson record lands in a.lessons; the teacher gets the
    // honest 'taught' deed (mag 1). The spoken line and deed name the
    // plant through plantDisplayName — knowledge-gated, so the player
    // reads a name or an honest descriptor, never a leak. Monster lore
    // stays the player channel: villagers keep no monster codex.
    //
    // NEED-DRIVEN, TEACHER-QUALITY TEACHING (longsim agency r4 2026-10-11):
    // lessons used to pick a random plant for a random learner. Now the
    // teacher reads the learner's state first, and the lesson quality
    // depends on the teacher's own knowledge. Exact dial:
    //   - learner WOUNDED (homeWounds[vid] > today): medicinal plants x4 weight
    //   - else learner HUNGRY (npcNeeds.hunger >= 60) or NOVICE forager
    //     (tracking xp < 8): food plants x3 weight
    //   - teacher breadth <5 known: 60% lesson success; 5-11: 85%; 12+:
    //     95% and the lesson grants +2 tracking xp instead of +1
    // A failed lesson returns {taught:false} — the chore's honest "going
    // over their finds" line covers it, never a lesson claim. The deed
    // text varies by the need read, so the village's book records WHY.
    agencyTeachVillager(teacherVid, learnerVid) {
      var st = this.agencyState();
      var v = this.state.village || {};
      if (!learnerVid || (v.roster || []).indexOf(learnerVid) === -1) return { taught: false };
      var dead = false;
      try { var lvp = this.vpOf(learnerVid); if (lvp && lvp.dead) dead = true; } catch (e) {}
      if (dead) return { taught: false };
      // SNARE APPRENTICESHIP (trapline 2026-10-13): a villager who knows the
      // wire can hand it on to a fellow villager who doesn't. Before this,
      // knowsSnare was occupation-sealed — no villager could ever learn it,
      // so the whole NPC trapline lived or died on the starting cast. Word
      // of mouth is the canon pre-codex channel; this is its trapping beat.
      // Same regard gate as the player teach beat (trust 15+; strangers
      // don't hand over their craft), once per learner, need-driven (the
      // lesson lands for a hungry or novice learner — nobody studies wire
      // on a full belly for fun), and recorded like every real lesson.
      try {
        var _tvp = this.vpOf ? this.vpOf(teacherVid) : null;
        var _lvp = this.vpOf ? this.vpOf(learnerVid) : null;
        if (_tvp && _tvp.knowsSnare && _lvp && !_lvp.knowsSnare && !_lvp.snareTaught) {
          var _ttr = 10;
          try { var __t = (this.state.village.trust || {})[teacherVid]; if (__t !== undefined) _ttr = __t; } catch (e) {}
          if (_ttr >= 15) {
            var _hungry = false, _novice = false;
            try { _hungry = (this.npcNeeds(learnerVid).hunger || 0) >= 60; } catch (e) {}
            try {
              var _lag = this.agencyOf ? this.agencyOf(learnerVid) : null;
              var _lxp = _lag && _lag.xp ? _lag.xp[learnerVid] : null;
              _novice = !_lxp || (_lxp.tracking || 0) < 8;
            } catch (e) {}
            if (_hungry || _novice) {
              // the teacher knows the wire cold — binary knowledge, no
              // breadth tiers; the lesson lands or it doesn't.
              // TIME WITH THE TEACHER (w5 2026-12-17, no roll): each lesson
              // adds 0.85 to the learner's hours at the wire; it lands when
              // they add up.
              if (this.tallyCause('learn', learnerVid + ':snare', 0.85)) {
                _lvp.knowsSnare = true;
                _lvp.snareTaught = true;
                // ONE SNARE KNOWLEDGE (villager-learning.js): the wire is the snare_wire skill.
                try { if (this.syncSnareSkill) this.syncSnareSkill(learnerVid); } catch (eS) { console.warn('[agency] snare skill', eS); }

                var _day = 0;
                try { _day = this.state.scholar.day || 0; } catch (e) {}
                var _need = _hungry ? 'hunger' : 'novice';
                st.lessons[learnerVid] = st.lessons[learnerVid] || [];
                st.lessons[learnerVid].push({ from: teacherVid, topic: 'snare', day: _day, need: _need });
                try {
                  var _la = this.agencyOf(learnerVid);
                  _la.xp[learnerVid].tracking += 1;
                  this.agencyTierCheck(learnerVid, false);
                } catch (e) {}
                var _tnm = 'Someone', _lnm = 'someone';
                try { _tnm = this.firstRef ? this.firstRef(teacherVid) : this.displayName(teacherVid); } catch (e) {}
                try { _lnm = this.firstRef ? this.firstRef(learnerVid) : this.displayName(learnerVid); } catch (e) {}
                var _deed = _need === 'hunger'
                  ? `${_tnm} taught ${_lnm} the snare — the loop, the trigger stick, where the run narrows. Meat for the hungry.`
                  : `${_tnm} showed ${_lnm} the snare — the loop, the trigger stick, where the run narrows. The beginner's wire.`;
                try { this.recordDeed(teacherVid, 'taught', _deed, 1); } catch (e) {}
                try { this.tele('snare_lesson', { teacher: teacherVid, learner: learnerVid, need: _need }); } catch (e) {}
                return { taught: true, learner: learnerVid, topic: 'snare', need: _need };
              }
              return { taught: false, failed: true };
            }
          }
        }
      } catch (e) {}
      // PIT APPRENTICESHIP (pitknowledge 2026-10-18): the same word-of-mouth
      // for the pit — a villager who knows it can hand it on to a fellow
      // villager who doesn't. Same regard gate (trust 15+), once per learner,
      // need-driven (hungry or novice), recorded like every real lesson, and
      // gated on the channel flag. More pit-knowing hands means more pit
      // lines worked — and more chances the player witnesses one.
      try {
        var _pitOn = (this.pitKnowledgeOn && this.pitKnowledgeOn()) ? true : false;
        var _ptvp = this.vpOf ? this.vpOf(teacherVid) : null;
        var _plvp = this.vpOf ? this.vpOf(learnerVid) : null;
        if (_pitOn && _ptvp && _ptvp.knowsPit && _plvp && !_plvp.knowsPit && !_plvp.pitTaught) {
          var _pttr = 10;
          try { var __pt = (this.state.village.trust || {})[teacherVid]; if (__pt !== undefined) _pttr = __pt; } catch (e) {}
          if (_pttr >= 15) {
            var _phungry = false, _pnovice = false;
            try { _phungry = (this.npcNeeds(learnerVid).hunger || 0) >= 60; } catch (e) {}
            try {
              var _plag = this.agencyOf ? this.agencyOf(learnerVid) : null;
              var _plxp = _plag && _plag.xp ? _plag.xp[learnerVid] : null;
              _pnovice = !_plxp || (_plxp.tracking || 0) < 8;
            } catch (e) {}
            if (_phungry || _pnovice) {
              if (this.tallyCause('learn', learnerVid + ':pit', 0.85)) {
                _plvp.knowsPit = true;
                _plvp.pitTaught = true;
                var _pday = 0;
                try { _pday = this.state.scholar.day || 0; } catch (e) {}
                var _pneed = _phungry ? 'hunger' : 'novice';
                st.lessons[learnerVid] = st.lessons[learnerVid] || [];
                st.lessons[learnerVid].push({ from: teacherVid, topic: 'pit', day: _pday, need: _pneed });
                try {
                  var _pla = this.agencyOf(learnerVid);
                  _pla.xp[learnerVid].tracking += 1;
                  this.agencyTierCheck(learnerVid, false);
                } catch (e) {}
                var _ptnm = 'Someone', _plnm = 'someone';
                try { _ptnm = this.firstRef ? this.firstRef(teacherVid) : this.displayName(teacherVid); } catch (e) {}
                try { _plnm = this.firstRef ? this.firstRef(learnerVid) : this.displayName(learnerVid); } catch (e) {}
                var _pdeed = _pneed === 'hunger'
                  ? `${_ptnm} taught ${_plnm} the pit trap — the depth, the stakes, where the game trail runs. Meat for the hungry.`
                  : `${_ptnm} showed ${_plnm} the pit trap — the depth, the stakes, where the game trail runs. The beginner's pit.`;
                try { this.recordDeed(teacherVid, 'taught', _pdeed, 1); } catch (e) {}
                try { this.tele('pit_lesson', { teacher: teacherVid, learner: learnerVid, need: _pneed }); } catch (e) {}
                return { taught: true, learner: learnerVid, topic: 'pit', need: _pneed };
              }
              return { taught: false, failed: true };
            }
          }
        }
      } catch (e) {}
      var tKnown = [], lKnown = [];
      try { tKnown = this.plantsKnownBy ? this.plantsKnownBy(teacherVid) : []; } catch (e) {}
      try { lKnown = this.plantsKnownBy ? this.plantsKnownBy(learnerVid) : []; } catch (e) {}
      var cands = tKnown.filter(function (pid) { return lKnown.indexOf(pid) === -1; });
      if (!cands.length) return { taught: false }; // theater check: nothing to show
      // READ THE LEARNER: is someone struggling in front of the teacher?
      var today = 0;
      try { today = this.state.scholar.day || 0; } catch (e) {}
      var wounded = false, hungry = false, novice = false;
      try { wounded = ((this.state.homeWounds || {})[learnerVid] || 0) > today; } catch (e) {}
      try { hungry = (this.npcNeeds(learnerVid).hunger || 0) >= 60; } catch (e) {}
      try {
        var lag = this.agencyOf ? this.agencyOf(learnerVid) : null;
        var lxp = lag && lag.xp ? lag.xp[learnerVid] : null;
        novice = !lxp || (lxp.tracking || 0) < 8;
      } catch (e) {}
      var need = wounded ? 'wound' : (hungry ? 'hunger' : (novice ? 'novice' : null));
      var plants = [];
      try { plants = this.data.plants || []; } catch (e) {}
      var isMedicinal = function (pid) {
        var p = null;
        for (var i = 0; i < plants.length; i++) if (plants[i].id === pid) { p = plants[i]; break; }
        return !!(p && p.medicinal);
      };
      var isFood = function (pid) {
        var p = null;
        for (var i = 0; i < plants.length; i++) if (plants[i].id === pid) { p = plants[i]; break; }
        if (!p) return false;
        if ((p.edibility === 'safe' || p.edibility === 'caution') && (p.caloriesPerUnit || 0) > 0) return true;
        try { for (var u = 0; u < (p.uses || []).length; u++) if (p.uses[u].kind === 'food') return true; } catch (e) {}
        return false;
      };
      // WHAT THEY NEED, NOT A DRAW (w5 2026-12-17): a wounded learner is
      // shown a medicine first, a hungry or new one a food, else the
      // teacher's first plant the learner lacks.
      var pid;
      if (need === 'wound') {
        pid = cands.filter(isMedicinal)[0] || cands[0];
      } else if (need === 'hunger' || need === 'novice') {
        pid = cands.filter(isFood)[0] || cands[0];
      } else {
        pid = cands[0];
      }
      // TEACHER QUALITY: does the teacher actually know the wild? A broad
      // teacher's lesson counts for more of the learner's time with them
      // (w5 2026-12-17, no roll); it lands when that time adds up.
      var breadth = tKnown.length;
      var success = breadth >= 12 ? 0.95 : (breadth >= 5 ? 0.85 : 0.60);
      if (!this.tallyCause('learn', learnerVid + ':lesson', success)) return { taught: false, failed: true }; // didn't land; chore line stays honest
      var landed = false;
      try { landed = this.villagerLearnsPlant ? this.villagerLearnsPlant(learnerVid, pid, 'taught') : false; } catch (e) {}
      if (!landed) return { taught: false };
      var day = 0;
      try { day = this.state.scholar.day; } catch (e) {}
      st.lessons[learnerVid] = st.lessons[learnerVid] || [];
      st.lessons[learnerVid].push({ from: teacherVid, topic: 'plants', pid: pid, day: day, need: need });
      try {
        var la = this.agencyOf(learnerVid);
        la.xp[learnerVid].tracking += (breadth >= 12 ? 2 : 1);
        this.agencyTierCheck(learnerVid, false);
      } catch (e) {}
      var pname = pid, pnameArt = pid;
      try { pname = this.plantDisplayName ? this.plantDisplayName(pid) : pid; } catch (e) {}
      // descriptors already carry their article ("a tree with...", "the giant
      // tree with...") — keep them as-is. (playtest deepening r18 2026-10-18,
      // #542 class: the old /^(a|an)/ check missed "the"-descriptors and
      // composed "the the giant tree...".)
      try { pnameArt = (/^(a|an|the)\s/i.test(pname)) ? pname : 'the ' + pname; } catch (e) {}
      // SENSE: firstRef, never split(' ')[0] — a stranger descriptor's first
      // word is bare "A" ("A taught A"), but firstRef gives the
      // distinguishing descriptor ("the woman in her 30s").
      var tnm = 'Someone', lnm = 'someone';
      try { tnm = this.firstRef ? this.firstRef(teacherVid) : this.displayName(teacherVid); } catch (e) {}
      try { lnm = this.firstRef ? this.firstRef(learnerVid) : this.displayName(learnerVid); } catch (e) {}
      var deedText = `${tnm} taught ${lnm} ${pnameArt}.`;
      if (need === 'wound') deedText = `${tnm} taught ${lnm} ${pnameArt} — for the wound, which leaves to press on it.`;
      else if (need === 'hunger') deedText = `${tnm} taught ${lnm} ${pnameArt} — where it grows, what's safe to eat.`;
      else if (need === 'novice') deedText = `${tnm} showed ${lnm} ${pnameArt} — leaf, stem, smell, the beginner's tour.`;
      try { this.recordDeed(teacherVid, 'taught', deedText, 1); } catch (e) {}
      return { taught: true, learner: learnerVid, plant: pid, plantName: pname, need: need };
    },
    // agencyMonsterLessonLine: per-monster field lessons (journey
    // establishment r6 2026-10-12). The old path spoke ONE generic template
    // for every species ("the tracks, the sound it makes before it moves,
    // where not to stand") — and agencyTeachMonster's narrator beat repeated
    // the same template, so a single teach doubled it, and five teaches were
    // five copies with a swapped name. Lessons now teach the monster's real
    // tell: the first sentence of its primary-attack telegraph (data), plus
    // when it hunts. Counter TRICKS stay knowledge-gated (discoverMonster-
    // Counter / the beasttricks topic — slain types only): a field lesson
    // teaches 'observed'-level knowledge — what it looks like right before
    // it moves, and when it's out. Deterministic per species (hashed by mid)
    // so the village's knowledge is consistent no matter who teaches it.
    agencyMonsterLessonLine(mid) {
      var mdef = null;
      try { mdef = (this.data.monsters || []).find(function (m) { return m.id === mid; }); } catch (e) {}
      var noun = 'something';
      try { noun = (this.monsterNoun && this.monsterNoun(mid)) || 'something'; } catch (e2) {}
      noun = String(noun);
      // PROSE DESCRIPTORS aren't noun phrases (union_rep's "a clipboard. a
      // bullhorn. a sense of grievance.", heckler's laughing-dark sentence):
      // a terminator with more text after it means the descriptor is a
      // sentence, not a name — the lesson falls back to 'something' rather
      // than mangling prose into grammar. monsterNoun already returns
      // 'something' for these; no monsterDisplayName fallback (its raw prose
      // is exactly what breaks composition).
      if (/[.!?…]\s*\S/.test(noun)) noun = 'something';
      var Name = noun.charAt(0).toUpperCase() + noun.slice(1);
      // sentence-safe tell: first sentence of the primary attack's telegraph
      var tell = null;
      try {
        var at = ((mdef && (mdef.attacks || [])) || [])[0] || (mdef && mdef.attack) || null;
        var tg = String((at && at.telegraph) || '').trim();
        if (tg) {
          tell = tg.split(/(?<=[.!?…])\s/)[0].trim();
          // union_rep's first "sentence" is an unterminated shout
          // ("'BROTHERS!") — drop a dangling leading quote so spoken
          // dialogue stays clean.
          var qn = (tell.match(/'/g) || []).length + (tell.match(/"/g) || []).length;
          if (qn % 2 === 1) tell = tell.replace(/^['"]/, '');
          // long tells (nevermore) get capped at a word boundary
          if (tell.length > 110) {
            var cut = tell.slice(0, 110);
            var sp = cut.lastIndexOf(' ');
            tell = (sp > 40 ? cut.slice(0, sp) : cut).replace(/[,.—–-]$/, '') + '…';
          }
          if (tell && !/[.!?…]$/.test(tell)) tell += '.';
        }
      } catch (e4) { tell = null; }
      var act = (mdef && mdef.activity) || '';
      var when = '';
      if (act === 'nocturnal') when = 'It hunts at night — give the dark a wide berth.';
      else if (act === 'diurnal') when = 'It hunts by day — watch the open ground.';
      else if (act === 'crepuscular') when = 'Dawn and dusk, that\'s when it\'s out.';
      var hh = 0, ms = String(mid);
      for (var i = 0; i < ms.length; i++) hh = (hh * 31 + ms.charCodeAt(i)) >>> 0;
      var tail = when || 'Give it room. That\'s the whole lesson.';
      var line = null;
      if (tell) {
        var tellCap = tell.charAt(0).toUpperCase() + tell.slice(1);
        var v = hh % 3;
        if (v === 0) line = `"${Name} — ${tell} ${tail}"`;
        // ARTICLE SAFETY (deepening r38 2026-10-23: "That's the The Union Rep
        // telling you" — monsterNoun keeps proper-cased System names as-is,
        // so blind "the "+noun doubles the article; same class as backlog
        // #542). articlePhrase normalizes: proper names stand bare,
        // lowercase descriptors keep "the ".
        else if (v === 1) line = `"${tellCap} That's ${(this.articlePhrase ? this.articlePhrase(noun) : 'the ' + noun)} telling you it's about to move. ${tail}"`;
        else line = `"Watch for this: ${tell} ${Name}, every time. ${tail}"`;
      }
      // FALLBACK (no telegraph data): the old generic template, honestly
      // framed as the teacher's own words, not data the village doesn't have.
      if (!line) line = `"The ${Name} — the tracks, the sound it makes before it moves, where not to stand. That's the one that matters. Ask me again sometime, there's more."`;
      return line;
    },
    // agencyTeachMonster: one fought species, taught honestly. Lands as
    // 'observed' (never downgrades 'slain') — the village-name gate opens
    // the way talk opens it. Returns the species id or null.
    agencyTeachMonster(vid) {
      var cands = this.agencyTeachableMonsters(vid);
      if (!cands.length) return null;
      var mid = pick(cands);
      var e = this.ensureMonsterEntry(mid);
      if (e.stage !== 'slain') e.stage = 'observed';
      var nm = '';
      try { nm = this.firstRef ? this.firstRef(vid) : this.displayName(vid); } catch (e) { nm = 'They'; } // firstRef: never bare "A" for stranger descriptors
      // FRAMING BEAT (journey establishment r6 2026-10-12): this used to
      // repeat the lesson's generic template verbatim ("the tracks, the
      // sound it makes before it moves, where not to stand") — the same
      // words the villager then speaks. The narrator now only frames the
      // moment and records the codex effect; the lesson itself is spoken
      // once, per-monster, by the teacher.
      var what = '';
      try { what = (this.monsterNoun && this.monsterNoun(mid)) || 'that thing'; } catch (err) { what = 'that thing'; }
      var art = /^[A-Z]/.test(what) ? '' : 'the ';
      this.say(`📖 ${nm} walks you through ${art}${what}. (Monster codex: observed.)`);
      return mid;
    },

    // ---------- 5. HIGH-POTENTIAL SEEDS ----------
    // A few villagers per game are talented, hardworking, clever — hidden.
    // Never displayed. Visible only through deeds. Given room, they become
    // someone. Watching it happen is the point.
    seedPotential(ids) {
      if (!ids || !ids.length) return;
      var kinds = ['talented', 'hardworking', 'clever'];
      var shuffled = ids.slice();
      for (var i = shuffled.length - 1; i > 0; i--) {
        var j = Math.floor(R() * (i + 1));
        var t = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = t;
      }
      var n = Math.min(3, shuffled.length);
      var seeds = [];
      for (var k = 0; k < n; k++) seeds.push({ id: shuffled[k], kind: kinds[k % kinds.length] });
      this._pendingPotential = seeds;
    },
  };

  Object.assign(G, methods);

  // ============ WRAPS (chain-safe) ============
  (function attach() {
    // after the base away-system runs each day-part, run the agency sim
    var _nnt = G.npcNodeTravel;
    G.npcNodeTravel = function () {
      if (_nnt) _nnt.call(this);
      try { this.agencyTick(); } catch (e) {}
    };
    // plant the hidden seeds at roster generation
    var _genRoster = G.genRoster;
    G.genRoster = function (origin) {
      var chars = _genRoster ? _genRoster.call(this, origin) : [];
      try {
        var ids = (chars || []).map(function (c) { return c.id; }).filter(Boolean);
        this.seedPotential(ids);
      } catch (e) {}
      return chars;
    };
    // the mantle: deeds earn trust, so the village's choice of successor
    // naturally favors the explorer who became someone. Permanent, small,
    // honest — the village remembers what you did.
    var _pd = G.playerDeath;
    G.playerDeath = function (cause) {
      try {
        var v = this.state.village;
        v.trust = v.trust || {};
        var roster = v.roster || [];
        for (var i = 0; i < roster.length; i++) {
          var id = roster[i];
          if (id === this.villagerId) continue;
          var bonus = Math.min(12, Math.floor(this.agencyScore(id) / 4));
          if (bonus > 0) v.trust[id] = Math.min(100, (v.trust[id] || 0) + bonus);
        }
      } catch (e) {}
      return _pd ? _pd.call(this, cause) : undefined;
    };
    // conversation: ask about the wild
    var _convoChoices = G.convoChoices;
    G.convoChoices = function (vid) {
      var base = _convoChoices ? _convoChoices.call(this, vid) : [];
      try {
        // An ambush replaces the old exchange. A stale question's answer
        // budget must not trim RUN/TALK/FIGHT before the final focus filter.
        if (this.convoGet(vid).thread === 'ambush') return this.convoMenuPage(vid, this.betrayalChoices(vid));
        // R118 NONVERBAL AGENCY (journey-deepening r118): a no-words sitting
        // offers gestures only. The agency extras (ask about the wild,
        // ask about the expedition) are WORDS — offering them in a sitting
        // where the scholar shares no language with the villager breaks the
        // fiction the nonverbal thread exists to hold. The extras still
        // fire in every verbal sitting.
        // RESUME OWNERSHIP (dialog audit #7 2026-11-08): while an unfinished
        // resume/debt/confide owns the sitting, agency pivots wait — same
        // as Teach suppression in buildMenu / beatMenuResponses.
        var _ac = this.convoGet(vid);
        var resumeOwns = _ac && typeof this.convoResumeOwnsSitting === 'function'
          && this.convoResumeOwnsSitting(vid);
        var extra = (_ac.thread === 'nonverbal' || resumeOwns) ? [] : (this.agencyChoices(vid) || []);
        // REACTIVE BUDGET (journey-establishment r16 2026-10-19): convoMenuPage
        // deliberately returns reactive (ans:/gq:) menus whole — the question's
        // answers are structural. But a hanging question plus live prepends blew
        // to 15 on an opening menu (seed 124-d13), breaking the non-negotiable
        // one-screen rule. So prepends compete for the answers+2 contract here:
        // answers survive, 'leave' stays pinned, 'silence' last. Non-reactive
        // overflow stays convoMenuPage's pagination ("More things to say").
        var isReactiveItem = function (ch) {
          var id = ch && ch.id;
          return typeof id === 'string' && (id.indexOf('ans:') === 0 || id.indexOf('gq:') === 0);
        };
        var isReactive = base.some(isReactiveItem);
        if (isReactive) {
          var reactiveCount = base.filter(isReactiveItem).length;
          var MAXC = reactiveCount + 2; // the answers+2 contract from buildMenu
          var trigger = reactiveCount + 4; // answers + leave + silence + 2
          if (extra.length || base.length > trigger) {
            var isSil = function (ch) { return ch && (ch.id === 'silence' || ch.id === 'nv:listen'); };
            var isLeave = function (ch) { return ch && ch.id === 'leave'; };
            var silence = base.filter(isSil).slice(0, 1);
            var leave = base.filter(isLeave).slice(0, 1);
            var content = base.filter(function (ch) { return !isSil(ch) && !isLeave(ch); });
            // TRIM PRIORITY (kill-rule scoping 2026-10-18): the first version
            // trimmed the raw tail and starved 'teach' from every menu on a
            // live-betrayal seed — the exact starvation the 2026-10-07/08/12
            // fixes rescued those verbs from. The trim now cuts the
            // expandable middle (pool reactions, recaps, topic asks) before
            // it touches leads and earned verbs. Priority: confrontation
            // prepends (betrayal:/confront:) > alive/event lead (r21) > want
            // verbs (the want leads) > earned verbs (teach/trade/skills/
            // invites — never lose the lottery) > pool + topics.
            var PROTECTED = /^(betrayal:|confront:|alive:|dlg:commit|dlg:cant|dlg:help|dlg:heed|dlg:stay|teach|trade|offer_help|hawker|invite_party|dlg:invite|skill_learn:|skill_teach:|agency:)/;
            var reactive = [], prot = [], rest = [];
            for (var i = 0; i < content.length; i++) {
              var cid = content[i] && content[i].id;
              if (isReactiveItem(content[i])) reactive.push(content[i]);
              else if (typeof cid === 'string' && PROTECTED.test(cid)) prot.push(content[i]);
              else rest.push(content[i]);
            }
            var room = Math.max(0, MAXC - extra.length - leave.length);
            var kept = reactive.concat(prot, rest).slice(0, room);
            return this.convoMenuPage(vid, extra.concat(kept, leave, silence));
          }
        }
        // Final budget after every injector (Steve 2026-10-19): keep overflow
        // reachable rather than permanently deleting lower-priority topics or
        // earned verbs.
        return this.convoMenuPage(vid, extra.concat(base));
      } catch (e) {}
      return base;
    };
    var _convoTurn = G.convoTurn;
    G.convoTurn = function (vid, choiceId) {
      if(choiceId==='menu:more') return this.convoNextMenu(vid);
      const menuConvo=this.convoGet(vid);menuConvo.menuPage=0;menuConvo.menuPages=1;
      const selectedWords = menuConvo.offeredReplies?.[choiceId];
      const priorEntries = new Set(menuConvo.transcript || []);
      try {
        try {
          if (typeof choiceId === 'string' && choiceId.indexOf('agency:') === 0) {
            var r = this.agencyTurn(vid, choiceId);
            if (r) return r;
          }
        } catch (e) { console.warn('[conversation] agency reply', e); }
        return _convoTurn ? _convoTurn.call(this, vid, choiceId) : undefined;
      } finally {
        // All handlers, including gesture, invitation and confrontation
        // shortcuts, record exactly the choice the player actually selected.
        // An entry marked actual holds the words said for a stage-direction
        // choice ("(try your Italian)"); those words stay.
        if (selectedWords) {
          const spoken = (menuConvo.transcript || []).find(e => e.who === 'you' && !priorEntries.has(e));
          if (spoken && !spoken.actual) spoken.text = selectedWords;
        }
      }
    };
  })();
})();
