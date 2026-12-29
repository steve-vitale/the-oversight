// @ontology
// system: party-formal
// description: Formal party mechanics. Roles, formations.
// provides:
// rules:
//   - (none documented)
//   - turn_guard: convoTurn rejects non-string choice ids with null (UI-safe) instead of throwing on .indexOf (code: convoTurn, 2026-10-06)
// consumes:
//   - state.party
// ============ OFFICIAL PARTY SYSTEM ============
// The party, formalized. Before this, people just traveled with you —
// followers, informal, no name, no roles. The OFFICIAL PARTY is what happens
// when the stakes get too big for that.
//
// Steve's direction (2026-10-04): the game should ANTICIPATE the party.
// Late Show into Network, the sim presents a threat explicitly too big for
// one person — and the party is the answer to a question the game asked.
// Not a timer. A need.
//
// What "official" means:
// - a NAME. The System announces it. The codex records it. The audience bets on it.
// - ROLES, not classes: point, healer, carrier, talker, scout. Declared,
//   distinct, one of each. People, not classes.
// - COMMITMENT: joining/leaving a named party has social weight. The village reacts.
// - SHARED RISK: party members can die. The corpse and mantle systems handle
//   the rest; this module adds the party's grief.
// - SHARED REWARDS: the deed goes in the codex under the party's name.
//
// Coordination: roles ARE the coordination interface. Assign a role and the
// party coordinates intelligently in fights (healer carries the wounded,
// point flanks, scout warns). Manual orders override via orderMember().
// Bigger threats: threat assessment gates the suggestion. Multiple threats:
// split the party — one team per threat, real risk on both sides.
//
// Self-attaching module: loaded after party.js, ledger.js, villager-agency.js.
// All game logic lives here — game.js is untouched (sibling agents own it).
// Every cross-module call is guarded: this module works even when ledger,
// agency, or corpses aren't loaded (tests, partial builds).

(function () {
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  // ---------- ROLES ----------
  // Declared, not assigned by the System. One of each per party — a role is
  // a promise to the others, and you can't promise the same thing twice.
  const PARTY_ROLES = {
    point:   { name: 'Point',   desc: 'First in. Hits harder (+3 strike), draws the eye.', icon: '🗡️' },
    healer:  { name: 'Healer',  desc: 'Carries the wounded, patches them up (+6 heal).', icon: '🩹' },
    carrier: { name: 'Carrier', desc: 'Hauls. Carry order reaches further, steadier hands.', icon: '🎒' },
    talker:  { name: 'Talker',  desc: 'The face. People join easier, leaving hurts less.', icon: '🗣️' },
    scout:   { name: 'Scout',   desc: 'Sees trouble first. Warns the party on the road.', icon: '👁️' },
  };

  // ---------- NAME GENERATION ----------
  // The System names things for television. A party member names things from
  // the heart. The player picks. All three are honest about what they are.
  const SYS_NAMES = [
    'THE PROTAGONISTS', 'FINAL GIRLS CLUB', 'MEAT AND FRIENDS',
    'THE NIGHT SHIFT', 'APEX SNACKS', 'PLOT ARMOR', 'THE ENSEMBLE',
  ];
  const MEMBER_NAMES = [
    'The Hearth', 'The Thornbacks', 'The Long Walk', 'The Firetenders',
    'The Second Try', 'The Unlost', 'The Kept Promise',
  ];

  const methods = {

    // ---------- STATE ----------

    partyFormalState() {
      const v = this.state.village;
      if (!v.partyRoles) v.partyRoles = {};
      if (!v.partySplits) v.partySplits = [];
      return v;
    },

    partyName() {
      return this.state.village.partyName || null;
    },

    partyNamed() {
      return !!this.partyName();
    },

    roleOf(vid) {
      return (this.partyFormalState().partyRoles || {})[vid] || null;
    },

    partyRoster() {
      // members with roles, for display
      const st = this.partyFormalState();
      return this.partyMembers().map(vid => ({
        vid, name: this.displayName(vid), role: st.partyRoles[vid] || null,
      }));
    },

    // ---------- THREAT ASSESSMENT ----------
    // Is this threat too big for one person? The game does the math the
    // player feels in their gut. Power = hp x damage. Solo = your health x
    // your best weapon, plus a little for every ability slot you've earned.

    threatPower(mdef) {
      if (!mdef) return 0;
      const hp = Array.isArray(mdef.hp) ? (mdef.hp[0] + mdef.hp[1]) / 2 : (mdef.hp || 30);
      const dmgArr = (mdef.attack || {}).damage;
      const dmg = Array.isArray(dmgArr) ? (dmgArr[0] + dmgArr[1]) / 2 : (dmgArr || 8);
      return hp * dmg;
    },

    soloPower() {
      const s = this.state.scholar;
      const hp = s.health || 100;
      // best weapon damage — proxy via inventory; unarmed baseline 8
      let weapon = 8;
      try {
        const inv = s.inventory || [];
        for (const it of inv) {
          const d = (it.dmg || it.damage || 0);
          if (d > weapon) weapon = d;
        }
        if (s.equipped && (s.equipped.dmg || s.equipped.damage)) {
          weapon = Math.max(weapon, s.equipped.dmg || s.equipped.damage);
        }
      } catch (e) {}
      let slots = 0;
      try { slots = ((this.progState && this.progState().slots) || []).length || 0; } catch (e) {}
      return hp * weapon + slots * 60;
    },

    // ratio > 1.5: this thing will kill you alone. That's the game's cue.
    assessThreat(mdef) {
      const threat = this.threatPower(mdef);
      const solo = Math.max(1, this.soloPower());
      return { threat, solo, ratio: threat / solo };
    },

    // ---------- THE SUGGESTION ----------
    // The game anticipates. When the ratio says "too big" — or when two
    // threats coincide — someone says it out loud. A trusted companion says
    // it like a friend. The System says it like a producer. Either way, the
    // party stops being an accident and starts being a decision.

    partyThreatCheck(monsterId) {
      if (!this.partyUnlocked || !this.partyUnlocked()) return;
      const v = this.partyFormalState();
      const mdef = (this.data.monsters || []).find(m => m.id === monsterId);
      if (!mdef) return;
      const { ratio } = this.assessThreat(mdef);
      const multi = this.countActiveThreats() >= 2;
      if (ratio < 1.5 && !multi) return;
      if (v.partySuggested === 'named' && this.partyNamed()) return; // already answered
      if (v.partySuggested && !multi) return; // said it once; don't nag
      const reason = multi ? 'multi' : 'big';
      v.partySuggested = this.partyNamed() ? 'named' : reason;
      this.suggestParty(reason, mdef);
    },

    countActiveThreats() {
      // distinct live threats the party can see: monsters in the current
      // fight, plus the monster on the node (scholar.monster).
      const seen = new Set();
      try {
        const f = this.tbfight;
        if (f) for (const x of f.fighters) {
          if (x.kind === 'monster' && x.alive && !x.fled) seen.add(x.key);
        }
        const sm = (typeof this.playerMonster === 'function') ? this.playerMonster() : this.state.scholar.monster;
        if (sm && sm.id) seen.add('node:' + sm.id);
      } catch (e) {}
      return seen.size;
    },

    suggestParty(reason, mdef) {
      // who says it: the most trusted traveling companion, or the System.
      const travelers = (this.travelingWith ? this.travelingWith() : [])
        .filter(id => id !== this.villagerId);
      let speaker = null, bestTrust = 50;
      for (const vid of travelers) {
        const t = ((this.state.village.trust || {})[vid] || 10);
        if (t > bestTrust) { bestTrust = t; speaker = vid; }
      }
      const mname = mdef ? this.monsterDisplayName(mdef.id) : 'whatever that is';
      if (speaker) {
        const nm = this.displayName(speaker);
        const lines = reason === 'multi'
          ? `"There's two of them. We can't do this scattered — we need a real team. A named one. People fight harder for a name."`
          : `"${mname} — look at it. One of us alone doesn't walk away from that. But all of us? With a plan? ...We should name this. Us. Make it official."`;
        this.say(`🤝 ${nm}: ${lines}`);
      } else {
        const line = reason === 'multi'
          ? `"OHHHH, MULTIPLE THREATS! The audience is FERAL! You know what this calls for? A TEAM! A NAMED TEAM! The betting markets NEED a named team!"`
          : `"THREAT ASSESSMENT: that thing out-rates a solo contestant by a LOT! The audience wants a TEAM! Name your party! Give us something to chant! (No pressure. Some pressure.)"`;
        this.sysSay(`📺 SYSTEM: ${line}`);
      }
      // The hint names companions to talk to: with nobody beside you (a titan
      // faced alone, roads.js titanAlone) there is no one, and it is not said.
      if (travelers.length) this.say(`(The game is telling you something: this is bigger than one person. Talk to your companions — "We should name this. Us.")`);
    },

    // ---------- NAMING ----------
    // Three options. The System's (television), a companion's (heart), plain.
    // The player picks. The pick is the commitment.

    partyNameOptions() {
      const sys = SYS_NAMES[Math.floor(Math.random() * SYS_NAMES.length)];
      const travelers = (this.travelingWith ? this.travelingWith() : [])
        .filter(id => id !== this.villagerId && this.inParty && this.inParty(id));
      let member = null;
      if (travelers.length) {
        const vid = travelers[Math.floor(Math.random() * travelers.length)];
        member = {
          name: MEMBER_NAMES[Math.floor(Math.random() * MEMBER_NAMES.length)],
          by: vid, byName: this.displayName(vid),
        };
      }
      return [
        { name: sys, by: 'system' },
        member || { name: MEMBER_NAMES[Math.floor(Math.random() * MEMBER_NAMES.length)], by: 'you' },
        { name: 'The Company', by: 'plain' },
      ];
    },

    nameParty(name) {
      const v = this.partyFormalState();
      name = String(name || '').trim().slice(0, 28);
      if (!name) return { ok: false, msg: 'Give it a name.' };
      if (!this.partyUnlocked || !this.partyUnlocked()) {
        return { ok: false, msg: 'There is no party to name yet.' };
      }
      const members = this.partyMembers();
      if (!members.length) return { ok: false, msg: 'Name it when there is an us.' };
      const old = v.partyName;
      v.partyName = name;
      v.partyFormed = this.state.scholar.day;
      v.partySuggested = 'named';
      const names = members.map(id => this.displayName(id)).join(', ');
      this.say(`🤝 "${name}." It hangs in the air a moment — then ${names.split(', ')[0]} grins. It's real now. It has a name, which means it can be lost.`);
      try { this.sysSay(`📺 "${name.toUpperCase()}!!" The audience CHANTS it! The betting markets light up! Official!`); } catch (e) {}
      try { if (this.broadcastLine) this.broadcastLine(`${name} is official. ${names}.`); } catch (e) {}
      try { if (this.recordMoment) this.recordMoment(`${name} named their party: ${names}.`); } catch (e) {}
      // shared reward: the founding is a deed under the party's name
      try {
        if (this.recordDeed) this.recordDeed(members[0], 'party_founded', `${name} was named — ${names}. A team, on purpose.`, 6);
      } catch (e) {}
      // leading: the vector notices
      try { if (this.ledgerAdd) { this.ledgerAdd('brokerage', 2); this.ledgerAdd('unified', 1); } } catch (e) {}
      try { if (this.journalNote) this.journalNote('people', 'party', `We named us: ${name}.`); } catch (e) {}
      return { ok: true, name, renamed: !!old };
    },

    disbandParty() {
      const v = this.partyFormalState();
      if (!v.partyName) return { ok: false, msg: 'There is nothing to disband.' };
      const name = v.partyName;
      v.partyName = null; v.partyRoles = {};
      this.say(`"${name}" — said out loud one last time, then let go. Nobody chants it now.`);
      try { if (this.recordMoment) this.recordMoment(`${name} disbanded.`); } catch (e) {}
      return { ok: true };
    },

    // ---------- ROLES ----------
    // Declared, not assigned. One of each — a role is a promise.

    assignRole(vid, role) {
      const v = this.partyFormalState();
      if (!PARTY_ROLES[role]) return { ok: false, msg: 'No such role.' };
      if (!this.inParty || !this.inParty(vid)) return { ok: false, msg: 'They are not in your party.' };
      // ARM THE DEATH RELEASE (journey crisis r176): a role now exists,
      // so the registerDeath release must be installed (lazy — see
      // installPartyDeathRelease; party-formal loads before corpses.js
      // defines registerDeath).
      try { installPartyDeathRelease(); } catch (e) {}
      // ALREADY-HELD (journey crisis r176 2026-11-10): re-assigning a role
      // the villager already holds used to narrate the assignment as if new
      // ("Fatima is Scout now" twice in one sitting, r168 d27) — a role is
      // a promise already kept, not a fresh one. Say so, and do not re-record
      // the deed.
      if (v.partyRoles[vid] === role) {
        const nm = this.displayName(vid);
        const R = PARTY_ROLES[role];
        this.say(`🤝 ${nm} is already ${R.icon} ${R.name} — that promise is theirs.`);
        return { ok: true, role, already: true };
      }
      const holder = Object.keys(v.partyRoles).find(id => v.partyRoles[id] === role && id !== vid);
      if (holder) {
        const hname = this.displayName(holder);
        this.say(`${hname} nods, stepping back. "${PARTY_ROLES[role].name} is yours now." (Roles are promises. There's only one of each.)`);
        delete v.partyRoles[holder];
      }
      v.partyRoles[vid] = role;
      const nm = this.displayName(vid);
      const R = PARTY_ROLES[role];
      this.say(`🤝 ${nm} is ${R.icon} ${R.name} now. ${R.desc}`);
      try {
        if (this.recordDeed && this.partyNamed()) {
          this.recordDeed(vid, 'party_role', `${nm} took the ${R.name} role in ${v.partyName}.`, 2);
        }
      } catch (e) {}
      return { ok: true, role };
    },

    clearRole(vid) {
      const v = this.partyFormalState();
      delete v.partyRoles[vid];
      return true;
    },

    roleBonus(role) {
      return PARTY_ROLES[role] || null;
    },

    // ---------- COORDINATION ORDERS ----------
    // Manual override. Roles drive the default behavior (see tbVillagerTurn
    // wrapper); orders are the player's hand on the wheel for one round.
    // distract: draw its eye. flank: hit it where it isn't looking.
    // carry: get the wounded out. hold: stand like a wall.

    orderMember(vid, order) {
      const valid = ['distract', 'flank', 'carry', 'hold', null];
      if (valid.indexOf(order) === -1 && order !== undefined) {
        return { ok: false, msg: 'distract, flank, carry, or hold.' };
      }
      if (!this.inParty || !this.inParty(vid)) return { ok: false, msg: 'They are not in your party.' };
      const f = this.tbfight;
      if (!f || f.over) return { ok: false, msg: 'No fight to coordinate.' };
      const fighter = f.fighters.find(x => x.kind === 'villager' && x.villagerId === vid && x.alive && !x.fled);
      if (!fighter) return { ok: false, msg: 'They are not in this fight.' };
      fighter.order = order || null;
      fighter.flankKey = null; // a new word ends the walk round
      fighter.flankLeft = null;
      // Once told, they know: for the rest of the fight they do it unasked
      // whenever they judge it worth their turn (orderUnasked).
      if (order === 'flank' || order === 'hold') (fighter.told = fighter.told || {})[order] = true;
      if (order) { fighter.bid = true; fighter.leaving = null; } // a word from you keeps them here (ofUse.js)
      const nm = this.displayName(vid);
      const lines = {
        distract: `"Hey! OVER HERE!" ${nm} bangs steel on steel, making a show of it.`,
        flank: `${nm} nods and starts circling — wide, quiet, patient. "I'll keep behind it."`,
        carry: `"I've got them." ${nm} moves toward the worst of it.`,
        hold: `${nm} plants their feet. "Come on then. I'll watch for the next."`,
      };
      if (order) this.say(`📣 ${lines[order]}`);
      return { ok: true, order };
    },

    // Behind it, seen from the bearer: the one question for the walk round, the
    // strike and the words. With the bearer out of the fight, from whoever it
    // is after; with nobody, nowhere is behind.
    tbIsBehind(foe, x, y) {
      const C = globalThis.Scattering.combat;
      let from = this.tbFighter('p');
      if (!from || !from.alive || from.fled) from = this.encCurrentTarget && this.encUsesFifo(foe) ? this.encCurrentTarget(foe) : null;
      if (!from) return false;
      const look = C.facingFrom(foe, from.mx, from.my);
      return C.sideOfBody(foe, x, y, look.x, look.y) === 'behind';
    },

    // order execution — called from the tbVillagerTurn wrapper before default AI
    execOrder(v, f) {
      const order = v.order;
      if (!order) return false;
      v.order = null; // one round. the moment passes.
      const nm = v.name;
      const role = this.roleOf(v.villagerId);
      // Held feet and slowed ones count for an order as for anything else.
      const steps = this.orderSteps(v);
      const S_combat = (globalThis.Scattering.combat || {});
      const blocked = (x, y) => this.tbBlocked(x, y) && !(x === v.mx && y === v.my);
      const foes = f.fighters.filter(o => o.alive && !o.fled && o.key !== v.key && S_combat.isFoe && S_combat.isFoe(v, o));
      if (!foes.length) return true; // nothing to coordinate against
      const nearest = foes.slice().sort((a, b) =>
        Math.max(Math.abs(a.mx - v.mx), Math.abs(a.my - v.my)) - Math.max(Math.abs(b.mx - v.mx), Math.abs(b.my - v.my)))[0];

      if (order === 'distract') {
        // close distance, make noise. the queue notices noise.
        // Loud from clear ground: off what they know will be hit, and not onto it.
        const danger = this.tbDangerCells(null, v);
        let moves = this.orderStepOffMarked(v);
        while (moves < steps) {
          const d = Math.max(Math.abs(nearest.mx - v.mx), Math.abs(nearest.my - v.my));
          if (d <= 2) break;
          const nx = v.mx + Math.sign(nearest.mx - v.mx);
          const ny = v.my + Math.sign(nearest.my - v.my);
          if (nx < 0 || nx > this.tbGridMax() || ny < 0 || ny > this.tbGridMax() || blocked(nx, ny) || danger.has(nx + ',' + ny)) break;
          v.mx = nx; v.my = ny; moves++;
        }
        this.tbVillagerSyncPos(v);
        // jump the threat queue: noise gets noticed (not pain — presence)
        try {
          if (this.encUsesFifo && this.encUsesFifo(nearest)) {
            const q = this.encThreatQueue(nearest);
            const i = q.indexOf(v.key);
            if (i > 0) q.splice(i, 1);
            if (q[0] !== v.key) q.unshift(v.key);
            this.say(`🔔 ${nm} has its full attention now. That's the job. That's the risk.`);
          } else {
            this.say(`🔔 ${nm} draws it off — shouting, waving, gloriously alive.`);
          }
        } catch (e) {}
        return true;
      }
      if (order === 'flank') {
        // GET BEHIND IT: walk round to the far side of it from the bearer, as
        // many turns as that takes, and strike from there with what is left of
        // the turn, as anyone who walks up to it does (x1.5 in tbDamage, which
        // asks the same question again when the blow lands).
        const foe = foes.find(o => o.key === v.flankKey) || nearest;
        const path = this.flankPath(v, foe);
        if (!path) {
          v.flankKey = null;
          this.sayOncePerFight(`${nm} looks for a way round behind it. There isn't one.`);
          return false; // and fights from where they are
        }
        // Held feet: the word is kept for when they can walk, and they fight from
        // where they are.
        if (path.length && !steps) { v.flankKey = foe.key; v.flanking = false; return false; }
        // It turns as the bearer moves: a walk that gets no shorter is a chase,
        // not a way round. They give it up and fight.
        if (path.length && v.flankKey && v.flankLeft != null && path.length > steps && path.length > v.flankLeft) {
          v.flankKey = null; v.flankLeft = null; v.flankQuit = true;
          this.sayOncePerFight(`${nm} gives up circling. It keeps turning. "Straight at it, then."`);
          return false;
        }
        v.flankKey = foe.key;
        const walk = path.slice(0, steps), there = walk.length === path.length;
        v.flankLeft = path.length - walk.length;
        if (walk.length) {
          [v.mx, v.my] = walk[walk.length - 1];
          this.tbVillagerSyncPos(v);
          this.say(there ? `🗡️ ${nm} is behind it now. It doesn't know. Yet.` : `${nm} is on the way round behind it.`);
        }
        v.flanking = there;
        return !there; // there: the rest of the turn is the strike
      }
      if (order === 'carry') {
        // the most wounded ally under half health
        const wounded = this.orderWounded(v, f);
        if (!wounded) { this.say(`${nm} looks for someone to carry. Everyone's standing. Good.`); return false; }
        const haul = this.orderHaul(v, wounded, f);
        if (haul) {
          [v.mx, v.my] = haul.at; [wounded.mx, wounded.my] = haul.to;
          this.tbVillagerSyncPos(v);
          if (wounded.kind === 'player') { this.state.scholar.mx = wounded.mx; this.state.scholar.my = wounded.my; }
          else this.tbVillagerSyncPos(wounded);
          const heal = (role === 'healer' ? 12 : 6);
          wounded.hp = Math.min(wounded.maxHp || 100, wounded.hp + heal);
          if (wounded.kind === 'player') this.state.scholar.health = Math.max(0, wounded.hp);
          const wname = wounded.kind === 'player' ? 'you' : wounded.name;
          this.say(haul.gain > 0 ? `🩹 ${nm} hauls ${wname} clear of it (+${heal} HP). "Breathe. I've got you."`
            : `🩹 ${nm} gets to ${wname} and binds the wound (+${heal} HP). "Breathe. I've got you."`);
          if (globalThis.Scattering.buildarounds) globalThis.Scattering.buildarounds.onHeal(this, wounded.key, heal, 0, v.key);
        } else {
          this.sayOncePerFight(`${nm} can't reach them in time.`);
          return false; // so they fight
        }
        return true;
      }
      if (order === 'hold') {
        // A blow at them is what they brace for, not ground they know will be hit.
        this.orderStepOffMarked(v);
        v.holding = true;
        this.say(`🛡️ ${nm} sets like a wall. "Through me, then."`);
        return true;
      }
      return false;
    },

    // The steps they really have for it (minds.js tbStepsOf): none with held
    // feet, fewer when slowed. Every order and every offer of one counts these.
    orderSteps(v) {
      return this.tbStepsOf(v.speed != null ? v : Object.assign({}, v, { speed: 3 }));
    },

    // Off ground they know will be hit, by the shortest way, before anything they
    // do standing still: the steps it took. Who stays put: someone rallied or
    // braced by nature (villagerDecide), or with no way off before it lands.
    orderStepOffMarked(v) {
      const C = globalThis.Scattering.combat, danger = this.tbDangerCells(null, v), here = v.mx + ',' + v.my, speed = this.orderSteps(v);
      if (!danger.has(here) || v.noDodge || (v.rallied || 0) > 0) return 0;
      const way = C.pathTo(v.mx, v.my, (x, y) => !danger.has(x + ',' + y), (x, y) => !this.tbCanOccupy(v, x, y), null, this.tbGridMax());
      if (!way || way.length > speed * Math.max(1, danger.turns.get(here) || 1)) return 0;
      const walk = way.slice(0, speed);
      [v.mx, v.my] = walk[walk.length - 1];
      this.tbVillagerSyncPos(v);
      return walk.length;
    },

    // One of the party's turn: a word given now, then a walk round already
    // begun, then the role's own. True when that was the turn. Whoever would
    // run runs, whatever they were asked.
    tbPartyOrderTurn(v) {
      const f = this.tbfight;
      v.holding = false; // braced until they act again, whether or not a blow came
      if (!f || f.over || v.kind !== 'villager' || !v.villagerId || !this.inParty || !this.inParty(v.villagerId)) return false;
      if (v.order && this.tbVillagerWouldRun(v)) { v.order = null; return false; }
      if (!v.order) {
        v.order = this.orderUnasked(v, f);
        if (!v.order) this.orderSayFightsOn(v, f);
      }
      if (!v.order || !this.execOrder(v, f)) return false;
      this.tbEndCheck();
      return true;
    },

    // What they would do of these without a word: finish a walk round, their
    // role's own part, and what they were told once already in this fight,
    // when they judge it worth more than their own strike.
    orderUnasked(v, f) {
      if (v.flankKey) return 'flank';
      const own = this.roleDefaultOrder(v, f);
      if (own) return own;
      if (v.told && v.told.hold && this.orderBlowComing(v, f) && this.orderWorthStanding(v, f).stand) return 'hold';
      if (v.told && v.told.flank && this.orderWayBehind(v, f)) return 'flank';
      return null;
    },
    // A blow they can see is meant for them, landing before they act again.
    orderBlowComing(v, f) {
      return !v.holding && this.orderBlows(v, f).length > 0;
    },
    orderBlows(v, f) {
      const C = globalThis.Scattering.combat;
      const turnsTo = key => { const n = f.order ? f.order.length : 0, i = n ? f.order.indexOf(key) : -1; return i < 0 ? 1e9 : (i - f.turnIdx + n) % n; };
      // On their own turn the next one is a whole round off.
      const theirs = turnsTo(v.key);
      return f.fighters.filter(m => m.alive && !m.fled && C.isFoe(v, m) && m.telegraph && m.telegraph.kind === 'direct' && m.telegraph.targetKey === v.key &&
        (m.telegraph.turnsLeft || 0) <= 1 && this.encTelegraphKnown(m) && theirs < turnsTo(m.key));
    },
    // Would this blow land on them if they stood on x,y? One question for the
    // asks and their words. true, false, or null: it aims again as it lands,
    // so nobody can say. A direct one finds them wherever they are.
    orderBlowLandsAt(m, o, x, y) {
      const t = m.telegraph, type = (t.pattern || {}).type;
      if (t.kind === 'direct') return t.targetKey === o.key;
      if (t.only && t.only !== o.key) return false;
      if ((t.pattern || {}).sweep || t.unavoidable || type === 'lockon') return null;
      if (t.kind === 'squares' && type !== 'beam' && type !== 'line' && type !== 'patches' && !t.commitCells && !((this.encConfig && this.encConfig(m)) || {}).commitCharge) return null;
      return (t.cells || []).some(c => c.cx === x && c.cy === y);
    },
    // What a carry does about the known blows coming at the one carried: 'lands'
    // when one still finds them where they end (or before v gets to them),
    // 'clear' when it takes them out of the way of all there are, else null.
    orderCarryVsBlows(v, o, to, f) {
      const C = globalThis.Scattering.combat, n = f.order.length;
      const turnsTo = key => { const i = f.order.indexOf(key); return i < 0 ? 1e9 : (i - f.turnIdx + n) % n; };
      const soon = m => (m.telegraph.turnsLeft || 0) <= 1 && turnsTo(m.key) < turnsTo(v.key);
      const at = f.fighters.filter(m => m.alive && !m.fled && m.telegraph && C.isFoe(o, m) && this.encTelegraphKnown(m))
        .map(m => ({ now: this.orderBlowLandsAt(m, o, o.mx, o.my), then: this.orderBlowLandsAt(m, o, ...(soon(m) ? [o.mx, o.my] : to)) }));
      if (at.some(b => b.then === true)) return 'lands';
      return at.some(b => b.now === true) && at.every(b => b.then === false) ? 'clear' : null;
    },
    // Told once to stand fast, is this blow worth it? Standing costs them their
    // strike. Not when that strike would finish it; always when the blow could
    // finish them; not when nobody else is there to do the hitting; and else
    // when it could take a fair share of the health they have left.
    orderWorthStanding(v, f) {
      const C = globalThis.Scattering.combat, blows = this.orderBlows(v, f);
      const worst = blows.reduce((n, m) => n + Math.max(0, ...[].concat(m.telegraph.dmg || 0).map(Number).filter(Number.isFinite)), 0);
      const own = C.villagerDecide(Object.assign({}, v, { speed: this.orderSteps(v) }), f.fighters, (x, y) => !this.tbCanOccupy(v, x, y), this.tbDangerCells(null, v), null, this.tbGridMax()).action;
      const it = own.type === 'strike' ? this.tbFighter(own.target) : null;
      if (it && it.hp <= 4 + Math.round((v.wbonus || 0) / 2) - (it.armor || 0) && blows.every(m => m === it)) return { stand: false, why: 'finish' };
      if (worst >= v.hp) return { stand: true, why: 'fatal' };
      const near = o => f.fighters.some(m => m.alive && !m.fled && C.isFoe(v, m) && C.isFoe(o, m) && C.distanceToBody(o.mx, o.my, m) <= 1);
      if (!f.fighters.some(o => o.key !== v.key && o.alive && !o.fled && !C.isFoe(v, o) && !(o.stunned > 0) && !o.holding && near(o))) return { stand: false, why: 'alone' };
      const share = ((this.data || {}).partyOrders || {}).standFastShare;
      return worst >= v.hp * (Number.isFinite(share) ? share : 0.25) ? { stand: true, why: 'big' } : { stand: false, why: 'small' };
    },
    // The first time they were told to stand fast and fight on instead, they
    // say why: once each a fight.
    orderSayFightsOn(v, f) {
      if (!v.told || !v.told.hold || v.told.saidFightsOn || !this.orderBlowComing(v, f) || this.tbVillagerWouldRun(v)) return;
      const why = this.orderWorthStanding(v, f).why, nm = v.name;
      v.told.saidFightsOn = true;
      this.say(why === 'finish' ? `${nm} doesn't set for this one. "It's nearly done. One more."`
        : why === 'alone' ? `${nm} doesn't set for this one. "If I stand still, nobody's hitting it."`
          : `${nm} doesn't set for this one. "That won't drop me." They'd rather hit back.`);
    },
    // The steps round behind the nearest, when they can walk it and strike
    // from there this same turn, and would not end up there anyway.
    orderWayBehind(v, f) {
      const C = globalThis.Scattering.combat, foe = this.orderNearestFoe(v, f);
      if (!foe || v.hp / (v.maxHp || 100) < 0.5) return null;
      const round = this.flankPath(v, foe), speed = this.orderSteps(v);
      if (!round || !round.length || round.length > speed) return null;
      const decide = at => C.villagerDecide(Object.assign({}, at, { speed }), f.fighters, (x, y) => !this.tbCanOccupy(v, x, y), this.tbDangerCells(null, v), foe.key, this.tbGridMax());
      const strikes = d => d.action.type === 'strike' && d.action.target === foe.key;
      const [mx, my] = round[round.length - 1], there = decide(Object.assign({}, v, { mx, my }));
      if (there.moves.length || !strikes(there)) return null;
      const now = decide(v), end = now.moves[now.moves.length - 1] || [v.mx, v.my];
      if (strikes(now) && this.tbIsBehind(foe, end[0], end[1])) return null;
      return round;
    },
    // The worst hurt of the others, under half health: whom a carry goes to.
    orderWounded(v, f) {
      const left = o => o.hp / (o.maxHp || 100);
      return f.fighters.filter(o => o.alive && !o.fled && o.key !== v.key && (o.kind === 'player' || o.kind === 'villager') && left(o) < 0.5)
        .sort((a, b) => left(a) - left(b))[0] || null;
    },
    // How they would carry someone: the walk to their side, then two squares
    // away from the nearest enemy, the hurt one pulled along onto the square
    // just left. Of the ways there are, the one that ends furthest off; before
    // that, one that leaves neither on ground they know will be hit, the hurt one first.
    // {at, to, gain}: where each ends and how much further off; null: no way.
    orderHaul(v, to, f) {
      const C = globalThis.Scattering.combat, max = this.tbGridMax(), foe = this.orderNearestFoe(to, f);
      const own = this.orderSteps(v), reach = own ? own + (this.roleOf(v.villagerId) === 'carrier' ? 1 : 0) : 0;
      const off = (x, y) => (foe ? C.distanceToBody(x, y, foe) : 0);
      const free = (x, y) => this.tbCanOccupy(v, x, y) || (x === to.mx && y === to.my);
      const danger = this.tbDangerCells(null, v), marked = p => (danger.has(p[0] + ',' + p[1]) ? 1 : 0);
      let best = null;
      const consider = plan => {
        plan.bad = 2 * marked(plan.to) + marked(plan.at);
        if (!best || plan.bad < best.bad || (plan.bad === best.bad && (plan.gain > best.gain || (plan.gain === best.gain && plan.steps < best.steps)))) best = plan;
      };
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const ax = to.mx + dx, ay = to.my + dy;
        if ((!dx && !dy) || !this.tbCanOccupy(v, ax, ay)) continue;
        const way = C.pathTo(v.mx, v.my, (x, y) => x === ax && y === ay, (x, y) => !this.tbCanOccupy(v, x, y), null, max);
        if (!way || way.length > reach) continue;
        consider({ at: [ax, ay], to: [to.mx, to.my], gain: 0, steps: way.length });
        for (const avoid of danger.size ? [null, danger] : [null]) {
          let at = [ax, ay], left = [to.mx, to.my];
          for (let s = 0; foe && own && s < 2; s++) {
            const n = C.stepAway(at[0], at[1], Math.max(foe.mx, Math.min(at[0], foe.mx + this.fighterSize(foe) - 1)), Math.max(foe.my, Math.min(at[1], foe.my + this.fighterSize(foe) - 1)),
              (x, y) => !free(x, y) || (x === left[0] && y === left[1]), avoid, max);
            if (!n || off(n.x, n.y) <= off(at[0], at[1])) break;
            left = at; at = [n.x, n.y];
            const gain = off(left[0], left[1]) - off(to.mx, to.my);
            if (gain > 0) consider({ at, to: left, gain, steps: way.length });
          }
        }
      }
      return best;
    },
    orderNearestFoe(v, f) {
      const C = globalThis.Scattering.combat, n = C.nearestEnemy(f.fighters, v);
      return n ? n.f : null;
    },

    // WHAT YOU COULD ASK OF THEM NOW: at most two, the most pressing first,
    // each only if it would do something on their coming turn and is not what
    // they would do unasked. Saying it costs you nothing; it is their turn.
    // With a blow on its way to somebody, one of the two is an answer to it:
    // their own standing fast, or a carry that takes them out of its way. The
    // rest wait their turn: once one is asked, the next comes up.
    orderOffers() {
      const f = this.tbfight, C = globalThis.Scattering.combat;
      if (!f || f.over || !this.inParty) return [];
      const left = o => o.hp / (o.maxHp || 100);
      const short = id => { const n = String(this.displayName(id)); return /^(A|An) /.test(n) ? n[0].toLowerCase() + n.slice(1).split(',')[0] : n.split(' ')[0]; };
      const called = o => (o.kind === 'player' ? 'you' : short(o.villagerId));
      const can = f.fighters.filter(v => {
        if (v.kind !== 'villager' || !v.villagerId || !this.inParty(v.villagerId) || !v.alive || v.fled || v.order || (v.stunned || 0) > 0 || v.vmLured) return false;
        try { if (this.applyFighterState) this.applyFighterState(v); } catch (e) { console.warn('[party] order state', e); }
        return !this.tbVillagerWouldRun(v);
      });
      const spent = 'Free to you, costs their turn.';
      // Somebody already sent to carry or to draw it off: one is enough.
      const underway = {};
      for (const o of f.fighters) if (o.alive && !o.fled && (o.order === 'carry' || o.order === 'distract')) underway[o.order] = true;
      const asks = { carry: [], distract: [], hold: [], flank: [] };
      for (const v of can) {
        const own = this.orderUnasked(v, f), foe = this.orderNearestFoe(v, f), nm = short(v.villagerId), role = this.roleOf(v.villagerId);
        if (!foe) continue;
        // Told once, they do it unasked. Standing fast can be asked again for a
        // blow they would sooner fight through: for that one, the word stands.
        const again = order => !!(v.told && v.told[order]);
        const add = (order, rank, label, promise, answers) => { if (order !== own && !underway[order] && (!again(order) || order === 'hold')) asks[order].push(Object.assign({ order, vid: v.villagerId, name: nm, rank, label, promise }, again(order) && { again: true }, answers != null && { answers })); };
        const hurt = this.orderWounded(v, f), haul = hurt && this.orderHaul(v, hurt, f);
        if (haul) {
          const heal = role === 'healer' ? 12 : 6, who = called(hurt), vs = this.orderCarryVsBlows(v, hurt, haul.to, f);
          // What the blow does comes first: the button holds three short lines.
          const saves = vs === 'clear' ? left(hurt) : null, off = `${haul.gain} square${haul.gain === 1 ? '' : 's'}`;
          const blow = vs === 'lands' ? 'The blow still lands.' : vs === 'clear' ? "Out of the blow's way." : '';
          if (haul.gain > 0) add('carry', haul.steps - heal, `Ask ${nm} to get ${who} clear`, blow ? `${blow} ${off} off, ${heal} health, their turn.` : `${spent} ${off} further off, and ${heal} health.`, saves);
          else add('carry', haul.steps - heal, `Ask ${nm} to see to ${who === 'you' ? 'your wound' : who}`, blow ? `${blow} Binds the wound: ${heal} health, their turn.` : `${spent} Binds the wound: ${heal} health.`, saves);
        }
        const after = this.encUsesFifo && this.encUsesFifo(foe) ? this.encCurrentTarget(foe) : null;
        if (after && after.key !== v.key && left(after) < 0.5 && left(v) >= 0.5) add('distract', -left(v), `Ask ${nm} to draw it off`, `Costs their turn. It goes for ${nm} next, not ${called(after)}.`);
        if (this.orderBlowComing(v, f)) add('hold', left(v) + (again('hold') ? 1 : 0), `Ask ${nm} to stand fast`, again('hold') ? 'They would sooner fight on. Two fifths off the blow, for their turn.' : `${spent} The blow coming lands two fifths lighter.`, left(v) + (again('hold') ? 1 : 0));
        const round = this.orderWayBehind(v, f);
        if (round) add('flank', round.length, `Ask ${nm} to get behind it`, `Free to you. ${round.length} step${round.length === 1 ? '' : 's'} round, then a blow half as hard again.`);
      }
      const ORDERS = ['carry', 'distract', 'hold', 'flank'];
      const answer = asks.carry.concat(asks.hold).filter(a => a.answers != null).sort((a, b) => a.answers - b.answers)[0];
      const out = answer ? [answer] : [];
      // One each; but whoever the blow is coming at may be the only one who
      // could do the other thing, and then that is yours to choose.
      for (const same of answer ? [false, true] : [false]) for (const order of ORDERS) {
        const one = asks[order].filter(a => !out.some(o => o.order === order || (!same && o.vid === a.vid))).sort((a, b) => a.rank - b.rank)[0];
        if (one && out.length < 2) out.push(one);
      }
      return out.sort((a, b) => ORDERS.indexOf(a.order) - ORDERS.indexOf(b.order));
    },
    // The walk round behind it from where they stand: [] there, null no way.
    flankPath(v, foe) {
      const C = globalThis.Scattering.combat;
      return C.pathTo(v.mx, v.my, (x, y) => C.distanceToBody(x, y, foe) === 1 && this.tbIsBehind(foe, x, y),
        (x, y) => !this.tbCanOccupy(v, x, y), this.tbDangerCells ? this.tbDangerCells(null, v) : null, this.tbGridMax());
    },

    // role-driven defaults: no manual order? the role decides.
    roleDefaultOrder(v, f) {
      const role = this.roleOf(v.villagerId);
      if (!role) return null;
      const allies = f.fighters.filter(o => o.alive && !o.fled && o.key !== v.key &&
        (o.kind === 'player' || o.kind === 'villager'));
      const wounded = allies.some(o => o.hp < (o.maxHp || 100) * 0.5);
      if ((role === 'healer' || role === 'carrier') && wounded) return 'carry';
      if (role === 'point') {
        // point flanks when there's a clear current target that isn't them
        try {
          const foe = f.fighters.find(o => o.kind === 'monster' && o.alive && !o.fled);
          if (foe && this.encUsesFifo && this.encUsesFifo(foe)) {
            const cur = this.encCurrentTarget(foe);
            if (cur && cur.key !== v.key && (!v.flankQuit || (this.flankPath(v, foe) || { length: 1e9 }).length <= this.orderSteps(v))) return 'flank';
          }
        } catch (e) {}
      }
      return null;
    },

    // ---------- SPLIT THE PARTY ----------
    // Two threats. One party. The show's cruelty and the game's spice.
    // You divide — and both halves are weaker for it. Real risk, both sides.

    detectSplitOpportunity() {
      const f = this.tbfight;
      if (!f || f.over) return [];
      const foes = f.fighters.filter(o => o.kind === 'monster' && o.alive && !o.fled);
      if (foes.length < 2) return [];
      return foes.map(o => ({ key: o.key, name: o.name, mdef: o.mdef }));
    },

    offerSplit() {
      const foes = this.detectSplitOpportunity();
      if (foes.length < 2) return null;
      // THREAT READ (Steve 2026-10-05): group the pack — four hum-mice are one
      // threat, not four. Correct count, diegetic language, no debug leak.
      const byId = {};
      for (const t of foes) { const id = (t.mdef || {}).id || t.key; (byId[id] = byId[id] || []).push(t); }
      const groups = Object.values(byId);
      const gnames = groups.map(g => (g.length > 1 ? `${g[0].name} (\u00d7${g.length})` : g[0].name));
      const n = groups.length;
      const threatWord = n === 2 ? 'Two threats' : n === 3 ? 'Three threats' : `${n} threats`;
      const members = this.partyMembers().map(id => this.displayName(id)).join(', ');
      const text = `\u26a0\ufe0f ${threatWord}: ${gnames.join(' and ')} \u2014 all here, all now.\n` +
        `Your party: ${members || 'just you'}. You are outnumbered \u2014 fight like it.`;
      this.say(text);
      return foes;
    },

    // send teamVids (NPC vids) to handle threatKey; you stay with the rest.
    // their fight resolves in the sim — with real stakes.
    splitParty(threatKey, teamVids) {
      const f = this.tbfight;
      if (!f || f.over) return { ok: false, msg: 'No fight to split.' };
      const foe = f.fighters.find(o => o.key === threatKey && o.kind === 'monster' && o.alive);
      if (!foe) return { ok: false, msg: 'That threat is not here.' };
      teamVids = (teamVids || []).filter(vid => this.inParty && this.inParty(vid));
      if (!teamVids.length) return { ok: false, msg: 'Send someone. (Them, not you — you hold this one.)' };
      const names = teamVids.map(id => this.displayName(id));
      this.say(`⚠️ SPLIT. ${names.join(', ')} ${names.length > 1 ? 'peel' : 'peels'} off toward the ${foe.name} — and you're alone with what's left. The party is two parties now. Both smaller. Both in it.`);
      // remove them from this fight; they go handle theirs
      const gone = new Set(teamVids.map(vid => 'v_' + vid));
      f.fighters = f.fighters.filter(x => !gone.has(x.key));
      try {
        const S_combat = (globalThis.Scattering.combat || {});
        if (S_combat.turnOrder) f.order = S_combat.turnOrder(f.fighters);
      } catch (e) {}
      // their fight resolves now, elsewhere, without you
      const outcome = this.resolveSplitTeam(teamVids, foe.mdef || {}, foe.name);
      const v = this.partyFormalState();
      v.partySplits.push({
        day: this.state.scholar.day, threat: foe.name,
        team: teamVids.slice(), outcome: outcome.result,
      });
      return { ok: true, outcome };
    },

    resolveSplitTeam(teamVids, mdef, mname) {
      // team power vs threat power. honest sim, real stakes.
      const n = teamVids.length;
      const teamPower = n * 30 * (6 + 2 * n);
      // POWER SCALE (Steve 2026-10-05): both sides in baseline-player units.
      // A baseline player's soloPower() ~= 800 (100hp x 8 unarmed); a villager's
      // 240 share ~= 0.3 players, matching real turn-based combat (30hp, 4-8
      // strike vs the player's 100hp). So threat/3.5 converts hp*dmg into
      // players: a gallowdeer (2835) is ~3.5 players of threat — which is why
      // assessThreat() says it will kill YOU alone, and why a lone villager
      // sent at one should lose. The old /50 divisor read the gallowdeer as
      // 0.07 players: a solo villager always "won". It didn't.
      // (Restored 2026-10-13: 0b0e252b silently swept this back to /50.)
      const threatPower = Math.max(1, this.threatPower(mdef) / 3.5);
      const ratio = teamPower / threatPower;
      const roll = Math.random();
      let result, detail;
      const names = teamVids.map(id => this.displayName(id));
      // SENTENCE-SAFE (playtest deepening r18 2026-10-18, #542 class): mname is
      // monsterDisplayName (raw; descriptors carry articles, proper names keep
      // casing) — never compose "the "+mname blindly.
      const mphrase = (cap) => (this.articlePhrase ? this.articlePhrase(mname, cap) : mname);
      if (ratio > 1.5 || (ratio > 1.0 && roll < 0.7)) {
        result = 'won';
        const hurt = roll < 0.3 ? teamVids[Math.floor(Math.random() * n)] : null;
        detail = `${names.join(', ')} brought down ${mphrase()}${hurt ? ` — ${this.displayName(hurt)} is hurt, but walking` : ', clean'}.`;
      } else if (ratio > 0.7) {
        result = 'costly';
        const hurt = teamVids[Math.floor(Math.random() * n)];
        detail = `They killed it. It cost them: ${this.displayName(hurt)} is badly hurt. ${mphrase(true)} is dead; so nearly was someone.`;
      } else {
        result = 'lost';
        const down = roll < 0.5 ? teamVids[Math.floor(Math.random() * n)] : null;
        // a refusal of death is asked first (game.js standsAgain)
        const dead = down && !this.standsAgain(down, { was: (this.state.village.health || {})[down], cause: 'monster', blow: true }) ? down : null;
        if (dead) {
          const dname = this.displayName(dead);
          detail = `${mphrase(true)} was too much. ${dname} didn't come back.`;
          this.applySplitDeath(dead, mname);
        } else {
          detail = `They couldn't hold it — ${names.join(', ')} ${n > 1 ? 'fled' : 'fled'}, hurt and lucky to be breathing. ${mphrase(true)} is still out there.`;
        }
      }
      this.say(`📣 Elsewhere: ${detail}`);
      try {
        const mag = result === 'won' ? 7 : 8; // losses air. the show loves a cost.
        if (this.recordDeed) this.recordDeed(teamVids[0], 'party_split_' + result, `${this.partyName() || 'The party'} split — ${detail}`, mag);
      } catch (e) {}
      try { if (this.ledgerAdd && result !== 'lost') this.ledgerAdd('might', 2); } catch (e) {}
      return { result, detail, team: teamVids.slice() };
    },

    applySplitDeath(vid, mname) {
      const v = this.state.village;
      try {
        if (this.registerDeath) {
          this.registerDeath({ kind: 'person', villagerId: vid, name: this.displayName(vid), cause: 'split-fight: ' + mname, witnesses: [] });
        }
      } catch (e) {}
      try { if (this.removeVillager) this.removeVillager(vid, 'killed'); } catch (e) {
        v.roster = (v.roster || []).filter(id => id !== vid);
      }
      v.party = (v.party || []).filter(id => id !== vid);
      const st = this.partyFormalState();
      delete st.partyRoles[vid];
      this.say(`🕯️ ${this.displayName(vid)} died holding the other threat — so you didn't have to. The party carries their name now.`);
      try {
        if (this.recordDeed) this.recordDeed(vid, 'party_loss', `${this.displayName(vid)} died holding the line apart from the party. ${this.partyName() || 'The party'} carries the name.`, 9);
      } catch (e) {}
    },

    // ---------- PARTY DEATH BEAT ----------
    // the corpse and mantle systems do the mechanics. this is the grief.

    partyDeathBeat(vid) {
      const v = this.state.village;
      const st = this.partyFormalState();
      // GUARD (journey crisis r176 2026-11-10): the old guard was
      // inParty(), which requires roster membership — and every death
      // path removes the villager from the roster BEFORE this beat can
      // run (tbVillagerFalls base, _cxKillContestant), so the beat
      // silently no-op'd for EVERY death and dead members kept their
      // roles (r168: "scout (held by Fatima)" still showing d39/d51
      // after her d38 arena death). Guard on the raw party array / role
      // map instead: a member (even one the death itself already took
      // off the roster) or a role-holder gets the beat. Idempotent: the
      // role is deleted and the member removed below, so a second call
      // for the same death no-ops.
      const wasMember = (v.party || []).includes(vid) || !!(st.partyRoles && st.partyRoles[vid]);
      if (!wasMember) return;
      // ARM THE DEATH RELEASE (journey crisis r176): a beat is being
      // said, so the registerDeath release must be installed for deaths
      // that never route through tbVillagerFalls (lazy — see
      // installPartyDeathRelease).
      try { installPartyDeathRelease(); } catch (e) {}
      v.party = (v.party || []).filter(id => id !== vid);
      const role = st.partyRoles[vid];
      delete st.partyRoles[vid];
      const nm = this.displayName(vid);
      const pname = this.partyName();
      this.say(`🕯️ ${nm} is gone.${role ? ` The ${PARTY_ROLES[role].name} — the role sits empty now, and nobody reaches for it.` : ''}${pname ? ` ${pname} is smaller. It keeps the name. It carries ${nm.split(' ')[0]} in it, the way a bell keeps ringing.` : ''}`);
      try {
        if (this.recordDeed) this.recordDeed(vid, 'party_loss', `${nm} died beside the party${pname ? ' — ' + pname + ' carries the name' : ''}.`, 8);
      } catch (e) {}
    },

    // ---------- EXPEDITIONS ----------
    // the party as a unit. composition matters: a scout sees trouble first;
    // numbers mean safety. the villager-agency ranging system moves NPCs;
    // this is the player's half — traveling with a party changes the road.

    partyExpeditionBonus() {
      const traveling = (this.travelingWith ? this.travelingWith() : [])
        .filter(id => id !== this.villagerId && this.inParty && this.inParty(id));
      const st = this.partyFormalState();
      const roles = traveling.map(id => st.partyRoles[id]).filter(Boolean);
      return {
        count: traveling.length,
        scout: roles.indexOf('scout') !== -1,
        point: roles.indexOf('point') !== -1,
        safety: Math.min(3, traveling.length), // bodies between you and it
      };
    },

    // ---------- SHARED VICTORY ----------
    // the deed goes in the codex under the party's name.

    partyVictoryBeat(monstersDown, deadFighters) {
      const members = this.partyMembers();
      if (!members.length) return;
      const pname = this.partyName();
      const mnames = monstersDown.join(', ');
      // KILLBEAT ATTRIBUTION (sim-killbeat 2026-10-20, axis scale-onramp,
      // named next #5 from evidence/2026-10-20/sim-villagergear.md): the beat
      // used to name every party member for any fight they fought in, so a
      // scholar's killing blow aired as "Tariq, Aurora brought down The
      // Understudy. Together." — the fiction credited companions for the
      // scholar's kill, and killbeat fiction could not be used as evidence
      // for who killed what. Key the names on the actual final-blow
      // attribution: each dying monster fighter carries _tbKilledBy
      // ('p'/'player' = the scholar, a villager fighter key = a companion,
      // unset = legacy — the same stamp recordWaveKill writes to
      // waveKillLog, so the beat now matches the log). When the scholar
      // finished every monster down, the beat names the scholar ("you" —
      // betrayal.js disp convention) and names no companion. The
      // companion-finished class is byte-identical to before: the loose
      // party framing stands, and companionKillBeat gives the precise
      // credit for wave-3+ kills. Mixed-finisher multi-monster fights keep
      // the old party framing (rare; the beat stays honest about the fight
      // being shared even when it can't name one finisher). Defensive: a
      // beat bug never breaks the victory path — all of this is guarded,
      // and a missing/unreadable stamp falls back to the old member list.
      let scholarFinished = false;
      try {
        const dead = Array.isArray(deadFighters) ? deadFighters : [];
        scholarFinished = dead.length > 0 && dead.every(m => {
          const kb = m && m._tbKilledBy;
          return kb == null || kb === 'p' || kb === 'player';
        });
      } catch (e) { scholarFinished = false; }
      const names = scholarFinished ? 'You' : members.map(id => this.displayName(id)).join(', ');
      const together = scholarFinished ? '' : ' Together.';
      if (pname) {
        this.say(`🏆 ${pname} did that. Not one hero — the whole shape of them, moving together. The village will hear this one with the name attached.`);
      }
      try {
        if (this.recordDeed) {
          this.recordDeed(members[0], 'party_kill',
            `${pname ? pname + ' — ' : ''}${names} brought down ${mnames}.${together}`, 8);
        }
      } catch (e) {}
      try { if (this.ledgerAdd) this.ledgerAdd('might', 1); } catch (e) {}
      // the audience loves a party. viewership for everyone.
      try { if (this.sysSay) this.sysSay(`📺 "${pname ? pname.toUpperCase() : 'THE PARTY'} WINS!!" The crowd goes WILD! Team merch is already selling!`); } catch (e) {}
    },

    // ---------- CONVERSATION UI ----------
    // naming and roles live in conversation — you ask people, like a person.

    partyConvoChoices(vid, choices, MAXC) {
      try {
        if (!this.partyUnlocked || !this.partyUnlocked()) return;
        if (!this.inParty || !this.inParty(vid)) return;
        if (!Array.isArray(choices)) return;
        const v = this.partyFormalState();
        const c = this.convoGet ? this.convoGet(vid) : null;
        // NO ENGLISH PARTY MENU WITHOUT SHARED WORDS (journey-succession
        // r333 2026-12-05): naming/roles are talk — "Let's talk roles."
        // and the five-role list served in fluent English to Diana
        // (118505, Twi-only) in two nonverbal sittings, because this
        // appender never asked whether the sitting is nonverbal. Every
        // other verbal topic is gated out of NV sittings. An
        // interpreter makes words possible again, so the menu returns.
        if (c && (c.wasNonverbal || c.thread === 'nonverbal') && !c.interpreter) return;
        // JOURNEY SOCIAL r67 (2026-10-29): the name/role sub-menus must
        // be offered by the menu itself, not only in one convoTurn
        // return value. Before this fix the wrapper returned
        // party_namepick:* / party_rolepick:* options that no menu
        // builder ever reproduced, so chatChoice (which renders
        // convoChoices, not the returned choices) never showed them:
        // party_name was offered 192 times on one wild seed, added
        // nothing to the transcript, and could never complete.
        // While a sub-menu is pending, offer its picks INSTEAD of the
        // opener, so the beat completes through the normal menu path.
        let items;
        if (!v.partyName && c && Array.isArray(c.pendingPartyNames) && c.pendingPartyNames.length) {
          items = c.pendingPartyNames.map((n, i) => ({ id: 'party_namepick:' + i, label: `"${n}."` }));
        } else if (!v.partyName) {
          items = [{ id: 'party_name', label: '"We should name this. Us."' }];
        } else if (c && c.pendingPartyRole) {
          items = Object.keys(PARTY_ROLES).map(k => ({ id: 'party_rolepick:' + k, label: `${PARTY_ROLES[k].icon} ${PARTY_ROLES[k].name}` }));
        } else {
          items = [{ id: 'party_role', label: '"Let\'s talk roles."' }];
        }
        // ROLETRIM (sim-roletrim-b 2026-12-12, pooled GO band
        // 209101-209116: healer offered 544/544 menus vs 98/611
        // control, healer share 14.2% vs 3.4%, guardrails hold):
        // protect the five
        // role sub-menu picks from MAXC trim. The old loop splices
        // each pick at index 1 in point/healer/carrier/talker/scout
        // order, so surviving order is scout/talker/carrier/healer/
        // point and trim-from-the-end eats healer+point first in
        // long menus (rolevacancy diagnostic: healer offered 3/40
        // rolepick menus, 0/27 medical-person menus). Default ON
        // after pooled GO (ROLETRIM=0 exact old path below;
        // browser unset = on). Gate on +
        // role sub-menu: insert the five as a block at index 1 in
        // PARTY_ROLES order, then trim displacing ONLY allowlisted
        // recoverable small talk — ans:*/teach/link:*/leave/
        // ask:others and every other consequential or earned verb
        // is protected by construction (not on the allowlist). If
        // no allowlisted victim remains, extra rows past MAXC are
        // kept rather than eating a protected choice (ask-others
        // precedent). Other items (name/opener) keep the old path.
        const roletrimOn = (() => {
          // House default-ON pattern (sim-defaulteq-b browser audit
          // 2026-12-12): the positive process.env form evaluated OFF
          // in browser, so players never got the pooled-GO flip.
          try { return !(typeof process !== 'undefined' && process.env && process.env.ROLETRIM === '0'); }
          catch (e) { return true; }
        })();
        const isRolePickMenu = items.length === 5 &&
          items.every(it => it.id.indexOf('party_rolepick:') === 0);
        if (roletrimOn && isRolePickMenu) {
          const fresh = items.filter(it => !choices.some(ch => ch.id === it.id));
          choices.splice(1, 0, ...fresh);
          const displaceable = id => {
            const s = String(id || '');
            if (s === 'ask:others') return false;
            if (s.indexOf('ask:') === 0) return true;
            return s === 'recap' || s === 'silence' || s === 'agree' ||
              s === 'joke' || s === 'goon' || s === 'subject' ||
              s === 'dlg:more' || s === 'dlg:subject' ||
              s === 'theorize' || s === 'dlg:theorize' ||
              s === 'observe' || s === 'compare_maps';
          };
          while (choices.length > MAXC) {
            let rm = -1;
            for (let i = choices.length - 1; i > 1; i--) {
              if (displaceable(choices[i].id)) { rm = i; break; }
            }
            if (rm === -1) break;
            choices.splice(rm, 1);
          }
          return;
        }
        for (const item of items) {
          if (choices.some(ch => ch.id === item.id)) continue;
          if (choices.length < MAXC) {
            choices.push(item);
            continue;
          }
          // No room — but naming the party / assigning roles outranks small
          // talk. Splice in near the top ('more'/invite territory), displace
          // the last non-'leave' choice, keep 'leave' last and the list bounded.
          // ASK-OTHERS PROTECTION (journey social r59, 2026-10-26): the trim
          // used to eat 'ask:others' whenever a party member's subject menu
          // ran long (r58: 1008 displaced probes, all in-party) — the
          // village-talk verb is how the village remembers each other, and
          // a one-tap party item must not outrank it. Victims skip
          // 'ask:others': if every displaceable row is protected, the loop
          // breaks and the menu keeps one extra row rather than losing the
          // verb (reactive menus already vary MAXC, so one extra row is
          // display-safe).
          choices.splice(1, 0, item);
          while (choices.length > MAXC) {
            let rm = choices.length - 1;
            while (rm > 1 && (choices[rm].id === 'leave' || choices[rm].id === 'ask:others')) rm--;
            if (rm <= 1) break;
            choices.splice(rm, 1);
          }
        }
      } catch (e) {}
    },

    partyConvoTurn(vid, choiceId, c) {
      // returns {line, youSaid} or null if not ours
      const v = this.partyFormalState();
      if (choiceId === 'party_name') {
        const opts = this.partyNameOptions();
        c.pendingPartyNames = opts.map(o => o.name);
        const optLines = opts.map((o, i) => {
          const by = o.by === 'system' ? '📺 the System suggests' : o.by === 'plain' ? 'or plain' : `${o.byName} suggests`;
          return `${i + 1}. "${o.name}" (${by})`;
        }).join('\n');
        try { this.convoDeepTick(vid); } catch (e) {}
        return {
          line: `"A name. Okay." You say it out loud, trying the shape of it:\n${optLines}\n(Which one? It'll stick.)`,
          youSaid: '"We should name this. Us."',
          _partyNamePick: true,
        };
      }
      if (choiceId.indexOf('party_namepick:') === 0) {
        const idx = parseInt(choiceId.split(':')[1], 10) || 0;
        const names = c.pendingPartyNames || [];
        const name = names[idx] || names[0];
        if (!name) return { line: '"...Never mind."', youSaid: null };
        // ROLEPICK-HANDOVER (journey-succession r117): nameParty's spoken
        // line went to the main log only — the old code returned line null
        // on ok, so the conversation transcript never showed the naming.
        // Capture the say lines emitted by the pick and return them as
        // the turn line, so the beat ENTERS the transcript (r67
        // principle). The main log still receives them via origSay.
        const said = [];
        const origSay = this.say;
        const self = this;
        try {
          this.say = function (text) { said.push(String(text)); if (typeof origSay === 'function') return origSay.call(self, text); };
        } catch (e) { console.warn('[party] namepick say capture', e); }
        let r;
        try { r = this.nameParty(name); } finally { try { this.say = origSay; } catch (e) { console.warn('[party] namepick say restore', e); } }
        try { this.convoDeepTick(vid); } catch (e) {}
        // r67: a completed pick clears the pending sub-menu, so the menu
        // stops offering name picks and moves on to roles.
        if (r.ok) c.pendingPartyNames = null;
        return { line: r.ok ? (said.join('\n') || null) : r.msg, youSaid: `"${name}."` };
      }
      if (choiceId === 'party_role') {
        // r67: remember the open sub-menu so the menu builder can offer
        // the role picks on the next render (see partyConvoChoices).
        c.pendingPartyRole = true;
        const roles = Object.keys(PARTY_ROLES).map(k => {
          const holder = Object.keys(v.partyRoles).find(id => v.partyRoles[id] === k);
          const held = holder && holder !== vid ? ` (held by ${this.displayName(holder).split(' ')[0]})` : '';
          const mine = v.partyRoles[vid] === k ? ' ← you have this' : '';
          return `${PARTY_ROLES[k].icon} ${k}${held}${mine} — ${PARTY_ROLES[k].desc}`;
        }).join('\n');
        try { this.convoDeepTick(vid); } catch (e) {}
        return {
          line: `"Roles. Not ranks — promises."\n${roles}\n(Which one is ${this.displayName(vid).split(' ')[0]}?)`,
          youSaid: '"Let\'s talk roles."',
          _partyRolePick: true,
        };
      }
      if (choiceId.indexOf('party_rolepick:') === 0) {
        const role = choiceId.split(':')[1];
        // ROLEPICK-HANDOVER (journey-succession r117): assignRole's spoken
        // lines — the handover ("X nods, stepping back") and the
        // assignment ("Y is Scout now") — went to the main log only.
        // The old code returned line null on ok, so a re-pick read in
        // the transcript as two people holding scout. Capture the say
        // lines emitted by the pick and return them as the turn line,
        // so the beat ENTERS the transcript (r67 principle). The main
        // log still receives them via origSay.
        const said = [];
        const origSay = this.say;
        const self = this;
        try {
          this.say = function (text) { said.push(String(text)); if (typeof origSay === 'function') return origSay.call(self, text); };
        } catch (e) { console.warn('[party] rolepick say capture', e); }
        let r;
        try { r = this.assignRole(vid, role); } finally { try { this.say = origSay; } catch (e) { console.warn('[party] rolepick say restore', e); } }
        try { this.convoDeepTick(vid); } catch (e) {}
        // r67: a completed pick clears the pending sub-menu.
        if (r.ok) c.pendingPartyRole = false;
        return { line: r.ok ? (said.join('\n') || null) : r.msg, youSaid: `"${role}."` };
      }
      return null;
    },

    // ---------- DISPLAY ----------

    partyCardHtml() {
      const v = this.partyFormalState();
      const members = this.partyRoster();
      if (!members.length && !v.partyName) return '';
      const name = v.partyName ? `<b>${v.partyName}</b>` : '<i>unnamed party</i>';
      const rows = members.map(m => {
        const r = m.role ? ` ${PARTY_ROLES[m.role].icon} ${PARTY_ROLES[m.role].name}` : '';
        return `<div>${m.name}${r}</div>`;
      }).join('');
      return `<div class="party-card">${name}${rows}</div>`;
    },
  };

  // Attach.
  Object.assign(Game, methods);

  // ---------- WRAPPERS ----------

  // startCombat: threat assessment. the game anticipates.
  const origStartCombat = Game.startCombat;
  Game.startCombat = function (monsterId) {
    const r = origStartCombat.apply(this, arguments);
    try { this.partyThreatCheck(monsterId); } catch (e) {}
    try {
      const foes = this.detectSplitOpportunity ? this.detectSplitOpportunity() : [];
      if (foes.length >= 2) this.offerSplit();
    } catch (e) {}
    return r;
  };

  // tbVillagerTurn: coordination. manual order first, role default second,
  // default AI last. roles ARE the coordination interface.
  const origTbVillagerTurn = Game.tbVillagerTurn;
  Game.tbVillagerTurn = function (fighter) {
    try { return origTbVillagerTurn.call(this, fighter); } finally { if (fighter) fighter.flanking = false; }
  };

  // tbDamage: flank strikes land ×1.5; holders take ×0.6.
  const origTbDamage = Game.tbDamage;
  Game.tbDamage = function (targetKey, dmg, sourceLabel, sourceKey, opts) {
    try {
      const atk = sourceKey ? this.tbFighter(sourceKey) : null;
      // wasFlank: saved BEFORE the flag is consumed — the point bonus below
      // must not stack on a flank (it used to read the already-cleared flag).
      const tgtF = targetKey ? this.tbFighter(targetKey) : null;
      const wasFlank = !!(atk && atk.flanking && atk.kind === 'villager' && tgtF && this.tbIsBehind(tgtF, atk.mx, atk.my));
      if (wasFlank) {
        atk.flanking = false;
        atk.flankKey = null; atk.flankLeft = null;
        dmg = Math.round(dmg * 1.5);
        try { this.say(`🗡️ ${atk.name} strikes from behind — where it wasn't looking. (${dmg})`); } catch (e) {}
      }
      const tgt = targetKey ? this.tbFighter(targetKey) : null;
      if (tgt && tgt.holding && tgt.kind === 'villager') {
        tgt.holding = false;
        const before = dmg;
        dmg = Math.round(dmg * 0.6);
        try { this.say(`🛡️ ${tgt.name} takes it on braced arms. (${before}→${dmg})`); } catch (e) {}
      }
      // point role: +3 on strikes they make themselves. The villager turn
      // passes opts.strike (the label is the villager's name, so the old
      // /strike/ label test never matched).
      if (atk && atk.kind === 'villager' && atk.villagerId && this.roleOf &&
          this.roleOf(atk.villagerId) === 'point' && !wasFlank && opts && opts.strike) {
        // flanking already got its bonus; point adds to plain strikes
        dmg = dmg + 3;
      }
    } catch (e) {}
    return origTbDamage.call(this, targetKey, dmg, sourceLabel, sourceKey, opts);
  };

  // tbEnd: clear per-fight order flags; party victory beat on monster kills.
  const origTbEnd = Game.tbEnd;
  Game.tbEnd = function (result) {
    const f = this.tbfight;
    const monstersDown = f ? f.fighters
      .filter(x => x.kind === 'monster' && !x.alive)
      .map(x => x.name || 'the thing') : [];
    // dead monster FIGHTER records (not just names): partyVictoryBeat keys
    // its attribution on each fighter's _tbKilledBy final-blow stamp
    // (sim-killbeat 2026-10-20). Captured before origTbEnd; the records are
    // the same objects the beat's name list was built from.
    const deadFighters = f ? f.fighters
      .filter(x => x.kind === 'monster' && !x.alive && x.mdef) : [];
    const r = origTbEnd.call(this, result);
    try {
      const st = this.partyFormalState();
      // orders don't survive the fight
      if (f) for (const x of f.fighters) { x.order = null; x.flanking = false; x.flankKey = null; x.flankLeft = null; x.flankQuit = false; x.holding = false; x.told = null; }
      const lost = /lost|fled|routed/i.test(result || '');
      if (!lost && monstersDown.length && st && (this.partyMembers().length || this.partyNamed())) {
        this.partyVictoryBeat(monstersDown, deadFighters);
      }
    } catch (e) {}
    return r;
  };

  // tbVillagerFalls: the party's grief. corpse/mantle do the mechanics.
  const origTbVillagerFalls = Game.tbVillagerFalls;
  Game.tbVillagerFalls = function (t) {
    const wasInParty = !!(t && t.kind === 'villager' && t.villagerId && this.inParty && this.inParty(t.villagerId));
    // BEAT FIRST (journey crisis r176 2026-11-10): orig removes the
    // villager from the roster (base) and the party (party.js wrapper),
    // so a beat AFTER orig can no longer tell they were a member — the
    // old order beat nobody. Beat while the membership is still
    // readable; partyDeathBeat is idempotent, so the registerDeath
    // wrapper's later call for the same death no-ops.
    try { if (wasInParty) this.partyDeathBeat(t.villagerId); } catch (e) {}
    const r = origTbVillagerFalls.call(this, t);
    return r;
  };

  // registerDeath: a dead member's role must not outlive them. (journey
  // crisis r176 2026-11-10): the tbVillagerFalls wrapper above only covers
  // field-fight deaths — Fatima died in the arena (r168: "scout (held by
  // Fatima)" still showed d39/d51 after her d38 arena death) because
  // arena/contest deaths remove the villager from the roster FIRST
  // (_cxKillContestant) and only then call registerDeath, and wild /
  // wound / thirst deaths never touch tbVillagerFalls at all. registerDeath
  // is THE hook every villager death routes through (corpses.js), so the
  // release lives here too. The guard is ROLE-based, not inParty-based:
  // by registerDeath time the dead are already off the roster, so inParty
  // is false for exactly the deaths this fixes (partyDeathBeat's own
  // guard was fixed the same run, same reason). partyDeathBeat is
  // idempotent, so a death that routes through BOTH tbVillagerFalls and
  // registerDeath beats exactly once. The double-death guard inside
  // registerDeath returns null on a second registration — the beat fires
  // only on the first (r !== null), so a re-entrant kill cannot beat
  // twice either.
  // LAZY INSTALL (r176 proof caught this): party-formal.js loads BEFORE
  // corpses.js defines registerDeath, so a load-time wrap finds
  // Game.registerDeath undefined and silently never installs. The wrap
  // installs on first assignRole (a role must exist before it can need
  // releasing), on game load (a save can restore a role-holder without
  // any assignRole in the session), and from partyDeathBeat (defense).
  // The _pfPartyRelease flag on the wrapped function makes it once-only
  // even if all three install points fire.
  function installPartyDeathRelease() {
    try {
      const cur = Game.registerDeath;
      if (!cur || cur._pfPartyRelease) return;
      Game.registerDeath = function (opts) {
        let heldRole = null;
        try {
          if (opts && (opts.kind === 'person' || opts.kind === 'villager') && opts.villagerId) {
            const st = this.partyFormalState && this.partyFormalState();
            heldRole = (st && st.partyRoles && st.partyRoles[opts.villagerId]) || null;
          }
        } catch (e) { heldRole = null; }
        const r = cur.call(this, opts);
        try {
          if (heldRole && r !== null) this.partyDeathBeat(opts.villagerId);
        } catch (e) {}
        return r;
      };
      Game.registerDeath._pfPartyRelease = true;
    } catch (e) { console.warn('[party] registerDeath release install', e); }
  }
  const origLoadPF = Game.load;
  if (origLoadPF) {
    Game.load = function () {
      const r = origLoadPF.apply(this, arguments);
      try { installPartyDeathRelease(); } catch (e) {}
      return r;
    };
  }

  // checkEncounter: a scout traveling with the party sees trouble first.
  const origCheckEncounter = Game.checkEncounter;
  Game.checkEncounter = function () {
    let had = null;
    try { const _pmh = (typeof this.playerMonster === 'function') ? this.playerMonster() : this.state.scholar.monster; had = _pmh ? _pmh.id : null; } catch (e) {}
    const r = origCheckEncounter.call(this);
    try {
      const _pmn = (typeof this.playerMonster === 'function') ? this.playerMonster() : this.state.scholar.monster;
      const now = _pmn ? _pmn.id : null;
      if (now && now !== had) {
        const bonus = this.partyExpeditionBonus ? this.partyExpeditionBonus() : null;
        if (bonus && bonus.scout) {
          const scouts = this.partyMembers().filter(id => this.roleOf(id) === 'scout');
          const nm = scouts.length ? this.displayName(scouts[0]).split(' ')[0] : 'Your scout';
          this.say(`👁️ ${nm} freezes — hand up. "Something's out there. Big. We see it before it sees us — that's our edge. Use it."`);
        }
      }
    } catch (e) {}
    return r;
  };

  // npcBatchTurn: daily party suggestion when threats coincide (multi-threat
  // can build outside combat); named-party commitment weight on dismiss.
  const origNpcBatchTurn2 = Game.npcBatchTurn;
  Game.npcBatchTurn = function () {
    const r = origNpcBatchTurn2.call(this);
    try {
      if (this.partyUnlocked && this.partyUnlocked() && this.countActiveThreats && this.countActiveThreats() >= 2) {
        const v = this.partyFormalState();
        if (!v.partySuggested || v.partySuggested === 'big') {
          v.partySuggested = 'multi';
          this.suggestParty('multi', null);
        }
      }
    } catch (e) {}
    return r;
  };

  // dismissFromParty: leaving a NAMED party costs more. commitment has weight.
  const origDismiss = Game.dismissFromParty;
  Game.dismissFromParty = function (vid) {
    const named = this.partyNamed && this.partyNamed();
    const r = origDismiss.call(this, vid);
    try {
      if (r && r.ok && named) {
        const v = this.state.village;
        const st = this.partyFormalState();
        const hadRole = st.partyRoles[vid];
        delete st.partyRoles[vid];
        this.bumpTrust(vid, -4); // on top of the base -8
        const pname = v.partyName;
        this.say(`Casting someone out of a named party is its own kind of violence. "${pname}" — said without ${this.displayName(vid).split(' ')[0]} in it, for the first time.`);
        if (Math.random() < 0.5) {
          this.seedGossip('dismissed', { generous: -10, honest: -6 }, [vid]);
        }
      }
    } catch (e) {}
    return r;
  };

  // followerCheck: a talker in the traveling party makes people join easier.
  const origFollowerCheck = Game.followerCheck;
  Game.followerCheck = function () {
    // talker bonus: nudge trust temporarily? no — cleaner: run the check,
    // then run it once more if a talker travels with you. two chances.
    const r = origFollowerCheck.call(this);
    try {
      const st = this.partyFormalState();
      const traveling = (this.travelingWith ? this.travelingWith() : []);
      const hasTalker = traveling.some(id => st.partyRoles[id] === 'talker');
      if (hasTalker && !this.state.systemArrived) {
        return origFollowerCheck.call(this);
      }
    } catch (e) {}
    return r;
  };

  // convoChoices: naming + roles live in conversation.
  const origConvoChoices = Game.convoChoices;
  Game.convoChoices = function (vid) {
    const choices = origConvoChoices.call(this, vid);
    try {
      // partyConvoChoices handles crowding itself (splices in, displaces small talk).
      if (Array.isArray(choices)) {
        this.partyConvoChoices(vid, choices, 7);
      }
    } catch (e) {}
    return choices;
  };

  // convoTurn: handle our choice ids, shaped like the original's return.
  const origConvoTurn = Game.convoTurn;
  Game.convoTurn = function (vid, choiceId) {
    // GUARD (2026-10-06): a missing/garbage choice id used to throw
    // TypeError on choiceId.indexOf and kill the whole chat. Every other
    // wrapper type-checks; this one didn't. Null is UI-safe (closes chat).
    if (typeof choiceId !== 'string' || !choiceId) return null;
    if (choiceId === 'party_name' || choiceId.indexOf('party_namepick:') === 0 ||
        choiceId === 'party_role' || choiceId.indexOf('party_rolepick:') === 0) {
      const c = this.convoGet(vid);
      if (!c || !c.active) return null;
      // NV TURN GUARD (journey-succession r333): the menu no longer
      // offers party ids in a nonverbal sitting, but a stale menu must
      // not serve the English naming/role beat either — gesture
      // fallback instead, no pending sub-menu planted.
      if ((c.wasNonverbal || c.thread === 'nonverbal') && !c.interpreter) {
        const line = (typeof this.convoNonverbalFallbackLine === 'function')
          ? this.convoNonverbalFallbackLine(vid) : null;
        if (line) c.transcript.push({ who: 'them', text: line });
        return { line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
      }
      // SUBSTANCE (socialite r8 2026-10-09): this early return never
      // reaches convo-dialogue.js's choke-point wrapper. Naming the party
      // and assigning roles is real engagement — mark it here.
      try { this.convoMarkSubstantive(vid, choiceId); } catch (e) {}
      // UNSPOOKEN BEATS (socialite 2026-10-10): this early return also
      // skips the base turn handler's held-beat filter — run the shared
      // choke point or queued beats never die here either.
      try { if (typeof this.convoDropUnspoken === 'function') this.convoDropUnspoken(vid, choiceId); } catch (e) {}
      const res = this.partyConvoTurn(vid, choiceId, c);
      if (!res) return origConvoTurn.call(this, vid, choiceId);
      // r67: the beat must ENTER the transcript. Before this fix the
      // wrapper returned the line without appending it, so chatChoice —
      // which anchors on transcript entries — re-landed on the previous
      // message and the tap looked dead (192 such turns on one wild
      // seed). Append your line, then theirs, exactly as the dialogue
      // handlers do for their own beats.
      try {
        if (res.youSaid) c.transcript.push({ who: 'you', text: res.youSaid });
        if (res.line) c.transcript.push({ who: 'them', text: res.line });
      } catch (e) {}
      // name-pick / role-pick present sub-choices instead of ending the beat
      if (res._partyNamePick) {
        const opts = (c.pendingPartyNames || []).map((n, i) => ({ id: 'party_namepick:' + i, label: `"${n}."` }));
        opts.push({ id: 'leave', label: '"...Let me think."' });
        return { line: res.line, choices: opts, ended: false, transcript: c.transcript.slice() };
      }
      if (res._partyRolePick) {
        const opts = Object.keys(PARTY_ROLES).map(k => ({ id: 'party_rolepick:' + k, label: `${PARTY_ROLES[k].icon} ${PARTY_ROLES[k].name}` }));
        opts.push({ id: 'leave', label: '"...Later."' });
        return { line: res.line, choices: opts, ended: false, transcript: c.transcript.slice() };
      }
      return { line: res.line, choices: this.convoChoices(vid), ended: false, transcript: c.transcript.slice() };
    }
    return origConvoTurn.call(this, vid, choiceId);
  };

  // partyButtonHtml: show the name and role on the person card. display only.
  const origPartyButtonHtml = Game.partyButtonHtml;
  Game.partyButtonHtml = function (vid) {
    let html = '';
    try { html = origPartyButtonHtml.call(this, vid); } catch (e) {}
    try {
      const st = this.partyFormalState();
      const role = st.partyRoles[vid];
      if (role && PARTY_ROLES[role]) {
        html += ` <span class="small" style="opacity:.8">${PARTY_ROLES[role].icon} ${PARTY_ROLES[role].name}</span>`;
      }
      if (this.inParty && this.inParty(vid) && st.partyName) {
        html += ` <span class="small" style="opacity:.5">${st.partyName}</span>`;
      }
    } catch (e) {}
    return html;
  };

})();
