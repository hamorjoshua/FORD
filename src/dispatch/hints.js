// First-time tips. Each tip appears once, the first time its condition holds, as a bubble beside
// the part of the screen it explains. Tips are listed in the order a new player should meet
// them: when several apply, the earliest in this list shows first. Read tips are filed under
// Rules. "Tips" in Clock and board settings turns them off; the dispatch board then shows the
// same text as an office memo.
//
// Each tip: id, title, text, applies(state, forecast), and optionally anchor (a CSS selector
// for the element the bubble points at, or a function of the state that returns one; without one, or if it is not on screen, the bubble sits
// above the tabs) and tutorial (opening tips, skipped in older saves).
import { CONDITIONS, DEPOT_IDS, FAIRHAVEN_DAY, FINALE, graceDays, networkNotices, seasonStart, truckPrice, weatherOf, REGIONS } from '../sim.js';
import { rivalDay, daysUntilTransfer } from '../rival.js';
import { wearKm, WEAR_WARNING, WEAR_RISK, OVERHAUL_COST, REPAIR_COST } from '../upkeep.js';
import { currentThreat } from '../threats.js';

const tab = key => `[data-act="tab"][data-key="${key}"]`;
const DEPOT = '.station.depot';
const TOWN = '.station[data-key="northmarket"]';
// The town whose Tideway account matches, for tips about one market.
const tidewayTown = test => state => {
  const id = Object.entries(state.nodes).find(([, n]) => Object.values(n.tideway ?? {}).some(test))?.[0];
  return id ? `.station[data-key="${id}"]` : TOWN;
};
const WEATHER = '.atlas-date';
const BOARD = '[data-act="board"]';

const opened = (state, region) => state.regionOpened?.[region];
// Tips about running short wait until the opening days, with their own tips, are over.
const OPENING_TIPS_DONE = 7;
const events = (state, pattern) => state.report?.events?.some(e => pattern.test(e.title));
const tidewayShare = state => Object.values(state.nodes).some(n => Object.values(n.tideway ?? {}).some(a => a.allotment > 0));
// A Tideway route one short day away from moving freight, so the warning comes before the loss.
const lastWarning = state => (state.report?.rival?.routes ?? []).find(r => daysUntilTransfer(state, r) === 1);

// Tomorrow's weather anywhere the company runs, for one tip per kind of weather.
const forecastWeather = (state, forecast) => REGIONS
  .filter(region => state.nodes[region.nodes[0].id])
  .map(region => weatherOf(forecast, region.nodes[0].id));
const weatherTips = Object.entries(CONDITIONS).filter(([kind]) => kind !== 'clear').map(([kind, condition]) => ({
  id: kind === 'rain' ? 'rain' : 'weather-' + kind,
  title: condition.name + ' tomorrow',
  text: condition.detail + ' Tomorrow’s loads on the map already allow for it. Add a truck where a town falls short.',
  anchor: WEATHER,
  applies: (s, f) => s.day >= 1 && forecastWeather(s, f).includes(kind),
}));

export const HINTS = [
  // The opening days.
  { id: 'welcome', tutorial: true, anchor: DEPOT, title: 'Your dispatch office',
    text: 'Farms, mills and the port send freight to the Crossroads depot. Your trucks carry it on to the towns. Each town’s tag shows what it still needs tomorrow. Tap a road to see its trucks, or drag a truck chip onto another road to move it.',
    applies: s => s.day <= 3 },
  { id: 'clock', tutorial: true, anchor: '.speeds', title: 'Run the clock',
    text: 'Press play to run the day. At 1× a day takes 18 seconds. Use 4× or 10× to go faster, or the skip button to run one day at a time. The clock stops for anything that needs you.',
    applies: s => s.day <= 3 },
  { id: 'cash', tutorial: true, anchor: '.cash', title: 'Cash and tomorrow’s profit',
    text: 'Deliveries earn freight. Fuel and wages cost money. The small figure is tomorrow’s expected profit. Tap your cash for the daily accounts.',
    applies: s => s.day >= 2 && s.day <= 6 },
  { id: 'confidence', tutorial: true, anchor: TOWN, title: 'Customer confidence',
    text: 'Every town rates your service. Full deliveries raise its confidence and short days lower it. Tap a town to see its confidence and orders.',
    applies: s => s.day >= 2 },
  { id: 'board', tutorial: true, anchor: BOARD, title: 'The dispatch board',
    text: 'The board lists tomorrow’s shortages, bookings, goals and road notices. Check it before you run a day.',
    applies: s => s.day >= 2 },
  { id: 'tideway', anchor: TOWN, title: 'A rival carrier',
    text: `Tideway runs its own trucks on your roads and starts bidding tomorrow. A town served below 75% for five days running moves part of its order to Tideway, or after three days if its confidence is 60 or less. Tap the town and bid for a trial to win it back.`,
    applies: s => s.day >= rivalDay(s) - 1 },

  // The Valley.
  ...weatherTips,
  { id: 'booking', anchor: tab('contract'), title: 'Freight bookings',
    text: 'A customer offers a booking: deliver a set amount by a deadline for a bonus, or pay a penalty if you miss. The letter shows whether your current trucks will make it. Bookings are optional.',
    applies: s => s.offers?.some(o => o.status === 'open') },
  { id: 'purchases', anchor: tab('fleet'), title: 'Buying trucks',
    text: 'You can afford another truck. Open Fleet, then Purchases, to compare standard, refrigerated and flatbed bodies.',
    applies: s => s.day >= 7 && s.cash >= truckPrice(s) },
  { id: 'away', anchor: tab('ledger'), title: 'Away work',
    text: 'While the game is closed, trucks on routes into a depot keep moving stock, for up to eight hours per absence. The calendar waits until you return. Switch it on or off in Ledger.',
    applies: s => s.day >= 3 },
  { id: 'stock', anchor: DEPOT, title: 'Overnight staging',
    text: 'Freight collected today stays in the depot bins until the next dispatch. Compare both days before moving a supply truck.',
    applies: (s, f) => f.shortage.some(g => DEPOT_IDS.reduce((n, id) => n + (s.nodes[id]?.stock[g.cargo] ?? 0), 0) < g.quantity) },
  { id: 'priority', anchor: DEPOT, title: 'Short at the depot',
    text: 'Depots supply downstream depots first, then share what is left by order size. When a route comes up short, more trucks on it will not help: move a supply truck to refill the depot, or let the larger order take the stock.',
    applies: (s, f) => s.day >= OPENING_TIPS_DONE && Object.values(f.lanes).some(l => l.blocked === 'crew' || l.blocked === 'stock') },
  { id: 'ice', title: 'Long food runs',
    text: 'Food trucks on runs of 100 km or more keep five spaces for ice in all weather. Refrigerated bodies keep their food capacity.',
    applies: (s, f) => Object.values(f.lanes).some(l => l.longHaulIce && l.dispatched) },
  { id: 'rival', anchor: s => `.station[data-key="${lastWarning(s)?.market}"]`, title: 'Tideway account review',
    text: 'This town has been short several days running. One more short day and it moves part of its order to Tideway. Put another truck on its road before you run the next day.',
    applies: s => Boolean(lastWarning(s)) },
  { id: 'tideway-share', anchor: tidewayTown(a => a.allotment > 0), title: 'Freight lost to Tideway',
    text: 'Tideway now carries part of a town’s order. Open the town and bid for a trial. Fill the whole order for five days running and the freight comes back.',
    applies: tidewayShare },
  { id: 'wear', anchor: tab('fleet'), title: 'Workshop call',
    text: `Trucks wear as they drive. Fleet warns at ${WEAR_WARNING.toLocaleString('en-US')} km since overhaul, and from ${WEAR_RISK.toLocaleString('en-US')} km each run risks a breakdown. A $${OVERHAUL_COST} overhaul in the workshop takes one operating day.`,
    applies: s => s.fleet.some(t => wearKm(t) >= WEAR_WARNING) },
  { id: 'breakdown', anchor: tab('fleet'), title: 'Breakdown',
    text: `A worn truck broke down after delivering. Repairs cost $${REPAIR_COST.toLocaleString('en-US')} and take the next two operating days. Overhaul trucks before ${WEAR_RISK.toLocaleString('en-US')} km.`,
    applies: s => events(s, /broke down/) },
  { id: 'missed', anchor: tab('contract'), title: 'Missed booking',
    text: 'A booking missed its deadline. The customer charged the penalty and lost confidence. Check a booking’s forecast before you accept it.',
    applies: s => events(s, /contract missed/) },
  { id: 'fairhaven', anchor: tab('contract'), title: 'A new route',
    text: 'Fairhaven Foods offers a permanent route. Its letter compares seven days with and without it before you pay.',
    applies: s => s.day >= FAIRHAVEN_DAY && !s.nodes.fairhaven },
  { id: 'incident', anchor: BOARD, title: 'Notice from the road office',
    text: 'Road works, strikes and crew shortages are announced a day or two ahead. Check the start and end days. A direct road can bypass a depot restriction.',
    applies: s => networkNotices(s).length },
  { id: 'beams', title: 'Construction docket',
    text: 'A town is ordering steel beams. A beam takes a whole flatbed from Steelworks and pays $440 on delivery.',
    applies: (s, f) => Object.values(f.beams).some(b => b.ordered) },
  { id: 'season', anchor: BOARD, title: 'Seasonal order book',
    text: 'Orders now follow a six-week seasonal cycle. Read Market service in Ledger to compare the next week with this one.',
    applies: s => s.day >= seasonStart(s) },
  { id: 'expansion', anchor: tab('contract'), title: 'An invitation',
    text: 'A new site invites a carrier. Its letter compares seven days with and without it, including the truck it would take from another road.',
    applies: s => Object.keys(s.growth?.offers ?? {}).length },

  // The North.
  // One a day while the region's grace days run: fuel, then return legs, then producers.
  { id: 'north', title: 'The North',
    text: 'Each northern town needs at least four heating fuel pallets a day to operate. Shortfalls do not count for the first few days: each town shows the day they start.',
    applies: s => opened(s, 'north') !== undefined },
  { id: 'north-returns', title: 'Return legs',
    text: 'Send fuel out and bring food or materials back. In the assignment screen for the return leg, tap a truck from the outbound leg to pair the two jobs. Make main route, in the route’s truck list, swaps which leg it is based on.',
    applies: s => opened(s, 'north') !== undefined && s.day >= opened(s, 'north') + 1 },
  { id: 'north-producers', title: 'Keep the producers supplied',
    text: 'Two short days in a row can halve Pinecrest’s output or stop Ridge Mill. Pass Oilworks needs 75% of its food and materials to make fuel at full rate. Producers need two supplied days to recover.',
    applies: s => opened(s, 'north') !== undefined && s.day >= opened(s, 'north') + graceDays(s) },
  { id: 'chains', anchor: tab('fleet'), title: 'Snow chains',
    text: 'A $340 set of chains lets a truck carry its full load in snow. Fit them from the truck’s page in Fleet.',
    applies: (s, f) => forecastWeather(s, f).includes('snow') },

  // The Front.
  { id: 'front', title: 'The Front',
    text: 'Ammunition moves from Stores through Railhead and East Dump to Fort Ash. Medicine moves from the Dispensary through Railhead and West Dump to the Field Hospital. Each depot passes freight on the next day, so a new chain takes three days to deliver.',
    applies: s => opened(s, 'front') !== undefined },
  { id: 'front-pay', title: 'Paid by the Front',
    text: 'Freight earns 85% of the listed rate. A $150 daily retainer is split across all ammunition and medicine orders, and only fully supplied orders earn their share. When stock is short, forward dumps come first, then military customers, rear defence and civilians.',
    applies: s => opened(s, 'front') !== undefined && s.day >= opened(s, 'front') + 3 },
  { id: 'front-threat', anchor: BOARD, title: 'A new requisition',
    text: 'Weak ammunition service at Fort Ash has brought a temporary order forward. Assign the new lane the evening before it starts. Missed orders can escalate, close roads and destroy stock.',
    applies: s => Boolean(currentThreat(s)) },
  { id: 'finale', anchor: BOARD, title: 'The final contract',
    text: `Over the last ${FINALE.window} operating days, every region must fill at least ${FINALE.fill * 100}% of its orders and the Front ${FINALE.critical * 100}% of its critical orders. Track it under Goals on the board.`,
    applies: s => opened(s, 'front') !== undefined && s.day >= opened(s, 'front') + 5 && !s.finale?.completed },
];

// The next unread tip, or none when tips are switched off. After the welcome tips, at most one
// tip a day: once one is read (state.tipDay), the rest wait for a later day, if they still apply.
export function nextHint(state, forecast) {
  if (state.hintsOff || !forecast) return null;
  const read = new Set(state.readMemos ?? []);
  const spent = state.tipDay === state.day;
  return HINTS.find(h => !read.has(h.id) && (h.tutorial || !spent) && h.applies(state, forecast)) ?? null;
}
// File a tip as read; a tip outside the welcome uses up the day's tip.
export function readHint(state, id) {
  const tip = HINTS.find(h => h.id === id);
  return { ...state, readMemos: [...(state.readMemos ?? []), id], ...(tip && !tip.tutorial ? { tipDay: state.day } : {}) };
}

// Saves from before tips existed: file the tips that already apply, so a long-running game is
// not met by a queue of explanations for things the player already knows. Tips for systems they
// have not reached yet still appear when those systems do.
export function seedHints(state, forecast) {
  if (state.hintEdition) return state;
  const read = new Set(state.readMemos ?? []);
  if (state.day > 7) for (const h of HINTS) if (h.tutorial || h.applies(state, forecast)) read.add(h.id);
  return { ...state, readMemos: [...read], hintEdition: 1 };
}
