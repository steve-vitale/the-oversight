'use strict';
// Growth is felt, not named: the Codex says what you know of a thing, a
// keepsake says what it has become, and neither carries a level, dots or a
// bond count. Read from the real pages, opened by their own buttons.
const { SCENES } = require('../screen-truth-check');
SCENES['w-knowing-felt'] = async (P, ok) => {
  const set = await P.prep((G) => { // PREPARED: the System has come; two plants, an animal and a skill known, a keepsake grown and worn, one still only carried.
    G.state.systemArrived = true; const s = G.state.scholar, src = { type: 'taught', by: 'x' };
    s.codexUnlocked = true; s.linkedCodices = ['x'];
    s.abilities = G.data.abilities.filter(a => a.pool === 'combat' && !G.isSkillLane(a.id)).slice(0, 3).map(a => ({ id: a.id, name: a.name, level: 3, xp: 0 }));
    const p = G.data.plants.filter(x => (x.knowledgeLevels || {})['3']).slice(0, 2), a = G.data.animals.find(x => (x.knowledgeLevels || {})['2']), k = G.data.knowledge.find(x => x.levels && x.levels['2']);
    G.grantKnowledge('plant', p[0].id, 1, src); G.grantKnowledge('plant', p[1].id, 3, src); G.grantKnowledge('animal', a.id, 2, src); G.grantKnowledge('skill', k.id, 2, src);
    const it = G.data.items.filter(i => i.class === 'sentimental').slice(0, 2);
    const mk = (d, bond) => ({ id: d.id, itemId: d.id, name: d.name, kg: d.kg || 0.1, units: 1, class: d.class, slot: d.slot, bonded: true, bond, flashbackPlayed: true });
    s.equipped = s.equipped || {}; s.equipped.acc1 = mk(it[0], 40); s.inventory.push(mk(it[1], 0));
    return { p: p.map(x => x.name), a: a.name, k: k.name, kText: k.levels['1'] || '', worn: G.keepsakeFelt(s.equipped.acc1), name: it[1].name, carried: G.keepsakeFelt(s.inventory[s.inventory.length - 1]) };
  });
  const named = t => /\blevel|\bL\d\b|\bXP\b|\bbond\s*\d|[●○]{2}/i.test(t);
  const page = () => P.page.evaluate(() => { const shown = e => e.getClientRects().length > 0; return { text: document.body.innerText.replace(/\s+/g, ' '), titles: [...document.querySelectorAll('[title],[aria-label]')].filter(shown).map(e => (e.title || '') + ' ' + (e.getAttribute('aria-label') || '')).join(' | '), wide: document.documentElement.scrollWidth > innerWidth }; });
  const look = async (btn, shot, back) => { await P.sheets(); if (!(await P.has('[data-pl="menu"]'))) await P.tap('button', back); await P.tap('[data-pl="menu"]'); await P.tap(btn); await P.page.waitForTimeout(400); const r = await page(); await P.shot(shot); return r; };
  const c = await look('[data-pl-menu="codex"]', 'w-knowing-felt-codex');
  ok('the Codex has both plants, in words for how well', set.p.every(n => c.text.includes(n)) && /you know it by sight/.test(c.text) && /you know its uses/.test(c.text), c.text.slice(0, 600));
  ok('no level, dots or count on it', !named(c.text) && !named(c.titles) && !c.wide, (c.text.match(/.{30}(?:\blevel|\bL\d\b|[●○]{2}).{20}/i) || [])[0]);
  const u = await look('[data-pl-menu="you"]', 'w-knowing-felt-you', 'Back');
  ok('the worn keepsake says what it has become', !!set.worn && u.text.includes(set.worn), u.text.slice(0, 600));
  ok('the way their gifts lean is said by what it does', /Your blows land harder\. It is where your gifts keep taking you/.test(u.text) && !/Specialist|\+25%/.test(u.text + u.titles), (u.text.match(/.{40}blows land.{60}/) || [u.text.slice(0, 900)])[0]);
  const bar = await P.page.evaluate(() => { const e = [...document.querySelectorAll('.statgrid .sys-ui')].find(x => x.getClientRects().length); return e && { text: e.innerText.trim(), fill: e.querySelector('.sbar i').getBoundingClientRect().width }; });
  ok('the System\u2019s own bar stays, without its percent', !!bar && !/\d|%/.test(bar.text) && bar.fill > 0, bar);
  ok('the System\u2019s reach is a thing to do', /Integration village power on the map · one more village's way of doing things to learn/.test(u.text), (u.text.match(/Integration.{90}/) || [])[0]);
  ok('no level, dots or bond on it', !named(u.text) && !named(u.titles) && !u.wide, (u.text + u.titles).match(/.{30}(?:\blevel|\bL\d\b|\bbond\s*\d|[●○]{2}).{20}/i));
  const k = await look('[data-pl-menu="pack"]', 'w-knowing-felt-pack', 'Back');
  if (!(await P.has('[data-pk-line="gear"].on'))) await P.tap('[data-pk-line]', 'Gear');
  await P.tap('[data-pk-item]', set.name); await P.shot('w-knowing-felt-pack-item'); Object.assign(k, await page());
  ok('the carried one says it is only carried', k.text.includes(set.carried) && !named(k.text) && !named(k.titles), k.text.slice(0, 600));
  ok('control: the old tags are caught', ['[L3 · Uses]', 'bond 40', '●●○'].every(named));
};
