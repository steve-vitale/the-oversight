// @ontology
// system: playloop-market
// description: The Market God's "Name Your Price" in the play loop's own look (ledger godhood, C13). The classic view opens a market card from the ability bar (app.js renderMarketInline): name an item or let the market choose a weapon, read the price without spending, then confirm. The play loop's place row only called activateAbility with no item, so the market never asked what you wanted. This screen is the classic card's steps on one phone screen: familiar items as choices, a name field for anything else, the quote (barter, the call, markers, debt after, the Audit), and Confirm, which runs the same godverbs path (journeys placeSkillDo -> activateAbility('god.name_price', itemId)).
// provides:
//   - Scattering.PlayLoopMarket.row(a) -> the place row for god.name_price (opens this screen; ready while the market can be called), or null for any other action
//   - Scattering.PlayLoopMarket.open() / close() / takes() -> the screen is up while ui.open
//   - Scattering.PlayLoopMarket.screen(st, kit) -> the screen's HTML (kit: {menuSheet})
//   - Scattering.PlayLoopMarket.wire(root, kit) -> wires its buttons (kit: {act, rerender})
//   - Scattering.PlayLoopMarket.ui -> this screen's state
// rules:
//   - classic_parity: the steps of the classic market card: familiar suggestions (marketWishSuggestions), a typed name, the market's own pick, a quote that spends nothing (marketWishQuote), and a confirm that re-quotes and refuses changed terms (code: quote, confirm)
//   - same_path: delivery runs through journeys placeSkillDo with the item, which calls activateAbility('god.name_price', itemId) as the classic card does; godverbs and godhood decide, charge and narrate (code: confirm)
//   - nothing_spent_to_look: opening, choosing and checking a price change nothing in the game (code: quote)
//   - one_screen: the list scrolls in its own box; Back to the day stays on screen (code: screen; css .pl-pack)
// consumes:
//   - Game.marketWishStatus/marketWishSuggestions/marketWishQuote (godverbs.js), Game.placeSkillDo (journeys.js)
//   - Scattering.PlayLoop act/rerender/menuSheet (playloop.js, passed in the kit)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const safe = (f, d) => { try { const r = f(); return r === undefined ? d : r; } catch (e) { console.warn('[playloop-market]', e && e.message); return d; } };
  const ID = 'god.name_price';

  const ui = { open: false, query: '', quote: null, result: null };

  function row(a) {
    if (!a || a.id !== ID) return null;
    const ready = !!(a.choice || a.available);
    const why = ready ? 'Name it, see the price, then decide' : (a.why || 'not now');
    return `<button type="button" class="pl-choice${ready ? '' : ' dim'}" data-pl-mk="open"${ready ? '' : ' disabled'}><span>${esc(a.name)}</span><small>${esc(why)}</small></button>`;
  }
  function open() { ui.open = true; ui.query = ''; ui.quote = null; ui.result = null; }
  function close() { ui.open = false; ui.quote = null; }
  function takes() { return !!ui.open; }

  // A quote reads the terms and spends nothing (classic: "Checking a price spends nothing").
  function quote(q) {
    const r = safe(() => G().marketWishQuote(q), { ok: false, why: 'The market is silent.' });
    ui.quote = r && r.ok ? r : null;
    ui.result = r && r.ok ? null : (r && r.why) || 'The market cannot bring that.';
    return r;
  }
  // Confirm re-quotes; changed terms are shown again, never charged blind (classic renderMarketInline).
  function confirm() {
    const quoted = ui.quote;
    if (!quoted) return { ok: false, why: 'no quote' };
    const g = G();
    const current = safe(() => g.marketWishQuote(quoted.itemId), null);
    if (!current || !current.ok) { ui.quote = null; ui.result = (current && current.why) || 'The market did not answer.'; return { ok: false, why: ui.result }; }
    if (JSON.stringify(current) !== JSON.stringify(quoted)) { ui.quote = current; ui.result = 'The terms changed. Review them before confirming.'; return { ok: false, why: ui.result }; }
    const r = safe(() => g.placeSkillDo(ID, current.itemId), { ok: false, why: 'refused' });
    ui.quote = null;
    ui.result = r && r.ok ? `Delivered: ${current.name}.` : 'The market did not deliver. Check the terms again.';
    if (r && r.ok) ui.open = false;
    return r;
  }

  function choice(attr, head, small, dis) {
    return `<button type="button" class="pl-choice${dis ? ' dim' : ''}" ${attr}${dis ? ' disabled' : ''}><span>${esc(head)}</span>${small ? `<small>${esc(small)}</small>` : ''}</button>`;
  }
  function screen(st, kit) {
    const g = G();
    const status = safe(() => g.marketWishStatus(), { ok: false, why: 'The market is silent.' }) || { ok: false };
    const sugg = status.ok ? safe(() => g.marketWishSuggestions(), []) : [];
    const q = ui.quote;
    let body;
    if (q) {
      const terms = `${q.totalKcal} kcal in all: ${q.barterKcal} barter and ${q.activationKcal} to call the market.` +
        (q.markers ? ` ${q.markers} marker${q.markers === 1 ? '' : 's'}.` : '') + ` Debt after delivery: ${q.debtAfter}/3.`;
      body = `<div class="pf-panel"><p class="pl-result pf-said"><b>${esc(q.name)}</b></p><p class="pk-note">${esc(terms)}</p>` +
        (q.auditDue ? `<p class="pk-note pf-warn">The Audit will collect your most valuable thing at dawn, or food if you own nothing worth taking.</p>` : '') +
        `<div class="pl-choices">${choice('data-pl-mk="confirm"', 'Confirm delivery', "Uses today's wish", !status.ok)}${choice('data-pl-mk="unquote"', 'Name something else', 'Nothing spent')}</div></div>`;
    } else {
      body = `<div class="pl-choices">${choice('data-pl-mk="auto"', 'Let the market choose a weapon', 'The best weapon you lack', !status.ok)}` +
        sugg.map(d => choice(`data-pl-mk-item="${esc(d.name)}"`, d.name, 'Check the price', !status.ok)).join('') + `</div>`;
    }
    // The name field stays above the list, as the classic card asks first (never scrolled away).
    const ask = q ? '' : `<p class="pk-note">Name an item, or pick one you know. Checking a price spends nothing; delivery uses today's wish.</p>` +
      `<div class="pl-mk-ask"><input id="pl-mk-name" class="pl-mk-in" aria-label="Name an item" placeholder="Name an item" value="${esc(ui.query)}" autocomplete="off"${status.ok ? '' : ' disabled'}>` +
      `<button type="button" class="pl-secondary" data-pl-mk="check"${status.ok ? '' : ' disabled'}>Check</button></div>`;
    const said = !status.ok ? `<p class="pl-result pf-said" role="status">${esc(status.why || 'Not now.')}</p>`
      : ui.result ? `<p class="pl-result pf-said" role="status">${esc(ui.result)}</p>` : '';
    return `<div class="pl pl-evening pl-fire pl-pack pl-market">
      <div class="pl-pad">
        <div class="pf-head"><h1>Name Your Price</h1><span>${esc(`debt ${safe(() => (g.state.scholar.godhood || {}).marketDebt || 0, 0)}/3`)}</span></div>
        ${said}${ask}
        <div class="pf-lines scroll" id="pf-lines">${body}</div>
        <div class="pf-foot"><button type="button" class="pl-primary" data-pl-mk="close">Back to the day</button></div>
      </div>${kit && kit.menuSheet ? kit.menuSheet() : ''}</div>`;
  }
  function wire(root, kit) {
    const rr = () => kit.rerender();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => { el.onclick = (ev) => { ev.preventDefault(); fn(el); }; });
    const input = root.querySelector('#pl-mk-name');
    if (input) input.oninput = () => { ui.query = input.value; };
    on('[data-pl-mk="close"]', () => { close(); rr(); });
    on('[data-pl-mk="auto"]', () => { quote(null); rr(); });
    on('[data-pl-mk-item]', el => { ui.query = el.dataset.plMkItem; quote(ui.query); rr(); });
    on('[data-pl-mk="check"]', () => {
      ui.query = input ? input.value : ui.query;
      if (!String(ui.query || '').trim()) { ui.quote = null; ui.result = 'Name an item first. Nothing spent.'; }
      else quote(ui.query);
      rr();
    });
    on('[data-pl-mk="unquote"]', () => { ui.quote = null; ui.result = null; rr(); });
    on('[data-pl-mk="confirm"]', () => { if (kit.act) kit.act(() => confirm()); else { confirm(); rr(); } });
  }

  S.PlayLoopMarket = { row, open, close, takes, screen, wire, ui, quote, confirm };
})();
