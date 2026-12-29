// @ontology
// system: shelter
// description: The shelter/evacuate verb — engine-honest villager protection during apex threats (sim-siegeroster 2026-10-15: the muster beat fired and read well but moved nothing because no verb existed to move villagers off a threatened tile). shelterVillagers() moves villagers to Haven, inside the hall, behind a barricaded door: the wild router cannot jump them, the raid draft cannot spend them, duties beyond Haven's yard skip them unless a crew chooses to walk out (the partial muster, 2026-12-17). The cost is legible — lost production while sheltered, and unmet raiders linger and gorge (the existing havenGrowth mechanic). Release returns them to agency; inside is home, their own duties move them back out.
// provides:
//   - shelterThreatNearHaven(radius)
//   - shelterVillagers(vids, opts)
//   - shelterEveryoneBut(exceptVids, opts)
//   - releaseShelter(vids)
//   - shelterAllClear()
//   - isSheltered(vid)
//   - shelteredVillagers()
//   - shelterMusterCheck()
//   - shelterMuster()
//   - shelterStandDown()
//   - musterPlan(pairs) -> null | {work:Set, yard, out, held, partner} (who of the sheltered works this part; village.musterWork {day, ids} keeps who it put to work today)
//   - musterYardOpen()
//   - musterHeldNote() -> {id: 'worked'|'watch'|'tended'} who did something to hold the shelter during a muster (late-war deed, read by table.js)
//   - musterKnown() -> {noun, feel, trick, slain, dist, days, help, called, monster} | null
//   - shelterSortie()
//   - shelterCallHelp()
//   - musterCfg(), musterThreatDist(), musterWillGo(vid), musterDriveOff(m), musterSortieParty()
//   - musterWatchReach() -> the ground Haven watches for a wave-4+ beast: the muster's stand-down reach (it musters at 2, stands down past this)
// rules:
//   - engine_honest_movement: sheltering moves real node state (npcSetNode) and the real door sub-state (npcSetInside) — never narration alone (code: shelter.js — shelterVillagers)
//   - protection_is_mechanical: the wild jump, raid draft, and duty loops each exclude sheltered villagers by flag read, not by beat text (code: shelter.js — isSheltered; game.js — villagerMonsterTick; havenGrowth.js — havenRaidTick; game.js — duty loops)
//   - shelter_has_cost: a muster costs the work beyond Haven's yard (only crews who choose to walk out do it) and the yard's work while the monster is within its reach; hall work goes on (code: shelter.js — musterPlan; game.js — resolveAssignments)
//   - muster_is_partial: hall tasks go on inside, yard tasks on Haven's own tile go on in pairs unless the monster is within muster.yardReach, the woodlot (muster.woodlotTasks) is worked the same way while the yard is open and is work beyond the yard once the monster is within its reach, and work beyond the yard goes on only for villagers whose nerve takes them out that day (temperament, an emptying pantry, their wounds, how close the monster is and what is known of it; no roll), as a crew of at least muster.crewMin who leave the shelter for the day (code: shelter.js — musterPlan, musterWillGo; game.js — resolveAssignments; gardenCultivation.js — keeper, garden magic)
//   - sheltered_hold_the_hall: when raiders reach Haven, the able sheltered count as the hall's defenders in the rout test (code: havenGrowth.js — havenRout)
//   - muster_has_answers: the mustered card offers a sortie (real fighters, rations, neighbours at the door, one played fieldFight; killed or driven past muster.outsideAt the muster stands down) and a call for a neighbour's help (the comms aid chain), beside stand-down, and shows what the village knows of the monster (code: shelter.js — shelterSortie, shelterCallHelp, musterKnown; havenLife.js — shelter ask)
//   - latecomers_brought_in: while a muster holds, anyone on the roster at Haven and not yet inside (a newcomer, someone back from away) is brought inside at the daily check; the away are brought in when they return (code: shelter.js — shelterMusterCheck)
//   - scholar_never_auto_sheltered: the verb skips the player's villager id — the scholar is the player's, never mustered by policy (code: shelter.js — shelterVillagers)

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  // Threat gate: a wave-4+ world monster within `radius` tiles (Chebyshev)
  // of Haven. Reuses the siegeroster gate (evidence/2026-10-15/sim-siegeroster.md)
  // — the beat proved the gate reads true; the verb gives it teeth.
  // HYSTERESIS (2026-10-17, journey crisis r20): the muster fires at radius
  // 2 but only stands down past radius 3 — a monster pacing just outside
  // the gate reads as "gone" to a hair-trigger and the village unbars into
  // a raid the same dawn (seed 2100: all-clear at dist 3, Omolara drafted
  // and killed that night). We don't unbar while it's still pacing out there.
  function shelterThreatNearHaven(radius) {
    const v = this.state.village;
    if (!v) return null;
    const r = (radius === undefined || radius === null) ? 2 : radius;
    const hx = v.px ?? 4, hy = v.py ?? 4;
    let worst = null;
    let monsters = [];
    try { monsters = this.worldMonsters() || []; } catch (e) { return null; }
    for (const m of monsters) {
      let wave = 1, mName = m.id;
      try {
        const def = (this.data.monsters || []).find(d => d.id === m.id) || {};
        wave = def.wave || 1;
        mName = def.name || m.id;
      } catch (e) { /* data lookup failed — treat as wave 1, still check distance */ }
      if (wave < 4) continue;
      const dist = Math.max(Math.abs((m.tx ?? hx) - hx), Math.abs((m.ty ?? hy) - hy));
      if (dist > r) continue;
      if (!worst || wave > worst.wave) worst = { monster: m, wave, dist, name: mName };
    }
    return worst;
  }

  function isSheltered(vid) {
    const v = this.state.village;
    return !!(v && v.sheltered && v.sheltered[vid]);
  }

  function shelteredVillagers() {
    const v = this.state.village;
    if (!v || !v.sheltered) return [];
    return Object.keys(v.sheltered).filter(vid => (v.roster || []).includes(vid));
  }

  // THE VERB. Move villagers to safety: evacuate to the Haven node, inside
  // the hall, behind the barricaded door. Real movement (npcSetNode +
  // npcSetInside), plus the shelter flag the threat channels read.
  // Returns the number newly sheltered.
  function shelterVillagers(vids, opts) {
    opts = opts || {};
    const v = this.state.village;
    if (!v || !v.roster) return 0;
    const hx = v.px ?? 4, hy = v.py ?? 4;
    const day = (this.state.scholar || {}).day || 0;
    const reason = opts.reason || 'threat';
    v.sheltered = v.sheltered || {};
    const moved = [];
    for (const vid of (vids || [])) {
      if (!(v.roster || []).includes(vid)) continue;
      if (vid === this.villagerId) continue; // the scholar is the player's — never mustered
      if (v.sheltered[vid]) continue; // already inside
      this.npcSetNode(vid, hx, hy); // evacuate: off the threatened tile, to Haven
      this.npcSetInside(vid, true); // inside the hall
      v.sheltered[vid] = { since: day, reason };
      moved.push(vid);
    }
    if (moved.length && !opts.quiet) {
      const names = moved.map(vid => {
        try { return this.displayName(vid); } catch (e) { return 'someone'; }
      });
      const threat = opts.threatName ? ` — ${opts.threatName} hunts the treeline` : '';
      this.say(`🚪 ${names.join(', ')} ${moved.length === 1 ? 'hurries' : 'hurry'} inside and bar${moved.length === 1 ? 's' : ''} the hall door${threat}. No one walks the treeline tonight.`);
    }
    return moved.length;
  }

  // Everyone inside except the named holdouts (the watch, the tender, the
  // stubborn). The common muster shape: the village shelters, the fighters stay out.
  function shelterEveryoneBut(exceptVids, opts) {
    const v = this.state.village;
    if (!v || !v.roster) return 0;
    const except = {};
    for (const vid of (exceptVids || [])) except[vid] = true;
    const vids = (v.roster || []).filter(vid => vid !== this.villagerId && !except[vid]);
    return this.shelterVillagers(vids, opts);
  }

  // Release: the flag lifts, agency resumes. Inside stays true — inside is
  // home; their own duties and initiative move them back out when assigned.
  // Returns the number released.
  function releaseShelter(vids) {
    const v = this.state.village;
    if (!v || !v.sheltered) return 0;
    const list = vids || Object.keys(v.sheltered);
    let n = 0;
    for (const vid of list) {
      if (v.sheltered[vid]) { delete v.sheltered[vid]; n++; }
    }
    return n;
  }

  // All-clear: release everyone, narrate the stand-down once.
  function shelterAllClear(opts) {
    opts = opts || {};
    const n = this.releaseShelter();
    if (n > 0 && !opts.quiet) {
      this.say(`📯 ALL CLEAR — the treeline is quiet. The hall door unbars; the village breathes out and goes back to work.`);
    }
    return n;
  }

  // GAME-SIDE MUSTER (2026-10-17, journey crisis r20): the episode manager.
  // The village musters ITSELF — no bot policy needed. Called daily from
  // progDaily (wrapped below, ahead of the havenGrowth raid tick so the
  // muster precedes the draft). The muster beat is the scouts' report —
  // threat named via monsterNoun (knowledge-gated), never the true name.
  // Design calls (mine — Steve overrules):
  // - AUTO-muster, not a player button: wave-4+ vs villagers is a 1-2-round
  //   death (siegeroster diagnosis) — people don't wait for orders to get
  //   inside. The player's interesting calls remain: sortie vs endure
  //   (lingerer answers) and early stand-down (their risk).
  // - A threat the player stood down for is NOT re-mustered (stamped on the
  //   monster instance — a new threat re-musters). shelterMuster() clears
  //   the stamps: the player re-mustering on purpose.
  // The ground Haven watches for a wave-4+ beast: the muster's stand-down
  // reach (the hysteresis above). havenWork.js lays in the siege's wood when
  // a beast is seen on it before the muster (w12 2026-12-27).
  function musterWatchReach() { return 3; }

  function shelterMusterCheck() {
    const v = this.state.village;
    if (!v || !v.roster) return { mustered: false };
    const mustered = !!v.shelterMustered;
    // HYSTERESIS: muster at radius 2, stand down only past radius 3.
    let threat = null;
    try { threat = this.shelterThreatNearHaven ? this.shelterThreatNearHaven(mustered ? this.musterWatchReach() : 2) : null; } catch (e) { threat = null; }
    // KNOWN (fights lane, lead 2026-12-28): what the scouts see within
    // reach of Haven is sign for the win plan's errand, where it stands
    // today, even when the village has stood down for it.
    if (threat && threat.monster && typeof this.winPlanVillageKnows === 'function') this.winPlanVillageKnows(threat.monster, 'near-haven');
    if (threat && threat.monster && threat.monster.shelterStoodDown) threat = null;
    const day = (this.state.scholar || {}).day || 0;
    if (threat && !mustered) {
      let noun = threat.name || 'something';
      try { noun = (typeof this.monsterNoun === 'function' ? this.monsterNoun(threat.monster.id) : noun) || noun; } catch (e) {}
      this.say(`📯 MUSTER — scouts report ${noun} hunting near Haven, and it is beyond us. Everyone inside. No one walks the treeline alone — the garden crews double up, the hunters stand down. We outlast it.`);
      let n = 0;
      try { n = this.shelterEveryoneBut([], { reason: 'muster', threatName: noun, quiet: true }); } catch (e) { n = 0; }
      v.shelterMustered = { since: day, threat: noun, wave: threat.wave | 0 };
      // The village remembers the muster — the lately system carries it
      // (convoTopics.js 'muster' kind). Every sheltered villager lived it.
      try {
        for (const vid of this.shelteredVillagers()) {
          if (this.remember) this.remember(vid, 'mustered', 'mustered inside — ' + noun + ' hunts the treeline', { threat: noun });
        }
      } catch (e) {}
      return { mustered: true, n };
    } else if (!threat && mustered) {
      // LATE-WAR DEED (Steve 2026-12-19, "Yes, deeds count"): the ones who
      // held the shelter through a wave-4/5 muster until the treeline went
      // quiet. A stand-down (shelterStandDown) is not this; it earns nothing.
      // Those who DID something to hold it (stood watch, worked the partial
      // muster, tended the hurt), not everyone who sat inside (Lead's ruling).
      const heldIn = (() => { try { const r = v.roster || []; return Object.keys(this.musterHeldNote() || {}).filter(id => r.includes(id)); } catch (e) { console.warn('[shelter] held in', e && e.message); return []; } })();
      try { this.shelterAllClear(); } catch (e) {}
      const mw = (v.shelterMustered && v.shelterMustered.wave) | 0;
      if (mw >= 4 && typeof this.lateWarNote === 'function') {
        for (const vid of heldIn) {
          try { this.lateWarNote(vid, 'sheltered', mw, { threat: v.shelterMustered.threat }); } catch (e) { console.warn('[shelter] late-war deed', e && e.message); }
        }
      }
      delete v.shelterMustered;
      delete v.musterWill; delete v.musterOut; delete v.musterWork; delete v.musterSaidDay; delete v.musterSortieDay;
      return { mustered: false };
    } else if (threat && mustered) {
      try { this.musterHeldNote(); } catch (e) { console.warn('[shelter] held note', e && e.message); }
      // LATECOMERS (w12 agent decision, 2026-12-17): the muster took in
      // whoever was on the roster the day it barred the door. Someone who
      // joins Haven or comes home while it holds was left outside with the
      // monster, and the raid draft took them (play-loop runs: about 30 of
      // 60 villager deaths once the muster was held, almost all newcomers
      // of a few days; evidence/2026-12-17/evening-deeds). The door opens
      // for them: anyone at Haven and not yet inside is brought in. Someone
      // still away is brought in when they come back.
      const away = Object.keys(v.away || {});
      // The crews that walked out today (musterPlan) come back in quietly;
      // only newcomers are news.
      const crew = Object.keys(v.musterOut || {}).filter(id => !(v.sheltered || {})[id] && !(v.away || {})[id]);
      let n = 0;
      try { n = this.shelterEveryoneBut(away, { reason: 'muster', quiet: true }); } catch (e) { console.warn('[shelter] latecomers', e && e.message); }
      const back = crew.filter(id => (v.sheltered || {})[id]).length;
      v.musterOut = {};
      n -= back;
      if (n > 0) {
        try { this.say(`🚪 ${n === 1 ? 'One more comes' : n + ' more come'} inside before the bar drops again — ${v.shelterMustered.threat || 'something'} still hunts the treeline.`); } catch (e) { console.warn('[shelter] latecomers say', e && e.message); }
      }
      return { mustered: true, n };
    }
    return { mustered };
  }

  // musterHeldNote(): who did something to hold the shelter while it is
  // mustered, from records the game already keeps: worked the partial muster
  // (village.musterWork, not those put down to rest), stood the watch
  // (onWatchIds), tended the hurt or sick inside (the camp healer, when
  // someone sheltered is hurt or sick). Accumulated on the muster and, when
  // one is at the door, on the aid crisis (crisis.heldBy). Read by the late
  // war (Steve 2026-12-19, "Yes, deeds count"). Returns the muster's map.
  function musterHeldNote() {
    const v = this.state.village;
    if (!v || !v.shelterMustered) return {};
    const day = (this.state.scholar || {}).day || 0;
    const add = {};
    const mw = v.musterWork;
    if (mw && (mw.day === day || mw.day === day - 1)) {
      for (const id of (mw.ids || [])) {
        const a = v.assignments && v.assignments[id];
        if (a && a.task === 'rest') continue;
        add[id] = add[id] || 'worked';
      }
    }
    try { for (const id of (this.onWatchIds ? this.onWatchIds() : [])) add[id] = add[id] || 'watch'; } catch (e) { console.warn('[shelter] held watch', e && e.message); }
    try {
      const inside = this.shelteredVillagers();
      const hurt = inside.some(id => ((v.health || {})[id] !== undefined && v.health[id] < 70) || (v.sick && v.sick[id]));
      const carer = hurt && this.campHealerId ? this.campHealerId('haven') : null;
      if (carer) add[carer] = add[carer] || 'tended';
    } catch (e) { console.warn('[shelter] held tend', e && e.message); }
    const m = v.shelterMustered.heldBy || (v.shelterMustered.heldBy = {});
    const crisis = this.aidCrisis ? this.aidCrisis() : null;
    const c = crisis && !crisis.resolved ? (crisis.heldBy || (crisis.heldBy = {})) : null;
    for (const id of Object.keys(add)) { if (!m[id]) m[id] = add[id]; if (c && !c[id]) c[id] = add[id]; }
    return m;
  }

  // Manual re-muster (Haven panel): clears stand-down stamps, then runs the
  // episode check. No threat, no muster — honest.
  function shelterMuster() {
    const v = this.state.village;
    if (!v) return 0;
    try {
      for (const m of (this.worldMonsters() || [])) {
        if (m && m.shelterStoodDown) delete m.shelterStoodDown;
      }
    } catch (e) {}
    const r = this.shelterMusterCheck ? this.shelterMusterCheck() : null;
    return (r && r.n) || 0;
  }

  // Manual stand-down (Haven panel): the player's call, their risk. Releases
  // everyone and stamps THIS threat stood-down so dawn doesn't re-muster
  // behind their back. A new threat still musters.
  function shelterStandDown() {
    const v = this.state.village;
    if (!v || !v.shelterMustered) return 0;
    let threat = null;
    try { threat = this.shelterThreatNearHaven ? this.shelterThreatNearHaven() : null; } catch (e) {}
    if (threat && threat.monster) threat.monster.shelterStoodDown = true;
    let n = 0;
    try { n = this.shelterAllClear({ quiet: true }); } catch (e) { n = 0; }
    delete v.shelterMustered;
    v.shelterStoodDay = (this.state.scholar || {}).day || 0;
    delete v.musterWill; delete v.musterOut; delete v.musterWork; delete v.musterSaidDay; delete v.musterSortieDay;
    if (n > 0) {
      let noun = 'the threat';
      try {
        noun = threat ? ((typeof this.monsterNoun === 'function' ? this.monsterNoun(threat.monster.id) : null) || threat.name || noun) : noun;
      } catch (e) {}
      this.say(`You give the word — the hall door unbars and the village files back out, eyes on the treeline. ${noun} still hunts out there; the muster waits on your word now.`);
    }
    return n;
  }

  // ---------- THE PARTIAL MUSTER (coordinator 2026-12-17) ----------
  // The muster's own line promises "the garden crews double up … We outlast
  // it". A muster that stopped every duty while everyone still ate starved
  // big Havens (review, D:/owtmp/review/haven: 7 of 11 lost to hunger).
  // Now hall work goes on inside, yard work on Haven's own tile goes on in
  // pairs, and only work within the monster's reach stops. Work beyond the
  // yard is each villager's own call, by temperament, and only as a crew.
  // Numbers: migration.json muster.
  function musterCfg() {
    const d = ((this.data && this.data.migration) || {}).muster;
    if (!d) console.warn('[shelter] migration.json muster block missing — the muster stays full');
    return d || { hallTasks: [], yardTasks: [], yardReach: 9, crewMin: 99, goOut: {}, goOutDefault: 0, sortieSize: 3, sortieRations: 2000, outsideAt: 4 };
  }

  // The nearest wave-4+ monster's distance from Haven (Chebyshev), or null.
  function musterThreatDist() {
    const v = this.state.village;
    if (!v) return null;
    const hx = v.px ?? 4, hy = v.py ?? 4;
    let best = null;
    let ms = [];
    try { ms = this.worldMonsters() || []; } catch (e) { console.warn('[shelter] monsters', e && e.message); return null; }
    for (const m of ms) {
      if (!m || (m.hp != null && m.hp <= 0)) continue;
      const def = (this.data.monsters || []).find(d => d.id === m.id) || {};
      if ((def.wave || 1) < 4) continue;
      const dist = Math.max(Math.abs((m.tx ?? hx) - hx), Math.abs((m.ty ?? hy) - hy));
      if (best === null || dist < best) best = dist;
    }
    return best;
  }

  // Yard work (Haven's own tile, outside the hall door) goes on unless the
  // monster is within the yard's reach. No muster: always open.
  function musterYardOpen() {
    const v = this.state.village;
    if (!v || !v.shelterMustered) return true;
    const d = this.musterThreatDist();
    return d === null || d > (this.musterCfg().yardReach ?? 1);
  }

  // Does this sheltered villager walk out today? No roll (Steve 2026-12-17:
  // very few things should be dice-driven): their nerve is their
  // temperament (muster.goOut); an emptying pantry pushes them out; a wound
  // or the monster close by holds them in; knowing what works on it steadies
  // them. They go when that reaches muster.goOutAt. Decided once a day.
  function musterWillGo(vid) {
    const v = this.state.village;
    if (!v) return false;
    const day = (this.state.scholar || {}).day || 0;
    v.musterWill = v.musterWill || {};
    const w = v.musterWill[vid];
    if (w && w.day === day) return !!w.go;
    const c = this.musterCfg();
    let t = 'steady';
    try { t = (this.npcTemper && this.npcTemper(vid)) || 'steady'; } catch (e) { console.warn('[shelter] temper', e && e.message); }
    let nerve = typeof (c.goOut || {})[t] === 'number' ? c.goOut[t] : (c.goOutDefault || 0);
    const why = c.goOutWhy || {};
    let pd = null;
    try { pd = this.pantryDaysEstimate ? this.pantryDaysEstimate() : null; } catch (e) { console.warn('[shelter] pantry days', e && e.message); }
    if (pd != null && pd <= (why.starvingDays ?? 1)) nerve += why.starving || 0;
    else if (pd != null && pd <= (why.hungryDays ?? 3)) nerve += why.hungry || 0;
    const hp = (v.health || {})[vid];
    if (hp !== undefined && hp < (why.hurtBelow ?? 70)) nerve -= why.hurt || 0;
    const dist = this.musterThreatDist();
    if (dist !== null && dist <= (why.closeAt ?? 2)) nerve -= why.close || 0;
    let known = null;
    try { known = this.musterKnown(); } catch (e) { console.warn('[shelter] will known', e && e.message); }
    if (known && known.trick) nerve += why.known || 0;
    const go = nerve >= (c.goOutAt ?? 0.5);
    v.musterWill[vid] = { day, go };
    return go;
  }

  // musterPlan(pairs): who of the sheltered works this part. pairs is
  // [[vid, task], …] for everyone due to work (task leads and assignments).
  // Returns null with no muster, else { work:Set, yard:[], out:[], held:[], partner }.
  // The out crew leaves the shelter for the day: the wild and the raid draft
  // can find them like anyone outside; the daily check brings them back in.
  function musterPlan(pairs) {
    const v = this.state.village;
    if (!v || !v.shelterMustered) return null;
    const c = this.musterCfg();
    const day = (this.state.scholar || {}).day || 0;
    const health = v.health || {};
    const fit = id => health[id] === undefined || health[id] >= 40;
    const hall = c.hallTasks || [], yardT = c.yardTasks || [], lotT = c.woodlotTasks || [];
    const crewMin = c.crewMin || 2;
    const work = new Set(), yard = [], outWant = [], held = [];
    const yardOpen = this.musterYardOpen();
    for (const [vid, task] of (pairs || [])) {
      if (!this.isSheltered(vid)) continue;
      if (hall.includes(task)) work.add(vid);
      else if (yardT.includes(task)) (yardOpen ? yard : held).push(vid);
      // The woodlot is worked like the yard while the monster is beyond its
      // reach; within it, cutting is work beyond the yard (a crew by nerve).
      else if (yardOpen && lotT.includes(task)) yard.push(vid);
      else if (fit(vid) && this.musterWillGo(vid)) outWant.push(vid);
      else held.push(vid);
    }
    // The yard in pairs: a lone yard worker takes a partner from the hall.
    let partner = null;
    if (yard.length && yard.length < crewMin) {
      const busy = new Set((pairs || []).map(p => p[0]));
      partner = this.shelteredVillagers().find(id => !busy.has(id) && fit(id)) || null;
    }
    if (yard.length >= crewMin || (yard.length && partner)) for (const id of yard) work.add(id);
    else held.push(...yard);
    // Beyond the yard: only a crew walks out.
    const out = outWant.length >= crewMin ? outWant : [];
    if (!out.length) held.push(...outWant);
    v.musterOut = v.musterOut || {};
    for (const id of out) { delete v.sheltered[id]; v.musterOut[id] = day; work.add(id); }
    const yardWorking = yard.filter(id => work.has(id));
    // Who the muster put to work today (all parts), for Haven's upkeep
    // (havenWork.js) to ask them last, as it does anyone on a duty.
    if (!v.musterWork || v.musterWork.day !== day) v.musterWork = { day, ids: [] };
    for (const id of work) if (!v.musterWork.ids.includes(id)) v.musterWork.ids.push(id);
    if (partner && yardWorking.length && !v.musterWork.ids.includes(partner)) v.musterWork.ids.push(partner);
    if ((yardWorking.length || out.length) && v.musterSaidDay !== day) {
      v.musterSaidDay = day;
      const nm = id => { try { return this.firstRef ? this.firstRef(id) : this.displayName(id); } catch (e) { return 'someone'; } };
      const list = ids => ids.length <= 2 ? ids.map(nm).join(' and ') : ids.slice(0, 2).map(nm).join(', ') + ` and ${ids.length - 2} more`;
      const bits = [];
      if (yardWorking.length) bits.push(`${list(partner && yardWorking.length === 1 ? yardWorking.concat([partner]) : yardWorking)} work the yard in pairs`);
      if (out.length) bits.push(`${list(out)} walk out together, eyes on the treeline`);
      try { this.say(`🚪 The muster holds, and the work goes on: ${bits.join('; ')}. The rest keep the hall.`); } catch (e) { console.warn('[shelter] plan say', e && e.message); }
    }
    return { work, yard: yardWorking, out, held, partner };
  }

  // What the village knows about the thing at the treeline: the noun it
  // goes by, the body's feeling, the trick if it has been found, how long
  // the door has been barred. Never a number it hasn't earned.
  function musterKnown() {
    const v = this.state.village || {};
    let thr = null;
    try { thr = this.shelterThreatNearHaven(3); } catch (e) { console.warn('[shelter] known threat', e && e.message); }
    if (!thr || !thr.monster) return null;
    const mdef = (this.data.monsters || []).find(d => d.id === thr.monster.id) || {};
    let noun = thr.name || 'something';
    try { noun = (this.monsterNoun ? this.monsterNoun(mdef.id) : noun) || noun; } catch (e) { console.warn('[shelter] known noun', e && e.message); }
    let feel = null;
    try { feel = this.monsterThreatSense ? this.monsterThreatSense(mdef) : null; } catch (e) { console.warn('[shelter] known feel', e && e.message); }
    let trick = null;
    try {
      const ctr = mdef.counter;
      const e = ((this.state.codex || {}).monsters || {})[mdef.id];
      if (ctr && ((this.state.monsterCounters || {})[mdef.id] || (e && e.stage === 'slain'))) trick = ctr.trick || 'its weakness';
    } catch (e) { console.warn('[shelter] known trick', e && e.message); }
    let slain = 0;
    try { slain = (((this.state.codex || {}).monsters || {})[mdef.id] || {}).stage === 'slain' ? 1 : 0; } catch (e) { console.warn('[shelter] known slain', e && e.message); }
    const day = (this.state.scholar || {}).day || 0;
    const since = v.shelterMustered ? v.shelterMustered.since : null;
    const crisis = this.aidCrisis ? this.aidCrisis() : null;
    return { noun, feel, trick, slain: !!slain, dist: thr.dist, days: since == null ? null : Math.max(0, day - since),
      help: crisis ? (crisis.helpAtDoor || []).length : 0, called: !!crisis, monster: thr.monster };
  }

  // Drive a beaten monster off: it retreats to open ground at least
  // muster.outsideAt tiles from Haven, the nearest such tile to where it stood.
  function musterDriveOff(m) {
    const v = this.state.village || {};
    const hx = v.px ?? 4, hy = v.py ?? 4;
    const far = this.musterCfg().outsideAt || 4;
    let best = null, bd = 1e9;
    for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) {
      if (Math.max(Math.abs(x - hx), Math.abs(y - hy)) < far) continue;
      try { if (this.isSafeTile && this.isSafeTile(x, y)) continue; } catch (e) { console.warn('[shelter] safe tile', e && e.message); }
      try { if (this.monsterAt && this.monsterAt(x, y)) continue; } catch (e) { console.warn('[shelter] monster at', e && e.message); }
      if (this.map && x === this.map.px && y === this.map.py) continue;
      const d = Math.max(Math.abs(x - m.tx), Math.abs(y - m.ty));
      if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) return false;
    const ox = m.tx, oy = m.ty;
    m.tx = best[0]; m.ty = best[1];
    m.mx = 4 + Math.sign(best[0] - hx) * 3; m.my = 4 + Math.sign(best[1] - hy) * 3;
    m.lingering = false;
    try { if (this.touchTileScene) { this.touchTileScene(ox, oy); this.touchTileScene(m.tx, m.ty); } } catch (e) { console.warn('[shelter] drive scene', e && e.message); }
    try { if (this.syncMonsterAlias) this.syncMonsterAlias(); } catch (e) { console.warn('[shelter] drive alias', e && e.message); }
    return true;
  }

  // THE SORTIE: the muster's answer besides waiting. Real fighters from the
  // hall (healthy, the willing first), a day's rations each from the real
  // stores, and neighbours at the door fight beside them from the first
  // blow. One played fieldFight against the thing at the treeline; it can
  // kill them. Killed or driven off, the treeline clears and the muster
  // check stands the village down.
  function shelterSortie() {
    const v = this.state.village;
    if (!v || !v.shelterMustered) { this.say('No muster stands — nothing to sortie against.'); return { ok: false, why: 'no-muster' }; }
    const k = this.musterKnown();
    if (!k) { this.say('Nothing hunts the treeline now.'); return { ok: false, why: 'none' }; }
    const c = this.musterCfg();
    const m = k.monster;
    const mdef = (this.data.monsters || []).find(d => d.id === m.id) || {};
    const today = (this.state.scholar || {}).day || 0;
    if (v.musterSortieDay === today) { this.say('The sortie already went out today. The hall holds until tomorrow.'); return { ok: false, why: 'today' }; }
    const party = this.musterSortieParty();
    if (party.length < 2) {
      this.say(`Not enough fit hands for a sortie — it takes at least two who can stand. (Hold, or call for help.)`);
      return { ok: false, why: 'no-fighters' };
    }
    const refName = id => { try { return this.firstRef ? this.firstRef(id) : this.displayName(id); } catch (e) { return 'Someone'; } };
    v.musterSortieDay = today; // one sortie a day
    const cost = (c.sortieRations || 2000) * party.length;
    let paid = 0;
    try { paid = this._removePantryKcal ? (this._removePantryKcal(cost) || 0) : 0; } catch (e) { console.warn('[shelter] sortie rations', e && e.message); }
    // They walk out: off the shelter, at the monster's tile.
    for (const id of party) {
      delete v.sheltered[id];
      try { this.npcSetInside(id, false); } catch (e) { console.warn('[shelter] sortie inside', e && e.message); }
    }
    const crisis = this.aidCrisis ? this.aidCrisis() : null;
    const helpers = crisis ? (crisis.helpAtDoor || []) : [];
    const leader = party[0];
    const allyVids = party.slice(1);
    const foreignAllies = {};
    for (let i = 0; i < helpers.length && allyVids.length < 3; i++) {
      const pid = 'aid:' + helpers[i].villageId + ':' + i;
      allyVids.push(pid);
      foreignAllies[pid] = { villageId: helpers[i].villageId, face: helpers[i].leader, name: helpers[i].leader };
    }
    const helpNote = helpers.length ? ` ${helpers.map(h => h.leader).join(' and ')} walk${helpers.length === 1 ? 's' : ''} out with them.` : '';
    this.say(`⚔️ SORTIE — ${party.map(refName).join(', ')} take up arms and a day's rations (${Math.round(paid).toLocaleString()} kcal from the stores) and go out after ${this.articlePhrase ? this.articlePhrase(k.noun) : k.noun}.${helpNote}${k.trick ? ` They know what works on it: ${String(k.trick).replace(/\.$/, '')}.` : ''}`);
    let rec = null;
    try { rec = this.fieldFight(leader, mdef, m, { allies: allyVids.length, allyVids, foreignAllies, allyFromStart: allyVids.length > 0, cornered: true }); }
    catch (e) { console.warn('[shelter] sortie fight', e && e.message); }
    const out = { ok: true, party, paid, helpers: helpers.length, outcome: rec && rec.outcome || 'none' };
    if (!rec || !rec.outcome) { this.say('The sortie finds nothing to fight and comes back in.'); return out; }
    let summary = `${refName(leader)} fought ${k.noun}`;
    try { summary = this.fieldFightSummary ? this.fieldFightSummary(rec, refName(leader), k.noun) : summary; } catch (e) { console.warn('[shelter] sortie summary', e && e.message); }
    try { this.hurtVillager(leader, rec.vTaken, 'monster', rec); } catch (e) { console.warn('[shelter] sortie hurt', e && e.message); }
    if (rec.outcome === 'vKill') {
      try { this.recordWaveKill(m.id, leader, 'sortie', this.trickSummary ? this.trickSummary(rec) : null); } catch (e) { console.warn('[shelter] sortie ledger', e && e.message); }
      try {
        const corpse = this.registerDeath({ kind: 'monster', monsterId: m.id, monsterName: mdef.name,
          name: this.monsterDisplayName ? this.monsterDisplayName(m.id) : (mdef.name || 'the beast'),
          descriptor: this.monsterDisplayName ? this.monsterDisplayName(m.id) : null,
          node: { x: m.tx, y: m.ty }, mx: m.mx, my: m.my, cause: 'sortie combat', killerId: leader, witnesses: party.slice() });
        const meat = this.monsterCarcassEntries ? this.monsterCarcassEntries(mdef) : [];
        if (corpse && meat.length) for (const me of meat) corpse.items.push(me);
      } catch (e) { console.warn('[shelter] sortie corpse', e && e.message); }
      try { this.removeWorldMonster(m); } catch (e) { console.warn('[shelter] sortie remove', e && e.message); }
      this.say(`⚔️ ${summary} The carcass is out there — haul it home before it rots.`);
      try { this.bumpTrust(leader, 5); } catch (e) { console.warn('[shelter] sortie trust', e && e.message); }
    } else if (rec.outcome === 'mFlee') {
      const moved = this.musterDriveOff(m);
      this.say(`⚔️ ${summary} It breaks and runs${moved ? ' — off past the treeline' : ''}. It's still out there, somewhere.`);
      try { this.bumpTrust(leader, 3); } catch (e) { console.warn('[shelter] sortie trust', e && e.message); }
    } else if (rec.outcome === 'vFlee') {
      this.say(`⚔️ ${summary} — the party falls back to the hall door. It still hunts the treeline.`);
    } else if (rec.outcome === 'vDie') {
      this.say(`⚔️ ${refName(leader)} went out after ${k.noun}... and didn't come back. The party carries the body home.`);
      try { this.deathGriefBeat(leader); } catch (e) { console.warn('[shelter] sortie grief', e && e.message); }
    }
    // Back in for whoever still stands; the check stands down if it's clear.
    let r = null;
    try { r = this.shelterMusterCheck(); } catch (e) { console.warn('[shelter] sortie check', e && e.message); }
    if (r && !r.mustered) {
      try { const cr = this.aidCrisis ? this.aidCrisis() : null; if (cr && !cr.resolved && !cr.raiders) this.resolveAidCrisis('fought'); } catch (e) { console.warn('[shelter] sortie resolve', e && e.message); }
    }
    out.cleared = !!(r && !r.mustered);
    return out;
  }

  // Who would go: fit people at Haven (sheltered or not), not away or in a
  // conversation, the most willing by temperament first.
  function musterSortieParty() {
    const v = this.state.village || {};
    const c = this.musterCfg();
    const health = v.health || {};
    let bench = [];
    try { bench = this._musterAway ? this._musterAway(99, 'defense') : []; } catch (e) { console.warn('[shelter] sortie bench', e && e.message); }
    const will = id => { let t = 'steady'; try { t = this.npcTemper(id) || 'steady'; } catch (e) { console.warn('[shelter] temper', e && e.message); } return typeof (c.goOut || {})[t] === 'number' ? c.goOut[t] : (c.goOutDefault || 0); };
    return bench.filter(id => health[id] === undefined || health[id] > 60)
      .map((id, i) => [id, will(id), i]).sort((a, b) => (b[1] - a[1]) || (a[2] - b[2])).map(x => x[0])
      .slice(0, c.sortieSize || 3);
  }

  // Ask a neighbour for help: the aid chain (comms.js) with a runner.
  function shelterCallHelp() {
    const k = this.musterKnown();
    if (!k) { this.say('Nothing hunts the treeline now.'); return null; }
    let wave = 4;
    try { wave = ((this.data.monsters || []).find(d => d.id === k.monster.id) || {}).wave || 4; } catch (e) { console.warn('[shelter] help wave', e && e.message); }
    if (!(this.aidCrisis && this.aidCrisis())) {
      try { this.raiseAidCrisis(k.noun, wave); } catch (e) { console.warn('[shelter] help crisis', e && e.message); return null; }
    }
    return this.callForHelp('runner');
  }

  const methods = {
    shelterThreatNearHaven,
    shelterVillagers,
    shelterEveryoneBut,
    releaseShelter,
    shelterAllClear,
    isSheltered,
    shelteredVillagers,
    shelterMusterCheck,
    musterHeldNote,
    shelterMuster,
    shelterStandDown,
    musterCfg,
    musterWatchReach,
    musterThreatDist,
    musterYardOpen,
    musterWillGo,
    musterPlan,
    musterKnown,
    musterDriveOff,
    shelterSortie,
    musterSortieParty,
    shelterCallHelp,
  };
  Object.assign(Game, methods);

  // DAILY MUSTER (2026-10-17): the village musters itself. This wrap chains
  // after havenGrowth's progDaily wrap (shelter.js loads later), so the
  // muster check runs BEFORE the raid tick — the muster precedes the draft.
  try {
    const _progDaily = Game.progDaily;
    Game.progDaily = function () {
      try { this.shelterMusterCheck(); } catch (e) {}
      const r = _progDaily ? _progDaily.apply(this, arguments) : undefined;
      return r;
    };
  } catch (e) {}
})();
