// --require hook: when the panel child exits, write the scale state of its game to $SCALE_DUMP (read only).
const fs = require('fs');
process.on('exit', () => {
  try {
    const G = globalThis.Scattering && globalThis.Scattering.Game; if (!G || !G.state) return;
    const st = G.state, d = (st.scholar || {}).day || 0;
    let links = []; try { links = (G.hierarchyState ? G.hierarchyState() : []).map(l => [l.status, l.subordinate === 'haven' ? 'sub' : (l.primary === 'haven' ? 'prim' : '-'), Math.round(l.trust || 0), d - (l.day || 0)].join(':')); } catch (e) { links = ['err ' + e.message]; }
    let pol = null; try { const p = G._havenPolity && G._havenPolity(); pol = p ? p.shape + '/' + p.size : null; } catch (e) { pol = 'err'; }
    const jn = []; try { for (const e of ((st.codex || {}).notes || [])) { if (/national|regional|global|network/i.test(e.key + ' ' + e.text)) jn.push(e.day + ' ' + e.key + ': ' + String(e.text).slice(0, 160)); } } catch (e) { jn.push('err'); }
    const out = { day: d, over: !!G.over, won: !!G.won, net: !!st.networkLive, netDay: st.networkLiveDay || null, nat: !!st.nationalLive, pend: st.pendingNational || null, refused: st.scaleRefused || null, defer: st._natDefer || null, exiled: !!(st.scholar || {}).exiled, pol, links, journal: jn.slice(-12) };
    fs.appendFileSync(process.env.SCALE_DUMP, JSON.stringify(out) + '\n');
  } catch (e) { fs.appendFileSync(process.env.SCALE_DUMP, JSON.stringify({ error: String(e && e.stack || e) }) + '\n'); }
});
