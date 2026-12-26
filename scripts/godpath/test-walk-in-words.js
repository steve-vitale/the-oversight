'use strict';
// Walk In says what it does before you press it: who goes, whether they come
// back, how likely, and what a failed one costs; and that is what happens.
//   --control  the button says only "Ability.": must fail
const K = require('./lib'), F = require('../lib/fight-fixture'), P = require('../lib/fight-promises');
const CONTROL = process.argv.includes('--control'), T = K.reporter('walk-in-words' + (CONTROL ? ' (control)' : ''));
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }), said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  let bonus = 0; const mod = G.modTarget; G.modTarget = function (k) { return k === 'drama.resolve_bonus' ? bonus : mod.apply(this, arguments); };
  if (CONTROL) { const fc = G.fightChoices; G.fightChoices = function () { const v = fc.apply(this, arguments); for (const c of v.choices) if (/walk_in/.test(c.id)) { c.promise = 'Ability.'; c.known = undefined; } return v; }; }
  const meet = (o = {}) => { F.meet(G, 'bulldozer', { i: 0, known: true }); K.giveAbility(G, 'peacemaker', { force: true }); G.state.scholar.kcal = 4000; const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'); Object.assign(m, o); G.tbFighter('p').acted = false; said.length = 0;
    f.worldOrigin = { id: m.monsterId, tx: 1, ty: 1, hp: m.maxHp, maxHp: m.maxHp }; // as a fight met on the map has
    return { f, m, p: G.tbFighter('p') }; };
  const row = () => G.fightChoices().choices.find(c => /walk_in/.test(c.id)) || { promise: '', known: '' };
  const press = roll => { const R = Math.random; Math.random = () => roll; try { return G.useAbility('peacemaker', 'walk_in'); } finally { Math.random = R; } };
  const fits = () => { const why = P.cut(Object.assign({ group: 'act' }, row())); return why ? row().promise + ' / ' + row().known + ': ' + why : ''; };
  const cut = [];

  T.section('how likely, in words, from the odds it is drawn at');
  meet();
  for (const [b, word, chance] of [[0, 'A poor chance it goes', 35], [5, 'An even chance it goes', 45], [13, 'Likely it goes', 61], [23, 'Very likely it goes', 81], [60, 'Very likely it goes', 90]]) {
    bonus = b; T.ok(`${chance} in a hundred: ${word}`, row().promise.startsWith(word + ',') && G.walkInChance() === chance, row().promise); cut.push(fits());
  }
  T.ok('and no number is shown', !/\d/.test(row().promise + row().known), row().promise);
  bonus = 13; meet(); press(0.609); T.ok('just under those odds they go', G.tbfight === null || G.tbfight.over);
  let S = meet(); press(0.611); T.ok('just over, they do not', S.m.alive && !S.m.fled && !S.f.over);

  T.section('what a failed one costs');
  T.ok('it is said under the name', /your action is gone, and no dodging until your next turn/.test(S.p && row().known || (meet(), row().known) || ''));
  S = meet(); press(0.99); T.ok('the action is spent', S.p.acted === true); T.ok('and there is no slipping aside until the next turn', S.p.exposedTurns === 1);
  const dodge = G.passiveBonus; G.passiveBonus = function (k) { return k === 'footwork' ? 1 : dodge.apply(this, arguments); };
  const hit = () => { const hp = S.p.hp, R = Math.random; Math.random = () => 0; try { G.tbDamage('p', 10, 'it', S.m.key); } finally { Math.random = R; } return S.p.hp < hp; };
  S.p.hp = S.p.maxHp = 500; S.p.exposedTurns = 0; T.ok('one who always slips aside does', !hit()); S.p.exposedTurns = 1; T.ok('but not after it failed', hit());
  G.passiveBonus = dodge;

  T.section('who goes, and whether they come back');
  bonus = 60; S = meet({ hp: 40 }); T.ok('one alone: hurt as it is, and may be back', /it goes, as hurt as it is, and may be back\./.test(row().promise), row().promise);
  const o = S.f.worldOrigin; press(0); const back = G.worldMonsters().find(x => x === o);
  T.ok('and it stands on the map again, no better', !!o && !!back && back.hp <= 40, JSON.stringify(back && [back.id, back.hp]));
  S = meet(); S.f.worldOrigin.lingering = true; T.ok('one that hangs about Haven goes for good', /it goes, for good\./.test(row().promise), row().promise); cut.push(fits());
  const l = S.f.worldOrigin; press(0); T.ok('and is gone', !!l && !G.worldMonsters().includes(l));
  S = meet({ elderCalm: true }); T.ok('an Elder will not, and the button says so', row().promise === 'It has heard it all before. It will not go.', row().promise); cut.push(fits());
  press(0); T.ok('nor does it', S.m.alive && !S.m.fled);
  const tm = F.meetTitan(G, 'finale_crew', { known: true, late: true }); K.giveAbility(G, 'peacemaker', { force: true });
  for (const m of G.tbfight.fighters) if (m.kind === 'monster' && m.campaignOnly !== false && G.tbUnmoved(m)) { m.alive = false; m.hp = 0; }
  G.tbFighter('p').acted = false;
  T.ok('a march: they come back as they are', !!tm && /come back as they are\.|comes back as it is\./.test(row().promise), row().promise); cut.push(fits());
  T.ok('every one of these is read whole on a phone', cut.every(x => !x), cut.filter(Boolean).join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
