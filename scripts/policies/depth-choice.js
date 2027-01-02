// policies/depth-choice.js: how a bot answers the depth choice ("Evolve ...",
// app.js evolutionOffer / evolveSheet, two cards and "Not yet").
//
// No bot ever answered it, so no measured run had ever held a chosen depth
// (w6 2026-12-25). Each bot now takes the card that kind of player would:
//   1. what the card says (its name, and the two lines under it) is read into
//      needs: fighting, staying whole, food, people, the road;
//   2. each need counts for as much as this kind of player cares about it,
//      plus the share of this run's days that were spent on it: days with a
//      fight in them, days the health bar was under half, days the hunger bar
//      was under half (watch below). A card scores the average over the needs
//      it speaks to, so one that says more doesn't win by saying more;
//   3. a level reading is split by the seed, so both sides of a pair get seen.
// It never reads modifiers, flags or ids, and it never rolls.
'use strict';

const NEEDS = [
  { need: 'fight', re: /\b(strikes?|foes?|enemy|enemies|damage|counterattack)\b/i },
  { need: 'safe', re: /\b(dodge|evasion|hardens?|disease|sickness|knits?|HP|danger|gives back|not being hit)\b/i },
  { need: 'food', re: /\b(kcal|pantry|forage|meals?|food|smok\w*|butchering|carcass|hunt|prey|herds?|feeds?)\b/i },
  { need: 'people', re: /\b(villagers?|village|trust|all(?:y|ies)|secrets?|lies|lying|motives?|feast|treating)\b/i },
  { need: 'road', re: /\b(travel|road|distant|distance|distant land|ruins?|valley)\b/i },
];

// What each kind of player cares about before the run has taught it anything.
const STYLES = {
  // plays the days for food first (Steve 2026-12-15, "Food should be one of
  // the biggest limiters")
  playloop: { food: 1, safe: 0.5 },
  // heeds warnings, carries out water and food, flees a losing fight
  capable: { safe: 1, food: 0.5 },
  // raises the Haven through fights and lairs
  competent: { fight: 1, people: 0.5 },
  // never strikes first
  fightaverse: { safe: 1, people: 0.5 },
  // a first-run player leans nowhere: its days and the split decide
  naive: {},
};

function cardText(c) { return [c && c.name, c && c.verb, c && c.choiceText].filter(Boolean).join(' '); }
function readCard(c) { const t = cardText(c); return NEEDS.filter(n => n.re.test(t)).map(n => n.need); }

// watch: what the days have been like, kept in the bot's own notes. The bars
// are the screen's; the fights are the ones this person stood in.
function watch(Game, ctx) {
  const s = Game.state && Game.state.scholar;
  if (!s) return;
  const w = ctx.depthSeen = ctx.depthSeen || { days: 0, day: null, fight: 0, safe: 0, food: 0, marks: {} };
  if (w.day !== s.day) { w.day = s.day; w.days++; }
  const mark = (k, day) => { const id = k + day; if (!w.marks[id]) { w.marks[id] = 1; w[k]++; } };
  // The bars are the screen's, so the full status: sims slim Game.status()
  // to a few fields (sim-harness SIMOPT) and keep the full builder aside as
  // Game._fullStatus, as playloop's P.status and buildseek read it. The slim
  // one has no kcal, so a sim with SIMOPT on never saw a hungry day and chose
  // another gift than the same sim with it off (simopt trajectory proof,
  // seed 11 day 15, once the body drains through the day, 2027-01-01).
  const full = Game._fullStatus || Game.status;
  const st = (typeof full === 'function' ? full.call(Game) : {}) || {};
  if (s.health != null && s.health < 50) mark('safe', s.day);
  if (st && st.kcal != null && st.kcalCap && st.kcal < st.kcalCap * 0.5) mark('food', s.day);
  const tel = Game.state.telemetry || [];
  for (let i = tel.length - 1; i >= 0 && !(tel[i].day < s.day - 1); i--) if (tel[i].type === 'combat_start') mark('fight', tel[i].day);
}

function seedOf(Game, ctx) {
  const n = Number(ctx.seed != null ? ctx.seed : process.env.SEED);
  if (Number.isFinite(n)) return Math.abs(Math.trunc(n));
  const s = (Game.state && Game.state.scholar) || {};
  return [...String(s.name || '')].reduce((a, ch) => a + ch.charCodeAt(0), 0);
}

// pickDepth: the card this player takes, and why.
function pickDepth(choices, style, seen, seed) {
  const lean = STYLES[style] || {}, days = (seen && seen.days) || 0;
  const read = choices.map(c => {
    const needs = readCard(c);
    let score = 0;
    for (const n of needs) score += (lean[n] || 0) + (days ? (seen[n] || 0) / days : 0);
    return { c, needs, score: Math.round(score / (needs.length || 1) * 1000) / 1000 };
  });
  const best = Math.max(...read.map(r => r.score));
  const level = read.filter(r => r.score === best);
  const r = level.length > 1 ? level[seed % level.length] : level[0];
  return { pick: r.c, needs: r.needs, split: level.length > 1, scores: read.map(x => x.score) };
}

// The offer as the You page shows it (app.js evolutionOffer).
function offerOf(Game) {
  const s = Game.state && Game.state.scholar;
  if (!s || !s.pendingEvolution || !Array.isArray(s.evolutionChoices) || !s.evolutionChoices.length) return null;
  const ab = (s.abilities || []).concat(s.backgroundAbilities || []).find(a => a && a.id === s.pendingEvolution && a.level >= 3 && !a.evolution);
  return ab ? { ability: ab, choices: s.evolutionChoices } : null;
}

// answerDepth: every choice on the screen, one after another. BOT_NODEPTH=1 is
// the old bot, which never answered one.
function answerDepth(Game, ctx, style, press) {
  watch(Game, ctx);
  const choose = press || (id => Game.chooseEvolution(id));
  for (let i = 0; i < 8; i++) {
    const o = offerOf(Game);
    if (!o || (typeof Game.inCombat === 'function' && Game.inCombat())) return;
    const day = Game.state.scholar.day, gift = o.ability.id;
    const log = ctx.depthOffers = ctx.depthOffers || [];
    let row = log.find(r => r.gift === gift && !r.took);
    if (!row) { row = { gift, day, cards: o.choices.map(c => c.id), took: null }; log.push(row); }
    if (process.env.BOT_NODEPTH) return;
    const r = pickDepth(o.choices, style, ctx.depthSeen, seedOf(Game, ctx));
    choose(r.pick.id);
    const left = offerOf(Game);
    if (left && left.ability === o.ability) return; // refused: it stays on the You page
    Object.assign(row, { took: r.pick.id, tookDay: day, style, needs: r.needs, split: r.split, scores: r.scores });
  }
}

module.exports = { answerDepth, pickDepth, readCard, watch, offerOf, NEEDS, STYLES };
