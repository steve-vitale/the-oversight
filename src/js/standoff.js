// @ontology
// system: standoff
// description: A monster on the place you are at is met on the place's own
//   board, played, not picked from a menu. Steve 2026-12-14: "Choosing the
//   non fight option on a node with monster present should risk stating the
//   fight right away. So does leaving if you don't have the right skills
//   etc." Steve 2026-12-15: "nobody will risk trying a bunch of stuff out
//   that will fail or is unclear to use against a monster. Need another way
//   to express those alternatives to fighting." So the alternatives are
//   things you do in space, with the monster's own stance machine
//   (monsterTurn) answering every step: keep your distance, break its line
//   of sight behind cover, get to the edge of the clearing and slip out, or
//   strike before it knows you are there. This module only reads that state
//   and says, before you commit, what leaving or striking will do.
// provides:
//   - standoffRead() -> null | {mid, name, aware, label, board, leave}
//   - standoffLeave() -> {ok, kind:'clean'|'edge'|'caught'|'blocked', why}: no side effects
//   - standoffTryLeave() -> {ok, caught, blocked}: journeyLeg calls it; blocked walks nothing, caught starts the fight
//   - standoffStrike() -> starts the fight; a first strike when it has not seen you
//   - monsterNoticeAt(m, mdef) -> how close a grazing monster lets the player come before it notices (5; 4 when you move quietly)
// rules:
//   - real_stance: awareness comes from the world monster's own stance machine (stanceFor / monsterTurn) and canSee, never a roll; a territorial monster within its 4 squares and in sight is warning you, one that has frozen at you (m.noticed) and that you have backed away from is wary
//   - shown_before_commit: leave and strike outcomes are deterministic and named on the button before you press it
//   - own_skills: quiet (Soft Step's travel.encounter_chance, Stalk's stealth.move_silent) shortens how close a grazing monster lets you come; your speed against the monster's and its follows decide how close is too close at the edge
//   - first_strike: unseen (it has not noticed you, or it cannot see you) = startCombat(mid, {unaware:true}): you act first and it hesitates one turn
// consumes:
//   - Game.playerMonster, stanceFor, canSee, monsterDisplayName, monsterNoun, startCombat, modTarget, playerSpeed, isSafeTile, inCombat, tbGridMax
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;
  const warn = (where, e) => console.warn('[standoff] ' + where, e);

  function live() {
    try {
      if (G.over || (G.inCombat && G.inCombat()) || G.pendingEncounter) return null;
      const m = G.playerMonster && G.playerMonster();
      if (!m || m.lingering || m.mx == null) return null;
      if (G.isSafeTile && G.isSafeTile(G.map.px, G.map.py)) return null;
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
    } catch (e) { warn('quiet', e); }
    return Math.max(0, Math.min(0.9, q));
  }

  // Where its attention is. Unaware and lost are the two states you can
  // act from unseen; warning, watching and coming mean it is on you.
  const LABEL = {
    unaware: "Hasn't seen you", lost: "Can't see you", warning: 'Warning you off',
    watching: 'Watching you', coming: 'Coming for you', wary: "Knows you're here", fearful: 'Afraid', lurking: '',
  };
  function awareOf(m, mdef) {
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
      if (sees && d <= 4) return 'warning';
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
    const p = you(), gm = G.tbGridMax ? G.tbGridMax() : 8;
    const edge = p.x === 0 || p.y === 0 || p.x === gm || p.y === gm;
    if (!edge) return { ok: false, kind: 'blocked', why: 'It is watching you. Reach the edge first' };
    const d = Math.max(Math.abs(p.x - m.mx), Math.abs(p.y - m.my));
    if (d <= reachOf(mdef)) return { ok: false, kind: 'caught', why: 'Close enough to cut you off' };
    return { ok: true, kind: 'edge', why: 'Slip out at the edge' };
  }

  Object.assign(G, {
    monsterNoticeAt(m, mdef) {
      return quiet() >= 0.3 ? 4 : 5;
    },

    standoffLeave() { return leaveOf(live()); },

    standoffTryLeave() {
      const L = live();
      const v = leaveOf(L);
      if (!L) return { ok: true };
      const noun = this.monsterNoun ? this.monsterNoun(L.m.id) : 'it';
      if (v.kind === 'blocked') {
        this.say(`Not with the ${noun} watching you. Get to the edge of the clearing, or out of its sight.`);
        return { ok: false, blocked: true };
      }
      if (v.kind === 'caught') {
        this.say(`You turn to go — and the ${noun} is already there, cutting you off.`);
        this.startCombat(L.m.id);
        return { ok: false, caught: true };
      }
      if (v.kind === 'edge') this.say('You back out at the edge of the clearing and keep going. It lets you.');
      else if (v.why) {
        const a = awareOf(L.m, L.mdef);
        this.say(a === 'lost' ? 'You keep low behind cover and slip away.' : a === 'wary' ? 'You back away. It watches you go, and stays where it is.' : 'You ease away. It never looks up.');
      }
      return { ok: true };
    },

    standoffStrike() {
      const L = live();
      if (!L) return { ok: false };
      const a = awareOf(L.m, L.mdef);
      const first = a === 'unaware' || a === 'lost';
      if (first) {
        this.say(a === 'lost' ? 'You come at it from cover.' : "You close the distance while it isn't looking.");
        this.startCombat(L.m.id, { unaware: true });
      } else this.startCombat(L.m.id);
      return { ok: true, first };
    },

    standoffRead() {
      const L = live();
      if (!L) return null;
      const { m, mdef } = L;
      const aware = awareOf(m, mdef);
      const name = String((this.monsterDisplayName && this.monsterDisplayName(m.id)) || 'something').replace(/\.+$/, '');
      return {
        mid: m.id, name, aware, label: LABEL[aware] || '',
        // Played on the board unless it is hiding (you would not know it is
        // there) or already running from you.
        board: aware !== 'lurking' && aware !== 'fearful',
        leave: leaveOf(L),
      };
    },
  });
})();
