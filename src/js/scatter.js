// @ontology
// system: scatter
// description: When a raid breaks Haven, its people scatter (Steve 2026-12-16:
//   "Haven fights should be rare, but yes if there's a monster or human raid,
//   we should give people a chance to basically scatter with a couple
//   villagers, get auto added to a party and hope they can find a New Haven
//   that will adopt them before they die to monsters or starve."). The bearer
//   and a couple of villagers (chosen by who is near and who trusts the
//   bearer) become a party on the road; the rest go home to their own village,
//   to a neighbour that thinks well of Haven, or onto the road as named
//   wanderers. The run goes on as the wandering party: it camps where night
//   finds it, eats what it carried, and asks the havens it knows to take it
//   in, until one does (betrayal.js adoptJoinedVillage, carry) or the road
//   ends it. Converted from the rout (havenGrowth.js havenRout, migration.json
//   rout), the fold-in (adoptJoinedVillage opts.carry) and the exile's
//   petition (betrayal.js petitionVillage: the same base, bar, noise, gifts and
//   reading people).
// provides:
//   - scatterHaven(cause, info) -> {party, home, neighbours, wanderers, kcal} | null: Haven breaks; the party forms; everyone else lands somewhere
//   - scatterState() -> state.scatter | null (kept after adoption as the record)
//   - scatterActive() -> true while the party is on the road (not adopted, run not over)
//   - scatterCompanions(n) -> [vid]: who goes with the bearer, nearest and most trusting first
//   - scatterCamp() -> {x, y} | null: where the party camps (journeys.js home while scattered)
//   - scatterOutlook() -> [{id, name, x, y, dist, room, word, score, reasons}]: the havens the bearer knows, and what each might say
//   - scatterAsk(villageId, opts) -> 'adopted' | 'refused' | 'asked' | null: ask a haven at its fire to take the party in (opts.giftKcal from the pack); refused, the party camps at the edge of their firelight
//   - scatterMakeCamp() -> {x, y} | null: the party camps where it stands (the day's journey ends)
//   - scatterJudge(ov, opts) -> {score, room, beds, reasons, verdict: 'sure'|'roll'|'never', hungry, wellFed, giving, needFood, carried, bringsFood, skill}: the reckoning a haven makes, without the noise (pure)
//   - scatterDaily(): at the day's end the party camps where it stands; counts days on the road
//   - villageCard / villageCardAction wraps: while scattered, a haven's card offers "Ask them to take you in" (with food, too) and shows its room
//   - takeMigrant wrap: a road arrival may be one of Haven's named wanderers
// rules:
//   - breaks_only_when_overwhelmed: Haven breaks only when the rout holds (raiders still standing outnumber the able unsheltered at home) AND the raid overwhelms it: more than migration.json scatter.breakShare of the people at home caught unsheltered, or every one caught outside down (coordinator decision 2026-12-16: "a single unsheltered person caught in a rout should NOT break a Haven"). Short of that Haven stands and those caught outside may run with rout.scatterChance; everyone sheltered holds on (code: havenGrowth.js havenRout)
//   - adoption_through_people: their stores (days of food for their people), who they are (vaCharacter giving), their regard and trust decide. Hungry (famine, or under scatter.hungryDays): in only if the party brings food (carried plus laid down, scatter.bringDays a bed) or a skill they lack (combat, craft, social or strange work as good as their best hands are at the land: their far record's experts' field level, betrayal.js farRecordKnows, never under scatter.skillLevel), else turned away. Well fed (scatter.wellFedDays) and giving (scatter.generousAt) and not thinking poorly of Haven: in. Otherwise the petition's roll (coordinator decision 2026-12-16) (code: scatterJudge, scatterAsk)
//   - a_couple: the party is the bearer plus migration.json scatter.companions ("a couple", Steve) living villagers, those already with the bearer first, then the ones at home, most trusting first; never someone away on an errand unless they travel with the bearer (code: scatterCompanions)
//   - everyone_lands: whoever else is alive goes to their home village if it stands, else to the nearest known neighbour that thinks well of Haven and has room, else onto the road, named (state.roads.wanderers) (code: scatterHaven)
//   - no_haven_no_raid: no raid hits a Haven that is gone (code: havenGrowth.js havenRaidTick, _vaStageRaidDefense wrap)
//   - the_road_is_real: the party eats what it carried (the pantry is what they could carry; what is left walks into the adopting haven's stores); the famine clock still ends a party that runs out (game.js villageEats); monsters on the way are met on the places as ever
//   - asked_face_to_face: a haven is asked at its fire only (distance 1), like the petition; one ask per haven per scatter.askAgainDays
//   - doesnt_show: only havens the bearer knows are listed; what they might say is a word ("will take you in", "only if you bring food", ...) and the reasons the bearer could know (their regard, their trust, a bond, their hunger or plenty, their temper, their room), never the score; the card says the same (code: scatterOutlook, villageCard wrap)
// consumes:
//   - Game.havenRout (havenGrowth.js), adoptJoinedVillage, farRecordKnows, villageRoom, petitionVillage's judgment constants (betrayal.js), removeVillager + migrantLands (membership.js), _roads, takeMigrant, knowsVillage, playerKnowerId, linkWith, memberReputationAbroad, catchUpSim, playerPackKcal, playerPackSpend, partyState, placePartyAtPlayer, isSheltered, deadMarked, mapSeen, markSeen
(function () {
  'use strict';
  const S = globalThis.Scattering;
  const Game = S && S.Game;
  if (!Game) return;
  const R = () => Math.random();

  // migration.json scatter: the numbers. Fallbacks match the file.
  function cfg() {
    const m = (Game.data && Game.data.migration) || {};
    const c = m.scatter || {};
    return {
      companions: c.companions == null ? 2 : (c.companions | 0),
      carryKcal: c.carryKcal == null ? 8000 : +c.carryKcal,
      woundedAt: c.woundedAt == null ? 40 : +c.woundedAt,
      perilRadius: c.perilRadius == null ? 2 : (c.perilRadius | 0),
      askAgainDays: c.askAgainDays == null ? 7 : (c.askAgainDays | 0),
      handBonus: c.handBonus == null ? 3 : +c.handBonus,
      bedCost: c.bedCost == null ? 10 : +c.bedCost,
      boundBonus: c.boundBonus == null ? 10 : +c.boundBonus,
      bringDays: c.bringDays == null ? 0.25 : +c.bringDays,
      hungryDays: c.hungryDays == null ? 0.25 : +c.hungryDays,
      wellFedDays: c.wellFedDays == null ? 3.75 : +c.wellFedDays,
      spareBonus: c.spareBonus == null ? 5 : +c.spareBonus,
      generousAt: c.generousAt == null ? 0.61 : +c.generousAt,
      givingMean: c.givingMean == null ? 0.58 : +c.givingMean,
      givingWeight: c.givingWeight == null ? 50 : +c.givingWeight,
      skillLevel: c.skillLevel == null ? 1 : +c.skillLevel,
    };
  }
  // petitionVillage (betrayal.js): base 50, accepted at 45, ±10 of noise;
  // gifts +4 / +8 (700) / +12 (1500); reading people +3 a level, at most 9.
  const BASE = 50, BAR = 45, NOISE = 10;
  // The outlook's words, most hopeful first.
  const WORD_ORDER = { 'will take you in': 0, 'likely to take you in': 1, 'might take you in': 2, 'only if you bring food': 3, 'unlikely to': 4, 'will turn you away': 5, 'turned you away': 6 };

  function name(g, id) {
    try { return g.firstRef ? g.firstRef(id) : String(g.displayName(id)).split(' ')[0]; } catch (e) { console.warn('[scatter] name', e); return 'Someone'; }
  }
  function day(g) { return ((g.state && g.state.scholar) || {}).day || 0; }
  function alive(g, id) {
    try { if (g.deadMarked && g.deadMarked(id)) return false; } catch (e) { console.warn('[scatter] dead', e); }
    const h = ((g.state.village || {}).health || {})[id];
    return h === undefined || h > 0;
  }
  function knownHavens(g) {
    let kid;
    try { kid = g.playerKnowerId ? g.playerKnowerId() : undefined; } catch (e) { kid = undefined; }
    return (g.state.otherVillages || []).filter(ov => {
      if (!ov || ov.extinct || ov.id === 'haven' || !Number.isFinite(ov.x)) return false;
      if ((ov.population | 0) <= 0) return false;
      try { if (g.knowsVillage && !g.knowsVillage(ov, kid)) return false; } catch (e) { console.warn('[scatter] knows', e); return false; }
      return true;
    });
  }
  // ADOPTION GOES THROUGH PEOPLE (coordinator decision 2026-12-16): what
  // a haven has, who they are, and what the party brings.
  // Their stores as days of food for their people (the far record's
  // pantryKcal; 2000 kcal a person a day, as their own sim eats).
  function theirFood(ov, C) {
    const pop = Math.max(1, ov.population | 0);
    const days = Math.max(0, ov.pantryKcal || 0) / (pop * 2000);
    const hungry = !!ov.famine || days < C.hungryDays;
    return { days, hungry, wellFed: !hungry && days >= C.wellFedDays };
  }
  function theirGiving(g, ov) {
    try { const ch = g.vaCharacter ? g.vaCharacter(ov) : null; if (ch && typeof ch.giving === 'number') return ch.giving; } catch (e) { console.warn('[scatter] character', e); }
    return 0.5;
  }
  // What the party still carries (the ruin's pantry, carried on the road).
  function carriedKcal(g) {
    try { return Math.max(0, Math.round(g.pantryKcalLive ? g.pantryKcalLive(g.state.village || {}) : 0)); } catch (e) { console.warn('[scatter] carried', e); return 0; }
  }
  // A hand they lack: their own living is the land (field), so a fighter,
  // a maker, a talker or someone who has brushed the System is a skill
  // they do not have, when that person is as good at it as their best
  // hands are at the land: the level their far record's experts hold in
  // field work after the days it lived (betrayal.js farRecordKnows,
  // measured on the home village), never under scatter.skillLevel.
  const LACKED = ['combat', 'craft', 'social', 'strange'];
  function skillBar(g, ov, C) {
    let lvl = 0;
    try {
      const lived = Math.max(0, Math.round((ov && ov.day) || 0)); // days lived (P1 2026-12-29)
      const xp = g.farRecordKnows ? Math.round(g.farRecordKnows('expertField', lived)) : 0;
      lvl = g.villagerTrackLevel ? g.villagerTrackLevel(xp) : 0;
    } catch (e) { console.warn('[scatter] skill bar', e); lvl = 0; }
    return Math.max(C.skillLevel, lvl);
  }
  function lackedSkill(g, members, C, ov) {
    const v = g.state.village || {};
    const bar = skillBar(g, ov, C);
    const T = (g.trackData ? g.trackData() : null) || {};
    const nouns = T.nouns || {};
    let best = null;
    for (const id of members) {
      for (const tr of LACKED) {
        let lvl = 0;
        try {
          if (id === g.villagerId) { const row = (g.trackSummary ? g.trackSummary() : []).find(r => r && r.track === tr); lvl = row ? row.level : 0; }
          else lvl = g.villagerTrackLevel ? g.villagerTrackLevel((((v.npcXp || {})[id]) || {})[tr] || 0) : 0;
        } catch (e) { console.warn('[scatter] skill', e); lvl = 0; }
        if (lvl >= bar && (!best || lvl > best.level)) best = { id, track: tr, level: lvl, what: nouns[tr] || tr };
      }
    }
    if (best) best.name = best.id === g.villagerId ? 'you' : name(g, best.id);
    return best;
  }
  function dist(g, ov) { return Math.abs((ov.x || 0) - g.map.px) + Math.abs((ov.y || 0) - g.map.py); }

  const methods = {
    scatterState() { return this.state.scatter || null; },
    scatterActive() {
      const sc = this.state.scatter;
      return !!(sc && !sc.adoptedDay && !sc.ended && !this.over);
    },
    scatterCamp() {
      const sc = this.state.scatter;
      if (!sc || sc.adoptedDay || sc.ended || !sc.camp) return null;
      return { x: sc.camp.x, y: sc.camp.y };
    },

    // Who goes with the bearer: the living, never the bearer; those already
    // travelling with the bearer first, then those at home; the most
    // trusting first. Someone away on an errand is not near.
    scatterCompanions(n) {
      const v = this.state.village || {};
      const me = this.villagerId;
      let withMe = [];
      try { withMe = this.travelingWith ? this.travelingWith() : []; } catch (e) { console.warn('[scatter] with', e); }
      const trust = v.trust || {};
      const cands = (v.roster || []).filter(id => id && id !== me && alive(this, id) && (withMe.indexOf(id) >= 0 || !(v.away && v.away[id])));
      cands.sort((a, b) => ((withMe.indexOf(b) >= 0) - (withMe.indexOf(a) >= 0)) || ((trust[b] || 0) - (trust[a] || 0)) || (a < b ? -1 : 1));
      return cands.slice(0, Math.max(0, n == null ? cfg().companions : n));
    },

    // Haven breaks. cause: 'raid' (monsters) | 'human' (another village).
    scatterHaven(cause, info) {
      if (this.over) return null;
      if (this.scatterActive()) return null;
      const v = this.state.village;
      if (!v) return null;
      const C = cfg();
      const d = day(this);
      const me = this.villagerId;
      const party = this.scatterCompanions(C.companions);
      const out = { party: party.slice(), home: [], neighbours: [], wanderers: [], kcal: 0 };
      // 1. Everyone else lands somewhere: home, a neighbour, or the road.
      const others = (v.roster || []).filter(id => id && id !== me && party.indexOf(id) < 0 && alive(this, id));
      const homes = v.homeOf || {};
      const known = knownHavens(this);
      const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      for (const id of others) {
        const nm = name(this, id);
        let real = nm;
        try { const p = this.vpOf ? this.vpOf(id) : null; if (p && p.name) real = String(p.name); } catch (e) { console.warn('[scatter] real name', e); }
        const home = homes[id] ? (this.state.otherVillages || []).find(o => o && o.id === homes[id] && !o.extinct) : null;
        let dest = home || null;
        if (!dest) {
          const ok = known.filter(o => (o.opinion || 0) >= 0 && (this.villageRoom ? this.villageRoom(o) : 1) > 0)
            .sort((a, b) => (Math.abs(a.x - hx) + Math.abs(a.y - hy)) - (Math.abs(b.x - hx) + Math.abs(b.y - hy)));
          dest = ok[0] || null;
        }
        if (dest) {
          this.removeVillager(id, 'fled', { dest: dest.id });
          (home ? out.home : out.neighbours).push({ name: nm, village: dest.name || null });
        } else {
          let age = 30;
          try { const p = this.vpOf ? this.vpOf(id) : null; if (p && p.age) age = p.age; } catch (e) { console.warn('[scatter] age', e); }
          this.removeVillager(id, 'scattered');
          try {
            const rd = this._roads ? this._roads() : (this.state.roads = this.state.roads || { nomads: 0, settled: 0 });
            rd.nomads = (rd.nomads | 0) + 1;
            rd.wanderers = rd.wanderers || [];
            rd.wanderers.push({ name: real, age, from: v.name || 'Haven', day: d });
          } catch (e) { console.warn('[scatter] road', e); }
          out.wanderers.push({ name: nm });
        }
      }
      // 2. What the party could carry; the rest is the raiders'.
      let left = 0;
      try { left = this.pantryKcalLive ? this.pantryKcalLive(v) : 0; } catch (e) { console.warn('[scatter] pantry', e); }
      // WHAT PEOPLE GRAB AND CARRY (sense review 2026-12-17: a flat 1,200
      // kcal a head gave the road a 3-4 day window): each runner takes what
      // one person can carry (carryKcal, the titan camp's own pack limit), a
      // wounded one half of it, and never more than the raiders left.
      const hp = v.health || {};
      let can = C.carryKcal; // the bearer
      for (const id of party) { const h = hp[id]; can += (h !== undefined && h <= C.woundedAt) ? C.carryKcal / 2 : C.carryKcal; }
      const carry = Math.min(left, Math.round(can));
      try { if (left > carry && this.raidPillage) this.raidPillage(v, left - carry); } catch (e) { console.warn('[scatter] sack', e); }
      out.kcal = carry;
      // 3. The party: automatic, as the party system has it (formal once the
      // System made parties, otherwise followers).
      try {
        const ps = this.partyState ? this.partyState() : v;
        if (ps.partyUnlocked) { ps.party = party.slice(); ps.partyMax = Math.max(ps.partyMax || 3, party.length); ps.followers = []; }
        else { ps.followers = party.slice(); ps.party = []; }
        v.away = v.away || {};
        for (const id of party) delete v.away[id];
      } catch (e) { console.warn('[scatter] party', e); }
      // 4. Haven is a ruin the raiders hold; the party is away from it.
      const ruin = { x: hx, y: hy, name: v.name || 'Haven' };
      try {
        const t = this.tileAt ? this.tileAt(hx, hy) : null;
        if (t) { t.type = 'oldhaven'; t.isHaven = false; t.pastVillage = v.name || 'Haven'; t.detail = null; }
      } catch (e) { console.warn('[scatter] ruin', e); }
      try {
        for (const m of (this.worldMonsters ? this.worldMonsters() : [])) {
          if (m && m.tx === hx && m.ty === hy && m.lingering) { m.lingering = false; m.holdsRuin = true; }
        }
      } catch (e) { console.warn('[scatter] raiders', e); }
      const s = this.state.scholar;
      s.insideHaven = null; s.insideTent = null;
      if (this.map && this.map.px === hx && this.map.py === hy) {
        // The flight: one tile off, toward the nearest haven the bearer knows.
        const target = known.slice().sort((a, b) => (Math.abs(a.x - hx) + Math.abs(a.y - hy)) - (Math.abs(b.x - hx) + Math.abs(b.y - hy)))[0];
        const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: hx + dx, y: hy + dy }))
          .filter(p => this.tileAt && this.tileAt(p.x, p.y) && !(this.isSafeTile && this.isSafeTile(p.x, p.y)));
        steps.sort((a, b) => target ? (Math.abs(a.x - target.x) + Math.abs(a.y - target.y)) - (Math.abs(b.x - target.x) + Math.abs(b.y - target.y)) : 0);
        const to = steps[0];
        if (to) {
          this.map.px = to.x; this.map.py = to.y;
          try { if (this.markSeen) this.markSeen(to.x, to.y, 'visited'); } catch (e) { console.warn('[scatter] seen', e); }
        }
      }
      try { if (this.placePartyAtPlayer) this.placePartyAtPlayer(); } catch (e) { console.warn('[scatter] place', e); }
      try { this.state.journey = null; this.state.journeyOutDay = null; } catch (e) { console.warn('[scatter] journey', e); }
      this.state.scatter = {
        day: d, cause: cause || 'raid', ruin, camp: { x: this.map.px, y: this.map.py },
        party: party.slice(), start: party.length + 1, carried: carry,
        home: out.home, neighbours: out.neighbours, wanderers: out.wanderers,
        asked: {}, history: [], roadDays: 0, adoptedDay: null, adoptedBy: null, ended: null,
      };
      try { this.tele && this.tele('scatter', { cause: cause || 'raid', party: party.length, others: others.length, kcal: carry }); } catch (e) { console.warn('[scatter] tele', e); }
      // 5. Said aloud: who runs with you, where the rest went.
      const pn = party.map(id => name(this, id));
      const withLine = pn.length ? `${pn.join(' and ')} ${pn.length === 1 ? 'runs' : 'run'} with you` : 'Nobody is near enough to run with you';
      const rest = [];
      if (out.home.length) rest.push(`${out.home.map(x => x.name).join(', ')} ${out.home.length === 1 ? 'heads' : 'head'} for home`);
      if (out.neighbours.length) rest.push(`${out.neighbours.map(x => x.name).join(', ')} ${out.neighbours.length === 1 ? 'makes' : 'make'} for ${out.neighbours[0].village || 'a neighbour'}`);
      if (out.wanderers.length) rest.push(`${out.wanderers.map(x => x.name).join(', ')} ${out.wanderers.length === 1 ? 'takes' : 'take'} to the road`);
      this.say(`🏚️ ${ruin.name} is lost. ${withLine}, with what you could carry${carry ? ` (about ${Math.round(carry).toLocaleString()} kcal)` : ' (nothing)'}.${rest.length ? ' ' + rest.join('; ') + '.' : ''} Find a haven that will take you in before the road takes you.`);
      try { if (this.journalNote) this.journalNote('village', 'scatter', `${ruin.name} broke (${cause || 'raid'}). On the road with ${pn.length ? pn.join(', ') : 'no one'}.`); } catch (e) { console.warn('[scatter] journal', e); }
      try { if (this.recordMoment) this.recordMoment(`${ruin.name} broke. The scattering, on the road with ${pn.length ? pn.join(' and ') : 'no one'}.`); } catch (e) { console.warn('[scatter] moment', e); }
      return out;
    },

    // What a haven might say, without the noise and without a gift: the
    // petition's own reckoning, read as a word and the reasons the bearer
    // could know. Pure.
    scatterJudge(ov, opts) {
      opts = opts || {};
      const C = cfg();
      const v = this.state.village || {};
      const party = ((this.state.scatter || {}).party || []).filter(id => alive(this, id));
      const beds = party.length + 1;
      const room = this.villageRoom ? this.villageRoom(ov) : 0;
      const reasons = [];
      let score = BASE;
      const op = ov.opinion || 0;
      score += op / 2;
      if (op >= 10) reasons.push('they think well of Haven');
      else if (op <= -10) reasons.push('they think poorly of Haven');
      const tr = ov.trust || 0;
      if (tr >= 30) { score += 8; reasons.push('they trust you'); }
      else if (tr >= 10) { score += 4; reasons.push('they know your face'); }
      else if (!tr && !op) reasons.push('they hardly know you');
      let link = null;
      try { link = this.linkWith ? this.linkWith(ov.id) : null; } catch (e) { console.warn('[scatter] link', e); }
      if (link && link.status === 'active') { score += C.boundBonus; reasons.push('bound to Haven'); }
      try { if (this.memberReputationAbroad) score += this.memberReputationAbroad(this.villagerId) || 0; } catch (e) { console.warn('[scatter] reputation', e); }
      try { score += Math.min(9, ((((this.state.codex || {}).skills || {}).read_people || {}).level || 0) * 3); } catch (e) { console.warn('[scatter] read people', e); }
      const hands = party.filter(id => { const h = (v.health || {})[id]; return h === undefined || h > 40; }).length;
      score += hands * C.handBonus;
      if (hands) reasons.push(hands === 1 ? 'one more pair of hands' : hands + ' more pairs of hands');
      // Who they are: a giving people leans to yes, a close-fisted one to no.
      const giving = theirGiving(this, ov);
      score += Math.round((giving - C.givingMean) * C.givingWeight);
      if (giving >= C.generousAt) reasons.push('a giving people');
      else if (giving <= C.givingMean - 0.1) reasons.push('they keep what they have');
      // Room is soft: a fire can squeeze people in, at a price in the
      // reckoning (the fold-in takes a whole Haven in, whatever the beds).
      const short = Math.max(0, beds - Math.max(0, room));
      if (short) { score -= short * C.bedCost; reasons.unshift(room <= 0 ? 'no room to spare' : 'they would be crowded'); }
      const g = opts.giftKcal || 0;
      if (g >= 1500) score += 12; else if (g >= 700) score += 8; else if (g > 0) score += 4;
      // What they have, and what the party brings.
      const food = theirFood(ov, C);
      const carried = carriedKcal(this);
      const needFood = Math.round(beds * 2000 * C.bringDays);
      const bringsFood = carried + g >= needFood;
      const skill = lackedSkill(this, [this.villagerId].concat(party), C, ov);
      let verdict = 'roll';
      if (food.hungry) {
        if (!bringsFood && !skill) { verdict = 'never'; reasons.unshift('they are hungry, and you bring nothing they lack'); }
        else reasons.unshift(bringsFood ? 'they are hungry, but you bring food' : `they are hungry, but ${skill.name === 'you' ? 'you bring' : skill.name + ' brings'} ${skill.what} they lack`);
      } else if (food.wellFed) {
        score += C.spareBonus;
        reasons.push('they have food to spare');
        if (giving >= C.generousAt && op > -10) verdict = 'sure';
      }
      return { score: Math.round(score), room, beds, reasons, verdict, hungry: food.hungry, wellFed: food.wellFed, giving, needFood, carried, bringsFood, skill: skill ? { id: skill.id, track: skill.track, level: skill.level } : null };
    },

    // scatterPeril(ov): what the party knows is wrong at that fire, the
    // way a party weighs where to go (sense review 2026-12-17: every
    // adopted party died within a month in a village a great beast was
    // mustering against, or a starving one). A wave-4+ beast standing
    // within perilRadius of their fire, on ground the bearer has seen; a
    // hungry or starving people; a village at feud or in disorder. Pure.
    scatterPeril(ov) {
      const C = cfg();
      const out = [];
      try {
        const seen = ((this.state.scholar || {}).seenTiles) || {};
        for (const m of (this.worldMonsters ? this.worldMonsters() : [])) {
          if (!m || m.dead || (m.hp != null && m.hp <= 0)) continue;
          const def = ((this.data || {}).monsters || []).find(d => d.id === m.id) || {};
          if ((def.wave || 1) < 4) continue;
          const mx = m.tx, my = m.ty;
          if (!Number.isFinite(mx) || !Number.isFinite(my)) continue;
          if (Math.max(Math.abs(mx - ov.x), Math.abs(my - ov.y)) > C.perilRadius) continue;
          if (!seen[mx + ',' + my]) continue;
          out.push('a great beast stands near their fire');
          break;
        }
      } catch (e) { console.warn('[scatter] peril beast', e); }
      if (ov.famine) out.push('they are starving');
      else if (theirFood(ov, C).hungry) out.push('they are short of food');
      try { if (this.villageInDisorder && this.villageInDisorder(ov.id)) out.push('they are at feud'); } catch (e) { console.warn('[scatter] peril feud', e); }
      return out;
    },

    scatterOutlook() {
      if (!this.scatterActive()) return [];
      const sc = this.state.scatter;
      const d = day(this);
      const C = cfg();
      let pack = 0;
      try { pack = this.playerPackKcal ? this.playerPackKcal() : 0; } catch (e) { console.warn('[scatter] pack', e); }
      return knownHavens(this).map(ov => {
        const j = this.scatterJudge(ov);
        const askedDay = sc.asked && sc.asked[ov.id];
        const waiting = askedDay != null && d - askedDay < C.askAgainDays;
        let word;
        if (waiting) word = 'turned you away';
        else if (j.verdict === 'sure') word = 'will take you in';
        else if (j.verdict === 'never') word = (pack + j.carried >= j.needFood) ? 'only if you bring food' : 'will turn you away';
        else word = j.score >= BAR + NOISE ? 'likely to take you in' : j.score >= BAR ? 'might take you in' : j.score >= BAR - NOISE ? 'unlikely to' : 'will turn you away';
        const peril = this.scatterPeril(ov);
        return { id: ov.id, name: ov.name, x: ov.x, y: ov.y, dist: dist(this, ov), room: j.room, beds: j.beds, word, score: j.score, peril, reasons: peril.concat(j.reasons.filter(r => peril.indexOf(r) < 0)).slice(0, 2), asked: askedDay != null ? askedDay : null };
      }).sort((a, b) => (a.peril.length - b.peril.length) || (WORD_ORDER[a.word] - WORD_ORDER[b.word]) || b.score - a.score || a.dist - b.dist);
    },

    // Ask at their fire. Face to face, like the petition.
    scatterAsk(villageId, opts) {
      opts = opts || {};
      if (!this.scatterActive()) return null;
      const sc = this.state.scatter;
      const ov = (this.state.otherVillages || []).find(x => x && x.id === villageId);
      if (!ov) return null;
      const d = day(this);
      const C = cfg();
      if (dist(this, ov) > 1) { this.say(`You're not at ${ov.name} yet. A haven is asked at its own fire.`); return null; }
      if (sc.asked[ov.id] != null && d - sc.asked[ov.id] < C.askAgainDays) {
        this.say(`${ov.name} already gave you their answer. Asking again tonight would only harden it.`);
        return 'asked';
      }
      try { if (this.catchUpSim) this.catchUpSim(ov); } catch (e) { console.warn('[scatter] catch up', e); }
      sc.asked[ov.id] = d;
      let gift = 0;
      try {
        const want = Math.max(0, Math.round(opts.giftKcal || 0));
        const have = this.playerPackKcal ? this.playerPackKcal() : 0;
        gift = want > 0 && have > 0 ? (this.playerPackSpend(Math.min(want, have)) || 0) : 0;
      } catch (e) { console.warn('[scatter] gift', e); }
      // Judged on what they had when you came, and what you lay down.
      const j = this.scatterJudge(ov, { giftKcal: gift });
      if (gift > 0) { ov.pantryKcal = (ov.pantryKcal || 0) + gift; if (this.fedVillage) this.fedVillage(ov.id, gift); }
      // A generous, well-fed haven takes you in; a hungry one with nothing
      // brought turns you away; the rest talk it over (the petition's roll).
      const roll = j.verdict === 'sure' ? BAR : j.verdict === 'never' ? -Infinity : j.score + R() * 2 * NOISE - NOISE;
      const party = sc.party.filter(id => alive(this, id));
      const giftNote = gift > 0 ? ` The food you laid down (${gift.toLocaleString()} kcal) went into their pot either way.` : '';
      if (roll >= BAR) {
        sc.history.push({ day: d, id: ov.id, answer: 'adopted', gift });
        const s = this.state.scholar;
        s.joinedVillage = ov.id; s.probation = null;
        // The party is what is left of Haven: it walks in together.
        const v = this.state.village || {};
        v.roster = [this.villagerId].concat(party);
        // ...and what it still carries goes into their stores with it.
        let still = 0;
        try { still = Math.max(0, Math.round(this.pantryKcalLive ? this.pantryKcalLive(v) : 0)); } catch (e) { console.warn('[scatter] carried', e); }
        ov.pantryKcal = (ov.pantryKcal || 0) + still;
        const nv = this.adoptJoinedVillage ? this.adoptJoinedVillage({ carry: true }) : null;
        if (!nv) { ov.pantryKcal -= still; s.joinedVillage = null; return null; }
        sc.adoptedDay = d; sc.adoptedBy = ov.name || ov.id; sc.adoptedId = ov.id;
        try { this.tele && this.tele('scatter_adopted', { day: d, roadDays: d - sc.day, party: party.length, by: ov.id }); } catch (e) { console.warn('[scatter] tele', e); }
        this.say(`🔥 ${j.verdict === 'sure' ? `${ov.name} hardly needs to talk it over. "There's food enough. Come in out of the dark."` : `${ov.name} talks it over at the fire, longer than you'd like. Then: "Come in out of the dark."`} After ${d - sc.day === 0 ? 'one night' : (d - sc.day) + ' days'} on the road, there is a roof again.${giftNote}`);
        return 'adopted';
      }
      sc.history.push({ day: d, id: ov.id, answer: 'refused', gift });
      this.say(`${ov.name} talks it over and shakes their heads. "We can't carry you. Not now." ${j.reasons.length ? 'You heard why: ' + j.reasons.slice(0, 2).join(', ') + '.' : ''}${giftNote} The road is still yours. You make camp at the edge of their firelight.`);
      this.scatterMakeCamp();
      return 'refused';
    },

    // Camp where the party stands: the day's walk ends here (journeys.js
    // reads the camp as home while scattered).
    scatterMakeCamp() {
      const sc = this.state.scatter;
      if (!sc || sc.adoptedDay || sc.ended || !this.map) return null;
      sc.camp = { x: this.map.px, y: this.map.py };
      this.state.journey = null;
      return sc.camp;
    },
    // The day's end on the road: camp where night finds the party; the
    // party walks with the bearer.
    scatterDaily() {
      const sc = this.state.scatter;
      if (!sc || sc.adoptedDay || sc.ended) return;
      if (this.over) { sc.ended = (this.state.runEnd && (this.state.runEnd.why || this.state.runEnd.reason)) || 'over'; return; }
      sc.roadDays = (sc.roadDays || 0) + 1;
      this.scatterMakeCamp();
      this.state.journeyOutDay = null;
      sc.party = (sc.party || []).filter(id => alive(this, id) && ((this.state.village || {}).roster || []).indexOf(id) >= 0);
    },
  };

  Object.assign(Game, methods);

  // ---------- wraps ----------
  // While scattered, a haven's card offers the ask, and says what room it has.
  const _card = Game.villageCard;
  if (_card) {
    Game.villageCard = function (villageId) {
      const card = _card.apply(this, arguments);
      if (!card || !this.scatterActive()) return card;
      const ov = (this.state.otherVillages || []).find(x => x && x.id === villageId);
      if (!ov) return card;
      const room = this.villageRoom ? this.villageRoom(ov) : 0;
      // THE CARD SAYS IT HONESTLY (coordinator decision 2026-12-16): their
      // room, their food, and what they would say, in words.
      const j = this.scatterJudge(ov);
      card.sub = (card.sub || '') + (room > 0 ? ` · room for ${room}` : ' · no room to spare') + (j.hungry ? ' · hungry' : j.wellFed ? ' · food to spare' : '');
      if (dist(this, ov) <= 1) {
        let pack = 0;
        try { pack = this.playerPackKcal ? this.playerPackKcal() : 0; } catch (e) { console.warn('[scatter] pack', e); }
        const o = (this.scatterOutlook() || []).find(x => x && x.id === ov.id) || null;
        // The hint's first sentence is what the play loop shows: the word,
        // their food, and the reasons the bearer could know.
        const foodNote = j.hungry ? 'they are hungry' : j.wellFed ? 'they have food to spare' : null;
        const why = (o ? o.reasons : []).slice();
        if (foodNote && !why.some(r => r.indexOf(foodNote) === 0)) why.unshift(foodNote);
        const said = o ? `${o.word.charAt(0).toUpperCase() + o.word.slice(1)}${why.length ? ': ' + why.slice(0, 3).join(', ') : ''}.` : '';
        const asks = [{ id: 'askin', label: '🙏 Ask them to take you in', hint: `${said} Haven is gone: ask for a place at their fire, for you and the people with you.`.trim(), giftKcal: 0 }];
        // Hungry, and what you carry is not enough: the food that would open
        // the door, if the pack holds it. Otherwise the usual 700.
        const short = Math.max(0, j.needFood - j.carried);
        if (j.hungry && !j.bringsFood && !j.skill && short > 0 && pack >= short) {
          const give = Math.min(pack, Math.ceil(short / 100) * 100);
          asks.push({ id: 'askin', label: `🙏 Ask, and offer food (${give.toLocaleString()} kcal)`, hint: 'They are hungry: food is what opens the door. Into their pot either way.', giftKcal: give });
        } else if (pack >= 700) asks.push({ id: 'askin', label: '🙏 Ask, and offer food (700 kcal)', hint: 'Food from your pack, into their pot either way.', giftKcal: 700 });
        card.actions = asks.concat((card.actions || []).filter(a => a && a.id !== 'petition'));
      }
      return card;
    };
  }
  const _cardAct = Game.villageCardAction;
  if (_cardAct) {
    Game.villageCardAction = function (villageId, actionId, opts) {
      if (actionId === 'askin') return this.scatterAsk(villageId, opts);
      return _cardAct.apply(this, arguments);
    };
  }
  // No Haven, no raid on it: another village's raiders have no treeline to stand at.
  const _vaStage = Game._vaStageRaidDefense;
  if (_vaStage) {
    Game._vaStageRaidDefense = function () {
      if (this.scatterActive && this.scatterActive()) return null;
      return _vaStage.apply(this, arguments);
    };
  }
  // A road arrival may be one of Haven's own, by name.
  const _take = Game.takeMigrant;
  if (_take) {
    Game.takeMigrant = function (villageId, nm, opts) {
      const r = _take.apply(this, arguments);
      try {
        const rd = this.state.roads;
        if (r && r.ok && r.road && rd && Array.isArray(rd.wanderers) && rd.wanderers.length) {
          const w = rd.wanderers.shift();
          r.face = { name: w.name, age: w.age };
          r.wanderer = w;
        }
      } catch (e) { console.warn('[scatter] wanderer back', e); }
      return r;
    };
  }
  // The day's end.
  const _endDay = Game.endDay;
  if (_endDay) {
    Game.endDay = function () {
      const r = _endDay.apply(this, arguments);
      try { this.scatterDaily(); } catch (e) { console.warn('[scatter] daily', e); }
      return r;
    };
  }
})();
