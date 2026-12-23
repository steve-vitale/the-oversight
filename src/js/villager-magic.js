// @ontology
// system: villager-magic
// description: HELD MAGIC, ONE READER (w6 2026-12-23, agent design; Steve, On parity: "when in doubt we treat them the same way"). What a person's held abilities and found synergies do to a number, asked the same way for the player and for a villager. The numbers are the cards' own (abilities.json, synergies.json modifiers), and the price is the card's own (metabolic.daily). Before this, only fights read a villager's magic: the food, water, body, road and fire cards did nothing in their hands.
// provides:
//   - magicTarget(who, target, base) -> a number after the magic that person holds (the player: modTarget; a villager: their abilities and synergies)
//   - magicBy(who, target) -> the held abilities and synergies that move that number
//   - magicDid(who, target, data) -> puts on record that a villager's cards changed something
//   - magicBody(who, need) -> what a villager must eat today, with the price of their magic
//   - magicPrice(who) -> kcal a day that person's magic eats (abilities.json metabolic.daily, every held ability, one rule)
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
  };
  Object.assign(Game, methods);
})();
