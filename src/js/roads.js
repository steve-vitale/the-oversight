// @ontology
// system: roads
// description: THE THREE ROADS (Steve 2026-11-19: each rung up to national represents "larger groups of organized efforts, either via cooperative, chaos, or domination at each larger level of stakes"; "Chaos must actually be a viable strategy- how does it get you to the table?"). Cooperation (links, covenants, trade) and domination (the war party, the yoke) already had verbs; this module adds the chaos road (plunder, sown feuds, broken realms, baited titans), its own regional and national rungs, and the road-shaped titan musters (a yoke sends levies, a realm musters as a realm, a wounded titan needs fewer blades). Data: src/data/roads.json.
// provides:
//   - roadsCfg(), roadsState()
//   - havenRoads() -> {coop, dom, chaos, lead}: how far Haven has gone down each road (read-only)
//   - villageFeuding(vid), villageInDisorder(vid), chaosVictimsActive(), chaosVictimsEver()
//   - roadsPlunder(pendingRaid) -> answerRaid('plunder'): strike and leave
//   - sowFeud(aId, bId), feudPairs() -> set two neighbours against each other
//   - feudTick() -> weekly: feuding villages raid each other
//   - _checkChaosRegional() -> The Storm Front (regional by chaos)
//   - _checkChaosNational(), answerChaosCrown(how), chaosRealmHolds() -> The Broken Crown (national by chaos)
//   - titanNeed(titanId) -> blades a titan needs now: sized to the region's fighters, fewer when wounded (the Network keeps its number)
//   - titanPiece(titanId), titanHavenCap(), titanRegionFighters() -> the piece the march faces, Haven's own cap, the region's fighters
//   - titanAlone() -> true when no neighbour has an adult left to send: Haven may face a titan alone (Steve 2026-12-16)
//   - titanLevyFor(link), titanRealmQuotaMult(link) -> the road-shaped musters
//   - baitTitan(titanId, villageId), baitTargets(titanId) -> lead a titan into a rival's land
//   - roadsDaily() -> called from hierarchyDaily
// rules:
//   - chaos_is_a_road: the chaos road reaches regional (two neighbours broken), national (a realm broken, or two villages in disorder at once) and the Table (the Storm door, table-storm.js), without links. (code: roads.js)
//   - chaos_must_be_kept: the Broken Crown holds only while the region stays broken; when the last disorder fades the rank goes, aloud. (code: chaosRealmHolds, hierarchy.js _checkNational)
//   - feuds_turn_raids: a village feuding with another raids it, not Haven. (code: feudTick, membership.js migrationDaily)
//   - disorder_core: a village in disorder keeps the core in roads.json disorder.keepFloor (4, as in peace: lower emptied the region). (code: membership.js migrantSources)
//   - wounded_titan_needs_fewer: a titan's blade gate scales with its remaining health, floored. (code: titanNeed, titans.js)
//   - alone_is_allowed: in a bled-out region (no neighbour adult left, as titanRegionFighters counts them) the blade gate opens to Haven alone; the titan is not made weaker (Steve 2026-12-16: "Yes, alone is allowed"). (code: titanAlone; titans.js titanMusterReady; finale-campaign.js floors)
//   - (feud_and_bait_causes) a feud's raid comes from the hungrier side (less pantry per head) against the fuller one, a defender dies only when the raiders outnumber them, equal larders mean no raid; a baited titan kills one more of a village per ten people in its path; the lurer comes back only when faster than the titan's body; no coin (dice census 2026-12-17) (code: feudTick, baitTitan)
// consumes:
//   - state.otherVillages, foreignPolities(), hierarchyState(), linkWith(), _otherVillage(), _nudgeOpinion(), _removePantryKcal()
//   - _fireRegionalDawn(), _musterAway(), _sendAwayParty(), takeCaptives(), registerDeath(), havenViewership(), recordMoment(), ledgerAdd()
//   - worldMonsters(), titanDef(), _migFace()
// Load AFTER hierarchy.js, membership.js, titans.js and villageAgency.js.
(function () {
  var Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  var R = Math.random;
  var HOME = 'haven';

  var WEIGHT = { plunder: 10, feud: 8, polity: 15, bait: 8 };

  var methods = {
    roadsCfg() { return (this.data && this.data.roads) || {}; },
    roadsState() {
      var s = this.state.threeRoads = this.state.threeRoads || {};
      s.chaosLog = s.chaosLog || [];
      s.feuds = s.feuds || [];
      s.brokenPolities = s.brokenPolities | 0;
      s.baits = s.baits || {};
      return s;
    },
    _roadsDay() { return (this.state.scholar || {}).day || 0; },
    _roadsName(id) {
      try { return this._ovName(id); } catch (e) { console.warn('[roads] name', e && e.message); }
      var ov = (this.state.otherVillages || []).find(function (x) { return x && x.id === id; });
      return (ov && ov.name) || 'them';
    },
    _roadsVillage(id) {
      return (this.state.otherVillages || []).find(function (x) { return x && x.id === id; }) || null;
    },
    // _roadsChaosDeed: one record per chaos act. The audience loves a fire
    // that spreads: each act moves viewership (roads.json viewership).
    _roadsChaosDeed(kind, target) {
      var s = this.roadsState();
      s.chaosLog.push({ day: this._roadsDay(), kind: kind, target: target || null });
      if (s.chaosLog.length > 200) s.chaosLog.shift();
      var bump = ((this.roadsCfg().viewership || {})[kind]) | 0;
      try {
        var v = this.state.village || {};
        var cur = (v.viewership == null && this.havenViewership) ? this.havenViewership() : (v.viewership || 0);
        v.viewership = cur + bump;
      } catch (e) { console.warn('[roads] viewership', e && e.message); }
      try { if (this.ledgerAdd) this.ledgerAdd('roads', 'chaos:' + kind + (target ? ':' + target : '')); } catch (e) { console.warn('[roads] ledger', e && e.message); }
    },

    // havenRoads: how far Haven has gone down each road. Read-only.
    havenRoads() {
      var out = { coop: 0, dom: 0, chaos: 0, lead: 'none' };
      try {
        var links = this.hierarchyState ? this.hierarchyState() : [];
        for (var i = 0; i < links.length; i++) {
          var l = links[i];
          if (!l || l.status !== 'active') continue;
          var ours = l.primary === HOME || l.subordinate === HOME || l.a === HOME || l.b === HOME;
          if (!ours) continue;
          if (l.conquered) out.dom += 10;
          else {
            out.coop += Math.round((l.trust || 0) / 10);
            if (l.kind === 'covenant' || l.kind === 'trade') out.coop += 5;
          }
        }
        var homeOf = ((this.state.village || {}).homeOf) || {};
        for (var k in homeOf) if (String(k).indexOf('cap_') === 0) out.dom += 2;
        var log = this.roadsState().chaosLog;
        for (var j = 0; j < log.length; j++) out.chaos += WEIGHT[log[j].kind] || 0;
      } catch (e) { console.warn('[roads] havenRoads', e && e.message); }
      var best = 0;
      ['coop', 'dom', 'chaos'].forEach(function (k2) { if (out[k2] > best) { best = out[k2]; out.lead = k2; } });
      return out;
    },

    villageFeuding(vid) {
      var day = this._roadsDay();
      var f = this.roadsState().feuds;
      for (var i = 0; i < f.length; i++) if ((f[i].a === vid || f[i].b === vid) && (f[i].until | 0) > day) return f[i];
      return null;
    },
    villageInDisorder(vid) {
      var ov = this._roadsVillage(vid);
      if (!ov || ov.extinct) return false;
      if (ov.disarray && (ov.disarray.until | 0) > this._roadsDay()) return true;
      return !!this.villageFeuding(vid);
    },
    // chaosVictimsActive: villages in disorder by Haven's hand now.
    chaosVictimsActive() {
      var day = this._roadsDay(), out = {};
      var ovs = this.state.otherVillages || [];
      for (var i = 0; i < ovs.length; i++) {
        var ov = ovs[i];
        if (ov && !ov.extinct && ov.disarray && ov.disarray.by === HOME && (ov.disarray.until | 0) > day) out[ov.id] = 1;
      }
      var f = this.roadsState().feuds;
      for (var j = 0; j < f.length; j++) {
        if (!f[j].byHaven || (f[j].until | 0) <= day) continue;
        [f[j].a, f[j].b].forEach(function (id) { var v = Game._roadsVillage(id); if (v && !v.extinct) out[id] = 1; });
      }
      return Object.keys(out);
    },
    chaosVictimsEver() {
      var out = {};
      this.roadsState().chaosLog.forEach(function (d) {
        if (!d.target) return;
        String(d.target).split('|').forEach(function (id) { if (id) out[id] = 1; });
      });
      return Object.keys(out);
    },

    // roadsPlunder: answerRaid('plunder'). Strike, take, burn and leave: no
    // yoke, no link. Their stores burn, some of them die, some are carried
    // off, and the village falls into disarray (roads.json plunder).
    roadsPlunder(pr) {
      var P = this.roadsCfg().plunder || {};
      var ov = this._roadsVillage(pr.target);
      var nm = (ov && ov.name) || 'them';
      var day = this._roadsDay();
      this.state.pendingRaid = null;
      try { this._sendAwayParty(pr.fighters, 3, pr.target, 'raid'); } catch (e) { console.warn('[roads] plunder away', e && e.message); }
      // A REAL FIGHT (F1): raidSources.js strikeMeet. Their bold, leader and
      // champion fight ours blow by blow; the wounds are village.health and
      // mend, the dead died in it (hurtVillager), and if they outlast our
      // line nothing burns and nothing is carried.
      var meet = { dead: [], wounded: [], fled: [], theirFallen: [], loot: 0, failed: false };
      try { if (this.strikeMeet) meet = this.strikeMeet(pr.fighters, ov) || meet; } catch (e) { console.warn('[roads] plunder meet', e && e.message); }
      var dead = meet.dead, wounded = meet.wounded;
      var theirDead = 0, burned = 0;
      if (meet.failed) {
        if (ov) {
          for (var fd = 0; fd < meet.theirFallen.length && (ov.population | 0) > 0; fd++) {
            ov.population = (ov.population | 0) - 1;
            try { if (this._migFace) this._migFace(ov, null, meet.theirFallen[fd].id); } catch (e) { console.warn('[roads] their dead face', e && e.message); }
            theirDead++;
          }
        }
        try { this._nudgeOpinion(pr.target, P.opinion | 0, 'plunder'); } catch (e) { console.warn('[roads] repulsed opinion', e && e.message); }
        var rcost = (dead.length ? this.pluralize(dead.length, 'of ours') + ' dead' : 'none of ours dead') + (wounded.length ? ', ' + wounded.length + ' hurt' : '');
        this.say(`🔥 Haven's raiders hit ${nm}, and ${nm} holds: they outlast our line, and our people come home with nothing. ${theirDead} of theirs dead; ${rcost}. (Opinion ${P.opinion | 0}.)`);
        return { kind: 'plunder', target: pr.target, failed: true, theirDead: theirDead, burned: 0, loot: 0, captives: 0, dead: dead.length };
      }
      if (ov) {
        for (var d = 0; d < meet.theirFallen.length && (ov.population | 0) > 0; d++) {
          ov.population = (ov.population | 0) - 1;
          try { if (this._migFace) this._migFace(ov, null, meet.theirFallen[d].id); } catch (e) { console.warn('[roads] their dead face', e && e.message); }
          theirDead++;
        }
        // What our living carry comes out of their stores first; then the
        // fire takes theirPantryLoss of what is left.
        ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - Math.max(0, meet.loot | 0));
        burned = Math.round((ov.pantryKcal || 0) * (P.theirPantryLoss || 0));
        ov.pantryKcal = Math.max(0, (ov.pantryKcal || 0) - burned);
        ov.disarray = { until: day + (P.disarrayDays | 0), by: HOME, day: day };
        ov.news = ov.news || [];
        ov.news.push(`🔥 Haven's raiders burned the stores on day ${day} and left.`);
        if ((ov.population | 0) <= 0) { ov.extinct = true; ov.emptiedDay = day; }
      }
      try { this._nudgeOpinion(pr.target, P.opinion | 0, 'plunder'); } catch (e) { console.warn('[roads] plunder opinion', e && e.message); }
      try { if (this.applicantDeed) this.applicantDeed(pr.target, 'plunder'); } catch (e) { console.warn('[roads] plunder deed', e && e.message); }
      var caps = [];
      try { if (this.takeCaptives && ov && !ov.extinct) caps = this.takeCaptives(pr.target) || []; } catch (e) { console.warn('[roads] plunder captives', e && e.message); }
      var loot = ov ? Math.max(0, meet.loot | 0) : 0;
      try {
        var v = this.state.village || {}; v.pantry = v.pantry || [];
        if (loot > 0 && this.tallySource) this.tallySource('tribute', 'plunder', loot);
        if (loot > 0) this.depositPantryPieces(v, { name: 'Plunder — ' + nm, kcalEach: loot, units: 1, spoilDay: day + 14, safe: true, kgPerKcal: this.bulkFoodKgPerKcal() }, 500); // in pieces, as tribute grain (agent/w10-granary-pieces)
      } catch (e) { console.warn('[roads] plunder loot', e && e.message); }
      this._roadsChaosDeed('plunder', pr.target);
      var cost = (dead.length ? this.pluralize(dead.length, 'of ours') + ' dead' : 'none of ours dead') + (wounded.length ? ', ' + wounded.length + ' hurt' : '');
      this.say(`🔥 Haven's raiders hit ${nm} and leave it burning: ${theirDead} of theirs dead, ${burned.toLocaleString()} kcal of their stores burned, ${loot.toLocaleString()} kcal carried home${caps.length ? ', ' + this.pluralize(caps.length, 'captive') : ''}. No yoke, no terms. ${nm} is in disarray for a month: no core holds its people, and no realm will take it. ${cost}. (Opinion ${P.opinion | 0}.)`);
      try { if (this.recordMoment) this.recordMoment('Haven plundered ' + nm + ' and left it burning.'); } catch (e) { console.warn('[roads] moment', e && e.message); }
      return { kind: 'plunder', target: pr.target, theirDead: theirDead, burned: burned, loot: loot, captives: caps.length, dead: dead.length };
    },

    // feudPairs: the pairs Haven could set against each other: both known,
    // both alive, neither already feuding with the other.
    feudPairs() {
      var out = [];
      var self = this;
      var ovs = (this.state.otherVillages || []).filter(function (v) {
        if (!v || v.extinct || v.id === HOME) return false;
        try { return !self.knowsVillage || self.knowsVillage(v); } catch (e) { console.warn('[roads] knows', e && e.message); return false; }
      });
      for (var i = 0; i < ovs.length; i++) for (var j = i + 1; j < ovs.length; j++) {
        var f = this.villageFeuding(ovs[i].id);
        if (f && (f.a === ovs[j].id || f.b === ovs[j].id)) continue;
        out.push([ovs[i].id, ovs[j].id]);
      }
      return out;
    },
    _roadsPolityOf(vid) {
      var fps = this.foreignPolities ? this.foreignPolities() : [];
      for (var i = 0; i < fps.length; i++) if (fps[i].primary === vid || (fps[i].subs || []).indexOf(vid) >= 0) return fps[i];
      return null;
    },
    // _roadsBreakPolity: a feud inside one foreign realm breaks it. A feud
    // with the primary dissolves the realm; between two subjects, the one
    // sown against leaves it.
    _roadsBreakPolity(aId, bId) {
      var pa = this._roadsPolityOf(aId), pb = this._roadsPolityOf(bId);
      if (!pa || pa !== pb) return false;
      var fps = this.foreignPolities();
      var nm = this._roadsName(pa.primary);
      if (pa.primary === aId || pa.primary === bId || (pa.subs || []).length <= 2) {
        fps.splice(fps.indexOf(pa), 1);
        this.say(`👑 ${nm}'s realm breaks apart. Its fires accuse each other of what Haven's envoy whispered, and nobody kneels to anyone now.`);
      } else {
        pa.subs.splice(pa.subs.indexOf(bId), 1);
        this.say(`👑 ${this._roadsName(bId)} walks out of ${nm}'s realm, cursing its neighbour. The crown is smaller tonight.`);
      }
      this.roadsState().brokenPolities++;
      this._roadsChaosDeed('polity', aId + '|' + bId);
      return true;
    },
    // sowFeud: gifts and lies between two neighbours. Costs real food. Lies
    // land best on those who trust Haven's envoy; a caught lie costs both.
    sowFeud(aId, bId) {
      var F = this.roadsCfg().feud || {};
      var a = this._roadsVillage(aId), b = this._roadsVillage(bId);
      if (!a || !b || a.extinct || b.extinct || aId === bId || aId === HOME || bId === HOME) { this.say('There is no feud to sow there.'); return null; }
      var existing = this.villageFeuding(aId);
      if (existing && (existing.a === bId || existing.b === bId)) { this.say(`${a.name} and ${b.name} already hate each other.`); return null; }
      if (this.state.scholar && this.state.scholar.exiled) { this.say('An exile carries no envoy\'s word.'); return null; }
      var paid = 0;
      try { paid = this._removePantryKcal ? (this._removePantryKcal(F.cost | 0) || 0) : 0; } catch (e) { console.warn('[roads] feud pay', e && e.message); }
      if (paid < (F.cost | 0)) { this.say(`Lies need gifts to carry them: ${(F.cost | 0).toLocaleString()} kcal, and the pantry can't spare it.`); return false; }
      // WHO HEARS THE LIE, NOT A ROLL (Steve 2026-12-17: "ver few things in
      // this should be 'dice3 driven"): a lie comes apart at a fire whose
      // leader checks a story (checkTempers) and does not trust Haven's
      // envoy (opinion under trustedOpinion). A fire that trusts the envoy,
      // or is led by someone who takes a gift at its word, believes it.
      var self = this;
      var checks = function (ov) {
        if ((ov.opinion || 0) >= (F.trustedOpinion | 0)) return false;
        var t = null;
        try { t = self.villageLeaderTemper ? self.villageLeaderTemper(ov) : null; } catch (e) { console.warn('[roads] feud leader', e && e.message); }
        return !!t && (F.checkTempers || []).indexOf(t) >= 0;
      };
      var caughtAt = checks(a) ? a : (checks(b) ? b : null);
      var day = this._roadsDay();
      if (caughtAt) {
        try { this._nudgeOpinion(aId, F.caughtOpinion | 0, 'feud-caught'); this._nudgeOpinion(bId, F.caughtOpinion | 0, 'feud-caught'); } catch (e) { console.warn('[roads] caught', e && e.message); }
        var other = caughtAt === a ? b : a;
        this.say(`🗣️ The lie comes apart at ${caughtAt.name}'s fire: whoever leads there checks a story, compares notes with ${other.name}, and both know whose envoy it was. (Opinion ${F.caughtOpinion | 0} with both.)`);
        try { if (this.ledgerAdd) this.ledgerAdd('roads', 'feud-caught:' + aId + ':' + bId); } catch (e) { console.warn('[roads] ledger', e && e.message); }
        return { ok: false, caught: true };
      }
      this.roadsState().feuds.push({ a: aId, b: bId, day: day, until: day + (F.days | 0), byHaven: true, raids: 0 });
      this.say(`🗣️ Haven's envoy carries gifts to ${a.name} and stories about ${b.name}, then the same the other way. By the next moon they are watching each other, not Haven. (A feud for ${F.days | 0} days: they raid each other, not us, and no realm binds them.)`);
      this._roadsChaosDeed('feud', aId + '|' + bId);
      var broke = false;
      try { broke = this._roadsBreakPolity(aId, bId); } catch (e) { console.warn('[roads] break polity', e && e.message); }
      try { if (this.recordMoment) this.recordMoment('Haven set ' + a.name + ' against ' + b.name + '.'); } catch (e) { console.warn('[roads] moment', e && e.message); }
      return { ok: true, brokePolity: broke };
    },
    // feudTick: weekly. Each live feud may flare, from the villages, not a
    // coin (Steve 2026-12-17: "ver few things in this should be 'dice3
    // driven"). The hungrier side (less in its pantry per head) has the
    // reason to raid the fuller; equal larders, no raid. Its resolve grows
    // each week by weeklyRaidChance x twice its boldness (its people and who
    // leads them, vaCharacter; an even-tempered village raids about
    // weeklyRaidChance a week, as the old coin did), half again in famine;
    // at 1 it raids. The raid burns raidPantryLoss of the stores; when the
    // raiders who would come outnumber the defenders who would stand, the
    // one who stood at the front (their leader, champion or boldest) dies.
    // Said through the traders' word.
    feudTick() {
      var F = this.roadsCfg().feud || {};
      var s = this.roadsState(), day = this._roadsDay();
      var wk = Math.floor(day / 7);
      if (s._feudWeek === wk) return 0;
      s._feudWeek = wk;
      var n = 0;
      for (var i = 0; i < s.feuds.length; i++) {
        var f = s.feuds[i];
        if ((f.until | 0) <= day) continue;
        var va = this._roadsVillage(f.a), vb = this._roadsVillage(f.b);
        if (!va || !vb || va.extinct || vb.extinct) continue;
        var boldOf = (ov) => {
          var b = 0.5;
          try { b = this.vaCharacter ? this.vaCharacter(ov).bold : 0.5; } catch (e) { console.warn('[roads] feud bold', e && e.message); }
          var lb = b;
          try { if (this.villageLeaderBold) lb = this.villageLeaderBold(ov); } catch (e) { console.warn('[roads] feud leader', e && e.message); }
          return Math.max(0.05, (b + lb) / 2);
        };
        var perHead = function (v) { return (v.pantryKcal || 0) / Math.max(1, v.population | 0); };
        if (perHead(va) === perHead(vb)) continue;
        var side = perHead(va) < perHead(vb) ? 'a' : 'b';
        var av = side === 'a' ? va : vb, dv = side === 'a' ? vb : va;
        f.resolve = f.resolve || { a: 0, b: 0 };
        f.resolve[side] += (F.weeklyRaidChance || 0) * 2 * boldOf(av) * (av.famine ? 1.5 : 1);
        if (f.resolve[side] < 1) continue;
        f.resolve[side] = 0;
        var atk = f[side], def = side === 'a' ? f.b : f.a;
        var lost = Math.round((dv.pantryKcal || 0) * (F.raidPantryLoss || 0));
        dv.pantryKcal = Math.max(0, (dv.pantryKcal || 0) - lost);
        dv.raidedDay = day;
        var died = 0;
        var came = [], stood = [];
        try { came = this.villageRaidParty ? this.villageRaidParty(av) : []; stood = this.villageRaidParty ? this.villageRaidParty(dv) : []; } catch (e) { console.warn('[roads] feud parties', e && e.message); }
        if ((dv.population | 0) > 1 && (F.raidDeadMax | 0) > 0 && came.length > stood.length) {
          var front = stood[0] || null;
          dv.population = (dv.population | 0) - 1; died = 1;
          try { if (this._migFace) this._migFace(dv, null, front ? front.id : null); } catch (e) { console.warn('[roads] feud face', e && e.message); }
        }
        f.raids = (f.raids | 0) + 1; n++;
        dv.news = dv.news || [];
        dv.news.push(`⚔️ ${this._roadsName(atk)} raided us on day ${day}.`);
        this.say(`🧳 Traders' word: ${this._roadsName(atk)} raided ${this._roadsName(def)}${died ? ' and someone died' : ''}. The feud Haven sowed is doing its work.`);
      }
      return n;
    },

    // _checkChaosRegional: THE STORM FRONT. Haven becomes regional the way a
    // fire does: two neighbours broken by Haven's hand. Played through the
    // deeds; the rung itself is the System noticing.
    _checkChaosRegional() {
      if (this.state.networkLive) return false;
      var CR = this.roadsCfg().chaosRegional || {};
      var need = (CR.distinctVictims | 0) || 2;
      if (this.chaosVictimsEver().length < need) return false;
      // The storm has to last, as a bond has to (three weeks of knowing).
      var log = this.roadsState().chaosLog;
      if (!log.length || this._roadsDay() - log[0].day < (CR.sinceFirstDays | 0)) return false;
      this.state.networkLive = true;
      this.state.networkLiveDay = this._roadsDay();
      this.state._regionalPending = null;
      this.roadsState().regionalBy = 'chaos';
      this.say(`◈ SYSTEM: "Oh, we have a STORM. Nobody signed a treaty, nobody shook a hand, and still the whole region is talking about one fire. Coordination layer: online. The other fires are coordinating AGAINST you, which, legally, counts."`);
      this.say('🌩️ The Storm Front: Haven is regional. Not by friendship. By the smoke on two horizons.');
      try { this.drama('flash', '#ff6a3d', 1200); } catch (e) { console.warn('[roads] drama', e && e.message); }
      try { this.audioEvent('stingScale'); } catch (e) { console.warn('[roads] audio', e && e.message); }
      try { if (this.journalNote) this.journalNote('village', 'accord', 'The Storm Front: Haven is regional by chaos.'); } catch (e) { console.warn('[roads] journal', e && e.message); }
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'regional-dawn:chaos'); } catch (e) { console.warn('[roads] ledger', e && e.message); }
      return true;
    },
    // _checkChaosNational: THE BROKEN CROWN stages a season after regional
    // when Haven broke a realm, or three villages are in disorder at once.
    _checkChaosNational() {
      var s = this.state;
      if (!s.networkLive || s.nationalLive || s.pendingNational || s.scaleRefused) return false;
      if ((s.scholar || {}).exiled) return false;
      var day = this._roadsDay();
      if ((day - (s.networkLiveDay || 0)) < 30) return false;
      var defer = s._natDefer || {};
      if (defer.chaos > day) return false;
      var C = this.roadsCfg().chaosNational || {};
      var rs = this.roadsState();
      var active = this.chaosVictimsActive().length;
      if (!(rs.brokenPolities > 0 || active >= (C.activeVictims | 0 || 2))) return false;
      s.pendingNational = { shape: 'chaos', day: day, active: active, broken: rs.brokenPolities };
      this.say(`◈ SYSTEM: "Nobody rules this region. Nobody CAN, while you're in it. The audience has a word for that, and the word is 'king'. Do you want it?"`);
      this.say(`👑 The Broken Crown: ${rs.brokenPolities ? 'a realm lies broken' : active + ' villages are in disorder'} and every fire knows whose hand did it. CLAIM it, and Haven is national as long as the region stays broken. Or let it lie.`);
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national-beat:chaos'); } catch (e) { console.warn('[roads] ledger', e && e.message); }
      return true;
    },
    // answerChaosCrown: 'claim' takes national by chaos; 'walk' defers it.
    answerChaosCrown(how) {
      var pn = this.state.pendingNational;
      if (!pn || pn.shape !== 'chaos') return null;
      var day = this._roadsDay();
      this.state.pendingNational = null;
      if (how === 'refuse') return this.refuseTheScale();
      if (how !== 'claim') {
        var defer = this.state._natDefer = this.state._natDefer || {};
        defer.chaos = day + 14;
        this.say('🚶 Haven lets the crown lie in the ashes, for now. It will still be there in two weeks if the fires are still burning.');
        return 'walked';
      }
      this.state.nationalLive = true;
      this.state.nationalFirstDay = this.state.nationalFirstDay || day;
      this.state.chaosRealm = { day: day };
      this.roadsState().nationalBy = 'chaos';
      try { var v = this.state.village || {}; v.viewership = (v.viewership || 0) + 6; } catch (e) { console.warn('[roads] crown views', e && e.message); }
      this.say(`◈ SYSTEM: "Ladies, gentlemen, and things: THE STORM KING. No court, no oath, no tithe — just a region that can't stand up while Haven is standing on it. Ratings are, frankly, obscene."`);
      this.say('👑 Haven claims the Broken Crown. National, by chaos. It holds while the region stays broken: let the last fire settle and the crown goes with it.');
      try { this.drama('flash', '#ff3d3d', 1400); } catch (e) { console.warn('[roads] drama', e && e.message); }
      try { this.audioEvent('stingScale'); } catch (e) { console.warn('[roads] audio', e && e.message); }
      try { if (this.journalNote) this.journalNote('village', 'national', 'The Broken Crown: Haven is national by chaos.'); } catch (e) { console.warn('[roads] journal', e && e.message); }
      try { if (this.ledgerAdd) this.ledgerAdd('hierarchy', 'national:chaos'); } catch (e) { console.warn('[roads] ledger', e && e.message); }
      try { if (this.recordMoment) this.recordMoment('Haven claimed the Broken Crown.'); } catch (e) { console.warn('[roads] moment', e && e.message); }
      return 'claimed';
    },
    // chaosRealmHolds: the Broken Crown is a live state. It holds while a
    // village is still in disorder by Haven's hand, or a chaos deed landed
    // inside holdDays. Lapsed, it clears (hierarchy.js _checkNational then
    // takes the rank away, aloud).
    chaosRealmHolds() {
      var cr = this.state.chaosRealm;
      if (!cr) return false;
      var C = this.roadsCfg().chaosNational || {};
      var day = this._roadsDay();
      if (this.chaosVictimsActive().length > 0) return true;
      var log = this.roadsState().chaosLog;
      var last = log.length ? log[log.length - 1].day : -1e9;
      if (day - last <= (C.holdDays | 0)) return true;
      this.state.chaosRealm = null;
      this.say('🌫️ The smoke clears over the region. The fires Haven broke have found their feet, and a crown made of disorder does not survive order. The Broken Crown is gone.');
      return false;
    },

    // ---------- the road-shaped musters ----------

    // titanNeed: the blades a titan needs now. A wounded titan needs fewer,
    // in proportion to its remaining health, never fewer than the floor.
    // titanPiece(titanId): the titan's piece on the map the march faces
    // now: the titan itself, or for a campaign (the Finale) the first of its
    // march nodes still standing. null when nothing stands.
    titanPiece(titanId) {
      var def = this.titanDef ? this.titanDef(titanId) : null;
      if (!def) return null;
      var ids = [def.monster];
      try {
        ((def.campaign && def.campaign.nodes) || []).forEach(function (n) { var id = typeof n === 'string' ? n : (n && (n.monster || n.id)); if (id && ids.indexOf(id) < 0) ids.push(id); });
      } catch (e) { console.warn('[roads] titan nodes', e && e.message); }
      var mons = this.worldMonsters ? this.worldMonsters() : [];
      for (var i = 0; i < ids.length; i++) {
        var wm = mons.find(function (m) { return m && m.id === ids[i]; });
        if (wm) return wm;
      }
      return null;
    },
    // titanHavenCap(): how many of Haven's own can march (Steve 2026-11-19,
    // "Yes do 1, 2, and 3": Haven sends more of its own as it grows).
    // roads.json havenBlades: base, plus one per `per` people past `over`.
    titanHavenCap() {
      var H = this.roadsCfg().havenBlades || {};
      var base = H.base == null ? 3 : (H.base | 0);
      var n = 0;
      try { n = (this.npcIds ? this.npcIds() : ((this.state.village || {}).roster || [])).length; } catch (e) { console.warn('[roads] haven cap', e && e.message); }
      var extra = (H.per | 0) > 0 ? Math.floor(Math.max(0, n - (H.over | 0)) / (H.per | 0)) : 0;
      return Math.min(H.max == null ? base : (H.max | 0), base + extra);
    },
    // titanRegionFighters(): the fighters the region could field at all:
    // the living adults of every neighbour plus Haven's own cap. A village
    // whose people have names counts its named living adults (the faces a
    // titan call can actually send: a late-game fire of "4" may be three
    // children); one never met counts population x adultShare.
    titanRegionFighters() {
      var M = this.roadsCfg().titanMuster || {};
      var share = M.adultShare == null ? 0.7 : M.adultShare;
      var n = 0;
      (this.state.otherVillages || []).forEach(function (v) {
        if (!v || v.extinct || v.id === HOME) return;
        if (Array.isArray(v.roster) && v.roster.length) {
          n += Math.min(v.population | 0, v.roster.filter(function (r) { return r && r.alive !== false && (r.age == null || r.age >= 18) && (r.health === undefined || r.health > 0); }).length);
        } else n += Math.floor((v.population | 0) * share);
      });
      return n + this.titanHavenCap();
    },
    // titanAlone(): no neighbour has an adult left to send (Steve
    // 2026-12-16, asked whether Haven may face a titan alone in a bled-out
    // region: "Yes, alone is allowed"). The neighbours are counted as
    // titanRegionFighters counts them; a region where no neighbour stands at
    // all is alone too. Read by the blade gates (titans.js, finale-campaign.js).
    titanAlone() {
      try { return Math.max(0, this.titanRegionFighters() - this.titanHavenCap()) === 0; } catch (e) { console.warn('[roads] titanAlone', e && e.message); return false; }
    },
    // titanNeed: the blades a titan needs now (Steve 2026-11-19, "Yes do 1,
    // 2, and 3"). Sized to the world: Haven's own cap plus a share of the
    // fighters the neighbours could field (roads.json titanMuster.regionShare),
    // at least one ally, never above the titan's own number. A wounded titan (or march piece) needs fewer,
    // in proportion to its remaining health. Never under the floor. THE
    // NETWORK (role 'key', "almost impossible to get") keeps its flat number.
    titanNeed(titanId) {
      var def = this.titanDef ? this.titanDef(titanId) : null;
      if (!def) return null;
      var need = def.minAllies || 10;
      var floor = this.roadsCfg().titanNeedFloor | 0 || 3;
      try {
        if (def.role !== 'key') {
          var M = this.roadsCfg().titanMuster || {};
          // Haven's own cap plus a share of the neighbours' fighters, and
          // always at least one ally: a titan is a coalition's fight, never
          // Haven alone with extra steps (test-blitz-titan).
          if (M.regionShare > 0) {
            var hc = this.titanHavenCap();
            var nb = Math.max(0, this.titanRegionFighters() - hc);
            need = Math.min(need, Math.max(floor, hc + Math.max(1, Math.ceil(M.regionShare * nb))));
          }
          var wm = this.titanPiece(titanId);
          if (wm && wm.maxHp > 0 && wm.hp < wm.maxHp) need = Math.max(Math.min(need, floor), Math.ceil(need * Math.max(0, wm.hp) / wm.maxHp));
        }
      } catch (e) { console.warn('[roads] titanNeed', e && e.message); }
      return need;
    },
    // titanLevyFor: a yoked village sends blades whatever it thinks of Haven.
    titanLevyFor(link) {
      if (!link || !link.conquered) return 0;
      return ((this.roadsCfg().levy || {}).blades) | 0;
    },
    // titanRealmQuotaMult: a realm musters as a realm. At national, links
    // that stand in Haven's realm (not yoked) send more.
    titanRealmQuotaMult(link) {
      if (!link || link.conquered || !this.state.nationalLive || this.state.chaosRealm) return 1;
      var p = null;
      try { p = this._havenPolity ? this._havenPolity() : null; } catch (e) { console.warn('[roads] polity', e && e.message); }
      if (!p) return 1;
      var other = this._linkOther ? this._linkOther(link, HOME) : null;
      if ((p.villages || []).indexOf(other) < 0) return 1;
      return ((this.roadsCfg().nationalMuster || {}).quotaMult) || 1;
    },
    // baitTargets: villages Haven could lead the titan into: known, alive,
    // not Haven's own link, not baited in the last victimCooldownDays.
    baitTargets(titanId) {
      var B = this.roadsCfg().bait || {};
      var s = this.roadsState(), day = this._roadsDay();
      var self = this;
      return (this.state.otherVillages || []).filter(function (v) {
        if (!v || v.extinct || v.id === HOME) return false;
        if (self.linkWith && self.linkWith(v.id)) return false;
        try { if (self.knowsVillage && !self.knowsVillage(v)) return false; } catch (e) { console.warn('[roads] bait knows', e && e.message); return false; }
        var last = (s.baits[titanId] || {}).victims || {};
        return !(last[v.id] != null && day - last[v.id] < (B.victimCooldownDays | 0));
      }).map(function (v) { return v.id; });
    },
    // baitTitan: someone from Haven leads a located titan into a rival's
    // land. The rival bleeds for it; the titan is wounded. The lurer may die.
    baitTitan(titanId, villageId) {
      var B = this.roadsCfg().bait || {};
      var def = this.titanDef ? this.titanDef(titanId) : null;
      if (!def) return null;
      var st = this.state.titans || {};
      if ((st.slain || {})[titanId]) return null;
      var omen = (st.omens || {})[titanId];
      if (!omen || (omen.stage | 0) < 2) { this.say('Nobody knows where it is. You cannot lead what you cannot find.'); return null; }
      // The piece the march faces now: for the Finale, its next march node.
      var wm = this.titanPiece(titanId);
      if (!wm || !(wm.maxHp > 0)) { this.say('The titan is not on the map.'); return null; }
      var s = this.roadsState(), day = this._roadsDay();
      var rec = s.baits[titanId] = s.baits[titanId] || { last: -1e9, victims: {} };
      if (day - rec.last < (B.titanCooldownDays | 0)) { this.say(`${def.title} is still rampaging through the last fire. Wait for it to come back out.`); return null; }
      if (this.baitTargets(titanId).indexOf(villageId) < 0) { this.say('Not there: it must be a fire Haven knows, not bound to Haven, and not baited this month.'); return null; }
      var lurer = null;
      try { var vols = this.titanVolunteers ? this.titanVolunteers() : []; lurer = vols.length ? (vols[0].vid || vols[0].id || vols[0]) : null; } catch (e) { console.warn('[roads] lurer', e && e.message); }
      if (!lurer) { this.say('Nobody in Haven is free to run in front of a titan.'); return null; }
      var ov = this._roadsVillage(villageId);
      var nm = (ov && ov.name) || 'them';
      var cut = Math.round(wm.maxHp * (B.hpCut || 0));
      var floorHp = Math.round(wm.maxHp * (B.minHpFrac || 0));
      wm.hp = Math.max(floorHp, Math.min(wm.hp || wm.maxHp, wm.maxHp) - cut);
      var lo = B.victimDeadMin | 0, hi = Math.max(lo, B.victimDeadMax | 0);
      // How many of theirs die under it: the more people in its path, the
      // more (one more per ten, between the configured least and most).
      var nDead = lo + Math.min(hi - lo, Math.floor(((ov && ov.population) | 0) / 10)), theirDead = 0;
      if (ov) {
        for (var i = 0; i < nDead && (ov.population | 0) > 0; i++) {
          ov.population = (ov.population | 0) - 1; theirDead++;
          try { if (this._migFace) this._migFace(ov, null); } catch (e) { console.warn('[roads] bait face', e && e.message); }
        }
        ov.pantryKcal = Math.max(0, Math.round((ov.pantryKcal || 0) * 0.5));
        ov.disarray = { until: day + 30, by: HOME, day: day };
        ov.news = ov.news || [];
        ov.news.push(`🌋 ${def.title} came through on day ${day}. Someone from Haven was running ahead of it.`);
        if ((ov.population | 0) <= 0) { ov.extinct = true; ov.emptiedDay = day; }
      }
      try { this._nudgeOpinion(villageId, B.opinion | 0, 'baited-titan'); } catch (e) { console.warn('[roads] bait opinion', e && e.message); }
      rec.last = day; rec.victims[villageId] = day;
      var lnm = 'Someone';
      try { lnm = String(this.displayName(lurer)).split(' ')[0]; } catch (e) { console.warn('[roads] lurer name', e && e.message); }
      var lurerDied = false;
      // The lurer lives if they can stay ahead of it all night: faster than
      // the titan's body (villagerSpeed: age, wounds, temperament, against
      // its monster's speed). No coin (lurerDeathChance is no longer read).
      var _tSpeed = 2;
      try { var _tm = (this.data.monsters || []).find(function (m) { return m.id === def.monster; }); if (_tm && _tm.speed) _tSpeed = _tm.speed; } catch (e) { console.warn('[roads] titan speed', e && e.message); }
      var _lSpeed = 3;
      try { if (this.villagerSpeed) _lSpeed = this.villagerSpeed(lurer) || 3; } catch (e) { console.warn('[roads] lurer speed', e && e.message); }
      if (_lSpeed <= _tSpeed && !this.standsAgain(lurer, { was: ((this.state.village || {}).health || {})[lurer], cause: 'titan', blow: true })) {
        lurerDied = true;
        try { this.registerDeath({ kind: 'person', villagerId: lurer, name: lnm, cause: 'titan', node: (ov && ov.x != null) ? { x: ov.x, y: ov.y } : undefined }); } catch (e) { console.warn('[roads] lurer death', e && e.message); }
      }
      this._roadsChaosDeed('bait', villageId);
      var pct = Math.round(100 * wm.hp / wm.maxHp);
      this.say(`🌋 ${lnm} runs in front of ${def.title} all night and leads it straight through ${nm}. ${theirDead} of theirs die under it; ${nm}'s stores are trampled. ${def.title} comes out the other side at ${pct}% and bleeding. It now needs ${this.titanNeed(titanId)} blades to bring down. ${lurerDied ? lnm + ' does not come back.' : lnm + ' comes back, barely.'} It mends a little every dawn: strike soon. (Opinion ${B.opinion | 0} with ${nm}.)`);
      try { if (this.recordMoment) this.recordMoment('Haven led ' + def.title + ' through ' + nm + '.'); } catch (e) { console.warn('[roads] moment', e && e.message); }
      return { ok: true, hpFrac: wm.hp / wm.maxHp, theirDead: theirDead, lurerDied: lurerDied, need: this.titanNeed(titanId) };
    },

    roadsDaily() {
      try { this.feudTick(); } catch (e) { console.warn('[roads] feudTick', e && e.message); }
      try { this._checkChaosRegional(); } catch (e) { console.warn('[roads] chaos regional', e && e.message); }
      try { this._checkChaosNational(); } catch (e) { console.warn('[roads] chaos national', e && e.message); }
    },
  };
  Object.assign(Game, methods);
  // What the roads say by themselves (a realm torn by a feud, the Storm
  // Front, the Broken Crown and its fading) was only in the classic log;
  // the play loop offers it at night if no screen showed it (comms.js
  // mustShowSaid; world lane 2026-12-28).
  const _roadsDaily = Game.roadsDaily;
  Game.roadsDaily = function () { const self = this, args = arguments; return this.mustShowSaid ? this.mustShowSaid('the roads', () => _roadsDaily.apply(self, args)) : _roadsDaily.apply(this, args); };
})();
