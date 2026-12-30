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
//
// KNOWN FAULT (2026-12-24), FIXED BY DEFAULT 2026-12-26: the strong-price rule
// (TABLE_SIT_RULE=price) reads a number no player has yet. The price is printed on the door list, and the door list opens after
// the seat is taken and locked (table.js tableScene); before that the seat row
// says only which seat, how many doors stand open and what waiting has cost.
// So a bot on this rule is better informed than any player. The results that
// rest on it are listed in docs/EVALUATION.md, The Table seat.
//
// The default is seen, the arm that reads only the seat row (seenReady);
// TABLE_SIT_RULE=price is the old rule. Any other value is an error, never a
// silent default.
// DEFAULT_RULE (the lead's decision, 2026-12-26, recorded as an agent
// decision): the bots sit on what a player sees, the seat row. The strong-
// price rule read a price printed only after the seat is taken, so a bot on it
// was better informed than any player, and on capable it waited for a price the
// sits on 75701-75716 never reached while the price fell (a full seat can:
// goal seed 5003 sat on day 96 on it) (evidence/2026-12-26/sit-seen).
// TABLE_SIT_RULE=price restores the old rule for an A/B.
const DEFAULT_RULE = 'seen';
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

// seenPressure(Game, pv) -> the pressure a careful player would not wait
// through, or null. While the seat row says the case is still growing, the
// bot waits as such a player does. This is the lead's call, 2026-12-28:
// 27114 and 27128 sat on the first person lost, and the Table judged a
// weaker case. The bot sits once one of these shows, each read from what the
// screen says:
//   'haven': Haven is failing. The shared pantry has finished a night empty
//     and the people have not scattered yet (pantryReserveStatus().warning,
//     the HUD's famine line: "n/limit nights ... and people leave").
//   'clock': a deadline is running. The seat row shows overtime ("overtime
//     xN, standing -M"), and the System has said every tier docks standing
//     until you sit ("Take your seat from Haven to stop the clock").
//   'dying': people are dying fast. LOSS_FAST or more of Haven were lost to
//     the wait within LOSS_DAYS days. The count comes from the rows this run
//     has shown the bot (the row's losses). A loss from before the first row
//     seen has no day, so it does not count toward "fast".
// LOSS_FAST and LOSS_DAYS are agent decisions (2026-12-28), not measured.
const LOSS_FAST = 2;
const LOSS_DAYS = 7;
const lossSeen = new WeakMap(); // Game -> { run, marks: [{ day, losses }] }, oldest first
function seenPressure(Game, pv) {
  let rs = null;
  try { rs = typeof Game.pantryReserveStatus === 'function' ? Game.pantryReserveStatus() : null; } catch (e) { console.warn('[table-judgment] reserve', e && e.message); }
  if (rs && rs.warning) return 'haven';
  if ((pv.overtime | 0) > 0) return 'clock';
  const d = day(Game), run = Game.state, losses = pv.losses | 0;
  let rec = lossSeen.get(Game);
  if (!rec || rec.run !== run) { rec = { run, marks: [] }; lossSeen.set(Game, rec); }
  const last = rec.marks[rec.marks.length - 1];
  if (!last || last.losses !== losses) rec.marks.push({ day: d, losses });
  // Lost within the window: now, less the count the row showed LOSS_DAYS ago
  // (the last mark on or before then, else the first row seen).
  let ref = rec.marks[0];
  for (const m of rec.marks) if (m.day <= d - LOSS_DAYS) ref = m;
  if (losses - ref.losses >= LOSS_FAST) return 'dying';
  return null;
}

// seenReady(Game): sit on what the seat row shows (tablePreview). A full seat
// with a door open is taken. A lesser one waits while the row is getting
// better: the seat, or more doors. Once it has not for STALL_DAYS the bot
// takes what there is, since waiting only adds overtime. With no door open it
// never sits. No price is read. STALL_DAYS is an agent decision (2026-12-24),
// not measured yet.
const STALL_DAYS = 10;
const rows = new WeakMap(); // Game -> the best row this run has shown
// opts.awayOk (the play loop's walk home to sit, 2026-12-29): read the row
// as if the bearer stood in the hall. The one block set aside is "Return to
// Haven to take your seat" (tableEntryBlock), the block a walk home clears.
// Any other block still means do not sit.
function seenReady(Game, opts) {
  const pv = typeof Game.tablePreview === 'function' ? Game.tablePreview() : null;
  const away = !!(opts && opts.awayOk) && !!pv && !pv.ready && /Return to Haven/.test(pv.why || '');
  if (!pv || !(pv.ready || away) || !(pv.doors || []).length) return false;
  // THE SEAT READ (2026-12-26): when the row says in words whether the door
  // would hold and whether the days still add to it (table.js
  // tableSeatRead), the bot reads those words and nothing else: it sits
  // when the table would hear it out. While the case is still growing, it
  // waits until a pressure shows (seenPressure). Otherwise it sits.
  if (pv.read && process.env.TABLE_SEEN_READ !== '0') {
    const line = String(pv.read);
    if (/would hear you out/.test(line)) return true;
    if (/still growing/.test(line)) {
      // The old rule (TABLE_SEEN_PRESS=0, for an A/B): the first person lost
      // to the wait was enough to sit.
      if (process.env.TABLE_SEEN_PRESS === '0') return (pv.losses | 0) > 0;
      return !!seenPressure(Game, pv);
    }
    return true;
  }
  if (pv.seat === 'full') return true;
  const d = day(Game), run = Game.state, was = rows.get(Game);
  const best = was && was.run === run ? was : { run, doors: 0, since: d };
  if (pv.doors.length > best.doors) { best.doors = pv.doors.length; best.since = d; }
  rows.set(Game, best);
  return d - best.since >= STALL_DAYS;
}

// priceReady(Game) -> true when a bot should take the seat now.
function priceReady(Game, opts) {
  const rule = process.env.TABLE_SIT_RULE || DEFAULT_RULE;
  if (rule !== 'seen' && rule !== 'price') throw new Error('TABLE_SIT_RULE=' + rule + ': the only rules are "seen" and "price"');
  if (rule === 'seen') return seenReady(Game, opts);
  if (process.env.TABLE_JUDGE === '0') return true;
  if (!(opts && opts.lateSit === false) && process.env.TABLE_LATE_SIT !== '0' && day(Game) >= LATE_DAY) return true;
  const D = (Game.data || {}).tableBeats || {};
  const add = ((D.price || {}).barAdd | 0) || 0;
  if (!add) return true;
  const b = bestOpen(Game);
  return !!(b && b.open >= add - SLACK);
}

module.exports = { priceReady, seenReady, seenPressure, LOSS_FAST, LOSS_DAYS, bestOpen, SLACK, LATE_DAY, STALL_DAYS, DEFAULT_RULE };
