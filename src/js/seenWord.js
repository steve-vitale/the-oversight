// @ontology
// system: seen-word
// description: Word of a dangerous thing somebody saw, from the person who saw it (w13 2026-12-25, the lead's A, from the ledger-supply count: on most days a run waited on a kind the world held, nobody who could know of it had said where). A resident who saw a beast out in the world, gave it room or got away from it, and came home, tells it at Haven's fire. It is ordinary news: who saw what, and where, and how long ago. Nothing here says why you might want it.
// provides:
//   - seenWordNote(vid, mid, x, y, how) -> the sighting kept for its teller to tell, or null (villagersHeard, fieldFight and the gave-room gate feed it)
//   - seenWordArrive(villageId, teller) -> n: somebody really arrives at Haven from that village and brings what stood at its door, or on the ground they crossed, while they were there (help, runners, envoys, word from someone asking to join, newcomers); teller {key, say, vid?, heard?}
//   - seenWordTell() -> [{who, mid, x, y, day, text, from}] told tonight at Haven's fire (called from the fire and from sleep at Haven): at most one
//   - seenWordPending() -> the sightings not yet told (tests)
//   - seenWordSigns() -> the sign on the ground (tests); seenWordSignTick() -> one part's sign left and found (advancePart runs it); seenWordSupply() -> counts for sims
// rules:
//   - really_seen: only a contact that happened: sharing a beast's ground and going unheard (party.js villagersHeard), seen as you would see it there, so not one lying in ambush; a field fight the person lived through without fighting it out (evade: saw it and gave it room), the fight's survivor when a companion died, and the win plan's gave-room gate. A field fight that was fought (vKill, mFlee, vFlee) is already a kind Haven has faced. A contest beast or anything with no ground under it is not a sighting (code: fieldFight wrapper, winPlanNoteSighting wrapper)
//   - not_the_ledger: any kind Haven has not yet faced is told, not only the ones a seat still wants; nobody at Haven knows that list. What Haven has faced it knows (code: faced)
//   - theirs_to_tell: a resident teller is alive, a resident, and home at Haven at the fire. No dice: being there is the whole test (code: seenWordTell)
//   - arrivals_tell: only people who really arrive (comms.js aidHelpArrived, a runner back in commsTick, an envoy with rivalsDaily's demand, considerApplications' word, takeMigrant's newcomer); each brings only what stood at the door they came from (within reach of its fire) or on the straight road they crossed, at the time they were there; word from someone who has not come is marked heard ("had it from X's fire") (code: arrive and its wrappers)
//   - one_a_night: one telling a night in all, the most striking first (one of ours killed, then one of ours who saw it, then a beast on the road toward Haven, then one at a neighbour's door; the latest first); never the same beast twice from the same village unless it moved (lead, 2026-12-25) (code: seenWordTell, seenSaid)
//   - their_words: a resident says it as Haven calls it; an outsider by the System's name once it has spoken, otherwise by what it looked like (code: beast, outsiderBeast)
//   - old_news: word nobody has told in 3 days is dropped (agent decision, w13; was 14 before signs); a told account fades with the others (journeys.js placeRisk ages every account) (code: SEEN_MAX_AGE)
//   - neighbours_speak: sitting at a neighbour's fire (villageTalk), they speak of one live beast within reach of their fire that Haven has not faced, as their own trouble; one a sitting (code: villageTalk wrapper)
//   - every_beast_leaves_sign: each part every beast in the world (not titans or network nodes) leaves tracks where it stands and the way it came; a beast that kills one of ours leaves a kill there (registerDeath). Nothing about sign reads what the Table still wants (code: signTick, leave, registerDeath wrapper)
//   - sign_fades: tracks can be read for 3 days, a kill for 6; each part of rain ages tracks by a quarter day; at most 60 signs are kept (agent decisions, w13 2026-12-25) (code: SIGN_LASTS, SIGN_CAP, signAge)
//   - found_by_causes: being on the ground is not finding it. A person finds sign when what they were doing there (hunting or ranging 2, foraging, exploring or traps 1, else 0) and their eye for it (the bearer's Tracker or Trail Eyes; a resident's tracking from ranging, one level per 20) reach its age in days, plus one for tracks. No dice; the bearer reads by the same rule; a beast in front of the bearer is no sign (code: finds1, eyeOf, lookOf)
//   - what_they_make_of_it: someone with no eye for sign says "something big"; a reader names the kind only if Haven has a name for it or the System has spoken, otherwise "a beast nobody here has a name for"; a reader says how old it is and whether it was coming toward Haven or going away (code: signLine)
//   - passes_by_people: whoever knows of a find and is at Haven at any part of the day tells whoever else is there; nobody else there, nobody learns it. At the fire whoever knows it can say it and says whose word it is ("X says Y found sign ..."). The player, at Haven when it passes, hears it then as a line in the day's messages (one telling a day in all, shared with the fire). It ages from when it was found. A secretive person (personality.sharing) keeps it to themselves (the lead, 2026-12-25; agent decisions) (code: passOn, speakerFor, heardLine, secretive)
//   - shown_when_it_matters: a told sign line is flagged on its log entry for the night's "You may have missed" only when dangerous (a kill, a kind that has killed one of ours, or one a reader saw coming in within 2 tiles of Haven) or the first named news of its kind this run; every other telling stays in Messages. Never by its words, never by what the Table wants (agent decision, the lead's, 2026-12-25) (code: mustShow, saySign)
//   - finds_bounded: at most 24 finds are kept; when full, one told or past telling goes first, then the oldest (code: signTick0)
//   - listener_first: tellings are ordered by what matters to whoever listens: a kill first, then how near Haven, then how fresh; word more than 3 days old is dropped, not queued (code: value, SEEN_MAX_AGE)
//   - one_list: the telling is a place account (journeys.js placeTell 'met', by = the teller) and a dawn line (nightWord.js nightNote); there is no second list of monsters (code: seenWordTell, placeTell)
//   - gone_is_gone: arriving where somebody saw one and nothing is there reads as gone, never as a lie; only word of the beast itself ('met'), never sign, which is tracks of a kind the finder may not have read (code: journeyLeg wrapper)
//   - no_table: no line names the Table or a seat (w13-table-name) (code: signLine, seenWordTell; test-seen-word.js checks every telling)
// consumes:
//   - villagersHeard, villageTalk, aidHelpArrived, commsTick, rivalsDaily, considerApplications, takeMigrant, fieldFight, winPlanNoteSighting, placeLoreHearFire, sleep, journeyLeg (wrapped)
//   - abilityLevel, state.scholar.passives, agencyState().xp/exped, objState, state.weather, state.codex.monsters, worldMonsters, stanceFor, otherVillages, _otherVillage, mshipState, state.aidRunners, state.rivals.demands
//   - placeTell, placeAccounts, journeyPlanTo, journeyPlaceName, journeyAtHome, nightNote, placeLoreWho, monsterNoun, standoffRead, npcNode, getPerson, isSafeTile, agencyState, state.village, state.scholar.prog (read only)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const SEEN_MAX_AGE = 3;          // word older than this is dropped, not queued (agent decision, w13 2026-12-25)
  const SIGN_LASTS = { track: 3, kill: 6 }; // days a sign can still be read (agent decision)
  const SIGN_CAP = 60;              // signs kept in the save at most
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
    if (n === 'something' || /^[A-Z]/.test(n) || /^(a|an|the|something)\b/i.test(n)) return n;
    return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n;
  }
  // shift: the dawn line is read the next morning, so its 'today' is 'yesterday'.
  let shift = 0;
  function ago(d) { const n = day() + shift - d; return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; }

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

  // What an outsider calls it: the System's name once it has spoken,
  // otherwise what it looks like (they do not share Haven's names for things).
  function outsiderBeast(mid) {
    const d = (G.data.monsters || []).find(x => x.id === mid) || {};
    let n = G.state.systemArrived ? (d.name || '') : String(d.unknown || '');
    n = n.split(',')[0].trim();
    if (!n || /[.!?]/.test(n)) return 'something';
    if (/^[A-Z]/.test(n) || /^(a|an|the|something)\b/i.test(n)) return n;
    return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n;
  }
  function vname(id) {
    try { const v = G._otherVillage ? G._otherVillage(id) : (G.state.otherVillages || []).find(x => x.id === id); return (v && v.name) || ''; } catch (e) { warn('village', e); return ''; }
  }
  function stanceOf(m) {
    let st = m.stance || '';
    try { if (!st && G.stanceFor) st = G.stanceFor((G.data.monsters || []).find(d => d.id === m.id) || {}); } catch (e) { warn('stance', e); }
    return st;
  }
  // Somebody really arrives at Haven from a village: what stood at that
  // village's door as they left (within reach of its fire: comms.js
  // foreignCrisisVitals) and what stood on the ground they crossed (the
  // straight road, as a runner with no safe way takes it), now, while they
  // were there. teller: {key, say, vid?, heard?}.
  function arrive(villageId, teller) {
    const ov = (G.state.otherVillages || []).find(x => x.id === villageId);
    if (!ov || ov.x == null || ov.y == null || !teller || G.over) return 0;
    const v = G.state.village || {};
    const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    const reach = ((((G.data || {}).migration || {}).crisis || {}).reach);
    const R = reach != null ? reach : 1;
    const road = new Set();
    let x = ov.x, y = ov.y;
    while (x !== hx || y !== hy) { x += Math.sign(hx - x); y += Math.sign(hy - y); road.add(x + ',' + y); }
    const l = arrivals();
    let n = 0;
    for (const m of (G.worldMonsters ? G.worldMonsters() : [])) {
      if (!m || !m.id || (m.hp | 0) <= 0 || m.tx == null || m.titan || m.networkNode || faced(m.id) || stanceOf(m) === 'ambush') continue;
      let where = null;
      if (Math.max(Math.abs(m.tx - ov.x), Math.abs(m.ty - ov.y)) <= R) where = 'door';
      else if (road.has(m.tx + ',' + m.ty)) where = 'road';
      if (!where) continue;
      // Their own fire is safe ground to you, not to them: a beast there is at their door.
      if (where === 'road') { try { if (G.isSafeTile && G.isSafeTile(m.tx, m.ty)) continue; } catch (e) { warn('safe', e); continue; } }
      l.push({ from: villageId, mid: m.id, x: m.tx, y: m.ty, day: day(), where, teller, told: false });
      n++;
    }
    if (l.length > 24) l.splice(0, l.length - 24);
    return n;
  }
  function arrivals() { const v = G.state.village; return v.seenArrivals || (v.seenArrivals = []); }
  function said() { const v = G.state.village; return v.seenSaid || (v.seenSaid = {}); }

  // Tonight at Haven's fire: one telling in all, the most striking first.
  function tell() {
    const out = [];
    if (G.over || !(G.journeyAtHome && G.journeyAtHome())) return out;
    const v = G.state.village;
    if (!v) return out;
    const d = day();
    if (v.seenWordDay === d) return out;
    const cands = [];
    for (const s of (list() || [])) {
      if (s.told) continue;
      if (d - s.day > SEEN_MAX_AGE) { s.told = 'old'; continue; }
      if (faced(s.mid)) { s.told = 'faced'; continue; }
      if (!alive(s.who) || !resident(s.who) || !homeAtHaven(s.who)) continue;
      cands.push({ s, rank: value(s.x, s.y, s.day, s.how === 'killed'), own: true });
    }
    const S = said();
    for (const a of arrivals()) {
      if (a.told) continue;
      if (d - a.day > SEEN_MAX_AGE) { a.told = 'old'; continue; }
      if (faced(a.mid)) { a.told = 'faced'; continue; }
      // Never the same beast twice from the same village unless it moved.
      const k = a.from + ':' + a.mid, was = S[k];
      if (was && was.x === a.x && was.y === a.y) { a.told = 'same'; continue; }
      cands.push({ s: a, rank: value(a.x, a.y, a.day, false), own: false });
    }
    for (const f of finds()) {
      if (f.told) continue;
      if (d - f.day > SEEN_MAX_AGE) { f.told = 'old'; continue; } // it ages from when it was found
      const by = speakerFor(f);
      if (!by) continue;
      cands.push({ s: f, rank: value(f.x, f.y, f.left, f.kind === 'kill'), sign: true, by });
    }
    if (!cands.length) return out;
    v.seenWordDay = d;
    cands.sort((p, q) => q.rank - p.rank);
    const { s, own } = cands[0];
    s.told = true; s.toldDay = d;
    let where = 'out there';
    try { where = G.journeyPlaceName ? G.journeyPlaceName(s.x, s.y) : where; } catch (e) { warn('place', e); }
    const { sign } = cands[0];
    const place = where;
    // Mid-sentence, a common place name reads in lower case ("at unknown ground").
    if (/^(The|Unknown|A|An) /.test(where)) where = where[0].toLowerCase() + where.slice(1);
    // The same words at the fire tonight and on tomorrow's dawn line, each
    // with its own 'how long ago'.
    const words = () => {
      if (sign) return heardLine(s, where, cands[0].by);
      if (own) {
        let who = 'Someone';
        try { who = G.placeLoreWho ? G.placeLoreWho(s.who) : who; } catch (e) { warn('who', e); }
        const what = s.how === 'killed' ? `was there when ${beast(s.mid)} killed one of us` : `saw ${beast(s.mid)}`;
        return `${cap(who)} ${what} at ${where}, ${ago(s.day)}.`;
      }
      const vn = vname(s.from) || 'their fire';
      const t = s.teller || {};
      const it = outsiderBeast(s.mid);
      const at = s.where === 'door' ? `at ${vn}'s door` : `at ${where} on the way from ${vn}`;
      return t.heard ? `${cap(t.say)} had it from ${vn}'s fire: ${it} ${at}, ${ago(s.day)}.` : `${cap(t.say)} saw ${it} ${at}, ${ago(s.day)}.`;
    };
    const text = words();
    let dawn = text;
    try { shift = 1; dawn = words(); } finally { shift = 0; }
    if (sign) {
      try { if (G.placeTell) G.placeTell('sign', s.mid, s.x, s.y, { day: s.left, by: s.who, via: cands[0].by !== s.who ? cands[0].by : undefined, told: true, what: s.kind, read: s.read, named: s.named }); } catch (e) { warn('account', e); }
    } else if (own) {
      try { if (G.placeTell) G.placeTell('met', s.mid, s.x, s.y, { day: s.day, part: s.part, by: s.who, told: true }); } catch (e) { warn('account', e); }
    } else {
      const t = s.teller || {};
      S[s.from + ':' + s.mid] = { x: s.x, y: s.y, day: d };
      try { if (G.placeTell) G.placeTell('met', s.mid, s.x, s.y, { day: s.day, by: t.key || ('village:' + s.from), from: t.say, told: true, heard: !!t.heard }); } catch (e) { warn('account', e); }
    }
    if (sign) saySign(s, text);
    else { try { if (G.say) G.say(text); } catch (e) { warn('say', e); } }
    let go = null;
    try {
      const p = G.journeyPlanTo ? G.journeyPlanTo('explore', { x: s.x, y: s.y }) : null;
      if (p) go = { kind: 'seen', vid: `seen:${s.x},${s.y}`, target: { x: s.x, y: s.y }, label: `Go to ${place}` };
    } catch (e) { warn('plan', e); }
    try { if (G.nightNote) G.nightNote('seen', dawn, go ? { go } : null); } catch (e) { warn('dawn', e); }
    out.push({ who: (own || sign) ? s.who : (s.teller || {}).key, mid: s.mid, x: s.x, y: s.y, day: s.day, text, from: (own || sign) ? null : s.from, sign: !!sign });
    return out;
  }

  // What matters to someone listening at Haven's fire: a beast that killed,
  // then how near Haven it was, then how fresh. Nothing here reads what the
  // Table still wants (that would tell the player through who talks).
  function value(x, y, when, killed) {
    const v = G.state.village || {}, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    const dist = Math.max(Math.abs(x - hx), Math.abs(y - hy));
    return (killed ? 100 : 0) + Math.max(0, 10 - dist) * 10 + Math.max(0, 10 - (day() - when));
  }

  // ---------- sign on the ground ----------
  // Every beast leaves sign by what it does: where it stood and the way it
  // came (tracks), and where it killed. Rain takes tracks sooner; a kill
  // lasts longer. Kept per tile, bounded (SIGN_CAP).
  function signs() { const v = G.state.village; return v.beastSign || (v.beastSign = []); }
  function finds() { const v = G.state.village; return v.signFinds || (v.signFinds = []); }
  function leave(mid, x, y, kind, from) {
    if (!mid || x == null || y == null) return;
    try { if (G.isSafeTile && G.isSafeTile(x, y)) return; } catch (e) { warn('safe', e); return; }
    const l = signs(), d = day();
    const had = l.find(g => g.mid === mid && g.x === x && g.y === y && g.kind === kind && g.day === d);
    if (had) { if (from) had.from = from; return; }
    l.push({ mid, x, y, kind, day: d, rain: 0, from: from || null });
    if (l.length > SIGN_CAP) l.splice(0, l.length - SIGN_CAP);
  }
  // How old a sign reads: days since it was left, plus what the rain took.
  function signAge(g) { return (day() - g.day) + (g.rain || 0) / 4; }
  function readable(g) { return signAge(g) <= SIGN_LASTS[g.kind === 'kill' ? 'kill' : 'track']; }
  // An eye for sign: the bearer's Tracker and Trail Eyes; a resident's
  // tracking learned ranging the wild (villager-agency.js xp.tracking).
  function eyeOf(who) {
    try {
      if (who === 'bearer') {
        const t = G.abilityLevel ? (G.abilityLevel('tracker') | 0) : 0;
        const p = ((G.state.scholar || {}).passives || {}).trail_eyes | 0;
        return Math.max(t, p);
      }
      const a = G.agencyState ? G.agencyState() : null;
      const xp = a && a.xp && a.xp[who];
      return Math.min(3, Math.floor(((xp && xp.tracking) || 0) / 20));
    } catch (e) { warn('eye', e); return 0; }
  }
  // What they were doing on that ground: hunting and ranging look at it,
  // foraging and setting traps see some of it, walking through sees little.
  const LOOK = { hunt: 2, expedition: 2, track: 2, forage: 1, explore: 1, traps: 1 };
  function lookOf(who) {
    try {
      if (who === 'bearer') { const j = G.state.journey; return LOOK[j && j.kind] || 0; }
      const a = G.agencyState ? G.agencyState() : null;
      if (a && a.exped && a.exped[who]) return LOOK.expedition;
      const os = G.objState ? G.objState() : null, o = os && os[who];
      return LOOK[o && o.purpose] || 0;
    } catch (e) { warn('look', e); return 0; }
  }
  // Found, or not, by causes: a fresh kill is plain to anyone; tracks want
  // an eye or a look, and more of both the older they are. No dice.
  function finds1(who, g) {
    const need = Math.ceil(signAge(g)) + (g.kind === 'kill' ? 0 : 1);
    return lookOf(who) + eyeOf(who) >= need;
  }
  function namedFor(mid) {
    try {
      const e = ((G.state.codex || {}).monsters || {})[mid];
      return !!((e && e.villageName) || G.state.systemArrived);
    } catch (e) { warn('named', e); return false; }
  }
  function signLine(f, where) {
    let who = 'Someone';
    try { who = f.who === 'bearer' ? 'You' : (G.placeLoreWho ? G.placeLoreWho(f.who) : who); } catch (e) { warn('who', e); }
    const it = !f.read ? 'something big' : f.named ? beast(f.mid) : 'a beast nobody here has a name for';
    const you = f.who === 'bearer';
    const age = f.left >= f.day ? 'fresh' : (f.day - f.left) <= 1 ? 'a day old' : `${f.day - f.left} days old`;
    const what = f.kind === 'kill' ? `where ${it} killed` : `sign of ${it}`;
    let make = '';
    if (f.toward === 'in') make = you ? ' It is coming this way, toward Haven.' : ' It was coming this way.';
    else if (f.toward === 'out') make = you ? ' It is heading away from Haven.' : ' It was heading away from us.';
    if (you) return `You find ${what} here. It is ${age}.${make}`;
    return `${cap(who)} found ${what} at ${where} ${ago(f.day)}. It was ${age}.${make}`;
  }
  // Whether a told sign line belongs in the night's "You may have missed"
  // (systemFeed missWeight reads the entry's missFloor). Dangerous: a kill, a
  // kind that has killed one of ours, or one a reader saw coming in within 2
  // tiles of Haven. Or the first news of a kind Haven can name, which every
  // kind gets once alike. Nothing here reads what the Table still wants.
  function mustShow(f) {
    const v = G.state.village, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    if (f.kind === 'kill') return 'dangerous';
    if ((v.beastKilledOurs || {})[f.mid] != null) return 'dangerous';
    if (f.read && f.toward === 'in' && Math.max(Math.abs(f.x - hx), Math.abs(f.y - hy)) <= 2) return 'dangerous';
    if (f.named && (v.beastKindsTold || {})[f.mid] == null) return 'first';
    return null;
  }
  // Say a sign line; flag it on its log entry (never by its words) when it must show.
  function saySign(f, text) {
    const why = mustShow(f);
    if (why) f.shownAs = why;
    try { if (G.say) G.say(text); } catch (e) { warn('say', e); return; }
    try {
      const v = G.state.village;
      if (f.named) { const k = v.beastKindsTold || (v.beastKindsTold = {}); if (k[f.mid] == null) k[f.mid] = day(); }
      const e = why && G.log && G.log[G.log.length - 1];
      if (e && typeof e === 'object') { e.missFloor = 3; e.missWhy = why; }
    } catch (e) { warn('flag', e); }
  }
  // News of sign travels by people (the lead, 2026-12-25): whoever passes
  // through Haven tells whoever is there; at the fire whoever knows it can
  // say it, and says whose word it is. A secretive person keeps it.
  function secretive(vid) {
    try { const p = G.getPerson ? G.getPerson(vid) : null; return String(((p && p.personality) || {}).sharing || '').toLowerCase() === 'secretive'; } catch (e) { warn('secretive', e); return false; }
  }
  function knowsOf(f) { return f.knows || (f.knows = {}); }
  function canSay(f, vid) { return (vid === f.who || !!knowsOf(f)[vid]) && !secretive(vid) && alive(vid) && resident(vid); }
  // Who says it at the fire: the finder if home, else the first home who heard it.
  function speakerFor(f) {
    if (canSay(f, f.who) && homeAtHaven(f.who)) return f.who;
    for (const vid of Object.keys(knowsOf(f))) if (canSay(f, vid) && homeAtHaven(vid)) return vid;
    return null;
  }
  const lowerLead = t => /^(A|An|The|Someone) /.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
  function heardLine(f, where, by) {
    const line = signLine(f, where);
    if (!by || by === f.who) return line;
    let who = 'Someone';
    try { who = G.placeLoreWho ? G.placeLoreWho(by) : who; } catch (e) { warn('who', e); }
    return `${cap(who)} says ${lowerLead(line)}`;
  }
  // Each part: anyone who knows of a find and is at Haven tells whoever else
  // is there. Nobody else there, nobody learns it. The bearer, if home then,
  // hears it as a line in the day's messages (one telling a day in all,
  // shared with the fire; the most pressing first).
  function passOn() {
    const v = G.state.village, d = day();
    const here = (v.roster || []).filter(id => id !== G.villagerId && alive(id) && homeAtHaven(id));
    let bearerHere = false;
    try { bearerHere = !!(G.journeyAtHome && G.journeyAtHome()); } catch (e) { warn('home', e); }
    const forBearer = [];
    for (const f of finds()) {
      if (f.who === 'bearer' || f.told || d - f.day > SEEN_MAX_AGE) continue;
      const K = knowsOf(f);
      const tellers = here.filter(id => canSay(f, id));
      if (!tellers.length) continue;
      const t = tellers[0];
      const hearers = here.filter(id => id !== f.who && !K[id]);
      for (const id of hearers) K[id] = { from: t, day: d };
      if (bearerHere) forBearer.push({ f, t });
    }
    if (!forBearer.length || v.seenWordDay === d || G.over) return;
    forBearer.sort((p, q) => value(q.f.x, q.f.y, q.f.left, q.f.kind === 'kill') - value(p.f.x, p.f.y, p.f.left, p.f.kind === 'kill'));
    const { f, t } = forBearer[0];
    v.seenWordDay = d; f.told = true; f.toldDay = d; f.toldTo = "bearer";
    let where = 'out there';
    try { where = G.journeyPlaceName ? G.journeyPlaceName(f.x, f.y) : where; } catch (e) { warn('place', e); }
    if (/^(The|Unknown|A|An) /.test(where)) where = where[0].toLowerCase() + where.slice(1);
    saySign(f, heardLine(f, where, t));
    try { if (G.placeTell) G.placeTell('sign', f.mid, f.x, f.y, { day: f.left, by: f.who, via: t !== f.who ? t : undefined, told: true, what: f.kind, read: f.read, named: f.named }); } catch (e) { warn('account', e); }
  }
  // Each part: beasts leave sign where they are; people on ground with sign
  // find it or not; then news passes at Haven.
  function signTick() {
    signTick0();
    try { if (!G.over && G.state && G.state.village) passOn(); } catch (e) { warn('pass on', e); }
  }
  function signTick0() {
    if (G.over || !G.state || !G.state.village) return;
    const v = G.state.village, hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    for (const m of (G.worldMonsters ? G.worldMonsters() : [])) {
      if (!m || !m.id || m.tx == null || m.titan || m.networkNode) continue;
      const was = m._signAt;
      leave(m.id, m.tx, m.ty, 'track', was && (was.x !== m.tx || was.y !== m.ty) ? { x: was.x, y: was.y } : null);
      m._signAt = { x: m.tx, y: m.ty };
    }
    const rainy = G.state.weather === 'rain';
    const l = signs();
    for (let i = l.length - 1; i >= 0; i--) {
      if (rainy && l[i].kind !== 'kill') l[i].rain = (l[i].rain || 0) + 1;
      if (!readable(l[i])) l.splice(i, 1);
    }
    if (!l.length) return;
    const people = [];
    try { if (G.map && !(G.map.px === hx && G.map.py === hy)) people.push(['bearer', G.map.px, G.map.py]); } catch (e) { warn('bearer', e); }
    for (const id of (v.roster || [])) {
      if (id === G.villagerId || !alive(id)) continue;
      const n = nodeOf(id);
      if (n && !(n.x === hx && n.y === hy)) people.push([id, n.x, n.y]);
    }
    const F = finds(), d = day();
    for (const [who, x, y] of people) {
      const here = l.filter(g => g.x === x && g.y === y);
      if (!here.length) continue;
      let sd = null;
      if (who === 'bearer') { try { sd = G.standoffRead ? G.standoffRead() : null; } catch (e) { warn('standoff', e); } }
      for (const g of here) {
        if (who === 'bearer' && sd && sd.mid === g.mid) continue; // it is in front of you: that is no sign
        if (F.some(f => f.who === who && f.mid === g.mid && f.x === x && f.y === y && f.day === d)) continue;
        if (!finds1(who, g)) continue;
        const read = eyeOf(who) >= 1;
        let toward = null;
        if (read && g.from) {
          const d0 = Math.max(Math.abs(g.from.x - hx), Math.abs(g.from.y - hy)), d1 = Math.max(Math.abs(x - hx), Math.abs(y - hy));
          toward = d1 < d0 ? 'in' : d1 > d0 ? 'out' : null;
        }
        const f = { who, mid: g.mid, x, y, day: d, left: g.day, kind: g.kind, read, named: read && namedFor(g.mid), toward, told: false };
        if (who === 'bearer') {
          f.told = 'own';
          let where = 'here';
          try { where = G.journeyPlaceName ? G.journeyPlaceName(x, y) : where; } catch (e) { warn('place', e); }
          saySign(f, signLine(f, where));
          try { if (G.placeTell) G.placeTell('sign', g.mid, x, y, { day: g.day, by: G.villagerId, what: g.kind, read: f.read, named: f.named }); } catch (e) { warn('own sign', e); }
        }
        F.push(f);
        if (F.length > 24) {
          // Full: what was told or is past telling goes first, then the oldest.
          const gone = F.findIndex(x => x.told || d - x.day > SEEN_MAX_AGE);
          F.splice(gone >= 0 ? gone : 0, 1);
        }
        break; // one find a part each
      }
    }
  }
  // A kill: where a beast killed one of ours (corpses.js registerDeath).
  const _rd0 = G.registerDeath;
  if (typeof _rd0 === 'function') G.registerDeath = function (o) {
    let at = null, mid = null;
    try {
      const k = String((o && o.killerId) || '').split(':')[0];
      if (k && (G.data.monsters || []).some(m => m.id === k) && o && (o.kind === 'person' || o.kind === 'villager')) {
        mid = k;
        at = o.villagerId && o.villagerId !== G.villagerId && o.villagerId !== 'player' ? nodeOf(o.villagerId) : (G.map ? { x: G.map.px, y: G.map.py } : null);
      }
    } catch (e) { warn('kill', e); }
    const r = _rd0.apply(this, arguments);
    try { if (mid && at) leave(mid, at.x, at.y, 'kill', null); } catch (e) { warn('kill sign', e); }
    try { if (mid) { const v = G.state.village; (v.beastKilledOurs || (v.beastKilledOurs = {}))[mid] = day(); } } catch (e) { warn('killed ours', e); }
    return r;
  };
  const _ap0 = G.advancePart;
  if (typeof _ap0 === 'function') G.advancePart = function () {
    try { signTick(); } catch (e) { warn('signs', e); }
    return _ap0.apply(this, arguments);
  };

  Object.assign(G, {
    seenWordNote(vid, mid, x, y, how) { return note(vid, mid, x, y, how); },
    seenWordTell() { return tell(); },
    seenWordArrive(villageId, teller) { return arrive(villageId, teller); },
    seenWordSupply() { const a = arrivals(), l = list() || [], f = finds(); return { kept: l.length + a.length, told: l.concat(a).filter(x => x.told === true).length, signs: signs().length, found: f.length, foundTold: f.filter(x => x.told === true).length }; }, // wired-exempt: sims read the supply
    seenWordSigns() { return signs().map(g => Object.assign({}, g)); }, // wired-exempt: tests read the ground
    seenWordSignTick() { return signTick(); }, // wired-exempt: advancePart runs it each part; tests run it alone
    seenWordPending() { return (list() || []).concat(arrivals()).filter(s => !s.told).map(s => Object.assign({}, s)); }, // wired-exempt: tests read what waits to be told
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
        // through the Game method, so the census sees the wrap call it (world lane 2026-12-28)
        if (st !== 'ambush') for (const id of (ids || [])) G.seenWordNote(id, m.id, m.tx, m.ty, 'saw');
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
  // Who really arrives at Haven from somewhere (no new visitors):
  // help walking in (comms.js aidHelpArrived), a runner back (commsTick),
  // an envoy (rivals.js rivalsDaily's demand), word from someone asking to
  // join (membership.js considerApplications: heard, they have not come),
  // and a newcomer who lived there (takeMigrant).
  const _ha = G.aidHelpArrived;
  if (typeof _ha === 'function') G.aidHelpArrived = function (help) {
    const r = _ha.apply(this, arguments);
    try { if (help && help.villageId) arrive(help.villageId, { key: 'help:' + help.villageId, say: `${help.leader || 'Their leader'} of ${vname(help.villageId) || 'their fire'}` }); } catch (e) { warn('help', e); }
    return r;
  };
  const _ct = G.commsTick;
  if (typeof _ct === 'function') G.commsTick = function () {
    const before = (G.state.aidRunners || []).filter(rn => rn && rn.phase === 'back' && (rn.partsLeft | 0) <= 1).slice();
    const r = _ct.apply(this, arguments);
    try {
      const now = G.state.aidRunners || [];
      for (const rn of before) if (now.indexOf(rn) < 0 && rn.vid && alive(rn.vid)) {
        let who = 'Your runner';
        try { who = G.placeLoreWho ? G.placeLoreWho(rn.vid) : who; } catch (e) { warn('who', e); }
        arrive(rn.targetId, { key: rn.vid, say: who, vid: rn.vid });
      }
    } catch (e) { warn('runner', e); }
    return r;
  };
  const _rd = G.rivalsDaily;
  if (typeof _rd === 'function') G.rivalsDaily = function () {
    const R0 = ((G.state.rivals || {}).demands) || {};
    const was = {}; for (const k of Object.keys(R0)) was[k] = R0[k] && R0[k].day;
    const r = _rd.apply(this, arguments);
    try {
      const R1 = ((G.state.rivals || {}).demands) || {};
      for (const k of Object.keys(R1)) if (R1[k] && R1[k].day === day() && was[k] !== day()) arrive(k, { key: 'envoy:' + k, say: `${vname(k) || 'A rival'}'s envoy` });
    } catch (e) { warn('envoy', e); }
    return r;
  };
  const _ca = G.considerApplications;
  if (typeof _ca === 'function') G.considerApplications = function () {
    const m0 = G.mshipState ? G.mshipState() : null, n0 = m0 && m0.applications ? m0.applications.length : 0;
    const r = _ca.apply(this, arguments);
    try {
      const apps = (m0 && m0.applications) || [];
      for (const app of apps.slice(n0)) if (app && app.fromVillage) arrive(app.fromVillage, { key: 'app:' + (app.id || app.name), say: `Word from ${app.name || 'someone'}`, heard: true });
    } catch (e) { warn('application', e); }
    return r;
  };
  const _tm = G.takeMigrant;
  if (typeof _tm === 'function') G.takeMigrant = function (villageId, name, opts) {
    const r = _tm.apply(this, arguments);
    try { if (r && r.ok && !r.road && villageId) arrive(villageId, { key: r.id || ('new:' + name), say: r.name || name || 'The newcomer', vid: r.id || null }); } catch (e) { warn('newcomer', e); }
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
          // Only word of the beast itself ('met'). Sign is tracks, not the
          // beast, and its kind may be one the finder could not read: "saw
          // <beast> here" would say what nobody knows (lead, 2026-12-25).
          if (!a || a.kind !== 'met' || !a.told || a.gone != null || !a.by || a.by === G.villagerId) continue;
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
