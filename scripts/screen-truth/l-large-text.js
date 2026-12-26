'use strict';
// LARGER TEXT (w9 2026-12-26) [needs-eyes]: "A setting that changes nothing
// on any main screen is broken." The setting reached only the classic
// narration and sheets; on the play loop's screens 0 of about 3,670 text
// elements grew. Each lt-<scene> plays another scene with the setting on
// and, at every picture it takes of a play-loop screen, checks:
// - the text really grew (each element measured with the setting off and on);
// - the screen is still one phone screen;
// - every choice is on it and hit by a touch at its centre, or sits in a
//   list that scrolls inside itself and is on the screen, at least 100px tall;
// - no text is cut off by its box (designed ellipses excepted) or by the
//   scene it sits on, and no text lies on other text.
// The scene's own assertions are not repeated here (they run in their own
// scenes, at the normal size).
const { SCENES } = require('../screen-truth-check');
const BASES = ['k-home-around', 'w-dawn-pick', 'ask-party', 'b1-missed', 'evening-beat-drawn', 'f-craft-odds', 'r-bodies', 'stand-or-run'];
const measure = (P) => P.page.evaluate(() => {
  const root = document.querySelector('.pl');
  if (!root || !root.getClientRects().length) return null;
  const H = innerHeight, W = innerWidth;
  const leaves = [...root.querySelectorAll('*')].filter(e => !e.closest('svg') && e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0));
  const on = leaves.map(e => parseFloat(getComputedStyle(e).fontSize));
  document.body.classList.remove('large-text');
  const off = leaves.map(e => parseFloat(getComputedStyle(e).fontSize));
  document.body.classList.add('large-text');
  const flat = leaves.filter((e, i) => !(on[i] >= off[i] * 1.08)).map((e, i) => e.textContent.trim().slice(0, 24));
  const scrolls = (e) => { const s = getComputedStyle(e).overflowY; return s === 'auto' || s === 'scroll'; };
  const bad = [];
  for (const b of [...root.querySelectorAll('button')].filter(b => b.getClientRects().length && b.offsetParent && !b.closest('.pl-sheet'))) {
    let p = b.parentElement, box = null; while (p && p !== root) { if (scrolls(p)) { box = p; break; } p = p.parentElement; }
    const r = b.getBoundingClientRect(), t = b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) || b.className;
    if (box) { const q = box.getBoundingClientRect(); if (q.top < -1 || q.bottom > H + 1 || q.height < 100) bad.push('list ' + String(box.className).slice(0, 30) + ' ' + Math.round(q.top) + '-' + Math.round(q.bottom)); continue; }
    if (r.top < -1 || r.bottom > H + 1) { bad.push('off screen: ' + t); continue; }
    if (b.disabled) continue;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || !(hit === b || b.contains(hit))) bad.push('covered: ' + t);
  }
  const clipped = [];
  for (const e of leaves) {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (cs.textOverflow === 'ellipsis') continue;
    if (r.right > W + 1 || (e.clientWidth > 0 && cs.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1)) { clipped.push('wide: ' + e.textContent.trim().slice(0, 24)); continue; }
    let p = e.parentElement;
    while (p && p !== root) { const ps = getComputedStyle(p); if (ps.overflowY === 'hidden' || ps.overflowX === 'hidden') break; p = p.parentElement; }
    if (p && p !== root) { const q = p.getBoundingClientRect(); if (r.bottom > q.bottom + 1 || r.top < q.top - 1 || r.right > q.right + 1) clipped.push('under its box: ' + e.textContent.trim().slice(0, 24)); }
  }
  // No two texts sit on each other (a pill over a pill, a threat over the pills).
  const over = [];
  // What shows of each text: its box cut to every box around it that hides
  // or scrolls what runs past it.
  const rs = leaves.map(e => {
    const r = e.getBoundingClientRect(); let t = r.top, b = r.bottom, l = r.left, rt = r.right, p = e.parentElement;
    while (p && p !== document.body) { const ps = getComputedStyle(p); if (ps.overflowY !== 'visible' || ps.overflowX !== 'visible') { const q = p.getBoundingClientRect(); t = Math.max(t, q.top); b = Math.min(b, q.bottom); l = Math.max(l, q.left); rt = Math.min(rt, q.right); } p = p.parentElement; }
    return { top: t, bottom: b, left: l, right: rt };
  });
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    if (leaves[i].contains(leaves[j]) || leaves[j].contains(leaves[i])) continue;
    const a = rs[i], b = rs[j], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 2 && h > 2 && a.bottom > 0 && b.bottom > 0 && a.top < H && b.top < H) over.push(leaves[i].textContent.trim().slice(0, 16) + ' / ' + leaves[j].textContent.trim().slice(0, 16));
  }
  return { over: over.slice(0, 4), screen: String(root.className).slice(0, 40), n: leaves.length, grown: leaves.length - flat.length, flat: flat.slice(0, 5), page: document.documentElement.scrollHeight, inner: H, bad: [...new Set(bad)].slice(0, 5), clipped: [...new Set(clipped)].slice(0, 5) };
});
for (const base of BASES) {
  SCENES['lt-' + base] = async (P, ok) => {
    await P.prep((G) => { G.setLargeText(true); });
    let seen = 0;
    const W = Object.create(P);
    W.shot = async (name) => {
      const on = await P.page.evaluate(() => document.body.classList.contains('large-text'));
      const m = on ? await measure(P) : null;
      if (!on) ok(`${name}: the setting is on`, false, 'body.large-text is off');
      if (m) {
        seen++;
        ok(`${name}: the text grew (${m.grown} of ${m.n})`, m.n > 0 && m.grown >= m.n * 0.9, { screen: m.screen, flat: m.flat });
        ok(`${name}: one phone screen`, m.page <= m.inner + 1, { page: m.page, inner: m.inner });
        ok(`${name}: every choice is on the screen and reached by a touch`, m.bad.length === 0, m.bad);
        ok(`${name}: no text is cut off`, m.clipped.length === 0, m.clipped);
        ok(`${name}: no text lies on other text`, m.over.length === 0, m.over);
      }
      return P.shot('lt-' + name);
    };
    await SCENES[base](W, () => {});
    ok('at least one play-loop screen was measured with the setting on', seen > 0, seen);
  };
}
