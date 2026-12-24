// test-meat-scent: raw meat is smelled (blind study 1 item N, 2026-12-23: the
// game said you smell of meat at night and nothing read what you carry). By
// day it is one more way a hunter on the next ground finds you; asleep in the
// open it brings what is near and hunts it. Smoked meat does not smell, a fire
// fed to last holds it off, nothing near means nothing comes, and no random
// number is drawn.
//
// Run: node scripts/godpath/test-meat-scent.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-meat-scent');

(async () => {
  const G = await K.load({ seed: 84103, narration: true });
  K.newRun(G);
  const s = G.state.scholar;
  const def = id => G.data.monsters.find(m => m.id === id);
  let at = null;
  for (let y = 2; y < 7; y++) for (let x = 2; x < 7; x++) if (!at && G.isWildTile(x, y) && !G.isSafeTile(x, y) && Math.max(Math.abs(x - 4), Math.abs(y - 4)) >= 2) at = { x, y };
  const deer = G.data.animals.find(a => a.id === 'white_tailed_deer') || G.data.animals.find(a => a.calories > 9000);
  const raw = () => G.foodCarcass(deer, deer.calories, s.day, 'hunted');
  const bit = () => ({ name: 'Rabbit, cleaned', foodKind: 'meat', foodState: 'cleaned', units: 1, kg: 1, kcalEach: 900, spoilDay: s.day + 3 });
  const set = (inv, monsters) => {
    G.map.px = at.x; G.map.py = at.y; s.insideTent = false; s.insideHaven = false;
    s.inventory = inv; G.state.corpses = []; G.state.worldMonsters = [];
    s.scentNight = null; s.scentTook = null; G.dayPart = 3; s.dayTicks = 400; G.pendingEncounter = null;
    for (const [id, dx, dy] of monsters || []) G.spawnWorldMonster({ id }, at.x + dx, at.y + dy);
  };

  T.section('how strongly you smell');
  set([]); T.ok('nothing on you: nothing', G.meatScent() === 0);
  set([bit()]); T.ok('a cleaned rabbit: some', G.meatScent() === 1, G.meatScent());
  set([raw()]); T.ok('a deer: strongly', G.meatScent() === 2, JSON.stringify(s.inventory[0]));
  set([Object.assign(bit(), { foodState: 'preserved', name: 'Smoked rabbit', units: 9 })]); T.ok('smoked meat: nothing', G.meatScent() === 0);
  set([]); G.state.corpses = [{ id: 'c', node: { x: at.x, y: at.y }, items: [raw()] }]; T.ok('a carcass lying on this ground counts', G.meatScent() === 2);
  G.state.corpses[0].node.x += 1; T.ok('one lying elsewhere does not', G.meatScent() === 0);

  T.section('who cares');
  set([raw()]);
  T.ok('a true nose takes all of it, a hungry hunter a little, a grazer none', G.meatDraw(def('hushwolf')) === 2 && G.meatDraw(def('hummice')) === 1 && G.meatDraw(def('gallowdeer')) === 0, [G.meatDraw(def('hushwolf')), G.meatDraw(def('hummice')), G.meatDraw(def('gallowdeer'))]);

  T.section('on the move');
  // The same ground, the same company, the same hunter: only the pack differs.
  // Cover is set so that it just misses you empty-handed.
  {
    const cover = G.placeCover, senses = G.monsterSenses;
    let c = 0; G.monsterSenses = () => 1;
    set([], [['hushwolf', 1, 0]]);
    for (c = -6; c < 12; c++) { G.placeCover = () => c; if (!G.monsterComing()) break; }
    T.ok('fixture: empty-handed, this much cover hides you', G.monsterComing() === null, c);
    set([raw()], [['hushwolf', 1, 0]]);
    const r = G.monsterComing();
    T.ok('with a deer on your back it finds you there', !!r && r.m.id === 'hushwolf');
    set([raw()], [['gallowdeer', 1, 0]]);
    T.ok('control: what does not hunt meat does not', G.monsterComing() === null);
    G.placeCover = cover; G.monsterSenses = senses;
  }

  T.section('asleep in the open');
  let draws = 0; const R = Math.random;
  const night = () => { Math.random = () => { draws++; return R(); }; try { return G.nightScent(); } finally { Math.random = R; } };
  set([raw()], [['hushwolf', 1, 0]]);
  let r = night();
  T.ok('one on the next ground comes in and wakes you', r && r.kind === 'woke' && G.monsterAt(at.x, at.y) && G.monsterAt(at.x, at.y).id === 'hushwolf', r && r.kind);
  T.ok('and the line says what brought it', /smell of the meat/.test(G.log.slice(-3).join(' ')) || G.log.some(l => /smell of the meat/.test(String(l.text || l))));
  T.ok('with no random number drawn', draws === 0, draws);
  r = night();
  T.ok('sleep on with it there: it takes the raw meat and goes', r && r.kind === 'took' && s.inventory.length === 0 && !G.monsterAt(at.x, at.y), r && r.kind);
  s.inventory = [raw()]; G.spawnWorldMonster({ id: 'hushwolf' }, at.x + 1, at.y);
  T.ok('once a night, not again', night() === null);
  set([raw()], [['hushwolf', 2, 0]]); T.ok('a true nose reaches two grounds on a strong smell', !!night());
  set([bit()], [['hushwolf', 2, 0]]); T.ok('but one on a rabbit\'s worth', night() === null);
  set([raw()], [['gallowdeer', 1, 0]]); T.ok('what does not hunt meat stays where it is', night() === null);
  set([raw()], []); T.ok('nothing near: nothing comes', night() === null);
  set([raw()], [['hushwolf', 1, 0]]); G.dayPart = 1; T.ok('by day nobody comes to your bed', night() === null);
  set([raw()], [['hushwolf', 1, 0]]);
  { const q = G.sleepQuality, f = G.fireLastsTillDawn; G.sleepQuality = () => 'fireside'; G.fireLastsTillDawn = () => true; r = night(); G.sleepQuality = q; G.fireLastsTillDawn = f; }
  T.ok('a fire fed to last keeps it at the edge', r && r.kind === 'kept' && !G.monsterAt(at.x, at.y) && s.inventory.length === 1, r && r.kind);

  set([raw()], [['hushwolf', 3, 0], ['hushwolf', -3, 0]]);
  T.ok('one three grounds off cannot smell it and stays there', night() === null && !G.monsterAt(at.x, at.y));

  T.section('the same for someone out on an expedition');
  {
    const v = G.state.village, vid = v.roster.find(id => id !== G.villagerId), st = G.agencyState(), day0 = s.day;
    const out = (meat) => {
      set([], [['hushwolf', 1, 0]]);
      G.map.px = 4; G.map.py = 4; // you are home; they are out there
      v.away = v.away || {}; v.away[vid] = { nx: at.x, ny: at.y, sinceDay: s.day, duration: 3 };
      st.exped[vid] = { tx: at.x, ty: at.y, legs: 0, dist: 3, finds: [], encounters: [], meat: meat ? [{ kcal: 9000, unknown: [] }] : [] };
      (v.health = v.health || {})[vid] = 100;
    };
    v.meatLessons = {}; v.meatKnown = 0; s.meatLesson = 0;
    out(false); T.ok('no meat: nothing', G.villagerNightScent(vid, at.x, at.y) === null);
    out(true); G.state.worldMonsters[0].tx = at.x + 3; T.ok('three grounds off: nothing', G.villagerNightScent(vid, at.x, at.y) === null);
    out(true); G.dayPart = 1; T.ok('by day: nothing', G.villagerNightScent(vid, at.x, at.y) === null);
    out(true);
    const met = []; const em = G.expeditionMonster; G.expeditionMonster = function (id, d, p, m) { met.push([id, m && m.id]); };
    const node = G.npcNode; G.npcNode = id => id === vid ? { nx: at.x, ny: at.y } : node.call(G, id);
    G.expeditionLeg(vid, 4, 4, true);
    T.ok('asleep out there with meat, it comes in and they meet it', met.length === 1 && met[0][1] === 'hushwolf', met);
    T.ok('what is left standing takes the meat', st.exped[vid].meat.length === 0 && !!st.exped[vid].meatLost);
    G.log = []; const ex = st.exped[vid]; G.expeditionReturn(vid, true);
    T.ok('home, they tell it, and then you know', G.log.some(l => /home without the meat/.test(String(l.text || l))) && G.knowsMeatSmell() && !!v.meatKnown);
    out(true); met.length = 0;
    const r2 = G.villagerNightScent(vid, at.x, at.y);
    T.ok('whoever has learned it keeps a fire, and it stays at the edge', r2 && r2.kind === 'kept' && !G.monsterAt(at.x, at.y), r2 && r2.kind);
    G.expeditionMonster = em; G.npcNode = node; delete st.exped[vid]; delete v.away[vid]; s.day = day0;
  }

  T.section('through the real night');
  const quiet = () => { G.monsterTurn = () => {}; };
  const mt = G.monsterTurn; quiet();
  set([raw()], [['hushwolf', 1, 0]]);
  const d0 = s.day;
  const warned = () => /Raw meat.*Smoke it, eat it, leave it.*fire that lasts/.test(G.sleepPreview().warn || '');
  s.meatLesson = 0;
  T.ok('before you have learned it, nothing warns you', !warned() && !/raw meat/i.test(G.sleepPreview().warn || ''), G.sleepPreview().warn);
  G.sleep();
  T.ok('the waking teaches it', G.knowsMeatSmell());
  T.ok('you wake before dawn with it there', s.day === d0 && !!G.monsterAt(at.x, at.y), { day: s.day, d0 });
  set([], [['hushwolf', 1, 0]]);
  T.ok('control: no meat, no warning', !/raw meat/i.test(G.sleepPreview().warn || ''));
  set([raw()], []);
  T.ok('from then on lying down with it says what would help', warned(), G.sleepPreview().warn);
  { // Haven gone: the road camp is open ground, and its night screen reads meatWarn (playloop.js nightScreen).
    T.ok('a road camp warns the same, on its own', /Raw meat/.test(G.sleepPreview().meatWarn || ''), G.sleepPreview().meatWarn);
    const safe = G.isSafeTile; G.isSafeTile = () => true; T.ok('control: under a roof there is nothing to warn of', !G.sleepPreview().meatWarn); G.isSafeTile = safe; }
  { const q = G.sleepQuality, f = G.fireLastsTillDawn; G.sleepQuality = () => 'fireside'; G.fireLastsTillDawn = () => true;
    T.ok('not beside a fire that lasts', !warned()); G.fireLastsTillDawn = () => false; T.ok('but beside one that will not', warned()); G.sleepQuality = q; G.fireLastsTillDawn = f; }
  set([], [['hushwolf', 1, 0]]);
  T.ok('control: no meat, it does not come', G.nightScent() === null && !G.monsterAt(at.x, at.y));
  G.monsterTurn = mt;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
