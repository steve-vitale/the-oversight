/* Bot players for Seasons. They answer the same decisions a person does, through
 * the same options. "read" is how well the bot reads an unknown tell (a person
 * reading the tell text); a known Codex entry or a hunch is used as shown. */
'use strict';
const kit = require('./kit');
const S = kit.load();
const R = S.rng;

const pctOf = d => { const m = /(\d+)%/.exec(d || ''); return m ? +m[1] / 100 : 0; };

function makeBot(name, cfg, seed) {
  const bot = { rng: R.seedFrom(name + ':' + seed) };
  const roll = p => R.chance(bot, p);
  const pick = list => list[R.int(bot, 0, list.length - 1)];
  const byId = (en, id) => en.find(o => o.id === id);
  const first = (en, ...ids) => { for (const id of ids) { const o = byId(en, id); if (o) return o.id; } return null; };

  const K = {
    contestant(st, en) { return en.slice().sort((a, b) => sum(b.stats) - sum(a.stats))[0].id; },
    card(st, en) {
      const y = st.you, hm = S.build.hpMax(st), hpf = y.hp / hm;
      const mouths = S.world.mouths(st);
      const cards = en.filter(o => o.card);
      const score = o => {
        const c = o.card;
        let s = 0;
        const meals = c.meals ? (c.meals[0] + c.meals[1]) / 2 : 0;
        const need = st.stores < mouths * 1.5 ? 1.6 : st.stores > mouths * 2 ? 0.3 : 1;
        s += meals * need;
        s += (c.xp || 0) * 0.5;
        if (c.type === 'rest') s += hpf < 0.5 ? 12 : hpf < 0.75 ? 4 : -2;
        if (c.type === 'counter') s += hpf > 0.6 ? 8 : 0;
        if (c.fight) s -= (c.danger || 1) * (hpf < 0.5 ? 6 : hpf < 0.75 ? 2 : 0.3);
        if (c.type === 'stranger') s += 3;
        if (c.type === 'scout') s += 2;
        return s + R.next(bot) * cfg.noise;
      };
      return cards.sort((a, b) => score(b) - score(a))[0].id;
    },
    companion(st, en) { return en[0].id; },
    stalk(st, en) {
      if (byId(en, 'slow') && st.slot === 'am') return 'slow';
      if (byId(en, 'fast')) return st.slot === 'pm' && st.you.hp > S.build.hpMax(st) * 0.6 ? 'fast' : 'slow';
      const v = o => pctOf(o.detail) * (o.id === 'snare' ? 0.55 : 1) - (o.id === 'rush' && st.you.hp < S.build.hpMax(st) * 0.4 ? 0.3 : 0);
      return en.slice().sort((a, b) => v(b) - v(a))[0].id;
    },
    fight(st, en) { return fight(st, en); },
    hunger(st, en) {
      if (cfg.dark && byId(en, 'exile')) return 'exile';
      const safe = en.filter(o => o.id !== 'pick' && o.id !== 'exile' && !/could die/.test(o.detail || ''));
      const calm = safe.filter(o => !/walk out/.test(o.detail));
      const pool = calm.length ? calm : safe;
      if (pool.length) return (pool.find(o => o.id === (st.you.weak ? 'spread' : 'vol')) || pool[0]).id;
      return byId(en, 'exile') ? 'exile' : en[0].id;
    },
    hungerPick(st, en) { return en[0].id; },
    supper(st, en) {
      if (byId(en, 'harvest')) return 'harvest';
      const y = st.you, hm = S.build.hpMax(st), fm = S.build.fuelMax(st);
      const big = (st.day - (st.ep - 1) * 5 === 5) || st.day >= st.lastDay - 1;
      const spare = st.stores - S.world.mouths(st) * (big ? 0.2 : cfg.reserve);
      if (y.hp < hm * 0.55 && spare >= 1) return first(en, spare >= 2 ? 'hp2' : 'hp1', 'hp1') || 'keep';
      if (y.fuel < fm && spare >= 1) {
        const n = Math.min(3, fm - y.fuel, Math.floor(spare));
        if (n >= 1 && byId(en, 'fuel' + n)) return 'fuel' + n;
      }
      if (y.hp < hm * 0.8 && spare >= 2) return first(en, 'hp1') || 'keep';
      return 'keep';
    },
    levelup(st, en) {
      const y = st.you;
      if (y.wits < 4) return 'wits';
      if (y.body <= y.nerve + 1) return 'body';
      if (y.nerve < 4) return 'nerve';
      return y.lvl % 3 === 0 ? 'wits' : 'body';
    },
    draft(st, en) {
      const real = en.filter(o => /^d\d/.test(o.id));
      if (!real.length) return 'skip';
      const v = o => {
        let s = R.next(bot) * cfg.noise;
        const t = (o.tags || []).join(' ');
        if (/completes/.test(t)) s += 6;
        if (/payoff/.test(t)) s += 5;
        if (/RARE/.test(t)) s += 4;
        if (/off-path/.test(t)) s += 1;
        const m = /(\d)→(\d)\/4/.exec(t);
        if (m) s += +m[1] * 1.5;
        if (/^Sharpen/.test(o.label)) s += 2;
        return s;
      };
      const best = real.sort((a, b) => v(b) - v(a))[0];
      if (cfg.reroll && byId(en, 'reroll') && v(best) < 3) return 'reroll';
      return best.id;
    },
    succession(st, en) { return en[0].id; },
    love(st, en) { return first(en, 'favor', 'ability', 'person') || en[0].id; },
    sponsor(st, en) { return en[0].id; },
    box(st, en) {
      const mouths = S.world.mouths(st);
      if (st.stores < mouths) return 'meals';
      if (/Lantern/.test(en[0].label)) return 'gear';
      return 'draft';
    },
    stranger(st, en) {
      const w = byId(en, 'welcome');
      if (cfg.dark && roll(0.5)) return 'rob';
      if (w && pctOf(w.detail) >= 0.5 && !/lying/.test(w.detail) && st.stores >= S.world.mouths(st)) return 'welcome';
      return 'trade';
    },
    event(st, en) {
      const hpf = st.you.hp / S.build.hpMax(st);
      if (byId(en, 'fight')) return hpf > 0.7 ? 'fight' : 'no';
      if (byId(en, 'go')) return hpf > 0.6 ? 'go' : 'send';
      if (byId(en, 'eat')) return hpf > 0.5 ? 'eat' : 'pass';
      if (byId(en, 'honest')) return cfg.dark ? 'cruel' : 'honest';
      if (byId(en, 'search')) return cfg.dark ? 'search' : 'trust';
      if (byId(en, 'nerve')) return 'nerve';
      return en[0].id;
    },
    table(st, en) { return en.slice().sort((a, b) => pctOf(b.detail) - pctOf(a.detail))[0].id; },
  };

  function fight(st, en) {
    const F = st.fight, n = F.next, y = st.you;
    const shown = S.combat.shownAnswer(st);
    const hm = S.build.hpMax(st), hpf = y.hp / hm;
    if (shown.kind === 'retreat') return hpf > 0.5 ? 'chase' : 'letgo';
    if (byId(en, 'love') && cfg.offer) return 'love';
    if (byId(en, 'handle') && y.hp > hm * 0.45) return 'handle';
    // Use a damage ability on an Opening; a read ability on the unknown.
    const abil = en.filter(o => o.ability);
    const effect = o => S.build.effectOf(o.id.slice(3), (y.abilities.find(h => h.id === o.id.slice(3)) || {}).lvl);
    if (cfg.abilities) {
      if (F.open > 0) {
        const dmg = abil.find(o => ['damage', 'multi', 'execute', 'gamble', 'drain'].includes(effect(o).combat.op));
        if (dmg) return dmg.id;
      }
      if ((shown.kind === 'unknown' || shown.kind === 'variant') && n.dmg) {
        const rd = abil.find(o => ['read', 'answer'].includes(effect(o).combat.op));
        if (rd) return rd.id;
      }
      if (hpf < 0.4) {
        const h = abil.find(o => ['heal', 'shield', 'armor', 'weaken', 'stun'].includes(effect(o).combat.op));
        if (h) return h.id;
      }
    }
    if (byId(en, 'verb') && (F.kind !== 'common' || hpf < 0.4)) return 'verb';
    if (shown.kind === 'setup') return (F.open > 0 || !cfg.reads) ? 'strike' : (roll(0.5) && byId(en, 'read') ? 'read' : 'strike');
    if (shown.kind === 'jab') return hpf < 0.35 ? 'brace' : 'strike';
    if (byId(en, 'flee') && hpf < cfg.fleeAt && F.foe.hp > F.foe.max * 0.3) return 'flee';
    let want = null;
    if (shown.kind === 'known' || shown.kind === 'hunch') want = shown.answer;
    else if (roll(cfg.read)) want = n.answer;
    if (want && byId(en, want)) return want;
    const guesses = ['dodge', 'brace', 'hold', 'shout', 'strike'].filter(a => byId(en, a) && a !== n.answer);
    return pick(guesses.length ? guesses : en).id || pick(guesses);
  }

  return (st, en, all) => {
    const k = K[st.decision.kind];
    if (!k) throw new Error('bot has no answer for ' + st.decision.kind);
    const id = k(st, en, all);
    if (!en.some(o => o.id === id)) throw new Error('bot chose illegal ' + id + ' for ' + st.decision.kind);
    return id;
  };
}
const sum = o => (o ? o.body + o.wits + o.nerve : 0);

const POLICIES = {
  strong: { offer: true, read: 0.55, noise: 1, reserve: 1.3, abilities: true, reads: true, reroll: true, fleeAt: 0.25 },
  medium: { read: 0.35, noise: 4, reserve: 0.8, abilities: true, reads: false, reroll: false, fleeAt: 0.2 },
  dark: { offer: true, read: 0.55, noise: 1, reserve: 1.3, abilities: true, reads: true, reroll: true, fleeAt: 0.25, dark: true },
};
module.exports = { makeBot, POLICIES };
