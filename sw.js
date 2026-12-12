/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = 'd0636fe03-20261212-053937';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=d0636fe03-20261212-053937",
  "./src/js/engine/modifiers.js?v=d0636fe03-20261212-053937",
  "./src/js/engine/calories.js?v=d0636fe03-20261212-053937",
  "./src/js/engine/day.js?v=d0636fe03-20261212-053937",
  "./src/js/engine/forage.js?v=d0636fe03-20261212-053937",
  "./src/js/engine/combat.js?v=d0636fe03-20261212-053937",
  "./src/js/audio-registry.js?v=d0636fe03-20261212-053937",
  "./src/js/text.js?v=d0636fe03-20261212-053937",
  "./src/js/game.js?v=d0636fe03-20261212-053937",
  "./src/js/encounters.js?v=d0636fe03-20261212-053937",
  "./src/js/conversation.js?v=d0636fe03-20261212-053937",
  "./src/js/convo-mood.js?v=d0636fe03-20261212-053937",
  "./src/js/convoTopics.js?v=d0636fe03-20261212-053937",
  "./src/js/naming-rite.js?v=d0636fe03-20261212-053937",
  "./src/js/convo-wants.js?v=d0636fe03-20261212-053937",
  "./src/js/convo-dialogue.js?v=d0636fe03-20261212-053937",
  "./src/js/convo-beats.js?v=d0636fe03-20261212-053937",
  "./src/js/convo-scene.js?v=d0636fe03-20261212-053937",
  "./src/js/voice-piper.js?v=d0636fe03-20261212-053937",
  "./src/js/voice-system.js?v=d0636fe03-20261212-053937",
  "./src/js/examine.js?v=d0636fe03-20261212-053937",
  "./src/js/equipment.js?v=d0636fe03-20261212-053937",
  "./src/js/journal.js?v=d0636fe03-20261212-053937",
  "./src/js/party.js?v=d0636fe03-20261212-053937",
  "./src/js/favor-water.js?v=d0636fe03-20261212-053937",
  "./src/js/favor-forage.js?v=d0636fe03-20261212-053937",
  "./src/js/favor-outing.js?v=d0636fe03-20261212-053937",
  "./src/js/party-formal.js?v=d0636fe03-20261212-053937",
  "./src/js/truth.js?v=d0636fe03-20261212-053937",
  "./src/js/galactic-cast.js?v=d0636fe03-20261212-053937",
  "./src/js/contests.js?v=d0636fe03-20261212-053937",
  "./src/js/broadcast.js?v=d0636fe03-20261212-053937",
  "./src/js/contestEngine.js?v=d0636fe03-20261212-053937",
  "./src/js/alienPlayers.js?v=d0636fe03-20261212-053937",
  "./src/js/storage.js?v=d0636fe03-20261212-053937",
  "./src/js/perceive.js?v=d0636fe03-20261212-053937",
  "./src/js/carexplore.js?v=d0636fe03-20261212-053937",
  "./src/js/justice.js?v=d0636fe03-20261212-053937",
  "./src/js/food.js?v=d0636fe03-20261212-053937",
  "./src/js/betrayal.js?v=d0636fe03-20261212-053937",
  "./src/js/corpses.js?v=d0636fe03-20261212-053937",
  "./src/js/corruption.js?v=d0636fe03-20261212-053937",
  "./src/js/lifeseed.js?v=d0636fe03-20261212-053937",
  "./src/js/spawn-knack.js?v=d0636fe03-20261212-053937",
  "./src/js/trial-deeds.js?v=d0636fe03-20261212-053937",
  "./src/js/practice-deeds.js?v=d0636fe03-20261212-053937",
  "./src/js/tracks.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-build.js?v=d0636fe03-20261212-053937",
  "./src/js/progression.js?v=d0636fe03-20261212-053937",
  "./src/js/waveLedger.js?v=d0636fe03-20261212-053937",
  "./src/js/standing.js?v=d0636fe03-20261212-053937",
  "./src/js/ladder.js?v=d0636fe03-20261212-053937",
  "./src/js/feastBuff.js?v=d0636fe03-20261212-053937",
  "./src/js/ledger.js?v=d0636fe03-20261212-053937",
  "./src/js/exposure.js?v=d0636fe03-20261212-053937",
  "./src/js/abilityActions.js?v=d0636fe03-20261212-053937",
  "./src/js/buildarounds.js?v=d0636fe03-20261212-053937",
  "./src/js/foodPower.js?v=d0636fe03-20261212-053937",
  "./src/js/monsterBehaviors.js?v=d0636fe03-20261212-053937",
  "./src/js/partyTactics.js?v=d0636fe03-20261212-053937",
  "./src/js/sigW3a.js?v=d0636fe03-20261212-053937",
  "./src/js/statusEffects.js?v=d0636fe03-20261212-053937",
  "./src/js/sigW3b.js?v=d0636fe03-20261212-053937",
  "./src/js/metaProgression.js?v=d0636fe03-20261212-053937",
  "./src/js/sigW3c.js?v=d0636fe03-20261212-053937",
  "./src/js/sigW4.js?v=d0636fe03-20261212-053937",
  "./src/js/sigW5.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-agency.js?v=d0636fe03-20261212-053937",
  "./src/js/win-plan.js?v=d0636fe03-20261212-053937",
  "./src/js/npc-triggers.js?v=d0636fe03-20261212-053937",
  "./src/js/fieldFights.js?v=d0636fe03-20261212-053937",
  "./src/js/party-wiring.js?v=d0636fe03-20261212-053937",
  "./src/js/party-bond.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-objectives.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-goals.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-brain.js?v=d0636fe03-20261212-053937",
  "./src/js/bond-initiation.js?v=d0636fe03-20261212-053937",
  "./src/js/villager-mapmem.js?v=d0636fe03-20261212-053937",
  "./src/js/codex-people.js?v=d0636fe03-20261212-053937",
  "./src/js/fallen-memorial.js?v=d0636fe03-20261212-053937",
  "./src/js/graves.js?v=d0636fe03-20261212-053937",
  "./src/js/membership.js?v=d0636fe03-20261212-053937",
  "./src/js/gardenCultivation.js?v=d0636fe03-20261212-053937",
  "./src/js/havenGrowth.js?v=d0636fe03-20261212-053937",
  "./src/js/shelter.js?v=d0636fe03-20261212-053937",
  "./src/js/hierarchy.js?v=d0636fe03-20261212-053937",
  "./src/js/scaleDiscovery.js?v=d0636fe03-20261212-053937",
  "./src/js/comms.js?v=d0636fe03-20261212-053937",
  "./src/js/table.js?v=d0636fe03-20261212-053937",
  "./src/js/pods.js?v=d0636fe03-20261212-053937",
  "./src/js/titans.js?v=d0636fe03-20261212-053937",
  "./src/js/finale-campaign.js?v=d0636fe03-20261212-053937",
  "./src/js/godhood.js?v=d0636fe03-20261212-053937",
  "./src/js/pantheon.js?v=d0636fe03-20261212-053937",
  "./src/js/records.js?v=d0636fe03-20261212-053937",
  "./src/js/table-feared.js?v=d0636fe03-20261212-053937",
  "./src/js/table-indispensable.js?v=d0636fe03-20261212-053937",
  "./src/js/table-beloved.js?v=d0636fe03-20261212-053937",
  "./src/js/table-witness.js?v=d0636fe03-20261212-053937",
  "./src/js/table-assimilated.js?v=d0636fe03-20261212-053937",
  "./src/js/table-defiant.js?v=d0636fe03-20261212-053937",
  "./src/js/relay-ext.js?v=d0636fe03-20261212-053937",
  "./src/js/relay-dialogue.js?v=d0636fe03-20261212-053937",
  "./src/js/table-relay.js?v=d0636fe03-20261212-053937",
  "./src/js/safetynets.js?v=d0636fe03-20261212-053937",
  "./src/js/villageAgency.js?v=d0636fe03-20261212-053937",
  "./src/js/memdepth.js?v=d0636fe03-20261212-053937",
  "./src/js/overtime.js?v=d0636fe03-20261212-053937",
  "./src/js/network-campaign.js?v=d0636fe03-20261212-053937",
  "./src/js/debug-scenarios.js?v=d0636fe03-20261212-053937",
  "./src/js/keepsakes.js?v=d0636fe03-20261212-053937",
  "./src/js/skill-teaching.js?v=d0636fe03-20261212-053937",
  "./src/js/person-trust.js?v=d0636fe03-20261212-053937",
  "./src/js/companion-score.js?v=d0636fe03-20261212-053937",
  "./src/js/world.js?v=d0636fe03-20261212-053937",
  "./src/js/nomad.js?v=d0636fe03-20261212-053937",
  "./src/js/nomad-wild.js?v=d0636fe03-20261212-053937",
  "./src/js/nomad-scenes.js?v=d0636fe03-20261212-053937",
  "./src/js/nomad-drive.js?v=d0636fe03-20261212-053937",
  "./src/js/temperature.js?v=d0636fe03-20261212-053937",
  "./src/js/godpath.js?v=d0636fe03-20261212-053937",
  "./src/js/godverbs.js?v=d0636fe03-20261212-053937",
  "./src/js/endingKey.js?v=d0636fe03-20261212-053937",
  "./src/js/telemetry-hooks.js?v=d0636fe03-20261212-053937",
  "./src/js/finishLog.js?v=d0636fe03-20261212-053937",
  "./src/js/feel.js?v=d0636fe03-20261212-053937",
  "./src/js/build.js?v=d0636fe03-20261212-053937",
  "./src/js/whereAreWe.js?v=d0636fe03-20261212-053937",
  "./src/js/drama.js?v=d0636fe03-20261212-053937",
  "./src/js/move-anim.js?v=d0636fe03-20261212-053937",
  "./src/js/presentation.js?v=d0636fe03-20261212-053937",
  "./src/js/sprites.js?v=d0636fe03-20261212-053937",
  "./src/js/tile-scenes.js?v=d0636fe03-20261212-053937",
  "./src/js/regional-audio.js?v=d0636fe03-20261212-053937",
  "./src/js/favor-company.js?v=d0636fe03-20261212-053937",
  "./src/js/timeSettlement.js?v=d0636fe03-20261212-053937",
  "./src/js/app.js?v=d0636fe03-20261212-053937",
  "./src/js/feel-audio.js?v=d0636fe03-20261212-053937",
  "./manifest.json?v=d0636fe03-20261212-053937",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=d0636fe03-20261212-053937",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=d0636fe03-20261212-053937",
  "./src/data/alienPlayers.json?v=d0636fe03-20261212-053937",
  "./src/data/animals.json?v=d0636fe03-20261212-053937",
  "./src/data/arrivalText.json?v=d0636fe03-20261212-053937",
  "./src/data/background_survivors.json?v=d0636fe03-20261212-053937",
  "./src/data/biomes.json?v=d0636fe03-20261212-053937",
  "./src/data/books.json?v=d0636fe03-20261212-053937",
  "./src/data/build-notes.json?v=d0636fe03-20261212-053937",
  "./src/data/cell_defs.json?v=d0636fe03-20261212-053937",
  "./src/data/characterGen.json?v=d0636fe03-20261212-053937",
  "./src/data/climates.json?v=d0636fe03-20261212-053937",
  "./src/data/contests.json?v=d0636fe03-20261212-053937",
  "./src/data/cooking.json?v=d0636fe03-20261212-053937",
  "./src/data/events.json?v=d0636fe03-20261212-053937",
  "./src/data/evolutions.json?v=d0636fe03-20261212-053937",
  "./src/data/favor-rules.json?v=d0636fe03-20261212-053937",
  "./src/data/feast-surge.json?v=d0636fe03-20261212-053937",
  "./src/data/foreignSpeech.json?v=d0636fe03-20261212-053937",
  "./src/data/gardening.json?v=d0636fe03-20261212-053937",
  "./src/data/godpaths.json?v=d0636fe03-20261212-053937",
  "./src/data/items.json?v=d0636fe03-20261212-053937",
  "./src/data/justiceVoice.json?v=d0636fe03-20261212-053937",
  "./src/data/knowledge.json?v=d0636fe03-20261212-053937",
  "./src/data/ladder-capstones.json?v=d0636fe03-20261212-053937",
  "./src/data/lifeseeds.json?v=d0636fe03-20261212-053937",
  "./src/data/locations.json?v=d0636fe03-20261212-053937",
  "./src/data/monsterBehaviors.json?v=d0636fe03-20261212-053937",
  "./src/data/monsters.json?v=d0636fe03-20261212-053937",
  "./src/data/nameCultures.json?v=d0636fe03-20261212-053937",
  "./src/data/originPicker.json?v=d0636fe03-20261212-053937",
  "./src/data/pellet-boost.json?v=d0636fe03-20261212-053937",
  "./src/data/plants.json?v=d0636fe03-20261212-053937",
  "./src/data/presentation.json?v=d0636fe03-20261212-053937",
  "./src/data/recipes.json?v=d0636fe03-20261212-053937",
  "./src/data/regions.json?v=d0636fe03-20261212-053937",
  "./src/data/relicEnhancements.json?v=d0636fe03-20261212-053937",
  "./src/data/reward-economy.json?v=d0636fe03-20261212-053937",
  "./src/data/schemas.json?v=d0636fe03-20261212-053937",
  "./src/data/statusEffects.json?v=d0636fe03-20261212-053937",
  "./src/data/synergies.json?v=d0636fe03-20261212-053937",
  "./src/data/table-beats.json?v=d0636fe03-20261212-053937",
  "./src/data/table-endings.json?v=d0636fe03-20261212-053937",
  "./src/data/titans.json?v=d0636fe03-20261212-053937",
  "./src/data/tracks.json?v=d0636fe03-20261212-053937",
  "./src/data/villagers.json?v=d0636fe03-20261212-053937",
  "./src/data/wave-ledger.json?v=d0636fe03-20261212-053937"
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
