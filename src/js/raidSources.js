// @ontology
// system: raid-sources
// description: RAIDS HAVE A KNOWN SOURCE (Steve 2026-12-17: "raids arent
//   random, they are a known onsequence of an enemy village getting more and
//   more powerr without being cheked plus a leader or members with certain
//   personlities." / "ver few things in this should be 'dice3 driven"; he
//   chose "Build it this way" for the raid design recorded in
//   docs/godpath/STEVE-ANSWERS.md). Every raid on Haven comes from a
//   neighbouring village or a monster den. A source's resolve to raid
//   (intent) is a leaky stock that grows each day from what is true for it
//   and fades when nothing pushes: a village from hunger, grudge and greed,
//   weighed by who leads it and who its people are (vaCharacter, the
//   leader's temperament) and by how weak Haven looks to it; a den from the
//   hunger of its brood (a headliner nobody killed claims ground and gathers
//   lesser monsters to it), what its ground feeds, how far Haven's stores
//   smell and how weak Haven looks. The building shows days before: a rumour,
//   then scouts or tracks seen at Haven's edge, each with its reason, then
//   the raid. The player can check it: feed them, ally, back a peaceful
//   claimant in their succession, hunt the den, or keep a double watch so
//   Haven looks strong. No daily raid roll.
// provides:
//   - raidState() -> {villages, dens, log}
//   - havenAsSeen() -> {able, people, stores, perHeadDays, wall, watch}: Haven as a neighbour or a den sees it
//   - villageRaidParty(ov) -> [{id, name, temperament}]: the people of that village who would come (their bold, their leader, their champion)
//   - villageLeaderTemper(ov) -> temperament | null: who leads that fire now
//   - villageDesperate(ov) -> bool: starving, and knows Haven's stores are full (its people come for Haven as a band)
//   - yokeSpare(ov, underDuress, lastKcal) -> {spare, send, hide, days}: what a conquered village can give this week: its stores past the nights a master leaves a hungry Haven (tributeWeek.hungryNights); still under duress and in famine or with stores lower than last week (lastKcal), it hides all of it (F1b/F3)
//   - yokeRises(ov) -> {stand, strength, opinion} | null: a conquered village throws off the yoke when it hates Haven and those who would stand outnumber Haven's strength (F3; no roll)
//   - strikeMeet(fighters, ov) -> {dead, wounded, fled, stood, theirFallen, loot, failed}: Haven's war party fights the village's people blow by blow (villageAgency _raidLineFight; hierarchy strike, roads plunder); wounds are village.health, deaths the fight's (F1)
//   - villageRaidDrive(ov) -> {push, parts, mult, weak, checked, want, demands}: today's push toward raiding Haven (pure; villageDriveToward(ov, 'haven'))
//   - villageDriveToward(ov, target) -> the same toward any fire it knows: Haven or another village (pure; R6/R7)
//   - villageRegard(aId, bId) -> -100..100: a village's regard of Haven (opinion) or of another village (ov.regard)
//   - _nudgeRegard(aId, bId, delta, why): moves it (Haven through _nudgeOpinion)
//   - villageDemandKcal(ourStores, ourPeople, theirStores, theirPeople) -> kcal: what closes the greed gap down to greedGapDays
//   - villageHelpers(atk, def) -> {ids, n}: def's allies pledged to stand with it against atk
//   - villageRaidsVillage(atk, def) -> {came, stood, helpers, loot, died, raiderDied}: one village raids another; the one place it is settled
//   - _driveTarget(target), _targetAsSeen(T, from): a target fire and how it looks
//   - raidDens() -> [{key, x, y, name, head, brood, wave, aggression}]: the dens that could raid (claimed headliner ground, uncleared held places)
//   - denRaidDrive(den) -> {push, hunger, smell, weak}: (pure)
//   - raidSourcesDaily(): grow and fade every source's intent, bind brood, step the warning stages, launch a raid at the top
//   - raidWarnings() -> [{key, kind, name, stage, text, why, choices}]: what Haven knows is building (the threat ask)
//   - raidCheck(key, how) -> {ok, ...}: feed | ally | watch | hunt | let
//   - denRaidLaunch() -> {den, raiders} | null: the den whose raid is due (havenGrowth havenRaidTick reads it)
//   - denGroundOf(x, y) -> den | null: the den whose ground this tile is (villagePressure awayRaidTick reads it)
//   - denBroodCap(den) -> n: how many its ground holds; unchecked, it grows with the days the den has stood
//   - _drawToDens(dens, ms, free, defOf) -> n moved: a den with room draws the lesser monsters within broodDraw tiles one tile a day toward its ground
//   - _broodBreeds(den, defOf) -> young | null: a brood of two or more with room raises a young of its commonest kind every broodBreedDays
// rules:
//   - no_roll: every step here is arithmetic on world state; the only variation is who the people are
//   - known_first: a raid launches only after its source has stood at the scout stage for scoutDays; the rumour comes at least rumourDays before that
//   - if_you_dont_know_it_doesnt_show: the rumour and the scouts are said at Haven; the threat ask lists only sources at a warning stage
// consumes:
//   - Game.data.migration.raids (src/data/migration.json)
//   - vaCharacter, ensureFaces, villageKnowsVillage, isAllied, villageInDisorder, pantryKcalLive, worldMonsters, spawnWorldMonster, syncMonsterAlias, monsterNoun, sayHavenNews, journalNote, _vaStageRaidDefense, _removePantryKcal, _nudgeOpinion, proposeAlliance, _musterAway, fieldFight, hurtVillager, removeWorldMonster, havenTier, heldEnsure, stageBeatsState
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const Game = S.Game;
  const warn = (w, e) => console.warn('[raids] ' + w, e && e.message ? e.message : e);
  const BOLD = { bold: 0.85, hotheaded: 0.9, reckless: 0.9, steady: 0.5, cautious: 0.2, gentle: 0.25, anxious: 0.15, stoic: 0.5, curious: 0.6, warm: 0.3 };

  function cfg() {
    const m = (Game.data && Game.data.migration) || {};
    return m.raids || {};
  }
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function today(g) { return ((g.state && g.state.scholar) || {}).day || 0; }
  function cheb(ax, ay, bx, by) { return Math.max(Math.abs(ax - bx), Math.abs(ay - by)); }
  function havenXY(g) { const v = g.state.village || {}; return { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 }; }
  function firstName(s) { return String(s || '').split(' ')[0]; }

  const methods = {
    raidState() {
      const st = this.state;
      if (!st.raidSrc) st.raidSrc = { villages: {}, dens: {}, log: { raids: 0, villageRaids: 0, denRaids: 0, warnedRaids: 0, rumours: 0, scouts: 0, checks: {}, awayHunts: 0 } };
      return st.raidSrc;
    },

    // Haven as a neighbour or a den sees it: the able people at home (healthy,
    // not away), the bearer if home, its wall, and a double watch.
    havenAsSeen() {
      const A = cfg();
      const v = this.state.village || {};
      const away = v.away || {};
      const hp = v.health || {};
      const me = this.villagerId;
      let able = 0, people = 0;
      for (const id of (v.roster || [])) {
        if (!id) continue;
        try { if (this.deadMarked && this.deadMarked(id)) continue; } catch (e) { warn('dead', e); }
        people++;
        if (id === me) continue;
        if (away[id]) continue;
        const h = hp[id];
        if (h !== undefined && h <= num(A.ableHealth, 40)) continue;
        able++;
      }
      const hx = havenXY(this);
      if (this.map && this.map.px === hx.x && this.map.py === hx.y) able++;
      let stores = 0;
      try { stores = this.pantryKcalLive ? this.pantryKcalLive(v) : 0; } catch (e) { warn('stores', e); }
      let wall = 0;
      try { wall = (this.havenTier && this.havenTier() >= 2) ? num(A.wallWorth, 2) : 0; } catch (e) { warn('wall', e); }
      const watch = (v.raidWatchUntil || 0) >= today(this) ? num(A.watchWorth, 2) : 0;
      return { able, people, stores, perHeadDays: stores / Math.max(1, people) / 2000, wall, watch, strength: able + wall + watch };
    },

    // The people of that village who would come: its leader and champion,
    // and every grown adult whose temperament is bold enough (goBold). For
    // a raid on Haven (opts.haven) a starving village whose people know
    // Haven's stores are full (villageDesperate) comes as a band: every
    // grown adult to goAgeMax, the timid too, because there is nothing at
    // home (Steve 2026-12-18: "Raids should be a little less rare").
    villageRaidParty(ov, opts) {
      const A = cfg();
      const out = [];
      if (!ov || !Array.isArray(ov.roster)) return out;
      let faces = null;
      try { faces = this.ensureFaces ? this.ensureFaces(ov) : null; } catch (e) { warn('faces', e); }
      const lead = faces && faces.leader ? firstName(faces.leader.name) : null;
      const champ = faces && faces.champion ? firstName(faces.champion.name) : null;
      let band = false;
      try { band = !!(opts && (opts.haven ? this.villageDesperate(ov) : opts.target ? this.villageDesperate(ov, opts.target) : false)); } catch (e) { warn('band', e); }
      for (const p of ov.roster) {
        if (!p || p.alive === false) continue;
        const age = p.age | 0;
        if (age < 18 || age > num(A.goAgeMax, 60)) continue;
        const fn = firstName(p.name);
        const b = BOLD[p.temperament] != null ? BOLD[p.temperament] : 0.5;
        if (fn === lead || fn === champ || b >= num(A.goBold, 0.6) || band) out.push({ id: p.id, name: p.name, temperament: p.temperament || null });
      }
      return out;
    },

    // A starving village that knows the other fire's stores are full (Haven,
    // or target, another village): in famine, and the other's stores a head
    // stand greedGapDays or more above theirs (what greed reads). Its people
    // come as a band (villageRaidParty).
    villageDesperate(ov, target) {
      const A = cfg();
      if (!ov || !ov.famine || ov.extinct) return false;
      const T = this._driveTarget(target);
      if (!T) return false;
      let known = false;
      try { known = !!(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, T.id)); } catch (e) { warn('desperate known', e); }
      if (!known) return false;
      const theirDays = Math.max(0, ov.pantryKcal || 0) / (Math.max(1, ov.population | 0) * 2000);
      return this._targetAsSeen(T).perHeadDays - theirDays - num(A.greedGapDays, 5) > 0;
    },

    // ONE DRIVE, ANY FIRE (R6/R7, Steve 2026-12-29: "Rivals need to play the
    // game like any other village." / "Rivalry should be a product of fate
    // for villages who happen to be near eachother with conflicting needs or
    // personalities etc. not pre programmed conflict."). A target is Haven
    // ('haven' or null) or another village. -> {id, ov|null, haven}
    _driveTarget(target) {
      if (target == null || target === 'haven') return { id: 'haven', ov: null, haven: true };
      const ov = typeof target === 'object' ? target : (this.state.otherVillages || []).find(o => o && o.id === target);
      return ov && ov.id ? { id: ov.id, ov, haven: false } : null;
    },
    // The target as a neighbour sees it: Haven as havenAsSeen; a village by
    // its stores a head and those who would stand for it (villageRaidParty),
    // with any ally who pledged to stand with it against this one (helpers).
    _targetAsSeen(T, from) {
      if (T.haven) return this.havenAsSeen();
      const v = T.ov;
      const people = Math.max(0, v.population | 0);
      const stores = Math.max(0, v.pantryKcal || 0);
      let stood = 0;
      try { stood = this.villageRaidParty(v).length; } catch (e) { warn('seen stood', e); }
      let help = 0;
      try { help = from && this.villageHelpers ? this.villageHelpers(from, v).n : 0; } catch (e) { warn('seen help', e); }
      return { able: stood, people, stores, perHeadDays: stores / Math.max(1, people) / 2000, wall: 0, watch: 0, strength: stood + help };
    },
    // A village's regard of another fire, -100..100: of Haven its opinion;
    // of a village what has passed between them (ov.regard), fed by raids,
    // demands, gifts, takes on its ground and lies believed.
    villageRegard(aId, bId) {
      const a = (this.state.otherVillages || []).find(o => o && o.id === aId);
      if (!a) return 0;
      if (bId === 'haven') return num(a.opinion, 0);
      return num((a.regard || {})[bId], 0);
    },
    _nudgeRegard(aId, bId, delta, why) {
      if (bId === 'haven') { try { if (this._nudgeOpinion) this._nudgeOpinion(aId, delta, why); } catch (e) { warn('nudge haven', e); } return; }
      const a = (this.state.otherVillages || []).find(o => o && o.id === aId);
      if (!a || !bId || aId === bId || !delta) return;
      a.regard = a.regard || {};
      a.regard[bId] = Math.max(-100, Math.min(100, num(a.regard[bId], 0) + delta));
    },
    // What a demand asks (R6/R7): the kcal that closes the larder gap greed
    // reads down to greedGapDays, so the demander's want is met and the
    // other keeps the rest. 0 when there is no gap past greedGapDays.
    villageDemandKcal(ourStores, ourPeople, theirStores, theirPeople) {
      const A = cfg();
      const op = Math.max(1, ourPeople | 0), tp = Math.max(1, theirPeople | 0);
      const gap = theirStores / tp / 2000 - ourStores / op / 2000 - num(A.greedGapDays, 5);
      if (gap <= 0) return 0;
      return Math.max(0, Math.round(Math.min(theirStores, gap * 2000 / (1 / tp + 1 / op))));
    },

    // The temperament of whoever leads that fire now (ov.faces.leaderTemper
    // when a succession named one; else the roster person who leads).
    villageLeaderBold(ov) {
      const t = this.villageLeaderTemper(ov);
      return t && BOLD[t] != null ? BOLD[t] : 0.5;
    },

    // The leader's temperament itself (null when nobody is known to lead).
    villageLeaderTemper(ov) {
      try {
        const faces = this.ensureFaces ? this.ensureFaces(ov) : null;
        if (faces && faces.leaderTemper && BOLD[faces.leaderTemper] != null) return faces.leaderTemper;
        const lead = faces && faces.leader ? firstName(faces.leader.name) : null;
        const p = (ov.roster || []).find(x => x && firstName(x.name) === lead);
        if (p && BOLD[p.temperament] != null) return p.temperament;
      } catch (e) { warn('leader', e); }
      return null;
    },

    // Haven's war party meets a village's people (a strike or a plunder):
    // a real fight, not a headcount (F1, Steve 2026-12-29: "Rivals need to
    // play the game like any other village."). Those who stand for the
    // village (villageRaidParty: its bold, its leader, its champion) meet
    // Haven's fighters one at a time, blow by blow, in the same line fight
    // Haven's own defence fights (villageAgency.js _raidLineFight: fieldFight
    // with their raider health, blows and gear, the rest of the line beside
    // them). What the blows did is in village.health (hurtVillager), and the
    // mending heals it; a death is the fight's. Haven's people came to them,
    // so they are not cornered and can fall back. If the defenders outlast
    // Haven's line the strike failed: nothing is carried home. Otherwise the
    // spoils are what the fighters who walk home can carry (spoilsCarry a
    // head), never more than the village's stores.
    strikeMeet(fighters, ov) {
      const A = cfg();
      const v = this.state.village || {};
      const hp = v.health || {};
      const hOf = id => (hp[id] == null ? 100 : hp[id]);
      const ours = (fighters || []).slice().sort((a, b) => hOf(b) - hOf(a));
      let stood = [];
      try { stood = ov ? this.villageRaidParty(ov) : []; } catch (e) { warn('strike stood', e); }
      let t = { dead: [], wounded: [], fled: [], theirDead: 0, fallenFoes: [], standing: 0, left: ours.length };
      if (stood.length && ours.length) {
        try { if (this.havenArmsUp) this.havenArmsUp(ours); } catch (e) { warn('strike arms', e); }
        // They fight at the village's own fire, so one who falls there lies there
        // (hurtVillager registers the death where the villager stands); the
        // living walk back, so their own places are restored afterwards.
        const was = {};
        if (ov && ov.x != null && this.npcSetNode) for (const id of ours) {
          const np = v.nodePos && v.nodePos[id], gp = v.positions && v.positions[id];
          was[id] = { np: np ? { nx: np.nx, ny: np.ny } : null, gp: gp ? Object.assign({}, gp) : null };
          try { this.npcSetNode(id, ov.x, ov.y); } catch (e) { warn('strike place', e); }
        }
        try { t = this._raidLineFight(ov, stood, ours, { cause: 'raid', cornered: false }) || t; } catch (e) { warn('strike fight', e); }
        const gone = t.dead || [];
        for (const id of Object.keys(was)) {
          if (gone.indexOf(id) >= 0) continue;
          v.nodePos = v.nodePos || {};
          if (was[id].np) v.nodePos[id] = was[id].np; else delete v.nodePos[id];
          if (was[id].gp) { v.positions = v.positions || {}; v.positions[id] = was[id].gp; }
        }
      }
      const fallenIds = t.fallenFoes || [];
      const theirFallen = stood.filter(p => p.id && fallenIds.indexOf(p.id) >= 0);
      for (const p of stood) if (theirFallen.length < (t.theirDead | 0) && theirFallen.indexOf(p) < 0 && !p.id) theirFallen.push(p);
      const failed = (t.standing | 0) > (t.left | 0);
      const carriers = failed ? 0 : Math.max(0, ours.length - t.dead.length - (t.fled || []).length);
      const loot = Math.max(0, Math.min(Math.max(0, Math.round((ov && ov.pantryKcal) || 0)), carriers * num(A.spoilsCarry, 1200)));
      return { dead: t.dead, wounded: t.wounded, fled: t.fled || [], stood, theirFallen, loot, failed };
    },

    // WHAT A CONQUERED VILLAGE GIVES (F1b, Steve 2026-12-29: "Rivals need to
    // play the game like any other village."): what it actually has. The rule
    // Haven lives under as a vassal (tributeWeek.js): under hungryNights of food
    // (2,000 kcal a head a day, as villageRaidDrive counts their days) a fire is
    // hungry and its master waits; so a conquered fire keeps hungryNights and
    // the rest is the week's tribute; with nothing past that it sends nothing
    // and owes nothing. SABOTAGE IS HUNGER (F3): while it is still under
    // duress and its own food is failing (famine, from its daily life, or
    // stores lower than they were at last week's tribute, lastKcal), it fears
    // the coming weeks and hides what it could spare ("lost on the road").
    // Was: a flat 7,000 (struck) or 5,000 (yielded) a week, the shortfall
    // charged as arrears, and a 12% roll.
    yokeSpare(ov, underDuress, lastKcal) {
      const A = cfg();
      const out = { spare: 0, send: 0, hide: 0, days: 0 };
      if (!ov || ov.extinct) return out;
      const day = Math.max(1, ov.population | 0) * 2000;
      const have = Math.max(0, Math.round(ov.pantryKcal || 0));
      out.days = have / day;
      const TW = (this.data && this.data.migration && this.data.migration.tributeWeek) || {};
      out.spare = Math.max(0, have - Math.round(day * num(TW.hungryNights, 3)));
      if (underDuress && (ov.famine || (lastKcal != null && have < lastKcal))) out.hide = out.spare;
      out.send = out.spare - out.hide;
      return out;
    },

    // THE YOKE IS THROWN OFF BY WHO THEY ARE (F3): a conquered village rises
    // when it hates Haven (its opinion below 0: where villageRaidDrive starts
    // counting a grudge) and those who would stand for
    // it (villageRaidParty) outnumber Haven's strength as a raid reads it
    // (havenAsSeen: able people at home, wall, watch). Was: a 5% weekly roll.
    yokeRises(ov) {
      if (!ov || ov.extinct) return null;
      const op = ov.opinion || 0;
      if (op >= 0) return null;
      let stand = 0, strength = 0;
      try { stand = this.villageRaidParty(ov).length; } catch (e) { warn('yoke stand', e); return null; }
      try { strength = this.havenAsSeen().strength; } catch (e) { warn('yoke strength', e); return null; }
      return stand > strength ? { stand, strength, opinion: op } : null;
    },

    // Today's push on a village toward raiding Haven. Pure.
    villageRaidDrive(ov) { return this.villageDriveToward(ov, 'haven'); },

    // Today's push on a village toward any fire it knows (Haven or another
    // village), from the same parts: its own hunger, its grudge (its regard
    // of that fire and the people it lost to it), its greed (the larder
    // gap), weighed by who it is and leads it and by how weak the other
    // looks. want: what a demand would ask (villageDemandKcal). Pure.
    villageDriveToward(ov, target) {
      const A = cfg();
      const out = { push: 0, parts: { hunger: 0, grudge: 0, greed: 0 }, mult: 0, weak: 0, checked: null, party: 0, want: 0 };
      if (!ov || ov.extinct || (ov.population | 0) <= 0) { out.checked = 'gone'; return out; }
      const T = this._driveTarget(target);
      if (!T || T.id === ov.id || (T.ov && (T.ov.extinct || (T.ov.population | 0) <= 0))) { out.checked = 'gone'; return out; }
      let known = false;
      try { known = !!(this.villageKnowsVillage && this.villageKnowsVillage(ov.id, T.id)); } catch (e) { warn('known', e); }
      if (!known) { out.checked = 'unknown'; return out; }
      try { if (this.isAllied && (T.haven ? this.isAllied('haven', ov.id) : (this.isAllied(ov.id, T.id) || this.isAllied(T.id, ov.id)))) { out.checked = 'allied'; return out; } } catch (e) { warn('allied', e); }
      // A fire in disorder looks to nobody, except the one it is feuding with.
      try {
        if (this.villageInDisorder && this.villageInDisorder(ov.id)) {
          const f = !T.haven && this.villageFeuding ? this.villageFeuding(ov.id) : null;
          if (!(f && (f.a === T.id || f.b === T.id))) { out.checked = 'disorder'; return out; }
        }
      } catch (e) { warn('disorder', e); }
      const party = this.villageRaidParty(ov, T.haven ? { haven: true } : { target: T.ov }).length;
      out.party = party;
      if (party < num(A.minParty, 2)) { out.checked = 'few'; return out; }
      const inner = ov.inner || {};
      if (ov.famine) out.parts.hunger = num(A.hunger, 0.1) * (1 + Math.min(5, inner.famineDays | 0) / 5);
      const op = this.villageRegard(ov.id, T.id);
      const lost = T.haven ? (ov.lostToHaven | 0) : (((ov.lostTo || {})[T.id]) | 0);
      if (op < 0) out.parts.grudge = num(A.grudge, 0.1) * (-op / 100) * (1 + Math.min(3, lost) / 3);
      const hv = this._targetAsSeen(T, ov);
      const theirDays = Math.max(0, ov.pantryKcal || 0) / (Math.max(1, ov.population | 0) * 2000);
      const gap = hv.perHeadDays - theirDays - num(A.greedGapDays, 5);
      if (gap > 0) {
        out.parts.greed = num(A.greed, 0.05) * Math.min(1, gap / num(A.greedFullDays, 20));
        out.want = this.villageDemandKcal(Math.max(0, ov.pantryKcal || 0), ov.population | 0, hv.stores, hv.people);
      }
      let ch = { bold: 0.5, giving: 0.5 };
      try { ch = this.vaCharacter ? this.vaCharacter(ov) : ch; } catch (e) { warn('character', e); }
      const lb = this.villageLeaderBold(ov);
      // A starving band that knows Haven's stores are full (villageDesperate)
      // is past being timid: hunger, not temperament, makes up its mind, so
      // it acts at least as boldly as bandBold. Its giving still holds it.
      out.band = !!this.villageDesperate(ov, T.haven ? null : T.ov);
      const bold = (ch.bold + lb) / 2;
      out.mult = (out.band ? Math.max(bold, num(A.bandBold, 1)) : bold) * (1.5 - ch.giving);
      out.weak = Math.min(2, party / Math.max(1, hv.strength));
      const drive = out.parts.hunger + out.parts.grudge + out.parts.greed;
      out.push = +(drive * out.mult * out.weak).toFixed(4);
      // Greed leads and they are the stronger: they ask before they take.
      out.demands = out.weak > 1 && out.want > 0 && out.parts.greed > out.parts.hunger && out.parts.greed > out.parts.grudge;
      return out;
    },

    // Who would stand with def against atk: def's allies that know atk, are
    // not allied with it, think better of def than of atk, and pledged when
    // def asked (a pledge from a refused demand, rivals.js; pledges lapse at
    // helpUntil). -> {ids, n}
    villageHelpers(atk, def) {
      const out = { ids: [], n: 0 };
      try {
        const R = this.state.rivals;
        const s = R && R.pairs && R.pairs[atk.id + '>' + def.id];
        if (!s || !s.helpers || (s.helpUntil | 0) < today(this)) return out;
        for (const id of s.helpers) {
          const c = (this.state.otherVillages || []).find(o => o && o.id === id);
          if (!c || c.extinct || (c.population | 0) <= 0) continue;
          const n = this.villageRaidParty(c).length;
          if (n > 0) { out.ids.push(id); out.n += n; }
        }
      } catch (e) { warn('helpers', e); }
      return out;
    },

    // ONE VILLAGE RAIDS ANOTHER (R6/R7; the one place a raid between two
    // foreign fires is settled, feuds included). No roll: those who come
    // (villageRaidParty toward def) meet those who stand (def's party and
    // any pledged helpers' parties). The raiders no defender meets carry
    // spoilsCarry a head home, never more than def's stores. When the
    // raiders outnumber the defenders the one at the front of the defence
    // dies; when the defenders stand two to one (met by two, as strikeMeet)
    // the raiders' front falls. Each side remembers: the raided (and every
    // helper who stood) think raidedOpinion worse of the raider, and each
    // side counts its dead against the other (lostTo, what grudge reads).
    // -> {came, stood, helpers, loot, died, raiderDied}
    villageRaidsVillage(atk, def) {
      const A = cfg(), RC = (((this.data || {}).migration) || {}).rivals || {};
      const d = today(this);
      const came = this.villageRaidParty(atk, { target: def });
      const H = this.villageHelpers(atk, def);
      let stood = this.villageRaidParty(def);
      for (const id of H.ids) {
        const c = (this.state.otherVillages || []).find(o => o && o.id === id);
        if (c) stood = stood.concat(this.villageRaidParty(c));
      }
      const free = Math.max(0, came.length - stood.length);
      const loot = Math.max(0, Math.min(Math.max(0, Math.round(def.pantryKcal || 0)), free * num(A.spoilsCarry, 1200)));
      def.pantryKcal = Math.max(0, (def.pantryKcal || 0) - loot);
      atk.pantryKcal = (atk.pantryKcal || 0) + loot;
      def.raidedDay = d;
      let died = 0, raiderDied = 0;
      if (came.length > stood.length && (def.population | 0) > 1) {
        const front = stood.find(p => (def.roster || []).some(x => x && x.id === p.id)) || null;
        def.population = (def.population | 0) - 1; died = 1;
        try { if (this._migFace) this._migFace(def, null, front ? front.id : null); } catch (e) { warn('raid face', e); }
        def.lostTo = def.lostTo || {}; def.lostTo[atk.id] = (def.lostTo[atk.id] | 0) + 1;
      }
      if (came.length && stood.length >= 2 * came.length && (atk.population | 0) > 1) {
        atk.population = (atk.population | 0) - 1; raiderDied = 1;
        try { if (this._migFace) this._migFace(atk, null, came[0].id); } catch (e) { warn('raider face', e); }
        atk.lostTo = atk.lostTo || {}; atk.lostTo[def.id] = (atk.lostTo[def.id] | 0) + 1;
      }
      const hurt = num(RC.raidedOpinion, -40);
      this._nudgeRegard(def.id, atk.id, hurt, 'raided');
      for (const id of H.ids) this._nudgeRegard(id, atk.id, hurt, 'raided an ally');
      try { const f = this.villageFeuding ? this.villageFeuding(atk.id) : null; if (f && (f.a === def.id || f.b === def.id)) f.raids = (f.raids | 0) + 1; } catch (e) { warn('feud count', e); }
      def.news = def.news || [];
      def.news.push(`⚔️ ${atk.name} raided us on day ${d}.`);
      try {
        if (this.knowsVillage && this.knowsVillage(atk) && this.knowsVillage(def)) {
          this.sayHavenNews(`🧳 Traders' word: ${atk.name} raided ${def.name}${H.ids.length ? ', and ' + def.name + '\'s allies stood with them' : ''}${died ? '; someone at ' + def.name + ' died' : ''}${raiderDied ? '; ' + atk.name + ' left one of its own on the ground' : ''}.`, 'rival');
        }
      } catch (e) { warn('raid news', e); }
      const R0 = this.raidState();
      R0.log.pairRaids = (R0.log.pairRaids || 0) + 1;
      return { came: came.length, stood: stood.length, helpers: H.ids, loot, died, raiderDied };
    },

    // The dens that could raid Haven: a lapsed headliner's claimed ground
    // (stageBeats), and an uncleared held place whose holder is wave 3+.
    // Titans and campaign pieces keep their own campaigns and never make a
    // den (the census: a Herald met at Haven up to 42 times a run).
    raidDens() {
      const A = cfg();
      const out = [];
      const ms = this.worldMonsters ? (this.worldMonsters() || []) : [];
      const defOf = id => ((this.data || {}).monsters || []).find(d => d.id === id) || {};
      const notTitan = (m, id) => !(m && (m.titan || m.campaign || m.networkNode)) && !(this.isTitan && this.isTitan(id));
      for (const m of ms) {
        if (!m || !(m.claimsGround) || (m.hp | 0) <= 0 || !notTitan(m, m.id)) continue;
        const d = defOf(m.id);
        out.push({ key: 'claim:' + (m.claimsGround.key || m.id), x: m.claimsGround.x, y: m.claimsGround.y, head: m, mid: m.id, wave: d.wave || 1, aggression: d.aggression, behavior: d.behavior });
      }
      try {
        const held = (this.state.held && this.state.held.places) || [];
        for (const p of held) {
          if (!p || p.cleared || !p.mid || !notTitan(null, p.mid)) continue;
          const d = defOf(p.mid);
          if ((d.wave || 1) < num(A.denMinWave, 3)) continue;
          out.push({ key: 'held:' + p.id, x: p.x, y: p.y, head: null, held: p, mid: p.mid, wave: d.wave || 1, aggression: d.aggression, behavior: d.behavior });
        }
      } catch (e) { warn('held dens', e); }
      for (const dn of out) {
        try { dn.name = this.monsterNoun ? this.monsterNoun(dn.mid) : (defOf(dn.mid).name || 'something'); } catch (e) { dn.name = 'something'; }
        dn.brood = ms.filter(m => m && m.broodOf === dn.key && (m.hp | 0) > 0);
      }
      return out;
    },

    denAggression(den) {
      const A = cfg();
      const tbl = A.denAggression || {};
      let a = num(tbl[den.aggression], num(A.denAggressionDefault, 0.5));
      if (/passive/.test(String(den.behavior || ''))) a *= num(A.passiveFactor, 0.5);
      return a;
    },

    // Today's push on a den toward Haven. Pure. Its mouths (head and
    // brood) eat; its ground feeds groundKcal a day; the shortfall is
    // hunger; Haven's stores smell over the distance; Haven looks weak or
    // strong against the brood's number.
    denRaidDrive(den) {
      const A = cfg();
      const ds = this.raidState().dens[den.key] || {};
      const mouths = 1 + (den.brood || []).length;
      const short = mouths * num(A.mouthKcal, 3000) - num(A.groundKcal, 6000) - (ds.fedToday || 0);
      const hv = this.havenAsSeen();
      const h = havenXY(this);
      const dist = Math.max(1, cheb(den.x, den.y, h.x, h.y));
      const smell = Math.min(1, hv.stores / num(A.smellKcal, 60000)) / dist;
      const weak = Math.min(2, mouths / Math.max(1, hv.strength));
      const hunger = Math.max(0, short) / num(A.hungerNorm, 6000);
      return { push: +(hunger * this.denAggression(den) * smell * weak * num(A.denPush, 1)).toFixed(4), hunger, smell, weak, mouths };
    },

    // The tile's den, if it lies on a den's ground.
    denGroundOf(x, y) {
      const A = cfg();
      for (const dn of this.raidDens()) if (cheb(x, y, dn.x, dn.y) <= num(A.denRadius, 1)) return dn;
      return null;
    },

    // Roaming monsters that come onto a den's ground join its brood, up to
    // what the ground can hold (broodMax); a brood stays on its ground.
    // Unchecked, a den grows: the ground it has held longer holds more
    // (broodMax, one more every broodGrowDays it stands, to broodCap).
    denBroodCap(dn) {
      const A = cfg();
      const s = this.raidState().dens[dn.key] || {};
      const since = (dn.head && dn.head.claimsGround && dn.head.claimsGround.day != null) ? dn.head.claimsGround.day : (s.since != null ? s.since : today(this));
      const grown = Math.floor(Math.max(0, today(this) - since) / Math.max(1, num(A.broodGrowDays, 10)));
      return Math.min(num(A.broodCap, 8), num(A.broodMax, 3) + grown);
    },

    _bindBrood(dens) {
      const A = cfg();
      const ms = this.worldMonsters ? (this.worldMonsters() || []) : [];
      const defOf = id => ((this.data || {}).monsters || []).find(d => d.id === id) || {};
      const free = m => !(!m || m.broodOf || m.claimsGround || m.lairOf || m.holds || m.titan || m.campaign || m.networkNode || m.lingering || m.headliner || (m.hp | 0) <= 0 || (this.isTitan && this.isTitan(m.id)));
      this._drawToDens(dens, ms, free, defOf);
      for (const dn of dens) {
        let n = dn.brood.length;
        const cap = this.denBroodCap(dn);
        for (const m of ms) {
          if (n >= cap) break;
          if (!free(m)) continue;
          if ((defOf(m.id).wave || 1) > dn.wave) continue;
          // The brood keeps the ground around its head; the head's own tile
          // (a holder's place) is the head's alone.
          const dd = cheb(m.tx, m.ty, dn.x, dn.y);
          if (dd < 1 || dd > num(A.denRadius, 1)) continue;
          m.broodOf = dn.key; n++;
          dn.brood.push(m);
        }
        if (n < cap) this._broodBreeds(dn, defOf);
      }
    },

    // A BROOD BREEDS (2026-12-18, Steve: "Raids should be a little less
    // rare"): a brood of two or more on a den's ground, with room on it,
    // raises one young every broodBreedDays, of its commonest kind (ties by
    // id), as the wild's animals do. A head alone, or with one, raises none;
    // a brood its ground no longer feeds (its hunger, denRaidDrive's, at
    // broodBreedHunger or more) raises none: a starving den grows only by
    // the strays it draws. No roll: who is there, the room, the food and the
    // days decide it.
    _broodBreeds(dn, defOf) {
      const A = cfg();
      const every = num(A.broodBreedDays, 0);
      if (!(every > 0)) return null;
      const s = this.raidState().dens[dn.key];
      if (!s) return null;
      const d = today(this);
      if (s.lastYoung == null) s.lastYoung = s.since != null ? s.since : d;
      if (d - s.lastYoung < every) return null;
      const kinds = {};
      let alive = 0;
      for (const m of dn.brood) if (m && (m.hp | 0) > 0) { (kinds[m.id] = kinds[m.id] || []).push(m); alive++; }
      if (alive < 2) return null;
      const short = (1 + alive) * num(A.mouthKcal, 3000) - num(A.groundKcal, 6000) - (s.fedToday || 0);
      if (Math.max(0, short) / num(A.hungerNorm, 6000) >= num(A.broodBreedHunger, 1)) return null;
      let kind = null;
      for (const id of Object.keys(kinds).sort()) if (!kind || kinds[id].length > kinds[kind].length) kind = id;
      const parent = kinds[kind][0];
      let young = null;
      try { young = this.spawnWorldMonster(defOf(kind).id ? defOf(kind) : kind, parent.tx, parent.ty, { mx: parent.mx, my: parent.my }); } catch (e) { warn('brood young', e); }
      if (!young) return null;
      young.tx = parent.tx; young.ty = parent.ty; young.broodOf = dn.key;
      dn.brood.push(young);
      s.lastYoung = d;
      const R0 = this.raidState();
      R0.log.young = (R0.log.young || 0) + 1;
      return young;
    },

    // LESSER THINGS GATHER TO A DEN (2026-12-18, Steve: "Raids should be a
    // little less rare"): a den with room on its ground (denBroodCap) draws
    // the lesser monsters roaming within broodDraw tiles of it, one tile a
    // day toward its ground, nearest first; each goes to the nearest den
    // that has room. Its ground binds it when it arrives (_bindBrood). No
    // monster steps onto Haven's tile or leaves the tile the player stands
    // on. No roll: where they are, and the den's room, decide it.
    _drawToDens(dens, ms, free, defOf) {
      const A = cfg();
      const reach = num(A.broodDraw, 0);
      if (!(reach > 1) || !dens.length) return 0;
      const h = havenXY(this);
      const map = this.map || {};
      const room = {};
      for (const dn of dens) room[dn.key] = this.denBroodCap(dn) - dn.brood.length;
      const pulls = [];
      for (const m of ms) {
        if (!free(m) || m.tx == null || m.ty == null) continue;
        if (m.tx === map.px && m.ty === map.py) continue;
        let best = null;
        for (const dn of dens) {
          if (!(room[dn.key] > 0) || (defOf(m.id).wave || 1) > dn.wave) continue;
          const dd = cheb(m.tx, m.ty, dn.x, dn.y);
          if (dd <= num(A.denRadius, 1) || dd > reach) continue;
          if (!best || dd < best.dd || (dd === best.dd && dn.key < best.dn.key)) best = { dn, dd };
        }
        if (best) pulls.push({ m, dn: best.dn, dd: best.dd });
      }
      pulls.sort((a, b) => a.dd - b.dd);
      let moved = 0;
      for (const p of pulls) {
        if (!(room[p.dn.key] > 0)) continue;
        const nx = p.m.tx + Math.sign(p.dn.x - p.m.tx), ny = p.m.ty + Math.sign(p.dn.y - p.m.ty);
        if (nx === h.x && ny === h.y) continue;
        p.m.tx = nx; p.m.ty = ny; moved++;
        if (cheb(nx, ny, p.dn.x, p.dn.y) <= num(A.denRadius, 1)) room[p.dn.key]--;
      }
      if (moved) { try { if (this.syncMonsterAlias) this.syncMonsterAlias(); } catch (e) { warn('draw alias', e); } }
      const R0 = this.raidState();
      R0.log.drawn = (R0.log.drawn || 0) + moved;
      return moved;
    },

    raidSourcesDaily() {
      if (this.over || !this.state.village) return;
      if (this.scatterActive && this.scatterActive()) return;
      const A = cfg();
      const R0 = this.raidState();
      const d = today(this);
      const fade = num(A.fade, 0.1);
      // Villages.
      for (const ov of (this.state.otherVillages || [])) {
        if (!ov || !ov.id) continue;
        const s = R0.villages[ov.id] = R0.villages[ov.id] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
        const dr = this.villageRaidDrive(ov);
        s.intent = +(s.intent * (1 - fade) + dr.push).toFixed(4);
        s.why = dr.parts; s.checked = dr.checked;
        this._raidStep('v', ov.id, s, d, { name: ov.name || 'a neighbour', party: dr.party, drive: dr });
      }
      // Dens.
      const dens = this.raidDens();
      this._bindBrood(dens);
      const live = {};
      for (const dn of dens) {
        live[dn.key] = 1;
        const s = R0.dens[dn.key] = R0.dens[dn.key] || { intent: 0, stage: 0, stageDay: 0, lastRaid: -999 };
        if (s.since == null) s.since = d;
        const dr = this.denRaidDrive(dn);
        s.fedToday = 0;
        s.intent = +(s.intent * (1 - fade) + dr.push).toFixed(4);
        s.x = dn.x; s.y = dn.y; s.name = dn.name; s.mouths = dr.mouths;
        this._raidStep('d', dn.key, s, d, { name: dn.name, party: dr.mouths, den: dn });
        // KNOWN (fights lane, lead 2026-12-28): a den the village was told
        // of (a headliner's claimed ground is announced when it is claimed;
        // any other den once its tracks were reported) is sign for the win
        // plan's errand, renewed each day the den stands.
        if (s.stage >= 1) s.known = true;
        if ((s.known || String(dn.key).indexOf('claim:') === 0) && typeof this.winPlanVillageKnows === 'function') {
          this.winPlanVillageKnows({ id: dn.mid, tx: dn.x, ty: dn.y }, 'den');
        }
      }
      // A den with no head or holder any more is gone: its brood scatters.
      for (const k of Object.keys(R0.dens)) {
        if (live[k]) continue;
        for (const m of (this.worldMonsters ? this.worldMonsters() : [])) if (m && m.broodOf === k) delete m.broodOf;
        delete R0.dens[k];
      }
    },

    // The warning ladder: rumour, then scouts (or tracks), then the raid,
    // each held for at least its days. Falling back below half the rumour
    // line, word goes quiet again.
    _raidStep(kind, key, s, d, info) {
      const A = cfg();
      const R0 = this.raidState();
      const rumourAt = num(A.rumourAt, 0.4), scoutAt = num(A.scoutAt, 0.7), raidAt = num(A.raidAt, 1);
      if (d - (s.lastRaid || -999) < num(A.restDays, 14)) { s.intent = Math.min(s.intent, rumourAt * 0.9); }
      if (s.stage > 0 && s.intent < rumourAt * 0.5) {
        s.stage = 0; s.stageDay = d; s.launch = false;
        try { if (this.journalNote) this.journalNote('village', 'raid-cooled', info.name + ' no longer looks toward Haven.'); } catch (e) { warn('journal', e); }
        return;
      }
      if (s.stage === 0 && s.intent >= rumourAt) {
        s.stage = 1; s.stageDay = d; R0.log.rumours++;
        const why = this._raidWhy(kind, s, info);
        this.sayHavenNews(kind === 'v'
          ? `🗣 Traders on the road say ${info.name} talks about Haven at its fire: ${why}.`
          : `🐾 Tracks at the edge of Haven's ground: ${this.articlePhrase ? this.articlePhrase(info.name) : info.name} has made a den close by, and something gathers to it (${why}).`, 'raid');
        try { if (this.journalNote) this.journalNote('village', 'raid-rumour', info.name + ': ' + why); } catch (e) { warn('journal', e); }
        return;
      }
      if (s.stage === 1 && s.intent >= scoutAt && d - s.stageDay >= num(A.rumourDays, 2)) {
        s.stage = 2; s.stageDay = d; R0.log.scouts++;
        const why = this._raidWhy(kind, s, info);
        this.sayHavenNews(kind === 'v'
          ? `👁 ${info.name}'s people were seen at the edge of Haven's ground, counting. About ${info.party} of them would carry spears. They will come unless something changes (${why}).`
          : `👁 ${this.articlePhrase ? this.articlePhrase(info.name) : info.name} and ${Math.max(0, info.party - 1)} more hunt the edge of Haven's ground at night. They will come for the stores unless something changes (${why}).`, 'raid');
        try { if (this.journalNote) this.journalNote('village', 'raid-scouts', info.name + ' is coming: ' + why); } catch (e) { warn('journal', e); }
        return;
      }
      if (s.stage === 2 && s.intent >= raidAt && d - s.stageDay >= num(A.scoutDays, 2)) {
        // ASKED BEFORE TAKEN (R6/R7): a stronger village driven most by
        // greed sends an envoy with a demand (rivals.js rivalAsk) instead;
        // a refusal adds to this same resolve, and then they come.
        if (kind === 'v' && info.drive && info.drive.demands && this.rivalAsk) {
          const ovA = (this.state.otherVillages || []).find(o => o && o.id === key);
          let asked = false;
          try { asked = !!(ovA && this.rivalAsk(ovA, info.drive.want)); } catch (e) { warn('ask', e); }
          if (asked) { s.stage = 0; s.stageDay = d; s.intent = 0; R0.log.demands = (R0.log.demands || 0) + 1; return; }
        }
        s.stage = 0; s.stageDay = d; s.lastRaid = d; s.intent = 0;
        R0.log.raids++; R0.log.warnedRaids++;
        if (kind === 'v') {
          R0.log.villageRaids++;
          const ov = (this.state.otherVillages || []).find(o => o && o.id === key);
          // They come to the treeline; a doubled watch turns the spears
          // into a speaker asking (villageAgency _vaGuardRaidStage).
          const guard = (ov && this._vaGuardRaidStage) ? this._vaGuardRaidStage(ov) : 'raid';
          if (guard !== 'raid') R0.log.deterred = (R0.log.deterred || 0) + 1;
          else if (ov && !this.state.pendingRaidDefense && this._vaStageRaidDefense) { ov.grudgeRaids = (ov.grudgeRaids | 0) + 1; this._vaStageRaidDefense(ov); try { if (this._rivalDeed) this._rivalDeed(ov, 'raid'); } catch (e) { warn('raid deed', e); } }
        } else {
          R0.log.denRaids++;
          s.launch = true;
        }
      }
    },

    _raidWhy(kind, s, info) {
      const out = [];
      if (kind === 'v') {
        const w = s.why || {};
        if (w.hunger > 0) out.push('they are starving');
        if (w.grudge > 0) out.push('they hold a grudge against Haven');
        if (w.greed > 0) out.push('Haven\'s stores look fat to them');
        const dr = info.drive || {};
        if (dr.weak >= 1) out.push('Haven looks thin at home');
      } else {
        out.push('its brood is hungry');
        const dn = info.den;
        if (dn && dn.brood && dn.brood.length) out.push(dn.brood.length + ' with it');
      }
      return out.join(', ') || 'it is restless';
    },

    // What Haven knows is building, with the ways to check it.
    raidWarnings() {
      const A = cfg();
      const R0 = this.raidState();
      const out = [];
      const hv = this.havenAsSeen();
      const watchOn = ((this.state.village || {}).raidWatchUntil || 0) >= today(this);
      for (const id of Object.keys(R0.villages)) {
        const s = R0.villages[id];
        if (!s || s.stage < 2 || s.answeredDay === today(this) || (s.letDay != null && s.letDay >= s.stageDay)) continue;
        const ov = (this.state.otherVillages || []).find(o => o && o.id === id);
        if (!ov || ov.extinct) continue;
        const feed = Math.round(Math.max(1, ov.population | 0) * 2000 * num(A.feedDays, 3));
        let allyOk = false;
        try { allyOk = (ov.opinion || 0) >= 10; } catch (e) { warn('ally', e); }
        out.push({ key: 'v:' + id, kind: 'village', name: ov.name, stage: s.stage,
          text: `${ov.name} is coming for Haven. ${this._raidWhy('v', s, { drive: this.villageRaidDrive(ov) })}.`,
          choices: [
            { id: 'feed', label: `Send them food (${feed.toLocaleString()} kcal)`, ok: hv.stores >= feed, why: hv.stores >= feed ? '' : 'Not that much in the stores.' },
            { id: 'ally', label: 'Offer an alliance', ok: allyOk, why: allyOk ? '' : 'They think too little of Haven to ally.' },
            { id: 'watch', label: 'Keep a double watch', ok: !watchOn, why: watchOn ? 'The watch is already doubled.' : '' },
            { id: 'let', label: 'Let it come', ok: true, why: '' },
          ] });
      }
      for (const key of Object.keys(R0.dens)) {
        const s = R0.dens[key];
        if (!s || s.stage < 2 || s.answeredDay === today(this) || (s.letDay != null && s.letDay >= s.stageDay)) continue;
        out.push({ key: 'd:' + key, kind: 'den', name: s.name, stage: s.stage,
          text: `${this.articlePhrase ? this.articlePhrase(s.name) : s.name} and its brood (${s.mouths || 1}) are coming for the stores.`,
          choices: [
            { id: 'hunt', label: 'Hunt the den before it comes', ok: true, why: '' },
            { id: 'watch', label: 'Keep a double watch', ok: !watchOn, why: watchOn ? 'The watch is already doubled.' : '' },
            { id: 'let', label: 'Let it come', ok: true, why: '' },
          ] });
      }
      return out;
    },

    // The player's checks on a source.
    raidCheck(key, how) {
      const A = cfg();
      const R0 = this.raidState();
      const d = today(this);
      const v = this.state.village || {};
      const [kind, ...rest] = String(key || '').split(':');
      const id = rest.join(':');
      const s = kind === 'v' ? R0.villages[id] : R0.dens[id];
      if (!s) return { ok: false, why: 'gone' };
      R0.log.checks[how] = (R0.log.checks[how] || 0) + 1;
      s.answeredDay = d;
      if (how === 'let') { s.letDay = d; return { ok: true, how }; }
      if (how === 'watch') {
        // The village sleeps armed for watchDays: everyone at home counts
        // as a spear, and each of them eats watchKcal more for the night.
        v.raidWatchUntil = d + num(A.watchDays, 4);
        const ppl = this.havenAsSeen().people;
        try { if (this._removePantryKcal) this._removePantryKcal(Math.round(ppl * num(A.watchKcal, 300))); } catch (e) { warn('watch cost', e); }
        this.say(`🔥 Haven doubles the watch: fires at the treeline, spears by every bed, for ${num(A.watchDays, 4)} nights. It costs sleep and food, and anyone watching from the dark can count it.`);
        return { ok: true, how };
      }
      if (kind === 'v') {
        const ov = (this.state.otherVillages || []).find(o => o && o.id === id);
        if (!ov) return { ok: false, why: 'gone' };
        if (how === 'feed') {
          const want = Math.round(Math.max(1, ov.population | 0) * 2000 * num(A.feedDays, 3));
          let paid = 0;
          try { paid = this._removePantryKcal ? (this._removePantryKcal(want) || 0) : 0; } catch (e) { warn('feed pay', e); }
          if (paid <= 0) return { ok: false, why: 'empty' };
          ov.pantryKcal = (ov.pantryKcal || 0) + paid;
          try { if (this.fedVillage) this.fedVillage(ov.id, paid); } catch (e) { console.warn('[ledger] fed', e); }
          if (ov.famine && ov.pantryKcal >= (ov.population | 0) * 2000) ov.famine = false;
          try { if (this._nudgeOpinion) this._nudgeOpinion(ov.id, num(A.feedOpinion, 10), 'fed'); } catch (e) { warn('feed opinion', e); }
          // A BAND THAT IS PAID LEARNS HAVEN PAYS (2026-12-18, Steve: "Raids
          // should be a little less rare"): the first basket in feedMemoryDays
          // cuts their resolve to feedKeeps; each one after it buys less
          // (1 - (1 - feedKeeps) / (1 + baskets already sent)). No roll.
          s.fed = (s.fed || []).filter(fd => d - fd < num(A.feedMemoryDays, 30));
          const keep = 1 - (1 - num(A.feedKeeps, 0.4)) / (1 + s.fed.length);
          s.fed.push(d);
          s.intent = +(s.intent * keep).toFixed(4);
          this.say(`🧺 Haven sends ${paid.toLocaleString()} kcal to ${ov.name}. Food in their pot is one less reason to come for yours.${s.fed.length > 1 ? ' They take it, and they remember Haven paid before: each basket buys less.' : ''}`);
          return { ok: true, how, paid, keep };
        }
        if (how === 'ally') {
          let r = null;
          try { r = this.proposeAlliance ? this.proposeAlliance(ov.id) : null; } catch (e) { warn('ally', e); }
          return { ok: !!r, how, result: r };
        }
      } else if (how === 'hunt') {
        return this.denHunt(id);
      }
      return { ok: false, why: 'no such check' };
    },

    // Hunt the den: Haven's fighters go to its ground and fight its head
    // and brood there, blow by blow (fieldFight), as a sortie does.
    denHunt(denKey) {
      const dn = this.raidDens().find(x => x.key === denKey);
      if (!dn) return { ok: false, why: 'gone' };
      let muster = [];
      try { muster = this._musterAway ? this._musterAway(3, 'defense') : []; } catch (e) { warn('hunt muster', e); }
      if (muster.length < 2) { this.say('Not enough fighters to hunt it: a hunt needs at least two besides you.'); return { ok: false, why: 'no-fighters' }; }
      const foes = [];
      if (dn.head) foes.push(dn.head);
      for (const m of dn.brood) foes.push(m);
      if (!dn.head && dn.held) {
        try {
          const def = ((this.data || {}).monsters || []).find(d0 => d0.id === dn.mid);
          if (def && this.spawnWorldMonster) { const hm = this.spawnWorldMonster(def, dn.x, dn.y, { holds: dn.held.id }); if (hm) foes.unshift(hm); }
        } catch (e) { warn('hunt holder', e); }
      }
      let fought = 0, killed = 0, lost = 0;
      const lead = muster[0];
      for (const m of foes) {
        if (!m || (m.hp | 0) <= 0) continue;
        const mdef = ((this.data || {}).monsters || []).find(d0 => d0.id === m.id);
        if (!mdef) continue;
        const allies = muster.filter(x => x !== lead);
        let rec = null;
        try { rec = this.fieldFight(lead, mdef, m, { allies: allies.length, allyVids: allies.slice() }); } catch (e) { warn('hunt fight', e); }
        if (!rec || !rec.outcome) break;
        fought++;
        try { this.hurtVillager(lead, rec.vTaken, 'monster', rec); } catch (e) { warn('hunt hurt', e); }
        if (rec.outcome === 'vKill') {
          killed++;
          try { if (this.recordWaveKill) this.recordWaveKill(m.id, lead, 'den', null); } catch (e) { warn('hunt ledger', e); }
          try { if (dn.held && m.holds === dn.held.id) { dn.held.cleared = true; dn.held.clearedBy = lead; } } catch (e) { warn('hunt clear', e); }
          try { this.removeWorldMonster(m); } catch (e) { warn('hunt remove', e); }
        } else { if (rec.outcome === 'vDie') lost++; break; }
      }
      this.say(`🗡 The hunt goes out to ${dn.name}'s ground. ${killed ? killed + ' of them killed' : 'Nothing killed'}${lost ? ', ' + lost + ' of Haven\'s lost' : ''}.`);
      try { if (this.journalNote) this.journalNote('village', 'den-hunt', `Hunted ${dn.name}'s den: ${killed} killed, ${lost} lost.`); } catch (e) { warn('journal', e); }
      const s = this.raidState().dens[denKey];
      if (s) s.intent = +(s.intent * (killed ? 0.3 : 1)).toFixed(4);
      return { ok: true, how: 'hunt', fought, killed, lost };
    },

    // The den whose raid is due, with the monsters that come: its brood,
    // and its head when the head is a roaming claimant (a holder keeps its
    // place). Clears the launch.
    denRaidLaunch() {
      const R0 = this.raidState();
      for (const key of Object.keys(R0.dens)) {
        const s = R0.dens[key];
        if (!s || !s.launch) continue;
        s.launch = false;
        const dn = this.raidDens().find(x => x.key === key);
        if (!dn) continue;
        const raiders = dn.brood.slice();
        if (dn.head) raiders.unshift(dn.head);
        if (!raiders.length) continue;
        // Each goes back after the night to the ground it kept.
        for (const m of raiders) m.raidHome = { x: m.tx, y: m.ty, key };
        return { den: dn, raiders };
      }
      return null;
    },

    // Raiders go back to their den after the raid night.
    raidGoHome(m) {
      if (!m || !m.raidHome) return false;
      m.tx = m.raidHome.x; m.ty = m.raidHome.y; m.lingering = false;
      try { if (this.syncMonsterAlias) this.syncMonsterAlias(); } catch (e) { warn('home alias', e); }
      return true;
    },

  };

  Object.assign(Game, methods);

  // Daily, after the world's other daily ticks (endDay).
  const _endDay = Game.endDay;
  if (_endDay) {
    Game.endDay = function () {
      const r = _endDay.apply(this, arguments);
      try { this.raidSourcesDaily(); } catch (e) { warn('daily', e); }
      return r;
    };
  }
})();
// Backing a claimant in a neighbour's succession is a check on that
// village when it is building toward Haven (counted for measurement).
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const Game = S.Game;
  const _ans = Game.answerSuccession;
  if (!_ans) return;
  Game.answerSuccession = function (how) {
    try {
      const p = this.state.pendingSuccession;
      if (p && /^back/.test(String(how)) && this.raidState) {
        const s = this.raidState().villages[p.villageId];
        if (s && s.stage > 0) { const L = this.raidState().log; L.checks.claimant = (L.checks.claimant || 0) + 1; }
      }
    } catch (e) { console.warn('[raids] claimant check', e && e.message); }
    return _ans.apply(this, arguments);
  };
})();
