#!/usr/bin/env node
// THE HERALD, MET BY A FEW (the lead's order, w14 2026-12-27). The road bot
// brings a muster and is done with it in a few rounds, so the 16-seed read
// could not say whether its warnings are any use. Here the bearer and one or
// two others go up to it with a spear. Prepared fights, not a panel: what the
// warnings are for, not how often anybody gets there.
//   1 each blow is on the board, in its own words, on the turn before it lands
//   2 a bearer who steps out when told loses less than one who does not
//   3 you can turn and go, and it does not come after you
// Each is asked again with that one thing taken away, and must then fail.
'use strict';
const K = require('./lib.js');
const F = require('../lib/fight-fixture');
const SEED = Number(process.argv[2]) || 9201, TURNS = 10;
(async () => {
  const G = await K.load({ seed: SEED });
  const { ok: _ok, done } = K.reporter('herald-small-party');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  const H = G.data.monsters.find(m => m.id === 'herald');
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const pick = re => { const c = G.fightChoices().choices.find(q => re.test(q.id)); return c ? (G.fightChoose(c.id), c) : null; };

  // One fight. heed: when the card says you stand in it, step out before
  // anything else. blind: the card never says so to this bearer.
  function fight(party, i, o) {
    Math.random = K.H.mulberry32(SEED * 31 + i * 104729 + party);
    const m = F.meetTitan(G, 'herald', { i, party, known: true, alone: true, late: false, kit: { weapon: 'spear' } });
    const f = G.tbfight, r = { party, i, blows: [], lost: 0, turns: 0, down: false };
    if (!m || !f) return Object.assign(r, { none: true });
    const p = f.fighters.find(x => x.kind === 'player'), us = f.fighters.filter(x => x.kind === 'player' || x.kind === 'villager');
    r.us = us.length;
    const settle = () => { for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 60; h++) G.tbAdvance(); };
    settle();
    while (G.tbfight === f && !f.over && r.turns < (o.turns || TURNS)) {
      r.turns++;
      const card = () => ((G.fightScene() || {}).foes || []).find(x => x.key === m.key) || {};
      const said = card().tell;
      if (o.heed && said && said.warning && said.here) pick(/^move:clear$/);
      else if (!pick(/^act:strike/)) pick(/^move:close/);
      pick(/^act:strike/);
      if (G.tbfight !== f || f.over) break;
      // What is on the board as the turn is given up, and who stands where.
      const tell = card().tell, tg = m.telegraph, cells = tg ? (tg.cells || []).map(c => c.cx + ',' + c.cy) : [];
      const before = us.map(x => ({ x, hp: x.hp, at: x.mx + ',' + x.my }));
      if (!pick(/^end:/)) break;
      settle();
      const hit = before.filter(b => b.x.hp < b.hp);
      if (tg && m.telegraph !== tg) r.blows.push({ hit: hit.length, warned: !!(tell && tell.warning && tell.landsNext), marked: hit.every(b => cells.includes(b.at)) });
      else if (hit.length) r.blows.push({ hit: hit.length, warned: false, marked: false });
      r.lost += sum(before, b => Math.max(0, b.hp - b.x.hp));
    }
    r.down = !(p.hp > 0) || !p.alive;
    if (!o.keep && G.tbfight) G.tbfight = null;
    return Object.assign(r, { m, p, f });
  }
  const each = o => [1, 2].flatMap(n => [0, 1, 2, 3].map(i => fight(n, i, o)));
  const short = rs => rs.map(r => [r.party, r.i, Math.round(r.lost), r.down ? 'down' : 'up']);

  const blind = each({}), heed = each({ heed: true });
  ok([...blind, ...heed].every(r => !r.none && r.us === r.party + 1), 'the bearer and one or two others, and nobody else', blind.map(r => r.us));

  // 1. On the board before it lands.
  const blows = rs => rs.flatMap(r => r.blows), landed = blows(blind).filter(b => b.hit);
  const told = rs => { const b = blows(rs); return b.length > 0 && b.every(x => x.warned); };
  ok(landed.length >= 12, 'enough of its blows land on somebody to ask', landed.length);
  ok(told(blind) && told(heed), 'every blow was in its own words on the turn before it landed', blows(blind).filter(b => !b.warned).length);
  ok(landed.every(b => b.marked), 'and everybody it hit stood on a square it had marked', landed.filter(b => !b.marked).length);
  H.encounter.announces = false;
  const mute = each({ heed: true });
  H.encounter.announces = true;
  ok(!told(mute), 'control: a Herald that does not announce fails that');

  // 2. Reading them is worth it.
  const lost = rs => Math.round(sum(rs, r => r.lost)), down = rs => rs.filter(r => r.down).length;
  ok(lost(heed) * 3 < lost(blind) && heed.every((r, k) => r.lost <= blind[k].lost), 'who steps out when told loses less in every fight, and under a third in all', { heed: short(heed), blind: short(blind) });
  ok(down(heed) === 0 && down(blind) >= 4, 'none of them goes down; most who ignore it do', [down(heed), down(blind)]);
  ok(!(lost(mute) * 3 < lost(blind)), 'control: with the words taken off the card the same bearer does no better', [lost(mute), lost(blind)]);

  // 3. Turn and go. It is no faster than you, so whether it follows only shows
  // when a load slows you, and when you step over the edge of the fight.
  const isH = x => (x.mdef || {}).id === 'herald' && x.alive;
  function leave(how) {
    return [1, 2].flatMap(n => [0, 1, 2, 3].map(i => {
      const r = fight(n, i, { heed: true, turns: 4, keep: true }), row = { n, i };
      if (G.tbfight !== r.f || r.f.over) return Object.assign(row, { none: true });
      if (how === 'laden') {
        G.state.scholar.inventory.push({ itemId: 'stone', name: 'Stone', units: 1, kg: 45 });
        row.slow = G.playerSpeed();
        row.seen = !!G.canSee(r.m.mx, r.m.my, r.p.mx, r.p.my);
        const c = pick(/^escape:haul$/);
        row.said = c && c.promise;
      } else {
        const g = G.tbGridMax(), way = [[-1, 0, 0, r.p.my], [0, -1, r.p.mx, 0], [0, 1, r.p.mx, g], [1, 0, g, r.p.my]].find(([dx, dy]) => G.tileAt(G.map.px + dx, G.map.py + dy) && !G.travelBlockage(G.map.px + dx, G.map.py + dy) && !G.isSafeTile(G.map.px + dx, G.map.py + dy));
        if (!way) return Object.assign(row, { none: true });
        r.p.mx = way[2]; r.p.my = way[3];
        row.ends = G.tbExitEnds(way[0], way[1]);
        G.tbBarrierExit(way[0], way[1]);
      }
      row.away = !(G.tbfight && !G.tbfight.over && G.tbfight.fighters.some(isH));
      row.alive = r.p.hp > 0;
      G.tbfight = null;
      return row;
    }));
  }
  const all = (rs, f) => rs.length === 8 && rs.every(r => !r.none && r.away && r.alive && f(r));
  const laden = r => r.slow < H.speed && /You get clear/.test(r.said || ''), edge = r => r.ends;
  const heavy = leave('laden'), over = leave('edge');
  ok(all(heavy, laden), 'slowed by a load, after four turns beside it: you get clear, and it does not come', heavy);
  ok(all(over, edge), 'over the edge of the fight: that ends it, and it stays behind', over);
  H.follows = true;
  const heavy2 = leave('laden'), over2 = leave('edge');
  H.follows = false;
  // (It hunts by sight: behind a tree you get away from one that follows, too.)
  const seen = heavy2.filter(r => r.seen);
  ok(seen.length >= 3 && seen.every(r => /It catches you/.test(r.said || '')) && over2.every(r => !r.none && !r.ends && !r.away), 'control: one that follows catches the laden it can see, and comes over the edge', [heavy2.map(r => [r.seen, r.said]), over2]);
  done();
})().catch(e => { console.error(e); process.exit(1); });
