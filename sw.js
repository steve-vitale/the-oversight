/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = '5d2540e12-20261212-235057';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/modifiers.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/triggers.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/calories.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/day.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/forage.js?v=5d2540e12-20261212-235057",
  "./src/js/engine/combat.js?v=5d2540e12-20261212-235057",
  "./src/js/audio-registry.js?v=5d2540e12-20261212-235057",
  "./src/js/text.js?v=5d2540e12-20261212-235057",
  "./src/js/game.js?v=5d2540e12-20261212-235057",
  "./src/js/encounters.js?v=5d2540e12-20261212-235057",
  "./src/js/conversation.js?v=5d2540e12-20261212-235057",
  "./src/js/convo-mood.js?v=5d2540e12-20261212-235057",
  "./src/js/convoTopics.js?v=5d2540e12-20261212-235057",
  "./src/js/naming-rite.js?v=5d2540e12-20261212-235057",
  "./src/js/convo-wants.js?v=5d2540e12-20261212-235057",
  "./src/js/convo-dialogue.js?v=5d2540e12-20261212-235057",
  "./src/js/convo-beats.js?v=5d2540e12-20261212-235057",
  "./src/js/convo-scene.js?v=5d2540e12-20261212-235057",
  "./src/js/voice-piper.js?v=5d2540e12-20261212-235057",
  "./src/js/voice-system.js?v=5d2540e12-20261212-235057",
  "./src/js/examine.js?v=5d2540e12-20261212-235057",
  "./src/js/equipment.js?v=5d2540e12-20261212-235057",
  "./src/js/journal.js?v=5d2540e12-20261212-235057",
  "./src/js/party.js?v=5d2540e12-20261212-235057",
  "./src/js/favor-water.js?v=5d2540e12-20261212-235057",
  "./src/js/favor-forage.js?v=5d2540e12-20261212-235057",
  "./src/js/favor-outing.js?v=5d2540e12-20261212-235057",
  "./src/js/party-formal.js?v=5d2540e12-20261212-235057",
  "./src/js/truth.js?v=5d2540e12-20261212-235057",
  "./src/js/galactic-cast.js?v=5d2540e12-20261212-235057",
  "./src/js/contests.js?v=5d2540e12-20261212-235057",
  "./src/js/broadcast.js?v=5d2540e12-20261212-235057",
  "./src/js/contestEngine.js?v=5d2540e12-20261212-235057",
  "./src/js/alienPlayers.js?v=5d2540e12-20261212-235057",
  "./src/js/storage.js?v=5d2540e12-20261212-235057",
  "./src/js/perceive.js?v=5d2540e12-20261212-235057",
  "./src/js/carexplore.js?v=5d2540e12-20261212-235057",
  "./src/js/justice.js?v=5d2540e12-20261212-235057",
  "./src/js/food.js?v=5d2540e12-20261212-235057",
  "./src/js/betrayal.js?v=5d2540e12-20261212-235057",
  "./src/js/corpses.js?v=5d2540e12-20261212-235057",
  "./src/js/corruption.js?v=5d2540e12-20261212-235057",
  "./src/js/lifeseed.js?v=5d2540e12-20261212-235057",
  "./src/js/spawn-knack.js?v=5d2540e12-20261212-235057",
  "./src/js/trial-deeds.js?v=5d2540e12-20261212-235057",
  "./src/js/practice-deeds.js?v=5d2540e12-20261212-235057",
  "./src/js/tracks.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-build.js?v=5d2540e12-20261212-235057",
  "./src/js/progression.js?v=5d2540e12-20261212-235057",
  "./src/js/waveLedger.js?v=5d2540e12-20261212-235057",
  "./src/js/standing.js?v=5d2540e12-20261212-235057",
  "./src/js/ladder.js?v=5d2540e12-20261212-235057",
  "./src/js/feastBuff.js?v=5d2540e12-20261212-235057",
  "./src/js/ledger.js?v=5d2540e12-20261212-235057",
  "./src/js/exposure.js?v=5d2540e12-20261212-235057",
  "./src/js/abilityActions.js?v=5d2540e12-20261212-235057",
  "./src/js/buildarounds.js?v=5d2540e12-20261212-235057",
  "./src/js/foodPower.js?v=5d2540e12-20261212-235057",
  "./src/js/foodStore.js?v=5d2540e12-20261212-235057",
  "./src/js/monsterBehaviors.js?v=5d2540e12-20261212-235057",
  "./src/js/partyTactics.js?v=5d2540e12-20261212-235057",
  "./src/js/sigW3a.js?v=5d2540e12-20261212-235057",
  "./src/js/statusEffects.js?v=5d2540e12-20261212-235057",
  "./src/js/sigW3b.js?v=5d2540e12-20261212-235057",
  "./src/js/metaProgression.js?v=5d2540e12-20261212-235057",
  "./src/js/sigW3c.js?v=5d2540e12-20261212-235057",
  "./src/js/sigW4.js?v=5d2540e12-20261212-235057",
  "./src/js/sigW5.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-agency.js?v=5d2540e12-20261212-235057",
  "./src/js/win-plan.js?v=5d2540e12-20261212-235057",
  "./src/js/npc-triggers.js?v=5d2540e12-20261212-235057",
  "./src/js/fieldFights.js?v=5d2540e12-20261212-235057",
  "./src/js/party-wiring.js?v=5d2540e12-20261212-235057",
  "./src/js/party-bond.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-objectives.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-goals.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-brain.js?v=5d2540e12-20261212-235057",
  "./src/js/minds.js?v=5d2540e12-20261212-235057",
  "./src/js/bond-initiation.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-mapmem.js?v=5d2540e12-20261212-235057",
  "./src/js/codex-people.js?v=5d2540e12-20261212-235057",
  "./src/js/fallen-memorial.js?v=5d2540e12-20261212-235057",
  "./src/js/graves.js?v=5d2540e12-20261212-235057",
  "./src/js/membership.js?v=5d2540e12-20261212-235057",
  "./src/js/gardenCultivation.js?v=5d2540e12-20261212-235057",
  "./src/js/havenGrowth.js?v=5d2540e12-20261212-235057",
  "./src/js/shelter.js?v=5d2540e12-20261212-235057",
  "./src/js/hierarchy.js?v=5d2540e12-20261212-235057",
  "./src/js/scaleDiscovery.js?v=5d2540e12-20261212-235057",
  "./src/js/comms.js?v=5d2540e12-20261212-235057",
  "./src/js/table.js?v=5d2540e12-20261212-235057",
  "./src/js/pods.js?v=5d2540e12-20261212-235057",
  "./src/js/titans.js?v=5d2540e12-20261212-235057",
  "./src/js/finale-campaign.js?v=5d2540e12-20261212-235057",
  "./src/js/godhood.js?v=5d2540e12-20261212-235057",
  "./src/js/pantheon.js?v=5d2540e12-20261212-235057",
  "./src/js/records.js?v=5d2540e12-20261212-235057",
  "./src/js/table-feared.js?v=5d2540e12-20261212-235057",
  "./src/js/table-indispensable.js?v=5d2540e12-20261212-235057",
  "./src/js/table-beloved.js?v=5d2540e12-20261212-235057",
  "./src/js/table-witness.js?v=5d2540e12-20261212-235057",
  "./src/js/table-assimilated.js?v=5d2540e12-20261212-235057",
  "./src/js/table-defiant.js?v=5d2540e12-20261212-235057",
  "./src/js/relay-ext.js?v=5d2540e12-20261212-235057",
  "./src/js/relay-dialogue.js?v=5d2540e12-20261212-235057",
  "./src/js/table-relay.js?v=5d2540e12-20261212-235057",
  "./src/js/table-storm.js?v=5d2540e12-20261212-235057",
  "./src/js/safetynets.js?v=5d2540e12-20261212-235057",
  "./src/js/villageAgency.js?v=5d2540e12-20261212-235057",
  "./src/js/roads.js?v=5d2540e12-20261212-235057",
  "./src/js/memdepth.js?v=5d2540e12-20261212-235057",
  "./src/js/difficultyCurve.js?v=5d2540e12-20261212-235057",
  "./src/js/villagePressure.js?v=5d2540e12-20261212-235057",
  "./src/js/havenWork.js?v=5d2540e12-20261212-235057",
  "./src/js/overtime.js?v=5d2540e12-20261212-235057",
  "./src/js/network-campaign.js?v=5d2540e12-20261212-235057",
  "./src/js/stageBeats.js?v=5d2540e12-20261212-235057",
  "./src/js/debug-scenarios.js?v=5d2540e12-20261212-235057",
  "./src/js/keepsakes.js?v=5d2540e12-20261212-235057",
  "./src/js/skill-teaching.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-learning.js?v=5d2540e12-20261212-235057",
  "./src/js/person-trust.js?v=5d2540e12-20261212-235057",
  "./src/js/companion-score.js?v=5d2540e12-20261212-235057",
  "./src/js/world.js?v=5d2540e12-20261212-235057",
  "./src/js/nomad.js?v=5d2540e12-20261212-235057",
  "./src/js/nomad-wild.js?v=5d2540e12-20261212-235057",
  "./src/js/nomad-scenes.js?v=5d2540e12-20261212-235057",
  "./src/js/nomad-drive.js?v=5d2540e12-20261212-235057",
  "./src/js/temperature.js?v=5d2540e12-20261212-235057",
  "./src/js/godpath.js?v=5d2540e12-20261212-235057",
  "./src/js/godverbs.js?v=5d2540e12-20261212-235057",
  "./src/js/challengeOptions.js?v=5d2540e12-20261212-235057",
  "./src/js/villager-roster.js?v=5d2540e12-20261212-235057",
  "./src/js/wayfarers.js?v=5d2540e12-20261212-235057",
  "./src/js/landmarks.js?v=5d2540e12-20261212-235057",
  "./src/js/endingKey.js?v=5d2540e12-20261212-235057",
  "./src/js/telemetry-hooks.js?v=5d2540e12-20261212-235057",
  "./src/js/finishLog.js?v=5d2540e12-20261212-235057",
  "./src/js/feel.js?v=5d2540e12-20261212-235057",
  "./src/js/build.js?v=5d2540e12-20261212-235057",
  "./src/js/whereAreWe.js?v=5d2540e12-20261212-235057",
  "./src/js/journeys.js?v=5d2540e12-20261212-235057",
  "./src/js/standoff.js?v=5d2540e12-20261212-235057",
  "./src/js/fightChoices.js?v=5d2540e12-20261212-235057",
  "./src/js/placeLore.js?v=5d2540e12-20261212-235057",
  "./src/js/scatter.js?v=5d2540e12-20261212-235057",
  "./src/js/fieldChoices.js?v=5d2540e12-20261212-235057",
  "./src/js/heldPlaces.js?v=5d2540e12-20261212-235057",
  "./src/js/raidSources.js?v=5d2540e12-20261212-235057",
  "./src/js/rivals.js?v=5d2540e12-20261212-235057",
  "./src/js/systemFeed.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-roads.js?v=5d2540e12-20261212-235057",
  "./src/js/intuitions.js?v=5d2540e12-20261212-235057",
  "./src/js/lootClaims.js?v=5d2540e12-20261212-235057",
  "./src/js/fieldStores.js?v=5d2540e12-20261212-235057",
  "./src/js/havenLife.js?v=5d2540e12-20261212-235057",
  "./src/js/darkPulls.js?v=5d2540e12-20261212-235057",
  "./src/js/drama.js?v=5d2540e12-20261212-235057",
  "./src/js/move-anim.js?v=5d2540e12-20261212-235057",
  "./src/js/presentation.js?v=5d2540e12-20261212-235057",
  "./src/js/sprites.js?v=5d2540e12-20261212-235057",
  "./src/js/tile-scenes.js?v=5d2540e12-20261212-235057",
  "./src/js/regional-audio.js?v=5d2540e12-20261212-235057",
  "./src/js/favor-company.js?v=5d2540e12-20261212-235057",
  "./src/js/timeSettlement.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-field.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-held.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-haven.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-scatter.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-feed.js?v=5d2540e12-20261212-235057",
  "./src/js/playloop-fight.js?v=5d2540e12-20261212-235057",
  "./src/js/app.js?v=5d2540e12-20261212-235057",
  "./src/js/feel-audio.js?v=5d2540e12-20261212-235057",
  "./manifest.json?v=5d2540e12-20261212-235057",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=5d2540e12-20261212-235057",
  "./src/css/playloop.css?v=5d2540e12-20261212-235057",
  "./src/css/playloop-scatter.css?v=5d2540e12-20261212-235057",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=5d2540e12-20261212-235057",
  "./src/data/alienPlayers.json?v=5d2540e12-20261212-235057",
  "./src/data/animals.json?v=5d2540e12-20261212-235057",
  "./src/data/arrivalText.json?v=5d2540e12-20261212-235057",
  "./src/data/background_survivors.json?v=5d2540e12-20261212-235057",
  "./src/data/biomes.json?v=5d2540e12-20261212-235057",
  "./src/data/books.json?v=5d2540e12-20261212-235057",
  "./src/data/build-notes.json?v=5d2540e12-20261212-235057",
  "./src/data/cell_defs.json?v=5d2540e12-20261212-235057",
  "./src/data/challenge-options.json?v=5d2540e12-20261212-235057",
  "./src/data/characterGen.json?v=5d2540e12-20261212-235057",
  "./src/data/climates.json?v=5d2540e12-20261212-235057",
  "./src/data/contests.json?v=5d2540e12-20261212-235057",
  "./src/data/cooking.json?v=5d2540e12-20261212-235057",
  "./src/data/darkPulls.json?v=5d2540e12-20261212-235057",
  "./src/data/difficulty-curve.json?v=5d2540e12-20261212-235057",
  "./src/data/early-variety.json?v=5d2540e12-20261212-235057",
  "./src/data/events.json?v=5d2540e12-20261212-235057",
  "./src/data/evolutions.json?v=5d2540e12-20261212-235057",
  "./src/data/favor-rules.json?v=5d2540e12-20261212-235057",
  "./src/data/feast-surge.json?v=5d2540e12-20261212-235057",
  "./src/data/foreignSpeech.json?v=5d2540e12-20261212-235057",
  "./src/data/gardening.json?v=5d2540e12-20261212-235057",
  "./src/data/godpaths.json?v=5d2540e12-20261212-235057",
  "./src/data/haven-work.json?v=5d2540e12-20261212-235057",
  "./src/data/intuitions.json?v=5d2540e12-20261212-235057",
  "./src/data/items.json?v=5d2540e12-20261212-235057",
  "./src/data/justiceVoice.json?v=5d2540e12-20261212-235057",
  "./src/data/keepsakes.json?v=5d2540e12-20261212-235057",
  "./src/data/knowledge.json?v=5d2540e12-20261212-235057",
  "./src/data/ladder-capstones.json?v=5d2540e12-20261212-235057",
  "./src/data/lifeseeds.json?v=5d2540e12-20261212-235057",
  "./src/data/locations.json?v=5d2540e12-20261212-235057",
  "./src/data/migration.json?v=5d2540e12-20261212-235057",
  "./src/data/monsterBehaviors.json?v=5d2540e12-20261212-235057",
  "./src/data/monsters.json?v=5d2540e12-20261212-235057",
  "./src/data/nameCultures.json?v=5d2540e12-20261212-235057",
  "./src/data/originPicker.json?v=5d2540e12-20261212-235057",
  "./src/data/pellet-boost.json?v=5d2540e12-20261212-235057",
  "./src/data/place-lore.json?v=5d2540e12-20261212-235057",
  "./src/data/plants.json?v=5d2540e12-20261212-235057",
  "./src/data/presentation.json?v=5d2540e12-20261212-235057",
  "./src/data/recipes.json?v=5d2540e12-20261212-235057",
  "./src/data/regions.json?v=5d2540e12-20261212-235057",
  "./src/data/relicEnhancements.json?v=5d2540e12-20261212-235057",
  "./src/data/reward-economy.json?v=5d2540e12-20261212-235057",
  "./src/data/roads.json?v=5d2540e12-20261212-235057",
  "./src/data/schemas.json?v=5d2540e12-20261212-235057",
  "./src/data/stage-beats.json?v=5d2540e12-20261212-235057",
  "./src/data/statusEffects.json?v=5d2540e12-20261212-235057",
  "./src/data/synergies.json?v=5d2540e12-20261212-235057",
  "./src/data/table-beats.json?v=5d2540e12-20261212-235057",
  "./src/data/table-endings.json?v=5d2540e12-20261212-235057",
  "./src/data/titans.json?v=5d2540e12-20261212-235057",
  "./src/data/tracks.json?v=5d2540e12-20261212-235057",
  "./src/data/villagers.json?v=5d2540e12-20261212-235057",
  "./src/data/wave-ledger.json?v=5d2540e12-20261212-235057"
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
