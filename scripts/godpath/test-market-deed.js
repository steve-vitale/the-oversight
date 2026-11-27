// DESIGN CHANGE ON PURPOSE (Steve 2026-11-17: "It's based on the build synergy, not any waves."): the live gate is the build (class + payoff + kit + 2 path synergies, no floor, deeds off). This test proves the deed-gated mode, still a data switch (godpaths.json rules.capstone.deedGates), so it loads with K.withDeedGates. The live gate is proven in test-ascension-final-power.js.
"use strict";
const path = require("path"),
  ri = process.argv.indexOf("--root"),
  root =
    ri < 0
      ? path.resolve(__dirname, "../..")
      : path.resolve(process.argv[ri + 1]);
const K = require(path.join(root, "scripts/godpath/lib")),
  T = K.reporter("market-deed");
(async () => {
  const saves = new Map();
  globalThis.localStorage = {
    getItem: (k) => saves.get(k) ?? null,
    setItem: (k, v) => saves.set(k, String(v)),
    removeItem: (k) => saves.delete(k),
    key: (i) => [...saves.keys()][i] ?? null,
    get length() {
      return saves.size;
    },
  };
  const G = K.withDeedGates(await K.load({ seed: Number(process.env.SEED || 7) })),
    GH = globalThis.Scattering.Godhood,
    god = GH.byId("market_god");
  let s, v, npc, vis;
  const food = () => ({
    itemId: "market_test_food",
    name: "Cooked beans",
    foodKind: "plant",
    foodState: "cooked",
    prep: "cooked",
    edible: true,
    safe: true,
    units: 4,
    kcalEach: 500,
    kg: 0.1,
    spoilDay: 200,
  });
  function fresh() {
    G.over = false;
    G.won = false;
    G.tbfight = null;
    K.newRun(G);
    s = G.state.scholar;
    v = G.state.village;
    s.day = 85;
    s.kcal = 2400;
    s.abilities = [
      "hoarders_interest",
      "hoarder",
      "squirrel_friend",
      "coin_guard",
    ].map((id) => ({ id, level: 1 }));
    K.openSlots(G, 4);
    s.backgroundAbilities = [];
    s.activeSynergies = [];
    G.state.systemArrived = true;
    s.inventory = [food()];
    G.recognizeClass("player");
    npc = v.roster.find((id) => id !== G.villagerId && G.npcAge(id) >= 18);
    v.health = {};
    vis = {
      id: "market_deed_trader",
      name: "Road trader",
      entrepreneurial: true,
      credit: 0,
      wares: [
        {
          kind: "tool",
          itemId: "stone_knife",
          name: "Stone knife",
          price: 800,
        },
      ],
    };
    v.visitors = [vis];
  }
  const status = (who = "player") =>
      G.godpathDeedStatus(who, "market_god") || {
        observed: false,
        complete: false,
      },
    book = (id = G.villagerId) => v.godpathDeeds?.[id]?.market_exchange;
  fresh();
  s.godpath.since = 1;
  s.activeSynergies = god.requires.synergies.slice();
  const pure = JSON.stringify(G.state);
  T.ok(
    "old class age and synergies cannot replace a completed exchange",
    !GH.godhoodCloseness(s, god, 85).synergy && !status().observed,
  );
  T.ok(
    "missing-history reads stay pure",
    JSON.stringify(G.state) === pure && !v.godpathDeeds,
  );
  T.ok(
    "the known class has the actual goods-exchange objective",
    /trade/i.test(G.godpathDeedHint("player") || ""),
  );
  fresh();
  G.visitorWares(vis);
  T.ok("viewing a real funded quote is not a deed", !status().observed);
  const bank = s.kcal;
  T.ok(
    "actual paid cart purchase transfers food and delivers goods",
    G.visitorBuyWare(vis.id, 0) === true &&
      s.inventory.some((i) => i.itemId === "stone_knife") &&
      s.inventory.find((i) => i.itemId === "market_test_food").units === 2 &&
      s.kcal === bank,
  );
  T.ok(
    "receipt records the actual person, delivered item and physical payment",
    status().complete &&
      book()?.item === "stone_knife" &&
      book()?.price === 800 &&
      book()?.packKcal === 1000 &&
      book()?.role === "buyer",
  );
  T.ok(
    "existing day and full-build ascension gates still apply",
    GH.godhoodCloseness(s, god, 85).complete &&
      !GH.godhoodCloseness(s, god, 79).complete,
  );
  const first = JSON.stringify(book());
  vis.wares.push({
    kind: "tool",
    itemId: "stone_knife",
    name: "Another knife",
    price: 100,
  });
  G.visitorBuyWare(vis.id, 1);
  T.ok(
    "later purchases cannot replace or grind the first accomplishment",
    JSON.stringify(book()) === first,
  );
  const sold = JSON.stringify(v.godpathDeeds);
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "a sold-ware retry earns no invented exchange",
    JSON.stringify(v.godpathDeeds) === sold,
  );
  fresh();
  s.inventory = [];
  T.ok(
    "unfunded purchase retains food, stock and missing deed",
    !G.visitorBuyWare(vis.id, 0) &&
      !vis.wares[0].sold &&
      !status().observed &&
      s.inventory.length === 0,
  );
  fresh();
  vis.wares[0].price = 0;
  G.visitorBuyWare(vis.id, 0);
  T.ok("a free grant cannot substitute for paid trade", !status().observed);
  fresh();
  vis.wares[0] = {
    kind: "food",
    itemId: "trail_rations",
    name: "Trail rations",
    price: 300,
    units: 1,
    kcalEach: 300,
  };
  G.visitorBuyWare(vis.id, 0);
  T.ok("buying more food is not the food-to-goods outcome", !status().observed);
  fresh();
  vis.wares[0] = { kind: "news", name: "Road news", price: 300 };
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "news has its own value but is not delivered nonfood goods",
    !status().observed,
  );
  fresh();
  vis.wares[0].itemId = "missing_market_item";
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "an unknown tool definition cannot invent useful delivered goods",
    !status().observed,
  );
  fresh();
  vis.wares[0] = {
    kind: "alien",
    itemId: "missing_market_item",
    name: "Unknown alien thing",
    price: 300,
  };
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "a failed alien grant cannot earn the exchange outcome",
    !status().observed,
  );
  fresh();
  vis.wares[0].kind = "alien";
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "actual alien goods delivery can earn the same outcome",
    status().complete &&
      s.inventory.some((i) => i.itemId === "stone_knife" && i.alienLoot) &&
      book()?.item === "stone_knife",
  );
  fresh();
  G.traderSell(vis.id, 0);
  T.ok(
    "selling real food earns a tab but no goods-exchange deed yet",
    vis.credit > 0 && s.inventory.length === 0 && !status().observed,
  );
  vis.wares[0].price = vis.credit;
  const credit = vis.credit;
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "redeeming earned tab for actual goods qualifies without phantom food",
    status().complete &&
      vis.credit === 0 &&
      book()?.tabKcal === credit &&
      book()?.packKcal === 0,
  );
  fresh();
  vis.credit = 50;
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "mixed tab and real pack funding remain distinct",
    status().complete && book()?.tabKcal === 50 && book()?.packKcal === 1000,
  );
  fresh();
  vis.wares[0].price = 750;
  s.inventory[0].prep = "smoked";
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "preserved-food trade value is not reported as physical calories",
    status().complete &&
      book()?.price === 750 &&
      book()?.packKcal === 500 &&
      s.inventory.find((x) => x.itemId === "market_test_food").units === 3,
  );
  fresh();
  s.abilities.push({ id: "haggle", level: 1 });
  const quote = 600; // Actual buyer Haggle:800 base at25% off; stock stays800.
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "receipt retains the actual cart quote and whole-unit payment",
    status().complete && book()?.price === quote && book()?.packKcal === 1000 && G.visitorWares(vis)[0].price === 800,
  );
  fresh();
  vis.dead = true;
  G.visitorBuyWare(vis.id, 0);
  T.ok(
    "stale dead cart stock cannot invent a living exchange",
    !status().observed,
  );
  fresh();
  v.hawkerStock = {
    [npc]: {
      kind: "tool",
      itemId: "stone_knife",
      name: "Stone knife",
      price: 800,
    },
  };
  G.hawkerBuy(npc);
  T.ok(
    "real resident sale earns personal buyer and seller receipts",
    status().complete &&
      status(npc).complete &&
      book(npc)?.role === "seller" &&
      book(npc)?.partner === G.villagerId,
  );
  const npcReceipt = JSON.stringify(book(npc));
  G.hawkerBuy(npc);
  T.ok(
    "resident sold-stock retries preserve both first receipts",
    JSON.stringify(book(npc)) === npcReceipt,
  );
  fresh();
  v.hawkerStock = {
    [G.villagerId]: {
      kind: "tool",
      itemId: "stone_knife",
      name: "Own knife",
      price: 800,
    },
  };
  G.hawkerBuy(G.villagerId);
  T.ok(
    "trading with yourself cannot earn a personal accomplishment",
    !status().observed,
  );
  fresh();
  v.hawkerStock = {
    [npc]: {
      kind: "tool",
      itemId: "stone_knife",
      name: "Stone knife",
      price: 800,
    },
  };
  v.health[npc] = 0;
  G.hawkerBuy(npc);
  T.ok(
    "stale dead resident stock cannot invent a living exchange",
    !status().observed && !status(npc).observed,
  );
  fresh();
  s.riverTrader = { day: s.day };
  v.pantry = [];
  G.tradeRiverTrader("salt");
  T.ok(
    "real river barter delivers useful goods at its existing price",
    status().complete &&
      book()?.item === "river:salt" &&
      s.inventory.some((i) => /salt/i.test(i.name || "")),
  );
  fresh();
  s.riverTrader = { day: s.day };
  s.inventory = [];
  v.pantry = [
    { name: "Prepared village stores", units: 10, kcalEach: 500, safe: true },
  ];
  G.tradeRiverTrader("rope");
  T.ok(
    "actual communal payment is recorded separately from personal food",
    status().complete && book()?.pantryKcal > 0 && book()?.packKcal === 0,
  );
  fresh();
  s.riverTrader = { day: s.day };
  v.pantry = [];
  s.inventory = [{ ...food(), units: 1, kcalEach: 100 }];
  const refusedPack = JSON.stringify(s.inventory),
    refusedPantry = JSON.stringify(v.pantry),
    refusedTicks = s.dayTicks;
  const refused = G.tradeRiverTrader("knife");
  T.ok(
    "underfunded river trade refuses without consuming any partial stores or time",
    refused === null &&
      JSON.stringify(s.inventory) === refusedPack &&
      JSON.stringify(v.pantry) === refusedPantry &&
      s.dayTicks === refusedTicks &&
      !status().observed,
  );
  fresh();
  s.riverTrader = { day: s.day - 1 };
  const expired = JSON.stringify(s.inventory);
  T.ok(
    "expired river offer transfers no food and grants no deed",
    G.tradeRiverTrader("salt") === null &&
      JSON.stringify(s.inventory) === expired &&
      !status().observed,
  );
  fresh();
  G.visitorBuyWare(vis.id, 0);
  const id = G.villagerId,
    receipt = JSON.stringify(book());
  G.save();
  const key = G.state.runKey;
  v.godpathDeeds = {};
  const loaded = G.load(key);
  s = G.state.scholar;
  v = G.state.village;
  T.ok(
    "explicit actual load restores the immutable person receipt",
    loaded && JSON.stringify(book(id)) === receipt && status().complete,
  );
  fresh();
  s.tradesDone = 99;
  G.save();
  const old = G.state.runKey;
  G.load(old);
  s = G.state.scholar;
  v = G.state.village;
  T.ok(
    "legacy counters and saves do not backfill old exchanges",
    !status().observed && !v.godpathDeeds,
  );
  fresh();
  const prior = G.villagerId;
  G.visitorBuyWare(vis.id, 0);
  v.trust = { [npc]: 10000 };
  G.playerDeath("prepared market succession");
  s = G.state.scholar;
  v = G.state.village;
  T.ok(
    "succession cannot borrow a predecessor-only transaction",
    G.villagerId === npc && !!book(prior) && !status().observed,
  );
  fresh();
  v.hawkerStock = {
    [npc]: {
      kind: "tool",
      itemId: "stone_knife",
      name: "Stone knife",
      price: 800,
    },
  };
  G.hawkerBuy(npc);
  const own = JSON.stringify(book(npc));
  v.trust = { [npc]: 10000 };
  G.playerDeath("prepared seller succession");
  s = G.state.scholar;
  v = G.state.village;
  T.ok(
    "a real NPC seller keeps their own accomplishment through succession",
    G.villagerId === npc && JSON.stringify(book()) === own && status().complete,
  );
  for (const route of ["cart", "river"]) {
    fresh();
    const buyer = G.villagerId;
    v.trust = { [npc]: 10000 };
    s.kcal = 0;
    s.health = 1;
    s.hydration = 0;
    s.water = 0;
    s.dryDays = 2;
    s.insideHaven = false;
    v.pantry = [];
    G.map.px = 1;
    G.map.py = 4;
    for (const row of G.map.tiles) for (const tile of row) tile.monsters = [];
    s.monster = null;
    s.animal = null;
    s.dayTicks = G.TIME.TICKS_PER_DAY - 1;
    s.actionClock = 0;
    G.dayPart = 3;
    const result =
      route === "cart"
        ? G.visitorBuyWare(vis.id, 0)
        : ((s.riverTrader = { day: s.day }), G.tradeRiverTrader("rope"));
    s = G.state.scholar;
    v = G.state.village;
    T.ok(
      route + " real day-end starvation transfers the mantle",
      result === true && G.villagerId === npc && G.villagerId !== buyer,
    );
    T.ok(
      route + " settled trade belongs to its original buyer before real death",
      !!book(buyer) && !status().observed,
    );
    T.ok(
      route + " time-cost successor receives no unpaid purchase",
      !s.inventory.some(
        (i) => i.itemId === "stone_knife" || /River rope/.test(i.name || ""),
      ),
    );
  }
  fresh();
  G.visitorBuyWare(vis.id, 0);
  G.checkPlayerGodhoodAscension();
  T.ok(
    "real paid goods plus the prepared full build reach the ordinary ceremony",
    s.godhood?.active.includes("market_god") &&
      s.inventory.some((x) => x.itemId === "vault_key"),
  );
  fresh();
  v.npcAbilities = {
    [npc]: ["hoarders_interest", "hoarder", "squirrel_friend", "coin_guard"],
  };
  G.recognizeClass(npc);
  v.hawkerStock = {
    [npc]: {
      kind: "tool",
      itemId: "stone_knife",
      name: "Stone knife",
      price: 800,
    },
  };
  G.hawkerBuy(npc);
  G.checkVillagerGodhoodAscension(npc);
  T.ok(
    "real resident sale plus the same prepared build reaches NPC ascension",
    v.npcGodhood?.[npc]?.active.includes("market_god") &&
      book(npc)?.role === "seller",
  );
  T.ok(
    "the resident seller receives the actual authored Vault Key gift",
    god.requires.capstoneItems[0] === "vault_key" &&
      G.getPerson(npc).items.some(
        (i) => (typeof i === "string" ? i : i.itemId || i.id) === "vault_key",
      ),
    JSON.stringify({
      npc,
      god: v.npcGodhood[npc],
      items: G.getPerson(npc).items,
    }),
  );
  fresh();
  s.godhood = { recognized: { market_god: 84 }, active: ["market_god"] };
  G.checkPlayerGodhoodAscension();
  T.ok(
    "already active gods need no retroactive transaction",
    s.godhood.active.includes("market_god") &&
      G.godpathDeedHint("player") === null,
  );
  T.done();
})().catch((e) => {
  console.error(e.stack);
  process.exitCode = 1;
});
