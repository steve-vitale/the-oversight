// scripts/test-seen-word.js: word of beasts at Haven's fire (src/js/seenWord.js).
// Sign on the ground is left by every beast, found by causes (what the person
// was doing and their eye for it, by its age; no dice), told at the fire one
// a night by what matters to the listener, and dropped when stale. Nothing
// reads what the Table still wants. Old saves load.
'use strict';
const fs = require('fs'), path = require('path');
const K = require('./godpath/lib');
const _store = {};
globalThis.localStorage = globalThis.localStorage || {
  getItem: (k) => (k in _store ? _store[k] : null),
  setItem: (k, v) => { _store[k] = String(v); },
  removeItem: (k) => { delete _store[k]; },
  key: (i) => Object.keys(_store)[i] || null,
  get length() { return Object.keys(_store).length; },
};
const T = K.reporter('test-seen-word');

(async () => {
  const G = await K.load({ seed: 77201 });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const free = [];
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!(x === hx && y === hy) && !(G.isSafeTile && G.isSafeTile(x, y)) && Math.max(Math.abs(x - hx), Math.abs(y - hy)) <= 3) free.push({ x, y });
  const [A, B] = free;
  const mons = (G.data.monsters || []).filter(m => !m.titan && !m.campaignOnly);
  const m1 = mons.find(m => (m.wave | 0) === 1), m2 = mons.find(m => (m.wave | 0) === 2 && m.id !== m1.id);
  const vid = (v.roster || []).find(id => id !== G.villagerId && !((G.getPerson(id) || {}).dead));
  const reset = () => { v.beastSign = []; v.signFinds = []; v.seenWord = []; v.seenArrivals = []; v.seenSaid = {}; delete v.seenWordDay; };
  const world = G.worldMonsters();
  world.length = 0;
  const ag = G.agencyState();
  const setHome = () => { G.npcSetNode(vid, hx, hy); delete (ag.exped || {})[vid]; };
  const says = K.captureSays(G);
  T.ok('setup: a resident, two kinds and two open tiles near Haven', !!vid && !!m1 && !!m2 && !!A && !!B, `${vid} ${m1 && m1.id} ${m2 && m2.id} ${free.length}`);

  T.section('every beast leaves sign');
  reset();
  const w1 = { id: m1.id, tx: A.x, ty: A.y, hp: 30, mx: 4, my: 4 };
  world.push(w1);
  G.seenWordSignTick();
  let sg = G.seenWordSigns();
  T.ok('a beast standing on open ground leaves tracks there', sg.some(g => g.mid === m1.id && g.x === A.x && g.y === A.y && g.kind === 'track'));
  w1.tx = B.x; w1.ty = B.y;
  G.seenWordSignTick();
  sg = G.seenWordSigns();
  T.ok('moving on, it leaves tracks with the way it came', sg.some(g => g.mid === m1.id && g.x === B.x && g.y === B.y && g.from && g.from.x === A.x && g.from.y === A.y));
  G.deedState().wavesFaced[m2.id] = 2;
  const w2 = { id: m2.id, tx: A.x, ty: A.y, hp: 30, mx: 4, my: 4 };
  world.push(w2);
  G.seenWordSignTick();
  T.ok('a kind Haven has already faced leaves sign too', G.seenWordSigns().some(g => g.mid === m2.id));
  const src = fs.readFileSync(path.join(K.ROOT, 'src/js/seenWord.js'), 'utf8');
  T.ok('nothing in seen-word reads what the Table still wants', !/tableSeat|deedGateReady|tableMissing|tablePreview|tableTalkMissing/.test(src));

  T.section('found by causes, not by standing there');
  reset(); world.length = 0;
  v.beastSign = [{ mid: m1.id, x: A.x, y: A.y, kind: 'track', day: G.state.scholar.day - 1, rain: 0, from: null }];
  ag.xp = ag.xp || {}; ag.xp[vid] = { tracking: 0, survival: 0, bravery: 0 };
  G.npcSetNode(vid, A.x, A.y); delete (ag.exped || {})[vid];
  G.seenWordSignTick();
  T.ok('passing over day-old tracks with no eye for sign finds nothing', !(v.signFinds || []).length);
  ag.exped = ag.exped || {}; ag.exped[vid] = { day: G.state.scholar.day, encounters: [] };
  G.seenWordSignTick();
  let f = (v.signFinds || []).find(x => x.who === vid && x.mid === m1.id);
  T.ok('ranging the same ground finds them', !!f);
  T.ok('with no eye for sign they cannot read it', f && f.read === false);

  T.section('told at the fire');
  setHome();
  says.length = 0;
  let told = G.seenWordTell();
  T.ok('home at Haven, the finder tells it', told.length === 1 && told[0].sign, JSON.stringify(told));
  T.ok('someone who cannot read sign says "something big"', told[0] && /something big/.test(told[0].text), told[0] && told[0].text);
  T.ok('the telling says where and how long ago', told[0] && told[0].text.toLowerCase().includes(G.journeyPlaceName(A.x, A.y).toLowerCase()) && /It was (fresh|a day old|\d+ days old)/.test(told[0].text), told[0] && told[0].text);
  T.ok('it becomes an account of that ground', G.placeAccounts(A.x, A.y).some(a => a.kind === 'sign' && a.id === m1.id && a.by === vid && a.told));
  const dawnSeen = ((G.state.nightWord || {}).items || []).find(i => i.kind === 'seen' && /something big/.test(i.text));
  T.ok('and a dawn line', !!dawnSeen);
  T.ok("read at dawn, tonight's 'today' is 'yesterday'", told[0] && / today\./.test(told[0].text) && dawnSeen && / yesterday\./.test(dawnSeen.text) && !/ today\./.test(dawnSeen.text), dawnSeen && dawnSeen.text);
  T.ok('no telling names a table or a seat', told.every(t => !/\btable\b|\bseat\b/i.test(t.text)));
  v.signFinds.push({ who: vid, mid: m2.id, x: B.x, y: B.y, day: G.state.scholar.day, left: G.state.scholar.day, kind: 'track', read: true, named: false, toward: null, told: false });
  T.ok('one telling a night in all', G.seenWordTell().length === 0);

  T.section('what a reader makes of it');
  reset();
  ag.xp[vid] = { tracking: 40, survival: 0, bravery: 0 };
  v.beastSign = [{ mid: m1.id, x: B.x, y: B.y, kind: 'track', day: G.state.scholar.day, rain: 0, from: { x: B.x + Math.sign(B.x - hx || 1), y: B.y + Math.sign(B.y - hy || 1) } }];
  G.npcSetNode(vid, B.x, B.y); delete ag.exped[vid];
  G.seenWordSignTick();
  f = (v.signFinds || []).find(x => x.who === vid);
  T.ok('an eye for sign finds fresh tracks walking through', !!f && f.read === true);
  T.ok('a reader can tell it was coming toward Haven', f && f.toward === 'in', f && f.toward);
  setHome();
  G.state.codex.monsters = G.state.codex.monsters || {};
  const hadSys = G.state.systemArrived; G.state.systemArrived = false;
  const ce = G.state.codex.monsters[m1.id]; if (ce) delete ce.villageName;
  told = G.seenWordTell();
  T.ok('a reader with no name for the kind says so', told[0] && /a beast nobody here has a name for/.test(told[0].text), told[0] && told[0].text);
  T.ok('and what they make of it', told[0] && /coming this way/.test(told[0].text), told[0] && told[0].text);
  G.state.systemArrived = hadSys;

  T.section('stale word is dropped, not queued');
  reset();
  v.signFinds = [{ who: vid, mid: m1.id, x: A.x, y: A.y, day: G.state.scholar.day - 4, left: G.state.scholar.day - 5, kind: 'track', read: false, named: false, toward: null, told: false }];
  told = G.seenWordTell();
  T.ok('word four days old is not told', told.length === 0 && v.signFinds[0].told === 'old');

  T.section('the listener first');
  reset();
  const far = free.slice().sort((p, q) => Math.max(Math.abs(q.x - hx), Math.abs(q.y - hy)) - Math.max(Math.abs(p.x - hx), Math.abs(p.y - hy)))[0];
  const near = free.find(p => Math.max(Math.abs(p.x - hx), Math.abs(p.y - hy)) === 1) || A;
  const d0 = G.state.scholar.day;
  v.signFinds = [
    { who: vid, mid: m1.id, x: far.x, y: far.y, day: d0, left: d0, kind: 'track', read: false, named: false, toward: null, told: false },
    { who: vid, mid: m2.id, x: near.x, y: near.y, day: d0, left: d0, kind: 'track', read: false, named: false, toward: null, told: false },
  ];
  told = G.seenWordTell();
  T.ok('nearer Haven is told first', told[0] && told[0].x === near.x && told[0].y === near.y, JSON.stringify(told[0]));
  reset();
  v.signFinds = [
    { who: vid, mid: m2.id, x: near.x, y: near.y, day: d0, left: d0, kind: 'track', read: false, named: false, toward: null, told: false },
    { who: vid, mid: m1.id, x: far.x, y: far.y, day: d0, left: d0 - 1, kind: 'kill', read: false, named: false, toward: null, told: false },
  ];
  told = G.seenWordTell();
  T.ok('a kill is told before tracks', told[0] && told[0].x === far.x && /killed/.test(told[0].text), told[0] && told[0].text);

  T.section('rain and kills');
  reset();
  const dd = G.state.scholar.day;
  v.beastSign = [{ mid: m1.id, x: A.x, y: A.y, kind: 'track', day: dd - 2, rain: 0 }, { mid: m2.id, x: B.x, y: B.y, kind: 'kill', day: dd - 2, rain: 0 }];
  G.npcSetNode(vid, hx, hy);
  const wx = G.state.weather; G.state.weather = 'clear';
  G.seenWordSignTick(); G.seenWordSignTick();
  T.ok('dry, two-day-old tracks still read', G.seenWordSigns().some(g => g.mid === m1.id));
  G.state.weather = 'rain';
  for (let i = 0; i < 5; i++) G.seenWordSignTick();
  T.ok('rain takes tracks sooner', !G.seenWordSigns().some(g => g.mid === m1.id));
  T.ok('a kill outlasts the rain', G.seenWordSigns().some(g => g.mid === m2.id && g.kind === 'kill'));
  G.state.weather = wx;
  v.beastSign = [];
  world.length = 0;
  for (let i = 0; i < Math.min(80, mons.length); i++) world.push({ id: mons[i].id, tx: free[i % free.length].x, ty: free[i % free.length].y, hp: 30, mx: 4, my: 4 });
  G.seenWordSignTick();
  T.ok('the ground keeps at most 60 signs', world.length > 60 && G.seenWordSigns().length <= 60, `${world.length} beasts, ${G.seenWordSigns().length} signs`);
  world.length = 0;

  T.section('the bearer reads by the same rule');
  reset();
  const s = G.state.scholar;
  v.beastSign = [{ mid: m1.id, x: A.x, y: A.y, kind: 'track', day: s.day, rain: 0, from: null }];
  const px = G.map.px, py = G.map.py, jj = G.state.journey;
  G.map.px = A.x; G.map.py = A.y; G.state.journey = null;
  says.length = 0;
  G.seenWordSignTick();
  T.ok('walking through with no eye, the bearer finds nothing', !(v.signFinds || []).some(x => x.who === 'bearer'));
  G.state.journey = { kind: 'hunt', path: [], at: 0 };
  G.seenWordSignTick();
  T.ok('hunting there, the bearer finds it and is told at once', (v.signFinds || []).some(x => x.who === 'bearer') && says.some(l => /^You find sign of something big/.test(l)), says.join(' / '));
  G.map.px = px; G.map.py = py; G.state.journey = jj;

  T.section('old saves load');
  for (const k of ['beastSign', 'signFinds', 'seenWord', 'seenArrivals', 'seenSaid', 'seenWordDay']) delete v[k];
  let threw = null;
  try { G.seenWordSignTick(); G.seenWordTell(); G.seenWordSupply(); } catch (e) { threw = e; }
  T.ok('a save with none of this runs on', !threw, threw && threw.message);
  v.beastSign = [{ mid: m1.id, x: A.x, y: A.y, kind: 'track', day: s.day, rain: 0, from: null }];
  G.state.runKey = 'seen-word-test';
  const saved = G.save();
  const loaded = G.load('seen-word-test');
  T.ok('save and load keep the ground', saved === true && loaded !== false && (G.state.village.beastSign || []).length === 1, `save=${saved} load=${loaded}`);

  T.section('a kill leaves a kill');
  {
    const G2 = await K.load({ seed: 77202 });
    K.newRun(G2);
    const v2 = G2.state.village, h2x = v2.px != null ? v2.px : 4, h2y = v2.py != null ? v2.py : 4;
    const who = (v2.roster || []).find(id => id !== G2.villagerId);
    const spot = { x: h2x + (h2x < 6 ? 2 : -2), y: h2y };
    G2.npcSetNode(who, spot.x, spot.y);
    G2.registerDeath({ kind: 'person', villagerId: who, name: 'x', cause: 'combat', killerId: m1.id + ':1' });
    T.ok('where a beast killed one of ours, it leaves a kill', (v2.beastSign || []).some(g => g.kind === 'kill' && g.mid === m1.id && g.x === spot.x && g.y === spot.y), JSON.stringify(v2.beastSign));
  }

  T.section('arrivals tell of their door');
  {
    const G3 = await K.load({ seed: 77203 });
    K.newRun(G3);
    const v3 = G3.state.village;
    const open = (x, y) => x >= 0 && y >= 0 && x < 9 && y < 9 && !(G3.isSafeTile && G3.isSafeTile(x, y));
    const h3x = v3.px != null ? v3.px : 4, h3y = v3.py != null ? v3.py : 4;
    let ov = null, door = null, door2 = null;
    for (const o of (G3.state.otherVillages || [])) {
      if (!o || o.x == null || o.extinct) continue;
      // the first open tile on the straight road from their fire toward Haven
      let x = o.x, y = o.y, road = null;
      while (x !== h3x || y !== h3y) { x += Math.sign(h3x - x); y += Math.sign(h3y - y); if (open(x, y) && !(x === h3x && y === h3y)) { road = { x, y }; break; } }
      if (road) { ov = o; door = { x: o.x, y: o.y }; door2 = road; break; }
    }
    T.ok('setup: a neighbour with open ground on its road to Haven', !!ov);
    if (ov) {
      const W = G3.worldMonsters(); W.length = 0;
      const mon = { id: m1.id, tx: door.x, ty: door.y, hp: 30, mx: 4, my: 4 };
      W.push(mon);
      v3.seenArrivals = []; v3.seenSaid = {}; v3.signFinds = []; v3.seenWord = []; delete v3.seenWordDay;
      G3.state.codex.monsters = G3.state.codex.monsters || {};
      G3.state.codex.monsters[m1.id] = Object.assign(G3.state.codex.monsters[m1.id] || {}, { villageName: 'Gravelback' });
      G3.state.systemArrived = false;
      const n = G3.seenWordArrive(ov.id, { key: 'help:' + ov.id, say: 'Their leader' });
      T.ok('someone come from a neighbour brings what stood at its door', n === 1);
      let t3 = G3.seenWordTell();
      T.ok('and tells it at the fire, naming the door', t3[0] && t3[0].text.includes(ov.name + "'s door"), t3[0] && t3[0].text);
      T.ok('an outsider does not use Haven\'s own name for it, only what it looked like', t3[0] && !/Gravelback/.test(t3[0].text) && !/\ba something\b/.test(t3[0].text), t3[0] && t3[0].text);
      G3.state.scholar.day += 1;
      G3.seenWordArrive(ov.id, { key: 'envoy:' + ov.id, say: 'Their envoy' });
      t3 = G3.seenWordTell();
      T.ok('never the same beast twice from the same village while it stays put', t3.length === 0 && (v3.seenArrivals || []).some(a => a.told === 'same'));
      mon.tx = door2.x; mon.ty = door2.y;
      G3.state.scholar.day += 1;
      G3.seenWordArrive(ov.id, { key: 'envoy:' + ov.id, say: 'Their envoy' });
      t3 = G3.seenWordTell();
      T.ok('once it has moved, it is news again, on the road they crossed', t3.length === 1 && /on the way from/.test(t3[0].text), JSON.stringify(t3));
      G3.state.scholar.day += 1;
      G3.seenWordArrive(ov.id, { key: 'app:x', say: 'Word from Ana', heard: true });
      mon.tx = door.x; mon.ty = door.y; G3.state.scholar.day += 1;
      G3.seenWordArrive(ov.id, { key: 'app:y', say: 'Word from Ana', heard: true });
      t3 = G3.seenWordTell();
      T.ok('word from someone who has not come is marked as heard', t3[0] && /had it from .*'s fire/.test(t3[0].text), t3[0] && t3[0].text);
    }
  }

  T.section('a resident who shares its ground unheard saw it');
  {
    const G4 = await K.load({ seed: 77204 });
    K.newRun(G4);
    const v4 = G4.state.village, h4x = v4.px != null ? v4.px : 4, h4y = v4.py != null ? v4.py : 4;
    const who = (v4.roster || []).find(id => id !== G4.villagerId);
    const spot = { x: h4x + (h4x < 6 ? 2 : -2), y: h4y };
    const md = (G4.data.monsters || []).find(m => m.id === m1.id);
    v4.seenWord = [];
    const mm = { id: m1.id, tx: spot.x, ty: spot.y, hp: 30, mx: 4, my: 4, lostVids: { [who]: G4.state.scholar.day } };
    G4.villagersHeard(mm, md, [who]);
    T.ok('unheard on its ground, they saw it', (v4.seenWord || []).some(sw => sw.who === who && sw.mid === m1.id));
    v4.seenWord = [];
    G4.villagersHeard(Object.assign({}, mm, { stance: 'ambush' }), md, [who]);
    T.ok('one lying in ambush is not seen', !(v4.seenWord || []).length);
  }

  T.section('news passes through Haven by people');
  {
    // The save round trip above replaced the state: read it afresh.
    const v = G.state.village, ag = G.agencyState(), world = G.worldMonsters();
    const reset = () => { v.beastSign = []; v.signFinds = []; v.seenWord = []; v.seenArrivals = []; v.seenSaid = {}; delete v.seenWordDay; };
    reset(); world.length = 0;
    const d0 = G.state.scholar.day;
    const live = (v.roster || []).filter(id => id !== G.villagerId && !((G.getPerson(id) || {}).dead));
    const vid2 = live.find(id => id !== vid && G.placeLoreWho(id) !== G.placeLoreWho(vid));
    const away = v.away || (v.away = {});
    const home = id => { G.npcSetNode(id, hx, hy); delete (ag.exped || {})[id]; delete away[id]; };
    const out = id => { away[id] = { nx: A.x, ny: A.y, purpose: 'forage', sinceDay: d0, sincePart: 0 }; };
    const onlyHome = ids => { for (const id of live) { if (ids.includes(id)) home(id); else out(id); } };
    const jh = G.journeyAtHome;
    const bearerAway = () => { G.journeyAtHome = () => false; };
    const bearerBack = () => { G.journeyAtHome = jh; };
    const find = (extra) => Object.assign({ who: vid, mid: m1.id, x: A.x, y: A.y, day: d0, left: d0, kind: 'track', read: true, named: false, toward: null, told: false }, extra || {});
    const pV = G.getPerson(vid), sh0 = pV.personality && pV.personality.sharing;
    T.ok('setup: a second resident with another name', !!vid2, String(vid2));

    v.signFinds = [find()];
    onlyHome([vid, vid2]); bearerAway();
    G.seenWordSignTick();
    let f = v.signFinds[0];
    T.ok('the finder passing through Haven tells whoever is there', !!(f.knows && f.knows[vid2] && f.knows[vid2].from === vid), JSON.stringify(f.knows));
    T.ok('and it is not yet told to the player', !f.told);
    onlyHome([vid2]); bearerBack(); says.length = 0;
    let told = G.seenWordTell();
    const finder = G.placeLoreWho(vid), speaker = G.placeLoreWho(vid2);
    const lead = t => /^(A|An|The|Someone) /.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
    T.ok('at the fire whoever heard it says it, as the finder\'s word', told.length === 1 && told[0].text.startsWith(speaker.charAt(0).toUpperCase() + speaker.slice(1) + ' says ') && told[0].text.includes(lead(finder) + ' found sign'), told[0] && told[0].text);
    T.ok('the account names the finder', G.placeAccounts(A.x, A.y).some(a => a.kind === 'sign' && a.by === vid));

    reset();
    v.signFinds = [find()];
    onlyHome([vid]); bearerAway();
    G.seenWordSignTick();
    f = v.signFinds[0];
    T.ok('nobody else at Haven, nobody learns it', !Object.keys(f.knows || {}).length, JSON.stringify(f.knows));
    onlyHome(live.filter(id => id !== vid)); bearerBack();
    T.ok('so with the finder away it stays untold', G.seenWordTell().length === 0 && !f.told);

    reset();
    v.signFinds = [find({ day: d0, left: d0 })];
    onlyHome([vid, vid2]); bearerAway();
    G.state.scholar.day = d0 + 2;
    G.seenWordSignTick();
    f = v.signFinds[0];
    T.ok('heard two days after it was found', !!(f.knows && f.knows[vid2] && f.knows[vid2].day === d0 + 2));
    G.state.scholar.day = d0 + 4;
    onlyHome([vid2]); bearerBack();
    T.ok('it still ages from when it was found: four days on, it is dropped', G.seenWordTell().length === 0 && f.told === 'old', String(f.told));
    G.state.scholar.day = d0;

    reset();
    v.signFinds = [find()];
    onlyHome([vid, vid2]); says.length = 0;
    const nw0 = ((G.state.nightWord || {}).items || []).length;
    G.seenWordSignTick();
    f = v.signFinds[0];
    T.ok('the player at Haven hears it then, in the day\'s messages', f.told === true && says.some(t => /found sign/.test(t)), says.join(' | '));
    T.ok('not as a dawn line', ((G.state.nightWord || {}).items || []).length === nw0);

    reset();
    pV.personality = pV.personality || {}; pV.personality.sharing = 'secretive';
    v.signFinds = [find()];
    onlyHome([vid, vid2]); bearerAway();
    G.seenWordSignTick();
    f = v.signFinds[0];
    T.ok('a secretive finder keeps it to themselves', !Object.keys(f.knows || {}).length && !f.told);
    onlyHome([vid]); bearerBack();
    T.ok('even at the fire', G.seenWordTell().length === 0);
    pV.personality.sharing = sh0;

    reset();
    const other = live.find(id => id !== vid && id !== vid2) || vid2;
    v.signFinds = [find({ who: other, x: B.x, y: B.y })];
    for (let i = 1; i < 24; i++) v.signFinds.push(find({ who: other, x: B.x, y: B.y, day: d0, told: true, n: i }));
    const keep = v.signFinds[0], drop = v.signFinds[1];
    onlyHome([]); bearerAway();
    G.npcSetNode(vid, A.x, A.y); delete away[vid];
    ag.xp[vid] = { tracking: 60, survival: 0, bravery: 0 };
    ag.exped = ag.exped || {}; ag.exped[vid] = { day: d0, encounters: [] };
    world.push({ id: m1.id, tx: A.x, ty: A.y, hp: 30, mx: 4, my: 4 });
    G.seenWordSignTick();
    world.length = 0; bearerBack();
    T.ok('a full list of finds drops what was told before what is not', v.signFinds.length === 24 && v.signFinds.includes(keep) && !v.signFinds.includes(drop) && v.signFinds.some(x => x.who === vid && !x.n), `${v.signFinds.length} keep:${v.signFinds.includes(keep)} drop:${v.signFinds.includes(drop)}`);
    delete ag.exped[vid];
    for (const id of live) home(id);
  }

  T.section('which told lines the night offers as missed');
  {
    // Narration on: the missed list is built from the real log.
    const G = await K.load({ seed: 77206, narration: true });
    K.newRun(G);
    const v = G.state.village, ag = G.agencyState(), world = G.worldMonsters();
    const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    const free = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!(x === hx && y === hy) && !(G.isSafeTile && G.isSafeTile(x, y)) && Math.max(Math.abs(x - hx), Math.abs(y - hy)) <= 3) free.push({ x, y });
    const vid = (v.roster || []).find(id => id !== G.villagerId && !((G.getPerson(id) || {}).dead));
    world.length = 0;
    const d0 = G.state.scholar.day;
    const live = (v.roster || []).filter(id => id !== G.villagerId && !((G.getPerson(id) || {}).dead));
    const vid2 = live.find(id => id !== vid);
    const away = v.away || (v.away = {});
    for (const id of live) { if (id === vid || id === vid2) { G.npcSetNode(id, hx, hy); delete (ag.exped || {})[id]; delete away[id]; } else away[id] = { nx: A.x, ny: A.y, purpose: 'forage', sinceDay: d0, sincePart: 0 }; }
    const far = free.slice().sort((p, q) => Math.max(Math.abs(q.x - hx), Math.abs(q.y - hy)) - Math.max(Math.abs(p.x - hx), Math.abs(p.y - hy)))[0];
    const fresh = () => { v.signFinds = []; delete v.seenWordDay; G._miss = []; };
    // One day line through the real path; the night's missed list says if it shows.
    const tellOne = (mid, extra) => {
      fresh();
      v.signFinds = [Object.assign({ who: vid, mid, x: far.x, y: far.y, day: G.state.scholar.day, left: G.state.scholar.day, kind: 'track', read: true, named: true, toward: null, told: false }, extra || {})];
      G.seenWordSignTick();
      const f = v.signFinds[0];
      const r = G.missedTake(G.state.scholar.day, 5, 'night');
      const all = (r.top || []).concat(r.rest || []);
      return { told: f.told === true, shown: all.some(t => /found (sign|where)/.test(t)) };
    };
    const mA = mons.find(m => (m.wave | 0) === 1 && m.id !== m1.id), mB = mons.find(m => (m.wave | 0) === 5);
    const wf = G.deedState().wavesFaced;
    const saveFaced = Object.assign({}, wf);
    const run = () => {
      v.beastKindsTold = {}; v.beastKilledOurs = {};
      G.state.scholar.day = d0;
      const a1 = tellOne(mA.id); G.state.scholar.day = d0 + 1;
      const b1 = tellOne(mB.id); G.state.scholar.day = d0 + 2;
      const a2 = tellOne(mA.id); G.state.scholar.day = d0 + 3;
      const u1 = tellOne(m1.id, { named: false }); G.state.scholar.day = d0 + 4;
      const k1 = tellOne(m1.id, { named: false, kind: 'kill' }); G.state.scholar.day = d0;
      return { a1, b1, a2, u1, k1 };
    };
    // Seat wants wave 1 and not wave 5 ...
    for (const k of Object.keys(wf)) delete wf[k];
    for (const m of mons.filter(m => (m.wave | 0) === 5).slice(0, 1)) wf[m.id] = 5;
    const r1 = run();
    T.ok('every case was told', [r1.a1, r1.b1, r1.a2, r1.u1, r1.k1].every(x => x.told), JSON.stringify(r1));
    T.ok('the first named news of a kind shows, for a kind the seat wants', r1.a1.shown);
    T.ok('and for a kind it does not want, alike', r1.b1.shown);
    T.ok('a second telling of an ordinary kind stays in Messages', !r1.a2.shown);
    T.ok('news nobody could name stays in Messages', !r1.u1.shown);
    T.ok('a kill shows', r1.k1.shown);
    // ... and the opposite seat: what shows must not change.
    for (const k of Object.keys(wf)) delete wf[k];
    for (const m of mons.filter(m => (m.wave | 0) === 1 && m.id !== mA.id).slice(0, 4)) wf[m.id] = 1;
    const r2 = run();
    T.ok('changing what the seat still wants changes nothing about which lines show', JSON.stringify(r1) === JSON.stringify(r2), JSON.stringify(r2));
    for (const k of Object.keys(wf)) delete wf[k];
    Object.assign(wf, saveFaced);
    v.beastKindsTold = {}; v.beastKilledOurs = { [mA.id]: d0 };
    G.state.scholar.day = d0 + 1;
    T.ok('a kind that has killed one of ours shows every time', tellOne(mA.id, { named: false }).shown);
    v.beastKilledOurs = {}; v.beastKindsTold = { [mA.id]: d0 };
    const near = free.find(q => Math.max(Math.abs(q.x - hx), Math.abs(q.y - hy)) <= 2);
    T.ok('one a reader saw coming in near Haven shows', tellOne(mA.id, { x: near.x, y: near.y, toward: 'in' }).shown);
    T.ok('going away from Haven it does not', !tellOne(mA.id, { x: near.x, y: near.y, toward: 'out' }).shown);
    const fsrc = fs.readFileSync(path.join(K.ROOT, 'src/js/systemFeed.js'), 'utf8');
    T.ok('the missed list reads no Table either', !/tableSeat|deedGateReady|tableMissing|tablePreview|tableTalkMissing/.test(fsrc));
    G.state.scholar.day = d0; fresh();
    for (const id of live) { G.npcSetNode(id, hx, hy); delete away[id]; }
  }

  T.section('the day itself leaves sign');
  {
    const G5 = await K.load({ seed: 77205 });
    K.newRun(G5);
    const v5 = G5.state.village, h5x = v5.px != null ? v5.px : 4, h5y = v5.py != null ? v5.py : 4;
    const spot = { x: h5x + (h5x < 6 ? 2 : -2), y: h5y };
    const W5 = G5.worldMonsters(); W5.length = 0;
    W5.push({ id: m1.id, tx: spot.x, ty: spot.y, hp: 30, mx: 4, my: 4 });
    v5.beastSign = [];
    G5.advancePart();
    T.ok('a part of the day passing leaves the sign of what stands out there', (v5.beastSign || []).some(g => g.mid === m1.id), JSON.stringify(v5.beastSign));
  }

  T.section('arriving where word was given says only what is known');
  {
    const G6 = await K.load({ seed: 77207 });
    K.newRun(G6);
    const v6 = G6.state.village, h6x = v6.px != null ? v6.px : 4, h6y = v6.py != null ? v6.py : 4;
    const W6 = G6.worldMonsters(); W6.length = 0;
    const who6 = (v6.roster || []).find(id => id !== G6.villagerId && !((G6.getPerson(id) || {}).dead));
    const mon6 = (G6.data.monsters || []).find(m => (m.wave | 0) === 2 && !m.titan && !m.campaignOnly);
    const nm6 = String(G6.monsterDisplayName(mon6.id)).replace(/\.+$/, '');
    const open6 = [];
    for (let y = 1; y < 8; y++) for (let x = 1; x < 8; x++) if (!(x === h6x && y === h6y) && !(G6.isSafeTile && G6.isSafeTile(x, y)) && !(G6.isSafeTile && G6.isSafeTile(x - 1, y)) && !(x - 1 === h6x && y === h6y)) open6.push({ x, y });
    const far6 = []; for (const t of open6) if (far6.every(u => Math.abs(u.x - t.x) + Math.abs(u.y - t.y) >= 3)) far6.push(t);
    const [P, Q, R6] = far6;
    const s6 = K.captureSays(G6);
    const walkTo = (t) => { G6.map.px = t.x - 1; G6.map.py = t.y; G6.journeyStart({ kind: 'explore', target: t, path: [{ x: t.x, y: t.y }] }); s6.length = 0; G6.journeyLeg(); return s6.slice(); };
    const acc = (t, kind) => ((G6.state.placeAccounts || {})[t.x + ',' + t.y] || []).find(q => q.kind === kind && q.id === mon6.id);
    const d6 = G6.state.scholar.day;
    T.ok('setup: a resident, a kind and three open tiles', !!who6 && !!mon6 && !!P && !!Q && !!R6, `${who6} ${mon6 && mon6.id} ${open6.length}`);
    // Control: word of the beast itself, walked to, reads as gone.
    G6.placeTell('met', mon6.id, P.x, P.y, { day: d6, by: who6, told: true });
    const metLines = walkTo(P);
    T.ok('control: walking to where a resident saw one, and it is not there, says it is gone', metLines.some(l => /It's gone now\./.test(l)), JSON.stringify(metLines));
    T.ok('control: that account is marked gone', acc(P, 'met') && acc(P, 'met').gone != null);
    // Unread sign: tracks of a kind the finder could not read.
    G6.placeTell('sign', mon6.id, Q.x, Q.y, { day: d6, by: who6, told: true, what: 'track', read: false, named: false });
    const signLines = walkTo(Q);
    T.ok('walking to an unread sign says nothing of seeing a beast', !signLines.some(l => /It's gone now|\bsaw\b/.test(l)), JSON.stringify(signLines));
    T.ok('nor names the kind nobody read', !signLines.some(l => l.includes(nm6)), nm6);
    T.ok('the sign account is never marked gone', acc(Q, 'sign') && acc(Q, 'sign').gone == null);
    const rq = G6.placeRisk(Q.x, Q.y);
    T.ok('its reason in a few words is the sign, as far as it was read', /found sign of something big/.test(rq.say || '') && !String(rq.say).includes(nm6) && !String(rq.why).includes(nm6), JSON.stringify(rq));
    // Word from another village is theirs, not one of yours.
    const ov6 = (G6.state.otherVillages || []).find(o => o && o.name) || { id: 'x', name: 'Somewhere Far' };
    G6.placeTell('met', mon6.id, R6.x, R6.y, { day: d6, by: 'village:' + ov6.id, from: ov6.name, told: true });
    const rr = G6.placeRisk(R6.x, R6.y);
    T.ok('a neighbour\'s word reads as theirs in the few words too', String(rr.say || '').startsWith(ov6.name + ' spoke of') && !/one of yours/.test(rr.say || ''), JSON.stringify(rr));
    s6.restore();
  }
  says.restore();
  T.done();
})();
