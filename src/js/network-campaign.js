// @ontology
// system: network-campaign
// description: THE NETWORK — the key to the best human ending (Steve 2026-10-14: "Something else on the scale of titan class but even bigger. Something that has to be fought across the entire map ... Should be almost impossible to get."). Summoned when Overtime reaches the_network.keyTier AND the herald, nielsen and finale are all slain. The broadcast given a body: one piece in each 3x3 sector of the 9x9 map (4 masts, 4 limbs, the heart in the middle), fought in data order with ONE coalition by the finale's march rules — 20 blades to start, upkeep 1000 kcal/blade/day, the dead stay dead, camp between nodes, no new blades while a march is under way. A loss pauses the march if the coalition still fields the floor. A march that is sent home, or has too few for its next piece, goes home: its people mend, the call can be sounded again, and the pieces already down stay down (Steve's pick in the question UI, 2026-12-28). The heart falling sets pg.networkFallen (the key), which adds THE HOSTS to every Table path.
// provides:
//   - networkNodes() -> the node list (titans.json the_network.campaign.nodes)
//   - networkCampaign() -> campaign state {summoned, started, idx, cleared, lost, done, tiles}
//   - networkSummon() -> place every piece on the map, said aloud
//   - networkCurrentNode() -> the node the march faces next
//   - networkNodeTile(node) -> {x,y} inside the node's map sector
//   - networkStatus() -> short Haven line for app.js
//   - networkFightRefusal(mid) -> null | {msg, why}: would startCombat refuse this piece now (no side effects; the startCombat wrap decides by it, the place scene reads it)
//   - networkRestorePieces() -> respawns any summoned, uncleared piece missing from the world (wanderWorldMonsters wrap)
//   - networkMarchCheck() -> each dawn: warns as a begun march nears too few for its next piece, says so the first morning it is, ends it the next; true when it ended it
//   - networkMarchThin() -> what a begun march is already too few for (its next piece, or the heart), else ''
//   - networkMarchLost(how, n) -> the march goes home (networkGoHome); how 'home' when the bearer sent them back (titans.js titanStandDown)
//   - networkGoHome(how, n) -> text: a begun march goes home; pieces down stay down, the next call can be sounded
//   - _networkTest (test hooks)
// rules:
//   - one_node_per_sector: the 9x9 map is 9 sectors; each holds exactly one piece (code: networkNodeTile)
//   - march_in_order: only the current node can be fought; others refuse aloud (code: startCombat wrap)
//   - one_coalition: soundTitanCall for the network refuses while a march is under way (code: soundTitanCall wrap)
//   - home_and_again: a march that goes home is not lost: its people mend, the call can be sounded again (20 blades again), and the pieces already down stay down, with their wounds (code: networkGoHome)
//   - dead_stay_dead: campaignGrieve removes the fallen from the muster after every node (code: networkResolve)
//   - coalition_must_survive: a loss leaving fewer than floor blades sends the march home (code: networkResolve)
//   - never_stuck: a begun march that can't field its next piece goes home there and then, or the morning after it is told so, however it lost its people; it is never left standing with nobody able to join (code: networkMarchCheck, needNow)
//   - wild_is_not_a_node: a mast or limb that walks the map (wildFromWave) is fought like any monster; only the piece that carries a networkNode is the march's (code: wildPiece)
//   - pieces_hold_their_ground: network pieces never wander and do not crowd the roaming cap (code: wanderWorldMonsters / worldMonsterCap wraps)
// consumes:
//   - titanDef, titanMusterReady, titanMusterState, soundTitanCall, titanInjectAllies, titanReleaseCommitted (titans.js)
//   - campaignGrieve, campaignCamp, campaignInjectMonster, campaignSurvivors (finale-campaign.js)
//   - spawnWorldMonster, removeWorldMonster, worldMonsters, isSafeTile, monsterAt, playerMonster, startCombat, tbEnd (game.js)
// Load AFTER finale-campaign.js (its tbEnd wrap must be inside ours).
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const NET = 'the_network';

  function def() { try { return Game.titanDef ? Game.titanDef(NET) : null; } catch (e) { console.warn('network def', e); return null; } }
  function campCfg() { return (def() || {}).campaign || {}; }
  function nodes() { return campCfg().nodes || []; }
  function pieceIds() { const o = {}; nodes().forEach(n => { o[n.monster] = 1; }); return o; }
  function tst() {
    Game.state.titans = Game.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
    const st = Game.state.titans;
    st.omens = st.omens || {}; st.musters = st.musters || {}; st.slain = st.slain || {};
    st.campaigns = st.campaigns || {};
    return st;
  }
  function camp() {
    const st = tst();
    st.campaigns.network = st.campaigns.network || { summoned: false, started: false, idx: 0, cleared: [], lost: false, done: false, tiles: {} };
    return st.campaigns.network;
  }
  function survivors() {
    // campaignSurvivors counts allied faces and Haven's committed blades
    // (finale-campaign.js survivors): one count for both marches.
    let n = 0;
    try { n = Game.campaignSurvivors ? Game.campaignSurvivors(NET) : 0; } catch (e) { console.warn('network survivors', e); }
    return n;
  }
  function current() { const c = camp(); return nodes()[c.idx] || null; }
  // A place said the way people say it, never map coordinates (titans.js).
  function where(t) { return Game.titanSiteWords ? Game.titanSiteWords(t.x, t.y) : 'out in the wild'; }
  function nodeById(id) { return nodes().find(n => n.id === id) || null; }

  // One piece per 3x3 sector of the 9x9 world; prefer the sector's centre,
  // never a village (safe) tile, never stacked on another monster.
  function nodeTile(node) {
    const sx = (node.sector || [1, 1])[0], sy = (node.sector || [1, 1])[1];
    const cx = sx * 3 + 1, cy = sy * 3 + 1;
    const cands = [];
    for (let y = sy * 3; y < sy * 3 + 3; y++) for (let x = sx * 3; x < sx * 3 + 3; x++) {
      const d = Math.abs(x - cx) + Math.abs(y - cy);
      let ok = true;
      try { if (Game.isSafeTile && Game.isSafeTile(x, y)) ok = false; } catch (e) { console.warn('network safe tile', e); }
      try { if (Game.monsterAt && Game.monsterAt(x, y)) ok = false; } catch (e) { console.warn('network monsterAt', e); }
      cands.push({ x, y, d, ok });
    }
    cands.sort((a, b) => (b.ok - a.ok) || (a.d - b.d));
    return { x: cands[0].x, y: cands[0].y };
  }

  function networkSummon() {
    const pg = Game.progState();
    const c = camp();
    if (c.summoned) return false;
    c.summoned = true; pg.networkSummoned = true;
    const st = tst();
    // located at once (stage 2): the council / call / commit buttons appear
    st.omens[NET] = { stage: 2, day: (Game.state.scholar || {}).day || 0, warned: {}, resolved: true };
    nodes().forEach(n => {
      const t = nodeTile(n);
      c.tiles[n.id] = t;
      try { Game.spawnWorldMonster(n.monster, t.x, t.y, { titan: true, networkNode: n.id, homeTx: t.x, homeTy: t.y }); } catch (e) { console.warn('network spawn', n.id, e); }
    });
    const d = def() || {};
    try { Game.sysSay('WE INTERRUPT THIS PROGRAM. ...No. We ARE this program. Folks — meet THE NETWORK. It was never on the map. It IS the map. (Ratings: off the chart. The chart is also the Network.)'); } catch (e) { console.warn('network sysSay', e); }
    const first = nodes()[0];
    const ft = first ? c.tiles[first.id] : null;
    Game.say(`📡 THE NETWORK — ${d.threat || 'nine pieces across the map.'} First: ${first ? first.title : '?'}${ft ? ` (${where(ft)})` : ''}. The march needs ${d.minAllies || 20} blades. Sound the call. Sit at the Table and the march is over.`);
    try { if (Game.recordMoment) Game.recordMoment('The Network was summoned. The whole map is one monster.'); } catch (e) { console.warn('network moment', e); }
    try { Game.tele('network_summoned', { tier: Game.overtimeTier ? Game.overtimeTier() : null }); } catch (e) { console.warn('network tele', e); }
    try { if (Game.save) Game.save(); } catch (e) { console.warn('network save', e); }
    return true;
  }

  function removePieces(onlyId) {
    try {
      Game.worldMonsters().filter(w => w.networkNode && (!onlyId || w.networkNode === onlyId)).forEach(w => Game.removeWorldMonster(w));
    } catch (e) { console.warn('network removePieces', e); }
  }

  // networkRestorePieces(): every node the march has not cleared stands in
  // the world (endgame-reach 2026-11-14). A piece the world lost (an older
  // save, a stray removal) is put back on its own tile; a march whose next
  // node has no body could never be finished. Never during a fight: the
  // piece being fought is off the map on purpose. Reads without creating
  // campaign state. Returns how many pieces it put back.
  function networkRestorePieces() {
    const c = (((Game.state || {}).titans || {}).campaigns || {}).network;
    if (!c || !c.summoned || c.lost || c.done) return 0;
    if (Game.tbfight && !Game.tbfight.over) return 0;
    const have = {};
    Game.worldMonsters().forEach(w => { if (w.networkNode) have[w.networkNode] = 1; });
    let n = 0;
    nodes().slice(c.idx | 0).forEach(node => {
      if (have[node.id]) return;
      const t = (c.tiles && c.tiles[node.id]) || nodeTile(node);
      c.tiles = c.tiles || {}; c.tiles[node.id] = t;
      Game.spawnWorldMonster(node.monster, t.x, t.y, { titan: true, networkNode: node.id, homeTx: t.x, homeTy: t.y });
      n++;
    });
    return n;
  }

  function networkFall() {
    const pg = Game.progState();
    const c = camp();
    const st = tst();
    c.done = true; pg.networkFallen = true;
    st.slain[NET] = true; st.musters[NET] = null;
    try { if (Game.titanReleaseCommitted) Game.titanReleaseCommitted(NET); } catch (e) { console.warn('network release', e); }
    removePieces();
    Game.say('🌅 THE NETWORK FALLS. Every screen in the sky goes to static, then to sky. For the first time since the Scattering, nobody is watching. The show is off the air.');
    if (!Game.over) Game.say('The coalition walks home across a map that is only a map again. Whatever the Table offers now, it cannot price you: the thing that did the pricing is dead.');
    try { if (Game.recordMoment) Game.recordMoment('The Network fell. The show went off the air.'); } catch (e) { console.warn('network moment', e); }
    try { if (Game.ledgerAdd) Game.ledgerAdd('titan', 'slew:' + NET); } catch (e) { console.warn('network ledger', e); }
    try { Game.tele('network_fallen', { day: (Game.state.scholar || {}).day || 0, survivors: survivors() }); } catch (e) { console.warn('network tele', e); }
  }

  // What the piece in front of the march asks for: the heart, more than the rest.
  function needNow() {
    const cur = current();
    return cur && cur.piece === 'heart' ? (campCfg().heartMinSurvivors || 10) : (campCfg().floor || 5);
  }
  // networkMarchThin(): the heart is out of this march's reach, said while it is
  // still some pieces off; or its next piece is. '' when neither is so.
  function networkMarchThin() {
    const c = camp(), n = survivors(), heart = campCfg().heartMinSurvivors || 10;
    if (c.started && !c.lost && !c.done && n < needNow()) return ` That is too few for ${(current() || {}).title || 'the next piece'}, which needs ${needNow()}: they can't go on.`;
    return c.started && !c.lost && !c.done && n < heart && (current() || {}).piece !== 'heart'
      ? ` The heart will ask for ${heart}; ${n} can't reach it.` : '';
  }
  // networkMarchCheck(): a begun march with too few people for the next piece
  // can never fight again. The count only falls: both ways onto a muster (the
  // call, Haven's commit) refuse a begun march, and the dawn has already struck
  // off anyone who left Haven (titanReconcileBearer), so coming back does not
  // count. The wounded, the away and the held still do. People go hungry and
  // leave, or die at home between fights, so each dawn asks. It says so as the
  // number nears what the next piece needs; the first morning there are too few
  // they say they can't go on; the next, they go (w14 2026-12-24). Returns true
  // when it ended it.
  function morning(text) {
    // A march going home is a line that must show (comms.js mustShowSaid):
    // its words no longer say "lost", which missWeight read before (C28).
    // It weighs what "the march is lost" weighed (missWeight 4: a loss).
    if (Game.mustShowSaid) Game.mustShowSaid('march', () => Game.say(text)); else Game.say(text);
    for (const e of (Game.log || []).slice(-3)) if (e && typeof e === 'object' && e.missWhy === 'march') e.missFloor = Math.max(e.missFloor | 0, 4);
    // On first light's own line, not among what was said overnight as well.
    if (!Game.nightNote) return;
    Game.nightNote('march', text, { thisDawn: true });
    for (const x of Game._miss || []) if (x.text === text) x.listed = 'dawn';
  }
  function networkMarchCheck() {
    const c = (((Game.state || {}).titans || {}).campaigns || {}).network;
    if (!c || !c.started || c.lost || c.done || (Game.tbfight && !Game.tbfight.over)) return false;
    const n = survivors(), need = needNow(), heart = campCfg().heartMinSurvivors || 10;
    const was = c.dawnCount == null ? Infinity : c.dawnCount;
    c.dawnCount = n;
    if (n < need) {
      if (!n || c.breaksUp) { morning(networkGoHome('dawn', n)); return true; }
      c.breaksUp = true;
      morning(`📡 The march on the Network can't go on with this few: ${n} left, and ${(current() || {}).title || 'the next piece'} needs ${need}. Nobody new can join it while it marches. Tomorrow they go home; what is down stays down.`);
      return false;
    }
    if (n < was && (n - need <= 2 || (n < heart && was >= heart))) morning(`📡 The march on the Network is down to ${n}. ${(current() || {}).title || 'The next piece'} needs ${need}; with fewer, the march goes home.${networkMarchThin()}`);
    return false;
  }
  // networkGoHome(how, n): a begun march goes home (Steve's pick in the
  // question UI, 2026-12-28, of the lead's option: people go home, mend and
  // answer again; pieces already down stay down). It replaced networkLose,
  // which lost the key for the run. The
  // muster breaks and Haven's own are released; the march is no longer under
  // way, so the call can be sounded again and needs its full blades again.
  // What the march took stays taken: the cleared pieces, the next piece in
  // order, the wounds it left on the one it faced. how 'home': the bearer
  // sent them back; 'dawn': too few to go on (the text is returned for first
  // light); else a fight left too few. The key is not lost.
  function networkGoHome(how, n) {
    const c = camp();
    c.started = false; c.breaksUp = false; c.dawnCount = null;
    c.homeCount = (c.homeCount | 0) + 1;
    tst().musters[NET] = null;
    try { if (Game.titanReleaseCommitted) Game.titanReleaseCommitted(NET); } catch (e) { console.warn('network release', e); }
    const cur = current(), down = (c.cleared || []).length;
    const why = how === 'home' ? '📡 The march goes home.' : `📡 ${n} left: too few for ${cur && cur.piece === 'heart' ? 'the heart, which needs ' + needNow() : (cur ? cur.title : 'the next piece') + ', which needs ' + needNow()}. The march goes home.`;
    const text = `${why} ${down ? `${down} of ${nodes().length} pieces are down and stay down` : 'Nothing is down yet'}; ${cur ? cur.title : 'the next piece'} waits where it stands. Mend, and sound the call again: it will need ${(def() || {}).minAllies || 20} blades.`;
    if (how !== 'dawn') Game.say(text);
    try { if (Game.recordMoment) Game.recordMoment(how === 'home' ? 'The march on the Network was sent home. It can be called again.' : 'The march on the Network went home to mend.'); } catch (e) { console.warn('network moment', e); }
    try { Game.tele('network_home', { node: (cur || {}).id || null, how: how || 'fight', down }); } catch (e) { console.warn('network tele', e); }
    return text;
  }

  // Would falling back now leave fewer blades than the march needs? The dead
  // of this fight are still on the muster until campaignGrieve.
  Game.networkBreaksUp = function (f) {
    const dead = ((f && f.fighters) || []).filter(x => x.kind === 'ally' && !x.alive).length;
    return survivors() - dead < needNow();
  };

  function keepWounds(c, node, snap) {
    try {
      if (!snap.wounds) return '';
      c.wounds = c.wounds || {};
      const w = snap.wounds;
      c.wounds[node.id] = w;
      const left = (w.escorts || []).length;
      return ` It keeps its wounds: ${w.piece} of ${w.pieceMax} left${(node.escorts || []).length ? (left ? `, its escort still stands` : `, its escort is dead`) : ''}.`;
    } catch (e) { console.warn('network wounds', e); return ''; }
  }

  function networkResolve(snap) {
    const c = camp();
    const node = nodeById(snap.node);
    if (!node) return;
    try { if (Game.campaignGrieve) Game.campaignGrieve(snap, NET); } catch (e) { console.warn('network grieve', e); }
    const n = survivors();
    if (snap.result === 'won' || ((snap.result === 'routed' || snap.result === 'fled') && snap.pieceDead) || snap.fell) {
      if (Game.titanFellSaid) Game.titanFellSaid(snap, node.title);
      removePieces(node.id);
      c.cleared.push(node.id);
      c.idx++;
      if (node.piece === 'heart' || c.idx >= nodes().length) { networkFall(); return; }
      if (n < needNow()) { Game.say(`🏕️ ${node.title} is down (${c.idx}/${nodes().length}).`); networkGoHome('fight', n); return; }
      try { if (Game.campaignCamp) Game.campaignCamp(NET); } catch (e) { console.warn('network camp', e); }
      const nx = current();
      const t = nx ? c.tiles[nx.id] : null;
      Game.say(`🏕️ ${node.title} is down (${c.idx}/${nodes().length}). The coalition camps: you heal half of what you lost, the blades a quarter. ${n} blades march on. Next: ${nx ? nx.title : '?'}${t ? ` (${where(t)})` : ''}.${networkMarchThin()}`);
      try { if (Game.recordMoment) Game.recordMoment(`The Network: ${node.title} fell (${n} blades left).`); } catch (e) { console.warn('network moment', e); }
      return;
    }
    if (n < needNow()) { keepWounds(c, node, snap); networkGoHome('fight', n); return; }
    // THE DEAD STAY DEAD, ON BOTH SIDES (endgame-reach 2026-11-14): the node
    // keeps what the assault cost it. Before, a piece that was not beaten
    // went back to full strength (and its escort was a fresh monster each
    // time), so a node had to be killed whole inside one fight: about 4,200
    // HP against a coalition that lands about 500 before it must fall back
    // (23 real mast fights, none won). Now the march is the war of attrition
    // its own text describes: "every piece you take is gone for good".
    const kept = keepWounds(c, node, snap);
    Game.say(`💀 ${node.title} holds. The coalition falls back in good order — the dead stay dead.${kept} (${n} blades. Re-face it when ready. No new fires answer while it marches.)${networkMarchThin()}`);
  }

  // applyWounds(game, node): a re-faced node starts where the last assault
  // left it: the piece at its remembered HP, dead escorts not replaced, a
  // living escort at its remembered HP. First face: the full node.
  function applyWounds(game, node) {
    const c = camp();
    const w = (c.wounds || {})[node.id] || null;
    if (!w) { (node.escorts || []).forEach(e => { try { game.campaignInjectMonster(e); } catch (e2) { console.warn('network escort', e, e2); } }); return false; }
    // The piece's own HP rides on its world monster (game.js tbEnd keeps a
    // titan piece's wounds; titans.js titanMend mends it at dawn).
    (w.escorts || []).forEach(es => {
      try {
        const ef = game.campaignInjectMonster(es.id);
        if (ef && es.hp != null && es.hp < ef.hp) ef.hp = Math.max(1, es.hp);
      } catch (e2) { console.warn('network escort', es && es.id, e2); }
    });
    return true;
  }

  // ---------- wraps ----------
  // networkFightRefusal(mid): would startCombat refuse this Network piece
  // now? Null when it can start; else {msg, why}. No side effects: the
  // place scene reads it (standoff.js) and the wrap below decides by it.
  // A WILD ONE IS NOT A NODE (w15 2026-12-24): from wave 6 masts and limbs
  // also walk the map (monsters.json wildFromWave, finale-campaign.js
  // monsterWavePool), and the show casts them as headliners. The march's
  // refusals were read by kind, so a wild limb was "static now, nothing to
  // fight" while it followed the bearer, killed at Haven's door and promised
  // a prize for its death. A march node is the piece that carries its node.
  function wildPiece(mid) {
    const kind = ((Game.data || {}).monsters || []).find(m => m.id === mid);
    if (!kind || !((kind.wildFromWave | 0) > 0)) return false;
    const pm = Game.playerMonster ? Game.playerMonster() : null;
    return !(pm && pm.id === mid && pm.networkNode);
  }
  function networkFightRefusal(mid) {
    if (!mid || !pieceIds()[mid] || wildPiece(mid)) return null;
    const c = camp();
    if (!c.summoned || c.lost || c.done) return { msg: '⛔ The piece is static now — nothing to fight.', why: 'Static now: nothing to fight' };
    const cur = current();
    let here = null;
    try { const pm = Game.playerMonster ? Game.playerMonster() : null; if (pm && pm.networkNode) here = nodeById(pm.networkNode); } catch (e) { console.warn('network here', e); }
    const node = here || cur;
    if (!cur || node.id !== cur.id) {
      const t = cur ? c.tiles[cur.id] : null;
      return { msg: `⛔ ${node.title} will not engage yet. The march goes in order: next is ${cur ? cur.title : '?'}${t ? ` (${where(t)})` : ''}.`, why: 'It will not engage yet: the march goes in order' };
    }
    const d = def() || {};
    if (!c.started) {
      if (!Game.titanMusterReady(NET)) {
        const m = Game.titanMusterState ? Game.titanMusterState(NET) : null;
        const have = m ? (m.allies || []).length + (m.haven || []).length : 0;
        return { msg: `⛔ THE NETWORK notices you the way a broadcast notices one viewer. The march needs ${d.minAllies || 20} blades (you have ${have}). Sound the call.`, why: `Not alone: the march needs ${d.minAllies || 20} blades (you have ${have})` };
      }
    } else {
      const need = needNow();
      const n = survivors();
      if (n < need) return { msg: `⛔ ${cur.title} needs ${need} surviving blades — the march has ${n}.`, why: `It needs ${need} surviving blades (the march has ${n})` };
    }
    return null;
  }
  Game.networkFightRefusal = networkFightRefusal;
  if (Game.startCombat && !Game.startCombat.__networkWrapped) {
    const orig = Game.startCombat;
    const w = function (monsterId) {
      const mid = monsterId || this.pendingMonsterId;
      if (!mid || !pieceIds()[mid] || wildPiece(mid)) return orig.apply(this, arguments);
      const c = camp();
      const no = networkFightRefusal(mid);
      if (no) { this.say(no.msg); return null; }
      const cur = current();
      const r = orig.apply(this, arguments);
      if (r === null || r === undefined) return r;
      c.started = true;
      try {
        this.tbfight.gridSize = 12;
        const wounded = applyWounds(this, cur);
        if (this.titanInjectAllies) this.titanInjectAllies(NET);
        this.state.titans._fight = { campaign: 'network:' + cur.id, titan: null, day: (this.state.scholar || {}).day || 0 };
        this.say(`📡 ${cur.title} — node ${c.idx + 1} of ${nodes().length}. ${cur.piece === 'heart' ? 'The heart hungers like the Finale did: feed it, or end it first.' : 'It brought one of the season\'s own monsters. Their counters still work.'}${wounded ? ' It still carries what the last assault did to it.' : ''}`);
      } catch (e) { console.warn('network setup', e); }
      return r;
    };
    w.__networkWrapped = true;
    Game.startCombat = w;
  }
  if (Game.tbEnd && !Game.tbEnd.__networkWrapped) {
    const orig = Game.tbEnd;
    const w = function (result) {
      let snap = null;
      try {
        const tf = Game.state.titans && Game.state.titans._fight;
        if (tf && typeof tf.campaign === 'string' && tf.campaign.indexOf('network:') === 0 && this.tbfight && this.tbfight.fighters) {
          const nid = tf.campaign.slice(8);
          const pmid = (nodeById(nid) || {}).monster;
          // ROUTED WITH THE PIECE DOWN (diagnosis-endgame 2026-10-15): the
          // node's piece died and only its escort disengaged — the node is
          // beaten (the escort is not the node).
          const piece = this.tbfight.fighters.filter(f => f.kind === 'monster' && (((f.mdef || {}).id || f.monsterId) === pmid));
          snap = {
            node: nid, result,
            pieceDead: piece.length > 0 && piece.every(f => !f.alive || (f.hp || 0) <= 0),
            allies: this.tbfight.fighters.filter(f => f.kind === 'ally')
              .map(f => ({ key: f.key, name: f.name, villageId: f.villageId, vid: f.vid || f.villagerId, alive: !!f.alive })),
            // what the node has left, for the next assault (networkResolve)
            wounds: piece.length ? {
              piece: Math.max(1, Math.round(piece[0].hp || 0)), pieceMax: piece[0].maxHp || 0,
              escorts: this.tbfight.fighters
                .filter(f => f.kind === 'monster' && piece.indexOf(f) < 0 && f.alive && (f.hp || 0) > 0)
                .map(f => ({ id: (f.mdef || {}).id || f.monsterId, hp: Math.round(f.hp) })),
            } : null,
          };
          if (Game.titanFellNote) Game.titanFellNote(result, this.tbfight, [pmid], snap);
        }
      } catch (e) { console.warn('network snap', e); }
      const r = orig.apply(this, arguments);
      if (snap) {
        try { Game.state.titans._fight = null; networkResolve(snap); } catch (e) { console.warn('network resolve', e); }
      }
      return r;
    };
    w.__networkWrapped = true;
    Game.tbEnd = w;
  }
  if (Game.soundTitanCall && !Game.soundTitanCall.__networkWrapped) {
    const orig = Game.soundTitanCall;
    const w = function (titanId) {
      if (titanId === NET && camp().started) {
        this.say('📯 The call goes out — and nobody new answers. The march under way against the Network is the one you started with; send it home to call again.');
        return null;
      }
      return orig.apply(this, arguments);
    };
    w.__networkWrapped = true;
    Game.soundTitanCall = w;
  }
  if (Game.wanderWorldMonsters && !Game.wanderWorldMonsters.__networkWrapped) {
    const orig = Game.wanderWorldMonsters;
    const w = function () {
      const r = orig.apply(this, arguments);
      try { networkRestorePieces(); } catch (e) { console.warn('network restore pieces', e); }
      try {
        for (const m of this.worldMonsters()) {
          if (m.networkNode && m.homeTx != null && (m.tx !== m.homeTx || m.ty !== m.homeTy)) { m.tx = m.homeTx; m.ty = m.homeTy; }
        }
      } catch (e) { console.warn('network hold ground', e); }
      return r;
    };
    w.__networkWrapped = true;
    Game.wanderWorldMonsters = w;
  }
  if (Game.worldMonsterCap && !Game.worldMonsterCap.__networkWrapped) {
    const orig = Game.worldMonsterCap;
    const w = function () {
      let n = 0;
      try { n = this.worldMonsters().filter(m => m.networkNode).length; } catch (e) { console.warn('network cap', e); }
      return orig.apply(this, arguments) + n;
    };
    w.__networkWrapped = true;
    Game.worldMonsterCap = w;
  }

  Game.networkNodes = nodes;
  Game.networkCampaign = camp;
  Game.networkCurrentNode = current;
  Game.networkNodeTile = nodeTile;
  Object.assign(Game, {
    networkSummon,
    networkMarchCheck,
    networkMarchThin,
    networkMarchLost(how, n) { networkGoHome(how, n == null ? survivors() : n); },
    networkGoHome(how, n) { return networkGoHome(how, n == null ? survivors() : n); },
    networkStatus() {
      const c = camp();
      if (!c.summoned) return null;
      if (c.done) return '📡 The Network is off the air. The key is yours.';
      if (c.lost) return '📡 The Network stays on the air. The key is lost.';
      const cur = current();
      const t = cur ? c.tiles[cur.id] : null;
      return `📡 THE NETWORK — node ${c.idx + 1}/${nodes().length}: ${cur ? cur.title : '?'}${t ? ` (${where(t)})` : ''}${c.started ? ` · ${survivors()} blades` : (c.cleared || []).length ? ' · the march went home; call it again' : ''}.`;
    },
  });
  Game._networkTest = { resolve: networkResolve, survivors, fall: networkFall, restorePieces: networkRestorePieces };
})();
