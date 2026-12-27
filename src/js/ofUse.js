// @ontology
// system: of-use
// description: What a friend does in a fight when their own temper leaves them only watching (Steve 2026-12-17: "Very few things dice-driven"; armies: "the army is made of the complex villagers that live in this world"). One question for everyone beside you, mustered or not, from the body they have now: what use am I from where I am willing to stand? In order: someone they care about is about to die within their reach and their temper lets them go; they can shoot or throw from where they stand; someone near them is hurt (bind it, or get them out from under it); and only when none of that is so, the enemy can neither reach them nor anyone they care about, and the way out is open, they say why and go back the turn after. Said, it stands, unless they are attacked, one of their own goes down within their reach, or you call them.
// provides:
//   - ofUseCares(a, b) -> true when fighter a holds a real bond to b (the bond book; for the bearer, a friend's trust as well)
//   - ofUseCanHit(m, o) -> true when one of the attacks foe m has can land on fighter o from where both stand (its ranges, its lanes, what blocks them) or is already committed to them
//   - ofUseCanCome(m, o) -> true when foe m has a way to o, or a step that brings it nearer
//   - ofUseFirst(v) -> true when v spent the turn on someone they care about who is about to die (game.js tbVillagerTurn, before their own temper decides)
//   - ofUseNext(v, was) -> true when v found something to do in place of watching (game.js tbVillagerTurn, where they would wait); was: how far the nearest foe stood before they moved
//   - ofUseGo(v) -> true when v, having said so, goes (or stops for one of their own dying); false when something changed for them (game.js tbVillagerTurn, before any other choice of theirs)
//   - ofUseLeaving() -> fighters who have said they are going back and still will on their next turn: the card asks this
//   - ofUseStay() -> asks them to stay: they do, for the rest of the fight; costs nothing
// rules:
//   - order_first: a word from the bearer (orderMember, ofUseStay, a rally while it holds) comes before going back (code: goBack)
//   - state_not_timer: nobody goes back because time has passed; only the state of the fight (no use, neither they nor anyone they care about in its reach, a way out) (code: goBack)
//   - waiting_is_not_useless: somebody willing and fit to go in, with a way in over the ground, never goes back because friends fill the front (code: goBack, wayIn)
//   - said_before_done: they say why on one turn and go on the next (code: goBack, go)
//   - said_it_stands: only a named cause turns them round: attacked, one of their own down within reach, called (code: cause)
//   - each_for_themselves: another's going is never a reason; it only leaves fewer who would stay with the bearer (code: goBack, cause)
//   - bearer_not_left: the last who would stand with a bearer they care about stays while fit for it by their own line, and says so (code: goBack)
//   - no_dice: nothing here is rolled but the blow itself (code: shoot)
// consumes:
//   - Scattering.combat (isFoe, distanceToBody, routeField, stepToward, stepAway, key, roll), Scattering.equipment (volleyWeaponOf)
//   - Game.tbfight, tbMoveKit, tbPatternCells, tbCanOccupy, tbStand, tbDangerCells, tbStepsOf, tbVillagerWouldRun, tbDamage, tbVillagerSyncPos, tbSyncHumanHealth, contestFleeSealed, bondGet, trustBand, vpOf, canSee
(function () {
  'use strict';
  const S = globalThis.Scattering || {};
  const G = S.Game;
  if (!G) return;
  const warn = (where, e) => { if (S.GP && S.GP.warn) S.GP.warn('of-use:' + where, e); else console.warn('[of-use] ' + where, e); };
  const C = () => S.combat;
  // The engine's own lines (game.js holdForPlayer, combat.js villagerDecide, party-formal.js carry).
  const CRITICAL = 0.35, PATCH_BEARER = 0.7, PATCH_FRIEND = 0.4, CARRY = 0.5, THROW = 3, CAUTIOUS_KEEPS = 4;
  const frac = (x) => (x.hp || 0) / Math.max(1, x.maxHp || 1);
  const up = (x) => !!(x && x.alive && !x.fled && (x.hp || 0) > 0);
  const cheb = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my));
  const fighters = () => (G.tbfight && !G.tbfight.over ? G.tbfight.fighters : []);
  const foesOf = (v) => fighters().filter(o => up(o) && !o.yielded && C().isFoe(v, o));
  const oursOf = (v) => fighters().filter(o => up(o) && o.key !== v.key && !C().isFoe(v, o));
  const body = (m, o) => C().distanceToBody(o.mx, o.my, m);
  const gapOf = (v, foes) => Math.min(...foes.map(m => body(m, v)));
  const stepsOf = (v) => (G.tbStepsOf ? G.tbStepsOf(v) : v.speed || 3); // held or slowed (minds.js)
  const free = (v) => (x, y) => G.tbCanOccupy(v, x, y);
  const nm = (o) => (o.kind === 'player' ? 'you' : o.name);
  const lineOf = (v) => (v.fleeLine != null ? v.fleeLine : v.ai === 'brave' ? 0.4 : v.ai === 'helpful' ? 0.7 : 0.5);

  function canHit(m, o) {
    const t = m.telegraph;
    if (t && (t.targetKey === o.key || (t.cells || []).some(c => c.cx === o.mx && c.cy === o.my))) return true;
    const detail = G.genDetail(G.map.px, G.map.py), d = body(m, o);
    return G.tbMoveKit(m).some(a => {
      const pat = a.pattern;
      if (!pat || a.tactic) return false;
      if (pat.type === 'direct') return d <= (pat.range || 3);
      const cells = G.tbPatternCells(m, pat, o.mx, o.my);
      for (const c of cells) {
        if ((pat.type === 'beam' || pat.type === 'line') && !pat.sweep) {
          const cell = detail[c.cy] && detail[c.cy][c.cx];
          if (cell && G.cellProps(cell).blocks) return false;
        }
        if (c.cx === o.mx && c.cy === o.my) return true;
      }
      return false;
    });
  }
  function canCome(m, o) {
    if (!(m.speed > 0)) return false;
    const shut = (x, y) => !G.tbCanOccupy(m, x, y), max = G.tbGridMax();
    // A walk round to them, or a step that really is nearer: a big body can
    // shift along without coming any closer.
    if (C().routeField(m.mx, m.my, o.mx, o.my, shut, max).has(C().key(m.mx, m.my))) return true;
    const s = C().stepToward(m.mx, m.my, o.mx, o.my, shut, null, max);
    return !!s && C().distanceToBody(o.mx, o.my, Object.assign({}, m, { mx: s.x, my: s.y })) < body(m, o);
  }
  function cares(a, b) {
    if (!a.villagerId || (a.villageId && a.villageId !== 'haven')) return false;
    const other = b.kind === 'player' ? G.villagerId : b.villagerId;
    const bond = other && G.bondGet ? G.bondGet(a.villagerId, other) : null;
    if (bond && ((bond.v || 0) >= 20 || (bond.depth || 0) >= 1)) return true;
    return b.kind === 'player' && !!G.trustBand && ['friendly', 'loyal', 'devoted'].includes(G.trustBand(a.villagerId));
  }

  // Their own bow and their own arrows; a loose stone reaches as far as it does for anyone.
  function shotOf(v) {
    if (v.villageId && v.villageId !== 'haven') return null; // a neighbour's kit is a worth, not a weapon we know
    const p = v.villagerId && G.vpOf ? G.vpOf(v.villagerId) : null;
    const w = p && S.equipment ? S.equipment.volleyWeaponOf(p, G.data.items) : null;
    if (!w) return null;
    const def = G.data.items.find(d => d.id === (w.itemId || w.id)), ammo = def.weapon.ammo;
    const item = (p.items || []).find(e => (typeof e === 'string' ? e : e && (e.itemId || e.id || e.material)) === ammo);
    return item ? { range: def.weapon.range || 3, bonus: Math.round((def.weapon.bonus || 0) / 2), person: p, item, name: def.name } : null;
  }
  function shoot(v, foes) {
    const shot = shotOf(v), sees = (m) => G.canSee(v.mx, v.my, Math.max(m.mx, Math.min(v.mx, m.mx + G.fighterSize(m) - 1)), Math.max(m.my, Math.min(v.my, m.my + G.fighterSize(m) - 1)));
    const t = foes.filter(m => body(m, v) <= (shot ? Math.max(THROW, shot.range) : THROW) && sees(m)).sort((a, b) => body(a, v) - body(b, v))[0];
    if (!t) return false;
    const bow = shot && body(t, v) <= shot.range;
    if (bow) {
      if (typeof shot.item !== 'string' && (shot.item.units || 1) > 1) shot.item.units -= 1;
      else shot.person.items.splice(shot.person.items.indexOf(shot.item), 1);
    }
    G.say(bow ? `${v.name} stays back and looses the ${shot.name.toLowerCase()} at the ${G.encTheName(t)}.` : `${v.name} stays back and throws what comes to hand at the ${G.encTheName(t)}.`);
    const dmg = C().roll(bow ? [4 + shot.bonus, 8 + shot.bonus] : [2, 4]);
    v._dealt = (v._dealt || 0) + G.tbDamage(t.key, dmg, v.name, v.key, {});
    return true;
  }

  // Walk to them, if this turn's steps are enough. Nothing is walked on a miss.
  function goTo(v, o) {
    const danger = G.tbDangerCells(null, v), way = [];
    let at = v;
    for (let i = 0; cheb(at, o) > 1 && i < stepsOf(v); i++) {
      const s = C().stepToward(at.mx, at.my, o.mx, o.my, (x, y) => !free(v)(x, y), danger, G.tbGridMax());
      if (!s) return false;
      way.push(s); at = { mx: s.x, my: s.y };
    }
    if (cheb(at, o) > 1) return false;
    v.mx = at.mx; v.my = at.my;
    if (way.length && v.kind === 'villager') G.tbVillagerSyncPos(v);
    return true;
  }
  function bind(v, o) {
    v.helped = true;
    const healed = Math.max(0, Math.min(12, (o.maxHp || 0) - (o.hp || 0)));
    o.hp = Math.min(o.maxHp, o.hp + 12);
    if (o.kind === 'player') G.state.scholar.health = Math.max(0, o.hp); else G.tbSyncHumanHealth(o);
    G.say(o.kind === 'player' ? `${v.name} patches you up (+${healed} HP). "Hold still!"` : `${v.name} drops beside ${o.name} and binds the worst of it (+${healed} HP). "Hold still!"`);
    return true;
  }
  // Out from under it: two steps away, the hurt one pulled along behind. Once
  // each: somebody who walks back in has chosen it. You are never moved unasked.
  function haul(v, o, foes) {
    if (!(stepsOf(v) > 0)) return false;
    const done = v.hauled = v.hauled || {};
    if (o.kind === 'player' || done[o.key] || !foes.some(m => canHit(m, o))) return false;
    const near = foes.slice().sort((a, b) => body(a, o) - body(b, o))[0];
    if (!goTo(v, o)) return false;
    let moved = false;
    for (let s = 0; s < 2; s++) {
      const n = C().stepAway(v.mx, v.my, near.mx, near.my, (x, y) => !free(v)(x, y), null, G.tbGridMax()), bx = v.mx, by = v.my;
      if (!n || C().distanceToBody(n.x, n.y, near) <= body(near, v)) break;
      v.mx = n.x; v.my = n.y; G.tbStand(o, bx, by); moved = true;
    }
    if (!moved) return false;
    done[o.key] = true;
    if (v.kind === 'villager') G.tbVillagerSyncPos(v);
    G.say(`${v.name} gets ${o.name} under the arms and drags them clear of it.`);
    return true;
  }

  function first(v) {
    const foes = foesOf(v);
    if (!foes.length || v.ai === 'cautious') return false;
    const o = oursOf(v).filter(x => frac(x) < CRITICAL && cheb(v, x) <= stepsOf(v) + 1 && cares(v, x) && foes.some(m => canHit(m, x))).sort((a, b) => frac(a) - frac(b))[0];
    if (!o) return false;
    if (haul(v, o, foes)) return true;
    return !v.helped && goTo(v, o) && bind(v, o);
  }
  function tend(v, foes) {
    // The cautious go only to someone lying where they would stand themselves.
    const near = oursOf(v).filter(o => cheb(v, o) <= stepsOf(v) + 1 && (v.ai !== 'cautious' || gapOf(o, foes) >= CAUTIOUS_KEEPS)).sort((a, b) => frac(a) - frac(b));
    for (const o of near) {
      if (!v.helped && frac(o) < (o.kind === 'player' ? PATCH_BEARER : PATCH_FRIEND) && goTo(v, o)) return bind(v, o);
      if (frac(o) < CARRY && haul(v, o, foes)) return true;
    }
    return false;
  }

  const willGoIn = (v) => (v.ai === 'brave' || !!v.mustered ? frac(v) >= lineOf(v) : v.ai === 'cautious' && v.speciesFought === true);
  // Over the ground alone, people left out: is there a way up to one of them?
  // Behind a full front line they are waiting for room, not of no use.
  function wayIn(v, foes) {
    const detail = G.genDetail(G.map.px, G.map.py), max = G.tbGridMax(), seen = new Set([v.mx * 64 + v.my]), walk = [[v.mx, v.my]];
    for (const [x, y] of walk) {
      if (foes.some(m => C().distanceToBody(x, y, m) <= 1)) return true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, k = nx * 64 + ny;
        if (nx < 0 || ny < 0 || nx > max || ny > max || seen.has(k) || G.cellProps((detail[ny] || [])[nx]).blocks) continue;
        seen.add(k); walk.push([nx, ny]);
      }
    }
    return false;
  }

  function next(v, was) {
    const f = G.tbfight, foes = foesOf(v);
    if (!foes.length || f.over) return false;
    // Still on the way in: one who goes in at all, nearer than they have yet
    // been. (A helpful friend drawing up beside you is not going in.)
    const gap = gapOf(v, foes), goesIn = v.ai === 'brave' || willGoIn(v);
    if (v._nearest == null || gap < v._nearest) { if (goesIn && gap < was) v._cameIn = f.round || 0; v._nearest = gap; }
    if (v._cameIn === (f.round || 0)) return false;
    if (shoot(v, foes) || tend(v, foes)) return true;
    return goBack(v, foes);
  }
  // What makes somebody who said they are going think again. A named thing that
  // happened to them, never the time and never how the board happens to stand.
  function cause(v) {
    if (v.bid || (v.rallied || 0) > 0 || v._gpCommanded) return 'called';
    const at = foesOf(v).some(m => m.telegraph && (m.telegraph.targetKey === v.key || (m.telegraph.cells || []).some(c => c.cx === v.mx && c.cy === v.my)));
    if (v.leaving.hit || at) return 'attacked'; // hit: game.js tbDamage
    const fell = (v.leaving.by || []).map(k => G.tbFighter(k)).some(o => o && !o.fled && !up(o) && cheb(v, o) <= stepsOf(v) + 1);
    return fell ? 'one of theirs went down' : null;
  }
  // On the turn after they said it: they go, or something changed for them and
  // they take their turn like anybody else.
  function go(v) {
    if (!v.leaving) return false;
    if (first(v)) return true; // on the way out they still stop for one of their own who is dying
    if (cause(v)) { v.leaving = null; return false; }
    if (G.contestFleeSealed({ fight: G.tbfight }) || (v.heldFeet || 0) > 0) return false; // no way to go this turn; it still stands
    v.leaving = null; v.fled = true; v.wentBack = true;
    G.say(v.mustered ? `${v.name} goes back to the camp.` : `${v.name} turns and goes.`);
    return true;
  }
  function goBack(v, foes) {
    const f = G.tbfight, ours = oursOf(v), p = ours.find(o => o.kind === 'player');
    if (v.leaving) return false;
    if (v.bid || (v.rallied || 0) > 0 || v._gpCommanded || (f.round || 1) < 2 || G.contestFleeSealed({ fight: f })) return false;
    if (G.tbVillagerWouldRun && G.tbVillagerWouldRun(v)) return false; // that is a run, not a going back
    const reached = (o) => foes.some(m => canHit(m, o) || canCome(m, o));
    // Themselves in it, or one of their own is: they are needed here. What it can
    // do to somebody they hardly know keeps nobody.
    if (reached(v) || ours.some(o => cares(v, o) && reached(o))) return false;
    if (willGoIn(v) && wayIn(v, foes)) return false;
    const hurt = frac(v) < lineOf(v);
    const alone = p && !ours.some(o => o !== p && !o.leaving);
    if (alone && !hurt && cares(v, p)) {
      if (!v._staysSaid) { v._staysSaid = true; G.say(`${v.name} stays by you. "I'm no use here either. But I'm not leaving you alone with it. Come away."`); return true; }
      return false;
    }
    const last = alone && p && cares(v, p) ? ' "I hate to leave you with it."' : '';
    v.leaving = { round: f.round || 0, why: hurt ? 'too hurt to go in close' : 'nothing they can do from there', by: ours.filter(o => cares(v, o)).map(o => o.key) };
    G.say(hurt ? `${v.name} is too hurt to go in close, and nobody here needs them. "I'm going back."${last}` : `${v.name} can do nothing to it from here, and won't go closer. "I'm going back."${last}`);
    return true;
  }

  const safe = (where, fn, args) => { try { return fn(...args); } catch (e) { warn(where, e); return false; } };
  Object.assign(G, {
    ofUseCares(a, b) { return safe('cares', cares, [a, b]); },
    ofUseCanHit(m, o) { return safe('can hit', canHit, [m, o]); },
    ofUseCanCome(m, o) { return safe('can come', canCome, [m, o]); },
    ofUseFirst(v) { return safe('first', first, [v]); },
    ofUseNext(v, was) { return safe('next', next, [v, was]); },
    ofUseGo(v) { return safe('go', go, [v]); },
    ofUseLeaving() { return safe('leaving', () => fighters().filter(o => up(o) && o.leaving && !cause(o) && !G.tbVillagerWouldRun(o)), []) || []; },
    ofUseStay() {
      const going = G.ofUseLeaving();
      if (!going.length) return false;
      for (const o of going) { o.bid = true; o.leaving = null; }
      G.say(`"Stay. I need you here." ${going[0].name}${going.length > 1 ? ` and ${going.length - 1} more nod` : ' nods'}, and ${going.length > 1 ? 'stay' : 'stays'}.`);
      return true;
    },
  });
})();
