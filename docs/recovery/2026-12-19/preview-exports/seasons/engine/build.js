/* Seasons: one level, three stats, the draft, class, synergies, ascension and
 * the gods' final powers. Canon (src/data/godpaths.json): class at 3 abilities of
 * one path (more than any other); ascension = class + a subclass payoff + 4 path
 * abilities + a discovered synergy that uses a path ability. Effects come from
 * seasons/data/ability-effects.json, written from each ability's own text. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;
  const say = (st, t, tone) => S.core.say(st, t, tone);
  const host = (st, t) => S.core.host(st, t);
  const SLOTS = 6;
  const STAT_TEXT = {
    body: 'Body: +5 max HP and +1.5 Strike damage.',
    wits: 'Wits: hunches on unknown tells, better stalks and scouting.',
    nerve: 'Nerve: Shout (4+), strangers listen, the Table\'s social beats.',
  };

  // ---------- numbers ----------
  function effectOf(id, lvl) {
    const a = C().abilities[id];
    if (!a || !a.effect) return null;
    const e = JSON.parse(JSON.stringify(a.effect));
    for (const L of ['2', '3']) {
      if ((lvl || 1) < +L || !e.deep || !e.deep[L]) continue;
      const d = e.deep[L];
      for (const k of Object.keys(d)) {
        if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && e[k] && typeof e[k] === 'object') Object.assign(e[k], d[k]);
        else e[k] = d[k];
      }
    }
    return e;
  }
  function held(st) { return st.you ? st.you.abilities : []; }
  function field(st, op) {
    let t = 0;
    for (const h of held(st)) {
      const e = effectOf(h.id, h.lvl);
      if (e && e.field && e.field.op === op) t += e.field.pct != null ? e.field.pct : e.field.n != null ? e.field.n : 1;
    }
    return t;
  }
  function bender(st, name) {
    for (const h of held(st)) { const e = effectOf(h.id, h.lvl); if (e && e.bender === name) return true; }
    return false;
  }
  function has(st, what, id) { return what === 'gear' ? st.gear.includes(id) : false; }
  function hpMax(st) { return Math.round(30 + st.you.body * 5 + field(st, 'hp_max') + (st.you.asc ? 10 : 0)); }
  function fuelMax(st) { return 3 + (st.you.cls ? 1 : 0) + field(st, 'fuel_max') + (st.you.asc ? 1 : 0) + ((st.flags && st.flags.fuelBonus) || 0); }
  function strike(st) { return Math.round(6 + st.you.body * 1.5 + field(st, 'strike')); }
  function verbPath(st) { return st.you && st.you.asc; }

  // ---------- XP and levels ----------
  const xpNeed = l => 20 + 8 * (l - 1);
  function xpFor(level) { let t = 0; for (let l = 1; l < level; l++) t += xpNeed(l); return t; }
  function gainXp(st, n) { st.you.xp += Math.max(0, Math.round(n)); }
  function pendingLevel(st) { return st.you && st.you.xp >= xpFor(st.you.lvl + 1); }
  function checkLevel(st) {
    if (st.decision || st.fight || st.over || !pendingLevel(st)) return;
    st.you.lvl++;
    st.decision = { kind: 'levelup' };
    host(st, 'LEVEL ' + st.you.lvl + '! The System loves a climber.');
  }

  S.kinds.levelup = {
    options(st) {
      return ['body', 'wits', 'nerve'].map(k => ({ id: k, label: '+1 ' + k[0].toUpperCase() + k.slice(1) + ' (' + st.you[k] + '→' + (st.you[k] + 1) + ')', detail: STAT_TEXT[k] }));
    },
    apply(st, d, opt) {
      const before = hpMax(st);
      st.you[opt.id]++;
      st.you.hp += hpMax(st) - before;
      st.decision = { kind: 'draft', opts: makeDraft(st) };
    },
  };

  // ---------- the draft ----------
  function pathCount(st, path) { return held(st).filter(h => C().abilities[h.id].path === path).length; }
  function completes(st, id) {
    const have = new Set(held(st).map(h => h.id));
    return C().synergies.filter(s => !st.synFound.includes(s.id) && s.requires.includes(id) && s.requires.every(r => r === id || have.has(r)));
  }
  function topPath(st) {
    const c = {};
    for (const h of held(st)) { const p = C().abilities[h.id].path; c[p] = (c[p] || 0) + 1; }
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || st.you.lean;
  }
  function makeDraft(st) {
    const have = new Set(held(st).map(h => h.id));
    const pool = Object.values(C().abilities).filter(a => a.effect && st.aired.includes(a.path) && !have.has(a.id));
    const out = [];
    const take = (list, wf, tag) => {
      const avail = list.filter(a => !out.some(o => o.id === a.id));
      if (!avail.length) return;
      const a = R().weighted(st, avail, wf);
      out.push(Object.assign({ id: a.id }, tag || {}));
    };
    if (held(st).length < SLOTS) {
      const w = a => {
        let x = 1 + pathCount(st, a.path) * 1.2;
        if (a.path === st.you.lean) x *= 1.6;
        if (completes(st, a.id).length) x *= 4;
        if (a.payoffOf && pathCount(st, a.path) < 2) x *= 0.3;
        return x;
      };
      if (!held(st).length) take(pool.filter(a => a.path === st.you.lean && !a.payoffOf), () => 1);
      while (out.length < 2) { const n = out.length; take(pool, w); if (out.length === n) break; }
      // The rare: once an Episode, maybe, a rule-bender.
      let rare = false;
      if (!st.rareShown) {
        st.rareShown = true;
        const benders = pool.filter(a => a.effect.bender && !out.some(o => o.id === a.id));
        if (benders.length && R().chance(st, 1 / 3)) { take(benders, () => 1, { rare: true }); rare = true; }
      }
      // One off-path card, a tier stronger, so straying is a real option.
      if (!rare) {
        const tp = topPath(st);
        take(pool.filter(a => a.path !== tp), () => 1, { offPath: true, lvl: 2 });
      }
    }
    // Sharpen what you have.
    const sharpen = held(st).filter(h => h.lvl < 3).sort((a, b) => b.uses - a.uses).slice(0, 2).map(h => ({ id: h.id, sharpen: true }));
    return out.concat(sharpen);
  }

  function draftLabel(st, o) {
    const a = C().abilities[o.id];
    const path = C().paths[a.path];
    if (o.sharpen) {
      const h = held(st).find(x => x.id === o.id);
      const now = effectOf(o.id, h.lvl), next = effectOf(o.id, h.lvl + 1);
      return { label: 'Sharpen ' + a.name + ' → L' + (h.lvl + 1), detail: next.text + (JSON.stringify(now) === JSON.stringify(next) ? '' : ' (was: ' + now.text + ')'), path: path.name };
    }
    const e = effectOf(o.id, o.lvl || 1);
    const c = pathCount(st, a.path);
    const tags = [path.name + ' ' + c + '→' + (c + 1) + '/4'];
    const syn = completes(st, o.id);
    if (syn.length) tags.push('completes ' + syn.map(s => s.name).join(', '));
    if (a.payoffOf) tags.push('payoff');
    if (o.rare) tags.push('RARE');
    if (o.offPath) tags.push('off-path, starts L2');
    return { label: a.name, detail: e.text, tags, path: path.name };
  }

  S.kinds.draft = {
    options(st, d) {
      const opts = d.opts.map((o, i) => Object.assign({ id: 'd' + i }, draftLabel(st, o)));
      if (st.rerolls > 0) opts.push({ id: 'reroll', label: 'Reroll (' + st.rerolls + ' left this Episode)', minor: true });
      opts.push({ id: 'skip', label: 'Skip', minor: true });
      return opts;
    },
    apply(st, d, opt) {
      if (opt.id === 'reroll') { st.rerolls--; st.decision = { kind: 'draft', opts: makeDraft(st) }; return; }
      if (opt.id === 'skip') { recompute(st); return; }
      const o = d.opts[+opt.id.slice(1)];
      const a = C().abilities[o.id];
      if (o.sharpen) {
        const h = held(st).find(x => x.id === o.id);
        h.lvl = Math.min(3, h.lvl + 1);
        say(st, a.name + ' sharpens to level ' + h.lvl + '.');
      } else {
        st.you.abilities.push({ id: o.id, lvl: o.lvl || 1, uses: 0 });
        say(st, 'New power: ' + a.name + '. ' + effectOf(o.id, o.lvl || 1).text);
      }
      recompute(st);
    },
  };

  // ---------- class, synergy, ascension ----------
  function recompute(st) {
    const y = st.you;
    // Synergies discovered: both abilities deepen.
    const have = new Set(held(st).map(h => h.id));
    for (const s of C().synergies) {
      if (st.synFound.includes(s.id) || !s.requires.every(r => have.has(r))) continue;
      st.synFound.push(s.id);
      for (const h of held(st)) if (s.requires.includes(h.id)) h.lvl = Math.min(3, h.lvl + 1);
      host(st, (s.discovery || '').replace(/^"|"$/g, '') + ' SYNERGY: ' + s.name + '. Both powers deepen.');
    }
    // Class: 3 of one path, strictly more than any other.
    const counts = {};
    for (const h of held(st)) { const p = C().abilities[h.id].path; counts[p] = (counts[p] || 0) + 1; }
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const [tp, tc] = sorted[0] || [null, 0];
    const second = sorted[1] ? sorted[1][1] : 0;
    if (tp && tc >= 3 && tc > second) {
      const path = C().paths[tp];
      const subs = Object.values(path.subclasses).map(sc => ({ sc, n: held(st).filter(h => sc.members.includes(h.id)).length, pay: have.has(sc.payoff) }));
      subs.sort((a, b) => b.n - a.n || (b.pay ? 1 : 0) - (a.pay ? 1 : 0));
      const sub = subs[0].sc;
      const name = sub.name + ' of ' + path.god.name;
      if (!y.cls || y.cls.name !== name) {
        const first = !y.cls;
        y.cls = { path: tp, sub: sub.id, name };
        host(st, (first ? 'CLASS UNLOCKED! ' : 'RECLASSIFIED! ') + y.name + ' is now ' + name + '. ' + (sub.fantasy || ''));
        if (first) S.show.achieve(st, 'classed');
      }
    } else if (y.cls && !(tc >= 3 && tc > second)) y.cls = null;
    // Ascension: class + a payoff of the path + 4 path abilities + a found synergy using a path ability.
    if (y.cls && !y.asc) {
      const P = y.cls.path, path = C().paths[P];
      const payoff = Object.values(path.subclasses).some(sc => have.has(sc.payoff));
      const n = held(st).filter(h => C().abilities[h.id].path === P).length;
      const syn = st.synFound.some(id => { const s = C().synergies.find(x => x.id === id); return s && s.requires.some(r => C().abilities[r] && C().abilities[r].path === P); });
      if (payoff && n >= 4 && syn) {
        y.asc = P;
        const g = path.god;
        host(st, '✨ ASCENSION! ' + y.name + ' becomes ' + g.name + '. ' + (g.fantasy || '') + ' New power: ' + g.verb + '. Weakness: ' + g.weakness);
        S.show.achieve(st, 'god');
        st.telemetry.ascendDay = st.day;
      }
    }
    y.hp = Math.min(y.hp, hpMax(st));
    y.fuel = Math.min(y.fuel, fuelMax(st));
  }

  // ---------- abilities in a fight ----------
  function useAbility(st, id) {
    const h = held(st).find(x => x.id === id);
    const e = effectOf(id, h.lvl);
    const F = st.fight, y = st.you, c = e.combat;
    const freeRead = c.op === 'read' && bender(st, 'read_free') && F.readFree;
    if (freeRead) F.readFree = false; else y.fuel -= e.fuel;
    h.uses++;
    if (h.uses === 6 && h.lvl < 2) { h.lvl = 2; say(st, C().abilities[id].name + ' deepens with use (L2).'); }
    const name = C().abilities[id].name;
    const scale = c.scale ? y[c.scale] || 0 : 0;
    const r = {};
    switch (c.op) {
      case 'damage': r.dmg = (c.n || 10) + scale; break;
      case 'multi': r.dmg = (c.n || 5) * (c.hits || 2); break;
      case 'drain': r.dmg = c.n || 10; heal(st, Math.round((c.n || 10) / 2)); break;
      case 'open': F.open = 2; r.noOpen = true; break;
      case 'stun': r.cancel = true; if (bender(st, 'stun_open')) F.open = 2; break;
      case 'read': F.revealedNow = true; F.revealed = Math.max(0, (c.n || 2) - 1); r.free = true; break;
      case 'armor': F.armor += c.n || 4; break;
      case 'heal': heal(st, c.n || 12); break;
      case 'heal_all': heal(st, c.n || 8); for (const id2 of F.companions) { const p = st.people.find(x => x.id === id2); if (p && p.hurt && p.alive) { p.hurt = 0; say(st, p.name + ' is back up.'); } } break;
      case 'shield': F.shield = true; break;
      case 'bleed': F.bleed = { n: c.n || 4, turns: c.turns || 3 }; break;
      case 'execute': r.dmg = F.foe.hp <= F.foe.max * (c.pct || 25) / 100 ? F.foe.hp : 6; r.noOpen = F.foe.hp <= F.foe.max * (c.pct || 25) / 100; break;
      case 'weaken': F.weaken = Math.min(70, F.weaken + (c.pct || 25)); break;
      case 'rally': for (const id2 of F.companions) { const p = st.people.find(x => x.id === id2); if (p && p.alive && !p.hurt) r.dmg = (r.dmg || 0) + (c.n || 6); } r.noOpen = true; break;
      case 'answer': r.answer = c.as || 'brace'; break;
      case 'gamble': r.dmg = R().int(st, c.lo || 0, c.hi || 30); break;
      default: break;
    }
    say(st, 'You use ' + name + '.');
    return r;
  }
  function heal(st, n) {
    const y = st.you, m = hpMax(st);
    const over = y.hp + n - m;
    y.hp = Math.min(m, y.hp + n);
    if (over > 0 && bender(st, 'overheal_armor') && st.fight) st.fight.armor += Math.ceil(over / 3);
    say(st, '+' + n + ' HP.');
  }

  // ---------- the gods' final powers ----------
  const IN_FIGHT = ['brawler', 'shieldbearer', 'hunter', 'caregiver', 'drifter', 'explorer', 'socialite', 'miser'];
  function verbInFight(st) {
    const v = verbPath(st), F = st.fight;
    if (!IN_FIGHT.includes(v)) return false;
    if (v === 'caregiver' && !st.deaths.length) return false;
    if (v === 'brawler' && F && !F.wounds) return false;
    if (v === 'miser' && (st.you.verbUsed['day' + st.day] || st.stores < (F ? F.foe.wave * 2 : 2))) return false;
    return true;
  }
  function verbText(st) {
    const F = st.fight;
    switch (verbPath(st)) {
      case 'brawler': return 'Return every wound this fight ×3: ' + (F ? F.wounds * 3 : 0) + ' damage. No cap.';
      case 'shieldbearer': return 'Take the shown attack on yourself and turn it to armor.';
      case 'hunter': return 'Choose the Terms: it doesn\'t get this attack, and you get an Opening.';
      case 'caregiver': return 'Raise an Echo of the dead to fight beside you' + (st.deaths.length ? '.' : ' (no dead to raise).');
      case 'drifter': return 'Phase Out: this attack and the next pass through you; Opening.';
      case 'explorer': return 'No Lies: every tell this fight shows its true answer; Opening.';
      case 'socialite': return 'Speak and Be Heard: it hesitates for two turns.';
      case 'miser': return 'Name Your Price: pay ' + (F ? F.foe.wave * 2 : 2) + ' meals and it leaves (once per day).';
      default: return '';
    }
  }
  function useVerb(st) {
    const F = st.fight, y = st.you;
    const god = C().paths[y.asc].god;
    host(st, '✨ ' + god.verb.toUpperCase() + '!');
    switch (y.asc) {
      case 'brawler': return { dmg: F.wounds * 3 };
      case 'shieldbearer': { const d = F.next.dmg ? F.next.dmg[1] : 8; F.armor += Math.round(d / 3); return { cancel: true }; }
      case 'hunter': F.open = 2; return { cancel: true };
      case 'caregiver': {
        if (!st.deaths.length) return {};
        const echo = st.deaths[st.deaths.length - 1];
        F.echo = echo.name;
        F.bleed = { n: 8 + y.nerve, turns: 6 };
        say(st, 'The Echo of ' + echo.name + ' stands up beside you.');
        return {};
      }
      case 'drifter': F.open = 2; F.phase2 = true; return { cancel: true };
      case 'explorer': F.open = 2; F.revealed = 20; F.revealedNow = true; return { perfect: true };
      case 'socialite': F.stunnedTurns = 2; st.side -= 1; return { cancel: true };
      case 'miser': {
        if (y.verbUsed['day' + st.day]) { say(st, 'The second monster doesn\'t haggle.'); return {}; }
        const price = F.foe.wave * 2;
        if (st.stores < price) { say(st, 'You can\'t afford its price.'); return {}; }
        y.verbUsed['day' + st.day] = true;
        st.stores -= price;
        F.foe.hp = 0;
        say(st, F.foe.name + ' takes ' + price + ' meals and walks away.');
        return {};
      }
      default: return {};
    }
  }

  // The core asks this before advancing: level-ups land at calm moments, never mid-fight.
  S.hooks = (S.hooks || []).concat([st => checkLevel(st)]);

  S.build = { effectOf, field, bender, has, hpMax, fuelMax, strike, verbPath, xpNeed, xpFor, gainXp, checkLevel, pendingLevel,
    recompute, useAbility, verbInFight, verbText, useVerb, makeDraft, pathCount, topPath, completes, SLOTS, heal };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
