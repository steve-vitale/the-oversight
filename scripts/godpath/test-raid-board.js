'use strict';
// A raid you answer with a fight is fought on the board when you are at Haven
// (src/js/raidFight.js, w15 2026-12-26, the lead's order [needs-eyes]).
// Usage: node scripts/godpath/test-raid-board.js [--control-board | --control-over]
const K = require('./lib'), T = K.reporter('raid-board');
const saves = new Map();
global.localStorage = { getItem: k => saves.get(String(k)) ?? null, setItem: (k, v) => { saves.set(String(k), String(v)); }, removeItem: k => { saves.delete(String(k)); }, key: i => [...saves.keys()][i] || null, get length() { return saves.size; } };
const OFF = process.argv.includes('--control-board'), CUT = process.argv.includes('--control-over');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  for (const o of G.state.otherVillages) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  if (OFF) G.raidOnBoard = () => false;          // the rule taken out: the line fights alone again
  if (CUT) G.raidFightHandOver = () => null;     // running ends the raid with nothing settled
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const snap = JSON.stringify(G.state), RD = G.data.migration.raids.raider;
  let v, ov, go;
  // The band is made plain: a bold champion, their leader, two others.
  const start = async () => {
    G.state = JSON.parse(snap); G.tbfight = null; G.over = false; said.length = 0;
    v = G.state.village; ov = G.state.otherVillages[0]; G.state.scholar.day = 20; G.state.scholar.health = 100;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; v.away = {}; v.health = {}; G.state.systemArrived = false;
    G.stockPantry(60000, 'test stores');
    const fc = G.ensureFaces(ov), f1 = n => String(n).split(' ')[0], living = ov.roster.filter(p => p.alive !== false && p.age >= 18);
    const champ = living.find(p => f1(p.name) === f1(fc.champion.name)) || living[0], lead = living.find(p => p !== champ && f1(p.name) === f1(fc.leader.name)) || living.find(p => p !== champ);
    fc.champion.name = champ.name; fc.leader.name = lead.name;
    go = [champ, lead].concat(living.filter(p => p !== champ && p !== lead).slice(0, 2));
    champ.temperament = 'bold'; lead.temperament = 'steady'; go[2].temperament = 'cautious'; if (go[3]) go[3].temperament = 'warm';
    G.state.pendingRaidDefense = { villageId: ov.id, champion: champ.name, raiders: go.slice(1).map(p => f1(p.name)), party: go.map(p => ({ id: p.id, name: p.name, temperament: p.temperament })), demand: 5000, day: 20 };
  };
  const band = () => ((G.tbfight || {}).fighters || []).filter(x => x.raider), ours = () => ((G.tbfight || {}).fighters || []).filter(x => x.kind === 'villager');
  const food = () => G.pantryKcalLive();

  T.section('the band that came, on the board');
  await start();
  const sub = () => ((G.havenAsks().find(q => /^raiddef/.test(q.id)) || {}).choices || []).filter(c => c.id === 'fight').map(c => c.sub).join();
  T.ok('the card says you go, and how many came', new RegExp('^You go out .* ' + go.length + ' of them came').test(sub()), sub());
  G.map.px += 1; T.ok('and away, that you do not', /You are not there/.test(sub()), sub()); G.map.px -= 1;
  let r = G.answerRaidDefense('fight');
  T.ok('answered at Haven, it is a fight on the board', r === 'board' && !!G.tbfight, r);
  if (!G.tbfight) return T.done();
  T.ok('everyone the card counted is there, once each', band().length === go.length && go.every(p => band().filter(x => x.villagerId === p.id).length === 1), band().length + ' of ' + go.length);
  T.ok('two or more of Haven beside you', ours().length >= 2, String(ours().length));
  const b0 = band().find(x => x.villagerId === go[0].id), b1 = band().find(x => x.villagerId === go[1].id);
  T.ok('their real numbers: health and pace', band().every(x => x.maxHp === RD.hpMax && x.speed === RD.speed));
  T.ok('their real blow, the bold one harder by the two the line fight gives', b1.dmg.join() === [RD.dmgMin, RD.dmgMax].join() && b0.dmg.join() === [RD.dmgMin + 2, RD.dmgMax + 2].join());
  const C = globalThis.Scattering.combat, roll = C.roll, asked = [], q0 = G.tbFighter('p'), was = [b0.mx, b0.my, q0.hp];
  C.roll = function (range) { asked.push(range.join()); return roll.apply(this, arguments); };
  b0._talked = true; [b0.mx, b0.my] = [q0.mx, q0.my + 1]; G.tbHostileTurn(b0);
  C.roll = roll; [b0.mx, b0.my, q0.hp] = was;
  T.ok('and that is the blow they strike', asked.includes([RD.dmgMin + 2, RD.dmgMax + 2].join()), asked.join(' '));
  T.ok('the fight knows who leads them', G.tbLeader(G.tbfight) === go[1].id);
  T.ok('nobody shares a square', new Set(G.tbfight.fighters.map(x => x.mx + ',' + x.my)).size === G.tbfight.fighters.length);
  T.ok('the champion is named, as the card named them', G.fighterShownNames([b0]) === String(go[0].name).split(' ')[0], G.fighterShownNames([b0]));
  const looks = band().slice(1).map(x => G.fighterShownNames([x]));
  T.ok('the others are as they look, no two alike', looks.every(n => /maybe/.test(n)) && new Set(looks).size === looks.length, looks.join(' | '));
  T.ok('nobody offers to talk them round as neighbours', !(G.fightChoices ? (G.fightChoices().choices || G.fightChoices() || []) : []).some(c => /^act:talk/.test(c.id || '')));

  // Calm is for animals. In the 2026-12-27 runs its coin sent whole bands home, eight at a time.
  // Design change (w12, same day): Calm is for the animal in front of you on the hunt and is off in any
  // fight, so who the band are no longer decides it. The control was: take away that they are raiders.
  {
    const s = G.state.scholar, had = s.animal; s.abilities = [...new Set((s.abilities || []).concat('animal_ken'))];
    s.animal = { id: 'white_tailed_deer', mx: s.mx, my: s.my, aware: 0.8, stamina: 3, pstate: 'wary', edgeTurns: 0, wild: true, hunger: 50 };
    const calm = () => (G.activatableAbilities() || []).find(x => x.id === 'animal_ken.calm_beast') || {}, dice = Math.random, me = G.tbFighter('p'), fighting = G.inCombat;
    T.ok('Calm is not offered against the band, even with a frightened deer by', G.hasAbility('animal_ken') && !calm().available, JSON.stringify(calm()));
    Math.random = () => 0; let sent; try { me.acted = false; sent = G.useAbility('animal_ken', 'calm_beast', b0.key); } finally { Math.random = dice; }
    T.ok('nor does it send them home', sent === false && !G.tbfight.over && band().every(x => !x.fled), String(sent));
    try { G.inCombat = () => false; T.ok('control: were this no fight, it is offered for the deer', !!calm().available, JSON.stringify(calm())); } finally { G.inCombat = fighting; }
    s.animal = had;
  }

  T.section('kept over a reload');
  G.save();
  const names = band().map(x => x.villagerId).sort().join(), kept = G.tbfight.raid;
  G.tbfight = null; G.load(G.state.runKey);
  T.ok('the band, the raid and their leader come back', G.tbfight && band().map(x => x.villagerId).sort().join() === names && G.tbfight.raid && G.tbfight.raid.villageId === kept.villageId && G.tbLeader(G.tbfight) === go[1].id);

  T.section('driven off');
  await start(); G.answerRaidDefense('fight');
  let pop = ov.population, had = food(), op = G.opinionOf ? G.opinionOf(ov.id) : null;
  const crimes = (G.justiceState().crimes || []).length, health = Object.keys(v.health).join();
  for (const x of band().slice()) if (x.villagerId === go[0].id) G.tbDamage(x.key, 999, 'you', 'p'); else if (x.villagerId === go[1].id) x.fled = true; else G.tbKneel(x, '');
  G.tbEndCheck();
  T.ok('it ends when nobody of theirs is in it', !G.tbfight || G.tbfight.over);
  T.ok('said plainly: who died, who ran, who gave up', said.some(t => /You drive them off/.test(t) && /1 of theirs don't get up, 1 ran, 2 gave up and were let go/.test(t)), said.filter(t => /drive/.test(t)).join());
  T.ok('a dead champion carries nothing home', said.some(t => /Whoever got away carries the hate/.test(t)) && !said.some(t => /personally/.test(t)));
  T.ok('the one who fell is dead at home, the others live', go[0].alive === false && go.slice(1).every(p => p.alive !== false) && ov.population === pop - 1);
  T.ok('nothing left the stores', food() === had);
  T.ok('no murder and no case at Haven for it', (G.justiceState().crimes || []).length === crimes);
  T.ok('nobody of theirs is kept in Haven\'s own health', !Object.keys(v.health).some(id => go.some(p => p.id === id)) );

  T.section('you run, and it goes on');
  await start(); G.answerRaidDefense('fight');
  had = food(); const seen = []; const ff = G.fieldFight;
  for (const x of band()) x.hp = 50;
  G.fieldFight = function (vid, mdef, hm) { seen.push(hm.hp / hm.maxHp); return ff.apply(this, arguments); };
  const p = G.tbFighter('p'); p.fled = true; G.tbEndCheck();
  T.ok('Haven\'s line meets whoever is left, with the wounds they have', seen.length >= 1 && seen.every(h => Math.abs(h - 50 / RD.hpMax) < 0.01), seen.join()); // a share: what they wear is told as health there (test-their-things.js)
  T.ok('and it is settled', said.some(t => /You drive them off|The line breaks/.test(t)) && !G.tbfight);
  T.ok('no beast\'s words for people', !said.some(t => /thicket keeps/.test(t)));

  T.section('you run and nobody is left');
  await start(); G.answerRaidDefense('fight'); had = food(); seen.length = 0;
  for (const x of ours()) x.fled = true;
  G.tbFighter('p').fled = true; G.tbEndCheck();
  T.ok('they take what they came for', said.some(t => /The line breaks/.test(t)) && food() < had && !seen.length, had + ' -> ' + food());

  T.section('you fall');
  await start(); G.answerRaidDefense('fight');
  const me = G.villagerId; G.maybeCheatDeath = () => false; G.tbDamage('p', 9999, 'a spear', band()[0].key); G.tbEndCheck();
  T.ok('it is settled before anybody takes up after you', said.some(t => /You drive them off|The line breaks/.test(t)) && (G.villagerId !== me || G.over));
  G.fieldFight = ff;

  T.section('not on the board');
  await start(); G.map.px = (v.px ?? 4) + 1;
  r = G.answerRaidDefense('fight');
  T.ok('away from Haven the line fights it without you, as before', (r === 'fought' || r === 'lost') && !G.tbfight, r);
  await start(); for (const id of v.roster) if (id !== G.villagerId) v.away[id] = { nx: 0, ny: 0, duration: 2 };
  r = G.answerRaidDefense('fight');
  T.ok('too few at home: the choice stays open', r === 'no-fighters' && !!G.state.pendingRaidDefense && !G.tbfight, r);

  T.section('played through by its own turns');
  await start(); G.answerRaidDefense('fight');
  let n = 0;
  while (G.tbfight && !G.tbfight.over && n++ < 400) {
    const q = G.tbFighter('p'), t = band().filter(x => x.kind === 'hostile' && x.alive && !x.fled).sort((a, b) => G.fighterDistTo(a, q.mx, q.my) - G.fighterDistTo(b, q.mx, q.my))[0];
    if (t && !q.acted && G.fighterDistTo(t, q.mx, q.my) <= 1) G.tbPlayerStrike(t.key); else G.tbPlayerWait();
  }
  T.ok('it comes to an end', !G.tbfight || G.tbfight.over, 'steps ' + n);
  T.ok('and is settled once', said.filter(t => /You drive them off|The line breaks/.test(t)).length === 1);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
