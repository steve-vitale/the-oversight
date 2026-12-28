// @ontology
// system: stageBeats
// description: STAGE BEATS (Steve 2026-11-15: "Make sure each progression is more than just a banner, it's new objectives, gameplay, and monsters."). When Haven first reaches a progression stage (System wake, Arcs II-IV, waves 2-6, the ladder's Village/Regional/National, the regional/national/global ranks, the day the Table can be sat), the System recasts the season from src/data/stage-beats.json: a COHORT of existing monsters is featured on the map (roaming spawns prefer cohort kinds the village has never faced, inside the unlocked wave pool), one cohort monster is cast as the stage's HEADLINER (placed near Haven with a deadline; killed by anyone in the village it pays its reward; left alone it turns toward Haven), and a STAGE CHOICE opens at Haven whose options change the board for a while (roaming cap, a second headliner, the prize) and write the moral ledger the Table doors read. The seat being earned (Arc IV) and the Table being set also print the season's ledger: what the doors will read.
// provides:
//   - stageBeatsCfg() -> the stage-beats.json object (or null)
//   - stageBeatsState() -> state.stageBeats {stages, headliners, effects, cohort, kills}
//   - stageBeatsTick() -> daily: detect new stages, fire their beats, run headliners and effects
//   - stageHeadliners() -> the active headliners [{hlId, stage, mid, name, tx, ty, daysLeft, seeking}]
//   - stageHeadlinerLine(short) -> the headliners last reported, in one line ('' when none): name, which way from Haven, and the days left, coming for Haven, or claimed ground; read at Haven (classic) and in first light's list (play loop). short: the first one's name, how long, then which way in compass letters ("3 tiles SW": first light is read at Haven), for first light's one-line strip
//   - stageChoicesOpen() -> open stage choices [{stage, title, prompt, options:[{id,label,desc,ok,why}]}]
//   - answerStageChoice(stage, optionId) -> {ok, why?}
//   - stageRoamDelta() -> the roaming-cap change from answered choices still running
//   - stageCohortActive() -> {stage, ids, until} or null
//   - stageSeasonLedger() -> the facts the doors read, as a line (no Table named before day 90)
//   - stageBeatsReport() -> measurement read: per stage {day, offered, done, failed, opened, cohortMet, cohortKilled}
// rules:
//   - reactive_never_calendar: a stage fires the dawn Haven is first seen at it (code: stageBeatsTick reads unlockedWave, ladderPeakStage, scaleRank, progState().arc, winDayFloorOk)
//   - never_over_levelled: cohort and headliner monsters come from monsterWavePool() only (titans already excluded there); a headliner's wave is clamped to the unlocked wave (code: pickHeadliner, cohortPick)
//   - new_monsters_first: cohort spawns prefer kinds the village has never faced blow-by-blow (deedState().wavesFaced) (code: cohortPick)
//   - one_opportunity_not_a_chain: each stage casts at most its headliner (plus one more if a choice asks), once; nothing follows on from completing it (code: fireStage)
//   - lapse_is_a_threat: a headliner left past its deadline claims the ground it stands on and makes a den of it (status 'claimed'; raidSources.js: lesser monsters gather to it, its hunger decides a raid on Haven, warned first) (code: runHeadliners)
//   - kills_by_anyone: a headliner kill counts for the bearer or any villager, through recordWaveKill (code: recordWaveKill wrap)
//   - choices_change_the_board: options act only through the roaming cap, headliners, the pantry and the ledger; a choice the pantry cannot pay is refused, never half-paid (code: answerStageChoice)
//   - no_table_spoilers: before the Table can be sat the season ledger never names it (code: stageSeasonLedger)
//   - sanctity: nothing is cast while the Table sits (tableActive) (code: stageBeatsTick)
// consumes:
//   - unlockedWave(), monsterWavePool(), ladderPeakStage(), scaleRank(), progState(), winDayFloorOk(), tableActive()
//   - worldMonsters(), spawnWorldMonster(), isSafeTile(), worldMonsterCap() (wrapped), maintainWorldMonsters() (wrapped)
//   - recordWaveKill() (wrapped), deedState(), monsterDisplayName(), pantryAdd(), pantryKcal(), _removePantryKcal(), ledgerAdd()
//   - tableRunFacts(), tableEarnedPaths(), tableDoorReads(), say, sysSay, sayHavenNews, recordMoment, journalNote
//   - endDay() (wrapped: the daily tick)
//   - Game.data.stageBeats (src/data/stage-beats.json)
// Load AFTER titans.js (monsterWavePool's titan filter) and overtime.js (worldMonsterCap wrap order does not matter: both add).
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  const RANKS = ['village', 'local', 'regional', 'national', 'global'];
  function warn(where, e) {
    try { console.warn('[stageBeats] ' + where + ': ' + ((e && e.message) || e)); } catch (x) { /* console missing */ }
  }
  function today() { try { return (Game.state.scholar || {}).day || 0; } catch (e) { return 0; } }
  function R() { return Math.random(); }

  const methods = {
    stageBeatsCfg() {
      try { return (this.data && this.data.stageBeats) || null; } catch (e) { return null; }
    },
    stageBeatsState() {
      const st = this.state.stageBeats = this.state.stageBeats || {};
      st.stages = st.stages || {};
      st.headliners = st.headliners || [];
      st.effects = st.effects || [];
      st.kills = st.kills || {};
      st.seq = st.seq | 0;
      return st;
    },
    // _stageDetect(def): is the stage's condition true right now?
    _stageDetect(def) {
      const d = (def && def.detect) || {};
      try {
        // Every stage is the System's show: none plays before it wakes
        // (sense review 2026-12-17 #4: ladder beats fired on days 2-5).
        if (!this.state.systemArrived) return false;
        if (d.kind === 'wake') return true;
        if (d.kind === 'wave') return (typeof this.unlockedWave === 'function') && this.unlockedWave() >= (d.n | 0);
        if (d.kind === 'ladder') return (typeof this.ladderPeakStage === 'function') && this.ladderPeakStage() >= (d.n | 0);
        if (d.kind === 'rank') return (typeof this.scaleRank === 'function') && RANKS.indexOf(this.scaleRank()) >= RANKS.indexOf(d.rank);
        if (d.kind === 'arc') return ((this.progState() || {}).arc || 1) >= (d.n | 0);
        if (d.kind === 'tableSet') {
          const pg = this.progState() || {};
          return !!(pg.tableWaiting && !pg.tableDone && this.winDayFloorOk && this.winDayFloorOk());
        }
      } catch (e) { warn('detect ' + d.kind, e); }
      return false;
    },
    stageBeatsTick() {
      const cfg = this.stageBeatsCfg();
      if (!cfg || !cfg.stages || this.over) return;
      const st = this.stageBeatsState();
      let sitting = false;
      try { sitting = typeof this.tableActive === 'function' && !!this.tableActive(); } catch (e) { sitting = false; }
      // ADOPT ON FIRST SEEN: a save from before this module records the
      // stages it already holds as reached, silently — only new rises play.
      if (!st.adopted) {
        st.adopted = true;
        for (const id of Object.keys(cfg.stages)) {
          if (this._stageDetect(cfg.stages[id]) && id !== 'wake' && today() > 8) st.stages[id] = { day: today(), adopted: true };
        }
      }
      if (!sitting) {
        let fired = 0;
        for (const id of Object.keys(cfg.stages)) {
          if (st.stages[id]) continue;
          if (!this._stageDetect(cfg.stages[id])) continue;
          // One beat a dawn: two stages reached the same day play on two
          // dawns, so neither drowns the other (the later one waits a day).
          if (fired) break;
          this._fireStage(id, cfg.stages[id]);
          fired++;
        }
      }
      this._runHeadliners(st, cfg, sitting);
      st.effects = st.effects.filter(e => e && (e.until == null || e.until >= today()));
      if (st.cohort && st.cohort.until < today()) st.cohort = null;
    },
    _fireStage(id, def) {
      const st = this.stageBeatsState();
      const day = today();
      const rec = st.stages[id] = { day, title: def.title || id, headliners: [], cohort: [], choice: def.choice ? 'open' : null };
      const cfg = this.stageBeatsCfg() || {};
      try { if (def.line) this.sysSay(def.line); } catch (e) { warn('line', e); }
      // MONSTERS: the featured cohort, live kinds only.
      let pool = [];
      try { pool = (this.monsterWavePool() || []).filter(m => m && m.waterAffinity !== 'in'); } catch (e) { pool = []; }
      const ids = (def.cohort || []).filter(mid => pool.some(m => m.id === mid));
      if (ids.length) {
        rec.cohort = ids.slice();
        st.cohort = { stage: id, ids: ids.slice(), until: day + ((cfg.cohortDays | 0) || 14) };
      }
      // OBJECTIVE: the headliner.
      const hl = this._castHeadliner(id, def, pool);
      // THE EARLY CALL PAYS (exam calendar, 2026-12-18): a wave Haven called
      // early casts its headliner at calendar.earlyCall.headlinerMult.
      try {
        const dw = (def.detect || {}).kind === 'wave' ? ((def.detect.n | 0) || 0) : 0;
        if (hl && dw && typeof this.waveCalledEarly === 'function' && this.waveCalledEarly(dw) != null) {
          const m = +((this.waveCalendarCfg().earlyCall || {}).headlinerMult) || 1;
          if (m > (hl.mult || 1)) hl.mult = m;
        }
      } catch (e) { warn('early call prize', e); }
      if (hl) {
        const where = this._stageDirection(hl.tx, hl.ty);
        const rw = this._rewardText(def.headliner.reward, hl.mult || 1);
        this.say(`🎯 HEADLINER — ${hl.name} has been cast for this stage of the show, ${where}. Kill it within ${hl.deadline - day} days${rw ? ' and the System pays ' + rw : ''}. Leave it be and it comes looking for Haven.`);
        try { if (this.journalNote) this.journalNote('village', 'stage', `${def.title || id}: ${hl.name} cast as headliner.`); } catch (e) { warn('journalNote', e); }
      }
      // GAMEPLAY: the stage choice, answered at Haven.
      if (def.choice) this.say(`◈ ${def.title || id} — ${def.choice.prompt} (Answer at Haven.)`);
      // THE ROAD: what the doors will read, said where the seat is earned
      // and where the Table is set.
      if (def.tableRoad) {
        try { const line = this.stageSeasonLedger(); if (line) this.say(line); } catch (e) { warn('season ledger', e); }
      }
      try { if (this.recordMoment) this.recordMoment(`Stage: ${def.title || id}.`); } catch (e) { warn('recordMoment', e); }
      try { if (this.tele) this.tele('stage_beat', { stage: id, day, headliner: hl ? hl.mid : null, cohort: rec.cohort.length }); } catch (e) { warn('tele', e); }
      return rec;
    },
    _rewardText(rw, mult) {
      if (!rw) return '';
      const bits = [];
      if (rw.kcal) bits.push(`${Math.round(rw.kcal * (mult || 1)).toLocaleString()} kcal of preserved food`);
      if (rw.ledger) bits.push('the audience’s memory of it');
      return bits.join(' and ');
    },
    _stageDirection(tx, ty) {
      try {
        const v = this.state.village || {};
        const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        const dx = tx - hx, dy = ty - hy;
        const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
        const ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
        const dist = Math.abs(dx) + Math.abs(dy);
        return `${dist} ${dist === 1 ? 'tile' : 'tiles'} ${ns}${ns && ew ? '-' : ''}${ew} of Haven`;
      } catch (e) { return 'near Haven'; }
    },
    // _stageDirShort: the same reading for first light's one-line strip,
    // read at Haven: no "of Haven", compass letters ("3 tiles SW").
    _stageDirShort(tx, ty) {
      const long = this._stageDirection ? this._stageDirection(tx, ty) : 'near Haven';
      return long.replace(/ of Haven$/, '').replace(/ (north|south)?-?(east|west)?$/, (m, ns, ew) => ' ' + (ns ? ns[0].toUpperCase() : '') + (ew ? ew[0].toUpperCase() : ''));
    },
    // _pickHeadliner: a cohort kind first (unfaced kinds preferred), then
    // any kind of the target wave in the live pool.
    _pickHeadliner(def, pool) {
      const h = def.headliner || {};
      let top = 1;
      for (const m of pool) top = Math.max(top, m.wave || 1);
      const want = h.wave === 'top' || h.wave == null ? top : Math.min(top, h.wave | 0);
      const faced = this._stageFaced();
      const atWave = pool.filter(m => (m.wave || 1) === want);
      const order = [].concat(h.prefer || [], def.cohort || []);
      const pick = (list) => {
        const unf = list.filter(m => !faced[m.id]);
        const from = unf.length ? unf : list;
        return from.length ? from[Math.floor(R() * from.length)] : null;
      };
      const preferred = order.map(id => atWave.find(m => m.id === id)).filter(Boolean);
      return pick(preferred.filter(m => !faced[m.id])) || pick(atWave) || pick(preferred) || null;
    },
    _stageFaced() {
      try { return ((this.deedState() || {}).wavesFaced) || {}; } catch (e) { return {}; }
    },
    _headlinerTile(mdef) {
      const cfg = this.stageBeatsCfg() || {};
      const ring = cfg.headlinerRing || [2, 4];
      const v = this.state.village || {};
      const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      const tiles = (this.map && this.map.tiles) || [];
      const taken = {};
      for (const m of this.worldMonsters()) taken[m.tx + ',' + m.ty] = 1;
      const cands = [];
      for (let y = 0; y < tiles.length; y++) for (let x = 0; x < (tiles[y] || []).length; x++) {
        const d = Math.abs(x - hx) + Math.abs(y - hy);
        if (d < ring[0] || d > ring[1]) continue;
        if (this.map && x === this.map.px && y === this.map.py) continue;
        if (taken[x + ',' + y]) continue;
        try { if (this.isSafeTile(x, y)) continue; } catch (e) { continue; }
        const tt = (tiles[y][x] || {}).type;
        if (mdef && mdef.waterAffinity === 'in' && tt !== 'creek' && tt !== 'wetland') continue;
        cands.push({ x, y });
      }
      if (!cands.length) return null;
      return cands[Math.floor(R() * cands.length)];
    },
    _castHeadliner(stageId, def, pool) {
      try {
        if (!def.headliner) return null;
        const st = this.stageBeatsState();
        const cfg = this.stageBeatsCfg() || {};
        const mdef = this._pickHeadliner(def, pool);
        if (!mdef) return null;
        const spot = this._headlinerTile(mdef);
        if (!spot) return null;
        const m = this.spawnWorldMonster(mdef, spot.x, spot.y, {});
        const live = m || this.worldMonsters().find(w => w && w.id === mdef.id && w.tx === spot.x && w.ty === spot.y);
        if (!live) return null;
        st.seq = (st.seq | 0) + 1;
        const hlId = 'hl' + st.seq;
        live.headliner = hlId;
        const name = (typeof this.monsterDisplayName === 'function' ? this.monsterDisplayName(mdef.id) : null) || mdef.name || mdef.id;
        const day = today();
        const rec = { hlId, stage: stageId, mid: mdef.id, wave: mdef.wave || 1, name, spawnDay: day, deadline: day + ((cfg.headlinerDays | 0) || 10), status: 'active', tx: spot.x, ty: spot.y, mult: 1 };
        st.headliners.push(rec);
        const sr = st.stages[stageId];
        if (sr) sr.headliners.push(hlId);
        return rec;
      } catch (e) { warn('castHeadliner', e); return null; }
    },
    _hlLive(rec) {
      try { return this.worldMonsters().find(m => m && m.headliner === rec.hlId) || null; } catch (e) { return null; }
    },
    _runHeadliners(st, cfg, sitting) {
      const day = today();
      for (const rec of st.headliners) {
        if (rec.status !== 'active' && rec.status !== 'seeking' && rec.status !== 'claimed') continue;
        const live = this._hlLive(rec);
        if (!live) {
          // Gone from the map: a recorded kill of its kind since it was
          // cast means the village killed it; otherwise it slipped away.
          const k = st.kills[rec.mid];
          if (k && k.day >= rec.spawnDay) this._payHeadliner(rec, k.by);
          else { rec.status = 'gone'; rec.endDay = day; }
          continue;
        }
        rec.tx = live.tx; rec.ty = live.ty;
        if (day > rec.deadline && rec.status === 'active') {
          // A HEADLINER NOBODY KILLED CLAIMS GROUND (Steve 2026-12-17, the
          // raid design he chose: "A headliner nobody killed claims ground
          // and builds a brood there, instead of parking by Haven"). It
          // stays where it stands and becomes a den (raidSources.js): lesser
          // monsters gather to it, and its hunger, not a roll, decides
          // whether it comes for Haven, with warnings first.
          rec.status = 'claimed';
          live.claimsGround = { x: live.tx, y: live.ty, day, key: rec.hlId };
          try { this.sayHavenNews(`🎯 The headliner ${rec.name} was never brought down. It has claimed ground ${this._stageDirection ? this._stageDirection(live.tx, live.ty) : 'out there'} and is making a den of it. Lesser things will gather to it.`, 'stage', rec.mid); } catch (e) { warn('claim news', e); }
        }
        if (rec.status === 'seeking' && !sitting) this._stepTowardHaven(live);
      }
    },
    // A lapsed headliner walks one tile a dawn toward Haven (never onto a
    // safe tile, never onto another monster). Close enough, it is simply
    // part of what the next raid draws from.
    _stepTowardHaven(m) {
      try {
        const v = this.state.village || {};
        const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
        const here = Math.abs(m.tx - hx) + Math.abs(m.ty - hy);
        if (here <= 1) return;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => Math.abs(m.tx + d[0] - hx) + Math.abs(m.ty + d[1] - hy) < here);
        for (const d of dirs) {
          const nx = m.tx + d[0], ny = m.ty + d[1];
          if (nx < 0 || ny < 0 || nx > 8 || ny > 8) continue;
          if (this.isSafeTile(nx, ny)) continue;
          if (this.worldMonsters().some(o => o !== m && o.tx === nx && o.ty === ny)) continue;
          if (this.map && nx === this.map.px && ny === this.map.py) continue;
          m.tx = nx; m.ty = ny;
          return;
        }
      } catch (e) { warn('stepTowardHaven', e); }
    },
    _payHeadliner(rec, by) {
      const day = today();
      rec.status = 'slain'; rec.endDay = day; rec.by = by || null;
      const cfg = this.stageBeatsCfg() || {};
      const def = ((cfg.stages || {})[rec.stage]) || {};
      const rw = (def.headliner || {}).reward || {};
      const mult = rec.mult || 1;
      let paid = 0;
      if (rw.kcal) {
        const kcal = Math.round(rw.kcal * mult);
        try {
          const ok = this.pantryAdd({ name: 'System prize crate', kcalEach: kcal, units: 1, unit: 'crate', kg: Math.max(1, kcal / 4000), foodKind: 'preserved', foodState: 'preserved', prep: 'preserved', safe: true, edible: true, spoilDay: day + 45 });
          if (ok) paid = kcal;
        } catch (e) { warn('prize crate', e); }
      }
      if (rw.ledger) { for (const dim of Object.keys(rw.ledger)) { try { this.ledgerAdd(dim, (rw.ledger[dim] | 0) * mult); } catch (e) { warn('ledger', e); } } }
      let who = 'The village';
      try { if (by && by !== this.villagerId && this.displayName) who = String(this.displayName(by)).split(' ')[0]; else if (by === this.villagerId) who = 'You'; } catch (e) { warn('headliner name', e); }
      const crate = rw.kcal ? (paid ? ` A prize crate (${paid.toLocaleString()} kcal, preserved) is waiting in the pantry.` : ' The prize crate would not fit in the pantry; the System keeps it.') : '';
      try { this.sayHavenNews(`🎯 HEADLINER DOWN — ${who} brought down ${rec.name}. The audience goes wild.${crate}`, 'stage', rec.mid); } catch (e) { warn('sayHavenNews', e); }
      try { if (this.tele) this.tele('stage_headliner', { stage: rec.stage, mid: rec.mid, by: by || null, day, paid }); } catch (e) { warn('tele', e); }
    },
    stageHeadliners() {
      const out = [];
      try {
        const day = today();
        for (const rec of this.stageBeatsState().headliners) {
          if (rec.status !== 'active' && rec.status !== 'seeking' && rec.status !== 'claimed') continue;
          out.push({ hlId: rec.hlId, stage: rec.stage, mid: rec.mid, name: rec.name, tx: rec.tx, ty: rec.ty, daysLeft: Math.max(0, rec.deadline - day), seeking: rec.status === 'seeking', claimed: rec.status === 'claimed' });
        }
      } catch (e) { warn('stageHeadliners', e); }
      return out;
    },
    // The headliners last reported, as one line: the classic Haven panel's
    // and the play loop's first light read the same words.
    // short: what a one-line strip has room for, most useful first: the
    // first one's name, how long (or coming, or claimed), then which way.
    stageHeadlinerLine(short) {
      try {
        const hls = this.stageHeadliners();
        if (!hls.length) return '';
        if (short) {
          const h = hls[0], more = hls.length > 1 ? ` (+${hls.length - 1})` : '';
          const when = h.seeking ? 'coming for Haven' : h.claimed ? 'claimed ground' : `${h.daysLeft} day${h.daysLeft === 1 ? '' : 's'}`;
          return `\u{1F3AF} ${h.name}${more} \u00B7 ${when} \u00B7 ${this._stageDirShort(h.tx, h.ty)}`;
        }
        const one = (h) => `${h.name}, ${this._stageDirection ? this._stageDirection(h.tx, h.ty) : 'near Haven'}` +
          (h.seeking ? ' \u2014 coming for Haven' : h.claimed ? ' \u2014 it has claimed ground there' : ` \u2014 ${h.daysLeft} day${h.daysLeft === 1 ? '' : 's'} left`);
        return `\u{1F3AF} Headliners \u2014 last reported: ${hls.map(one).join('; ')}. They can move.`;
      } catch (e) { warn('stageHeadlinerLine', e); return ''; }
    },
    stageChoicesOpen() {
      const out = [];
      try {
        const cfg = this.stageBeatsCfg() || {};
        const st = this.stageBeatsState();
        for (const id of Object.keys(st.stages)) {
          const rec = st.stages[id];
          if (!rec || rec.choice !== 'open') continue;
          const def = (cfg.stages || {})[id];
          if (!def || !def.choice) continue;
          const opts = (def.choice.options || []).map(o => {
            const need = ((o.effects || {}).kcal) | 0;
            let ok = true, why = null;
            if (need > 0) { let have = 0; try { have = this.pantryKcal(); } catch (e) { have = 0; } if (have < need) { ok = false; why = `the pantry holds ${Math.round(have).toLocaleString()} of ${need.toLocaleString()} kcal`; } }
            return { id: o.id, label: o.label, desc: o.desc, ok, why };
          });
          out.push({ stage: id, title: def.title || id, prompt: def.choice.prompt, options: opts });
        }
      } catch (e) { warn('stageChoicesOpen', e); }
      return out;
    },
    answerStageChoice(stageId, optId) {
      try {
        const cfg = this.stageBeatsCfg() || {};
        const st = this.stageBeatsState();
        const rec = st.stages[stageId];
        const def = (cfg.stages || {})[stageId];
        if (!rec || !def || !def.choice) return { ok: false, why: 'no-choice' };
        if (rec.choice !== 'open') return { ok: false, why: 'answered' };
        const opt = (def.choice.options || []).find(o => o.id === optId);
        if (!opt) return { ok: false, why: 'no-option' };
        const fx = opt.effects || {};
        const day = today();
        if ((fx.kcal | 0) > 0) {
          let have = 0; try { have = this.pantryKcal(); } catch (e) { have = 0; }
          if (have < fx.kcal) { this.say(`◈ ${def.title}: the pantry cannot pay ${fx.kcal.toLocaleString()} kcal for that.`); return { ok: false, why: 'pantry' }; }
          this._removePantryKcal(fx.kcal | 0);
        }
        rec.choice = optId; rec.answerDay = day;
        if (fx.roam) st.effects.push({ kind: 'roam', delta: fx.roam | 0, until: day + ((fx.days | 0) || 7), stage: stageId });
        if (fx.ledger) for (const dim of Object.keys(fx.ledger)) { try { this.ledgerAdd(dim, fx.ledger[dim] | 0); } catch (e) { warn('choice ledger', e); } }
        if (fx.rewardMult) for (const h of st.headliners) if (h.stage === stageId && (h.status === 'active' || h.status === 'seeking')) h.mult = fx.rewardMult;
        if (fx.cohortDays && st.cohort && st.cohort.stage === stageId) st.cohort.until += fx.cohortDays | 0;
        this.say(`◈ ${def.title}: ${opt.label.replace(/^\S+\s/, '')}. ${opt.desc}`);
        if (fx.extraHeadliner) {
          let pool = [];
          try { pool = (this.monsterWavePool() || []).filter(m => m && m.waterAffinity !== 'in'); } catch (e) { pool = []; }
          const hl = this._castHeadliner(stageId, def, pool);
          if (hl) {
            if (fx.rewardMult) hl.mult = fx.rewardMult;
            this.say(`🎯 HEADLINER — ${hl.name} is cast too, ${this._stageDirection(hl.tx, hl.ty)}. ${hl.deadline - day} days.`);
          }
        }
        try { if (this.tele) this.tele('stage_choice', { stage: stageId, option: optId, day }); } catch (e) { warn('tele', e); }
        return { ok: true };
      } catch (e) { warn('answerStageChoice', e); return { ok: false, why: 'error' }; }
    },
    stageRoamDelta() {
      try {
        const cfg = this.stageBeatsCfg() || {};
        const lim = (cfg.maxRoamDelta | 0) || 3;
        const day = today();
        let d = 0;
        for (const e of this.stageBeatsState().effects) if (e && e.kind === 'roam' && (e.until == null || e.until >= day)) d += e.delta | 0;
        return Math.max(-lim, Math.min(lim, d));
      } catch (e) { return 0; }
    },
    stageCohortActive() {
      try { const c = this.stageBeatsState().cohort; return c && c.until >= today() ? c : null; } catch (e) { return null; }
    },
    // _stageCohortPick: a cohort kind for a background spawn, unfaced first,
    // only from the live pool. null = no cohort spawn this time.
    _stageCohortPick() {
      const c = this.stageCohortActive();
      if (!c) return null;
      const cfg = this.stageBeatsCfg() || {};
      const share = cfg.cohortShare == null ? 0.5 : cfg.cohortShare;
      if (R() >= share) return null;
      let pool = [];
      try { pool = this.monsterWavePool() || []; } catch (e) { return null; }
      const live = pool.filter(m => m && c.ids.indexOf(m.id) >= 0 && m.waterAffinity !== 'in');
      if (!live.length) return null;
      const faced = this._stageFaced();
      const unf = live.filter(m => !faced[m.id]);
      const from = unf.length ? unf : live;
      return from[Math.floor(R() * from.length)];
    },
    // stageSeasonLedger: the facts the doors read, said aloud. Before the
    // Table can be sat it is "the season's ledger" (no spoilers); after,
    // each earned door's reads with the run's numbers.
    stageSeasonLedger() {
      try {
        const f = (typeof this.tableRunFacts === 'function') ? this.tableRunFacts() : null;
        if (!f) return null;
        // NO SPOILERS: the doors are named only once the Table exists for
        // this run (an invitation with a seat), never by the calendar
        // (the day-90 floor was lifted 2026-11-16).
        const canSit = !!(typeof this.tablePreview === 'function' && this.tablePreview());
        if (!canSit) {
          return `📜 THE SEASON'S LEDGER — the System is pricing Haven on what it did: ${f.monsters} kinds of monster faced, ${f.veterans} living veterans of the Mirror Draft or worse, ${f.people} people at the fire, ${f.shared} times food was shared, ${f.promises} promises kept, ${f.defiance} acts of defiance, ${f.exposures} truths told. What is still to be done will be read too.`;
        }
        const doors = (this.tableEarnedPaths() || []).filter(p => p && p.earned);
        const bits = [];
        for (const p of doors) {
          const reads = this.tableDoorReads(p.id) || [];
          if (!reads.length) continue;
          bits.push(`${p.name}: ` + reads.map(r => `${r.fact} ${r.have} (${r.met ? 'met' : 'needs ' + r.needText})`).join(', '));
        }
        if (!bits.length) return null;
        return `📜 WHAT THE DOORS WILL READ — ${bits.join('; ')}.`;
      } catch (e) { warn('stageSeasonLedger', e); return null; }
    },
    stageBeatsReport() { // wired-exempt: measurement read (scripts/stage-reach.js, the stage test); no game behaviour reads it
      const out = { stages: {}, headliners: 0, slain: 0, lapsed: 0 };
      try {
        const st = this.stageBeatsState();
        const faced = this._stageFaced();
        const killedBy = st.kills || {};
        for (const id of Object.keys(st.stages)) {
          const rec = st.stages[id];
          if (rec.adopted) continue;
          const hls = st.headliners.filter(h => h.stage === id);
          out.stages[id] = {
            day: rec.day,
            offered: hls.length > 0,
            done: hls.some(h => h.status === 'slain'),
            failed: hls.some(h => h.status === 'seeking' || h.status === 'gone'),
            opened: !!(rec.choice && rec.choice !== 'open'),
            choice: rec.choice || null,
            cohortMet: (rec.cohort || []).filter(mid => faced[mid]).length,
            cohortKilled: (rec.cohort || []).filter(mid => killedBy[mid] && killedBy[mid].day >= rec.day).length,
          };
        }
        out.headliners = st.headliners.length;
        out.slain = st.headliners.filter(h => h.status === 'slain').length;
        out.lapsed = st.headliners.filter(h => h.status === 'seeking').length;
      } catch (e) { warn('report', e); }
      return out;
    },
  };
  Object.assign(Game, methods);

  // ---------- wraps (originals always called) ----------
  // Kills by anyone (bearer or villager) arrive here: the headliner is
  // paid on the next dawn tick, once it is also gone from the map.
  if (Game.recordWaveKill && !Game.recordWaveKill.__stageWrapped) {
    const orig = Game.recordWaveKill;
    const w = function (monsterId, killerVid) {
      const r = orig.apply(this, arguments);
      try { const st = this.stageBeatsState(); st.kills[monsterId] = { day: today(), by: killerVid || null }; } catch (e) { warn('recordWaveKill', e); }
      return r;
    };
    w.__stageWrapped = true;
    Game.recordWaveKill = w;
  }
  // The roaming cap carries the answered choices that are still running.
  if (Game.worldMonsterCap && !Game.worldMonsterCap.__stageWrapped) {
    const orig = Game.worldMonsterCap;
    const w = function () {
      const cap = orig.apply(this, arguments);
      let d = 0;
      try { d = this.stageRoamDelta(); } catch (e) { d = 0; }
      return Math.max(1, cap + d);
    };
    w.__stageWrapped = true;
    Game.worldMonsterCap = w;
  }
  // Background spawns: while a cohort is featured, a share of the top-ups
  // are cohort kinds (the same tile picker and spawn path as the original).
  if (Game.maintainWorldMonsters && !Game.maintainWorldMonsters.__stageWrapped) {
    const orig = Game.maintainWorldMonsters;
    const w = function () {
      try {
        if (this.worldMonsters().length < this.worldMonsterCap()) {
          const mdef = this._stageCohortPick();
          if (mdef) {
            const spot = this.pickWorldTile(mdef);
            if (spot) { this.spawnWorldMonster(mdef, spot.x, spot.y, {}); return; }
          }
        }
      } catch (e) { warn('cohort spawn', e); }
      return orig.apply(this, arguments);
    };
    w.__stageWrapped = true;
    Game.maintainWorldMonsters = w;
  }
  if (Game.endDay && !Game.endDay.__stageWrapped) {
    const orig = Game.endDay;
    const w = function () {
      const r = orig.apply(this, arguments);
      try { this.stageBeatsTick(); } catch (e) { warn('endDay', e); }
      return r;
    };
    w.__stageWrapped = true;
    Game.endDay = w;
    Game._stageEndDayWrapped = true;
  }
})();
