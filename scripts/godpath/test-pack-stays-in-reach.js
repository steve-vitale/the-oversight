'use strict';
// A pack step never takes a beast out of what its own blow reaches (w8
// 2026-12-27). After declaring, a pack beast regrouped on its packmates'
// centre: in dps-race-r1's seed 46 a Choir Toad that had closed to its croak
// was pulled back four squares toward the laggards and croaked at nothing,
// round after round. Prepared: a toad two squares from the bearer (its Resonant
// Croak reaches 2), two packmates far off on the other side; only it acts.
// It must stay within its croak. FAILING CONTROL: run on the game before the
// fix, the toad is pulled out to 3 (recorded in evidence/2026-12-27/toad-four).
const K = require('./lib'), FF = require('../lib/fight-fixture');
const T = K.reporter('pack stays in reach');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const openGround = () => { const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y < det.length; y++) for (let x = 0; x < det[y].length; x++) det[y][x] = 'grass'; };
  const rows = [];
  for (let i = 0; i < 12; i++) {
    Math.random = K.H.mulberry32(4601 + i * 7919);
    const m = FF.meet(G, 'belltoad', { known: true, hp: 1e5 });
    const f = G.tbfight;
    if (!m || !f) { rows.push({ i, err: 'no fight' }); continue; }
    openGround(); f.terraform = {};
    const p = G.tbFighter('p');
    for (const o of f.fighters) if (o.kind === 'villager' || o.kind === 'ally') o.fled = true;
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5;
    Object.assign(p, { mx: 6, my: 4 });
    Object.assign(m, { mx: 4, my: 4, telegraph: null, encCooldown: 0, stunned: 0, hp: 1e5, maxHp: 1e5 });
    // Two packmates far off: their centre is more than 2 from it.
    for (const [k, x, y] of [['m_pack_a', 0, 0], ['m_pack_b', 0, 8]]) {
      const o = Object.assign({}, m, { key: k, mx: x, my: y, telegraph: null, threatQueue: [] });
      f.fighters.push(o); f.order.push(k);
    }
    const before = G.tbBlowGap(m, p);
    G.tbMonsterTurn(m);
    const tg = m.telegraph, type = tg && (tg.pattern || {}).type;
    rows.push({ i, before, after: G.tbBlowGap(m, p), type, want: tg ? G.encWantRange(m, tg.pattern) : null });
    G.tbfight = null;
  }
  const croaks = rows.filter(r => r.type === 'burst');
  T.ok('prepared: the toad starts within its croak (2) and declares its croak on several turns', rows.every(r => r.err || r.before === 2) && croaks.length >= 3, JSON.stringify(rows));
  T.ok('every croak is declared from within its reach (2 squares)', croaks.every(r => r.after <= 2), JSON.stringify(croaks));
  T.ok('no turn ends farther off than its own blow reaches or than it began', rows.every(r => r.err || r.after <= Math.max(r.want == null ? 2 : r.want, r.before)), JSON.stringify(rows));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
