import { day } from './offers.js';

const pinecrestSummitRoad = [[17.11,33.01], [18.46,33.46], [19.87,33.93], [21.17,34.42], [22.56,34.82], [23.62,35.51], [23.8,36.38], [23.28,37.21], [22.49,38.01], [22.48,38.88], [23.47,39.56], [24.73,40.14], [26.09,40.57], [27.33,41.11], [28.39,41.81], [29.15,42.58], [29.36,43.49], [29.27,44.37], [29.28,45.25], [29.72,46.13], [30.52,46.89], [31.47,47.59], [32.61,48.25], [33.72,48.87], [34.53,49.62], [34.89,50.52], [34.9,51.4], [35,52.28], [35.51,53.15], [36.34,53.89]];
const oilworksSummitRoad = [[67.91,31.88], [66.38,31.88], [64.88,31.88], [63.32,31.91], [61.86,32.23], [60.51,32.67], [59.19,33.15], [57.98,33.65], [56.88,34.28], [56.28,35.08], [56.64,35.89], [57.43,36.65], [57.6,37.52], [56.72,38.24], [55.57,38.84], [54.48,39.42], [53.24,39.96], [52.02,40.51], [51.04,41.15], [50.07,41.85], [49.33,42.62], [49.04,43.49], [49.09,44.37], [48.99,45.21], [48.38,46.02], [47.5,46.75], [46.52,47.39], [45.4,48.01], [44.21,48.58], [43.01,49.15], [41.8,49.71], [40.67,50.27], [39.66,50.94], [38.75,51.66], [37.92,52.37], [37.11,53.12], [36.34,53.89]];
const summitHollowRoad = [[36.34,53.89], [37.42,54.49], [38.58,55.13], [39.55,55.82], [39.95,56.67], [39.8,57.54], [39.43,58.44], [38.94,59.28], [38.33,60.09], [37.62,60.87], [36.72,61.64], [35.77,62.34], [34.84,63.06], [33.97,63.79], [33.08,64.56], [32.38,65.35], [31.78,66.16], [31.39,67.05], [31.19,67.93], [30.94,68.8], [30.45,69.64], [29.83,70.49], [29.06,71.26], [28.41,72.04], [28.73,72.91], [28.89,73.82], [29.01,74.7]];
const summitFrostportRoad = [[36.34,53.89], [35.11,54.43], [33.92,55], [32.89,55.61], [32,56.34], [31.11,57.07], [30.04,57.71], [28.88,58.25], [27.56,58.72], [26.22,59.18], [24.81,59.57], [23.46,59.94], [22.09,60.37], [20.81,60.88], [19.55,61.41], [18.43,61.97], [17.21,62.52], [16.03,63.11], [14.96,63.75], [14.03,64.41], [13.2,65.16], [12.55,65.96], [12.31,66.83], [12.4,67.71], [12.57,68.55], [12.86,69.42], [13.25,70.27], [13.41,71.15], [13.12,71.98], [12.65,72.82], [12.17,73.66], [11.53,74.46], [10.76,75.19], [9.85,75.91], [8.89,76.6], [8.02,77.34], [7.41,78.11], [6.73,78.9], [6.2,79.73], [7.29,80.33], [8.53,80.81], [9.79,81.33], [11.16,81.76]];
const ridgemillHollowRoad = [[64.82,46.35], [66.29,46.63], [66.96,47.27], [66.28,48.09], [67.2,48.78], [68.58,49.21], [69.85,49.72], [70.83,50.45], [71.31,51.29], [71.41,52.16], [70.64,52.92], [69.25,53.4], [67.85,53.79], [66.4,54.13], [64.94,54.46], [63.49,54.87], [62.28,55.43], [61.69,56.24], [61.91,57.11], [62.49,57.96], [62.69,58.83], [62.52,59.71], [62.17,60.57], [61.28,61.31], [59.9,61.72], [58.94,62.39], [58.35,63.19], [57,63.59], [55.47,63.88], [54.09,64.3], [52.56,64.45], [51.01,64.53], [49.55,64.93], [48.17,65.34], [46.67,65.6], [45.23,65.94], [43.95,66.51], [42.84,67.13], [41.7,67.73], [40.5,68.3], [39.19,68.85], [37.91,69.36], [36.59,69.84], [35.23,70.27], [33.82,70.74], [32.53,71.24], [31.17,71.68], [29.8,72.1], [29.24,72.94], [29.05,73.82], [29.01,74.7]];
const hollowAlderfallsRoad = [[29.01,74.7], [30.47,75.03], [31.94,75.33], [33.5,75.6], [35,75.86], [36.47,76.17], [37.94,76.47], [39.48,76.78], [40.97,77.06], [42.42,77.39], [43.91,77.67], [45.47,77.77], [47.1,77.81], [48.66,77.89], [50.23,77.94], [51.79,77.99], [53.39,78.17], [54.93,78.34], [56.47,78.52], [58,78.7], [59.48,79], [61.04,79.27], [62.58,79.43], [64.15,79.48], [65.71,79.42], [67.33,79.28], [68.85,79.08], [70.31,78.75], [71.56,78.23], [72.7,77.62], [74.11,77.16], [75.56,76.82], [76.99,76.46], [78.39,76.07], [79.68,75.51], [81.08,75.11], [82.57,74.88]];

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
      'pinecrest': [2, -2],
      'oilworks': [-3.5, 0],
      'ridgemill': [2, -2],
      'summit': [-5, 0],
      'hollow': [5, 0],
      'frostport': [1, -2.6],
      'alderfalls': [-2, -2],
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
      'spring-pass': [[67.91,31.88], [69.47,31.97], [71.04,32.02], [72.6,32.1], [74.16,32.04], [75.55,31.68], [76.97,32.01], [78.5,31.83], [79.92,32.05], [80.02,32.93], [80.1,33.77], [81.43,34.24], [82.9,34.54], [84.42,34.76], [85.91,35.03], [87.2,35.46], [86.94,36.26], [85.63,36.72], [85.25,37.49], [86.5,37.99], [88.05,38.15], [89.59,38.29], [91.11,38.53], [92.57,38.84], [93.85,39.33], [94.18,40.16], [93.18,40.83], [91.85,41.29], [90.59,41.82], [89.63,42.5], [89.64,43.33], [90.77,43.94], [92.12,44.38], [93.49,44.81], [94.76,45.33], [95.59,46.06], [95.33,46.9], [94.18,47.49], [92.77,47.87], [91.3,48.18], [89.84,48.49], [88.44,48.89], [87.28,49.47], [87.12,50.29], [88.32,50.8], [89.85,50.99], [91.32,51.29], [92.69,51.72], [93.82,52.31], [93.89,53.14], [92.81,53.76], [91.39,54.13], [89.9,54.41], [88.41,54.67], [86.91,54.94], [85.45,55.27], [84.19,55.78], [83.96,56.58], [85.11,57.14], [86.62,57.38], [88.18,57.43], [89.63,57.71], [89.51,58.45], [88.11,58.82], [86.63,59.11], [85.2,59.47], [83.8,59.86], [82.85,60.54], [83.22,61.36], [84.45,61.89], [85.97,62.11], [87.52,62.22], [88.93,62.59], [90.23,63.08], [91.58,63.53], [92.11,64.36], [91.43,65.14], [90.33,65.76], [89.03,66.25], [87.69,66.71], [86.47,67.26], [85.48,67.95], [84.7,68.71], [84.86,69.56], [86.19,69.99], [87.52,70.45], [88.72,71.02], [90.06,71.48], [91.15,72.11], [92.55,72.5], [93.67,73.11], [93.97,73.96], [93.29,74.74], [91.89,75.11], [90.33,75.12], [88.78,75.18], [87.22,75.08], [85.67,74.95], [84.1,74.92], [82.57,74.88]],
    },
  },
};
