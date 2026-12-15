import { carried } from './offers.js';

const allocation = [
  { name: 'Forward dumps', kind: 'depot' },
  { name: 'Military customers', nodes: ['garrison', 'field-hospital'] },
  { name: 'Rear defence', nodes: ['harlow-rail', 'convoy-yard', 'stores', 'dispensary'] },
  { name: 'Civilians', nodes: ['millbrook'] },
];

const railheadDumpWestRoad = [[41.23,46.47], [40.17,47.11], [38.97,47.67], [37.56,48.06], [36.14,48.43], [34.7,48.78], [33.27,49.15], [31.9,49.57], [30.6,50], [29.31,50.5], [28.2,51.12], [27.29,51.84], [26.73,52.66], [26.61,53.54], [26.62,54.42], [26.15,55.25], [25.15,55.93], [23.93,56.48], [22.54,56.89], [21.08,57.21], [19.63,57.55], [18.31,58.02], [17.17,58.63], [16.43,59.39], [16.49,60.22], [17.38,60.94], [18.64,61.25], [19.26,61.84], [20.68,62.22], [22.02,62.68], [21.76,63.41], [20.51,63.94]];
const railheadDumpEastRoad = [[41.23,46.47], [41.88,47.27], [42.57,48.06], [43.57,48.74], [44.56,49.42], [45.36,50.18], [46.36,50.86], [47.56,51.43], [48.92,51.86], [50.38,52.19], [51.84,52.5], [53.21,52.93], [54.37,53.52], [55.32,54.22], [55.74,55.07], [55.63,55.94], [55.47,56.82], [55.87,57.66], [56.85,58.34], [58.05,58.92], [59.37,59.39], [60.36,60.06], [61.27,60.78], [61.96,61.54]];
const dumpEastGarrisonRoad = [[61.96,61.54], [62.57,62.35], [63.23,63.11], [64.18,63.76], [65.44,64.29], [66.82,64.71], [68.2,65.04], [69.64,65.29], [71.16,65.51], [72.65,65.76], [74.04,66.09], [75.38,66.48], [76.6,67.03], [77.42,67.77], [78,68.54]];
const dumpWestFieldHospitalRoad = [[20.51,63.94], [21.99,64.23], [23.48,64.51], [24.96,64.8], [26.5,65.1], [28,65.37], [29.5,65.62], [30.81,66.1], [31.88,66.74], [32.41,67.6], [32.34,68.49], [32.19,69.36], [32.41,70.23], [33.14,71.01], [34.19,71.66], [35.4,72.22], [36.79,72.7], [38.21,73.08], [39.59,73.5], [40.75,74.09], [41.82,74.73], [43.17,75.24], [44.28,75.87], [45.68,76.24], [47.18,76.5]];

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
      'convoy-yard': [2, -2],
      'harlow-rail': [2, -2],
      'stores': [0, -2],
      'railhead': [2, 0],
      'dispensary': [2, -2],
      'dump-west': [0, -2],
      'dump-east': [-3.5, 0],
      'ridge-dump': [0, 2],
      'garrison': [0, 2],
      'field-hospital': [-2, 0],
      'millbrook': [0, 3],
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
      'convoy-railhead': [[20.51,31.34], [21.9,31.75], [23.05,32.34], [23.56,33.17], [24.5,33.87], [25.85,34.31], [27.3,34.65], [28.77,34.95], [30.17,35.35], [31.39,35.9], [32.41,36.57], [32.85,37.41], [32.79,38.32], [33.06,39.19], [33.73,39.98], [34.74,40.65], [35.99,41.19], [37.18,41.76], [38.19,42.43], [39.03,43.18], [39.49,44.02], [40.18,44.81], [40.69,45.65], [41.23,46.47]],
      'harlow-railhead': [[58.24,31.22], [56.77,31.49], [55.25,31.83], [53.97,32.33], [53.51,33.16], [53.79,34.02], [54.3,34.9], [54.28,35.77], [53.59,36.56], [52.64,37.26], [51.49,37.92], [50.22,38.43], [48.95,38.95], [47.64,39.5], [46.52,40.12], [45.49,40.78], [44.88,41.59], [44.6,42.49], [44.3,43.36], [43.67,44.16], [42.9,44.93], [42.06,45.72], [41.23,46.47]],
      'stores-railhead-ammunition': [[80.55,37.44], [79.16,37.73], [77.6,37.85], [76.04,37.89], [74.47,37.89], [72.91,37.96], [71.34,37.97], [69.77,38.03], [68.24,38.21], [66.76,38.5], [65.34,38.87], [64.11,39.42], [63.03,40.06], [61.86,40.64], [60.48,41.06], [59,41.35], [57.47,41.54], [55.92,41.69], [54.39,41.88], [52.91,42.16], [51.53,42.58], [50.33,43.15], [49.25,43.79], [48.14,44.41], [46.86,44.92], [45.44,45.29], [44.08,45.73], [42.65,46.1], [41.23,46.47]],
      'dispensary-railhead-medicine': [[10.52,47.61], [9.03,47.34], [7.56,47.03], [6.35,46.48], [5.76,45.68], [5.75,44.8], [6.4,44], [7.46,43.36], [8.69,42.75], [10.02,42.28], [11.37,41.84], [12.81,41.49], [14.3,41.22], [15.83,41.02], [17.39,40.91], [18.96,40.93], [20.51,41.03], [22.03,41.26], [23.51,41.55], [24.88,41.97], [25.93,42.62], [26.93,43.3], [28.02,43.94], [29.36,44.39], [30.92,44.66], [32.47,44.77], [34.03,44.86], [35.58,45.01], [37.09,45.24], [38.51,45.62], [39.89,46.04], [41.23,46.47]],
      'railhead-west-food': railheadDumpWestRoad,
      'railhead-west-materials': railheadDumpWestRoad,
      'railhead-dump-west-medicine': railheadDumpWestRoad,
      'railhead-east-food': railheadDumpEastRoad,
      'railhead-east-materials': railheadDumpEastRoad,
      'railhead-dump-east-ammunition': railheadDumpEastRoad,
      'railhead-ridge': [[41.23,46.47], [42.63,46.87], [44.04,47.26], [45.5,47.66], [46.93,48.03], [48.39,48.35], [49.89,48.61], [51.45,48.89], [52.89,49.23], [54.26,49.66], [55.61,50.11], [57.06,50.54], [58.52,50.86], [60.04,51.08], [61.58,51.23], [63.21,51.32], [64.77,51.31], [66.34,51.34], [67.91,51.4], [69.43,51.6], [70.98,51.9], [72.35,52.33], [73.51,52.91], [74.44,53.63], [75.4,54.37], [76.67,54.87], [78.21,55.03], [79.74,55.24], [81.32,55.46], [82.71,55.84], [83.74,56.46]],
      'ridge-garrison': [[83.74,56.46], [84.05,57.3], [84.27,58.17], [84.25,59.05], [84.04,59.97], [83.68,60.82], [83.22,61.67], [82.66,62.49], [81.92,63.27], [80.99,63.98], [79.96,64.65], [78.97,65.33], [78.07,66.09], [77.36,66.88], [77.33,67.74], [78,68.54]],
      'east-garrison-food': dumpEastGarrisonRoad,
      'east-garrison-materials': dumpEastGarrisonRoad,
      'dump-east-garrison-ammunition': dumpEastGarrisonRoad,
      'east-hospital-food': [[61.96,61.54], [60.79,62.08], [59.62,62.66], [58.63,63.34], [57.61,64.01], [56.63,64.7], [55.98,65.54], [55.81,66.41], [56.09,67.28], [56.16,68.16], [55.73,69], [54.81,69.71], [53.62,70.29], [52.36,70.81], [51.2,71.41], [50.18,72.07], [49.61,72.93], [49.77,73.79], [48.62,74.38], [47.41,74.94], [46.63,75.68], [47.18,76.5]],
      'west-hospital-materials': dumpWestFieldHospitalRoad,
      'dump-west-field-hospital-medicine': dumpWestFieldHospitalRoad,
      'west-millbrook-food': [[20.51,63.94], [20.65,64.82], [20.1,65.63], [19.17,66.34], [18.1,66.99], [16.94,67.63], [15.87,68.28], [14.91,68.98], [14.14,69.74], [13.72,70.59], [13.7,71.47], [13.85,72.35], [14.28,73.24], [14.76,74.07], [14.65,74.95], [14.18,75.79], [13.6,76.61]],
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
