// playloop-html.js: the play loop's screen markup in node, for tests that
// must see what a screen draws from the real engine state (the knowing lane,
// 2026-12-28). It evaluates the play loop's own files over a game loaded by
// scripts/sim-harness.js, with a minimal document stub (no layout, no
// events): render() fills a fake root's innerHTML exactly as on a phone.
// It proves what the screen's markup says, never that it fits or that a
// touch reaches it: the browser proofs (scripts/lib/phone-touch.js) do that.
//
//   const PH = require('./lib/playloop-html');
//   const { Game } = await loadGame({ seed }); ...
//   const html = PH.render(Game);            // the screen the play loop draws now
//   PH.press(Game, '[data-pl="wake"]');      // runs the handler wired to that selector
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const FILES = ['playloop.js', 'playloop-haven.js'];

function el() {
  return { classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: {}, dataset: {}, remove() {}, appendChild() {}, addEventListener() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [] };
}

function install(Game) {
  const S = globalThis.Scattering;
  if (S.PlayLoop) return S.PlayLoop;
  if (!globalThis.localStorage) globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const body = el();
  globalThis.document = globalThis.document || { body, documentElement: { scrollHeight: 0 }, getElementById: () => null, createElement: () => el(), addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };
  globalThis.window = globalThis.window || globalThis;
  if (!globalThis.innerHeight) globalThis.innerHeight = 844;
  if (!globalThis.scrollTo) globalThis.scrollTo = () => {};
  // The play loop calls the classic screens through Scattering.ui; a test
  // that presses one of those sees it recorded, not drawn.
  S.ui = S.ui || { rerender() {}, calls: [] };
  for (const f of FILES) (0, eval)(fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8'));
  if (!S.PlayLoop) throw new Error('playloop.js did not install Scattering.PlayLoop');
  return S.PlayLoop;
}

// Elements of the last render, by a selector of the forms the play loop wires:
// [data-x="v"], [data-x], [data-x^="v"].
function matcher(sel) {
  const parts = [];
  const rest = String(sel).replace(/\[([\w-]+)(?:(\^?=)"([^"]*)")?\]/g, (_, attr, op, val) => { parts.push({ attr, op, val }); return ''; });
  if (!parts.length || rest.trim()) throw new Error('playloop-html: unsupported selector ' + sel);
  const valOf = (tag, attr) => { const m = tag.match(new RegExp('\\s' + attr + '(?:="([^"]*)")?(?=[\\s>/])')); return m ? (m[1] == null ? '' : m[1]) : null; };
  return html => {
    const out = [];
    const re = /<[a-z]+\b[^>]*>/g;
    let x;
    while ((x = re.exec(html))) {
      const tag = x[0];
      if (parts.every(p => { const v = valOf(tag, p.attr); return v != null && (!p.op || (p.op === '=' && v === p.val) || (p.op === '^=' && v.startsWith(p.val))); })) out.push(tag);
    }
    return out;
  };
}

let last = { html: '', handlers: [] };
function fakeRoot() {
  const handlers = [];
  return {
    innerHTML: "",
    addEventListener() {}, removeEventListener() {}, classList: el().classList, style: {},
    handlers,
    querySelector: () => null,
    querySelectorAll(sel) {
      const self = this;
      const tags = (() => { try { return matcher(sel)(self.innerHTML); } catch (e) { return []; } })();
      return tags.map(tag => {
        const ds = {};
        tag.replace(/\bdata-([\w-]+)="([^"]*)"/g, (_, k, v) => { ds[k.replace(/-(\w)/g, (__, c) => c.toUpperCase())] = v.replace(/&quot;/g, '"').replace(/&amp;/g, '&'); return ''; });
        const node = Object.assign(el(), { dataset: ds, tag, closest: () => null, matches: () => false });
        Object.defineProperty(node, 'onclick', { set(fn) { handlers.push({ sel, tag, node, fn }); }, get() { return null; } });
        return node;
      });
    },
  };
}

function render(Game) {
  const PL = install(Game);
  const root = fakeRoot();
  PL.render(root, Game.status());
  last = { html: root.innerHTML, handlers: root.handlers };
  return root.innerHTML;
}

// Run the handler the play loop wired to the first element matching sel in
// the last render, then render again. Returns the new markup.
function press(Game, sel) {
  const h = last.handlers.find(x => x.sel === sel) || last.handlers.find(x => matcher(sel)(x.tag).length);
  if (!h) throw new Error('playloop-html: nothing wired to ' + sel);
  h.fn({ preventDefault() {}, stopPropagation() {}, currentTarget: h.node, target: h.node });
  return render(Game);
}

const text = html => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

module.exports = { install, render, press, text };
