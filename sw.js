/* The Oversight — service worker.
   Update policy (v2): the SW is PURELY an offline cache. It never drives
   updates — version.json polling in index.html does that (it works even where
   SWs are unsupported, e.g. older iOS home-screen apps). A new SW installs in
   the background and activates on next load; the update banner flow
   unregisters SWs and wipes caches before navigating, so staleness is
   impossible regardless of SW state.
   CACHE version is bumped per build via scripts/bump-sw-version.sh. */
const VERSION = 'd8eaf1dea-20261219-112428';
const CACHE = 'oversight-cache-' + VERSION;

// BEGIN GENERATED OFFLINE ASSETS
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./version.json",
  "./src/js/engine/state.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/modifiers.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/triggers.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/calories.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/day.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/forage.js?v=d8eaf1dea-20261219-112428",
  "./src/js/engine/combat.js?v=d8eaf1dea-20261219-112428",
  "./src/js/audio-registry.js?v=d8eaf1dea-20261219-112428",
  "./src/js/text.js?v=d8eaf1dea-20261219-112428",
  "./src/js/game.js?v=d8eaf1dea-20261219-112428",
  "./src/js/encounters.js?v=d8eaf1dea-20261219-112428",
  "./src/js/conversation.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convo-mood.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convoTopics.js?v=d8eaf1dea-20261219-112428",
  "./src/js/naming-rite.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convo-wants.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convo-dialogue.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convo-beats.js?v=d8eaf1dea-20261219-112428",
  "./src/js/convo-scene.js?v=d8eaf1dea-20261219-112428",
  "./src/js/voice-piper.js?v=d8eaf1dea-20261219-112428",
  "./src/js/voice-system.js?v=d8eaf1dea-20261219-112428",
  "./src/js/examine.js?v=d8eaf1dea-20261219-112428",
  "./src/js/equipment.js?v=d8eaf1dea-20261219-112428",
  "./src/js/journal.js?v=d8eaf1dea-20261219-112428",
  "./src/js/party.js?v=d8eaf1dea-20261219-112428",
  "./src/js/favor-water.js?v=d8eaf1dea-20261219-112428",
  "./src/js/favor-forage.js?v=d8eaf1dea-20261219-112428",
  "./src/js/favor-outing.js?v=d8eaf1dea-20261219-112428",
  "./src/js/party-formal.js?v=d8eaf1dea-20261219-112428",
  "./src/js/truth.js?v=d8eaf1dea-20261219-112428",
  "./src/js/galactic-cast.js?v=d8eaf1dea-20261219-112428",
  "./src/js/contests.js?v=d8eaf1dea-20261219-112428",
  "./src/js/broadcast.js?v=d8eaf1dea-20261219-112428",
  "./src/js/contestEngine.js?v=d8eaf1dea-20261219-112428",
  "./src/js/alienPlayers.js?v=d8eaf1dea-20261219-112428",
  "./src/js/storage.js?v=d8eaf1dea-20261219-112428",
  "./src/js/perceive.js?v=d8eaf1dea-20261219-112428",
  "./src/js/carexplore.js?v=d8eaf1dea-20261219-112428",
  "./src/js/justice.js?v=d8eaf1dea-20261219-112428",
  "./src/js/food.js?v=d8eaf1dea-20261219-112428",
  "./src/js/betrayal.js?v=d8eaf1dea-20261219-112428",
  "./src/js/corpses.js?v=d8eaf1dea-20261219-112428",
  "./src/js/corruption.js?v=d8eaf1dea-20261219-112428",
  "./src/js/lifeseed.js?v=d8eaf1dea-20261219-112428",
  "./src/js/spawn-knack.js?v=d8eaf1dea-20261219-112428",
  "./src/js/trial-deeds.js?v=d8eaf1dea-20261219-112428",
  "./src/js/practice-deeds.js?v=d8eaf1dea-20261219-112428",
  "./src/js/tracks.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-build.js?v=d8eaf1dea-20261219-112428",
  "./src/js/progression.js?v=d8eaf1dea-20261219-112428",
  "./src/js/waveLedger.js?v=d8eaf1dea-20261219-112428",
  "./src/js/standing.js?v=d8eaf1dea-20261219-112428",
  "./src/js/ladder.js?v=d8eaf1dea-20261219-112428",
  "./src/js/feastBuff.js?v=d8eaf1dea-20261219-112428",
  "./src/js/ledger.js?v=d8eaf1dea-20261219-112428",
  "./src/js/exposure.js?v=d8eaf1dea-20261219-112428",
  "./src/js/abilityActions.js?v=d8eaf1dea-20261219-112428",
  "./src/js/buildarounds.js?v=d8eaf1dea-20261219-112428",
  "./src/js/foodPower.js?v=d8eaf1dea-20261219-112428",
  "./src/js/foodStore.js?v=d8eaf1dea-20261219-112428",
  "./src/js/monsterBehaviors.js?v=d8eaf1dea-20261219-112428",
  "./src/js/partyTactics.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sigW3a.js?v=d8eaf1dea-20261219-112428",
  "./src/js/statusEffects.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sigW3b.js?v=d8eaf1dea-20261219-112428",
  "./src/js/metaProgression.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sigW3c.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sigW4.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sigW5.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-agency.js?v=d8eaf1dea-20261219-112428",
  "./src/js/win-plan.js?v=d8eaf1dea-20261219-112428",
  "./src/js/npc-triggers.js?v=d8eaf1dea-20261219-112428",
  "./src/js/fieldFights.js?v=d8eaf1dea-20261219-112428",
  "./src/js/party-wiring.js?v=d8eaf1dea-20261219-112428",
  "./src/js/party-bond.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-objectives.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-goals.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-brain.js?v=d8eaf1dea-20261219-112428",
  "./src/js/minds.js?v=d8eaf1dea-20261219-112428",
  "./src/js/bond-initiation.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-mapmem.js?v=d8eaf1dea-20261219-112428",
  "./src/js/codex-people.js?v=d8eaf1dea-20261219-112428",
  "./src/js/fallen-memorial.js?v=d8eaf1dea-20261219-112428",
  "./src/js/graves.js?v=d8eaf1dea-20261219-112428",
  "./src/js/membership.js?v=d8eaf1dea-20261219-112428",
  "./src/js/gardenCultivation.js?v=d8eaf1dea-20261219-112428",
  "./src/js/havenGrowth.js?v=d8eaf1dea-20261219-112428",
  "./src/js/shelter.js?v=d8eaf1dea-20261219-112428",
  "./src/js/hierarchy.js?v=d8eaf1dea-20261219-112428",
  "./src/js/scaleDiscovery.js?v=d8eaf1dea-20261219-112428",
  "./src/js/comms.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table.js?v=d8eaf1dea-20261219-112428",
  "./src/js/pods.js?v=d8eaf1dea-20261219-112428",
  "./src/js/titans.js?v=d8eaf1dea-20261219-112428",
  "./src/js/finale-campaign.js?v=d8eaf1dea-20261219-112428",
  "./src/js/godhood.js?v=d8eaf1dea-20261219-112428",
  "./src/js/pantheon.js?v=d8eaf1dea-20261219-112428",
  "./src/js/records.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-feared.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-indispensable.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-beloved.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-witness.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-assimilated.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-defiant.js?v=d8eaf1dea-20261219-112428",
  "./src/js/relay-ext.js?v=d8eaf1dea-20261219-112428",
  "./src/js/relay-dialogue.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-relay.js?v=d8eaf1dea-20261219-112428",
  "./src/js/table-storm.js?v=d8eaf1dea-20261219-112428",
  "./src/js/safetynets.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villageAgency.js?v=d8eaf1dea-20261219-112428",
  "./src/js/roads.js?v=d8eaf1dea-20261219-112428",
  "./src/js/memdepth.js?v=d8eaf1dea-20261219-112428",
  "./src/js/difficultyCurve.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villagePressure.js?v=d8eaf1dea-20261219-112428",
  "./src/js/havenWork.js?v=d8eaf1dea-20261219-112428",
  "./src/js/overtime.js?v=d8eaf1dea-20261219-112428",
  "./src/js/network-campaign.js?v=d8eaf1dea-20261219-112428",
  "./src/js/stageBeats.js?v=d8eaf1dea-20261219-112428",
  "./src/js/debug-scenarios.js?v=d8eaf1dea-20261219-112428",
  "./src/js/keepsakes.js?v=d8eaf1dea-20261219-112428",
  "./src/js/skill-teaching.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-magic.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-learning.js?v=d8eaf1dea-20261219-112428",
  "./src/js/person-trust.js?v=d8eaf1dea-20261219-112428",
  "./src/js/companion-score.js?v=d8eaf1dea-20261219-112428",
  "./src/js/world.js?v=d8eaf1dea-20261219-112428",
  "./src/js/nomad.js?v=d8eaf1dea-20261219-112428",
  "./src/js/nomad-wild.js?v=d8eaf1dea-20261219-112428",
  "./src/js/nomad-scenes.js?v=d8eaf1dea-20261219-112428",
  "./src/js/nomad-drive.js?v=d8eaf1dea-20261219-112428",
  "./src/js/temperature.js?v=d8eaf1dea-20261219-112428",
  "./src/js/godpath.js?v=d8eaf1dea-20261219-112428",
  "./src/js/godverbs.js?v=d8eaf1dea-20261219-112428",
  "./src/js/challengeOptions.js?v=d8eaf1dea-20261219-112428",
  "./src/js/villager-roster.js?v=d8eaf1dea-20261219-112428",
  "./src/js/wayfarers.js?v=d8eaf1dea-20261219-112428",
  "./src/js/landmarks.js?v=d8eaf1dea-20261219-112428",
  "./src/js/endingKey.js?v=d8eaf1dea-20261219-112428",
  "./src/js/telemetry-hooks.js?v=d8eaf1dea-20261219-112428",
  "./src/js/finishLog.js?v=d8eaf1dea-20261219-112428",
  "./src/js/feel.js?v=d8eaf1dea-20261219-112428",
  "./src/js/build.js?v=d8eaf1dea-20261219-112428",
  "./src/js/whereAreWe.js?v=d8eaf1dea-20261219-112428",
  "./src/js/journeys.js?v=d8eaf1dea-20261219-112428",
  "./src/js/standoff.js?v=d8eaf1dea-20261219-112428",
  "./src/js/fightChoices.js?v=d8eaf1dea-20261219-112428",
  "./src/js/placeLore.js?v=d8eaf1dea-20261219-112428",
  "./src/js/scatter.js?v=d8eaf1dea-20261219-112428",
  "./src/js/fieldChoices.js?v=d8eaf1dea-20261219-112428",
  "./src/js/heldPlaces.js?v=d8eaf1dea-20261219-112428",
  "./src/js/raidSources.js?v=d8eaf1dea-20261219-112428",
  "./src/js/rivals.js?v=d8eaf1dea-20261219-112428",
  "./src/js/systemFeed.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-roads.js?v=d8eaf1dea-20261219-112428",
  "./src/js/intuitions.js?v=d8eaf1dea-20261219-112428",
  "./src/js/lootClaims.js?v=d8eaf1dea-20261219-112428",
  "./src/js/fieldStores.js?v=d8eaf1dea-20261219-112428",
  "./src/js/nightWord.js?v=d8eaf1dea-20261219-112428",
  "./src/js/campVoices.js?v=d8eaf1dea-20261219-112428",
  "./src/js/tableTalk.js?v=d8eaf1dea-20261219-112428",
  "./src/js/havenLife.js?v=d8eaf1dea-20261219-112428",
  "./src/js/darkPulls.js?v=d8eaf1dea-20261219-112428",
  "./src/js/drama.js?v=d8eaf1dea-20261219-112428",
  "./src/js/move-anim.js?v=d8eaf1dea-20261219-112428",
  "./src/js/presentation.js?v=d8eaf1dea-20261219-112428",
  "./src/js/sprites.js?v=d8eaf1dea-20261219-112428",
  "./src/js/tile-scenes.js?v=d8eaf1dea-20261219-112428",
  "./src/js/regional-audio.js?v=d8eaf1dea-20261219-112428",
  "./src/js/favor-company.js?v=d8eaf1dea-20261219-112428",
  "./src/js/timeSettlement.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-field.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-held.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-haven.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-scatter.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-feed.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-fight.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-contest.js?v=d8eaf1dea-20261219-112428",
  "./src/js/playloop-pack.js?v=d8eaf1dea-20261219-112428",
  "./src/js/app.js?v=d8eaf1dea-20261219-112428",
  "./src/js/feel-audio.js?v=d8eaf1dea-20261219-112428",
  "./manifest.json?v=d8eaf1dea-20261219-112428",
  "./assets/icons/icon-192.png",
  "./src/css/main.css?v=d8eaf1dea-20261219-112428",
  "./src/css/playloop.css?v=d8eaf1dea-20261219-112428",
  "./src/css/playloop-scatter.css?v=d8eaf1dea-20261219-112428",
  "./assets/icons/icon-512.png",
  "./src/data/abilities.json?v=d8eaf1dea-20261219-112428",
  "./src/data/alienPlayers.json?v=d8eaf1dea-20261219-112428",
  "./src/data/animals.json?v=d8eaf1dea-20261219-112428",
  "./src/data/arrivalText.json?v=d8eaf1dea-20261219-112428",
  "./src/data/background_survivors.json?v=d8eaf1dea-20261219-112428",
  "./src/data/biomes.json?v=d8eaf1dea-20261219-112428",
  "./src/data/books.json?v=d8eaf1dea-20261219-112428",
  "./src/data/build-notes.json?v=d8eaf1dea-20261219-112428",
  "./src/data/cell_defs.json?v=d8eaf1dea-20261219-112428",
  "./src/data/challenge-options.json?v=d8eaf1dea-20261219-112428",
  "./src/data/characterGen.json?v=d8eaf1dea-20261219-112428",
  "./src/data/climates.json?v=d8eaf1dea-20261219-112428",
  "./src/data/contests.json?v=d8eaf1dea-20261219-112428",
  "./src/data/cooking.json?v=d8eaf1dea-20261219-112428",
  "./src/data/darkPulls.json?v=d8eaf1dea-20261219-112428",
  "./src/data/difficulty-curve.json?v=d8eaf1dea-20261219-112428",
  "./src/data/early-variety.json?v=d8eaf1dea-20261219-112428",
  "./src/data/events.json?v=d8eaf1dea-20261219-112428",
  "./src/data/evolutions.json?v=d8eaf1dea-20261219-112428",
  "./src/data/favor-rules.json?v=d8eaf1dea-20261219-112428",
  "./src/data/feast-surge.json?v=d8eaf1dea-20261219-112428",
  "./src/data/foreignSpeech.json?v=d8eaf1dea-20261219-112428",
  "./src/data/gardening.json?v=d8eaf1dea-20261219-112428",
  "./src/data/godpaths.json?v=d8eaf1dea-20261219-112428",
  "./src/data/haven-work.json?v=d8eaf1dea-20261219-112428",
  "./src/data/intuitions.json?v=d8eaf1dea-20261219-112428",
  "./src/data/items.json?v=d8eaf1dea-20261219-112428",
  "./src/data/justiceVoice.json?v=d8eaf1dea-20261219-112428",
  "./src/data/keepsakes.json?v=d8eaf1dea-20261219-112428",
  "./src/data/knowledge.json?v=d8eaf1dea-20261219-112428",
  "./src/data/ladder-capstones.json?v=d8eaf1dea-20261219-112428",
  "./src/data/lifeseeds.json?v=d8eaf1dea-20261219-112428",
  "./src/data/locations.json?v=d8eaf1dea-20261219-112428",
  "./src/data/migration.json?v=d8eaf1dea-20261219-112428",
  "./src/data/monsterBehaviors.json?v=d8eaf1dea-20261219-112428",
  "./src/data/monsters.json?v=d8eaf1dea-20261219-112428",
  "./src/data/nameCultures.json?v=d8eaf1dea-20261219-112428",
  "./src/data/originPicker.json?v=d8eaf1dea-20261219-112428",
  "./src/data/party-orders.json?v=d8eaf1dea-20261219-112428",
  "./src/data/pellet-boost.json?v=d8eaf1dea-20261219-112428",
  "./src/data/place-lore.json?v=d8eaf1dea-20261219-112428",
  "./src/data/plants.json?v=d8eaf1dea-20261219-112428",
  "./src/data/presentation.json?v=d8eaf1dea-20261219-112428",
  "./src/data/recipes.json?v=d8eaf1dea-20261219-112428",
  "./src/data/regions.json?v=d8eaf1dea-20261219-112428",
  "./src/data/relicEnhancements.json?v=d8eaf1dea-20261219-112428",
  "./src/data/reward-economy.json?v=d8eaf1dea-20261219-112428",
  "./src/data/roads.json?v=d8eaf1dea-20261219-112428",
  "./src/data/schemas.json?v=d8eaf1dea-20261219-112428",
  "./src/data/stage-beats.json?v=d8eaf1dea-20261219-112428",
  "./src/data/statusEffects.json?v=d8eaf1dea-20261219-112428",
  "./src/data/synergies.json?v=d8eaf1dea-20261219-112428",
  "./src/data/table-beats.json?v=d8eaf1dea-20261219-112428",
  "./src/data/table-endings.json?v=d8eaf1dea-20261219-112428",
  "./src/data/titans.json?v=d8eaf1dea-20261219-112428",
  "./src/data/tracks.json?v=d8eaf1dea-20261219-112428",
  "./src/data/villagers.json?v=d8eaf1dea-20261219-112428",
  "./src/data/wave-ledger.json?v=d8eaf1dea-20261219-112428"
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
