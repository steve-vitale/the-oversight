// @ontology
// system: standing
// description: The village's Standing with the System — one breakdown, three sources (war, diplomacy, plenty), and the combat-readiness bars the Table's audit reads. Standing gated waves 4-5 from 2026-10-13 (Steve's flexible route) until the exam calendar (Steve 2026-12-18, "Calendar, early call": the waves come by date, src/js/waveLedger.js); the gate, its readiness deferral, plenty cap, peak ratchet, hold and release beats and villager voices were retired with it.
// provides:
//   - standingCfg()
//   - villageStanding()
//   - standingLine()
//   - _linkRegionalPlus()
//   - waveUnlockReady()
//   - waveCombatReadiness()
//   - _readinessBarLine()
// rules:
//   - standing_village_level: true (code: standing.js — computed from village state: the ledger, the link roll, the feast log. Never the scholar alone; a new adventurer inherits the village's standing, like the ledger.)
//   - standing_no_new_tracking: true (code: standing.js — reads waveLedgerPoints(), _linkSeasoned(), _linkRegionalPlus() (which itself reads only polityOf/_covenantPolity/_tradePolity), state.feastLog (written by hostFeast). No parallel counters.)
//   - standing_sim_tuning: true (code: standing.js — point values and readiness demands are sim starting points, not canon; tune on measured evidence.)
//   - standing_villager_kills_count: true (code: standing.js — the war source reads waveLedgerPoints, which scores player AND villager kills (recordWaveKill). A mayor whose villagers do the killing earns war standing.)
//   - standing_regional_plus: true (code: standing.js — the diplomacy source counts only SEASONED REGIONAL+ links: a link participates in a regional-scale polity (LEAD realm via polityOf('haven'), BELONG realm via polityOf(primary), seasoned covenant/trade league). A lone seasoned bond with a splinter village is courtship, not regional power — it scores 0. 2026-10-14 design call, Steve can overrule.)
//   - standing_gates_no_wave: true (code: game.js unlockedWave — the exam calendar (Steve 2026-12-18) sets the waves; nothing in this file holds or releases one.)
//   - readiness_is_audit: true (code: table.js tableDeedRecords — waveUnlockReady/waveCombatReadiness/_readinessBarLine are read by the Table's audit and its run facts: armor worn, weapons to hand, counters known, living veterans.)
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const methods = {
    // standingCfg: the levers. Sim starting points (2026-10-13 spec), not
    // canon — tune on measured evidence (wave-4 organic unlocks on
    // ~30-50% of day-80+ runs; earliest T4 >= ~day 60).
    standingCfg() {
      return {
        warPerKill: 25,       // +25 per wave-3+ ledger kill point (per-type cap 2 lives in the ledger)
        diplomacyPerLink: 34, // +34 per seasoned link (30+ days, trust 40+)
        plentyPerFeast: 20,   // +20 per major feast (quality>=1: fine or legendary)
        feastQualityMin: 1,
        feastLogCap: 60,
        // COMBAT READINESS (design call #4, 2026-10-16 — sim starting
        // points, not canon; Steve can overrule). The demand each new
        // draft makes of the village's real fighting strength:
        // armored = living roster fighters with armor WORN at P>=armorP
        //   (S.equipment.armorOf; scholar via armorBonus)
        // armed   = living roster fighters with a weapon TO HAND
        //   (equipped melee/ranged, or a weapon item carried)
        // tricks  = counters known (the monsterCounterKnown convention)
        // veterans= living roster members with a recorded kill of a
        //   wave-(w-1)+ monster in state.waveKillLog (survivors of combat —
        //   fleeing records nothing here)
        // RECALIBRATED 2026-10-18 (Steve: "fix readiness bar" — design calls
        // mine, his to overrule). The 2026-10-16 starting points collapsed
        // wave-4 unlocks 14/16 -> 0/16 on the named seeds: veterans bound
        // 98.5-100% of deferral days (median village maxes at 1 living
        // wave-3 killer vs demand 2) and armor co-bound ~60% (median 2 @
        // P>=15 vs demand 4; armor is mortality-selected — 34/47 armored
        // died in the draft they unlocked). The combat-readiness SHAPE is
        // kept (Steve's intent stands: fleeing is not readiness, the bread
        // road must not open a war draft) — only the numbers move, to what
        // a competent combat-invested village can actually field.
        readyDemand: {
          4: { armored: 3, armorP: 10, armed: 5, tricks: 3, veterans: 1 },
          5: { armored: 4, armorP: 15, armed: 6, tricks: 3, veterans: 2 },
        },
      };
    },
    // _linkRegionalPlus: a seasoned link counts toward diplomacy only when it
    // is a REGIONAL+ link — i.e. it participates in a regional-scale polity.
    // Steve's 2026-10-13 spec says "+34 per seasoned regional+ link"; a lone
    // bond with a splinter village (no polity behind it) is courtship, not
    // regional power, and doesn't move the System. Design call 2026-10-14
    // (Steve can overrule), determined from the link/scale code:
    //   LEAD   — one of Haven's seasoned subordinate links AND
    //            polityOf('haven') exists (>=3 seasoned subordinates: a
    //            realm — four fires under one head). Keeps the spec's
    //            "3 links = 102: the pure DIPLOMACY path" honest.
    //   BELONG — Haven is subordinate AND polityOf(primary) exists (the
    //            primary's realm holds >=4 villages).
    //   LEAGUE — a seasoned covenant/trade peer link inside its league
    //            polity (_covenantPolity()/_tradePolity() non-null, this
    //            link among its member links).
    // Reads only existing APIs — no new tracking. Fail-closed: missing
    // APIs or any error read as not-regional+ (never unlocks by accident).
    _linkRegionalPlus(l) {
      try {
        if (!l || l.status !== 'active') return false;
        const HOME = 'haven';
        const isSub = (l.primary === HOME && l.subordinate !== HOME);
        const isBelong = (l.subordinate === HOME && l.primary !== HOME);
        const isPeer = (l.kind === 'covenant' || l.kind === 'trade');
        if (isSub && typeof this.polityOf === 'function') {
          return !!this.polityOf(HOME);
        }
        if (isBelong && typeof this.polityOf === 'function') {
          return !!this.polityOf(l.primary);
        }
        if (isPeer) {
          if (typeof this._linkSeasoned !== 'function' || !this._linkSeasoned(l)) return false;
          if (l.kind === 'covenant' && typeof this._covenantPolity === 'function') {
            const cp = this._covenantPolity();
            if (cp && cp.links) for (let i = 0; i < cp.links.length; i++) if (cp.links[i] === l) return true;
          }
          if (l.kind === 'trade' && typeof this._tradePolity === 'function') {
            const tp = this._tradePolity();
            if (tp && tp.links) for (let i = 0; i < tp.links.length; i++) if (tp.links[i] === l) return true;
          }
          return false;
        }
        return false;
      } catch (e) { return false; }
    },
    // villageStanding: the full breakdown, honestly. Reads only existing
    // state — the ledger (waveLedgerPoints), the link roll (_linkSeasoned +
    // the regional+ filter), the feast log (hostFeast writes state.feastLog).
    villageStanding() {
      const cfg = this.standingCfg();
      let warPts = 0;
      try {
        for (const w of [3, 4, 5]) {
          warPts += (typeof this.waveLedgerPoints === 'function') ? (this.waveLedgerPoints(w) | 0) : 0;
        }
      } catch (e) {}
      let links = 0;
      try {
        const ls = (typeof this.hierarchyState === 'function') ? this.hierarchyState() : [];
        for (const l of ls) {
          const seasoned = (typeof this._linkSeasoned === 'function')
            ? this._linkSeasoned(l, !!l.conquered)
            : false;
          // REGIONAL+ FILTER (2026-10-14): seasoned alone is not enough —
          // the link must participate in a regional-scale polity.
          if (seasoned && this._linkRegionalPlus(l)) links++;
        }
      } catch (e) {}
      let feasts = 0;
      try {
        const log = (this.state && this.state.feastLog) || [];
        for (const f of log) if (((f && f.quality) | 0) >= cfg.feastQualityMin) feasts++;
      } catch (e) {}
      const war = warPts * cfg.warPerKill;
      const diplomacy = links * cfg.diplomacyPerLink;
      const plenty = feasts * cfg.plentyPerFeast;
      return { total: war + diplomacy + plenty, war, diplomacy, plenty, warPts, links, feasts };
    },
    // VETSHAPE instrument (sim-vetshape, 2026-10-17, scale-onramp):
    // default OFF. OFF = pristine behavior (living killers only) —
    // byte-identical; the det-gate in scripts/test-vetshape-20261017.js
    // pins that. ON (VETSHAPE=1) = the "bar changes shape" instrument
    // for Steve's #427 readiness-gate call (named next from
    // evidence/2026-10-17/sim-wave4census.md): count DISTINCT KILLER
    // VIDS with wave-(w-1)+ kills in the same waveKillLog the gate
    // already reads, living-OR-DEAD. Demand now 1 for wave 4, 2 for
    // wave 5 (2026-10-18 recalibration). NOT a game change: the
    // default stays living-veterans until Steve rules. Under VETSHAPE
    // the set never loses a member to death, so the hold beat's
    // mourning (which diffs this set) stays silent — consistent with
    // the instrument changing what the bar means.
    livingVeteranIds(w) {
      try {
        const log = (this.state && this.state.waveKillLog) || [];
        const roster = ((this.state && this.state.village && this.state.village.roster) || []);
        const scholarId = this.villagerId;
        const vpCache = {};
        const vpOfId = (vid) => {
          if (vid === scholarId) return null;
          if (!(vid in vpCache)) {
            let vp = null;
            try { vp = (typeof this.vpOf === 'function') ? this.vpOf(vid) : null; } catch (e) { vp = null; }
            vpCache[vid] = vp;
          }
          return vpCache[vid];
        };
        const isLiving = (vid) => {
          if (vid === scholarId) return true;
          if (roster.indexOf(vid) < 0) return false;
          const vp = vpOfId(vid);
          return !!(vp && !vp.dead);
        };
        const killShape = ((typeof process !== 'undefined' && process.env && process.env.VETSHAPE) === '1');
        const seen = new Set();
        for (const e of log) {
          if (!e || !e.by || ((e.w | 0) < (w - 1))) continue;
          if (!killShape && !isLiving(e.by)) continue;
          seen.add(e.by);
        }
        return Array.from(seen);
      } catch (e) { return []; }
    },
    // waveCombatReadiness(w): the real combat-readiness representation
    // (design call #4, 2026-10-16). Standing opens the wave door; this
    // decides whether the village walks through. Four named bars, all read
    // from LIVE village state — never a policy lever, never a fake number.
    // Fail-closed: any read error returns not-ready (never unlocks by
    // accident). Waves 1-3 are never gated.
    waveCombatReadiness(w) {
      const unready = (short) => ({ wave: w, ready: false, armored: 0, armed: 0, tricks: 0, veterans: 0, demand: null, short });
      try {
        if (w === 1 || w === 2 || w === 3) return { wave: w, ready: true, armored: 0, armed: 0, tricks: 0, veterans: 0, demand: null, short: [] };
        const cfg = this.standingCfg();
        const dem = (cfg.readyDemand && cfg.readyDemand[w]) || null;
        if (!dem || (w !== 4 && w !== 5)) return unready(['unknown-wave']);
        const S = (typeof globalThis !== 'undefined' && globalThis.Scattering) || {};
        const eq = S.equipment || null;
        const itemDefs = (this.data && this.data.items) || [];
        const roster = ((this.state && this.state.village && this.state.village.roster) || []);
        const scholarId = this.villagerId;
        const vpCache = {};
        const vpOfId = (vid) => {
          if (vid === scholarId) return null;
          if (!(vid in vpCache)) {
            let vp = null;
            try { vp = (typeof this.vpOf === 'function') ? this.vpOf(vid) : null; } catch (e) { vp = null; }
            vpCache[vid] = vp;
          }
          return vpCache[vid];
        };
        const isLiving = (vid) => {
          if (vid === scholarId) return true; // the scholar is the current adventurer
          // ROSTER CHECK (journey-scale r131, vetfirst-b 190305): a killer
          // must be a villager of THIS village — the same rule ladder.js
          // countLivingVeterans uses. Without it, a veteran who fell in a
          // TB fight (game.js tbVillagerFalls removes them from the roster
          // but never sets vp.dead) keeps counting here while the ladder
          // correctly counts 0, and the two reads drift apart.
          if (roster.indexOf(vid) < 0) return false;
          const vp = vpOfId(vid);
          return !!(vp && !vp.dead);
        };
        const carriesWeapon = (items) => {
          for (const e of (items || [])) {
            const iid = (typeof e === 'string') ? e : (e && (e.itemId || e.id));
            if (!iid) continue;
            const def = itemDefs.find(d => d && d.id === iid);
            if (def && def.weapon) return true;
          }
          return false;
        };
        let armored = 0, armed = 0;
        for (const vid of roster) {
          if (!isLiving(vid)) continue;
          if (vid === scholarId) {
            // Scholar: the player-facing readers (state.scholar.equipped /
            // inventory, not the vp record).
            let ap = 0, wp = false;
            try { ap = (typeof this.armorBonus === 'function') ? (this.armorBonus() | 0) : 0; } catch (e) { ap = 0; }
            try { const ew = (typeof this.equippedWeapon === 'function') ? this.equippedWeapon() : null; wp = !!(ew && !ew.unarmed); } catch (e) { wp = false; }
            if (!wp) { try { wp = carriesWeapon((this.state && this.state.scholar && this.state.scholar.inventory) || []); } catch (e) { wp = false; } }
            if (ap >= (dem.armorP | 0)) armored++;
            if (wp) armed++;
            continue;
          }
          const vp = vpOfId(vid);
          if (!vp) continue;
          let ap = 0;
          try { ap = (eq && typeof eq.armorOf === 'function') ? (eq.armorOf(vp, itemDefs) || 0) : 0; } catch (e) { ap = 0; }
          if (ap >= (dem.armorP | 0)) armored++;
          let wp = false;
          try { wp = !!(eq && ((typeof eq.meleeWeaponOf === 'function' && eq.meleeWeaponOf(vp)) || (typeof eq.rangedWeaponOf === 'function' && eq.rangedWeaponOf(vp)))); } catch (e) { wp = false; }
          if (!wp) { try { wp = carriesWeapon(vp.items); } catch (e) { wp = false; } }
          if (wp) armed++;
        }
        let tricks = 0;
        try {
          const mc = (this.state && this.state.monsterCounters) || {};
          for (const mid of Object.keys(mc)) {
            if (typeof this.monsterCounterKnown === 'function' && this.monsterCounterKnown(mid)) tricks++;
          }
        } catch (e) { tricks = 0; }
        let veterans = 0;
        try { veterans = (this.livingVeteranIds(w) || []).length; } catch (e) { veterans = 0; }
        const short = [];
        if (armored < (dem.armored | 0)) short.push('armor');
        if (armed < (dem.armed | 0)) short.push('weapons');
        if (tricks < (dem.tricks | 0)) short.push('tricks');
        if (veterans < (dem.veterans | 0)) short.push('veterans');
        return { wave: w, ready: short.length === 0, armored, armed, tricks, veterans, demand: dem, short };
      } catch (e) {
        try { console.warn('[waveCombatReadiness] read failed, failing closed:', e && e.message); } catch (e2) {}
        return unready(['read-error']);
      }
    },
    // BLOODED (sim-wave5kill-a, 2026-11-10): the wave-5 kill lever —
    // damage/survivability only, NOT a gate. Once the village has a
    // living veteran (a wave-4+ killer), its fighters hit wave-5
    // monsters harder and stand longer against them: the proven killers
    // teach the village where the Producers bleed. The condition is the
    // readiness gate's own veteran count, read through
    // waveCombatReadiness(5) so the two can never drift apart; no gate,
    // price, deed, or readyDemand changes here. Numbers are sim starting
    // points (standingCfg's own convention), not canon; Steve can
    // overrule. The env overrides exist ONLY as the sizing instrument
    // for the arm's constructed ladder (read per fight); the committed
    // default is the landed number. SIZED 2026-11-10 (sim-wave5kill-a):
    // the constructed ladder picked dmgMult 1.5 / inMult 0.75 — the
    // smallest rung whose projected multi-meeting grind (6 field
    // meetings + 3 TB fights) closes a 1600-HP Cancellation; the
    // control grind (1518) falls just short, which is the baseline's
    // 0-kill story in one number.
    bloodedCfg() {
      let dmgMult = 1.5, inMult = 0.75;
      try {
        if (typeof process !== 'undefined' && process.env) {
          const d = parseFloat(process.env.W5BLOODED_DMG);
          if (Number.isFinite(d) && d > 0) dmgMult = d;
          const i = parseFloat(process.env.W5BLOODED_IN);
          if (Number.isFinite(i) && i > 0) inMult = i;
        }
      } catch (e) { console.warn('[blooded] bloodedCfg env read', e); }
      return { dmgMult: dmgMult, inMult: inMult };
    },
    // bloodedLine(): the once-per-fight narration, phrased from the live
    // cfg so the words never lie about the multipliers (the line used to
    // say "twice as hard / half as hard" at every rung).
    bloodedLine() {
      let cfg = { dmgMult: 1.5, inMult: 0.75 };
      try { if (typeof this.bloodedCfg === 'function') cfg = this.bloodedCfg(); } catch (e) { console.warn('[blooded] bloodedLine cfg read', e); }
      return 'Blooded — the village knows where the Producers bleed. (Strikes hit ' + cfg.dmgMult +
        '× as hard; their blows land at ' + cfg.inMult + '× strength.)';
    },
    villageBlooded() {
      // The gate's own veteran count: living roster with a wave-4+ kill.
      // A thin wrapper on purpose — the lever's condition IS the gate's
      // count, so a village the gate calls veteran-ready is exactly a
      // village whose fighters hit Producers blooded.
      try {
        return ((this.waveCombatReadiness(5) || {}).veterans | 0) > 0;
      } catch (e) { console.warn('[blooded] villageBlooded readiness read', e); return false; }
    },
    // _readinessBarLine(rd): the honest bar readout for hold beats and the
    // standing line — names exactly what the village lacks, in the village's
    // own terms. Knowledge-gated: the wave's TITLE is never named here
    // (that's waveUnlockBeat's job when the draft actually lands); the BAR
    // is the fiction — the village knows it's not ready, the scouts report
    // the horde.
    _readinessBarLine(rd) {
      try {
        const dem = (rd && rd.demand) || {};
        const bits = [];
        if ((rd.short || []).includes('armor')) bits.push(`armor the village (${rd.armored | 0} of ${dem.armored | 0} fighters armored)`);
        if ((rd.short || []).includes('weapons')) bits.push(`put weapons in hands (${rd.armed | 0} of ${dem.armed | 0} armed)`);
        if ((rd.short || []).includes('tricks')) bits.push(`learn their tricks (${rd.tricks | 0} of ${dem.tricks | 0} known)`);
        if ((rd.short || []).includes('veterans')) bits.push(`blood your fighters (${rd.veterans | 0} of ${dem.veterans | 0} veterans)`);
        return bits.length ? bits.join('; ') : 'the village stands ready';
      } catch (e) { return 'the village is not ready'; }
    },
    // waveUnlockReady(w): the readiness bar for wave w (the Table's audit reads it; it gated waves 4-5 until the exam calendar, 2026-12-18).
    // Design call #4 (2026-10-16) rebuilt it on combat CAPABILITY
    // (waveCombatReadiness). The old faced-experience bar (distinct
    // wave-(w-1) types faced, fleeing counted) measured exposure, not
    // readiness — a village could flee its way into a war it can't fight.
    // Waves 1-3 are unchanged (never gated); unknown waves fail closed.
    waveUnlockReady(w) {
      try {
        if (w === 1 || w === 2 || w === 3) {
          return { wave: w, ready: true, armored: 0, armed: 0, tricks: 0, veterans: 0, demand: null, short: [] };
        }
        if (w !== 4 && w !== 5) return { wave: w, ready: false, armored: 0, armed: 0, tricks: 0, veterans: 0, demand: null, short: ['unknown-wave'] };
        const r = this.waveCombatReadiness(w);
        return { wave: w, ready: !!r.ready, armored: r.armored | 0, armed: r.armed | 0, tricks: r.tricks | 0, veterans: r.veterans | 0, demand: r.demand || null, short: r.short || [] };
      } catch (e) {
        try { console.warn('[waveUnlockReady] failed, failing closed:', e && e.message); } catch (e2) {}
        return { wave: w, ready: false, armored: 0, armed: 0, tricks: 0, veterans: 0, demand: null, short: ['read-error'] };
      }
    },
    // standingLine: the honest one-line readout (debug and tests). Since the
    // exam calendar (Steve 2026-12-18) Standing gates no wave: the waves
    // come by date (waveLedger.js). Retired with the gate: the gated total
    // (villageStandingTotal), the plenty cap toward wave 5, the readiness
    // deferral and its hold beats, reminders and villager voices, the peak
    // ratchet and the release beats. The readiness bars themselves stay:
    // the Table's audit reads them (table.js tableDeedRecords).
    standingLine() { // wired-exempt: debug and test read of the breakdown; no game behaviour reads it
      try {
        const s = this.villageStanding();
        return `Standing ${s.total} (war ${s.war} · bonds ${s.diplomacy} · bread ${s.plenty})`;
      } catch (e) { return 'Standing —'; }
    },
  };
  Object.assign(Game, methods);
})();
