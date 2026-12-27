// @ontology
// system: game-state
// description: State factories, versioned save/load. Village / scholars / Codex / run are independent so one can reset cleanly.
// provides:
//   - SAVE_VERSION (code: state.js)
//   - newVillage()
//   - newScholar(villagerId)
//   - newCodex()
//   - newState()
//   - saveKey(state)
//   - save(state) -> true | 'tombstoned' | 'stale' | false: honest save status; false on quota/blocked/unserializable, 'tombstoned' when the run's key was wiped (break-it 2026-10-09 r5), 'stale' when another tab saved this run newer (cross-tab overwrite refused, break-it 2026-10-09 r7)
//   - listSaves(opts): opts.includeStale surfaces version-mismatched saves with no migration path flagged {stale:true} (break-it 2026-10-09); self-heals a corrupt/missing index by adopting orphaned blobs from disk (break-it 2026-10-09 r7)
//   - load(key): refuses tombstoned keys; runs registered migrations for old versions (break-it 2026-10-09 r7)
//   - wipe(key, reason?): leaves a per-key tombstone so a wiped run stays dead (break-it 2026-10-09 r5)
//   - wipeAll(): tombstones every removed key — a stale tab's autosave can't resurrect wiped runs (break-it 2026-10-09 r7)
//   - quarantineKey(key): move corrupt save data to a capped dated quarantine key; writes a one-shot player notice + a restore manifest (break-it 2026-10-09 r7)
//   - takeQuarantineNotice(): one-shot {key, at} for the title screen toast (break-it 2026-10-09 r7)
//   - listQuarantines(): restorable snapshots [{qkey, origKey, at}] (break-it 2026-10-09 r7)
//   - restoreQuarantine(qkey) -> true | 'occupied' | 'corrupt' | 'unusable' | false (break-it 2026-10-09 r7; 'unusable' added break-it persistence r1 2026-10-10: parseable but never-loadable snapshots refuse instead of lying "restored")
//   - dropEarlierCopies(): a new run begins; other runs' spare copies go, but never one that is all that is left of a run (w16 2026-12-25)
//   - copiesWaiting() -> bool: a save cannot be read and its earlier copy lies in farCopy.js, not brought back yet; recallCopies() -> Promise brings it back (w16 2026-12-25)
//   - copyFailures() -> {failed, fellBack, faults, last}: what went wrong with earlier copies since the game was opened, counted apart from the saves themselves (w16 2026-12-27)
//   - noteSave(state, result) -> null | {key, why, saved, reached}: what the last save attempt left unsaved, written down so the title can say it after a reload (w16 2026-12-25)
//   - unsavedNote(): that note from storage, or null
//   - MIGRATIONS: {targetVersion: (state)=>state} forward-migration registry; the runner owns version stamping, fns must not set version (break-it 2026-10-09 r7)
//   - migrateSave(state): run registered migrations forward; null when no path or version > SAVE_VERSION (break-it 2026-10-09 r7)
//   - hasMigrationPath(fromVersion): dry-run path check, no mutation (break-it 2026-10-09 r7)
// rules:
//   - save_honest_status: save() returns false on any failure; callers (autosave) surface it, never mistake silence for success (code: save, break-it 2026-10-09)
//   - corrupt_quarantined: unparseable save data moves to a capped dated quarantine key before pruning — never destroyed on sight (code: quarantineKey, break-it 2026-10-09)
//   - stale_version_visible: version-mismatched saves with no migration path are kept and surfaced flagged, never silently hidden (code: listSaves, break-it 2026-10-09)
//   - dead_runs_stay_dead: wipe() leaves a per-key tombstone; save() refuses tombstoned keys with a distinct 'tombstoned' signal (never the quota-false), so a stale tab's autosave can't resurrect a wiped run; load() refuses them too (code: save/wipe/load, break-it 2026-10-09 r5, read-path break-it 2026-10-09 r7); wipeAll() tombstones every key it removes (code: wipeAll, break-it 2026-10-09 r7)
//   - stale_tab_refused: a monotonic saveSeq detects cross-tab races — a tab whose in-memory copy is older than the disk blob gets 'stale' and no write, never a silent last-write-wins (code: save, break-it 2026-10-09 r7)
//   - index_self_healing: the index is a cache, not truth — listSaves() adopts orphaned save blobs from disk when the index is corrupt or incomplete (code: listSaves, break-it 2026-10-09 r7)
//   - quarantine_recoverable: quarantines write a one-shot player notice (title screen toast) and a restore manifest (debug panel) — "preserved for recovery" is reachable, not a black hole (code: quarantineKey/takeQuarantineNotice/listQuarantines/restoreQuarantine, break-it 2026-10-09 r7)
//   - earlier_copy: save() keeps the save before this one, whole and committed, in one copy per run. It is used only when the current save cannot be read, never after the run was wiped, and it never costs the current save its room: with storage full the copy goes first (code: keepEarlierCopy/earlierCopy/putMakingRoom, w16 2026-12-25; the rotation lost in cda7946083)
//   - copy_fails_alone: once the save and its index are written save() is true, whatever becomes of the earlier copy; a missing or throwing farCopy.js falls back to the small store, is warned of (GP.warn) and counted (copyFailures), and never stops wipe() from leaving its tombstone (code: far, keepEarlierCopy, copyFailed, w16 2026-12-27)
//   - unsaved_said: a save that fails is said at once and until one succeeds; the note of it has its room kept beforehand, so a full store can still hold it (code: noteSave/unsavedNote, w16 2026-12-25)
//   - migrate_forward: old versions upgrade through the registered MIGRATIONS map on load and on save; versions with no path stay stale-surfaced (never destroyed, never silently loaded); future versions refuse (code: migrateSave/hasMigrationPath/load, break-it 2026-10-09 r7)
// consumes:
//   - (none documented)
/* Game state: factory, save/load (versioned), sub-objects separable.
   Village / scholars / Codex / run are independent so one can reset cleanly. */
(function (global) {
  'use strict';
  const SAVE_KEY = 'scattering-save-v1';
  const SAVE_VERSION = 1;

  function newVillage() {
    return {
      name: 'Haven', day: 1, season: 'spring',
      // Starting pantry: RNG, scaled for 12 people. 1.5-3 days of food (36k-72k kcal).
      // Set properly in newGame (this is just the template).
      pantryKcal: 36000, waterL: 12, morale: 'steady',
      villagers: [], // villager ids (living)
      fallen: [],    // {villagerId, name, day, cause} — remembered; name is the
                     // knowledge-gated firstRef frozen at death ("if you don't
                     // know, it doesn't show")
      favor: 0,
    };
  }

  function newScholar(villagerId) {
    return {
      villagerId, day: 1, ap: 4, integration: 5, lastIntegration: 0,
      health: 100, kcal: 2200, hydration: 100, energy: 100,
      abilities: [], // ability ids (max 6)
      relics: [],    // {itemId, bond}
      injuries: [],
      position: { region: null, x: 0, y: 0 },
      inventory: [], // {plantId|itemId, qty, spoilageDay}
      prepStash: [], // the kitchen counter: unprocessed hauls awaiting prep, with spoilage clocks
      // BETTER HUMAN (Steve 2026-10-05): five human stats, separate from alien
      // abilities. You get better at being human by DOING human things —
      // practice, not XP allocation. Background sets the starting point.
      stats: { str: 5, end: 5, per: 5, agi: 5, pre: 5 },
      practice: {}, // {stat: count} — meaningful reps toward the next point
      passives: {}, // {passiveId: tier} — earned skills, 3 tiers each
    };
  }

  function newCodex() {
    return { plants: {}, monsters: {}, recipes: {}, terrain: {}, skills: {}, trees: {}, abilities: {} };
    // RECIPE KNOWLEDGE (fix 2026-10-09): recipes was briefly initialized as
    // an array — named props don't survive JSON.stringify, so recipe
    // knowledge silently wiped on every save/load. It's a string-keyed object.
    // plants: {plantId: {identifiedDay, survivedEating: bool, notes}}
    // trees: {species: {level, learnedDay}} — tree species knowledge (Steve 2026-10-05)
    // skills: {skillId: {level, learnedDay, via}} — knowledge about ANYTHING, not just plants
    // abilities: {abilityId: {level: 1-3, seenDay, sources: []}} — GODHOOD REWORK
    //   (Steve 2026-10-13): diegetic ability knowledge. L1 heard-of (gossip/
    //   System mention), L2 seen (witnessed use / mentor), L3 understood
    //   (personal use / deep study — reveals synergy links). Never a wiki:
    //   only discovered entries exist.
  }

  function newState() {
    return { version: SAVE_VERSION, village: newVillage(), scholar: null, codex: newCodex(), run: null };
  }

  // Multiple saves: one per run. Key = villager + started timestamp.
  // Dead runs are wiped. Living runs persist until you start a new one (or delete).
  // runKey: the key is STABLE for the whole run. The mantle can pass to a new
  // villager mid-run (playerDeath) — without a stable key the save would fork
  // into a second keyed save and orphan the first (break-it persistence 2026-10-08).
  function saveKey(state) {
    if (state.runKey) return state.runKey;
    const vid = state.villagerId || state.scholar && state.scholar.villagerId || 'unknown';
    const started = state.startedAt || Date.now();
    return `scattering-save-v1-${vid}-${started}`;
  }
  // MIGRATIONS (break-it persistence r7 2026-10-09): forward-migration
  // registry. ARCHITECTURE.md claimed "state.js migrates old versions
  // forward" — no migration code existed, so a SAVE_VERSION bump bricked
  // every save permanently (stale forever, Delete the only option). Now the
  // path is real: register MIGRATIONS[targetVersion] = (state) => state.
  // CONTRACT: the function transforms the state IN PLACE (or returns a
  // replacement object) but MUST NOT set version itself — the runner stamps
  // version after each step. A throwing migration is a failed migration
  // (refuse, never half-upgrade).
  const MIGRATIONS = {};
  function hasMigrationPath(fromV) {
    // dry-run: does a registered chain exist from fromV to SAVE_VERSION?
    // No mutation — safe for listSaves() to call per entry.
    if (fromV === SAVE_VERSION) return true;
    if (typeof fromV !== 'number' || fromV > SAVE_VERSION) return false;
    let v = fromV, guard = 0;
    while (v < SAVE_VERSION && guard++ < 20) {
      if (typeof MIGRATIONS[v + 1] !== 'function') return false;
      v++;
    }
    return v === SAVE_VERSION;
  }
  function migrateSave(s) {
    if (!s || typeof s !== 'object') return null;
    if (s.version === SAVE_VERSION) return s;
    // unknown/future version: refuse (never corrupt, never guess)
    if (typeof s.version !== 'number' || s.version > SAVE_VERSION) return null;
    let guard = 0;
    while (s.version < SAVE_VERSION && guard++ < 20) {
      const fn = MIGRATIONS[s.version + 1];
      if (typeof fn !== 'function') return null; // no path: refuse
      try {
        const out = fn(s);
        if (out && typeof out === 'object') s = out;
      } catch (e) { return null; } // throwing migration = failed migration
      if (typeof s.version !== 'number') return null;
      s.version = s.version + 1; // the runner owns version stamping
    }
    return s.version === SAVE_VERSION ? s : null;
  }
  // ---------- THE SAVE BEFORE THIS ONE (w16 2026-12-25) ----------
  // A save that cannot be read used to cost the whole run. On 2026-10-07 the
  // game got rotating copies; the same day cda7946083, made from an old copy
  // of the code, dropped them. This is one copy: the bytes of the last
  // committed save, kept when the next one replaces it. Saves are only written
  // whole (timeSettlement), so a copy is never the middle of a night.
  // It is not an undo: nothing reads it while the current save can be read,
  // and wipe() (a death, a win, a delete) and a new run remove it.
  const COPY_PREFIX = 'scattering-earlier-save-';
  function copyKey(key) { return COPY_PREFIX + key; }
  function parseSave(raw) {
    try { const s = JSON.parse(raw); return s && typeof s === 'object' ? s : null; } catch (e) { return null; }
  }
  // What a stored save is, without its contents. A late run's save is 2 MB and
  // one save looked at it four times over; the same bytes are read only once.
  const _glanced = new Map();
  function glance(key, raw) {
    if (raw === null) return null;
    const seen = _glanced.get(key);
    return seen && seen.raw === raw ? seen.is : keepGlance(key, raw, parseSave(raw));
  }
  function keepGlance(key, raw, s) {
    const is = s && { version: s.version, saveSeq: s.saveSeq, village: !!s.village, scholar: s.scholar ? { day: s.scholar.day } : null, run: s.run ? { map: !!s.run.map } : null };
    _glanced.set(key, { raw, is });
    return is;
  }
  // Everything Game.load needs before it will open an expedition.
  function isWhole(s) {
    return !!(s && hasMigrationPath(s.version) && s.village && s.scholar && s.run && s.run.map);
  }
  // Damaged: bytes that are not a save, or a save with a part missing. A save
  // from a newer or unsupported version is not damaged, only unreadable here:
  // it is left alone and never answered with an earlier copy.
  function isDamaged(s) {
    return !s || typeof s.version !== 'number' || (hasMigrationPath(s.version) && !isWhole(s));
  }
  function earlierCopy(key) {
    try {
      if (isTombstoned(key)) return null;
      const near = localStorage.getItem(copyKey(key)), t = ticketOf(near);
      const s = parseSave(t ? far('held', key, t.far) : near);
      return isWhole(s) ? s : null;
    } catch (e) { return null; }
  }
  // Where there is IndexedDB the copy lies there (farCopy.js) and this key holds
  // only its ticket. No ticket, no copy: dropping it ends the copy at once.
  const S = () => global.Scattering;
  // THE COPY FAILS BY ITSELF (the lead, w16 2026-12-27). Whatever happens to
  // the earlier copy, the save beside it is judged on its own: save() says
  // whether the save is written, wipe() still marks a run dead. The copy's own
  // failures are warned of and counted here, never in the saved state.
  // failed: a save after which its copy lies nowhere. fellBack: the larger
  // store did not take it and the small one did. faults: any other call.
  const _copyFail = { failed: 0, fellBack: 0, faults: 0, last: null };
  function copyFailures() { return Object.assign({}, _copyFail); }
  function copyFailed(kind, what, e) {
    _copyFail[kind]++;
    _copyFail.last = { kind, what, why: (e && e.message) || null, at: Date.now() };
    const gp = S().Godpath, say = '[save] ' + what + ' (the save itself is separate)';
    if (gp && gp.warn) gp.warn(say, e); // once each
    else if (!_copyWarned[what]) { _copyWarned[what] = true; console.warn(say + ': ' + (e && e.message)); }
  }
  const _copyWarned = {}; // once a session: a full phone would say it at every save
  // far(op, ...): farCopy.js, or undefined where it is missing or broken.
  function far(op, ...args) {
    try { return S().farCopy[op](...args); }
    catch (e) { copyFailed(op === 'keep' ? 'fellBack' : 'faults', 'the larger store for the earlier copy is broken', e); return undefined; }
  }
  function ticketOf(near) {
    if (!near || near.length > 200) return null;
    const t = parseSave(near);
    return t && t.far ? t : null;
  }
  function dropCopy(copy) {
    localStorage.removeItem(copy);
    far('forget', copy.slice(COPY_PREFIX.length));
  }
  // The save cannot be read, and its copy has not been brought back to look at.
  function isWaiting(key) {
    const t = ticketOf(localStorage.getItem(copyKey(key)));
    return !!t && !isTombstoned(key) && isDamaged(glance(key, localStorage.getItem(key))) && far('held', key, t.far) === undefined;
  }
  function waitingCopies() {
    const w = {};
    for (const c of copyKeys()) { const k = c.slice(COPY_PREFIX.length); if (isWaiting(k)) w[k] = ticketOf(localStorage.getItem(c)).far; }
    return w;
  }
  function copiesWaiting() { try { return Object.keys(waitingCopies()).length > 0; } catch (e) { return false; } }
  function recallCopies() { return Promise.resolve(far('recall', waitingCopies())); }
  // One dash or picture anywhere makes a browser free to hold the whole save at
  // two bytes a letter, so those are written as \u codes. It reads back the same.
  function plain(json) { return json.replace(/[^\x00-\xff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')); }
  // The copy to go on from, or null while the current save can be read.
  function standIn(key) {
    const raw = localStorage.getItem(key);
    if (raw !== null && !isDamaged(glance(key, raw))) return null;
    return earlierCopy(key);
  }
  // No storage at all (a sim, a script) holds nothing and has nothing to report.
  // A phone that refuses throws here instead, and that is still reported.
  function noStorage() { return typeof localStorage === 'undefined'; }
  // Not there, switched off or blocked: it cannot even be read. That is not a
  // full phone, whose storage reads well and only refuses the write.
  function isBlocked() { try { localStorage.getItem(UNSAVED); return false; } catch (e) { return true; } }
  function copyKeys() {
    const found = [];
    if (noStorage()) return found;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(COPY_PREFIX) === 0) found.push(k);
    }
    return found;
  }
  // A spare can go. A copy standing in for a save that cannot be read is not a
  // spare: it is all that is left of that run, and only the player ends it.
  function isSpare(copy) { const key = copy.slice(COPY_PREFIX.length); return !isWaiting(key) && !standIn(key); }
  // The current save always comes first. When storage is full, spare copies
  // go, other runs' before this one's; if that is still not enough they are
  // put back and the failure is reported as it always was.
  function putMakingRoom(k, v, key) {
    let failure;
    try { localStorage.setItem(k, v); return; } catch (e) { failure = e; }
    const own = copyKey(key), dropped = [];
    for (const c of copyKeys().filter(x => x !== own && isSpare(x)).concat(own)) {
      const held = localStorage.getItem(c);
      if (held === null || ticketOf(held)) continue; // a ticket takes no room
      dropped.push([c, held]);
      localStorage.removeItem(c);
      try { localStorage.setItem(k, v); return; } catch (e) { failure = e; }
    }
    for (const [c, held] of dropped) {
      try { localStorage.setItem(c, held); } catch (e) { copyFailed('failed', 'an earlier copy could not be put back', e); }
    }
    throw failure;
  }
  // Last, after the save and its index are written: no room for the copy never
  // costs anything else. An older copy, if there is one, stays.
  function keepEarlierCopy(key, raw, was) {
    if (raw === null || !isWhole(was)) return;
    try {
      const near = () => { try { localStorage.setItem(copyKey(key), raw); return true; } catch (e) { copyFailed('failed', 'no room to keep the save before this one', e); return false; } };
      const t = ticketOf(localStorage.getItem(copyKey(key))), ticket = t ? t.far : Date.now().toString(36) + key.length + (was.saveSeq || 0);
      const trying = far('keep', key, raw, ticket, kept => {
        if (!kept) { if (near()) copyFailed('fellBack', 'the larger store did not take the earlier copy', null); return; }
        try { localStorage.setItem(copyKey(key), JSON.stringify({ far: ticket, saveSeq: was.saveSeq || 0 })); }
        catch (e) { copyFailed('failed', 'no room for the ticket of the earlier copy', e); }
      });
      if (!trying) near();
    } catch (e) { copyFailed('failed', 'the save before this one could not be kept', e); }
  }
  // A new run begins: only the run being played keeps a spare.
  function dropEarlierCopies() {
    try { for (const k of copyKeys()) if (isSpare(k)) dropCopy(k); }
    catch (e) { console.warn('[save] dropEarlierCopies: ' + (e && e.message)); }
  }
  // ---------- PLAY THAT WAS NOT SAVED (w16 2026-12-25) ----------
  // A full store must still be able to say so after a reload. Each good save
  // keeps this little room; a failed one writes the note into it.
  const UNSAVED = 'scattering-unsaved', ROOM = ' '.repeat(240);
  function unsavedNote() {
    try { return parseSave(localStorage.getItem(UNSAVED)); } catch (e) { return null; }
  }
  function dropUnsavedNote(key) {
    const n = unsavedNote();
    if (n && (!key || n.key === key)) localStorage.removeItem(UNSAVED);
  }
  function noteSave(state, result) {
    if (!state) return null;
    if (result !== true && result !== false && result !== 'settlement_failed') return result === 'stale' || result === 'tombstoned' ? { key: state.runKey, why: result } : null;
    try {
      const held = localStorage.getItem(UNSAVED), note = parseSave(held);
      if (result === true) {
        if (held !== ROOM && !(note && note.key !== state.runKey)) localStorage.setItem(UNSAVED, ROOM);
        return null;
      }
    } catch (e) { if (result === true) return null; }
    const n = { key: state.runKey, why: result !== false ? result : isBlocked() ? 'blocked' : 'room', saved: null, reached: state.scholar.day };
    // Blocked part way through a run: what was saved before may still be there, unread.
    if (n.why === 'blocked') n.savedBefore = (state.saveSeq || 0) > 0;
    try {
      if (noStorage()) return n; // still told; there is no title to write it down for
      const kept = glance(state.runKey, localStorage.getItem(state.runKey));
      if (isWhole(kept)) n.saved = kept.scholar.day;
      localStorage.setItem(UNSAVED, JSON.stringify(n));
    } catch (e) { warnUnsaved(e); }
    return n;
  }
  let _unsavedWarned = false;
  function warnUnsaved(e) {
    if (_unsavedWarned) return;
    _unsavedWarned = true;
    console.warn('[save] the failed save could not be written down for the title: ' + (e && e.message));
  }
  function save(state) {
    // SAVE STATUS (break-it persistence 2026-10-09): returns true when the
    // save (and index) actually persisted, false on ANY failure (quota,
    // blocked storage, unserializable state). Callers must not mistake a
    // silent no-op for success — the autosave surfaces false to the player.
    // TOMBSTONE (break-it persistence r5 2026-10-09): returns the string
    // 'tombstoned' when this run's key was wiped (death/win/delete, possibly
    // in another tab). A stale tab's autosave must not re-create a dead run —
    // the exact two-tab resurrection of the class pass 2 killed single-tab.
    // Checked before any write; 'tombstoned' is deliberately distinct from
    // the quota-false so the UI can say so honestly.
    // CROSS-TAB STALENESS (break-it persistence r7 2026-10-09): a monotonic
    // saveSeq detects the two-tabs-one-run race. If the disk blob is newer
    // than this tab's in-memory copy, writing would silently destroy the
    // other tab's progress (last-write-wins). Refuse with a distinct 'stale'
    // signal instead — the autosave toasts it honestly. The player closes
    // the other tab and reloads here to keep playing.
    // MIGRATE-ON-SAVE (break-it persistence r7 2026-10-09): an old-version
    // in-memory state (stale tab across a version bump) upgrades through
    // registered migrations before writing, so blobs are always current.
    try {
      if (!state.startedAt) state.startedAt = Date.now();
      // pin the key on first save so it can't drift mid-run (mantle transfer)
      if (!state.runKey) state.runKey = saveKey(state);
      const key = saveKey(state);
      if (isTombstoned(key)) return 'tombstoned';
      if (state.version !== SAVE_VERSION) {
        const m = migrateSave(state);
        if (m && m !== state) {
          for (const k of Object.keys(state)) delete state[k];
          Object.assign(state, m);
        }
      }
      const raw = localStorage.getItem(key), was = glance(key, raw);
      const copy = standIn(key); // only when the save on disk cannot be read
      const diskSeq = ((copy || was || ticketOf(localStorage.getItem(copyKey(key)))) || {}).saveSeq || 0;
      // A damaged save is set aside before it is written over (if there is room).
      if (raw !== null && (copy || !was)) quarantineKey(key, true);
      const memSeq = state.saveSeq || 0;
      if (diskSeq > memSeq) return 'stale';
      state.saveSeq = Math.max(diskSeq, memSeq) + 1;
      const json = plain(JSON.stringify(state));
      putMakingRoom(key, json, key);
      keepGlance(key, json, state);
      // upsert the index every save: name, day, last-played stay fresh.
      // includeStale: rebuilding from the default list would silently drop
      // version-mismatched entries from the index (break-it 2026-10-09).
      const idx = listSaves({ includeStale: true }).filter(i => i.key !== key);
      const rc = (state.village && state.village.rosterChars) || {};
      // HONEST INDEX (break-it persistence 2026-10-08): the entry must name the
      // CURRENT bearer, not whoever started the run — state.villagerId is synced
      // to the live villager by Game.save(); the scholar record lags by design.
      const liveVid = state.villagerId || (state.scholar && state.scholar.villagerId);
      const char = rc[liveVid] || {};
      idx.push({
        key,
        runName: state.runName || null,
        villagerId: liveVid,
        villagerName: char.name || null,
        day: state.scholar && state.scholar.day,
        location: state.saveLocationName || state.startLocationName || null,
        startedAt: state.startedAt,
        lastPlayed: Date.now(),
      });
      idx.sort((a, b) => (b.lastPlayed || 0) - (a.lastPlayed || 0));
      putMakingRoom('scattering-saves-index', JSON.stringify(idx), key);
      keepEarlierCopy(key, raw, was);
      return true;
    } catch (e) { /* storage full/blocked/unserializable */ return false; }
  }
  // Tombstone: a wiped save stays dead. Written by wipe() for keys that
  // actually existed; read by save(). Per-runKey, so new runs (new keys)
  // are never blocked. Capped at 100, oldest pruned — tombstones are bytes,
  // but bytes accumulate over a long season of dead runs.
  const TOMBSTONE_PREFIX = 'scattering-save-tombstone-';
  function tombstoneKey(key) { return TOMBSTONE_PREFIX + key; }
  function isTombstoned(key) {
    try { return localStorage.getItem(tombstoneKey(key)) !== null; } catch (e) { return false; }
  }
  function writeTombstone(key, reason) {
    try {
      if (!key) return;
      localStorage.setItem(tombstoneKey(key), JSON.stringify({ t: Date.now(), reason: reason || 'wiped' }));
      const tk = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf(TOMBSTONE_PREFIX) === 0) tk.push(k);
        }
      } catch (e2) {}
      if (tk.length > 100) {
        const aged = tk.map(k => {
          let t = 0;
          try { t = (JSON.parse(localStorage.getItem(k)) || {}).t || 0; } catch (e3) {}
          return { k, t };
        });
        aged.sort((a, b) => a.t - b.t);
        for (const e of aged.slice(0, aged.length - 100)) { try { localStorage.removeItem(e.k); } catch (e4) {} }
      }
    } catch (e) {}
  }
  // Quarantine: preserve corrupt save data under a capped, dated key instead
  // of destroying it. A future migrator (or a human) can still recover it.
  const QUARANTINE_MANIFEST = 'scattering-save-quarantine-manifest';
  const QUARANTINE_NOTICE = 'scattering-save-quarantine-notice';
  function forgetLastAside(key) {
    const m = parseSave(localStorage.getItem(QUARANTINE_MANIFEST)), old = Object.keys(m || {}).filter(q => m[q].origKey === key && m[q].last);
    for (const q of old) delete m[q].last;
    if (old.length) localStorage.setItem(QUARANTINE_MANIFEST, JSON.stringify(m));
  }
  function quarantineKey(key, quiet) {
    try {
      const d = localStorage.getItem(key);
      if (d === null) return;
      forgetLastAside(key); // what was set aside before belongs to older damage
      // An empty save holds nothing to set aside, but the player is still told.
      if (d === '') {
        localStorage.removeItem(key);
        if (!quiet) localStorage.setItem(QUARANTINE_NOTICE, JSON.stringify({ key: key, at: Date.now(), empty: true }));
        return;
      }
      // RANDOM SUFFIX (break-it persistence r5 2026-10-09): the old
      // Date.now()-only stamp collided when two quarantines landed in the
      // same millisecond — the second silently overwrote the first and one
      // snapshot of corrupt data was lost, defeating the quarantine.
      const stamp = Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      const qk = 'scattering-save-quarantine-' + key + '-' + stamp;
      localStorage.setItem(qk, d);
      localStorage.removeItem(key);
      // NOTICE + MANIFEST (break-it persistence r7 2026-10-09): quarantines
      // were a black hole — the expedition vanished with no word to the
      // player, and nothing could ever read the data back, so "preserved for
      // recovery" was unreachable. The one-shot notice lets the title screen
      // say so honestly; the manifest makes snapshots restorable (debug
      // panel). Neither resurrects anything by itself.
      try {
        let m = {};
        try { m = JSON.parse(localStorage.getItem(QUARANTINE_MANIFEST) || '{}'); } catch (e) {}
        m[qk] = { origKey: key, at: Date.now(), last: true };
        localStorage.setItem(QUARANTINE_MANIFEST, JSON.stringify(m));
        // quiet: save() setting damaged bytes aside in a run that lost nothing
        if (!quiet) localStorage.setItem(QUARANTINE_NOTICE, JSON.stringify({ key: key, at: Date.now() }));
      } catch (e) {}
      // cap: keep the 3 most recent quarantine snapshots per key
      const qk2 = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf('scattering-save-quarantine-' + key + '-') === 0) qk2.push(k);
        }
      } catch (e2) {}
      qk2.sort();
      while (qk2.length > 3) {
        const drop = qk2.shift();
        try { localStorage.removeItem(drop); } catch (e3) {}
        try {
          const m = JSON.parse(localStorage.getItem(QUARANTINE_MANIFEST) || '{}');
          if (m[drop]) { delete m[drop]; localStorage.setItem(QUARANTINE_MANIFEST, JSON.stringify(m)); }
        } catch (e4) {}
      }
    } catch (e) {}
  }
  // takeQuarantineNotice: one-shot {key, at} — the title screen toasts it
  // once ("damaged, set aside — not deleted") then it's gone.
  function takeQuarantineNotice() {
    try {
      const raw = localStorage.getItem(QUARANTINE_NOTICE);
      if (!raw) return null;
      localStorage.removeItem(QUARANTINE_NOTICE);
      return JSON.parse(raw);
    } catch (e) { return null; }
  }
  // listQuarantines: restorable snapshots, newest first. Manifest entries
  // whose snapshot is gone are skipped (bounded, self-cleaning).
  function listQuarantines() {
    try {
      let m = {};
      try { m = JSON.parse(localStorage.getItem(QUARANTINE_MANIFEST) || '{}'); } catch (e) {}
      return Object.keys(m)
        .filter(qk => { try { return localStorage.getItem(qk) !== null; } catch (e) { return false; } })
        .map(qk => ({ qkey: qk, origKey: m[qk].origKey, at: m[qk].at, last: !!m[qk].last }))
        .sort((a, b) => (b.at || 0) - (a.at || 0));
    } catch (e) { return []; }
  }
  // restoreQuarantine(qkey): copy a snapshot back under its original key.
  // Deliberate user action (debug panel) — clears the tombstone so the
  // revived run can save again. Refuses to clobber a live save ('occupied'),
  // restore an unparseable snapshot ('corrupt'), or "restore" a snapshot
  // that parses but can never load ('unusable': no version, or a version
  // with no migration path). The old code returned true for those — the
  // debug panel said "restored" while Continue still couldn't load it, and
  // the next listSaves() silently re-quarantined it, burning a quarantine
  // slot per restore cycle (break-it persistence r1 2026-10-10).
  function restoreQuarantine(qkey) {
    try {
      let m = {};
      try { m = JSON.parse(localStorage.getItem(QUARANTINE_MANIFEST) || '{}'); } catch (e) {}
      const meta = m[qkey];
      if (!meta || !meta.origKey) return false;
      const d = localStorage.getItem(qkey);
      if (!d) return false;
      let s = null;
      try { s = JSON.parse(d); } catch (e) { return 'corrupt'; }
      if (!s || typeof s !== 'object') return 'corrupt';
      if (s.version !== SAVE_VERSION && !hasMigrationPath(s.version)) return 'unusable';
      try {
        const cur = localStorage.getItem(meta.origKey);
        if (cur) {
          try { const s = JSON.parse(cur); if (s && s.version === SAVE_VERSION) return 'occupied'; }
          catch (e) {}
        }
      } catch (e) {}
      localStorage.setItem(meta.origKey, d);
      try { localStorage.removeItem(tombstoneKey(meta.origKey)); } catch (e) {}
      // the next listSaves() adopts the restored blob into the index
      return true;
    } catch (e) { return false; }
  }
  // Save-blob key prefix. Tombstones ('scattering-save-tombstone-…') and
  // quarantine snapshots ('scattering-save-quarantine-…') do NOT match it.
  const BLOB_PREFIX = 'scattering-save-v1-';
  function scanSaveBlobs() {
    const found = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(BLOB_PREFIX) === 0) found.push(k);
      }
    } catch (e) {}
    return found;
  }
  // adoptEntry: synthesize an honest index entry from a blob found on disk
  // but missing from the index (corrupt/missing index, crashed save).
  function adoptEntry(k, s, isStale) {
    const rc = (s.village && s.village.rosterChars) || {};
    const liveVid = s.villagerId || (s.scholar && s.scholar.villagerId);
    const char = (liveVid && rc[liveVid]) || {};
    const e = {
      key: k,
      runName: s.runName || null,
      villagerId: liveVid || null,
      villagerName: char.name || null,
      day: s.scholar && s.scholar.day,
      location: s.saveLocationName || s.startLocationName || null,
      startedAt: s.startedAt || 0,
      lastPlayed: s.startedAt || 0,
      adopted: true,
    };
    if (isStale) { e.stale = true; e.staleVersion = s.version; }
    else if (s.version !== SAVE_VERSION) e.willMigrate = true;
    return e;
  }
  // earlierEntry: the current save of this run cannot be read, so the list
  // offers the save before it, says so ({earlier: true}) and gives its day.
  function earlierEntry(key, copy, known) {
    if (localStorage.getItem(key) !== null) quarantineKey(key);
    const e = Object.assign({}, known, adoptEntry(key, copy, false));
    if (known) e.lastPlayed = known.lastPlayed;
    e.earlier = true;
    // None when it was empty or there was no room: older bytes are not claimed for it.
    e.setAside = listQuarantines().some(q => q.origKey === key && q.last);
    return e;
  }
  function listSaves(opts) {
    opts = opts || {};
    try {
      const raw = localStorage.getItem('scattering-saves-index');
      // CORRUPT INDEX (break-it persistence r7 2026-10-09): the index was a
      // single point of failure — one corrupt index blob hid every healthy
      // save, and the next save() rebuilt the index with only its own entry,
      // orphaning the rest on disk (invisible to the player). The index is a
      // cache, not truth: start from [] and let the disk scan below re-adopt
      // every healthy blob.
      let idx = [];
      try { idx = raw ? JSON.parse(raw) : []; } catch (e) { idx = []; }
      if (!Array.isArray(idx)) idx = [];
      // prune orphans: dead/finished runs are wiped, their index entries shouldn't linger.
      // CORRUPT-SAVE HONESTY (break-it persistence 2026-10-08): an entry whose data
      // is unparseable or version-mismatched can never load — offering Continue for
      // it is a lie that silently does nothing. Prune it from the list.
      // STALE-VERSION HONESTY (break-it persistence 2026-10-09): a parseable
      // save whose version doesn't match is NOT corrupt — its data is KEPT
      // untouched, and with {includeStale:true} it is surfaced flagged
      // {stale:true} so the title screen can say "older version" instead of
      // pretending the expedition never existed.
      // QUARANTINE (break-it persistence 2026-10-09): unparseable data is
      // moved to a capped dated quarantine key before pruning — never
      // destroyed on sight (Steve 2026-10-05's corrupt-save recovery, restored
      // in minimal form; the full migration subsystem stays retired).
      const stale = [];
      const prunedKeys = new Set();
      const earlier = [], earlierKeys = new Set();
      const live = idx.filter(i => {
        try {
          // TOMBSTONED (break-it persistence r7): a tombstoned key lingering
          // in the index (crashed wipe) is pruned — dead runs stay dead.
          if (isTombstoned(i.key)) { prunedKeys.add(i.key); return false; }
          const copy = standIn(i.key);
          if (copy) { earlier.push(earlierEntry(i.key, copy, i)); earlierKeys.add(i.key); return false; }
          const d = localStorage.getItem(i.key);
          if (d === null) { prunedKeys.add(i.key); return false; } // orphan: wiped elsewhere
          const s = glance(i.key, d);
          if (!s) return false; // unparseable: quarantined below
          delete i.earlier; delete i.setAside; // readable now
          if (s && s.version === SAVE_VERSION) return true;
          if (s && typeof s.version !== 'undefined') {
            if (hasMigrationPath(s.version)) {
              // MIGRATABLE (break-it persistence r7): an old version with a
              // registered path loads fine (migrates on load) — it is NOT
              // stale. Flagged so the title screen can say "upgrades on load".
              if (s.version !== SAVE_VERSION) i.willMigrate = true;
              return true;
            }
            // version-mismatched with no path: STAYS in the index (so
            // includeStale can surface it later), just not in the default
            // loadable list.
            stale.push(Object.assign({}, i, { stale: true, staleVersion: s.version }));
          }
          return false;
        } catch (e) { return false; } // unparseable: quarantined below
      });
      const liveSet = new Set(live);
      const staleKeys = new Set(stale.map(i => i.key));
      for (const i of idx) {
        if (liveSet.has(i)) continue;
        if (earlierKeys.has(i.key)) continue; // its earlier copy stands in
        if (staleKeys.has(i.key)) continue; // version-mismatched: data kept as-is
        if (prunedKeys.has(i.key)) continue; // orphan: nothing to quarantine
        try {
          const d = localStorage.getItem(i.key);
          if (d !== null) { try { JSON.parse(d); } catch (e) { quarantineKey(i.key); prunedKeys.add(i.key); } }
        } catch (e) {}
      }
      // SELF-HEALING SCAN (break-it persistence r7 2026-10-09): adopt blobs
      // on disk that the index doesn't know about (corrupt/missing index,
      // crashed save). Parseable current-version (or migratable) blobs join
      // live; version-mismatched with no path join stale; unparseable ones
      // are quarantined (never destroyed). Tombstoned keys are skipped —
      // dead runs stay dead.
      let adopted = false;
      try {
        const known = new Set(idx.map(i => i.key));
        for (const k of scanSaveBlobs()) {
          if (known.has(k) || isTombstoned(k)) continue;
          const copy = standIn(k);
          if (copy) { earlier.push(earlierEntry(k, copy)); earlierKeys.add(k); continue; }
          let s = null, parseable = false;
          try { s = JSON.parse(localStorage.getItem(k)); parseable = !!(s && typeof s === 'object'); }
          catch (e) { parseable = false; }
          if (!parseable) { quarantineKey(k); adopted = true; continue; }
          if (s.version === SAVE_VERSION || hasMigrationPath(s.version)) {
            live.push(adoptEntry(k, s, false)); adopted = true;
          } else if (typeof s.version !== 'undefined') {
            stale.push(adoptEntry(k, s, true)); adopted = true;
          } else {
            quarantineKey(k); adopted = true; // no version at all: untrustworthy
          }
        }
        // A copy whose current save is gone and whom the index forgot.
        for (const c of copyKeys()) {
          const k = c.slice(COPY_PREFIX.length);
          if (known.has(k) || earlierKeys.has(k)) continue;
          const copy = standIn(k);
          if (copy) { earlier.push(earlierEntry(k, copy)); earlierKeys.add(k); }
        }
      } catch (e) {}
      if (prunedKeys.size > 0 || adopted) {
        try {
          const rebuilt = idx.filter(i => !prunedKeys.has(i.key));
          for (const e of live.concat(stale)) {
            if (e.adopted && !rebuilt.some(r => r.key === e.key)) rebuilt.push(e);
          }
          localStorage.setItem('scattering-saves-index', JSON.stringify(rebuilt));
        } catch (e) {}
      }
      if (opts.includeStale) return live.concat(earlier, stale);
      return live.concat(earlier);
    } catch (e) { return []; }
  }
  function load(key) {
    try {
      const k = key || SAVE_KEY; // fallback to legacy single save
      // TOMBSTONE READ PATH (break-it persistence r7 2026-10-09): a blob
      // that somehow still exists under a tombstoned key (failed removeItem,
      // cross-tab weirdness) must not load — dead runs stay dead.
      if (isTombstoned(k)) return null;
      const raw = localStorage.getItem(k);
      const s = standIn(k) || (raw ? JSON.parse(raw) : null);
      if (!s) return null;
      if (s.version === SAVE_VERSION) return s;
      // MIGRATION (break-it persistence r7 2026-10-09): old versions upgrade
      // through registered migrations; versions with no path (or future
      // versions) refuse — null, never corrupt, never guess.
      return migrateSave(s);
    } catch (e) { return null; }
  }
  function wipe(key, reason) {
    try {
      const k = key || SAVE_KEY;
      // TOMBSTONE (break-it persistence r5 2026-10-09): only mark keys that
      // actually existed — newGame wipes a never-written key and must not
      // leave a tombstone behind for a run that never was.
      const existed = localStorage.getItem(k) !== null || localStorage.getItem(copyKey(k)) !== null;
      localStorage.removeItem(k);
      dropCopy(copyKey(k)); // an ended run has no earlier copy to go back to
      if (existed) writeTombstone(k, reason);
      dropUnsavedNote(k);
      // remove from index (preserve stale entries — see save())
      if (key) {
        const idx = listSaves({ includeStale: true }).filter(i => i.key !== key);
        localStorage.setItem('scattering-saves-index', JSON.stringify(idx));
      }
    } catch (e) {}
  }
  function wipeAll() { try {
    // includeStale: "wipe ALL saves" means all of them, including
    // version-mismatched ones the default list hides (break-it 2026-10-09).
    const keys = [];
    for (const i of listSaves({ includeStale: true })) {
      localStorage.removeItem(i.key);
      keys.push(i.key);
    }
    for (const k of copyKeys()) dropCopy(k);
    const hadLegacy = localStorage.getItem(SAVE_KEY) !== null;
    localStorage.removeItem('scattering-saves-index');
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(UNSAVED);
    // TOMBSTONES (break-it persistence r7 2026-10-09): wipe-all must leave
    // the same per-key tombstones wipe() does — without them a stale tab's
    // autosave silently resurrected every wiped run (dead runs must stay
    // dead, no matter which wipe path killed them).
    for (const k of keys) writeTombstone(k, 'wiped-all');
    if (hadLegacy) writeTombstone(SAVE_KEY, 'wiped-all');
  } catch (e) {} }

  global.Scattering = global.Scattering || {};
  global.Scattering.state = { newState, newVillage, newScholar, newCodex, save, load, wipe, wipeAll, listSaves, saveKey, quarantineKey, dropEarlierCopies, copiesWaiting, recallCopies, noteSave, unsavedNote, SAVE_VERSION, MIGRATIONS, migrateSave, hasMigrationPath, takeQuarantineNotice, listQuarantines, restoreQuarantine, copyFailures };
})(typeof window !== 'undefined' ? window : globalThis);
