'use strict';
// The turn the player watches honours the dawn commitment (VILLAGER-BRAIN §5).
// npcTakeAction used to run a fixed needs ladder (fear → hunger → energy →
// social → a random step) and never read what the villager chose at dawn.
// It now acts the commitment out — walk to the work, do it — with the needs
// ladder kept as the interrupt for real emergencies only.
const K = require('./lib'), T = K.reporter('villager-grid-commitment');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  G.map.px = hx; G.map.py = hy;
  try { G.ensureVillagerPositions(); } catch (e) { console.warn('positions', e); }
  const detail = G.genDetail(hx, hy);
  const cells = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) cells.push({ x, y, c: detail[y][x] });
  const fire = cells.find(k => k.c === 'fire');
  const vid = (v.roster || []).find(id => id !== G.villagerId && (v.positions || {})[id] && G.npcAge(id) >= 15 && !(v.sick || {})[id]);
  T.ok('fixture: a camp fire on the Haven grid and an adult villager standing on it', !!fire && !!vid, JSON.stringify({ fire: !!fire, vid }));
  if (!fire || !vid) return T.done();
  const other = (v.roster || []).find(id => id !== G.villagerId && id !== vid && (v.positions || {})[id]);
  const cheb = (p, x, y) => Math.max(Math.abs(p.mx - x), Math.abs(p.my - y));
  const open = (x, y) => { const c = detail[y] && detail[y][x]; return !!c && !G.cellProps(c).blocks; };
  // the open square farthest from the fire
  const start = cells.filter(k => open(k.x, k.y)).sort((p, q) => Math.max(Math.abs(q.x - fire.x), Math.abs(q.y - fire.y)) - Math.max(Math.abs(p.x - fire.x), Math.abs(p.y - fire.y)))[0];
  const day = G.state.scholar.day;
  const calm = () => { const n = G.npcNeeds(vid); n.fear = 0; n.hunger = 10; n.energy = 80; n.social = 10; };
  const place = (x, y) => { v.positions[vid].mx = x; v.positions[vid].my = y; };
  const commit = (rec) => {
    v.vbrain = v.vbrain || {}; v.vbrain.commit = v.vbrain.commit || {};
    v.vbrain.commit[vid] = Object.assign({ day, part: 0 }, rec);
  };
  const turns = (n, night) => { for (let i = 0; i < n; i++) G.npcTakeAction(vid, detail, { night: !!night, announced: 1 }); };
  const obj = G.objOf(vid);

  T.section('the intent is the commitment');
  calm(); obj.kind = 'HAVEN_CHORE'; obj.state = 'indoor'; obj.chore = 'fire'; obj.targetVid = null;
  commit({ kind: 'HAVEN_CHORE', chore: 'fire' });
  T.ok('a fire-tending commitment reads as tending the fire', (G.vbrainGridIntent(vid) || {}).verb === 'tend' && G.vbrainGridIntent(vid).cell === 'fire', JSON.stringify(G.vbrainGridIntent(vid)));
  commit({ kind: 'REST' });
  T.ok('a rest gate reads as rest', (G.vbrainGridIntent(vid) || {}).verb === 'rest');
  commit({ kind: 'DUTY', dutyTask: 'patrol' }); obj.kind = 'EXPLORE'; obj.state = 'ready'; obj.tx = hx + 1; obj.ty = hy;
  T.ok('a patrol duty reads as keeping watch', (G.vbrainGridIntent(vid) || {}).verb === 'watch');
  commit({ kind: 'FORAGE' }); obj.kind = 'FORAGE'; obj.state = 'ready'; obj.tx = hx + 1; obj.ty = hy;
  T.ok('an outdoor errand reads as heading out, facing the work', (() => { const i = G.vbrainGridIntent(vid) || {}; return i.verb === 'depart' && i.facing && i.facing[0] === 1 && i.facing[1] === 0; })(), JSON.stringify(G.vbrainGridIntent(vid)));
  v.vbrain.commit[vid].day = day - 1;
  T.ok('yesterday\'s commitment is not today\'s intent', G.vbrainGridIntent(vid) === null);

  T.section('they walk to the work and do it');
  calm(); place(start.x, start.y);
  obj.kind = 'HAVEN_CHORE'; obj.state = 'indoor'; obj.chore = 'fire';
  commit({ kind: 'HAVEN_CHORE', chore: 'fire' });
  const d0 = cheb(v.positions[vid], fire.x, fire.y);
  T.ok('fixture: they start away from the fire', d0 >= 2, 'd0=' + d0);
  let prev = d0, monotone = true;
  for (let i = 0; i < d0 + 1; i++) {
    turns(1);
    const d = cheb(v.positions[vid], fire.x, fire.y);
    if (d > prev) monotone = false;
    prev = d;
  }
  T.ok('each turn closes on the fire and they arrive beside it', monotone && prev <= 1, JSON.stringify({ d0, end: prev, monotone }));
  const at = Object.assign({}, v.positions[vid]);
  const eBefore = G.npcNeeds(vid).energy;
  const ctx = { night: false, announced: 1 };
  G.npcTakeAction(vid, detail, ctx);
  T.ok('at the fire they stay at it — and the turn pays nothing twice (no energy, no work credit: the objective system settles the work)', v.positions[vid].mx === at.mx && v.positions[vid].my === at.my && G.npcNeeds(vid).energy === eBefore && !(ctx.worked && ctx.worked[vid]), JSON.stringify({ e: [eBefore, G.npcNeeds(vid).energy], worked: ctx.worked }));

  T.section('failing control: without the intent hook the same villager does not make for the fire');
  calm(); place(start.x, start.y);
  G.vbrainDisableGridIntent = true;
  let closer = 0;
  try {
    prev = d0;
    for (let i = 0; i < d0 + 1; i++) { turns(1); const d = cheb(v.positions[vid], fire.x, fire.y); if (d < prev) closer++; prev = d; }
  } finally { G.vbrainDisableGridIntent = false; }
  T.ok('control: the old drift does not reach the fire in the same number of turns', prev > 1, JSON.stringify({ d0, end: prev, closer }));

  T.section('visits and watches');
  if (other) {
    calm(); place(start.x, start.y);
    obj.kind = 'VISIT'; obj.state = 'indoor'; obj.targetVid = other;
    commit({ kind: 'VISIT', targetVid: other });
    const o0 = cheb(v.positions[vid], v.positions[other].mx, v.positions[other].my);
    turns(o0 + 1);
    T.ok('a visit commitment walks them to that person', cheb(v.positions[vid], v.positions[other].mx, v.positions[other].my) <= 1, 'from ' + o0);
  }
  calm(); place(start.x, start.y);
  const px = G.state.scholar.mx ?? 4, py = G.state.scholar.my ?? 4;
  commit({ kind: 'DUTY', dutyTask: 'patrol' }); obj.kind = 'EXPLORE'; obj.state = 'ready';
  const w0 = cheb(v.positions[vid], px, py);
  turns(Math.max(1, w0));
  T.ok('a villager on watch closes to within two squares of the bearer', cheb(v.positions[vid], px, py) <= 2, JSON.stringify({ w0, end: cheb(v.positions[vid], px, py) }));

  T.section('emergencies still interrupt');
  calm(); place(start.x, start.y);
  obj.kind = 'HAVEN_CHORE'; obj.state = 'indoor'; obj.chore = 'fire';
  commit({ kind: 'HAVEN_CHORE', chore: 'fire' });
  G.npcNeeds(vid).energy = 10; // exhausted: the body comes first
  const eLow = G.npcNeeds(vid).energy;
  const before = Object.assign({}, v.positions[vid]);
  const ctx2 = { night: false, announced: 1 };
  G.npcTakeAction(vid, detail, ctx2);
  const moved = v.positions[vid].mx !== before.mx || v.positions[vid].my !== before.my;
  T.ok('an exhausted villager rests or makes for a bed instead of working the commitment', !(ctx2.worked && ctx2.worked[vid]) && (G.npcNeeds(vid).energy > eLow || moved), JSON.stringify({ eLow, eNow: G.npcNeeds(vid).energy, moved }));
  // At night the commitment sleeps: a villager "on watch" by day does not
  // walk to the bearer in the dark (the old night drift to the fire applies).
  calm(); place(start.x, start.y);
  commit({ kind: 'DUTY', dutyTask: 'patrol' }); obj.kind = 'EXPLORE'; obj.state = 'ready';
  const nFire0 = cheb(v.positions[vid], fire.x, fire.y);
  turns(1, true);
  const nFire1 = cheb(v.positions[vid], fire.x, fire.y);
  T.ok('at night the watch commitment is not acted on: they drift toward the fire', nFire1 <= nFire0 && (nFire0 <= 2 || nFire1 < nFire0), JSON.stringify({ nFire0, nFire1 }));

  T.section('wired');
  T.ok('npcTakeAction reads vbrainGridIntent', /vbrainGridIntent\(rid\)/.test(K.readSrc('src/js/game.js')));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
