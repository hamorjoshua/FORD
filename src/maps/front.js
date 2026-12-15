import { carried } from './offers.js';

const allocation = [
  { name: 'Forward dumps', kind: 'depot' },
  { name: 'Military customers', nodes: ['garrison', 'field-hospital'] },
  { name: 'Rear defence', nodes: ['harlow-rail', 'convoy-yard', 'stores', 'dispensary'] },
  { name: 'Civilians', nodes: ['millbrook'] },
];

const railheadDumpWestRoad = [[41.23,46.47], [37.83,48.15], [29.22,50.48], [26.78,52.51], [26.46,55.2], [24.76,56.46], [18.07,58.31], [16.37,59.87], [17.64,61.3], [22.21,62.8], [20.51,63.94]];
const railheadDumpEastRoad = [[41.23,46.47], [45.06,50.24], [53.99,53.47], [55.47,55.2], [55.69,57.36], [57.17,58.73], [60.68,60.35], [61.96,61.54]];
const dumpEastGarrisonRoad = [[61.96,61.54], [64.82,64.06], [73.75,65.97], [76.62,67.05], [78,68.54]];
const dumpWestFieldHospitalRoad = [[20.51,63.94], [30.07,65.91], [32.31,67.4], [32.84,70.81], [40.06,73.68], [43.68,75.72], [47.18,76.5]];

const front = {
  id: 'front',
  name: 'The Front',
  story: false,
  tariff: { daily: 150, multiplier: 0.85, critical: ['ammunition', 'medicine'] },
  incidents: {
    'front-shift': {
      name: 'West Dump relocation', closedDepot: 'dump-west', days: 2,
      detail: 'West Dump is moving. All arrivals and departures stop for two days.',
      advice: 'Stage medicine at Railhead for reopening. East Dump can still deliver food to the hospital.',
    },
    'front-crew': {
      name: 'Railhead loading shortage', depot: 'railhead', limit: 32, days: 3,
      detail: 'Track repairs limit Railhead departures to 32 pallets per day.',
      advice: 'Check the forward dumps’ stocks and the next day’s critical orders before dispatch.',
    },
    'front-clinic': {
      name: 'Dispensary refrigeration failure', supplier: 'dispensary', loss: 6, days: 2,
      detail: 'The Dispensary packs six fewer medicine pallets per day during repairs.',
      advice: 'Check medical stocks at Railhead and West Dump. A refrigerated truck carries 14 medicine pallets in clear weather.',
    },
  },
  theme: 'war',

  // Offered by letter once cash first reaches `cash` (after the North is open); opening costs `cost`.
  unlock: { after: 'north', cash: 38000, cost: 13000 },

  cargos: {
    ammunition: { name: 'Ammunition', short: 'Ammo', noun: 'ammunition', icon: 'boxes', color: '#646741', capacity: 0, rate: 66, stocked: true, trucks: { flatbed: 12 } },
    medicine: { name: 'Medical supplies', short: 'Medicine', noun: 'medical supplies', icon: 'package', color: '#9c4a41', capacity: 6, rate: 79, stocked: true, chilled: true, trucks: { refrigerated: 14 } },
  },
  nodes: [
    { id: 'dispensary', name: 'Dispensary', kind: 'mill', x: 12, y: 42, icon: 'package' },
    { id: 'stores', name: 'Ordnance Stores', kind: 'mill', x: 76, y: 19, icon: 'boxes' },
    { id: 'convoy-yard', name: 'Convoy Yard', kind: 'farm', x: 14, y: 20, icon: 'package' },
    { id: 'harlow-rail', name: 'Harlow Rail', kind: 'mill', x: 50, y: 12, icon: 'train-front' },
    { id: 'railhead', name: 'Railhead Depot', kind: 'depot', x: 34, y: 34, icon: 'warehouse' },
    { id: 'dump-east', name: 'East Dump', kind: 'depot', x: 70, y: 52, icon: 'warehouse' },
    { id: 'dump-west', name: 'West Dump', kind: 'depot', x: 24, y: 60, icon: 'warehouse' },
    { id: 'garrison', name: 'Fort Ash Garrison', kind: 'market', x: 84, y: 78, icon: 'shield-check' },
    { id: 'field-hospital', name: 'Field Hospital', kind: 'market', x: 52, y: 84, icon: 'circle-alert' },
    { id: 'millbrook', name: 'Millbrook Relief', kind: 'market', x: 14, y: 86, icon: 'store' },
  ],
  lanes: [
    { id: 'convoy-railhead', from: 'convoy-yard', to: 'railhead', cargo: 'food', km: 40 },
    { id: 'harlow-railhead', from: 'harlow-rail', to: 'railhead', cargo: 'materials', km: 36 },
    { id: 'railhead-east-food', from: 'railhead', to: 'dump-east', cargo: 'food', km: 52 },
    { id: 'railhead-east-materials', from: 'railhead', to: 'dump-east', cargo: 'materials', km: 52 },
    { id: 'railhead-west-food', from: 'railhead', to: 'dump-west', cargo: 'food', km: 34 },
    { id: 'railhead-west-materials', from: 'railhead', to: 'dump-west', cargo: 'materials', km: 34 },
    { id: 'east-garrison-food', from: 'dump-east', to: 'garrison', cargo: 'food', km: 30 },
    { id: 'east-garrison-materials', from: 'dump-east', to: 'garrison', cargo: 'materials', km: 30 },
    { id: 'east-hospital-food', from: 'dump-east', to: 'field-hospital', cargo: 'food', km: 28 },
    { id: 'west-hospital-materials', from: 'dump-west', to: 'field-hospital', cargo: 'materials', km: 32 },
    { id: 'west-millbrook-food', from: 'dump-west', to: 'millbrook', cargo: 'food', km: 26 },
    { id: 'stores-railhead-ammunition', from: 'stores', to: 'railhead', cargo: 'ammunition', km: 34 },
    { id: 'railhead-dump-east-ammunition', from: 'railhead', to: 'dump-east', cargo: 'ammunition', km: 52 },
    { id: 'dump-east-garrison-ammunition', from: 'dump-east', to: 'garrison', cargo: 'ammunition', km: 30 },
    { id: 'dispensary-railhead-medicine', from: 'dispensary', to: 'railhead', cargo: 'medicine', km: 34 },
    { id: 'railhead-dump-west-medicine', from: 'railhead', to: 'dump-west', cargo: 'medicine', km: 34 },
    { id: 'dump-west-field-hospital-medicine', from: 'dump-west', to: 'field-hospital', cargo: 'medicine', km: 32 },
  ],
  // One temporary requisition at a time. The first five use an existing pickup road in reverse.
  threats: [
    { id: 'harlow-raids', node: 'harlow-rail', cargo: 'ammunition', daily: 6, escalated: 10,
      road: 'harlow-railhead', lane: 'railhead-harlow-ammunition', truck: 'Flatbed' },
    { id: 'convoy-casualties', node: 'convoy-yard', cargo: 'medicine', daily: 6, escalated: 10,
      road: 'convoy-railhead', lane: 'railhead-convoy-medicine', truck: 'Refrigerated', output: 0.5 },
    { id: 'convoy-raids', node: 'convoy-yard', cargo: 'ammunition', daily: 6, escalated: 10,
      road: 'convoy-railhead', lane: 'railhead-convoy-ammunition', truck: 'Flatbed' },
    { id: 'stores-shelled', node: 'stores', cargo: 'materials', daily: 6, escalated: 10,
      road: 'stores-railhead-ammunition', lane: 'railhead-stores-materials', truck: 'Flatbed', output: 0.5 },
    { id: 'dispensary-raids', node: 'dispensary', cargo: 'ammunition', daily: 6, escalated: 10,
      road: 'dispensary-railhead-medicine', lane: 'railhead-dispensary-ammunition', truck: 'Flatbed', output: 0.5 },
    { id: 'millbrook-outbreak', node: 'millbrook', cargo: 'medicine', daily: 5, escalated: 8,
      road: 'west-millbrook-food', lane: 'west-millbrook-medicine', truck: 'Refrigerated', outbreak: true },
  ],
  startingAssignments: [],
  serviceLane: 'convoy-railhead',

  producers: {
    'dispensary': { cargo: 'medicine', amount: 12, storage: 42 },
    'stores': { cargo: 'ammunition', amount: 12, storage: 42 },
    'convoy-yard': { cargo: 'food', amount: 30, storage: 80 },
    'harlow-rail': { cargo: 'materials', amount: 28, storage: 80 },
  },
  dependencies: {
    garrison: { needs: ['ammunition'], grace: 1, recovery: 2, closes: ['east-hospital-food'],
      effect: 'County Road 15 closed' },
    'field-hospital': { needs: ['medicine'], grace: 1, recovery: 2, producer: 'convoy-yard', output: 0.5,
      effect: 'Convoy Yard food output halved' },
  },
  markets: ['garrison', 'field-hospital', 'millbrook'],
  orders: {
    garrison: { ammunition: 8, food: 10, materials: 12 },
    'field-hospital': { medicine: 7, food: 7, materials: 6 },
    millbrook: { food: 10 },
  },
  // A large rear depot and two small forward dumps.
  depots: {
    railhead: { allocation, limit: { medicine: 50, ammunition: 50, food: 80, materials: 80 }, opening: { food: 30, materials: 30 } },
    'dump-east': { allocation, dailyLoading: 36, limit: { ammunition: 24, food: 30, materials: 30 }, opening: { food: 8, materials: 8 } },
    'dump-west': { allocation, dailyLoading: 32, limit: { medicine: 24, food: 26, materials: 20 }, opening: { food: 8, materials: 4 } },
  },

  weather: [[0.55, 'clear'], [0.75, 'mud'], [0.87, 'rationing'], [0.95, 'air-raid'], [1, 'shelling']],
  conditions: {
    mud: { name: 'Mud', detail: 'Trucks carry 3 fewer pallets.', icon: 'cloud-rain', payloadLoss: 3 },
    rationing: { name: 'Fuel rationing', detail: 'Fuel costs 50% more.', icon: 'fuel', fuel: 1.5 },
    'air-raid': { name: 'Air raid', detail: 'Forward dumps load half their usual pallets.', icon: 'circle-alert', loadingRoom: 0.5 },
    shelling: { name: 'Shelling', detail: 'The East Dump road to Fort Ash is closed.', icon: 'circle-alert', closes: ['east-garrison-food', 'east-garrison-materials', 'dump-east-garrison-ammunition'] },
  },

  expansions: {
    'ridge-dump': {
      node: { id: 'ridge-dump', name: 'Ridge Dump', kind: 'depot', x: 79, y: 36, icon: 'warehouse' },
      depot: { allocation, dailyLoading: 18, limit: { food: 24 }, opening: { food: 8 } },
      cost: 3200, offer: carried(['railhead-east-food', 'railhead-west-food'], 90, 'forward food pallets'),
      terms: 'The line has moved. Establish a forward dump on the ridge to supply Fort Ash by a second road.',
      lanes: [
        { id: 'railhead-ridge', from: 'railhead', to: 'ridge-dump', cargo: 'food', km: 45 },
        { id: 'ridge-garrison', from: 'ridge-dump', to: 'garrison', cargo: 'food', km: 23 },
      ],
    },
  },

  short: {
    stores: 'Stores', dispensary: 'Dispensary', 'ridge-dump': 'Ridge Dump',
    'convoy-yard': 'Convoy Yard', 'harlow-rail': 'Harlow Rail', railhead: 'Railhead', 'dump-east': 'East Dump',
    'dump-west': 'West Dump', garrison: 'Fort Ash', 'field-hospital': 'Hospital', millbrook: 'Millbrook',
  },
  roadNames: {
    'convoy-yard-railhead': 'State Route 12',
    'harlow-rail-railhead': 'State Route 26',
    'stores-railhead': 'State Route 19',
    'dispensary-railhead': 'County Road 6',
    'railhead-dump-east': 'US 30',
    'railhead-dump-west': 'US 50',
    'dump-east-garrison': 'State Route 44',
    'dump-east-field-hospital': 'County Road 15',
    'dump-west-field-hospital': 'County Road 22',
    'dump-west-millbrook': 'State Route 33',
    'railhead-ridge-dump': 'County Road 46',
    'ridge-dump-garrison': 'County Road 51',
  },

  atlas: {
    image: 'front-base.webp',
    imageFor({ nodes }) { return nodes['ridge-dump'] ? 'front-ridge.webp' : this.image; },
    // Offsets from each junction to its label, in percent of the painting.
    labels: {
      'convoy-yard': [0, -5],
      'harlow-rail': [0, -5],
      'stores': [0, -6],
      'railhead': [4, -2],
      'dispensary': [4, -4],
      'dump-west': [0, -2],
      'dump-east': [-2, -2],
      'ridge-dump': [0, -4],
      'garrison': [1, -2.5],
      'field-hospital': [0, -2],
      'millbrook': [1, 2],
    },
    hubs: {
      'convoy-yard': [20.51, 31.34],
      'harlow-rail': [58.24, 31.22],
      'stores': [80.55, 37.44],
      'railhead': [41.23, 46.47],
      'dispensary': [10.52, 47.61],
      'dump-west': [20.51, 63.94],
      'dump-east': [61.96, 61.54],
      'ridge-dump': [83.74, 56.46],
      'garrison': [78, 68.54],
      'field-hospital': [47.18, 76.5],
      'millbrook': [13.6, 76.61],
    },
    // Traced from the fully expanded painting. All variants share these roads.
    tracks: {
      'convoy-railhead': [[20.51,31.34], [22.85,32.18], [24.55,33.97], [31.56,35.94], [32.84,37.32], [33.16,39.23], [38.15,42.28], [41.23,46.47]],
      'harlow-railhead': [[58.24,31.22], [55.05,31.88], [53.56,32.83], [54.41,35.71], [52.6,37.38], [46.55,40.19], [44.95,41.63], [44.21,43.6], [41.23,46.47]],
      'stores-railhead-ammunition': [[80.55,37.44], [78.43,37.8], [66.63,38.7], [61.64,40.73], [52.07,42.58], [47.82,44.62], [41.23,46.47]],
      'dispensary-railhead-medicine': [[10.52,47.61], [7.23,46.89], [5.74,45.57], [6.59,43.78], [10.41,41.81], [17.22,40.91], [23.59,41.87], [28.69,44.2], [36.34,45.1], [41.23,46.47]],
      'railhead-west-food': railheadDumpWestRoad,
      'railhead-west-materials': railheadDumpWestRoad,
      'railhead-dump-west-medicine': railheadDumpWestRoad,
      'railhead-east-food': railheadDumpEastRoad,
      'railhead-east-materials': railheadDumpEastRoad,
      'railhead-dump-east-ammunition': railheadDumpEastRoad,
      'railhead-ridge': [[41.23,46.47], [47.18,48.09], [52.39,49.1], [59.09,50.96], [69.29,51.67], [72.37,52.57], [75.77,54.43], [78.85,54.96], [82.15,55.62], [83.74,56.46]],
      'ridge-garrison': [[83.74,56.46], [84.27,58.97], [82.57,62.62], [79.81,64.71], [77.26,67.05], [78,68.54]],
      'east-garrison-food': dumpEastGarrisonRoad,
      'east-garrison-materials': dumpEastGarrisonRoad,
      'dump-east-garrison-ammunition': dumpEastGarrisonRoad,
      'east-hospital-food': [[61.96,61.54], [56.43,64.53], [56,68.54], [54.2,69.98], [50.58,71.65], [49.63,72.97], [49.95,73.56], [47.93,74.58], [46.65,75.6], [47.18,76.5]],
      'west-hospital-materials': dumpWestFieldHospitalRoad,
      'dump-west-field-hospital-medicine': dumpWestFieldHospitalRoad,
      'west-millbrook-food': [[20.51,63.94], [20.09,65.61], [14.35,68.84], [13.39,70.99], [14.77,74.28], [13.6,76.61]],
    },
  },
};

// Both jobs follow the same painted road, including its distance and name.
for (const need of front.threats) {
  const road = front.lanes.find(l => l.id === need.road);
  const from = need.outbreak ? road.from : road.to;
  const to = need.node;
  front.lanes.push({ id: need.lane, from, to, cargo: need.cargo, km: road.km, temporary: true });
  need.roadName = front.roadNames[road.from + '-' + road.to];
  front.roadNames[from + '-' + to] = need.roadName;
  const track = front.atlas.tracks[road.id];
  front.atlas.tracks[need.lane] = need.outbreak ? track : [...track].reverse();
}

export default front;
