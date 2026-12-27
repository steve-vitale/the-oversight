// @ontology
// system: playloop-feed
// description: Feed it, the play loop's evening decision at Haven (agent decision on parked Q29, 2026-12-16; Steve 2026-12-15: "Places that find a great food solution gain quite a bit of power whether they are physical or magic build."). When the stores hold more than Haven needs, a row in the evening's choices opens a card of what the bearer could deepen a step (a held System ability or a human skill) and what it costs from the stores. The engine is foodStore.js; this file only draws and presses it. A hungry haven, a hungry bearer or a winter not yet put by shows no row: "does this let you skip dinner?" stays no.
// provides:
//   - Scattering.PlayloopFeed.row() -> the evening row's html, '' when Haven cannot feed tonight
//   - Scattering.PlayloopFeed.card() -> the Feed card's html when it is open, else ''
//   - Scattering.PlayloopFeed.wire(root, act, rerender) -> binds the row and the card's buttons
//   - Scattering.PlayloopFeed.reset(): closes the card (a new day)
// rules:
//   - real_engine: every press runs Game.feedIt; prices and refusals are the engine's (code: foodStore.js feedGate, feedOptions, feedIt)
//   - one_screen: the card replaces the evening's actions like the counter and garden cards; its list is the only part that scrolls (PHONE-FRAME) (code: card; playloop.js eveningScreen)
//   - felt_not_counted: the card names what you hold and what it costs in food, never a level or a number of steps (Steve 2026-12-14) (code: card, offer)
// consumes:
//   - Game.feedGate, Game.feedOptions, Game.feedIt (foodStore.js); Game.giftAhead (villager-magic.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const st = { open: false, day: null };
  const kcalWord = (k) => `About ${Math.round(k / 100) * 100} kcal from the stores`;

  function offer() {
    const g = G();
    try {
      if (!g || !g.feedGate || !g.feedOptions) return null;
      const gate = g.feedGate('player');
      if (!gate.ok) return null;
      const opts = g.feedOptions('player');
      if (!opts.some(o => o.kcal <= gate.room)) return null;
      return { gate, opts };
    } catch (e) { console.warn('[playloop-feed] offer', e); return null; }
  }
  function today() { const g = G(); return (g && g.state && g.state.scholar && g.state.scholar.day) || 0; }

  const PF = {
    row() {
      if (st.day !== today()) { st.open = false; st.day = today(); }
      if (st.open || !offer()) return '';
      return `<button type="button" class="pl-choice" data-pl-feed="open"><span>Feed it</span><small>Spend the stores' plenty on what you hold</small></button>`;
    },
    card() {
      if (!st.open) return '';
      const o = offer();
      if (!o) { st.open = false; return ''; }
      const btns = o.opts.map(t => {
        const ok = t.kcal <= o.gate.room;
        const what = t.kind === 'skill' ? 'Practice' : 'Feed', ahead = ok && t.kind === 'ability' ? G().giftAhead(t.id, t.level) : '';
        return `<button type="button" class="pl-choice${ok ? '' : ' dim'}" data-pl-feed="do" data-id="${esc(t.id)}"${ok ? '' : ' disabled'}><span>${what} ${esc(t.name)}</span><small>${ok ? kcalWord(t.kcal) : 'More than the stores can spare'}${ahead ? '<br>' + esc(ahead) : ''}</small></button>`;
      });
      return `<div class="pl-card pl-decision pl-feed"><div class="pl-eyebrow">Feed it · the stores' plenty</div>
        <div class="pl-body"><p>More than Haven will eat before it turns. A good meal can grow what you hold.</p></div>
        <div class="pl-choices scroll">${btns.join('')}</div>
        <div class="pl-foot-row"><span></span><button type="button" class="pl-text" data-pl-feed="close">Not now</button></div></div>`;
    },
    wire(root, act, rerender) {
      root.querySelectorAll('[data-pl-feed]').forEach(el => {
        el.onclick = (ev) => {
          ev.preventDefault();
          const k = el.dataset.plFeed;
          if (k === 'open') { st.open = true; st.day = today(); rerender(); return; }
          if (k === 'close') { st.open = false; rerender(); return; }
          if (k === 'do') { st.open = false; act(() => G().feedIt('player', el.dataset.id)); }
        };
      });
    },
    reset() { st.open = false; },
  };
  S.PlayloopFeed = PF;
})();
