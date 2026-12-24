// @ontology
// system: contest-engine
// description: Real off-screen contest resolution for villager contestants. Every category resolves through a real process with the contestant's real stats — fights are fought (fieldFights.js), moots are argued (social stats, rounds), ordeals are endured (costs paid from real reserves). Never a single outcome table. (Steve 2026-10-08: "contests are to be played, not as RNG.")
// provides:
//   - contestResolveVillager(pid, contest, opts) -> {outcome, detail, log[], killedBy?} (killedBy: the duel opponent whose blow killed them)
//   - contestResolveGroup(pids, contest, opts) -> {pid: {outcome, detail, log[], killedBy?}}
//   - duelFight(a, b, opts) -> villager-vs-villager rounds
//   - contestBeastFor(wave, targetThreat) -> threat-matched beast (DPR x HP x pack); _cxThreat(pid) / _cxBeastThreat(m) are the two sides of the match
// rules:
//   - fair-fight: the System threat-matches the beast to the contestant (Gap 4, 2026-10-10) — HP-matching produced hopeless routs that always ended in flight, so no villager ever died in a blood contest. Threat-matching makes competitive fights: real wins, real deaths. Gauntlet/siege escalate per wave (0.7/1.0/1.3); hardened runs 1.2x hotter. (code: contestBeastFor, _cxThreat, _cxBeastThreat, _cxBlood)
//   - sealed-arena: pit/gauntlet/siege fights run with fieldFight noFlee — the System doesn't open the gate mid-fight; the fight runs to vKill/vDie/mFlee, round cap becomes a judges' call. (code: _cxBlood, Gap 4 2026-10-10)
//   - contest-kills-score: villager vKills in blood/hide/beastmaster contests call recordWaveKill with the beast's real id — the ledger, villageSlain (beasttricks channel), and unlock beats see contest kills exactly like wild kills; mFlee/vFlee/evade score nothing on the ledger (8730921c reversal) but still feed the deed feed via the fieldFight wrap; honest win detail ('drove the beast off' / 'the beast would not engage', never 'killed the beast' for a non-kill). (code: _cxBlood, hide, beastmaster; longsim wave lever r2 2026-10-11)
//   - duel: head-to-head via duelFight (to the yield — death only on massive overkill); a LONE duel contestant gets a System-cast sparring partner from the living roster (seeded stream, real duelFight) — never a canned loss; no partner -> honest 'no partner — forfeit' said aloud. (code: _cxDuelSingle, _cxDuelPartner; break-it 2026-10-09)
//   - moot: caseScore = notability*2 + trust/10 + bravery/10 + temperament; p1 vs risk demand, p2 head-to-head with trust/notability tiebreaks. (code: mootResolve)
//   - endurance: ordeals with honest costs — starve (health/day), drop (legs/speed/stamina), maw (nerve vs demand), vigil (bravery vs fear), exchange (team relay). (code: enduranceResolve)
//   - other: stat-driven structured resolution, documented per category; chance is rigged theater (ratings-driven, deterministic). (code: otherResolve)
//   - deterministic: same villager + same contest + same state = same fate — ENFORCED, not aspirational. Every top-level resolution reseeds a private stream from (day, contest id, participants, stat snapshot) via _cxSeed/_cxWithSeed; roll() bypasses Scattering.combat.roll while _det is set; fieldFight draws from opts.rng. No Math.random anywhere in the resolution path — no hidden rolls, no save-scum (reloading replays the identical fate). The process is real; the player can't see the stats anyway (knowledge-gating). (code: _cxSeed, _cxWithSeed, _cxSortIds, Steve 2026-10-08; break-it 2026-10-08; entropy-hunt r26 2026-10-14)
//   - cheer: watcher's cheer is a real performance modifier (braveryBonus in blood incl. duelFight, case lift in moot); the cheer input is capped at 0.15 as before (alien winMod applies after, as its own meddling). (code: contestResolveGroup, Steve 2026-10-08; break-it 2026-10-08)
//   - garden_feast_lean: Living Garden CONTEST scale — cookfight/guest making scores add gardenFeastLeanFor for an ascended holder (player or NPC); alien cheer still does not reach weird scores (code: _cxOther, godverbs.js gardenFeastLeanFor; OVE-99)
//   - voice_performance_lean: Voice of the Relay CONTEST scale — impress making scores and moot case scores add voicePerformanceLeanFor for an ascended holder (player or NPC); feast contests stay Garden-only (code: _cxOther, _cxMoot, godverbs.js voicePerformanceLeanFor; OVE-104)
//   - unkillable_endurance_lean: Unkillable CONTEST scale — endurance arms honor unkillableEnduranceLeanFor for an ascended holder (player or NPC): starve HP/days, drop/exchange survival-for-time, maw/vigil nerve; feast/performance stay Garden/Voice (code: _cxEndurance, godverbs.js unkillableEnduranceLeanFor; OVE-108)
//   - all_seeing_strategy_lean: All-Seeing CONTEST scale — puzzle/detective scores and lies case scores add allSeeingStrategyLeanFor for an ascended holder (player or NPC); feast/performance/endurance stay Garden/Voice/Unkillable (code: _cxOther, _cxMoot, godverbs.js allSeeingStrategyLeanFor; OVE-110)
//   - market_sponsor_lean: Market God CONTEST scale — price moot case scores and auction bid capacity add marketSponsorLeanFor for an ascended holder (player or NPC); auction still pays (risky); feast/performance/endurance/strategy stay Garden/Voice/Unkillable/All-Seeing (code: _cxMoot, _cxChance, godverbs.js marketSponsorLeanFor; OVE-113)
//   - opa_blood_lean: One-Person Army CONTEST scale — blood fight arms honor opaBloodLeanFor for an ascended holder (player or NPC) as extra braveryBonus / cheer steadiness on pit/gauntlet/duel/siege; tithe stays altar measures; feast/performance/endurance/strategy/sponsor stay Garden/Voice/Unkillable/All-Seeing/Market (code: _cxBlood, duelFight, godverbs.js opaBloodLeanFor; OVE-124)
//   - between_chase_lean: Between CONTEST scale — chase/race arms honor betweenChaseLeanFor for an ascended holder (player or NPC): hide seeker spot pad (lean/25) + calorie_run forage yield; Unkillable endurance IDs stay Unkillable (code: _cxOther, godverbs.js betweenChaseLeanFor; OVE-148)
// consumes:
//   - fieldFight (fieldFights.js), monsterWavePool, unlockedWave
//   - Game.agencyOf, Game.npcTemper, village health, scholar trust
//   - hurtVillager, displayName
//   - Game.gardenFeastLeanFor (godverbs.js) for feast contest score lean
//   - Game.voicePerformanceLeanFor (godverbs.js) for performance contest score lean
//   - Game.unkillableEnduranceLeanFor (godverbs.js) for endurance contest lean
//   - Game.allSeeingStrategyLeanFor (godverbs.js) for strategy contest score lean
//   - Game.marketSponsorLeanFor (godverbs.js) for sponsor contest lean (price case / auction bid)
//   - Game.opaBloodLeanFor (godverbs.js) for blood contest bravery lean (pit/gauntlet/duel/siege)
//   - Game.betweenChaseLeanFor (godverbs.js) for chase/race contest lean (hide spot lean/25 / calorie_run yield)
/* CONTEST ENGINE — src/js/contestEngine.js
 *
 * Steve (2026-10-08): "No, contests are to be played, not as RNG."
 *
 * Villager contestants don't get dice tables. They get the real thing,
 * simulated off-screen with their real stats:
 * - Blood: real fights (fieldFights.js). The pit is a fight. The gauntlet
 *   is three fights. The duel is a fight to the yield.
 * - Moot: real social rounds. Your case is your deeds, your standing, your
 *   nerve. The audience is the jury and the jury can count.
 * - Endurance: real ordeals. Costs come out of real reserves — health,
 *   nerve, stamina. You have what you have.
 * - Everything else: stat-driven, structured, documented. Chance contests
 *   are rigged — the System is a TV producer, and the rigging follows the
 *   ratings. That's not a bug, it's the fiction, and it's written down.
 */
(function() {
  const G = globalThis.Scattering.Game;

  // Seeded-at-load RNG like the other sim modules (deterministic per load).
  var _s = 0xC0E7E5;
  // DETERMINISM ENFORCEMENT (break-it 2026-10-08): _det is true while a
  // top-level resolution runs under _cxWithSeed. roll() then draws only from
  // the seeded stream — never from Scattering.combat.roll (Math.random).
  // Same villager + same contest + same state = same fate. No hidden rolls,
  // no save-scum: reloading and re-resolving replays the identical fate.
  var _det = false;
  var R = function() {
    _s |= 0; _s = (_s + 0x6D2B79F5) | 0;
    var t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  var roll = function(range) {
    if (_det) return range[0] + Math.floor(R() * (range[1] - range[0] + 1));
    try {
      const _g = typeof window !== 'undefined' ? window : global;
      if (_g.Scattering && _g.Scattering.combat && _g.Scattering.combat.roll)
        return _g.Scattering.combat.roll(range);
    } catch (e) {}
    return range[0] + Math.floor(R() * (range[1] - range[0] + 1));
  };
  var clamp = function(x, a, b) { return Math.max(a, Math.min(b, x)); };

  var methods = {
    // ---- villager stat read ----
    _cxStats: function(pid) {
      var hp = 100;
      try {
        const vh = (this.state.village || {}).health || {};
        if (vh[pid] !== undefined) hp = vh[pid];
      } catch (e) {}
      var bravery = 0, tracking = 0, survival = 0;
      try {
        const xp = ((this.agencyOf(pid) || {}).xp || {})[pid] || {};
        bravery = xp.bravery || 0; tracking = xp.tracking || 0; survival = xp.survival || 0;
      } catch (e) {}
      var trust = 10;
      try {
        const t = ((this.state.village || {}).trust || {})[pid];
        if (t !== undefined) trust = t;
      } catch (e) {}
      var nota = 0;
      try { nota = (this.notability(pid) || []).length; } catch (e) {}
      var temper = 'steady';
      try { temper = this.npcTemper(pid) || 'steady'; } catch (e) {}
      var wb = 0;
      try {
        const _g = typeof window !== 'undefined' ? window : global;
        const S = (_g.Scattering || {}).S || {};
        const vp = ((this.data.villagers || []).find(function(x) { return x.id === pid; }) || {});
        if (S.equipment && S.equipment.weaponBonusOf)
          wb = Math.round((S.equipment.weaponBonusOf(vp, this.data.items) || 0) / 2);
      } catch (e) {}
      var clever = false;
      try { clever = !!(((this.agencyState() || {}).potential || {})[pid] === 'clever'); } catch (e) {}
      var name = 'Someone';
      try { name = this.displayName(pid); } catch (e) {}
      return { hp: Math.max(1, hp), maxHp: 100, bravery, tracking, survival, trust, nota, temper, wb, clever, name };
    },

    // ---- determinism: seed from stable, save-persistent state ----
    // The seed is day + contest + participants + their stat snapshot. Same
    // state in, same fate out — across reloads, which is what closes the
    // save-scum vector (re-resolving after a reload replays the same fate).
    // Participant ORDER is roster-index, not ID-string (entropy-hunt r26):
    // villager IDs embed Date.now() (membership.js), so ID-string sorting
    // gave the same participants a different order on every run of the
    // same seed, changing _cxSeed and _cxDuelPartner outcomes. Non-roster
    // ids keep their caller input order (also stable across runs).
    _cxSortIds: function(ids) {
      var order = {}, pos = {}, i;
      try {
        const roster = (this.state.village || {}).roster || [];
        for (i = 0; i < roster.length; i++) {
          if (!Object.prototype.hasOwnProperty.call(order, roster[i])) order[roster[i]] = i;
        }
      } catch (e) {}
      for (i = 0; i < ids.length; i++) {
        if (!Object.prototype.hasOwnProperty.call(pos, ids[i])) pos[ids[i]] = i;
      }
      return ids.slice().sort(function(a, b) {
        var ah = Object.prototype.hasOwnProperty.call(order, a);
        var bh = Object.prototype.hasOwnProperty.call(order, b);
        if (ah && bh) return order[a] - order[b];
        if (ah) return -1;
        if (bh) return 1;
        return pos[a] - pos[b];
      });
    },
    _cxSeed: function(pids, contest) {
      var day = 1;
      try { day = (this.state.scholar || {}).day || 1; } catch (e) {}
      var ordered = this._cxSortIds(pids);
      var parts = [day, (contest && contest.id) || '?', ordered.join('+')];
      for (const pid of ordered) {
        try {
          const s = this._cxStats(pid);
          parts.push([pid, s.hp, s.bravery, s.tracking, s.survival, s.trust, s.nota, s.temper, s.wb, s.clever ? 1 : 0].join(':'));
        } catch (e) { parts.push(String(pid)); }
      }
      var str = parts.join('|'), h = 2166136261;
      for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    },
    // Run fn with the module RNG reseeded from the resolution's seed and
    // _det set so roll() bypasses combat.roll. Restores prior state after —
    // nesting (duel inside group) is safe.
    _cxWithSeed: function(pids, contest, fn) {
      const seed = this._cxSeed(pids, contest);
      const prevS = _s, prevDet = _det;
      _s = seed; _det = true;
      try { return fn(); } finally { _s = prevS; _det = prevDet; }
    },

    // ---- wave-appropriate beast, System-matched ----
    // The System wants a fair fight for ratings — and HP-matching wasn't
    // fair: monster damage-per-round outscales an unequipped villager's ~3:1,
    // so every "fair" fight was a hopeless rout that ended in flight and no
    // villager ever died in a blood contest (Gap 4, 2026-10-10). Threat
    // (DPR x HP x pack) is matched instead: competitive fights, real wins,
    // real deaths. Wave-scoping comes from monsterWavePool() (unlocked waves
    // only); the wave param is kept for the documented signature.
    contestBeastFor: function(wave, targetThreat, opts) {
      var pool = [];
      try { pool = this.monsterWavePool ? this.monsterWavePool() : (this.data.monsters || []); }
      catch (e) { pool = this.data.monsters || []; }
      // opts.excludeFlee (beastmaster only, Steve 2026-11-02): a beast that
      // can bolt must never be the picked beast — its flight counts as
      // "dominated", so the pick would decide the contest before it starts.
      // Other callers pass nothing and see the pool exactly as before.
      if (opts && opts.excludeFlee) pool = pool.filter(function(m) { return !m.flee; });
      if (!pool.length) return null;
      var best = null, bestD = Infinity;
      for (const m of pool) {
        const bt = this._cxBeastThreat(m);
        const d = Math.abs(Math.log(bt / (targetThreat || 600)));
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    },

    // The beast's threat: what it deals per round times what it soaks,
    // times pack size (every live pack member acts each round).
    _cxBeastThreat: function(m) {
      const hp = m.hp || [20, 20], atk = m.attack || {}, dmg = atk.damage || [6, 10];
      const pack = Math.max(1, m.pack || 1);
      return pack * ((dmg[0] + dmg[1]) / 2) * ((hp[0] + hp[1]) / 2);
    },

    // The contestant's real threat: damage-per-round x effective HP.
    // vDpr mirrors fieldFight's verbatim strike average ([4+wb, 8+wb] -> 6+wb).
    // Armor stretches HP by the same diminishing-returns curve the fight
    // uses (effective multiplier 1 + P/20).
    _cxThreat: function(pid) {
      const st = this._cxStats(pid);
      let varmor = 0;
      try {
        const _g = typeof window !== 'undefined' ? window : global;
        const S = (_g.Scattering || {}).S || {};
        const vp = ((this.data.villagers || []).find(function(x) { return x.id === pid; }) || {});
        if (S.equipment && S.equipment.armorOf) varmor = S.equipment.armorOf(vp, this.data.items) || 0;
      } catch (e) {}
      return (6 + (st.wb || 0)) * Math.max(1, st.hp) * (1 + varmor / 20);
    },

    // ---- DUEL: villager vs villager, to the yield ----
    // Same round structure as fieldFight: tactical strike formula both
    // sides, morale breaks driven by wounds. "Not to the death — to the
    // yield": hitting 0 means yield (lost), unless the blow was massive
    // (≥60% of maxHp in one strike) — "accidents happen."
    // opts.braveryBonus (watcher's cheer / alien rigging) steadies both
    // duelists' arms — duels are blood, and blood gets the cheer.
    // opts.braveryLeanA / braveryLeanB (OVE-124 OPA blood lean) steady only
    // that side: the crowd counts the scarred god's scars, not the partner's.
    // Self-seeding: deterministic from the duelists and the day.
    duelFight: function(a, b, opts) {
      opts = opts || {};
      return this._cxWithSeed([a, b], { id: 'duel' }, () => {
      const cheer = opts.braveryBonus || 0;
      const leanA = opts.braveryLeanA || 0;
      const leanB = opts.braveryLeanB || 0;
      const sa = this._cxStats(a), sb = this._cxStats(b);
      var ha = sa.hp, hb = sb.hp;
      const rec = { rounds: 0, aTaken: 0, bTaken: 0, log: [] };
      const finish = result => this.sealDamageResult(result, [[a, result.aTaken], [b, result.bTaken]]);
      const vBreak = function(s, lean) {
        return clamp(0.5 - Math.min(0.3, (s.bravery + cheer + (lean || 0)) * 0.015)
          - (s.temper === 'bold' ? 0.1 : 0) + (s.temper === 'cautious' ? 0.1 : 0), 0.15, 0.6);
      };
      const ba = vBreak(sa, leanA), bb = vBreak(sb, leanB);
      for (let round = 1; round <= 15; round++) {
        rec.rounds = round;
        const first = R() < 0.5 ? 'a' : 'b';
        for (const side of [first, first === 'a' ? 'b' : 'a']) {
          if (ha <= 0 || hb <= 0) break;
          if (side === 'a') {
            const d = this.wornDamage(b, roll([4 + sa.wb, 8 + sa.wb]), { rng: R, log: rec.log, scene: 'duel' });
            hb -= d; rec.bTaken += d;
            if (hb <= 0) {
              if (d >= sb.maxHp * 0.6) return finish(Object.assign(rec, { outcome: 'bDied', log: rec.log.concat([`${sa.name} lands a terrible blow — ${sb.name} doesn't get up.`]) }));
              return finish(Object.assign(rec, { outcome: 'bYield', log: rec.log.concat([`${sb.name} yields. ${sa.name} takes the duel.`]) }));
            }
          } else {
            const d = this.wornDamage(a, roll([4 + sb.wb, 8 + sb.wb]), { rng: R, log: rec.log, scene: 'duel' });
            ha -= d; rec.aTaken += d;
            if (ha <= 0) {
              if (d >= sa.maxHp * 0.6) return finish(Object.assign(rec, { outcome: 'aDied', log: rec.log.concat([`${sb.name} lands a terrible blow — ${sa.name} doesn't get up.`]) }));
              return finish(Object.assign(rec, { outcome: 'aYield', log: rec.log.concat([`${sa.name} yields. ${sb.name} takes the duel.`]) }));
            }
          }
        }
        if (ha / sa.maxHp < ba && hb / sb.maxHp < bb)
          return finish(Object.assign(rec, { outcome: 'doubleYield', log: rec.log.concat(['Both yield. The audience boos the cowardice and loves it.']) }));
        if (ha / sa.maxHp < ba)
          return finish(Object.assign(rec, { outcome: 'bWon', log: rec.log.concat([`${sa.name} breaks and yields. ${sb.name} takes the duel.`]) }));
        if (hb / sb.maxHp < bb)
          return finish(Object.assign(rec, { outcome: 'aWon', log: rec.log.concat([`${sb.name} breaks and yields. ${sa.name} takes the duel.`]) }));
      }
      // round cap: the less-hurt takes it
      const out = (ha / sa.maxHp) >= (hb / sb.maxHp) ? 'aWon' : 'bWon';
      return finish(Object.assign(rec, { outcome: out, log: rec.log.concat(['Fifteen rounds, no yield — the judges give it to the less-bloodied.']) }));
      });
    },

    // _cxDuelWounds(rec, a, b): what the duel cost lands on both. Someone the
    // last blow would have killed, whose refusal of death stood them up
    // (hurtVillager asks), has lost the duel and is not dead.
    _cxDuelWounds: function(rec, a, b) {
      const hp = id => { const h = (this.state.village.health || {})[id]; return h === undefined ? 100 : h; };
      for (const [id, took, died, yields] of [[a, rec.aTaken, 'aDied', 'bWon'], [b, rec.bTaken, 'bDied', 'aWon']]) {
        if (!(took > 0)) continue;
        const lethal = took >= hp(id);
        try { this.hurtVillager(id, took, 'contest', rec); } catch (e) { console.warn('[contest] duel wounds', e); }
        if (rec.outcome === died && lethal && hp(id) > 0) rec.outcome = yields;
      }
    },

    // ---- DUEL: single contestant gets a System-cast partner ----
    // (break-it 2026-10-09 r4): the old canned {outcome:'lost',
    // detail:'duel needs a partner'} was a hidden outcome table sitting
    // behind a "their arena ran the real engine too" comment — exactly the
    // RNG-as-outcome-resolution Steve banned (2026-10-08). A duel with one
    // contestant now casts a sparring partner from the living roster and
    // runs the REAL duelFight. Partner selection draws from R() under
    // _cxWithSeed (the seeded stream) — never Math.random — so the
    // determinism contract holds: same state, same partner, same fate.
    _cxDuelPartner: function(pid) {
      var cands = [];
      try {
        const roster = (this.state.village || {}).roster || [];
        for (const id of roster) {
          if (id === pid || id === this.villagerId) continue; // never self, never the player
          if (!this.isMember(id)) continue;                   // dead or severed: out
          const vp = this.vpOf ? this.vpOf(id) : null;
          const age = (vp && typeof vp.age === 'number') ? vp.age : 30;
          if (age < 15 || age > 72) continue;                 // fighting age, like eligibility
          cands.push(id);
        }
      } catch (e) {}
      if (!cands.length) return null;
      cands = this._cxSortIds(cands); // roster-index order: ID strings embed Date.now (entropy-hunt r26)
      return cands[Math.floor(R() * cands.length)];
    },

    // Run a single-contestant duel as a real fight. Returns the standard
    // {outcome, detail, log[]} from pid's perspective. Wounds land on BOTH
    // duelists via the real hurt pipeline; a dead partner is removed from
    // the roster and gossiped about — nothing silent. No partner on the
    // roster: honest forfeit, said aloud, never a silent auto-loss.
    _cxDuelSingle: function(pid, contest, opts) {
      opts = opts || {};
      // (break-it 2026-10-09 r4): cheerBonus arrives from watch paths as
      // cheerBonus; duelFight reads braveryBonus. Map it — the old
      // pass-through silently dropped the cheer (the comment claimed the
      // wiring was fixed; it wasn't).
      // OVE-124: OPA blood lean steadies only the contestant (braveryLeanA).
      const braveryBonus = opts.braveryBonus || opts.cheerBonus || 0;
      let braveryLeanA = 0;
      try {
        if (typeof this.opaBloodLeanFor === 'function')
          braveryLeanA = this.opaBloodLeanFor(pid, contest) || 0;
      } catch (e) { console.warn('[contest] opa blood lean', e); }
      const partner = this._cxDuelPartner(pid);
      const pst = this._cxStats(pid);
      if (!partner) {
        const line = `${pst.name} has no one to face. The System shrugs — a duel with no partner is a forfeit.`;
        return { outcome: 'lost', detail: 'no partner — forfeit', log: [line] };
      }
      const rec = this.duelFight(pid, partner, { braveryBonus, braveryLeanA });
      const pnm = this._cxStats(partner).name;
      // Wounds are real for both — same rule as the group path (break-it r3).
      this._cxDuelWounds(rec, pid, partner);
      const L = rec.log.slice();
      const map = {
        aWon: ['won', 'won the duel'], bWon: ['lost', 'yielded'],
        aDied: ['died', 'terrible blow — an accident'], bDied: ['won', 'won — a terrible accident'],
        doubleYield: ['lost', 'double yield'],
      }[rec.outcome] || ['lost', 'the judges decide'];
      if (rec.outcome === 'bDied') {
        // The partner died on camera: real removal, real news.
        // KILLER NAMED (Lead 2026-12-18): the one who struck the blow is the
        // opponent; a System-made duel is killed-to-live, not murder.
        try { if (typeof this._cxKillContestant === 'function') this._cxKillContestant(partner, (contest || {}).id, pid); } catch (e) { console.warn('[contestEngine] _cxKillContestant', e); }
        try { if (typeof this._cxGossip === 'function') this._cxGossip('died', partner, (contest || {}).name); } catch (e2) {}
      }
      return { outcome: map[0], detail: `dueled ${pnm}: ${map[1]}`, log: L, killedBy: rec.outcome === 'aDied' ? partner : null };
    },

    // ---- BLOOD ----
    _cxBlood: function(pid, contest, opts) {
      opts = opts || {};
      const id = contest.id;
      const log = [];
      // tithe: the altar demands measures. 10% maxHp each.
      // (break-it 2026-10-08: the old 'price' arm was dead code — price is a
      // moot-cat contest per data ("one villager, for the season"), so
      // cat-dispatch never routed it here, and the altar-bleeding fiction
      // contradicted the data fiction. Removed.)
      if (id === 'tithe') {
        const st = this._cxStats(pid);
        const demand = contest.risk === 'extreme' ? 6 : 4;
        const measure = Math.max(1, Math.round(st.maxHp * 0.10));
        const giveable = Math.floor((st.hp - 1) / measure);
        if (giveable >= demand) {
          try { this.hurtVillager(pid, demand * measure, 'contest'); } catch (e) {}
          log.push(`${st.name} bleeds ${demand} measures into the altar and walks out pale.`);
          return { outcome: 'won', detail: `bled ${demand} measures`, log };
        }
        // Bold + extreme: they give until collapse. "It keeps the rest."
        if ((st.temper === 'bold' || st.temper === 'intense') && contest.risk === 'extreme' && giveable > 0) {
          log.push(`${st.name} keeps bleeding past the pale. The altar keeps the rest.`);
          return { outcome: 'died', detail: 'bled out for the altar', log };
        }
        log.push(`${st.name} bleeds ${giveable} measures and falters. The System finds them wanting.`);
        try { if (giveable > 0) this.hurtVillager(pid, giveable * measure, 'contest'); } catch (e) {}
        return { outcome: 'lost', detail: `found wanting at ${giveable}/${demand}`, log };
      }
      // pit/gauntlet/siege: real fights.
      // OVE-124: One-Person Army CONTEST scale — blood fight arms honor
      // opaBloodLeanFor as extra braveryBonus (crowd counts scars). Tithe
      // above stays altar measures; feast/performance/etc. stay other gods.
      let opaLean = 0;
      try {
        if (typeof this.opaBloodLeanFor === 'function')
          opaLean = this.opaBloodLeanFor(pid, contest) || 0;
      } catch (e) { console.warn('[contest] opa blood lean', e); }
      const waves = (id === 'gauntlet' || id === 'siege') ? 3 : 1;
      const wave = this.unlockedWave ? this.unlockedWave() : 1;
      let lastOut = null;
      for (let w = 1; w <= waves; w++) {
        const st = this._cxStats(pid);
        if (st.hp <= 0) return { outcome: 'died', detail: `fell on wave ${w}`, log };
        // FAIR FIGHT (Gap 4, 2026-10-10): the System threat-matches the
        // beast to the contestant — a competitive fight, not a rout.
        // Gauntlet/siege escalate per wave ("the closer smells blood");
        // hardened runs hotter, like the player's arena. BIAS under 1.0
        // favors the contestant: the System wants a show, not a slaughter —
        // its stars are investments. Later waves bias lower: wounds persist
        // ("no rest between") and a wounded contestant needs a weaker beast
        // for the fight to stay competitive. Tuned via probe (see
        // probe-bloodair-deathrate): pit ~1-in-5 dies, gauntlet usually kills.
        const wm = (id === 'gauntlet' || id === 'siege') ? (0.7 + w * 0.3) : 1.0;
        const hard = contest.variant === 'hardened' ? 1.2 : 1.0;
        const bias = [0.9, 0.75, 0.6][Math.min(w - 1, 2)];
        const beast = this.contestBeastFor(wave, this._cxThreat(pid) * wm * hard * bias);
        if (!beast) return { outcome: 'lost', detail: 'no beast', log };
        let rec;
        // rng: R draws from the seeded resolution stream under _cxWithSeed
        // (deterministic); fieldFight bypasses combat.roll when rng is set.
        // noFlee: the arena is sealed — the System doesn't open the gate
        // mid-fight. The fight runs to its real conclusion.
        // cheerBonus / braveryBonus from watchers + OPA blood lean (scar crowd).
        const braveryBonus = (opts.cheerBonus || opts.braveryBonus || 0) + opaLean;
        try { rec = this.fieldFight(pid, beast, null, { braveryBonus, rng: R, noFlee: true }); }
        catch (e) { return { outcome: 'lost', detail: 'fight failed', log }; }
        log.push(`Wave ${w}: ${rec.log[rec.log.length - 1] || rec.outcome} (${rec.rounds} rounds, ${rec.vTaken} taken)`);
        if (rec.rounds > 0) { try { this.hurtVillager(pid, rec.vTaken, 'contest', rec); } catch (e) { console.warn('[contest] field health settlement', e); } }
        if (rec.outcome === 'vDie') return { outcome: 'died', detail: `killed on wave ${w} by ${beast.id}`, log };
        if (rec.outcome === 'vFlee') {
          // Sealed arena: the only vFlee is the judges' call at the round
          // cap — the gate never opened mid-fight.
          return { outcome: 'lost', detail: rec.judges ? `outlasted — the judges give it to the beast (wave ${w})` : `driven off on wave ${w}`, log };
        }
        // vKill / mFlee / evade: through to the next wave (evade in the
        // arena means the beast wouldn't engage — the System sends another).
        // VILLAGER XP LAW (longsim wave lever r2 2026-10-11): a real kill
        // scores the ledger exactly like a wild kill — contests are fought,
        // not rolled. (blank fixed: contest vKills never reached
        // recordWaveKill, so the ledger, villageSlain, and unlock beats
        // never saw them.)
        if (rec.outcome === 'vKill') {
          try { this.recordWaveKill(beast.id, pid, 'contest', this.trickSummary ? this.trickSummary(rec) : null); } catch (e) {}
          lastOut = 'vKill';
        } else if (rec.outcome === 'mFlee') lastOut = 'mFlee';
        else if (rec.outcome === 'evade') lastOut = 'evade';
      }
      // Honest detail: a drive-off is a win, but it is not a kill; a
      // no-engage is a walkover, not a kill either.
      const _bloodDetail = waves > 1 ? `survived all ${waves} waves`
        : lastOut === 'mFlee' ? 'drove the beast off'
        : lastOut === 'evade' ? 'the beast would not engage'
        : 'killed the beast';
      return { outcome: 'won', detail: _bloodDetail, log };
    },

    // ---- MOOT ----
    _cxCaseScore: function(pid, cheerLift) {
      const st = this._cxStats(pid);
      const temperMod = { bold: 2, earnest: 2, prickly: 1, intense: 1, mischievous: 1, anxious: -1, cautious: -1 }[st.temper] || 0;
      return st.nota * 2 + st.trust / 10 + st.bravery / 10 + temperMod + (cheerLift || 0);
    },
    _cxMoot: function(pids, contest, opts) {
      opts = opts || {};
      const demand = { low: 6, medium: 9, high: 12, extreme: 15 }[contest.risk] || 9;
      const results = {};
      // Voice of the Relay CONTEST scale (OVE-104): performance contests
      // (moot oratory) lean for an ascended Voice holder — the show is theirs.
      // All-Seeing CONTEST scale (OVE-110): strategy-bluff Lie Detector (lies)
      // case scores lean for an ascended All-Seeing holder — nobody bluffs
      // them. Market God CONTEST scale (OVE-113): sponsor The Price (price)
      // case scores lean for an ascended Market holder — money talks to
      // judges. Voice moot / All-Seeing lies / Market price are different IDs.
      const voiceLean = (pid) => {
        try {
          if (typeof this.voicePerformanceLeanFor === 'function')
            return this.voicePerformanceLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] voice performance lean', e); }
        return 0;
      };
      const strategyLean = (pid) => {
        try {
          if (typeof this.allSeeingStrategyLeanFor === 'function')
            return this.allSeeingStrategyLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] all-seeing strategy lean', e); }
        return 0;
      };
      const sponsorLean = (pid) => {
        try {
          if (typeof this.marketSponsorLeanFor === 'function')
            return this.marketSponsorLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] market sponsor lean', e); }
        return 0;
      };
      if (pids.length === 1) {
        const pid = pids[0];
        const score = this._cxCaseScore(pid, opts.cheerLift || 0) + voiceLean(pid) + strategyLean(pid) + sponsorLean(pid);
        const st = this._cxStats(pid);
        if (score >= demand) return { [pid]: { outcome: 'won', detail: `case ${score.toFixed(1)} vs demand ${demand}`, log: [`${st.name} makes the case. The audience is the jury, and the jury can count.`] } };
        if (score >= demand * 0.6) return { [pid]: { outcome: 'lost', detail: `case ${score.toFixed(1)} vs demand ${demand}`, log: [`${st.name}'s case doesn't hold. The audience looks away.`] } };
        // The binding takes its due — but only where the fiction kills.
        if (contest.risk === 'high' || contest.risk === 'extreme')
          return { [pid]: { outcome: 'died', detail: `case collapsed at ${score.toFixed(1)}`, log: [`${st.name}'s case collapses. The System's displeasure is not metaphorical.`] } };
        return { [pid]: { outcome: 'lost', detail: `case ${score.toFixed(1)} vs demand ${demand}`, log: [`${st.name}'s case doesn't hold.`] } };
      }
      // head-to-head (lies, p2)
      const scores = pids.map(pid => ({ pid, score: this._cxCaseScore(pid, opts.cheerLift || 0) + voiceLean(pid) + strategyLean(pid) + sponsorLean(pid) }));
      scores.sort((x, y) => y.score - x.score);
      const top = scores[0], second = scores[1];
      if (second && Math.abs(top.score - second.score) < 0.5) {
        // tiebreaks: trust, then notability (the System prefers the famous)
        const st = (pid) => this._cxStats(pid);
        let winner = top.pid;
        if (st(second.pid).trust !== st(top.pid).trust) winner = st(second.pid).trust > st(top.pid).trust ? second.pid : top.pid;
        else if (st(second.pid).nota !== st(top.pid).nota) winner = st(second.pid).nota > st(top.pid).nota ? second.pid : top.pid;
        for (const s of scores) results[s.pid] = { outcome: s.pid === winner ? 'won' : 'lost', detail: `tiebreak at ${s.score.toFixed(1)}`, log: [`The audience deadlocks. The System prefers ${this._cxStats(winner).name}.`] };
        return results;
      }
      for (const s of scores) results[s.pid] = { outcome: s.pid === top.pid ? 'won' : 'lost', detail: `${s.score.toFixed(1)}`, log: [] };
      return results;
    },

    // ---- ENDURANCE ----
    _cxEndurance: function(pids, contest) {
      const id = contest.id;
      const results = {};
      const stats = {};
      for (const pid of pids) stats[pid] = this._cxStats(pid);
      // Unkillable CONTEST scale (OVE-108): endurance contests lean for an
      // ascended Unkillable holder — applied to the real ordeal arms, not a
      // blind score add. Feast/performance contests stay Garden/Voice.
      const enduranceLean = (pid) => {
        try {
          if (typeof this.unkillableEnduranceLeanFor === 'function')
            return this.unkillableEnduranceLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] unkillable endurance lean', e); }
        return 0;
      };
      if (id === 'starve') {
        // 3 days × 15 health. Most days survived wins; ties → bravery.
        // Lean is an HP buffer for the day count (not a free heal).
        const days = {};
        for (const pid of pids) days[pid] = Math.max(0, Math.floor((stats[pid].hp + enduranceLean(pid) - 20) / 15));
        const best = Math.max(...pids.map(pid => days[pid]));
        let winners = pids.filter(pid => days[pid] === best);
        if (winners.length > 1) {
          const bb = Math.max(...winners.map(pid => stats[pid].bravery));
          winners = winners.filter(pid => stats[pid].bravery === bb);
        }
        for (const pid of pids) {
          const dmg = Math.min(stats[pid].hp - 1, days[pid] * 15);
          if (dmg > 0) { try { this.hurtVillager(pid, dmg, 'contest'); } catch (e) {} }
          results[pid] = { outcome: winners.includes(pid) ? 'won' : 'lost', detail: `lasted ${days[pid]}/3 days`, log: [`${stats[pid].name} lasts ${this.pluralize(days[pid], 'day')} on nothing.`] };
        }
        return results;
      }
      // (break-it 2026-10-08: the old 'fetch' arm was dead code — fetch is a
      // weird-cat contest per data ("Bring Us Something Interesting"), so
      // cat-dispatch routes it to _cxOther, never here; the race-legs
      // fiction contradicted the data fiction. Removed.)
      if (id === 'drop') {
        // 3 legs. speed = 1 + survival/25. 10 hp/leg.
        // Collapse below 20 → lost. Fastest finisher wins.
        // Lean adds to survival for the time calc (not to HP / collapse).
        const legs = 3;
        const time = {};
        for (const pid of pids) {
          const st = stats[pid];
          const cost = legs * 10;
          if (st.hp - cost < 20) { time[pid] = Infinity; continue; }
          time[pid] = legs / (1 + (st.survival + enduranceLean(pid)) / 25);
          try { this.hurtVillager(pid, cost, 'contest'); } catch (e) {}
        }
        const fin = pids.filter(pid => time[pid] !== Infinity);
        const winT = fin.length ? Math.min(...fin.map(pid => time[pid])) : Infinity;
        for (const pid of pids)
          results[pid] = { outcome: time[pid] === winT && winT !== Infinity ? 'won' : 'lost', detail: time[pid] === Infinity ? 'collapsed' : `${time[pid].toFixed(1)}`, log: [] };
        return results;
      }
      if (id === 'maw') {
        // 5 stages. nerve (bravery) vs demand 8+i*4. Holding costs half.
        // 3 pauses → it takes them. Lean pads starting nerve.
        for (const pid of pids) {
          const st = stats[pid];
          let nerve = st.bravery + enduranceLean(pid), pauses = 0;
          const log = [];
          for (let i = 0; i < 5; i++) {
            const demand = 8 + i * 4;
            if (nerve >= demand) { nerve -= demand / 2; }
            else { pauses++; log.push(`${st.name} pauses. It counts.`); }
            if (pauses >= 3) { results[pid] = { outcome: 'died', detail: 'paused three times', log }; break; }
          }
          if (!results[pid]) results[pid] = { outcome: 'won', detail: 'walked all five stages', log: log.concat([`${st.name} doesn't stop. Not once.`]) };
        }
        return results;
      }
      if (id === 'vigil') {
        // 4 watches. fear 10+i*8 vs bravery (wears 5/watch).
        // Lean pads starting nerve.
        for (const pid of pids) {
          const st = stats[pid];
          let nerve = st.bravery + enduranceLean(pid);
          const log = [];
          let out = null;
          for (let i = 0; i < 4; i++) {
            const fear = 10 + i * 8;
            if (nerve <= 0) { out = { outcome: 'died', detail: 'the light went out', log: log.concat([`${st.name}'s nerve breaks. Below, something stops circling.`]) }; break; }
            if (nerve < fear) { out = { outcome: 'lost', detail: `abandoned on watch ${i + 1}`, log: log.concat([`${st.name} abandons the lamp on watch ${i + 1}.`]) }; break; }
            nerve -= 5;
          }
          results[pid] = out || { outcome: 'won', detail: 'held until dawn', log: [`${st.name} holds the post until dawn. The lamp never wavers.`] };
        }
        return results;
      }
      if (id === 'exchange') {
        // Team relay vs a rival village: 3 legs, most leg-wins takes it.
        // Rivals are generated with wave-scaled stats.
        // Lean adds to survival for leg time (same fiction as The Drop).
        const wave = this.unlockedWave ? this.unlockedWave() : 1;
        const rivals = [0, 1, 2].map(i => ({ hp: 90 + wave * 5, bravery: 15 + wave * 5, survival: 15 + wave * 5, nota: 1, name: 'rival ' + (i + 1) }));
        let ours = 0, theirs = 0;
        const log = [];
        pids.slice(0, 3).forEach((pid, i) => {
          const st = stats[pid], rv = rivals[i] || rivals[0];
          const ourT = 1 / (1 + (st.survival + enduranceLean(pid)) / 25), theirT = 1 / (1 + rv.survival / 25);
          if (ourT <= theirT) { ours++; log.push(`${st.name} takes leg ${i + 1}.`); }
          else { theirs++; log.push(`${st.name} loses leg ${i + 1} to ${rv.name}.`); }
          try { this.hurtVillager(pid, 10, 'contest'); } catch (e) {}
        });
        const weWon = ours > theirs;
        for (const pid of pids) {
          if (!weWon) { try { this.hurtVillager(pid, 15, 'contest'); } catch (e) {} } // losers tithe
          results[pid] = { outcome: weWon ? 'won' : 'lost', detail: `relay ${ours}-${theirs}${weWon ? '' : ', tithed 15'}`, log: log.slice() };
        }
        return results;
      }
      // fallback: shouldn't happen
      for (const pid of pids) results[pid] = { outcome: 'lost', detail: 'unknown endurance', log: [] };
      return results;
    },

    // ---- OTHER CATEGORIES: stat-driven, documented ----
    _cxOther: function(pids, contest) {
      const id = contest.id, cat = contest.cat;
      const results = {};
      const stats = {};
      for (const pid of pids) stats[pid] = this._cxStats(pid);
      const diff = { low: 10, medium: 20, high: 30, extreme: 40 }[contest.risk] || 20;

      // FORAGE: real foraging — tracking + survival (+clever).
      // Between CONTEST scale (OVE-148): chase/race contests (calorie_run)
      // lean for an ascended Between holder — the timed collection race.
      // Other forage rows (pantry_raid, …) get no Between lean; endurance
      // race-legs (drop/exchange) stay Unkillable.
      if (cat === 'forage') {
        const chaseLean = (pid) => {
          try {
            if (typeof this.betweenChaseLeanFor === 'function')
              return this.betweenChaseLeanFor(pid, contest) || 0;
          } catch (e) { console.warn('[contest] between chase lean', e); }
          return 0;
        };
        const y = {};
        for (const pid of pids) {
          const st = stats[pid];
          y[pid] = st.tracking + st.survival + (st.clever ? 10 : 0) + chaseLean(pid);
        }
        const best = Math.max(...pids.map(pid => y[pid]));
        for (const pid of pids)
          results[pid] = { outcome: y[pid] === best ? 'won' : 'lost', detail: `yield ${y[pid]}`, log: [`${stats[pid].name} brings in ${y[pid]}.`] };
        return results;
      }
      // DETECTIVE: tracking + trust/5 (informants talk to the trusted) vs difficulty.
      // All-Seeing CONTEST scale (OVE-110): strategy contests lean for an
      // ascended All-Seeing holder — nobody bluffs the detective.
      if (cat === 'detective') {
        const strategyLean = (pid) => {
          try {
            if (typeof this.allSeeingStrategyLeanFor === 'function')
              return this.allSeeingStrategyLeanFor(pid, contest) || 0;
          } catch (e) { console.warn('[contest] all-seeing strategy lean', e); }
          return 0;
        };
        if (pids.length === 1) {
          const pid = pids[0], st = stats[pid];
          const solve = st.tracking + st.trust / 5 + strategyLean(pid);
          results[pid] = solve >= diff
            ? { outcome: 'won', detail: `solved at ${solve.toFixed(1)}`, log: [`${st.name} follows it to the end.`] }
            : { outcome: 'lost', detail: `stalled at ${solve.toFixed(1)} vs ${diff}`, log: [`${st.name} loses the thread.`] };
          return results;
        }
        const sc = {};
        for (const pid of pids) sc[pid] = stats[pid].tracking + stats[pid].trust / 5 + strategyLean(pid);
        const best = Math.max(...pids.map(pid => sc[pid]));
        for (const pid of pids) results[pid] = { outcome: sc[pid] === best ? 'won' : 'lost', detail: `${sc[pid].toFixed(1)}`, log: [] };
        return results;
      }
      // PUZZLE: clever potential + practical survival.
      // All-Seeing CONTEST scale (OVE-110): strategy contests lean for an
      // ascended All-Seeing holder — they see the pattern first.
      if (cat === 'puzzle') {
        const strategyLean = (pid) => {
          try {
            if (typeof this.allSeeingStrategyLeanFor === 'function')
              return this.allSeeingStrategyLeanFor(pid, contest) || 0;
          } catch (e) { console.warn('[contest] all-seeing strategy lean', e); }
          return 0;
        };
        const sc = {};
        for (const pid of pids) {
          const st = stats[pid];
          sc[pid] = (st.clever ? 15 : 0) + st.survival / 2 + st.tracking / 2 + strategyLean(pid);
        }
        if (pids.length === 1) {
          const pid = pids[0];
          results[pid] = sc[pid] >= diff
            ? { outcome: 'won', detail: `${sc[pid].toFixed(1)} vs ${diff}`, log: [`${stats[pid].name} sees it.`] }
            : { outcome: 'lost', detail: `${sc[pid].toFixed(1)} vs ${diff}`, log: [`${stats[pid].name} doesn't see it in time.`] };
          return results;
        }
        const best = Math.max(...pids.map(pid => sc[pid]));
        for (const pid of pids) results[pid] = { outcome: sc[pid] === best ? 'won' : 'lost', detail: `${sc[pid].toFixed(1)}`, log: [] };
        return results;
      }
      // WEIRD, by contest:
      if (id === 'hide') {
        // The seeker is a wave-2 predator. 3 evasion rounds with fieldFight's
        // real awareness formula; caught → a real fight.
        // Between CONTEST scale (OVE-148): chase contests lean for an ascended
        // Between holder — contestLean pads seeker spot chance (chases lean
        // your way). Not an Unkillable endurance arm.
        const chaseLean = (pid) => {
          try {
            if (typeof this.betweenChaseLeanFor === 'function')
              return this.betweenChaseLeanFor(pid, contest) || 0;
          } catch (e) { console.warn('[contest] between chase lean', e); }
          return 0;
        };
        const seeker = (this.data.monsters || []).find(m => m.behavior === 'pack' && (m.wave || 1) === 2)
          || this.contestBeastFor(2, 450);
        for (const pid of pids) {
          const st = stats[pid];
          const log = [];
          let caught = false;
          const lean = chaseLean(pid);
          for (let r = 0; r < 3 && !caught; r++) {
            // awareness, inverted: the contestant must NOT be noticed.
            // Between chase lean subtracts contestLean/25 from spot (18 → 0.72)
            // so an ascended holder can floor the seeker's notice; floor is 0
            // with lean (not the usual 0.05) so the chase can honestly lean
            // all the way. Strip betweenChaseLeanFor and the pale spot returns.
            const mNotice = (seeker.encounter && seeker.encounter.noticeRange) || 5;
            const spot = 0.35 + Math.min(0.30, (seeker.speed || 4) * 0.03) + 0.03 * mNotice
              - 0.015 * st.tracking - (lean > 0 ? lean / 25 : 0);
            const lo = lean > 0 ? 0 : 0.05;
            if (R() < clamp(spot, lo, 0.95)) {
              caught = true;
              log.push(`${st.name} is found on round ${r + 1}.`);
              let rec = null;
              try { rec = this.fieldFight(pid, seeker, null, { rng: R }); } catch (e) {}
              if (rec) {
                if (rec.rounds > 0) { try { this.hurtVillager(pid, rec.vTaken, 'contest', rec); } catch (e2) { console.warn('[contest] field health settlement', e2); } }
                if (rec.outcome === 'vDie') results[pid] = { outcome: 'died', detail: 'found and killed', log };
                else if (rec.outcome === 'vKill') {
                  // VILLAGER XP LAW (longsim wave lever r2 2026-10-11): the
                  // seeker is a real wave-2 predator and this was a real
                  // kill — it scores the ledger (blank fixed), and the log
                  // says what happened instead of "walking".
                  try { this.recordWaveKill(seeker.id, pid, 'contest', this.trickSummary ? this.trickSummary(rec) : null); } catch (e2) {}
                  results[pid] = { outcome: 'lost', detail: 'found, slew the seeker', log: log.concat(['Found — and slew the seeker.']) };
                }
                else results[pid] = { outcome: 'lost', detail: 'found', log: log.concat(['Found — but walking.']) };
              } else results[pid] = { outcome: 'lost', detail: 'found', log };
            }
          }
          if (!results[pid]) results[pid] = { outcome: 'won', detail: 'never found', log: [`${st.name} is never found. The seeker leaves hungry.`] };
        }
        return results;
      }
      if (id === 'beastmaster') {
        // Dominance, not murder: mFlee counts as won. So the pick itself
        // must be a beast that stays: flee-capable beasts are excluded
        // from this contest's pool only (Steve 2026-11-02). The dominance
        // rule is untouched, and the excluded beasts keep their flight
        // everywhere else — this filter changes the pick, nothing else.
        for (const pid of pids) {
          const beast = this.contestBeastFor(1, 700, { excludeFlee: true });
          let rec = null;
          try { rec = this.fieldFight(pid, beast, null, { rng: R }); } catch (e) {}
          const st = stats[pid];
          if (!rec) { results[pid] = { outcome: 'lost', detail: 'no fight', log: [] }; continue; }
          if (rec.rounds > 0) { try { this.hurtVillager(pid, rec.vTaken, 'contest', rec); } catch (e2) { console.warn('[contest] field health settlement', e2); } }
          if (rec.outcome === 'vDie') results[pid] = { outcome: 'died', detail: 'the beast was not impressed', log: rec.log.slice(-2) };
          else if (rec.outcome === 'vKill' || rec.outcome === 'mFlee') {
            // VILLAGER XP LAW (longsim wave lever r2 2026-10-11): a real
            // kill scores the ledger exactly like a wild kill (blank fixed).
            if (rec.outcome === 'vKill') { try { this.recordWaveKill(beast.id, pid, 'contest', this.trickSummary ? this.trickSummary(rec) : null); } catch (e2) {} }
            results[pid] = { outcome: 'won', detail: rec.outcome === 'mFlee' ? 'dominated' : 'slew', log: [`${st.name} masters the beast${rec.outcome === 'mFlee' ? ' — it yields' : ''}.`] };
          }
          else results[pid] = { outcome: 'lost', detail: rec.outcome, log: [] };
        }
        return results;
      }
      // cookfight/impress/guest: making something — survival craft + showmanship.
      // (guest is a dinner: trust + temperament.)
      // Living Garden CONTEST scale (OVE-99): feast contests (cookfight/guest)
      // lean for an ascended Garden holder — the land favors their table.
      // Impress stays creative, not a cook-off: no garden lean there.
      // Voice of the Relay CONTEST scale (OVE-104): performance contests
      // (impress) lean for an ascended Voice holder — they are the show.
      // Cookfight/guest stay feast-only: no Voice lean there.
      const sc = {};
      for (const pid of pids) {
        const st = stats[pid];
        let score = id === 'guest' ? st.trust / 5 + (st.temper === 'earnest' || st.temper === 'bold' ? 4 : 0)
          : st.survival / 2 + st.nota * 2 + (st.clever ? 5 : 0);
        try {
          if (typeof this.gardenFeastLeanFor === 'function')
            score += this.gardenFeastLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] garden feast lean', e); }
        try {
          if (typeof this.voicePerformanceLeanFor === 'function')
            score += this.voicePerformanceLeanFor(pid, contest) || 0;
        } catch (e) { console.warn('[contest] voice performance lean', e); }
        sc[pid] = score;
      }
      if (pids.length === 1) {
        const pid = pids[0];
        results[pid] = sc[pid] >= diff
          ? { outcome: 'won', detail: `${sc[pid].toFixed(1)} vs ${diff}`, log: [`${stats[pid].name} makes something the aliens have never felt.`] }
          : { outcome: 'lost', detail: `${sc[pid].toFixed(1)} vs ${diff}`, log: [`${stats[pid].name}'s making falls flat.`] };
        return results;
      }
      const best = Math.max(...pids.map(pid => sc[pid]));
      for (const pid of pids) results[pid] = { outcome: sc[pid] === best ? 'won' : 'lost', detail: `${sc[pid].toFixed(1)}`, log: [] };
      return results;
    },

    // ---- CHANCE: rigged theater ----
    // There are no fair lotteries on television. The System is a producer:
    // ratings declining → the famous win (give the audience what they want);
    // ratings rising → the dark horse wins (surprise!); flat → the trusted.
    // Deterministic from real state. Documented, not hidden.
    _cxChance: function(pids, contest) {
      const results = {};
      if (contest.id === 'auction') {
        // Everyone bids; everyone pays. Bid = min(hp-20, 10 + bravery/2 + nota*3)
        // + Market sponsor lean (OVE-113). Money talks — but the winner still
        // pays the full bid and losers still pay half. Lean is bid capacity,
        // never a free win or waived payment.
        const sponsorLean = (pid) => {
          try {
            if (typeof this.marketSponsorLeanFor === 'function')
              return this.marketSponsorLeanFor(pid, contest) || 0;
          } catch (e) { console.warn('[contest] market sponsor auction lean', e); }
          return 0;
        };
        const bids = {};
        for (const pid of pids) {
          const st = this._cxStats(pid);
          const lean = sponsorLean(pid);
          bids[pid] = Math.min(st.hp - 20, 10 + st.bravery / 2 + st.nota * 3 + lean);
        }
        const winBid = Math.max(...pids.map(pid => bids[pid]));
        const winnerPid = pids.find(q => bids[q] === winBid);
        for (const pid of pids) {
          const pay = pid === winnerPid ? bids[pid] : Math.floor(bids[pid] / 2);
          if (pay > 0) { try { this.hurtVillager(pid, Math.min(pay, this._cxStats(pid).hp - 1), 'contest'); } catch (e) {} }
          results[pid] = { outcome: pid === winnerPid ? 'won' : 'lost', detail: `bid ${bids[pid]}, paid ${pay}`, log: [`${this._cxStats(pid).name} bids ${bids[pid]} — and pays.`] };
        }
        return results;
      }
      let trend = 0;
      try {
        const v = this.state.village || {};
        trend = (v.viewership || 0) - (v._lastWeekViewership || v.viewership || 0);
      } catch (e) {}
      // (break-it contests r13 2026-10-10: the slipping branch was dead —
      // viewership never declined in live play, so chance contests were
      // always "flat → the trusted". Ratings decay in contestTick makes
      // declines real; the threshold is < 0 to match the scheduler.)
      const stats = {};
      for (const pid of pids) stats[pid] = this._cxStats(pid);
      let winner;
      let why;
      if (trend < 0) {
        winner = pids.reduce((a, b) => stats[a].nota >= stats[b].nota ? a : b);
        why = 'the ratings are slipping — the System gives the audience its favorite';
      } else if (trend > 1) {
        winner = pids.reduce((a, b) => stats[a].nota <= stats[b].nota ? a : b);
        why = 'the ratings are climbing — the System spends them on a surprise';
      } else {
        winner = pids.reduce((a, b) => stats[a].trust >= stats[b].trust ? a : b);
        why = 'a quiet night — the steadfast take it';
      }
      for (const pid of pids)
        // SENTENCE-SAFE (playtest deepening r18 2026-10-18, #542 class):
        // contest names carry their own articles ("The Pit", "The Moot") —
        // never compose "the " blindly. articlePhrase keeps coined names
        // standing ("wins The Pit") and adds "the" for bare ones.
        results[pid] = { outcome: pid === winner ? 'won' : 'lost', detail: why, log: pid === winner ? [`${stats[pid].name} wins ${this.articlePhrase ? this.articlePhrase(contest.name) : 'the ' + contest.name}. ${why}.`] : [] };
      return results;
    },

    // ---- MAIN ENTRY ----
    // contestResolveVillager(pid, contest, opts) -> {outcome, detail, log[]}
    // opts: { cheerBonus } (blood bravery), { cheerLift } (moot case)
    contestResolveVillager: function(pid, contest, opts) {
      opts = opts || {};
      return this._cxWithSeed([pid], contest, () => {
      try {
        const cat = (contest || {}).cat;
        if (cat === 'blood') {
          // duel is head-to-head: a lone contestant gets a System-cast
          // partner and a real fight (break-it 2026-10-09 r4 — the old
          // canned 'duel needs a partner' loss is gone).
          if (contest.id === 'duel') return this._cxDuelSingle(pid, contest, opts);
          return this._cxBlood(pid, contest, opts);
        }
        if (cat === 'moot') {
          const r = this._cxMoot([pid], contest, opts);
          return r[pid];
        }
        if (cat === 'endurance') {
          const r = this._cxEndurance([pid], contest);
          return r[pid];
        }
        if (cat === 'chance') {
          const r = this._cxChance([pid], contest);
          return r[pid];
        }
        const r = this._cxOther([pid], contest || {});
        return r[pid];
      } catch (e) {
        return { outcome: 'lost', detail: 'resolution failed: ' + e.message, log: [] };
      }
      });
    },

    // Group resolution for head-to-head / team contests.
    contestResolveGroup: function(pids, contest, opts) {
      opts = opts || {};
      return this._cxWithSeed(pids, contest || {}, () => {
      try {
        const cid = (contest || {}).id, cat = (contest || {}).cat;
        if (cid === 'duel') {
          if (pids.length >= 2) {
            // opts carry the watcher's cheer / alien rigging (braveryBonus)
            // — duels are blood, and blood gets the cheer (break-it 2026-10-08:
            // cheer previously never reached duelFight; break-it 2026-10-09 r4:
            // the old pass-through STILL dropped it — duelFight reads
            // braveryBonus, watch paths send cheerBonus. Mapped now.)
            // OVE-124: OPA blood lean is per-side (braveryLeanA/B) — only the
            // ascended holder gets the scar-crowd steadiness.
            let braveryLeanA = 0, braveryLeanB = 0;
            try {
              if (typeof this.opaBloodLeanFor === 'function') {
                braveryLeanA = this.opaBloodLeanFor(pids[0], contest) || 0;
                braveryLeanB = this.opaBloodLeanFor(pids[1], contest) || 0;
              }
            } catch (e) { console.warn('[contest] opa blood lean', e); }
            const rec = this.duelFight(pids[0], pids[1], {
              braveryBonus: opts.braveryBonus || opts.cheerBonus || 0,
              braveryLeanA,
              braveryLeanB,
            });
            const results = {};
            // Wounds are real in EVERY duel ending (break-it 2026-10-08:
            // death/double-yield previously applied no damage — the survivor
            // of a fatal duel walked away unwounded).
            this._cxDuelWounds(rec, pids[0], pids[1]);
            if (rec.outcome === 'aWon') { results[pids[0]] = { outcome: 'won', detail: rec.rounds + ' rounds', log: rec.log }; results[pids[1]] = { outcome: 'lost', detail: 'yielded', log: [] }; }
            else if (rec.outcome === 'bWon') { results[pids[1]] = { outcome: 'won', detail: rec.rounds + ' rounds', log: rec.log }; results[pids[0]] = { outcome: 'lost', detail: 'yielded', log: [] }; }
            else if (rec.outcome === 'aDied') { results[pids[0]] = { outcome: 'died', detail: 'terrible blow', log: rec.log, killedBy: pids[1] }; results[pids[1]] = { outcome: 'won', detail: 'accident', log: [] }; }
            else if (rec.outcome === 'bDied') { results[pids[1]] = { outcome: 'died', detail: 'terrible blow', log: rec.log, killedBy: pids[0] }; results[pids[0]] = { outcome: 'won', detail: 'accident', log: [] }; }
            else { results[pids[0]] = { outcome: 'lost', detail: 'double yield', log: rec.log }; results[pids[1]] = { outcome: 'lost', detail: 'double yield', log: [] }; }
            return results;
          }
          // One contestant: System-cast partner, real fight — same as the
          // single-participant path (break-it 2026-10-09 r4: the old canned
          // 'duel needs a partner' loss is gone from both paths).
          const r = {};
          for (const pid of pids) r[pid] = this._cxDuelSingle(pid, contest, opts);
          return r;
        }
        // (break-it 2026-10-08: group blood contests previously fell through
        // to _cxOther's generic "making" resolution — a multi-villager Pit
        // resolved as a cookfight ("makes something the aliens have never
        // felt"). Blood resolves per-villager through real fights.)
        if (cat === 'blood') {
          const results = {};
          for (const pid of pids) results[pid] = this._cxBlood(pid, contest, opts);
          return results;
        }
        if (cat === 'moot') return this._cxMoot(pids, contest, opts);
        if (cat === 'endurance') return this._cxEndurance(pids, contest);
        if (cat === 'chance') return this._cxChance(pids, contest);
        return this._cxOther(pids, contest || {});
      } catch (e) {
        const r = {};
        for (const pid of pids) r[pid] = { outcome: 'lost', detail: 'group resolution failed', log: [] };
        return r;
      }
      });
    },
  };
  Object.assign(G, methods);
})(typeof window !== 'undefined' ? window : global);
