/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = 'f42626ae4-20261212-112451';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=f42626ae4-20261212-112451",
  "./src/js/engine/modifiers.js?v=f42626ae4-20261212-112451",
  "./src/js/engine/calories.js?v=f42626ae4-20261212-112451",
  "./src/js/engine/day.js?v=f42626ae4-20261212-112451",
  "./src/js/engine/forage.js?v=f42626ae4-20261212-112451",
  "./src/js/engine/combat.js?v=f42626ae4-20261212-112451",
  "./src/js/audio-registry.js?v=f42626ae4-20261212-112451",
  "./src/js/text.js?v=f42626ae4-20261212-112451",
  "./src/js/game.js?v=f42626ae4-20261212-112451",
  "./src/js/encounters.js?v=f42626ae4-20261212-112451",
  "./src/js/conversation.js?v=f42626ae4-20261212-112451",
  "./src/js/convo-mood.js?v=f42626ae4-20261212-112451",
  "./src/js/convoTopics.js?v=f42626ae4-20261212-112451",
  "./src/js/naming-rite.js?v=f42626ae4-20261212-112451",
  "./src/js/convo-wants.js?v=f42626ae4-20261212-112451",
  "./src/js/convo-dialogue.js?v=f42626ae4-20261212-112451",
  "./src/js/convo-beats.js?v=f42626ae4-20261212-112451",
  "./src/js/convo-scene.js?v=f42626ae4-20261212-112451",
  "./src/js/voice-piper.js?v=f42626ae4-20261212-112451",
  "./src/js/voice-system.js?v=f42626ae4-20261212-112451",
  "./src/js/examine.js?v=f42626ae4-20261212-112451",
  "./src/js/equipment.js?v=f42626ae4-20261212-112451",
  "./src/js/journal.js?v=f42626ae4-20261212-112451",
  "./src/js/party.js?v=f42626ae4-20261212-112451",
  "./src/js/favor-water.js?v=f42626ae4-20261212-112451",
  "./src/js/favor-forage.js?v=f42626ae4-20261212-112451",
  "./src/js/favor-outing.js?v=f42626ae4-20261212-112451",
  "./src/js/party-formal.js?v=f42626ae4-20261212-112451",
  "./src/js/truth.js?v=f42626ae4-20261212-112451",
  "./src/js/galactic-cast.js?v=f42626ae4-20261212-112451",
  "./src/js/contests.js?v=f42626ae4-20261212-112451",
  "./src/js/broadcast.js?v=f42626ae4-20261212-112451",
  "./src/js/contestEngine.js?v=f42626ae4-20261212-112451",
  "./src/js/alienPlayers.js?v=f42626ae4-20261212-112451",
  "./src/js/storage.js?v=f42626ae4-20261212-112451",
  "./src/js/perceive.js?v=f42626ae4-20261212-112451",
  "./src/js/carexplore.js?v=f42626ae4-20261212-112451",
  "./src/js/justice.js?v=f42626ae4-20261212-112451",
  "./src/js/food.js?v=f42626ae4-20261212-112451",
  "./src/js/betrayal.js?v=f42626ae4-20261212-112451",
  "./src/js/corpses.js?v=f42626ae4-20261212-112451",
  "./src/js/corruption.js?v=f42626ae4-20261212-112451",
  "./src/js/lifeseed.js?v=f42626ae4-20261212-112451",
  "./src/js/spawn-knack.js?v=f42626ae4-20261212-112451",
  "./src/js/trial-deeds.js?v=f42626ae4-20261212-112451",
  "./src/js/practice-deeds.js?v=f42626ae4-20261212-112451",
  "./src/js/tracks.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-build.js?v=f42626ae4-20261212-112451",
  "./src/js/progression.js?v=f42626ae4-20261212-112451",
  "./src/js/waveLedger.js?v=f42626ae4-20261212-112451",
  "./src/js/standing.js?v=f42626ae4-20261212-112451",
  "./src/js/ladder.js?v=f42626ae4-20261212-112451",
  "./src/js/feastBuff.js?v=f42626ae4-20261212-112451",
  "./src/js/ledger.js?v=f42626ae4-20261212-112451",
  "./src/js/exposure.js?v=f42626ae4-20261212-112451",
  "./src/js/abilityActions.js?v=f42626ae4-20261212-112451",
  "./src/js/buildarounds.js?v=f42626ae4-20261212-112451",
  "./src/js/foodPower.js?v=f42626ae4-20261212-112451",
  "./src/js/monsterBehaviors.js?v=f42626ae4-20261212-112451",
  "./src/js/partyTactics.js?v=f42626ae4-20261212-112451",
  "./src/js/sigW3a.js?v=f42626ae4-20261212-112451",
  "./src/js/statusEffects.js?v=f42626ae4-20261212-112451",
  "./src/js/sigW3b.js?v=f42626ae4-20261212-112451",
  "./src/js/metaProgression.js?v=f42626ae4-20261212-112451",
  "./src/js/sigW3c.js?v=f42626ae4-20261212-112451",
  "./src/js/sigW4.js?v=f42626ae4-20261212-112451",
  "./src/js/sigW5.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-agency.js?v=f42626ae4-20261212-112451",
  "./src/js/win-plan.js?v=f42626ae4-20261212-112451",
  "./src/js/npc-triggers.js?v=f42626ae4-20261212-112451",
  "./src/js/fieldFights.js?v=f42626ae4-20261212-112451",
  "./src/js/party-wiring.js?v=f42626ae4-20261212-112451",
  "./src/js/party-bond.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-objectives.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-goals.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-brain.js?v=f42626ae4-20261212-112451",
  "./src/js/bond-initiation.js?v=f42626ae4-20261212-112451",
  "./src/js/villager-mapmem.js?v=f42626ae4-20261212-112451",
  "./src/js/codex-people.js?v=f42626ae4-20261212-112451",
  "./src/js/fallen-memorial.js?v=f42626ae4-20261212-112451",
  "./src/js/graves.js?v=f42626ae4-20261212-112451",
  "./src/js/membership.js?v=f42626ae4-20261212-112451",
  "./src/js/gardenCultivation.js?v=f42626ae4-20261212-112451",
  "./src/js/havenGrowth.js?v=f42626ae4-20261212-112451",
  "./src/js/shelter.js?v=f42626ae4-20261212-112451",
  "./src/js/hierarchy.js?v=f42626ae4-20261212-112451",
  "./src/js/scaleDiscovery.js?v=f42626ae4-20261212-112451",
  "./src/js/comms.js?v=f42626ae4-20261212-112451",
  "./src/js/table.js?v=f42626ae4-20261212-112451",
  "./src/js/pods.js?v=f42626ae4-20261212-112451",
  "./src/js/titans.js?v=f42626ae4-20261212-112451",
  "./src/js/finale-campaign.js?v=f42626ae4-20261212-112451",
  "./src/js/godhood.js?v=f42626ae4-20261212-112451",
  "./src/js/pantheon.js?v=f42626ae4-20261212-112451",
  "./src/js/records.js?v=f42626ae4-20261212-112451",
  "./src/js/table-feared.js?v=f42626ae4-20261212-112451",
  "./src/js/table-indispensable.js?v=f42626ae4-20261212-112451",
  "./src/js/table-beloved.js?v=f42626ae4-20261212-112451",
  "./src/js/table-witness.js?v=f42626ae4-20261212-112451",
  "./src/js/table-assimilated.js?v=f42626ae4-20261212-112451",
  "./src/js/table-defiant.js?v=f42626ae4-20261212-112451",
  "./src/js/relay-ext.js?v=f42626ae4-20261212-112451",
  "./src/js/relay-dialogue.js?v=f42626ae4-20261212-112451",
  "./src/js/table-relay.js?v=f42626ae4-20261212-112451",
  "./src/js/safetynets.js?v=f42626ae4-20261212-112451",
  "./src/js/villageAgency.js?v=f42626ae4-20261212-112451",
  "./src/js/memdepth.js?v=f42626ae4-20261212-112451",
  "./src/js/overtime.js?v=f42626ae4-20261212-112451",
  "./src/js/network-campaign.js?v=f42626ae4-20261212-112451",
  "./src/js/debug-scenarios.js?v=f42626ae4-20261212-112451",
  "./src/js/keepsakes.js?v=f42626ae4-20261212-112451",
  "./src/js/skill-teaching.js?v=f42626ae4-20261212-112451",
  "./src/js/person-trust.js?v=f42626ae4-20261212-112451",
  "./src/js/companion-score.js?v=f42626ae4-20261212-112451",
  "./src/js/world.js?v=f42626ae4-20261212-112451",
  "./src/js/nomad.js?v=f42626ae4-20261212-112451",
  "./src/js/nomad-wild.js?v=f42626ae4-20261212-112451",
  "./src/js/nomad-scenes.js?v=f42626ae4-20261212-112451",
  "./src/js/nomad-drive.js?v=f42626ae4-20261212-112451",
  "./src/js/temperature.js?v=f42626ae4-20261212-112451",
  "./src/js/godpath.js?v=f42626ae4-20261212-112451",
  "./src/js/godverbs.js?v=f42626ae4-20261212-112451",
  "./src/js/endingKey.js?v=f42626ae4-20261212-112451",
  "./src/js/telemetry-hooks.js?v=f42626ae4-20261212-112451",
  "./src/js/finishLog.js?v=f42626ae4-20261212-112451",
  "./src/js/feel.js?v=f42626ae4-20261212-112451",
  "./src/js/build.js?v=f42626ae4-20261212-112451",
  "./src/js/whereAreWe.js?v=f42626ae4-20261212-112451",
  "./src/js/drama.js?v=f42626ae4-20261212-112451",
  "./src/js/move-anim.js?v=f42626ae4-20261212-112451",
  "./src/js/presentation.js?v=f42626ae4-20261212-112451",
  "./src/js/sprites.js?v=f42626ae4-20261212-112451",
  "./src/js/tile-scenes.js?v=f42626ae4-20261212-112451",
  "./src/js/regional-audio.js?v=f42626ae4-20261212-112451",
  "./src/js/favor-company.js?v=f42626ae4-20261212-112451",
  "./src/js/timeSettlement.js?v=f42626ae4-20261212-112451",
  "./src/js/app.js?v=f42626ae4-20261212-112451",
  "./src/js/feel-audio.js?v=f42626ae4-20261212-112451",
  "./manifest.json?v=f42626ae4-20261212-112451",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=f42626ae4-20261212-112451",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=f42626ae4-20261212-112451",
  "./src/data/alienPlayers.json?v=f42626ae4-20261212-112451",
  "./src/data/animals.json?v=f42626ae4-20261212-112451",
  "./src/data/arrivalText.json?v=f42626ae4-20261212-112451",
  "./src/data/background_survivors.json?v=f42626ae4-20261212-112451",
  "./src/data/biomes.json?v=f42626ae4-20261212-112451",
  "./src/data/books.json?v=f42626ae4-20261212-112451",
  "./src/data/build-notes.json?v=f42626ae4-20261212-112451",
  "./src/data/cell_defs.json?v=f42626ae4-20261212-112451",
  "./src/data/characterGen.json?v=f42626ae4-20261212-112451",
  "./src/data/climates.json?v=f42626ae4-20261212-112451",
  "./src/data/contests.json?v=f42626ae4-20261212-112451",
  "./src/data/cooking.json?v=f42626ae4-20261212-112451",
  "./src/data/events.json?v=f42626ae4-20261212-112451",
  "./src/data/evolutions.json?v=f42626ae4-20261212-112451",
  "./src/data/favor-rules.json?v=f42626ae4-20261212-112451",
  "./src/data/feast-surge.json?v=f42626ae4-20261212-112451",
  "./src/data/foreignSpeech.json?v=f42626ae4-20261212-112451",
  "./src/data/gardening.json?v=f42626ae4-20261212-112451",
  "./src/data/godpaths.json?v=f42626ae4-20261212-112451",
  "./src/data/items.json?v=f42626ae4-20261212-112451",
  "./src/data/justiceVoice.json?v=f42626ae4-20261212-112451",
  "./src/data/knowledge.json?v=f42626ae4-20261212-112451",
  "./src/data/ladder-capstones.json?v=f42626ae4-20261212-112451",
  "./src/data/lifeseeds.json?v=f42626ae4-20261212-112451",
  "./src/data/locations.json?v=f42626ae4-20261212-112451",
  "./src/data/monsterBehaviors.json?v=f42626ae4-20261212-112451",
  "./src/data/monsters.json?v=f42626ae4-20261212-112451",
  "./src/data/nameCultures.json?v=f42626ae4-20261212-112451",
  "./src/data/originPicker.json?v=f42626ae4-20261212-112451",
  "./src/data/pellet-boost.json?v=f42626ae4-20261212-112451",
  "./src/data/plants.json?v=f42626ae4-20261212-112451",
  "./src/data/presentation.json?v=f42626ae4-20261212-112451",
  "./src/data/recipes.json?v=f42626ae4-20261212-112451",
  "./src/data/regions.json?v=f42626ae4-20261212-112451",
  "./src/data/relicEnhancements.json?v=f42626ae4-20261212-112451",
  "./src/data/reward-economy.json?v=f42626ae4-20261212-112451",
  "./src/data/schemas.json?v=f42626ae4-20261212-112451",
  "./src/data/statusEffects.json?v=f42626ae4-20261212-112451",
  "./src/data/synergies.json?v=f42626ae4-20261212-112451",
  "./src/data/table-beats.json?v=f42626ae4-20261212-112451",
  "./src/data/table-endings.json?v=f42626ae4-20261212-112451",
  "./src/data/titans.json?v=f42626ae4-20261212-112451",
  "./src/data/tracks.json?v=f42626ae4-20261212-112451",
  "./src/data/villagers.json?v=f42626ae4-20261212-112451",
  "./src/data/wave-ledger.json?v=f42626ae4-20261212-112451"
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
