'use strict';
// The choice to call a moot says who is there and what calling now means. A
// test player that reads it waits as a person would when the line says the
// accused is out or too few are there: up to WAIT_DAYS from the day it was
// first put off, then calls it anyway. It reads only the words under the
// choice, nothing behind them; a build that shows no such line is unchanged.
// MOOTWAIT=0 is the counterfactual arm.
const WAIT_DAYS = 2;
// mootWaits(note) -> 'accused' | 'few' | null: what the line gives a reason to wait for.
function mootWaits(note) {
  const t = String(note || '');
  if (/judged without being there/.test(t)) return 'accused';
  const here = /^(\d+) of \d+ are here now/.exec(t), need = /It takes (\d+) to bind anyone/.exec(t);
  return here && need && +here[1] < +need[1] ? 'few' : null;
}
// readMoot(Game, list, ctx) -> the choices, less any moot the player waits on.
function readMoot(Game, list, ctx) {
  if (process.env.MOOTWAIT === '0' || !Array.isArray(list) || !list.some(c => c && /^betrayal:moot:/.test(c.id))) return list;
  const day = Game.state.scholar.day, off = ctx.mootPutOff = ctx.mootPutOff || {};
  return list.filter(c => {
    if (!c || !/^betrayal:moot:/.test(c.id)) return true;
    const id = c.id.slice(14), why = mootWaits(c.sub || (Game.mootCallNote ? Game.mootCallNote(id) : ''));
    if (!why) return true;
    if (off[id] === undefined || day - off[id] > WAIT_DAYS * 4) { off[id] = day; ctx['mootWait_' + why] = (ctx['mootWait_' + why] || 0) + 1; }
    return day - off[id] >= WAIT_DAYS;
  });
}
module.exports = { readMoot, mootWaits, WAIT_DAYS };
