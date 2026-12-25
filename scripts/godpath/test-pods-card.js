'use strict';
// The pods' intrusion (pods.js podIntrude, from day 14, about once a month)
// asked the player to speak or stay quiet, and only the classic board could
// answer; in the play loop it always lapsed to "shrugged" after three days,
// which the ending reads (lead 2026-12-24). Now a played beat asks, with the
// cost on each button; the jackpot the bargain stages gets its own card.
// Real engine calls; each case a fresh game.
const K = require('./lib'), T = K.reporter('pods card');
(async () => {
  const fresh = async () => { const G = await K.load({ seed: 20261241, narration: true }); K.newRun(G); G.state.scholar.day = 20; return G; };
  const heard = (G) => { const out = []; const s0 = G.say; G.say = function (m) { out.push(String(m)); return s0.apply(this, arguments); }; return out; };
  const hist = (G) => G.podHistory().map(e => e.kind);
  const card = (G) => { G.challengePump(); const ac = G.state.activeContest; return (ac && ac.phases[0].choices) || []; };

  // Camera: the card, its two answers and their costs.
  let G = await fresh();
  G.podIntrude('camera');
  T.ok('the intrusion waits in the queue, not over the night', !G.state.activeContest && G.podCardPending());
  let ch = card(G);
  T.ok('the card offers "Speak for them" or "Let the segment play"', ch.length === 2 && ch[0].label === 'Speak for them' && ch[1].label === 'Let the segment play', ch.map(c => c.label).join(' | '));
  T.ok('speaking says its price: a favor owed to the System', /a favor owed to the System$/.test(ch[0].sub), ch[0].sub);
  T.ok('staying quiet says the mourners remember', /the mourners remember the silence$/.test(ch[1].sub), ch[1].sub);
  const owed0 = G.state.systemFavorsOwed || 0;
  G.contestChoose(0);
  T.ok('speaking runs podAnswer("act"): a favor owed, the history says acted', (G.state.systemFavorsOwed || 0) === owed0 + 1 && hist(G).includes('acted') && !G.state.village.pods.pending);

  // Famine: the defense draws real food off the shelf.
  G = await fresh();
  G.stockPantry ? G.stockPantry(6000, 'test') : null;
  const before = G.pantryKcal();
  G.podIntrude('famine');
  ch = card(G);
  T.ok('defending the pods says how much food it takes', /up to 2,000 kcal from the pantry$/.test(ch[0].sub), ch[0].sub);
  G.contestChoose(0);
  const after = G.pantryKcal(), took = before - after;
  T.ok('defending the pods takes real food from the pantry (up to 2,000 kcal)', before >= 2000 && Math.abs(took - 2000) <= 1, JSON.stringify({ before, after }));

  // Staying quiet: shrugged, said, no cost.
  G = await fresh();
  G.podIntrude('camera');
  card(G);
  const said = heard(G);
  G.contestChoose(1);
  T.ok('staying quiet runs podAnswer("shrug") and says it', hist(G).includes('shrugged') && said.some(l => /You let the segment play/.test(l)));

  // The lapse waits for the card; an old pending with no card still lapses.
  G = await fresh();
  G.podIntrude('camera');
  G.state.scholar.day += 3;
  G.podIntrusionTick();
  T.ok('an unanswered card is not lapsed by the dawn', !!G.state.village.pods.pending && !hist(G).includes('shrugged'));
  G = await fresh();
  G.state.village.pods = { history: [], lastIntrusion: 20, pending: { type: 'camera', day: 20 } };
  G.state.scholar.day = 23;
  G.podIntrusionTick();
  T.ok('control: an old save\'s pending with no card lapses after three days, as before', !G.state.village.pods.pending && hist(G).includes('shrugged'));

  // The bargain stages the jackpot; the wheel is its own card.
  G = await fresh();
  G.podIntrude('dangle');
  ch = card(G);
  T.ok('the bargain card offers "Bargain" or "No bargain"', ch[0].label === 'Bargain' && ch[1].label === 'No bargain', ch.map(c => c.label).join(' | '));
  const said2 = heard(G);
  G.contestChoose(0);
  T.ok('bargaining stages the jackpot without telling the player to tap the board', !!G.state.village.pods.jackpot && !said2.some(l => /tap yourself on the board/.test(l)));
  ch = card(G);
  T.ok('the wheel card offers the three spins with their odds, and walking away',
    ch.length === 4 && ch.slice(0, 3).every(c => / odds$/.test(c.sub)) && ch[3].label === 'Walk away from the wheel', ch.map(c => c.label + ' / ' + c.sub).join(' | '));
  G.contestChoose(1);
  T.ok('a spin resolves the wheel, won or lost', G.state.village.pods.jackpot.resolved && G.state.village.pods.jackpot.how === 'finesse' && (hist(G).includes('jackpot-won') || hist(G).includes('jackpot-lost')));

  G = await fresh();
  G.podIntrude('dangle'); card(G); G.contestChoose(0); card(G);
  G.contestChoose(3);
  T.ok('walking away closes the wheel, no spin, and the history keeps it', G.state.village.pods.jackpot.resolved && hist(G).includes('jackpot-walked') && !hist(G).includes('jackpot-won') && !hist(G).includes('jackpot-lost'));
  // The Table's pod tribute takes real food: 12,000 kcal, or the shelf if less.
  G = await fresh();
  G.stockPantry(20000, 'test');
  let k0 = G.pantryKcal();
  G.podDemandCost('tribute');
  T.ok('the Table\'s pod tribute takes 12,000 kcal off the shelf', k0 >= 12000 && Math.abs(k0 - G.pantryKcal() - 12000) <= 1, JSON.stringify({ k0, k1: G.pantryKcal() }));
  G = await fresh();
  G.state.village.pantry = []; G.stockPantry(5000, 'test');
  k0 = G.pantryKcal();
  const paid = G.podDemandCost('tribute').join(' ');
  T.ok('a thinner shelf pays what it holds, and the line says the real amount', G.pantryKcal() <= 1 && paid.indexOf(Math.round(k0).toLocaleString() + ' kcal') >= 0, JSON.stringify({ k0, k1: G.pantryKcal(), paid: paid.slice(0, 80) }));
  // Before the press, the Table's food price says what it takes and what
  // it leaves Haven, in the header's own nights (havenTakeWords).
  const priceRow = (G) => {
    G.podChampioned = () => true;
    Object.assign(G.tableState(), { path: 'beloved', branch: 'light', phase: 'finals' });
    G.tableFinals(); G.tableResolveFinal('final:poddemand');
    return ((G.state.scholar.tableChoices || {}).options || []);
  };
  G = await fresh();
  G.state.village.pantry = []; G.stockPantry(30000, 'test');
  let rows = priceRow(G), food = rows.find(o => o.id === 'demandprice:tribute');
  const words = G.havenTakeWords(12000);
  T.ok('the food price, before the press: 12,000 kcal, and what it leaves Haven in nights', !!food && food.label === "Pay in food: 12,000 kcal off Haven's shelf." && food.sub === words && /^Haven has food for .+; (this leaves \d+|this leaves under a night|this takes less than a night of Haven's food)\.$/.test(words), JSON.stringify({ food, words }));
  const shown = G.havenDaysAfter(12000), k1 = G.pantryKcal();
  G.tableResolveDemandPrice('tribute');
  T.ok('paying takes what the row said, and Haven is left with the nights it said', Math.abs(k1 - G.pantryKcal() - 12000) <= 1 && G.pantryDaysEstimate() === shown, JSON.stringify({ k1, k2: G.pantryKcal(), shown, now: G.pantryDaysEstimate() }));
  G = await fresh();
  G.state.village.pantry = []; G.stockPantry(5000, 'test');
  food = priceRow(G).find(o => o.id === 'demandprice:tribute');
  T.ok('a thinner shelf: the row says it takes all of it, and the price', !!food && /^Pay in food: all 5,000 kcal on Haven's shelf\. The price is 12,000\.$/.test(food.label) && /^Haven has food for .+; this leaves the shelf empty\.$/.test(food.sub), JSON.stringify(food));
  G = await fresh();
  G.state.village.pantry = [];
  rows = priceRow(G);
  T.ok('an empty shelf has nothing to pay with: no food row; debt and leverage stay', !rows.some(o => o.id === 'demandprice:tribute') && rows.some(o => o.id === 'demandprice:favor') && rows.some(o => o.id === 'demandprice:standing'), rows.map(o => o.id).join(','));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
