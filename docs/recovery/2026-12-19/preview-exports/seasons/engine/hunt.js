/* Seasons: a hunt is a stalk of a real animal from the region, not a fight.
 * Two choices with shown odds: how you approach, and how you take it. Noise and
 * failure can draw the predator the card warned about. Food comes from the land;
 * danger comes from monsters. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;
  const say = (st, t, tone) => S.core.say(st, t, tone);
  const BASE = { easy: 0.72, medium: 0.55, hard: 0.4, very_hard: 0.3 };

  function prey(st) { return S.world.region(st).prey.find(p => p.id === st.stalk.prey); }
  function odds(st, take) {
    const k = st.stalk, y = st.you;
    let p = BASE[prey(st).difficulty] || 0.5;
    p += y.wits * 0.03 + S.build.field(st, 'hunt') / 100;
    if (k.comp && k.comp.skills.includes('hunt')) p += 0.15;
    if (k.slow) p += 0.15; else if (k.slow === false) p -= 0.08;
    if (k.bait) p += 0.2;
    if (take === 'snare') p += 0.22;
    if (take === 'rush') p += -0.12 + y.body * 0.035;
    return Math.max(0.05, Math.min(0.95, p));
  }
  const pct = p => Math.round(p * 100) + '%';

  function start(st, card, comp) {
    const bait = st.gear.includes('bait');
    if (bait) st.gear.splice(st.gear.indexOf('bait'), 1);
    st.stalk = { card, prey: card.prey, comp: comp ? { id: comp.id, skills: comp.skills, name: comp.name } : null, slow: null, bait };
    say(st, 'You find sign of ' + prey(st).name + '.' + (bait ? ' The bait is set.' : ''));
    st.decision = { kind: 'stalk', step: 'approach' };
  }

  S.kinds.stalk = {
    options(st, d) {
      if (d.step === 'approach') {
        const opts = [{ id: 'fast', label: 'Move fast', detail: 'Odds lower; noise may draw what else hunts here.' }];
        if (st.slot === 'am') opts.unshift({ id: 'slow', label: 'Slow and downwind', detail: 'Odds +15%, no noise. Takes your afternoon too.' });
        else opts.unshift({ id: 'slow', label: 'Slow and downwind', detail: 'Odds +15%, no noise. Back after dark: no extra meals for you tonight.' });
        return opts;
      }
      return [
        { id: 'shot', label: 'Take the shot', detail: pct(odds(st, 'shot')) + ' · full meat' },
        { id: 'snare', label: 'Set a snare', detail: pct(odds(st, 'snare')) + ' · half the meat' },
        { id: 'rush', label: 'Rush it', detail: pct(odds(st, 'rush')) + ' · full meat · it may kick (Body)' },
      ];
    },
    apply(st, d, opt) {
      const k = st.stalk;
      if (d.step === 'approach') {
        k.slow = opt.id === 'slow';
        st.decision = { kind: 'stalk', step: 'take' };
        return;
      }
      const p = prey(st), card = k.card;
      const ok = R().chance(st, odds(st, opt.id));
      let meals = 0;
      if (ok) {
        meals = R().range(st, card.meals) * (1 + S.build.field(st, 'hunt') / 100);
        if (opt.id === 'snare') meals /= 2;
        S.world.gainMeals(st, meals, 'of ' + p.name);
        S.build.gainXp(st, card.xp);
        S.show.favorFor(st, 'hunt');
      } else {
        say(st, 'The ' + p.name + ' got away.');
        S.build.gainXp(st, 2);
        if (opt.id === 'rush') {
          const kick = 4 + S.world.mouths(st) % 3 + st.ep * 2;
          say(st, 'It kicks you on the way out: −' + kick + ' HP.');
          st.you.hp -= kick;
          if (st.you.hp <= 0) { st.stalk = null; return S.combat.youDie(st, 'a frightened ' + p.name); }
        }
      }
      st.stalk = null;
      // Noise or a wounded animal brings the predator.
      const drawn = card.predator && !S.build.bender(st, 'no_predators') && (k.slow === false || !ok) && R().chance(st, k.slow === false ? 0.7 : 0.4);
      if (k.slow && st.slot === 'am') st.slot = 'pm'; // the slow stalk took the afternoon too
      else if (k.slow) st.flags.lateBack = true; // back after dark: no supper extras
      if (drawn) {
        const m = S.combat.mon(card.predator);
        say(st, 'Something else heard it. ' + m.name + ' comes out of the brush.');
        return S.combat.start(st, { mon: card.predator, card: null, companions: k.comp ? [k.comp.id] : [] });
      }
      S.world.endSlot(st);
    },
  };

  S.hunt = { start, odds };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
