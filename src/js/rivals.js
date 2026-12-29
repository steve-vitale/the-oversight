// @ontology
// system: rivals
// description: RIVALS WHO GROW ALONGSIDE YOU (docs/PRESSURE-PROPOSAL.md part
//   B; Steve 2026-12-18 chose "Yes, full rivals": "Same XP rules as Haven
//   (parity). Their road comes from their leader. They can demand tribute,
//   yoke neighbours, court your allies, and take a Table seat first. Ground
//   is contested."). Every neighbour village's grown people work their day
//   and gain track XP from the same deeds at the same rates as Haven's
//   people (src/data/tracks.json deeds, perDay caps). What each person does
//   is who they are (their temperament's work), what their village needs
//   (a hungry fire forages) and the road its leader sets. The System ranks
//   them on the same ladder as Haven (ladder.js thresholds and per-track
//   cap): Forage and Craft from their field and craft XP, Fight from their
//   combat XP, Talk from their seasoned pacts, Explore from what they know.
//   A rival that takes a rung or a Table seat before Haven is recorded
//   (rivalFirsts) and the road brings word of it to a Haven that knows them.
//   A rival on the road of domination ranked above Haven demands tribute of
//   it and yokes the weaker fires around it. No roll anywhere here.
// provides:
//   - rivalsState() -> {v:{[villageId]:{xp, peak, stageDay, road, fights, yoked}}, firsts, log, demands}
//   - rivalRoad(ov) -> {road: 'cooperation'|'domination'|'chaos', why}: the road its leader sets
//   - rivalWork(ov, person, road) -> deed id: what this person does today
//   - rivalLadder(ov) -> {tracks, counted, stage, stageName, road, xp}: the System's ranking of that village (pure)
//   - rivalsDaily(): every village's people work their day; ranks, firsts, tribute and yokes follow
//   - rivalFirsts() -> [{village, name, what: 'rung'|'seat', stage, day}]: the rungs and seats a rival took before Haven
//   - rivalDemands() -> [{villageId, name, kcal, day, until}]: tribute a rival is asking of Haven (the tribute ask)
//   - answerRivalDemand(villageId, how) -> {ok, why}: pay | refuse; while Haven serves another master refuse | change | word (tributeWeek.js)
//   - rivalSeatWaveIn() -> bool: the wave a seat needs (rivals.seatWave, as the lesser seat's last wave bar) has arrived in the world (unlockedWave)
//   - _envoyHavenHungry() -> bool: what a rival's envoy sees of Haven's shelves (famine, or under tributeWeek.hungryNights)
//   - rivalCreditFight(ov, personId, deed): a rival's person fought (raid defence, strikes); same fight deeds as Haven's
//   - _rivalGround(ov, r, work, day): what their people work they learn (plants by foraging, the land's animals by hunting); an unapproached fire takes its ground daily (stripUnapproached)
//   - _rivalProfile(ov) -> knowledgeProfile: what they know (made as the catch-up sim makes it)
//   - _rivalGroundTypes(ov) -> {tileType: true}: the ground they work
//   - rivalStrip(ov, n) -> {takes, shared}: a neighbour's take of its ground, own ground first, shared ground as commons strain
//   - _rivalOwnTile(ov, x, y) -> bool: their own ground (nearer their fire than Haven)
//   - _rivalHavenXY() -> [x, y]: where Haven's fire is (the commons' centre)
//   - _rivalStripCell(t): a picked grid cell, as depleteRandomTile keeps the grid
//   - rivalStripped(ov) -> bool: the catch-up sim's day was already taken from the ground before Haven approached
//   - rivalsWorked(ov) -> bool: the catch-up sim's day is one their people already worked (no random lesson)
//   - _rivalCourts(ovs, day): a cooperative fire tied to Haven's cooled ally courts it; Haven is warned, and the ally leaves after answerDays unless its regard recovers
//   - _courtTie(ov, o) -> 'alliance' | 'pact' | 'visit' | null: a real tie between two fires
// rules:
//   - parity: a rival's people earn the same deeds at the same rates and caps as Haven's; the ladder thresholds and cap are Haven's own
//   - no_roll: what each person does is their temperament, their village's hunger and its road
//   - a_refusal_is_read: the envoy reads Haven's shelves and its own leader's temper before a refusal does anything (hungryRefusal)
//   - if_you_dont_know_it_doesnt_show: word of a rival's rung reaches Haven only for a village Haven knows; a rival that does not know Haven asks nothing of it
//   - the_table_is_haven_s_to_lose: a rival seat is recorded and said; it never closes Haven's own Table
// consumes:
//   - Game.data.migration.rivals (src/data/migration.json), Game.data.tracks.deeds, ladderCfg, ladderPeakStage, progState
//   - state.otherVillages, genVillageRoster, villageLeaderTemper, vaCharacter, ensureFaces, villageKnowsVillage, knowsVillage, foreignPolities, raidState, _removePantryKcal, pantryKcalLive, sayHavenNews, _nudgeOpinion
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const Game = S.Game;
  const warn = (w, e) => console.warn('[rivals] ' + w, e && e.message ? e.message : e);
  const TR = ['field', 'craft', 'social', 'combat', 'strange'];
  const LADDER = ['fight', 'forage', 'craft', 'talk', 'explore'];
  const BOLD = { bold: 0.85, hotheaded: 0.9, reckless: 0.9, steady: 0.5, cautious: 0.2, gentle: 0.25, anxious: 0.15, stoic: 0.5, curious: 0.6, warm: 0.3 };

  function cfg() { return (((Game.data && Game.data.migration) || {}).rivals) || {}; }
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function today(g) { return ((g.state && g.state.scholar) || {}).day || 0; }
  function deedsData(g) { return (((g.data || {}).tracks) || {}).deeds || {}; }
  function adults(ov) {
    return (ov.roster || []).filter(p => p && p.alive !== false && !p.left && !p.dead && (p.age || 20) >= 16);
  }
  function firstName(s) { return String(s || '').split(' ')[0]; }

  const methods = {
    rivalsState() {
      const st = this.state;
      if (!st.rivals) st.rivals = { v: {}, firsts: [], log: [], demands: {} };
      const R = st.rivals;
      R.v = R.v || {}; R.firsts = R.firsts || []; R.log = R.log || []; R.demands = R.demands || {};
      return R;
    },
    _rivalOf(ov) {
      const R = this.rivalsState();
      if (!R.v[ov.id]) R.v[ov.id] = { xp: {}, peak: 0, stageDay: {}, road: null, fights: 0, yoked: null };
      return R.v[ov.id];
    },

    // The road its leader sets. Hunger and a bold leader make chaos; a
    // leader bold enough to rule others makes domination; anyone else
    // leads toward cooperation. (Neighbours carry no corruption yet; the
    // leader's temperament and the village's hunger are what is true.)
    rivalRoad(ov) {
      const C = cfg();
      let t = null;
      try { t = this.villageLeaderTemper ? this.villageLeaderTemper(ov) : null; } catch (e) { warn('road temper', e); }
      const bold = t && BOLD[t] != null ? BOLD[t] : 0.5;
      const pop = Math.max(1, ov.population | 0);
      const daysFood = (ov.pantryKcal || 0) / (pop * 2000);
      const hungry = !!ov.famine || daysFood < num(C.hungryDays, 0.5);
      if (hungry && bold >= num(C.chaosBold, 0.6)) return { road: 'chaos', why: `hungry, led by someone ${t || 'bold'}` };
      if (bold >= num(C.dominateBold, 0.85)) return { road: 'domination', why: `led by someone ${t}` };
      return { road: 'cooperation', why: `led by someone ${t || 'steady'}` };
    },

    // What this person does today: a hungry fire forages; on the road of
    // domination the bold drill (patrol); otherwise their temperament's
    // work (migration.json rivals.work), foraging for anyone else.
    rivalWork(ov, p, road) {
      const C = cfg();
      if (ov.famine) return 'foraging';
      const t = p && p.temperament;
      if (road === 'domination' && t && BOLD[t] != null && BOLD[t] >= num(C.dominateBold, 0.85)) return 'patrol';
      const W = C.work || {};
      let d = (t && W[t]) || W._default || 'foraging';
      // The speaker of a fire with a pact or a link trades for it.
      try {
        const f = this.ensureFaces ? this.ensureFaces(ov) : null;
        if (f && f.speaker && firstName(f.speaker.name) === firstName(p.name) && this._rivalPacts(ov) > 0) d = 'trade';
      } catch (e) { warn('work speaker', e); }
      return d;
    },

    // Pacts a rival holds with other fires (hierarchy.js foreignPolities)
    // and with Haven (an active link).
    _rivalPacts(ov) {
      let n = 0;
      try {
        for (const p of (this.foreignPolities ? this.foreignPolities() : [])) {
          if (!p) continue;
          if (p.primary === ov.id) n += (p.subs || []).length;
          else if ((p.subs || []).indexOf(ov.id) >= 0) n += 1;
        }
      } catch (e) { warn('pacts polities', e); }
      try {
        for (const l of (this.hierarchyState ? this.hierarchyState() : [])) {
          if (l && l.status === 'active' && (l.primary === ov.id || l.subordinate === ov.id)) n += 1;
        }
      } catch (e) { warn('pacts links', e); }
      return n;
    },

    // THEIR GROUND (Steve 2026-12-18: "Same XP rules as Haven (parity)
    // ... Ground is contested."). Parity is XP, not diet (the lead's
    // correction, 2026-12-22): the village food sim (game.js simVillageDay,
    // turf and ranging) alone feeds a rival, unchanged, and the ground it
    // takes is the strip that sim already implies, once a village-day
    // (rivalStrip). What their people do each day is what they learn: what
    // they forage and find they look at, and three looks at a plant of their
    // ground learn it (Haven's field notes). The days they work here, the
    // catch-up sim rolls no random lesson. A fire Haven has not approached
    // lives too (stripUnapproached): it takes its ground each day as the
    // catch-up would have, and the catch-up does not take those days again.
    _rivalGround(ov, r, work, d) {
      const C = cfg();
      if (r.workedFrom == null) r.workedFrom = d;
      const prof = this._rivalProfile(ov);
      if (C.stripUnapproached !== false && !ov.generated && !ov.extinct) {
        // the mean of simVillageDay's visible take (1-2 hands, 400-800 kcal
        // each, ceil(kcal / 200) takes): carried, no draw.
        const mult = (ov.commons && ov.commons.deal === 'tribute') ? num(ov.commons.depleteMult, 0.5) : 1;
        r.stripCarry = num(r.stripCarry, 0) + num(C.unapproachedTakes, 4.7) * mult;
        const n = Math.floor(r.stripCarry + 1e-9);
        r.stripCarry -= n;
        if (n > 0) { try { this.rivalStrip(ov, n); } catch (e) { warn('unapproached strip', e); } }
        r.stripThrough = d;
      }
      if (prof && work.looks > 0) {
        const ground = this._rivalGroundTypes(ov);
        const plants = (this.data.plants || []).filter(p => !(prof.plants || {})[p.id] && (p.tileAffinity || []).some(t => ground[t]));
        r.looks = r.looks || {};
        for (let i = 0; i < work.looks && plants.length; i++) {
          // A mind finishes what it starts: the plant under observation first.
          let pl = plants.find(p => r.looks[p.id]) || plants[0];
          r.looks[pl.id] = (r.looks[pl.id] || 0) + 1;
          if (r.looks[pl.id] >= num(C.looksToLearn, 3)) {
            delete r.looks[pl.id];
            prof.plants = prof.plants || {};
            prof.plants[pl.id] = { level: 1, learnedDay: d };
            ov.codex = ov.codex || { plants: {} };
            ov.codex.plants = ov.codex.plants || {};
            ov.codex.plants[pl.id] = { level: 1, identifiedDay: d };
            plants.splice(plants.indexOf(pl), 1);
            r.learned = (r.learned || 0) + 1;
          }
        }
      }
      // THEIR HUNTERS learn the beasts of their land the same way (Steve's
      // pick in the question UI, 2026-12-28: their knowledge grows daily on
      // its own; the option's wording is the lead's): each hunt
      // is a look at an animal of this land (regionAnimalPool) that lives on
      // their ground and that they do not know; looksToLearn looks learn it
      // at level 1 in their codex, as a kill teaches Haven. Nothing is taken
      // from the land (their ranging already feeds them).
      if (work.hunts > 0) {
        const ground = this._rivalGroundTypes(ov);
        let pool = null;
        try { pool = this.regionAnimalPool ? this.regionAnimalPool() : null; } catch (e) { warn('animal pool', e); }
        ov.codex = ov.codex || { plants: {} };
        ov.codex.animals = ov.codex.animals || {};
        const knownA = ov.codex.animals;
        const beasts = (this.data.animals || []).filter(a => a && (!pool || pool.has(a.id)) && !(num((knownA[a.id] || {}).level, 0) >= 1) && (a.biomes || []).some(t => ground[t]));
        r.hunted = r.hunted || {};
        for (let i = 0; i < work.hunts && beasts.length; i++) {
          const a = beasts.find(b => r.hunted[b.id]) || beasts[0];
          r.hunted[a.id] = (r.hunted[a.id] || 0) + 1;
          if (r.hunted[a.id] >= num(C.looksToLearn, 3)) {
            delete r.hunted[a.id];
            knownA[a.id] = { level: 1, learnedDay: d };
            beasts.splice(beasts.indexOf(a), 1);
            r.learned = (r.learned || 0) + 1;
          }
        }
      }
    },
    _rivalProfile(ov) {
      if (!ov.knowledgeProfile && typeof this.genVillageKnowledgeProfile === 'function') {
        // Their profile is theirs, not the day's luck: drawn from a stream
        // seeded by the world and the village (as tile wildlife is), so
        // making it early moves none of the game's own draws. The catch-up
        // sim keeps the one already made.
        const mr = Math.random;
        let h = (((this.map && this.map.worldSeed) || 1) >>> 0) ^ 0x9e3779b9;
        for (const ch of String(ov.id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
        Math.random = this.mulberry32 ? this.mulberry32(h || 1) : mr;
        try { ov.knowledgeProfile = this.genVillageKnowledgeProfile(ov); } catch (e) { warn('profile', e); } finally { Math.random = mr; }
      }
      const prof = ov.knowledgeProfile || null;
      if (prof && !prof.plants) prof.plants = {};
      return prof;
    },
    _rivalGroundTypes(ov) {
      const out = {};
      const reach = num(cfg().groundReach, 2);
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
        const t = this.tileAt ? this.tileAt((ov.x | 0) + dx, (ov.y | 0) + dy) : null;
        if (t && t.type) out[t.type] = true;
      }
      return out;
    },
    // ownTile(ov, x, y): their own ground, nearer their fire than Haven's.
    _rivalOwnTile(ov, x, y) {
      const H = this._rivalHavenXY();
      return Math.abs(x - ov.x) + Math.abs(y - ov.y) < Math.abs(x - H[0]) + Math.abs(y - H[1]);
    },
    _rivalHavenXY() { return [4, 4]; }, // Haven at the 9x9 centre (commons, noteSharedStrain)
    // rivalStrip(ov, n): a neighbour's take of n standing stock (the strip
    // its food sim implies). Own ground first (the fullest tile, then the
    // nearest, then by place, no draw); shared ground within shareReach only
    // when theirs is bare, a split deal keeping them off Haven's side; each
    // shared take is commons strain (heard through commonsTick, answered
    // with the deals). -> {takes, shared}
    rivalStrip(ov, n) {
      const C = cfg();
      const reach = num(C.groundReach, 2), share = num(C.shareReach, 4);
      const H = this._rivalHavenXY();
      const split = (ov.commons || {}).deal === 'split';
      const own = [], shared = [];
      for (let y = 0; y < this.map.tiles.length; y++) for (let x = 0; x < this.map.tiles[y].length; x++) {
        const t = this.tileAt(x, y);
        if (!t || t.type === 'haven' || t.type === 'ruin') continue;
        const dO = Math.abs(x - ov.x) + Math.abs(y - ov.y);
        if (dO > share) continue;
        const mine = dO <= reach && this._rivalOwnTile(ov, x, y);
        if (!mine && split && Math.abs(x - H[0]) + Math.abs(y - H[1]) <= 3) continue;
        (mine ? own : shared).push({ t, x, y, dO });
      }
      const pick = list => {
        let b = null;
        for (const e of list) {
          if ((e.t.stock || 0) <= 0) continue;
          if (!b || e.t.stock > b.t.stock || (e.t.stock === b.t.stock && (e.dO < b.dO || (e.dO === b.dO && (e.y < b.y || (e.y === b.y && e.x < b.x)))))) b = e;
        }
        return b;
      };
      let takes = 0, sh = 0;
      for (let i = 0; i < n; i++) {
        let e = pick(own), isShared = false;
        if (!e) { e = pick(shared); isShared = !!e; }
        if (!e) break;
        this.stripGround(e.t, 1);
        takes++;
        if (isShared) { sh++; try { this.noteSharedStrain(e.x, e.y, ov); } catch (er) { warn('strain', er); } }
        this._rivalStripCell(e.t);
      }
      const r = this._rivalOf ? this._rivalOf(ov) : null;
      if (r) { r.stripped = (r.stripped || 0) + takes; r.sharedTakes = (r.sharedTakes || 0) + sh; }
      return { takes, shared: sh };
    },
    // The grid's truth, as depleteRandomTile keeps it: a picked cell
    // (the first forageable one, no draw) is stripped and regrows in 3 days.
    _rivalStripCell(t) {
      if (!t.detail) return;
      const OK = { plant: 1, bush: 1, tree: 1, bigtree: 1 };
      for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 9; gx++) {
        const c = t.detail[gy] && t.detail[gy][gx];
        const k = gx + ',' + gy;
        if (!OK[c] || (t.detailRegrow && t.detailRegrow[k])) continue;
        t.detailRegrow = t.detailRegrow || {};
        t.detailRegrow[k] = { day: today(this) + 2, was: c };
        if (c === 'plant') t.detail[gy][gx] = 'dirt';
        return;
      }
    },
    // rivalsWorked(ov): the catch-up sim's day (ov.day) is one the rival's
    // people already worked (rivalsDaily): it rolls no random lesson.
    rivalsWorked(ov) {
      const r = this.state.rivals && this.state.rivals.v && this.state.rivals.v[ov && ov.id];
      return !!(r && r.workedFrom != null && (ov.day | 0) >= r.workedFrom);
    },
    // rivalStripped(ov): the catch-up sim's day was already taken from the
    // ground while Haven had not approached (stripUnapproached).
    rivalStripped(ov) {
      const r = this.state.rivals && this.state.rivals.v && this.state.rivals.v[ov && ov.id];
      return !!(r && r.stripThrough != null && (ov.day | 0) <= r.stripThrough);
    },

    // COURTING HAVEN'S ALLIES (Steve 2026-12-18: "court your allies"), only
    // through ties already in the world (the lead 2026-12-22): an ally of
    // Haven whose opinion of Haven has fallen under courtOpinion, and that
    // already has a real tie to a fire on the road of cooperation (an
    // alliance between them, the two in one foreign pact, or lore that one
    // has visited the other; never a yoke, which is force), is courted.
    // The day it starts, Haven hears who is courting whom and why. The ally
    // leaves only if its opinion is still under the line answerDays later
    // (the answer window a rival's envoy gives); raising it by what already
    // moves opinion (gifts, aid, trade) ends the courting. No rank, no draw.
    _courtTie(ov, o) {
      if (!ov || !o || ov === o) return null;
      if ((ov.allies || []).indexOf(o.id) >= 0 || (o.allies || []).indexOf(ov.id) >= 0) return 'alliance';
      try {
        for (const p of (this.foreignPolities ? this.foreignPolities() : [])) {
          const m = [p.primary].concat(p.subs || []);
          if (m.indexOf(ov.id) >= 0 && m.indexOf(o.id) >= 0) return 'pact';
        }
      } catch (e) { warn('court pact', e); }
      try {
        const a = this.villageLoreEntry ? this.villageLoreEntry('village:' + ov.id, o.id) : null;
        const b = this.villageLoreEntry ? this.villageLoreEntry('village:' + o.id, ov.id) : null;
        if ((a && a.how === 'visit') || (b && b.how === 'visit')) return 'visit';
      } catch (e) { warn('court lore', e); }
      return null;
    },
    _rivalCourts(ovs, d) {
      const C = cfg(), R = this.rivalsState();
      R.courts = R.courts || {};
      const ms = this.mshipState ? this.mshipState() : null;
      if (!ms) return;
      const line = num(C.courtOpinion, 20), wait = num(C.answerDays, 3);
      const TIE = { alliance: 'their alliance', pact: 'the pact that binds them', visit: 'the visits between their fires' };
      const RANK = { alliance: 0, pact: 1, visit: 2 };
      for (const o of ovs) {
        if ((ms.allies || []).indexOf(o.id) < 0) { delete R.courts[o.id]; continue; }
        const c = R.courts[o.id];
        if (num(o.opinion, 0) >= line) {
          if (c) {
            delete R.courts[o.id];
            R.log.push({ day: d, kind: 'court-kept', village: o.id, by: c.by });
            try { this.sayHavenNews(`${o.name} stays with Haven: their regard for Haven has come back, and they send ${(ovs.find(x => x.id === c.by) || {}).name || 'their suitor'} home.`, 'rival'); } catch (e) { warn('court kept news', e); }
          }
          continue;
        }
        if (c) {
          const by = ovs.find(x => x.id === c.by);
          if (!by || this._rivalOf(by).road !== 'cooperation' || !this._courtTie(by, o)) { delete R.courts[o.id]; continue; }
          if (d - c.day < wait) continue;
          ms.allies = ms.allies.filter(id => id !== o.id);
          o.allies = (o.allies || []).filter(id => id !== 'haven');
          if (o.allies.indexOf(by.id) < 0) o.allies.push(by.id);
          by.allies = by.allies || [];
          if (by.allies.indexOf(o.id) < 0) by.allies.push(o.id);
          delete R.courts[o.id];
          R.log.push({ day: d, kind: 'courted', village: o.id, by: by.id, opinion: Math.round(num(o.opinion, 0)), tie: c.tie });
          try { this.sayHavenNews(`${o.name} has left Haven's alliance for ${by.name}'s. They thought too little of Haven to stay.`, 'rival'); } catch (e) { warn('court news', e); }
          continue;
        }
        let best = null, tie = null;
        for (const ov of ovs) {
          if (ov === o || this._rivalOf(ov).road !== 'cooperation') continue;
          const t = this._courtTie(ov, o);
          if (!t) continue;
          if (!best || RANK[t] < RANK[tie] || (RANK[t] === RANK[tie] && ov.id < best.id)) { best = ov; tie = t; }
        }
        if (!best) continue;
        R.courts[o.id] = { by: best.id, day: d, tie };
        R.log.push({ day: d, kind: 'courting', village: o.id, by: best.id, tie, opinion: Math.round(num(o.opinion, 0)) });
        try { this.sayHavenNews(`${best.name} is courting ${o.name}, Haven's ally, through ${TIE[tie]}. ${o.name}'s people say Haven has done little for them lately. Gifts, aid or trade could keep them; they decide in ${wait} days.`, 'rival'); } catch (e) { warn('courting news', e); }
      }
    },

    rivalCreditFight(ov, pid, deed) {
      try {
        if (!ov || !pid) return;
        const d = deedsData(this)[deed];
        if (!d) return;
        const r = this._rivalOf(ov);
        const x = r.xp[pid] = r.xp[pid] || {};
        x[d.track] = (x[d.track] || 0) + num(d.n, 1);
        r.fights = (r.fights || 0) + 1;
      } catch (e) { warn('credit fight', e); }
    },

    // The System's ranking of a rival, on Haven's ladder (ladder.js
    // ladderCfg: thresholds, capFrac, foragePerXp, craftPerXp,
    // talkPerLink). Pure.
    rivalLadder(ov) {
      const L = (typeof this.ladderCfg === 'function') ? this.ladderCfg() : { thresholds: [30, 64, 96], capFrac: 0.6, stageNames: [] };
      const T = L.thresholds || [30, 64, 96];
      const C = cfg();
      const r = (this.state.rivals && this.state.rivals.v && this.state.rivals.v[ov.id]) || { xp: {}, road: null };
      const sum = {};
      for (const t of TR) sum[t] = 0;
      const living = new Set(adults(ov).map(p => p.id));
      for (const pid of Object.keys(r.xp || {})) {
        if (!living.has(pid)) continue;
        for (const t of TR) sum[t] += num((r.xp[pid] || {})[t], 0);
      }
      // What they know: the entries of their knowledge (genVillageKnowledgeProfile,
      // villageLearn) at level 1 or more, like Haven's codex breadth, and a
      // thing learned for every explorePerDiscovery discovery deeds.
      const prof = ov.knowledgeProfile || {};
      let breadth = Math.floor(num(r.disc, 0) / num(L.explorePerDiscovery, 4));
      for (const k of Object.keys(prof)) {
        const cat = prof[k];
        if (!cat || typeof cat !== 'object' || Array.isArray(cat)) continue;
        for (const e of Object.values(cat)) if (e && typeof e === 'object' && num(e.level, 0) >= 1) breadth++;
      }
      // The rest of their codex counts as Haven's does (progression.js
      // codexBreadth): the animals they know, their recipes and their
      // techniques. Their plants are the profile's, counted above.
      const cx = ov.codex || {};
      for (const e of Object.values(cx.animals || {})) if (e && num(e.level, 0) >= 1) breadth++;
      for (const e of Object.values(cx.recipes || {})) if (e && (e.known || num(e.level, 0) >= 1)) breadth++;
      breadth += Object.keys(cx.techniques || {}).length;
      const pacts = this._rivalPacts(ov);
      const tracks = {
        fight: Math.floor(sum.combat / num(C.fightPerXp, 12)),
        forage: Math.floor(sum.field / num(L.foragePerXp, 12)),
        craft: Math.floor(sum.craft / num(L.craftPerXp, 12)),
        talk: pacts * num(L.talkPerLink, 2),
        explore: Math.floor(Math.max(0, breadth - num(L.exploreBreadthBase, 8)) / num(L.explorePerBreadth, 4)) + pacts * num(L.explorePerLink, 1),
      };
      const capAt = s => Math.floor(num(L.capFrac, 0.6) * T[s - 1]);
      const countedAt = s => { let c = 0; for (const k of LADDER) c += Math.min(tracks[k], capAt(s)); return c; };
      let stage = 0;
      if (this.state.systemArrived) for (let s = 1; s <= 3; s++) { if (countedAt(s) >= T[s - 1]) stage = s; else break; }
      const names = L.stageNames || [];
      return { tracks, counted: countedAt(Math.min(3, stage + 1)), stage, stageName: names[stage] || '', road: r.road, xp: sum, breadth, pacts };
    },

    rivalFirsts() {
      return (this.rivalsState().firsts || []).map(f => Object.assign({}, f));
    },

    rivalDemands() {
      const R = this.rivalsState(), d = today(this), out = [];
      for (const id of Object.keys(R.demands)) {
        const q = R.demands[id];
        if (!q || q.answered || d > q.until) continue;
        out.push(Object.assign({}, q));
      }
      return out;
    },

    answerRivalDemand(villageId, how) {
      const R = this.rivalsState(), q = R.demands[villageId];
      const d = today(this);
      if (!q || q.answered || d > q.until) return { ok: false, why: 'No such demand.' };
      const ov = (this.state.otherVillages || []).find(o => o && o.id === villageId);
      if (!ov) return { ok: false, why: 'They are gone.' };
      // A SECOND MASTER (tributeWeek.js): while Haven serves another fire the
      // envoy is answered refuse, change masters or send word to the first;
      // paying both is not offered.
      const m2 = this.secondMasterRead ? this.secondMasterRead(villageId) : null;
      if (m2) {
        if (how === 'pay') return { ok: false, why: `Haven already serves ${m2.firstName}. It cannot pay both.` };
        if (how === 'change') { q.answered = 'changed'; q.answeredDay = d; R.log.push({ day: d, kind: 'tribute-changed', village: ov.id, from: m2.first }); return this.changeMasters(villageId, q.kcal); }
        if (how === 'word') {
          if (q.wordSent) return { ok: false, why: `${m2.firstName} has already answered.` };
          q.wordSent = true;
          const w = this.sendWordToMaster(villageId);
          if (w && w.stands) { q.answered = 'word'; q.answeredDay = d; R.log.push({ day: d, kind: 'tribute-warned-off', village: ov.id, by: m2.first }); }
          return w;
        }
      }
      q.answered = how; q.answeredDay = d;
      if (how === 'pay') {
        let have = 0;
        try { have = this.pantryKcalLive ? this.pantryKcalLive() : 0; } catch (e) { warn('pay have', e); }
        if (have < q.kcal) { q.answered = null; return { ok: false, why: `Haven holds ${Math.round(have)} kcal; they ask ${q.kcal}.` }; }
        let took = 0;
        try { took = this._removePantryKcal(q.kcal) || 0; } catch (e) { warn('pay take', e); }
        ov.pantryKcal = (ov.pantryKcal || 0) + took;
        R.log.push({ day: d, kind: 'tribute-paid', village: ov.id, kcal: took });
        try { if (this._nudgeOpinion) this._nudgeOpinion(ov.id, num(cfg().paidOpinion, 4), 'tribute paid'); } catch (e) { warn('pay opinion', e); }
        try { this.sayHavenNews(`Haven pays ${ov.name} its tribute: ${took} kcal walk out of the stores.`, 'rival'); } catch (e) { warn('pay news', e); }
        return { ok: true, kcal: took };
      }
      this._rivalRefused(ov, q);
      return { ok: true, refused: true };
    },

    // What the envoy sees of Haven: its shelves, as a master's wagons see
    // them (tributeWeek.js masterRead): Haven in famine, or under
    // tributeWeek.hungryNights of food. Read only.
    rivalSeatWaveIn() {
      const need = num(cfg().seatWave, 5);
      let top = 0;
      try { top = (this.unlockedWave ? this.unlockedWave() : 0) | 0; } catch (e) { warn('seat wave', e); }
      return top >= need;
    },

    _envoyHavenHungry() {
      const v = this.state.village || {};
      if (v.famine) return true;
      let nights = 999;
      try { nights = this.pantryDaysEstimate ? this.pantryDaysEstimate() : 999; } catch (e) { warn('envoy nights', e); }
      const TW = ((this.data && this.data.migration) || {}).tributeWeek || {};
      return nights < num(TW.hungryNights, 3);
    },

    // A REFUSAL, READ (Steve's pick in the question UI, 2026-12-28; the
    // option's wording is the lead's: "Read Haven's hunger and the rival
    // leader's temper"). Before it answers, the envoy reads Haven's shelves
    // and its own leader. From a fed Haven a refusal is an insult, whoever
    // leads them: their resolve to come for Haven grows through the warned
    // raid ladder (raidSources.js), never at once, and their regard falls.
    // From a hungry Haven it is what their leader makes of it
    // (rivals.hungryRefusal by temperament): 'wait' (nothing on the shelves
    // to take yet; they ask again in their own time), 'insult' (all the
    // same), 'press' (weakness, not an insult: resolve grows, regard holds).
    // No roll.
    _rivalRefused(ov, q) {
      const R = this.rivalsState(), d = today(this), C = cfg();
      q.answered = q.answered || 'refuse';
      const hungry = this._envoyHavenHungry();
      let temper = null;
      try { temper = this.villageLeaderTemper ? this.villageLeaderTemper(ov) : null; } catch (e) { warn('refuse temper', e); }
      const HR = C.hungryRefusal || {};
      const read = hungry ? (HR[temper] || HR._default || 'insult') : 'insult';
      R.log.push({ day: d, kind: 'tribute-refused', village: ov.id, kcal: q.kcal, havenHungry: hungry, temper, read });
      if (read === 'insult' || read === 'press') {
        try {
          const RS = this.raidState ? this.raidState() : null;
          if (RS) {
            const s = RS.villages[ov.id] = RS.villages[ov.id] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
            s.intent = +(num(s.intent, 0) + num(C.refuseIntent, 0.3)).toFixed(4);
          }
        } catch (e) { warn('refuse intent', e); }
      }
      if (read === 'insult') {
        try { if (this._nudgeOpinion) this._nudgeOpinion(ov.id, -num(C.refuseOpinion, 6), 'tribute refused'); } catch (e) { warn('refuse opinion', e); }
      }
      let line = `Haven sends ${ov.name}'s envoy home empty-handed. They will remember it.`;
      if (hungry && read === 'wait') line = `${ov.name}'s envoy has seen Haven's shelves, and goes home with nothing to say: there is nothing here to take yet. Their leader will ask again.`;
      else if (hungry && read === 'press') line = `${ov.name}'s envoy has seen Haven's bare shelves. Their leader will hear of a weak Haven, not an insult, and that is worse.`;
      else if (hungry) line = `${ov.name}'s envoy has seen how little Haven has. Their leader will take the refusal as an insult all the same.`;
      try { this.sayHavenNews(line, 'rival'); } catch (e) { warn('refuse news', e); }
    },

    rivalsDaily() {
      const C = cfg();
      if (C.enabled === false) return;
      const R = this.rivalsState(), d = today(this);
      const D = deedsData(this);
      const ovs = (this.state.otherVillages || []).filter(o => o && !o.extinct && (o.population | 0) > 0);
      for (const ov of ovs) {
        try {
          if (!Array.isArray(ov.roster) && typeof this.genVillageRoster === 'function') this.genVillageRoster(ov);
          const r = this._rivalOf(ov);
          const rd = this.rivalRoad(ov);
          if (r.road !== rd.road) { r.road = rd.road; r.roadDay = d; R.log.push({ day: d, kind: 'road', village: ov.id, road: rd.road, why: rd.why }); }
          // THEIR DAY'S WORK: one deed each, the deed's own XP, at most its
          // per-day cap (the same caps as Haven's people, tracks.json).
          const per = num(C.deedsPerDay, 1);
          const work = { looks: 0, hunts: 0 };
          for (const p of adults(ov)) {
            const deed = this.rivalWork(ov, p, r.road);
            const dd = D[deed];
            if (!dd) continue;
            const times = Math.min(per, num(dd.perDay, per));
            const x = r.xp[p.id] = r.xp[p.id] || {};
            x[dd.track] = (x[dd.track] || 0) + times * num(dd.n, 1);
            if (deed === 'discovery') r.disc = (r.disc || 0) + times;
            if (deed === 'foraging' || deed === 'discovery') work.looks += times;
            if (deed === 'hunting') work.hunts = (work.hunts || 0) + times;
          }
          // THEIR GROUND (contested): the work is done on real tiles.
          this._rivalGround(ov, r, work, d);
          this._rivalRank(ov, r, d);
        } catch (e) { warn('daily ' + (ov && ov.id), e); }
      }
      try { this._rivalYokes(ovs, d); } catch (e) { warn('yokes', e); }
      try { this._rivalCourts(ovs, d); } catch (e) { warn('courts', e); }
      // An unanswered demand lapses into a refusal.
      for (const id of Object.keys(R.demands)) {
        const q = R.demands[id];
        if (q && !q.answered && d > q.until) {
          const ov = ovs.find(o => o.id === id);
          if (ov) this._rivalRefused(ov, q); else q.answered = 'lapsed';
        }
      }
    },

    _rivalRank(ov, r, d) {
      const R = this.rivalsState(), C = cfg();
      const L = this.rivalLadder(ov);
      let havenPeak = 0;
      try { havenPeak = this.ladderPeakStage ? (this.ladderPeakStage() | 0) : 0; } catch (e) { warn('haven peak', e); }
      for (let s = (r.peak | 0) + 1; s <= L.stage; s++) {
        r.stageDay[s] = d;
        const taken = havenPeak >= s || this.rivalFirsts().some(f => f.what === 'rung' && f.stage === s);
        if (!taken) {
          R.firsts.push({ village: ov.id, name: ov.name, what: 'rung', stage: s, day: d });
          let knows = false;
          try { knows = !!(this.knowsVillage && this.knowsVillage(ov)); } catch (e) { warn('knows', e); }
          if (knows) {
            const nm = (((this.ladderCfg && this.ladderCfg()) || {}).stageNames || [])[s] || ('rung ' + s);
            try { this.sayHavenNews(`Word on the road: the System has ranked ${ov.name} ${nm}, before Haven.`, 'rival'); } catch (e) { warn('rung news', e); }
          }
        }
      }
      r.peak = Math.max(r.peak | 0, L.stage);
      // A TABLE SEAT FIRST: a rival held at National for seatDays while
      // Haven has not sat takes a seat. It is said; Haven's own seat stays
      // Haven's to take or lose (table.js is untouched). The seat follows the
      // rule Haven's does (the lead, 2026-12-28, general rule over special
      // case): no seat before the wave the lesser seat asks for has arrived
      // in the world (rivalSeatWaveIn). Rivals face no waves, so arrival is
      // their form of that bar; the days at National are their own readiness.
      if (L.stage >= 3 && r.stageDay[3] != null && d - r.stageDay[3] >= num(C.seatDays, 14) && !r.seat && this.rivalSeatWaveIn()) {
        let sat = false;
        try { sat = !!(this.progState && this.progState().tableDone); } catch (e) { warn('haven sat', e); }
        r.seat = d;
        if (!sat && !this.rivalFirsts().some(f => f.what === 'seat')) {
          R.firsts.push({ village: ov.id, name: ov.name, what: 'seat', stage: 3, day: d });
          // No spoilers: the Table is named only once Haven's is set (table.js tableKnown).
          try {
            const ps = this.progState ? this.progState() : {};
            const set = this.tableKnown ? this.tableKnown() : !!(ps.tableAnnounced || ps.tableDone);
            if (this.knowsVillage && this.knowsVillage(ov)) this.sayHavenNews(set ? `${ov.name} has taken a seat at the Table.` : `${ov.name} has been raised above every village they know. Nobody at Haven can say yet what that means.`, 'rival');
          } catch (e) { warn('seat news', e); }
        }
      }
      // TRIBUTE: a dominating rival ranked above Haven that knows Haven
      // asks for its share every tributeDays.
      let knowsHaven = false;
      try { knowsHaven = !!(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, 'haven')); } catch (e) { warn('knows haven', e); }
      if (r.road === 'domination' && L.stage >= num(C.tributeStage, 2) && L.stage > havenPeak && knowsHaven) {
        const q = R.demands[ov.id];
        const last = q ? q.day : -999;
        if (d - last >= num(C.tributeDays, 7)) {
          const kcal = Math.round(num(C.tributePerHead, 400) * adults(ov).length);
          R.demands[ov.id] = { villageId: ov.id, name: ov.name, kcal, day: d, until: d + num(C.answerDays, 3), answered: null };
          R.log.push({ day: d, kind: 'tribute-asked', village: ov.id, kcal });
          try { this.sayHavenNews(`An envoy from ${ov.name}: the System ranks them above Haven, and they want ${kcal} kcal a week to remember it.`, 'rival'); } catch (e) { warn('ask news', e); }
        }
      }
    },

    // YOKES: a dominating rival at tributeStage or above yokes the weaker
    // fires it knows, nearer than yokeReach: fewer people and a lower rank.
    // Each week a yoked fire sends it yokeTake of its stores.
    _rivalYokes(ovs, d) {
      const C = cfg(), R = this.rivalsState();
      const reach = num(C.yokeReach, 4);
      for (const ov of ovs) {
        const r = this._rivalOf(ov);
        if (r.yoked) {
          const by = ovs.find(o => o.id === r.yoked.by);
          const br = by ? this._rivalOf(by) : null;
          if (!by || !br || br.road !== 'domination') { R.log.push({ day: d, kind: 'yoke-off', village: ov.id, by: r.yoked.by }); r.yoked = null; continue; }
          if (d - r.yoked.lastPaid >= 7) {
            const take = Math.round(Math.max(0, ov.pantryKcal || 0) * num(C.yokeTake, 0.25));
            ov.pantryKcal = (ov.pantryKcal || 0) - take;
            by.pantryKcal = (by.pantryKcal || 0) + take;
            r.yoked.lastPaid = d;
            R.log.push({ day: d, kind: 'yoke-paid', village: ov.id, by: by.id, kcal: take });
          }
        }
      }
      for (const ov of ovs) {
        const r = this._rivalOf(ov);
        if (r.road !== 'domination' || r.yoked) continue;
        const L = this.rivalLadder(ov);
        if (L.stage < num(C.tributeStage, 2)) continue;
        for (const o of ovs) {
          if (o === ov) continue;
          const ro = this._rivalOf(o);
          if (ro.yoked || Object.keys(R.v).some(k => R.v[k].yoked && R.v[k].yoked.by === o.id)) continue;
          const dist = Math.max(Math.abs((o.x | 0) - (ov.x | 0)), Math.abs((o.y | 0) - (ov.y | 0)));
          if (dist > reach) continue;
          let knows = false;
          try { knows = !!(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, o.id)); } catch (e) { warn('yoke knows', e); }
          if (!knows) continue;
          if ((o.population | 0) >= (ov.population | 0)) continue;
          if (this.rivalLadder(o).stage >= L.stage) continue;
          ro.yoked = { by: ov.id, day: d, lastPaid: d };
          R.log.push({ day: d, kind: 'yoked', village: o.id, by: ov.id });
          try { if (this.knowsVillage && this.knowsVillage(o)) this.sayHavenNews(`${ov.name} has put ${o.name} under its yoke.`, 'rival'); } catch (e) { warn('yoke news', e); }
        }
      }
    },
  };

  Object.assign(Game, methods);

  // Daily, after the world's other daily ticks (endDay).
  const _endDay = Game.endDay;
  if (_endDay) {
    Game.endDay = function () {
      const r = _endDay.apply(this, arguments);
      try { this.rivalsDaily(); } catch (e) { warn('daily', e); }
      return r;
    };
  }
})();
