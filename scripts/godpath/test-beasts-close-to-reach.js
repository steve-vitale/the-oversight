'use strict';
// Every beast closes to what its own blow reaches (w8 2026-12-27, from w14's
// find; the lead: the rule for all). encWantRange stopped any beast whose blow
// is a line or a burst 4 squares off, whatever the blow reached: the Herald's
// First Omen reaches 3 and its bursts 1, so a bow 4 off was never touched.
//   1. the rule over the whole roster's data: no blow's stop is past its reach;
//   2. prepared bow stand-offs on open ground: a bearer with a bow holds 4
//      squares off and does nothing but stand; each beast must land a blow on
//      them within 12 of its turns (no free shots);
//   3. FAILING CONTROL: the old stop (4, and the toad's radius + 1) put back:
//      the same stand-offs are free.
const K = require('./lib'), FF = require('../lib/fight-fixture');
const T = K.reporter('beasts close to their reach');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const newWant = G.encWantRange;
  const oldWant = function (m, pat) {
    const r = newWant.call(this, m, pat);
    if (pat.type === 'burst' && this.toadIs(m)) return (pat.radius || 2) + 1;
    if (['burst', 'line', 'beam', 'charge', 'ambush'].includes(pat.type) && !this.focusGroupIs(m) && !this.humiceIs(m)) return 4;
    return r;
  };

  T.section('the rule, over every blow in the roster');
  const bad = [], checked = new Set();
  for (const d of G.data.monsters) {
    const m = { kind: 'monster', mdef: d, key: 'm_x' };
    let kit = [];
    try { kit = G.tbMoveKit(m) || []; } catch (e) { kit = [d.attack].filter(Boolean); }
    for (const a of kit) {
      const pat = a && a.pattern;
      if (!pat || !a.damage || a.tactic || pat.sweep || !['burst', 'line', 'beam', 'charge', 'ambush'].includes(pat.type)) continue;
      checked.add(d.id);
      const want = G.encWantRange(m, pat), reach = G.tbBlowReach(pat);
      if (want > reach) bad.push(`${d.id} ${a.name}: stops ${want}, reaches ${reach}`);
    }
  }
  T.ok('no beast stops farther off than its blow reaches', bad.length === 0 && checked.size > 20, { checked: checked.size, bad });
  T.ok('a beast never stops farther off than the old 4', G.data.monsters.every(d => { const m = { kind: 'monster', mdef: d }; return [d.attack].filter(a => a && a.pattern).every(a => G.encWantRange(m, a.pattern) <= Math.max(4, (a.pattern.range || a.pattern.reach || 0))); }));
  T.ok('the Herald\'s First Omen reaches 3, so it closes to 3', (() => { const d = G.data.monsters.find(x => x.id === 'herald'); const a = (G.tbMoveKit({ kind: 'monster', mdef: d }) || []).find(x => x.name === 'First Omen'); return a && G.encWantRange({ kind: 'monster', mdef: d }, a.pattern) === 3; })());

  // A stand-off: the bearer (a bow, arrows and the late kit) 4 squares off on
  // open ground, the beast unkillable, the bearer too; only the beast acts.
  const openGround = () => { const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y < det.length; y++) for (let x = 0; x < det[y].length; x++) det[y][x] = 'grass'; };
  // wet: the bearer stands in water (the eel's discharge runs through water and
  // the wet edge, never dry ground: tbShockCells, w15). It is set after the beast
  // is placed, so only the bearer's square and the ones beside it are wet.
  const standOff = (id, wet) => {
    const titan = !!(G.titanDef && G.titanDef(id)) || id === 'herald';
    let m = null;
    try { m = titan ? FF.meetTitan(G, id, { alone: true }) : FF.meet(G, id, { late: true }); }
    catch (e) { return { id, err: e.message }; }
    const f = G.tbfight; if (!m || !f) return { id, err: 'no fight' };
    openGround(); f.terraform = {};
    for (const o of f.fighters) if (o.kind === 'villager' || o.kind === 'ally') o.fled = true;
    const p = G.tbFighter('p');
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5;
    m.mx = p.mx + 4; m.my = p.my; m.telegraph = null;
    if (wet) { const det = G.genDetail(G.map.px, G.map.py); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (det[p.my + dy] && det[p.my + dy][p.mx + dx] !== undefined) det[p.my + dy][p.mx + dx] = 'water'; }
    const bow = (G.state.scholar.inventory || []).some(i => /bow/.test(String(i.itemId || i.id || i.name))) || Object.values(G.state.scholar.equipped || {}).some(w => /bow/.test(JSON.stringify(w)));
    const start = G.tbBlowGap(m, p);
    let hurt = -1;
    for (let i = 0; i < 12 && hurt < 0 && G.tbfight && !G.tbfight.over && m.alive && !m.fled; i++) {
      const hp = p.hp;
      G.tbMonsterTurn(m);
      if (p.hp < hp) hurt = i + 1;
    }
    return { id, wet: !!wet, start, bow, hurt, fled: !!m.fled };
  };
  const KINDS = ['herald', 'living_wire', 'drumbelly_tanuki', 'belltoad', 'timeslot', 'algorithm'];
  const WET = { living_wire: true };

  T.section('bow stand-offs: no free shots');
  const now = KINDS.map(id => standOff(id, WET[id]));
  for (const r of now) T.ok(`${r.id}: a bearer with a bow holding 4 off${r.wet ? ', in water,' : ''} is hit within 12 of its turns`, !r.err && r.start === 4 && r.bow && r.hurt > 0, r);
  // The eel stays honest (w15's claim, kept): on dry ground its discharge never reaches you.
  const dry = standOff('living_wire', false);
  T.ok('the living wire: a bearer on dry ground 4 off is never hit (its discharge keeps to water)', !dry.err && dry.start === 4 && dry.hurt < 0, dry);

  T.section('failing control: the old stop');
  G.encWantRange = oldWant;
  const was = KINDS.map(id => standOff(id, WET[id]));
  G.encWantRange = newWant;
  const free = was.filter(r => !r.err && r.hurt < 0).map(r => r.id);
  // The Herald left this list on purpose (C41, Steve 2026-12-28: "Yes, two patches, so a party splits."):
  // its Second Omen now lands two patches where people stand, from any range, so even the old stop
  // does not keep it off a bearer 4 away. The other three still show the old stop's gap.
  T.ok('control: with the old stop, the living wire, the tanuki and the toad never touch a bearer 4 off', ['living_wire', 'drumbelly_tanuki', 'belltoad'].every(id => free.includes(id)), was);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
