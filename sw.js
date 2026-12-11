/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = 'abb19e3e5-20261211-234014';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=abb19e3e5-20261211-234014",
  "./src/js/engine/modifiers.js?v=abb19e3e5-20261211-234014",
  "./src/js/engine/calories.js?v=abb19e3e5-20261211-234014",
  "./src/js/engine/day.js?v=abb19e3e5-20261211-234014",
  "./src/js/engine/forage.js?v=abb19e3e5-20261211-234014",
  "./src/js/engine/combat.js?v=abb19e3e5-20261211-234014",
  "./src/js/audio-registry.js?v=abb19e3e5-20261211-234014",
  "./src/js/text.js?v=abb19e3e5-20261211-234014",
  "./src/js/game.js?v=abb19e3e5-20261211-234014",
  "./src/js/encounters.js?v=abb19e3e5-20261211-234014",
  "./src/js/conversation.js?v=abb19e3e5-20261211-234014",
  "./src/js/convo-mood.js?v=abb19e3e5-20261211-234014",
  "./src/js/convoTopics.js?v=abb19e3e5-20261211-234014",
  "./src/js/naming-rite.js?v=abb19e3e5-20261211-234014",
  "./src/js/convo-wants.js?v=abb19e3e5-20261211-234014",
  "./src/js/convo-dialogue.js?v=abb19e3e5-20261211-234014",
  "./src/js/convo-beats.js?v=abb19e3e5-20261211-234014",
  "./src/js/convo-scene.js?v=abb19e3e5-20261211-234014",
  "./src/js/voice-piper.js?v=abb19e3e5-20261211-234014",
  "./src/js/voice-system.js?v=abb19e3e5-20261211-234014",
  "./src/js/examine.js?v=abb19e3e5-20261211-234014",
  "./src/js/equipment.js?v=abb19e3e5-20261211-234014",
  "./src/js/journal.js?v=abb19e3e5-20261211-234014",
  "./src/js/party.js?v=abb19e3e5-20261211-234014",
  "./src/js/favor-water.js?v=abb19e3e5-20261211-234014",
  "./src/js/favor-forage.js?v=abb19e3e5-20261211-234014",
  "./src/js/favor-outing.js?v=abb19e3e5-20261211-234014",
  "./src/js/party-formal.js?v=abb19e3e5-20261211-234014",
  "./src/js/truth.js?v=abb19e3e5-20261211-234014",
  "./src/js/galactic-cast.js?v=abb19e3e5-20261211-234014",
  "./src/js/contests.js?v=abb19e3e5-20261211-234014",
  "./src/js/broadcast.js?v=abb19e3e5-20261211-234014",
  "./src/js/contestEngine.js?v=abb19e3e5-20261211-234014",
  "./src/js/alienPlayers.js?v=abb19e3e5-20261211-234014",
  "./src/js/storage.js?v=abb19e3e5-20261211-234014",
  "./src/js/perceive.js?v=abb19e3e5-20261211-234014",
  "./src/js/carexplore.js?v=abb19e3e5-20261211-234014",
  "./src/js/justice.js?v=abb19e3e5-20261211-234014",
  "./src/js/food.js?v=abb19e3e5-20261211-234014",
  "./src/js/betrayal.js?v=abb19e3e5-20261211-234014",
  "./src/js/corpses.js?v=abb19e3e5-20261211-234014",
  "./src/js/corruption.js?v=abb19e3e5-20261211-234014",
  "./src/js/lifeseed.js?v=abb19e3e5-20261211-234014",
  "./src/js/spawn-knack.js?v=abb19e3e5-20261211-234014",
  "./src/js/trial-deeds.js?v=abb19e3e5-20261211-234014",
  "./src/js/practice-deeds.js?v=abb19e3e5-20261211-234014",
  "./src/js/tracks.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-build.js?v=abb19e3e5-20261211-234014",
  "./src/js/progression.js?v=abb19e3e5-20261211-234014",
  "./src/js/waveLedger.js?v=abb19e3e5-20261211-234014",
  "./src/js/standing.js?v=abb19e3e5-20261211-234014",
  "./src/js/ladder.js?v=abb19e3e5-20261211-234014",
  "./src/js/feastBuff.js?v=abb19e3e5-20261211-234014",
  "./src/js/ledger.js?v=abb19e3e5-20261211-234014",
  "./src/js/exposure.js?v=abb19e3e5-20261211-234014",
  "./src/js/abilityActions.js?v=abb19e3e5-20261211-234014",
  "./src/js/buildarounds.js?v=abb19e3e5-20261211-234014",
  "./src/js/foodPower.js?v=abb19e3e5-20261211-234014",
  "./src/js/monsterBehaviors.js?v=abb19e3e5-20261211-234014",
  "./src/js/partyTactics.js?v=abb19e3e5-20261211-234014",
  "./src/js/sigW3a.js?v=abb19e3e5-20261211-234014",
  "./src/js/statusEffects.js?v=abb19e3e5-20261211-234014",
  "./src/js/sigW3b.js?v=abb19e3e5-20261211-234014",
  "./src/js/metaProgression.js?v=abb19e3e5-20261211-234014",
  "./src/js/sigW3c.js?v=abb19e3e5-20261211-234014",
  "./src/js/sigW4.js?v=abb19e3e5-20261211-234014",
  "./src/js/sigW5.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-agency.js?v=abb19e3e5-20261211-234014",
  "./src/js/win-plan.js?v=abb19e3e5-20261211-234014",
  "./src/js/npc-triggers.js?v=abb19e3e5-20261211-234014",
  "./src/js/fieldFights.js?v=abb19e3e5-20261211-234014",
  "./src/js/party-wiring.js?v=abb19e3e5-20261211-234014",
  "./src/js/party-bond.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-objectives.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-goals.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-brain.js?v=abb19e3e5-20261211-234014",
  "./src/js/bond-initiation.js?v=abb19e3e5-20261211-234014",
  "./src/js/villager-mapmem.js?v=abb19e3e5-20261211-234014",
  "./src/js/codex-people.js?v=abb19e3e5-20261211-234014",
  "./src/js/fallen-memorial.js?v=abb19e3e5-20261211-234014",
  "./src/js/graves.js?v=abb19e3e5-20261211-234014",
  "./src/js/membership.js?v=abb19e3e5-20261211-234014",
  "./src/js/gardenCultivation.js?v=abb19e3e5-20261211-234014",
  "./src/js/havenGrowth.js?v=abb19e3e5-20261211-234014",
  "./src/js/shelter.js?v=abb19e3e5-20261211-234014",
  "./src/js/hierarchy.js?v=abb19e3e5-20261211-234014",
  "./src/js/scaleDiscovery.js?v=abb19e3e5-20261211-234014",
  "./src/js/comms.js?v=abb19e3e5-20261211-234014",
  "./src/js/table.js?v=abb19e3e5-20261211-234014",
  "./src/js/pods.js?v=abb19e3e5-20261211-234014",
  "./src/js/titans.js?v=abb19e3e5-20261211-234014",
  "./src/js/finale-campaign.js?v=abb19e3e5-20261211-234014",
  "./src/js/godhood.js?v=abb19e3e5-20261211-234014",
  "./src/js/pantheon.js?v=abb19e3e5-20261211-234014",
  "./src/js/records.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-feared.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-indispensable.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-beloved.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-witness.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-assimilated.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-defiant.js?v=abb19e3e5-20261211-234014",
  "./src/js/relay-ext.js?v=abb19e3e5-20261211-234014",
  "./src/js/relay-dialogue.js?v=abb19e3e5-20261211-234014",
  "./src/js/table-relay.js?v=abb19e3e5-20261211-234014",
  "./src/js/safetynets.js?v=abb19e3e5-20261211-234014",
  "./src/js/villageAgency.js?v=abb19e3e5-20261211-234014",
  "./src/js/memdepth.js?v=abb19e3e5-20261211-234014",
  "./src/js/overtime.js?v=abb19e3e5-20261211-234014",
  "./src/js/network-campaign.js?v=abb19e3e5-20261211-234014",
  "./src/js/debug-scenarios.js?v=abb19e3e5-20261211-234014",
  "./src/js/keepsakes.js?v=abb19e3e5-20261211-234014",
  "./src/js/skill-teaching.js?v=abb19e3e5-20261211-234014",
  "./src/js/person-trust.js?v=abb19e3e5-20261211-234014",
  "./src/js/companion-score.js?v=abb19e3e5-20261211-234014",
  "./src/js/world.js?v=abb19e3e5-20261211-234014",
  "./src/js/nomad.js?v=abb19e3e5-20261211-234014",
  "./src/js/nomad-wild.js?v=abb19e3e5-20261211-234014",
  "./src/js/nomad-scenes.js?v=abb19e3e5-20261211-234014",
  "./src/js/nomad-drive.js?v=abb19e3e5-20261211-234014",
  "./src/js/temperature.js?v=abb19e3e5-20261211-234014",
  "./src/js/godpath.js?v=abb19e3e5-20261211-234014",
  "./src/js/godverbs.js?v=abb19e3e5-20261211-234014",
  "./src/js/endingKey.js?v=abb19e3e5-20261211-234014",
  "./src/js/telemetry-hooks.js?v=abb19e3e5-20261211-234014",
  "./src/js/finishLog.js?v=abb19e3e5-20261211-234014",
  "./src/js/feel.js?v=abb19e3e5-20261211-234014",
  "./src/js/build.js?v=abb19e3e5-20261211-234014",
  "./src/js/whereAreWe.js?v=abb19e3e5-20261211-234014",
  "./src/js/drama.js?v=abb19e3e5-20261211-234014",
  "./src/js/move-anim.js?v=abb19e3e5-20261211-234014",
  "./src/js/presentation.js?v=abb19e3e5-20261211-234014",
  "./src/js/sprites.js?v=abb19e3e5-20261211-234014",
  "./src/js/tile-scenes.js?v=abb19e3e5-20261211-234014",
  "./src/js/regional-audio.js?v=abb19e3e5-20261211-234014",
  "./src/js/favor-company.js?v=abb19e3e5-20261211-234014",
  "./src/js/timeSettlement.js?v=abb19e3e5-20261211-234014",
  "./src/js/app.js?v=abb19e3e5-20261211-234014",
  "./src/js/feel-audio.js?v=abb19e3e5-20261211-234014",
  "./manifest.json?v=abb19e3e5-20261211-234014",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=abb19e3e5-20261211-234014",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=abb19e3e5-20261211-234014",
  "./src/data/alienPlayers.json?v=abb19e3e5-20261211-234014",
  "./src/data/animals.json?v=abb19e3e5-20261211-234014",
  "./src/data/arrivalText.json?v=abb19e3e5-20261211-234014",
  "./src/data/background_survivors.json?v=abb19e3e5-20261211-234014",
  "./src/data/biomes.json?v=abb19e3e5-20261211-234014",
  "./src/data/books.json?v=abb19e3e5-20261211-234014",
  "./src/data/build-notes.json?v=abb19e3e5-20261211-234014",
  "./src/data/cell_defs.json?v=abb19e3e5-20261211-234014",
  "./src/data/characterGen.json?v=abb19e3e5-20261211-234014",
  "./src/data/climates.json?v=abb19e3e5-20261211-234014",
  "./src/data/contests.json?v=abb19e3e5-20261211-234014",
  "./src/data/cooking.json?v=abb19e3e5-20261211-234014",
  "./src/data/events.json?v=abb19e3e5-20261211-234014",
  "./src/data/evolutions.json?v=abb19e3e5-20261211-234014",
  "./src/data/favor-rules.json?v=abb19e3e5-20261211-234014",
  "./src/data/feast-surge.json?v=abb19e3e5-20261211-234014",
  "./src/data/foreignSpeech.json?v=abb19e3e5-20261211-234014",
  "./src/data/gardening.json?v=abb19e3e5-20261211-234014",
  "./src/data/godpaths.json?v=abb19e3e5-20261211-234014",
  "./src/data/items.json?v=abb19e3e5-20261211-234014",
  "./src/data/justiceVoice.json?v=abb19e3e5-20261211-234014",
  "./src/data/knowledge.json?v=abb19e3e5-20261211-234014",
  "./src/data/ladder-capstones.json?v=abb19e3e5-20261211-234014",
  "./src/data/lifeseeds.json?v=abb19e3e5-20261211-234014",
  "./src/data/locations.json?v=abb19e3e5-20261211-234014",
  "./src/data/monsterBehaviors.json?v=abb19e3e5-20261211-234014",
  "./src/data/monsters.json?v=abb19e3e5-20261211-234014",
  "./src/data/nameCultures.json?v=abb19e3e5-20261211-234014",
  "./src/data/originPicker.json?v=abb19e3e5-20261211-234014",
  "./src/data/pellet-boost.json?v=abb19e3e5-20261211-234014",
  "./src/data/plants.json?v=abb19e3e5-20261211-234014",
  "./src/data/presentation.json?v=abb19e3e5-20261211-234014",
  "./src/data/recipes.json?v=abb19e3e5-20261211-234014",
  "./src/data/regions.json?v=abb19e3e5-20261211-234014",
  "./src/data/relicEnhancements.json?v=abb19e3e5-20261211-234014",
  "./src/data/reward-economy.json?v=abb19e3e5-20261211-234014",
  "./src/data/schemas.json?v=abb19e3e5-20261211-234014",
  "./src/data/statusEffects.json?v=abb19e3e5-20261211-234014",
  "./src/data/synergies.json?v=abb19e3e5-20261211-234014",
  "./src/data/table-beats.json?v=abb19e3e5-20261211-234014",
  "./src/data/table-endings.json?v=abb19e3e5-20261211-234014",
  "./src/data/titans.json?v=abb19e3e5-20261211-234014",
  "./src/data/tracks.json?v=abb19e3e5-20261211-234014",
  "./src/data/villagers.json?v=abb19e3e5-20261211-234014",
  "./src/data/wave-ledger.json?v=abb19e3e5-20261211-234014"
];
// END GENERATED OFFLINE ASSETS

self.addEventListener('install', e => {
  // Cache everything fresh for this version, then sit in "waiting" —
  // do NOT skipWaiting here; the page decides when to switch.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(resp => {
        // Only cache successful same-origin basics; game data is versioned by CACHE.
        // AUDIO RUNTIME CACHE (2026-10-12): voice lines are 14MB — too heavy to
        // precache at install, but the fetch handler never stored them, so the
        // offline PWA lost all voice after first install. Cache audio responses
        // at runtime: play once online, then it works offline.
        try {
          const ct = resp.headers.get('content-type') || '';
          if (resp.ok && (ct.indexOf('audio/') === 0 || e.request.url.indexOf('/src/audio/') !== -1)) {
            const copy = resp.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
          }
        } catch (err) { /* cache failure must never break playback */ }
        return resp;
      }).catch(() => {
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        throw new Error('offline');
      });
    })
  );
});
