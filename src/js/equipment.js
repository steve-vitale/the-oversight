// @ontology
// system: equipment
// description: Explicit gear slot system. Weapons: melee (1), ranged (1). Body: head, torso, legs, hands, shoes (1 each). Accessories: 4 non-exclusive slots for anything that doesn't fit a body part. Full-body sets (riot gear) equip to torso and block head/legs/shoes (greyed out in UI); hands and accessories stay usable. Keepsakes (sentimental gear) wear in the four accessory slots and compete with accessory gear for them; bond grows only while worn (player only; in the pack a keepsake is dormant — keepsakes.js). AI equips intelligently with personality flavor. Equipped gear renders on sprites and affects combat. Threat is readable at grid distance from the gear itself.
// provides:
//   - autoEquip(v, itemDefs) -> equip best gear (set-vs-pieces decision + personality)
//   - slotForItem(def) -> main slot for an item, or null
//   - isFullSet(itemId, def) -> boolean
//   - blockedSlots(equipped) -> slots blocked by full-body gear (for UI grey-out)
//   - slotLabel(slot) -> display name
//   - equipScore(itemId, slot, personality, itemDefs) -> numeric score
//   - armorOf(v, itemDefs) -> total protection (pieces + coordination, or set)
//   - coordinationBonus(v) -> +2 per fitted piece beyond the first
//   - compareSetVsPieces(v, itemDefs) -> { setTotal, piecesTotal, winner } for UI
//   - weaponBonusOf(v, itemDefs, slot) -> weapon bonus of that slot; with no slot, of what they strike with up close: melee, else a spear in the ranged slot, never a bow
//   - meleeWeaponOf(v, itemDefs) / rangedWeaponOf(v, itemDefs) -> equipped weapon entries
//   - threatLevel(v, itemDefs) -> 0-3: unarmed, carrying, armored, dangerous
//   - threatLabel(level) -> readable label
//   - gearDescription(v) -> prose for examine/person card
//   - migrateEquipment(person) -> old-save migration (armor->torso, weapon->melee, feet->shoes, misc->acc)
//   - weaponKind(def) -> spear|blade|axe|bow|blunt|other render hint
//   - isRangedWeapon(def) -> boolean (range > 1 or bow/sling)
//   - armorTier(protection) -> light|medium|heavy render hint
//   - headKind(def) -> pot|cap|helmet|other render hint
//   - isAccessory(def) -> boolean (fits no main slot)
//   - wornAvoidance(person, itemDefs) -> strongest actual worn accessory damage-avoidance effect (duplicates do not stack)
//   - sealDamageSettlement(state, result, entries), consumeDamageSettlement(state, result, personId, amount) -> same-state, same-person, once-only resolved damage
//   - damageSettlementHealth(state, result, personId, amount) -> sealed field health outcome, or null
// rules:
//   - namespace_bridge: published to window.S AND global.Scattering (code: bridge below, 2026-10-09 — game.js consumes Scattering; window.S-only publish silently disabled autoEquip everywhere).
//   - explicit_slots: melee, ranged, head, torso, legs, hands, shoes (1 each) + acc1-4 (non-exclusive). Every equipable item has exactly one assigned slot (code: slotForItem, Steve 2026-10-07)
//   - weapon_split: range > 1 or bow/sling -> ranged slot; everything else -> melee (code: isRangedWeapon, slotForItem, Steve 2026-10-07). MELEE-FIRST FALLBACK (sim-meleefirst-b, 2026-11-10): a spear (melee type, range > 1) takes the MELEE slot when its carrier also holds a real ranged weapon (weapon.type 'ranged'), so the bow's opening volley fires; otherwise it keeps the ranged slot and the old fold-in (code: isFallbackSpear, carriesRealRanged, autoEquip + equipScore opts.meleeFirstSpears). isRangedWeapon/slotForItem stay context-free.
//   - isFallbackSpear(def) -> boolean (melee-type weapon with range > 1: the spear shape) (code: isFallbackSpear, sim-meleefirst-b 2026-11-10)
//   - isRealRangedWeapon(def) -> boolean (weapon.type 'ranged': bow/crossbow/sling...) (code: isRealRangedWeapon, sim-meleefirst-b 2026-11-10)
//   - carriesRealRanged(ids, itemDefs) -> boolean (inventory holds a real ranged weapon) (code: carriesRealRanged, sim-meleefirst-b 2026-11-10)
//   - full_body_blocks: full-body sets (def.fullBody or FULL_SETS) equip to torso and block head/legs/shoes only — hands and accessories stay usable. Blocked slots grey out in UI (code: blockedSlots, Steve 2026-10-07)
//   - keepsakes_in_accessory_slots: keepsakes (class sentimental, no weapon/armor stats) fit no main slot — they wear in acc1-acc4 and compete with accessory gear for the same four (code: slotForItem, keepsakes.js equipAccessory; Steve 2026-10-14 STEVE-ANSWERS "Sentimental items need to compete with accessory gear for the extra slots available"). Bond grows ONLY while worn; in the pack a keepsake is dormant — memory intact, no growth (code: keepsakes.js keepsakeGrow, game.js accrueRelicBond)
//   - one_per_slot: each main slot holds exactly one item (code: autoEquip, Steve 2026-10-06)
//   - set_vs_pieces_arc: riot set (30) beats early junk (~17) but loses to optimized pieces (~57); coordination bonus (+2/piece) rewards fitted gear (code: coordinationBonus, compareSetVsPieces, Steve 2026-10-06)
//   - equip_from_inventory: equipment comes from the person's own items, never conjured (code: autoEquip, Steve 2026-10-06)
//   - personality_flavor: showoffs pick flashy, pragmatists pick practical, cautious picks defensive (code: equipScore, Steve 2026-10-06)
//   - threat_is_diegetic: threat reads from visible gear, not UI chrome (code: threatLevel, Steve 2026-10-06)
//   - head_is_fun: head slot takes anything — a camp pot is a valid helmet (code: equipScore, Steve 2026-10-06)
// consumes:
//   - Game.data.items (weapon/armor definitions)
//   - state.scholar.equipped (player equipment)

(function () {
  'use strict';
  const S = window.S = window.S || {};

  // GEAR SLOTS (Steve 2026-10-07): explicit slot system.
  // Weapons: melee (1), ranged (1). Body: head, torso, legs, hands, shoes (1 each).
  // Accessories: 4 non-exclusive slots for anything that doesn't fit a body part.
  const MELEE_SLOT = 'melee';
  const RANGED_SLOT = 'ranged';
  const BODY_SLOTS = ['head', 'torso', 'legs', 'hands', 'shoes'];
  const ACC_SLOTS = ['acc1', 'acc2', 'acc3', 'acc4'];
  const MAIN_SLOTS = ['melee', 'ranged', 'head', 'torso', 'legs', 'hands', 'shoes'];
  const ALL_SLOTS = MAIN_SLOTS.concat(ACC_SLOTS);
  // Slots a full-body set blocks when equipped on torso.
  // Hands stay free (gloves over riot gear is fine); accessories always work.
  const FULL_BODY_BLOCKED = ['head', 'legs', 'shoes'];
  // Legacy slot names -> current (save migration).
  const SLOT_ALIASES = { weapon: 'melee', feet: 'shoes', misc1: 'acc1', misc2: 'acc2', misc3: 'acc3', armor: 'torso' };

  const SLOT_LABELS = {
    melee: 'Melee weapon', ranged: 'Ranged weapon',
    head: 'Headgear', torso: 'Torso', legs: 'Legs', hands: 'Hands', shoes: 'Shoes',
    acc1: 'Accessory', acc2: 'Accessory', acc3: 'Accessory', acc4: 'Accessory',
  };
  function slotLabel(slot) { return SLOT_LABELS[slot] || slot; }

  // Slot mapping by item ID. Kept HERE (not in items.json) to avoid
  // conflicts with the hot data tree. New items default via name heuristics.
  // def.slot on the item definition wins over this map.
  const SLOT_BY_ID = {
    knit_cap: 'head',
    camo_jacket: 'torso', bark_armor: 'torso', leather_jacket: 'torso',
    military_vest: 'torso', padded_cloth: 'torso', hide_armor: 'torso',
    swat_vest: 'torso', rain_poncho: 'torso', flannel_shirt: 'torso',
    denim_jacket: 'torso', rain_shell: 'torso',
    canvas_pants: 'legs',
    work_gloves: 'hands',
    good_boots: 'shoes', wool_socks: 'shoes', running_shoes: 'shoes',
    alien_boots: 'shoes',
    alien_helm: 'head',
    alien_carapace: 'torso',
    alien_greaves: 'legs',
    alien_gauntlets: 'hands',
    // KEEPSAKES (Steve 2026-10-14): no body-slot mapping — every keepsake
    // (reading glasses, hoodie, socks included) wears in acc1-acc4 and
    // competes with accessory gear. (The 2026-10-07 garment mapping retired.)
  };

  // Full-set items: equip to torso, block head/legs/shoes.
  // Data flag def.fullBody === true also works (preferred for new items).
  const FULL_SETS = {
    riot_gear: { slots: ['head', 'torso', 'legs', 'shoes'], label: 'riot gear' },
  };

  function isFullSet(itemId, def) {
    if (def && def.fullBody) return true;
    return !!FULL_SETS[itemId];
  }
  function fullSetSlots(itemId, def) {
    if (FULL_SETS[itemId]) return FULL_SETS[itemId].slots;
    if (def && def.fullBody) return ['head', 'torso', 'legs', 'shoes'];
    return [];
  }
  // blockedSlots: which slots are currently blocked by full-body gear.
  // For UI grey-out. Takes the equipped map.
  function blockedSlots(equipped) {
    const eq = equipped || {};
    const torso = eq.torso;
    if (!torso || !torso.itemId) return [];
    let def = null;
    try {
      const G = (globalThis.Scattering || {}).Game; // no global Game: it lives on Scattering
      const items = (G && G.data && G.data.items) || [];
      for (let i = 0; i < items.length; i++) if (items[i].id === torso.itemId) { def = items[i]; break; }
    } catch (e) {}
    if (!isFullSet(torso.itemId, def)) return [];
    return FULL_BODY_BLOCKED.slice();
  }
  function isSlotBlocked(slot, equipped) {
    return blockedSlots(equipped).indexOf(slot) !== -1;
  }

  // Render hints — so sprites don't need item-data access.
  function weaponKind(def) {
    const n = String((def && def.name) || '').toLowerCase();
    const id = String((def && def.id) || '').toLowerCase();
    const s = n + ' ' + id;
    if (/spear|pike|staff|pole/.test(s)) return 'spear';
    if (/bow|sling/.test(s)) return 'bow';
    if (/axe|hatchet|machete/.test(s)) return 'axe';
    if (/knife|blade|sword|dagger|machete/.test(s)) return 'blade';
    if (/club|bat|hammer|mace|wrench|pipe/.test(s)) return 'blunt';
    return 'other';
  }
  // isRangedWeapon: range > 1 or bow/sling in the name. Everything else is melee.
  // CONTEXT-FREE by design — UI, villager-build, contests and the policy
  // read it without knowing what else the carrier holds. The melee-first
  // fallback (below) lives in autoEquip/equipScore, not here.
  function isRangedWeapon(def) {
    if (!def || !def.weapon) return false;
    if (def.class !== 'weapon' && def.class !== 'sentimental') return false;
    if ((def.weapon.range || 1) > 1) return true;
    const s = String(def.name || '').toLowerCase() + ' ' + String(def.id || '').toLowerCase();
    return /bow|sling|rifle|pistol|crossbow/.test(s);
  }
  // isFallbackSpear: the spear shape — a melee-type weapon with reach
  // (range > 1). On current data exactly the 5 spears/lance (hunting,
  // fire-hardened, shard, starfall, godslayer). A spear is a melee weapon
  // that happens to reach; the old slot rule filed it as ranged.
  function isFallbackSpear(def) {
    if (!def || !def.weapon) return false;
    if (def.class !== 'weapon' && def.class !== 'sentimental') return false;
    return def.weapon.type === 'melee' && (def.weapon.range || 1) > 1;
  }
  // isRealRangedWeapon: a weapon whose DATA type is 'ranged' — a bow,
  // crossbow, sling, searcaster. (A spear is type 'melee' even at range 2.)
  function isRealRangedWeapon(def) {
    if (!def || !def.weapon) return false;
    if (def.class !== 'weapon' && def.class !== 'sentimental') return false;
    return def.weapon.type === 'ranged';
  }
  // carriesRealRanged: does this inventory hold a real ranged weapon?
  // `ids` are item ids (plain strings); itemDefs is the data table.
  function carriesRealRanged(ids, itemDefs) {
    if (!ids || !itemDefs) return false;
    for (let i = 0; i < ids.length; i++) {
      const def = defOf(itemDefs, ids[i]);
      if (def && isRealRangedWeapon(def)) return true;
    }
    return false;
  }
  function armorTier(protection) {
    if (protection >= 25) return 'heavy';
    if (protection >= 10) return 'medium';
    return 'light';
  }
  function headKind(def) {
    const n = String((def && def.name) || '').toLowerCase();
    if (/pot|bucket|pan|bowl|colander/.test(n)) return 'pot';
    if (/helmet|hard hat/.test(n)) return 'helmet';
    if (/cap|hat|hood|bandana/.test(n)) return 'cap';
    return 'other';
  }

  // Which slot does this item want? null = accessory candidate (not a main slot).
  // Priority: def.slot (explicit) > weapon split > full-body > SLOT_BY_ID >
  // sentimental assignment > armor heuristics > null.
  function slotForItem(def) {
    if (!def) return null;
    if (def.slot && ALL_SLOTS.indexOf(def.slot) !== -1) return def.slot;
    if (def.weapon && (def.class === 'weapon' || def.class === 'sentimental')) {
      return isRangedWeapon(def) ? RANGED_SLOT : MELEE_SLOT;
    }
    if (isFullSet(def.id, def)) return 'torso'; // full sets anchor on torso
    if (SLOT_BY_ID[def.id]) return SLOT_BY_ID[def.id];
    if (def.armor) {
      const n = String(def.name || '').toLowerCase();
      if (/cap|hat|hood|helmet|bandana|pot|bucket/.test(n)) return 'head';
      if (/pant|trouser|legging|skirt/.test(n)) return 'legs';
      if (/glove|mitt/.test(n)) return 'hands';
      if (/boot|shoe|sandal|socks?/.test(n)) return 'shoes';
      return 'torso';
    }
    return null;
  }
  // isAccessory: fits no main slot — goes in acc1-4.
  function isAccessory(def) {
    if (!def) return false;
    if (def.class === 'weapon') return false;
    if (def.armor) return false;
    if (isFullSet(def.id, def)) return false;
    return slotForItem(def) === null;
  }

  function defOf(itemDefs, itemId) {
    if (!itemDefs || !itemId) return null;
    return itemDefs.find(i => i.id === itemId) || null;
  }

  function wornAvoidance(person, itemDefs) {
    let best = null;
    for (const slot of ACC_SLOTS) {
      const item = person?.equipped?.[slot];
      if (!item || (typeof item === 'object' && item.units != null && !(item.units > 0))) continue;
      const id = typeof item === 'string' ? item : item.itemId || item.id;
      const def = defOf(itemDefs, id), chance = def?.damageAvoidChance;
      if (!Number.isFinite(chance) || !(chance > 0) || chance > 1) continue;
      if (!best || chance > best.chance) best = { item, id, chance };
    }
    return best;
  }

  // A result is an ephemeral calculation, not an amount-shaped permission to
  // skip mitigation. Save/load or a new run invalidates the original state.
  const damageSettlements = new WeakMap();
  function sealDamageSettlement(state, result, entries) {
    if (!state || !result || typeof result !== 'object' || damageSettlements.has(result)) throw Error('Invalid damage settlement');
    const people = new Map();
    for (const [id, amount, health] of entries) {
      if (!id || people.has(id) || !Number.isFinite(amount) || amount < 0) throw Error('Invalid damage settlement person/amount');
      if (health && (!Number.isFinite(health.start) || health.start < 0 || !Number.isFinite(health.end) || health.end < 0)) throw Error('Invalid damage settlement health');
      people.set(id, { amount, used: false, health: health ? Object.freeze({ start: health.start, end: health.end }) : null });
    }
    damageSettlements.set(result, { state, people });
    return result;
  }
  function damageSettlementHealth(state, result, id, amount) {
    const record = result && damageSettlements.get(result), person = record?.people.get(id);
    return record?.state === state && person && !person.used && person.amount === amount ? person.health : null;
  }
  function consumeDamageSettlement(state, result, id, amount, currentHealth) {
    const record = result && damageSettlements.get(result), person = record?.people.get(id);
    if (!record || record.state !== state || !person || person.used || person.amount !== amount) return false;
    if (person.health && person.health.start !== currentHealth) return false;
    person.used = true;
    return true;
  }

  function itemIdOf(entry) {
    if (!entry) return null;
    if (typeof entry === 'string') return entry;
    return entry.itemId || entry.id || null;
  }

  // Score an item for a slot. Higher = better pick.
  // opts.meleeFirstSpears (sim-meleefirst-b, 2026-11-10): when true, a
  // fallback spear scores as MELEE instead of ranged — the carrier also
  // holds a real ranged weapon, so the spear takes the melee slot and
  // the bow takes the ranged slot (volley restored). When false/absent,
  // classification is exactly as before (spear scores ranged, old
  // fold-in preserved). All existing callers pass 4 args; the 5th is
  // optional and backward compatible.
  function equipScore(itemId, slot, personality, itemDefs, opts) {
    const def = defOf(itemDefs, itemId);
    if (!def) return -1;
    if (BODY_SLOTS.includes(slot) && (def.slot === 'acc' || ACC_SLOTS.includes(def.slot))) return -1;
    // A keepsake is never a hat (rule keepsakes_in_accessory_slots): the
    // head fallback below used to take one as improvised headwear, where it
    // could not grow or work. Keepsakes wear in acc1-acc4 only.
    if (BODY_SLOTS.includes(slot) && def.class === 'sentimental' && !def.armor) return -1;
    const temp = (personality && personality.temperament) || 'steady';
    const sharing = (personality && personality.sharing) || 'balanced';
    let score = 0;

    if (slot === 'melee' || slot === 'ranged') {
      // WEAPON PROFILE, NOT CLASS LABEL (gap audit 2026-11-02, leg 7): an
      // item with a weapon profile is a weapon for equip purposes, whatever
      // its class label — a tool-class machete with +20 in prose but no
      // weapon object was never picked, and with one it must be. (The only
      // other non-weapon-class weapon profile in data is chefs_knife, bonus
      // 8, which becomes a last-resort melee pick — a knife in hand beats
      // bare hands, and it still loses to every real weapon.)
      if (!def.weapon) return -1;
      const wantRanged = slot === 'ranged';
      let ranged = isRangedWeapon(def);
      if (opts && opts.meleeFirstSpears && isFallbackSpear(def)) ranged = false;
      if (ranged !== wantRanged) return -1;
      score = (def.weapon.bonus || 0) * 10;
      if (temp === 'bold' || temp === 'fierce') score += (def.weapon.bonus || 0) * 3;
      if (sharing === 'showoff') score += (def.bondThresholds ? 15 : 0);
      if (slot === 'ranged') score += 5; // ranged is versatile
    } else if (BODY_SLOTS.includes(slot)) {
      if (!def.armor && slot !== 'head') return -1;
      if (slot === 'head' && !def.armor) {
        score = 2;
        const n = String(def.name || '').toLowerCase();
        if (/pot|bucket|pan|bowl|colander|helmet/.test(n)) score += 25;
        if (/cap|hat|hood|bandana/.test(n)) score += 15;
        if (temp === 'playful' || sharing === 'showoff') score += 10;
        if (temp === 'stern' || temp === 'stoic') score -= 8;
        return score;
      }
      score = (def.armor.protection || 0) * 10;
      if (temp === 'cautious' || temp === 'anxious') score += (def.armor.protection || 0) * 5;
      if (sharing === 'pragmatic') score += 3;
      if (isFullSet(def.id, def)) score += 20;
    } else if (ACC_SLOTS.includes(slot)) {
      // Accessories: sentimental keepsakes score by bond depth; tools by utility.
      if (def.class === 'sentimental') score = 10 + (def.bondThresholds ? 10 : 0);
      else if (def.tool) score = 8;
      else score = 3;
      if (sharing === 'showoff' && def.class === 'sentimental') score += 12;
    }
    return score;
  }

  // Coordination bonus: fitted individual pieces work together.
  // +2 per body-slot piece beyond the first. Full sets get none.
  function coordinationBonus(v) {
    const eq = (v && v.equipped) || {};
    if (eq.torso && eq.torso.fullSet) return 0;
    let n = 0;
    for (const s of BODY_SLOTS) if (eq[s]) n++;
    return n > 1 ? (n - 1) * 2 : 0;
  }

  function armorOf(v, itemDefs) {
    const eq = (v && v.equipped) || {};
    if (eq.torso && eq.torso.fullSet) {
      const def = defOf(itemDefs, eq.torso.itemId);
      return (def && def.armor && def.armor.protection) || 0;
    }
    let total = 0;
    for (const s of BODY_SLOTS) {
      const e = eq[s];
      if (!e) continue;
      // A piece saved as its bare id (older saves) is the same piece (C45:
      // the alien beam's own reader took both; armor is one reader now).
      const def = defOf(itemDefs, typeof e === 'string' ? e : e.itemId);
      if (def && def.armor) total += def.armor.protection || 0;
    }
    return total + coordinationBonus(v);
  }

  function weaponBonusOf(v, itemDefs, slot) {
    const eq = (v && v.equipped) || {};
    let w = slot ? eq[slot] : (eq.melee || eq.weapon);
    // A spear is a melee weapon in whatever slot it sits: with no real bow
    // carried it takes the ranged slot, and read from the melee slot alone it
    // struck as bare hands (the bearer's reader was fixed 2026-10-09,
    // game.js equippedWeapon). A bow is never a blow up close.
    if (!slot && !w && eq.ranged && isFallbackSpear(defOf(itemDefs, eq.ranged.itemId))) w = eq.ranged;
    if (!w) return 0;
    const def = defOf(itemDefs, w.itemId);
    return (def && def.weapon && def.weapon.bonus) || 0;
  }
  function meleeWeaponOf(v) {
    const eq = (v && v.equipped) || {};
    return eq.melee || eq.weapon || null;
  }
  function rangedWeaponOf(v) {
    const eq = (v && v.equipped) || {};
    return eq.ranged || null;
  }
  // volleyWeaponOf: the equipped ranged-slot weapon, but ONLY when it
  // can actually volley — its def carries weapon.ammo. A spear
  // (melee type, range 2, no ammo) sits in the ranged slot when its
  // carrier holds no real ranged weapon; rangedWeaponOf returns it,
  // but no volley can ever fire from it. Ranged-gated mechanisms
  // (launch staging, sim-speargate-a finding #2590) must read this,
  // not the slot. Pure read; the SPEARGATE env gate lives in the
  // caller (stageBow), not here. Requires itemDefs (no defs -> null,
  // fail-closed). On current data every type-'ranged' weapon carries
  // ammo and no type-'melee' weapon does, so this coincides with
  // isRealRangedWeapon today — but the check is ammo, as the finding
  // requires, so a future ammo-less ranged weapon or ammo-bearing
  // melee weapon is classified by what it can fire.
  function volleyWeaponOf(v, itemDefs) {
    const eq = (v && v.equipped) || {};
    const w = eq.ranged || null;
    if (!w) return null;
    const def = defOf(itemDefs, w.itemId || w.id);
    if (!def || !def.weapon || !def.weapon.ammo) return null;
    return w;
  }

  // Set-vs-pieces comparison for the UI crossover moment.
  function compareSetVsPieces(v, itemDefs) {
    const ids = (v.items || []).map(itemIdOf).filter(Boolean);
    let bestSet = null, setTotal = 0;
    for (const id of ids) {
      const def = defOf(itemDefs, id);
      if (!isFullSet(id, def)) continue;
      const prot = (def && def.armor && def.armor.protection) || 0;
      if (prot > setTotal) { setTotal = prot; bestSet = id; }
    }
    let piecesTotal = 0;
    for (const slot of BODY_SLOTS) {
      let best = 0;
      for (const id of ids) {
        const def = defOf(itemDefs, id);
        if (!def || !def.armor) continue;
        if (isFullSet(id, def)) continue;
        if (slotForItem(def) !== slot) continue;
        best = Math.max(best, def.armor.protection || 0);
      }
      piecesTotal += best;
    }
    const pieceCount = BODY_SLOTS.filter(s => {
      return ids.some(id => { const d = defOf(itemDefs, id); return d && d.armor && slotForItem(d) === s && !isFullSet(id, d); });
    }).length;
    if (pieceCount > 1) piecesTotal += (pieceCount - 1) * 2;

    let winner = 'none';
    if (bestSet && piecesTotal > 0) winner = piecesTotal > setTotal ? 'pieces' : 'set';
    else if (bestSet) winner = 'set';
    else if (piecesTotal > 0) winner = 'pieces';
    return { setTotal, piecesTotal, setId: bestSet, winner };
  }

  // accessoryWorth(v, def): what one accessory-slot candidate is worth to
  // this person. Reads the published keepsake data when the game has
  // loaded it; the defaults match keepsakes.json.
  function accessoryWorth(v, def) {
    const kd = ((globalThis.Scattering || {}).Game || {}).data;
    const kc = (kd && kd.keepsakes) || {};
    const sv = kc.slotValue || { worn: 10, perLevel: 15, accessory: 30, accessoryAvoidance: 80 };
    if (!def) return 0;
    if (def.class === 'sentimental') {
      const L = kc.levels || [0, 10, 25, 50];
      const bond = ((v && v.ksBond) || {})[def.id] || 0;
      let lv = 0;
      for (let i = 1; i < L.length; i++) if (bond >= L[i]) lv = i;
      return (sv.worn || 0) + (sv.perLevel || 0) * lv;
    }
    if (def.damageAvoidChance > 0) return sv.accessoryAvoidance || 80;
    if (def.slot === 'acc' || ACC_SLOTS.indexOf(def.slot) !== -1) return sv.accessory || 30;
    return 0; // a tool that merely fits no body slot: last
  }

  // Auto-equip from inventory. Personality shapes the set-vs-pieces call.
  function autoEquip(v, itemDefs) {
    if (!v) return {};
    const personality = v.personality || {};
    const temp = personality.temperament || 'steady';
    const sharing = personality.sharing || 'balanced';
    const equipped = {};
    const used = new Set();
    const ids = (v.items || []).map(itemIdOf).filter(Boolean);

    // Weapons: best melee and best ranged independently.
    // MELEE-FIRST FALLBACK (sim-meleefirst-b, 2026-11-10): a spear takes
    // the melee slot when the fighter also carries a real ranged weapon
    // (the bow then takes the ranged slot and its volley fires); without
    // one the spear keeps the ranged slot and the old fold-in. The
    // decision reads the fighter's OWN inventory only, never a roster.
    const hasRealRanged = carriesRealRanged(ids, itemDefs);
    const weaponOpts = hasRealRanged ? { meleeFirstSpears: true } : null;
    for (const wslot of ['melee', 'ranged']) {
      let bestW = null, bestWS = -1;
      for (const id of ids) {
        const s = equipScore(id, wslot, personality, itemDefs, weaponOpts);
        if (s > bestWS) { bestWS = s; bestW = id; }
      }
      if (bestW && bestWS > 0) {
        const def = defOf(itemDefs, bestW);
        equipped[wslot] = { itemId: bestW, name: def.name, wkind: weaponKind(def) };
        used.add(bestW);
      }
    }

    const cmp = compareSetVsPieces(v, itemDefs);
    let useSet = false;
    if (cmp.setId) {
      if (sharing === 'showoff' && cmp.winner === 'set' && cmp.piecesTotal >= cmp.setTotal * 0.8) {
        useSet = false;
      } else {
        useSet = cmp.winner === 'set';
      }
      if ((temp === 'stern' || sharing === 'pragmatic') && cmp.setTotal >= cmp.piecesTotal * 0.9) useSet = true;
    }
    if (useSet && cmp.setId) {
      const def = defOf(itemDefs, cmp.setId);
      equipped.torso = { itemId: cmp.setId, name: def.name, fullSet: true,
        armorTier: armorTier((def.armor || {}).protection || 0) };
      used.add(cmp.setId);
    } else {
      for (const slot of BODY_SLOTS) {
        let best = null, bestS = -1;
        for (const id of ids) {
          if (used.has(id)) continue;
          const def = defOf(itemDefs, id);
          if (!def) continue;
          const wantSlot = slotForItem(def);
          if (slot === 'head') {
            if (wantSlot && wantSlot !== 'head') continue;
          } else if (wantSlot !== slot) continue;
          const s = equipScore(id, slot, personality, itemDefs);
          if (s > bestS) { bestS = s; best = id; }
        }
        if (best && bestS > 0) {
          const def = defOf(itemDefs, best);
          const entry = { itemId: best, name: def.name };
          if (def.armor) entry.armorTier = armorTier(def.armor.protection || 0);
          if (slot === 'head') entry.headKind = headKind(def);
          equipped[slot] = entry;
          used.add(best);
        }
      }
    }

    // Accessories: sentimental keepsakes and tools that fit no main slot.
    const accPool = ids.filter(id => {
      if (used.has(id)) return false;
      const def = defOf(itemDefs, id);
      if (!def) return false;
      return isAccessory(def) || slotForItem(def) === null;
    });
    // Also allow explicitly slotted accessories (def.slot in acc1-4).
    const slottedAcc = ids.filter(id => {
      if (used.has(id)) return false;
      const def = defOf(itemDefs, id);
      return def && def.slot && ACC_SLOTS.indexOf(def.slot) !== -1;
    });
    const pool = slottedAcc.concat(accPool.filter(id => slottedAcc.indexOf(id) === -1));
    // KEEPSAKES COMPETE WITH ACCESSORY GEAR (Steve 2026-10-14): the four
    // slots go to whatever is worth most to THIS person now — a keepsake by
    // the level their own bond has reached (v.ksBond), accessory gear by a
    // flat worth (more if it turns blows aside). A keepsake that does
    // nothing yet loses to gear; one that has grown displaces it. Values
    // are data (keepsakes.json slotValue, published by keepsakes.js).
    pool.sort((a, b) => {
      const da = defOf(itemDefs, a), db = defOf(itemDefs, b);
      const va = accessoryWorth(v, da), vb = accessoryWorth(v, db);
      if (vb !== va) return vb - va;
      const ba = (da.bondThresholds || []).length, bb = (db.bondThresholds || []).length;
      return bb - ba;
    });
    ACC_SLOTS.forEach((slot, i) => {
      if (pool[i]) {
        const def = defOf(itemDefs, pool[i]);
        equipped[slot] = { itemId: pool[i], name: def.name };
        used.add(pool[i]);
      }
    });

    v.equipped = equipped;
    return equipped;
  }

  function threatLevel(v, itemDefs) {
    const wb = weaponBonusOf(v, itemDefs, 'melee') + weaponBonusOf(v, itemDefs, 'ranged');
    const ar = armorOf(v, itemDefs);
    const eq = (v && v.equipped) || {};
    const fullSet = eq.torso && eq.torso.fullSet;
    if (fullSet || (wb >= 20 && ar >= 25)) return 3;
    if (wb > 0 && ar > 0) return 2;
    if (wb > 0) return 1;
    return 0;
  }

  function threatLabel(level) {
    return ['unarmed', 'carrying', 'armored', 'dangerous'][level] || 'unarmed';
  }

  function gearDescription(v) {
    const eq = (v && v.equipped) || {};
    const parts = [];
    if (eq.melee) parts.push(`wielding ${eq.melee.name}`);
    else if (eq.weapon) parts.push(`wielding ${eq.weapon.name}`);
    if (eq.ranged) parts.push(`with ${eq.ranged.name} ready`);
    if (eq.torso && eq.torso.fullSet) parts.push(`head-to-toe in ${eq.torso.name}`);
    else {
      if (eq.torso) parts.push(`wearing ${eq.torso.name}`);
      const others = ['head', 'legs', 'hands', 'shoes'].filter(s => eq[s]).map(s => eq[s].name);
      if (others.length) parts.push(others.join(', '));
    }
    const acc = ACC_SLOTS.filter(s => eq[s]).map(s => eq[s].name);
    if (acc.length) parts.push(`carrying ${acc.join(', ')}`);
    if (!parts.length) return 'carrying nothing threatening';
    return parts.join('; ');
  }

  // migrateEquipment: old saves -> new slot system.
  // armor->torso, weapon->melee (or ranged if ranged), feet->shoes, misc1-3->acc1-4.
  function migrateEquipment(person) {
    if (!person) return;
    const eq = person.equipped;
    if (!eq) return;
    const move = (from, to) => { if (eq[from] && !eq[to]) { eq[to] = eq[from]; delete eq[from]; } };
    move('armor', 'torso');
    move('feet', 'shoes');
    move('misc1', 'acc1'); move('misc2', 'acc2'); move('misc3', 'acc3');
    if (eq.weapon && !eq.melee && !eq.ranged) {
      // Ranged weapons migrate to ranged; everything else to melee.
      // MELEE-FIRST FALLBACK (sim-meleefirst-b, 2026-11-10): a migrating
      // spear goes to MELEE when the person carries a real ranged weapon
      // (in their own items), else to ranged as before — the old fold-in
      // is preserved for spear-only saves.
      let ranged = false;
      try {
        const G = (globalThis.Scattering || {}).Game; // no global Game: it lives on Scattering
        const items = (G && G.data && G.data.items) || [];
        const def = items.find(i => i.id === eq.weapon.itemId);
        if (def && isFallbackSpear(def)) {
          const ids = (person.items || []).map(itemIdOf).filter(Boolean);
          ranged = !carriesRealRanged(ids, items);
        } else if (def && ((def.weapon && def.weapon.range > 1) || /bow|sling/i.test(def.name || ''))) ranged = true;
      } catch (e) {}
      eq[ranged ? 'ranged' : 'melee'] = eq.weapon;
      delete eq.weapon;
    }
  }

  S.equipment = {
    MELEE_SLOT, RANGED_SLOT, BODY_SLOTS, ACC_SLOTS, MAIN_SLOTS, ALL_SLOTS,
    FULL_BODY_BLOCKED, SLOT_ALIASES,
    slotLabel, isFullSet, fullSetSlots, blockedSlots, isSlotBlocked,
    slotForItem, isAccessory, isRangedWeapon, isFallbackSpear, isRealRangedWeapon, carriesRealRanged, wornAvoidance, sealDamageSettlement, consumeDamageSettlement, damageSettlementHealth,
    weaponKind, armorTier, headKind,
    equipScore, coordinationBonus, armorOf, weaponBonusOf,
    meleeWeaponOf, rangedWeaponOf, volleyWeaponOf,
    compareSetVsPieces, autoEquip,
    threatLevel, threatLabel, gearDescription,
    migrateEquipment,
  };

  // NAMESPACE BRIDGE (2026-10-09): equipment.js published only to window.S,
  // but game.js and most systems consume global.Scattering — so
  // Scattering.equipment was undefined and every `if (S.equipment)` guard in
  // game.js silently skipped: autoEquip NEVER ran, and every villager fought
  // unarmed with a weapon in their pack. Publish to the canonical namespace
  // too. window.S keeps working for its existing consumers (app.js UI,
  // fieldFights).
  try {
    var _g2 = (typeof globalThis !== 'undefined') ? globalThis : window;
    _g2.Scattering = _g2.Scattering || {};
    _g2.Scattering.equipment = S.equipment;
  } catch (e) {}
})();
