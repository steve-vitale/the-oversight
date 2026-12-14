/* Seasons: the show around you. Sponsors and Favor, boxes and gear, strangers,
 * System events, the Table, and how a run ends. Strangers and events carry a
 * moral weight (st.side: + light / − dark) that the Table reads. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;
  const say = (st, t, tone) => S.core.say(st, t, tone);
  const host = (st, t) => S.core.host(st, t);
  const W = () => S.world;
  const B = () => S.build;
  const pct = p => Math.round(Math.max(0.05, Math.min(0.95, p)) * 100) + '%';
  const clampP = p => Math.max(0.05, Math.min(0.95, p));

  // ---------- sponsors ----------
  const LOVES = {
    sadistic: { tag: 'fight', text: 'loves a hard fight' }, neutral: { tag: 'perfect', text: 'loves a perfect read' },
    benevolent: { tag: 'save', text: 'loves people saved' }, meddling: { tag: 'stranger', text: 'loves strangers and drama' },
    dutiful: { tag: 'forage', text: 'loves honest work' }, raging: { tag: 'ruthless', text: 'loves ruthlessness' },
    spoiled: { tag: 'eat', text: 'loves you eating big' },
  };
  function sponsorLove(sp) { return LOVES[sp.disposition] || LOVES.neutral; }
  function favorFor(st, tag, n) {
    if (!st.sponsor) return;
    const sp = C().sponsors.find(s => s.id === st.sponsor);
    let g = 0;
    if (tag === 'headliner') g = 6;
    if (sponsorLove(sp).tag === tag || (tag === 'headliner' && sponsorLove(sp).tag === 'fight')) g += 3 * (n || 1);
    if (!g) return;
    g = Math.round(g * (1 + B().field(st, 'favor') / 100));
    st.favor += g;
  }
  function offerSponsors(st) {
    const bids = [];
    for (const sp of R().sample(st, C().sponsors, C().sponsors.length)) { // three different loves, so the pick means something
      if (bids.length < 3 && !bids.some(b => sponsorLove(b).tag === sponsorLove(sp).tag)) bids.push(sp);
    }
    st.decision = { kind: 'sponsor', bids: bids.map(s => s.id) };
    host(st, 'Day 3, and the BIDDING is OPEN! Three alien sponsors want a piece of you. Choose wisely; they choose your boxes.');
  }
  S.kinds.sponsor = {
    options(st, d) {
      return d.bids.map(id => {
        const sp = C().sponsors.find(s => s.id === id);
        return { id, label: sp.name + ' ' + sponsorLove(sp).text, detail: sp.title + '. "' + (sp.intro || sp.motivation || '').replace(/^"+|"+$/g, '').slice(0, 130) + '"' };
      });
    },
    apply(st, d, opt) {
      st.sponsor = opt.id;
      const sp = C().sponsors.find(s => s.id === opt.id);
      host(st, sp.name + ' is your sponsor. It ' + sponsorLove(sp).text + '. Earn Favor, earn better boxes.');
    },
  };

  // ---------- boxes and gear ----------
  const GEAR = {
    rope: { name: 'Rope', text: 'Once: escape a fight that\'s going badly (you keep your life, not the reward).' },
    lantern: { name: 'Lantern', text: 'Always: an extra card every afternoon.' },
    bait: { name: 'Bait', text: 'Once: your next stalk +20%.' },
    whistle: { name: 'Whistle', text: 'Once: call a second companion into your next fight.' },
    field_kit: { name: 'Field kit', text: 'Once: at supper, mend a hurt person or heal 25 HP.' },
  };
  function gainGear(st, id) {
    const choices = Object.keys(GEAR).filter(g => g !== 'lantern' || !st.gear.includes('lantern'));
    id = id || R().pick(st, choices);
    st.gear.push(id);
    say(st, '🎁 ' + GEAR[id].name + ': ' + GEAR[id].text);
  }
  function box(st) {
    const tier = st.favor >= 40 ? 3 : st.favor >= 15 ? 2 : 1;
    const g1 = R().pick(st, Object.keys(GEAR).filter(g => g !== 'lantern' || !st.gear.includes('lantern')));
    st.decision = { kind: 'box', tier, gear: g1 };
    const sp = st.sponsor ? C().sponsors.find(s => s.id === st.sponsor) : null;
    host(st, (sp ? sp.name + ' sends' : 'The System sends') + ' a tier ' + tier + ' box. Pick one.');
  }
  S.kinds.box = {
    options(st, d) {
      return [
        { id: 'gear', label: '🎁 ' + GEAR[d.gear].name, detail: GEAR[d.gear].text },
        { id: 'meals', label: '🍖 ' + 4 * d.tier + ' meals', detail: 'Stores ' + st.stores + '→' + (st.stores + 4 * d.tier) },
        { id: 'draft', label: '✨ A draft' + (d.tier >= 3 ? ' (with a rare)' : ''), detail: 'Pick a new power or sharpen one.' },
      ];
    },
    apply(st, d, opt) {
      if (opt.id === 'gear') gainGear(st, d.gear);
      if (opt.id === 'meals') W().gainMeals(st, 4 * d.tier, 'from the box');
      st.phase = 'nightEnd';
      if (opt.id === 'draft') {
        if (d.tier >= 3) st.rareShown = false;
        st.decision = { kind: 'draft', opts: B().makeDraft(st) };
      }
    },
  };

  // ---------- strangers ----------
  function stranger(st, card, comp) {
    const s = C().survivors.find(x => x.id === card.stranger);
    if (!s) { say(st, 'Tracks on the road, and no one at the end of them.'); B().gainXp(st, 2); return W().endSlot(st); }
    const liar = R().chance(st, 0.2);
    st.decision = { kind: 'stranger', sid: s.id, liar, talk: !!(comp && comp.skills.includes('talk')) };
    say(st, s.name + ', ' + s.age + ', ' + s.job + '. "' + (s.line || 'Please.') + '"');
  }
  function recruitOdds(st, d) {
    return clampP(0.55 + st.you.nerve * 0.05 + (d.talk ? 0.15 : 0) + B().field(st, 'recruit') / 100 - (W().mouths(st) > st.stores ? 0.15 : 0));
  }
  S.kinds.stranger = {
    options(st, d) {
      const s = C().survivors.find(x => x.id === d.sid);
      const seesLie = d.liar && (B().verbPath(st) === 'explorer' || st.you.wits >= 7);
      return [
        { id: 'welcome', label: 'Welcome ' + s.name.split(' ')[0], detail: pct(recruitOdds(st, d)) + ' they stay · one more mouth, one more pair of hands' + (seesLie ? ' · ⚠ they are lying to you' : '') },
        { id: 'trade', label: 'Trade news for food', detail: '+2–4 meals, they move on' },
        { id: 'away', label: 'Send them on', detail: 'Nothing gained, nothing risked' },
        { id: 'rob', label: 'Take what they carry', detail: '+4–6 meals. The village will remember.' },
      ];
    },
    apply(st, d, opt) {
      const s = C().survivors.find(x => x.id === d.sid);
      B().gainXp(st, 3);
      if (opt.id === 'welcome') {
        st.side += 1;
        favorFor(st, 'stranger'); favorFor(st, 'save');
        if (!R().chance(st, recruitOdds(st, d))) { say(st, s.name + ' thanks you and keeps walking. Not yet, they say.'); }
        else if (d.liar) {
          const stolen = Math.min(st.stores, R().int(st, 3, 6));
          st.stores -= stolen;
          say(st, s.name + ' was scouting for raiders. Gone before dawn, with ' + stolen + ' meals.', 'death');
        } else {
          const p = S.setup.makePerson(st, s, st.aired);
          p.post = S.setup.bestPost(p);
          st.people.push(p);
          say(st, s.name + ' joins Haven (' + p.skills.join(', ') + '). ' + W().living(st).length + ' people now.');
        }
      } else if (opt.id === 'trade') {
        W().gainMeals(st, R().int(st, 2, 4), 'in trade');
      } else if (opt.id === 'rob') {
        st.side -= 2;
        favorFor(st, 'ruthless', 2);
        W().gainMeals(st, R().int(st, 4, 6), 'taken from ' + s.name);
        const pr = W().living(st).find(p => p.temperament === 'prickly');
        if (pr) say(st, pr.name + ' saw that. They won\'t forget it.');
      } else say(st, s.name + ' walks on.');
      W().endSlot(st);
    },
  };

  // ---------- System events (played, with shown odds) ----------
  const EVENTS = [
    { id: 'hollow', name: 'Hollow Belly', text: 'The System dares you: skip your own supper tonight, on camera.',
      options: st => [{ id: 'yes', label: 'Go hungry for the crowd', detail: '+12 XP, +Favor; you go without tonight' }, { id: 'no', label: 'Decline', detail: 'Booing, mostly' }],
      apply(st, o) { if (o === 'yes') { st.flags.hollow = true; B().gainXp(st, 12); st.favor += 6; } } },
    { id: 'moot', name: 'The Moot', text: 'Two of your people are shouting over the stores. The cameras love it.',
      options: st => [{ id: 'nerve', label: 'Settle it yourself', detail: pct(0.35 + st.you.nerve * 0.08) + ' (Nerve) both stay' }, { id: 'side', label: 'Pick a side', detail: 'One of them will sulk' }, { id: 'let', label: 'Let them fight it out', detail: 'Someone might leave' }],
      apply(st, o) {
        const ppl = R().sample(st, W().living(st), 2);
        if (ppl.length < 2) return;
        if (o === 'nerve' && R().chance(st, 0.35 + st.you.nerve * 0.08)) { say(st, 'You talk ' + ppl[0].name + ' and ' + ppl[1].name + ' down. +8 XP.'); B().gainXp(st, 8); st.side += 1; return; }
        if (o === 'let' && ['restless', 'prickly', 'anxious'].includes(ppl[1].temperament)) { ppl[1].left = true; say(st, ppl[1].name + ' (' + ppl[1].temperament + ') packs a bag and leaves Haven.'); return; }
        say(st, ppl[1].name + ' sulks for a day.'); ppl[1].hunger = Math.max(ppl[1].hunger, 0);
      } },
    { id: 'teeth', name: 'Cooking With Teeth', text: 'A monster part, still warm. The System wants to watch you eat it.',
      options: st => [{ id: 'eat', label: 'Eat it', detail: '60%: +1 Fuel max for good · 40%: −15 HP' }, { id: 'pass', label: 'Pass', detail: '' }],
      apply(st, o) { if (o !== 'eat') return; st.favor += 4; if (R().chance(st, 0.6)) { st.flags.fuelBonus = (st.flags.fuelBonus || 0) + 1; st.you.fuel++; say(st, 'It burns going down. Something in you holds more now.'); } else { st.you.hp = Math.max(1, st.you.hp - 15); say(st, 'You are sick behind a tree for an hour. −15 HP.'); } } },
    { id: 'drop', name: 'The Drop', text: 'A supply crate lands in the open, and something is already circling it.',
      options: st => [{ id: 'send', label: 'Send someone fast', detail: '+5–8 meals · 35% they\'re hurt' }, { id: 'go', label: 'Go yourself', detail: 'A fight, then the crate' }, { id: 'leave', label: 'Leave it', detail: '' }],
      apply(st, o, card) {
        if (o === 'send') { const p = R().pick(st, W().living(st).filter(x => !x.hurt)); W().gainMeals(st, R().int(st, 5, 8), 'from the drop'); if (p && R().chance(st, 0.35)) W().hurtPerson(st, p, 'the drop'); }
        if (o === 'go') return 'fight';
      } },
    { id: 'confess', name: 'Confessional', text: 'The camera light goes red. "What would you give up to win?"',
      options: st => [{ id: 'honest', label: '"Nothing that\'s theirs."', detail: 'Light. Some sponsors swoon.' }, { id: 'cruel', label: '"Anyone. Anything."', detail: 'Dark. Some sponsors swoon.' }],
      apply(st, o) { if (o === 'honest') { st.side += 1; favorFor(st, 'save', 2); } else { st.side -= 1; favorFor(st, 'ruthless', 2); } } },
    { id: 'hoard', name: 'Lie Detector', text: 'Someone swears a villager is hiding food under their bedroll.',
      options: st => [{ id: 'search', label: 'Search them', detail: 'Dark. +2–5 meals if it\'s true (50%)' }, { id: 'trust', label: 'Trust them', detail: 'Light.' }],
      apply(st, o) { if (o === 'search') { st.side -= 1; if (R().chance(st, 0.5)) W().gainMeals(st, R().int(st, 2, 5), 'found under a bedroll'); else say(st, 'Nothing there. They saw you look.'); } else st.side += 1; } },
    { id: 'pit', name: 'The Pit', text: 'The System opens a pit and drops something in it. "For the crowd!"',
      options: st => [{ id: 'fight', label: 'Climb in', detail: 'A harder fight: big XP and Favor' }, { id: 'no', label: 'Not today', detail: '' }],
      apply(st, o) { if (o === 'fight') return 'pit'; } },
  ];
  function event(st, card, comp) {
    const ev = EVENTS.find(e => e.id === card.event);
    st.decision = { kind: 'event', id: ev.id };
    host(st, 'SYSTEM EVENT: ' + ev.name + '! ' + ev.text);
  }
  S.kinds.event = {
    options(st, d) { return EVENTS.find(e => e.id === d.id).options(st); },
    apply(st, d, opt) {
      const ev = EVENTS.find(e => e.id === d.id);
      const r = ev.apply(st, opt.id, st.pick);
      B().gainXp(st, 4);
      favorFor(st, 'stranger');
      if (r === 'fight' || r === 'pit') {
        const wave = Math.min(6, st.ep + (r === 'pit' ? 1 : 0));
        const m = R().pick(st, C().monsters.filter(x => x.wave === wave && x.attacks.some(a => a.dmg)));
        if (r === 'pit') st.favor += 5;
        const comp = st.companion && r !== 'pit' ? [st.companion] : [];
        return S.combat.start(st, { mon: m.id, card: r === 'fight' ? { type: 'scavenge', meals: [5, 8], xp: 4 } : null, companions: comp });
      }
      W().endSlot(st);
    },
  };

  // ---------- the Table ----------
  function score(st) {
    const y = st.you;
    return Math.round(W().living(st).length * 5 + st.headlinersBeaten * 8 + st.favor / 3 + y.lvl * 2 + (y.cls ? 6 : 0) + (y.asc ? 20 : 0) + st.codexNew);
  }
  const TIERS = ['Lesser seat', 'Seat', 'Full seat', 'Full seat, divine'];
  function tierFor(st) {
    const s = score(st);
    let t = s >= 115 ? 2 : s >= 85 ? 1 : 0;
    if (t === 2 && st.you.asc && s >= 125) t = 3;
    return t;
  }
  function table(st) {
    st.table = { beat: 0, fails: 0, base: tierFor(st) };
    host(st, 'THE TABLE. The Hosts lean in. Your seat is priced at ' + TIERS[st.table.base] + ' (' + score(st) + '). Now they test it. Fail twice and the seat is gone.');
    st.decision = { kind: 'table' };
  }
  const BEATS = [
    'The Hosts ask: what is your species worth?',
    'A rival village bids against yours for the same seat.',
    'The Table names its price.',
  ];
  function beatOptions(st) {
    const y = st.you, b = st.table.beat, alive = W().living(st).length;
    const o = [];
    const god = y.asc ? C().paths[y.asc].god : null;
    if (b === 0) {
      if (god) o.push({ id: 'god', label: 'Show them ' + god.name, p: 0.9 });
      else if (y.cls) o.push({ id: 'cls', label: 'Show them the ' + y.cls.name, p: 0.7 });
      o.push({ id: 'speak', label: 'Speak for your people', p: 0.3 + y.nerve * 0.07 + (st.side > 0 ? 0.1 : 0), side: 'light' });
      o.push({ id: 'rule', label: 'Offer them a people to rule', p: 0.35 + st.favor / 120 + (st.side < 0 ? 0.1 : 0), side: 'dark' });
      o.push({ id: 'codex', label: 'Recite what you\'ve learned of their monsters', p: 0.3 + st.codexNew * 0.03 });
    } else if (b === 1) {
      o.push({ id: 'champion', label: 'Fight their champion', p: 0.3 + y.body * 0.05 + y.lvl * 0.02 + (y.asc ? 0.15 : 0) });
      o.push({ id: 'talk', label: 'Out-talk their speaker', p: 0.25 + y.nerve * 0.07 });
      if (st.stores >= 10) o.push({ id: 'buy', label: 'Buy them off (10 meals)', p: 0.8 });
      o.push({ id: 'sabotage', label: 'Sabotage them in the night', p: 0.3 + y.wits * 0.06, side: 'dark' });
    } else {
      o.push({ id: 'stand', label: 'Refuse. Stand with your people.', p: 0.2 + alive * 0.06, side: 'light' });
      if (alive >= 3) o.push({ id: 'pay', label: 'Pay in people (two of them)', p: 0.95, side: 'dark' });
      if (god) o.push({ id: 'verb', label: god.verb + ', at the Table', p: 0.85 });
      o.push({ id: 'favor', label: 'Call in your sponsor', p: 0.2 + st.favor / 100 });
    }
    return o.map(x => Object.assign(x, { p: clampP(x.p) }));
  }
  S.kinds.table = {
    options(st) {
      return beatOptions(st).map(x => ({ id: x.id, label: x.label, detail: pct(x.p) + (x.side ? ' · ' + x.side : ''), beat: BEATS[st.table.beat] }));
    },
    apply(st, d, opt) {
      const x = beatOptions(st).find(o => o.id === opt.id);
      if (x.side === 'light') st.side += 1;
      if (x.side === 'dark') st.side -= 1;
      if (opt.id === 'buy') st.stores -= 10;
      if (opt.id === 'pay') for (const p of R().sample(st, W().living(st), 2)) W().killPerson(st, p, 'paid to the Table');
      const ok = R().chance(st, x.p);
      say(st, BEATS[st.table.beat] + ' — ' + x.label + ': ' + (ok ? 'it works.' : 'it fails.'), ok ? 'win' : 'death');
      if (!ok) st.table.fails++;
      st.table.beat++;
      if (st.table.fails >= 2) return endRun(st, false, 'The Table turns ' + st.you.name + ' away. Humanity has no seat. The cameras keep rolling anyway.', 'the Table');
      if (st.table.beat >= 3) {
        const t = Math.max(0, st.table.base - st.table.fails);
        const side = st.side >= 0 ? 'light' : 'dark';
        return endRun(st, true, endingText(st, t, side), null, t);
      }
      st.decision = { kind: 'table' };
    },
  };
  function endingText(st, t, side) {
    const y = st.you, alive = W().living(st).length;
    const g = y.asc ? C().paths[y.asc].god.name : null;
    const lines = [
      'A lesser seat. The game is survived, and humanity is subjugated as a species. ' + alive + ' people from Haven live to see it.',
      'A seat at the Table. ' + y.name + ' sits among the Hosts with ' + alive + ' people behind them.',
      'A full seat. The Hosts make room. Haven\'s ' + alive + ' are citizens of something larger now.',
      'A full seat, divine. ' + (g || y.name) + ' sits at the Table as an equal. The Hosts do not quite look at it.',
    ];
    return lines[t] + (side === 'dark' ? ' The audience will remember how you got here.' : ' The audience will remember who you kept.');
  }

  // ---------- endings ----------
  function endRun(st, won, text, cause, tier) {
    st.over = { won, text, cause: cause || null, day: st.day, tier: won ? TIERS[tier || 0] : null, tierIndex: won ? tier || 0 : -1,
      score: score(st), alive: W().living(st).length, side: st.side >= 0 ? 'light' : 'dark', mode: st.mode };
    st.decision = null;
    st.fight = null;
    host(st, won ? '🏆 ' + text : '📺 ' + text);
  }
  // A Pilot is judged on ratings: did the village make it, did you beat the headliner, did you read it well, is everyone fed.
  function pilotRating(st, beat) {
    const alive = W().living(st).length, start = st.pilotStart || alive;
    const parts = {
      village: Math.round(40 * Math.min(1, alive / Math.max(1, start))),
      headliner: beat ? 25 : 0,
      reads: Math.min(20, 2 * st.telemetry.perfects),
      larder: Math.min(15, Math.round(10 * st.stores / Math.max(1, W().mouths(st)))),
    };
    return { parts, total: parts.village + parts.headliner + parts.reads + parts.larder };
  }
  const PICKUP = 85;
  function endPilot(st, beat) {
    const r = pilotRating(st, beat);
    const picked = r.total >= PICKUP;
    const why = 'Ratings ' + r.total + ' (village ' + r.parts.village + ', headliner ' + r.parts.headliner + ', reads ' + r.parts.reads + ', larder ' + r.parts.larder + '; ' + PICKUP + ' to get picked up).';
    st.over = { won: picked, pilot: true, rating: r.total, parts: r.parts, text: (picked ? 'PICKED UP! The network orders a full Season. ' : 'CANCELLED. The network passes. ') + why,
      day: st.day, score: r.total, alive: W().living(st).length, mode: 'pilot', cause: picked ? null : (beat ? 'low ratings' : 'the headliner'), side: st.side >= 0 ? 'light' : 'dark' };
    st.decision = null;
    st.fight = null;
    host(st, st.over.text);
  }
  // A picked-up Pilot can keep going: the same village, the same contestant, now a full Season.
  function renew(state) {
    if (!state.over || !state.over.pilot || !state.over.won) throw new Error('Only a picked-up Pilot can become a Season');
    const st = S.core.clone(state);
    st.mode = 'season'; st.lastDay = 20; st.over = null; st.renewed = true; st.metaDone = false;
    host(st, 'The network ORDERED THE SEASON! Same village, fifteen more days, and the Table at the end. Your pickup gift:');
    box(st);
    return st;
  }
  const ACH = {
    succession: 'New Body, Who Dis', classed: 'Officially Categorised', god: 'Mostly Divine',
  };
  function achieve(st, id) {
    st.achievements = st.achievements || [];
    if (!st.achievements.includes(id)) { st.achievements.push(id); say(st, '🏅 Achievement: ' + (ACH[id] || id), 'host'); }
  }

  // Between runs: the Codex is kept, runs are counted, bests are remembered.
  function mergeMeta(meta, st) {
    const m = JSON.parse(JSON.stringify(meta || {}));
    m.codex = m.codex || {};
    for (const [mid, atks] of Object.entries(st.codex || {})) m.codex[mid] = Object.assign(m.codex[mid] || {}, atks);
    if (!st.renewedCounted) m.runs = (m.runs || 0) + (st.renewed ? 0 : 1);
    m.wins = (m.wins || 0) + (st.over && st.over.won ? 1 : 0);
    if (st.over && st.over.won && st.mode === 'season') m.bestTier = Math.max(m.bestTier == null ? -1 : m.bestTier, st.over.tierIndex);
    m.achievements = Array.from(new Set((m.achievements || []).concat(st.achievements || [])));
    return m;
  }

  // Flow steps that belong here.
  S.flow = S.flow || {};
  S.show = { renew, mergeMeta, pilotRating, PICKUP, favorFor, offerSponsors, box, gainGear, GEAR, stranger, event, EVENTS, table, score, tierFor, TIERS, endRun, endPilot, achieve, sponsorLove };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
