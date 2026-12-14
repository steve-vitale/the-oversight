/* Seasons UI: one phone screen. The engine owns every rule; this file only shows
 * the one decision that's pending and passes the tap back. Saves after every tap. */
(function () {
  'use strict';
  const S = window.Seasons, C = S.content;
  const SAVE = 'oversight.seasons.save.v1', META = 'oversight.seasons.meta.v1';
  const $app = document.getElementById('app');
  let st = null, tab = 'play', lastSeen = 0, happened = [], error = null;

  // ---------- storage (never fatal) ----------
  function load(k) { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { console.warn('load failed', k, e); return null; } }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('save failed', k, e); } }
  function meta() { return load(META) || { runs: 0, wins: 0, codex: {} }; }
  function saveRun() {
    if (!st) return;
    if (st.over) {
      if (!st.metaDone) { store(META, S.show.mergeMeta(meta(), st)); st.metaDone = true; }
      store(SAVE, null);
      return;
    }
    try { localStorage.setItem(SAVE, S.core.serialize(st)); } catch (e) { console.warn('autosave failed', e); }
  }

  // ---------- helpers ----------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const W = S.world, B = S.build;
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  const seasonName = id => cap(String(id).replace('_', ' '));

  function begin(opts) {
    const m = meta();
    st = S.setup.newRun(opts, m);
    tab = 'play'; lastSeen = st.feedSeq || 0; happened = []; error = null;
    saveRun(); render();
  }
  function tap(id) {
    if (!st || st.over) return;
    const before = st.feedSeq || 0;
    try { st = S.core.act(st, id); error = null; }
    catch (e) { error = e.message; console.error(e); render(); return; }
    happened = st.feed.filter(f => f.n > before && f.tone !== 'host');
    lastSeen = st.feedSeq;
    saveRun(); render();
    const opts = document.querySelector('.opts'); if (opts) opts.scrollTop = 0;
  }

  // ---------- title ----------
  function title() {
    const m = meta(), saved = load(SAVE) ? true : false;
    const codexN = Object.values(m.codex || {}).reduce((a, x) => a + Object.keys(x).length, 0);
    const today = new Date().toISOString().slice(0, 10);
    $app.innerHTML = `<div id="main" style="grid-row:1/-1"><div class="title">
      <div class="logo">THE OVERSIGHT<span>SEASONS</span></div>
      <p class="sub">The aliens made survival a TV show. Keep your village alive, read the monsters, build a power, and earn humanity a seat at the Table.</p>
      ${saved ? `<button class="big hot" data-go="continue"><b>Continue</b><small>Pick up exactly where you left off.</small></button>` : ''}
      <button class="big ${saved ? '' : 'hot'}" data-go="pilot"><b>Pilot</b><small>One Episode, 5 days, about 5 minutes. Get picked up or cancelled.</small></button>
      <button class="big" data-go="season"><b>New Season</b><small>4 Episodes, 20 days, about 30 minutes. The Finale, then the Table.</small></button>
      <button class="big" data-go="daily"><b>Daily Season</b><small>Today's seed (${today}). Same start for everyone.</small></button>
      <ul class="how">
        <li>Every tap is a decision. Nothing to grind.</li>
        <li>Monsters show a tell. Answer it perfectly and you counter for free and leave it open.</li>
        <li>Food is power: spend meals on Fuel, on HP, or on your people.</li>
        <li>Perfect answers fill your Codex, and the Codex carries to every future Season.</li>
      </ul>
      <p class="sub">Seasons played ${m.runs || 0} · won ${m.wins || 0} · Codex ${codexN} entries${m.bestTier != null && m.bestTier >= 0 ? ' · best: ' + S.show.TIERS[m.bestTier] : ''}</p>
    </div></div>`;
    $app.onclick = e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      const go = b.dataset.go;
      if (go === 'continue') {
        try { st = S.core.deserialize(localStorage.getItem(SAVE)); lastSeen = st.feedSeq || 0; happened = st.feed.slice(-4).filter(f => f.tone !== 'host'); tab = 'play'; render(); }
        catch (err) { alert(err.message); store(SAVE, null); title(); }
      } else if (go === 'pilot') begin({ mode: 'pilot' });
      else if (go === 'season') begin({ mode: 'season' });
      else if (go === 'daily') begin({ mode: 'season', seed: 'daily-' + today });
    };
  }

  // ---------- frame ----------
  function hud() {
    const y = st.you;
    if (!y) return `<div id="hud"><div class="day">Day 1<small>${st.mode === 'pilot' ? 'Pilot' : 'Season'}</small></div></div>`;
    const hm = B.hpMax(st), fm = B.fuelMax(st), mouths = W.mouths(st), s = W.seasonOf(st);
    const lowHp = y.hp < hm * 0.3 ? ' low' : '', lowFood = st.stores < mouths ? ' low' : '';
    return `<div id="hud">
      <div class="day">Day ${st.day}/${st.lastDay}<small>Ep ${st.ep} · ${seasonName(s.id)}${W.isBoss(st) ? ' ☠' : ''}</small></div>
      <div class="m hp${lowHp}" title="HP"><b>${Math.max(0, y.hp)}</b>❤ /${hm}</div>
      <div class="m fuel" title="Fuel: food burned for powers"><b>${y.fuel}</b>⚡ /${fm}</div>
      <div class="m food${lowFood}" title="Meals in stores / mouths to feed"><b>${st.stores}</b>🍖 /${mouths}</div>
      <div class="m lvl" title="Level"><b>${y.lvl}</b>Lvl${y.cls ? '★' : ''}${y.asc ? '✨' : ''}</div>
      <div class="m fav" title="Sponsor Favor"><b>${st.favor}</b>Favor</div>
    </div>`;
  }
  function hostLine() { return `<div id="host"><b>THE SYSTEM</b>${esc(st.host)}</div>`; }
  function nav() {
    const t = (id, l) => `<button data-tab="${id}" class="${tab === id ? 'on' : ''}">${l}</button>`;
    return `<nav id="nav">${t('play', '▶ Play')}${t('village', '👥 Village')}${t('build', '⭐ Build')}${t('codex', '📖 Codex')}</nav>`;
  }

  function render() {
    if (!st) return title();
    if (st.over) return end();
    let main;
    if (tab === 'village') main = village();
    else if (tab === 'build') main = build();
    else if (tab === 'codex') main = codex();
    else main = play();
    $app.innerHTML = hud() + hostLine() + `<div id="main" class="${tab === 'play' ? 'play' : ''}">${main}</div>` + nav();
    $app.onclick = onClick;
    const h = document.querySelector('.happen'); if (h) h.scrollTop = h.scrollHeight;
  }
  function onClick(e) {
    const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; render(); return; }
    const o = e.target.closest('[data-opt]'); if (o && !o.disabled) { tap(o.dataset.opt); return; }
    const p = e.target.closest('[data-post]');
    if (p) { try { st = W.setPost(st, p.dataset.pid, p.dataset.post); saveRun(); } catch (err) { error = err.message; } render(); return; }
    const q = e.target.closest('[data-quit]'); if (q) { if (confirm('Leave this Season? It stays saved; Continue picks it up.')) { st = null; title(); } }
  }

  // ---------- play ----------
  function play() {
    const d = st.decision;
    const opts = S.core.options(st);
    const ctx = context(d, opts);
    const hap = happened.length ? `<div class="happen">${happened.slice(-8).map(f => `<div class="t-${f.tone}">${esc(f.text)}</div>`).join('')}</div>` : '';
    const err = error ? `<div class="happen"><div class="t-death">${esc(error)}</div></div>` : '';
    return `<div class="ctx">${ctx}</div>${hap}${err}<div class="opts">${optionList(d, opts)}</div>`;
  }

  function optBtn(o, extra) {
    const extraTags = o.stats ? ['Body ' + o.stats.body, 'Wits ' + o.stats.wits, 'Nerve ' + o.stats.nerve, 'leans ' + C.paths[o.lean].name] : [];
    const tags = (o.tags || []).concat(extraTags).map(t => `<span class="tag ${/RARE|payoff/.test(t) ? 'g' : /completes/.test(t) ? 'ok' : ''}">${esc(t)}</span>`).join('');
    const detail = o.disabled ? o.disabled : o.detail;
    return `<button class="opt ${o.minor ? 'minor' : ''} ${extra || ''}" data-opt="${esc(o.id)}" ${o.disabled ? 'disabled' : ''}>
      <div class="l">${esc(o.label)}</div>${detail ? `<div class="d">${esc(detail)}</div>` : ''}${tags ? `<div class="tags">${tags}</div>` : ''}</button>`;
  }

  function optionList(d, opts) {
    if (d.kind === 'card') {
      return opts.map(o => {
        if (!o.card) return optBtn(o);
        const c = o.card, tags = [];
        if (c.meals) tags.push(`<span class="tag f">🍖 ${c.meals[0]}–${c.meals[1]}</span>`);
        if (c.xp) tags.push(`<span class="tag b">+${c.xp} XP</span>`);
        if (c.fight) tags.push(`<span class="tag r">⚔ ${esc(c.fightName)}${c.danger ? ' · danger ' + c.danger : ''}</span>`);
        if (c.predator) tags.push(`<span class="tag r">predator</span>`);
        return `<button class="opt" data-opt="${o.id}"><div class="l">${esc(o.label)}</div><div class="d">${esc(c.note)}</div><div class="tags">${tags.join('')}</div></button>`;
      }).join('');
    }
    if (d.kind === 'fight') {
      const answers = ['strike', 'dodge', 'brace', 'hold', 'shout', 'offer', 'read'];
      const shown = S.combat.shownAnswer(st);
      const hint = shown && shown.answer;
      const a = opts.filter(o => answers.includes(o.id)), rest = opts.filter(o => !answers.includes(o.id));
      return `<div class="grid">${a.map(o => optBtn(o, o.id === hint ? 'hot' : '')).join('')}</div>${rest.map(o => optBtn(o, o.verb ? 'hot' : '')).join('')}`;
    }
    return opts.map(o => optBtn(o)).join('');
  }

  function road() {
    if (!st.road || !st.road.length) return '';
    const hlDay = st.road[st.road.length - 1].day;
    return `<div class="road">${st.road.map(r => {
      const cls = r.day === st.day ? 'now' : r.day < st.day ? 'past' : '';
      const icons = r.hidden && r.day > st.day ? '❔' : r.cards.map(t => W.CARD_INFO[t].icon).join('');
      return `<div class="rd ${cls} ${r.day === hlDay ? 'hl' : ''}"><i>${icons}</i>D${r.day}${r.day === hlDay ? ' 🎬' : ''}</div>`;
    }).join('')}</div>`;
  }

  function context(d, opts) {
    const k = d.kind;
    if (k === 'contestant') return `<h2>Pick your contestant</h2><p class="sub">You'll play as them. ${st.people.length} neighbours are counting on you. The paths airing this Season: ${st.aired.map(p => C.paths[p].name).join(', ')}.</p>`;
    if (k === 'card') {
      const hl = C.monsters.find(m => m.id === st.headliner.id);
      const raid = st.raid && st.raid.tonight ? `<span class="warn">Raid tonight: strength ${st.raid.lo === st.raid.hi ? st.raid.lo : st.raid.lo + '–' + st.raid.hi}</span> vs your guard line <b>${W.guardLine(st)}</b>.` : `No raid sign. Guard line <b>${W.guardLine(st)}</b>.`;
      const comp = st.companion ? st.people.find(p => p.id === st.companion) : null;
      return `${road()}<div class="line">${st.slot === 'am' ? 'Morning' : 'Afternoon'} · ${raid}</div>
        <div class="line">Headliner day ${st.road[st.road.length - 1].day}: <b>${esc(hl.emoji + ' ' + hl.name)}</b> (${hl.attacks.filter(a => a.dmg).slice(0, st.headliner.tells).map(a => esc(a.name) + ' → ' + (S.combat.ANSWER_NAME[a.answer] || 'brace it')).join(', ')}; Scout cards reveal more)${comp ? ` · With you: <b>${esc(comp.name)}</b> (${esc(comp.skills.join(', '))}) <span class="sub">${esc(W.companionCost(st, comp.id))}</span>` : ' · Going alone'}</div>`;
    }
    if (k === 'fight') return foe();
    if (k === 'stalk') {
      const p = C.regions.find(r => r.id === st.region).prey.find(x => x.id === st.stalk.prey);
      return `<h2>${esc((p.emoji || '🦌') + ' ' + p.name)}</h2><p class="sub">${esc(p.note || p.desc || 'Your quarry.')} ${st.stalk.comp ? 'With ' + esc(st.stalk.comp.name) + '.' : ''}</p>`;
    }
    if (k === 'hunger' || k === 'hungerPick') return `<h2>Not enough to go around</h2><p class="sub">The posts brought in ${st.night ? st.night.income : 0}. ${d.short} of ${W.mouths(st)} go without tonight. One night: weak. Two: the restless and anxious leave. Three: they die.</p>`;
    if (k === 'supper') return `<h2>Supper</h2><p class="sub">${st.night ? (st.night.income != null ? 'The posts brought in <b>' + st.night.income + '</b>. ' : '') + (st.night.spoiled ? esc(st.night.spoiled) + ' ' : '') + (st.night.skipped ? st.night.skipped.length + ' went without; the rest ate.' : 'All ' + W.mouths(st) + ' ate.') : ''} <b>${st.stores}</b> meals left. Meals are power: burn them for Fuel, heal with them, or keep them against tomorrow. Stores above ${W.mouths(st) * 2} rot.</p>`;
    if (k === 'levelup') return `<h2>Level ${st.you.lvl}</h2><p class="sub">Pick a stat, then a power.</p>`;
    if (k === 'draft') return `<h2>The draft</h2><p class="sub">Three of a path makes a class. A payoff, four of the path and a synergy make a god.</p>`;
    if (k === 'sponsor') return `<h2>Sponsors</h2>`;
    if (k === 'box') return `<h2>🎁 Sponsor box (tier ${d.tier})</h2><p class="sub">More Favor, better boxes.</p>`;
    if (k === 'stranger') { const s = C.survivors.find(x => x.id === d.sid); return `<h2>🚶 ${esc(s.name)}</h2><p class="sub">${s.age}, ${esc(s.job)}. "${esc(s.line)}"</p>`; }
    if (k === 'event') { const ev = S.show.EVENTS.find(e => e.id === d.id); return `<h2>📺 ${esc(ev.name)}</h2><p class="sub">${esc(ev.text)}</p>`; }
    if (k === 'table') { const o = opts[0]; return `<h2>🪑 The Table · beat ${st.table.beat + 1}/3</h2><p class="sub">${esc(o && o.beat)} Seat priced at <b>${S.show.TIERS[st.table.base]}</b>. Failures: ${st.table.fails}/2.</p>`; }
    if (k === 'succession') return `<h2>💀 ${esc(st.deaths[st.deaths.length - 1].name)} is dead</h2><p class="sub">The System keeps the seat warm. Whose eyes do you open?</p>`;
    if (k === 'love') return `<h2>Feed it something you love</h2><p class="sub">It eats a third of itself on what you give. You only get to do this once.</p>`;
    if (k === 'companion') return `<h2>Who comes with you?</h2><p class="sub">A companion's skill helps the card. Their post goes without them today.</p>`;
    return '';
  }

  function foe() {
    const F = st.fight, n = F.next, y = st.you, hm = B.hpMax(st);
    const shown = S.combat.shownAnswer(st);
    const comps = F.companions.map(id => st.people.find(p => p.id === id)).filter(p => p && p.alive && !p.hurt);
    const badge = { known: '📖 ' + shown.text, hunch: '💭 ' + shown.text, unknown: '❓ ' + shown.text, variant: '⚠ ' + shown.text, jab: '👊 ' + shown.text, setup: '⏸ ' + shown.text, retreat: '🏃 ' + shown.text }[shown.kind];
    const kind = F.kind === 'headliner' ? 'HEADLINER · ' : F.kind === 'finale' ? 'FINALE · round ' + (F.round + 1) + '/3 · ' : '';
    return `<div class="foe"><div class="top"><div class="e">${esc(F.foe.emoji)}</div>
      <div><div class="n">${esc(F.foe.name)} <small>${kind}wave ${F.foe.wave}</small></div>
      <div class="bar"><i style="width:${Math.max(0, 100 * F.foe.hp / F.foe.max)}%"></i></div></div>
      <div style="text-align:right;font-size:12px;color:var(--dim)">${Math.max(0, F.foe.hp)}/${F.foe.max}</div></div>
      <div class="tell"><span class="nm">${esc(n.name)}${n.dmg ? ' · ' + n.dmg[0] + '–' + n.dmg[1] : ''}${n.hits === 'burst' ? ' · hits companions' : ''}</span><br>${esc(n.tell)}<br>
      <span class="ans ${shown.kind}">${esc(badge)}</span>${F.open > 0 ? ' <span class="open">⚡ OPENING ×2</span>' : ''}</div>
      <div class="line">You ${Math.max(0, y.hp)}/${hm} ❤ · ${y.fuel} ⚡${comps.length ? ' · Beside you: ' + comps.map(p => esc(p.name.split(' ')[0])).join(', ') : ''}${F.armor ? ' · armor ' + F.armor : ''}${F.bleed ? ' · bleeding ' + F.bleed.n : ''}</div></div>`;
  }

  // ---------- tabs ----------
  function village() {
    const L = W.living(st);
    const postNames = { forage: '🌿 Forage', hunt: '🏹 Hunt', guard: '🛡 Guard', mend: '🩹 Mend' };
    const people = L.map(p => `<div class="person"><div class="nm">${esc(p.name)} <small>${p.age} · ${esc(p.job)} · ${esc(p.temperament)}${p.sharing === 'generous' ? ' · generous' : ''}</small></div>
      <div class="tags"><span class="tag">${esc(p.skills.join(', '))}</span>${p.hurt ? '<span class="tag r">hurt</span>' : ''}${p.hunger ? `<span class="tag r">hungry ×${p.hunger}</span>` : ''}${p.bond ? `<span class="tag g">♥ ${p.bond}</span>` : ''}${p.abil ? `<span class="tag b">${esc(C.abilities[p.abil].name)}</span>` : ''}${W.postYield(st, p) ? '<span class="tag f">+' + W.postYield(st, p).toFixed(1) + ' meals</span>' : ''}</div>
      <div class="posts">${W.POSTS.map(k => `<button data-post="${k}" data-pid="${p.id}" class="${p.post === k ? 'on' : ''}">${postNames[k]}${p.skills.includes(k) ? '★' : ''}</button>`).join('')}</div></div>`).join('');
    const dead = st.deaths.filter(d => !d.you).length, gone = st.people.filter(p => p.left).length;
    return `<h2>Haven</h2><p class="sub">${L.length} people + you. Posts bring in about <b>${W.postsTotal(st).toFixed(1)}</b> of the <b>${W.mouths(st)}</b> meals a night (never more than 70%). Guard line <b>${W.guardLine(st)}</b>. Changing posts costs no time.${dead ? ' ' + dead + ' dead.' : ''}${gone ? ' ' + gone + ' gone.' : ''}</p><div class="list">${people}</div>`;
  }

  function build() {
    const y = st.you; if (!y) return '';
    const counts = {};
    for (const h of y.abilities) { const p = C.abilities[h.id].path; counts[p] = (counts[p] || 0) + 1; }
    const abil = y.abilities.map(h => { const a = C.abilities[h.id], e = B.effectOf(h.id, h.lvl); return `<div class="person"><div class="nm">${esc(a.name)} <small>L${h.lvl} · ${esc(C.paths[a.path].name)}${e.fuel && e.combat ? ' · ' + e.fuel + '⚡' : ''}</small></div><div class="sub" style="margin:2px 0 0">${esc(e.text)}</div></div>`; }).join('') || '<p class="sub">No powers yet. Level up to draft one.</p>';
    const paths = Object.entries(counts).map(([p, n]) => `<span class="tag ${n >= 3 ? 'g' : ''}">${esc(C.paths[p].name)} ${n}/4</span>`).join('');
    const syn = st.synFound.map(id => C.synergies.find(s => s.id === id)).filter(Boolean).map(s => `<span class="tag ok">${esc(s.name)}</span>`).join('') || '<span class="sub">none yet</span>';
    const sp = st.sponsor ? C.sponsors.find(s => s.id === st.sponsor) : null;
    const fc = st.ep >= 4 || st.mode === 'season' && st.day >= 15 ? S.combat.finaleForecast(st) : null;
    const tier = S.show.TIERS[S.show.tierFor(st)];
    const need = B.xpFor(y.lvl + 1), have = y.xp, prev = B.xpFor(y.lvl);
    return `<h2>${esc(y.name)}</h2><p class="sub">${y.age}, ${esc(y.job)}${y.cls ? ' · <b>' + esc(y.cls.name) + '</b>' : ''}${y.asc ? ' · ✨ ' + esc(C.paths[y.asc].god.name) : ''}</p>
      <div class="kv"><span>Level</span><span>${y.lvl} <span class="sub">(${have - prev}/${need - prev} XP)</span></span>
      <span>Body / Wits / Nerve</span><span>${y.body} / ${y.wits} / ${y.nerve}</span>
      <span>Strike</span><span>${B.strike(st)}</span>
      <span>Gear</span><span>${st.gear.map(g => S.show.GEAR[g].name).join(', ') || 'none'}</span>
      <span>Sponsor</span><span>${sp ? esc(sp.name) + ' (' + S.show.sponsorLove(sp).text + ')' : 'none yet'}</span>
      <span>Side</span><span>${st.side > 0 ? 'Light ' + st.side : st.side < 0 ? 'Dark ' + -st.side : 'Neutral'}</span></div>
      <h3>Paths</h3><div class="tags">${paths || '<span class="sub">none yet</span>'}</div>
      <p class="sub">Class: 3 of one path, more than any other. God: that, plus a payoff, 4 of the path and a synergy.</p>
      <h3>Powers</h3><div class="list">${abil}</div>
      <h3>Synergies</h3><div class="tags">${syn}</div>
      ${fc ? `<h3>Finale forecast</h3><p class="sub">The Finale gives you 3 rounds. It will have about <b>${fc.hp}</b> HP. Your three rounds now: about <b>${fc.out}</b>${fc.out < fc.hp ? ` (short by ${fc.hp - fc.out}; an offering takes ${fc.offering})` : ' (enough)'}.</p>` : ''}
      ${st.mode === 'season' ? `<h3>The Table</h3><p class="sub">Your seat today: <b>${tier}</b> (${S.show.score(st)}). People alive ×5, headliners ×8, Favor ÷3, level ×2, class +6, god +20, Codex entries.</p>` : `<h3>Pilot ratings</h3><p class="sub">${(r => 'Now ' + r.total + ' (village ' + r.parts.village + ', reads ' + r.parts.reads + ', larder ' + r.parts.larder + '; the headliner adds 25). ' + S.show.PICKUP + ' gets picked up.')(S.show.pilotRating(st, false))}</p>`}
      <p style="margin-top:14px"><button class="opt minor" data-quit="1"><div class="l">⏏ Back to title (saved)</div></button></p>`;
  }

  function codex() {
    const all = Object.assign({}, meta().codex || {});
    for (const [m, a] of Object.entries(st.codex || {})) all[m] = Object.assign({}, all[m] || {}, a);
    const entries = Object.entries(all).filter(([, a]) => Object.keys(a).length);
    const NAME = S.combat.ANSWER_NAME;
    const rows = entries.map(([mid, atks]) => {
      const m = C.monsters.find(x => x.id === mid); if (!m) return '';
      const known = m.attacks.filter(a => atks[a.name]);
      return `<div class="person"><div class="nm">${esc(m.emoji + ' ' + m.name)} <small>wave ${m.wave} · ${known.length}/${m.attacks.length}</small></div>${known.map(a => `<div class="sub" style="margin:2px 0 0"><b>${esc(a.name)}</b> → ${esc(NAME[a.answer] || a.answer)}</div>`).join('')}</div>`;
    }).join('');
    return `<h2>Codex</h2><p class="sub">Learned only from perfect answers. It carries to every future Season. From Episode 3, a known tell can hide a variant.</p><div class="list">${rows || '<p class="sub">Empty. Answer a tell perfectly to write the first entry.</p>'}</div>`;
  }

  // ---------- end ----------
  function nextTime(o) {
    const c = o.cause || '';
    if (c === 'the Finale') return 'The Finale is a three-round damage check. From day 15 the Build tab forecasts its HP against your output: bank Fuel, draft damage, and keep someone (or something) to offer.';
    if (c === 'village lost') return 'A village dies of hunger and raids. Keep posts staffed (Village tab), take a food card when stores dip under the mouths, and counter raids the morning they are forecast.';
    if (c === 'the Table') return 'The Table plays your build. A class or a god gives the strongest answers; Nerve, Favor and a clear side (light or dark) open the others.';
    if (c === 'the headliner') return 'Scout cards reveal the headliner\'s tells before day 5. A perfect answer counters and opens it up.';
    if (c === 'low ratings') return 'Ratings come from keeping everyone, beating the headliner, perfect reads and a full larder.';
    return 'Read the tell before you swing: a perfect answer counters for free and leaves it open.';
  }
  function end() {
    saveRun();
    const o = st.over, y = st.you;
    const pilot = st.mode === 'pilot';
    const head = o.won ? (pilot ? 'PICKED UP' : o.tier) : (pilot ? 'CANCELLED' : 'SEASON OVER');
    const lines = st.feed.slice(-6).filter(f => f.tone !== 'host').map(f => `<div class="t-${f.tone}">${esc(f.text)}</div>`).join('');
    $app.innerHTML = `<div id="main" style="grid-row:1/-1"><div class="title">
      <div class="verdict ${o.won ? 'win' : 'lose'}">${esc(head)}</div>
      <p>${esc(o.text)}</p>
      <div class="kv"><span>Day</span><span>${o.day} of ${st.lastDay}</span><span>You</span><span>${y ? esc(y.name) + ', level ' + y.lvl + (y.cls ? ', ' + esc(y.cls.name) : '') + (y.asc ? ', ✨ ' + esc(C.paths[y.asc].god.name) : '') : ''}</span>
      <span>Haven</span><span>${o.alive} alive · ${st.deaths.filter(d => !d.you).length} dead</span><span>Side</span><span>${o.side || ''}</span>
      <span>New Codex</span><span>${st.codexNew} entries (kept)</span><span>Taps</span><span>${st.telemetry.taps}</span></div>
      <div class="happen" style="max-height:none">${lines}</div>
      ${o.won ? '' : `<p class="sub">💡 ${esc(nextTime(o))}</p>`}
      ${pilot && o.won ? `<button class="big hot" data-go="renew"><b>Air the Season</b><small>Keep this village and this contestant: 15 more days, then the Finale and the Table.</small></button>` : ''}
      <button class="big ${pilot && o.won ? '' : 'hot'}" data-go="again"><b>${pilot ? 'Another Pilot' : 'Another Season'}</b><small>New village, new paths on air. Your Codex comes with you.</small></button>
      <button class="big" data-go="title"><b>Title</b></button></div></div>`;
    $app.onclick = e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      if (b.dataset.go === 'renew') { try { st = S.show.renew(st); happened = []; tab = 'play'; saveRun(); render(); } catch (err) { alert(err.message); } return; }
      if (b.dataset.go === 'again') begin({ mode: st.mode });
      else { st = null; title(); }
    };
  }

  window.addEventListener('error', e => { error = e.message; });
  try {
    if (load(SAVE)) title(); else title();
  } catch (e) { $app.textContent = 'Could not start: ' + e.message; console.error(e); }
  window.__seasons = { get state() { return st; }, tap, begin };
})();
