// @ontology
// system: their-things
// description: What a neighbour owns, made once by the same generator that makes Haven's people, carried when they raid and brought along when they join (w15 2026-12-27).
// provides:
//   - neighbourThings(ov, person) -> {items, stashed}: what this person of that village owns; made the first time anybody needs it, and the same whenever that is
//   - theirArms(ov, person) -> {items, equipped}: what they put on to go and fight: their own best, as Haven's people do
//   - raiderGear(ov, foe) -> {bonus, melee, ranged, armor}: the figures their gear gives them
//   - raidSeen(pendingRaid) -> string: the same for the band at the treeline, or nothing when nobody is there to look
//   - havenArmsUp(ids) -> count: Haven's people about to meet a raid fetch their own gear, as they do before they range out
//   - raidArmsSeen(ov, foes) -> string: what somebody looking at the band can see, in plain words
//   - raidDeadThings(ov, band, fallen) -> count: the survivors carry home what their dead had on them
//   - bringTheirThings(vid, face) -> bool: a person who joins Haven arrives with what they already owned
// rules:
//   - same_generator: genCharacter, the personal pool and the choice of five, seeded by the world and the person, with the game's own dice and its lists of used names left as they were (code: neighbourThings)
//   - owned_once: a thing is on one person; taken home from the dead it moves, it is not copied (code: raidDeadThings)
//   - keepsakes_are_personal: a keepsake is tied to a person's own kin, so it is made with the person when Haven comes to know them, not listed here (code: neighbourThings, bringTheirThings)
//   - if_you_dont_know_it_doesnt_show: how they are armed is said only of a band that is standing at the treeline (code: raidArmsSeen, havenLife.js raiddef)
// consumes:
//   - genCharacter, vpOf, mulberry32, _hashStr (game.js), equipment.autoEquip, equipment.weaponBonusOf, equipment.armorOf
//   - state.otherVillages, Game.data.items
(function () {
  'use strict';
  const S = globalThis.Scattering, G = S && S.Game;
  if (!G) return;
  const warn = (at, e) => console.warn('[theirThings] ' + at, e);
  // The run's lists of what has been used (names, stories, traits): making a
  // stranger's things must not use anything up.
  const LISTS = ['_usedNames', '_usedBackstories', '_usedTraits', '_usedTalkLines', '_usedAssess', '_usedSecrets', '_usedEventFrames', '_usedPlaces', '_usedSeedLines', '_usedLands'];
  const idOf = x => (x && (x.itemId || x.id)) || x;
  const NUMBER = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const say = n => NUMBER[n] || String(n), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const many = t => (/knife$/.test(t) ? t.replace(/knife$/, 'knives') : /(s|x|ch|sh)$/.test(t) ? t + 'es' : /\)$/.test(t) ? t.replace(/ \(/, 's (') : t + 's');
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  Object.assign(G, {
    _thingDef(id) { return (this.data.items || []).find(i => i.id === id) || null; },
    _ownThings(list) { return (list || []).map(idOf).filter(id => { const d = this._thingDef(id); return d && d.class !== 'sentimental'; }); },

    neighbourThings(ov, person) {
      if (!ov || !person || !person.id) return null;
      if (person.things) return person.things;
      const kept = {}, dice = Math.random;
      for (const k of LISTS) { kept[k] = [Object.prototype.hasOwnProperty.call(this, k), this[k]]; this[k] = undefined; }
      let ch = null;
      try {
        Math.random = this.mulberry32(this._hashStr(((this.map && this.map.worldSeed) || 1) + '|things|' + ov.id + '|' + person.id) || 1);
        ch = this.genCharacter({ usedNames: new Set() });
      } catch (e) { warn('made', e); } finally {
        Math.random = dice;
        for (const k of LISTS) { if (kept[k][0]) this[k] = kept[k][1]; else delete this[k]; }
      }
      if (!ch) return null;
      person.things = { items: this._ownThings(ch.items), stashed: this._ownThings(ch.stashed) };
      return person.things;
    },

    // Their best armour comes out of the chest if it beats what they have on,
    // and a weapon if they have none: what Haven's own do before they range out
    // (game.js villagerGearUp).
    theirArms(ov, person) {
      const E = S.equipment, own = this.neighbourThings(ov, person);
      if (!own || !E) return { items: [], equipped: {} };
      const p = { id: person.id, items: own.items.slice(), personality: { temperament: person.temperament || 'steady' } }, defs = this.data.items, chest = own.stashed.map(id => this._thingDef(id)).filter(Boolean);
      const best = (of, worth) => of.slice().sort((a, b) => worth(b) - worth(a))[0];
      E.autoEquip(p, defs);
      const coat = best(chest.filter(d => d.armor), d => d.armor.protection || 0);
      if (coat && (coat.armor.protection || 0) > E.armorOf(p, defs)) { p.items.push(coat.id); E.autoEquip(p, defs); }
      const arm = best(chest.filter(d => d.class === 'weapon' && d.weapon), d => d.weapon.bonus || 0);
      if (arm && !E.weaponBonusOf(p, defs)) { p.items.push(arm.id); E.autoEquip(p, defs); }
      return { items: p.items, equipped: p.equipped || {} };
    },

    raiderGear(ov, foe) {
      const E = S.equipment, none = { bonus: 0, melee: 0, ranged: 0, armor: 0 }, who = foe && ((ov && ov.roster) || []).find(p => p && p.id === foe.id);
      if (!E || !who) return none;
      const p = this.theirArms(ov, who), d = this.data.items;
      return { bonus: E.weaponBonusOf(p, d) || 0, melee: E.weaponBonusOf(p, d, 'melee') || 0, ranged: E.weaponBonusOf(p, d, 'ranged') || 0, armor: E.armorOf(p, d) || 0 };
    },

    // A raid is seen at the treeline before it is fought. Whoever goes out to
    // it goes by their own chest first: the rule they range out by, no other
    // (game.js villagerGearUp).
    havenArmsUp(ids) {
      const E = S.equipment, look = id => { const p = this.vpOf(id); return p && E ? (E.weaponBonusOf(p, this.data.items) || 0) + ':' + (E.armorOf(p, this.data.items) || 0) : ''; };
      let n = 0;
      for (const id of ids || []) { const was = look(id); this.villagerGearUp(id, true); if (look(id) !== was) n++; }
      if (n) this.say(n === 1 ? 'One of them goes back for what they own, and comes out with it.' : `${cap(say(n))} of them go back for what they own, and come out with it.`);
      return n;
    },

    // The card at the treeline: the band is there to be looked at, if
    // anybody is at Haven to look.
    raidSeen(pr) {
      const home = ((this.state.village || {}).roster || []).some(id => id !== this.villagerId && !((this.state.village || {}).away || {})[id]);
      if (!pr || !(home || (this.raidOnBoard && this.raidOnBoard()))) return '';
      const ov = this._otherVillage(pr.villageId), t = this.raidArmsSeen(ov, this._raidFoes(pr, ov));
      return t ? ' ' + t : '';
    },

    // A look at the band from the wall: what is in their hands, and how many
    // have something on that would turn a blow (half of it or more).
    raidArmsSeen(ov, foes) {
      const E = S.equipment, hands = new Map(); let bare = 0, clad = 0, seen = 0;
      if (!E) return '';
      for (const x of foes || []) {
        const who = ((ov && ov.roster) || []).find(p => p && p.id === x.id);
        if (!who) continue;
        const p = this.theirArms(ov, who), w = E.meleeWeaponOf(p) || E.rangedWeaponOf(p), d = w && this._thingDef(w.itemId);
        seen++;
        if (d) hands.set(d.name, (hands.get(d.name) || 0) + 1); else bare++;
        if (this.armorReduction(E.armorOf(p, this.data.items), 0) >= 0.5) clad++;
      }
      if (!seen) return '';
      const all = n => (n === seen ? (seen === 1 ? 'they' : 'all of them') : say(n));
      const kinds = [...hands].sort((a, b) => b[1] - a[1]), shown = kinds.length > 3 ? kinds.slice(0, 2) : kinds, rest = kinds.slice(shown.length).reduce((n, k) => n + k[1], 0);
      const parts = shown.map(([name, n]) => (n === 1 ? 'one ' + name.toLowerCase() : say(n) + ' ' + many(name.toLowerCase())));
      if (rest) parts.push(say(rest) + ' more with weapons');
      if (bare) parts.push(say(bare) + (kinds.length ? ' empty-handed' : ' of them, all empty-handed'));
      const wear = clad ? ` ${cap(all(clad))} ${clad === 1 && seen > 1 ? 'wears' : 'wear'} something that would turn a blow.` : ' None of them wears much.';
      return cap(list(parts)) + '.' + wear;
    },

    // Whoever got away carries home what the dead had on them. A thing goes to
    // the one it helps most; what helps nobody goes in the first one's chest.
    // If nobody got away there is nobody to carry it.
    raidDeadThings(ov, band, fallen) {
      const E = S.equipment, who = id => ((ov && ov.roster) || []).find(p => p && p.id === id), ids = (band || []).map(b => b.id);
      const dead = ids.filter(id => (fallen || []).includes(id)).map(who).filter(Boolean), up = ids.filter(id => !(fallen || []).includes(id)).map(who).filter(Boolean);
      if (!E) return 0;
      let moved = 0;
      const worth = p => { const a = this.theirArms(ov, p); return (E.weaponBonusOf(a, this.data.items) || 0) + 50 * this.armorReduction(E.armorOf(a, this.data.items), 0); };
      for (const d of dead) {
        const had = this.theirArms(ov, d).items, own = d.things;
        d.things = { items: [], stashed: own ? own.stashed.concat(own.items).filter(id => !had.includes(id)) : [] };
        if (!up.length) continue;
        for (const id of had) {
          let to = null, gain = 0;
          for (const p of up) {
            const t = this.neighbourThings(ov, p); if (!t) continue;
            const was = worth(p); t.items.push(id); const g = worth(p) - was; t.items.pop();
            if (g > gain + 1e-9) { gain = g; to = p; }
          }
          const t = (to || up[0]).things; if (!t) continue;
          (to ? t.items : t.stashed).push(id); moved++;
        }
      }
      return moved;
    },

    bringTheirThings(vid, face) {
      const p = this.vpOf ? this.vpOf(vid) : null, own = face && face.things;
      if (!p || p.id !== vid || !own) return false;
      const keep = l => (l || []).filter(x => { const d = this._thingDef(idOf(x)); return !d || d.class === 'sentimental'; });
      p.items = own.items.concat(keep(p.items));
      p.stashed = own.stashed.concat(keep(p.stashed));
      p.fullPool = p.items.concat(p.stashed); // what they once chose from is what they came with
      if (S.equipment) S.equipment.autoEquip(p, this.data.items);
      return true;
    },
  });

  // Whoever leaves a village for Haven brings what they own there.
  const face = G._migFace;
  if (typeof face !== 'function') warn('no _migFace', '');
  else G._migFace = function (ov) {
    const p = face.apply(this, arguments);
    if (p) this.neighbourThings(ov, p);
    return p;
  };
  // And whoever leaves Haven for a village takes theirs.
  const lands = G.migrantLands;
  if (typeof lands !== 'function') warn('no migrantLands', '');
  else G.migrantLands = function (person) {
    const dest = lands.apply(this, arguments), ov = dest && (this.state.otherVillages || []).find(o => o && o.id === dest), last = ov && Array.isArray(ov.roster) ? ov.roster[ov.roster.length - 1] : null;
    if (last && last.fromHaven && person && person.things && last.name === (person.name || 'A stranger')) last.things = { items: this._ownThings(person.things.items), stashed: this._ownThings(person.things.stashed) };
    return dest;
  };
})();
