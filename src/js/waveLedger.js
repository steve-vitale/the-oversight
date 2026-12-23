// @ontology
// system: waves
// description: The exam calendar and the Wave Ledger (Steve 2026-12-18, "Calendar, early call": "Waves come by date on the 30-day seasons the ladder already uses. Kills pay in XP, codex, standing and loot. A village that has mastered its wave can call the next one early, for bigger rewards and the audience."). Each wave airs on its date (src/data/wave-ledger.json calendar), sooner in a harsh land; the ledger scores how well the village meets each wave (kills only, breadth over farming) and pays into the ladder's Fight track; a village that has mastered its top wave can call the next one early at Haven. Per wave, per village, per run, cumulative across player deaths (lives on state, not the scholar).
// provides:
//   - waveLedgerCfg()
//   - ledgerState()
//   - monsterCounterKnown(monsterId)
//   - scoreLedgerKill(monsterId)
//   - waveLedgerPoints(wave)
//   - ledgerProgressLine()
//   - waveCalendarCfg() -> {arrivalDay, harsh, earlyCall}
//   - waveCalendarState() -> state.waveCalendar {arrived:{w:day}, called:{w:day}, calls:[{wave, day, dueDay, by, village}], callSaid:{w:day}}
//   - waveCalendarShift() -> {frac, land, region}: how much sooner a harsh land brings the dates
//   - waveCalendarDay(w) -> the day wave w airs by the calendar (1 for wave 1)
//   - calendarWave(day?) -> the highest wave the calendar has aired by that day
//   - waveCalledEarly(w) -> the day Haven called wave w early, or null
//   - waveMastered(w) -> {ok, points, bar, heldLeft}: the ledger bar met and the wave's held places cleared
//   - waveEarlyCallOffer() -> null | {wave, next, dueDay, inDays, ok, why, price}: the early call open to Haven now
//   - waveCallPrice(w) -> {kinds, known}: the call's price, the wave's wild kinds (named only when known)
//   - callNextWaveEarly() -> {ok, wave?, why?}: Haven calls the next wave now (the Haven row)
//   - waveCalendarDawn(): the dawn beats (the next date on the schedule, the call opening)
//   - waveCalendarReport() -> {arrived, called, calls, shift, dates}: measurement read
//   - waveArrivals() -> {wave: the first day it aired}: measurement read (goals)
//   - earlyCalls() -> [{wave, day, village, dueDay, by}]: every early call taken, measurement read (goals)
// rules:
//   - calendar_not_kills: unlockedWave() is the calendar's top wave plus the waves Haven called early; kills never move the clock (code: game.js unlockedWave, calendarWave)
//   - harsh_land_sooner: a land whose own food over the run's first season sits under 1 brings every date sooner, up to calendar.harsh.maxShift (code: waveCalendarShift)
//   - mastered_from_causes: wave w is mastered when its ledger reaches barsPerWave[w] (kills of its kinds, breadth-capped) and every held place of its cohort is cleared (code: waveMastered)
//   - early_call_is_a_decision: the call is a Haven row the player chooses, never a roll and never automatic; it opens only the wave after the top one, never past wave 6 (code: waveEarlyCallOffer, callNextWaveEarly; havenLife.js havenGatherings 'wave:call')
//   - early_call_pays: the called wave's headliner pays calendar.earlyCall.headlinerMult, the audience gains viewership and showmanship, and each kind of the called wave killed before its calendar date scores earlyPerTypeCap extra ledger points (code: callNextWaveEarly, scoreLedgerKill; stageBeats.js _fireStage)
//   - ledger_kills_only: true (code: waveLedger.js — scoreLedgerKill is fed ONLY by recordWaveKill; engagements/flees/evades score nothing)
//   - ledger_counter_convention: true (code: waveLedger.js — monsterCounterKnown: state.monsterCounters[id]===true AND the monster def carries a `counter` field; wave 1-2 defs all carry counter data, so the mastery bonus is LIVE since 2026-10-10 — a kill never scores less than 1)
//   - ledger_per_type_cap: 2 (code: waveLedger.js — perTypeCap; breadth over farming)
//   - ledger_announce_idempotent: true (code: waveLedger.js — 50%/full beats fire once per wave via state._ledgerAnn50/_ledgerAnnFull)
//   - ledger_survives_scholar: true (code: waveLedger.js — ledgerState lives on this.state, not this.state.scholar)
//   - ledger_reverses_8730921c: true (code: waveLedger.js — engagements score nothing on the ledger; the endgame deed gate is untouched)
// NOTE: self-attaching module (Object.assign(Game, methods)). Load AFTER
// game.js (recordWaveKill calls scoreLedgerKill) and progression.js (the deed
// feed it is deliberately separate from). Index order: after progression.js.
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  let _shiftCache = null;
  const methods = {
    // waveLedgerCfg: the levers, from src/data/wave-ledger.json. Defensive —
    // the ship loop may run a tree without the file; defaults match the JSON.
    // WAVE_EXTRA_CAP (env, default 0 = legacy): separate per-type allowance
    // for counter-kill extras, OUTSIDE the shared perTypeCap. 0 keeps the
    // canon breadth-not-throughput behavior (extras share the cap); >0 lets
    // the mastery pat keep paying after a type's base cap fills.
    // EXPERIMENT (longsim wave lever r5, 2026-10-12): unlanded unless pacing
    // stays sane and breadth definitions hold — see evidence file.
    waveLedgerCfg() {
      try {
        const d = (this.data && this.data.waveLedger) || {};
        let extraCap = 0;
        try {
          if (typeof process !== 'undefined' && process.env && process.env.WAVE_EXTRA_CAP != null) {
            extraCap = Math.max(0, parseInt(process.env.WAVE_EXTRA_CAP, 10) || 0);
          }
        } catch (e) {}
        return {
          pointsPerKill: d.pointsPerKill != null ? d.pointsPerKill : 1,
          pointsPerCounterKill: d.pointsPerCounterKill != null ? d.pointsPerCounterKill : 2,
          perTypeCap: d.perTypeCap != null ? d.perTypeCap : 2,
          extraPerTypeCap: extraCap,
          barsPerWave: Object.assign({ 1: 5, 2: 4, 3: 4, 4: 3, 5: 2 }, d.barsPerWave || {}),
          counterBonusEnabled: Object.assign({ 1: true, 2: true, 3: true, 4: true, 5: true }, d.counterBonusEnabled || {}),
        };
      } catch (e) {
        return { pointsPerKill: 1, pointsPerCounterKill: 2, perTypeCap: 2, extraPerTypeCap: 0, barsPerWave: { 1: 5, 2: 4, 3: 4, 4: 3, 5: 2 }, counterBonusEnabled: { 1: true, 2: true, 3: true, 4: true, 5: true } };
      }
    },
    // ledgerState: defensive init of the ledger. Lives on this.state (the
    // village+run), NOT this.state.scholar — a new adventurer inherits the
    // village's ledger. {1:{points:0,perType:{}},...} for waves 1..5.
    ledgerState() {
      try {
        const st = this.state || {};
        if (!st.waveLedger || typeof st.waveLedger !== 'object') st.waveLedger = {};
        for (let w = 1; w <= 5; w++) {
          const e = st.waveLedger[w];
          if (!e || typeof e !== 'object') st.waveLedger[w] = { points: 0, perType: {}, perTypeX: {} };
          else {
            if (typeof e.points !== 'number') e.points = 0;
            if (!e.perType || typeof e.perType !== 'object') e.perType = {};
            // perTypeX: counter-kill extras scored OUTSIDE the shared cap
            // (WAVE_EXTRA_CAP experiment, 2026-10-12). Legacy runs never
            // write it; init defensively so old saves load clean.
            if (!e.perTypeX || typeof e.perTypeX !== 'object') e.perTypeX = {};
          }
        }
        return st.waveLedger;
      } catch (e) { return { 1: { points: 0, perType: {} } }; }
    },
    // monsterCounterKnown(monsterId): THE CONVENTION for the parallel
    // signature-mechanics loop (2026-10-10). The mastery bonus fires only when
    // BOTH hold: the player/village has discovered the counter
    // (state.monsterCounters[id] === true — set by Game.discoverMonsterCounter
    // when the trick is PERFORMED in combat, or TAUGHT at Haven via the
    // askAbout 'beasttricks' topic; 2026-10-10, structural Worker C) AND the
    // monster def carries a `counter` field describing it. Wave 1-2 defs all
    // carry counter data (2026-10-10) — the bonus is LIVE. A kill never scores
    // less than pointsPerKill; nothing is ever punished for not knowing.
    monsterCounterKnown(monsterId) {
      try {
        const known = (this.state && this.state.monsterCounters && this.state.monsterCounters[monsterId]) === true;
        if (!known) return false;
        const mdef = (this.data && this.data.monsters || []).find(m => m.id === monsterId);
        return !!(mdef && mdef.counter);
      } catch (e) { return false; }
    },
    // scoreLedgerKill(monsterId): the ledger feed choke point's scorer.
    // Called ONLY from recordWaveKill (game.js) — every kill path (player TB
    // kills, villager field-fight kills) flows through recordWaveKill, so the
    // ledger sees them all. Engagements (faced/fled/evaded) never call
    // recordWaveKill and score NOTHING.
    // Legacy: points = counterKnown && counterBonusEnabled[wave] ? pointsPerCounterKill : pointsPerKill
    //   capped by perTypeCap per monster id (breadth, not throughput).
    // WAVE_EXTRA_CAP experiment (2026-10-12): when cfg.extraPerTypeCap > 0,
    // the counter extra (pointsPerCounterKill - pointsPerKill) scores into a
    // SEPARATE per-type allowance (perTypeX), outside the shared cap — the
    // mastery pat keeps paying after a type's base cap fills, while blind
    // farming still caps at perTypeCap/type. Kill points never score below
    // pointsPerKill; nothing is punished for not knowing.
    scoreLedgerKill(monsterId) {
      try {
        if (!monsterId) return 0;
        const cfg = this.waveLedgerCfg();
        const mdef = (this.data && this.data.monsters || []).find(m => m.id === monsterId);
        if (!mdef) return 0;
        const wave = mdef.wave || 1;
        const L = this.ledgerState();
        const entry = L[wave];
        const counterKnown = this.monsterCounterKnown(monsterId);
        const bonusOn = !!(cfg.counterBonusEnabled && cfg.counterBonusEnabled[wave]);
        const extra = (counterKnown && bonusOn) ? Math.max(0, (cfg.pointsPerCounterKill | 0) - (cfg.pointsPerKill | 0)) : 0;
        const base = cfg.pointsPerKill | 0;
        let add = 0;
        if ((cfg.extraPerTypeCap | 0) > 0) {
          // EXPERIMENT PATH: base and extras capped separately.
          entry.perTypeX = entry.perTypeX || {};
          const roomBase = Math.max(0, (cfg.perTypeCap | 0) - ((entry.perType[monsterId] | 0)));
          const baseAdd = Math.min(base, roomBase);
          const roomX = Math.max(0, (cfg.extraPerTypeCap | 0) - ((entry.perTypeX[monsterId] | 0)));
          const extraAdd = Math.min(extra, roomX);
          if (baseAdd > 0) entry.perType[monsterId] = (entry.perType[monsterId] | 0) + baseAdd;
          if (extraAdd > 0) entry.perTypeX[monsterId] = (entry.perTypeX[monsterId] | 0) + extraAdd;
          add = baseAdd + extraAdd;
        } else {
          // LEGACY PATH: everything shares the one per-type cap.
          const points = extra > 0 ? (base + extra) : base;
          const room = Math.max(0, cfg.perTypeCap - ((entry.perType[monsterId] | 0)));
          add = Math.min(points, room);
          if (add > 0) entry.perType[monsterId] = (entry.perType[monsterId] | 0) + add;
        }
        // THE EARLY CALL PAYS (2026-12-18): a kind of a wave Haven called
        // early, killed before the wave's calendar date, scores its own
        // extra allowance outside the breadth cap (one per kind by default).
        try {
          const ec = this.waveCalendarCfg().earlyCall || {};
          const capE = ec.earlyPerTypeCap | 0;
          const day = ((this.state && this.state.scholar) || {}).day || 1;
          if (capE > 0 && this.waveCalledEarly(wave) != null && day < this.waveCalendarDay(wave)) {
            entry.perTypeE = entry.perTypeE || {};
            const roomE = Math.max(0, capE - (entry.perTypeE[monsterId] | 0));
            if (roomE > 0) { entry.perTypeE[monsterId] = (entry.perTypeE[monsterId] | 0) + 1; add += 1; }
          }
        } catch (e) { console.warn('[waveLedger] early bonus', e && e.message); }
        if (add > 0) {
          entry.points += add;
          this._ledgerAnnounce(wave, entry.points, cfg);
        }
        return add;
      } catch (e) { return 0; }
    },
    // waveLedgerPoints(wave): the ledger's point total for that wave.
    waveLedgerPoints(wave) {
      try { return ((this.ledgerState()[wave] || {}).points | 0); } catch (e) { return 0; }
    },
    // _ledgerAnnounce: idempotent System beats at 50% and 100% of each wave's
    // bar. Televised, honest copy ("kills only — not near-misses"). Since the
    // exam calendar (2026-12-18) the bar is the wave's MASTERY bar, not its
    // successor's gate: the full beat says what mastery still waits on (the
    // wave's held places) and never promises an unlock the calendar owns.
    _ledgerAnnounce(wave, points, cfg) {
      try {
        const st = this.state || {};
        st._ledgerAnn50 = st._ledgerAnn50 || {};
        st._ledgerAnnFull = st._ledgerAnnFull || {};
        const bar = (cfg.barsPerWave || {})[wave] || 1;
        if (bar <= 0) return;
        if (points >= bar && !st._ledgerAnnFull[wave]) {
          st._ledgerAnnFull[wave] = true;
          st._ledgerAnn50[wave] = true;
          // MASTERY (exam calendar, 2026-12-18): the bar names what is
          // left — the wave's held places — and whether the early call is
          // open now. The calendar owns the next date; nothing here claims it.
          let heldLeft = 0, offer = null;
          try { heldLeft = (this.waveMastered(wave) || {}).heldLeft | 0; } catch (e) { console.warn('[waveLedger] mastery', e && e.message); }
          try { offer = this.waveEarlyCallOffer(); } catch (e) { console.warn('[waveLedger] offer', e && e.message); }
          const gate = heldLeft > 0
            ? (heldLeft === 1 ? 'One held place still stands; clear it and the wave is mastered.'
              : `${heldLeft} of its held places still stand; clear them and the wave is mastered.`)
            : (offer && offer.ok && offer.wave === wave ? 'The wave is mastered: Haven can call the next act early.' : null);
          this.sysSay(`📺 WAVE LEDGER — wave ${wave}'s bar is full (${bar}/${bar} — kills only, not near-misses).` + (gate ? ` ${gate}` : ''));
        } else if (points >= bar / 2 && !st._ledgerAnn50[wave]) {
          st._ledgerAnn50[wave] = true;
          this.sysSay(`📺 WAVE LEDGER — wave ${wave} is halfway there (${points}/${bar} kills — the ledger counts kills only, not near-misses).`);
        }
      } catch (e) {}
    },
    // ledgerProgressLine: the persistent UI line for beatsRowHTML (app.js).
    // Shows the FIRST unfilled wave bar ("kills only", honest labels).
    // Returns '' when every bar is full or the ledger is unavailable.
    ledgerProgressLine() {
      try {
        const cfg = this.waveLedgerCfg();
        for (let w = 1; w <= 5; w++) {
          const bar = (cfg.barsPerWave || {})[w];
          if (!bar) continue;
          const pts = this.waveLedgerPoints(w);
          if (pts < bar) {
            const bonusOn = !!(cfg.counterBonusEnabled && cfg.counterBonusEnabled[w]);
            const ck = bonusOn ? '; counter kills +1' : '';
            return `📺 WAVE LEDGER — wave ${w}: ${pts}/${bar} kills (kills only${ck})`;
          }
        }
        return '';
      } catch (e) { return ''; }
    },

    // ================= THE EXAM CALENDAR (Steve 2026-12-18) =================
    // "Waves come by date on the 30-day seasons the ladder already uses. Kills
    // pay in XP, codex, standing and loot. A village that has mastered its
    // wave can call the next one early, for bigger rewards and the audience."
    // The System runs its exam on its own schedule: each wave airs on its
    // date whether or not the village grew (standing still is falling
    // behind). The dates are agent starting points inside Steve's shape, set
    // by simulation (wave-ledger.json calendar).
    waveCalendarCfg() {
      const d = ((this.data && this.data.waveLedger) || {}).calendar || {};
      const dayOf = Object.assign({ 2: 12, 3: 30, 4: 60, 5: 90, 6: 120 }, d.arrivalDay || {});
      const harsh = Object.assign({ landDays: 30, floor: 0.6, maxShift: 0.15 }, d.harsh || {});
      const earlyCall = Object.assign({ minLeadDays: 3, headlinerMult: 2, viewership: 6, showmanship: 2, earlyPerTypeCap: 1 }, d.earlyCall || {});
      return { arrivalDay: dayOf, harsh, earlyCall };
    },
    waveCalendarState() {
      const st = this.state || {};
      const c = st.waveCalendar = (st.waveCalendar && typeof st.waveCalendar === 'object') ? st.waveCalendar : {};
      c.arrived = c.arrived || {};
      c.called = c.called || {};
      c.calls = c.calls || [];
      c.callSaid = c.callSaid || {};
      return c;
    },
    // waveCalendarShift: a harsh land is harder sooner. The land's own food
    // (seasonAbundance landFood: the region's base times the season's, before
    // the difficulty curve's severity) averaged over the run's first
    // harsh.landDays days; under 1 it brings every date sooner, by up to
    // harsh.maxShift of the date (full at harsh.floor). Plenty never delays a
    // wave. Cached per landing (region and start day of the year).
    waveCalendarShift() {
      const out = { frac: 0, land: 1, region: null };
      try {
        const r = this.activeRegion ? this.activeRegion() : null;
        const cs = this.state && this.state.calendarStart;
        const key = (r && r.id) + ':' + (cs && cs.doy);
        if (_shiftCache && _shiftCache.state === this.state && _shiftCache.key === key) return _shiftCache.out;
        const H = this.waveCalendarCfg().harsh;
        const n = Math.max(1, H.landDays | 0);
        let sum = 0, k = 0;
        if (typeof this.seasonAbundance === 'function') {
          for (let d = 1; d <= n; d++) { const a = this.seasonAbundance(d); if (a && typeof a.landFood === 'number') { sum += a.landFood; k++; } }
        }
        out.region = r ? r.id : null;
        out.land = k ? sum / k : 1;
        const floor = Math.min(0.99, Math.max(0, +H.floor || 0));
        const harshness = Math.max(0, Math.min(1, (1 - out.land) / (1 - floor)));
        out.frac = Math.max(0, +H.maxShift || 0) * harshness;
        _shiftCache = { state: this.state, key, out };
      } catch (e) { console.warn('[waveCalendar] shift', e && e.message); }
      return out;
    },
    // waveCalendarDay(w): the day wave w airs by the calendar.
    waveCalendarDay(w) {
      w = w | 0;
      if (w <= 1) return 1;
      const base = +this.waveCalendarCfg().arrivalDay[w];
      if (!(base > 0)) return Infinity;
      return Math.max(2, Math.round(base * (1 - this.waveCalendarShift().frac)));
    },
    // calendarWave(day): the highest wave the calendar has aired by then.
    calendarWave(day) {
      const d = day != null ? day : (((this.state && this.state.scholar) || {}).day || 1);
      let w = 1;
      for (let k = 2; k <= 6; k++) { if (d >= this.waveCalendarDay(k)) w = k; else break; }
      return w;
    },
    waveCalledEarly(w) {
      try { const c = (this.state && this.state.waveCalendar && this.state.waveCalendar.called) || {}; return c[w] != null ? c[w] : null; } catch (e) { return null; }
    },
    // waveMastered(w): from causes, never a roll. The wave's ledger at its
    // bar (kills of its own kinds, at most perTypeCap a kind: breadth) AND
    // every held place of its cohort cleared (heldPlaces.js: beaten by the
    // bearer, a villager or another haven).
    waveMastered(w) {
      const out = { ok: false, points: 0, bar: 0, heldLeft: 0 };
      try {
        const cfg = this.waveLedgerCfg();
        out.bar = ((cfg.barsPerWave || {})[w] | 0);
        out.points = this.waveLedgerPoints(w) | 0;
        let places = [];
        try { places = (typeof this.heldEnsure === 'function' ? this.heldEnsure() : []) || []; } catch (e) { console.warn('[waveCalendar] held', e && e.message); }
        out.heldLeft = places.filter(p => p && (p.cohort | 0) === (w | 0) && !p.cleared).length;
        out.ok = out.bar > 0 && out.points >= out.bar && out.heldLeft === 0;
      } catch (e) { console.warn('[waveCalendar] mastered', e && e.message); }
      return out;
    },
    // waveEarlyCallOffer: the call open to Haven now. Only the wave after the
    // top one, only once the top wave is mastered, only while the next date
    // is at least minLeadDays away, never past wave 6, never before the
    // System has arrived, never while the Table sits.
    waveEarlyCallOffer() {
      try {
        if (!this.state || !this.state.systemArrived) return null;
        if (typeof this.tableActive === 'function' && this.tableActive()) return null;
        const top = this.unlockedWave() | 0;
        const next = top + 1;
        if (top < 1 || next > 6) return null;
        const day = ((this.state.scholar) || {}).day || 1;
        const dueDay = this.waveCalendarDay(next);
        const inDays = dueDay - day;
        const lead = this.waveCalendarCfg().earlyCall.minLeadDays | 0;
        if (!(inDays >= lead)) return null;
        const m = this.waveMastered(top);
        const why = m.ok ? '' : (m.points < m.bar ? `The ledger shows ${m.points}/${m.bar} for this wave.` : `${m.heldLeft} held place${m.heldLeft === 1 ? '' : 's'} of this wave still stand${m.heldLeft === 1 ? 's' : ''}.`);
        return { wave: top, next, dueDay, inDays, ok: m.ok, why, mastery: m, price: this.waveCallPrice(next) };
      } catch (e) { console.warn('[waveCalendar] offer', e && e.message); return null; }
    },
    // waveCallPrice: the call's price, from the wave's real roster: how many
    // kinds hunt from the day it airs (the wild pool's own rule: campaign
    // kinds only once their wildFromWave is reached) and the names of those
    // Haven already knows (monsterKnown); unknown kinds are only counted.
    waveCallPrice(w) {
      const L = (this.data && this.data.monsters) || [];
      const kinds = L.filter(d => (d.wave | 0) === (w | 0) && (!d.campaignOnly || ((d.wildFromWave | 0) > 0 && (d.wildFromWave | 0) <= (w | 0))));
      const known = [];
      for (const d of kinds) { let k = false; try { k = !!(this.monsterKnown && this.monsterKnown(d.id)); } catch (e) { console.warn('[waveCalendar] price known', e && e.message); } if (k) known.push(this.monsterDisplayName ? this.monsterDisplayName(d.id) : d.id); }
      return { kinds: kinds.length, known };
    },
    // callNextWaveEarly: Haven calls the next act now. The wave airs today
    // (unlockedWave reads the call), the System says so on air, the
    // audience gains viewership and the ledger showmanship; the wave's
    // headliner (stageBeats, next dawn) pays headlinerMult, and its kinds
    // killed before their calendar date score extra on the ledger.
    callNextWaveEarly() {
      const o = this.waveEarlyCallOffer();
      if (!o) return { ok: false, why: 'There is no next act to call.' };
      if (!o.ok) return { ok: false, why: o.why || 'The wave is not mastered.' };
      const c = this.waveCalendarState();
      const day = ((this.state.scholar) || {}).day || 1;
      const ec = this.waveCalendarCfg().earlyCall;
      c.called[o.next] = day;
      c.calls.push({ wave: o.next, day, dueDay: o.dueDay, by: this.villagerId || null, village: 'haven' });
      try {
        const v = this.state.village;
        if (v) v.viewership = Math.max(0, (v.viewership == null ? (this.havenViewership ? this.havenViewership() : 12) : v.viewership) + (+ec.viewership || 0));
      } catch (e) { console.warn('[waveCalendar] viewership', e && e.message); }
      try { if ((ec.showmanship | 0) > 0 && this.ledgerAdd) this.ledgerAdd('showmanship', ec.showmanship | 0); } catch (e) { console.warn('[waveCalendar] showmanship', e && e.message); }
      const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][o.next] || ('wave ' + o.next);
      try { this.sysSay(`📺 HAVEN CALLS FOR THE NEXT ACT! The ${ord} draft airs tonight, ${o.inDays} days early: its headliner's prize ${(+ec.headlinerMult || 1) === 2 ? 'doubled' : '×' + (+ec.headlinerMult || 1)}.`); } catch (e) { console.warn('[waveCalendar] say', e && e.message); }
      try { this.checkWaveUnlockBeat(); } catch (e) { console.warn('[waveCalendar] unlock beat', e && e.message); }
      try { if (this.tele) this.tele('wave_called', { wave: o.next, day, dueDay: o.dueDay }); } catch (e) { console.warn('[waveCalendar] tele', e && e.message); }
      return { ok: true, wave: o.next, dueDay: o.dueDay, inDays: o.inDays };
    },
    // waveCalendarDawn: the calendar's own beats, from checkWaveUnlockBeat
    // (every dawn and every kill). Records each wave's arrival day; says the
    // next date once per wave; says once when the early call opens.
    waveCalendarDawn(risen) {
      try {
        const top = this.unlockedWave() | 0; // read first: an old save's floor is its last announced wave until arrived holds it
        const c = this.waveCalendarState();
        const day = ((this.state.scholar) || {}).day || 1;
        for (let w = 1; w <= top; w++) if (c.arrived[w] == null) c.arrived[w] = day;
        const ord = n => ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][n] || ('wave ' + n);
        if (risen && top < 6 && this.state.systemArrived) {
          const due = this.waveCalendarDay(top + 1);
          if (isFinite(due) && due > day) this.sysSay(`📺 ON THE SCHEDULE — the ${ord(top + 1)} draft airs around day ${due}, ready or not.`);
        }
        const o = this.waveEarlyCallOffer();
        if (o && o.ok && c.callSaid[o.next] == null) {
          c.callSaid[o.next] = day;
          this.sysSay(`📺 The producers have noticed: Haven has mastered the ${ord(o.wave)} draft. Call for the next act at Haven and it airs early, for bigger prizes and a bigger audience. Or wait for day ${o.dueDay}.`);
        }
      } catch (e) { console.warn('[waveCalendar] dawn', e && e.message); }
    },
    // waveArrivals / earlyCalls: the names the goals read (w5, part F).
    waveArrivals() { // wired-exempt: measurement read (the goals measurement, w5 part F; scripts/test-wave-calendar.js); no game behaviour reads it
      const c = this.state && this.state.waveCalendar;
      const out = {};
      for (const [w, d] of Object.entries((c && c.arrived) || {})) out[w | 0] = d;
      return out;
    },
    earlyCalls() { // wired-exempt: measurement read (the goals measurement, w5 part F; scripts/test-wave-calendar.js); no game behaviour reads it
      const c = this.state && this.state.waveCalendar;
      return ((c && c.calls) || []).map(x => ({ wave: x.wave, day: x.day, village: x.village || 'haven', dueDay: x.dueDay, by: x.by || null }));
    },
    // The measurement reads never create state (observer purity): before the
    // first dawn check they read an empty calendar.
    waveCalendarReport() { // wired-exempt: measurement read (scripts/test-wave-calendar.js, the depth panel); no game behaviour reads it
      const c = (this.state && this.state.waveCalendar) || { arrived: {}, called: {}, calls: [] };
      const dates = {};
      for (let w = 2; w <= 6; w++) dates[w] = this.waveCalendarDay(w);
      return { arrived: Object.assign({}, c.arrived), called: Object.assign({}, c.called), calls: c.calls.slice(), shift: this.waveCalendarShift(), dates };
    },
  };
  Object.assign(Game, methods);
})();
