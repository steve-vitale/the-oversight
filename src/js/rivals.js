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
//   WHAT PASSES BETWEEN FIRES (R6/R7, Steve 2026-12-29: "Rivalry should be
//   a product of fate for villages who happen to be near eachother with
//   conflicting needs or personalities etc. not pre programmed conflict.").
//   Every village looks at every fire it knows, Haven or another village,
//   through one drive (raidSources.js villageDriveToward: its hunger, its
//   grudge, its greed, who it is, how weak the other looks). At the top of
//   that resolve it acts: a stronger fire driven most by greed demands what
//   closes the larder gap; anyone else raids. The demanded answer through
//   their own standing: refuse when they can stand, ask their allies to
//   stand with them, pay when they cannot, and their regard and their own
//   drive carry it from there (raiding back). A demand paid again and again
//   is a yoke. A fire with food to spare courts a hungry ally of Haven it is
//   tied to with it. Its road is read from what it has done. No roll.
// provides:
//   - rivalsState() -> {v:{[villageId]:{xp, peak, stageDay, road, fights, yoked, deeds}}, firsts, log, demands, pairs, courts}
//   - rivalRoad(ov) -> {road: 'cooperation'|'domination'|'chaos'|null, why}: the road its deeds have walked (gifts, demands paid, raids)
//   - _rivalDeed(ov, kind): a deed toward another fire ('gift' | 'demand' | 'raid'), what the road is read from
//   - rivalAsk(ov, kcal) -> bool: a village's envoy demands kcal of Haven (from its drive, raidSources.js _raidStep)
//   - _rivalPairsDaily(ovs, day): every village's resolve toward every village it knows; demands, answers, yokes and raids
//   - _pairDemand(a, b, kcal, s, day) -> 'pay'|'refuse'|'ally': b answers a's demand through its own standing
//   - rivalWork(ov, person, road) -> deed id: what this person does today
//   - rivalLadder(ov) -> {tracks, counted, stage, stageName, road, xp}: the System's ranking of that village (pure)
//   - rivalsDaily(): every village's people work their day; ranks, firsts, what passes between fires and courting follow
//   - rivalFirsts() -> [{village, name, what: 'rung'|'seat', stage, day}]: the rungs and seats a rival took before Haven
//   - rivalDemands() -> [{villageId, name, kcal, day, until}]: tribute a rival is asking of Haven (the tribute ask)
//   - answerRivalDemand(villageId, how) -> {ok, why}: pay | refuse; while Haven serves another master refuse | change | word (tributeWeek.js)
//   - _envoyHavenHungry() -> bool: what a rival's envoy sees of Haven's shelves (famine, or under tributeWeek.hungryNights)
//   - rivalCreditFight(ov, personId, deed): a rival's person fought (raid defence, strikes); same fight deeds as Haven's
//   - _rivalGround(ov, r, work, day): what their people work they learn (plants by foraging, the land's animals by hunting); the ground itself is taken in their own day (simVillageDay)
//   - _rivalProfile(ov) -> knowledgeProfile: what they know (made as the catch-up sim makes it)
//   - _rivalGroundTypes(ov) -> {tileType: true}: the ground they work
//   - rivalStrip(ov, n, take) -> {takes, shared}: a neighbour's take of its ground (take: a person's trip there; a trip that returns false took game, not stock, and is no take), own ground first, shared ground as commons strain; a take within sightReach of another fire, Haven's too, teaches them it is there, a take on its own ground costs strainRegard of its regard
//   - _rivalOwnTile(ov, x, y) -> bool: their own ground (nearer their fire than Haven)
//   - _rivalHavenXY() -> [x, y]: where Haven's fire is (the commons' centre)
//   - _rivalStripCell(t): a picked grid cell, as depleteRandomTile keeps the grid
//   - rivalStripped(ov) -> bool: the catch-up sim's day was already taken from the ground before Haven approached
//   - _rivalCourts(ovs, day): a fire with food to spare courts a hungry ally of Haven it is tied to with a gift; Haven is warned, and the ally leaves after answerDays if it thinks better of its suitor than of Haven
//   - _courtTie(ov, o) -> 'alliance' | 'pact' | 'visit' | null: a real tie between two fires
// rules:
//   - parity: a rival's people earn the same deeds at the same rates and caps as Haven's; the ladder thresholds and cap are Haven's own
//   - no_roll: what each person does is their temperament, their village's hunger and its road
//   - no_scripted_conflict: no road, rank or reach starts a demand, a yoke, a raid or a courting; each comes from the one drive and the stores and people on both sides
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

    // The road it has walked (R6/R7): read from what it has done to other
    // fires, never set ahead. Gifts are cooperation, demands paid to it
    // (each week of a yoke among them) domination, raids chaos; the most
    // done is its road, a tie going to the latest. Nothing done yet: no road.
    rivalRoad(ov) {
      const r = this._rivalOf(ov);
      const D = r.deeds || {};
      const by = { cooperation: D.gift | 0, domination: D.demand | 0, chaos: D.raid | 0 };
      let best = null;
      for (const k of ['cooperation', 'domination', 'chaos']) {
        if (by[k] <= 0) continue;
        if (!best || by[k] > by[best] || (by[k] === by[best] && r.lastDeedRoad === k)) best = k;
      }
      const NOUN = { cooperation: 'gifts given', domination: 'demands paid to it', chaos: 'raids' };
      if (!best) return { road: null, why: 'it has done nothing to another fire yet' };
      return { road: best, why: `${by[best]} ${NOUN[best]}` };
    },
    _rivalDeed(ov, kind) {
      if (!ov || !ov.id) return;
      const r = this._rivalOf(ov);
      r.deeds = r.deeds || {};
      r.deeds[kind] = (r.deeds[kind] | 0) + 1;
      r.lastDeedRoad = { gift: 'cooperation', demand: 'domination', raid: 'chaos' }[kind] || r.lastDeedRoad;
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
    // catch-up sim rolls no random lesson. Every fire takes its ground in
    // its own day (game.js simVillageDay, lived each night for every village
    // from day 0, P1 2026-12-29), so the old strip for a fire Haven had not
    // approached (stripUnapproached) is gone; rivalStripped still guards an
    // older save's days that strip already took.
    _rivalGround(ov, r, work, d) {
      const C = cfg();
      if (r.workedFrom == null) r.workedFrom = d;
      const prof = this._rivalProfile(ov);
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
    // take(e): a person's work on that ground (simVillageDay's food trip,
    // which strips the patch it works); with none, one stock is stripped.
    // A worker with nothing standing on any ground scrapes their fullest
    // own ground, bare as it is (foodTripCatch: picked bare gives 0.3).
    rivalStrip(ov, n, take) {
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
      const near = (this.state.otherVillages || []).filter(o => o && o !== ov && !o.extinct && (o.population | 0) > 0 && o.x != null
        && Math.abs(o.x - ov.x) + Math.abs(o.y - ov.y) <= share + reach);
      for (let i = 0; i < n; i++) {
        let e = pick(own), isShared = false;
        if (!e) { e = pick(shared); isShared = !!e; }
        if (!e && take) { e = own.filter(o => o.t.maxStock > 0).sort((p, q) => p.dO - q.dO || p.y - q.y || p.x - q.x)[0] || null; if (e) { take(e); continue; } }
        if (!e) break;
        // A trip that took no standing stock (a hunt or the water: game,
        // not the ground's plants; foodTripCatch) is a trip worked there,
        // seen there and felt there, but no strip: it is not counted as a
        // take of stock and leaves the grid's plants as they stand.
        let stock = true;
        if (take) stock = take(e) !== false; else this.stripGround(e.t, 1);
        if (stock) takes++;
        // HAVEN BY SIGHT (R11, the lead 2026-12-29: "a village learns of
        // Haven the same way it learns of any fire (its people working
        // within 2 tiles of it), plus the existing ways"): one rule for
        // every fire, Haven's too.
        if (Math.abs(e.x - H[0]) + Math.abs(e.y - H[1]) <= num(C.sightReach, 2) && !(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, 'haven'))) {
          try { if (this.recordVillageLore) this.recordVillageLore('village:' + ov.id, 'haven', { how: 'seen-nearby' }); } catch (er) { warn('sight haven', er); }
        }
        // A take on a neighbour's own ground (within its groundReach, nearer
        // its fire than this one's or Haven's) costs strainRegard there: the
        // 2 a take that a neighbour's take on Haven's ground adds to its
        // commons tension with Haven (game.js noteSharedStrain).
        for (const nb of near) {
          const dn = Math.abs(e.x - nb.x) + Math.abs(e.y - nb.y);
          // Working within sightReach of another fire, they see its smoke and
          // know it is there, as Haven's people do (game.js
          // checkVillageProximity: two tiles is seen-nearby).
          if (dn <= num(C.sightReach, 2) && !(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, nb.id))) {
            try { if (this.recordVillageLore) this.recordVillageLore('village:' + ov.id, nb.id, { how: 'seen-nearby' }); } catch (er) { warn('sight', er); }
          }
          if (dn > reach || dn >= Math.abs(e.x - ov.x) + Math.abs(e.y - ov.y) || !this._rivalOwnTile(nb, e.x, e.y)) continue;
          this._nudgeRegard(nb.id, ov.id, -num(C.strainRegard, 1), 'took our ground');
        }
        if (isShared) { sh++; try { this.noteSharedStrain(e.x, e.y, ov); } catch (er) { warn('strain', er); } }
        if (stock) this._rivalStripCell(e.t);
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
    // rivalStripped(ov): the catch-up sim's day was already taken from the
    // ground while Haven had not approached (the old stripUnapproached; an
    // older save's record only, P1 2026-12-29).
    rivalStripped(ov) {
      const r = this.state.rivals && this.state.rivals.v && this.state.rivals.v[ov && ov.id];
      return !!(r && r.stripThrough != null && (ov.day | 0) <= r.stripThrough);
    },

    // COURTING HAVEN'S ALLIES (Steve 2026-12-18: "court your allies"), from
    // what each side needs and has (R6/R7), only through ties already in
    // the world (the lead 2026-12-22): an alliance between them, the two in
    // one foreign pact, or lore that one has visited the other; never a
    // yoke, which is force. A suitor that is not Haven's ally and thinks
    // no worse of the ally than nothing courts an ally in need (famine, or
    // under hungryDays of food a head) with what it can spare: its stores
    // above feedDays for its own people, up to feedDays for the ally's (what
    // Haven sends a hungry band). The ally thinks feedOpinion better of it.
    // (Villages keep at most four days' food a head, game.js simVillageDay,
    // so the greed gap, greedGapDays, never opens between two of them.)
    // Haven hears who is courting whom. answerDays later the ally leaves if it thinks
    // better of its suitor than of Haven; gifts, aid or trade from Haven
    // keep it. No rank, no draw.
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
      const C = cfg(), A = (((this.data || {}).migration) || {}).raids || {}, R = this.rivalsState();
      R.courts = R.courts || {};
      R.pairs = R.pairs || {};
      const ms = this.mshipState ? this.mshipState() : null;
      if (!ms) return;
      const wait = num(C.answerDays, 3), keep = num(A.feedDays, 3);
      const TIE = { alliance: 'their alliance', pact: 'the pact that binds them', visit: 'the visits between their fires' };
      const days = v => Math.max(0, v.pantryKcal || 0) / (Math.max(1, v.population | 0) * 2000);
      for (const o of ovs) {
        if ((ms.allies || []).indexOf(o.id) < 0) { delete R.courts[o.id]; continue; }
        const c = R.courts[o.id];
        if (c) {
          const by = ovs.find(x => x.id === c.by);
          if (!by || !this._courtTie(by, o)) { delete R.courts[o.id]; continue; }
          if (d - c.day < wait) continue;
          delete R.courts[o.id];
          const toBy = this.villageRegard(o.id, by.id), toHaven = num(o.opinion, 0);
          if (toBy > toHaven) {
            ms.allies = ms.allies.filter(id => id !== o.id);
            o.allies = (o.allies || []).filter(id => id !== 'haven');
            if (o.allies.indexOf(by.id) < 0) o.allies.push(by.id);
            by.allies = by.allies || [];
            if (by.allies.indexOf(o.id) < 0) by.allies.push(o.id);
            R.log.push({ day: d, kind: 'courted', village: o.id, by: by.id, opinion: Math.round(toHaven), regard: Math.round(toBy), tie: c.tie });
            try { this.sayHavenNews(`${o.name} has left Haven's alliance for ${by.name}'s. ${by.name} fed them when they were hungry; they think better of it than of Haven now.`, 'rival'); } catch (e) { warn('court news', e); }
          } else {
            R.log.push({ day: d, kind: 'court-kept', village: o.id, by: c.by, opinion: Math.round(toHaven), regard: Math.round(toBy) });
            try { this.sayHavenNews(`${o.name} stays with Haven: they took ${by.name}'s food, and still think better of Haven.`, 'rival'); } catch (e) { warn('court kept news', e); }
          }
          continue;
        }
        // The ally's need: famine, or under hungryDays of food a head.
        if (!(o.famine || days(o) < num(C.hungryDays, 0.5))) continue;
        let best = null, tie = null, gift = 0;
        for (const sv of ovs) {
          if (sv === o || (ms.allies || []).indexOf(sv.id) >= 0) continue;
          const t = this._courtTie(sv, o);
          if (!t) continue;
          if (this.villageRegard(sv.id, o.id) < 0) continue;
          const spare = Math.max(0, sv.pantryKcal || 0) - Math.max(1, sv.population | 0) * 2000 * keep;
          const g = Math.round(Math.min(spare, Math.max(1, o.population | 0) * 2000 * num(A.feedDays, 3)));
          if (g <= 0) continue;
          if (!best || g > gift || (g === gift && sv.id < best.id)) { best = sv; tie = t; gift = g; }
        }
        if (!best) continue;
        best.pantryKcal = (best.pantryKcal || 0) - gift;
        o.pantryKcal = (o.pantryKcal || 0) + gift;
        if (o.famine && o.pantryKcal >= (o.population | 0) * 2000) o.famine = false;
        this._nudgeRegard(o.id, best.id, num(A.feedOpinion, 10), 'fed');
        this._rivalDeed(best, 'gift');
        R.courts[o.id] = { by: best.id, day: d, tie, gift };
        R.log.push({ day: d, kind: 'courting', village: o.id, by: best.id, tie, gift, opinion: Math.round(num(o.opinion, 0)) });
        try { this.sayHavenNews(`${best.name} is courting ${o.name}, Haven's ally, through ${TIE[tie]}: they sent ${gift.toLocaleString()} kcal of food to ${o.name}'s fire. Gifts, aid or trade could keep ${o.name}; they decide in ${wait} days.`, 'rival'); } catch (e) { warn('courting news', e); }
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
        this._rivalDeed(ov, 'demand');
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
          if (!Array.isArray(ov.roster)) { if (this._villageEnsure) this._villageEnsure(ov); else if (typeof this.genVillageRoster === 'function') this.genVillageRoster(ov); }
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
      try { this._rivalPairsDaily(ovs, d); } catch (e) { warn('pairs', e); }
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
      // Haven's to take or lose (table.js is untouched).
      if (L.stage >= 3 && r.stageDay[3] != null && d - r.stageDay[3] >= num(C.seatDays, 14) && !r.seat) {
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
    },

    // A DEMAND OF HAVEN (R6/R7): sent when a village's resolve toward Haven
    // tops its warning ladder while it is the stronger and greed drives it
    // most (raidSources.js _raidStep). It asks what closes the larder gap
    // (villageDemandKcal). One envoy at a time: while one waits for its
    // answer, the next waits too.
    rivalAsk(ov, kcal) {
      const C = cfg();
      if (C.enabled === false || !ov) return false;
      const R = this.rivalsState(), d = today(this);
      const q = R.demands[ov.id];
      if (q && !q.answered && d <= q.until) return true;
      kcal = Math.round(num(kcal, 0));
      if (kcal <= 0) return false;
      R.demands[ov.id] = { villageId: ov.id, name: ov.name, kcal, day: d, until: d + num(C.answerDays, 3), answered: null };
      R.log.push({ day: d, kind: 'tribute-asked', village: ov.id, kcal });
      try { this.sayHavenNews(`An envoy from ${ov.name}: they have more spears than Haven has at home, Haven's stores look fat to them, and they want ${kcal} kcal of them. Refuse, and they will come for it.`, 'rival'); } catch (e) { warn('ask news', e); }
      return true;
    },

    // WHAT PASSES BETWEEN FIRES (R6/R7). Every village's resolve toward
    // every village it knows grows and fades as its resolve toward Haven
    // does (raids.fade), from the same drive (villageDriveToward). At raidAt,
    // after resting restDays from its last raid there, it acts: a demand
    // when the drive says ask (stronger, greed leading), else a raid
    // (villageRaidsVillage). There is no warning ladder between two foreign
    // fires: that ladder is what Haven hears. Old slights fade regardFade a
    // week toward nothing, as Haven's do (hierarchy.js linkTick).
    _rivalPairsDaily(ovs, d) {
      const C = cfg(), A = (((this.data || {}).migration) || {}).raids || {};
      const R = this.rivalsState();
      R.pairs = R.pairs || {};
      const fade = num(A.fade, 0.1), raidAt = num(A.raidAt, 1), rest = num(A.restDays, 14), rumourAt = num(A.rumourAt, 0.4);
      if (d % 7 === 0 && R._regardFadeDay !== d) {
        R._regardFadeDay = d;
        const step = num(C.regardFade, 1);
        for (const ov of ovs) {
          if (!ov.regard) continue;
          for (const k of Object.keys(ov.regard)) {
            const g = ov.regard[k];
            ov.regard[k] = g > 0 ? Math.max(0, g - step) : Math.min(0, g + step);
            if (!ov.regard[k]) delete ov.regard[k];
          }
        }
      }
      // A yoke ends when its master is gone.
      for (const ov of ovs) {
        const r = this._rivalOf(ov);
        if (r.yoked && !ovs.some(o => o.id === r.yoked.by)) { R.log.push({ day: d, kind: 'yoke-off', village: ov.id, by: r.yoked.by, why: 'gone' }); r.yoked = null; }
      }
      for (const a of ovs) {
        for (const b of ovs) {
          if (a === b) continue;
          const key = a.id + '>' + b.id;
          let s = R.pairs[key];
          const dr = this.villageDriveToward(a, b);
          if (!s && dr.push <= 0) continue;
          s = s || (R.pairs[key] = { intent: 0, lastRaid: -999, paid: 0 });
          s.intent = +(s.intent * (1 - fade) + dr.push).toFixed(4);
          if (d - (s.lastRaid | 0) < rest) s.intent = Math.min(s.intent, rumourAt * 0.9);
          if (s.intent < raidAt) {
            if (s.intent < 0.001 && !s.paid && d - (s.lastRaid | 0) >= rest && !((s.helpUntil | 0) >= d)) delete R.pairs[key];
            continue;
          }
          s.intent = 0;
          if (dr.demands) { this._pairDemand(a, b, dr.want, s, d, ovs); continue; }
          s.lastRaid = d;
          const res = this.villageRaidsVillage(a, b);
          this._rivalDeed(a, 'raid');
          R.log.push({ day: d, kind: 'raid', village: b.id, by: a.id, why: dr.parts, loot: res.loot, died: res.died, raiderDied: res.raiderDied, helpers: res.helpers.length });
        }
      }
    },

    // b ANSWERS a's DEMAND through its own standing (R6/R7): those who
    // would stand for it against those who would come. It refuses when it
    // can stand; else it asks its allies (each that knows a, is not a's
    // ally and thinks better of b than of a pledges its people until
    // restDays have passed) and refuses if together they can; else it pays
    // when its stores hold the kcal. Paying: a thinks paidOpinion better of
    // b, b paidOpinion worse of a (and its own drive carries that, toward
    // raiding back); paid again without a refusal between, it is a's yoke.
    // Refusing: a's resolve gains refuseIntent and a thinks refuseOpinion
    // worse of b, as a refusal from Haven does. No roll.
    _pairDemand(a, b, kcal, s, d, ovs) {
      const C = cfg(), A = (((this.data || {}).migration) || {}).raids || {};
      const R = this.rivalsState();
      const came = this.villageRaidParty(a, { target: b }).length;
      const stood = this.villageRaidParty(b).length;
      let how = 'refuse', helpers = [];
      if (stood < came) {
        let help = 0;
        for (const c of (ovs || [])) {
          if (c === a || c === b) continue;
          let ok = false;
          try {
            ok = (this.isAllied(b.id, c.id) || this.isAllied(c.id, b.id)) && !this.isAllied(c.id, a.id) && !this.isAllied(a.id, c.id)
              && !!(this.villageKnowsVillage && this.villageKnowsVillage(c.id, a.id))
              && this.villageRegard(c.id, b.id) > this.villageRegard(c.id, a.id);
          } catch (e) { warn('ally ask', e); }
          if (!ok) continue;
          const n = this.villageRaidParty(c).length;
          if (n > 0) { helpers.push(c.id); help += n; }
        }
        if (stood + help >= came && helpers.length) how = 'ally';
        else if ((b.pantryKcal || 0) >= kcal) how = 'pay';
      }
      const rb = this._rivalOf(b);
      if (how === 'pay') {
        b.pantryKcal = (b.pantryKcal || 0) - kcal;
        a.pantryKcal = (a.pantryKcal || 0) + kcal;
        s.paid = (s.paid | 0) + 1;
        this._nudgeRegard(a.id, b.id, num(C.paidOpinion, 4), 'demand paid');
        this._nudgeRegard(b.id, a.id, -num(C.paidOpinion, 4), 'paid a demand');
        this._rivalDeed(a, 'demand');
        if (rb.yoked && rb.yoked.by === a.id) rb.yoked.lastPaid = d;
        else if (s.paid >= 2 && !rb.yoked) {
          rb.yoked = { by: a.id, day: d, lastPaid: d };
          R.log.push({ day: d, kind: 'yoked', village: b.id, by: a.id });
          try { if (this.knowsVillage && this.knowsVillage(b)) this.sayHavenNews(`${a.name} has put ${b.name} under its yoke: ${b.name} pays what ${a.name} asks, again and again.`, 'rival'); } catch (e) { warn('yoke news', e); }
        }
        R.log.push({ day: d, kind: 'demand-paid', village: b.id, by: a.id, kcal });
      } else {
        s.paid = 0;
        if (how === 'ally') { s.helpers = helpers; s.helpUntil = d + num(A.restDays, 14); }
        s.intent = +(num(s.intent, 0) + num(C.refuseIntent, 0.3)).toFixed(4);
        this._nudgeRegard(a.id, b.id, -num(C.refuseOpinion, 6), 'demand refused');
        if (rb.yoked && rb.yoked.by === a.id) { R.log.push({ day: d, kind: 'yoke-off', village: b.id, by: a.id, why: 'refused' }); rb.yoked = null; }
        R.log.push({ day: d, kind: 'demand-refused', village: b.id, by: a.id, kcal, how, helpers: helpers.length });
        try {
          if (how === 'ally' && this.knowsVillage && this.knowsVillage(a) && this.knowsVillage(b)) this.sayHavenNews(`Traders' word: ${a.name} demanded food of ${b.name}, and ${b.name}'s allies have said they will stand with it.`, 'rival');
        } catch (e) { warn('ally news', e); }
      }
      return how;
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
