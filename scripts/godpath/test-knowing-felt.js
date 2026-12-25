#!/usr/bin/env node
// What a person knows, what a keepsake has become, and why a choice is shut
// are said in plain words (2026-12-24): no level, count, dot, bond or next
// step. The rules underneath are unchanged. The pages: screen-truth/w-knowing-felt.js.
// Usage: node scripts/godpath/test-knowing-felt.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('knowing-felt');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;
const NAMED = /\blevel|\bL\d\b|\bXP\b|\btier\b|\bbond\b|deepen|\d\+|[●○]|\d\/\d/i;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G); G.state.systemArrived = true;
  const s = G.state.scholar, D = G.data.challengeOptions, W = D.why;
  const hear = fn => { const h = K.captureSays(G), sys = G.sysSay; const o = []; G.sysSay = t => o.push(t); try { fn(); } finally { h.restore(); G.sysSay = sys; } return h.concat(o); };

  // ---- what you know ----
  const plant = G.data.plants.find(p => (p.knowledgeLevels || {})['3']), beast = G.data.animals.find(a => (a.knowledgeLevels || {})['2']), rec = G.data.recipes.find(r => (r.knowledgeLevels || {})['2']);
  const src = { type: 'taught', by: 'x' };
  G.grantKnowledge('plant', plant.id, 1, src);
  const p3 = hear(() => G.grantKnowledge('plant', plant.id, 3, src)), b2 = hear(() => G.grantKnowledge('animal', beast.id, 2, src)), r2 = hear(() => G.grantKnowledge('recipe', rec.id, 2, src));
  T.ok('a plant: what is newly known is said', p3.some(l => l.includes(plant.knowledgeLevels['3'])), p3.join(' / '));
  T.ok('an animal: the same', b2.some(l => l.includes(beast.knowledgeLevels['2'])), b2.join(' / '));
  T.ok('a recipe: the same', r2.some(l => l.includes(rec.knowledgeLevels['2'])), r2.join(' / '));
  T.ok('and none of it by level', !p3.concat(b2, r2).some(l => NAMED.test(l)), p3.concat(b2, r2).join(' / '));
  T.ok('what is still to learn names no mastery', !G.knowledgeGaps(plant.id).some(l => /master|level/i.test(l)));

  // ---- the audience's quest: the words changed, the test of it did not ----
  const text = (K.readSrc('src/js/progression.js').match(/id: 'identify', text: '((?:[^'\\]|\\.)*)'/) || [])[1] || '';
  const page = (K.readSrc('src/js/app.js').match(/3: '(you know its uses)'/) || [])[1];
  T.ok('it asks for what the page will say', !!page && text.includes(page) && !NAMED.test(text), text);
  const pg = G.progState(), done = G.completeTrial; let won = 0; G.completeTrial = () => { won++; };
  try {
    const ids = G.data.plants.map(p => p.id).filter(id => id !== plant.id).slice(0, 3), cx = G.state.codex.plants;
    const known = Object.values(cx).filter(e => (e.level || 0) >= 3).length;
    pg.trial = { id: 'identify', kind: 'identify', need: 3, startN: known, expires: s.day + 3 };
    ids.forEach((id, i) => { cx[id] = Object.assign(cx[id] || {}, { level: i < 2 ? 3 : 2 }); }); G.checkTrial('identify');
    T.ok('two known and one half known: not done', won === 0);
    cx[ids[2]].level = 3; G.checkTrial('identify');
    T.ok('three more: done', won === 1);
  } finally { G.completeTrial = done; pg.trial = null; }

  // ---- keepsakes ----
  const def = G.data.items.find(i => i.class === 'sentimental'), L = G.data.keepsakes.levels, felt = new Set(), texts = [];
  for (const bond of L) { const it = { id: def.id, itemId: def.id, name: def.name, bonded: true, bond }; felt.add(G.keepsakeFelt(it)); texts.push(G.keepsakeFelt(it), G.keepsakeLevelText(it)); }
  T.ok('a keepsake says something else at each step', felt.size === L.length && ![...felt].includes(''), [...felt].join(' / '));
  const beats = hear(() => { G.keepsakeLevelBeat({ id: def.id, itemId: def.id, name: def.name, bond: 25, flashbackPlayed: true }, 0, 2); });
  T.ok('it says what it does when it wakes', beats.length >= 2 && beats.some(l => /While you wear it, /.test(l)) && beats.some(l => /In a fight, /.test(l)), beats.join(' / '));
  T.ok('no level, bond or next step', !texts.concat(beats).some(l => NAMED.test(l)), texts.concat(beats).filter(l => NAMED.test(l)).join(' / '));

  // ---- why a choice is open or shut ----
  const tr = id => G.challengeMeets({ track: { id, level: 3 } }, {}), P = G.playerTracks(), th = D && G.data.tracks.thresholds;
  for (const id of G.data.tracks.tracks) {
    P[id].xp = 0; const none = tr(id); P[id].xp = th[0]; const some = tr(id); P[id].xp = th[2]; const can = tr(id);
    T.ok(id + ': never tried, not enough and enough read differently', !none.ok && !some.ok && can.ok && new Set([none.label, some.label, can.label]).size === 3, [none.label, some.label, can.label].join(' / '));
  }
  // every requirement any rule states, with nothing behind it and with a lot
  const said = new Set(), reqs = []; const walk = q => { if (!q || typeof q !== 'object') return; for (const k of Object.keys(q)) k === 'any' ? q.any.forEach(walk) : reqs.push({ [k]: q[k] }); };
  D.rules.forEach(r => walk(r.req));
  const all = () => reqs.filter(q => !q.them).forEach(q => { const l = G.challengeMeets(q, { id: 'duel' }).label; said.add(l || 'EMPTY ' + JSON.stringify(q)); });
  for (const id of G.data.tracks.tracks) P[id].xp = 0; all();
  for (const id of G.data.tracks.tracks) P[id].xp = 999; for (const k of G.data.knowledge) G.state.codex.skills = Object.assign(G.state.codex.skills || {}, { [k.id]: { level: 1 } }); all();
  const fall = [...said].filter(l => NAMED.test(l) || /EMPTY|undefined|not ready for it/.test(l));
  T.ok('every reason any choice gives is in plain words', reqs.length > 60 && !fall.length, fall.join(' / '));
  T.ok('no written reason counts', !NAMED.test(JSON.stringify(Object.assign({}, W, { _doc: '' }))));
  // ---- the way a person's gifts lean, and the System's reach ----
  const leans = {}, arch = G.buildArchetype;
  try { for (const pool of ['combat', 'care', 'fieldcraft', 'craft', 'social', 'exploration', 'investigation', 'system']) { G.buildArchetype = () => ({ type: 'specialist', pool, avgLevel: 3 }); leans[pool] = G.buildBonus(); }
    G.buildArchetype = () => ({ type: 'generalist', pools: ['a', 'b', 'c', 'd'] }); leans.all = G.buildBonus(); } finally { G.buildArchetype = arch; }
  const NAMES = /specialist|generalist|%|\d/i;
  T.ok('each leaning says what it does, differently, with no name or percent', Object.values(leans).every(b => b.desc && !NAMES.test(b.desc) && !NAMED.test(b.desc)) && new Set(Object.values(leans).map(b => b.desc)).size === 8, Object.values(leans).map(b => b.desc).join(' / '));
  T.ok('and is worth what it was', ['combat', 'care', 'fieldcraft', 'craft', 'social', 'investigation'].every(p => leans[p].mult === 1.25) && leans.exploration.mult === 0.8 && leans.all.mult === 1.1);
  const integ = (K.readSrc('src/js/game.js').match(/SYSTEM INTEGRATION[^`]*/g) || []);
  T.ok('the System says how far it sees, by no level', integ.length === 4 && !integ.some(l => /INTEGRATION L|level/i.test(l)), integ.join(' / '));
  // ---- room for gifts: what you hold and can hold, not how deep the System is in you ----
  const sc = G.state.scholar, keep = [sc.abilities, sc.integration], room = (n, i) => { sc.abilities = Array.from({ length: n }, (_, k) => ({ id: 'x' + k, name: 'x' })); sc.integration = i; return G.giftRoomLine(); };
  const rooms = [room(0, 5), room(1, 36), room(3, 36)], opened = hear(() => { sc.integration = 34.5; G.integrate(1, 'test'); }), shut = hear(() => { sc.integration = 34.5; G.integrate(0.1, 'test'); });
  [sc.abilities, sc.integration] = keep;
  T.ok('the gifts held and the room for them, as counts', rooms[0] === 'You hold no gifts yet and have room for 1.' && rooms[1] === 'You hold 1 gift and have room for 2 more.' && rooms[2] === 'You hold 3 gifts, all you have room for.', rooms.join(' / '));
  T.ok('room opening is felt, and says the room', opened.some(l => /Something in you makes room\..*have room for|makes room\..*all you have room for/.test(l)) && !shut.length, opened.join(' / ') + ' | ' + shut.join(' / '));
  const DEPTH = /neural depth|\/100|next at|\+\S* ?integration\b/i, sources = ['game', 'progression', 'contests', 'comms'].map(f => K.readSrc('src/js/' + f + '.js').replace(/^\s*\/\/.*$/gm, ''));
  const told = sources.flatMap(x => x.match(/say\(`[^`]*`/gi) || []).filter(l => /integration|slot|neural/i.test(l) && DEPTH.test(l));
  T.ok('nothing said gives the System\'s depth as a number', !told.length && !opened.some(l => DEPTH.test(l)), told.join(' / ').slice(0, 300));
  // ---- before a meal is spent: is it going towards something ----
  const F = G.data.abilities.filter(a => !G.isSkillLane(a.id)), wrong = [], heard = new Set();
  for (const a of F) for (const l of [1, 2]) {
    const said = G.giftAhead(a.id, l), shows = G.giftDepthGives(a.id, l + 1), more = G.evolutionChoicesFor(a.id).length || (l === 1 && G.giftDepthGives(a.id, 3)); heard.add(said);
    if (shows ? said : !said || NAMED.test(said) || /nothing more/.test(said) !== !more) wrong.push(a.id + l + ': ' + said);
  }
  T.ok('every step a meal can buy says so when it will not show, and only then', F.length > 80 && !wrong.length && heard.size >= 3, wrong.slice(0, 4).join(' / '));
  T.ok('a long way down first, then close', /long way down/.test(G.giftAhead('photosynthesis', 1)) && /touch the bottom/.test(G.giftAhead('photosynthesis', 2)) && G.giftAhead('green_thumb', 1) === '', G.giftAhead('photosynthesis', 1));
  T.ok('control: the old lines are caught', DEPTH.test('YOUR neural integration \u2014 9/100') && DEPTH.test('(+3 integration)') && DEPTH.test('(next at 20)'));
  T.ok('control: the old words are caught', NAMES.test('combat Specialist') && NAMES.test('+25% strike damage') && ['Diplomat 2+', 'Keepsake level 2/3 (bond 40, next at 60)', '★ Cattail (Level 2).', '[L2]', '●●○'].every(l => NAMED.test(l)));
  T.ok('control: ordinary words are not', !NAMED.test("you'd need more practice at talking people round"));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
