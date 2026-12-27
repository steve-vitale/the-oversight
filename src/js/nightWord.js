// @ontology
// system: night-word
// description: What the night brought, told at dawn, and the people waiting for you there (blind study 1 items P, W and U, 2026-12-23: "No word about what my helpers did", "It told me to check the snare tomorrow ... there's nothing about a snare anywhere", "Said I'd meet Ursula at the sugar maple at sunup. Where is that?"). The engine already checked every trap at the day's end, tried every promised outing at dawn and kept the errand, but said it all into the log, which no play-loop screen reads. This file keeps those words for the dawn screen, and lets the bearer keep a dawn meeting.
// provides:
//   - nightNote(kind, text, extra) -> keeps one line for the coming dawn (any system may leave one); extra.thisDawn: said after the day has turned, so for this one
//   - nightWord() -> [{kind, text, go?}] this dawn's lines, most pressing first: who is waiting (go: meet), what the traps and nets took, words broken or missed overnight, the errand you carry (go: errand), the snares that stand empty
//   - nightWordHere() -> [{kind, text}] first light away from Haven, on the ground you woke on: what you would know there yourself
//   - dawnMeetings() -> [{vid, favorId, kind, name, spot, text, target}] the people waiting at Haven this dawn to walk out with you
//   - dawnMeetingPlan(vid) -> the journey plan to the place they named (journeys.js plan, with target.outing = vid), null when nobody is waiting
//   - goWithThem(vid) -> {ok, line}: they come to your side of the door and the outing starts (performForageFavor / performWaterFavor)
//   - outingChoices() -> [{id, vid, label, sub}] what the two of you can do on this ground now
//   - outingDo(vid) -> {ok, line}: does it, through the favor's own checked call
//   - outingUnload() -> [line]: home with both shares, they go in (called when a journey reaches Haven)
//   - outingSpot(f) -> {x, y} the ground a promised pantry run was named for, kept on the favor (f.spotAt)
// rules:
//   - said_not_made: nothing here decides a catch, a kept word or a broken one; the lines are the ones the engine said (code: hear, checkTraps/checkNets/checkPromises wrappers)
//   - news_waits_at_home: waking away from Haven you are told only what you would know yourself (the trap you slept beside, what a trap put in your hands, the errand you carry); the rest is kept for your next first light at home (code: store, nightWord, nightWordHere)
//   - empty_is_news: a set trap that took nothing is said too, once a dawn, because "check it tomorrow" was a promise (code: checkTraps wrapper)
//   - named_ground: a meeting is aimed at the ground the villager named: its side of Haven, its kind of land, or land where the plant they named grows; chosen once, no dice (code: outingSpot)
//   - appointment: pressing "go" is the bearer coming to the door, so the partner steps to the bearer's side of it; the automatic dawn attempt (favor-outing.js) still never moves anyone through the door (code: goWithThem)
//   - no_chore: the shares go into the stores when you get home, without a press ("Decisions, not chores.") (code: journeyWalk wrapper)
//   - went_is_went: ground worked together that gave nothing known for food closes the promise as released, at no cost; before, it rotted as "it never happened" (code: outingUnload)
//   - missed_is_answered: a dawn you were waited for and did not use is answered by that person, in their own temper, before the promise breaks (code: missedLines, checkPromises wrapper)
// consumes:
//   - checkTraps, checkNets, checkPromises, journeyWalk (wrapped), journeyPlanTo, journeyStart, journeyAtHome
//   - forageFavorAction, performForageFavor, waterFavorAction, performWaterFavor, forageFavorWaiting, waterFavorWaiting, favorHomePoint, npcSetInside, npcInside, npcTemper, callName
//   - state.village, state.scholar, state.nightWord, data.plants
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const today = () => ((G.state && G.state.scholar) || {}).day || 0;
  const first = (vid) => { try { return G.callName(vid); } catch (e) { console.warn('[night-word] name', e); return 'someone'; } };
  // On a button: a name, or "them" when you have none for them yet.
  const short = (nm) => /^the /.test(nm) ? 'them' : nm;
  const cap = t => { const s = String(t || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  const haul = xs => (xs || []).reduce((n, i) => n + (Number(i.kcalEach) || 0) * (Number(i.units) || 0), 0);
  const litres = xs => (xs || []).reduce((n, w) => n + (Number(w.liters) || 0), 0);
  const home = () => G.favorHomePoint();
  const atHome = () => { const h = home(); return G.map.px === h.x && G.map.py === h.y; };

  // ---------- what was said overnight ----------
  // Lines are kept for the day they will be read on: the day's end runs
  // before the day turns, so a note made there is for tomorrow.
  function store(forDay) {
    const n = G.state.nightWord;
    if (n && n.day === forDay) return n;
    // Slept away from Haven: its news waits until a first light at home. A
    // trap that stood empty is not kept: only the latest look is worth telling.
    const wait = n && n.away ? n.items.filter(i => !i.mine && i.kind !== 'empty') : [];
    const away = atHome() ? null : { x: G.map.px, y: G.map.py };
    return (G.state.nightWord = { day: forDay, items: wait.slice(-6), away });
  }
  const tidy = t => String(t || '').replace(/<[^>]*>/g, '').replace(/^\s*\u{1FAA4}\s*TRAP:\s*/u, '').replace(/\s*\(-?\d+ trust\)/g, '').replace(/\s+/g, ' ').trim();
  function hear(fn, take) {
    const _say = G.say, own = Object.prototype.hasOwnProperty.call(G, 'say');
    G.say = function (t) { try { take(String(t == null ? '' : t)); } catch (e) { console.warn('[night-word] hear', e); } return _say.apply(this, arguments); };
    try { return fn(); } finally { if (own) G.say = _say; else delete G.say; }
  }
  const note = (kind, text, extra) => { const t = tidy(text); if (t) store(today() + (extra && extra.thisDawn ? 0 : 1)).items.push(Object.assign({ kind, text: t.charAt(0).toUpperCase() + t.slice(1) }, extra || {})); };

  function mySnares() {
    const out = [], tiles = (G.map && G.map.tiles) || [];
    for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) for (const tr of (tiles[y][x].traps || [])) if (!tr.owner) out.push({ x, y, tr });
    return out;
  }
  const _traps = G.checkTraps;
  G.checkTraps = function () {
    const said = [], out = !atHome();
    store(today() + 1);
    const set = mySnares();
    const game = s => Object.values(G.map.tiles[s.y][s.x].wildlife || {}).reduce((n, k) => n + k, 0);
    const was = new Map(set.map(s => [s.tr, { uses: s.tr.uses, game: G.map.tiles[s.y][s.x].wildlife ? game(s) : null }]));
    const r = hear(() => _traps.apply(this, arguments), t => said.push(t));
    try {
      // What a trap took comes to your own hands, wherever you lie; that one
      // stands empty somewhere else is not yours to know until you are home.
      // The one that fought back is told first: the waking card holds two.
      said.sort((a, b) => /is alive in the /.test(b) - /is alive in the /.test(a));
      for (const t of said) note('trap', t, { mine: !/sits empty/.test(t) || /\bhere sits empty/.test(t) });
      // The ones nothing was said of stand empty; one line for all of them.
      const quiet = mySnares().filter(s => { const w = was.get(s.tr); return w && w.uses === s.tr.uses && (w.game == null || game(s) >= w.game); });
      const caught = set.length - quiet.length;
      for (const s of set) if (!quiet.some(q => q.tr === s.tr)) s.tr.tookDay = today() + 1;
      // Slept beside one of them: that one you can see for yourself.
      const by = out ? quiet.filter(s => s.x === G.map.px && s.y === G.map.py) : [];
      if (by.length) {
        if (!said.some(t => /\bhere sits empty/.test(t))) note('empty', `${by.length === 1 ? 'Your ' + trapName(by[0].tr) + ' here' : 'Your traps here'} took nothing in the night. ${by.length === 1 ? 'It is' : 'They are'} still set.`, { mine: true });
      } else if (quiet.length && !said.some(t => /sits empty/.test(t)) ) {
        const names = [...new Set(quiet.map(s => G.journeyPlaceName ? String(G.journeyPlaceName(s.x, s.y)).toLowerCase() : 'the wild'))];
        const what = quiet.length === 1 ? 'Your ' + trapName(quiet[0].tr) : 'Your other traps';
        note('empty', quiet.length === 1 ? `${what} at the ${names[0].replace(/^the /, '')} took nothing in the night. It is still set.`
          : `${caught ? what : 'Your traps'} at the ${names.map(n => n.replace(/^the /, '')).join(' and the ')} took nothing in the night. They are still set.`);
      }
    } catch (e) { console.warn('[night-word] traps', e); }
    return r;
  };
  function trapName(tr) { const r = (G.data.recipes || []).find(q => q.id === tr.recipeId); return String((r && r.name) || 'trap').toLowerCase(); }
  const _nets = G.checkNets;
  if (typeof _nets === 'function') G.checkNets = function () { return hear(() => _nets.apply(this, arguments), t => note('trap', t, { mine: !/elsewhere sits empty/.test(t) })); };

  // ---------- a dawn you were waited for ----------
  // Their own temper; what they did is what the engine did: they waited at
  // Haven, or they walked out with you and no ground was worked.
  const WAITED = {
    bold: ['"I had both packs on my back," {n} says. "I took them off again."', '"Next time say no," {n} says. "I can carry a no."'],
    warm: ['"I waited by the door till the dew was gone," {n} says. "I thought maybe you\'d slept."', '"I kept your pack by mine," {n} says. "It\'s still there."'],
    cautious: ['"I counted to a thousand," {n} says. "Then I put the packs away."', '"I didn\'t go alone," {n} says. "I wasn\'t going to go alone."'],
    other: ['"I was at the door at first light," {n} says, and leaves it there.', '"Two packs, one of me," {n} says. "That was the morning."'],
  };
  const WALKED = {
    bold: ['"We were going to work {s}," {n} says. "We took a walk."'],
    warm: ['"I liked the walking," {n} says. "We never got to {s}, though."'],
    cautious: ['"We said {s}," {n} says. "We went somewhere else. I noticed."'],
    other: ['"We didn\'t get to {s}," {n} says. The packs hang flat on their hooks.'],
  };
  const temperOf = vid => { let t = ''; try { t = G.npcTemper ? G.npcTemper(vid) : ''; } catch (e) { console.warn('[night-word] temper', e); } return WAITED[t] ? t : 'other'; };
  function spotWords(f) {
    if (f.kind === 'water_haul') return 'the creek';
    if (f.spot) return f.spot;
    const m = String(f.whyLine || '').match(/(?:I know|Meet me at|Nobody's worked) (.+?)(?: \u2014| and we|\s+in days)/);
    return m ? m[1] : 'the green ground they know';
  }
  function runOf(f) { return f.kind === 'forage_help' ? f.forageRun : f.waterRun; }
  function runHaul(f) { const r = runOf(f); return !r ? 0 : f.kind === 'forage_help' ? haul(r.playerHaul) + haul(r.partnerHaul) + (r.forageCount || 0) : litres(r.partnerWater); }
  function missedLines() {
    const v = G.state.village || {}, d = today();
    for (const f of Object.values(v.favorLedger || {})) {
      if (!f || (f.kind !== 'forage_help' && f.kind !== 'water_haul') || f.state !== 'promised') continue;
      const p = (v.promises || {})[f.vid];
      if (!p || p.kept || p.favorId !== f.id || p.maker !== G.villagerId) continue;
      if (!(v.roster || []).includes(f.vid)) continue;
      const due = G.promiseDueDay(p);
      if (due == null || d >= due) continue; // the last day is the promise breaking, which says itself
      if (f.waitedDay !== d) continue;       // they were not there to wait
      const run = runOf(f);
      if (run && (run.returned || runHaul(f) > 0)) continue;
      const pool = (run ? WALKED : WAITED)[temperOf(f.vid)];
      const n = f.missedSaid || 0;
      f.missedSaid = n + 1;
      const line = pool[n % pool.length].replace('{s}', spotWords(f)).replace('{n}', first(f.vid));
      try { G.say(line); G.remember(f.vid, 'outing_missed', 'waited at dawn; you did not go'); } catch (e) { console.warn('[night-word] missed', e); }
    }
  }
  const _promises = G.checkPromises;
  G.checkPromises = function (kind) {
    if (kind != null) return _promises.apply(this, arguments);
    const said = [];
    const r = hear(() => { try { missedLines(); } catch (e) { console.warn('[night-word] missed', e); } return _promises.apply(this, arguments); }, t => said.push(t));
    for (const t of said) note('word', t);
    return r;
  };

  // ---------- the ground they named ----------
  const LAND = [
    [/creek/, ['creek', 'wetland']], [/meadow|slope/, ['meadow', 'trail_edge']], [/treeline|oak/, ['forest_floor', 'grove', 'thicket', 'trail_edge']],
    [/burn/, ['thicket', 'meadow']], [/ridge|rocks/, ['forest_floor', 'thicket', 'trail_edge']],
  ];
  const GREEN = { grove: 1, wetland: 1, creek: 1, meadow: 1, thicket: 1, trail_edge: 1, forest_floor: 1 };
  function outingSpot(f) {
    if (f.spotAt) return f.spotAt;
    const words = String(spotWords(f)).toLowerCase(), h = home();
    const plant = (G.data.plants || []).filter(p => p.name && words.includes(String(p.name).toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
    const likes = plant && plant.tileAffinity ? (Array.isArray(plant.tileAffinity) ? plant.tileAffinity : Object.keys(plant.tileAffinity)) : null;
    const land = likes || (LAND.find(([re]) => re.test(words)) || [null, Object.keys(GREEN)])[1];
    const side = { east: [1, 0], west: [-1, 0], north: [0, -1], south: [0, 1] }[(words.match(/\b(east|west|north|south)\b/) || [])[1]] || null;
    let best = null;
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
      const t = G.tileAt(x, y), dx = x - h.x, dy = y - h.y, d = Math.abs(dx) + Math.abs(dy);
      if (!d || d > 4 || !GREEN[t.type] || (G.isSafeTile && G.isSafeTile(x, y))) continue;
      const i = land.indexOf(t.type);
      let s = -0.5 * d + (i < 0 ? 0 : 4 - i * 0.5);
      if (side) s += 1.5 * Math.sign(dx * side[0] + dy * side[1]);
      const F = S.forage;
      if (F && F.canForage && !F.canForage(t)) s -= 6;
      if (best == null || s > best.s) best = { s, x, y };
    }
    if (best) f.spotAt = { x: best.x, y: best.y };
    return f.spotAt || null;
  }

  function creekAt() {
    const h = home(); let best = null;
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
      if (G.map.tiles[y][x].type !== 'creek' || !G.mapSeen(x, y)) continue;
      const d = Math.abs(x - h.x) + Math.abs(y - h.y);
      if (!best || d < best.d) best = { x, y, d };
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  function meetings() {
    const out = [], v = G.state.village || {};
    if (G.dayPart !== 0 || G.over || !atHome() || (G.state.activeContest && G.state.activeContest.phase !== 'done')) return out;
    for (const f of Object.values(v.favorLedger || {})) {
      if (!f || f.state !== 'promised' || (f.kind !== 'forage_help' && f.kind !== 'water_haul')) continue;
      const p = (v.promises || {})[f.vid];
      if (!p || p.favorId !== f.id || p.kept || p.maker !== G.villagerId) continue;
      const run = runOf(f);
      let here = false;
      if (run) here = !run.returned && run.bearer === G.villagerId && !runHaul(f) && G.travelingWith().includes(f.vid);
      else here = f.kind === 'forage_help' ? G.forageFavorWaiting(f.vid) : G.waterFavorWaiting(f.vid);
      if (!here) continue;
      const target = f.kind === 'forage_help' ? outingSpot(f) : creekAt();
      if (!target) continue;
      const nm = first(f.vid), spot = spotWords(f);
      out.push({
        vid: f.vid, favorId: f.id, kind: f.kind, name: short(nm), spot, target,
        text: f.kind === 'forage_help' ? `${cap(nm)} is at the door with two packs. You said you would go: ${spot}.`
          : `${cap(nm)} is at the door with the buckets. You said you would go to the creek.`,
      });
    }
    return out;
  }

  // ---------- the errand you carry ----------
  function errand() {
    const s = G.state.scholar, q = s.activeQuest, v = G.state.village || {};
    if (!q || !q.giver || q.giver === 'system' || !(v.roster || []).includes(q.giver)) return null;
    const nm = first(q.giver);
    if (q.type === 'visit') {
      if (q.visited) return { kind: 'errand', text: `${cap(nm)} is waiting to hear what you saw by the creek.` };
      const c = creekAt();
      return { kind: 'errand', text: `${cap(nm)} still wants to know what is by the creek.`, go: c ? { kind: 'errand', target: c, label: 'Go by the creek' } : null };
    }
    if (q.type !== 'bring' || !q.plant) return null;
    const have = (s.inventory || []).filter(i => i.plantId === q.plant && !i.lump && !i.bonded && (i.kcalEach || 0) > 0 && !(G.isSpoiled && G.isSpoiled(i))).reduce((n, i) => n + (i.units || 0), 0);
    const ref = G.questPlantRef(q.plant, q.qty);
    if (have >= q.qty) return { kind: 'errand', text: `You are carrying what ${nm} asked for: ${ref}.` };
    return { kind: 'errand', text: `${cap(nm)} is still waiting on ${ref}.${have ? ` You have ${have}.` : ''}` };
  }

  Object.assign(G, {
    nightNote(kind, text, extra) { note(kind, text, extra); },
    nightWord() {
      const n = G.state.nightWord, all = n && n.day === today() ? n.items.slice() : [];
      const items = atHome() ? all : all.filter(i => i.mine);
      const out = [];
      for (const m of meetings()) out.push({ kind: 'meet', text: m.text, go: { kind: 'meet', vid: m.vid, target: m.target, label: `Go with ${m.name}` } });
      const rank = { gone: 0, march: 0, trap: 1, word: 2, empty: 4 };
      const e = errand();
      if (e) items.push(e);
      items.sort((a, b) => (rank[a.kind] ?? 3) - (rank[b.kind] ?? 3));
      return out.concat(items);
    },
    nightWordHere() {
      const n = G.state.nightWord;
      if (!n || n.day !== today() || !n.away || G.dayPart !== 0 || n.away.x !== G.map.px || n.away.y !== G.map.py) return [];
      return n.items.filter(i => i.mine);
    },
    dawnMeetings() { return meetings(); },
    outingSpot,
    dawnMeetingPlan(vid) {
      const m = meetings().find(q => !vid || q.vid === vid);
      if (!m) return null;
      const p = G.journeyPlanTo('forage', { x: m.target.x, y: m.target.y, outing: m.vid, spot: m.spot });
      return p ? Object.assign(p, { outing: m.vid, withName: m.name, spot: m.spot }) : null;
    },
    goWithThem(vid) {
      const m = meetings().find(q => q.vid === vid);
      if (!m) return { ok: false, line: 'Nobody is waiting at the door now.' };
      const v = G.state.village, s = G.state.scholar, f = v.favorLedger[vid];
      // One walk at a time: another partner who set out at first light and
      // has gathered nothing goes back to waiting.
      for (const o of Object.values(v.favorLedger)) if (o && o !== f && runOf(o) && !runOf(o).returned && runOf(o).bearer === G.villagerId && !runHaul(o)) { if (o.kind === 'forage_help') delete o.forageRun; else delete o.waterRun; }
      if (runOf(f)) return { ok: true, line: `${cap(first(vid))} falls in beside you.` };
      beside(vid);
      const r = f.kind === 'forage_help' ? G.performForageFavor(vid, f) : G.performWaterFavor(vid, f);
      if (r && r.ok) { try { G.remember(vid, 'outing_dawn', 'you went out together at first light'); G.say(r.line); } catch (e) { console.warn('[night-word] go', e); } }
      return { ok: !!(r && r.ok), line: (r && r.line) || '' };
    },
    outingChoices() {
      const v = G.state.village || {}, out = [];
      if (G.over || atHome() || (G.inCombat && G.inCombat())) return out;
      for (const vid of G.travelingWith()) {
        const f = (v.favorLedger || {})[vid];
        if (!f || f.state !== 'promised' || !runOf(f) || runOf(f).returned) continue;
        beside(vid);
        const a = f.kind === 'forage_help' ? G.forageFavorAction(vid, f) : G.waterFavorAction(vid, f);
        if (!a || !a.ready || !/^(forage_together|water_collect)$/.test(a.action)) continue;
        const nm = short(first(vid));
        out.push({ id: 'outing:' + vid, vid, label: a.action === 'water_collect' ? `Fill the buckets with ${nm}` : `Work this ground with ${nm}`, sub: a.action === 'water_collect' ? 'Two litres each, to carry home' : 'Split between two packs' });
      }
      return out;
    },
    outingDo(vid) {
      const f = ((G.state.village || {}).favorLedger || {})[vid];
      if (!f) return { ok: false, line: '' };
      beside(vid);
      const r = f.kind === 'forage_help' ? G.performForageFavor(vid, f) : G.performWaterFavor(vid, f);
      if (r && r.line) G.say(r.line);
      return { ok: !!(r && r.ok), line: (r && r.line) || '' };
    },
    outingUnload() {
      const v = G.state.village || {}, out = [];
      if (!atHome() || G.over) return out;
      for (const f of Object.values(v.favorLedger || {})) {
        const run = f && runOf(f);
        if (!run || run.returned || f.state !== 'promised' || run.bearer !== G.villagerId || !G.travelingWith().includes(f.vid)) continue;
        beside(f.vid);
        // You went and worked it and the ground had nothing you know for food:
        // the walk was made, so the promise is closed, neither kept nor broken.
        if (f.kind === 'forage_help' && run.forageCount > 0 && !(haul(run.playerHaul) + haul(run.partnerHaul))) {
          const p = (v.promises || {})[f.vid];
          run.returned = true; run.returnedDay = today(); f.state = 'moot';
          if (p && p.favorId === f.id && !p.kept) { p.kept = 'released'; p.closedReason = 'barren'; p.closedDay = today(); }
          const line = `${cap(first(f.vid))} turns an empty pack out at the door. "We went. It wasn't there. That's not the same as not going."`;
          G.say(line); G.remember(f.vid, 'outing_barren', 'worked ' + spotWords(f) + ' together and found nothing to eat');
          out.push(line);
          continue;
        }
        const a = f.kind === 'forage_help' ? G.forageFavorAction(f.vid, f) : G.waterFavorAction(f.vid, f);
        if (!a || !a.ready || !/_deliver$/.test(a.action)) continue;
        const r = f.kind === 'forage_help' ? G.performForageFavor(f.vid, f) : G.performWaterFavor(f.vid, f);
        if (r && r.ok && r.line) { G.say(r.line); out.push(r.line); }
      }
      return out;
    },
  });
  // The partner stands by you: same ground, same side of the door, one step off.
  function beside(vid) {
    const v = G.state.village, s = G.state.scholar;
    if (atHome() && G.npcInside(vid) !== (s.insideHaven !== false)) G.npcSetInside(vid, s.insideHaven !== false);
    const mx = s.mx ?? 4, my = s.my ?? 4, pos = (v.positions || {})[vid];
    if (pos && Math.max(Math.abs(pos.mx - mx), Math.abs(pos.my - my)) <= 1) return;
    v.positions = v.positions || {};
    const free = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([a, b]) => ({ mx: mx + a, my: my + b })).filter(c => c.mx >= 0 && c.mx <= 8 && c.my >= 0 && c.my <= 8);
    let grid = null; try { grid = G.genDetail(G.map.px, G.map.py); } catch (e) { console.warn('[night-word] ground', e); }
    v.positions[vid] = free.find(c => !(grid && G.cellProps(grid[c.my][c.mx]).blocks)) || free[0];
  }

  // Who stood at Haven this dawn to be met (read once the dawn's own attempt has run).
  const _attempt = G.attemptWaitingOutings;
  if (typeof _attempt === 'function') G.attemptWaitingOutings = function () {
    const r = _attempt.apply(this, arguments);
    try { for (const m of meetings()) { const f = G.state.village.favorLedger[m.vid]; f.waitedDay = today(); } } catch (e) { console.warn('[night-word] waiting', e); }
    return r;
  };
  const _walk = G.journeyWalk;
  if (typeof _walk === 'function') G.journeyWalk = function () {
    const r = _walk.apply(this, arguments);
    try {
      if (G.journeyAtHome()) {
        G.outingUnload();
        // Home while the day is young: the dawn screen tells it now, so it is not kept for tomorrow.
        const n = G.state.nightWord;
        if (n && n.day === today() && (G.dayPart || 0) < 2) n.away = null;
      }
    } catch (e) { console.warn('[night-word] unload', e); }
    return r;
  };
})();
