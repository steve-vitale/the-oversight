// cprobe.js <root> <seed> <policy> <days> -> @@JSON. Read-only, for C's page (w13 2026-12-25).
// Per day: Haven's crises held (pg.crises keys, first day each), the seat's bars still missing.
// Per neighbour crisis: village, kind, start/end day, distance from Haven, and the person-parts
// any Haven person (bearer or resident) stood on that village's tile while it was on, plus
// village kills (villageSlain total) that rose in a part when someone of Haven was there.
const path = require('path');
const [root, seedS, pol, daysS] = process.argv.slice(2); const seed = +seedS, days = +(daysS || 120);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', /^(maker|merchant|caregiver)$/.test(pol) ? 'livelihood' : pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed, mode: 'screen', landing: 'varied' });
  const day = () => (G.state.scholar && G.state.scholar.day) | 0;
  const crisesFirst = {}; const daily = []; const fc = []; const open = {}; let res;
  const slainTotal = () => { let n = 0; const s = G.state.villageSlain || {}; for (const k in s) n += s[k] | 0; return n; };
  const haven = () => { const v = G.state.village || {}; return { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 }; };
  const peopleAt = (x, y) => { const out = []; try { const m = G.map; if (m && m.px === x && m.py === y) out.push('bearer'); } catch (e) {}
    try { for (const vid of (G.state.village.roster || [])) { const id = typeof vid === 'string' ? vid : vid && vid.id; const n = G.npcNode ? G.npcNode(id) : null; if (n && n.nx === x && n.ny === y) out.push(id); } } catch (e) {}
    return out; };
  const scan = () => { try { const d = day(); const h = haven();
      for (const ov of (G.state.otherVillages || [])) { if (!ov || ov.home || (ov.x === h.x && ov.y === h.y)) continue;
        const k = ov.id; const c = ov.crisis;
        if (c && !open[k]) { open[k] = { ov: ov.name || k, kind: c.kind, since: c.since != null ? c.since : d, end: null, dist: Math.max(Math.abs(ov.x - h.x), Math.abs(ov.y - h.y)), presentParts: 0, presentWho: {}, killsWhilePresent: 0, _s: slainTotal() }; fc.push(open[k]); }
        if (!c && open[k]) { open[k].end = d; delete open[k]; continue; }
        if (c && open[k]) { const o = open[k]; const who = peopleAt(ov.x, ov.y); const s = slainTotal();
          if (who.length) { o.presentParts++; for (const w of who) o.presentWho[w === 'bearer' ? 'bearer' : 'resident'] = 1; if (s > o._s) o.killsWhilePresent += s - o._s; }
          o._s = s; } }
    } catch (e) { console.error('[cprobe] scan', e.message); } };
  await quietLog(async () => {
    await setupGame(G);
    const _ap = G.advancePart; G.advancePart = function () { const r = _ap.apply(this, arguments); scan(); return r; };
    const pol2 = Object.assign({}, policy, { daily(GG, ctx) {
      try { const pg = GG.progState() || {}; for (const k of Object.keys(pg.crises || {})) if (crisesFirst[k] == null) crisesFirst[k] = day();
        const st = GG.tableSeat ? GG.tableSeat() : null; const dd = (st && st.detail) || {};
        let miss = null; try { miss = GG.tableMissingBars ? GG.tableMissingBars(st) : null; } catch (e) {}
        daily.push([day(), st ? st.seat : null, dd.crisesN | 0, !!pg.tableAnnounced, Array.isArray(miss) ? miss.length : (miss ? -1 : null), Array.isArray(miss) ? miss.join(' | ').slice(0, 300) : (miss ? String(JSON.stringify(miss)).slice(0, 300) : null), (() => { let mx = 0; for (const ov of (GG.state.otherVillages || [])) { const p = ov && ov.inner && ov.inner.crisisPress; if (p > mx) mx = p; } return Math.round(mx * 100) / 100; })()]);
      } catch (e) { console.error('[cprobe] daily', e.message); }
      return policy.daily ? policy.daily.apply(policy, arguments) : undefined; } });
    res = await runDays(G, pol2, { days });
  });
  for (const o of fc) delete o._s;
  process.stdout.write('\n@@' + JSON.stringify({ root: path.basename(root), seed, pol, days, gameDays: day(), endReason: res && (res.endReason || res.reason), won: G.won ? 1 : 0, crisesFirst, foreign: fc, daily }) + '\n');
})().catch(e => { console.error(e.stack); process.exit(1); });
