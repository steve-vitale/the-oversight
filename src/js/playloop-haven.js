// @ontology
// system: playloop-haven
// description: The play loop's Haven, its people and the wild's snares and stashes, drawn as the play loop's own cards (ledger C8, C12, C13). Evening at Haven: what Haven is waiting on you for, one decision at a time (havenAsks); Haven's people tonight and what you can do with each, the conversation itself, a use-name, and the whole fire (feast, graves, shelter, the realm's links, backing someone for the Table). The Table's own sitting (the seat, the doors, the finals) as a play-loop screen. On a place: set a snare, bury or dig up a stash, empty another haven's snare. On the dawn map: every snare you have seen and your stashes. DOM only: in node it does nothing; the engine is havenLife.js and fieldStores.js.
// provides:
//   - Scattering.PlayLoopHaven.eveningCard(st) -> the evening's Haven card, or '' (an ask, the people list, a person, a conversation, a naming)
//   - Scattering.PlayLoopHaven.peopleRow() -> the evening's "Haven's people" choice
//   - Scattering.PlayLoopHaven.askPanel(a) / peoplePanel(roads, fireRows) / gatherRows(rows) / peopleOpen() / asideTonight(id) -> the evening fire's panels: one ask with every choice and Not now; Haven's people with each person's word on their own road on their row, then the fire's rows (a person, a talk or a naming open in place); a line's rows
//   - Scattering.PlayLoopHaven.saidHere(text, stamp) -> true when what a press on the people line said is placed in full: on the open person's card and their row tonight, or under the list (false in a talk)
//   - Scattering.PlayLoopHaven.tableScreen(st) -> the Table's sitting as a full play-loop screen while the Table waits on a choice, or ''
//   - Scattering.PlayLoopHaven.drawsTable() -> true while the play loop draws the Table (app.js then opens no Table sheet)
//   - Scattering.PlayLoopHaven.placeRows() -> the place screen's snare and stash choices
//   - Scattering.PlayLoopHaven.placeRowsSplit() -> {top, later}: setting a held snare, digging your stash and an open bury list on top; the rest under "More here"
//   - Scattering.PlayLoopHaven.mapMarks(known) -> SVG marks for snares and stashes on the dawn map
//   - Scattering.PlayLoopHaven.growthLines() -> Haven's growth (havenGrowthMeter) as one Stores panel line: now, the next step's room and needs
//   - Scattering.PlayLoopHaven.rosterSheet() -> the System's villager roster (officeRosterHTML) as the menu's People sheet
//   - Scattering.PlayLoopHaven.wire(root, h) -> wires this file's buttons (h: {rerender})
//   - Scattering.PlayLoopHaven.ui -> this file's screen state
// rules:
//   - table_said: the Table's screen leads with every line said since the last press (Game.playLines, counted shown through playShow), as the classic sheet's log did: what an answer did is read before the next choice (code: tableScreen)
//   - one_screen: one decision at a time; long lists (people, replies, the Table's prompt) are opened lists that scroll inside their card (DIRECTIVES, PHONE-FRAME) (code: askCard, listCard, talkCard, tableScreen)
//   - real_engine: every press calls Game.havenAnswer / havenPersonDo / havenTalkReply / havenGatherDo / fieldStoreDo / chooseTableOption, which run the game's own functions (code: wire)
//   - classic_reachable: "Everyone at Haven" stays at the foot of the people list (code: listCard)
// consumes:
//   - Game.havenAsks/havenAnswer/havenPeople/havenPersonActs/havenPersonDo/havenTalkState/havenTalkReply/havenTalkEnd/havenGatherings/havenGatherDo (havenLife.js)
//   - Game.fieldStoreActions/fieldStoreBuryOptions/fieldStoreDo/snaresOnMap (fieldStores.js), Game.fieldChoices (fieldChoices.js: its snare row replaces ours)
//   - Game.chooseTableOption, Game.tablePreview, state.scholar.tableChoices (table.js), Scattering.PlayLoop.ui (playloop.js)
//   - Game.awayMembers/memberBenefits/mshipState (membership.js: away on Haven's business; loaned, awayParties, woundedUntil), Game._otherVillage/_ovName (hierarchy.js)
//   - state.village.away {purpose, role, asked, saidBack}, Game.tripBackWord (villager-objectives.js: who is out, and what was heard at the door), Game.occupationLabel (journal.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const PLui = () => (S.PlayLoop && S.PlayLoop.ui) || {};
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const day = () => (G().state.scholar || {}).day || 1;

  const ui = {
    open: null,      // null | 'list' | 'person' | 'sub' | 'know' (what you know of them) | 'talk' | 'name' | 'bury' | 'feast' (the feast card, opened from feastFrom)
    vid: null,       // the person open
    sub: null,       // the person's act whose list is open (give, ask, askabout, comfort)
    page: 0,         // the conversation's reply page
    more: false,     // an ask's full list of choices is open
    aside: {},       // asks put aside: {askId: day}
    result: null,    // what the last press did, said on the card
    hist: false,     // the talk's whole history is open (What was said)
    said: {},        // what each person said back to a press tonight: {vid: {day, text}}
    saidStamp: null, // the press whose words are placed already
    think: null,     // they are weighing their answer: {vid, from, tok} (convoHesitationMs)
  };

  const btn = (attrs, label, sub, cls) => `<button type="button" class="pl-choice${cls ? ' ' + cls : ''}" ${attrs}><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const choiceBtn = (attrs, c) => btn(attrs + (c.ok === false ? ' disabled' : ''), c.label, c.ok === false ? (c.why || c.sub) : c.sub, c.ok === false ? 'dim' : (c.risky ? 'risky' : ''));
  const foot = (left, right) => `<div class="pl-foot-row">${left || '<span></span>'}${right || '<span></span>'}</div>`;

  function mark() { const log = G().log || []; PLui().mark = { at: log.length ? log[log.length - 1] : null }; PLui().msg = null; }

  // ---------- what Haven is waiting on ----------
  function asks() {
    let list = [];
    try { list = G().havenAsks() || []; } catch (e) { console.warn('[playloop-haven] asks', e); }
    return list.filter(a => ui.aside[a.id] !== day());
  }
  function askCard() {
    const a = asks()[0];
    if (!a) return '';
    const open = a.choices.filter(c => c.ok !== false), shut = a.choices.filter(c => c.ok === false);
    const all = open.concat(shut);
    const top = ui.more ? all : all.slice(0, 3);
    const rest = all.length - 3;
    const more = rest > 0 ? `<button type="button" class="pl-text left" data-plh="ask-more">${ui.more ? 'Fewer' : `More choices (${rest})`}</button>` : '';
    return `<div class="pl-card pl-decision pl-ask" data-ask="${esc(a.id)}"><div class="pl-eyebrow">${esc(a.eyebrow)}</div>
      <div class="pl-body"><p>${esc(a.text)}</p></div>
      <div class="pl-choices${ui.more ? ' scroll' : ''}">${top.map(c => choiceBtn(`data-plh-ask="${esc(a.id)}" data-c="${esc(c.id)}"`, c)).join('')}</div>
      ${foot(more, `<button type="button" class="pl-text" data-plh-later="${esc(a.id)}">Not now</button>`)}</div>`;
  }

  // ---------- Haven's people ----------
  function listCard() {
    const g = G();
    let people = [], gather = [];
    try { people = g.havenPeople(); } catch (e) { console.warn('[playloop-haven] people', e); }
    try { gather = g.havenGatherings(); } catch (e) { console.warn('[playloop-haven] gatherings', e); }
    // The fire's own gatherings first, then the links, the neighbours, the
    // ladder and the relay, each under its own small heading.
    const HEAD = { table: 'The Table', titan: 'The titan', wave: 'The show', fire: 'The fire', links: 'The links', neighbours: 'The neighbours', standing: 'Standing', relay: 'The relay' };
    // The Table and a titan come first, above the people: they are the
    // run's standing choices (Steve 2026-12-17: the Table is "an option in
    // haven once unlocked", never an evening ask).
    const rows = [];
    const group = grp => {
      const xs = gather.filter(x => (x.group || 'fire') === grp);
      if (!xs.length) return;
      rows.push(`<p class="pl-group">${HEAD[grp]}</p>`);
      for (const x of xs) rows.push(choiceBtn(`data-plh-gather="${esc(x.id)}"`, x));
    };
    const FIRST = ['table', 'titan', 'wave'];
    for (const grp of FIRST) group(grp);
    if (rows.length && people.length) rows.push('<p class="pl-group">At the fire</p>');
    for (const p of people) rows.push(btn(`data-plh-person="${esc(p.vid)}"`, p.name, p.line || p.tone));
    // Who is out on their own business (villager-objectives.js: the trip
    // each set off on). Haven sees who is gone; what for and when they mean
    // to be back is known only when someone heard it at the door (saidBack,
    // tripBackWord): if you don't know, it doesn't show. A trip they chose
    // is their own errand; one you asked for is said as yours.
    const out = outHTML(g);
    if (out) rows.push(out);
    for (const grp of Object.keys(HEAD)) if (!FIRST.includes(grp)) group(grp);
    return `<div class="pl-card pl-decision pl-people"><div class="pl-eyebrow">Haven tonight · ${people.length} here</div>
      ${ui.result ? `<p class="pl-result">${esc(ui.result)}</p>` : ''}
      <div class="pl-choices scroll">${rows.join('') || '<p>Nobody is at the fire tonight.</p>'}</div>
      ${foot('<button type="button" class="pl-text left" data-pl="classic">Everyone at Haven</button>', '<button type="button" class="pl-text" data-plh="close">Close</button>')}</div>`;
  }
  const OUT_DOING = { forage: 'foraging', water: 'fetching water', traps: 'at the traps', visit: 'visiting', guard: 'keeping someone safe out there', hunt: 'hunting', explore: 'exploring', seek: 'looking for someone', haul: 'hauling', expedition: 'on an expedition' };
  const OUT_ROLE = { gather: 'foraging', hunt: 'hunting', fish: 'fishing' };
  // Who is out (villager-objectives.js: the trip each set off on), in a line
  // or two under the people at the fire, grouped by what was heard of it.
  // Haven sees who is gone; what for, whose idea and when they mean to be
  // back is said only when someone heard it at the door (away.saidBack, the
  // engine's tripBackWord): if you don't know, it doesn't show. Names Haven
  // knows, up to three a line; strangers are counted (the feast card's way).
  function outLines(g) {
    const groups = [], at = {};
    try {
      const v = (g.state && g.state.village) || {}, away = v.away || {};
      const now = ((g.state.scholar || {}).day || 0) * 4 + (g.dayPart || 0);
      for (const vid of (v.roster || [])) {
        const a = away[vid];
        if (!a || vid === g.villagerId) continue;
        const p = g.getPerson ? g.getPerson(vid) : null;
        if (p && p.dead) continue;
        let nm = String((g.displayName ? g.displayName(vid) : vid) || vid);
        const stranger = /^(A|An|The|Someone)\b/.test(nm);
        if (!stranger) nm = nm.split(' ')[0];
        let key = '', doing = '', whose = '', back = '';
        if (a.saidBack != null) {
          doing = (a.role && OUT_ROLE[a.role]) || OUT_DOING[a.purpose] || 'out';
          whose = a.asked ? 'asked' : 'own';
          back = a.saidBack < now ? 'meant to be back by now' : `back ${g.tripBackWord(a.saidBack)}`;
          key = whose + '|' + back;
        }
        if (!(key in at)) { at[key] = groups.length; groups.push({ key, whose, back, doings: [], vids: [] }); }
        const gr = groups[at[key]];
        gr.vids.push(vid);
        let d = gr.doings.find(x => x.doing === doing);
        if (!d) gr.doings.push(d = { doing, known: [], strangers: 0 });
        if (stranger) d.strangers++; else d.known.push(nm);
      }
      // Away on Haven's own business (membership.js awayMembers): a speaker
      // lent to another fire, a party Haven sent, someone healing from a
      // raid, an expedition. Haven sent them, so where and for how long is
      // known; said in the same paragraph, never a row of its own.
      const listed = {};
      for (const gr of groups) for (const id of gr.vids) listed[id] = 1;
      const m = g.mshipState ? g.mshipState() : null, day = (g.state.scholar || {}).day || 0;
      const where = to => { if (!to) return ''; if (g._otherVillage && g._otherVillage(to)) return g._ovName(to); return typeof to === 'string' && !/^[a-z]+_\w+$/.test(to) ? to : ''; };
      const PARTY = { raid: w => w ? `with the raid on ${w}` : 'with the raid', defense: w => w ? `defending ${w}` : 'defending a neighbour', trade: w => w ? `trading at ${w}` : 'trading', parley: w => w ? `at the parley with ${w}` : 'at a parley' };
      const until = d => { const n = (d || 0) - day; return n <= 1 ? 'back tomorrow' : `back in ${n} days`; };
      for (const vid of (g.awayMembers ? g.awayMembers() : []) || []) {
        if (listed[vid] || vid === g.villagerId) continue;
        const p = g.getPerson ? g.getPerson(vid) : null;
        if (p && p.dead) continue;
        let doing = 'away', back = '';
        const party = ((m && m.awayParties) || []).find(x => day < (x.untilDay || 0) && (x.vids || []).includes(vid));
        if (m && m.loaned && m.loaned.vid === vid && day < (m.loaned.untilDay || 0)) {
          const w = where(m.loaned.to); doing = w ? (/^the /.test(w) ? `sitting with ${w}` : `at ${w}'s fire`) : 'at another fire'; back = until(m.loaned.untilDay);
        } else if (party) {
          const w = where(party.to);
          doing = (PARTY[party.kind] || (x => x ? `with the party to ${x}` : 'with a party'))(w); back = until(party.untilDay);
        } else if (m && m.woundedUntil && (m.woundedUntil[vid] || 0) > day) {
          doing = 'healing from the raid'; back = until(m.woundedUntil[vid]);
        } else doing = 'on an expedition';
        let nm = String((g.displayName ? g.displayName(vid) : vid) || vid);
        const stranger = /^(A|An|The|Someone)\b/.test(nm);
        if (!stranger) nm = nm.split(' ')[0];
        const key = 'haven|' + doing + '|' + back;
        if (!(key in at)) { at[key] = groups.length; groups.push({ key, whose: 'haven', back, doings: [], vids: [] }); }
        const gr = groups[at[key]];
        gr.vids.push(vid);
        let d = gr.doings.find(x => x.doing === doing);
        if (!d) gr.doings.push(d = { doing, known: [], strangers: 0 });
        if (stranger) d.strangers++; else d.known.push(nm);
      }
    } catch (e) { console.warn('[playloop-haven] out', e); }
    const and = xs => xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
    const who = d => {
      const shown = d.known.slice(0, 3), others = d.known.length - shown.length + d.strangers;
      if (!shown.length) return String(others);
      return others ? `${shown.join(', ')} and ${others} ${others === 1 ? 'other' : 'others'}` : and(shown);
    };
    // Their own trips first, then work you asked, then Haven's business,
    // then the unheard.
    const rank = gr => !gr.key ? 3 : gr.whose === 'haven' ? 2 : gr.whose === 'asked' ? 1 : 0;
    groups.sort((x, y) => rank(x) - rank(y));
    return groups.map(gr => ({ vids: gr.vids, whose: gr.key ? gr.whose : '', text: gr.key ? `${and(gr.doings.map(d => `${who(d)} ${d.doing}`))}${gr.back ? ', ' + gr.back : ''}` : who(gr.doings[0]) }));
  }
  // One paragraph: "Out by their own choice: 3 hunting and Vera foraging,
  // back late tonight; 2 fetching water, back by dark. Work you asked: ...
  // Also out: 2." Each clause carries its people (data-plh-out).
  function outHTML(g) {
    const ls = outLines(g);
    if (!ls.length) return '';
    const span = l => `<span data-plh-out="${esc(l.vids.join(' '))}">${esc(l.text)}</span>`;
    const part = (head, xs) => xs.length ? `${head}: ${xs.map(span).join('; ')}.` : '';
    const own = ls.filter(l => l.whose === 'own'), asked = ls.filter(l => l.whose === 'asked'), hv = ls.filter(l => l.whose === 'haven'), un = ls.filter(l => !l.whose);
    const heard = own.length || asked.length || hv.length;
    // What membership keeps for them (memberBenefits), said as people would.
    let fed = '';
    try { const b = hv.length && g.memberBenefits ? g.memberBenefits(hv[0].vids[0]) : []; if ((b || []).some(x => x.key === 'pantry')) fed = ' Haven still feeds them.'; } catch (e) { console.warn('[playloop-haven] benefits', e); }
    const out = [part('Out by their own choice', own), part(own.length ? 'Work you asked' : 'Out on work you asked', asked), hv.length ? part('Away for Haven', hv) + fed : '', part(heard ? 'Also out' : 'Out', un)].filter(Boolean).join(' ');
    return `<p class="pl-trend pl-out">${out}</p>`;
  }
  function personCard() {
    const g = G();
    const p = (g.havenPeople() || []).find(x => x.vid === ui.vid);
    if (!p) { ui.open = 'list'; return listCard(); }
    if (ui.open === 'sub') {
      const act = p.acts.find(a => a.id === ui.sub);
      if (!act || !act.opts) { ui.open = 'person'; return personCard(); }
      return `<div class="pl-card pl-decision pl-person"><div class="pl-eyebrow">${esc(act.label)} · ${esc(p.name)}</div>
        ${act.note ? `<div class="pl-body"><p>${esc(act.note)}</p></div>` : ''}
        <div class="pl-choices scroll">${act.opts.map(o => (o.now
          // what they already do: the state, drawn as text, not a button
          ? `<div class="pl-choice pl-now" data-plh-now="${esc(o.id)}"><span>${esc(o.label)}</span><small>${esc(o.sub)}</small></div>`
          // a choice that opens another act's choices (havenLife behind/opens)
          : o.opens ? choiceBtn(`data-plh-do="${esc(o.opens)}"`, o)
          : choiceBtn(`data-plh-do="${esc(act.id)}" data-arg="${esc(o.id)}"`, o))).join('')}</div>
        ${foot('', '<button type="button" class="pl-text" data-plh="back">Back</button>')}</div>`;
    }
    const shown = p.acts.filter(a => !a.behind);
    const acts = shown.filter(a => a.ok !== false).concat(shown.filter(a => a.ok === false));
    // Their work beside their name once you know it (journal.js
    // occupationLabel, the classic Haven roster's gate: unknown is omitted,
    // an unsure claim keeps its "?").
    let occ = null;
    try { occ = g.occupationLabel ? g.occupationLabel(p.vid) : null; } catch (e) { console.warn('[playloop-haven] occupation', e); }
    return `<div class="pl-card pl-decision pl-person"><div class="pl-eyebrow">${esc(p.name)}${occ ? ' — ' + esc(occ) : ''}${p.tone ? ' · ' + esc(p.tone) : ''}</div>
      <div class="pl-body"><p>${esc(ui.result || (ui.said[p.vid] && ui.said[p.vid].day === day() ? ui.said[p.vid].text : '') || p.line)}</p></div>
      <div class="pl-choices scroll">${acts.map(a => choiceBtn(`data-plh-do="${esc(a.id)}"`, a)).join('')}</div>
      ${foot(talking(p.vid) ? '<button type="button" class="pl-text left" data-plh="talk-back">Back to talking</button>' : '<button type="button" class="pl-text left" data-plh="list">Everyone here</button>', '<button type="button" class="pl-text" data-plh="know">What you know</button><button type="button" class="pl-text" data-plh="close">Close</button>')}</div>`;
  }
  // The System's roster (villager-roster.js officeRosterHTML: the snapshot
  // the hall took, its day said), opened from the menu's People as a sheet,
  // as the classic view opens it as a list; Close returns to the day.
  function rosterSheet() {
    let body = '';
    try { body = G().officeRosterHTML(); } catch (e) { console.warn('[playloop-haven] roster', e); }
    return `<div class="pl-sheet-back" data-pl="menu-x"></div><div class="pl-sheet pl-roster" role="dialog" aria-label="Villager roster">
      <div class="pl-eyebrow">Villager roster</div>
      <div class="pl-body">${body || '<p>No roster yet.</p>'}</div>
      <button type="button" class="pl-text" data-pl="menu-x">Close</button></div>`;
  }
  // Haven's growth (havenGrowth.js havenGrowthMeter, the classic Haven
  // panel's meter, its own words): what Haven is now and its room, what the
  // next step needs against what is stored, and what it would bring.
  function growthLines() {
    let m = null;
    try { m = G().havenGrowthMeter(); } catch (e) { console.warn('[playloop-haven] growth', e); }
    if (!m) return '';
    const n = x => Math.round(x || 0).toLocaleString('en-US');
    const now = `${m.tierName}: room for ${m.cap}.`;
    if (!m.next) return `<p class="pl-trend">${esc(now + ' The full muster. Haven stands complete.')}</p>`;
    // Food bars are calories in the engine; the Stores line above counts
    // food in nights, so say them in nights at the same rate (the pantry
    // over the nights it lasts) and never put a raw kcal figure beside it
    // (lead 2026-12-28). The threshold is the engine's own (b.done).
    let perNight = 0;
    try { const st = G().status(), food = (G().havenStores() || {}).food || 0; if (st && st.pantryDays > 0 && food > 0) perNight = food / st.pantryDays; } catch (e) { console.warn('[playloop-haven] growth rate', e); }
    const nights = d => Math.floor(d) <= 1 ? 'a night' : Math.floor(d) + ' nights';
    const bar = b => {
      if (b.key !== 'food' && b.key !== 'preserved') return `${b.label} ${n(b.have)} of ${n(b.req)}${b.done ? ' ✓' : ''}`;
      if (b.done) return `${b.label} ✓`;
      const more = perNight > 0 ? (b.req - b.have) / perNight : 0;
      return more >= 1 ? `${b.label}: ${nights(more)} more` : `${b.label}: a little more`;
    };
    const need = m.next.bars.map(bar).join(', ');
    // One line: the pantry's choices sit under it and must stay in reach.
    return `<p class="pl-trend pl-growth">${esc(`${now} To grow into ${m.next.name} (room for ${m.next.cap}): ${need}.`)}</p>`;
  }
  // What you know of them (journal.js journalPersonHTML, codex-people.js
  // personDepthHTML): the classic codex's People page for this one person,
  // as far as you know them; opened from their card, read, closed.
  function knowCard() {
    const g = G();
    let page = '';
    try { const e = g.journalPerson(ui.vid); page = g.journalPersonHTML(ui.vid, { e, depth: g.personDepthHTML ? g.personDepthHTML(ui.vid, e) : '' }); } catch (e) { console.warn('[playloop-haven] journal page', e); }
    return `<div class="pl-card pl-decision pl-know"><div class="pl-eyebrow">What you know · ${esc(g.displayName(ui.vid))}</div>
      <div class="pl-body">${page || '<p>Nothing yet.</p>'}</div>
      ${foot('', '<button type="button" class="pl-text" data-plh="back">Back</button>')}</div>`;
  }
  // A talk still open with this person (their card was opened from it).
  function talking(vid) { try { const t = G().havenTalkState(vid); return !!(t && t.active); } catch (e) { console.warn('[playloop-haven] talking', e); return false; } }
  function nameCard() {
    const g = G();
    return `<div class="pl-card pl-decision pl-name"><div class="pl-eyebrow">A name from you · ${esc(g.displayName(ui.vid))}</div>
      <div class="pl-body"><p>${esc(ui.nameNote || "They'll carry it. Their true name stays theirs.")}</p></div>
      <input class="pl-input" id="plh-usename" type="text" maxlength="24" placeholder="What do you call them?" autocomplete="off" autocapitalize="words">
      <div class="pl-choices">${btn('data-plh="name-go"', 'Bestow it', '')}</div>
      ${foot('', '<button type="button" class="pl-text" data-plh="back">Back</button>')}</div>`;
  }
  // The conversation: their last line, your replies three at a time.
  function talkCard() {
    const g = G();
    let t = null;
    try { t = g.havenTalkState(ui.vid); } catch (e) { console.warn('[playloop-haven] talk', e); }
    if (!t || !t.active) { ui.open = 'person'; ui.page = 0; return personCard(); }
    // HESITATION (conversation.js convoHesitationMs, as the classic chat):
    // the turn is already played; what they say back waits a beat shaped by
    // their temper and how well you know each other, a "…" while they
    // think, and the replies come with it.
    const think = ui.think && ui.think.vid === ui.vid ? ui.think : null;
    if (think) {
      const keep = (t.said || []).filter((l, i) => i < think.from || l.who === 'you');
      t = Object.assign({}, t, { said: keep, last: keep.slice(-3), choices: [], line: null });
    }
    // All they have said since you last spoke. A long line is kept in pieces
    // (convoSplitBeats), and the card used to show only the last of them.
    let them = '';
    for (const l of (t.said || t.last).slice().reverse()) {
      if (l.who === 'you' || (them && them.length + l.text.length > 420)) break;
      if (l.who === 'them') them = l.text + (them ? ' ' + them : '');
    }
    const you = t.last.filter(l => l.who === 'you').slice(-1)[0];
    // what you see while they say it (betrayal.js inviteSign), if it came after
    const seen = t.last.slice(-1)[0];
    // Replies a page: 3, fewer when the card's foot would sit under the
    // screen's bottom bar (a long line and two-line replies on a 390x736
    // phone: w10 2026-12-25, "More replies / End it" half covered). wire()
    // measures and steps down; a new line from them starts at 3 again.
    const tkey = ui.vid + ':' + ((t.said || t.last || []).length);
    if (ui.talkKey !== tkey) { ui.talkKey = tkey; ui.talkPer = 3; }
    const per = Math.max(1, ui.talkPer || 3), pages = Math.max(1, Math.ceil(t.choices.length / per));
    if (ui.page >= pages) ui.page = 0;
    const shown = t.choices.slice(ui.page * per, ui.page * per + per);
    const next = pages > 1 && !think ? `<button type="button" class="pl-text left" data-plh="reply-page">More replies (${ui.page + 1}/${pages})</button>` : '';
    // Their name opens what you can do with them (the classic person card) and
    // comes back to the talk; "What was said" shows the whole talk in its own
    // scroll (the classic ▸ history). Pack and talk mock-up, built 2026-12-23.
    const said = (t.said || t.last).map(l => `<p class="${l.who === 'you' ? 'pl-you' : ''}">${esc(l.who === 'you' ? 'You: ' + l.text : l.text)}</p>`).join('');
    return `<div class="pl-card pl-decision pl-talk"><div class="pl-talk-head"><button type="button" class="pl-eyebrow pl-talk-who" data-plh="talk-person">Talking with ${esc(t.name)} ›</button><button type="button" class="pl-text" data-plh="talk-hist">${ui.hist ? 'Now' : 'What was said'}</button></div>
      <div class="pl-body${ui.hist ? ' pl-talk-said' : ''}">${ui.hist ? said : `${you ? `<p class="pl-you">${esc(you.text)}</p>` : ''}${think ? '<p class="pl-thinking" aria-label="thinking">…</p>' : `<p>${esc(them || t.line || '…')}</p>${seen && seen.who === 'narr' ? `<p>${esc(seen.text)}</p>` : ''}`}`}</div>
      <div class="pl-choices">${shown.map(c => btn(`data-plh-reply="${esc(c.id)}"`, c.label, c.sub || '')).join('')}</div>
      ${foot(next, '<button type="button" class="pl-text" data-plh="talk-end">End it</button>')}</div>`;
  }
  function eveningCard(st) {
    try {
      // A new day closes what was open last evening.
      if (ui.day !== day()) { ui.day = day(); if (ui.open !== 'talk') { ui.open = null; ui.vid = null; } ui.result = null; ui.more = false; }
      if (ui.open === 'talk') return talkCard();
      if (ui.open === 'name') return nameCard();
      if (ui.open === 'know') return knowCard();
      if (ui.open === 'person' || ui.open === 'sub') return personCard();
      if (ui.open === 'list') return listCard();
      if (ui.open === 'feast' && ui.feastFrom === 'list') return feastCard();
      return askCard();
    } catch (e) { console.warn('[playloop-haven] card', e); return ''; }
  }
  function peopleRow() {
    let n = 0;
    try { n = (G().havenPeople() || []).length; } catch (e) { console.warn('[playloop-haven] count', e); }
    // The Table, once set, is a standing row in this list, never an evening
    // ask (Steve 2026-12-17); the row says it is there.
    let table = false;
    try { table = !!(G().tablePreview && G().tablePreview()); } catch (e) { console.warn('[playloop-haven] table row', e); }
    const biz = table ? "the Table is set · the fire's business" : "the fire's business";
    return btn('data-plh="list"', "Haven's people", n ? `${n} at the fire · talk, help, ${biz}` : biz.charAt(0).toUpperCase() + biz.slice(1));
  }

  // ---------- the evening fire's panels (w10 2026-12-23) ----------
  // One ask, opened under its own line: every choice, and Not now.
  function askPanel(a) {
    const open = a.choices.filter(c => c.ok !== false), shut = a.choices.filter(c => c.ok === false);
    return `<div class="pf-ask" data-ask="${esc(a.id)}"><p>${esc(a.text)}</p>
      <div class="pl-choices">${open.concat(shut).map(c => choiceBtn(`data-plh-ask="${esc(a.id)}" data-c="${esc(c.id)}"`, c)).join('')}</div>
      ${foot('', `<button type="button" class="pl-text" data-plh-later="${esc(a.id)}">Not now</button>`)}</div>`;
  }
  // The people line is open while a person, a talk or a naming is.
  // A new day closes what was open last evening (a talk carries on).
  function dayCheck() { if (ui.day !== day()) { ui.day = day(); if (ui.open !== 'talk') { ui.open = null; ui.vid = null; } ui.result = null; ui.more = false; } }
  // What a press on the people line said, placed once per press: on the
  // person's card and their row when a person is open, else under the list.
  // A talk shows its own lines (false: the words stay on the top line).
  function saidHere(text, stamp) {
    if (ui.open === 'talk' || ui.open === 'name') return false;
    if (ui.saidStamp === stamp) return true;
    ui.saidStamp = stamp; ui.result = text;
    if ((ui.open === 'person' || ui.open === 'sub') && ui.vid) ui.said[ui.vid] = { day: day(), text };
    return true;
  }
  function peopleOpen() { return ui.open === 'list' || ui.open === 'person' || ui.open === 'sub' || ui.open === 'know' || ui.open === 'fallen' || ui.open === 'talk' || ui.open === 'name'; }
  // Haven's people under their line: each person, with their own word on
  // their own road on their row (roads: {vid: text}), then the fire's rows.
  // A person, a talk or a naming opens in place, as today's cards.
  function peoplePanel(roads, fireRows) {
    try {
      dayCheck();
      if (ui.open === 'talk') return talkCard();
      if (ui.open === 'name') return nameCard();
      if (ui.open === 'know') return knowCard();
      if (ui.open === 'person' || ui.open === 'sub') return personCard();
      if (ui.open === 'fallen' && (fireRows || []).some(x => x.id === 'fallen')) return fallenCard();
      const g = G();
      let people = [];
      try { people = g.havenPeople(); } catch (e) { console.warn('[playloop-haven] people', e); }
      const R = roads || {};
      const first = t => String(t).split(/(?<=[.!?])\s/)[0];
      // Their answer to tonight's gift or ask stays on their row; else their own word on their road.
      const said = vid => ui.said[vid] && ui.said[vid].day === day() ? ui.said[vid].text : '';
      const rows = people.map(p => btn(`data-plh-person="${esc(p.vid)}"`, p.name, said(p.vid) || (R[p.vid] ? `“${first(R[p.vid])}”` : [p.tone, p.line].filter(Boolean).join(' ')), said(p.vid) || R[p.vid] ? 'pf-word' : ''));
      const fire = (fireRows || []).map(x => choiceBtn(`data-plh-gather="${esc(x.id)}"`, x));
      return `${ui.result ? `<p class="pl-result">${esc(ui.result)}</p>` : ''}
        <div class="pl-choices">${rows.join('') || '<p>Nobody is at the fire tonight.</p>'}</div>
        ${outHTML(g)}
        ${fire.length ? `<div class="pf-sec">The fire</div><div class="pl-choices">${fire.join('')}</div>` : ''}
        ${foot('<button type="button" class="pl-text left" data-pl="classic">Everyone at Haven</button>', '')}`;
    } catch (e) { console.warn('[playloop-haven] people panel', e); return ''; }
  }
  // The feast opens first (blind study 1, D3: a stray tap hosted one and
  // "ate my afternoon"): who comes, who stays away, the cost against the
  // pantry and the time (havenLife.js havenFeastCard), then one clear
  // "Host it" with the cost on the button. The feast's own line, after.
  function feastCard() {
    let f = null;
    try { f = G().havenFeastCard(); } catch (e) { console.warn('[playloop-haven] feast card', e); }
    if (!f) return '';
    // Names Haven knows, up to three; strangers are counted, not described
    // ("Vera and 10 others", 2026-12-24).
    const stranger = (n) => /^(A|An|The|Someone)\b/.test(String(n));
    const and = (xs) => xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
    const list = (xs, tag) => {
      const known = xs.filter(x => !stranger(tag ? tag(x) : x)), shown = known.slice(0, 3).map(x => (typeof x === 'string' ? x : x.text));
      const others = xs.length - shown.length;
      return others ? (shown.length ? `${shown.join(', ')} and ${others} ${others === 1 ? 'other' : 'others'}` : `${others} ${others === 1 ? 'person' : 'people'}`) : and(shown);
    };
    const body = f.ok ? [
      `<p>Coming: ${esc(list(f.come))}.</p>`,
      f.stay.length ? `<p>Staying away: ${esc(list(f.stay.map(x => ({ name: x.name, text: `${x.name} (${x.why})` })), x => x.name))}.</p>` : '',
      `<p>It costs ${esc(f.cost.toLocaleString())} kcal from the pantry, which holds about ${esc(f.have.toLocaleString())}. ${esc(f.timeText)}</p>`,
    ].join('') : `<p>${esc(f.why)}</p>`;
    return `<div class="pl-card pl-decision pl-feast"><div class="pl-eyebrow">Host a feast</div>
      <div class="pl-body">${body}</div>
      ${f.ok ? `<div class="pl-choices">${btn('data-plh="feast-host"', 'Host it', `${f.cost.toLocaleString()} kcal · ${f.endsDay ? 'ends the day' : f.timeWord}`)}</div>` : ''}
      ${foot('', '<button type="button" class="pl-text" data-plh="feast-back">Back</button>')}</div>`;
  }
  // The fallen (fallen-memorial.js fallenMemorialHTML, the classic codex's
  // roll, its own words): a name with an epitaph opens it on a tap.
  function fallenCard() {
    let roll = '';
    try { roll = G().fallenMemorialHTML(); } catch (e) { console.warn('[playloop-haven] fallen', e); }
    return `<div class="pl-card pl-decision pl-fallen-roll"><div class="pl-body">${roll}</div>
      ${foot('', '<button type="button" class="pl-text" data-plh="fallen-back">Back</button>')}</div>`;
  }
  const feastSaid = () => ui.feastSaid && ui.feastSaid.day === day() ? `<p class="pl-result">${esc(ui.feastSaid.text)}</p>` : '';
  // The rows of one line (a village's, the Table's, the titan's...).
  function gatherRows(list) {
    if ((list || []).some(x => x.id === 'fallen') && ui.open === 'fallen') return fallenCard();
    if ((list || []).some(x => x.id === 'feast')) {
      if (ui.open === 'feast') return feastCard();
      const said = feastSaid();
      if (said) return said + gatherRowsOf(list);
    }
    return gatherRowsOf(list);
  }
  function gatherRowsOf(list) { return (list || []).filter(x => x.ok !== false).concat((list || []).filter(x => x.ok === false)).map(x => choiceBtn(`data-plh-gather="${esc(x.id)}"`, x)).join(''); }
  // Asks put aside tonight stay off the evening (Not now).
  function asideTonight(id) { return ui.aside[id] === day(); }

  // ---------- the Table ----------
  function drawsTable() {
    const PL = S.PlayLoop;
    return !!(PL && PL.enabled() && !PL.ui.classic && document.body.classList.contains('playloop') && (G().state.scholar || {}).tableChoices);
  }
  function tableScreen(st) {
    const tc = (G().state.scholar || {}).tableChoices;
    if (!tc || !tc.options || !tc.options.length) return '';
    // The engine's own prompt (table.js escapes every name it prints).
    const prompt = tc.prompt || '<p>The ring of pale light. The too-many-angled faces. The trillions of eyes.</p><p>Your case is made. Now — the last choice is yours, and it\'s live:</p>';
    let head = 'your seat';
    try { const line = G().classLine ? G().classLine('player') : null; if (line) head = 'you sit as ' + line; } catch (e) { console.warn('[playloop-haven] class line', e); }
    // What the last answer did (table_said): the choice's consequence, the
    // sitter's and the witnesses' words, why a door faltered, what the
    // smaller door gave. The classic sheet sat over the log, which said them;
    // here they lead the prompt's box, every line since the press.
    let said = '';
    try {
      const items = G().playLines ? G().playLines(PLui().mark, true) : [];
      said = items.map(it => `<p>${esc(G().playShow([it], 'table'))}</p>`).join('');
    } catch (e) { console.warn('[playloop-haven] table said', e); }
    return `<div class="pl pl-table"><div class="pl-pad">
      <div class="pl-title"><span class="pl-sub">${esc(head)}</span><h1>The Table</h1></div>
      <div class="pl-table-prompt">${said ? `<div class="pl-table-said" data-plh="table-said">${said}</div>` : ''}${prompt}</div>
      <div class="pl-choices scroll">${tc.options.map(o => btn(`data-plh-table="${esc(o.id)}"`, o.label, o.sub || '')).join('')}</div>
      <p class="pl-table-chair">the galaxy waits. pull out a chair.</p></div></div>`;
  }

  // ---------- out in the wild ----------
  function placeRows() {
    const g = G();
    let acts = [];
    try { acts = g.fieldStoreActions ? g.fieldStoreActions() : []; } catch (e) { console.warn('[playloop-haven] field', e); }
    if (ui.open === 'bury') {
      let opts = [];
      try { opts = g.fieldStoreBuryOptions(); } catch (e) { console.warn('[playloop-haven] bury', e); }
      return opts.map(o => btn(`data-plh-field="${esc(o.id)}"`, 'Bury ' + o.label, o.sub)).concat([btn('data-plh="bury-x"', 'Keep it all', '')]);
    }
    return acts.map(a => btn(`data-plh-field="${esc(a.id)}"`, a.label, a.sub, a.risky ? 'risky' : ''));
  }
  // The rows that are a decision here and now come to the top of the place
  // (coordinator's call on Steve's "Decisions, not chores", 2026-12-16):
  // setting a snare you hold, digging up the stash you stand on, and the
  // bury list once opened. Making a snare, robbing a line and opening the
  // bury list wait under "More here".
  function placeRowsSplit() {
    const g = G();
    if (ui.open === 'bury') return { top: placeRows(), later: [] };
    let acts = [];
    try { acts = g.fieldStoreActions ? g.fieldStoreActions() : []; } catch (e) { console.warn('[playloop-haven] field', e); }
    // The field's own choices (fieldChoices.js) already offer setting a
    // snare you hold: one row for one decision, theirs, which runs the same
    // setTrap.
    try { if ((g.fieldChoices ? g.fieldChoices() : []).some(c => c.id === 'snare')) acts = acts.filter(a => a.id !== 'set:snare'); } catch (e) { console.warn('[playloop-haven] field choices', e); }
    const row = a => btn(`data-plh-field="${esc(a.id)}"`, a.label, a.sub, a.risky ? 'risky' : '');
    const now = a => /^(set|dig):/.test(a.id) || !!a.now; // your own trap, not looked at since it was set (fieldStores.js)
    return { top: acts.filter(now).map(row), later: acts.filter(a => !now(a)).map(row) };
  }
  function mapMarks(known) {
    const out = [];
    let marks = [];
    try { marks = G().snaresOnMap ? G().snaresOnMap() : []; } catch (e) { console.warn('[playloop-haven] marks', e); }
    for (const m of marks) {
      if (!known(m.x, m.y)) continue;
      const X = m.x * 36, Y = m.y * 36;
      if (m.stash) { out.push(`<rect class="pl-mark-stash" x="${X + 22}" y="${Y + 3}" width="7" height="7" rx="1.5" fill="#C9A15A" stroke="#0D0E0C" stroke-width="1"><title>Your stash</title></rect>`); continue; }
      const col = m.mine ? '#F5A524' : (m.holding ? '#E07A5F' : '#BDB9AE');
      const who = m.mine ? 'Your snare' : `${m.ownerName || 'Someone'}'s snare${m.holding ? ', holding a catch' : ''}`;
      out.push(`<path class="pl-mark-snare${m.mine ? ' mine' : ''}" d="M${X + 4} ${Y + 4} l4 7 l4 -7" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>${esc(who)}</title></path>`);
    }
    return out.join('');
  }

  // ---------- wiring ----------
  function wire(root, h) {
    const g = G();
    const rr = () => h.rerender();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => { el.onclick = (ev) => { ev.preventDefault(); fn(el); }; });
    // They think before they answer: hold what they say for convoHesitationMs.
    const pause = (from, choiceId, opening) => {
      let ms = 450;
      try { if (g.convoHesitationMs) ms = g.convoHesitationMs(ui.vid, choiceId, opening); } catch (e) { console.warn('[playloop-haven] hesitation', e); }
      const tok = (ui.thinkTok = (ui.thinkTok || 0) + 1);
      ui.think = { vid: ui.vid, from, tok };
      setTimeout(() => { if (ui.think && ui.think.tok === tok) { ui.think = null; rr(); } }, ms);
    };
    const saidLen = () => { try { return ((g.havenTalkState(ui.vid) || {}).said || []).length; } catch (e) { console.warn('[playloop-haven] said', e); return 0; } };
    const run = (fn) => { mark(); try { fn(); } catch (e) { console.warn('[playloop-haven] press', e); } if (S.PlayLoop && S.PlayLoop.settled) S.PlayLoop.settled(); rr(); };
    on('[data-plh="list"]', () => { ui.open = 'list'; ui.result = null; rr(); });
    on('[data-plh="close"]', () => { ui.open = null; ui.vid = null; ui.result = null; rr(); });
    on('[data-plh="know"]', () => { ui.open = 'know'; rr(); });
    on('[data-plh="back"]', () => { ui.open = 'person'; ui.sub = null; rr(); });
    on('[data-plh="ask-more"]', () => { ui.more = !ui.more; rr(); });
    on('[data-plh-later]', el => { ui.aside[el.dataset.plhLater] = day(); ui.more = false; rr(); });
    on('[data-plh-ask]', el => { ui.more = false; run(() => g.havenAnswer(el.dataset.plhAsk, el.dataset.c)); });
    on('[data-plh-person]', el => { ui.open = 'person'; ui.vid = el.dataset.plhPerson; ui.result = null; rr(); });
    // The early call closes the list once taken: the System's on-air line is
    // the answer, and it shows on the evening screen, not under a list.
    on('[data-plh-gather="fallen"]', () => { ui.open = 'fallen'; ui.result = null; rr(); });
    on('[data-plh="fallen-back"]', () => { ui.open = 'list'; rr(); });
    root.querySelectorAll('[data-fallen-epitaph]').forEach(b => { b.onclick = (ev) => { ev.preventDefault(); const p = root.querySelector(`[data-fallen-epitaph-text="${b.dataset.fallenEpitaph}"]`); if (p) p.style.display = p.style.display === 'none' ? '' : 'none'; }; });
    on('[data-plh-gather="feast"]', () => { ui.feastFrom = ui.open; ui.open = 'feast'; ui.result = null; rr(); });
    on('[data-plh="feast-back"]', () => { ui.open = ui.feastFrom || null; rr(); });
    on('[data-plh="feast-host"]', () => run(() => {
      const r = g.havenGatherDo('feast');
      const f = r && r.result;
      const text = r && r.ok && f ? `The feast is held: ${f.showed.length} came, ${Number(f.spent || 0).toLocaleString()} kcal from the pantry.` : ((f && f.why) || (r && r.why) || 'No feast tonight.');
      ui.open = ui.feastFrom || null; ui.feastSaid = { day: day(), text };
      if (ui.open === 'list') ui.result = text;
    }));
    on('[data-plh-gather]:not([data-plh-gather="feast"]):not([data-plh-gather="fallen"])', el => {
      // A body by the fire: Search opens the pack sheet on the body (w9 2026-12-24).
      const sm = /^body:(.+):search$/.exec(el.dataset.plhGather);
      if (sm) { const PL = S.PlayLoop && S.PlayLoop.ui; if (PL && S.PlayLoopPack && S.PlayLoopPack.openBody) { S.PlayLoopPack.openBody(PL, sm[1]); rr(); } return; }
      run(() => { ui.result = null; const id = el.dataset.plhGather; const r = g.havenGatherDo(id); if (/^wave:/.test(id) && r && r.ok) ui.open = null; return r; });
    });
    on('[data-plh-do]', el => {
      const id = el.dataset.plhDo, arg = el.dataset.arg;
      const act = (g.havenPersonActs(ui.vid) || []).find(a => a.id === id);
      if (act && act.opts && arg == null) { ui.open = 'sub'; ui.sub = id; rr(); return; }
      if (id === 'usename') { mark(); ui.nameNote = null; const r = g.havenPersonDo(ui.vid, 'usename'); ui.open = r && r.naming ? 'name' : 'person'; rr(); return; }
      run(() => {
        const r = g.havenPersonDo(ui.vid, id, arg);
        if (id === 'talk' && r && r.ok) { ui.open = 'talk'; ui.page = 0; if (!r.resumed) pause(0, null, true); }
        else { ui.open = 'person'; ui.sub = null; }
      });
    });
    on('[data-plh="name-go"]', () => {
      const inp = root.querySelector('#plh-usename');
      run(() => { const r = g.havenPersonDo(ui.vid, 'usename', inp ? inp.value : ''); const taken = r && r.result && r.result.taken; ui.nameNote = taken ? 'Somebody here has that name already. Another, or none.' : null; ui.result = r && r.ok ? `You named them "${r.result.name}."` : 'No name given.'; ui.open = taken ? 'name' : 'person'; });
    });
    const inp = root.querySelector('#plh-usename');
    if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = root.querySelector('[data-plh="name-go"]'); if (b) b.click(); } });
    on('[data-plh-reply]', el => { if (ui.think) return; const from = saidLen(), id = el.dataset.plhReply; run(() => { const r = g.havenTalkReply(ui.vid, id); ui.page = 0; if (r && r.ended) { ui.open = 'person'; ui.think = null; } else pause(from, id, false); }); });
    on('[data-plh="reply-page"]', () => { ui.page++; rr(); });
    on('[data-plh="talk-person"]', () => { ui.open = 'person'; ui.think = null; ui.result = null; ui.hist = false; rr(); });
    on('[data-plh="talk-back"]', () => { ui.open = 'talk'; ui.page = 0; rr(); });
    on('[data-plh="talk-hist"]', () => { ui.hist = !ui.hist; rr(); });
    on('[data-plh="talk-end"]', () => run(() => { ui.think = null; g.havenTalkEnd(ui.vid); ui.open = 'person'; }));
    on('[data-plh-table]', el => run(() => g.chooseTableOption(el.dataset.plhTable)));
    on('[data-plh-field]', el => {
      const id = el.dataset.plhField;
      if (id === 'bury') { ui.open = 'bury'; PLui().more = true; rr(); return; }
      PLui().up = day(); // the waking line has been dealt with (playloop.js act)
      run(() => { ui.open = null; g.fieldStoreDo(id); });
    });
    on('[data-plh="bury-x"]', () => { ui.open = null; rr(); });
    // The talk card's foot must clear the bottom bar (see talkCard): one
    // reply fewer a page until it does.
    if (ui.open === 'talk' && (ui.talkPer || 3) > 1) {
      try {
        const end = root.querySelector('[data-plh="talk-end"]');
        const bar = document.querySelector('.pf-foot, .pl-foot');
        if (end && bar && end.getBoundingClientRect().bottom > bar.getBoundingClientRect().top - 2) { ui.talkPer = (ui.talkPer || 3) - 1; ui.page = 0; rr(); }
      } catch (e) { console.warn('[playloop-haven] talk fit', e); }
    }
  }

  S.PlayLoopHaven = { ui, eveningCard, peopleRow, askPanel, dayCheck, saidHere, peopleOpen, peoplePanel, gatherRows, asideTonight, tableScreen, drawsTable, placeRows, placeRowsSplit, mapMarks, rosterSheet, growthLines, wire };
})();
