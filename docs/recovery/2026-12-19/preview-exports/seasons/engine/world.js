/* Seasons: the road, the day, the night, the village.
 *
 * A day: dawn (news; raid forecast) -> morning card -> afternoon card -> night
 * (eat, Fuel or HP, raid or headliner, posts, mending, hunger). Episodes are
 * 5 days; the System runs the planet's calendar in fast-forward, so each Episode
 * is one season of the year. Day 5 of each Episode is the headliner at the gate;
 * day 20 is the Finale and the Table. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;
  const say = (st, t, tone) => S.core.say(st, t, tone);
  const host = (st, t) => S.core.host(st, t);

  const EP = 5;
  const RAID_CHANCE = [0, 0.3, 0.4, 0.5, 0.55];
  const RAID_BASE = [[0, 0], [2, 4], [3, 6], [4, 8], [6, 10]];
  const POST_CAP = 0.7; // posts cover at most 70% of upkeep: you feed the village, it doesn't feed itself
  const CARD_INFO = {
    forage: { name: 'Forage', icon: '🌿' }, hunt: { name: 'Hunt', icon: '🦌' }, lair: { name: 'Lair', icon: '🕳️' },
    scavenge: { name: 'Scavenge', icon: '🧰' }, stranger: { name: 'Stranger', icon: '🚶' }, event: { name: 'System Event', icon: '📺' },
    rest: { name: 'Rest', icon: '🛏️' }, scout: { name: 'Scout', icon: '🔭' }, counter: { name: 'Hunt the raiders', icon: '⚔️' },
  };

  // ---------- helpers ----------
  const living = st => st.people.filter(p => p.alive && !p.left);
  const mouths = st => living(st).length + 1;
  const region = st => C().regions.find(r => r.id === st.region);
  function seasonOf(st, ep) {
    const r = region(st);
    return r.seasons[(st.seasonStart + (ep || st.ep) - 1) % r.seasons.length];
  }
  function isBoss(st, ep) { return seasonOf(st, ep).id === region(st).bossSeason; }
  function abundance(st) {
    const r = region(st);
    let a = seasonOf(st).abundance;
    if (isBoss(st)) a *= r.bossPressure.abundance;
    return a;
  }
  function epOf(day) { return Math.ceil(day / EP); }

  // ---------- the Episode road ----------
  const ROAD_POOL = ['forage', 'forage', 'hunt', 'hunt', 'lair', 'lair', 'scavenge', 'stranger', 'event', 'rest', 'scout'];
  function startEpisode(st) {
    st.ep = epOf(st.day);
    st.rerolls = 1;
    st.rareShown = false;
    const days = [];
    const first = (st.ep - 1) * EP + 1;
    const bag = R().sample(st, ROAD_POOL.concat(ROAD_POOL), 10);
    for (let i = 0; i < EP; i++) {
      const day = first + i;
      let a = bag[i * 2], b = bag[i * 2 + 1];
      if (a === b) b = a === 'forage' ? 'hunt' : 'forage';
      if (i === EP - 1 && a !== 'rest' && b !== 'rest') b = 'rest'; // the day before the gate, you may rest
      days.push({ day, cards: [a, b], hidden: i >= 2 && R().chance(st, 0.35) });
    }
    st.road = days;
    // The headliner: a monster of this Episode's wave, named from day one.
    const wave = Math.min(6, st.ep + (st.mode === 'pilot' ? 2 : 1));
    const pool = C().monsters.filter(m => m.wave === wave && m.attacks.some(a => a.dmg));
    const mon = R().pick(st, pool.length ? pool : C().monsters.filter(m => m.wave >= wave - 1));
    st.headliner = { id: mon.id, tells: 1 };
    const s = seasonOf(st);
    const bossLine = isBoss(st) ? ' ' + region(st).bossPressure.line : '';
    if (st.ep > 1 || st.mode === 'pilot' || st.day > 1) {
      host(st, 'EPISODE ' + st.ep + '! The System fast-forwards the planet to ' + s.id.replace('_', ' ') + '.' + bossLine +
        ' Your headliner on day ' + (first + EP - 1) + ': ' + mon.name + '.');
    }
  }

  function roadDay(st, day) { return st.road.find(r => r.day === day); }

  // ---------- cards ----------
  function wildCard(st) {
    return R().pick(st, ['forage', 'rest', 'scout', 'stranger', 'hunt']);
  }
  function makeCard(st, type) {
    const ab = abundance(st);
    const c = { type, name: CARD_INFO[type].name, icon: CARD_INFO[type].icon, xp: 2, meals: null, fight: null, note: '' };
    const wave = Math.min(6, st.ep);
    const pickMon = w => {
      const r = region(st);
      const local = C().monsters.filter(m => m.wave === w && m.biomes.includes(r.biome) && m.attacks.some(a => a.dmg));
      const any = C().monsters.filter(m => m.wave === w && m.attacks.some(a => a.dmg));
      return R().pick(st, local.length >= 2 ? local : any).id;
    };
    if (type === 'forage') {
      const lo = Math.max(1, Math.round(3 * ab)), hi = Math.max(lo + 1, Math.round(5 * ab));
      c.meals = [lo, hi]; c.xp = 3;
      c.note = 'Safe. ' + seasonOf(st).note;
    } else if (type === 'hunt') {
      const prey = R().pick(st, region(st).prey);
      c.prey = prey.id; c.xp = 5;
      c.meals = [Math.max(2, Math.round(prey.kcal / 1400)), Math.max(3, Math.round(prey.kcal / 700))].map(x => Math.min(12, x));
      c.name = 'Hunt: ' + prey.name; c.icon = prey.emoji || '🦌';
      c.predator = R().chance(st, 0.3) ? pickMon(Math.max(1, wave)) : null;
      c.note = 'A stalk. ' + (c.predator ? 'Something else hunts here too.' : 'Quiet ground.');
    } else if (type === 'lair') {
      c.fight = pickMon(Math.min(6, wave + (R().chance(st, 0.3) ? 1 : 0)));
      c.meals = [1, 3]; c.xp = 10; c.loot = R().chance(st, 0.4);
      c.note = 'A fight for XP' + (c.loot ? ' and something shiny.' : '.');
    } else if (type === 'scavenge') {
      c.fight = R().chance(st, 0.45) ? pickMon(wave) : null; c.xp = 4; c.gear = R().chance(st, 0.55);
      c.meals = [0, 2];
      c.note = 'Ruins. ' + (c.gear ? 'Gear likely.' : 'Slim pickings.') + (c.fight ? ' Not empty.' : '');
    } else if (type === 'stranger') {
      const taken = new Set(st.people.map(p => p.id).concat(st.you ? [st.you.pid] : []).concat(st.deaths.map(d => d.id)));
      const s = R().pick(st, C().survivors.filter(x => !taken.has(x.id)));
      c.stranger = s ? s.id : null; c.xp = 3;
      c.note = s ? 'Someone on the road: ' + s.name + ', ' + s.job + '.' : 'Tracks, no one.';
    } else if (type === 'event') {
      c.event = R().pick(st, S.show.EVENTS).id; c.xp = 4;
      c.note = 'The System wants a show.';
    } else if (type === 'rest') {
      c.xp = 0; c.note = 'Heal 35% and mend one hurt person.';
    } else if (type === 'scout') {
      c.meals = [0, 2]; c.xp = 3; c.note = 'Reveal the road ahead and a headliner tell.';
    } else if (type === 'counter') {
      c.fight = pickMon(wave); c.xp = 8; c.note = 'Fight the raid\'s scouts now: tonight\'s raid -3.';
    }
    if (c.fight) {
      const m = C().monsters.find(x => x.id === c.fight);
      const known = S.combat.knownShare(st, m);
      c.fightName = known > 0 ? m.name : 'Something wave-' + m.wave;
      c.danger = m.wave + (st.ep > m.wave ? 0 : 1);
    }
    return c;
  }

  function dealSlot(st) {
    const rd = roadDay(st, st.day);
    if (st.slot === 'am') {
      st.cards = rd.cards.map(t => makeCard(st, t));
    } else {
      const left = st.cards.filter((c, i) => i !== st.pickedIdx).map(c => c.type)[0] || 'forage';
      let other = wildCard(st);
      if (other === left) other = left === 'forage' ? 'rest' : 'forage';
      st.cards = [makeCard(st, left), makeCard(st, other)];
    }
    if (st.raid && st.raid.tonight && !st.raid.countered && st.slot === 'am' && R().chance(st, 0.6)) st.cards[1] = makeCard(st, 'counter');
    if (S.build.has(st, 'gear', 'lantern') && st.slot === 'pm') st.cards.push(makeCard(st, wildCard(st)));
    // Default companion: the last one, or the best fit for the first card.
    if (!st.companion || !living(st).some(p => p.id === st.companion && !p.hurt)) st.companion = suggestCompanion(st, st.cards[0]);
    st.decision = { kind: 'card' };
  }

  const FIT = { forage: 'forage', hunt: 'hunt', lair: 'guard', scavenge: 'salvage', stranger: 'talk', event: 'talk', scout: 'scout', counter: 'guard', rest: 'mend' };
  function suggestCompanion(st, card) {
    const want = card ? FIT[card.type] : 'guard';
    const cands = living(st).filter(p => !p.hurt);
    cands.sort((a, b) => (b.skills.includes(want) ? 2 : 0) + b.body / 10 - ((a.skills.includes(want) ? 2 : 0) + a.body / 10));
    return cands[0] ? cands[0].id : null;
  }
  // What taking someone costs: their post's share of tonight's food, and risk.
  function companionCost(st, pid) {
    const p = st.people.find(x => x.id === pid);
    if (!p) return '';
    const out = postYield(st, p);
    return (out > 0 ? '−' + out.toFixed(1).replace('.0', '') + ' meals tonight (their ' + p.post + ' post)' : 'off the ' + p.post + ' post today') + '; may be hurt';
  }

  S.kinds.card = {
    options(st) {
      const comp = st.people.find(p => p.id === st.companion);
      const opts = st.cards.map((c, i) => ({ id: 'card' + i, label: c.icon + ' ' + c.name, card: c,
        with: comp ? comp.name : null, cost: comp ? companionCost(st, comp.id) : null }));
      if (living(st).filter(p => !p.hurt).length > 0) opts.push({ id: 'swap', label: comp ? 'Change companion (' + comp.name + ')' : 'Take a companion', minor: true });
      return opts;
    },
    apply(st, d, opt) {
      if (opt.id === 'swap') { st.decision = { kind: 'companion' }; return; }
      const i = +opt.id.slice(4);
      st.pickedIdx = i;
      const card = st.cards[i];
      st.pick = card;
      say(st, (st.slot === 'am' ? 'Morning: ' : 'Afternoon: ') + card.name + '.');
      resolveCard(st, card);
    },
  };

  S.kinds.companion = {
    options(st) {
      const opts = living(st).filter(p => !p.hurt).map(p => ({ id: p.id, label: p.name + ' (' + p.job + ')',
        detail: p.skills.join(', ') + ' · ' + p.temperament + ' · ' + companionCost(st, p.id) }));
      opts.push({ id: 'none', label: 'Go alone' });
      return opts;
    },
    apply(st, d, opt) { st.companion = opt.id === 'none' ? null : opt.id; st.decision = { kind: 'card' }; },
  };

  function comp(st) { return st.companion ? st.people.find(p => p.id === st.companion && p.alive && !p.left && !p.hurt) : null; }

  function resolveCard(st, card) {
    const c = comp(st);
    if (c) c.bond = (c.bond || 0) + 1; // time together is what the Finale will ask for
    const fit = c && c.skills.includes(FIT[card.type]);
    const sb = S.build;
    if (card.type === 'forage') {
      let m = R().range(st, card.meals) * (1 + sb.field(st, 'forage') / 100) * (fit ? 1.5 : 1);
      if (S.build.isSalvageFit) m += 0;
      gainMeals(st, Math.round(m), 'foraged');
      sb.gainXp(st, card.xp);
      S.show.favorFor(st, 'forage');
      endSlot(st);
    } else if (card.type === 'hunt') {
      S.hunt.start(st, card, c);
    } else if (card.type === 'lair' || card.type === 'counter') {
      S.combat.start(st, { mon: card.fight, card, companions: c ? [c.id] : [] });
    } else if (card.type === 'scavenge') {
      if (card.fight) S.combat.start(st, { mon: card.fight, card, companions: c ? [c.id] : [] });
      else { scavengeLoot(st, card, fit); endSlot(st); }
    } else if (card.type === 'stranger') {
      S.show.stranger(st, card, c);
    } else if (card.type === 'event') {
      S.show.event(st, card, c);
    } else if (card.type === 'rest') {
      const h = Math.round(sb.hpMax(st) * 0.35);
      st.you.hp = Math.min(sb.hpMax(st), st.you.hp + h);
      const hurt = living(st).find(p => p.hurt);
      if (hurt) { hurt.hurt = 0; say(st, hurt.name + ' is back on their feet.'); }
      say(st, 'You rest. +' + h + ' HP.');
      endSlot(st);
    } else if (card.type === 'scout') {
      for (const rd of st.road) rd.hidden = false;
      st.headliner.tells = Math.min(9, st.headliner.tells + 1 + (fit ? 1 : 0));
      gainMeals(st, R().range(st, card.meals), 'gathered on the way');
      sb.gainXp(st, card.xp);
      say(st, 'You scout the road. The days ahead are clear, and you learn more about ' + C().monsters.find(m => m.id === st.headliner.id).name + '.');
      endSlot(st);
    }
  }

  // Called by fights/stalks/strangers/events when a card's business is done.
  function cardWon(st, card) {
    if (!card) return;
    if (card.meals && card.type !== 'hunt') gainMeals(st, R().range(st, card.meals), 'brought back');
    if (card.type === 'counter' && st.raid) { st.raid.lo = Math.max(0, st.raid.lo - 3); st.raid.hi = Math.max(0, st.raid.hi - 3); st.raid.countered = true; say(st, 'The raid lost its scouts. Tonight it comes weaker.'); }
    if (card.type === 'scavenge') scavengeLoot(st, card, false);
    if (card.loot) S.show.gainGear(st, null);
  }
  function scavengeLoot(st, card, fit) {
    if (card.gear || fit) S.show.gainGear(st, null);
    else say(st, 'Nothing useful. Someone got here first.');
  }

  function gainMeals(st, n, why) {
    n = Math.max(0, Math.round(n));
    if (!n) return;
    st.stores += n;
    say(st, '+' + n + ' meals ' + (why || '') + '.');
  }

  function endSlot(st) {
    st.pick = null;
    if (st.over) return;
    if (st.slot === 'am') { st.slot = 'pm'; st.phase = 'slot'; }
    else { st.slot = 'night'; st.phase = 'night'; }
  }

  // ---------- night ----------
  function postYield(st, p) {
    if (p.hurt || !p.alive || p.left) return 0;
    const skill = p.skills.includes(p.post) ? 1.5 : 1;
    const weak = p.hunger > 0 ? 0.5 : 1;
    if (p.post === 'forage') return 1.4 * abundance(st) * skill * weak * (1 + S.build.field(st, 'forage') / 200);
    if (p.post === 'hunt') return 1.4 * skill * weak * (1 + S.build.field(st, 'hunt') / 200);
    return 0;
  }
  function postsTotal(st, exclude) {
    let t = 0;
    for (const p of living(st)) if (p.id !== exclude) t += postYield(st, p);
    return Math.min(t, mouths(st) * POST_CAP);
  }
  function guardLine(st) {
    let g = 0;
    for (const p of living(st)) {
      if (p.hurt || p.post !== 'guard') continue;
      g += 1 + (p.skills.includes('guard') ? 1 : 0) + (['steady', 'bold'].includes(p.temperament) ? 1 : 0) + (p.hunger > 0 ? -1 : 0);
    }
    const you = S.build.verbPath(st) === 'drifter' ? 0 : 1 + Math.floor(st.you.lvl / 4); // the Between can't hold ground
    return Math.max(0, g + you + S.build.field(st, 'guard'));
  }

  function forecastRaid(st) {
    st.raid = null;
    const dayInEp = st.day - (st.ep - 1) * EP;
    if (dayInEp === EP || st.day >= st.lastDay) return; // headliner or finale night
    if (!R().chance(st, RAID_CHANCE[st.ep])) return;
    const r = region(st);
    const mult = isBoss(st) ? r.bossPressure.raidMult : 1;
    const base = RAID_BASE[st.ep];
    st.raid = { lo: Math.round(base[0] * mult), hi: Math.round(base[1] * mult), tonight: true };
    if (S.build.field(st, 'raid_warn')) { const x = R().int(st, st.raid.lo, st.raid.hi); st.raid.lo = st.raid.hi = x; }
  }

  // The flow steps (S.flow[phase]) run whenever no decision is pending.
  const flow = {
    dawn(st) {
      if ((st.day - 1) % EP === 0 && st.day > 1) startEpisode(st);
      forecastRaid(st);
      const line = st.raid ? 'Scouts saw tracks: a raid tonight, strength ' + (st.raid.lo === st.raid.hi ? st.raid.lo : st.raid.lo + '–' + st.raid.hi) + '. Your guard line holds ' + guardLine(st) + '.' : 'No raid sign today.';
      say(st, 'Day ' + st.day + ' dawns. ' + line, 'dawn');
      if (st.day === 3 && !st.sponsor) { S.show.offerSponsors(st); st.phase = 'slot'; st.slot = 'am'; return; }
      st.phase = 'slot'; st.slot = 'am';
    },
    slot(st) {
      if (st.slot === 'night') { st.phase = 'night'; return; }
      dealSlot(st);
    },
    night(st) { night(st); },
    nightEnd(st) { nightEnd(st); },
    headliner(st) { S.combat.startHeadliner(st); },
    finale(st) { S.combat.startFinale(st); },
    table(st) { S.show.table(st); },
    nextDay(st) {
      if (st.mode === 'pilot' && st.day >= st.lastDay) return S.show.endPilot(st, false);
      st.day++;
      st.slot = 'am';
      st.phase = 'dawn';
      st.pickedIdx = null;
    },
  };

  function night(st) {
    st.night = { fed: 0, report: [] };
    // Spoilage: rot, rats and floods take a quarter of anything above twice the mouths.
    const cap = mouths(st) * 2;
    if (st.stores > cap) {
      const lost = Math.ceil((st.stores - cap) * 0.25);
      st.stores -= lost;
      st.night.report.push(lost + ' meals spoiled (stores above ' + cap + ' rot).');
    }
    const bp = region(st).bossPressure;
    if (isBoss(st) && bp.spoil) { const l = Math.min(st.stores, bp.spoil); st.stores -= l; if (l) st.night.report.push(l + ' meals lost to ' + region(st).challenge.name + '.'); }
    // Posts bring food in before everyone eats.
    const inc = Math.round(postsTotal(st) + S.build.field(st, 'purify'));
    st.stores += inc;
    st.night.income = inc;
    st.night.spoiled = st.night.report.filter(r => /spoiled|lost to/.test(r)).join(' ');
    st.night.report.push('The posts brought in ' + inc + ' meals.');
    st.night.need = mouths(st);
    if (st.stores < st.night.need) { st.decision = { kind: 'hunger', short: st.night.need - st.stores, skip: [] }; return; }
    st.stores -= st.night.need;
    st.night.fedAll = true;
    st.decision = { kind: 'supper' };
  }

  // Shortage: someone goes without. One decision between named plans; hand-picking is there for whoever wants it.
  const first = p => p.name.split(' ')[0];
  function hungerRisk(st, p) {
    if (p.hunger >= 2) return first(p) + ' could die';
    if (p.hunger >= 1 && ['restless', 'anxious'].includes(p.temperament) && !S.build.field(st, 'trust')) return first(p) + ' may walk out';
    return null;
  }
  function fillSkip(st, list, short) {
    const out = list.slice(0, short);
    const rest = living(st).filter(p => !out.includes(p.id)).sort((a, b) => a.hunger - b.hunger || (a.sharing === 'generous' ? -1 : 0));
    for (const p of rest) { if (out.length >= short) break; out.push(p.id); }
    if (out.length < short && !out.includes('you')) out.push('you');
    return out.slice(0, short);
  }
  function hungerPlans(st, d) {
    const L = living(st);
    const calm = p => !['restless', 'anxious'].includes(p.temperament);
    const plans = [];
    const vol = ['you'].concat(L.filter(p => p.sharing === 'generous' && p.hunger < 2).map(p => p.id));
    plans.push({ id: 'vol', label: 'You and the volunteers go without', skip: fillSkip(st, vol, d.short) });
    const ate = L.filter(p => !p.hunger).sort((a, b) => (calm(b) ? 1 : 0) - (calm(a) ? 1 : 0)).map(p => p.id);
    plans.push({ id: 'spread', label: 'Those who ate last night go without', skip: fillSkip(st, ate, d.short) });
    // The ruthless answer: one fewer mouth, for good.
    const out = L.filter(p => p.post !== 'mend' && p.post !== 'guard').sort((a, b) => (a.skills.includes(a.post) ? 1 : 0) - (b.skills.includes(b.post) ? 1 : 0) || a.body - b.body)[0];
    if (out && L.length > 2) {
      const rest = d.short - 1 > 0 ? fillSkip(st, ate.filter(id => id !== out.id), d.short - 1) : [];
      plans.push({ id: 'exile', label: 'Turn ' + out.name + ' out', exile: out.id, skip: rest, dark: true });
    }
    for (const pl of plans) {
      const names = pl.skip.map(id => id === 'you' ? 'you' : first(st.people.find(p => p.id === id)));
      const risks = pl.skip.filter(id => id !== 'you').map(id => hungerRisk(st, st.people.find(p => p.id === id))).filter(Boolean);
      let det = pl.exile ? 'One fewer mouth for good (' + st.people.find(p => p.id === pl.exile).job + '). Dark.' + (names.length ? ' Also hungry: ' + names.join(', ') + '.' : '') : 'Hungry tonight: ' + names.join(', ') + '.';
      if (pl.skip.includes('you')) det += S.build.field(st, 'hunger_fuel') || S.build.bender(st, 'hunger_feeds') ? ' Hunger feeds your Fuel.' : ' You fight Weak tomorrow.';
      if (risks.length) det += ' ⚠ ' + risks.join('; ') + '.';
      pl.detail = det;
    }
    plans.push({ id: 'pick', label: 'Choose who, one by one', minor: true, detail: d.short + ' must go without.' });
    return plans;
  }
  function settleHunger(st, skip) {
    st.stores = Math.max(0, st.stores - (mouths(st) - skip.length));
    st.night.skipped = skip.slice();
    if (!skip.includes('you')) st.night.youAte = true;
    st.decision = { kind: 'supper' };
  }
  S.kinds.hunger = {
    options(st, d) { return hungerPlans(st, d).map(p => ({ id: p.id, label: p.label, detail: p.detail, minor: p.minor })); },
    apply(st, d, opt) {
      if (opt.id === 'pick') { st.decision = { kind: 'hungerPick', short: d.short, skip: [] }; return; }
      const pl = hungerPlans(st, d).find(p => p.id === opt.id);
      if (pl.exile) {
        const p = st.people.find(x => x.id === pl.exile);
        p.left = true; p.exiled = true;
        st.side -= 2;
        S.show.favorFor(st, 'ruthless', 2);
        say(st, p.name + ' is turned out of Haven with nothing. No one meets your eye.', 'death');
        const pr = living(st).find(x => x.temperament === 'prickly');
        if (pr) say(st, pr.name + ' watched it happen.');
      } else if (pl.id === 'vol') { st.side += 1; S.show.favorFor(st, 'save'); }
      settleHunger(st, pl.skip);
    },
  };
  S.kinds.hungerPick = {
    options(st, d) {
      const opts = [];
      if (!d.skip.includes('you')) opts.push({ id: 'you', label: 'You go without', detail: S.build.field(st, 'hunger_fuel') || S.build.bender(st, 'hunger_feeds') ? 'Hunger feeds your Fuel.' : 'You fight Weak tomorrow: −25% damage.' });
      for (const p of living(st)) {
        if (d.skip.includes(p.id)) continue;
        const vol = p.sharing === 'generous';
        opts.push({ id: p.id, label: p.name + (vol ? ' (volunteers)' : ''), detail: hungerRisk(st, p) || (p.hunger ? 'hungry last night' : p.temperament) });
      }
      return opts;
    },
    apply(st, d, opt) {
      d.skip.push(opt.id);
      if (d.short - d.skip.length > 0) { st.decision = d; return; }
      settleHunger(st, d.skip);
    },
  };

  // Spend extra meals on yourself: Fuel (food is mana) or HP. Or keep them.
  S.kinds.supper = {
    options(st) {
      const y = st.you, fm = S.build.fuelMax(st), hm = S.build.hpMax(st);
      const opts = [{ id: 'keep', label: 'Keep the stores', detail: st.stores + ' meals left' }];
      if (st.flags.lateBack || st.flags.hollow) { opts[0].detail += st.flags.hollow ? ' (you promised the crowd you\'d go hungry)' : ' (you got back after dark)'; return opts; }
      for (let n = 1; n <= 3; n++) {
        if (st.stores >= n && y.fuel + n <= fm) opts.push({ id: 'fuel' + n, label: '+' + n + ' Fuel (' + n + ' meal' + (n > 1 ? 's' : '') + ')', detail: 'Fuel ' + y.fuel + '→' + (y.fuel + n) });
      }
      const per = Math.round(hm * 0.15);
      for (let n = 1; n <= 2; n++) {
        if (st.stores >= n && y.hp < hm) opts.push({ id: 'hp' + n, label: '+' + Math.min(hm - y.hp, per * n) + ' HP (' + n + ' meal' + (n > 1 ? 's' : '') + ')', detail: 'HP ' + y.hp + '→' + Math.min(hm, y.hp + per * n) });
      }
      if (S.build.verbPath(st) === 'forager' && !st.you.verbUsed['day' + st.day]) opts.push({ id: 'harvest', label: '🌾 Feed the Multitude', detail: 'Call the harvest: +' + 2 * mouths(st) + ' meals.' });
      return opts;
    },
    apply(st, d, opt) {
      if (opt.id === 'harvest') {
        st.you.verbUsed['day' + st.day] = true;
        gainMeals(st, 2 * mouths(st), 'from the Living Garden');
        st.decision = { kind: 'supper' };
        return;
      }
      st.flags.lateBack = false; st.flags.hollow = false;
      const n = +opt.id.replace(/\D/g, '') || 0;
      if (opt.id.startsWith('fuel')) { st.stores -= n; st.you.fuel += n; S.show.favorFor(st, 'eat', n); }
      if (opt.id.startsWith('hp')) { st.stores -= n; st.you.hp = Math.min(S.build.hpMax(st), st.you.hp + Math.round(S.build.hpMax(st) * 0.15) * n); }
      const dayInEp = st.day - (st.ep - 1) * EP;
      if (st.day >= st.lastDay && st.mode === 'season') { st.phase = 'finale'; return; }
      if (dayInEp === EP) { st.phase = 'headliner'; return; }
      st.phase = 'nightEnd';
    },
  };

  function raidNight(st) {
    if (!st.raid || !st.raid.tonight) return;
    const actual = R().int(st, st.raid.lo, st.raid.hi);
    const line = guardLine(st);
    const diff = actual - line;
    const rep = st.night.report;
    if (diff <= 0) {
      rep.push('The raid came (strength ' + actual + ') and broke on your guard line (' + line + ').');
      if (S.build.bender(st, 'guard_counter')) { S.build.gainXp(st, 6); S.show.favorFor(st, 'fight'); }
      return;
    }
    const pool = living(st).sort((a, b) => (b.post === 'guard' ? 1 : 0) - (a.post === 'guard' ? 1 : 0));
    if (S.build.verbPath(st) === 'shieldbearer') { // Take the Wound: the raid's wounds land on you
      const dmg = diff * 8;
      st.you.hp -= dmg;
      rep.push('The raid (' + actual + ' vs ' + line + ') broke through. You took every wound yourself: −' + dmg + ' HP.');
      if (st.you.hp <= 0) S.combat.youDie(st, 'the night raid');
      return;
    }
    const stolen = Math.min(st.stores, diff >= 3 ? Math.ceil(st.stores / 2) : diff * 2);
    st.stores -= stolen;
    if (stolen) rep.push('The raiders carried off ' + stolen + ' meals.');
    const hurts = Math.min(pool.length, diff >= 3 ? 1 : diff);
    const deaths = diff >= 3 ? Math.min(pool.length, diff - 2, 2) : 0;
    let i = 0;
    for (; i < deaths; i++) killPerson(st, pool[i], 'the night raid');
    for (let j = 0; j < hurts && i + j < pool.length; j++) hurtPerson(st, pool[i + j], 'the raid');
    rep.push('The raid (' + actual + ' vs your line of ' + line + ') broke through.');
  }

  function hurtPerson(st, p, why) {
    if (!p.alive) return;
    if (p.hurt) { killPerson(st, p, why + ' (hurt twice)'); return; }
    p.hurt = 1;
    (st.night ? st.night.report : st.feed).push && (st.night ? st.night.report.push(p.name + ' is hurt (' + why + ').') : say(st, p.name + ' is hurt (' + why + ').'));
  }
  function killPerson(st, p, cause) {
    if (!p.alive) return;
    p.alive = false;
    st.deaths.push({ id: p.id, name: p.name, cause, day: st.day });
    const line = p.name + ', ' + p.job + ', died: ' + cause + '.';
    if (st.night) st.night.report.push(line); else say(st, line, 'death');
    for (const q of living(st)) q.bond = Math.max(q.bond, 0);
  }

  function nightEnd(st) {
    const rep = st.night ? st.night.report : [];
    if (!st.night) st.night = { report: rep };
    raidNight(st);
    // Hunger: Weak, then leaving, then death.
    const skipped = (st.night.skipped || []);
    for (const p of living(st)) {
      if (skipped.includes(p.id)) {
        p.hunger++;
        if (p.hunger >= 3) killPerson(st, p, 'hunger');
        else if (p.hunger >= 2 && ['restless', 'anxious'].includes(p.temperament) && !S.build.field(st, 'trust')) {
          p.left = true; rep.push(p.name + ' (' + p.temperament + ') walked out after two hungry nights.');
        } else rep.push(p.name + ' went hungry.');
      } else p.hunger = 0;
    }
    if (skipped.includes('you')) {
      const hf = S.build.field(st, 'hunger_fuel');
      if (S.build.bender(st, 'hunger_feeds')) st.you.fuel = S.build.fuelMax(st);
      else if (hf) st.you.fuel = Math.min(S.build.fuelMax(st), st.you.fuel + hf);
      else st.you.weak = 1;
      rep.push('You went without.');
    } else st.you.weak = 0;
    // The land itself, in the hard season.
    if (isBoss(st) && R().chance(st, region(st).bossPressure.hurtChance)) {
      const outdoor = living(st).filter(p => !p.hurt && (p.post === 'forage' || p.post === 'hunt'));
      const p = R().pick(st, outdoor);
      if (p) hurtPerson(st, p, region(st).challenge.name.toLowerCase());
    }
    // Mending: hurt people first, then you.
    let mend = 0;
    for (const p of living(st)) if (p.post === 'mend' && !p.hurt) mend += 1 + (p.skills.includes('mend') ? 1 : 0);
    mend += S.build.field(st, 'mend');
    for (const p of living(st)) if (p.hurt && mend > 0) { p.hurt = 0; mend--; rep.push(p.name + ' is mended.'); }
    if (mend > 0) {
      const h = Math.round(S.build.hpMax(st) * 0.08 * mend);
      st.you.hp = Math.min(S.build.hpMax(st), st.you.hp + h);
      rep.push('The menders patched you up: +' + h + ' HP.');
    }
    // Generous people steady the grieving; prickly ones remember ruthless choices.
    if (st.deaths.some(d => d.day === st.day) && living(st).some(p => p.temperament === 'warm')) {
      const w = living(st).find(p => p.temperament === 'warm');
      rep.push(w.name + ' sits up with the grieving.');
    }
    for (const r of rep) say(st, r, 'night');
    st.raid = null;
    st.night = null;
    if (living(st).length === 0 && !st.over) {
      S.show.endRun(st, false, 'Everyone at Haven is gone. ' + st.you.name + ' walks out alone, and the show cuts to commercial.', 'village lost');
      return;
    }
    S.build.checkLevel(st);
    st.phase = 'nextDay';
  }

  // Managing posts is not a turn: it changes where people stand, never the clock.
  const POSTS = ['forage', 'hunt', 'guard', 'mend'];
  function setPost(state, pid, post) {
    if (!POSTS.includes(post)) throw new Error('No such post: ' + post);
    const st = S.core.clone(state);
    const p = st.people.find(x => x.id === pid && x.alive && !x.left);
    if (!p) throw new Error('No such villager');
    p.post = post;
    return st;
  }

  S.flow = flow;
  S.world = { startEpisode, living, mouths, region, seasonOf, isBoss, abundance, gainMeals, endSlot, cardWon, hurtPerson, killPerson,
    guardLine, postYield, postsTotal, setPost, POSTS, companionCost, suggestCompanion, roadDay, CARD_INFO, EP, makeCard };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
