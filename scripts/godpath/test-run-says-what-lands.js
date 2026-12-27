// test-run-says-what-lands: the run never calls you safe from an animal that can
// still hurt you. Every animal in the data, titans and their pieces too, at every
// place around the bearer with trees everywhere else: where the button says "no
// way through to you", it is let act for 60 turns and must not touch them. 16 of
// 64 did when the run knew only one kind of reach (w14 2026-12-26). A new animal is read
// from the data; one with a blow of its own turn needs ownReach in
// monsterBehaviors.json, and this says so.
//   --control   the run forgets what a turn of its own can do: must fail
'use strict';
const K = require('./lib'), CONTROL = process.argv.includes('--control');
const T = K.reporter('run-says-what-lands' + (CONTROL ? ' (control)' : ''));
const TURNS = 60; // the slowest first blow seen was the Redactor's, on its 36th turn

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  if (CONTROL) for (const b of Object.values(G.data.monsterBehaviors.behaviors)) delete b.ownReach;
  const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  Object.assign(G.state, { systemArrived: true, worldMonsters: [] });
  const clean = JSON.stringify(G.state);
  const lay = (id, you, b, size) => {
    for (const k of Object.keys(G.state)) delete G.state[k];
    Object.assign(G.state, JSON.parse(clean)); G.tbfight = null; G.pendingEncounter = null; G.over = false; G.map.px = at.x; G.map.py = at.y;
    const d = G.genDetail(at.x, at.y), sc = G.state.scholar, own = (x, y) => (x === you[0] && y === you[1]) || (x >= b[0] && x < b[0] + size && y >= b[1] && y < b[1] + size);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = own(x, y) ? null : 'tree';
    Object.assign(sc, { day: 20, health: 100, insideHaven: false, inventory: [], mx: you[0], my: you[1], monster: { id, mx: b[0], my: b[1] } });
    G.startCombat(id);
    let f = G.tbfight; const kind = G.data.monsters.find(q => q.id === id), big = G.isTitan(id) || kind.campaignNode;
    if (!f && !big) return null;
    // A titan met only on its campaign opens no fight here: stand it in another's.
    if (!f) { G.state.scholar.monster.id = 'hushwolf'; G.startCombat('hushwolf'); f = G.tbfight; Object.assign(f.fighters.find(q => q.kind === 'monster'), { mdef: kind }); }
    const m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
    f.fighters = f.fighters.filter(q => q === m || q === p); f.order = ['p', m.key]; f.turnIdx = 0;
    f.sigW4verbs = { strike: 9 }; // what some of them answer
    // Quicker than any runner, and it follows: only the ground is in question.
    Object.assign(m, { mx: b[0], my: b[1], telegraph: null, stunned: 0, speed: 6, mdef: Object.assign({}, m.mdef, { follows: true, relentless: true, waterAffinity: null }) });
    Object.assign(p, { mx: you[0], my: you[1], hp: 100, acted: false });
    return { f, m, p };
  };
  const button = () => ((G.fightChoices().choices || []).find(c => c.id === 'escape:haul') || {}).promise || '';
  const act = ({ f, m, p }, you) => { // the turn of the blow, or 0
    for (let i = 1; i <= TURNS && !f.over; i++) {
      p.hp = 100; G.state.scholar.health = 100; p.acted = true; p.moveLeft = 0; [p.mx, p.my] = you; f.turnIdx = 1; f.round++;
      G.tbMonsterTurn(m);
      if (p.hp < 100 || (f.over && f.result === 'lost')) return i;
    }
    return 0;
  };
  // Every place it fits: the bearer in the middle, and in a corner for the far ones.
  const places = function* (size) {
    for (const you of [[4, 4], [0, 0]]) for (let y = 0; y + size <= 9; y++) for (let x = 0; x + size <= 9; x++) {
      if ((x <= you[0] && x + size > you[0] && y <= you[1] && y + size > you[1]) || (you[0] === 0 && Math.max(x, y) < 5)) continue;
      yield { you, b: [x, y] };
    }
  };

  T.section('every animal, at every place around you');
  let boards = 0, safe = 0, kinds = 0, never = []; const wrong = {}, titans = [];
  for (const kind of G.data.monsters) {
    const size = kind.size || 1, big = !!(G.isTitan(kind.id) || kind.campaignNode); let any = 0;
    for (const { you, b } of places(size)) {
      const S = lay(kind.id, you, b, size); if (!S) continue;
      any++; boards++;
      const e = G.fightEscapePlan('haul'); if (!e.ok) continue;
      const out = e.lost.some(x => x.noWay);
      if (out) safe++;
      if (big && out) titans.push(kind.id + ' ' + b);
      const hit = out ? act(S, you) : 0;
      if (hit) (wrong[kind.id] = wrong[kind.id] || []).push(`${b[0] - you[0]},${b[1] - you[1]} on turn ${hit}`);
    }
    if (any) kinds++; else never.push(kind.id);
  }
  console.log(`  ${kinds} of ${G.data.monsters.length} animals, ${boards} boards, ${safe} called safe${never.length ? '; no fight opens with ' + never.join(', ') : ''}`);
  T.ok('enough boards, and enough of them called safe to mean something', kinds >= 70 && boards > 4000 && safe > 1000);
  T.ok('none called safe is touched', !Object.keys(wrong).length, JSON.stringify(Object.entries(wrong).slice(0, 6).map(([k, v]) => [k, v.length, v[0]])));
  T.ok('never safe from a titan or a piece of one', !titans.length, titans.slice(0, 4).join(' | '));

  T.section('shut off, but not done with you');
  {
    // The Gavel's verdict falls wherever you are. Until you know it, only what you can see.
    const knows = G.encTelegraphKnown, you = [4, 4]; let S = lay('gavel', you, [4, 0], 2);
    G.encTelegraphKnown = () => false; const blind = button(); G.encTelegraphKnown = () => true; const seen = button(); G.encTelegraphKnown = knows;
    T.ok('it says it cannot walk to you, and that you do not get clear', /^It can't walk to you\. You don't get clear: /.test(blind) && !/no way through|You get clear/.test(blind), blind);
    T.ok('and what it can do from there, once you know it', /^It can't walk to you, but can still hurt you\. You don't get clear: /.test(seen), seen);
    G.log = []; const o = G.fightEscape('haul');
    T.ok('the run says the same', !o.clear && !S.f.over && !/runs you down|loses you/.test(G.log.join('\n')), G.log.slice(-3).join(' | '));
  }
  T.section('Spool plays back what you fed it');
  {
    const you = [4, 4]; let bad = [];
    for (const { b } of [...places(2)].filter(q => q.you[0] === 4)) for (const tape of [['wait', 'move', 'heal'], ['wait', 'strike', 'wait']]) {
      const S = lay('spool', you, b, 2); S.m.spPhase = 'replay'; S.m.spRec = tape.map(kind => ({ kind, dmg: 12, amt: 3, dx: 0, dy: 0 }));
      const says = button(), clear = G.fightEscapePlan('haul').clear, hit = act(S, you), swing = tape.includes('strike');
      if (!!hit !== swing || clear !== !swing || (!swing && /catches|hurt you|walk to you|way through/.test(says)) || (swing && (!/It can hurt you from where it stands\. You don't get clear/.test(says) || /catches you/.test(says)))) bad.push([b, swing, says, hit]);
    }
    T.ok('with no swing of yours on it, you get clear and nothing is said of catching you; with one, it reaches you from anywhere', !bad.length, JSON.stringify(bad.slice(0, 3)));
    const S = lay('spool', you, [0, 0], 2); S.m.spRec = [{ kind: 'strike', dmg: 5 }]; const adv = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {}; G.fightEscape('haul'); G.tbAfterPlayerAction = adv;
    T.ok('and it never leaves its place', S.m.mx === 0 && S.m.my === 0, S.m.mx + ',' + S.m.my);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
