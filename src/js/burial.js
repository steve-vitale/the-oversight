// @ontology
// system: burial
// description: Residents bury their own dead (w9 2026-12-26, the lead's call, ours under Steve's "Design through people, not mechanics" and "If you don't know, it doesn't show"). Those close to someone who died out on the land want to bury them where they lie. They go only when they know where the body is, can reach it and are fit, and they judge the ground by what they know killed the dead. They may go unasked: the evening row tells you they are going, and you may go with them, ask them to wait, or say nothing. They bury the body where it lies, its things go into the ground with it apart from one keepsake, and the marker is raised at the fire when they are home.
// provides:
//   - burialSnapshot(corpse, opts) -> the plan for this death: who was close to them when they died (called from deathNewsOpen, before removeVillager); none for the bearer
//   - burialPlans() -> {deadVid: plan} the deaths someone wants to bury
//   - burialReady() -> [{plan, mid}] each mourner who could set out now: knows where, can reach it, fit, at Haven, the body unburied
//   - burialAsk() -> {mourners, dead, text} the row at the fire (the bearer at Haven), null when nobody is waiting on you
//   - burialAnswer(choice) -> {ok}: 'with' (go with them at first light), 'wait' (ask them to wait), 'say' (say nothing)
//   - burialWeigh(plan, mid, asked) -> {go, grief, fear, trust} how they decide, no dice
//   - burialPick(vid, hx, hy) -> objective fields for a BURY errand, {hold:true} to wait at the door for the bearer, or null (called from objPick)
//   - burialDigAt(vid) -> true when they buried the body here (called from objAwayStep at the body)
//   - burialDawn() -> [{kind:'meet', text, go:{kind:'bury', vid, target, label}}] who waits at the door for you this dawn (through nightWord)
//   - burialGoWith(vid) -> {ok, line, target}: they walk beside you to the body
//   - burialTick() -> each part: the marker when the digger is home, the walk beside you, the counts (rides deathNewsTick)
//   - burialStats() -> {wants, answers, departs, digs, withBearer, marks, waitsStayed, waitsWent, walkDeaths:{cause:n}, partsAway, residentParts}
//   - burialOn() -> false when BURIAL=0 (the A/B arm)
// rules:
//   - knows_where: they set out only for a body whose place they know: they carried the word, or word came home from someone who knew (deathNews carriers, heard and not given up) (code: burialReady)
//   - close_at_death: who wants to bury them is fixed when they died, from closeness then (code: burialSnapshot; data: tracks.json burial)
//   - danger_as_known: the ground is deadly to them when the dead were killed by a beast or a person, as the word told it; their temper decides how much that weighs (code: burialWeigh)
//   - not_permission: the row is not a request; they go unasked when grief outweighs their fear; asked to wait they weigh trust, fear and grief and may go anyway; asking the same person again costs trust (code: burialAnswer, burialPick)
//   - one_row: one row a day; several dead and several mourners are named together (code: burialAsk)
//   - only_the_listed: only the people named close at the death go (code: burialSnapshot, burialReady)
//   - at_haven_next_morning: a body at Haven is buried there the next morning by a close mourner at Haven: no walk, no row, a work part and the rot dose; the bearer's body stays the successor's act (code: _burialAtHome, burialSnapshot; the lead's call 2026-12-26)
//   - in_the_ground: the body is buried where it lies, with its things apart from one keepsake; the marker rises at the fire when they are home and Haven hears it then (code: burialDigAt, burialTick)
// consumes:
//   - deathNewsOpen, deathNewsTick, nightWord, journeyWalk (wrapped); a body the bearer buried (corpse.buried) closes the plan in burialReady
//   - pairAffinity, npcTemper, npcMaxDist, fitToRangeHp, npcNeeds, npcNode, objDist, objOf, bumpTrust, exposeBody, villagerMishap, corpseStageInfo, corpseTrauma, addTrauma, createGrave, graveFor, havenHearthSay, travelingWith, partyState, setEngaged, callName, itemDisplayName
//   - state.village (burials, deathNews, roster, trust, health, sick, away, followers), data.tracks.burial
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (w, e) => console.warn('[burial] ' + w, e && e.message ? e.message : e);
  const today = () => ((G.state && G.state.scholar) || {}).day || 0;
  const cfg = () => (((G.data || {}).tracks || {}).burial) || { closeAffinity: 25, maxMourners: 2, hungerMax: 55, digParts: 1, waitsFree: 1, waitTrustCost: 3, fear: {} };
  const cap = t => { const s = String(t || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  const first = (vid) => { try { return String(G.callName ? G.callName(vid) : G.displayName(vid)); } catch (e) { warn('name', e); return 'someone'; } };
  // The dead as you call them; one you never knew by name is their dead.
  const deadName = (vid) => { const n = first(vid); return /^(the |someone)/.test(n) ? 'their dead' : n; };
  const join = (xs) => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  const hv = () => { const v = G.state.village || {}; return { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 }; };
  const bearerHome = () => { const h = hv(); return G.map.px === h.x && G.map.py === h.y; };
  const alive = (id) => ((G.state.village || {}).roster || []).includes(id);
  const corpseOf = (p) => (G.corpses ? G.corpses() : []).find(c => c && c.id === p.cid) || null;
  const stats = () => {
    const v = G.state.village;
    v.burialStats = v.burialStats || { wants: 0, answers: {}, departs: 0, digs: 0, withBearer: 0, marks: 0, waitsStayed: 0, waitsWent: 0, walkDeaths: {}, partsAway: 0, residentParts: 0 };
    return v.burialStats;
  };
  const withYou = () => { try { return G.travelingWith ? (G.travelingWith() || []) : []; } catch (e) { warn('with you', e); return []; } };

  Object.assign(G, {
    burialOn() { return !(typeof process !== 'undefined' && process.env && process.env.BURIAL === '0'); },
    burialStats() { return stats(); },
    burialPlans() { const v = G.state.village || {}; v.burials = v.burials || {}; return v.burials; },

    burialSnapshot(corpse, opts) {
      if (opts && opts.player) return null; // the bearer stays the successor's act
      if (!G.burialOn() || !corpse || !G.corpseIsPerson(corpse)) return null;
      const vid = corpse.villagerId, v = G.state.village || {};
      if (!vid || vid === G.villagerId || !(G.deathOnRoster ? G.deathOnRoster(vid) : (v.roster || []).includes(vid))) return null;
      const h = hv();
      if (!corpse.node) return null;
      const atHaven = corpse.node.x === h.x && corpse.node.y === h.y; // at Haven: no walk; buried the next morning
      const C = cfg();
      const close = [];
      for (const id of v.roster || []) {
        if (id === vid || id === G.villagerId) continue;
        let a = 0;
        try { a = G.pairAffinity(vid, id); } catch (e) { warn('affinity', e); continue; }
        if (a >= C.closeAffinity) close.push({ id, a });
      }
      if (!close.length) return null;
      close.sort((p, q) => q.a - p.a || (p.id < q.id ? -1 : 1));
      const deadly = G._burialDeadly(corpse);
      const m = {};
      for (const c of close.slice(0, C.maxMourners || 2)) m[c.id] = { grief: Math.min(1, c.a / 60), waits: 0, answer: null, answerDay: null, state: 'wants', decidedDay: null, decision: null };
      const plan = { dead: vid, cid: corpse.id, name: corpse.name || 'someone', x: corpse.node.x, y: corpse.node.y, day: today(), cause: corpse.cause || null, deadly, m, state: 'open', atHaven };
      G.burialPlans()[vid] = plan;
      stats().wants += Object.keys(m).length;
      return plan;
    },

    // The ground is deadly as the word told it: a beast or a person killed them.
    _burialDeadly(corpse) {
      const C = cfg(), cause = String(corpse.cause || '').toLowerCase();
      if (corpse.monsterId || (corpse.killerId && corpse.killerId !== corpse.villagerId)) return true;
      if (C.deadlyCause && new RegExp(C.deadlyCause, 'i').test(cause)) return true;
      const D = G.data || {};
      const named = (xs) => (Array.isArray(xs) ? xs : Object.values(xs || {})).some(m => m && m.name && cause.indexOf(String(m.name).toLowerCase()) >= 0);
      return named(D.monsters) || named(D.animals);
    },
    // Do they know where the body lies?
    _burialKnows(p, mid) {
      const rec = ((G.state.village || {}).deathNews || {})[p.dead];
      if (!rec) return false;
      if ((rec.carriers || []).indexOf(mid) >= 0) return true;
      return !!(rec.heard && rec.heardBy !== 'given up');
    },
    _burialFit(mid) {
      const v = G.state.village || {}, C = cfg();
      const hp = (v.health || {})[mid] !== undefined ? v.health[mid] : 100;
      if (hp < (G.fitToRangeHp ? G.fitToRangeHp() : 70)) return false;
      if ((v.sick || {})[mid]) return false;
      let n = {};
      try { n = G.npcNeeds(mid) || {}; } catch (e) { warn('needs', e); }
      return (n.hunger || 0) <= C.hungerMax;
    },
    _burialAtHaven(mid) {
      const v = G.state.village || {}, h = hv();
      if ((v.away || {})[mid]) return false;
      let n = null;
      try { n = G.npcNode(mid); } catch (e) { warn('node', e); return false; }
      return !!n && n.nx === h.x && n.ny === h.y;
    },
    burialReady() {
      const out = [];
      if (!G.burialOn()) return out;
      const h = hv();
      for (const p of Object.values(G.burialPlans())) {
        if (!p || p.state !== 'open' || p.atHaven) continue;
        const c = corpseOf(p);
        if (!c || c.buried) { p.state = 'gone'; continue; }
        for (const mid of Object.keys(p.m)) {
          const mm = p.m[mid];
          if (mm.state !== 'wants' || !alive(mid)) continue;
          let reach = 0;
          try { reach = G.npcMaxDist(mid); } catch (e) { warn('reach', e); continue; }
          if (G.objDist(h.x, h.y, p.x, p.y) > reach) continue;
          if (!G._burialKnows(p, mid) || !G._burialFit(mid) || !G._burialAtHaven(mid)) continue;
          out.push({ plan: p, mid });
        }
      }
      return out;
    },

    burialWeigh(p, mid, asked) {
      const C = cfg(), v = G.state.village || {}, mm = p.m[mid];
      let temper = 'steady';
      try { temper = G.npcTemper(mid) || 'steady'; } catch (e) { warn('temper', e); }
      const fear = p.deadly ? ((C.fear || {})[temper] != null ? C.fear[temper] : 0.4) : 0;
      const trust = ((v.trust || {})[mid] != null ? v.trust[mid] : 10) / 100;
      const grief = mm.grief;
      const go = asked ? grief > trust + fear : grief > fear;
      return { go, grief, fear, trust, temper };
    },

    burialAsk() {
      if (!G.burialOn() || !bearerHome() || G.over) return null;
      const d = today();
      // Only those who mean to go: the afraid say nothing of it.
      const rows = G.burialReady().filter(r => r.plan.m[r.mid].answerDay !== d && G.burialWeigh(r.plan, r.mid, false).go);
      if (!rows.length) return null;
      const mids = [...new Set(rows.map(r => r.mid))], deads = [...new Set(rows.map(r => r.plan.dead))];
      const plans = deads.map(id => G.burialPlans()[id]);
      const who = cap(join(mids.map(first))), dead = join(plans.map(p => deadName(p.dead)));
      const one = mids.length === 1;
      const danger = plans.some(p => p.deadly) ? ` What killed ${plans.length === 1 && !/^their /.test(deadName(plans[0].dead)) ? deadName(plans[0].dead) : 'them'} may still be out there.` : '';
      const text = `${who} ${one ? 'wants' : 'want'} to bury ${dead} where they lie. They mean to go at first light.${danger}`;
      return { mourners: mids, dead: deads, text, rows };
    },
    burialAnswer(choice) {
      const a = G.burialAsk();
      if (!a) return { ok: false, why: 'gone' };
      const d = today(), C = cfg(), st = stats();
      st.answers[choice] = (st.answers[choice] || 0) + 1;
      for (const r of a.rows) {
        const mm = r.plan.m[r.mid];
        mm.answer = choice; mm.answerDay = d;
        if (choice === 'wait') {
          mm.waits = (mm.waits || 0) + 1;
          if (mm.waits > (C.waitsFree || 0) && G.bumpTrust) {
            try { G.bumpTrust(r.mid, -(C.waitTrustCost || 0), 'asked again to leave ' + first(r.plan.dead) + ' unburied'); } catch (e) { warn('trust', e); }
          }
        }
      }
      const who = cap(join(a.mourners.map(first)));
      if (choice === 'with') G.say(`${who} will wait for you at the door at first light.`);
      else if (choice === 'wait') G.say(`You ask ${a.mourners.map(first).join(' and ')} to wait. They hear you out.`);
      return { ok: true };
    },

    // At their dawn pick (objPick): do they go today?
    burialPick(vid, hx, hy) {
      if (!G.burialOn()) return null;
      const d = today();
      const row = G.burialReady().find(r => r.mid === vid);
      if (!row) return null;
      const p = row.plan, mm = p.m[vid];
      if (withYou().includes(vid)) return { hold: true };
      const said = mm.answerDay === d - 1 || mm.answerDay === d ? mm.answer : null;
      // Said you would go with them: they wait for first light, and at the
      // door through it; past it they go alone.
      if (said === 'with' && (mm.answerDay === d || (G.dayPart || 0) === 0)) return { hold: true };
      if (mm.decidedDay !== d) {
        const w = G.burialWeigh(p, vid, said === 'wait');
        mm.decidedDay = d; mm.decision = w.go ? 'go' : 'stay';
        if (said === 'wait') { if (w.go) stats().waitsWent++; else stats().waitsStayed++; }
      }
      if (mm.decision !== 'go') return null;
      const dist = Math.max(1, G.objDist(hx, hy, p.x, p.y));
      return { kind: 'BURY', purpose: 'bury', state: 'ready', indoor: false, tx: p.x, ty: p.y, tightness: dist, partsLeft: 2 * dist + 1 + (cfg().digParts || 1), buryDead: p.dead, targetVid: null, companion: null, solo: true };
    },
    _burialDeparted(vid, o) {
      const p = G.burialPlans()[o.buryDead];
      if (!p || !p.m[vid]) return;
      p.m[vid].state = 'out';
      stats().departs++;
    },

    // The dig: the body goes into the ground where it lies.
    _burialDig(p, mid, withBearer) {
      const c = corpseOf(p);
      if (!c || c.buried) { p.state = 'gone'; return false; }
      const st = G.corpseStageInfo(c);
      c.buried = true;
      const items = (c.items || []).filter(i => i && (i.units == null ? 1 : i.units) > 0);
      const keep = items.find(i => !(Number(i.kcalEach) > 0)) || items[0] || null;
      const keepName = keep ? String(G.itemDisplayName ? G.itemDisplayName(keep) : (keep.name || 'something')).toLowerCase().replace(/^(a|an|the|some) /, '') : null;
      c.items = keep ? (c.items || []).filter(i => i !== keep) : (c.items || []);
      // The rot doses whoever digs (no roll: the body load builds).
      try {
        if (G.exposeBody(mid, 'rot', st.diseaseP)) G.villagerMishap(mid, st.diseaseDmg, 'burying the dead');
      } catch (e) { warn('dose', e); }
      if (withBearer) {
        const trauma = Math.max(1, Math.round(G.corpseTrauma(c) * 0.6));
        try { G.addTrauma(trauma); } catch (e) { warn('trauma', e); }
        G.say(`You and ${first(mid)} bury ${first(p.dead)} where they lie.${keepName ? ` ${cap(first(mid))} keeps the ${keepName}; the rest goes into the ground.` : ''} (+${trauma} trauma)`);
      }
      p.state = 'dug'; p.dugBy = mid; p.dugDay = today(); p.keepsake = keepName; p.withBearer = !!withBearer;
      p.m[mid].state = 'dug';
      const s = stats(); s.digs++; if (withBearer) s.withBearer++;
      try { if (G.tele) G.tele('burial_dug', { who: mid, dead: p.dead, withBearer: !!withBearer }); } catch (e) { warn('tele', e); }
      return true;
    },
    burialDigAt(vid) {
      const o = G.objOf(vid);
      const p = G.burialPlans()[o.buryDead];
      o.state = 'returning';
      if (!p || p.state !== 'open') return false;
      return G._burialDig(p, vid, false);
    },

    burialDawn() {
      const out = [];
      if (!G.burialOn() || (G.dayPart || 0) !== 0 || !bearerHome() || G.over) return out;
      const d = today();
      for (const r of G.burialReady()) {
        const mm = r.plan.m[r.mid];
        if (mm.answer !== 'with' || mm.answerDay !== d - 1) continue;
        const nm = first(r.mid);
        out.push({ kind: 'meet', text: `${cap(nm)} is at the door with a spade. You said you would go with them to bury ${deadName(r.plan.dead)}.`, go: { kind: 'bury', vid: r.mid, target: { x: r.plan.x, y: r.plan.y }, label: `Go with ${/^the /.test(nm) ? 'them' : nm}` } });
      }
      return out;
    },
    burialGoWith(vid) {
      const r = G.burialReady().find(q => q.mid === vid);
      if (!r || (G.dayPart || 0) !== 0) return { ok: false, line: 'Nobody is waiting at the door now.' };
      const v = G.partyState();
      v.followers = v.followers || [];
      if (!v.followers.includes(vid) && !withYou().includes(vid)) v.followers.push(vid);
      try { G.setEngaged(vid, 8); } catch (e) { warn('engaged', e); }
      r.plan.m[vid].state = 'with';
      r.plan.m[vid].addedFollower = true;
      return { ok: true, line: `${cap(first(vid))} falls in beside you.`, target: { x: r.plan.x, y: r.plan.y } };
    },
    _burialWalkStep() {
      for (const p of Object.values(G.burialPlans())) {
        if (!p || (p.state !== 'open' && p.state !== 'dug')) continue;
        for (const mid of Object.keys(p.m)) {
          const mm = p.m[mid];
          if (mm.state !== 'with' && !(mm.state === 'dug' && p.withBearer)) continue;
          if (!alive(mid) || !withYou().includes(mid)) { if (mm.state === 'with') mm.state = 'wants'; continue; }
          if (mm.state === 'with' && p.state === 'open' && G.map.px === p.x && G.map.py === p.y) G._burialDig(p, mid, true);
          if (bearerHome()) G._burialHome(p, mid);
        }
      }
    },
    _burialHome(p, mid) {
      const mm = p.m[mid];
      if (mm.addedFollower) {
        const v = G.partyState();
        v.followers = (v.followers || []).filter(id => id !== mid);
        mm.addedFollower = false;
      }
      if (mm.state === 'with') { mm.state = 'wants'; return; } // home without reaching them
      if (p.state !== 'dug' || p.marked) return;
      p.marked = true; p.state = 'done'; mm.state = 'done';
      const c = corpseOf(p);
      let g = null;
      try { g = c && G.createGrave ? G.createGrave(c) : null; } catch (e) { warn('grave', e); }
      if (g && p.keepsake) g.keepsake = p.keepsake;
      stats().marks++;
      const line = p.atHaven
        ? `${cap(first(mid))} buried ${deadName(p.dead)} by Haven this morning${p.keepsake ? `, and keeps the ${p.keepsake} by the marker at the fire` : ''}.`
        : p.withBearer
        ? (p.keepsake ? `${cap(first(mid))} sets the ${p.keepsake} by ${first(p.dead)}'s marker at the fire.` : '')
        : `${cap(first(mid))} is back. ${cap(first(mid))} buried ${first(p.dead)} where they lay${p.keepsake ? `, and brought home the ${p.keepsake}. It sits by the marker at the fire` : ''}.`;
      if (line) { try { if (G.havenHearthSay) G.havenHearthSay(line); else G.say(line); } catch (e) { warn('home line', e); } }
      try { if (G.remember) G.remember(mid, 'buried_' + p.dead, 'buried ' + first(p.dead) + ' where they fell'); } catch (e) { warn('remember', e); }
    },
    // A body at Haven: the close mourners at Haven bury it there the next
    // morning. No walk and no row; it costs one of them a work part and the
    // rot dose.
    _burialAtHome() {
      if ((G.dayPart || 0) > 1) return;
      const d = today(), v = G.state.village || {};
      for (const p of Object.values(G.burialPlans())) {
        if (!p || !p.atHaven || p.state !== 'open' || d <= p.day) continue;
        const c = corpseOf(p);
        if (!c || c.buried) { p.state = 'gone'; continue; }
        const mid = Object.keys(p.m).find(id => alive(id) && G._burialAtHaven(id) && !(v.sick || {})[id]);
        if (!mid) continue;
        if (!G._burialDig(p, mid, false)) continue;
        try {
          const o = G.objOf(mid);
          o.kind = 'HAVEN_CHORE'; o.purpose = 'chore'; o.indoor = true; o.state = 'indoor';
          const h = hv(); o.tx = h.x; o.ty = h.y; o.tightness = 0; o.partsLeft = 1; o.chore = 'bury';
          o.targetVid = null; o.companion = null;
        } catch (e) { warn('dig part', e); }
        const s = stats(); s.partsAway++; s.havenDigs = (s.havenDigs || 0) + 1;
        G._burialHome(p, mid);
      }
    },
    burialTick() {
      if (!G.burialOn()) return;
      const v = G.state.village || {}, s = stats();
      s.residentParts += Math.max(0, (v.roster || []).filter(id => id !== G.villagerId).length);
      const plans = G.burialPlans();
      for (const p of Object.values(plans)) {
        if (!p) continue;
        for (const mid of Object.keys(p.m)) {
          const mm = p.m[mid];
          if ((mm.state === 'out' || (mm.state === 'dug' && !p.withBearer)) && alive(mid)) {
            if ((v.away || {})[mid] && (v.away[mid].purpose === 'bury')) s.partsAway++;
            else if (mm.state === 'dug' && G._burialAtHaven(mid)) G._burialHome(p, mid);
            else if (mm.state === 'out' && G._burialAtHaven(mid)) mm.state = 'wants'; // came home without digging
          }
          if (mm.state === 'with' || (mm.state === 'dug' && p.withBearer && !p.marked)) {
            s.partsAway++;
            try { G.setEngaged(mid, 8); } catch (e) { warn('engaged', e); }
          }
        }
      }
      G._burialAtHome();
      G._burialWalkStep();
    },
  });

  // Who was close to them is read at the death, before removeVillager.
  const _open = G.deathNewsOpen;
  if (typeof _open === 'function') G.deathNewsOpen = function (corpse, opts) {
    const vid = corpse && corpse.villagerId, v = G.state.village || {};
    // Deaths on a burial walk, by cause.
    try {
      if (vid && G.burialOn()) {
        const onWalk = ((v.away || {})[vid] && v.away[vid].purpose === 'bury') || Object.values(G.burialPlans()).some(p => p && p.m[vid] && (p.m[vid].state === 'with' || p.m[vid].state === 'out'));
        if (onWalk) { const s = stats(); const k = corpse.cause || 'unknown'; s.walkDeaths[k] = (s.walkDeaths[k] || 0) + 1; }
      }
    } catch (e) { warn('walk death', e); }
    const r = _open.apply(this, arguments);
    try { G.burialSnapshot(corpse, opts); } catch (e) { warn('snapshot', e); }
    return r;
  };
  const _tick = G.deathNewsTick;
  if (typeof _tick === 'function') G.deathNewsTick = function () {
    const r = _tick.apply(this, arguments);
    try { G.burialTick(); } catch (e) { warn('tick', e); }
    return r;
  };
  const _word = G.nightWord;
  if (typeof _word === 'function') G.nightWord = function () {
    const r = _word.apply(this, arguments) || [];
    let b = [];
    try { b = G.burialDawn(); } catch (e) { warn('dawn', e); }
    return b.concat(r);
  };
  const _walk = G.journeyWalk;
  if (typeof _walk === 'function') G.journeyWalk = function () {
    const r = _walk.apply(this, arguments);
    try { G._burialWalkStep(); } catch (e) { warn('walk', e); }
    return r;
  };
})();
