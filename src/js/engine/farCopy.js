// @ontology
// system: farCopy
// description: Holds each run's one earlier copy in IndexedDB, where a phone has far more room than in localStorage. Optional: without it the copy stays where it was.
// provides:
//   - keep(key, raw, ticket, done) -> bool: store raw as this run's copy, whole or not at all; done(true|false) after it is known. False when there is no store to try
//   - recall(wanted) -> Promise: bring back the copies asked for ({key: ticket}) so held() can answer. For the title screen only
//   - held(key, ticket) -> the bytes brought back, null when there are none, undefined when not asked for or no answer came
//   - forget(key) -> nothing: the run is over or its copy was dropped; a write still on its way must not count
// rules:
//   - one_write: a copy is one put in one transaction, so closing the app part-way leaves the older whole copy (code: keep)
//   - ticket_rules: a record counts only while localStorage holds the run's ticket for it; dropping the ticket ends the copy at once, whatever this store still holds (code: held; state.js ticketOf)
//   - no_answer_is_no: a store that refuses, fails or stays silent for 10 seconds is not asked to keep again until the game is opened again (code: keep)
// consumes:
//   - none (the browser's own IndexedDB, when there is one)
(function (global) {
  'use strict';
  const S = global.Scattering = global.Scattering || {};
  const STORE = 'copies', SILENT_MS = 10000;
  let refused = false, opened = null, busy = false;
  const back = new Map(), over = new Map(); // key -> {ticket, raw}; key -> times forgotten

  function open() {
    if (!opened) opened = new Promise((yes, no) => {
      const q = global.indexedDB.open('scattering-earlier-saves', 1);
      q.onupgradeneeded = () => q.result.createObjectStore(STORE, { keyPath: 'key' });
      q.onsuccess = () => yes(q.result);
      q.onerror = () => no(q.error);
    });
    opened.catch(() => { opened = null; });
    return opened;
  }
  // One transaction: resolves only when it has committed.
  function run(mode, work) {
    const asked = open().then(db => new Promise((yes, no) => {
      const tx = db.transaction(STORE, mode), q = work(tx.objectStore(STORE));
      tx.oncomplete = () => yes(q && q.result);
      tx.onabort = tx.onerror = () => no(tx.error || (q && q.error));
    }));
    return Promise.race([asked, new Promise((yes, no) => setTimeout(() => { opened = null; no(Error('no answer')); }, SILENT_MS))]);
  }
  function keep(key, raw, ticket, done) {
    if (refused || !global.indexedDB) return false;
    if (busy) return true; // the older whole copy stands until the next save
    const n = over.get(key) || 0;
    busy = true;
    run('readwrite', store => store.put({ key, ticket, raw })).then(() => true, e => {
      refused = true;
      console.warn('[save] the earlier copy stays in the small store: ' + (e && e.message));
      return false;
    }).then(kept => {
      busy = false;
      if ((over.get(key) || 0) !== n) { if (kept) remove(key); return; }
      back.delete(key);
      done(kept);
    });
    return true;
  }
  function remove(key) { run('readwrite', store => store.delete(key)).catch(e => console.warn('[save] an ended run\'s copy is still stored, and can\'t be opened: ' + (e && e.message))); }
  function forget(key) {
    over.set(key, (over.get(key) || 0) + 1);
    back.delete(key);
    if (global.indexedDB && !refused) remove(key);
  }
  function recall(wanted) {
    return Promise.all(Object.entries(global.indexedDB ? wanted : {}).map(([key, ticket]) =>
      run('readonly', store => store.get(key)).then(
        rec => { back.set(key, { ticket, raw: rec && rec.ticket === ticket ? rec.raw : null }); },
        e => console.warn('[save] the earlier copy could not be asked for: ' + (e && e.message)))));
  }
  function held(key, ticket) { const b = back.get(key); return b && b.ticket === ticket ? b.raw : undefined; }

  S.farCopy = { keep, recall, held, forget };
})(typeof window !== 'undefined' ? window : globalThis);
