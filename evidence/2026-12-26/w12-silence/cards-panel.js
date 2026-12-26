// preload, read only (w12 2026-12-26): cards-panel, for the silence branch's 16.
// How long every evening ask stays open, by kind: at each dusk (the first
// villagerMealDay call of a day) it reads Game.havenAsks() and keeps, per
// card (id and opening words; a new card after a dusk it was missing), the first and last dusk it was seen. At exit, per kind: cards
// seen, card-dusks open (first to last, inclusive), the longest, and cards
// still open at the last dusk. Also counts silence_answer telemetry by kind
// (zero under an arm without the rule). Same file under both arms. Writes
// only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { cards: {}, silence: {}, warn: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const all = [], open = {};
  let dusk = -1, lastDusk = -1;
  const o = G.villagerMealDay;
  if (typeof o === 'function') G.villagerMealDay = function () {
    try {
      const d = day();
      if (d !== dusk) {
        dusk = d;
        // A single-card kind has the same id every time (havenLife: id =
        // kind), so one card is told from the next by its opening words (who
        // asks, for what; later words such as nights or the wait change
        // daily) and by a dusk it was not seen.
        for (const a of ((G.havenAsks && G.havenAsks()) || [])) {
          const sig = a.id + '|' + String(a.text || '').slice(0, 40);
          const cur = open[sig];
          if (cur && cur.last === lastDusk) cur.last = d;
          else { const c = { kind: a.kind, first: d, last: d }; all.push(c); open[sig] = c; }
        }
        lastDusk = d;
      }
    } catch (e) { R.warn++; }
    return o.apply(this, arguments);
  };
  const oTele = G.tele;
  G.tele = function (type, data) {
    try { if (type === 'silence_answer' && data) R.silence[data.kind] = (R.silence[data.kind] || 0) + 1; } catch (e) { R.warn++; }
    return oTele.apply(this, arguments);
  };
  process.on('exit', () => {
    try {
      for (const c of all) {
        const k = R.cards[c.kind] || (R.cards[c.kind] = { seen: 0, days: 0, maxDays: 0, openAtEnd: 0 });
        const n = c.last - c.first + 1;
        k.seen++; k.days += n; k.maxDays = Math.max(k.maxDays, n); if (c.last === dusk) k.openAtEnd++;
      }
    } catch (e) { R.warn++; }
    fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R));
  });
  return r;
};
