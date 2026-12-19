/* Seasons: combat is reading the tell.
 * Each turn the monster shows the authored tell of its next attack; you answer
 * (strike / dodge / brace / hold / shout / offer, an ability, your god's verb,
 * or flee). A perfect answer takes no damage and opens it up (Opening: your
 * next Strike or damage ability x2, until the end of your next turn). Jabs have
 * no perfect answer; setups are free turns; retreats are a choice. Damage is
 * exact and shown: no hidden misses. Learning an answer needs a perfect read. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;
  const say = (st, t, tone) => S.core.say(st, t, tone);
  const host = (st, t) => S.core.host(st, t);
  const B = () => S.build;
  const W = () => S.world;

  const HP_WAVE = [0, 30, 40, 52, 65, 80, 100];
  const BIG_WAVE = [0, 11, 14, 18, 23, 28, 34];
  const JAB_WAVE = [0, 5, 6, 8, 10, 12, 14];
  const ANSWERS = ['strike', 'dodge', 'brace', 'hold', 'shout', 'offer'];
  const ANSWER_NAME = { strike: 'Strike', dodge: 'Dodge', brace: 'Brace', hold: 'Hold', shout: 'Shout', offer: 'Offer food' };
  const MAX_TURNS = 14;

  const mon = id => C().monsters.find(m => m.id === id);
  let MEDIAN = null;
  function medians() {
    if (MEDIAN) return MEDIAN;
    MEDIAN = {};
    for (let w = 1; w <= 6; w++) {
      const ms = C().monsters.filter(m => m.wave === w);
      const hp = ms.map(m => (Array.isArray(m.hp) ? (m.hp[0] + m.hp[1]) / 2 : m.hp || 50)).sort((a, b) => a - b);
      const dm = ms.flatMap(m => m.attacks.filter(a => a.dmg).map(a => a.dmg[1])).sort((a, b) => a - b);
      MEDIAN[w] = { hp: hp[hp.length >> 1] || 50, dmg: dm[dm.length >> 1] || 15 };
    }
    return MEDIAN;
  }

  function knownShare(st, m) {
    const k = st.codex[m.id] || {};
    const dmgAtks = m.attacks.filter(a => a.dmg && a.answer !== 'jab');
    if (!dmgAtks.length) return 0;
    return dmgAtks.filter(a => k[a.name]).length / dmgAtks.length;
  }

  // ---------- start ----------
  function makeFoe(st, m, kind) {
    const w = Math.max(1, Math.min(6, m.wave));
    const md = medians()[w];
    const rawHp = Array.isArray(m.hp) ? (m.hp[0] + m.hp[1]) / 2 : (m.hp || md.hp);
    const rel = Math.max(0.8, Math.min(1.25, rawHp / md.hp));
    const lvl = st.you.lvl;
    let hp = HP_WAVE[w] * rel * (1 + 0.07 * (lvl - 1)) * (1 + 0.08 * (st.ep - 1));
    let dmul = (1 + 0.035 * (lvl - 1)) * (1 + 0.06 * (st.ep - 1));
    if (kind === 'headliner') { hp *= 1.9; dmul *= 1.12; }
    if (kind === 'finale') { hp = 80 + 11 * lvl; dmul *= 1.2; } // three rounds: a damage check you build toward
    hp = Math.round(hp);
    return { id: m.id, name: m.name, emoji: m.emoji, wave: w, hp, max: hp, dmul, fleeAt: m.fleeAt || 0, cooldowns: {} };
  }

  function start(st, o) {
    const m = mon(o.mon);
    st.fight = {
      kind: o.kind || 'common', foe: makeFoe(st, m, o.kind), card: o.card || null,
      companions: (o.companions || []).filter(Boolean), turn: 0, open: 0, armor: 0, weaken: 0, bleed: null,
      wounds: 0, perfects: 0, shield: false, revealed: 0, hunchUsed: false, verbUsed: false, stunned: false,
      variantSeen: {}, readFree: true, sellUsed: false, offered: false, round: 0, log: [],
    };
    st.telemetry.fights++;
    if (st.flags.nextOpen) { st.fight.open = 2; st.flags.nextOpen = false; }
    if (o.kind === 'headliner') st.telemetry.hpAtHeadliner.push(Math.round(100 * st.you.hp / B().hpMax(st)));
    const share = knownShare(st, m);
    say(st, (o.kind === 'headliner' ? '🎬 HEADLINER: ' : o.kind === 'finale' ? '🏁 ' : '') + m.emoji + ' ' + (share > 0 || o.kind ? m.name : 'Something you have never seen') + '. ' + (m.vibe || ''), 'fight');
    nextAttack(st);
    st.decision = { kind: 'fight' };
  }

  function startHeadliner(st) {
    const guards = W().living(st).filter(p => !p.hurt).sort((a, b) => (b.post === 'guard' ? 2 : 0) + b.body / 5 - ((a.post === 'guard' ? 2 : 0) + a.body / 5)).slice(0, 2).map(p => p.id);
    // What the scouting revealed about the headliner this run.
    const m = mon(st.headliner.id);
    const atks = m.attacks.filter(a => a.dmg);
    st.flags.hlReveal = atks.slice(0, st.headliner.tells).map(a => a.name);
    for (const id of guards) { const g = st.people.find(p => p.id === id); g.bond = (g.bond || 0) + 2; }
    start(st, { mon: st.headliner.id, kind: 'headliner', companions: guards });
    host(st, 'It\'s HEADLINER NIGHT! ' + m.name + ' is at your gate, and ' + (guards.length ? guards.map(id => st.people.find(p => p.id === id).name).join(' and ') + ' stand with you.' : 'you stand alone.'));
  }

  function startFinale(st) {
    const guards = W().living(st).filter(p => !p.hurt).sort((a, b) => b.body - a.body).slice(0, 2).map(p => p.id);
    const id = mon('finale') ? 'finale' : st.headliner.id;
    // You can SEE the finale coming: every tell is shown. It is a test of what you built.
    st.flags.hlReveal = mon(id).attacks.map(a => a.name);
    start(st, { mon: id, kind: 'finale', companions: guards });
    host(st, 'DAY ' + st.lastDay + '. ' + (C().finale ? C().finale.omen : 'The Finale.') + ' ' + (C().finale ? C().finale.hint : ''));
  }

  // ---------- the monster's next move ----------
  function nextAttack(st) {
    const F = st.fight, m = mon(F.foe.id);
    const hpPct = F.foe.hp / F.foe.max;
    let pool = m.attacks.filter(a => (!a.hpBelow || hpPct <= a.hpBelow) && !(F.foe.cooldowns[a.name] > 0));
    if (F.kind !== 'common') pool = pool.filter(a => a.answer !== 'retreat');
    // A monster at its flee point that can retreat will try.
    const retreat = pool.find(a => a.answer === 'retreat');
    if (retreat && hpPct <= Math.max(0.25, F.foe.fleeAt)) { F.next = makeShown(st, retreat); return; }
    pool = pool.filter(a => a.answer !== 'retreat');
    if (!pool.length) pool = m.attacks.filter(a => a.dmg);
    // Don't show the same tell three times running.
    const last2 = F.log.slice(-2).map(x => x.atk);
    if (last2.length === 2 && last2[0] === last2[1]) { const alt = pool.filter(a => a.name !== last2[0]); if (alt.length) pool = alt; }
    const atk = R().weighted(st, pool, a => a.weight || 2);
    F.next = makeShown(st, atk);
  }

  function makeShown(st, atk) {
    const F = st.fight, m = mon(F.foe.id);
    let answer = atk.answer;
    let variant = false;
    const known = !!(st.codex[m.id] && st.codex[m.id][atk.name]);
    // From Episode 3, a known attack may come as a variant: same tell, different answer.
    if (known && st.ep >= 3 && F.kind === 'common' && ANSWERS.includes(answer) && R().chance(st, 0.25)) {
      const alts = ['dodge', 'brace', 'hold', 'strike'].filter(a => a !== answer);
      answer = R().pick(st, alts);
      variant = true;
    }
    let dmg = null;
    if (atk.dmg) {
      const w = F.foe.wave, md = medians()[w];
      const rel = Math.max(0.75, Math.min(1.3, atk.dmg[1] / md.dmg));
      const base = (answer === 'jab' ? JAB_WAVE[w] : BIG_WAVE[w]) * rel * F.foe.dmul;
      dmg = [Math.max(1, Math.round(base * 0.8)), Math.max(2, Math.round(base * 1.1))];
    }
    return { name: atk.name, tell: atk.tell, answer, dmg, hits: atk.hits, variant, known: known && !variant, cooldown: atk.cooldown || 0 };
  }

  // What the player can see about the shown attack's answer.
  function shownAnswer(st) {
    const F = st.fight, n = F.next;
    if (!n) return null;
    if (n.answer === 'jab') return { kind: 'jab', text: 'A plain hit. No perfect answer: trade blows or brace.' };
    if (n.answer === 'setup') return { kind: 'setup', text: 'It isn\'t attacking. A free Strike, or Read its next move.' };
    if (n.answer === 'retreat') return { kind: 'retreat', text: 'It wants to leave.' };
    const noLies = B().verbPath(st) === 'explorer';
    if (n.variant && !noLies && !F.revealedNow) return { kind: 'variant', text: 'You know this tell, but something\'s changed.' };
    if (n.known || F.revealedNow || noLies && n.variant || (F.kind !== 'common' && (st.flags.hlReveal || []).includes(n.name))) return { kind: 'known', answer: n.answer, text: (n.known ? 'Codex: ' : F.revealedNow ? 'You read it: ' : 'Scouted: ') + ANSWER_NAME[n.answer] + '.' };
    if (F.hunch && F.hunch.name === n.name) return { kind: 'hunch', answer: F.hunch.answer, text: 'Hunch: probably ' + ANSWER_NAME[F.hunch.answer] + '.' };
    return { kind: 'unknown', text: 'You have never seen this. Read the tell.' };
  }

  // ---------- options ----------
  function strikeDamage(st) {
    let d = B().strike(st);
    if (st.you.weak) d = Math.round(d * 0.75);
    return d;
  }

  S.kinds.fight = {
    options(st) {
      const F = st.fight, n = F.next, y = st.you;
      const opts = [];
      const comps = F.companions.map(id => st.people.find(p => p.id === id)).filter(p => p && p.alive && !p.hurt);
      const open = F.open > 0;
      const sd = strikeDamage(st) * (open ? 2 : 1);
      if (n.answer === 'retreat') {
        return [{ id: 'chase', label: 'Chase it', detail: 'It takes one free hit at you; full reward.' },
          { id: 'letgo', label: 'Let it go', detail: 'Half the reward. No risk.' }];
      }
      // Handle it: a fully known common fight, one tap, one average hit.
      if (F.turn === 0 && F.kind === 'common' && knownShare(st, mon(F.foe.id)) >= 1) {
        const avg = handleCost(st);
        opts.push({ id: 'handle', label: 'Handle it', detail: 'You know every move. Costs about ' + avg + ' HP.', minor: false });
      }
      opts.push({ id: 'strike', label: 'Strike', detail: sd + ' damage' + (open ? ' (Opening ×2)' : '') });
      if (n.answer === 'setup') opts.push({ id: 'read', label: 'Read it', detail: 'Learn its next move\'s answer.' });
      else {
        opts.push({ id: 'dodge', label: 'Dodge', detail: 'Wrong: half damage' });
        opts.push({ id: 'brace', label: 'Brace', detail: 'Wrong: 40% damage' });
        opts.push({ id: 'hold', label: 'Hold', detail: 'Wrong: full damage' });
        if (y.nerve >= 4 || comps.some(p => p.skills.includes('talk'))) opts.push({ id: 'shout', label: 'Shout', detail: 'Wrong: full damage' });
        if (st.stores > 0) opts.push({ id: 'offer', label: 'Offer food', detail: '1 meal. Wrong: full damage' });
      }
      for (const h of y.abilities) {
        const e = B().effectOf(h.id, h.lvl);
        if (!e || !e.combat) continue;
        const cost = (e.combat.op === 'read' && B().bender(st, 'read_free') && F.readFree) ? 0 : e.fuel;
        const a = C().abilities[h.id];
        opts.push({ id: 'ab:' + h.id, label: a.name + ' (' + cost + ' Fuel)', detail: e.text, ability: true,
          disabled: y.fuel < cost ? 'needs ' + cost + ' Fuel' : null });
      }
      if (y.asc && !F.verbUsed && B().verbInFight(st)) {
        const god = C().paths[y.asc].god;
        opts.push({ id: 'verb', label: '✨ ' + god.verb, detail: B().verbText(st), verb: true });
      }
      if (B().bender(st, 'sell_out') && !F.sellUsed && st.stores >= 2 && n.dmg) opts.push({ id: 'sell', label: 'Buy a turn (2 meals)', detail: 'The shown attack misses.' });
      if (F.kind === 'common') opts.push({ id: 'flee', label: 'Flee', detail: 'Take this hit, lose the reward.', minor: true });
      if (F.kind === 'finale' && !F.offered) opts.push({ id: 'love', label: 'Feed it something you love', detail: 'Once. It eats a third of itself on what you give.' });
      return opts;
    },
    apply(st, d, opt) { act(st, opt.id); },
  };

  function handleCost(st) {
    const m = mon(st.fight.foe.id);
    const big = m.attacks.filter(a => a.dmg).length ? BIG_WAVE[st.fight.foe.wave] * st.fight.foe.dmul : 8;
    return Math.round(big * 0.9);
  }

  // ---------- resolution ----------
  function act(st, id) {
    const F = st.fight, n = F.next, y = st.you;
    F.revealedNow = false;
    if (id === 'love') { st.decision = { kind: 'love' }; return; }
    if (id === 'handle') {
      const cost = handleCost(st);
      hurtYou(st, cost, 'handled it');
      st.telemetry.auto++;
      if (st.over || !st.fight) return;
      F.foe.hp = 0;
      say(st, 'You handle it the way the Codex says. −' + cost + ' HP.');
      return win(st);
    }
    if (n.answer === 'retreat') {
      if (id === 'letgo') { say(st, F.foe.name + ' slinks off. You let it.'); return win(st, 0.5); }
      const d = Math.round(BIG_WAVE[F.foe.wave] * F.foe.dmul);
      hurtYou(st, d, F.foe.name + ' turned on you');
      if (st.over || !st.fight) return;
      say(st, 'You run it down. It turns once (−' + d + ' HP), and that\'s the end of it.');
      F.foe.hp = 0;
      return win(st);
    }
    F.turn++;
    let answer = null, dealt = 0, ability = null, cancel = false, perfectForced = false;
    const useOpen = () => { if (F.open > 0) { F.open = 0; F.usedOpen = true; return 2; } return 1; };

    if (id === 'flee') {
      landAttack(st, n, 'none');
      if (st.over || !st.fight) return;
      say(st, 'You run. ' + F.foe.name + ' lets you go.');
      st.fight = null;
      return afterFight(st, false);
    }
    if (id === 'sell') { F.sellUsed = true; st.stores -= 2; cancel = true; say(st, 'You pay the market 2 meals. The attack never lands.'); }
    else if (id === 'verb') { F.verbUsed = true; const r = B().useVerb(st); cancel = !!r.cancel; dealt += r.dmg || 0; if (r.perfect) perfectForced = true; }
    else if (id.startsWith('ab:')) {
      ability = id.slice(3);
      const r = B().useAbility(st, ability);
      if (r.free) { F.turn--; st.decision = { kind: 'fight' }; return; } // Read: see the answer, then answer
      if (r.cancel) cancel = true;
      if (r.answer) { answer = r.answer; perfectForced = true; }
      if (r.dmg) dealt += Math.round(r.dmg * (r.noOpen ? 1 : useOpen()));
    } else if (id === 'read') {
      F.readNext = true;
      say(st, 'You watch instead of swinging.');
    } else {
      answer = id;
      if (id === 'offer') st.stores = Math.max(0, st.stores - 1);
      if (id === 'strike') dealt += strikeDamage(st) * useOpen();
    }

    // Resolve the shown attack against the answer.
    let perfect = false;
    if (!cancel && n.answer !== 'setup') {
      perfect = perfectForced || (answer && ANSWERS.includes(n.answer) && answer === n.answer);
      if (perfect) {
        F.perfects++; st.telemetry.perfects++;
        // The riposte: reading it right IS the attack. Strike already swung.
        if (answer !== 'strike') { const rip = strikeDamage(st); dealt += rip; F.riposte = rip; }
        const k = st.codex[F.foe.id] = st.codex[F.foe.id] || {};
        if (!k[n.name] && !n.variant) { k[n.name] = 1; st.codexNew++; say(st, '📖 Codex: ' + F.foe.name + ' — ' + n.name + ': ' + ANSWER_NAME[n.answer] + '.', 'codex'); }
        F.open = B().bender(st, 'chain_open') ? 3 : 2; // lasts until the end of your next turn (chain_open: one more)
        if (n.dmg) say(st, 'Perfect read! ' + ANSWER_NAME[n.answer] + ' — ' + F.foe.name + ' is wide open.');
        else say(st, 'Perfect read. It\'s exposed.');
        if (B().bender(st, 'perfect_refund')) y.fuel = Math.min(B().fuelMax(st), y.fuel + 1);
        if (B().bender(st, 'companions_copy')) for (const c of liveComps(st)) dealt += strikeDamage(st);
        S.show.favorFor(st, 'perfect');
      } else if (n.dmg) {
        landAttack(st, n, answer || 'none');
        if (st.over || !st.fight) return;
      }
    } else if (cancel && n.dmg) say(st, 'The ' + n.name + ' never lands.');
    if (n.cooldown) F.foe.cooldowns[n.name] = n.cooldown + 1;

    // Your damage lands.
    if (dealt > 0) dealDamage(st, dealt, id === 'strike' ? 'You strike' : F.riposte && dealt === F.riposte ? 'You counter' : 'It lands');
    F.riposte = 0;
    // Companions act.
    if (F.foe.hp > 0) companionsAct(st, perfect);
    // Bleed.
    if (F.bleed && F.foe.hp > 0) {
      dealDamage(st, F.bleed.n, 'It bleeds');
      if (B().bender(st, 'bleed_is_wound')) F.wounds += F.bleed.n;
      if (--F.bleed.turns <= 0) F.bleed = null;
    }
    if (F.foe.hp <= 0) return win(st);
    // Openings expire at the end of your next turn.
    if (!perfect && F.open > 0) F.open--;
    F.usedOpen = false;
    for (const k of Object.keys(F.foe.cooldowns)) F.foe.cooldowns[k]--;
    F.log.push({ atk: n.name, ans: answer || id, perfect });
    if (F.kind === 'finale') {
      F.round++;
      if (F.round >= 3 && F.foe.hp > 0) { say(st, 'Three rounds. It is still here. It ends you.', 'death'); return S.show.endRun(st, false, 'The Finale ended ' + y.name + ' on day ' + st.day + '. The Table stays empty.', 'the Finale'); }
    }
    if (F.turn >= MAX_TURNS) { say(st, F.foe.name + ' loses interest and leaves.'); return win(st, 0.5); }
    nextAttack(st);
    const pause = (name, tell) => { F.next = { name, tell, answer: 'setup', dmg: null, hits: 'one', variant: false, known: true, cooldown: 0 }; };
    if (F.stunnedTurns > 0) { F.stunnedTurns--; pause('Hesitates', 'It hesitates, the words still ringing in it.'); }
    else if (F.phase2) { F.phase2 = false; pause('Passes through', 'Its next blow goes through the place you almost are.'); }
    if (F.readNext) { F.revealedNow = true; F.readNext = false; }
    if (F.revealed > 0) { F.revealedNow = true; F.revealed--; }
    maybeHunch(st);
    st.decision = { kind: 'fight' };
  }

  function maybeHunch(st) {
    const F = st.fight, n = F.next;
    if (F.hunchUsed || !ANSWERS.includes(n.answer) || n.known || F.revealedNow) return;
    const wits = st.you.wits + (liveComps(st).some(p => p.skills.includes('scout')) ? 2 : 0);
    if (wits < 4) return;
    F.hunchUsed = true;
    const p = Math.min(0.85, 0.5 + 0.05 * wits);
    const right = R().chance(st, p);
    F.hunch = { name: n.name, answer: right ? n.answer : R().pick(st, ANSWERS.slice(0, 4).filter(a => a !== n.answer)) };
  }

  function liveComps(st) {
    return st.fight.companions.map(id => st.people.find(p => p.id === id)).filter(p => p && p.alive && !p.hurt);
  }

  function landAttack(st, n, answer) {
    const F = st.fight;
    if (!n.dmg) return;
    let dmg = R().range(st, n.dmg);
    let mult = 1;
    if (n.answer === 'jab') mult = answer === 'brace' ? 0.4 : 1;
    else if (answer === 'dodge') mult = 0.5;
    else if (answer === 'brace') mult = 0.4;
    dmg = Math.round(dmg * mult * (1 - F.weaken / 100));
    dmg = Math.max(0, dmg - F.armor);
    // A Guard companion steps in front of one big hit per fight.
    const guard = !F.intercepted && n.answer !== 'jab' && dmg >= 8 ? liveComps(st).find(p => p.post === 'guard' || p.skills.includes('guard')) : null;
    if (guard) {
      F.intercepted = true;
      say(st, guard.name + ' steps in front of the ' + n.name + '.');
      W().hurtPerson(st, guard, n.name);
      return;
    }
    if (dmg > 0) {
      F.wounds += dmg;
      say(st, n.name + ' hits you for ' + dmg + (mult < 1 ? ' (' + (answer === 'dodge' ? 'half' : 'braced') + ')' : '') + '.');
      hurtYou(st, dmg, n.name);
    } else say(st, 'You take the ' + n.name + ' on your armor.');
    if (!st.fight) return;
    // Bursts catch companions.
    if (n.hits === 'all' && !F.shield) for (const p of liveComps(st)) if (R().chance(st, 0.4)) W().hurtPerson(st, p, n.name);
    F.shield = false;
  }

  function dealDamage(st, n, what) {
    const F = st.fight;
    n = Math.max(0, Math.round(n));
    F.foe.hp -= n;
    say(st, what + ' for ' + n + '. ' + F.foe.name + ': ' + Math.max(0, F.foe.hp) + '/' + F.foe.max + '.');
  }

  function companionsAct(st, perfect) {
    const F = st.fight;
    for (const p of liveComps(st)) {
      const s = p.skills[0];
      if (s === 'mend' && !F.mendUsed && st.you.hp < B().hpMax(st) * 0.3) {
        F.mendUsed = true; const h = 10 + p.nerve * 2;
        st.you.hp = Math.min(B().hpMax(st), st.you.hp + h);
        say(st, p.name + ' patches you mid-fight: +' + h + ' HP.');
        continue;
      }
      const d = Math.round((s === 'hunt' || s === 'guard' ? 3 + p.body : 2 + Math.floor(p.body / 2)) + B().field(st, 'companion'));
      if (F.foe.hp > 0) dealDamage(st, d, p.name + ' hits');
    }
  }

  function hurtYou(st, n, cause) {
    st.you.hp -= n;
    if (st.you.hp <= 0) youDie(st, cause);
  }

  // ---------- endings ----------
  function win(st, share) {
    const F = st.fight;
    share = share == null ? 1 : share;
    const xp = Math.round((5 + 4 * F.foe.wave + 2 * F.perfects) * (F.kind === 'headliner' ? 2.5 : F.kind === 'finale' ? 3 : 1) * share);
    st.telemetry.fightTurns.push(F.turn);
    say(st, (share < 1 ? '' : '🏆 ') + F.foe.name + (share < 1 ? ' is gone.' : ' is down.') + ' +' + xp + ' XP.', 'win');
    B().gainXp(st, xp);
    if (B().bender(st, 'execute_spread') && share === 1) st.flags.nextOpen = true;
    S.show.favorFor(st, F.kind === 'common' ? 'fight' : 'headliner');
    const kind = F.kind, card = F.card;
    st.fight = null;
    if (kind === 'headliner') {
      st.headlinersBeaten++;
      host(st, 'The crowd ROARS. ' + mon(st.headliner.id).name + ' is done. Your sponsor wants to celebrate.');
      if (st.mode === 'pilot') return S.show.endPilot(st, true);
      return S.show.box(st);
    }
    if (kind === 'finale') { st.phase = 'table'; return; }
    if (share === 1) W().cardWon(st, card);
    afterFight(st, true);
  }

  function afterFight(st) {
    if (st.over) return;
    B().checkLevel(st);
    W().endSlot(st);
  }

  // When you die: Phoenix, or a villager's body, or the end.
  function youDie(st, cause) {
    const y = st.you;
    const live = W().living(st);
    if (B().verbPath(st) === 'survivalist' && y.fuel >= 2 && live.length) {
      const v = R().pick(st, live);
      W().killPerson(st, v, 'burned for the Phoenix');
      y.hp = B().hpMax(st);
      y.fuel = 0;
      host(st, '🔥 PHOENIX! ' + v.name + ' burns, body and all, and ' + y.name + ' crawls out of the ashes whole. The audience screams.');
      return;
    }
    st.deaths.push({ id: y.pid, name: y.name, cause, day: st.day, you: true });
    st.telemetry.deaths = (st.telemetry.deaths || 0) + 1;
    say(st, '💀 ' + y.name + ' died: ' + cause + '.', 'death');
    const F = st.fight;
    st.resume = F ? F.kind : (st.night ? 'night' : 'slot');
    if (F && F.kind === 'headliner') { // the headliner rampages, then leaves
      for (const p of R().sample(st, live, Math.min(2, live.length))) W().hurtPerson(st, p, F.foe.name);
    }
    st.fight = null;
    if (st.resume === 'finale') return S.show.endRun(st, false, 'The Finale took ' + y.name + '. Nobody sits at the Table.', 'the Finale');
    const still = W().living(st);
    if (!still.length) return S.show.endRun(st, false, y.name + ' died with no one left at Haven. The village is lost.', cause);
    st.decision = { kind: 'succession', offer: R().sample(st, still, Math.min(2, still.length)).map(p => p.id) };
  }

  S.kinds.succession = {
    options(st, d) {
      return d.offer.map(id => {
        const p = st.people.find(x => x.id === id);
        const a = p.abil ? C().abilities[p.abil] : null;
        return { id, label: p.name + ', ' + p.job, detail: 'Body ' + p.body + ' · Wits ' + p.wits + ' · Nerve ' + p.nerve + (a ? ' · ' + a.name : '') + ' · ' + p.temperament + ' · starts at level ' + Math.max(p.lvl, st.you.lvl - 2) };
      });
    },
    apply(st, d, opt) {
      const p = st.people.find(x => x.id === opt.id);
      const old = st.you;
      st.people = st.people.filter(x => x.id !== p.id);
      st.you = {
        pid: p.id, name: p.name, age: p.age, job: p.job, skills: p.skills, lean: p.lean,
        body: p.body, wits: p.wits, nerve: p.nerve, lvl: p.lvl, xp: 0, hp: 0, fuel: 0,
        abilities: p.abil ? [{ id: p.abil, lvl: 1, uses: 0 }] : [], cls: null, asc: null, verbUsed: {}, born: st.day,
      };
      // The System keeps the seat warm: the new body starts two levels under the old one,
      // and inherits the old body's best power. Class and godhood die with the body.
      const y = st.you, lvl = Math.max(p.lvl, old.lvl - 2), order = ['body', 'wits', 'nerve'].sort((a, b) => p[b] - p[a]);
      for (let l = p.lvl; l < lvl; l++) y[order[(l - p.lvl) % 3]]++;
      y.lvl = lvl; y.xp = B().xpFor(lvl);
      const best = old.abilities.slice().sort((a, b) => b.lvl - a.lvl || b.uses - a.uses)[0];
      if (best && !y.abilities.some(h => h.id === best.id)) y.abilities.push({ id: best.id, lvl: best.lvl, uses: 0 });
      st.you.hp = B().hpMax(st);
      B().recompute(st);
      st.telemetry.successions = (st.telemetry.successions || 0) + 1;
      host(st, 'NEW BODY, WHO DIS? ' + old.name + ' is gone. You open ' + p.name + '\'s eyes. ' + p.line);
      S.show.achieve(st, 'succession');
      const r = st.resume; st.resume = null;
      if (r === 'headliner') { st.phase = 'nightEnd'; return; }
      if (r === 'night') { st.phase = 'nightEnd'; return; }
      W().endSlot(st);
    },
  };

  // The Finale's offering: what you love most.
  S.kinds.love = {
    options(st) {
      const opts = [];
      const bonded = W().living(st).sort((a, b) => b.bond - a.bond || b.lvl - a.lvl)[0];
      if (bonded) opts.push({ id: 'person', label: 'Give it ' + bonded.name, detail: 'Your closest (' + (bonded.bond || 0) + ' days together). They walk into it. Dark.' });
      const best = st.you.abilities.slice().sort((a, b) => b.lvl - a.lvl)[0];
      if (best) opts.push({ id: 'ability', label: 'Give it ' + C().abilities[best.id].name, detail: 'Your strongest power, gone.' });
      if (st.favor > 0) opts.push({ id: 'favor', label: 'Give it all your Favor (' + st.favor + ')', detail: 'Your sponsor will not forgive this.' });
      opts.push({ id: 'none', label: 'No. Fight it.' });
      return opts;
    },
    apply(st, d, opt) {
      const F = st.fight;
      st.decision = { kind: 'fight' };
      if (opt.id === 'none') return;
      F.offered = true;
      if (opt.id === 'person') { const b = W().living(st).sort((a, c) => c.bond - a.bond || c.lvl - a.lvl)[0]; W().killPerson(st, b, 'fed to the Finale'); st.side -= 1; }
      if (opt.id === 'ability') { const best = st.you.abilities.slice().sort((a, c) => c.lvl - a.lvl)[0]; st.you.abilities = st.you.abilities.filter(h => h !== best); B().recompute(st); }
      if (opt.id === 'favor') st.favor = 0;
      const bite = Math.round(F.foe.max / 3);
      F.foe.hp -= bite;
      say(st, 'It eats what you gave it. −' + bite + ' from the Finale.');
      if (F.foe.hp <= 0) return win(st);
    },
  };

  // What the Finale will ask of you, shown from Episode 4: its HP against your three-round output.
  function finaleForecast(st) {
    const hp = 80 + 11 * st.you.lvl;
    const comps = Math.min(2, W().living(st).filter(p => !p.hurt).length);
    const per = strikeDamage(st) + comps * 7;
    let best = 0;
    for (const h of st.you.abilities) {
      const e = B().effectOf(h.id, h.lvl);
      if (e && e.combat && ['damage', 'multi', 'execute', 'drain', 'gamble'].includes(e.combat.op)) best = Math.max(best, (e.combat.n || 10) * (e.combat.hits || 1));
    }
    const out = Math.round(3 * per + (st.you.fuel >= 1 ? best : 0));
    return { hp, out, offering: Math.round(hp / 3) };
  }
  S.combat = { finaleForecast, start, startHeadliner, startFinale, knownShare, shownAnswer, youDie, mon, strikeDamage, ANSWER_NAME, makeFoe };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
