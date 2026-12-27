// test-link-bot: the play-loop bot answers a villager's link idea by the
// answers' own words and the pantry line (w10 2026-12-25, bot revision for
// the three answers): equals when offered and the pantry holds AFFORD_DAYS,
// else bind when the card does not say they'd likely refuse, else not now.
// On the real engine: a staged link idea in a live talk, answered through
// the bot's own talk(), changes the world the way its pick says.
// Run: node scripts/godpath/test-link-bot.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-link-bot');
const { links } = require('../policies/playloop');

(async () => {
  T.section('1. the rule, on cards');
  const ctx = {};
  const P = d => ({ status: () => ({ pantryDays: d }) });
  const B = { id: 'link:accept', label: '"Bind them to Haven." (They bow and pay Haven tribute. Never equals after.)' };
  const Bno = { id: 'link:accept', label: '"Bind them to Haven." (They\'d likely refuse. Never equals after.)' };
  const E = { id: 'link:equals', label: '"Meet them as equals." (A feast, 1,500 kcal. No one bows.)' };
  const N = { id: 'link:decline', label: '"Not them. Not now."' };
  T.ok('equals offered, pantry 8 days: equals', links.linkAnswer(P(8), ctx, [B, E, N]).id === 'link:equals');
  T.ok('equals offered, pantry 2 days: bind', links.linkAnswer(P(2), ctx, [B, E, N]).id === 'link:accept');
  T.ok('no equals, they would bow: bind', links.linkAnswer(P(9), ctx, [B, N]).id === 'link:accept');
  T.ok('no equals, they\'d likely refuse: not now', links.linkAnswer(P(9), ctx, [Bno, N]).id === 'link:decline');
  T.ok('control: no link answers on the card, no pick', links.linkAnswer(P(9), ctx, [{ id: 'dlg:x', label: 'x' }]) === null);

  T.section('2. through the engine');
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const ov = (S.otherVillages || []).find(o => o && !o.extinct && o.id !== 'haven');
  ov.generated = true; ov.opinion = 60; G.mshipState().allies = [];
  S.village.pantry = [{ name: 'Foraged food', kcalEach: 240000, units: 1 }];
  const vid = (S.village.roster || []).find(id => id !== G.villagerId && G.commLevel(id).level === 'full');
  const c = G.convoGet(vid);
  S.village.linkRaises = { [vid]: { villageId: ov.id, day: S.scholar.day } };
  c.linkRaiseSpoken = true;
  const ch = G.convoChoices(vid);
  const Pg = { status: () => (G._fullStatus || G.status).call(G) }; const days = Pg.status().pantryDays;

  const pick = links.linkAnswer(Pg, {}, ch);
  T.ok('a fed Haven with both ways open picks equals', !!pick && pick.id === 'link:equals', JSON.stringify({ pick, days, ids: ch.map(x => x.id) }));
  G.convoTurn(vid, pick.id);
  T.ok('the pick seals an understanding, not a link', G.isAllied('haven', ov.id) && !G.linkWith(ov.id));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
