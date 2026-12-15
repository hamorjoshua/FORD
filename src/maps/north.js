import { day } from './offers.js';

// Every road follows open ground in the painted atlas (north.webp); see the tracks below.
// Each is drawn from its first place to its second; a lane the other way runs it reversed.
const pinecrestRoad = [[24, 36.5], [21, 38.5], [17.5, 41], [16, 44], [17.5, 48], [19, 52], [22, 55.5], [28, 56.8], [33, 57], [38, 56]]; // State Route 16
const oilworksRoad = [[68, 32], [63, 32.6], [58.5, 33.2], [54.5, 34], [50, 35.5], [46, 37.8], [42.5, 40.8], [39.5, 44], [36.5, 47.3], [34.2, 50.5], [34.2, 53.8], [36, 55.4], [38, 56]]; // State Route 8, fording the upper river below the oilworks
const ridgeMillRoad = [[70, 39.5], [73, 42], [75, 45.5], [74, 49], [71, 52.5], [68, 56], [66.5, 58.5], [66, 61.5]]; // State Route 28
const summitHollowRoad = [[38, 56], [40, 57.3], [41.5, 58.2], [47.5, 59.3], [54, 60.6], [57.5, 61.3], [61.5, 61.6], [66, 61.5]]; // US 2, over the gorge bridge
const frostportRoad = [[38, 56], [35, 58.5], [30, 60.5], [25.5, 63], [21.5, 66.5], [19, 70], [16.5, 73.5], [15, 77], [16, 80.5], [19.5, 83], [24, 84]]; // US 41, down the west bank to the harbor
const alderFallsRoad = [[66, 61.5], [64, 63.5], [62.5, 66.5], [61.5, 70], [62.5, 74.2], [67, 75.5], [72, 76]]; // US 53, down the east bank
const springPassRoad = [[68, 32], [73, 33], [78, 34.5], [82.5, 37], [85.5, 41], [87.5, 46], [89, 51.5], [89.5, 57], [89, 62], [87, 66.5], [83.5, 69.5], [80.5, 72], [79, 74.5], [76, 75.8], [72, 76]]; // County Road 32, round the eastern ridge and above the falls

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
    { id: 'pinecrest-summit', from: 'pinecrest', to: 'summit', cargo: 'food', km: 59, legacyFuelReturn: 'summit-pinecrest-heatingFuel' },
    { id: 'summit-pinecrest-heatingFuel', from: 'summit', to: 'pinecrest', cargo: 'heatingFuel', km: 59 },
    { id: 'ridgemill-hollow', from: 'ridgemill', to: 'hollow', cargo: 'materials', km: 46, legacyFuelReturn: 'hollow-ridgemill-heatingFuel' },
    { id: 'hollow-ridgemill-heatingFuel', from: 'hollow', to: 'ridgemill', cargo: 'heatingFuel', km: 46 },
    { id: 'summit-hollow-food', from: 'summit', to: 'hollow', cargo: 'food', km: 33 },
    { id: 'hollow-summit-heatingFuel', from: 'hollow', to: 'summit', cargo: 'heatingFuel', km: 33 },
    { id: 'hollow-summit-materials', from: 'hollow', to: 'summit', cargo: 'materials', km: 33 },
    { id: 'summit-frostport-food', from: 'summit', to: 'frostport', cargo: 'food', km: 67 },
    { id: 'summit-frostport-materials', from: 'summit', to: 'frostport', cargo: 'materials', km: 67 },
    { id: 'hollow-alderfalls-food', from: 'hollow', to: 'alderfalls', cargo: 'food', km: 37 },
    { id: 'hollow-alderfalls-materials', from: 'hollow', to: 'alderfalls', cargo: 'materials', km: 37 },
    { id: 'summit-oilworks-heatingFuel', from: 'summit', to: 'oilworks', cargo: 'heatingFuel', km: 67 },
    { id: 'summit-oilworks-food', from: 'summit', to: 'oilworks', cargo: 'food', km: 67 },
    { id: 'summit-oilworks-materials', from: 'summit', to: 'oilworks', cargo: 'materials', km: 67 },
    { id: 'oilworks-summit-heatingFuel', from: 'oilworks', to: 'summit', cargo: 'heatingFuel', km: 67 },
    { id: 'summit-hollow-heatingFuel', from: 'summit', to: 'hollow', cargo: 'heatingFuel', km: 33 },
    { id: 'frostport-summit-heatingFuel', from: 'frostport', to: 'summit', cargo: 'heatingFuel', km: 67 },
    { id: 'summit-frostport-heatingFuel', from: 'summit', to: 'frostport', cargo: 'heatingFuel', km: 67 },
    { id: 'hollow-alderfalls-heatingFuel', from: 'hollow', to: 'alderfalls', cargo: 'heatingFuel', km: 37 },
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
      lane: { id: 'spring-pass', from: 'oilworks', to: 'alderfalls', cargo: 'heatingFuel', km: 104 },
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
      'oilworks': [3, -4],
      'pinecrest': [2.5, -3],
      'ridgemill': [-3, 3],
      'summit': [2, 4.5],
      'hollow': [2, 2],
      'frostport': [3, 4],
      'alderfalls': [-5, 2.5],
    },
    // Every road into a place ends at that place's one junction point.
    hubs: {
      'oilworks': [68, 32],
      'pinecrest': [24, 36.5],
      'ridgemill': [70, 39.5],
      'summit': [38, 56],
      'hollow': [66, 61.5],
      'frostport': [24, 84],
      'alderfalls': [72, 76],
    },
    // The art has no roads painted in: each road is traced over open ground, fords and the gorge bridge.
    tracks: {
      'pinecrest-summit': pinecrestRoad,
      'summit-pinecrest-heatingFuel': [...pinecrestRoad].reverse(),
      'ridgemill-hollow': ridgeMillRoad,
      'hollow-ridgemill-heatingFuel': [...ridgeMillRoad].reverse(),
      'summit-hollow-food': summitHollowRoad,
      'hollow-summit-heatingFuel': [...summitHollowRoad].reverse(),
      'hollow-summit-materials': [...summitHollowRoad].reverse(),
      'summit-frostport-food': frostportRoad,
      'summit-frostport-materials': frostportRoad,
      'hollow-alderfalls-food': alderFallsRoad,
      'hollow-alderfalls-materials': alderFallsRoad,
      'summit-oilworks-heatingFuel': [...oilworksRoad].reverse(),
      'summit-oilworks-food': [...oilworksRoad].reverse(),
      'summit-oilworks-materials': [...oilworksRoad].reverse(),
      'oilworks-summit-heatingFuel': oilworksRoad,
      'summit-hollow-heatingFuel': summitHollowRoad,
      'frostport-summit-heatingFuel': [...frostportRoad].reverse(),
      'summit-frostport-heatingFuel': frostportRoad,
      'hollow-alderfalls-heatingFuel': alderFallsRoad,
      'spring-pass': springPassRoad,
    },
  },
};
