'use strict';
// A single blow lands no farther than its written range (w8 2026-12-27, the
// lead's decision). combat.js patternCells gave a 'single' blow its aim square
// at any distance: the belltoad's Lunge (range 2) landed from 4, and every
// single blow with a range in the data ignored it.
//   1. the rule over the roster: from its range the aim square is in the blow,
//      one square farther it is not; a single blow with no range is unchanged;
//   2. encWantRange follows the real reach: the Lunge closes to 2;
//   3. a prepared fight: the toad's Lunge wound up on the bearer, who is 4
//      squares off when it lands: it misses; 2 off, it lands;
//   4. FAILING CONTROL: patternCells as it was (the aim square at any range):
//      the Lunge lands from 4.
const K = require('./lib'), FF = require('../lib/fight-fixture');
const T = K.reporter('single range');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const C = globalThis.Scattering.combat;
  const newCells = C.patternCells;
  const oldCells = function (pattern, ax, ay, tx, ty, gridMax) {
    if (pattern && pattern.type === 'single') return (tx >= 0 && ty >= 0 && tx <= (gridMax == null ? 8 : gridMax) && ty <= (gridMax == null ? 8 : gridMax)) ? [{ cx: tx, cy: ty }] : [];
    return newCells.apply(this, arguments);
  };

  T.section('the rule, over every single blow in the roster');
  const bad = [], seen = [];
  for (const d of G.data.monsters) for (const a of [d.attack, ...(d.attacks || [])].filter(Boolean)) {
    const pat = a.pattern;
    if (!pat || pat.type !== 'single') continue;
    const r = pat.range;
    if (r == null) { if (!C.patternCells(pat, 0, 0, 8, 8, 8).length) bad.push(`${d.id} ${a.name}: no range, yet not at 8`); continue; }
    seen.push(d.id + ':' + a.name);
    if (!C.patternCells(pat, 0, 4, Math.min(r, 8), 4, 8).length) bad.push(`${d.id} ${a.name}: not at its range ${r}`);
    if (r + 1 <= 8 && C.patternCells(pat, 0, 4, r + 1, 4, 8).length) bad.push(`${d.id} ${a.name}: lands at ${r + 1}, past its range ${r}`);
  }
  T.ok('every single blow with a range lands at it and not one square past; one without a range is unchanged', !bad.length && seen.length >= 10, JSON.stringify({ seen: seen.length, bad }));
  const lunge = (G.data.monsters.find(x => x.id === 'belltoad').attacks || []).find(a => a.name === 'Lunge');
  T.ok('the Lunge (range 2): the toad closes to 2, its real reach', G.encWantRange({ kind: 'monster', mdef: { id: 'belltoad' } }, lunge.pattern) === 2, String(G.encWantRange({ kind: 'monster', mdef: { id: 'belltoad' } }, lunge.pattern)));

  // The toad's Lunge wound up on the bearer's square; when it lands the bearer
  // stands `gap` squares off. Only the toad acts.
  const openGround = () => { const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y < det.length; y++) for (let x = 0; x < det[y].length; x++) det[y][x] = 'grass'; };
  const lands = (gap) => {
    Math.random = K.H.mulberry32(4602 + gap);
    const m = FF.meet(G, 'belltoad', { known: true, hp: 1e5 });
    const f = G.tbfight; if (!m || !f) return { err: 'no fight' };
    openGround(); f.terraform = {};
    for (const o of f.fighters) if (o.kind === 'villager' || o.kind === 'ally') o.fled = true;
    const p = G.tbFighter('p');
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5;
    Object.assign(m, { mx: 2, my: 4, stunned: 0, encCooldown: 0 }); Object.assign(p, { mx: 2 + gap, my: 4 });
    m.telegraph = { kind: 'squares', cells: [{ cx: p.mx, cy: p.my }], dmg: lunge.damage, attackName: lunge.name, pattern: lunge.pattern, turnsLeft: 1, aim: null, dir: null, aimKey: null, angle: null, firing: 0, cueText: null };
    const hp = p.hp;
    G.tbMonsterTurn(m);
    const r = { gap, hurt: p.hp < hp, at: G.tbBlowGap(m, p) };
    G.tbfight = null;
    return r;
  };
  T.section('a prepared Lunge');
  const far = lands(4), near = lands(2);
  T.ok('the bearer 4 off when the Lunge lands: it misses', !far.err && !far.hurt, JSON.stringify(far));
  T.ok('the bearer 2 off: it lands', !near.err && near.hurt, JSON.stringify(near));

  T.section('failing control: a single blow at any range');
  C.patternCells = oldCells;
  const was = lands(4);
  C.patternCells = newCells;
  T.ok('control: with the old cells the Lunge lands from 4', !was.err && was.hurt, JSON.stringify(was));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
