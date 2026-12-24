// @ontology
// system: villager-roster
// description: The office's villager roster (Steve 2026-11-15: "after system wake-up each character should get access to the villager roster which gives you basic build and class stats for each other villager, updated each time they go to the haven/village building") and the succession "who you are now" wake card (Steve 2026-11-15: winning needs "adaptability when their original character dies and they wake up in one of their villagers bodies").
// provides:
//   - rosterEntryOf(vid) -> {id, name, occupation, age, health, classLine, abilities, skills, tracks, trackTotal, sheets, gear, away} — what the System shows of one villager
//   - takeRosterSnapshot(reason) -> stored snapshot | null (null before the System)
//   - officeRoster() -> {available, snapshot, entries, stale} — the saved snapshot, minus the current bearer
//   - officeRosterHTML() -> the roster list markup (app.js opens it as a management list)
//   - bearerBodyRecord() -> the current bearer's personal kit, captured before the mantle passes
//   - composeWakeCard(oldRec) -> the stored wake card for the new bearer
//   - pendingWakeCard() -> the unseen wake card | null
//   - dismissWakeCard() -> marks it seen
//   - wakeCardHTML(card?) -> the "who you are now" card markup
// rules:
//   - snapshot_not_live: the roster is a copy taken when the bearer enters the Haven hall (enterBuilding), wakes there as a successor, or is inside it when the System arrives; it shows its day and is never re-read live (code: takeRosterSnapshot, officeRoster)
//   - after_the_system: before state.systemArrived no snapshot is taken and no roster is shown (code: takeRosterSnapshot, officeRosterHTML)
//   - office_not_person: the roster is state-level and survives succession; the bearer is never listed (code: officeRoster)
//   - information_only: reading or taking a snapshot changes no stat, trust, time, food or RNG; it never creates villager records (reads state.village maps without npcXp's create-on-touch) (code: rosterEntryOf)
//   - what_the_system_shows: name, job, age, health, recognised class, held abilities and skills, track levels, pending sheets and worn gear; never secrets, goals, quirks, keepsake stories or trust (code: rosterEntryOf)
//   - felt_not_named: on screen the roster says what each villager is good for in words, strongest first, and that something in them has taken a shape or waits to change; never a class name, track level or level-up count (Steve 2026-12-14, by parity) (code: rosterLean, officeRosterHTML)
//   - heir_unchanged: the wake card reads the successor ledger.js chose; it never changes who is chosen (code: install wrapper)
// consumes:
//   - state.systemArrived, state.village (roster, health, npcAbilities, npcSkills, npcXp, away), state.scholar
//   - npcIds(), getPerson(vid), classLine(who), abilityDef(id), trackData(), trackLevelFor(xp), trackSummary(), langLabel(), levelsOf(), save()
//   - playerDeath(cause) (wrapped, ledger.js), checkSystemArrival() (wrapped, game.js)
(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  const warned = {};
  function warn(msg, e) {
    // Reported, never swallowed (AGENTS.md rule 6); once per message.
    if (warned[msg]) return;
    warned[msg] = true;
    console.warn('[roster] ' + msg + (e ? ': ' + ((e && e.message) || e) : ''));
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const SLOTS = ['melee', 'ranged', 'head', 'torso', 'legs', 'hands', 'shoes', 'acc1', 'acc2', 'acc3', 'acc4'];
  const SLOT_LABEL = { melee: 'Hand', ranged: 'Ranged', head: 'Head', torso: 'Body', legs: 'Legs', hands: 'Hands', shoes: 'Feet', acc1: 'Acc', acc2: 'Acc', acc3: 'Acc', acc4: 'Acc' };

  function abilityName(g, id) {
    try { const d = g.abilityDef && g.abilityDef(id); if (d && d.name) return d.name; } catch (e) { warn('abilityName', e); }
    return String(id).replace(/_/g, ' ');
  }
  function skillName(g, sid) {
    const k = (g.data.knowledge || []).find(d => d && d.id === sid);
    if (k && k.name) return k.name;
    const a = (g.data.abilities || []).find(d => d && d.lane === 'skill' && (d.skillId || d.id) === sid);
    return (a && a.name) || String(sid).replace(/_/g, ' ');
  }
  function itemName(g, e) {
    const id = e && (e.itemId || e.id);
    const def = (g.data.items || []).find(d => d.id === id) || {};
    return (e && e.name) || def.name || id || 'something';
  }
  function gearList(g, eq) {
    const out = [];
    for (const sl of SLOTS) {
      const e = (eq || {})[sl];
      if (e && (e.itemId || e.id)) out.push({ slot: sl, name: itemName(g, e) });
    }
    return out;
  }
  function trackRows(g, xpRec) {
    let T = null;
    try { T = g.trackData(); } catch (e) { warn('trackData', e); }
    if (!T || !T.tracks) return [];
    return T.tracks.map(t => {
      const xp = (xpRec && xpRec[t]) || 0;
      let level = 0;
      try { level = g.trackLevelFor(xp); } catch (e) { warn('trackLevelFor', e); }
      return { track: t, label: (T.labels || {})[t] || t, icon: (T.icons || {})[t] || '', level };
    });
  }
  // rosterLean(tracks): what a villager is good for, in words (Steve
  // 2026-12-14, growth is felt, not named; the same for villagers by parity).
  // No track name, level or number: the strongest first, so the bearer can
  // still choose who does what.
  const LEAN_WORDS = { combat: 'a fight', field: 'the field', social: 'people', craft: 'making things', strange: 'the strange' };
  function rosterLean(tracks) {
    const t = (tracks || []).filter(x => x && x.level > 0).slice().sort((a, b) => b.level - a.level);
    if (!t.length) return '';
    const deg = l => l >= 5 ? 'seasoned at' : l >= 3 ? 'good at' : 'some hand at';
    const groups = [];
    for (const x of t) {
      const d = deg(x.level), w = LEAN_WORDS[x.track] || 'their own work';
      const g = groups.find(q => q.d === d);
      if (g) g.w.push(w); else groups.push({ d, w: [w] });
    }
    const join = w => w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0];
    const line = groups.map(g => g.d + ' ' + join(g.w)).join('; ');
    return line.charAt(0).toUpperCase() + line.slice(1);
  }
    function langNames(g, langs, englishLevel) {
    const lv = Object.assign({}, g.levelsOf ? g.levelsOf(langs, englishLevel) : {});
    const native = langs && !Array.isArray(langs) && langs.native;
    if (native && !(lv[native] >= 1)) lv[native] = 2;
    const defs = (g.data.characterGen || {}).languages || [];
    return Object.keys(lv).filter(id => id !== 'native' && (lv[id] || 0) >= 1).map(id => {
      const d = defs.find(l => l.id === id);
      return d ? d.name : id;
    });
  }
  function first(name) { return String(name || 'someone').split(' ')[0]; }

  const methods = {
    // rosterEntryOf(vid): what the System shows of one villager. Pure read —
    // never calls npcXp (it creates records) or anything that rolls.
    rosterEntryOf(vid) {
      const v = this.state.village || {};
      const p = (this.getPerson ? this.getPerson(vid) : null) || {};
      const xpRec = (v.npcXp || {})[vid] || null;
      let cl = null;
      try { cl = this.classLine ? this.classLine(vid) : null; } catch (e) { warn('classLine', e); }
      const tracks = trackRows(this, xpRec);
      const health = (v.health && v.health[vid] != null) ? Math.round(v.health[vid]) : 100;
      return {
        id: vid,
        name: p.name || (this.displayName ? this.displayName(vid) : 'someone'),
        occupation: p.formerOccupation || '',
        age: p.age || null,
        health,
        classLine: cl,
        abilities: ((v.npcAbilities || {})[vid] || []).map(id => abilityName(this, id)),
        skills: ((v.npcSkills || {})[vid] || []).map(sid => skillName(this, sid)),
        tracks: tracks.map(t => ({ track: t.track, level: t.level })),
        trackTotal: tracks.reduce((n, t) => n + t.level, 0),
        sheets: ((xpRec && xpRec.sheets) || []).length,
        gear: gearList(this, p.equipped),
        away: !!(v.away && v.away[vid]),
      };
    },

    // takeRosterSnapshot(reason): the copy the bearer carries until their
    // next visit to the hall. Nothing before the System.
    takeRosterSnapshot(reason) {
      try {
        if (!this.state || !this.state.systemArrived || this.over) return null;
        const s = this.state.scholar || {};
        let ids = [];
        try { ids = this.npcIds ? this.npcIds() : []; } catch (e) { warn('npcIds', e); }
        const entries = ids.map(id => this.rosterEntryOf(id))
          .sort((a, b) => String(a.name).localeCompare(String(b.name)));
        const snap = { v: 1, day: s.day || 0, dayPart: s.dayPart || null, reason: reason || 'haven', takenBy: this.villagerId, entries };
        this.state.officeRoster = snap;
        return snap;
      } catch (e) { warn('takeRosterSnapshot', e); return null; }
    },

    officeRoster() {
      const snap = (this.state && this.state.officeRoster) || null;
      const available = !!(this.state && this.state.systemArrived);
      const entries = snap ? (snap.entries || []).filter(e => e.id !== this.villagerId) : [];
      const day = (this.state && this.state.scholar && this.state.scholar.day) || 0;
      return { available, snapshot: snap, entries, stale: snap ? day - (snap.day || 0) : null };
    },

    officeRosterHTML() {
      const R = this.officeRoster();
      if (!R.available) return '';
      const T = (() => { try { return this.trackData(); } catch (e) { return null; } })() || { labels: {}, icons: {} };
      if (!R.snapshot) {
        return '<p class="small">◈ SYSTEM: "No roster on file yet! Step into the Haven hall and we\'ll take everyone\'s numbers."</p>';
      }
      const ago = R.stale > 0 ? ` · ${R.stale} day${R.stale === 1 ? '' : 's'} old` : ' · today';
      const head = `<p class="small" data-roster-asof>◈ As of day ${R.snapshot.day}${ago}. Updates each time you enter the Haven hall. ${R.entries.length} listed.</p>`;
      if (!R.entries.length) return head + '<p class="small">No one else was on the roster.</p>';
      const rows = R.entries.map(e => {
        const hb = e.health >= 70 ? '🟢' : e.health >= 40 ? '🟡' : '🔴';
        const tr = esc(rosterLean(e.tracks));
        const ab = e.abilities.length ? esc(e.abilities.join(', ')) : '<span style="opacity:.8">none</span>';
        const gear = e.gear.length ? esc(e.gear.map(x => x.name).join(', ')) : '<span style="opacity:.8">nothing worn</span>';
        return `<div class="card roster-row" data-roster-id="${esc(e.id)}" style="margin:6px 0;padding:8px 10px">
          <p class="small"><b>${esc(e.name)}</b>${e.age ? ', ' + e.age : ''} — ${esc(e.occupation || 'survivor')}${e.away ? ' · <i>away</i>' : ''}</p>
          <p class="small">${hb} ${e.health}/100${e.classLine ? ' · <i>something in them has taken a shape</i>' : ''}</p>
          <p class="small">✦ ${ab}${e.sheets ? ' <span style="opacity:.75">(something in them is waiting to change)</span>' : ''}</p>
          ${e.skills.length ? `<p class="small" style="opacity:.8">Skills: ${esc(e.skills.join(', '))}</p>` : ''}
          <p class="small" style="opacity:.8">${tr || 'Nothing stands out yet'}</p>
          <p class="small" style="opacity:.8">🛡 ${gear}</p>
        </div>`;
      }).join('');
      return head + rows;
    },

    // bearerBodyRecord(): the personal kit of the current bearer — read
    // before the mantle passes so the wake card can name what was lost.
    bearerBodyRecord() {
      const s = this.state.scholar || {};
      const id = this.villagerId;
      const ch = (this.data.villagers || []).find(x => x.id === id) || {};
      let cl = null;
      try { cl = this.classLine ? this.classLine('player') : null; } catch (e) { warn('old classLine', e); }
      const defs = {}; (this.data.items || []).forEach(i => { defs[i.id] = i; });
      // Same split as ledger.js's death pack: sentimentals are buried with
      // the body; everything else stays on it, lootable.
      const isKeep = it => !!(it && (it.sentimental || (defs[it.itemId || it.id] || {}).class === 'sentimental'));
      const inv = (s.inventory || []).filter(it => it && !isKeep(it));
      const wornAll = s.equipped || {}, worn = {};
      for (const k of Object.keys(wornAll)) if (wornAll[k] && !isKeep(wornAll[k])) worn[k] = wornAll[k];
      const keepsakes = (s.inventory || []).concat(Object.values(wornAll)).filter(isKeep).length;
      return {
        id, name: ch.name || 'the scholar',
        abilities: (s.abilities || []).map(a => ({ id: (a && a.id) || a, name: (a && a.name) || abilityName(this, (a && a.id) || a) })),
        classLine: cl,
        tracks: (() => { try { return this.trackSummary().map(t => ({ label: t.label, icon: t.icon, level: t.level })); } catch (e) { warn('old tracks', e); return []; } })(),
        gear: gearList(this, worn),
        carried: inv.length,
        keepsakes,
        languages: langNames(this, s.languages, s.englishLevel),
      };
    },

    composeWakeCard(oldRec) {
      const s = this.state.scholar || {};
      const id = this.villagerId;
      const ch = (this.data.villagers || []).find(x => x.id === id) || {};
      let cl = null;
      try { cl = this.classLine ? this.classLine('player') : null; } catch (e) { warn('new classLine', e); }
      const newAb = (s.abilities || []).map(a => ({ id: (a && a.id) || a, name: (a && a.name) || abilityName(this, (a && a.id) || a) }));
      const newIds = new Set(newAb.map(a => a.id));
      const langs = langNames(this, s.languages, s.englishLevel);
      // Own list, not langLabel: langLabel assumes English native for the
      // scholar's bare levels map, which would claim a tongue they lack.
      const langLine = langs.join(', ');
      let pending = (s.levelUpQueue || []).length;
      try { if (s.abilityChoices && this.isLevelUpSheet && this.isLevelUpSheet()) pending++; } catch (e) { warn('sheet check', e); }
      const card = {
        v: 1, day: s.day || 0, seen: false,
        oldId: oldRec.id, oldName: oldRec.name,
        id, name: ch.name || 'someone', age: ch.age || null, occupation: ch.formerOccupation || 'survivor',
        classLine: cl,
        abilities: newAb.map(a => a.name),
        tracks: (() => { try { return this.trackSummary().map(t => ({ label: t.label, icon: t.icon, level: t.level })); } catch (e) { warn('new tracks', e); return []; } })(),
        pendingSheets: pending,
        gear: gearList(this, s.equipped).map(g => g.name),
        carried: (s.inventory || []).length,
        languages: langLine,
        lost: {
          abilities: oldRec.abilities.filter(a => !newIds.has(a.id)).map(a => a.name),
          classLine: oldRec.classLine && oldRec.classLine !== cl ? oldRec.classLine : null,
          tracks: oldRec.tracks.filter(t => t.level > 0),
          gear: oldRec.gear.map(g => g.name),
          carried: oldRec.carried,
          keepsakes: oldRec.keepsakes,
          languages: oldRec.languages.filter(l => langs.indexOf(l) < 0),
        },
      };
      this.state.wakeCard = card;
      return card;
    },

    pendingWakeCard() {
      const c = this.state && this.state.wakeCard;
      return (c && !c.seen && c.id === this.villagerId && !this.over) ? c : null;
    },

    dismissWakeCard() {
      const c = this.state && this.state.wakeCard;
      if (c) c.seen = true;
      return !!c;
    },

    wakeCardHTML(card) {
      const c = card || (this.state && this.state.wakeCard);
      if (!c) return '';
      const L = c.lost || {};
      const list = (a, none) => (a && a.length) ? esc(a.join(', ')) : `<span style="opacity:.8">${none}</span>`;
      const oldF = esc(first(c.oldName));
      const lostBits = [];
      if (L.abilities && L.abilities.length) lostBits.push(`Abilities: ${esc(L.abilities.join(', '))}`);
      // GROWTH IS FELT, NOT NAMED (Steve 2026-12-14: "Yes probably stop
      // showing that."): no class, track or level number on the sheet; what
      // the old body had grown into is said as a feeling.
      if (L.classLine || (L.tracks && L.tracks.length)) lostBits.push(`What ${oldF} had grown into goes with ${oldF}; this body leans its own way.`);
      if ((L.gear && L.gear.length) || L.carried) lostBits.push(`On ${oldF}'s body (take it or leave it): ${L.gear && L.gear.length ? esc(L.gear.join(', ')) : 'nothing worn'}${L.carried ? ` + ${L.carried} carried` : ''}`);
      if (L.keepsakes) lostBits.push(`${L.keepsakes} keepsake${L.keepsakes === 1 ? '' : 's'} buried with ${oldF}`);
      if (L.languages && L.languages.length) lostBits.push(`Tongues this body never learned: ${esc(L.languages.join(', '))}`);
      lostBits.push(`${oldF}'s habits and practiced body stay with ${oldF}.`);
      return `<div class="wake-card" data-wake-card>
        <p class="small"><i>You wake in another body. Day ${c.day}.</i></p>
        <h3 style="margin:4px 0">${esc(c.name)}${c.age ? ', ' + c.age : ''}</h3>
        <p class="small">${esc(c.occupation)}</p>
        <p class="small"><b>Abilities:</b> ${list(c.abilities, 'none yet')}</p>
        ${c.pendingSheets ? '<p class="small"><i>Something in this body is waiting to change.</i></p>' : ''}
        <p class="small"><b>Wearing:</b> ${list(c.gear, 'nothing')}${c.carried ? ` · ${c.carried} in the pack` : ''}</p>
        <p class="small"><b>Speaks:</b> ${esc(c.languages || '—')}</p>
        <p class="small" style="margin-top:6px"><b>Gone with ${oldF}:</b></p>
        ${lostBits.map(b => `<p class="small" style="opacity:.85">— ${b}</p>`).join('')}
      </div>`;
    },
  };

  Object.assign(Game, methods);

  // ONE succession hook (ledger.js is lane E's; wrap it, never edit it):
  // read the old body first, let the mantle pass exactly as ledger.js
  // decides, then — only if a new bearer actually woke — store the card,
  // refresh the roster (they wake in the hall) and save once more.
  const _playerDeath = Game.playerDeath;
  if (typeof _playerDeath === 'function') {
    Game.playerDeath = function () {
      let oldRec = null;
      try { oldRec = this.bearerBodyRecord(); } catch (e) { warn('bearerBodyRecord', e); }
      const r = _playerDeath.apply(this, arguments);
      try {
        if (oldRec && !this.over && this.villagerId && this.villagerId !== oldRec.id) {
          this.composeWakeCard(oldRec);
          if (this.state.scholar && this.state.scholar.insideHaven) this.takeRosterSnapshot('wake');
          this.save();
        }
      } catch (e) { warn('wake card', e); }
      return r;
    };
  }
  // The System arriving while the bearer stands in the hall counts as being
  // there: the first roster is taken on the spot.
  const _arrival = Game.checkSystemArrival;
  if (typeof _arrival === 'function') {
    Game.checkSystemArrival = function () {
      const before = !!(this.state && this.state.systemArrived);
      const r = _arrival.apply(this, arguments);
      try {
        if (!before && this.state.systemArrived && this.state.scholar && this.state.scholar.insideHaven) this.takeRosterSnapshot('arrival');
      } catch (e) { warn('arrival snapshot', e); }
      return r;
    };
  }
})();
