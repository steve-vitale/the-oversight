// policies/knack-sheet.js — how a bot reads the first-knack sheet
// ("Something changed in you", app.js knackSheet). The sheet shows each
// choice's name, its description and a memory; nothing else (no ids, no
// numbers from the data a player cannot see). A sensible player at the
// start of a run picks the one its days will use: the play loop's days are
// food first (Steve 2026-12-15, "Food should be one of the biggest
// limiters"), then water, then staying whole. The reader scores what the
// text says it does against those needs; a stated payoff (a number on the
// sheet) reads as surer than a feeling. A tie goes to the first choice on
// the sheet: no coin (Steve 2026-12-17, "very few things in this should be
// 'dice' driven").
'use strict';

// What the words on the sheet say a knack is for, and how much a food-first
// player's days need that. Read in order; each need counts once.
const NEEDS = [
  { need: 'food from the beds', re: /\b(cultivat\w*|beds?|plants?|grow\w*)\b/i, weight: 3 },
  { need: 'eat what others cannot', re: /\b(stomach|gut|eat\w*|lay you flat)\b/i, weight: 2 },
  { need: 'find water and food', re: /\b(water|smell|nose|find\w*)\b/i, weight: 2 },
  { need: 'stay whole', re: /\b(wounds?|heal\w*|close)\b/i, weight: 1 },
  { need: 'animals', re: /\b(animals?|beasts?)\b/i, weight: 1 },
  { need: 'the dark', re: /\b(dark|night|movement)\b/i, weight: 1 },
];
const STATED = /\d/;

// readKnack: what one choice's sheet text promises this player.
function readKnack(c) {
  const text = [c && c.name, c && (c.description || c.desc)].filter(Boolean).join(' ');
  let score = 0; const reads = [];
  for (const n of NEEDS) if (n.re.test(text)) { score += n.weight; reads.push(n.need); }
  if (STATED.test(text)) { score += 1; reads.push('a stated payoff'); }
  return { score, reads };
}

// pickKnack: the choice the sheet's text reads best for; the first on ties.
function pickKnack(choices) {
  let best = null, bestScore = -Infinity;
  for (const c of (choices || [])) {
    if (!c || !c.id) continue;
    const r = readKnack(c);
    if (r.score > bestScore) { best = c; bestScore = r.score; }
  }
  return best;
}

module.exports = { readKnack, pickKnack, NEEDS };
