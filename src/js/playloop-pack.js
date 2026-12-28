// @ontology
// system: playloop-pack
// description: The pack in the play loop's own look (ledger C8 parity; Steve "I kinda hate changing views … One mobile screen."; blind study 1, 2026-12-23: the classic pack "felt like a different game"). One screen of lines like the evening fire: Water, Food, Not known yet, Gear, Things, Unwell (only while something is wrong: the classic affliction panel's care, Game.afflictionOffers), Worn, Tools, Make, The counter, Haven's stash (when its gate is open: the classic stash's Take, world lane 2026-12-28). A line opens its items, an item opens its verbs in place, Eat and Give to the pantry open a how-many stepper in place. Every verb is the classic pack's, behind the same gate, calling the same engine function through the classic pack's own feedback and save (Scattering.ui.packActionFeedback). Back to the day is always on screen.
// provides:
//   - Scattering.PlayLoopPack.open(PLui) / close(PLui) / takes(PLui) -> the pack screen is up while PLui.pack is set (the ••• menu's Pack)
//   - Scattering.PlayLoopPack.openBody(PLui, cid) -> the same sheet over a body's things (Search the body, or a beast's carcass: Search the carcass; journeys bodyItems/bodyDo)
//   - Scattering.PlayLoopPack.screen(st, kit) -> the pack screen's HTML (kit: {counterCard, menuSheet})
//   - Scattering.PlayLoopPack.wire(root, kit) -> wires its buttons (kit: {rerender})
//   - Scattering.PlayLoopPack.lines() -> [{id, name, items:[idx]}]: the pack's lines over the canonical inventory (tests read it)
//   - Scattering.PlayLoopPack.verbs(idx) -> [{k, label, sub}]: one item's verbs, by the classic pack's gates
//   - Scattering.PlayLoopPack.ui -> this screen's state
// rules:
//   - classic_parity: every verb of the classic pack (app.js renderInvInline) and the You sheet's Take off / Channel is here, behind the same gate, calling the same Game function (code: verbs, DO, wornRows, wire)
//   - canonical_rows: lines and verbs read Game.state.scholar.inventory by index, one shallow copy per row; nothing the screen adds enters the save; a stepper re-checks the live item before it eats or gives (code: rows, stepCurrent)
//   - said_in_full: what a press says (the classic pack's own feedback: new lines, time spent, the save note) is shown in full in the line pressed (code: run, screen)
//   - one_screen: the page never scrolls; an opened line scrolls inside the list; Back to the day stays on screen (code: screen; css .pl-pack)
// consumes:
//   - Game.state.scholar.inventory/water/tools/equipped, Game.status, Game.carryCapacity, Game.itemDisplayName, foodMarker, spoilBonusDays, isKeepsake, keepsakeEffectText, keepsakeLevelText, keepsakeClues, Scattering.Examine.plantVisualDepth, isSpoiled, isUsable, isWeapon, isArmor, isMedicine, isStashableMaterial/Tool/Weapon/Armor, knowsTechnique, hasCuttingTool, specialistsHere, nearFire, sentimentTaught, channelLabel, pantryDonationOptions, inCombat
//   - Game.readBook/useItem/openFanPackage/eatOne/eatPortions/shellNuts/testCautiously/experimentWith/watchFauna/testMonsterMeat/cleanCarcass/askSpecialist/preserveFood/renderFat/cookFood/equip/equipAccessory/unequip/channelSentiment/donateToPantry/dropItem/donateMaterial/donateTool/donateWeapon/donateArmor/donateMedicine/stashRows/takeMaterial/takeTool/takeWeapon/takeArmor/takeMedicine/doAction('drink')/pourWater/filterWater/setTrap/craft/craftRead/kcalShown
//   - Scattering.ui.packActionFeedback/ksPips (app.js), PlayLoop counterCard (playloop.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const UI = () => S.ui || {};
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const safe = (f, d) => { try { const r = f(); return r === undefined ? d : r; } catch (e) { console.warn('[playloop-pack]', e && e.message); return d; } };

  const ui = {
    open: null,   // the open line's id
    item: null,   // the open item's index
    sub: null,    // 'eat' | 'donate': a stepper is open
    n: 1,         // the stepper's count
    pick: null,   // {idx, item, sig}: what the stepper was opened on
    said: null,   // what the last press said, in full
    saidLine: null,
    body: null,   // a body's id: the sheet shows what they carried (openBody)
    take: null,   // the pantry row whose how-many stepper is open (its key: an index or 'water')
  };
  function open(PLui) { PLui.pack = true; Object.assign(ui, { open: null, item: null, sub: null, pick: null, said: null, saidLine: null, body: null, take: null }); }
  // Search the body (w9 2026-12-24): the same sheet, over what they carried.
  function openBody(PLui, cid) { open(PLui); ui.body = cid; }
  function close(PLui) { PLui.pack = false; ui.sub = null; ui.pick = null; ui.body = null; }
  // A fight takes the screen; the pack closes with it.
  function takes(PLui) { if (PLui && PLui.pack && safe(() => G().inCombat(), false)) close(PLui); return !!(PLui && PLui.pack); }

  // One shallow copy per canonical row, same index order.
  function rows() { return (G().state.scholar.inventory || []).map((it, idx) => ({ i: Object.assign({}, it), idx })); }
  const keepsake = i => !!safe(() => G().isKeepsake && G().isKeepsake(i), false);
  // The classic ksWearable: a keepsake, or an item whose place is an accessory slot.
  const wearAcc = i => keepsake(i) || !!safe(() => { const d = (G().data.items || []).find(x => x.id === (i.itemId || i.id)); return d && /^acc[1-4]?$/.test(d.slot || ''); }, false);
  const edible = i => (i.kcalEach || 0) > 0 && i.edible !== false;
  const unknownMeat = i => i.foodKind === 'meat' && i.edible === false;
  function kind(i) {
    if (i.lump || unknownMeat(i)) return 'unknown';
    if (safe(() => G().isWeapon(i), false) || safe(() => G().isArmor(i), false) || keepsake(i) || wearAcc(i)) return 'gear';
    if (edible(i) || i.foodState === 'carcass' || i.foodKind === 'meat' || i.foodKind === 'fat') return 'food';
    return 'things';
  }
  const LINES = [['food', 'Food'], ['unknown', 'Not known yet'], ['gear', 'Gear'], ['things', 'Things']];
  function lines() {
    const out = LINES.map(([id, name]) => ({ id, name, items: [] }));
    for (const r of rows()) out.find(l => l.id === kind(r.i)).items.push(r.idx);
    return out;
  }
  // The classic row's facts: units, kcal or "?", kg, marker, going bad, bond, keepsake, effect, spoiled.
  // Game.kcalShown is the one gate (the Give steppers and the donation line read it too).
  function kcalText(i) {
    if (!safe(() => G().kcalShown(i), false)) return '? kcal';
    return ((i.kcalEach || 0) * (i.units || 1)) + ' kcal';
  }
  // A plant you have examined but not learned (examine.js plantVisualDepth
  // 1; the classic pack drew its sprite a step clearer): studied, not named.
  function studied(i) {
    const pid = i && i.plantId;
    if (!pid || String(pid).startsWith('meat_')) return false;
    const Ex = S.Examine;
    return !!(Ex && Ex.plantVisualDepth && safe(() => Ex.plantVisualDepth(pid), 0) === 1);
  }
  function facts(i) {
    const g = G(), day = (g.status() || {}).day;
    const gb = safe(() => (g.spoilBonusDays ? g.spoilBonusDays() : 0), 0);
    const pips = keepsake(i) && UI().ksPips ? String(safe(() => UI().ksPips(i), '')).replace(/<[^>]+>/g, '').trim() : '';
    return [
      (i.units || 1) > 1 ? '×' + i.units : '',
      (i.kcalEach || 0) > 0 || unknownMeat(i) ? kcalText(i) : '',
      (((i.kg || 0.1)) * (i.units || 1)).toFixed(1) + ' kg',
      String(safe(() => g.foodMarker(i), '') || '').replace(/<[^>]+>/g, '').trim(),
      i.spoilDay != null && i.spoilDay + gb === day + 1 && (i.kcalEach || 0) > 0 ? 'going bad' : '',
      safe(() => g.isSpoiled(i), false) ? 'spoiled' : '',
      i.bonded ? [keepsake(i) ? '' : safe(() => g.keepsakeFelt(i), '')].concat(i.enhancements || []).filter(Boolean).join(' · ') : '',
      keepsake(i) ? 'keepsake' + (pips ? ', ' + pips : '') : '',
      studied(i) ? 'studied, not yet named' : '',
    ].filter(Boolean).join(' · ');
  }
  // One item's verbs: the classic pack's buttons, same gates, in the same order.
  function verbs(idx) {
    const g = G(), i = (g.state.scholar.inventory || [])[idx];
    if (!i) return [];
    const v = [], near = !!safe(() => g.nearFire(), false);
    if (i.bookId) v.push({ k: 'read', label: 'Read' });
    if (safe(() => g.isUsable(i), false) && !i.bonded) v.push({ k: 'use', label: 'Use' });
    if (i.unopened) v.push({ k: 'openpkg', label: 'Open it', sub: safe(() => g.timeWords(128), 'some time') + ', on camera' }); // openFanPackage spends tickAction(128)
    if (edible(i) && !i.bonded) v.push({ k: 'eat', label: 'Eat', sub: (i.units || 1) > 1 ? 'Choose how many' : '' });
    if (i.foodKind === 'nut' && i.foodState === 'in_shell') v.push({ k: 'shell', label: 'Shell' });
    if (i.lump) v.push(
      { k: 'test', label: 'Test cautiously', sub: 'Small tastes and waits, up to an eighth of a day; may make you ill' },
      { k: 'nibble', label: 'Nibble', sub: 'A short while: how filling, and whether your body objects' },
      { k: 'rush', label: 'Rush it', sub: 'Twice as long as a nibble, much more risk of sickness' },
      { k: 'watch', label: 'Watch the fauna', sub: 'A while; an animal\'s reaction is a hint, not proof' });
    if (unknownMeat(i)) v.push({ k: 'meattest', label: 'Test cautiously', sub: 'Unknown flesh' });
    if (i.foodState === 'carcass') {
      if (safe(() => g.knowsTechnique('clean'), false)) v.push(safe(() => g.hasCuttingTool(), false) ? { k: 'clean', label: 'Clean' } : { k: 'note', label: 'Clean', sub: 'Needs a knife', off: true });
      else {
        const b = safe(() => (g.specialistsHere ? g.specialistsHere('butcher') : []), []);
        v.push(b.length ? { k: 'ask', label: 'Ask ' + b[0].name, sub: 'To clean it', vid: b[0].id } : { k: 'note', label: 'Clean', sub: 'Bring it to the camp counter, or find a butcher', off: true });
      }
    }
    if (i.foodKind === 'meat' && (i.foodState === 'cleaned' || i.foodState === 'cooked') && near) v.push({ k: 'smoke', label: 'Smoke' });
    if (i.foodKind === 'fat' && i.foodState === 'raw' && near) v.push({ k: 'render', label: 'Render' });
    if ((i.rawKcal || (i.foodKind === 'meat' && i.foodState === 'cleaned') || (i.needsCooking && i.diseaseRisk)) && near) v.push({ k: 'cook', label: 'Cook' });
    if (safe(() => g.isWeapon(i), false)) v.push({ k: 'equipw', label: 'Equip' });
    if (safe(() => g.isArmor(i), false)) v.push({ k: 'equipa', label: 'Wear' });
    if (wearAcc(i)) v.push({ k: 'wearacc', label: 'Wear', sub: 'Keepsakes and accessories share four places' });
    if (keepsake(i) && safe(() => g.sentimentTaught(), false)) v.push({ k: 'channel', label: safe(() => (g.channelLabel ? g.channelLabel() : 'Channel'), 'Channel').replace(/^\W+\s*/u, '') });
    if (edible(i) && !i.bonded) v.push({ k: 'donate', label: 'Give to the pantry', sub: 'Choose how many; no time' });
    if (!i.bonded && !keepsake(i)) v.push({ k: 'drop', label: 'Leave it', sub: 'Left for the woods' });
    if (i.material && (!g.isStashableMaterial || safe(() => g.isStashableMaterial(i.material), false))) v.push({ k: 'stashmat', label: 'Stash', sub: 'To Haven\'s stores' });
    if (safe(() => g.isStashableTool(i), false)) v.push({ k: 'stashtool', label: 'Stash', sub: 'To Haven\'s tools' });
    if (safe(() => g.isStashableWeapon(i), false)) v.push({ k: 'armoryw', label: 'To the armory', sub: 'Becomes Haven\'s' });
    if (g.isStashableArmor && safe(() => g.isStashableArmor(i), false)) v.push({ k: 'armorya', label: 'To the armory', sub: 'Becomes Haven\'s' });
    if (safe(() => g.isMedicine(i), false)) v.push({ k: 'pharmacy', label: 'To the pharmacy', sub: 'Becomes Haven\'s' });
    return v;
  }
  const inv = () => G().state.scholar.inventory;
  const slotFor = (idx, ranged) => {
    const it = inv()[idx], E = (window.S || {}).equipment;
    const def = safe(() => (G().data.items || []).find(d => d.id === (it.itemId || it.id)), null);
    if (ranged) return def && E && E.isRangedWeapon && E.isRangedWeapon(def) ? 'ranged' : 'melee';
    return (def && E && E.slotForItem && E.slotForItem(def)) || 'armor';
  };
  // The classic pack's engine call for each verb, and its fallback words.
  const DO = {
    read: idx => [() => G().readBook(inv()[idx].bookId), 'You read.'],
    use: idx => [() => G().useItem(idx), 'Used.'],
    openpkg: () => [() => G().openFanPackage(), 'Opened.'],
    eat: idx => [() => G().eatOne(idx), 'Eaten.'],
    shell: idx => [() => G().shellNuts(idx), 'Shelled.'],
    test: idx => [() => G().testCautiously(idx, {}, inv()), 'Tested.'],
    nibble: idx => [() => G().experimentWith(idx, inv()), 'Nibbled.'],
    rush: idx => [() => G().testCautiously(idx, { rush: true }, inv()), 'Rushed.'],
    watch: idx => [() => G().watchFauna(idx, inv()), 'Watched.'],
    meattest: idx => [() => G().testMonsterMeat(idx, inv()), 'Tested.'],
    clean: idx => [() => G().cleanCarcass(idx), 'Cleaned.'],
    ask: (idx, vid) => [() => G().askSpecialist(vid, idx), 'A specialist handles it.'],
    smoke: idx => [() => G().preserveFood(idx), 'Smoked.'],
    render: idx => [() => G().renderFat(idx), 'Rendered.'],
    cook: idx => [() => G().cookFood(idx), 'Cooked.'],
    equipw: idx => [() => G().equip(idx, slotFor(idx, true)), 'Equipped.'],
    equipa: idx => [() => G().equip(idx, slotFor(idx, false)), 'Worn.'],
    channel: idx => [() => G().channelSentiment(idx), 'Channeled.'],
    drop: idx => [() => G().dropItem(idx), 'Left for the woods.'],
    stashmat: idx => [() => { const it = inv()[idx]; if (it && it.material) G().donateMaterial(it.material, it.units || 1); }, 'Stashed.'],
    stashtool: idx => [() => G().donateTool(idx), 'Tool stashed.'],
    armoryw: idx => [() => G().donateWeapon(idx), null],
    armorya: idx => [() => G().donateArmor(idx), null],
    pharmacy: idx => [() => G().donateMedicine(idx), null],
  };
  // A press: the classic pack's own feedback (new lines, time spent, the save), shown in full where pressed.
  function run(fn, fallback) {
    const f = UI().packActionFeedback;
    let text = null;
    try { text = f ? f(fn, fallback, true) : (fn(), fallback); } catch (e) { console.warn('[playloop-pack] press', e); text = 'Not completed.'; }
    // A beat waiting in the queue opens once the press has settled (w11, the beat pump).
    if (S.PlayLoop && S.PlayLoop.settled) S.PlayLoop.settled();
    ui.said = text || null; ui.saidLine = ui.open;
  }
  // The stepper acts only on the item it was opened on, unchanged (the classic pickers' mealCurrent/donationCurrent).
  function stepCurrent(pick) { const p = pick || ui.pick; return !!(p && inv()[p.idx] === p.item && JSON.stringify(p.item) === p.sig && !safe(() => G().inCombat(), false)); }

  function wornRows() {
    const g = G(), eq = g.state.scholar.equipped || {}, E = (window.S || {}).equipment || {};
    const blocked = safe(() => (E.blockedSlots ? E.blockedSlots(eq) : []), []);
    const label = s => safe(() => (E.slotLabel ? E.slotLabel(s) : s), s);
    const out = [];
    for (const slot of ['melee', 'ranged', 'head', 'torso', 'legs', 'hands', 'shoes', 'acc1', 'acc2', 'acc3', 'acc4']) {
      const it = eq[slot];
      if (blocked.indexOf(slot) >= 0) { out.push(`<div class="pl-choice dim pk-slot"><span>${esc(label(slot))}</span><small>covered by ${esc((eq.torso || {}).name || 'full-body gear')}</small></div>`); continue; }
      if (!it) continue;
      const ks = keepsake(it);
      out.push(btn(`data-pk-off="${esc(slot)}"`, it.name, `${label(slot)} · take off${it.bonded ? ` · ${safe(() => G().keepsakeFelt(it), '')}${it.heirloom ? ' · heirloom' : ''}` : ''}`));
      if (ks && safe(() => g.sentimentTaught(), false)) out.push(btn(`data-pk-chan="${esc(slot)}"`, safe(() => (g.channelLabel ? g.channelLabel() : 'Channel'), 'Channel').replace(/^\W+\s*/u, '') + ' · ' + it.name, ''));
    }
    return out;
  }
  const btn = (attrs, label, sub, cls) => `<button type="button" class="pl-choice${cls ? ' ' + cls : ''}" ${attrs}><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const line = (id, name, words, want, hot) => `<button type="button" class="pf-line${ui.open === id ? ' on' : ''}" data-pk-line="${esc(id)}"><b>${esc(name)}</b><i>${esc(words || '')}</i>${want ? `<em class="${hot ? 'hot' : ''}">${esc(want)}</em>` : '<em></em>'}</button>`;

  function itemPanel(idx) {
    const g = G(), i = inv()[idx];
    if (!i) { ui.item = null; return ''; }
    const name = safe(() => g.itemDisplayName(i), i.name || 'something');
    if (ui.sub && ui.pick && ui.pick.idx === idx) {
      if (!stepCurrent()) { ui.sub = null; ui.pick = null; ui.said = 'The food or your situation changed. Choose again.'; ui.saidLine = ui.open; return itemPanel(idx); }
      const eat = ui.sub === 'eat';
      let max = i.units || 1, note = 'Each portion takes a moment. Stops when full; food can still make you ill.', ok = true;
      if (!eat) {
        const c = safe(() => g.pantryDonationOptions(idx), { ok: false, why: 'The pantry cannot take it now.' }) || {};
        ok = !!c.ok; max = ok ? c.maxUnits : 0;
        note = ok ? `${c.maxUnits} of ${c.units} fit in the pantry. ${safe(() => g.kcalShown(i), true) ? Math.min(ui.n, max) * c.kcalEach : '?'} kcal to the village; ${c.units - Math.min(ui.n, max)} stay with you. No time.` : (c.why || 'The pantry cannot take it now.');
      }
      if (ui.n > max) ui.n = Math.max(1, max);
      return `<div class="pf-sec">${eat ? 'Eat' : 'Give to the pantry'} · ${esc(name)}</div>
        <p class="pk-note">${esc(note)}</p>
        ${ok ? `<div class="pk-step"><button type="button" data-pk="minus" aria-label="One fewer">−</button><b>${ui.n}</b><button type="button" data-pk="plus" aria-label="One more">+</button><span>of ${max}</span></div>
        <div class="pl-choices">${btn('data-pk="confirm"', (eat ? 'Eat ' : 'Give ') + ui.n, '')}${btn('data-pk="all"', eat ? 'All of them' : 'What fits', '')}</div>` : ''}
        <div class="pl-foot-row"><span></span><button type="button" class="pl-text" data-pk="back">Back</button></div>`;
    }
    const eff = String(safe(() => g.keepsakeEffectText(i), '') || '');
    // A keepsake's growth as the classic pack's card carries it (keepsakes.js
    // keepsakeLevelText, its tooltip there; a phone has no hover).
    // Its felt words already sit in the line above (facts): not twice.
    const felt = keepsake(i) ? String(safe(() => g.keepsakeFelt(i), '') || '') : '';
    const grown = keepsake(i) ? String(safe(() => g.keepsakeLevelText(i), '') || '').replace(felt && facts(i).includes(felt) ? felt + ' · ' : '\u0000', '') : '';
    return `<div class="pf-sec">${esc(name)} · ${esc(facts(i))}</div>${eff ? `<p class="pk-note">${esc(eff)}</p>` : ''}${grown ? `<p class="pk-note pk-grown">${esc(grown)}</p>` : ''}
      <div class="pl-choices">${verbs(idx).map(v => v.off ? `<div class="pl-choice dim"><span>${esc(v.label)}</span><small>${esc(v.sub || '')}</small></div>` : btn(`data-pk-v="${v.k}"${v.vid ? ` data-vid="${esc(v.vid)}"` : ''}`, v.label, v.sub || '')).join('')}</div>
      <div class="pl-foot-row"><span></span><button type="button" class="pl-text" data-pk="back">Back</button></div>`;
  }
  // ---------- a body's things (Search the body; w9 2026-12-24) ----------
  // The classic loot view (app.js renderLootInline) in the pack's lines:
  // Take all (never the human meat), and per item Take, Use, Eat, Leave,
  // each by its classic gate, through journeys bodyDo. The first handling
  // of the body takes time (said before the press); the takes after do not.
  const BODY_VERB = { take: 'Take', use: 'Use', eat: 'Eat', leave: 'Leave' };
  function bodyScreen(st, kit) {
    const g = G(), cid = ui.body;
    const b = safe(() => g.bodiesHere().concat(g.carcassesHere ? g.carcassesHere() : []).find(x => x.id === cid), null);
    const c = safe(() => g.corpses().find(x => x.id === cid), null);
    const items = b ? safe(() => g.bodyItems(cid), []) : [];
    const said = ui.said ? `<p class="pl-result pf-said">${esc(ui.said)}</p>` : '';
    const first = b && b.who ? String(b.who).split(' ')[0] : '';
    const title = !b ? 'Nothing there' : b.carcass ? 'On the carcass' : b.ash ? (first ? `${first}'s ashes` : 'The ashes') : (first ? `${first}'s things` : 'What they carried');
    const out = [];
    if (b && c) {
      const note = b.carcass ? `${cap1(b.who)}, dead ${b.when === 'today' ? 'today' : b.when}. Take what you want; meat rots where it lies.`
        : b.ash ? 'What they carried belongs to the village now, not to whoever\'s standing here. Pocket it, or bring it home. The village will remember.'
        : 'Take what you want. What\'s left stays, and meat rots where it lies.';
      const touch = c._touched ? '' : ` ${cap1(safe(() => g.timeWords(8), 'a while'))} the first time you handle ${b.carcass ? 'it' : b.ash ? 'them' : 'the body'}.`;
      out.push(`<p class="pk-note">${esc(note + touch)}</p>`);
      if (items.length) out.push(`<div class="pl-choices">${btn('data-pkb="all"', 'Take all', items.some(r => r.item.plantId === 'meat_human') ? 'Not the human meat' : '')}</div>`);
      for (const [id, name] of LINES) {
        const mine = items.filter(r => kind(r.item) === id);
        if (!mine.length) continue;
        const names = mine.map(r => safe(() => g.itemDisplayName(r.item), r.item.name || 'something'));
        out.push(line(id, name, names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : ''), '', false));
        if (ui.open !== id) continue;
        const top = ui.saidLine === id ? said : '';
        if (top) ui.placed = true;
        const open = ui.item != null ? mine.find(r => r.idx === ui.item) : null;
        const inner = open
          ? `<div class="pf-sec">${esc(names[mine.indexOf(open)])} · ${esc(facts(open.item))}${open.item._left ? ' · left' : ''}</div><div class="pl-choices">${open.verbs.map(v => btn(`data-pkb-v="${v}"`, BODY_VERB[v], v === 'eat' ? 'On the spot' : v === 'use' ? 'On the spot' : v === 'leave' ? 'It stays with them' : '')).join('')}</div><div class="pl-foot-row"><span></span><button type="button" class="pl-text" data-pk="back">Back</button></div>`
          : `<div class="pl-choices">${mine.map((r, i) => btn(`data-pkb-item="${r.idx}"`, names[i], facts(r.item) + (r.item._left ? ' · left' : ''))).join('')}</div>`;
        out.push(`<div class="pf-panel" data-pk-panel="${esc(id)}">${top}${inner}</div>`);
      }
      if (!items.length) out.push('<p class="pk-note">Nothing left worth taking.</p>');
    } else out.push('<p class="pk-note">Nothing there.</p>');
    const loose = ui.said && !ui.placed ? said : '';
    const s = g.status() || {};
    const kg = s.carryKg != null ? Math.round(s.carryKg * 10) / 10 : null, capKg = safe(() => Math.round(g.carryCapacity() * 10) / 10, null);
    return `<div class="pl pl-evening pl-fire pl-pack pl-body-sheet">
      <div class="pl-pad">
        <div class="pf-head"><h1>${esc(title)}</h1><span>${esc(kg != null ? `Your pack ${kg}${capKg ? ' of ' + capKg : ''} kg` : '')}</span></div>
        ${loose}
        <div class="pf-lines" id="pf-lines">${out.join('')}</div>
        <div class="pf-foot"><button type="button" class="pl-primary" data-pk="close">Back to the place</button></div>
      </div>${kit && kit.menuSheet ? kit.menuSheet() : ''}</div>`;
  }
  const cap1 = (w) => { w = String(w || ''); return w.charAt(0).toUpperCase() + w.slice(1); };
  // ---------- the pantry into your pack (the classic "Pantry: pack for the day") ----------
  // Each thing Haven holds that you know, with how many fit; a press opens a
  // how-many stepper that says what the take leaves Haven before Take
  // (journeys pantryTakeRead / pantryTakeWords / pantryTakeDo).
  function pantryPanel(r) {
    const g = G();
    if (!r.ok) return `<p class="pk-note">${esc(r.why)}</p>`;
    const all = (r.water ? [Object.assign({ name: 'Clean water', kcalEach: 0, kg: 1, facts: 'from the cistern', water: true }, r.water)] : []).concat(r.rows);
    const row = ui.take != null ? all.find(x => x.key === ui.take) : null;
    if (row) {
      const max = row.fit;
      if (ui.n > max) ui.n = Math.max(1, max);
      const tw = safe(() => g.pantryTakeWords(row.key, ui.n), null);
      const unit = row.water ? ' L' : '';
      const kcal = row.kcalEach != null && !row.water ? ` · ${ui.n * row.kcalEach} kcal` : row.water ? '' : ' · ? kcal';
      const note = max ? `${ui.n}${unit} of ${row.units}${unit}: ${(ui.n * (row.kg || 0.1)).toFixed(1)} kg${kcal}. ${max < row.units ? `${max}${unit} fit your pack.` : ''}` : 'Your pack is full: lighten it first.';
      const leaves = tw && tw.words ? `<p class="pk-note${tw.past ? ' hot' : ''}">${esc(tw.words + (tw.past ? ' ' + tw.mark + '.' : ''))}</p>` : '';
      return `<div class="pf-sec">Take · ${esc(row.name)}</div><p class="pk-note">${esc(note)}</p>${leaves}
        ${max ? `<div class="pk-step"><button type="button" data-pk="tminus" aria-label="One fewer">−</button><b>${ui.n}${unit}</b><button type="button" data-pk="tplus" aria-label="One more">+</button><span>of ${max}${unit}</span></div>
        <div class="pl-choices">${btn('data-pk="tconfirm"', `Take ${ui.n}${unit}`, '')}${btn(`data-pk="tall" data-fit="${max}"`, 'What fits', '')}</div>` : ''}
        <div class="pl-foot-row"><span></span><button type="button" class="pl-text" data-pk="back">Back</button></div>`;
    }
    const first = r.note && r.note.words ? String(r.note.words).split(';')[0].replace(/\.$/, '') + '.' : '';
    const watch = r.watch ? (r.watch.length ? 'In the hall: ' + r.watch.map(e => e.name + ', ' + e.words).join('; ') + '.' : 'Nobody in the hall to see.') : '';
    const rows = all.map(x => btn(`data-pk-take="${esc(x.key)}"${x.fit ? '' : ' disabled'}`, x.name, [x.water ? `${x.units} L` : '×' + x.units, x.water ? '' : (x.kcalEach != null ? x.kcalEach + ' kcal each' : '? kcal'), x.facts, x.fit ? '' : 'does not fit'].filter(Boolean).join(' · '), x.fit ? '' : 'dim'));
    const unknown = r.unknownKg ? `<p class="pk-note">Unfamiliar provisions, about ${r.unknownKg} kg: you can feel the heft, not what is what. Learn them to pack them.</p>` : '';
    return `${first ? `<p class="pk-note">${esc(first)}</p>` : ''}${watch ? `<p class="pk-note">${esc(watch)}</p>` : ''}${rows.length ? `<div class="pl-choices">${rows.join('')}</div>` : '<p class="pk-note">Nothing in the pantry you know.</p>'}${unknown}`;
  }
  function screen(st, kit) {
    const g = G();
    ui.placed = false;
    if (ui.body) return bodyScreen(st, kit);
    const said = ui.said ? `<p class="pl-result pf-said">${esc(ui.said)}</p>` : '';
    const out = [];
    const panel = (id, html) => { const top = ui.saidLine === id ? said : ''; if (top) ui.placed = true; return `<div class="pf-panel" data-pk-panel="${esc(id)}">${top}${html}</div>`; };
    ui.placed = false;
    const water = g.state.scholar.water || [];
    if (water.length) {
      const clean = water.filter(b => b.quality === 'clean').length, risky = water.filter(b => b.quality === 'risky').length;
      const filter = (g.state.scholar.tools || []).some(t => t.recipeId === 'water_filter' && (t.uses || 0) > 0);
      out.push(line('water', 'Water', `${clean} L clean${risky ? `, ${risky} L risky` : ''}`, '', false));
      if (ui.open === 'water') out.push(panel('water', `<div class="pl-choices">${btn('data-pk-w="drink"', 'Drink', '1 L, clean first; a moment')}${btn('data-pk-w="pour"', 'Pour out 1 L', 'Risky water goes first')}${risky && filter ? btn('data-pk-w="filter"', `Filter ${risky} L`, 'Through your water filter') : ''}</div>`));
    }
    const L = lines(), R = inv();
    for (const l of L) {
      if (!l.items.length) continue;
      const names = l.items.map(idx => safe(() => g.itemDisplayName(R[idx]), R[idx].name));
      const want = l.id === 'food' && l.items.some(idx => safe(() => g.isSpoiled(R[idx]), false)) ? 'Spoiled' : l.id === 'food' && l.items.some(idx => /going bad/.test(facts(R[idx]))) ? 'Going bad' : l.id === 'unknown' ? 'Test before eating' : '';
      out.push(line(l.id, l.name, names.slice(0, 3).join(', ') + (names.length > 3 ? '…' : ''), want, want === 'Spoiled'));
      if (ui.open === l.id) {
        const caution = l.id === 'unknown' && l.items.some(idx => R[idx].lump) ? '<p class="pk-note">Careful testing takes up to an eighth of a day. Rushing is faster and risks more sickness. Animal signs are hints, not proof.</p>' : '';
        out.push(panel(l.id, ui.item != null && l.items.indexOf(ui.item) >= 0 ? itemPanel(ui.item) : caution + `<div class="pl-choices">${l.items.map(idx => btn(`data-pk-item="${idx}"`, names[l.items.indexOf(idx)], facts(R[idx]))).join('')}</div>`));
      }
    }
    if (!R.length) out.push('<p class="pk-note">Empty. The world provides.</p>');
    // UNWELL: the classic affliction panel's care (Game.afflictionOffers,
    // statusEffects.js), shown only while something is wrong.
    const aff = safe(() => g.afflictionOffers().rows, []);
    if (aff.length) {
      out.push(line('unwell', 'Unwell', aff.map(r => r.label).slice(0, 2).join(', ') + (aff.length > 2 ? '…' : ''), aff.some(r => r.severe) ? 'Severe' : '', aff.some(r => r.severe)));
      if (ui.open === 'unwell') out.push(panel('unwell', aff.map(r => `<p class="pk-note"><b>${esc(r.label)}</b>${r.severe ? ' · severe' : ''}${r.desc ? ' · ' + esc(r.desc) : ''}${r.note ? ' ' + esc(r.note) : ''}</p>${r.acts.length ? `<div class="pl-choices">${r.acts.map(a => btn(`data-pk-aff="${esc(a.key)}"`, a.label, a.sub || '')).join('')}</div>` : ''}`).join('')));
    }
    const worn = wornRows();
    const wornNames = Object.values(g.state.scholar.equipped || {}).filter(Boolean).map(x => x.name);
    out.push(line('worn', 'Worn', wornNames.slice(0, 3).join(', ') + (wornNames.length > 3 ? '…' : '') || 'Nothing worn', ''));
    // The thread home (keepsakes.js keepsakeClues): a Taken relative's place
    // or name, under what you wear as the classic pack's Equipped shows it.
    const clues = safe(() => g.keepsakeClues(), []) || [];
    const thread = clues.length ? `<div class="pf-sec">The thread home</div>${clues.map(c => `<p class="pk-note pk-thread">${esc(c.text)}</p>`).join('')}` : '';
    if (ui.open === 'worn') out.push(panel('worn', `<div class="pl-choices">${worn.join('') || '<p class="pk-note">Nothing worn.</p>'}</div>${thread}`));
    const tools = g.state.scholar.tools || [];
    if (tools.length) {
      out.push(line('tools', 'Tools', tools.map(t => t.name).slice(0, 3).join(', '), ''));
      if (ui.open === 'tools') out.push(panel('tools', `<div class="pl-choices">${tools.map(t => btn(`data-pk-set="${esc(t.recipeId)}"`, 'Set ' + t.name, `${t.uses} uses left`)).join('')}</div>`));
    }
    const codex = (g.state.codex || {}).recipes || {};
    const recipes = (g.data.recipes || []).filter(r => (codex[r.id] || {}).level >= 1);
    if (recipes.length) {
      out.push(line('make', 'Make', recipes.map(r => r.name).slice(0, 3).join(', ') + (recipes.length > 3 ? '…' : ''), ''));
      if (ui.open === 'make') out.push(panel('make', `<div class="pl-choices">${recipes.map(r => {
        // Craft's own reckoning (Game.craftRead), as the classic pack: the odds in words, have and need for
        // each material once known, and a short material named before the press, which cannot be made
        // (blind study 1, F: "Make (100%)", then "Need 1 vine").
        const lv = (codex[r.id] || {}).level || 0;
        const rd = safe(() => g.craftRead(r.id), null);
        const verb = lv >= 3 ? 'Make' : lv === 2 ? 'Try' : 'Try blind';
        const mats = lv < 2 ? 'materials unknown: bring your best guess'
          : rd ? rd.needs.map(n => `${Math.min(n.have, n.need)}/${n.need} ${n.mat}${n.have < n.need ? ' (short)' : ''}`).join(', ')
          : Object.entries(r.materials || {}).map(([m, n]) => n + ' ' + m).join(', ');
        const sh = rd && rd.short.length ? rd.short[0] : null;
        if (sh) return btn(`data-pk-craft="${esc(r.id)}" disabled`, `${r.name}: need ${sh.need - sh.have} ${sh.mat}${rd.short.length > 1 ? ' and more' : ''}`, mats);
        return btn(`data-pk-craft="${esc(r.id)}"`, `${verb} ${r.name}${rd ? ' · ' + rd.odds : ''}`, `${mats} · materials are used even if it fails`);
      }).join('')}</div>`));
    }
    const atHaven = !!safe(() => g.state.scholar.insideHaven || (g.playerTile && (g.playerTile() || {}).type === 'haven'), false);
    const counter = atHaven && kit && kit.counterCard ? kit.counterCard() : '';
    out.push(line('counter', 'The counter', atHaven ? (counter ? 'Raw hauls to clean, cook, smoke' : 'Nothing on it') : 'Back at camp', ''));
    // The counter card is the whole classic counter: every haul on it can be
    // chosen and worked (journeys counterOptions(pick)), with its batch work.
    if (ui.open === 'counter') out.push(panel('counter', counter || `<p class="pk-note">${atHaven ? 'Nothing on the counter.' : 'Your counter is back at camp.'}</p>`));
    // HAVEN'S STASH into your pack (world lane 2026-12-28, the classic
    // stashHtml's Take buttons): materials five at a time, a spare tool, a
    // weapon, armor or medicine whole, behind the stash's own gate
    // (havenStoresAccess) and its own weight check in each take.
    const stash = safe(() => (g.havenStoresAccess && g.havenStoresAccess() === 'none') ? [] : g.stashRows(), []) || [];
    if (stash.length) {
      out.push(line('stash', "Haven's stash", stash.slice(0, 3).map(r => r.name).join(', ') + (stash.length > 3 ? '…' : ''), ''));
      const KIND = { tool: 'Spare tool', weapon: 'The armory', armor: 'The armor pile', medicine: 'The pharmacy' };
      if (ui.open === 'stash') out.push(panel('stash', `<div class="pl-choices">${stash.map(r => r.kind === 'mat'
        ? btn(`data-pk-stash="mat:${esc(r.id)}"`, `Take ${Math.min(5, r.n)} ${esc(r.name).toLowerCase()}`, `${r.n} in the stash`)
        : btn(`data-pk-stash="${r.kind}:${esc(r.id)}"`, `Take the ${esc(r.name)}${r.n > 1 ? ' ×' + r.n : ''}`, KIND[r.kind] + (r.doses != null ? ` · ${r.doses} dose${r.doses === 1 ? '' : 's'}` : ''))).join('')}</div>`));
    }
    // The pantry into your pack: at Haven, or wherever the System brings it.
    const pr = safe(() => g.pantryTakeRead ? g.pantryTakeRead() : null, null);
    if (pr) {
      const prWords = pr.ok ? [pr.water ? pr.water.units + ' L water' : ''].concat(pr.rows.slice(0, 2).map(x => x.name)).filter(Boolean).join(', ') + (pr.rows.length > 2 ? '…' : '') : 'Not yours to take';
      out.push(line('pantry', 'The pantry', prWords || 'Nothing you know', ''));
      if (ui.open === 'pantry') out.push(panel('pantry', pantryPanel(pr)));
    }
    const body = out.join('');
    const loose = ui.said && !ui.placed ? said : '';
    const s = g.status() || {};
    const kg = s.carryKg != null ? Math.round(s.carryKg * 10) / 10 : null, cap = safe(() => Math.round(g.carryCapacity() * 10) / 10, null);
    return `<div class="pl pl-evening pl-fire pl-pack">
      <div class="pl-pad">
        <div class="pf-head"><h1>Pack</h1><span>${esc(`${s.invCount || 0} ${s.invCount === 1 ? 'item' : 'items'}${kg != null ? ` · ${kg}${cap ? ' of ' + cap : ''} kg` : ''}`)}</span></div>
        ${loose}
        <div class="pf-lines" id="pf-lines">${body}</div>
        <div class="pf-foot"><button type="button" class="pl-primary" data-pk="close">Back to the day</button></div>
      </div>${kit && kit.menuSheet ? kit.menuSheet() : ''}</div>`;
  }
  function wire(root, kit) {
    const rr = () => kit.rerender();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => { el.onclick = (ev) => { ev.preventDefault(); fn(el); }; });
    const PLui = () => (S.PlayLoop && S.PlayLoop.ui) || {};
    on('[data-pk-line]', el => { const id = el.dataset.pkLine; ui.open = ui.open === id ? null : id; ui.item = null; ui.sub = null; ui.pick = null; ui.take = null; if (ui.saidLine !== ui.open) ui.said = null; rr(); });
    on('[data-pk-stash]', el => {
      const [k, ...rest] = el.dataset.pkStash.split(':'), id = rest.join(':'), g = G();
      const TAKE = { mat: () => g.takeMaterial(id, 5), tool: () => g.takeTool(id), weapon: () => g.takeWeapon(id), armor: () => g.takeArmor(id), medicine: () => g.takeMedicine(id) };
      if (TAKE[k]) run(TAKE[k], 'Taken.');
      rr();
    });
    on('[data-pk-item]', el => { ui.item = +el.dataset.pkItem; ui.sub = null; ui.said = null; rr(); });
    on('[data-pk="back"]', () => { if (ui.take != null) ui.take = null; else if (ui.sub) { ui.sub = null; ui.pick = null; } else ui.item = null; rr(); });
    on('[data-pk="close"]', () => { close(PLui()); rr(); });
    on('[data-pk-take]', el => { ui.take = el.dataset.pkTake; ui.takeName = el.querySelector('span') ? el.querySelector('span').textContent : null; ui.n = 1; ui.said = null; rr(); });
    on('[data-pk="tminus"]', () => { ui.n = Math.max(1, ui.n - 1); rr(); });
    on('[data-pk="tplus"]', () => { ui.n = ui.n + 1; rr(); });
    on('[data-pk="tall"]', el => { ui.n = Math.max(1, +el.dataset.fit || 1); rr(); });
    on('[data-pk="tconfirm"]', () => { const k = ui.take, n = ui.n, nm = ui.takeName; ui.take = null; if (k == null) return rr(); run(() => G().pantryTakeDo(k, n, nm), null); rr(); });
    on('[data-pk="minus"]', () => { ui.n = Math.max(1, ui.n - 1); rr(); });
    on('[data-pk="plus"]', () => { ui.n = ui.n + 1; rr(); });
    on('[data-pk="all"]', () => {
      const p = ui.pick; if (!p) return;
      if (ui.sub === 'eat') ui.n = (inv()[p.idx] || {}).units || 1;
      else { const c = safe(() => G().pantryDonationOptions(p.idx), null); if (c && c.ok) ui.n = c.maxUnits; }
      rr();
    });
    on('[data-pk="confirm"]', () => {
      const p = ui.pick, n = ui.n, eat = ui.sub === 'eat';
      ui.sub = null; ui.pick = null;
      if (!p) return rr();
      run(() => {
        if (!stepCurrent(p)) return { ok: false, why: 'The food or your situation changed. Choose again.' };
        return eat ? G().eatPortions(p.idx, n) : G().donateToPantry(p.idx, n);
      }, null);
      ui.item = inv()[p.idx] ? p.idx : null; rr();
    });
    on('[data-pk-v]', el => {
      const k = el.dataset.pkV, idx = ui.item, it = inv()[idx];
      if (!it) { ui.item = null; return rr(); }
      if ((k === 'eat' && (it.units || 1) > 1 && !safe(() => G().inCombat(), false)) || k === 'donate') {
        ui.sub = k; ui.n = 1; ui.pick = { idx, item: it, sig: JSON.stringify(it) }; ui.said = null; return rr();
      }
      // Wear goes through the same feedback and save as every other verb: a
      // worn keepsake must still be worn after a reload and Continue.
      if (k === 'wearacc') run(() => G().equipAccessory(idx), 'Worn.');
      else if (DO[k]) { const [fn, ok] = DO[k](idx, el.dataset.vid); run(fn, ok); }
      // The item may be gone or moved (eaten, left, worn): close it when its row changed.
      if (inv()[idx] !== it) ui.item = null;
      rr();
    });
    on('[data-pk-w]', el => { const k = el.dataset.pkW; run(k === 'drink' ? () => G().doAction('drink') : k === 'pour' ? () => G().pourWater() : () => G().filterWater(), k === 'drink' ? 'Drank.' : k === 'pour' ? 'Poured out.' : 'Filtered.'); rr(); });
    on('[data-pk-off]', el => { run(() => G().unequip(el.dataset.pkOff), 'Taken off.'); rr(); });
    on('[data-pk-chan]', el => { run(() => G().channelSentiment(el.dataset.pkChan), 'Channeled.'); rr(); });
    on('[data-pk-set]', el => { run(() => G().setTrap(el.dataset.pkSet), 'Trap set.'); rr(); });
    on('[data-pk-aff]', el => { ui.saidLine = 'unwell'; run(() => G().afflictionDo(el.dataset.pkAff), 'Done.'); rr(); });
    on('[data-pk-craft]', el => { run(() => G().craft(el.dataset.pkCraft), 'Crafted.'); rr(); });
    // A body's things: each through bodyDo, with the pack's own feedback.
    const bodyRun = (verb, idx) => run(() => { const r = G().bodyDo(ui.body, verb, idx); if (r && r.ok === false && r.why) G().say(r.why); return r; }, null);
    on('[data-pkb="all"]', () => { bodyRun('takeall'); ui.item = null; rr(); });
    on('[data-pkb-item]', el => { ui.item = +el.dataset.pkbItem; ui.said = null; rr(); });
    on('[data-pkb-v]', el => {
      const v = el.dataset.pkbV, idx = ui.item;
      // Through run, so the press settles; the item closes when it is gone or left.
      run(() => { const r = G().bodyDo(ui.body, v, idx); if (r && r.ok === false && r.why) G().say(r.why); return r; }, null);
      if (!safe(() => G().bodyItems(ui.body).some(r => r.idx === idx), false) || v === 'leave') ui.item = null;
      rr();
    });
  }
  S.PlayLoopPack = { ui, open, openBody, close, takes, screen, wire, lines, verbs };
})();
