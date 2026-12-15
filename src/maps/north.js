import { day } from './offers.js';

const pinecrestSummitRoad = [[17.11,33.01], [20.72,34.21], [23.17,35.11], [23.7,36.54], [21.79,38.28], [22.32,39.47], [27.84,41.75], [29.33,43.18], [29.44,45.28], [31.03,47.13], [34.22,49.46], [35.07,52.51], [36.34,53.89]];
const oilworksSummitRoad = [[67.91,31.88], [63.23,32.06], [58.02,33.55], [56.54,34.99], [57.6,37.38], [55.37,38.88], [50.69,41.33], [49.1,43.12], [48.67,45.39], [46.33,47.31], [40.38,50.24], [36.34,53.89]];
const summitHollowRoad = [[36.34,53.89], [39.64,55.92], [39.74,57.54], [38.04,60.05], [32.52,64.59], [30.71,69.02], [28.91,71.95], [29.01,74.7]];
const summitFrostportRoad = [[36.34,53.89], [33.16,55.38], [29.97,57.54], [21.89,60.23], [16.68,62.62], [13.18,65.61], [12.33,67.28], [13.28,70.99], [12.11,73.44], [7.33,77.87], [7.23,79.84], [8.71,80.92], [11.16,81.76]];
const ridgemillHollowRoad = [[64.82,46.35], [67.06,46.95], [66.31,48.33], [70.24,50.3], [71.52,51.67], [69.71,53.29], [63.23,55.02], [61.53,56.64], [62.49,59.45], [56.43,63.64], [56.54,63.76], [51.65,64.41], [46.97,65.43], [43.89,66.39], [37.83,69.32], [30.5,72.07], [29.22,73.15], [29.01,74.7]];
const hollowAlderfallsRoad = [[29.01,74.7], [35.39,76.08], [44.1,77.63], [52.6,78.17], [62.81,79.31], [68.44,79.25], [73.22,77.69], [77.79,76.61], [80.13,75.36], [82.57,74.88]];

export default {
  id: 'north',
  name: 'The North',
  story: false,
  theme: 'snow',

  // Offered by letter once cash first reaches `cash`; opening costs `cost`.
  unlock: { after: 'valley', cash: 18000, cost: 9000 },

  cargos: {
    heatingFuel: { name: 'Heating fuel', short: 'Fuel', noun: 'heating fuel', icon: 'fuel', color: '#906140', capacity: 8, rate: 57, stocked: true, trucks: { tanker: 22 } },
  },
  nodes: [
    { id: 'oilworks', name: 'Pass Oilworks', kind: 'mill', x: 47, y: 13, icon: 'fuel' },
    { id: 'pinecrest', name: 'Pinecrest Farms', kind: 'farm', x: 18, y: 22, icon: 'wheat' },
    { id: 'ridgemill', name: 'Ridge Mill', kind: 'mill', x: 80, y: 20, icon: 'factory' },
    { id: 'summit', name: 'Summit Depot', kind: 'depot', x: 34, y: 46, icon: 'warehouse' },
    { id: 'hollow', name: 'Hollow Depot', kind: 'depot', x: 66, y: 52, icon: 'warehouse' },
    { id: 'frostport', name: 'Frostport', kind: 'market', x: 20, y: 80, icon: 'store' },
    { id: 'alderfalls', name: 'Alder Falls', kind: 'market', x: 78, y: 82, icon: 'store' },
  ],
  lanes: [
    { id: 'pinecrest-summit', from: 'pinecrest', to: 'summit', cargo: 'food', km: 58, legacyFuelReturn: 'summit-pinecrest-heatingFuel' },
    { id: 'summit-pinecrest-heatingFuel', from: 'summit', to: 'pinecrest', cargo: 'heatingFuel', km: 58 },
    { id: 'ridgemill-hollow', from: 'ridgemill', to: 'hollow', cargo: 'materials', km: 64, legacyFuelReturn: 'hollow-ridgemill-heatingFuel' },
    { id: 'hollow-ridgemill-heatingFuel', from: 'hollow', to: 'ridgemill', cargo: 'heatingFuel', km: 64 },
    { id: 'summit-hollow-food', from: 'summit', to: 'hollow', cargo: 'food', km: 44 },
    { id: 'hollow-summit-heatingFuel', from: 'hollow', to: 'summit', cargo: 'heatingFuel', km: 44 },
    { id: 'hollow-summit-materials', from: 'hollow', to: 'summit', cargo: 'materials', km: 44 },
    { id: 'summit-frostport-food', from: 'summit', to: 'frostport', cargo: 'food', km: 62 },
    { id: 'summit-frostport-materials', from: 'summit', to: 'frostport', cargo: 'materials', km: 62 },
    { id: 'hollow-alderfalls-food', from: 'hollow', to: 'alderfalls', cargo: 'food', km: 55 },
    { id: 'hollow-alderfalls-materials', from: 'hollow', to: 'alderfalls', cargo: 'materials', km: 55 },
    { id: 'summit-oilworks-heatingFuel', from: 'summit', to: 'oilworks', cargo: 'heatingFuel', km: 48 },
    { id: 'summit-oilworks-food', from: 'summit', to: 'oilworks', cargo: 'food', km: 48 },
    { id: 'summit-oilworks-materials', from: 'summit', to: 'oilworks', cargo: 'materials', km: 48 },
    { id: 'oilworks-summit-heatingFuel', from: 'oilworks', to: 'summit', cargo: 'heatingFuel', km: 48 },
    { id: 'summit-hollow-heatingFuel', from: 'summit', to: 'hollow', cargo: 'heatingFuel', km: 44 },
    { id: 'frostport-summit-heatingFuel', from: 'frostport', to: 'summit', cargo: 'heatingFuel', km: 62 },
    { id: 'summit-frostport-heatingFuel', from: 'summit', to: 'frostport', cargo: 'heatingFuel', km: 62 },
    { id: 'hollow-alderfalls-heatingFuel', from: 'hollow', to: 'alderfalls', cargo: 'heatingFuel', km: 55 },
  ],
  startingAssignments: [],
  serviceLane: 'pinecrest-summit',

  imports: { frostport: { cargo: 'heatingFuel', daily: 24, storage: 48, blockedBy: 'deep-freeze' } },
  producers: {
    'oilworks': { cargo: 'heatingFuel', amount: 25, storage: 75 },
    pinecrest: { cargo: 'food', amount: 28, storage: 60 },
    ridgemill: { cargo: 'materials', amount: 26, storage: 70 },
  },
  incidents: {
    'north-repairs': {
      name: 'Oilworks maintenance', supplier: 'oilworks', loss: 10, days: 3,
      detail: 'Pass Oilworks produces 10 fewer fuel pallets per day during pump repairs.',
      advice: 'Bring fuel from Frostport while US 41 is open. Check the port’s reserve before a freeze.',
    },
    'north-crew': {
      name: 'Summit loading shortage', depot: 'summit', limit: 24, days: 2,
      detail: 'Summit can load only 24 pallets per day while its night shift clears snow.',
      advice: 'Check the Hollow shuttle and operating fuel deliveries before assigning more trucks.',
    },
    'north-slip': {
      name: 'US 2 rockslide', depot: 'hollow', days: 2,
      closes: ['summit-hollow-food', 'summit-hollow-heatingFuel', 'hollow-summit-heatingFuel', 'hollow-summit-materials'],
      detail: 'All freight between Summit and Hollow stops in both directions.',
      advice: 'Use local depot stocks. Spring Pass can supply Alder Falls directly if the road is open.',
    },
  },
  operatingFuel: { pinecrest: 4, ridgemill: 4, oilworks: 4, frostport: 4, alderfalls: 4 },
  dependencies: {
    pinecrest: { needs: ['heatingFuel'], grace: 2, recovery: 2, output: 0.5, effect: 'Food output halved',
      snowRoad: ['pinecrest-summit', 'summit-pinecrest-heatingFuel'] },
    ridgemill: { needs: ['heatingFuel'], grace: 2, recovery: 2, output: 0, effect: 'Mill stopped',
      snowRoad: ['ridgemill-hollow', 'hollow-ridgemill-heatingFuel'] },
    oilworks: { needs: ['heatingFuel', 'food', 'materials'], grace: 2, recovery: 2, output: 0.5, effect: 'Fuel output halved' },
    frostport: { needs: ['heatingFuel'], grace: 2, recovery: 1, weather: 'deep-freeze', temporary: true,
      closes: ['summit-frostport-food', 'summit-frostport-materials', 'summit-frostport-heatingFuel', 'frostport-summit-heatingFuel'],
      effect: 'Frostport road closed for one day' },
    alderfalls: { needs: ['heatingFuel'], grace: 2, recovery: 2, closes: ['spring-pass'], effect: 'Spring Pass closed' },
  },
  markets: ['frostport', 'alderfalls', 'oilworks', 'pinecrest', 'ridgemill'],
  orders: {
    pinecrest: { heatingFuel: 4 },
    ridgemill: { heatingFuel: 4 },
    oilworks: { food: 6, materials: 6, heatingFuel: 4 },
    frostport: { heatingFuel: 7, food: 10, materials: 8 },
    alderfalls: { heatingFuel: 7, food: 9, materials: 12 },
  },
  depots: {
    summit: { limit: { heatingFuel: 40, food: 50, materials: 40 }, opening: { heatingFuel: 8, food: 18, materials: 10 } },
    hollow: { limit: { heatingFuel: 40, food: 36, materials: 70 }, opening: { heatingFuel: 8, food: 8, materials: 24 } },
  },

  weather: [[0.45, 'clear'], [0.8, 'snow'], [0.92, 'deep-freeze'], [1, 'blizzard']],
  conditions: {
    snow: { name: 'Snow', detail: 'Trucks carry 3 fewer pallets and burn 20% more fuel.', icon: 'snowflake', payloadLoss: 3, fuel: 1.2 },
    'deep-freeze': { name: 'Deep freeze', detail: 'The river freezes and Frostport’s fuel imports stop. Food keeps without ice and fuel costs 30% more.', icon: 'snowflake', fuel: 1.3, noIce: true },
    blizzard: { name: 'Blizzard', detail: 'Mountain roads close for the day.', icon: 'snowflake', closes: ['pinecrest-summit', 'summit-pinecrest-heatingFuel', 'ridgemill-hollow', 'hollow-ridgemill-heatingFuel'] },
  },

  expansions: {
    'spring-pass': {
      name: 'Spring Pass', cost: 2100, offer: day(64),
      terms: 'The pass is clear. A direct road from the oilworks to Alder Falls frees up the Hollow shuttle.',
      lane: { id: 'spring-pass', from: 'oilworks', to: 'alderfalls', cargo: 'heatingFuel', km: 82 },
    },
  },

  short: { oilworks: 'Oilworks', pinecrest: 'Pinecrest', ridgemill: 'Ridge Mill', summit: 'Summit', hollow: 'Hollow', frostport: 'Frostport', alderfalls: 'Alder Falls' },
  roadNames: {
    'pinecrest-summit': 'State Route 16',
    'summit-pinecrest': 'State Route 16',
    'ridgemill-hollow': 'State Route 28',
    'hollow-ridgemill': 'State Route 28',
    'summit-hollow': 'US 2',
    'hollow-summit': 'US 2',
    'summit-frostport': 'US 41',
    'frostport-summit': 'US 41',
    'hollow-alderfalls': 'US 53',
    'oilworks-summit': 'State Route 8',
    'summit-oilworks': 'State Route 8',
    'oilworks-alderfalls': 'County Road 32',
  },

  atlas: {
    image: 'north-base.webp',
    imageFor({ lanes }) { return lanes['spring-pass'] ? 'north-spring.webp' : this.image; },
    // Offsets from each junction to its label, in percent of the painting.
    labels: {
      'pinecrest': [0, -3.5],
      'oilworks': [-6, -1.5],
      'ridgemill': [1, -2],
      'summit': [-2, 1],
      'hollow': [7, -3],
      'frostport': [1, -2.6],
      'alderfalls': [-1, -3.5],
    },
    hubs: {
      'pinecrest': [17.11, 33.01],
      'oilworks': [67.91, 31.88],
      'ridgemill': [64.82, 46.35],
      'summit': [36.34, 53.89],
      'hollow': [29.01, 74.7],
      'frostport': [11.16, 81.76],
      'alderfalls': [82.57, 74.88],
    },
    // Traced from the fully expanded painting. All variants share these roads.
    tracks: {
      'pinecrest-summit': pinecrestSummitRoad,
      'summit-pinecrest-heatingFuel': [...pinecrestSummitRoad].reverse(),
      'summit-oilworks-heatingFuel': [...oilworksSummitRoad].reverse(),
      'summit-oilworks-food': [...oilworksSummitRoad].reverse(),
      'summit-oilworks-materials': [...oilworksSummitRoad].reverse(),
      'oilworks-summit-heatingFuel': oilworksSummitRoad,
      'summit-hollow-food': summitHollowRoad,
      'hollow-summit-heatingFuel': [...summitHollowRoad].reverse(),
      'hollow-summit-materials': [...summitHollowRoad].reverse(),
      'summit-hollow-heatingFuel': summitHollowRoad,
      'summit-frostport-food': summitFrostportRoad,
      'summit-frostport-materials': summitFrostportRoad,
      'frostport-summit-heatingFuel': [...summitFrostportRoad].reverse(),
      'summit-frostport-heatingFuel': summitFrostportRoad,
      'ridgemill-hollow': ridgemillHollowRoad,
      'hollow-ridgemill-heatingFuel': [...ridgemillHollowRoad].reverse(),
      'hollow-alderfalls-food': hollowAlderfallsRoad,
      'hollow-alderfalls-materials': hollowAlderfallsRoad,
      'hollow-alderfalls-heatingFuel': hollowAlderfallsRoad,
      'spring-pass': [[67.91,31.88], [71.94,32], [76.09,31.4], [79.81,32.42], [80.02,33.79], [87.57,35.65], [85.02,36.78], [86.61,37.5], [93.52,38.94], [94.37,40.19], [92.03,41.33], [89.27,42.94], [91.07,44.14], [95.54,45.81], [93.73,47.37], [88.1,48.8], [86.72,50.12], [90.01,51.2], [93.84,52.21], [93.52,53.41], [86.61,54.96], [83.63,56.46], [90.12,57.83], [84.7,59.45], [83.21,60.77], [86.08,62.26], [91.29,63.76], [90.97,65.37], [85.65,67.82], [85.33,69.68], [89.8,72.49], [90.12,73.92], [87.46,74.88], [82.57,74.88]],
    },
  },
};
