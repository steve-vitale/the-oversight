// @ontology
// system: intuitions
// description: Night intuitions (Steve 2026-12-14: "We shouldn't be telling
//   people the exact path available. Make it more cryptic. Vary the lines and
//   make it more cryptic. Feelings and intuition at key upgrade times."). At
//   night the bearer gets a few felt lines drawn from what really changed in
//   them today across the whole progression ladder: track level-ups and the
//   eve of one, a new magic ability, a new synergy, an emerging or deepening
//   god-path lean, the class forming, the god drawing close, worn keepsakes
//   growing, human skills learned. The lines never name a track, path, class,
//   god, number or threshold. Pools are data (src/data/intuitions.json).
// provides:
//   - intuitionSnapshot() -> {day, tracks, levels, abilities, syn, lean, formed, close, ks, skills}: what the bearer is now, read-only
//   - intuitionDayStart() -> the snapshot for today, stored in state.dayStart (taken once a day, at dawn or first read)
//   - intuitionSignals(before?, now?) -> [{kind, key}] what changed today, in data order (no text)
//   - nightIntuitions() -> [{kind, text}] tonight's lines, chosen once a night and saved in state.nightLines; a quiet line when nothing changed
// rules:
//   - cryptic: no line names a track, path, class, god, number or threshold (data review + test-intuitions.js)
//   - real_signals: every line answers a measured change between today's dawn snapshot and now (code: intuitionSignals)
//   - varied: the last `memory` lines used are skipped, so nights do not repeat (code: pick)
//   - one_bearer: a mantle pass retakes the snapshot for the successor (code: playerDeath wrap)
//   - stable: tonight's lines are saved with the signals they answer; a reload or rerender shows the same lines, and only a new change tonight chooses again (code: nightIntuitions)
//   - knowledge_only: god closeness uses godhoodCloseness().close, which is itself knowledge-gated (class named, build most of the way)
// consumes:
//   - Game.playerTracks, trackThresholds, trackLevelFor, godpathLean, wornKeepsakes, keepsakeLevel, state.scholar.abilities/activeSynergies, state.codex.skills, Scattering.Godhood.godhoods/godhoodCloseness, Game.data.intuitions, Game.endDay
(function () {
  'use strict';
  const S = globalThis.Scattering = globalThis.Scattering || {};
  const Game = S.Game;
  if (!Game) return;
  const warn = (where, e) => console.warn('[intuitions] ' + where, e);

  const FALLBACK = { max: 3, memory: 24, nearShare: 0.2, keepsakeNear: 3, order: [], pools: { quiet: ['You sleep.'] } };
  const cfg = () => (Game.data && Game.data.intuitions) || FALLBACK;

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function ksKey(it) { return String(it.uid || it.instanceId || it.itemId || it.id || it.name); }
  function ksName(it) {
    if (it.name) return it.name;
    const id = it.itemId || it.id;
    const d = ((Game.data && Game.data.items) || []).find(x => x.id === id);
    return (d && d.name) || 'The keepsake';
  }

  function godClose(sch, day) {
    try {
      const GH = S.Godhood;
      if (!GH || !GH.godhoods || !GH.godhoodCloseness) return null;
      for (const gh of GH.godhoods()) {
        const c = GH.godhoodCloseness(sch, gh, day);
        if (c && c.close && !c.complete) return gh.path || '_any';
      }
    } catch (e) { warn('godClose', e); }
    return null;
  }

  const methods = {
    intuitionSnapshot() {
      const st = this.state || {}, sch = st.scholar || {};
      const day = sch.day || st.day || 0;
      const out = { day, tracks: {}, levels: {}, abilities: [], syn: 0, lean: null, formed: false, close: null, ks: {}, ksBond: {}, skills: 0 };
      try {
        const t = this.playerTracks ? this.playerTracks() : (sch.tracks || {});
        for (const k of Object.keys(t)) { const xp = (t[k] && t[k].xp) || 0; out.tracks[k] = xp; out.levels[k] = this.trackLevelFor ? this.trackLevelFor(xp) : 0; }
      } catch (e) { warn('tracks', e); }
      out.abilities = (sch.abilities || []).map(a => (a && (a.evolvedFrom || a.id)) || a).filter(Boolean).map(String);
      out.syn = (sch.activeSynergies || []).length;
      try { const l = this.godpathLean && this.godpathLean('player'); if (l) { out.lean = l.path; out.formed = !!l.formed; } } catch (e) { warn('lean', e); }
      out.close = godClose(sch, day);
      try {
        for (const it of (this.wornKeepsakes ? this.wornKeepsakes() : [])) { const k = ksKey(it); out.ks[k] = this.keepsakeLevel(it); out.ksBond[k] = it.bond || 0; }
      } catch (e) { warn('keepsakes', e); }
      try { const sk = ((st.codex || {}).skills) || {}; for (const k of Object.keys(sk)) out.skills += (sk[k] && sk[k].level) || 1; } catch (e) { warn('skills', e); }
      return out;
    },

    intuitionDayStart() {
      const st = this.state; if (!st) return null;
      const day = (st.scholar || {}).day || st.day || 0;
      if (!st.dayStart || st.dayStart.day !== day) st.dayStart = this.intuitionSnapshot();
      return st.dayStart;
    },

    intuitionSignals(before, now) {
      const b = before || this.intuitionDayStart() || {};
      const n = now || this.intuitionSnapshot();
      const C = cfg(), sig = [];
      const add = (kind, key) => sig.push({ kind, key: key || null });
      // The god is felt only after the class has formed: lean, then class, then god.
      if (n.formed && n.close && n.close !== b.close) add('god_close', n.close);
      if (n.formed && !b.formed) add('class_formed', n.lean);
      const newAbility = n.abilities.some(id => !(b.abilities || []).includes(id));
      if (n.lean && n.lean !== b.lean && !n.formed) add('lean_new', n.lean);
      if (n.syn > (b.syn || 0)) add('synergy');
      if (newAbility) add('ability');
      const thr = this.trackThresholds ? this.trackThresholds() : [];
      for (const k of Object.keys(n.tracks)) {
        const gained = n.tracks[k] - ((b.tracks || {})[k] || 0);
        if (n.levels[k] > ((b.levels || {})[k] || 0)) { add('track_up', k); continue; }
        if (gained <= 0) continue;
        const lv = n.levels[k], next = thr[lv], prev = lv ? thr[lv - 1] : 0;
        if (next == null) continue;
        if (next - n.tracks[k] <= Math.max(1, Math.ceil((C.nearShare || 0.2) * (next - prev)))) add('track_near', k);
      }
      const L = (this.data && this.data.keepsakes && this.data.keepsakes.levels) || [0, 10, 25, 50];
      for (const k of Object.keys(n.ks)) {
        const was = (b.ks || {})[k];
        if (was != null && n.ks[k] > was) { add('keepsake_up', k); continue; }
        const next = L[n.ks[k] + 1];
        if (next != null && n.ksBond[k] > ((b.ksBond || {})[k] || 0) && next - n.ksBond[k] <= (C.keepsakeNear || 3)) add('keepsake_near', k);
      }
      if (n.lean && n.lean === b.lean && newAbility && !n.formed) add('lean_deeper', n.lean);
      if (n.skills > (b.skills || 0)) add('skill');
      const order = C.order || [];
      return sig.sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind));
    },

    nightIntuitions() {
      const st = this.state; if (!st) return [];
      const day = (st.scholar || {}).day || st.day || 0;
      const n = this.intuitionSnapshot();
      const signals = this.intuitionSignals(null, n);
      const sigKey = signals.map(x => x.kind + ':' + (x.key || '')).join('|');
      const seen = st.intuitionsSeen = Array.isArray(st.intuitionsSeen) ? st.intuitionsSeen : [];
      if (st.nightLines && st.nightLines.day === day) {
        if (st.nightLines.sig === sigKey) return st.nightLines.lines;
        // More happened since the fire ("Not yet"): choose again, and give
        // back the lines this night already used.
        for (const l of st.nightLines.lines) { const i = seen.lastIndexOf(l.text); if (i >= 0) seen.splice(i, 1); }
      }
      const C = cfg(), pools = C.pools || {};
      const who = String(((st.scholar || {}).name) || '') + '|' + String(st.seed || '');
      const pick = (kind, key) => {
        const raw = pools[kind];
        let pool = Array.isArray(raw) ? raw : raw ? (raw[key] || raw._any || []) : [];
        if (raw && !Array.isArray(raw) && raw._any && raw[key]) pool = raw[key].concat(raw._any);
        if (!pool.length) return null;
        const start = hash(who + '|' + day + '|' + kind + '|' + key) % pool.length;
        for (let i = 0; i < pool.length; i++) {
          const line = pool[(start + i) % pool.length];
          if (!seen.includes(line)) return line;
        }
        return pool[start];
      };
      const lines = [];
      const ksByKey = {};
      try { for (const it of (this.wornKeepsakes ? this.wornKeepsakes() : [])) ksByKey[ksKey(it)] = it; } catch (e) { warn('ks names', e); }
      const kinds = new Set();
      for (const s of signals) {
        if (lines.length >= (C.max || 3)) break;
        // one line per kind a night: three keepsakes warming is one feeling
        if (kinds.has(s.kind)) continue;
        let text = pick(s.kind, s.key);
        if (!text) continue;
        if (text.includes('{item}')) {
          const it = ksByKey[s.key];
          text = text.replace(/\{item\}/g, it ? ksName(it) : 'The keepsake');
        }
        kinds.add(s.kind);
        lines.push({ kind: s.kind, text });
      }
      if (!lines.length) { const q = pick('quiet', ''); if (q) lines.push({ kind: 'quiet', text: q }); }
      for (const l of lines) { seen.push(l.text); }
      while (seen.length > (C.memory || 24)) seen.shift();
      st.nightLines = { day, sig: sigKey, lines };
      return lines;
    },
  };
  Object.assign(Game, methods);

  // A new day's snapshot is taken at dawn, so the night compares a whole day.
  const _ed = Game.endDay;
  if (typeof _ed === 'function') {
    Game.endDay = function () {
      const r = _ed.apply(this, arguments);
      try { this.intuitionDayStart(); } catch (e) { warn('dawn snapshot', e); }
      return r;
    };
  }

  // A new bearer has a new day: what Kazimierz feels tonight is measured
  // from the moment they stepped up, never from the dead bearer's dawn.
  const _pd = Game.playerDeath;
  if (typeof _pd === 'function') {
    Game.playerDeath = function () {
      const before = this.lineage ? this.lineage().length : 0;
      const r = _pd.apply(this, arguments);
      try {
        if (this.lineage && this.lineage().length > before && this.state) {
          this.state.dayStart = this.intuitionSnapshot();
          this.state.nightLines = null;
        }
      } catch (e) { warn('new bearer snapshot', e); }
      return r;
    };
  }
})();
