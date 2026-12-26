// @ontology
// system: keepsakes
// description: Keepsake growth (docs/COHERENCE-SPINE.md "Keepsakes: the growth model", Steve 2026-10-14). Keepsakes (class sentimental) are worn in the four accessory slots acc1-acc4 and compete with accessory gear for them. Bond grows ONLY while worn (+1/day, +3 at story moments, and from the wearer's own deeds on the keepsake's lane); in the pack a keepsake is dormant. Levels by bond (src/data/keepsakes.json): L0 nothing, L1 a small passive from its lane, L2 a once-per-fight action from that lane, L3 the System's 1-of-3 enhancement offer with the lane's evolution on the table. Nine lanes (resolve, anchor, quiet_luck, hearth, craft, voice, wayfinding, vigil, promise) are assigned per item in data. Villagers wear and grow their own keepsakes through the same code (bond on person.ksBond) and use the same L1/L2 effects in both fight engines. When the mantle passes, the successor's keepsakes inherit a share of the dead bearer's bond. A keepsake whose kin relative was Taken turns its place/name reveal into a clue (the thread home), and Game.keepsakeTakenKin() names those people for the clue panel and the Table's verdict.
// provides:
//   - keepsakeLane(item) -> lane id from keepsakes.json (default resolve)
//   - keepsakeLaneDef(item) -> the lane's data ({label, passive, deeds, action, evolution})
//   - keepsakeLevel(item) -> 0..3 (by bond; 3 = evolution unlocked)
//   - keepsakePowerLevel(item) -> level its powers answer at (+1 with Keeper's Oath, god-path keeper)
//   - keepsakeFelt(item) -> how it is to hold one, in a few words (keepsakes.json felt); never a level, bond or next step
//   - keepsakeLevelText(item) -> short honest line for the item card
//   - keepsakeIsWorn(item) -> boolean (in acc1-acc4)
//   - wornKeepsakes(holderId?) -> own keepsakes worn in accessory slots (the bearer's items, or read-only views of a villager's)
//   - keepsakesSpent() -> {actionId: uses}, every action used up (a fight saved before its marks were kept)
//   - keepsakePassive(lane, holderId?) -> boolean (a worn L1+ keepsake of that lane)
//   - keepsakeEvolved(item) -> boolean (its lane evolution is chosen, or a villager's is at L3)
//   - keepsakeSlotValue(item, opts?) / keepsakeKeepValue(def) -> what a keepsake is worth against gear
//   - equipAccessory(idx, slot?) -> wear a keepsake or accessory (def.slot 'acc') in a free acc slot
//   - keepsakeGrow(r, gain, why) -> bond gain (worn only) + level beats + L3 offer
//   - keepsakeGrowVillager(vid, itemId, gain, why) -> a villager's worn keepsake grows
//   - keepsakeStoryBond(vid?) -> what a story moment is worth to a worn keepsake; keepsakeStoryVillager(vid, why) -> a won fight taken to heart by a villager with Mourner's Bond; keepsakeStoryFelt() -> the bearer notices, once a day
//   - keepsakeDeed(who, tag) -> deed bond for worn keepsakes on a matching lane
//   - keepsakeLegacy() / keepsakeInherit(legacy, oldName) -> bond that passes with the mantle
//   - relicOfferThresholds(r) -> [L3] for keepsakes, [10, 25, 50] for other relics
//   - keepsakeActionDef(actionId) / keepsakeActionReady(actionId) / keepsakeActivatables()
//   - keepsakeActionWanted(actionId, fighter?) -> boolean (the plain-sense moment to reach for it; villagers and bots share it)
//   - keepsakeVillagerAct(v) -> a villager fighter uses a worn L2 keepsake action
//   - keepsakeIncoming(holderId, damage, opts) -> damage after worn-keepsake effects (both fight engines)
//   - keepsakeLuckyBreak(where) -> true when a miss becomes a hit (L2 Lucky Break, L1 quiet luck)
//   - keepsakeHoldsGround(fighter) -> true when forced movement must not move this fighter (L2 Hold, L1 wayfinding)
//   - keepsakeAnchorPursuit() -> extra chaser stamina lost per barrier crossing (anchor L1/L2)
//   - keepsakeTakenKin() -> [{itemId, name, relation, bond, level, clue}]
//   - keepsakeClues() -> [{kind:'place'|'name'|'kin', itemId, kinName, relation, text}]
//   - migrateKeepsakes() -> idempotent old-save migration
// rules:
//   - worn_only_growth: bond accrues only while the keepsake is worn in acc1-acc4; the pack is dormant (memory intact, no growth) (code: keepsakeGrow, game.js accrueRelicBond, Steve 2026-10-14 STEVE-ANSWERS "Sentimental items need to compete with accessory gear")
//   - deed_bond: a deed the wearer does on the keepsake's lane adds bond, at most once per keepsake every deedCooldownDays (code: keepsakeDeed, creditDeed + checkPromises wraps)
//   - shared_slots: keepsakes and accessory gear share the same four slots; a full set refuses with an explanation, never silently swaps (code: equipAccessory)
//   - unequip_keeps_bond: taking a keepsake off moves the whole instance back to the pack — bond, enhancements, reveals intact (code: unequip wrap)
//   - levels: L1 passive, L2 action, L3 evolution offer at the bond levels in keepsakes.json (10/25/50); keepsakes get no offers at 10/25 (code: levels, relicOfferThresholds)
//   - powers_worn_only: L1 passives, L2 actions and L3 enhancements of a keepsake work only while it is worn and only for its owner (code: keepsakePassive, keepsakeActionReady, game.js hasRelicEnhancement)
//   - once_per_fight: each keepsake action fires once per fight (twice once evolved); state lives on the fight or the fighter so it never leaks (code: tbfight.ksUsed, fighter.ksUsed)
//   - villager_parity: villagers grow worn keepsakes daily and by deed, press L2 actions on their turn, and take the same incoming-blow effects in the tactical and the field engine (code: wornKeepsakes(holderId), keepsakeVillagerAct, keepsakeIncoming)
//   - stale_offer: a pending enhancement sheet for an item nobody holds any more is cleared, so it cannot block every later offer (code: keepsakeMaybeOffer)
//   - inheritance: the successor's worn keepsakes take inheritShare of the dead bearer's keepsake bonds, deepest to deepest (code: keepsakeLegacy, keepsakeInherit, ledger.js playerDeath)
//   - thread_home: a keepsake whose kin relative (player lifeseed) was Taken records the link; its place/name reveal becomes a clue (code: keepsakeThreadCheck, keepsakeTakenKin)
//   - old_saves: chosen enhancements survive; old 10/25 offers stay chosen; up to four keepsakes are auto-worn into free accessory slots so nothing goes dormant on load; villagers without ksBond start at 0 (code: migrateKeepsakes)
// consumes:
//   - relicItems, offerRelicEnhancement, playFlashback, isKeepsake, itemDef (game.js / progression.js)
//   - takenKinOf, lifeseedKin, vpOf (lifeseed.js / conversation.js)
//   - worldKinEntry, worldRegionName (world.js)
//   - applyStatus, cureStatus, hasStatus, tbfight, tbFighter, tbCanOccupy, tbDamage, wornDamage (statusEffects.js / game.js)
//   - creditDeed (tracks.js), checkPromises (game.js)
//   - useAbility, _actionAvailable (abilityActions.js; impls registered on its published impl/precheck tables)
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;

  const ACC = ['acc1', 'acc2', 'acc3', 'acc4'];

  // Fallback when keepsakes.json has not loaded (a stripped test adapter):
  // the three original lanes on the canon thresholds.
  const FALLBACK = {
    levels: [0, 10, 25, 50], deedGain: 1,
    felt: ['only a thing you carry, so far', 'it sits warm when you wear it', 'it answers when you reach for it', 'it is part of you now'], deedCooldownDays: 3, inheritShare: 0.4,
    slotValue: { keep: 110, keepKin: 40, worn: 10, perLevel: 15, accessory: 30, accessoryAvoidance: 80 },
    fieldReach: { firstBlowMult: 0.5 },
    lanes: {
      resolve: { label: 'resolve', passive: 'trauma lands a quarter lighter', deeds: [], action: { id: 'steady', name: 'Steady', kcal: 40, effect: 'Hold it and breathe: clear fear and stun on yourself. Once per fight.' } },
      anchor: { label: 'anchor', passive: 'chasers tire faster when you flee', deeds: [], action: { id: 'hold', name: 'Hold', kcal: 40, effect: 'Nothing moves you this fight, and your next flee through the edge cannot be cut off (the relentless still follow). Once per fight.' } },
      quiet_luck: { label: 'quiet luck', passive: '1 in 5 misses lands anyway', deeds: [], action: { id: 'lucky_break', name: 'Lucky Break', kcal: 40, effect: 'Your next miss this fight becomes a hit. Once per fight.' } },
    },
    items: {},
  };
  function cfg(game) {
    const d = game && game.data && game.data.keepsakes;
    return (d && d.lanes) ? d : FALLBACK;
  }
  function levelsOf(game) { return cfg(game).levels || FALLBACK.levels; }
  function laneOfAction(game, actionId) {
    const lanes = cfg(game).lanes;
    for (const id of Object.keys(lanes)) if (lanes[id].action && lanes[id].action.id === actionId) return id;
    return null;
  }

  function warn(msg) {
    try { if (typeof console !== 'undefined') console.warn('[keepsakes] ' + msg); } catch (e2) { /* console gone: nothing left to tell */ }
  }

  // ---------- fight helpers (shared by the bearer and villagers) ----------
  const FRIEND = ['player', 'villager', 'ally'];
  function isPlayerFighter(a) { return !a || !a.kind || a.kind === 'player'; }
  function who(a) { return isPlayerFighter(a) ? 'You' : (a.name || 'Someone'); }
  function whose(a) { return isPlayerFighter(a) ? 'your' : 'their'; }
  function up(x) { return x && x.alive !== false && !x.fled && (x.hp == null || x.hp > 0); }
  function friends(game, a) {
    const f = game.tbfight;
    return ((f && f.fighters) || []).filter(x => x && x !== a && FRIEND.indexOf(x.kind) !== -1 && up(x));
  }
  function foes(game) {
    const f = game.tbfight;
    return ((f && f.fighters) || []).filter(x => x && x.kind === 'monster' && up(x));
  }
  function dist(a, b) { return Math.max(Math.abs((a.mx || 0) - (b.mx || 0)), Math.abs((a.my || 0) - (b.my || 0))); }
  function frac(x) { return (x.hp || 0) / Math.max(1, x.maxHp || x.hp || 1); }
  function shaken(game, x) {
    try { return !!(x.stunned || x.stunFull || game.hasStatus(x, 'fear') || game.hasStatus(x, 'stun') || game.hasStatus(x, 'stun_full')); }
    catch (e) { warn('shaken: ' + e.message); return false; }
  }
  function hurting(game, x) {
    try { return ['bleed', 'burn', 'poison'].some(id => game.hasStatus(x, id)); }
    catch (e) { warn('hurting: ' + e.message); return false; }
  }
  function clear(game, x, ids, src) {
    let n = 0;
    for (const id of ids) {
      try { if (game.cureStatus && game.cureStatus(x, id, src)) n++; }
      catch (e) { warn('cure ' + id + ': ' + e.message); }
    }
    if (ids.indexOf('stun') !== -1 && (x.stunned || x.stunFull)) { x.stunned = 0; x.stunFull = 0; n++; }
    return n;
  }
  function mend(game, x, n) {
    if (isPlayerFighter(x)) { try { game.addHealth(n); } catch (e) { warn('mend: ' + e.message); } return; }
    x.hp = Math.min(x.maxHp || x.hp || n, (x.hp || 0) + n);
  }
  function besideHurt(game, a, test) {
    return friends(game, a).filter(x => dist(a, x) <= 1 && test(x)).sort((p, q) => frac(p) - frac(q))[0] || null;
  }
  function place(game, a, x, y) {
    a.mx = x; a.my = y;
    if (isPlayerFighter(a)) { const s = game.state.scholar; s.mx = x; s.my = y; }
  }

  // L2 ACTIONS: the engine half. Names, costs and card text live in
  // keepsakes.json; each entry here is what the action does to the board.
  //   want(game, actor) — the plain-sense moment to reach for it (villager
  //                       turns and bots read this; the player decides alone)
  //   can(game, actor)  — null when usable, or the reason it is not
  //   run(game, actor, itemName) — do it; returns the line to say, or null
  const ACT = {
    steady: {
      want: (g, a) => shaken(g, a),
      can: () => null,
      run(g, a, nm) {
        const n = clear(g, a, ['fear', 'stun', 'stun_full'], 'Steady');
        return `💛 ${who(a)} close${isPlayerFighter(a) ? '' : 's'} a hand around the ${nm}. Breathe. ` +
          (n ? `The fear lets go; ${whose(a)} feet are ${isPlayerFighter(a) ? 'yours' : 'their own'} again. ` : 'Nothing had hold — but steadier for it. ') + '(Steady)';
      },
    },
    hold: {
      want: (g, a) => frac(a) < 0.6 && foes(g).length > 0,
      can: () => null,
      run(g, a, nm) {
        if (isPlayerFighter(a)) g.tbfight.ksHold = true; else a.ksHold = true;
        return isPlayerFighter(a)
          ? `⚓ You touch the ${nm} and remember the way home. Nothing moves you this fight, and the edge will let you go. (Hold)`
          : `⚓ ${a.name} touches the ${nm} and plants their feet. Nothing moves them this fight. (Hold)`;
      },
    },
    lucky_break: {
      want: (g, a) => frac(a) < 0.75 && foes(g).length > 0,
      can: () => null,
      run(g, a, nm) {
        if (isPlayerFighter(a)) g.tbfight.ksLucky = true;
        a.ksGuard = true;
        return isPlayerFighter(a)
          ? `🍀 You rub the ${nm}. Your next miss this fight will land, and the next blow aimed at you will go wide. (Lucky Break)`
          : `🍀 ${a.name} rubs the ${nm}. The next blow aimed at them will go wide. (Lucky Break)`;
      },
    },
    pass_the_cup: {
      want: (g, a) => !!besideHurt(g, a, x => frac(x) < 0.6 || shaken(g, x)),
      can: (g, a) => (besideHurt(g, a, () => true) ? null : 'No ally beside you.'),
      run(g, a, nm) {
        const t = besideHurt(g, a, x => frac(x) < 0.6 || shaken(g, x)) || besideHurt(g, a, () => true);
        if (!t) return null;
        clear(g, t, ['fear', 'stun', 'stun_full'], 'Pass the Cup');
        mend(g, t, 6);
        return `💛 ${who(a)} press${isPlayerFighter(a) ? '' : 'es'} the ${nm} into ${isPlayerFighter(t) ? 'your' : t.name + "'s"} hands. Something warm. ${isPlayerFighter(t) ? 'You steady' : t.name + ' steadies'}: +6 health, fear and stun gone. (Pass the Cup)`;
      },
    },
    patch: {
      want: (g, a) => hurting(g, a) || !!besideHurt(g, a, x => hurting(g, x)),
      can: (g, a) => ((hurting(g, a) || besideHurt(g, a, x => hurting(g, x))) ? null : 'Nothing is bleeding, burning or poisoned within reach.'),
      run(g, a, nm) {
        const t = hurting(g, a) ? a : besideHurt(g, a, x => hurting(g, x));
        if (!t) return null;
        const n = clear(g, t, ['bleed', 'burn', 'poison'], 'Patch');
        if (!n) return null;
        return `🧵 ${who(a)} stop${isPlayerFighter(a) ? '' : 's'}, ${nm} in hand, and fix${isPlayerFighter(a) ? '' : 'es'} it properly — ${t === a ? (isPlayerFighter(a) ? 'your own' : 'their own') : (isPlayerFighter(t) ? 'yours' : t.name + "'s")}. The bleeding, the burn, the poison: done. (Patch)`;
      },
    },
    call_it: {
      want: (g, a) => friends(g, a).some(x => shaken(g, x)),
      can: (g, a) => (friends(g, a).length ? null : 'Nobody is fighting beside you.'),
      run(g, a, nm) {
        const fs = friends(g, a);
        if (!fs.length) return null;
        let n = 0;
        for (const x of fs) if (clear(g, x, ['fear', 'stun', 'stun_full'], 'Call It')) n++;
        return `📣 ${who(a)} find${isPlayerFighter(a) ? '' : 's'} the voice the ${nm} taught: low, steady, unhurried. ` +
          (n ? `${n === 1 ? 'One of them comes' : n + ' of them come'} back to themselves. ` : 'They were holding already — they hold harder. ') + '(Call It)';
      },
    },
    find_the_gap: {
      want: (g, a) => frac(a) < 0.5 && foes(g).some(m => dist(a, m) <= 1) && !!ACT.find_the_gap.spot(g, a),
      can: (g, a) => (ACT.find_the_gap.spot(g, a) ? null : 'There is no better ground within three steps.'),
      // the open tile within three steps that is furthest from every foe
      spot(g, a) {
        const ms = foes(g);
        if (!ms.length) return null;
        const near = (x, y) => Math.min.apply(null, ms.map(m => Math.max(Math.abs(m.mx - x), Math.abs(m.my - y))));
        let best = null, bestD = near(a.mx, a.my);
        for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) {
          if (!dx && !dy) continue;
          const x = a.mx + dx, y = a.my + dy;
          if (x < 0 || x > g.tbGridMax() || y < 0 || y > g.tbGridMax()) continue;
          let free = false;
          try { free = !!g.tbCanOccupy(a, x, y); } catch (e) { warn('gap occupy: ' + e.message); }
          if (!free) continue;
          const d = near(x, y);
          if (d > bestD) { bestD = d; best = { x, y }; }
        }
        return best;
      },
      run(g, a, nm) {
        const sp = ACT.find_the_gap.spot(g, a);
        if (!sp) return null;
        place(g, a, sp.x, sp.y);
        return `🧭 ${who(a)} read${isPlayerFighter(a) ? '' : 's'} the ground the way the ${nm} taught and slip${isPlayerFighter(a) ? '' : 's'} through to open footing. (Find the Gap)`;
      },
    },
    stand_in: {
      want: (g, a) => frac(a) > 0.6 && friends(g, a).some(x => frac(x) < 0.4),
      can: (g, a) => (friends(g, a).length ? null : 'Nobody is fighting beside you.'),
      run(g, a, nm) {
        if (!friends(g, a).length) return null;
        g.tbfight.ksStandIn = a.key;
        return `🕯️ ${who(a)} touch${isPlayerFighter(a) ? '' : 'es'} the ${nm}. The next blow meant for someone else this fight lands on ${isPlayerFighter(a) ? 'you' : a.name} instead. (Stand In)`;
      },
    },
    come_for_you: {
      want: (g, a) => frac(a) > 0.6 && !!ACT.come_for_you.pick(g, a, 0.4),
      can: (g, a) => (ACT.come_for_you.pick(g, a, 2) ? null : 'No ally within three steps.'),
      pick(g, a, under) {
        return friends(g, a).filter(x => dist(a, x) <= 3 && frac(x) < under).sort((p, q) => frac(p) - frac(q))[0] || null;
      },
      run(g, a, nm) {
        const t = ACT.come_for_you.pick(g, a, 0.4) || ACT.come_for_you.pick(g, a, 2);
        if (!t) return null;
        const ax = a.mx, ay = a.my;
        place(g, a, t.mx, t.my);
        place(g, t, ax, ay);
        return `💍 ${who(a)} said ${isPlayerFighter(a) ? 'you' : 'they'} would come. ${who(a)} and ${isPlayerFighter(t) ? 'you' : t.name} trade places — ${isPlayerFighter(t) ? 'you are' : t.name + ' is'} out of it, the ${nm} is in it. (Come For You)`;
      },
    },
  };

  // one field fight = one log array; remember which holders already took
  // their first blow in it without touching the saved fight record
  const fieldSeen = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;

  const methods = {
    // ---------- identity ----------
    keepsakeLane(item) {
      try {
        const c = cfg(this);
        const def = this.itemDef ? this.itemDef(item) : {};
        if (def.keepsakeLane && c.lanes[def.keepsakeLane]) return def.keepsakeLane;
        const lane = (c.items || {})[def.id || (item && (item.itemId || item.id))];
        return (lane && c.lanes[lane]) ? lane : 'resolve';
      } catch (e) { warn('keepsakeLane: ' + e.message); return 'resolve'; }
    },
    keepsakeLaneDef(item) {
      const c = cfg(this);
      return c.lanes[this.keepsakeLane(item)] || c.lanes.resolve;
    },
    keepsakeLevel(item) {
      if (!item || !(this.isKeepsake && this.isKeepsake(item))) return 0;
      const b = item.bond || 0;
      const L = levelsOf(this);
      let lv = 0;
      for (let i = 1; i < L.length; i++) if (b >= L[i]) lv = i;
      return lv;
    },
    // keepsakePowerLevel(item): the level its POWERS answer at. Keeper's
    // Oath (caregiver/keeper payoff, god-path 2026-10-14) lifts every worn
    // keepsake of the bearer one level (cap 3); growth, beats and offers
    // still read the true bond level (keepsakeLevel).
    keepsakePowerLevel(item) {
      const lv = this.keepsakeLevel(item);
      try {
        if (item && !item._ksHolder && this.giftOn && this.giftOn('keepers_oath')) return Math.min(3, lv + 1);
      } catch (e) { warn('keepsakePowerLevel: ' + e.message); }
      return lv;
    },
    // keepsakeEvolved(item): the lane's L3 evolution is in force. The bearer
    // chooses it from the System's offer; a villager's keepsake simply
    // becomes it at L3 (nobody offers villagers a sheet).
    keepsakeEvolved(item) {
      try {
        const evo = (this.keepsakeLaneDef(item) || {}).evolution;
        if (!evo || !item) return false;
        if (item._ksHolder) return this.keepsakeLevel(item) >= 3;
        return (item.enhancements || []).indexOf(evo.id) !== -1;
      } catch (e) { warn('keepsakeEvolved: ' + e.message); return false; }
    },
    // keepsakeFelt(item): how it is to hold one, in a few words (keepsakes.json
    // felt). Growth is felt, not counted: no level, no bond, no next step.
    keepsakeFelt(item) {
      const F = cfg(this).felt || FALLBACK.felt, b = (item && item.bond) || 0;
      let lv = this.keepsakeLevel(item) || 0;
      if (!lv) for (const n of levelsOf(this).slice(1)) if (b >= n) lv++; // a relic that is no keepsake
      return F[Math.min(lv, F.length - 1)] || '';
    },
    keepsakeLevelText(item) {
      try {
        const lv = this.keepsakeLevel(item);
        const lane = this.keepsakeLaneDef(item);
        const worn = this.keepsakeIsWorn(item);
        const parts = [this.keepsakeFelt(item)];
        if (lv >= 1) parts.push(lane.passive);
        if (lv >= 2) parts.push(lv >= 3 && this.keepsakeEvolved(item) ? `${lane.action.name}, twice a fight, free` : `${lane.action.name}, once a fight`);
        if (item.inheritedBond) parts.push('some of what it is came down to you with the mantle');
        parts.push(worn ? 'on you, where it can grow' : 'asleep in the pack');
        return parts.join(' · ');
      } catch (e) { warn('keepsakeLevelText: ' + e.message); return ''; }
    },
    keepsakeIsWorn(item) {
      if (!item) return false;
      if (item._ksHolder) return true; // a villager view only exists for a worn keepsake
      const eq = (this.state.scholar || {}).equipped || {};
      for (const sl of ACC) if (eq[sl] === item) return true;
      return false;
    },
    // keepsakeMine: the owner-lock (Steve 2026-10-09) — a stranger's keepsake
    // in your hands is just stuff. Same grammar as accrueRelicBond.
    keepsakeMine(item) {
      try {
        const id = item.itemId || item.id;
        const owner = item.owner || (((this.getPerson && this.getPerson(this.villagerId)) || {}).keepsakeOwner || {})[id];
        return !owner || owner === this.villagerId;
      } catch (e) { warn('keepsakeMine: ' + e.message); return true; }
    },
    // wornKeepsakes(holderId?): the bearer's worn keepsakes (the live item
    // objects), or — for a villager id — read-only views of theirs. A view
    // carries the villager's bond from person.ksBond; grow it with
    // keepsakeGrowVillager, never by writing the view.
    wornKeepsakes(holderId) {
      if (holderId && holderId !== 'player' && holderId !== this.villagerId) return this._ksVillagerWorn(holderId);
      const eq = (this.state.scholar || {}).equipped || {};
      const out = [];
      for (const sl of ACC) {
        const it = eq[sl];
        if (it && this.isKeepsake(it) && this.keepsakeMine(it)) out.push(it);
      }
      return out;
    },
    _ksVillagerWorn(vid) {
      const out = [];
      try {
        const p = this.getPerson ? this.getPerson(vid) : null;
        if (!p || !p.equipped) return out;
        const bonds = p.ksBond || {};
        const owners = p.keepsakeOwner || {};
        for (const sl of ACC) {
          const e = p.equipped[sl];
          const id = e && e.itemId;
          if (!id) continue;
          if (owners[id] && owners[id] !== vid) continue;
          const view = { itemId: id, name: e.name || id, bond: bonds[id] || 0, _ksHolder: vid };
          if (this.isKeepsake(view)) out.push(view);
        }
      } catch (e) { warn('villager worn: ' + e.message); }
      return out;
    },
    keepsakePassive(lane, holderId) {
      try {
        return this.wornKeepsakes(holderId).some(it => this.keepsakePowerLevel(it) >= 1 && this.keepsakeLane(it) === lane);
      } catch (e) { warn('keepsakePassive: ' + e.message); return false; }
    },

    // ---------- the slot competition ----------
    // keepsakeSlotValue(item, {potential}): what a worn keepsake is worth in
    // an accessory slot, on the scale equipment.js uses for accessory gear.
    // potential adds the growth an L0/L1 keepsake still has ahead of it —
    // the reason to wear something that does nothing yet.
    keepsakeSlotValue(item, opts) {
      const sv = cfg(this).slotValue || FALLBACK.slotValue;
      try {
        if (!item) return 0;
        if (this.isKeepsake(item)) {
          const lv = this.keepsakeLevel(item);
          return (sv.worn || 0) + (sv.perLevel || 0) * lv + ((opts && opts.potential && lv < 2) ? 25 : 0);
        }
        const def = this.itemDef(item) || {};
        return (def.damageAvoidChance > 0) ? (sv.accessoryAvoidance || 80) : (sv.accessory || 30);
      } catch (e) { warn('keepsakeSlotValue: ' + e.message); return 0; }
    },
    // keepsakeKeepValue(def): what a keepsake scores when a villager chooses
    // their personal five (game.js choosePersonalFive), against weapon bonus
    // x10 / armor protection x5 / tool 50. Replaces the old flat +1000.
    keepsakeKeepValue(def) {
      const sv = cfg(this).slotValue || FALLBACK.slotValue;
      return (sv.keep || 110) + ((def && def.kin && def.kin !== 'none') ? (sv.keepKin || 0) : 0);
    },
    // equipAccessory(idx, slot?): wear a keepsake or an accessory (data
    // slot 'acc') in a free acc slot. All four full: refuse and say so —
    // the competition is a decision, never a silent swap.
    equipAccessory(idx, slot) {
      const s = this.state.scholar;
      const inv = s.inventory || [];
      const item = inv[idx];
      if (!item) return null;
      const def = this.itemDef(item);
      const keepsake = this.isKeepsake(item);
      if (!keepsake && !(def && (def.slot === 'acc' || ACC.indexOf(def.slot) !== -1))) {
        this.say("That isn't something you wear as an accessory.");
        return null;
      }
      s.equipped = s.equipped || {};
      let target = (slot && ACC.indexOf(slot) !== -1) ? slot : null;
      if (target && s.equipped[target]) { this.say(`Your ${target} slot is taken — take that off first.`); return null; }
      if (!target) target = ACC.find(sl => !s.equipped[sl]) || null;
      if (!target) {
        this.say('All four accessory slots are full. Keepsakes and accessories share the same four — take one off first.');
        return null;
      }
      // The whole instance moves: bond, enhancements, reveals, owner.
      const worn = Object.assign({}, item, { itemId: def.id || item.itemId || item.id, name: item.name || def.name, units: 1, accessory: true });
      if ((item.units || 1) > 1) item.units -= 1; else inv.splice(idx, 1);
      s.equipped[target] = worn;
      const used = ACC.filter(sl => s.equipped[sl]).length;
      this.say(keepsake
        ? `You wear the ${worn.name} close. (accessory ${used}/4 — worn keepsakes grow; in the pack they only remember)`
        : `You put on the ${worn.name}. (accessory ${used}/4)`);
      // An already-bonded keepsake can name its region the moment it's worn.
      try { if (keepsake) this.keepsakeTrailCheck(worn); } catch (e) { warn('trail: ' + e.message); }
      return target;
    },

    // ---------- growth ----------
    relicOfferThresholds(r) {
      return (this.isKeepsake && this.isKeepsake(r)) ? [levelsOf(this)[3]] : [10, 25, 50];
    },
    // keepsakeGrow(r, gain, why): the one place the bearer's keepsake bond
    // moves. Worn and yours, or nothing happens (dormant). Fires the level
    // beats and the L3 offer. Returns the gain actually applied.
    keepsakeGrow(r, gain, why) {
      try {
        if (!r || !gain) return 0;
        if (!this.isKeepsake(r)) return 0;
        if (r._ksHolder) return this.keepsakeGrowVillager(r._ksHolder, r.itemId, gain, why);
        if (!this.keepsakeIsWorn(r)) return 0;
        if (!this.keepsakeMine(r)) return 0;
        const before = this.keepsakeLevel(r);
        // MOURNER'S BOND (caregiver/keeper, god-path 2026-10-14): grief is
        // attention — keepsake.bond_mult scales the growth.
        const plain = gain;
        try { gain = Math.max(1, Math.round(this.modTarget('keepsake.bond_mult', gain, {}))); } catch (e) { warn('bond_mult: ' + e.message); }
        this.keepsakeTaught('player', plain);
        r.bond = (r.bond || 0) + gain;
        const after = this.keepsakeLevel(r);
        try { if (this.checkKeepsakeReveal) this.checkKeepsakeReveal(r); } catch (e) { warn('reveal: ' + e.message); }
        if (after > before) this.keepsakeLevelBeat(r, before, after);
        else if (after >= 1 && !r.flashbackPlayed) this.keepsakeMemoryOpens(r); // bond that came with the mantle: the memory still opens once
        // The trail sharpens as the bond deepens (L2+ names the region).
        try { this.keepsakeTrailCheck(r); } catch (e) { warn('trail: ' + e.message); }
        this.keepsakeMaybeOffer(r);
        return gain;
      } catch (e) { warn('keepsakeGrow: ' + e.message); return 0; }
    },
    // keepsakeTaught(who, plain): the gift that made a keepsake grow more than
    // it would have alone learns from it, once a day (villager-magic.js).
    keepsakeTaught(who, plain) {
      if (this.giftWorked) this.giftWorked(who, 'keepsake', [['keepsake.bond_mult', plain, x => Math.max(1, Math.round(x))]]);
    },
    // keepsakeStoryBond(vid?): what a story moment (a fight won, a contest)
    // is worth to a worn keepsake: 3, and more in the hands of someone whose
    // Mourner's Bond has grown deep (the card's keepsake.story_bond).
    keepsakeStoryBond(vid) {
      return Math.round(vid ? this.magicTarget(vid, 'keepsake.story_bond', 3) : this.modTarget('keepsake.story_bond', 3, {}));
    },
    // Told once a day, and only to a bearer whose bond has grown deep.
    keepsakeStoryFelt() {
      const s = this.state.scholar, worn = this.wornKeepsakes();
      if (!worn.length || s._storyFeltDay === s.day || this.keepsakeStoryBond() <= 3) return;
      s._storyFeltDay = s.day;
      this.say(this.abilityLevel('mourners_bond') >= 3 ? `The ${worn[0].name} is warm before you touch it.`
        : `It takes you longer than it should to let go of the ${worn[0].name}. It seems to need longer too.`);
    },
    // keepsakeStoryVillager(vid, why): a villager who holds Mourner's Bond
    // takes a won fight to heart, as the bearer does.
    keepsakeStoryVillager(vid, why) {
      if (!this.magicBy(vid, 'keepsake.bond_mult').length) return 0;
      let n = 0;
      for (const view of this._ksVillagerWorn(vid)) n += this.keepsakeGrowVillager(vid, view.itemId, this.keepsakeStoryBond(vid), why);
      return n;
    },
    // keepsakeGrowVillager(vid, itemId, gain, why): the same growth for a
    // villager's worn keepsake. Bond lives on person.ksBond (absent on old
    // saves = 0). Quiet: you do not see inside another person's pocket — a
    // level is a telemetry event, and shows in what they do in a fight.
    keepsakeGrowVillager(vid, itemId, gain, why) {
      try {
        if (!vid || !itemId || !(gain > 0)) return 0;
        const p = this.getPerson ? this.getPerson(vid) : null;
        if (!p || p.dead) return 0;
        const view = this._ksVillagerWorn(vid).find(x => x.itemId === itemId);
        if (!view) return 0;
        const before = this.keepsakeLevel(view);
        const plain = gain;
        gain = Math.max(1, Math.round(this.magicTarget(vid, 'keepsake.bond_mult', gain))); // Mourner's Bond, as for the bearer
        this.keepsakeTaught(vid, plain);
        p.ksBond = p.ksBond || {};
        p.ksBond[itemId] = (p.ksBond[itemId] || 0) + gain;
        view.bond = p.ksBond[itemId];
        const after = this.keepsakeLevel(view);
        if (after > before) {
          try { this.tele('keepsake_level', { who: vid, itemId, level: after, lane: this.keepsakeLane(view), why: why || null }); } catch (e) { warn('tele level: ' + e.message); }
        }
        return gain;
      } catch (e) { warn('keepsakeGrowVillager: ' + e.message); return 0; }
    },
    // keepsakeVillagersDay(): +1 for every worn keepsake of every living
    // villager — the same worn-day clock the bearer's run on.
    keepsakeVillagersDay() {
      let n = 0;
      try {
        const roster = ((this.state.village || {}).roster) || [];
        for (const vid of roster) {
          if (!vid || vid === this.villagerId) continue;
          for (const view of this._ksVillagerWorn(vid)) n += this.keepsakeGrowVillager(vid, view.itemId, 1, 'day') ? 1 : 0;
        }
      } catch (e) { warn('keepsakeVillagersDay: ' + e.message); }
      return n;
    },
    // keepsakeDeed(who, tag): a deed feeds the bond of the doer's worn
    // keepsakes whose lane lists it — at most once per keepsake every
    // deedCooldownDays, so it follows play without becoming a chore.
    // who: 'player' / the bearer's id / a villager id. Returns keepsakes grown.
    keepsakeDeed(who, tag) {
      let grown = 0;
      try {
        const c = cfg(this);
        const day = (this.state.scholar || {}).day || 0;
        const cool = c.deedCooldownDays || 1;
        const gain = c.deedGain || 1;
        const player = !who || who === 'player' || who === this.villagerId;
        const worn = this.wornKeepsakes(player ? null : who);
        if (!worn.length) return 0;
        const person = player ? null : this.getPerson(who);
        if (!player && tag === 'fight_won') this.keepsakeStoryVillager(who, 'victory');
        for (const it of worn) {
          const lane = this.keepsakeLaneDef(it);
          if (!lane || (lane.deeds || []).indexOf(tag) === -1) continue;
          const id = it.itemId || it.id;
          if (player) {
            if (it.ksDeedDay != null && day - it.ksDeedDay < cool) continue;
            if (this.keepsakeGrow(it, gain, 'deed:' + tag)) { it.ksDeedDay = day; it.ksDeeds = (it.ksDeeds || 0) + 1; grown++; }
          } else if (person) {
            person.ksDeedDay = person.ksDeedDay || {};
            if (person.ksDeedDay[id] != null && day - person.ksDeedDay[id] < cool) continue;
            if (this.keepsakeGrowVillager(who, id, gain, 'deed:' + tag)) { person.ksDeedDay[id] = day; grown++; }
          }
        }
        if (grown) { try { this.tele('keepsake_deed', { who: player ? 'player' : who, tag, grown }); } catch (e) { warn('tele deed: ' + e.message); } }
        // hearth L1: something warm after a fight you lived through
        if ((tag === 'fight_survived' || tag === 'fight_won') && this.keepsakePassive('hearth', player ? null : who)) {
          if (player) {
            if ((this.state.scholar.health || 0) > 0) { this.addHealth(3); this.say('💛 After, something warm from the old habit. It helps more than it should. (hearth: +3 health)'); }
          } else {
            const h = (this.state.village.health = this.state.village.health || {});
            if ((h[who] == null ? 100 : h[who]) > 0) h[who] = Math.max(h[who] == null ? 100 : h[who], Math.min(this.villagerMaxHealth(who), (h[who] == null ? 100 : h[who]) + 3));
          }
          try { this.tele('keepsake_passive', { who: player ? 'player' : who, lane: 'hearth' }); } catch (e) { warn('tele hearth: ' + e.message); }
        }
      } catch (e) { warn('keepsakeDeed: ' + e.message); }
      return grown;
    },
    keepsakeMaybeOffer(r) {
      const s = this.state.scholar;
      if (!this.state.systemArrived) return false;
      // STALE SHEET (kinfirst 2026-11-11: 20 keepsakes reached L3, 0 offers):
      // one pending sheet blocks every later offer. A sheet for an item
      // nobody holds any more (buried with a dead bearer, traded away) can
      // never be answered — clear it instead of waiting on it forever.
      if (s.relicChoices) {
        let held = true;
        try { held = this.relicItems().some(x => (x.itemId || x.id) === s.relicChoices.itemId); } catch (e) { warn('stale sheet: ' + e.message); }
        if (held) return false;
        try { this.tele('relic_offer_stale', { itemId: s.relicChoices.itemId }); } catch (e) { warn('tele stale: ' + e.message); }
        s.relicChoices = null;
      }
      for (const t of this.relicOfferThresholds(r)) {
        if ((r.bond || 0) >= t && !(r.bondOffered || []).includes(t)) {
          this.offerRelicEnhancement(r, t);
          return true;
        }
      }
      return false;
    },
    // The memory opens (the flashback + its reveal), once per item.
    keepsakeMemoryOpens(r) {
      try {
        if (!r.flashbackPlayed && this.playFlashback) {
          r.flashbackPlayed = true;
          this.playFlashback(r, this.itemDef(r));
        }
      } catch (e) { warn('flashback: ' + e.message); }
      this.keepsakeThreadCheck(r);
    },
    keepsakeLevelBeat(r, before, after) {
      const nm = r.name || 'it';
      const lane = this.keepsakeLaneDef(r);
      for (let lv = before + 1; lv <= after; lv++) {
        if (lv === 1) {
          this.keepsakeMemoryOpens(r);
          this.say(`💛 The ${nm} is starting to do something. While you wear it, ${lane.passive}.`);
        } else if (lv === 2) {
          const a = lane.action;
          this.say(`💛 The ${nm} has become something you can reach for. In a fight, ${a.name}: ${a.effect}`);
        }
        // L3 is the System's offer (keepsakeMaybeOffer) — it speaks for itself.
      }
      r.ksLevelSeen = Math.max(r.ksLevelSeen || 0, after);
      try { this.tele('keepsake_level', { who: 'player', itemId: r.itemId || r.id, level: after, lane: this.keepsakeLane(r) }); } catch (e) { warn('tele level: ' + e.message); }
    },

    // ---------- the mantle ----------
    // keepsakeLegacy(): the dying bearer's own keepsake bonds, deepest first.
    // Read BEFORE the death pack buries them (ledger.js playerDeath).
    keepsakeLegacy() {
      const out = [];
      try {
        const s = this.state.scholar || {};
        const all = (s.inventory || []).slice();
        for (const sl of ACC) if ((s.equipped || {})[sl]) all.push(s.equipped[sl]);
        for (const it of all) {
          if (!it || !this.isKeepsake(it) || !this.keepsakeMine(it) || !(it.bond > 0)) continue;
          out.push({ itemId: it.itemId || it.id, name: it.name || '', bond: it.bond });
        }
        out.sort((a, b) => b.bond - a.bond);
      } catch (e) { warn('keepsakeLegacy: ' + e.message); }
      return out;
    },
    // keepsakeInherit(legacy, oldName): called once the successor wears
    // their own kit. Their keepsakes first take the bond they grew as a
    // villager (person.ksBond); then each worn one takes inheritShare of one
    // of the dead bearer's bonds, deepest to deepest. The keepsakes
    // themselves stay buried (Steve 2026-10-09: sentimentals die with the
    // owner) — what passes on is the habit of holding on. Returns the bond
    // inherited in total.
    keepsakeInherit(legacy, oldName) {
      let total = 0;
      try {
        const s = this.state.scholar || {};
        const person = this.getPerson ? this.getPerson(this.villagerId) : null;
        const own = (person && person.ksBond) || {};
        const all = (s.inventory || []).filter(i => i && this.isKeepsake(i));
        for (const sl of ACC) if ((s.equipped || {})[sl] && this.isKeepsake(s.equipped[sl])) all.push(s.equipped[sl]);
        for (const it of all) {
          const mine = own[it.itemId || it.id] || 0;
          if (mine > (it.bond || 0)) it.bond = mine;
          it.bond = it.bond || 0;
        }
        if (person) { person.ksBond = {}; person.ksDeedDay = {}; } // the bearer's bond lives on the worn item now
        // a sheet for a buried item can never be answered
        if (s.relicChoices && !this.relicItems().some(x => (x.itemId || x.id) === s.relicChoices.itemId)) s.relicChoices = null;
        const share = cfg(this).inheritShare || 0;
        const worn = this.wornKeepsakes().slice().sort((a, b) => (b.bond || 0) - (a.bond || 0));
        const got = [];
        for (let i = 0; i < worn.length && i < (legacy || []).length; i++) {
          const n = Math.floor((legacy[i].bond || 0) * share);
          if (n <= 0) continue;
          worn[i].bond = (worn[i].bond || 0) + n;
          worn[i].inheritedBond = (worn[i].inheritedBond || 0) + n;
          total += n;
          got.push(worn[i]);
        }
        for (const it of all) it.ksLevelSeen = this.keepsakeLevel(it);
        if (total > 0) {
          const best = got.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
          this.say(`💛 ${oldName || 'They'} held on to things. You watched how. Your own ${best.name || 'keepsake'} sits heavier for it.`);
        }
        try { this.tele('keepsake_inherit', { to: this.villagerId, total, from: (legacy || []).length, worn: worn.length }); } catch (e) { warn('tele inherit: ' + e.message); }
      } catch (e) { warn('keepsakeInherit: ' + e.message); }
      return total;
    },

    // ---------- the thread home ----------
    // keepsakeKinPerson(item): the player's lifeseed person this keepsake
    // belongs to, or null.
    keepsakeKinPerson(item) {
      try {
        const def = this.itemDef(item);
        if (!def.kin || def.kin === 'none') return null;
        if (item.memoryOf) return null; // a dead villager's keepsake: their kin, not yours
        if (item._ksHolder) return null; // a villager's: their kin, not yours
        if (!this.keepsakeMine(item)) return null;
        const vp = this.vpOf ? this.vpOf(this.villagerId) : null;
        const people = (vp && vp.lifeseed && vp.lifeseed.people) || [];
        return people.find(p => p.relation === def.kin) || null;
      } catch (e) { warn('keepsakeKinPerson: ' + e.message); return null; }
    },
    keepsakeKinTaken(item) {
      const p = this.keepsakeKinPerson(item);
      if (!p) return null;
      // Same test as lifeseed.js takenKinOf — one definition of "Taken".
      let taken = [];
      try { taken = this.takenKinOf ? this.takenKinOf(this.villagerId) : []; } catch (e) { warn('takenKinOf: ' + e.message); }
      return taken.some(t => t.name === p.name && t.relation === p.relation) ? p : null;
    },
    // keepsakeTrailCheck(r): The Long Way Home (WORLD-REGIONS.md §6) — a worn
    // keepsake of a scattered kin at L2+ names their region. The sharpenTrail
    // 'keepsake' path existed but had no pre-road caller (nomad-reachability
    // 2026-10-15: only tests and the on-road 'survivor' path called it).
    // Guarded: keepsakes never hard-depends on nomad-scenes.
    keepsakeTrailCheck(r) {
      try {
        if (!r || !this.isKeepsake || !this.isKeepsake(r)) return false;
        if (!this.keepsakeIsWorn || !this.keepsakeIsWorn(r)) return false;
        if (!this.keepsakeLevel || this.keepsakeLevel(r) < 2) return false;
        const p = this.keepsakeKinPerson ? this.keepsakeKinPerson(r) : null;
        if (!p || !p.name) return false;
        const NS = this.nomadScenes;
        if (!NS || typeof NS.sharpenTrail !== 'function') return false;
        const out = NS.sharpenTrail(p.name, 'keepsake');
        return !!(out && out.ok);
      } catch (e) { warn('keepsakeTrailCheck: ' + e.message); return false; }
    },
    // keepsakeThreadCheck(r): record the link (item -> taken person) and
    // turn a place/name reveal into a clue. Idempotent.
    keepsakeThreadCheck(r) {
      try {
        const p = this.keepsakeKinTaken(r);
        if (!p) return false;
        const first = String(p.name || '').split(' ')[0] || 'them';
        r.takenKin = { name: p.name, relation: p.relation };
        // WORLD (docs/WORLD-REGIONS.md §5): the kin has a place in the world
        // registry. The region rides along hidden; keepsakeClues names it
        // only once the village has heard of that region.
        let kinRegion = null;
        try { const wk = this.worldKinEntry ? this.worldKinEntry(this.villagerId, p) : null; kinRegion = wk ? wk.region : null; } catch (e) { warn('worldKinEntry: ' + e.message); }
        if (kinRegion) r.takenKin.region = kinRegion;
        const def = this.itemDef(r);
        const rev = def.reveals || null;
        const st = this.state;
        st.keepsakeThread = st.keepsakeThread || { clues: [] };
        const clues = st.keepsakeThread.clues;
        if (rev && (rev.type === 'place' || rev.type === 'name') && !clues.some(c => c.itemId === def.id)) {
          if (rev.type === 'place') {
            const cx = st.codex = st.codex || {};
            cx.places = cx.places || [];
            let e = cx.places.find(x => x.id === rev.id);
            if (!e) { e = { id: rev.id, note: rev.note || '' }; cx.places.push(e); }
            e.clue = true; e.kin = p.name; e.relation = p.relation; e.itemId = def.id;
            clues.push({ kind: 'place', itemId: def.id, placeId: rev.id, kinName: p.name, relation: p.relation, region: kinRegion,
              text: `${first} was Taken. The ${r.name || def.name} remembers a place: ${rev.note || rev.id}` });
          } else {
            const pg = this.progState ? this.progState() : null;
            if (pg) {
              pg.seeking = pg.seeking || [];
              let e = pg.seeking.find(x => x.id === rev.id);
              if (!e) { e = { id: rev.id, note: rev.note || '' }; pg.seeking.push(e); }
              e.name = p.name; e.relation = p.relation; e.taken = true; e.itemId = def.id;
            }
            clues.push({ kind: 'name', itemId: def.id, kinName: p.name, relation: p.relation, region: kinRegion,
              text: `Seek ${p.name} — your ${p.relation}, Taken at the Scattering. The ${r.name || def.name} still says their name.` });
          }
          this.say(`🧵 THE THREAD HOME — ${clues[clues.length - 1].text}`);
          try { if (this.recordMoment) this.recordMoment(`A keepsake became a clue: ${p.name}.`); } catch (e) { warn('recordMoment: ' + e.message); }
        }
        return true;
      } catch (e) { warn('keepsakeThreadCheck: ' + e.message); return false; }
    },
    // keepsakeTakenKin(): every keepsake you own (worn or pack) whose kin
    // relative was Taken. Read by the clue panel (keepsakeClues) and the
    // Table's verdict (table.js): the people your bonded keepsakes belong to
    // come home by name.
    keepsakeTakenKin() {
      const out = [];
      try {
        const s = this.state.scholar || {};
        const all = (s.inventory || []).filter(i => i && this.isKeepsake(i));
        for (const sl of Object.keys(s.equipped || {})) {
          const it = s.equipped[sl];
          if (it && this.isKeepsake(it)) all.push(it);
        }
        const clues = ((this.state.keepsakeThread || {}).clues) || [];
        for (const it of all) {
          const p = this.keepsakeKinTaken(it);
          if (!p) continue;
          const id = it.itemId || it.id;
          out.push({ itemId: id, itemName: it.name || id, name: p.name, relation: p.relation, bond: it.bond || 0,
            level: this.keepsakeLevel(it), clue: clues.some(c => c.itemId === id) });
        }
      } catch (e) { warn('keepsakeTakenKin: ' + e.message); }
      return out;
    },
    // keepsakeClues(): the thread-home clues. A clue's kin region (world
    // registry) is named (regionName) only once that region is known. A
    // keepsake whose memory has opened (L1+) and whose person was Taken, but
    // whose reveal is not a place or a name, still says who it belongs to
    // (kind 'kin') — derived on read, never saved.
    keepsakeClues() {
      const clues = (((this.state || {}).keepsakeThread || {}).clues || []).slice();
      const regs = (((this.state || {}).world || {}).regions) || {};
      const out = clues.map(c => {
        if (!c || !c.region || !(regs[c.region] && regs[c.region].known)) return c;
        const name = this.worldRegionName ? this.worldRegionName(c.region) : c.region;
        return Object.assign({}, c, { regionName: name, text: c.text + ` Last trace: ${name}.` });
      });
      try {
        for (const k of this.keepsakeTakenKin()) {
          if (k.level < 1 || out.some(c => c && c.itemId === k.itemId)) continue;
          out.push({ kind: 'kin', itemId: k.itemId, kinName: k.name, relation: k.relation,
            text: `${k.name} — your ${k.relation}, Taken at the Scattering. The ${k.itemName} is theirs. You are carrying it back to them.` });
        }
      } catch (e) { warn('keepsakeClues kin: ' + e.message); }
      return out;
    },

    // ---------- hooks ----------
    // quiet luck: L2 Lucky Break turns the next miss into a hit; L1 gives a
    // 1-in-5 chance on any miss. Called at each player-miss site.
    keepsakeLuckyBreak(where) {
      try {
        const f = this.tbfight;
        if (f && f.ksLucky) {
          f.ksLucky = false;
          this.say(`🍀 Lucky Break — it should have missed. It didn't. (keepsake${where ? ', ' + where : ''})`);
          return true;
        }
        if (this.keepsakePassive('quiet_luck') && Math.random() < 0.2) {
          this.say('🍀 Quiet luck — the miss lands anyway. Small things break your way. (keepsake)');
          return true;
        }
      } catch (e) { warn('keepsakeLuckyBreak: ' + e.message); }
      return false;
    },
    // keepsakeHoldsGround(fighter): forced movement asks here first. L2 Hold
    // refuses every shove this fight; L1 wayfinding refuses the first one.
    // Works for the bearer and for villager fighters.
    keepsakeHoldsGround(fighter) {
      try {
        const f = this.tbfight;
        if (!f) return false;
        const a = fighter || (this.tbFighter ? this.tbFighter('p') : null);
        if (a && a.kind && a.kind !== 'player' && a.kind !== 'villager') return false;
        const player = isPlayerFighter(a);
        if (player ? f.ksHold : (a && a.ksHold)) {
          this.say(player ? '⚓ Hold — your feet stay planted. Nothing moves you. (keepsake)' : `⚓ Hold — ${a.name} does not move. (keepsake)`);
          return true;
        }
        const holder = player ? null : a.villagerId;
        if ((player || holder) && a && !a.ksFooted && this.keepsakePassive('wayfinding', holder)) {
          a.ksFooted = true;
          this.say(player ? '🧭 It should have moved you. You had already read the ground. (keepsake: wayfinding)' : `🧭 ${a.name} keeps their feet where anyone else would have been moved. (keepsake)`);
          try { this.tele('keepsake_passive', { who: player ? 'player' : holder, lane: 'wayfinding' }); } catch (e) { warn('tele footed: ' + e.message); }
          return true;
        }
        return false;
      } catch (e) { warn('keepsakeHoldsGround: ' + e.message); return false; }
    },
    keepsakeAnchorPursuit() {
      try {
        const f = this.tbfight;
        if (f && f.ksHold) return 99; // L2 Hold: the flee can't be cut off
        return this.keepsakePassive('anchor') ? 1 : 0;
      } catch (e) { warn('keepsakeAnchorPursuit: ' + e.message); return 0; }
    },
    // keepsakeIncoming(holderId, damage, opts): every real incoming human HP
    // hit already passes Game.wornDamage (AGENTS.md "Incoming damage
    // maintenance"); the wrap below sends what is left of it here, so the
    // tactical and the field engine and the bearer and villagers share one
    // route. opts: wornDamage's ({scene, body, rng, log}). Order: Stand In
    // (someone else takes it) -> Lucky Break guard -> quiet luck L1 ->
    // first-blow effects (craft / promise L1, the field reach of an L2).
    keepsakeIncoming(holderId, damage, opts) {
      try {
        if (!(damage > 0)) return damage;
        const scene = opts && opts.scene;
        const tactical = scene === 'tactical';
        const field = scene === 'field' || scene === 'field-signature';
        if (!tactical && !field) return damage;
        const player = !holderId || holderId === 'player' || holderId === this.villagerId;
        const f = this.tbfight;
        // tactical: only a real blow on a body counts (tbDamage passes the
        // fighter); a bleed tick or a paid cost routed through addHealth
        // must not spend a guard or count as the first blow.
        const body = (opts && opts.body) || null;
        if (tactical && !body) return damage;
        const line = (m) => { if (opts && opts.log) opts.log.push(m); else this.say(m); };
        // STAND IN: the blow meant for an ally lands on the one who said so.
        if (tactical && f && !f.over && f.ksStandIn && body && body.key !== f.ksStandIn && FRIEND.indexOf(body.kind) !== -1) {
          const st = this.tbFighter(f.ksStandIn);
          f.ksStandIn = null;
          if (st && up(st)) {
            this.say(`🕯️ ${isPlayerFighter(st) ? 'You are' : st.name + ' is'} already there. The blow meant for ${isPlayerFighter(body) ? 'you' : body.name} lands on ${isPlayerFighter(st) ? 'you' : 'them'} instead. (Stand In)`);
            try { this.tele('keepsake_power', { who: st.villagerId || 'player', id: 'stand_in', fired: true }); } catch (e) { warn('tele stand_in: ' + e.message); }
            this.tbDamage(st.key, damage, 'standing in', null, { noIntercept: true });
            return 0;
          }
        }
        const worn = this.wornKeepsakes(player ? null : holderId);
        if (!worn.length) return damage;
        const tell = (lane) => { try { this.tele('keepsake_passive', { who: player ? 'player' : holderId, lane }); } catch (e) { warn('tele passive: ' + e.message); } };
        // LUCKY BREAK guard: the next blow goes wide.
        if (tactical && body && body.ksGuard) {
          body.ksGuard = false;
          line(player ? '🍀 Lucky Break — it should have hit you. It went wide. (keepsake)' : `🍀 Lucky Break — it should have hit ${body.name}. It went wide. (keepsake)`);
          try { this.tele('keepsake_power', { who: player ? 'player' : holderId, id: 'lucky_break', fired: true }); } catch (e) { warn('tele guard: ' + e.message); }
          return 0;
        }
        const lanes = {};
        let l2 = false;
        for (const it of worn) {
          const pl = this.keepsakePowerLevel(it);
          if (pl >= 1) lanes[this.keepsakeLane(it)] = true;
          if (pl >= 2) l2 = true;
        }
        // quiet luck L1: 1 blow in 10 goes wide.
        if (lanes.quiet_luck && ((opts && opts.rng) || Math.random)() < 0.1) {
          line(player ? '🍀 Quiet luck — it goes wide of you by a hand. (keepsake)' : `🍀 It goes wide of ${(body && body.name) || 'them'} by a hand. (keepsake)`);
          tell('quiet_luck');
          return 0;
        }
        // first blow of this fight on this holder
        let first = false;
        if (tactical && body) { first = !body.ksHit; body.ksHit = true; }
        else if (field && fieldSeen && opts && opts.log) {
          const seen = fieldSeen.get(opts.log) || {};
          const key = player ? 'p' : holderId;
          first = !seen[key]; seen[key] = true; fieldSeen.set(opts.log, seen);
        }
        if (first) {
          const pre = damage;
          const company = tactical ? friends(this, body).length > 0 : true;
          if (lanes.craft) { damage = Math.max(1, damage - 2); tell('craft'); }
          if (lanes.promise && company) { damage = Math.max(1, damage - 2); tell('promise'); }
          if (field && l2) {
            const m = ((cfg(this).fieldReach || {}).firstBlowMult) || 0.5;
            damage = Math.max(1, Math.round(damage * m));
            try { this.tele('keepsake_power', { who: player ? 'player' : holderId, id: 'field_reach', fired: true }); } catch (e) { warn('tele reach: ' + e.message); }
          }
          if (damage < pre) line(player ? `💛 A hand on the thing you carry before it lands. It lands lighter. (keepsake: −${pre - damage})` : `💛 A hand goes to something worn close before it lands. It lands lighter. (keepsake: −${pre - damage})`);
        }
        return damage;
      } catch (e) { warn('keepsakeIncoming: ' + e.message); return damage; }
    },
    // keepsakeRefusesFear(fighter): vigil L1 (above half health), promise L1
    // (an ally still stands), voice L1 (an ally within two steps wears it).
    keepsakeRefusesFear(fighter) {
      try {
        const f = this.tbfight;
        if (!f || f.over || !fighter || FRIEND.indexOf(fighter.kind || 'player') === -1) return null;
        const hid = isPlayerFighter(fighter) ? null : fighter.villagerId;
        if (isPlayerFighter(fighter) || hid) {
          if (frac(fighter) >= 0.5 && this.keepsakePassive('vigil', hid)) return 'vigil';
          if (friends(this, fighter).length && this.keepsakePassive('promise', hid)) return 'promise';
        }
        for (const x of friends(this, fighter)) {
          if (dist(fighter, x) > 2) continue;
          const xid = isPlayerFighter(x) ? null : x.villagerId;
          if ((isPlayerFighter(x) || xid) && this.keepsakePassive('voice', xid)) return 'voice';
        }
      } catch (e) { warn('keepsakeRefusesFear: ' + e.message); }
      return null;
    },

    // ---------- L2 actions (bridged into abilityActions.js) ----------
    _ksAction(actionId) {
      const lane = laneOfAction(this, actionId);
      if (!lane || !ACT[actionId]) return null;
      return { lane, data: cfg(this).lanes[lane].action, evo: cfg(this).lanes[lane].evolution || null };
    },
    keepsakeActionDef(actionId) {
      const a = this._ksAction(actionId);
      if (!a) return null;
      const it = this.keepsakeActionReady(actionId);
      const free = !!(it && a.evo && this.keepsakeEvolved(it));
      const action = {
        id: a.data.id, lane: a.lane, context: 'combat', name: a.data.name,
        cost: { turn: true, kcal: free ? (a.evo.kcal || 0) : (a.data.kcal || 0) },
        effect: a.data.effect,
      };
      return { ability: { id: 'keepsake', name: 'Keepsake' }, action };
    },
    // keepsakeActionReady(actionId, holderId?): the worn keepsake that grants
    // it (an evolved one first), or null.
    keepsakeActionReady(actionId, holderId) {
      const a = this._ksAction(actionId);
      if (!a) return null;
      const fits = this.wornKeepsakes(holderId).filter(it => this.keepsakePowerLevel(it) >= 2 && this.keepsakeLane(it) === a.lane);
      return fits.find(it => this.keepsakeEvolved(it)) || fits[0] || null;
    },
    // uses left this fight for an action, for a fighter
    _ksUses(actor, actionId) {
      const f = this.tbfight;
      const book = isPlayerFighter(actor) ? ((f && f.ksUsed) || {}) : (actor.ksUsed || {});
      const used = book[actionId] === true ? 1 : (book[actionId] || 0);
      const a = this._ksAction(actionId);
      const it = this.keepsakeActionReady(actionId, isPlayerFighter(actor) ? null : actor.villagerId);
      const max = (it && a && a.evo && this.keepsakeEvolved(it)) ? (a.evo.uses || 1) : 1;
      return { used, max, item: it };
    },
    keepsakesSpent() { return Object.fromEntries(Object.keys(ACT).map(id => [id, 9])); }, // every action, more often than any fight allows
    _ksMark(actor, actionId) {
      const f = this.tbfight;
      if (isPlayerFighter(actor)) { f.ksUsed = f.ksUsed || {}; f.ksUsed[actionId] = (f.ksUsed[actionId] === true ? 1 : (f.ksUsed[actionId] || 0)) + 1; }
      else { actor.ksUsed = actor.ksUsed || {}; actor.ksUsed[actionId] = (actor.ksUsed[actionId] || 0) + 1; }
      try { this.tele('keepsake_action', { who: isPlayerFighter(actor) ? 'player' : actor.villagerId, id: actionId }); } catch (e) { warn('tele action: ' + e.message); }
    },
    // keepsakeActionWanted(actionId, fighter?): is this the moment? The same
    // plain-sense test villagers use on their turn; bots read it too.
    keepsakeActionWanted(actionId, fighter) {
      try {
        const a = fighter || (this.tbFighter ? this.tbFighter('p') : null);
        if (!a || !ACT[actionId] || !this.tbfight || this.tbfight.over) return false;
        if (ACT[actionId].can(this, a)) return false;
        return !!ACT[actionId].want(this, a);
      } catch (e) { warn('keepsakeActionWanted: ' + e.message); return false; }
    },
    keepsakeActivatables() {
      const out = [];
      try {
        const inCombat = this.inCombat && this.inCombat();
        if (!inCombat) return out;
        const seen = {};
        for (const it of this.wornKeepsakes()) {
          if (this.keepsakePowerLevel(it) < 2) continue;
          const id = this.keepsakeLaneDef(it).action.id;
          if (seen[id] || !ACT[id]) continue;
          seen[id] = 1;
          const d = this.keepsakeActionDef(id);
          if (!d) continue;
          const a = d.action;
          const avail = this._actionAvailable ? this._actionAvailable('keepsake', a) : { ok: true };
          const src = this.keepsakeActionReady(id) || it;
          out.push({
            abilityId: 'keepsake', actionId: a.id, id: 'keepsake.' + a.id, target: 'none',
            name: `${a.name} (${src.name || 'keepsake'})`, desc: a.effect, context: 'combat',
            cost: a.cost, available: avail.ok, why: avail.why || null, combat: true, keepsake: true,
          });
        }
      } catch (e) { warn('keepsakeActivatables: ' + e.message); }
      return out;
    },
    // keepsakeVillagerAct(v): a villager fighter reaches for a worn L2
    // keepsake when the moment calls for it. Same actions, same once-per-
    // fight limit, said aloud. Returns true when the turn was spent.
    keepsakeVillagerAct(v) {
      try {
        const f = this.tbfight;
        if (!f || f.over || !v || !v.villagerId || !up(v)) return false;
        for (const it of this.wornKeepsakes(v.villagerId)) {
          if (this.keepsakePowerLevel(it) < 2) continue;
          const id = this.keepsakeLaneDef(it).action.id;
          if (!ACT[id]) continue;
          const u = this._ksUses(v, id);
          if (u.used >= u.max) continue;
          if (ACT[id].can(this, v) || !ACT[id].want(this, v)) continue;
          const text = ACT[id].run(this, v, it.name || 'keepsake');
          if (!text) continue;
          this._ksMark(v, id);
          this.say(text);
          return true;
        }
      } catch (e) { warn('keepsakeVillagerAct: ' + e.message); }
      return false;
    },

    // ---------- old saves ----------
    // migrateKeepsakes(): idempotent. Old saves grew keepsakes in the pack
    // and offered enhancements at 10/25/50. Keep every chosen enhancement
    // and every recorded offer; mark already-played flashbacks and seen
    // levels so nothing re-fires; wear up to four keepsakes (highest bond
    // first) in free accessory slots so the growth and the enhancements
    // they already earned do not go dormant on load.
    migrateKeepsakes() {
      try {
        const s = this.state && this.state.scholar;
        if (!s) return false;
        const all = (s.inventory || []).filter(i => i && this.isKeepsake(i));
        for (const sl of ACC) if (s.equipped && s.equipped[sl] && this.isKeepsake(s.equipped[sl])) all.push(s.equipped[sl]);
        for (const it of all) {
          it.enhancements = it.enhancements || [];
          it.bondOffered = it.bondOffered || [];
          if (it.bondOffered.length && !it.flashbackPlayed) it.flashbackPlayed = true;
          if (it.ksLevelSeen == null) it.ksLevelSeen = this.keepsakeLevel(it);
        }
        if (s.ksGrowthV >= 1) return false;
        s.ksGrowthV = 1;
        s.equipped = s.equipped || {};
        const pack = (s.inventory || []).map((it, idx) => ({ it, idx }))
          .filter(x => x.it && this.isKeepsake(x.it) && this.keepsakeMine(x.it))
          .sort((a, b) => (b.it.bond || 0) - (a.it.bond || 0));
        const free = ACC.filter(sl => !s.equipped[sl]);
        const picked = pack.slice(0, free.length);
        // splice from the back so indices stay valid
        picked.sort((a, b) => b.idx - a.idx);
        const _say = this.say;
        this.say = function () {}; // migration is bookkeeping, not a scene
        try {
          for (const x of picked) this.equipAccessory(x.idx);
        } finally { this.say = _say; }
        return true;
      } catch (e) { warn('migrateKeepsakes: ' + e.message); return false; }
    },
  };

  Object.assign(Game, methods);

  // ---------- engine bridges ----------
  const IMPLS = globalThis.AbilityActionImpls;
  const PRE = globalThis.AbilityActionPrechecks;
  if (IMPLS && PRE) {
    Object.keys(ACT).forEach(function (id) {
      PRE['keepsake.' + id] = function (game) {
        const f = game.tbfight;
        if (!f || f.over) return { ok: false, why: 'No fight.' };
        const pf = game.tbFighter ? game.tbFighter('p') : null;
        if (!pf) return { ok: false, why: 'No fight.' };
        const u = game._ksUses(pf, id);
        if (!u.item) return { ok: false, why: 'No worn keepsake strong enough.' };
        if (u.used >= u.max) return { ok: false, why: 'Already used this fight.' };
        const why = ACT[id].can(game, pf);
        if (why) return { ok: false, why };
        return { ok: true };
      };
      IMPLS['keepsake.' + id] = function (game) {
        const pf = game.tbFighter ? game.tbFighter('p') : null;
        if (!pf) return false;
        const it = game.keepsakeActionReady(id);
        const text = ACT[id].run(game, pf, (it && it.name) || 'keepsake');
        if (!text) return false;
        game._ksMark(pf, id);
        game.say(text);
        return true;
      };
    });
  } else {
    warn('AbilityActionImpls missing — keepsake actions unwired (load keepsakes.js after abilityActions.js)');
  }

  // activatableAbilities: keepsake actions sit with the other combat actions.
  const _acts = Game.activatableAbilities;
  Game.activatableAbilities = function () {
    const out = _acts ? (_acts.apply(this, arguments) || []) : [];
    try { return out.concat(this.keepsakeActivatables()); }
    catch (e) { warn('activatableAbilities: ' + e.message); return out; }
  };

  // villagers reach for their keepsakes before their other abilities.
  const _tva = Game.tbVillagerAbility;
  if (typeof _tva === 'function') {
    Game.tbVillagerAbility = function (v) {
      if (this.keepsakeVillagerAct(v)) return true;
      return _tva.apply(this, arguments);
    };
  }

  // wornDamage: the one route every incoming human hit takes, in both fight
  // engines. What the Phase Shawl leaves, worn keepsakes may still soften.
  const _wornDamage = Game.wornDamage;
  if (typeof _wornDamage === 'function') {
    Game.wornDamage = function (vid, damage, opts) {
      const left = _wornDamage.apply(this, arguments);
      if (!(left > 0)) return left;
      return this.keepsakeIncoming(vid === 'player' ? this.villagerId : vid, left, opts || {});
    };
  }

  // applyStatus: fear asks the keepsakes first (vigil / promise / voice L1).
  const _applyStatus = Game.applyStatus;
  if (typeof _applyStatus === 'function') {
    Game.applyStatus = function (target, effectId, opts) {
      if (effectId === 'fear' && this.tbfight && !this.tbfight.over) {
        const fighter = (target === 'scholar') ? (this.tbFighter ? this.tbFighter('p') : null) : target;
        const lane = fighter && typeof fighter === 'object' ? this.keepsakeRefusesFear(fighter) : null;
        if (lane) {
          const f = this.tbfight;
          f.ksFearTold = f.ksFearTold || {};
          if (!f.ksFearTold[fighter.key] && !(opts && opts.silent)) {
            f.ksFearTold[fighter.key] = true;
            this.say(isPlayerFighter(fighter)
              ? '💛 The fear comes for you and finds your hand already closed around something. It does not take. (keepsake)'
              : `💛 The fear comes for ${fighter.name} and does not take. (keepsake)`);
          }
          try { this.tele('keepsake_passive', { who: isPlayerFighter(fighter) ? 'player' : fighter.villagerId, lane }); } catch (e) { warn('tele fear: ' + e.message); }
          return false;
        }
      }
      return _applyStatus.apply(this, arguments);
    };
  }

  // creditDeed: every deed, the bearer's or a villager's, in either fight
  // engine or none, also feeds the doer's worn keepsakes on that lane.
  const _creditDeed = Game.creditDeed;
  if (typeof _creditDeed === 'function') {
    Game.creditDeed = function (who, deedId) {
      const r = _creditDeed.apply(this, arguments);
      try { if (who && deedId && !this.over) this.keepsakeDeed(who, deedId); } catch (e) { warn('creditDeed: ' + e.message); }
      return r;
    };
  }
  // checkPromises: the promise ledger already hears every act of feeding
  // ('food'), care ('heal') and company ('social'), and settles promises.
  const _checkPromises = Game.checkPromises;
  if (typeof _checkPromises === 'function') {
    const TAG = { food: 'feed', heal: 'comfort', social: 'company' };
    const kept = (game) => Object.values(((game.state || {}).village || {}).promises || {}).filter(p => p && p.kept).length;
    Game.checkPromises = function (kind) {
      let before = 0;
      try { before = kept(this); } catch (e) { warn('promises before: ' + e.message); }
      const r = _checkPromises.apply(this, arguments);
      try {
        if (kind && TAG[kind]) this.keepsakeDeed('player', TAG[kind]);
        if (kept(this) > before) this.keepsakeDeed('player', 'promise_kept');
      } catch (e) { warn('checkPromises: ' + e.message); }
      return r;
    };
  }

  // accrueRelicBond: villagers' worn keepsakes grow on the same daily clock.
  const _accrue = Game.accrueRelicBond;
  if (typeof _accrue === 'function') {
    Game.accrueRelicBond = function () {
      const r = _accrue.apply(this, arguments);
      this.keepsakeVillagersDay();
      return r;
    };
  }

  // offerRelicEnhancement: a keepsake's L3 sheet always carries its lane's
  // evolution (data: lanes[lane].evolution.id -> relicEnhancements.json).
  const _offerRelic = Game.offerRelicEnhancement;
  if (typeof _offerRelic === 'function') {
    Game.offerRelicEnhancement = function (item, threshold) {
      const r = _offerRelic.apply(this, arguments);
      try {
        if (!item || !this.isKeepsake(item)) return r;
        const s = this.state.scholar;
        const id = item.itemId || item.id;
        const evo = (this.keepsakeLaneDef(item) || {}).evolution;
        const e = evo && (this.data.relicEnhancements || []).find(x => x.id === evo.id);
        if (!e || (item.enhancements || []).indexOf(e.id) !== -1) return r;
        const opt = { id: e.id, name: e.name, description: e.description, systemCommentary: e.systemCommentary };
        if (s.relicChoices && s.relicChoices.itemId === id) {
          const opts = s.relicChoices.options;
          if (opts.some(o => o.id === e.id)) return r;
          let last = -1;
          for (let i = 0; i < opts.length; i++) if (!opts[i].secret) last = i;
          if (opts.length >= 3 && last >= 0) opts[last] = opt; else opts.unshift(opt);
        } else if (!s.relicChoices) {
          s.relicChoices = { itemId: id, itemName: item.name, threshold, options: [opt] };
          this.say(`🌟 "We have detected elevated attachment to Unit ${String(item.name || 'ITEM').toUpperCase()}. Optimization available." (Choose an enhancement for your ${item.name}.)`);
        }
      } catch (e2) { warn('lane evolution offer: ' + e2.message); }
      return r;
    };
  }

  // equip: an accessory slot routes to equipAccessory.
  const _equip = Game.equip;
  Game.equip = function (itemIdx, slot) {
    if (ACC.indexOf(slot) !== -1) return this.equipAccessory(itemIdx, slot);
    return _equip.call(this, itemIdx, slot);
  };
  // unequip: an accessory comes off whole — bond, enhancements, reveals.
  const _unequip = Game.unequip;
  Game.unequip = function (slot) {
    const s = this.state.scholar;
    const eq = (s.equipped || {})[slot];
    if (eq && eq.accessory) {
      const back = Object.assign({}, eq);
      delete back.accessory;
      s.inventory.push(back);
      delete s.equipped[slot];
      this.say(this.isKeepsake(back)
        ? `You take off the ${back.name} and pack it away. It keeps its memory, but it won't grow in the pack.`
        : `Unequipped ${back.name}.`);
      return null;
    }
    return _unequip.call(this, slot);
  };

  // resolve L1: a floor under trauma — each blow lands a quarter lighter
  // (at least 1 point off anything of 2+).
  const _addTrauma = Game.addTrauma;
  Game.addTrauma = function (n) {
    let amt = (n == null) ? 5 : n;
    try {
      if (amt >= 2 && this.keepsakePassive('resolve')) {
        const cut = Math.max(1, Math.round(amt * 0.25));
        amt -= cut;
        if (!this._ksResolveToldDay || this._ksResolveToldDay !== (this.state.scholar || {}).day) {
          this._ksResolveToldDay = (this.state.scholar || {}).day;
          const it = this.wornKeepsakes().find(x => this.keepsakeLane(x) === 'resolve' && this.keepsakeLevel(x) >= 1);
          this.say(`💛 The ${it ? it.name : 'keepsake'} against your chest. It still hurts — a little less. (resolve: −${cut} trauma)`);
        }
      }
    } catch (e) { warn('addTrauma: ' + e.message); }
    return _addTrauma.call(this, amt);
  };

  // New runs: your keepsakes start worn (free accessory slots, highest bond
  // first) — the opening gamble is already around your neck.
  const _newGame = Game.newGame;
  Game.newGame = function () {
    const r = _newGame.apply(this, arguments);
    try { this.migrateKeepsakes(); } catch (e) { warn('newGame migrate: ' + e.message); }
    return r;
  };
  const _load = Game.load;
  Game.load = function () {
    const r = _load.apply(this, arguments);
    try { if (r !== false) this.migrateKeepsakes(); } catch (e) { warn('load migrate: ' + e.message); }
    return r;
  };
})();
