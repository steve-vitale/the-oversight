'use strict';
// "Ask about the pods" on the person card (lead 2026-12-24: the play loop had
// no way to keep the promise made in conversation). PREPARED: day 9, the
// System here, and a promise to one resident, written as the conversation's
// seek_taken commitBeat writes it. Then real taps: Haven's people, that
// person, the ask. The card says the promise and the favor; the System's
// answer shows; the promise is kept; nothing names the Table.
const { SCENES } = require('../screen-truth-check');
SCENES['pods-ask'] = async (P, ok) => {
  const vid = await P.prep((G) => {
    const id = G.state.village.roster.filter(x => x !== G.villagerId)[0];
    G.state.scholar.day = 9; G.state.systemArrived = true;
    const v = G.state.village; v.takenPromises = v.takenPromises || {}; v.takenPromises[id] = 9;
    G.podRemember('promise', { vid: id });
    return id;
  });
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  if (!(await P.has(`[data-plh-person="${vid}"]`))) { await P.tap('[data-pl-line="people"]'); await P.sheets(); }
  await P.tap(`[data-plh-person="${vid}"]`); await P.sheets();
  const row = await P.page.evaluate(() => { const b = document.querySelector('[data-plh-do="podask"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { text: b.textContent, bottom: r.bottom, inner: innerHeight }; });
  ok('the card of the one you told offers the ask, with the promise and the favor', !!row && /Ask the System about the pods/.test(row.text) && /You said you would ask\. The System will want a favor\./.test(row.text), row);
  ok('the ask is on screen without scrolling', !!row && row.bottom <= row.inner, row);
  await P.shot('pods-ask-card');
  await P.tap('[data-plh-do="podask"]'); await P.sheets();
  const after = await P.page.evaluate((id) => {
    const G = Scattering.Game;
    return { kept: G.podHistory().some(e => e.kind === 'promise-kept' && e.vid === id), asked: G.podHistory().some(e => e.kind === 'asked'),
      text: document.body.innerText, row: !!document.querySelector('[data-plh-do="podask"]') };
  }, vid);
  ok('asking keeps the promise and is remembered as asked', after.kept && after.asked, { kept: after.kept, asked: after.asked });
  ok('the answer is on the screen: what you told them', /You asked\. That's\.\.\. that's the whole thing\. You asked\./.test(after.text) || /You tell .* what the System said/.test(after.text), after.text.slice(0, 600));
  ok('the System speaks with one voice mark and one pair of quotes', /SYSTEM: "The PODS\?/.test(after.text) && !/📡|SYSTEM: "\s*"/.test(after.text), after.text.slice(0, 300));
  ok('the row is gone for a week', !after.row);
  ok('nothing on the screen names the Table', !/\bTable\b/.test(after.text));
  await P.shot('pods-ask-answered');
};
