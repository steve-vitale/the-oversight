/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = 'b1aab5be4-20261212-175045';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=b1aab5be4-20261212-175045",
  "./src/js/engine/modifiers.js?v=b1aab5be4-20261212-175045",
  "./src/js/engine/calories.js?v=b1aab5be4-20261212-175045",
  "./src/js/engine/day.js?v=b1aab5be4-20261212-175045",
  "./src/js/engine/forage.js?v=b1aab5be4-20261212-175045",
  "./src/js/engine/combat.js?v=b1aab5be4-20261212-175045",
  "./src/js/audio-registry.js?v=b1aab5be4-20261212-175045",
  "./src/js/text.js?v=b1aab5be4-20261212-175045",
  "./src/js/game.js?v=b1aab5be4-20261212-175045",
  "./src/js/encounters.js?v=b1aab5be4-20261212-175045",
  "./src/js/conversation.js?v=b1aab5be4-20261212-175045",
  "./src/js/convo-mood.js?v=b1aab5be4-20261212-175045",
  "./src/js/convoTopics.js?v=b1aab5be4-20261212-175045",
  "./src/js/naming-rite.js?v=b1aab5be4-20261212-175045",
  "./src/js/convo-wants.js?v=b1aab5be4-20261212-175045",
  "./src/js/convo-dialogue.js?v=b1aab5be4-20261212-175045",
  "./src/js/convo-beats.js?v=b1aab5be4-20261212-175045",
  "./src/js/convo-scene.js?v=b1aab5be4-20261212-175045",
  "./src/js/voice-piper.js?v=b1aab5be4-20261212-175045",
  "./src/js/voice-system.js?v=b1aab5be4-20261212-175045",
  "./src/js/examine.js?v=b1aab5be4-20261212-175045",
  "./src/js/equipment.js?v=b1aab5be4-20261212-175045",
  "./src/js/journal.js?v=b1aab5be4-20261212-175045",
  "./src/js/party.js?v=b1aab5be4-20261212-175045",
  "./src/js/favor-water.js?v=b1aab5be4-20261212-175045",
  "./src/js/favor-forage.js?v=b1aab5be4-20261212-175045",
  "./src/js/favor-outing.js?v=b1aab5be4-20261212-175045",
  "./src/js/party-formal.js?v=b1aab5be4-20261212-175045",
  "./src/js/truth.js?v=b1aab5be4-20261212-175045",
  "./src/js/galactic-cast.js?v=b1aab5be4-20261212-175045",
  "./src/js/contests.js?v=b1aab5be4-20261212-175045",
  "./src/js/broadcast.js?v=b1aab5be4-20261212-175045",
  "./src/js/contestEngine.js?v=b1aab5be4-20261212-175045",
  "./src/js/alienPlayers.js?v=b1aab5be4-20261212-175045",
  "./src/js/storage.js?v=b1aab5be4-20261212-175045",
  "./src/js/perceive.js?v=b1aab5be4-20261212-175045",
  "./src/js/carexplore.js?v=b1aab5be4-20261212-175045",
  "./src/js/justice.js?v=b1aab5be4-20261212-175045",
  "./src/js/food.js?v=b1aab5be4-20261212-175045",
  "./src/js/betrayal.js?v=b1aab5be4-20261212-175045",
  "./src/js/corpses.js?v=b1aab5be4-20261212-175045",
  "./src/js/corruption.js?v=b1aab5be4-20261212-175045",
  "./src/js/lifeseed.js?v=b1aab5be4-20261212-175045",
  "./src/js/spawn-knack.js?v=b1aab5be4-20261212-175045",
  "./src/js/trial-deeds.js?v=b1aab5be4-20261212-175045",
  "./src/js/practice-deeds.js?v=b1aab5be4-20261212-175045",
  "./src/js/tracks.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-build.js?v=b1aab5be4-20261212-175045",
  "./src/js/progression.js?v=b1aab5be4-20261212-175045",
  "./src/js/waveLedger.js?v=b1aab5be4-20261212-175045",
  "./src/js/standing.js?v=b1aab5be4-20261212-175045",
  "./src/js/ladder.js?v=b1aab5be4-20261212-175045",
  "./src/js/feastBuff.js?v=b1aab5be4-20261212-175045",
  "./src/js/ledger.js?v=b1aab5be4-20261212-175045",
  "./src/js/exposure.js?v=b1aab5be4-20261212-175045",
  "./src/js/abilityActions.js?v=b1aab5be4-20261212-175045",
  "./src/js/buildarounds.js?v=b1aab5be4-20261212-175045",
  "./src/js/foodPower.js?v=b1aab5be4-20261212-175045",
  "./src/js/monsterBehaviors.js?v=b1aab5be4-20261212-175045",
  "./src/js/partyTactics.js?v=b1aab5be4-20261212-175045",
  "./src/js/sigW3a.js?v=b1aab5be4-20261212-175045",
  "./src/js/statusEffects.js?v=b1aab5be4-20261212-175045",
  "./src/js/sigW3b.js?v=b1aab5be4-20261212-175045",
  "./src/js/metaProgression.js?v=b1aab5be4-20261212-175045",
  "./src/js/sigW3c.js?v=b1aab5be4-20261212-175045",
  "./src/js/sigW4.js?v=b1aab5be4-20261212-175045",
  "./src/js/sigW5.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-agency.js?v=b1aab5be4-20261212-175045",
  "./src/js/win-plan.js?v=b1aab5be4-20261212-175045",
  "./src/js/npc-triggers.js?v=b1aab5be4-20261212-175045",
  "./src/js/fieldFights.js?v=b1aab5be4-20261212-175045",
  "./src/js/party-wiring.js?v=b1aab5be4-20261212-175045",
  "./src/js/party-bond.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-objectives.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-goals.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-brain.js?v=b1aab5be4-20261212-175045",
  "./src/js/bond-initiation.js?v=b1aab5be4-20261212-175045",
  "./src/js/villager-mapmem.js?v=b1aab5be4-20261212-175045",
  "./src/js/codex-people.js?v=b1aab5be4-20261212-175045",
  "./src/js/fallen-memorial.js?v=b1aab5be4-20261212-175045",
  "./src/js/graves.js?v=b1aab5be4-20261212-175045",
  "./src/js/membership.js?v=b1aab5be4-20261212-175045",
  "./src/js/gardenCultivation.js?v=b1aab5be4-20261212-175045",
  "./src/js/havenGrowth.js?v=b1aab5be4-20261212-175045",
  "./src/js/shelter.js?v=b1aab5be4-20261212-175045",
  "./src/js/hierarchy.js?v=b1aab5be4-20261212-175045",
  "./src/js/scaleDiscovery.js?v=b1aab5be4-20261212-175045",
  "./src/js/comms.js?v=b1aab5be4-20261212-175045",
  "./src/js/table.js?v=b1aab5be4-20261212-175045",
  "./src/js/pods.js?v=b1aab5be4-20261212-175045",
  "./src/js/titans.js?v=b1aab5be4-20261212-175045",
  "./src/js/finale-campaign.js?v=b1aab5be4-20261212-175045",
  "./src/js/godhood.js?v=b1aab5be4-20261212-175045",
  "./src/js/pantheon.js?v=b1aab5be4-20261212-175045",
  "./src/js/records.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-feared.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-indispensable.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-beloved.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-witness.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-assimilated.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-defiant.js?v=b1aab5be4-20261212-175045",
  "./src/js/relay-ext.js?v=b1aab5be4-20261212-175045",
  "./src/js/relay-dialogue.js?v=b1aab5be4-20261212-175045",
  "./src/js/table-relay.js?v=b1aab5be4-20261212-175045",
  "./src/js/safetynets.js?v=b1aab5be4-20261212-175045",
  "./src/js/villageAgency.js?v=b1aab5be4-20261212-175045",
  "./src/js/memdepth.js?v=b1aab5be4-20261212-175045",
  "./src/js/overtime.js?v=b1aab5be4-20261212-175045",
  "./src/js/network-campaign.js?v=b1aab5be4-20261212-175045",
  "./src/js/debug-scenarios.js?v=b1aab5be4-20261212-175045",
  "./src/js/keepsakes.js?v=b1aab5be4-20261212-175045",
  "./src/js/skill-teaching.js?v=b1aab5be4-20261212-175045",
  "./src/js/person-trust.js?v=b1aab5be4-20261212-175045",
  "./src/js/companion-score.js?v=b1aab5be4-20261212-175045",
  "./src/js/world.js?v=b1aab5be4-20261212-175045",
  "./src/js/nomad.js?v=b1aab5be4-20261212-175045",
  "./src/js/nomad-wild.js?v=b1aab5be4-20261212-175045",
  "./src/js/nomad-scenes.js?v=b1aab5be4-20261212-175045",
  "./src/js/nomad-drive.js?v=b1aab5be4-20261212-175045",
  "./src/js/temperature.js?v=b1aab5be4-20261212-175045",
  "./src/js/godpath.js?v=b1aab5be4-20261212-175045",
  "./src/js/godverbs.js?v=b1aab5be4-20261212-175045",
  "./src/js/endingKey.js?v=b1aab5be4-20261212-175045",
  "./src/js/telemetry-hooks.js?v=b1aab5be4-20261212-175045",
  "./src/js/finishLog.js?v=b1aab5be4-20261212-175045",
  "./src/js/feel.js?v=b1aab5be4-20261212-175045",
  "./src/js/build.js?v=b1aab5be4-20261212-175045",
  "./src/js/whereAreWe.js?v=b1aab5be4-20261212-175045",
  "./src/js/drama.js?v=b1aab5be4-20261212-175045",
  "./src/js/move-anim.js?v=b1aab5be4-20261212-175045",
  "./src/js/presentation.js?v=b1aab5be4-20261212-175045",
  "./src/js/sprites.js?v=b1aab5be4-20261212-175045",
  "./src/js/tile-scenes.js?v=b1aab5be4-20261212-175045",
  "./src/js/regional-audio.js?v=b1aab5be4-20261212-175045",
  "./src/js/favor-company.js?v=b1aab5be4-20261212-175045",
  "./src/js/timeSettlement.js?v=b1aab5be4-20261212-175045",
  "./src/js/app.js?v=b1aab5be4-20261212-175045",
  "./src/js/feel-audio.js?v=b1aab5be4-20261212-175045",
  "./manifest.json?v=b1aab5be4-20261212-175045",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=b1aab5be4-20261212-175045",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=b1aab5be4-20261212-175045",
  "./src/data/alienPlayers.json?v=b1aab5be4-20261212-175045",
  "./src/data/animals.json?v=b1aab5be4-20261212-175045",
  "./src/data/arrivalText.json?v=b1aab5be4-20261212-175045",
  "./src/data/background_survivors.json?v=b1aab5be4-20261212-175045",
  "./src/data/biomes.json?v=b1aab5be4-20261212-175045",
  "./src/data/books.json?v=b1aab5be4-20261212-175045",
  "./src/data/build-notes.json?v=b1aab5be4-20261212-175045",
  "./src/data/cell_defs.json?v=b1aab5be4-20261212-175045",
  "./src/data/characterGen.json?v=b1aab5be4-20261212-175045",
  "./src/data/climates.json?v=b1aab5be4-20261212-175045",
  "./src/data/contests.json?v=b1aab5be4-20261212-175045",
  "./src/data/cooking.json?v=b1aab5be4-20261212-175045",
  "./src/data/events.json?v=b1aab5be4-20261212-175045",
  "./src/data/evolutions.json?v=b1aab5be4-20261212-175045",
  "./src/data/favor-rules.json?v=b1aab5be4-20261212-175045",
  "./src/data/feast-surge.json?v=b1aab5be4-20261212-175045",
  "./src/data/foreignSpeech.json?v=b1aab5be4-20261212-175045",
  "./src/data/gardening.json?v=b1aab5be4-20261212-175045",
  "./src/data/godpaths.json?v=b1aab5be4-20261212-175045",
  "./src/data/items.json?v=b1aab5be4-20261212-175045",
  "./src/data/justiceVoice.json?v=b1aab5be4-20261212-175045",
  "./src/data/knowledge.json?v=b1aab5be4-20261212-175045",
  "./src/data/ladder-capstones.json?v=b1aab5be4-20261212-175045",
  "./src/data/lifeseeds.json?v=b1aab5be4-20261212-175045",
  "./src/data/locations.json?v=b1aab5be4-20261212-175045",
  "./src/data/monsterBehaviors.json?v=b1aab5be4-20261212-175045",
  "./src/data/monsters.json?v=b1aab5be4-20261212-175045",
  "./src/data/nameCultures.json?v=b1aab5be4-20261212-175045",
  "./src/data/originPicker.json?v=b1aab5be4-20261212-175045",
  "./src/data/pellet-boost.json?v=b1aab5be4-20261212-175045",
  "./src/data/plants.json?v=b1aab5be4-20261212-175045",
  "./src/data/presentation.json?v=b1aab5be4-20261212-175045",
  "./src/data/recipes.json?v=b1aab5be4-20261212-175045",
  "./src/data/regions.json?v=b1aab5be4-20261212-175045",
  "./src/data/relicEnhancements.json?v=b1aab5be4-20261212-175045",
  "./src/data/reward-economy.json?v=b1aab5be4-20261212-175045",
  "./src/data/schemas.json?v=b1aab5be4-20261212-175045",
  "./src/data/statusEffects.json?v=b1aab5be4-20261212-175045",
  "./src/data/synergies.json?v=b1aab5be4-20261212-175045",
  "./src/data/table-beats.json?v=b1aab5be4-20261212-175045",
  "./src/data/table-endings.json?v=b1aab5be4-20261212-175045",
  "./src/data/titans.json?v=b1aab5be4-20261212-175045",
  "./src/data/tracks.json?v=b1aab5be4-20261212-175045",
  "./src/data/villagers.json?v=b1aab5be4-20261212-175045",
  "./src/data/wave-ledger.json?v=b1aab5be4-20261212-175045"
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
