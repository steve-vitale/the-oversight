// @ontology
// system: seen-word
// description: Word of a dangerous thing somebody saw, from the person who saw it (w13 2026-12-25, the lead's A, from the ledger-supply count: on most days a run waited on a kind the world held, nobody who could know of it had said where). A resident who saw a beast out in the world, gave it room or got away from it, and came home, tells it at Haven's fire. It is ordinary news: who saw what, and where, and how long ago. Nothing here says why you might want it.
// provides:
//   - seenWordNote(vid, mid, x, y, how) -> the sighting kept for its teller to tell, or null (villagersHeard, fieldFight and the gave-room gate feed it)
//   - seenWordTell() -> [{who, mid, x, y, day, text}] told tonight at Haven's fire (called from the fire and from sleep at Haven)
//   - seenWordPending() -> the sightings not yet told (tests)
// rules:
//   - really_seen: only a contact that happened: sharing a beast's ground and going unheard (party.js villagersHeard), seen as you would see it there, so not one lying in ambush; a field fight the person lived through without fighting it out (evade: saw it and gave it room), the fight's survivor when a companion died, and the win plan's gave-room gate. A field fight that was fought (vKill, mFlee, vFlee) is already a kind Haven has faced. A contest beast or anything with no ground under it is not a sighting (code: fieldFight wrapper, winPlanNoteSighting wrapper)
//   - not_the_ledger: any kind Haven has not yet faced is told, not only the ones a seat still wants; nobody at Haven knows that list. What Haven has faced it knows (code: faced)
//   - theirs_to_tell: the teller is alive, a resident, and home at Haven at the fire. No dice: being there is the whole test. One telling each a night, what struck them most (a companion killed, then the latest); the rest wait for another night (code: seenWordTell)
//   - old_news: a sighting nobody has told in 14 days is not told; a told account fades with the others (journeys.js placeRisk ages every account) (code: SEEN_MAX_AGE)
//   - neighbours_speak: sitting at a neighbour's fire (villageTalk), they speak of one live beast within reach of their fire that Haven has not faced, as their own trouble; one a sitting (code: villageTalk wrapper)
//   - one_list: the telling is a place account (journeys.js placeTell 'met', by = the teller) and a dawn line (nightWord.js nightNote); there is no second list of monsters
//   - gone_is_gone: arriving where somebody saw one and nothing is there reads as gone, never as a lie (code: journeyLeg wrapper)
//   - no_table: no line names the Table or a seat (w13-table-name)
// consumes:
//   - villagersHeard, villageTalk, fieldFight, winPlanNoteSighting, placeLoreHearFire, sleep, journeyLeg (wrapped)
//   - placeTell, placeAccounts, journeyPlanTo, journeyPlaceName, journeyAtHome, nightNote, placeLoreWho, monsterNoun, standoffRead, npcNode, getPerson, isSafeTile, agencyState, state.village, state.scholar.prog (read only)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const SEEN_MAX_AGE = 14;
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const warn = (what, e) => console.warn('[seen-word] ' + what, e && e.message ? e.message : e);
  const cap = t => { const s = String(t || ''); return s.charAt(0).toUpperCase() + s.slice(1); };

  function list() {
    const v = G.state && G.state.village;
    if (!v) return null;
    return v.seenWord || (v.seenWord = []);
  }
  // What Haven has faced, read without creating a record (progState writes).
  function faced(mid) {
    const pg = G.state && G.state.scholar && G.state.scholar.prog;
    const f = pg && pg.deeds && pg.deeds.wavesFaced;
    return !!(f && f[mid]);
  }
  function alive(vid) {
    try { const p = G.getPerson && G.getPerson(vid); return !!(p && !p.dead); } catch (e) { warn('alive', e); return false; }
  }
  function resident(vid) {
    const v = G.state.village || {};
    return (v.roster || []).indexOf(vid) !== -1;
  }
  function homeAtHaven(vid) {
    try {
      const v = G.state.village || {};
      if ((v.away || {})[vid]) return false;
      const a = G.agencyState ? G.agencyState() : null;
      if (a && a.exped && a.exped[vid]) return false;
      const n = G.npcNode ? G.npcNode(vid) : null;
      const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      return !!(n && n.nx === hx && n.ny === hy);
    } catch (e) { warn('home', e); return false; }
  }
  function nodeOf(vid) {
    try { const n = G.npcNode ? G.npcNode(vid) : null; return n && n.nx != null ? { x: n.nx, y: n.ny } : null; } catch (e) { warn('node', e); return null; }
  }
  function beast(mid) {
    let n = 'something';
    try { n = String((G.monsterNoun ? G.monsterNoun(mid) : G.monsterDisplayName(mid)) || 'something'); } catch (e) { warn('noun', e); }
    if (n === 'something' || /^[A-Z]/.test(n) || /^(a|an|the)\s/i.test(n)) return n;
    return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n;
  }
  function ago(d) { const n = day() - d; return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; }

  function note(vid, mid, x, y, how) {
    if (!vid || !mid || x == null || y == null || vid === G.villagerId || vid === 'p') return null;
    if (!resident(vid) || faced(mid)) return null;
    try { if (G.isSafeTile && G.isSafeTile(x, y)) return null; } catch (e) { warn('safe', e); return null; }
    const l = list();
    if (!l) return null;
    const d = day();
    const had = l.find(s => s.who === vid && s.mid === mid && s.x === x && s.y === y && s.day === d);
    if (had) { if (how === 'killed') had.how = how; return had; }
    const s = { who: vid, mid, x, y, day: d, part: G.dayPart != null ? G.dayPart : null, how: how || 'saw', told: false };
    l.push(s);
    if (l.length > 24) l.splice(0, l.length - 24);
    return s;
  }

  // Tonight at Haven's fire: each teller home tells one thing.
  function tell() {
    const out = [];
    if (G.over || !(G.journeyAtHome && G.journeyAtHome())) return out;
    const l = list();
    if (!l || !l.length) return out;
    const d = day();
    const v = G.state.village;
    if (v.seenWordDay === d) return out;
    v.seenWordDay = d;
    const by = new Map();
    for (const s of l) {
      if (s.told) continue;
      if (d - s.day > SEEN_MAX_AGE) { s.told = 'old'; continue; }
      if (faced(s.mid)) { s.told = 'faced'; continue; }
      if (!alive(s.who) || !resident(s.who) || !homeAtHaven(s.who)) continue;
      const cur = by.get(s.who);
      const rank = x => (x.how === 'killed' ? 1000 : 0) + x.day;
      if (!cur || rank(s) > rank(cur)) by.set(s.who, s);
    }
    for (const s of by.values()) {
      s.told = true; s.toldDay = d;
      try { if (G.placeTell) G.placeTell('met', s.mid, s.x, s.y, { day: s.day, part: s.part, by: s.who, told: true }); } catch (e) { warn('account', e); }
      let who = 'Someone';
      try { who = G.placeLoreWho ? G.placeLoreWho(s.who) : who; } catch (e) { warn('who', e); }
      let where = 'out there';
      try { where = G.journeyPlaceName ? G.journeyPlaceName(s.x, s.y) : where; } catch (e) { warn('place', e); }
      const what = s.how === 'killed' ? `was there when ${beast(s.mid)} killed one of us` : `saw ${beast(s.mid)}`;
      const text = `${cap(who)} ${what} at ${where}, ${ago(s.day)}.`;
      let go = null;
      try {
        const p = G.journeyPlanTo ? G.journeyPlanTo('explore', { x: s.x, y: s.y }) : null;
        if (p) go = { kind: 'seen', vid: `seen:${s.x},${s.y}`, target: { x: s.x, y: s.y }, label: `Go to ${where}` };
      } catch (e) { warn('plan', e); }
      try { if (G.nightNote) G.nightNote('seen', text, go ? { go } : null); } catch (e) { warn('dawn', e); }
      out.push({ who: s.who, mid: s.mid, x: s.x, y: s.y, day: s.day, text });
    }
    return out;
  }

  Object.assign(G, {
    seenWordNote: note,
    seenWordTell: tell,
    seenWordPending() { return (list() || []).filter(s => !s.told).map(s => Object.assign({}, s)); }, // wired-exempt: tests read what waits to be told
  });

  // A field fight somebody lived through without fighting it out.
  const _ff = G.fieldFight;
  if (typeof _ff === 'function') G.fieldFight = function (vid, mdef, m, opts) {
    const r = _ff.apply(this, arguments);
    try {
      const o = r && r.outcome, mid = mdef && mdef.id;
      if (mid && (o === 'evade' || o === 'vDie')) {
        let at = m && m.tx != null && m.ty != null ? { x: m.tx, y: m.ty } : null;
        if (!at && opts && opts.expedition) at = nodeOf(vid);
        if (at) {
          if (o === 'evade') note(vid, mid, at.x, at.y, 'saw');
          else for (const a of ((opts && opts.allyVids) || [])) if (a && alive(a)) { note(a, mid, at.x, at.y, 'killed'); break; }
        }
      }
    } catch (e) { warn('fight', e); }
    return r;
  };
  // Sharing its ground unheard (party.js villagersHeard: their noise, the
  // ground's cover and its senses): they see it as you would on that ground,
  // unless it lies in ambush (standoff.js shows you nothing then either).
  const _vh = G.villagersHeard;
  if (typeof _vh === 'function') G.villagersHeard = function (m, mdef, ids) {
    const r = _vh.apply(this, arguments);
    try {
      if (r && !r.heard && m && m.id && m.tx != null && m.ty != null && !m.titan && !m.networkNode) {
        let st = m.stance || '';
        try { if (!st && G.stanceFor) st = G.stanceFor(mdef || {}); } catch (e) { warn('stance', e); }
        if (st !== 'ambush') for (const id of (ids || [])) note(id, m.id, m.tx, m.ty, 'saw');
      }
    } catch (e) { warn('unheard', e); }
    return r;
  };
  // The win plan's gate: saw it, gave it room, went back for help.
  const _ns = G.winPlanNoteSighting;
  if (typeof _ns === 'function') G.winPlanNoteSighting = function (mid, vid, kind) {
    const r = _ns.apply(this, arguments);
    try { if (kind === 'gave-room') { const at = nodeOf(vid); if (at) note(vid, mid, at.x, at.y, 'saw'); } } catch (e) { warn('gave room', e); }
    return r;
  };
  // Told at the fire, or at the latest on sleeping at Haven.
  const _hf = G.placeLoreHearFire;
  if (typeof _hf === 'function') G.placeLoreHearFire = function () {
    const r = _hf.apply(this, arguments);
    try { tell(); } catch (e) { warn('fire', e); }
    return r;
  };
  const _sl = G.sleep;
  if (typeof _sl === 'function') G.sleep = function () {
    try { tell(); } catch (e) { warn('sleep', e); }
    return _sl.apply(this, arguments);
  };
  // Sitting at a neighbour's fire (betrayal.js villageTalk): they speak of
  // what stands at their door, a live beast within reach of their fire, as
  // their own troubles (comms.js foreignCrisisVitals reads the same ground).
  // Only a kind Haven has not faced, and not one lying in ambush.
  const _vt = G.villageTalk;
  if (typeof _vt === 'function') G.villageTalk = function (villageId) {
    const r = _vt.apply(this, arguments);
    try {
      const ov = r && (G.state.otherVillages || []).find(x => x.id === villageId);
      if (ov && ov.x != null && ov.y != null && !G.over) {
        const reach = ((((G.data || {}).migration || {}).crisis || {}).reach);
        const R = reach != null ? reach : 1;
        const said = new Set();
        for (const m of (G.worldMonsters ? G.worldMonsters() : [])) {
          if (!m || !m.id || (m.hp | 0) <= 0 || m.tx == null || m.titan || m.networkNode || said.has(m.id) || faced(m.id)) continue;
          if (Math.max(Math.abs(m.tx - ov.x), Math.abs(m.ty - ov.y)) > R) continue;
          let st = m.stance || '';
          try { if (!st && G.stanceFor) st = G.stanceFor((G.data.monsters || []).find(d => d.id === m.id) || {}); } catch (e) { warn('stance', e); }
          if (st === 'ambush') continue;
          try { if (G.isSafeTile && G.isSafeTile(m.tx, m.ty)) continue; } catch (e) { warn('safe', e); continue; }
          said.add(m.id);
          if (G.placeTell) G.placeTell('met', m.id, m.tx, m.ty, { by: 'village:' + ov.id, from: ov.name, told: true });
          let where = 'near their fire';
          try { const n = G.journeyPlaceName ? G.journeyPlaceName(m.tx, m.ty) : ''; if (n && !(m.tx === ov.x && m.ty === ov.y)) where = 'at ' + n; } catch (e) { warn('place', e); }
          if (G.say) G.say(`People at ${ov.name} speak of ${beast(m.id)} ${where}. It is still about.`);
          if (said.size >= 1) break;
        }
      }
    } catch (e) { warn('neighbours', e); }
    return r;
  };
  // Arriving where somebody saw one: it is there, or it is gone.
  const _leg = G.journeyLeg;
  if (typeof _leg === 'function') G.journeyLeg = function () {
    const x0 = G.map && G.map.px, y0 = G.map && G.map.py;
    const r = _leg.apply(this, arguments);
    try {
      const x = G.map.px, y = G.map.py;
      if ((x !== x0 || y !== y0) && G.placeAccounts && !G.over) {
        let sd = null;
        try { sd = G.standoffRead ? G.standoffRead() : null; } catch (e) { warn('standoff', e); }
        for (const a of G.placeAccounts(x, y)) {
          if (!a || !a.told || a.gone != null || !a.by || a.by === G.villagerId) continue;
          if (sd && sd.mid === a.id) continue;
          const live = (G.state.placeAccounts || {})[x + ',' + y] || [];
          const own = live.find(q => q.kind === a.kind && q.id === a.id && q.day === a.day && q.by === a.by);
          if (!own) continue;
          own.gone = day();
          let who = a.from ? `People at ${a.from}` : 'Someone';
          try { if (!a.from && G.placeLoreWho) who = G.placeLoreWho(a.by); } catch (e) { warn('who', e); }
          if (G.say) G.say(`${cap(who)} ${a.from ? 'spoke of' : 'saw'} ${beast(a.id)} here ${ago(a.day)}. It's gone now.`);
        }
      }
    } catch (e) { warn('arrive', e); }
    return r;
  };
})();
