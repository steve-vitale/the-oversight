// @ontology
// system: villager-magic
// description: HELD MAGIC, ONE READER (w6 2026-12-23, agent design; Steve, On parity: "when in doubt we treat them the same way"). What a person's held abilities and found synergies do to a number, asked the same way for the player and for a villager. The numbers are the cards' own (abilities.json, synergies.json modifiers), and the price is the card's own (metabolic.daily). Before this, only fights read a villager's magic: the food, water, body, road and fire cards did nothing in their hands.
// provides:
//   - magicTarget(who, target, base) -> a number after the magic that person holds (the player: modTarget; a villager: their abilities and synergies)
//   - magicBy(who, target) -> the held abilities and synergies that move that number
//   - magicDid(who, target, data) -> puts on record that a villager's cards changed something
//   - magicBody(who, need) -> what a villager must eat today, with the price of their magic
//   - magicPrice(who) -> kcal a day that person's magic eats (abilities.json metabolic.daily, every held ability, one rule)
//   - magicWork(who, role) -> {mult, gift}: what magic does to a day of gathering, hunting or fishing
//   - magicWorkDone(who, role, kcal, magic) -> what it added, on record and now and then felt
//   - magicLean(who, role) -> how far a gift tips someone toward a kind of food work
//   - magicWater() -> {rain, cleaned}: rain caught and water cleaned at Haven's cistern this morning
// consumes:
//   - Game.data.abilities, Game.data.synergies, Game.data.plants
//   - state.village.npcAbilities, npcSynergies, npcReserve, water, away, party, roster, state.weather
//   - modTarget, metabolicDaily, tallyCause, villagerAbilityEffect, skillFelt, cisternRoomL, havenFoodNeed, vpOf
// rules:
//   - one_reader: every use asks magicTarget; no ability is named in this file (code: magicTarget)
//   - fuel_is_real: a villager eats for their magic every day, as the player does (code: magicPrice, magicBody)
//   - no_dice: a chance on a card adds up in the cause tally (code: magicWork)
//   - only_where_it_is: someone away from Haven changes nothing at Haven (code: atHome)
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;
  const _warned = {};
  function warn(msg, e) {
    if (_warned[msg]) return;
    _warned[msg] = true;
    console.warn('[villager-magic] ' + msg + (e ? ': ' + (e.message || e) : ''));
  }
  const isPlayer = (g, who) => who === 'player' || (!!who && who === g.villagerId);
  // The magic cards by id, read once from the loaded data.
  let _src = null, _cards = null;
  function cards(g) {
    const d = g.data || {};
    if (_src !== d.abilities) {
      _src = d.abilities; _cards = {};
      for (const a of (d.abilities || [])) if (a && a.lane !== 'skill') _cards[a.id] = a;
      for (const c of (d.synergies || [])) if (c) _cards['syn:' + c.id] = c;
    }
    return _cards;
  }
  function held(g, vid) {
    const v = (g.state && g.state.village) || {}, C = cards(g);
    return ((v.npcAbilities || {})[vid] || []).map(id => C[id])
      .concat(((v.npcSynergies || {})[vid] || []).map(id => C['syn:' + id])).filter(Boolean);
  }
  const modsOn = (card, target) => (card.modifiers || []).filter(m => m && m.target === target && !m.condition);
  function atHome(g) {
    const v = (g.state && g.state.village) || {};
    return (v.roster || []).filter(id => {
      if (!id || isPlayer(g, id) || (v.away || {})[id] || (v.party || []).indexOf(id) >= 0) return false;
      const p = g.vpOf ? g.vpOf(id) : null;
      return !!p && !p.dead;
    });
  }
  function nameOf(g, vid) {
    try { return (g.firstRef ? g.firstRef(vid) : null) || g.displayName(vid) || 'Someone'; }
    catch (e) { warn('name', e); return 'Someone'; }
  }
  // What each kind of food work asks the cards (on a base of 1).
  const WORK = {
    gather: ['forage.yield', 'luck.global'],
    hunt: ['hunt.find_chance', 'hunt.success', 'luck.global'],
    fish: ['fishing.yield', 'luck.global'],
  };

  const methods = {
    magicTarget(who, target, base) {
      try {
        if (!who) return base;
        if (isPlayer(this, who)) return this.modTarget(target, base);
        const mods = [];
        for (const c of held(this, who)) for (const m of modsOn(c, target)) mods.push(m);
        return mods.length ? S.modifiers.resolve(base, target, mods, {}) : base;
      } catch (e) { warn('magicTarget', e); return base; }
    },
    magicBy(who, target) {
      try { return isPlayer(this, who) ? [] : held(this, who).filter(c => modsOn(c, target).length).map(c => c.id); }
      catch (e) { warn('magicBy', e); return []; }
    },
    magicDid(who, target, data) {
      for (const id of this.magicBy(who, target)) this.villagerAbilityEffect(who, id, Object.assign({ target }, data));
    },
    magicPrice(who) {
      try {
        if (isPlayer(this, who)) return this.metabolicDaily();
        return held(this, who).reduce((n, c) => n + (Number((c.metabolic || {}).daily) || 0), 0);
      } catch (e) { warn('magicPrice', e); return 0; }
    },
    magicBody(who, need) { return Math.round(need + this.magicPrice(who)); },
    // ---------- food work and water ----------
    magicWork(who, role) {
      const out = { mult: 1, gift: 0 };
      try {
        for (const t of (WORK[role] || [])) out.mult *= this.magicTarget(who, t, 1);
        if (role === 'gather') {
          // two handfuls of nuts, as the player finds them (game.js forage)
          const c = this.magicTarget(who, 'forage.gift_chance', 0);
          const nut = c > 0 ? (this.data.plants || []).find(p => p.id === 'hickory_nut') : null;
          if (nut && this.tallyCause('magicGift', who, c)) out.gift = 2 * (nut.caloriesPerUnit || 0);
        }
      } catch (e) { warn('magicWork', e); }
      return out;
    },
    // magicLean: how far a gift tips someone toward a kind of food work
    // (foodStore.js foodRoleLean). A read only: the gift tally is not touched.
    magicLean(who, role) { return (WORK[role] || []).reduce((m, t) => m * this.magicTarget(who, t, 1), 1); },
    magicWorkDone(who, role, kcal, magic) {
      try {
        if (!magic || !(kcal > 0) || !(magic.mult > 1 || magic.gift > 0)) return;
        const added = Math.round(kcal - (kcal - magic.gift) / magic.mult);
        if (!(added > 0)) return;
        const asked = (WORK[role] || []).concat(magic.gift > 0 ? ['forage.gift_chance'] : []);
        for (const t of asked) this.magicDid(who, t, { role, kcal: added });
        if (added < 400) return;
        const n = nameOf(this, who);
        this.skillFelt('magic_' + role, role === 'hunt' ? `${n} went straight to where the game was, as if someone had told them.`
          : role === 'fish' ? `${n} stood in the shallows until the water made sense, and came home loaded.`
          : `${n} came home with both arms full, from ground everyone else had walked past.`);
      } catch (e) { warn('magicWorkDone', e); }
    },
    magicWater() {
      const out = { rain: 0, cleaned: 0 };
      try {
        const v = this.state.village || {};
        const w = v.water = v.water || { clean: 0, dirty: 0 };
        for (const id of atHome(this)) {
          if (this.state.weather === 'rain') {
            const l = Math.min(Math.round(this.magicTarget(id, 'water.rain_catch', 0)), this.cisternRoomL ? this.cisternRoomL() : 0);
            if (l > 0) {
              w.clean = (w.clean || 0) + l; out.rain += l;
              this.magicDid(id, 'water.rain_catch', { litres: l });
              this.skillFelt('magic_rain', `Rain on the yard, and ${nameOf(this, id)} is out dancing in it. Every pail along the wall fills.`);
            }
          }
          const n = Math.min(Math.floor(w.dirty || 0), Math.round(this.magicTarget(id, 'water.purify', 0)));
          if (n > 0) { w.dirty -= n; w.clean = (w.clean || 0) + n; out.cleaned += n; this.magicDid(id, 'water.purify', { litres: n }); }
        }
      } catch (e) { warn('magicWater', e); }
      return out;
    },
  };
  Object.assign(Game, methods);
})();
