// @ontology
// system: standoff
// description: A monster on the place you are at is met in that place, in
//   the same screen as everything else you do there, played, not picked
//   from a menu. Steve 2026-12-14: "Choosing the non fight option on a node
//   with monster present should risk stating the fight right away. So does
//   leaving if you don't have the right skills etc." Steve 2026-12-15:
//   "nobody will risk trying a bunch of stuff out that will fail or is
//   unclear to use against a monster. Need another way to express those
//   alternatives to fighting." and "So just fights bring the grid back? ...
//   It should feel like a fluid experience not two games glued together."
//   So the alternatives are moves in the place's own space (the 9x9 the
//   fight is played on), chosen as plain choices: into cover, back off,
//   close in, lie low, go on. Each is walked one square at a time through
//   microMove, so the monster's own stance machine (monsterTurn) answers
//   every step, and the walk stops the moment it notices you more. The
//   grid is only drawn once the fight starts, from exactly where you stood.
// provides:
//   - standoffRead() -> null | {mid, name, aware, label, shown, dist, dx, dy, moves, go, leave, fight}
//   - standoffMoves() -> [{id:'cover'|'back'|'close'|'low', label, why, risky, steps}]: what each move would do, said before you press it; no side effects
//   - standoffMove(id) -> {ok, stop:'done'|'seen'|'fight'|'gone'|'none', steps}: walks it through microMove (lie low waits the monster's turns)
//   - standoffGoPlan() -> {ok, kind:'clean'|'edge'|'caught'|'walk'|'blocked', why, steps}: leaving, with the walk to the edge first when it is watching
//   - standoffWalkOut() -> {ok, stop, atEdge}: walks to that edge; the leg then asks standoffTryLeave
//   - standoffGoOut() -> {ok, kind, why, stop}: going on under its eye, the one way every screen uses: the plan (standoffGoPlan), and its walk to the edge when it is watching; ok false means stay and choose again (seen, a fight, or no way out)
//   - standoffLeave() -> {ok, kind:'clean'|'edge'|'caught'|'raise'|'blocked', why}: no side effects
//   - standoffTryLeave() -> {ok, caught, blocked}: journeyLeg calls it; blocked walks nothing, caught starts the fight
//   - standoffStrike() -> starts the fight; a first strike when it has not seen you; {ok:false, refused, why} when the fight cannot start, by fightRefusedHere
//   - standoffApart(m) -> paces between you after a clean escape (game.js tbEnd, havenLeftBehind): you stand where your run took you, as far as the ground allows, out of its sight first
//   - monsterNoticeAt(m, mdef) -> how close a grazing monster lets the player come before it notices (5; 4 when you move quietly; plus the group's noise reach)
//   - monsterWarnAt(m, mdef) -> how near a territorial monster lets you come before it warns (4, plus the group's noise reach)
// rules:
//   - real_stance: awareness comes from the world monster's own stance machine (stanceFor / monsterTurn) and canSee, never a roll; a territorial monster within its 4 squares and in sight is warning you, one that has frozen at you (m.noticed) and that you have backed away from is wary
//   - real_steps: every move is microMove steps (or, lying low, the monster's own turns); the walk stops when its attention rises, a fight starts or it is gone, so you always choose again at the moment things change
//   - shown_before_commit: each move, leaving and striking says what it will do on the choice before you press it
//   - own_skills: quiet (Soft Step's travel.encounter_chance, Stalk's stealth.move_silent) shortens how close a grazing monster lets you come; your speed against the monster's and its follows decide how close is too close at the edge
//   - clean_break: a clean escape is distance, not a word: you are moved along ground you can walk to the farthest square, out of its sight first; what holds its ground stays; no roll (code: standoffApart, blind study 1, 2026-12-23: "It says I got away but it's standing 3 paces from me")
//   - first_strike: unseen (it has not noticed you, or it cannot see you) = startCombat(mid, {unaware:true}): you act first and it hesitates one turn
//   - one_space: the fight starts from the squares you and it stand on; the moves before it decide the opening distance
//   - group_noise: a group with you is noticed and warned from farther, by party.js noiseReachOf (people, the ground's cover, the monster's senses; no roll) (code: monsterNoticeAt, monsterWarnAt, review 2026-12-17)
//   - no_pin: a monster whose fight cannot begin, a titan, a Network piece or a finale node refusing a lone bearer (titanFightRefusal, networkFightRefusal, finaleFightRefusal), cannot cut you off. It does not hunt one person: from any square you slip past it, and the fight is not offered. The same read decides whether it can be fought and whether it holds you (code: fightRefusedHere, leaveOf, standoffRead fight, standoffStrike, standoffTryLeave)
//   - stranger: a stranger on the place (alienPlayers.js strangerHere) is met through the same read, moves and leaving, plus talk; its fight is strangerFight; while their beam is raised at you, leaving is turning down their line and a walk stops at the raise (code: live, begin, leaveOf, walk)
// consumes:
//   - Game.strangerHere, strangerFight, strangerTalk, strangerName, strangerRaise (alienPlayers.js)
//   - Game.noiseReachOf (party.js)
//   - Game.titanFightRefusal (titans.js), networkFightRefusal (network-campaign.js), finaleFightRefusal (finale-campaign.js)
//   - Game.playerMonster, stanceFor, canSee, sightBlocked, monsterDisplayName, monsterNoun, startCombat, modTarget, playerSpeed, isSafeTile, inCombat, tbGridMax, microMove, monsterTurn, animalTurn, villagerTurn, ensureVillagerPositions, tickAction, genDetail, cellProps
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[standoff] ' + where, e);

  function live() {
    try {
      if (G.over || (G.inCombat && G.inCombat()) || G.pendingEncounter) return null;
      if (G.isSafeTile && G.isSafeTile(G.map.px, G.map.py)) return null;
      const m = G.playerMonster && G.playerMonster();
      // A stranger on this place (alienPlayers.js strangerHere) is met the
      // same way, when no monster is here.
      if (!m) return (G.strangerHere && G.strangerHere()) || null;
      if (m.lingering || m.mx == null) return null;
      const mdef = (G.data.monsters || []).find(d => d.id === m.id);
      return mdef ? { m, mdef } : null;
    } catch (e) { warn('live', e); return null; }
  }
  function you() {
    const s = G.state.scholar;
    return { x: s.mx ?? 4, y: s.my ?? 4 };
  }
  // How quiet you move: Soft Step lowers travel.encounter_chance below 1;
  // the Stalk passive adds stealth.move_silent.
  function quiet() {
    let q = 0;
    try {
      q += Math.max(0, 1 - G.modTarget('travel.encounter_chance', 1));
      q += G.modTarget('stealth.move_silent', 0, {});
      q += Math.max(0, 1 - G.modTarget('animal.notice_mult', 1)); // beast_calm: it lets you nearer
    } catch (e) { warn('quiet', e); }
    return Math.max(0, Math.min(0.9, q));
  }

  // How much farther the group with you carries (party.js).
  function reachOfNoise(mdef) {
    try { return G.noiseReachOf ? G.noiseReachOf(mdef || {}) : 0; } catch (e) { warn('noise', e); return 0; }
  }

  // Can its fight start now? A titan, a Network piece or a finale node
  // refuses a lone bearer (no muster, out of order, too few blades): the
  // same reads their startCombat wraps decide by. Returns why not, or null.
  function fightRefusedHere(m) {
    if (!m || m.stranger) return null;
    try {
      const r = (G.titanFightRefusal && G.titanFightRefusal(m.id))
        || (G.networkFightRefusal && G.networkFightRefusal(m.id))
        || (G.finaleFightRefusal && G.finaleFightRefusal(m.id));
      return r ? (r.why || 'It cannot be fought alone') : null;
    } catch (e) { warn('refusal', e); return null; }
  }

  // Where its attention is. Unaware and lost are the two states you can
  // act from unseen; warning, watching and coming mean it is on you.
  const LABEL = {
    unaware: "Hasn't seen you", lost: "Can't see you", warning: 'Warning you off',
    watching: 'Watching you', coming: 'Coming for you', wary: "Knows you're here", fearful: 'Afraid', lurking: '',
  };
  function awareOf(m, mdef) {
    // You got clean away from it: it has lost you until you leave (game.js
    // monsterTurn, LOST YOU).
    if (m.lostYou) return 'lost';
    const st = m.stance || G.stanceFor(mdef);
    if (st === 'fearful') return 'fearful';
    if (st === 'ambush') return 'lurking';
    const p = you();
    let sees = true;
    try { sees = G.canSee(m.mx, m.my, p.x, p.y); } catch (e) { warn('canSee', e); }
    if (st === 'grazing') return sees ? 'unaware' : 'lost';
    if (st === 'territorial' && !m.warned) {
      // Within its ground and in sight it is about to warn you; past it, one
      // that has already frozen at you knows you are there but lets you be.
      const d = Math.max(Math.abs(p.x - m.mx), Math.abs(p.y - m.my));
      if (sees && d <= G.monsterWarnAt(m, mdef)) return 'warning';
      if (m.noticed) return 'wary';
      return sees ? 'unaware' : 'lost';
    }
    if (!sees) return 'lost';
    if (st === 'territorial') return 'warning';
    if (st === 'curious' || st === 'cautious') return 'watching';
    return 'coming';
  }

  // How close is too close at the edge: a monster that follows reaches two
  // squares, one that keeps to its ground only what is beside it; speed
  // moves that by one either way, never below the square next to you.
  function reachOf(mdef) {
    let r = mdef.follows ? 2 : 1;
    try {
      const ms = mdef.speed || 4, ps = G.playerSpeed ? G.playerSpeed() : 4;
      if (ms > ps) r += 1; else if (ps > ms) r -= 1;
    } catch (e) { warn('speed', e); }
    return Math.max(1, r);
  }

  function leaveOf(L) {
    if (!L) return { ok: true, kind: 'clean', why: '' };
    const { m, mdef } = L;
    const a = awareOf(m, mdef);
    if (a === 'unaware') return { ok: true, kind: 'clean', why: "It hasn't seen you" };
    if (a === 'lost') return { ok: true, kind: 'clean', why: "It can't see you" };
    if (a === 'wary') return { ok: true, kind: 'clean', why: 'It keeps to its ground' };
    if (a === 'fearful' || a === 'lurking') return { ok: true, kind: 'clean', why: '' };
    // A stranger's raised beam is on you (alienPlayers.js strangerTurn):
    // turning to go is turning your back down their line.
    if (m.stranger && m.raised) return { ok: false, kind: 'caught', why: 'Their weapon is raised at you. Break their line first' };
    // An armed hunter who sees you: turning to go is when they raise it.
    if (m.stranger && m.armed) return { ok: false, kind: 'raise', why: 'Armed, and you in their sight: they raise it as you turn' };
    // NO PIN: one whose fight cannot start does not hold you, wherever you
    // stand. One read decides both (fightRefusedHere): it does not hunt one
    // person (titans.js: it notices you "the way weather notices a field").
    // Until 2026-12-24 it let you go only at the edge, so one standing in the
    // mouth of a hollow refused the fight and shut the only way out (seed
    // 84711: thirst, day 122).
    if (fightRefusedHere(m)) return { ok: true, kind: 'edge', refused: true, why: 'It does not stop one person. Slip past it' };
    const p = you(), gm = G.tbGridMax ? G.tbGridMax() : 8;
    const edge = p.x === 0 || p.y === 0 || p.x === gm || p.y === gm;
    if (!edge) return { ok: false, kind: 'blocked', why: 'It is watching you. Reach the edge first' };
    const d = Math.max(Math.abs(p.x - m.mx), Math.abs(p.y - m.my));
    if (d <= reachOf(mdef)) return { ok: false, kind: 'caught', why: 'Close enough to cut you off' };
    return { ok: true, kind: 'edge', why: 'Slip out at the edge' };
  }

  // ---------- moves in the place's own space ----------
  // How much of its attention is on you: a walk stops when this rises.
  const HEAT = { lost: 1, unaware: 1, fearful: 1, lurking: 1, wary: 2, watching: 3, warning: 4, coming: 5 };
  const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  // Squares you can walk to in n steps, the way microMove walks (8 ways, no
  // corner cutting), never through the monster's own square (past: a clean
  // escape, which got by it).
  function reachable(m, n, past) {
    const p = you();
    let detail;
    try { detail = G.genDetail(G.map.px, G.map.py); } catch (e) { warn('detail', e); return []; }
    const free = (x, y) => {
      if (x < 0 || y < 0 || x > 8 || y > 8) return false;
      if (!past && x === m.mx && y === m.my) return false;
      const c = detail[y] && detail[y][x];
      return !!c && !G.cellProps(c).blocks;
    };
    const seen = new Set([p.x + ',' + p.y]);
    let edge = [{ x: p.x, y: p.y, path: [] }];
    const out = [];
    for (let i = 0; i < n; i++) {
      const nxt = [];
      for (const c of edge) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const x = c.x + dx, y = c.y + dy, k = x + ',' + y;
          if (seen.has(k) || !free(x, y)) continue;
          if (dx && dy && (!free(c.x + dx, c.y) || !free(c.x, c.y + dy))) continue;
          seen.add(k);
          const e = { x, y, path: c.path.concat([[x, y]]) };
          nxt.push(e); out.push(e);
        }
      }
      edge = nxt;
    }
    return out;
  }
  function sees(m, x, y) {
    try { return G.canSee(m.mx, m.my, x, y); } catch (e) { warn('canSee', e); return true; }
  }
  // What stands between it and a square: named for the choice.
  function coverName(m, x, y) {
    let x0 = m.mx, y0 = m.my;
    const dx = Math.abs(x - x0), dy = Math.abs(y - y0), sx = x0 < x ? 1 : -1, sy = y0 < y ? 1 : -1;
    let err = dx - dy, guard = 0;
    try {
      const detail = G.genDetail(G.map.px, G.map.py);
      while (!(x0 === x && y0 === y) && guard++ < 30) {
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x0 += sx; }
        if (e2 < dx) { err += dx; y0 += sy; }
        if (x0 === x && y0 === y) break;
        if (G.sightBlocked(x0, y0)) {
          const c = detail[y0][x0];
          return c === 'wall' ? 'Behind the wall' : c === 'tent' ? 'Behind the tent' : 'Behind the trees';
        }
      }
    } catch (e) { warn('cover', e); }
    return 'Out of its sight';
  }
  const steps = (n) => n === 1 ? '1 step' : n + ' steps';

  function movesOf(L) {
    if (!L) return [];
    const { m, mdef } = L;
    const a = awareOf(m, mdef);
    if (a === 'lurking' || a === 'fearful') return []; // hidden, or already running from you
    const p = you();
    const d = cheb(p.x, p.y, m.mx, m.my);
    const near = reachable(m, 4);
    const out = [];
    // Into cover: the nearest square it cannot see, not beside it.
    if (a !== 'lost') {
      const hid = near.filter(c => cheb(c.x, c.y, m.mx, m.my) >= 2 && !sees(m, c.x, c.y))
        .sort((u, v) => u.path.length - v.path.length || cheb(v.x, v.y, m.mx, m.my) - cheb(u.x, u.y, m.mx, m.my));
      if (hid.length) {
        const c = hid[0];
        out.push({ id: 'cover', label: 'Into cover', why: `${coverName(m, c.x, c.y)}, ${steps(c.path.length)}`,
          risky: a === 'coming' && c.path.length > 1, steps: c.path });
      }
    }
    // Back off: as far from it as three steps take you.
    const back = near.filter(c => c.path.length <= 3 && cheb(c.x, c.y, m.mx, m.my) > d)
      .sort((u, v) => cheb(v.x, v.y, m.mx, m.my) - cheb(u.x, u.y, m.mx, m.my) || u.path.length - v.path.length);
    if (back.length) {
      const c = back[0];
      const nd = cheb(c.x, c.y, m.mx, m.my);
      let why = 'Further off', risky = false;
      if (a === 'warning') {
        // Its ground is four squares (farther for a noisy group: it hears
        // you from farther); it charges on the second warning turn. Only a
        // first step that already clears its ground is sure.
        const f = c.path[0];
        if (f && cheb(f[0], f[1], m.mx, m.my) > G.monsterWarnAt(m, mdef)) why = 'Out of its ground. It lets you go';
        else { why = 'Out of its ground, if it lets you'; risky = true; }
      } else if (a === 'coming') { why = mdef.follows ? 'It follows' : 'It may not follow'; risky = !!mdef.follows; }
      else if (a === 'watching') why = 'It watches you go';
      out.push({ id: 'back', label: 'Back off', why: `${why} · ${nd} paces`, risky, steps: c.path });
    }
    // Close in: toward it, up to three steps, out of its sight where you can.
    if (d > 2) {
      const cl = near.filter(c => c.path.length <= 3 && cheb(c.x, c.y, m.mx, m.my) >= 2 && cheb(c.x, c.y, m.mx, m.my) < d)
        .sort((u, v) => cheb(u.x, u.y, m.mx, m.my) - cheb(v.x, v.y, m.mx, m.my) || (sees(m, u.x, u.y) - sees(m, v.x, v.y)) || u.path.length - v.path.length);
      if (cl.length) {
        const c = cl[0];
        const why = a === 'lost' ? 'Under cover' : a === 'unaware' ? 'Unseen' : 'It sees you come';
        out.push({ id: 'close', label: 'Close in', why: `${why} · ${cheb(c.x, c.y, m.mx, m.my)} paces`, risky: HEAT[a] >= 3, steps: c.path });
      }
    }
    // Lie low: out of its sight, wait it out. It loses the trail in time.
    if (a === 'lost') out.push({ id: 'low', label: 'Lie low', why: 'Wait for it to lose your trail', risky: false, steps: [] });
    // Talk: a stranger is a person; you can call out to them.
    if (m.stranger && a !== 'lost') {
      // A holder of Paid to Leave (C38) sees the price before pressing; it is
      // paid only if words alone would not turn them (alienPlayers strangerTalk).
      let offer = null;
      try { offer = G.strangerPaidToLeaveOffer ? G.strangerPaidToLeaveOffer(G.state.strangerNear) : null; } catch (e) { warn('talk offer', e); }
      const why = (a === 'coming' ? 'Call out before they reach you' : 'Call out to them') + (offer ? `; if words won't do, ${offer.price} kcal of goods` : '');
      out.push({ id: 'talk', label: 'Talk', why, risky: false, steps: [] });
    }
    return out;
  }

  // Leaving under its eye: walk to the nearest edge it cannot cut off first.
  function goOf(L) {
    const v = leaveOf(L);
    if (v.kind !== 'blocked') return Object.assign({ steps: [] }, v);
    const { m, mdef } = L;
    const r = reachOf(mdef);
    const gm = 8;
    const edges = reachable(m, 20).filter(c => c.x === 0 || c.y === 0 || c.x === gm || c.y === gm)
      .sort((u, v) => u.path.length - v.path.length || cheb(v.x, v.y, m.mx, m.my) - cheb(u.x, u.y, m.mx, m.my));
    const ways = edges.filter(c => cheb(c.x, c.y, m.mx, m.my) > r);
    if (ways.length) return { ok: true, kind: 'walk', why: `The edge is ${steps(ways[0].path.length)}, under its eye`, steps: ways[0].path };
    // Hemmed in: you can still try for the edge, and it can still cut you off.
    if (edges.length) return { ok: true, kind: 'walk', risky: true, why: 'It can cut you off at the edge', steps: edges[0].path };
    return { ok: false, kind: 'blocked', why: 'No way out from here', steps: [] };
  }

  // Walk squares one at a time; the monster answers each. Stop when its
  // attention on you rises, a fight starts, or it is gone.
  function walk(path) {
    let n = 0;
    for (const [x, y] of path) {
      const L0 = live();
      if (!L0) return { stop: 'gone', steps: n };
      const h0 = HEAT[awareOf(L0.m, L0.mdef)] || 0;
      if (!G.microMove(x, y)) return { stop: 'blocked', steps: n };
      n++;
      if (G.inCombat && G.inCombat()) return { stop: 'fight', steps: n };
      const L1 = live();
      if (!L1) return { stop: 'gone', steps: n };
      if ((HEAT[awareOf(L1.m, L1.mdef)] || 0) > h0) return { stop: 'seen', steps: n };
      // A stranger raised their beam at you: you choose again now.
      if (L1.m.raised && !L0.m.raised) return { stop: 'raised', steps: n };
    }
    return { stop: 'done', steps: n };
  }

  // The fight starts from where you both stand: a monster's, or a
  // stranger's (alienPlayers.js strangerFight).
  function begin(L, opts) {
    if (L.m.stranger) return G.strangerFight(opts || {});
    return G.startCombat(L.m.id, opts);
  }

  Object.assign(G, {
    // A group is noticed from farther: its noise against the ground and the
    // monster's senses (party.js noiseReachOf; review 2026-12-17).
    monsterNoticeAt(m, mdef) {
      return (quiet() >= 0.3 ? 4 : 5) + reachOfNoise(mdef);
    },
    // After a clean escape (tbEnd): you really got away from it.
    standoffApart(m) {
      const p = you();
      if (!m || m.mx == null) return null;
      const d0 = cheb(p.x, p.y, m.mx, m.my);
      const score = (x, y) => cheb(x, y, m.mx, m.my) + (sees(m, x, y) ? 0 : 4);
      const best = reachable(m, 20, true).filter(c => cheb(c.x, c.y, m.mx, m.my) >= Math.max(3, d0))
        .sort((u, v) => score(v.x, v.y) - score(u.x, u.y) || u.path.length - v.path.length)[0];
      if (best && score(best.x, best.y) > score(p.x, p.y)) { const s = this.state.scholar; s.mx = best.x; s.my = best.y; }
      const q = you();
      return cheb(q.x, q.y, m.mx, m.my);
    },
    // How near a territorial monster lets you come before it warns you.
    monsterWarnAt(m, mdef) {
      return 4 + reachOfNoise(mdef);
    },

    standoffLeave() { return leaveOf(live()); },

    standoffTryLeave() {
      const L = live();
      const v = leaveOf(L);
      if (!L) return { ok: true };
      const noun = L.m.stranger ? 'stranger' : (this.monsterNoun ? this.monsterNoun(L.m.id) : 'it');
      if (v.kind === 'blocked') {
        this.say(`Not with the ${noun} watching you. Get to the edge of the clearing, or out of its sight.`);
        return { ok: false, blocked: true };
      }
      if (v.kind === 'raise') {
        this.say('You turn to go.');
        this.strangerRaise();
        return { ok: false, blocked: true, raised: true };
      }
      if (v.kind === 'caught') {
        this.say(L.m.raised ? `You turn to go, straight down the ${noun}'s line.` : `You turn to go — and the ${noun} is already there, cutting you off.`);
        const fought = begin(L);
        // Never a pin: a caught leave whose fight was refused (startCombat
        // gave no fight) lets you go, said, and warned so sims count it.
        if (!L.m.stranger && fought == null && !(this.inCombat && this.inCombat()) && !this.over) {
          warn('caught, no fight', L.m.id);
          this.say(`It does not follow it through. You get out of its way.`);
          return { ok: true, uncaught: true };
        }
        return { ok: false, caught: true };
      }
      if (v.refused) this.say('You go past it and keep going. It does not turn.');
      else if (v.kind === 'edge') this.say('You back out at the edge of the clearing and keep going. It lets you.');
      else if (v.why) {
        const a = awareOf(L.m, L.mdef);
        this.say(a === 'lost' ? 'You keep low behind cover and slip away.' : a === 'wary' ? 'You back away. It watches you go, and stays where it is.' : 'You ease away. It never looks up.');
      }
      return { ok: true };
    },

    standoffStrike() {
      const L = live();
      if (!L) return { ok: false };
      const no = fightRefusedHere(L.m);
      if (no) {
        begin(L); // the refusal is said and recorded where it is decided
        return { ok: false, refused: true, why: no };
      }
      const a = awareOf(L.m, L.mdef);
      const first = a === 'unaware' || a === 'lost';
      if (first) {
        this.say(a === 'lost' ? 'You come at it from cover.' : "You close the distance while it isn't looking.");
        begin(L, { unaware: true });
      } else begin(L);
      return { ok: true, first };
    },

    standoffMoves() { return movesOf(live()); },

    standoffMove(id) {
      const L = live();
      if (!L) return { ok: false, stop: 'gone', steps: 0 };
      const mv = movesOf(L).find(x => x.id === id);
      if (!mv) return { ok: false, stop: 'none', steps: 0 };
      if (id === 'talk') {
        const t = this.strangerTalk();
        return { ok: !!t.ok, stop: t.turned ? 'gone' : 'done', steps: 0 };
      }
      if (id === 'low') {
        // Its turns pass while you keep still (the world's own wait).
        let n = 0;
        const h0 = HEAT.lost;
        for (; n < 8; n++) {
          this.monsterTurn(); this.animalTurn();
          try { this.villagerTurn(); } catch (e) { warn('villagers', e); }
          this.ensureVillagerPositions();
          this.tickAction(1, {});
          if (this.inCombat()) return { ok: true, stop: 'fight', steps: n + 1 };
          const L1 = live();
          if (!L1) return { ok: true, stop: 'gone', steps: n + 1 };
          if ((HEAT[awareOf(L1.m, L1.mdef)] || 0) > h0) return { ok: true, stop: 'seen', steps: n + 1 };
        }
        this.say('You keep still. It is still out there.');
        return { ok: true, stop: 'done', steps: n };
      }
      const r = walk(mv.steps);
      if (r.stop === 'seen') this.say('It sees you. You stop where you are.');
      else if (r.stop === 'done') {
        // Said, so the screen always shows what the move did.
        const L1 = live();
        const p = you();
        const n = L1 ? cheb(p.x, p.y, L1.m.mx, L1.m.my) : 0;
        const a = L1 ? awareOf(L1.m, L1.mdef) : null;
        if (id === 'cover') this.say(a === 'lost' ? `You get ${mv.why.split(',')[0].toLowerCase()}. It can't see you.` : 'You reach cover, but it can still see you.');
        else if (id === 'back') this.say(`You back away. ${n} paces between you.`);
        else if (id === 'close') this.say(a === 'lost' ? `You creep closer under cover. ${n} paces.` : `You close to ${n} paces.`);
      }
      return Object.assign({ ok: true }, r);
    },

    standoffGoPlan() {
      const L = live();
      if (!L) return { ok: true, kind: 'clean', why: '', steps: [] };
      return goOf(L);
    },

    standoffWalkOut() {
      const L = live();
      if (!L) return { ok: true, stop: 'gone', atEdge: true };
      const g = goOf(L);
      if (g.kind !== 'walk') return { ok: g.ok, stop: g.ok ? 'done' : 'none', atEdge: g.ok };
      const r = walk(g.steps);
      if (r.stop === 'seen') this.say('It sees you make for the edge. You stop.');
      const p = you();
      return { ok: r.stop === 'done' || r.stop === 'gone', stop: r.stop, atEdge: p.x === 0 || p.y === 0 || p.x === 8 || p.y === 8 };
    },

    // Going on under its eye (Head home, Walk on): a watched leave is
    // refused mid-board, so the way out is the walk to the edge first, then
    // the leg asks standoffTryLeave. The play loop and the tile day both
    // call this, so no screen has a way home that only repeats the refusal
    // (blind study p20, 2027-01-02: "The walk stops: watched.").
    standoffGoOut() {
      const plan = this.standoffGoPlan();
      if (!plan || plan.kind !== 'walk') return { ok: plan ? plan.ok !== false : true, kind: plan ? plan.kind : 'clean', why: plan ? plan.why || '' : '', stop: 'none' };
      const r = this.standoffWalkOut();
      return { ok: !!r.ok && !(this.inCombat && this.inCombat()), kind: 'walk', why: plan.why || '', stop: r.stop };
    },

    standoffRead() {
      const L = live();
      if (!L) return null;
      const { m, mdef } = L;
      const aware = awareOf(m, mdef);
      const name = m.stranger ? this.strangerName() : String((this.monsterDisplayName && this.monsterDisplayName(m.id)) || 'something').replace(/\.+$/, '');
      const p = you();
      const shown = aware !== 'lurking';
      return {
        // A stranger's raised beam is the state you are in, not 'coming'.
        mid: m.id, name, aware, label: (m.stranger && m.raised && aware !== 'lost') ? 'Weapon raised at you' : (LABEL[aware] || ''),
        // Met in the place unless it is hiding (you would not know it is there).
        shown,
        dist: cheb(p.x, p.y, m.mx, m.my), dx: m.mx - p.x, dy: m.my - p.y,
        moves: shown ? movesOf(L) : [],
        go: goOf(L),
        leave: leaveOf(L),
        // Whether the fight can start: a refused one is not offered.
        fight: (() => { const no = fightRefusedHere(m); return no ? { ok: false, why: no } : { ok: true, why: '' }; })(),
      };
    },
  });
})();
