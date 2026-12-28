// @ontology
// system: finale-campaign
// description: THE FINALE is a three-node campaign, not one fight (Steve 2026-10-11: "super special"). Node 1 THE COMMERCIAL BREAK (9x9 skirmish: the commercial break + spoiler + network_note trio — kill the production staff, take their tools). Node 2 THE OPENING CREDITS (12x12: the finale still ARRIVING, weaker card [100,140], 5-round fuse). Node 3 THE HEART (12x12: the full finale in two parts — part two at bloodied brings sky-fall zones, the credits rolling in from the edges, accelerated growth, and THE ENCORE). 20 blades to start the march (the largest army in the game); the heart demands 10 survivors or a re-muster at trust cost. Crew spoils become one-shot combat buttons in the heart. Dead allies stay dead across nodes; the coalition camps and partially heals between nodes.
// provides:
//   - finaleCampaignPlace(titanId) (its words, and the camp between nodes, say through comms.js mustShowSaid: offered at night when unread, world lane 2026-12-28)
//   - titanEntryGate(titanId)
//   - finaleFightRefusal(mid) -> null | {kind:'muster'|'floor'|'order', why}: would startCombat refuse this march node now (no side effects; the startCombat wrap decides by it, the place scene reads it)
//   - finaleCampaign() / finaleReinforce() / finaleNodeReady()
//   - finaleStillToFace(f) -> who of the crew still stands, by the names you know, and how hurt (the leave button)
//   - worldPieceLook(m) -> whose picture stands at a piece's place on the map: the first of who is left, once the Break is dead
//   - finaleFloors() -> {start, node, heart}: the march's floors, sized to the army it started with
//   - finaleCampaignRestore() -> respawns the current march node's world piece when it is missing (dawn)
//   - fiFinaleHeart(game, m) (MonsterBehaviorHooks — wraps sigW5 fiFinale)
//   - tbFiRedPen() / tbFiLeakedScript() / tbFiBadNote() (crew-spoil buttons)
//   - finaleCampaignButtons() (heart-fight combat buttons)
//   - campaignGrieve(snap, tid) / campaignCamp(tid) / campaignInjectMonster(mid) / campaignSurvivors(tid) — the march rules, shared with THE NETWORK (network-campaign.js)
//   - _finaleTest (test hooks)
// rules:
//   - campaign_is_a_march: three nodes in order; the opening refuses until the crew is cleared, the heart until the opening is cleared. (code: titanEntryGate)
//   - twenty_blades: the march starts at up to 20 allied blades — the largest army in the game, sized to the fighters the region could field (roads.js titanNeed, Steve 2026-11-19). (code: finale-campaign.js)
//   - dead_stay_dead: allies slain in a node leave the muster; the next node marches with survivors. (code: finaleResolveNode)
//   - camp_between: the coalition camps between nodes — player heals 50% of missing, allies 25%. Said aloud. (code: finaleInterlude)
//   - heart_floor: the heart demands half the starting army (at most 10); a node re-face a quarter (at most 5); below that, re-muster (finaleReinforce) at trust cost. (code: titanEntryGate, heartFloor, nodeFloor) Alone (roads.js titanAlone), the floors are 0 (Steve 2026-12-16).
//   - encore_costs: the encore's sacrifice takes items only — memories no longer satisfy it. (code: tbFiSacrifice wrap)
//   - spoils_are_earned: the crew's tools (Red Pen, Leaked Script, Bad Note) are one-shot buttons in the heart only. (code: finaleCampaignButtons)
//   - part_two_is_different: bloodied (<50%) starts part two — sky-fall zones, the credits, faster growth, the encore. Never the same fight twice. (code: fiFinaleHeart)

(function () {
  // ATTACH PATTERN (crisis 2026-10-11): game.js only sets
  // globalThis.Scattering.Game — read it from Scattering, bail if absent.
  var Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  var R = Math.random;

  // ---------- campaign state ----------

  function titanSt() {
    try {
      Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
      Game.state.titans.campaigns = Game.state.titans.campaigns || {};
      return Game.state.titans;
    } catch (e) { return { campaigns: {} }; }
  }

  function finaleCampaign() {
    var st = titanSt();
    st.campaigns.finale = st.campaigns.finale || { started: false, crew: false, opening: false };
    return st.campaigns.finale;
  }

  // muster(tid): the campaign's muster — the finale's by default. THE
  // NETWORK (2026-10-14) reuses the same march rules on its own muster.
  function muster(tid) {
    try { return (titanSt().musters || {})[tid || 'finale'] || null; } catch (e) { return null; }
  }

  // survivors(tid): every blade still marching: allied faces AND Haven's own
  // committed (endgame-reach 2026-11-14). titanMusterReady has counted
  // Haven's blades since 2026-10-13 ("HAVEN COUNTS") and the Network's march
  // counts them; the finale's node floor (5) and heart floor (10) still
  // counted allied faces only, so a march of 8 allies and 3 of Haven's own
  // was refused at the heart as "8 blades".
  function survivors(tid) {
    var m = muster(tid);
    if (!m) return 0;
    var n = (m.allies || []).length;
    try { if (Game.titanHavenBlades) n += Game.titanHavenBlades(m).length; } catch (e) { console.warn('campaign survivors: haven blades', e); }
    return n;
  }

  // The march's floors scale with the army it started with (Steve
  // 2026-11-19, "Yes do 1, 2, and 3": the army is sized to the world). The
  // heart asks half the starting army (never more than heartMinSurvivors);
  // a node re-face asks a quarter (never more than 5, never under 2).
  function startNeed() {
    var c = finaleCampaign();
    if (c.startNeed > 0) return c.startNeed;
    try { if (typeof Game.titanNeed === 'function') return Game.titanNeed('finale') || 20; } catch (e) { console.warn('finale start need', e); }
    return 20;
  }
  // ALONE IS ALLOWED (Steve 2026-12-16; roads.js titanAlone): with nobody
  // left in the region to send, the march has no floor; Haven goes with
  // whoever it has.
  function alone() {
    try { return typeof Game.titanAlone === 'function' && Game.titanAlone(); } catch (e) { console.warn('finale alone', e); return false; }
  }
  function heartFloor() {
    if (alone()) return 0;
    var cap = 10;
    try {
      var def = Game.titanDef ? Game.titanDef('finale') : null;
      cap = (def && def.campaign && def.campaign.heartMinSurvivors) || 10;
    } catch (e) { console.warn('finale heart floor', e); }
    return Math.max(2, Math.min(cap, Math.ceil(startNeed() / 2)));
  }
  function nodeFloor() {
    if (alone()) return 0;
    return Math.max(2, Math.min(5, Math.ceil(startNeed() / 4)));
  }

  // ---------- placement: the march, not a lair ----------

  function finaleCampaignPlace(titanId) {
    try {
      var site = Game.titanPlacementTile(3);
      if (!site) { console.warn('finale placement: no free map tile'); return null; }
      var tx = site.x, ty = site.y;
      var c = finaleCampaign();
      c.started = false; c.crew = false; c.opening = false; delete c.startNeed;
      var mon = Game.spawnWorldMonster({ id: 'finale_crew' }, tx, ty, { titan: true });
      Game.say('📺 Scouts found the broadcast tower — ' + (Game.titanSiteWords ? Game.titanSiteWords(tx, ty) : 'out in the wild') + '. THE FINALE does not arrive alone: first, its crew. THE COMMERCIAL BREAK (node 1 of 3). Kill the production staff and the finale airs without a safety net — no one left to call "cut." The march needs ' + ((typeof Game.titanNeed === 'function' ? Game.titanNeed('finale') : null) || 20) + ' allied blades, and ' + Game.finaleFloors().heart + ' of them must still stand at the heart. Sound the call.');
      try { if (Game.recordMoment) Game.recordMoment('The finale campaign begins: the commercial break located.'); } catch (e) {}
      return mon;
    } catch (e) { return null; }
  }

  // finaleCampaignRestore(): put back the campaign node the march faces next
  // when nothing of the finale stands in the world (titans.js
  // titanRestoreAbsent). The campaign's own progress picks the node; nothing
  // about the march is reset.
  function finaleCampaignRestore() {
    var c = finaleCampaign();
    if (c.done) return null;
    var mid = !c.crew ? 'finale_crew' : !c.opening ? 'finale_opening' : 'finale';
    var site = Game.titanPlacementTile(!c.crew ? 3 : !c.opening ? 5 : 7);
    if (!site) { console.warn('finale restore: no free map tile', mid); return null; }
    return Game.spawnWorldMonster({ id: mid }, site.x, site.y, { titan: true });
  }

  // ---------- entry gate: the march has its own arithmetic ----------

  function titanEntryGate(titanId) {
    if (titanId !== 'finale') return null;
    var c = finaleCampaign();
    if (!c.started) return null; // no campaign: the flat 20-gate applies
    if (!c.crew) {
      return { ok: false, reason: '⛔ THE HEART is not here yet. The sky is still showing commercials — kill THE COMMERCIAL BREAK first (node 1 of 3). The march goes in order.' };
    }
    if (!c.opening) {
      return { ok: false, reason: '⛔ THE HEART is not here yet. THE OPENING CREDITS are still rolling (node 2 of 3). Finish the arrival first.' };
    }
    var n = survivors();
    var floor = heartFloor();
    if (n < floor) {
      return { ok: false, reason: '⛔ THE HEART demands ' + floor + ' surviving blades — the march has ' + n + '. Sound the call again (finaleReinforce) if anyone still answers, or the campaign ends here.' };
    }
    return { ok: true };
  }

  // A campaign node (re-)face needs a fieldable force. The first face needs
  // the full 20 (titanMusterReady); re-faces march with survivors, floor 5.
  function finaleNodeReady() {
    return survivors() >= nodeFloor();
  }

  // Re-muster: sound the call again. Villages are reluctant the second time
  // (trust -3 per answering village) and THE TURN watches (temptation math
  // already counts the gear). Said aloud.
  function finaleReinforce() {
    var before = survivors();
    var known = {};
    ((muster() || {}).allies || []).forEach(function (a) { known[a.villageId + ':' + a.vid] = true; });
    var ms = null;
    try { ms = Game.soundTitanCall('finale'); } catch (e) {}
    if (!ms) { Game.say('No one answers. The fires are cold.'); return null; }
    var after = survivors();
    var joined = (ms.allies || []).filter(function (a) { return !known[a.villageId + ':' + a.vid]; });
    if (!joined.length) { Game.say('No new blades answer. The people already marching cannot be counted twice.'); return ms; }
    try {
      var seen = {};
      (ms.allies || []).forEach(function (a) {
        if (known[a.villageId + ':' + a.vid]) return;
        if (seen[a.villageId]) return;
        seen[a.villageId] = 1;
        var links = [];
        try { links = Game.hierarchyState ? Game.hierarchyState() : []; } catch (e) {}
        links.forEach(function (l) {
          if (!l || l.status !== 'active') return;
          var other = null;
          try { other = Game._linkOther ? Game._linkOther(l, 'haven') : null; } catch (e2) {}
          if (other === a.villageId) l.trust = Math.max(0, (l.trust || 0) - 3);
        });
      });
    } catch (e) {}
    Game.say('📯 The call goes out again — thinner, hoarser. ' + joined.length + ' new blades join the march (' + before + ' → ' + after + '). The villages count their dead first. (trust −3 per answering fire — reluctance is remembered.)');
    try { if (Game.recordMoment) Game.recordMoment('The finale muster reinforced: ' + before + ' → ' + after + '.'); } catch (e) {}
    return ms;
  }

  // ---------- combat integration ----------

  function finaleMonsterDef(mid) {
    try { return (Game.data.monsters || []).find(function (m) { return m.id === mid; }) || null; } catch (e) { return null; }
  }

  function freeSpotNear(f, gmax, sx, sy) {
    var taken = {};
    f.fighters.forEach(function (x) { taken[x.mx + ',' + x.my] = 1; });
    for (var r = 0; r <= gmax; r++) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        var nx = sx + dx, ny = sy + dy;
        if (nx < 0 || nx > gmax || ny < 0 || ny > gmax) continue;
        if (!taken[nx + ',' + ny]) return { x: nx, y: ny };
      }
    }
    return { x: sx, y: sy };
  }

  function injectMonster(mid) {
    var f = Game.tbfight;
    if (!f || !f.fighters) return null;
    var mdef = finaleMonsterDef(mid);
    if (!mdef) return null;
    var gmax = Game.tbGridMax ? Game.tbGridMax() : 8;
    var anchor = null;
    try {
      anchor = f.fighters.filter(function (x) { return x.kind === 'monster'; })[0] || null;
    } catch (e) {}
    var sx = anchor ? anchor.mx : gmax, sy = anchor ? anchor.my : 0;
    var spot = freeSpotNear(f, gmax, sx, sy);
    var hp = mdef.hp[0] + Math.floor(R() * (mdef.hp[1] - mdef.hp[0] + 1));
    f.spawnSeq = (f.spawnSeq || 0) + 1;
    var key = 'm_crew_' + f.spawnSeq;
    var name = mdef.name;
    try { name = Game.monsterDisplayName ? Game.monsterDisplayName(mid) : mdef.name; } catch (e) {}
    var fighter = {
      key: key, kind: 'monster', id: mid, monsterId: mid,
      name: name, emoji: mdef.emoji || '👹',
      hp: hp, maxHp: hp, speed: mdef.speed || 3, mx: spot.x, my: spot.y,
      alive: true, fled: false, telegraph: null, mdef: mdef,
      hesitate: 0, blind: 0, stunned: 0, threatQueue: [],
    };
    f.fighters.push(fighter);
    Game.tbStand(fighter, spot.x, spot.y); // the search above reads no walls and no big bodies
    try { f.order.push(key); } catch (e) {}
    return fighter;
  }

  function markFight(node) {
    try {
      var tf = (Game.state.titans && Game.state.titans._fight) || {};
      tf.campaign = node;
      // crew/opening are campaign nodes, NOT titan fights — tf.titan stays
      // null so titans.js's titan resolve (keyed off tf.titan) stays out.
      // The heart IS the titan fight: titans.js owns its resolve.
      tf.titan = (node === 'finale_heart') ? 'finale' : null;
      tf.day = tf.day || ((Game.state.scholar || {}).day || 0);
      Game.state.titans._fight = tf;
    } catch (e) {}
  }

  // Who of a node still stands (on the field or got away), and who does not.
  function crewStanding(f) {
    return ((f && f.fighters) || []).filter(function (m) { return m.kind === 'monster' && m.alive && (m.hp || 0) > 0; })
      .map(function (m) { return { id: (m.mdef || {}).id || m.monsterId, name: m.name, hurt: m.hp < m.maxHp * 0.35 ? 'badly hurt' : m.hp < m.maxHp ? 'hurt' : '' }; });
  }

  // The Break was killed in an earlier assault: its place on the map stands
  // for whoever is left, so it is not in the fight itself.
  function dropBreak(f) {
    if (!f) return;
    var gone = f.fighters.filter(function (m) { return m.kind === 'monster' && ((m.mdef || {}).id || m.monsterId) === 'finale_crew'; });
    if (!gone.length || crewStanding(f).length <= gone.length) return;
    var now = (f.order || [])[f.turnIdx || 0];
    gone.forEach(function (m) {
      f.fighters.splice(f.fighters.indexOf(m), 1);
      var i = (f.order || []).indexOf(m.key);
      if (i >= 0) f.order.splice(i, 1);
    });
    if (f.order) { var at = f.order.indexOf(now); f.turnIdx = at >= 0 ? at : (f.turnIdx || 0) % Math.max(1, f.order.length); }
  }

  // Once the Break is dead, what waits at its place is who is left of the crew.
  function breakGone() {
    try { var c = (((Game.state || {}).titans || {}).campaigns || {}).finale; return !!(c && c.breakDead && !c.crew); } catch (e) { console.warn('finale break', e); return false; }
  }

  function finaleCrewSetup() {
    // the trio: the break itself + the spoiler + the network note. A
    // re-faced crew brings only who survived the last assault, at the HP
    // they kept (endgame-reach 2026-11-14: the dead stay dead on both
    // sides; the break itself carries its wounds on its world monster).
    var c = finaleCampaign(), cw = c.crewWounds;
    if (cw) {
      cw.forEach(function (e) {
        var ef = injectMonster(e.id);
        if (ef && e.hp != null && e.hp < ef.hp) ef.hp = Math.max(1, e.hp);
      });
      if (c.breakDead) dropBreak(Game.tbfight);
    } else {
      injectMonster('spoiler');
      injectMonster('network_note');
    }
    try { if (Game.titanInjectAllies) Game.titanInjectAllies('finale'); } catch (e) {}
    markFight('finale_crew');
    if (cw) Game.say('📺 THE COMMERCIAL BREAK — node 1 of 3. What is left of the crew: ' + namesNow(crewStanding(Game.tbfight)) + '. Finish them and their tools become yours in the heart.');
    else Game.say('📺 THE COMMERCIAL BREAK — node 1 of 3. The venue itself fights, and it brought the SPOILER and the NETWORK NOTE. Kill the production staff: their tools become yours in the heart.');
    try { if (Game.recordMoment) Game.recordMoment('The commercial break: the crew fight begins.'); } catch (e) {}
  }

  function finaleOpeningSetup() {
    try { Game.tbfight.gridSize = 12; } catch (e) {}
    try { if (Game.titanInjectAllies) Game.titanInjectAllies('finale'); } catch (e) {}
    markFight('finale_opening');
    Game.say('📼 THE OPENING CREDITS — node 2 of 3. It is still ARRIVING — the Herald\'s lesson made flesh. Same hunger, smaller card: 5 rounds to [100,140]. Kill the credits and the sky OPENS.');
    try { if (Game.recordMoment) Game.recordMoment('The opening credits: the finale arrives.'); } catch (e) {}
  }

  function finaleHeartSetup() {
    markFight('finale_heart');
    try {
      Game.tbfight.fiCrewSpoils = { redpen: 1, script: 1, badnote: 1 };
    } catch (e) {}
    Game.say('🌌 THE HEART — node 3 of 3. The sky stops pretending. This is the run\'s apocalypse — everything built was for this. The crew\'s tools are yours now: the Red Pen, the Leaked Script, the Bad Note. One use each. Make them count.');
    try { if (Game.recordMoment) Game.recordMoment('The heart: the finale proper begins.'); } catch (e) {}
  }

  // finaleFightRefusal(mid): would startCombat refuse this march node now?
  // Null when it can start; else {kind, why}. No side effects: the place
  // scene reads it (standoff.js) and the wrap below decides by it.
  function finaleFightRefusal(mid) {
    if (mid === 'finale_crew') {
      var c0 = finaleCampaign();
      if (!c0.started) {
        if (!Game.titanMusterReady('finale')) {
          var def0 = Game.titanDef ? Game.titanDef('finale') : null;
          var need0 = (typeof Game.titanNeed === 'function' ? Game.titanNeed('finale') : null) || (def0 && def0.minAllies) || 20;
          var have0 = 0;
          try { have0 = ((titanSt().musters || {}).finale || { allies: [] }).allies.length; } catch (e) { console.warn('finale have', e); }
          return { kind: 'muster', need: need0, have: have0, why: 'Not alone: the march needs ' + need0 + ' allied blades (you have ' + have0 + ')' };
        }
        return null;
      }
      if (!finaleNodeReady()) return { kind: 'floor', why: 'The march cannot field a force: ' + survivors() + ' blades left, need ' + nodeFloor() };
      return null;
    }
    if (mid === 'finale_opening') {
      var c1 = finaleCampaign();
      if (!c1.crew) return { kind: 'order', why: 'Not yet: the crew comes first (node 1 of 3)' };
      if (!finaleNodeReady()) return { kind: 'floor', why: 'The march cannot field a force: ' + survivors() + ' blades left, need ' + nodeFloor() };
    }
    return null;
  }

  function finaleWrapCombat() {
    if (!Game.startCombat || Game.startCombat.__finaleWrapped) return;
    var orig = Game.startCombat;
    var wrapped = function (mid) {
      // Capture before the inner titan wrapper consumes the legacy flag.
      // A summoned Table champion is not the open-world campaign heart.
      var tableTrial = mid === 'finale' && (Game._tableTrialDirect || (arguments[1] && arguments[1].tableTrial));
      // ---- pre-gates ----
      if (mid === 'finale_crew') {
        var c0 = finaleCampaign();
        // One read decides it (finaleFightRefusal), the same read the place
        // scene shows before you press anything (standoff.js).
        var no0 = finaleFightRefusal(mid);
        if (!c0.started) {
          // first face: the full muster gate
          if (no0 && no0.kind === 'muster') {
            var need0 = no0.need, have0 = no0.have;
            // REFUSAL SPAM (journey-crisis r253 2026-11-19, r233 class):
            // the Herald titan gate says its refusal ONCE per titan per day
            // (titans.js) — this march gate said it on EVERY attempt, and
            // the PS4 arm heard it 10x on one day (14562 d103). The refusal
            // still stands on every attempt (return null below); only the
            // spoken line is deduped. The per-day record lives in campaign
            // state (saved with the run, same home as `started`).
            var _marchDay = 0;
            try { _marchDay = ((Game.state || {}).scholar || {}).day || 0; } catch (e) {}
            if (c0.marchRefusalDay !== _marchDay) {
              Game.say('⛔ THE COMMERCIAL BREAK does not notice you the way prey notices a hunter. The march needs ' + need0 + ' allied blades (you have ' + have0 + '). Sound the call. This is not courage. This is arithmetic.');
              c0.marchRefusalDay = _marchDay;
            }
            return null;
          }
          c0.started = true;
          // The army it started with sets the march's floors.
          try { c0.startNeed = (typeof Game.titanNeed === 'function' ? Game.titanNeed('finale') : 0) || 20; } catch (e) { console.warn('finale start need stamp', e); }
        } else if (no0 && no0.kind === 'floor') {
          Game.say('⛔ The march cannot field a force — ' + survivors() + ' blades left, need ' + nodeFloor() + '. Sound the call again (finaleReinforce) if anyone still answers.');
          return null;
        }
      }
      if (mid === 'finale_opening') {
        var no1 = finaleFightRefusal(mid);
        if (no1 && no1.kind === 'order') {
          Game.say('⛔ THE OPENING CREDITS will not roll until the crew is dead. Kill THE COMMERCIAL BREAK first — node 1 of 3.');
          return null;
        }
        if (no1 && no1.kind === 'floor') {
          Game.say('⛔ The march cannot field a force — ' + survivors() + ' blades left, need ' + nodeFloor() + '. Sound the call again (finaleReinforce) if anyone still answers.');
          return null;
        }
      }
      var r = orig.apply(this, arguments);
      if (r === null || r === undefined) return r;
      if (tableTrial) return r;
      try {
        if (mid === 'finale_crew') { finaleCrewSetup(); try { Game.audioEvent('fiCrewQuiet', {}); } catch (e2) {} }
        else if (mid === 'finale_opening') { finaleOpeningSetup(); try { Game.audioEvent('fiOpeningSting', {}); } catch (e2) {} }
        else if (mid === 'finale') finaleHeartSetup();
      } catch (e) {}
      return r;
    };
    wrapped.__finaleWrapped = true;
    Game.startCombat = wrapped;
  }

  // ---------- node resolution ----------

  // Dead allies leave the muster (faces stay dead), home rosters marked,
  // trust cost paid, grief said aloud. Shared by crew/opening resolves.
  function finaleGrieve(snap, tid) {
    var dead = (snap.allies || []).filter(function (a) { return !a.alive; });
    if (!dead.length) return;
    var seenVillages = {};
    dead.forEach(function (a) {
      try {
        var ov = Game._otherVillage ? Game._otherVillage(a.villageId) : null;
        var roster = (ov && ov.roster) || [];
        for (var i = 0; i < roster.length; i++) {
          if (roster[i] && roster[i].id === a.vid) { roster[i].alive = false; break; }
        }
        var links = [];
        try { links = Game.hierarchyState ? Game.hierarchyState() : []; } catch (e) {}
        var link = links.filter(function (l) {
          if (!l || l.status !== 'active') return false;
          var other = null;
          try { other = Game._linkOther ? Game._linkOther(l, 'haven') : a.villageId; } catch (e2) {}
          return other === a.villageId;
        })[0];
        if (link) {
          link.trust = Math.max(0, (link.trust || 0) - 10);
          if (link.theirSpeaker && link.theirSpeaker.id === a.vid) {
            try { if (Game._designateSpeaker) Game._designateSpeaker(link); } catch (e) {}
            Game.say('🕯️ ' + a.name + ' — their speaker — fell. ' + ((ov && ov.name) || 'Their fire') + ' names another. The link holds, thinner. (trust −10 — they count their dead.)');
          }
        }
        if (!seenVillages[a.villageId]) {
          seenVillages[a.villageId] = 1;
          Game.say('🕯️ ' + a.name + ' of ' + ((ov && ov.name) || 'an allied fire') + ' did not get up. They were a face at your fire. The alliance remembers.');
        }
      } catch (e) {}
    });
    // remove the dead from the muster — the next node marches with survivors
    try {
      var m = muster(tid);
      if (m) {
        var deadVids = {};
        dead.forEach(function (a) { deadVids[a.vid] = 1; });
        m.allies = (m.allies || []).filter(function (a) { return !deadVids[a.vid]; });
      }
    } catch (e) {}
  }

  // campaignCamp(tid): the coalition camps between nodes — player +50% of
  // missing health, allies +25%. Shared by the finale and THE NETWORK.
  function campaignCamp(tid) {
    try {
      var s = Game.state.scholar;
      var maxH = Game.maxHealth ? Game.maxHealth() : 100;
      var missing = Math.max(0, maxH - (s.health || 0));
      s.health = Math.min(maxH, (s.health || 0) + Math.round(missing * 0.5));
      var m = muster(tid);
      (m ? m.allies : []).forEach(function (a) {
        var am = Math.max(0, 100 - (a.hp || 0));
        a.hp = Math.min(100, (a.hp || 0) + Math.round(am * 0.25));
      });
    } catch (e) { console.warn('campaignCamp', e); }
    return survivors(tid);
  }

  // THE MARCH MUST SHOW (world lane 2026-12-28, C13): the broadcast tower
  // found, the next node found (finaleSpawnNext) and the camp between nodes were classic log lines the play loop
  // dropped unread (systemFeed missWeight under 3). Flagged by what said
  // them (comms.js mustShowSaid), never by their words.
  function finaleInterlude(node) {
    return Game.mustShowSaid ? Game.mustShowSaid('the march', function () { return finaleInterlude0(node); }) : finaleInterlude0(node);
  }
  function finaleInterlude0(node) {
    // the coalition camps: partial healing, said aloud
    campaignCamp('finale');
    if (node === 'finale_crew') {
      Game.say('🏕️ The coalition makes camp among the dead air. You sleep in your armor. (+50% of missing health; allies +25%.) The broadcast tower is dark. Ahead, the sky is half-arrived — THE OPENING CREDITS roll over a world that isn\'t ready. (' + survivors() + ' blades march on.)');
    } else if (node === 'finale_opening') {
      Game.say('🏕️ The coalition makes camp under the open sky. The credits are dead. Above you, the sky STOPS PRETENDING — it gets bigger, and bigger, and then it is just... here. THE HEART. (' + survivors() + ' blades march on. This is the run\'s apocalypse.)');
    }
    try { if (Game.recordMoment) Game.recordMoment('The coalition camps after ' + node + ' (' + survivors() + ' blades).'); } catch (e) {}
  }

  function finaleSpawnNext(mid, dx, label) {
    return Game.mustShowSaid ? Game.mustShowSaid('the march', function () { return finaleSpawnNext0(mid, dx, label); }) : finaleSpawnNext0(mid, dx, label);
  }
  function finaleSpawnNext0(mid, dx, label) {
    try {
      var site = Game.titanPlacementTile(dx);
      if (!site) { console.warn('finale next node: no free map tile', mid); return null; }
      var tx = site.x, ty = site.y;
      var mon = Game.spawnWorldMonster({ id: mid }, tx, ty, { titan: true });
      Game.say(label + ' — ' + (Game.titanSiteWords ? Game.titanSiteWords(tx, ty) : 'out in the wild') + '.');
      try { if (Game.recordMoment) Game.recordMoment(label + ' located.'); } catch (e) {}
      return mon;
    } catch (e) { return null; }
  }

  var ownName = null; // Game.monsterDisplayName before finaleWires
  // Their names as you know them now: a fight survived can teach one.
  function namesNow(list) {
    return list.map(function (e) {
      try { return ownName ? ownName.call(Game, e.id) : e.name; } catch (x) { console.warn('finale name', x); return e.name; }
    }).map(function (n, i) { return n.charAt(0).toUpperCase() + n.slice(1) + (list[i].hurt ? ' (' + list[i].hurt + ')' : ''); }).join('; ');
  }

  function finaleResolveNode(snap) {
    var node = snap.campaign;
    if (node !== 'finale_crew' && node !== 'finale_opening' && node !== 'finale_heart') return;
    if (node === 'finale_heart') {
      // titans.js titanResolveFight owned victory/defeat + grief for the
      // heart (it keys off tf.titan='finale'); the campaign just closes.
      if (snap.result === 'won' || snap.fell) {
        try { titanSt().campaigns.finale = { started: false, crew: false, opening: false, done: true }; } catch (e) {}
      }
      return;
    }
    finaleGrieve(snap);
    var c = finaleCampaign();
    if (snap.result === 'won' || snap.fell) {
      if (Game.titanFellSaid) Game.titanFellSaid(snap, node === 'finale_crew' ? 'the commercial break' : 'the opening credits');
      // the cleared node's world monster leaves the map (the next node spawns
      // further east) — like titanVictory does for the heart. On defeat/flee
      // it stays: the node is re-faceable.
      try {
        var nodeMid = node === 'finale_crew' ? 'finale_crew' : 'finale_opening';
        var wms = Game.worldMonsters().filter(function (w) { return w.id === nodeMid; });
        wms.forEach(function (w) { Game.removeWorldMonster(w); });
      } catch (e) {}
      if (node === 'finale_crew') {
        c.crew = true;
        finaleInterlude('finale_crew');
        finaleSpawnNext('finale_opening', 5, '📼 THE OPENING CREDITS roll');
        Game.say('The production staff is dead. The finale has no one left to call "cut." Its tools are yours now.');
      } else if (node === 'finale_opening') {
        c.opening = true;
        finaleInterlude('finale_opening');
        finaleSpawnNext('finale', 7, '🌌 THE HEART arrives');
      } else if (node === 'finale_heart') {
        // titans.js titanVictory handled the slaying; the campaign is done
        try { titanSt().campaigns.finale = { started: false, crew: false, opening: false, done: true }; } catch (e) {}
      }
    } else {
      // defeat/flee: the campaign pauses. The muster HOLDS (the coalition
      // licks its wounds — it does not disband from one lost node), the
      // node stays to be re-faced. The dead stay dead.
      if (node === 'finale_crew' && snap.crewLeft) c.crewWounds = snap.crewLeft;
      // The Break stays dead too: its place on the map now holds whoever is
      // left (dropBreak). It used to come back whole at the next dawn.
      if (node === 'finale_crew' && snap.breakDown) {
        c.breakDead = true;
        try {
          var o = snap.origin, wm = Game.worldMonsters();
          if (o && !wm.some(function (w) { return w.id === 'finale_crew'; }) && !Game.monsterAt(o.tx, o.ty)) {
            o.hp = o.maxHp || o.hp; o.lostYou = true; o.warned = false; o.warnTurns = 0;
            wm.push(o);
            if (Game.touchTileScene) Game.touchTileScene(o.tx, o.ty);
            Game.syncMonsterAlias();
          }
        } catch (e) { console.warn('finale crew place', e); }
      }
      // When it was the enemy that left, say who, and who did not.
      var away = snap.result === 'routed' ? (snap.left || []) : [], fell = snap.down || [];
      if (away.length) Game.say('📺 It is not finished. Got away: ' + namesNow(away) + '.' + (fell.length ? ' Fell: ' + namesNow(fell) + '.' : '') + ' Whoever is left has to be faced again. (' + survivors() + ' blades still with you.)');
      else Game.say('💀 The node holds. ' + (node === 'finale_crew' && (snap.left || []).length ? 'Still to face: ' + namesNow(snap.left) + '. ' : '') + 'The coalition falls back in good order — the muster holds, the dead stay dead. (' + survivors() + ' blades. Re-face the node when ready, or reinforce.)');
      try { if (Game.recordMoment) Game.recordMoment('The finale campaign pauses at ' + node + '.'); } catch (e) {}
    }
  }

  function finaleWrapEnd() {
    if (!Game.tbEnd || Game.tbEnd.__finaleWrapped) return;
    var orig = Game.tbEnd;
    var wrapped = function (result) {
      var snap = null;
      try {
        var tf = Game.state.titans && Game.state.titans._fight;
        if (tf && tf.campaign && this.tbfight && this.tbfight.fighters && !(this.tableTrialFight && this.tableTrialFight())) {
          snap = {
            campaign: tf.campaign,
            result: result,
            allies: this.tbfight.fighters.filter(function (f) { return f.kind === 'ally'; })
              // injected ally fighters carry their id as villagerId (titanInjectAllies), not vid
              .map(function (f) { return { key: f.key, name: f.name, villageId: f.villageId, vid: f.vid || f.villagerId, alive: !!f.alive }; }),
            // the crew that is still standing (finaleCrewSetup re-faces them)
            crewLeft: this.tbfight.fighters
              .filter(function (f) { var id = (f.mdef || {}).id || f.monsterId; return f.kind === 'monster' && id !== 'finale_crew' && f.alive && (f.hp || 0) > 0; })
              .map(function (f) { return { id: (f.mdef || {}).id || f.monsterId, hp: Math.round(f.hp) }; }),
          };
          snap.left = crewStanding(this.tbfight);
          snap.down = this.tbfight.fighters.filter(function (f) { return f.kind === 'monster' && (!f.alive || (f.hp || 0) <= 0); })
            .map(function (f) { return { id: (f.mdef || {}).id || f.monsterId, name: f.name }; });
          snap.breakDown = snap.down.some(function (d) { return d.id === 'finale_crew'; }) && snap.left.length > 0;
          snap.origin = this.tbfight.worldOrigin || null;
          // The crew is the whole production staff; the other nodes are one body.
          if (Game.titanFellNote) {
            if (tf.campaign === 'finale_crew') Game.titanFellNote(result, this.tbfight, null, snap);
            else if (tf.campaign === 'finale_opening') Game.titanFellNote(result, this.tbfight, ['finale_opening'], snap);
            else if (tf.campaign === 'finale_heart') Game.titanFellNote(result, this.tbfight, ['finale'], snap);
          }
        }
      } catch (e) { console.warn('finale snap', e); }
      var r = orig.apply(this, arguments);
      try {
        if (snap) {
          try { Game.state.titans._fight = null; } catch (e) {}
          finaleResolveNode(snap);
        }
      } catch (e) { console.warn('finale resolve', e); }
      return r;
    };
    wrapped.__finaleWrapped = true;
    Game.tbEnd = wrapped;
  }

  // ---------- THE HEART, part two ----------

  function fiSkyZones(f, n) {
    var gmax = 11; // the heart is always 12x12
    var zones = [];
    var tries = 0;
    while (zones.length < n && tries < 60) {
      tries++;
      var x = Math.floor(R() * 10), y = Math.floor(R() * 10); // 3x3 fits in 0..11
      var clash = zones.some(function (z) { return Math.abs(z.x - x) < 3 && Math.abs(z.y - y) < 3; });
      if (!clash) zones.push({ x: x, y: y });
    }
    return zones;
  }

  function fiInZone(fx, fy, z) {
    return fx >= z.x && fx <= z.x + 2 && fy >= z.y && fy <= z.y + 2;
  }

  // TAKES-LINE (journey-endgame r140): the player's fighter is named "You",
  // so the third-person form reads "— You takes 52." — wrong. The player
  // takes; everyone else takes. Used by the sky fall and the credits burn.
  function fiTakesLine(x, landed) {
    if (x.kind === 'player' || (x.name || x.key) === 'You') return '— You take ' + landed + '.';
    return '— ' + (x.name || x.key) + ' takes ' + landed + '.';
  }

  function fiResolveSky(game, f, m) {
    var zones = f.fiSkyArmed || [];
    if (!zones.length) return;
    f.fiSkyArmed = [];
    var hit = [];
    f.fighters.forEach(function (x) {
      if (!x.alive || x.fled) return;
      if (x.kind !== 'player' && x.kind !== 'ally' && x.kind !== 'villager') return;
      for (var i = 0; i < zones.length; i++) {
        if (fiInZone(x.mx, x.my, zones[i])) { hit.push(x); break; }
      }
    });
    if (!hit.length) {
      game.say('🌠 The sky falls where you were standing. It hits nothing but set dressing.');
      return;
    }
    game.say('🌠 THE SKY FALLS — ' + hit.length + ' caught standing under it.');
    var self = game;
    hit.forEach(function (x) {
      var dmg = 40 + Math.floor(R() * 21);
      var landed = self.tbDamage(x.key, dmg, 'the falling sky', m.key, { undodgeable: true, sigW5NoMult: true });
      game.say(fiTakesLine(x, landed));
    });
    if (game.tbEndCheck()) return;
  }

  function fiArmSky(game, f) {
    var n = 2 + (f.fighters.filter(function (x) { return (x.kind === 'ally' || x.kind === 'player') && x.alive; }).length > 12 ? 1 : 0);
    var zones = fiSkyZones(f, n);
    f.fiSkyArmed = zones;
    game.say('🌌 The sky marks ' + zones.length + ' zones: ' + zones.map(function (z) { return '(' + z.x + '–' + (z.x + 2) + ',' + z.y + '–' + (z.y + 2) + ')'; }).join(' ') + ' — MOVE. (They fall on its next turn.)');
  }

  function fiCreditsBurn(game, f, m) {
    // the credits roll in from the edges: edge tiles burn
    var gmax = 11;
    var burned = [];
    f.fighters.forEach(function (x) {
      if (!x.alive || x.fled) return;
      if (x.kind !== 'player' && x.kind !== 'ally' && x.kind !== 'villager') return;
      if (x.mx === 0 || x.mx === gmax || x.my === 0 || x.my === gmax) burned.push(x);
    });
    if (!burned.length) return;
    game.say('🎞️ The credits roll over ' + burned.length + ' standing at the edge of the world.');
    var self = game;
    burned.forEach(function (x) {
      var dmg = 10 + Math.floor(R() * 11);
      var landed = self.tbDamage(x.key, dmg, 'the rolling credits', m.key, { undodgeable: true, sigW5NoMult: true });
      game.say(fiTakesLine(x, landed) + ' (Get IN — the middle is safe.)');
    });
    if (game.tbEndCheck()) return;
  }

  function fiFinaleHeart(game, m) {
    var f = game.tbfight;
    if (!f || f.over) return false;
    // the bad note wears off
    if ((m.fiNoteVuln || 0) > 0) m.fiNoteVuln--;
    // part-two arena, before the hunger: resolve last round's sky, arm
    // this round's, burn the credits
    var wasPartTwo = !!m.fiPartTwo;
    if (wasPartTwo) {
      fiResolveSky(game, f, m);
      if (f.over) return true;
      fiArmSky(game, f);
      fiCreditsBurn(game, f, m);
      if (f.over) return true;
    }
    // the original hunger, underneath it all
    var HB = (typeof globalThis !== 'undefined' && globalThis.MonsterBehaviorHooks) || {};
    var orig = HB.__fiFinaleOrig || null;
    var r = (typeof orig === 'function') ? orig(game, m) : false;
    // part-two trigger: bloodied, once — AFTER orig, so orig's fiInit reset
    // doesn't wipe the accelerated growth and the encore keeps its full fuse
    if (!m.fiPartTwo && m.alive && m.hp <= (m.maxHp || m.hp) * 0.5) {
      m.fiPartTwo = true;
      f.fiCredits = true;
      try { game.audioEvent('fiPartTwo', {}); } catch (err) {}
      game.say('🌌 THE FINALE, PART TWO — the sky gets LOWER. The credits roll in from the edges of the world (edge tiles burn [10,20] — get IN, the middle is safe). The sky itself starts falling (marked 3x3 zones, [40,60] — MOVE). And it grows FASTER now.');
      // accelerated growth in part two (on top of orig's)
      m.fiGrowth = (m.fiGrowth || 0) + 1;
      // THE ENCORE: if the countdown already resolved (fed or fallen), the
      // finale demands a second ending. No other monster does this.
      if (m.fiDeclared && !(m.fiCountdown > 0)) {
        m.fiEncore = true;
        m.fiCountdown = 3;
        m.fiCardRange = [120, 170];
        try { game.audioEvent('fiEncore', {}); } catch (err) {}
        game.say('🌌 THE ENCORE — "DID YOU REALLY THINK ONE ENDING WAS ENOUGH?" The title card rises AGAIN. 3 rounds to [120,170]. It has tasted your memories — this time it wants the REAL thing. (The encore takes items only.)');
      }
      try { game.tbRefreshTelegraphUI(); } catch (err2) {}
    } else if (wasPartTwo) {
      // accelerated growth every part-two round
      m.fiGrowth = (m.fiGrowth || 0) + 1;
    }
    return r;
  }

  // ---------- crew spoils: one-shot buttons in the heart ----------

  function fiHeartMonster(game) {
    try {
      var f = game.tbfight;
      if (!f) return null;
      var ms = f.fighters.filter(function (x) {
        return x.kind === 'monster' && x.alive && !x.fled && x.mdef && x.mdef.id === 'finale';
      });
      return ms.length ? ms[0] : null;
    } catch (e) { return null; }
  }

  function finaleCampaignButtons() {
    var f = null;
    try { f = Game.tbfight; } catch (e) {}
    if (!f || f.over || (Game.tableTrialFight && Game.tableTrialFight(f))) return '';
    if (!fiHeartMonster(Game)) return '';
    var sp = f.fiCrewSpoils;
    if (!sp) return '';
    var p = null;
    try { p = Game.tbFighter('p'); } catch (e) {}
    var dis = (p && p.acted) ? 'disabled' : '';
    var out = [];
    var btn = function (fn, label, title) {
      return '<button class="self-btn" data-finale="' + fn + '" ' + dis + ' title="' + title + '">' + label + '</button>';
    };
    if (sp.redpen > 0 && (f.fiSkyArmed || []).length) out.push(btn('tbFiRedPen', '🖊️ Red Pen', 'Cross out the sky\'s plans — cancel all marked zones (one use)'));
    if (sp.script > 0) {
      var m0 = fiHeartMonster(Game);
      if (m0 && (m0.fiCountdown || 0) > 0) out.push(btn('tbFiLeakedScript', '📜 Leaked Script', 'The title card waits one more round. One use.'));
    }
    if (sp.badnote > 0) out.push(btn('tbFiBadNote', '💡 Bad Note', 'Give it a note — its strikes land softer for 2 rounds (one use)'));
    return out.join('');
  }

  function spoilUsed(key) {
    if (Game.tableTrialFight && Game.tableTrialFight()) return false;
    try {
      var sp = Game.tbfight.fiCrewSpoils;
      if (sp && sp[key] > 0) { sp[key]--; return true; }
    } catch (e) {}
    return false;
  }

  var finaleMethods = {
    // THE RED PEN (crew spoil): cross out the sky's plans.
    tbFiRedPen: function () {
      var f = this.tbfight;
      if (!f || !this.tbIsPlayerTurn()) return false;
      var p = this.tbFighter('p');
      if (!p || p.acted) { this.say('Already acted this turn.'); return false; }
      if (!(f.fiSkyArmed || []).length) { this.say('The sky has no plans to cross out. (Wait for it to mark zones.)'); return false; }
      if (!spoilUsed('redpen')) { this.say('The Red Pen is dry. (One use — it\'s gone.)'); return false; }
      p.acted = true;
      f.fiSkyArmed = [];
      this.say('🖊️ You uncap the Red Pen and CROSS OUT the sky\'s plans. The marked zones dissolve into margin notes. Somewhere, a producer screams. (One use — the pen is dry.)');
      try { this.audioEvent('fiRedPen', {}); } catch (err) {}
      this.tbAfterPlayerAction();
      return true;
    },
    // THE LEAKED SCRIPT (crew spoil): the title card waits.
    tbFiLeakedScript: function () {
      var f = this.tbfight;
      if (!f || !this.tbIsPlayerTurn()) return false;
      var p = this.tbFighter('p');
      if (!p || p.acted) { this.say('Already acted this turn.'); return false; }
      var m = fiHeartMonster(this);
      if (!m || (m.fiCountdown || 0) <= 0) { this.say('No countdown running — nothing to delay.'); return false; }
      if (!spoilUsed('script')) { this.say('The script\'s pages are blank. (One use — it\'s gone.)'); return false; }
      p.acted = true;
      m.fiCountdown++;
      this.say('📜 You read from the Leaked Script: "...AND THEN THE TITLE CARD WAITS." The card hesitates — one more round. The spoiler would be proud. (One use — the pages go blank.)');
      try { this.audioEvent('fiScript', {}); } catch (err) {}
      this.tbAfterPlayerAction();
      return true;
    },
    // THE BAD NOTE (crew spoil): it takes suggestions. This is a mistake — for it.
    tbFiBadNote: function () {
      var f = this.tbfight;
      if (!f || !this.tbIsPlayerTurn()) return false;
      var p = this.tbFighter('p');
      if (!p || p.acted) { this.say('Already acted this turn.'); return false; }
      var m = fiHeartMonster(this);
      if (!m) { this.say('Nothing here to note.'); return false; }
      if (!spoilUsed('badnote')) { this.say('The memo pad is empty. (One use — it\'s gone.)'); return false; }
      p.acted = true;
      m.fiNoteVuln = 2;
      this.say('💡 You lean in, helpful as anything: "Have you considered making the big hit... smaller?" The finale WRITES IT DOWN. Its strikes land softer for 2 rounds. (It takes suggestions. This is a mistake. One use.)');
      try { this.audioEvent('fiBadNote', {}); } catch (err) {}
      this.tbAfterPlayerAction();
      return true;
    },
    finaleCampaignButtons: finaleCampaignButtons,
  };

  // ---------- wires: sacrifice, buttons, pool, hooks ----------

  function finaleWires() {
    // the sacrifice works in the opening too (sigW5 only knows 'finale'):
    // swap in a finder that knows the campaign.
    try {
      var HB0 = (typeof globalThis !== 'undefined' && globalThis.MonsterBehaviorHooks) || null;
      if (HB0 && HB0.fiFinale && !HB0.__fiFinaleOrig) {
        HB0.__fiFinaleOrig = HB0.fiFinale;
        HB0.fiFinaleHeart = fiFinaleHeart;
      }
    } catch (e) {}

    // tbFiSacrifice: the encore takes items only (memories no longer satisfy).
    if (Game.tbFiSacrifice && !Game.tbFiSacrifice.__finaleWrapped) {
      var origSac = Game.tbFiSacrifice;
      var sacWrapped = function (kind) {
        var m = fiHeartMonster(this);
        if (m && m.fiEncore && /^memor/.test(kind)) {
          this.say('🎁 You reach for a food memory — the finale turns away. "TASTED THOSE. They tasted like cake. This time I want the REAL thing." (The encore takes items only.)');
          return false;
        }
        return origSac.apply(this, arguments);
      };
      sacWrapped.__finaleWrapped = true;
      Game.tbFiSacrifice = sacWrapped;
    }

    // combat buttons: append the crew-spoil buttons to the sigW5 strip
    if (Game.sigW5CombatButtons && !Game.sigW5CombatButtons.__finaleWrapped) {
      var origBtns = Game.sigW5CombatButtons;
      var btnsWrapped = function () {
        var out = origBtns.apply(this, arguments);
        try { out += finaleCampaignButtons(); } catch (e) {}
        return out;
      };
      btnsWrapped.__finaleWrapped = true;
      Game.sigW5CombatButtons = btnsWrapped;
    }

    // wire the spoil buttons (one insertion point alongside data-sigw5)
    if (Game.sigW5WireCombat && !Game.sigW5WireCombat.__finaleWrapped) {
      var origWire = Game.sigW5WireCombat;
      var wireWrapped = function (on, rerender) {
        origWire.apply(this, arguments);
        try {
          document.querySelectorAll('[data-finale]').forEach(function (b) {
            b.onclick = function () {
              try { Game[b.dataset.finale](); } catch (e) {}
              rerender();
            };
          });
        } catch (e) {}
      };
      wireWrapped.__finaleWrapped = true;
      Game.sigW5WireCombat = wireWrapped;
    }

    // the wave pool never contains campaign nodes — they arrive by march only.
    // WAVE 6 (2026-11-15): a campaign kind marked wildFromWave also walks the
    // map once that wave is unlocked (the network's masts and limbs, wave 6's
    // heralds). The march still places its own nodes; a wild one is not a node.
    if (Game.monsterWavePool && !Game.monsterWavePool.__finaleWrapped) {
      var origPool = Game.monsterWavePool;
      var poolWrapped = function () {
        var pool = origPool.apply(this, arguments);
        var uw = 1;
        try { uw = this.unlockedWave ? this.unlockedWave() : 1; } catch (e) { uw = 1; }
        return pool.filter(function (m) { return !m.campaignOnly || ((m.wildFromWave | 0) > 0 && uw >= (m.wildFromWave | 0)); });
      };
      poolWrapped.__finaleWrapped = true;
      Game.monsterWavePool = poolWrapped;
    }

    finaleWrapCombat();
    finaleWrapEnd();
    if (Game.monsterDisplayName && !Game.monsterDisplayName.__finaleWrapped) {
      ownName = Game.monsterDisplayName;
      var nameWrapped = function (mid) { return mid === 'finale_crew' && breakGone() ? 'the rest of the crew' : ownName.apply(this, arguments); };
      nameWrapped.__finaleWrapped = true;
      Game.monsterDisplayName = nameWrapped;
    }
  }

  // ---------- attach ----------

  Object.assign(Game, {
    finaleCampaignPlace: function (titanId) { return Game.mustShowSaid ? Game.mustShowSaid('the march', function () { return finaleCampaignPlace(titanId); }) : finaleCampaignPlace(titanId); },
    finaleCampaignRestore: finaleCampaignRestore,
    titanEntryGate: titanEntryGate,
    finaleFightRefusal: finaleFightRefusal,
    finaleCampaign: finaleCampaign,
    // Named, unless all of them still stand: three names ran off the button.
    finaleStillToFace: function (f) {
      var left = crewStanding(f || Game.tbfight), n = left.filter(function (e) { return e.hurt; }).length;
      if (left.length === 3) return 'all three' + (n ? ', ' + ['', 'one', 'two', 'all'][n] + ' of them hurt' : '');
      return namesNow(left) || 'nobody';
    },
    // Whose picture stands at a piece's place on the map: with the Break dead,
    // the first of whoever is left.
    worldPieceLook: function (m) { var w = m && m.id === 'finale_crew' && breakGone() ? (finaleCampaign().crewWounds || [])[0] : null; return w ? w.id : (m || {}).id; },
    finaleReinforce: finaleReinforce,
    finaleNodeReady: finaleNodeReady,
    finaleFloors: function () { return { start: startNeed(), node: nodeFloor(), heart: heartFloor() }; },
  });
  // THE NETWORK (2026-10-14) marches by the same rules on its own muster.
  Game.campaignGrieve = finaleGrieve;
  Game.campaignCamp = campaignCamp;
  Game.campaignInjectMonster = injectMonster;
  Game.campaignSurvivors = survivors;
  Object.assign(Game, finaleMethods);

  // test hooks
  Game._finaleTest = {
    campaign: finaleCampaign,
    finaleGrieve: finaleGrieve,
    finaleInterlude: finaleInterlude,
    finaleSpawnNext: finaleSpawnNext,
    finaleResolveNode: finaleResolveNode,
    injectMonster: injectMonster,
    fiInZone: fiInZone,
    fiSkyZones: fiSkyZones,
    survivors: survivors,
    heartFloor: heartFloor,
  };

  try { finaleWires(); } catch (e) {}
})();
