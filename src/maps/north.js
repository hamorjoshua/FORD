import { day } from './offers.js';

const frostportFuelRoad = [[28.4, 57.3], [28, 58.2], [27.1, 59.1], [26.3, 60.3], [25.9, 61.5], [26.1, 62.9], [26.9, 64.4], [28.2, 65.6], [29.1, 66.8], [29.3, 68.2], [27.2, 70.7], [24.3, 72.3], [20.8, 73.5], [17.2, 74.7], [15.4, 76.3], [15.1, 78.3], [15.8, 80.3], [16.9, 82.3], [18.3, 83.7], [19.5, 84]];

const oilworksRoad = [[43.5, 32.2], [43.1, 33.2], [43.8, 34.8], [45.6, 36.4], [46.7, 38], [45.9, 39.6], [43.5, 41], [41, 42.1], [39.2, 43.5], [38.5, 45.1], [38.1, 46.7], [36.4, 48.3], [33.5, 49.5], [30.7, 50.7], [28.9, 52.3], [28.2, 54.3], [28.1, 55.9], [28.4, 57.3]];

const hollowSummitRoad = [[60.8, 61.2], [58.5, 61.2], [56, 61], [53.4, 60.6], [51, 60], [48, 59.6], [45, 59.3], [42.1, 58.9], [39.2, 58.4], [36.3, 57.9], [32, 58.1], [28.4, 57.3]];

const pinecrestRoad = [[20.8, 38.8], [21.3, 39.6], [21.5, 40.8], [21.1, 42], [19.7, 43.5], [18.6, 44.7], [17.9, 45.9], [18.6, 47.5], [20.4, 49.1], [22.5, 50.7], [24.3, 52.3], [25.7, 53.9], [27, 55.5], [28.4, 57.3]];

const ridgeMillRoad = [[66.5, 44.8], [66.3, 46.5], [66.8, 48.3], [67.9, 50.2], [68.4, 51.4], [67.9, 52.7], [66.2, 54], [63.4, 55.2], [61.2, 56.2], [60.3, 57.1], [60.1, 58.7], [60.6, 60], [60.8, 61.2]];

export default {
  id: 'north',
  name: 'The North',
  story: false,
  theme: 'snow',

  // Offered by letter once cash first reaches `cash`; opening costs `cost`.
  unlock: { after: 'valley', cash: 20000, cost: 15000 },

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
    pinecrest: { cargo: 'food', amount: 24, storage: 60 },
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
    oilworks: { food: 6, materials: 8, heatingFuel: 4 },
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
    image: 'north.webp',
    // Each place's tag sits off its junction by [dx, dy] (map %), clear of the painted place, with a
    // leader back to a pin on the junction. See tagAt in src/dispatch/map.js.
    labels: {
      'oilworks': [3, -1],
      'pinecrest': [0, -6],
      'ridgemill': [3, 2],
      'summit': [0, 3],
      'hollow': [3, 2],
      'frostport': [0, -4],
      'alderfalls': [-5, -2.5],
    },
    // Every road into a place ends at that place's one junction point.
    hubs: {
      'oilworks': [43.5, 32.2],
      'pinecrest': [20.8, 38.8],
      'ridgemill': [66.5, 44.8],
      'summit': [28.4, 57.3],
      'hollow': [60.8, 61.2],
      'frostport': [19.5, 84],
      'alderfalls': [68.6, 85.6],
    },
    // Each road follows the road painted in the art, traced point by point.
    tracks: {
      'pinecrest-summit': pinecrestRoad,
      'summit-pinecrest-heatingFuel': [...pinecrestRoad].reverse(),
      'ridgemill-hollow': ridgeMillRoad,
      'hollow-ridgemill-heatingFuel': [...ridgeMillRoad].reverse(),
      'summit-hollow-food': [[28.4, 57.3], [32, 58.1], [36.3, 57.9], [39.2, 58.4], [42.1, 58.9], [45, 59.3], [48, 59.6], [51, 60], [53.4, 60.6], [56, 61], [58.5, 61.2], [60.8, 61.2]],
      'hollow-summit-materials': hollowSummitRoad,
      'summit-frostport-food': [[28.4, 57.3], [28, 58.2], [27.1, 59.1], [26.3, 60.3], [25.9, 61.5], [26.1, 62.9], [26.9, 64.4], [28.2, 65.6], [29.1, 66.8], [29.3, 68.2], [27.2, 70.7], [24.3, 72.3], [20.8, 73.5], [17.2, 74.7], [15.4, 76.3], [15.1, 78.3], [15.8, 80.3], [16.9, 82.3], [18.3, 83.7], [19.5, 84]],
      'summit-frostport-materials': [[28.4, 57.3], [28, 58.2], [27.1, 59.1], [26.3, 60.3], [25.9, 61.5], [26.1, 62.9], [26.9, 64.4], [28.2, 65.6], [29.1, 66.8], [29.3, 68.2], [27.2, 70.7], [24.3, 72.3], [20.8, 73.5], [17.2, 74.7], [15.4, 76.3], [15.1, 78.3], [15.8, 80.3], [16.9, 82.3], [18.3, 83.7], [19.5, 84]],
      'hollow-alderfalls-food': [[60.8, 61.2], [59.1, 62.4], [56.6, 64], [54.9, 66.4], [54.5, 68.4], [55.9, 70.4], [59.1, 72.3], [60.5, 74.3], [61.2, 76.7], [63, 79.5], [65.5, 81.9], [67.6, 84.3], [68.6, 85.6]],
      'hollow-alderfalls-materials': [[60.8, 61.2], [59.1, 62.4], [56.6, 64], [54.9, 66.4], [54.5, 68.4], [55.9, 70.4], [59.1, 72.3], [60.5, 74.3], [61.2, 76.7], [63, 79.5], [65.5, 81.9], [67.6, 84.3], [68.6, 85.6]],
      'oilworks-summit-heatingFuel': oilworksRoad,
      'summit-oilworks-heatingFuel': [...oilworksRoad].reverse(),
      'summit-oilworks-food': [...oilworksRoad].reverse(),
      'summit-oilworks-materials': [...oilworksRoad].reverse(),
      'hollow-summit-heatingFuel': hollowSummitRoad,
      'summit-hollow-heatingFuel': [[28.4, 57.3], [32, 58.1], [36.3, 57.9], [39.2, 58.4], [42.1, 58.9], [45, 59.3], [48, 59.6], [51, 60], [53.4, 60.6], [56, 61], [58.5, 61.2], [60.8, 61.2]],
      'summit-frostport-heatingFuel': frostportFuelRoad,
      'frostport-summit-heatingFuel': [...frostportFuelRoad].reverse(),
      'hollow-alderfalls-heatingFuel': [[60.8, 61.2], [59.1, 62.4], [56.6, 64], [54.9, 66.4], [54.5, 68.4], [55.9, 70.4], [59.1, 72.3], [60.5, 74.3], [61.2, 76.7], [63, 79.5], [65.5, 81.9], [67.6, 84.3], [68.6, 85.6]],
      'spring-pass': [[43.5, 32.2], [46, 32], [50.3, 32], [53.1, 31.9], [55.9, 31.6], [59.5, 30.2], [63, 30], [67.3, 30.7], [71.5, 31.3], [75.1, 32.6], [77.4, 33.6], [80, 34], [82.9, 35.2], [84.3, 37.2], [85, 39.2], [84.7, 41.6], [84.9, 43.9], [84.7, 46.7], [82.9, 49.1], [80.8, 51.1], [79.3, 53.1], [79, 55.5], [79.7, 57.9], [82.2, 60.8], [83.9, 63.2], [84.7, 66], [83.6, 68.4], [80.8, 70.4], [78.6, 72.3], [77.2, 74.7], [76.5, 77.1], [75.4, 79.5], [73, 81.9], [70.5, 83.9], [68.6, 85.6]],
    },
  },
};
