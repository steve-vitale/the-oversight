// @ontology
// system: raid-fight
// description: A raid you answer with a fight is fought on the board when you are at Haven: the band that came, against you and Haven's line (w15 2026-12-26).
// provides:
//   - raidOnBoard() -> true when the bearer stands on Haven's own ground and no other fight is open
//   - startRaidFight(pr, village) -> 'board' | 'no-fighters': puts the band and Haven's fighters on the board
//   - raiderPerson(vid) -> the record of one of the band while the fight is on, or null
//   - raidFightDone(fight) -> settles a raid the board finished (villageAgency.js _raidSettle)
//   - raidFightHandOver(fight, result) -> the bearer fell or ran: who is left fights it out, then it is settled
//   - raiderLine(h, kind, target) -> what one of the band does or says, in their own words, or null for anybody else
// rules:
//   - at_haven_only: away from Haven the line fights without the bearer, as it did before (code: raidOnBoard, villageAgency.js answerRaidDefense)
//   - their_real_numbers: health, blows and pace are migration.json raids.raider, the bold hit as much harder as they do in the line fight, and what they carry adds what it would add for one of Haven's (theirThings.js); nothing here has a number of its own (code: raiderFighter)
//   - who_came: one fighter for each of the band the card counted, champion, leader and bold; their leader's fall weighs on the rest (code: startRaidFight, party.js tbBroken)
//   - one_settlement: board, line, or board and then line, a raid leaves the same things behind through one function (code: _raidSettle)
//   - not_ours: a raider is nobody of Haven's: no murder, no case, no trust, no health kept at Haven (code: game.js tbHostileFalls, tbSyncHumanHealth; party.js)
//   - names_as_known: the champion is named at the card; the rest are as they look until the System names people (code: displayName)
//   - run_and_it_goes_on: they came for the stores and do not follow; Haven's line meets whoever is still up, with the wounds they have (code: raidFightHandOver)
// consumes:
//   - _raidFoes, _raidLineFight, _raidSettle (villageAgency.js), _musterAway (hierarchy.js), tbHumanFighter, tbPlaceHumans (game.js)
//   - Game.data.migration.raids
//   - state.otherVillages
(function () {
  'use strict';
  const S = globalThis.Scattering, G = S && S.Game;
  if (!G) return;
  const warn = (at, e) => console.warn('[raidFight] ' + at, e);
  const first = n => String(n || '').split(' ')[0];
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  Object.assign(G, {
    raidOnBoard() {
      const v = this.state.village || {};
      return !!this.map && !this.inCombat() && this.map.px === (v.px ?? 4) && this.map.py === (v.py ?? 4);
    },

    raiderPerson(vid) {
      const f = this.tbfight, r = f && f.raid;
      if (!r || !vid) return null;
      const x = (r.band || []).find(b => b.id === vid);
      if (!x) return null;
      const v = this._otherVillage(r.villageId);
      const p = ((v && v.roster) || []).find(q => q && q.id === vid);
      return p ? Object.assign({}, p, this.theirArms(v, p)) : { id: vid, name: x.name, personality: {} };
    },

    // Every square the bearer could walk to: nobody is put behind a wall.
    _raidGround(from) {
      const detail = this.genDetail(this.map.px, this.map.py), max = 8, seen = new Set([from.x + ',' + from.y]), out = [from];
      for (let i = 0; i < out.length; i++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = out[i].x + dx, y = out[i].y + dy, k = x + ',' + y;
        if (x < 0 || y < 0 || x > max || y > max || seen.has(k)) continue;
        const cell = (detail[y] || [])[x];
        if (cell === 'door' || this.cellProps(cell).blocks) continue;
        seen.add(k); out.push({ x, y });
      }
      return out;
    },

    startRaidFight(pr, v) {
      const s = this.state.scholar, home = this.state.village || {};
      let muster = [], company = [];
      try { muster = this._musterAway(4, 'defense'); company = this.travelingWith().filter(id => !muster.includes(id)); } catch (e) { warn('muster', e); }
      const going = company.concat(muster);
      if (going.length >= 2) this.havenArmsUp(going);
      const ours = going.map(id => this.tbHumanFighter(id, 'villager', { mx: 4, my: 4 })).filter(Boolean);
      if (ours.length < 2) {
        this.say('Not enough fighters to drive them off — Haven needs at least two besides you. The treeline holds its breath. (Give, or hold.)');
        this.state.pendingRaidDefense = pr; // the beat stays open
        return 'no-fighters';
      }
      // Out of the hall, to the line.
      if (s.insideHaven && !this.exitBuilding(true)) { this.state.pendingRaidDefense = pr; return null; }
      const foes = this._raidFoes(pr, v);
      foes.forEach((x, i) => { if (!x.id) x.id = `raider_${pr.villageId}_${i}`; });
      let lead = null;
      try { const fc = v && this.ensureFaces(v); lead = fc && fc.leader ? foes.find(x => first(x.name) === first(fc.leader.name)) : null; } catch (e) { warn('leader', e); }
      // They come from the side their village lies on.
      const hx = home.px ?? 4, hy = home.py ?? 4;
      let dx = Math.sign(((v && v.x) ?? hx) - hx), dy = Math.sign(((v && v.y) ?? hy) - hy);
      if (!dx && !dy) dy = -1;
      const edge = { x: 4 + 4 * dx, y: 4 + 4 * dy };
      const ground = this._raidGround({ x: s.mx ?? 4, y: s.my ?? 4 });
      const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), near = to => (a, b) => far(a, to) - far(b, to) || a.y - b.y || a.x - b.x;
      const take = to => { ground.sort(near(to)); return ground.shift() || null; };
      const me = take({ x: 4, y: 4 });
      const player = {
        key: 'p', kind: 'player', name: 'You', emoji: '🧑',
        hp: s.health, maxHp: this.maxHealth ? this.maxHealth() : 100,
        speed: this.playerSpeed(), mx: me.x, my: me.y,
        alive: true, fled: false, moveLeft: 0, acted: false, aimed: false,
      };
      const fight = {
        fighters: [player], turnIdx: -1, round: 1, over: false, result: null, aggressor: 'npc',
        raid: Object.assign({}, pr, { band: foes.map(x => ({ id: x.id, name: x.name, temperament: x.temperament || null })) }),
        leader: (lead || foes[0]).id,
      };
      this.resetPerFightFlags();
      this._pendingPack = null;
      this.tbfight = fight; // before the band is named: who they are is read from it
      for (const x of foes) { const at = take(edge); if (at) fight.fighters.push(this.raiderFighter(x, at)); }
      for (const o of ours) { const at = take(me); if (at) { o.mx = at.x; o.my = at.y; o.raidHp = o.hp; fight.fighters.push(o); } }
      this.tbPlaceHumans(fight.fighters, 8);
      s.mx = me.x; s.my = me.y; s.facing = { x: dx, y: dy };
      const C = S.combat || {};
      fight.order = C.turnOrder ? C.turnOrder(fight.fighters) : fight.fighters.map(x => x.key);
      const champ = first(pr.champion), rest = fight.fighters.filter(x => x.raider).length - 1;
      this.say(`⚔️ You walk out to the treeline. ${this._raidCompany(ours)} with you. ${champ} steps out of the trees${rest > 0 ? `, and ${rest} more behind` : ''}.`);
      this.say('You can still run. They came for the stores, not for you. Whoever is left will finish it without you.');
      this.audioEvent('combatStart');
      this.tele('raid_fight', { village: pr.villageId, raiders: rest + 1, ours: ours.length });
      this.tbBeginTurn();
      if (!this.tbIsPlayerTurn()) this.tbGo();
      return 'board';
    },

    // Who walks out with you: those you know by name, and how many you do not.
    _raidCompany(ours) {
      const known = ours.filter(o => this.state.systemArrived || this.nameKnown(o.villagerId)).map(o => first(o.name)), n = ours.length - known.length;
      const count = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || String(n);
      const all = n ? known.concat(known.length ? `${count.toLowerCase()} more of Haven` : `${count} of Haven`) : known;
      return `${list(all)} ${ours.length > 1 ? 'come' : 'comes'}`;
    },

    // One of the band, with the health, the blow and the pace the line fight
    // gives them (villageAgency.js _raidLineFight).
    raiderFighter(x, at) {
      const RD = ((this.data.migration || {}).raids || {}).raider || {}, bold = /bold|hotheaded|reckless/.test(String(x.temperament || '')) ? 2 : 0;
      const hp = RD.hpMax || 90, gear = this.raiderGear(this._otherVillage(this.tbfight.raid.villageId), x);
      return { key: 'h_' + x.id, kind: 'hostile', raider: true, villagerId: x.id, villageId: this.tbfight.raid.villageId, name: this.displayName(x.id), emoji: '🔪',
        temper: bold ? 'bold' : x.temperament || 'steady', ai: bold ? 'brave' : 'cautious', dmg: [(RD.dmgMin || 6) + bold, (RD.dmgMax || 12) + bold], wbonus: gear.bonus, varmor: gear.armor,
        hp, maxHp: hp, speed: RD.speed || 3, mx: at.x, my: at.y, alive: true, fled: false, moveLeft: 0, acted: false, aimed: false };
    },

    // They came for the stores and mean to have them: not the words of a
    // neighbour who turned on you and hates it (party.js tbHostileTurn). One
    // draw for a line, as those take, so no fight comes out differently.
    raiderLine(h, kind, target) {
      const pool = h && h.raider && (((this.data.migration || {}).raids || {}).lines || {})[kind];
      if (!pool || !pool.length) return null;
      const line = pool.length > 1 ? this.pickFresh(pool, 'raider_' + kind) : pool[0];
      // "A man, maybe 40s" begins a sentence; inside one it is "a man".
      const inside = n => String(n || '').replace(/^A (?=\w)/, 'a ');
      return line.replace('{n}', (_, at) => (at ? inside(h.name) : h.name)).replace('{t}', () => inside(target));
    },

    // What the board did, in the line fight's own terms.
    _raidTally(f) {
      const ours = f.fighters.filter(x => x.kind === 'villager'), them = f.fighters.filter(x => x.raider), ids = a => a.map(x => x.villagerId);
      return {
        dead: ids(ours.filter(x => !x.alive)), fled: ids(ours.filter(x => x.alive && x.fled)), wounded: ids(ours.filter(x => x.alive && x.hp < x.raidHp)),
        theirDead: them.filter(x => !x.alive).length, theirFled: them.filter(x => x.alive && x.fled).length, theirKnelt: them.filter(x => x.alive && x.knelt).length,
        fallenFoes: ids(them.filter(x => !x.alive)), standing: 0, left: ours.filter(x => x.alive && !x.fled).length,
      };
    },
    // The fight deeds of those of theirs who lived, as after any raid (rivals.js).
    _raidDeeds(v, f, met) {
      if (!v) return;
      for (const x of f.fighters) {
        if (!x.raider || !x.alive || met.includes(x.villagerId)) continue;
        const killed = (this.state.corpses || []).some(c => c && c.killerId === x.villagerId);
        this.rivalCreditFight(v, x.villagerId, killed ? 'fight_won' : 'fight_survived');
      }
    },
    raidFightDone(f) {
      const v = this._otherVillage(f.raid.villageId), t = this._raidTally(f);
      this._raidDeeds(v, f, []);
      return this._raidSettle(f.raid, v, f.raid.band, t);
    },
    raidFightHandOver(f, result) {
      const v = this._otherVillage(f.raid.villageId), t = this._raidTally(f);
      const up = f.fighters.filter(x => x.raider && x.alive && !x.fled && !x.knelt), line = f.fighters.filter(x => x.kind === 'villager' && x.alive && !x.fled);
      if (result === 'fled') this.say('You run. Behind you it goes on, and you can hear it going on.');
      this._raidDeeds(v, f, line.length ? up.map(x => x.villagerId) : []);
      if (line.length && up.length) {
        const temper = id => (f.raid.band.find(b => b.id === id) || {}).temperament;
        const more = this._raidLineFight(v, up.map(x => ({ id: x.villagerId, name: x.name, temperament: temper(x.villagerId), hp: x.hp })), line.map(x => x.villagerId));
        for (const k of ['dead', 'fled', 'fallenFoes']) t[k] = t[k].concat(more[k]);
        t.wounded = [...new Set(t.wounded.concat(more.wounded))].filter(id => !t.dead.includes(id));
        t.theirDead += more.theirDead; t.theirFled += more.theirFled; t.standing = more.standing; t.left = more.left;
        // The board's bodies say what became of them.
        const hh = (this.state.village || {}).health || {};
        for (const x of line) { if (more.dead.includes(x.villagerId)) { x.alive = false; x.hp = 0; } else if (Number.isFinite(hh[x.villagerId])) x.hp = hh[x.villagerId]; }
      } else { t.standing = up.length; t.left = line.length; }
      return this._raidSettle(f.raid, v, f.raid.band, t);
    },
  });

  // While the fight is on, whoever asks about one of the band gets that person:
  // their face, their temper, how they look to somebody who does not know them.
  const wrap = (name, fn) => { const was = G[name]; if (typeof was !== 'function') { warn('no ' + name, ''); return; } G[name] = function (vid) { const p = this.tbfight && this.tbfight.raid ? this.raiderPerson(vid) : null; return p ? fn.call(this, p, vid) : was.apply(this, arguments); }; };
  wrap('vpOf', p => p);
  wrap('getPerson', p => p);
  wrap('nameKnown', function (p) { return first(p.name) === first(this.tbfight.raid.champion); });
  wrap('displayName', function (p, vid) { return this.state.systemArrived || this.nameKnown(vid) ? p.name : this.personDescriptor(vid); });
  wrap('npcTemper', p => p.temperament || 'steady');
  // Two of them never read as one person.
  const ids = G.villagePersonIds;
  G.villagePersonIds = function () {
    const r = this.tbfight && this.tbfight.raid;
    return r ? ids.call(this).concat(r.band.map(b => b.id)) : ids.call(this);
  };
})();
