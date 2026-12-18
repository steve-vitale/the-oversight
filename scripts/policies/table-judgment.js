'use strict';
// table-judgment.js — when a bot should sit at the Table (2026-11-16).
//
// The Table has no day floor (Steve 2026-11-16: "if they are strong enough
// to win they should be allowed to go early ... It should take an
// incredible build. But we shouldn't stop them from trying and losing").
// Every door's bar carries price.barAdd, so the beats alone no longer
// carry a door: the run's price has to. A player reads that price at the
// door ("The table's price on this door: +N") and waits for a strong one.
// This module gives the bots the same read: sit when the best earned door
// opens at or above barAdd - SLACK, or once the run is late enough that
// waiting costs more than it buys. TABLE_JUDGE=0 restores "sit the day it
// opens" for an A/B. TABLE_LATE_SIT=0 drops the late-day sit: the bot then
// sits only on a strong price (the 2026-12-17 review found run length set by
// LATE_DAY; this lets the panel measure the game without it). A bot that
// sits on the price alone passes { lateSit: false } (the play loop).
const SLACK = 0;
const LATE_DAY = 125;

function day(Game) { return ((Game.state || {}).scholar || {}).day || 0; }

// bestOpen(Game) -> { open, path } over the earned doors, or null.
function bestOpen(Game) {
  if (typeof Game.tableEarnedPaths !== 'function' || typeof Game.tablePrice !== 'function') return null;
  let best = null;
  for (const p of (Game.tableEarnedPaths() || [])) {
    if (!p || !p.earned) continue;
    const pr = Game.tablePrice(p.id);
    if (!best || pr.open > best.open) best = { open: pr.open, path: p.id };
  }
  return best;
}

// priceReady(Game) -> true when a bot should take the seat now.
function priceReady(Game, opts) {
  if (process.env.TABLE_JUDGE === '0') return true;
  if (!(opts && opts.lateSit === false) && process.env.TABLE_LATE_SIT !== '0' && day(Game) >= LATE_DAY) return true;
  const D = (Game.data || {}).tableBeats || {};
  const add = ((D.price || {}).barAdd | 0) || 0;
  if (!add) return true;
  const b = bestOpen(Game);
  return !!(b && b.open >= add - SLACK);
}

module.exports = { priceReady, bestOpen, SLACK, LATE_DAY };
