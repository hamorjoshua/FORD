// Map 1: the river valley around Crossroads Depot. Everything the game needs to know about this
// particular map lives here: its places, roads, suppliers, customers, depots, weather and atlas.
// A new map is another file shaped like this one, registered in ./index.js.

const crossroadsNorthmarketRoad = [[52.82,51.32], [57.28,50.12], [63.87,48.62], [67.91,47.07], [70.03,44.56], [70.24,41.63], [68.65,37.8], [68.44,35.59], [70.24,33.37], [75.98,29.72], [78.85,28.17], [82.68,27.27]];
const crossroadsLakesideRoad = [[52.82,51.32], [49.95,53.65], [46.87,57.54], [43.89,61.3], [40.6,65.19], [38.68,69.02], [35.07,71.83], [32.2,74.76], [30.71,76.14], [32.73,76.91]];

export default {
  id: 'valley',
  name: 'The Valley',
  // The valley carries the scripted campaign: Fairhaven, expansion sites, Tideway, its incidents
  // and its customer bookings. A map without a story runs the core game only.
  story: true,

  nodes: [
    { id: 'cedar', name: 'Cedar Farms', kind: 'farm', x: 17, y: 23, icon: 'wheat' },
    { id: 'steelworks', name: 'Steelworks', kind: 'mill', x: 75, y: 18, icon: 'factory' },
    { id: 'bayport', name: 'Bayport', kind: 'port', x: 18, y: 73, icon: 'anchor' },
    { id: 'crossroads', name: 'Crossroads Depot', kind: 'depot', x: 48, y: 48, icon: 'warehouse' },
    { id: 'northmarket', name: 'Northmarket', kind: 'market', x: 83, y: 50, icon: 'building-2' },
    { id: 'lakeside', name: 'Chapelton', kind: 'market', x: 65, y: 81, icon: 'store' },
  ],
  lanes: [
    { id: 'cedar-crossroads', from: 'cedar', to: 'crossroads', cargo: 'food', km: 66 },
    { id: 'bayport-crossroads', from: 'bayport', to: 'crossroads', cargo: 'materials', km: 79 },
    { id: 'steelworks-crossroads', from: 'steelworks', to: 'crossroads', cargo: 'materials', km: 67 },
    { id: 'crossroads-northmarket-food', from: 'crossroads', to: 'northmarket', cargo: 'food', km: 83 },
    { id: 'crossroads-northmarket-materials', from: 'crossroads', to: 'northmarket', cargo: 'materials', km: 83 },
    { id: 'crossroads-lakeside-food', from: 'crossroads', to: 'lakeside', cargo: 'food', km: 60 },
    { id: 'crossroads-lakeside-materials', from: 'crossroads', to: 'lakeside', cargo: 'materials', km: 60 },
    { id: 'cedar-lakeside', from: 'cedar', to: 'lakeside', cargo: 'food', km: 113 },
    { id: 'steelworks-northmarket', from: 'steelworks', to: 'northmarket', cargo: 'beams', km: 72 },
    { id: 'steelworks-lakeside', from: 'steelworks', to: 'lakeside', cargo: 'beams', km: 96 },
  ],
  // Trucks on each lane at the start, in lane order, and the opening wear on each truck.
  startingAssignments: [2, 1, 1, 1, 1, 1, 1, 0, 0, 0],
  openingWear: [2600, 800, 3200, 1500, 2100, 300, 1100, 3750, 450],
  // The lane that sends trucks to the shop first unless the player picks another.
  serviceLane: 'cedar-crossroads',

  // Daily output and storage at each supplier.
  producers: {
    quarry: { cargo: 'materials', amount: 12, storage: 36 },
    cedar: { cargo: 'food', amount: 31, storage: 72 },
    steelworks: { cargo: 'materials', amount: 14, storage: 66 },
    bayport: { cargo: 'materials', amount: 12, storage: 58 },
  },
  // Customers, in the order the day settles them (Fairhaven and Westbank join later).
  markets: ['northmarket', 'lakeside', 'fairhaven', 'westbank'],
  // Each customer's standing daily order.
  orders: {
    westbank: { food: 0, materials: 14 },
    northmarket: { food: 15, materials: 15 },
    lakeside: { food: 11, materials: 10 },
  },
  // Every depot: what it can hold, and what it holds on day one.
  depots: {
    crossroads: { limit: { food: 67, materials: 88 }, opening: { food: 33, materials: 33 } },
  },
  // Customers that order steel beams once construction season opens.
  constructionMarkets: ['northmarket', 'lakeside'],

  // Expansions: places and roads that join later, by letter, once their offer condition is met.
  // (Fairhaven, the first one, keeps its own introductory letter in sim.js.) The counters these
  // read are kept by the valley story in src/growth.js.
  expansions: {
    quarry: {
      node: { id: 'quarry', name: 'Slate Quarry', kind: 'mill', icon: 'factory', x: 88, y: 74 },
      lanes: [{ id: 'quarry-lakeside', from: 'quarry', to: 'lakeside', cargo: 'materials', km: 58 }],
      cost: 3400,
      terms: 'The quarry reserves 12 materials a day for your trucks and stores up to 36. Its direct road to Chapelton bypasses Crossroads. Both routes fill the same Chapelton order.',
      offer: {
        ready: (s) => (s.growth?.mill ?? 0) >= 230 && (s.growth?.lakeService ?? 0) >= 3,
        progress: (s) => `${s.growth?.mill ?? 0}/230 pallets collected at Steelworks · ${s.growth?.lakeService ?? 0}/3 qualifying Chapelton materials days in the last seven`,
      },
    },
    westbank: {
      node: { id: 'westbank', name: 'Westbank', kind: 'market', icon: 'store', x: 14, y: 48 },
      lanes: [{ id: 'crossroads-westbank-materials', from: 'crossroads', to: 'westbank', cargo: 'materials', km: 76 }],
      cost: 5200,
      terms: 'Westbank starts with a base order of 14 materials a day. Its trucks load from Crossroads alongside the existing markets and share the depot crew during shortages.',
      offer: {
        ready: (s) => (s.growth?.regional ?? 0) >= 620 && s.nodes.lakeside.reputation >= 65,
        progress: (s) => `${s.growth?.regional ?? 0}/620 materials delivered to Northmarket and Chapelton · Chapelton confidence ${s.nodes.lakeside.reputation}/65`,
      },
    },
  },

  // The day's weather: each draw below the threshold picks that condition.
  weather: [[0.60, 'clear'], [0.72, 'rain'], [0.82, 'fuel-spike'], [0.91, 'port-backlog'], [1, 'heatwave']],
  // Pallets a supplier loses in a given weather.
  weatherSupplyLoss: { heatwave: { cedar: 8 }, 'port-backlog': { bayport: 8 } },

  // Names: the short label each place goes by, and one name per road.
  short: {
    crossroads: 'Crossroads', cedar: 'Cedar', quarry: 'Quarry', steelworks: 'Steelworks', lakeside: 'Chapelton',
    northmarket: 'Northmarket', bayport: 'Bayport', fairhaven: 'Fairhaven', westbank: 'Westbank',
  },
  roadNames: {
    'cedar-crossroads': 'State Route 14',
    'bayport-crossroads': 'State Route 3',
    'steelworks-crossroads': 'State Route 7',
    'crossroads-northmarket': 'US 36',
    'crossroads-westbank': 'US 24',
    'crossroads-lakeside': 'US 59',
    'cedar-lakeside': 'County Road 18',
    'steelworks-northmarket': 'State Route 21',
    'steelworks-lakeside': 'County Road 40',
    'cedar-fairhaven': 'County Road 2',
    'quarry-lakeside': 'County Road 11',
  },

  // The painted atlas (1530 × 2720, 9:16). Positions are percentages of it.
  atlas: {
    image: 'valley-base.webp',
    imageFor({ nodes }) {
      const sites = ['fairhaven', 'quarry', 'westbank'].filter(id => nodes[id]);
      return sites.length ? `valley-${sites.join('+')}.webp` : this.image;
    },
    // Offsets from each junction to its label, in percent of the painting.
    labels: {
      'cedar': [0, -2.7],
      'steelworks': [-3, -7],
      'crossroads': [0, 3.5],
      'northmarket': [-3, 0],
      'bayport': [-1.5, 2],
      'lakeside': [3, 0],
      'quarry': [0, -2.5],
      'fairhaven': [-3, 0],
      'westbank': [1.5, 1.6],
    },
    hubs: {
      'cedar': [17.96, 39.71],
      'steelworks': [82.04, 56.58],
      'crossroads': [52.82, 51.32],
      'northmarket': [82.68, 27.27],
      'bayport': [22.32, 70.75],
      'lakeside': [32.73, 76.91],
      'quarry': [73.43, 84.63],
      'fairhaven': [38.26, 27.81],
      'westbank': [12.54, 57.06],
    },
    // Traced from the fully expanded painting. All variants share these roads.
    tracks: {
      'cedar-crossroads': [[17.96,39.71], [22.95,40.31], [29.97,40.79], [35.39,42.46], [41.98,43.54], [47.61,45.1], [49.95,46.83], [51.86,50.3], [52.82,51.32]],
      'bayport-crossroads': [[22.32,70.75], [24.55,70.22], [26.67,68.36], [27.84,65.37], [26.46,61.36], [26.78,58.85], [28.27,56.52], [31.77,54.61], [37.62,53.05], [44.95,52.39], [52.82,51.32]],
      'steelworks-crossroads': [[82.04,56.58], [79.28,58.73], [75.24,62.32], [71.63,63.58], [67.16,63.7], [62.49,62.56], [59.19,59.63], [56.22,53.89], [52.82,51.32]],
      'crossroads-northmarket-food': crossroadsNorthmarketRoad,
      'crossroads-northmarket-materials': crossroadsNorthmarketRoad,
      'crossroads-lakeside-food': crossroadsLakesideRoad,
      'crossroads-lakeside-materials': crossroadsLakesideRoad,
      'cedar-lakeside': [[17.96,39.71], [15.09,40.85], [10.73,43.3], [8.93,46.77], [7.97,49.34], [9.35,53.05], [7.76,56.52], [6.59,60.35], [6.38,62.98], [4.46,67.28], [5.63,71.41], [6.48,74.28], [9.46,76.14], [14.24,76.67], [19.45,76.91], [26.99,76.32], [32.73,76.91]],
      'steelworks-northmarket': [[82.04,56.58], [80.55,53.65], [79.81,50.18], [80.23,46.29], [81.3,41.45], [81.4,37.8], [81.08,33.49], [82.36,30.08], [82.68,27.27]],
      'steelworks-lakeside': [[82.04,56.58], [84.91,58.61], [85.76,61.54], [83.63,64.89], [80.23,67.82], [74.92,70.22], [67.59,72.37], [61.53,75.48], [55.79,77.15], [50.58,77.99], [42.19,78.17], [37.3,77.63], [32.73,76.91]],
      'cedar-fairhaven': [[17.96,39.71], [17.11,36.54], [17.11,35.05], [22,32.89], [26.46,28.95], [33.16,28.71], [38.26,27.81]],
      'quarry-lakeside': [[73.43,84.63], [66.42,83.97], [58.55,84.09], [55.69,82.48], [51.54,81.88], [43.46,82], [40.28,81.16], [38.58,78.71], [32.73,76.91]],
      'crossroads-westbank-materials': [[52.82,51.32], [46.23,49.04], [38.04,46.77], [31.03,45.81], [26.67,46.53], [22.64,48.44], [18.6,52.15], [14.77,53.53], [12.43,55.38], [12.54,57.06]],
    },
  },
};
