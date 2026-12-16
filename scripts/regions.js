// Fixed purchase queues make before/after runs comparable. Use ordinary invitations,
// purchases and workshop bookings, with no cash, truck or supply grants.
import { FAIRHAVEN_COST, FAIRHAVEN_DAY, newGame, advanceDay, signFairhaven, buyRegion, buyTruck, truckPrice, moveTruck,
  assignRoadTruck, regionOf, truckCapacity } from '../src/sim.js';
import { overhaulTruck, wearKm } from '../src/upkeep.js';
import { currentThreat } from '../src/threats.js';
// --old-opening replays the opening from before the tutorial days (Tideway on day 16, weather and
// bookings from day 1), for comparison.
const OPENING = { pacing: !process.argv.includes('--old-opening') };

const north = [
  ['summit-pinecrest-heatingFuel', 'pinecrest-summit'],
  ['summit-oilworks-food', 'oilworks-summit-heatingFuel'],
  ['summit-oilworks-heatingFuel', 'oilworks-summit-heatingFuel'],
  ['summit-hollow-heatingFuel', 'hollow-summit-materials'],
  ['hollow-ridgemill-heatingFuel', 'ridgemill-hollow'],
  ['summit-oilworks-materials', 'oilworks-summit-heatingFuel'],
  ['summit-frostport-food', 'frostport-summit-heatingFuel'],
  ['hollow-alderfalls-materials'], ['hollow-alderfalls-heatingFuel'],
  ['pinecrest-summit'], ['summit-frostport-materials', 'frostport-summit-heatingFuel'],
  ['summit-hollow-food', 'hollow-summit-materials'], ['hollow-alderfalls-food'],
  ['ridgemill-hollow'],
];
const front = [
  ['stores-railhead-ammunition'], ['railhead-dump-east-ammunition'], ['dump-east-garrison-ammunition'],
  ['dispensary-railhead-medicine'], ['railhead-dump-west-medicine'], ['dump-west-field-hospital-medicine'],
  ['harlow-railhead', null, 'flatbed'], ['railhead-east-materials'], ['east-garrison-materials'],
  ['convoy-railhead', null, 'refrigerated'], ['railhead-east-food'], ['east-garrison-food'],
  ['railhead-west-materials'], ['west-hospital-materials'], ['convoy-railhead', null, 'flatbed'],
  ['railhead-west-food'], ['west-millbrook-food'], ['railhead-east-food'], ['east-hospital-food'],
];

// observe, when given, sees the state once the day's moves are made (with 'plan') and again
// after the day runs; scripts/playtest.js uses it.
export function campaign(seed, { end = days, observe } = {}) {
  let s = moveTruck({ ...newGame(0, OPENING), seed }, 9, 'steelworks-northmarket');
  const queue = [];
  const opened = { north: null, front: null };
  const totals = { valley: [0, 0], north: [0, 0], front: [0, 0] };
  let met = 0, critical = 0, jobs = 0;
  let rng = seed;
  const breakdownRoll = () => {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  };
  while (s.day < end) {
    for (const t of s.fleet) if (wearKm(t) >= 5000) s = overhaulTruck(s, t.id);
    if (!s.nodes.fairhaven && s.day >= FAIRHAVEN_DAY && s.cash >= FAIRHAVEN_COST + truckPrice(s))
      s = signFairhaven(buyTruck(s), 'idle');
    for (const [region, plan] of [['north', north], ['front', front]]) {
      if (!s.regionOffers?.[region] || s.lanes[plan[0][0]]) continue;
      s = buyRegion(s, region);
      if (s.lanes[plan[0][0]]) {
        opened[region] = s.day;
        queue.push(...plan);
      }
    }
    while (queue.length) {
      const [lane, back, type = lane.endsWith('ammunition') ? 'flatbed' :
        lane.endsWith('medicine') ? 'refrigerated' : 'standard'] = queue[0];
      if (s.cash < truckPrice(s, type) + 1500) break;
      s = buyTruck(s, type);
      s = moveTruck(s, s.trucks, lane);
      if (back) s = assignRoadTruck(s, s.trucks, back);
      queue.shift();
    }
    const job = currentThreat(s);
    if (job && s.lanes[job.lane] && !job.outbreak) {
      const id = s.lanes[job.road].ids.find(id => truckCapacity(s.fleet.find(t => t.id === id).type, job.cargo));
      if (id && !s.lanes[job.road].returns?.[id]) s = assignRoadTruck(s, id, job.lane);
    }
    observe?.(s, 'plan');
    s = advanceDay(s, { breakdownRoll });
    observe?.(s);
    for (const [id, order] of Object.entries(s.report.orders)) {
      const pair = totals[regionOf(id).id];
      for (const [cargo, qty] of Object.entries(order)) {
        pair[0] += Math.min(qty, s.report.marketDeliveries[id][cargo]);
        pair[1] += qty;
      }
    }
    if (s.report.retainer) {
      met += s.report.retainer.met;
      critical += s.report.retainer.orders.length;
      if (job && job.start === s.day) jobs++;
    }
  }
  const percent = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
  return { seed, ...opened, finished: s.finale?.completed?.day ?? null, grade: s.finale?.completed?.grade ?? '—', cash: s.cash, trucks: s.trucks,
    ...Object.fromEntries(Object.entries(totals).map(([id, counts]) => [id + 'Fill', percent(...counts)])),
    critical: percent(met, critical), jobs };
}

const main = import.meta.url === `file://${process.argv[1]}`;
const days = main ? Number(process.argv.slice(2).find(a => !a.startsWith('--')) ?? 180) : 180;
if (!Number.isSafeInteger(days) || days < 2) throw new Error('Supply an ending day of 2 or later.');
if (main) console.table([88913, 17, 42, 101, 2025, 123456].map(seed => campaign(seed)));
