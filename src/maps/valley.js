// Map 1: the river valley around Crossroads Depot. Everything the game needs to know about this
// particular map lives here: its places, roads, suppliers, customers, depots, weather and atlas.
// A new map is another file shaped like this one, registered in ./index.js.

const crossroadsNorthmarketRoad = [[52.82,51.32], [54.23,50.93], [55.64,50.54], [57.06,50.17], [58.51,49.84], [59.98,49.52], [61.44,49.21], [62.9,48.88], [64.31,48.49], [65.69,48.07], [66.94,47.55], [68.16,47], [69.14,46.31], [69.85,45.53], [70.29,44.68], [70.5,43.81], [70.49,42.93], [70.31,42.05], [70.04,41.18], [69.65,40.33], [69.27,39.51], [68.9,38.65], [68.56,37.79], [68.39,36.91], [68.42,36.03], [68.72,35.16], [69.28,34.34], [70.07,33.58], [71,32.87], [72.04,32.21], [73.12,31.57], [74.15,30.9], [75.17,30.23], [76.22,29.58], [77.23,28.9], [78.4,28.32], [79.78,27.9], [81.23,27.56], [82.68,27.27]];
const crossroadsLakesideRoad = [[52.82,51.32], [51.88,52.01], [51.01,52.78], [50.37,53.59], [49.8,54.41], [49.18,55.22], [48.53,56.07], [47.92,56.88], [47.4,57.71], [46.89,58.55], [46.31,59.4], [45.69,60.22], [45.02,61.01], [44.22,61.82], [43.39,62.56], [42.64,63.34], [42,64.14], [41.35,64.99], [40.81,65.81], [40.46,66.67], [40.18,67.54], [39.75,68.43], [39.04,69.22], [38.15,69.94], [37.13,70.66], [36.24,71.38], [35.36,72.11], [34.55,72.87], [33.75,73.67], [32.72,74.34], [31.76,75.03], [30.9,75.77], [31.33,76.52], [32.73,76.91]];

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
  // A paced game's fleet is lightly used except No. 5, one of the two busiest trucks, which reaches
  // the 4,400 km warning around day 11: one truck, one first workshop visit.
  pacedOpeningWear: [600, 300, 900, 500, 2800, 200, 400, 1000, 150],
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
      'cedar': [0, 3],
      'steelworks': [0, -2],
      'crossroads': [0, -4.5],
      'northmarket': [-3.5, 0],
      'bayport': [0, -2],
      'lakeside': [5, -2],
      'quarry': [0, -2],
      'fairhaven': [0, 2],
      'westbank': [2, 0],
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
      'cedar-crossroads': [[17.96,39.71], [19.49,39.91], [21.02,40.09], [22.52,40.35], [24.08,40.44], [25.71,40.49], [27.27,40.57], [28.82,40.7], [30.34,40.9], [31.79,41.24], [33.11,41.72], [34.35,42.25], [35.7,42.7], [37.18,42.99], [38.78,43.19], [40.32,43.33], [41.84,43.55], [43.32,43.84], [44.78,44.16], [46.15,44.6], [47.42,45.11], [48.53,45.73], [49.43,46.45], [50.18,47.23], [50.78,48.08], [50.99,48.95], [51.37,49.79], [52.05,50.58], [52.82,51.32]],
      'bayport-crossroads': [[22.32,70.75], [23.82,70.49], [25.05,69.96], [26.1,69.3], [26.88,68.54], [27.41,67.71], [27.71,66.84], [27.79,65.96], [27.77,65.08], [27.47,64.22], [27.07,63.36], [26.65,62.51], [26.42,61.64], [26.38,60.76], [26.47,59.88], [26.76,59.01], [27.24,58.17], [27.88,57.37], [28.68,56.57], [29.64,55.87], [30.71,55.22], [31.91,54.66], [33.22,54.17], [34.62,53.77], [36.04,53.41], [37.52,53.11], [39.03,52.87], [40.56,52.67], [42.11,52.53], [43.66,52.43], [45.21,52.27], [46.74,52.08], [48.29,51.97], [49.81,51.75], [51.33,51.53], [52.82,51.32]],
      'steelworks-crossroads': [[82.04,56.58], [81.1,57.29], [80.13,57.98], [79.12,58.65], [78.22,59.37], [77.47,60.15], [76.72,60.92], [75.89,61.67], [74.89,62.3], [73.69,62.87], [72.35,63.33], [70.9,63.65], [69.35,63.8], [67.79,63.8], [66.25,63.64], [64.8,63.3], [63.47,62.84], [62.28,62.26], [61.29,61.58], [60.46,60.83], [59.75,60.04], [59.13,59.23], [58.62,58.4], [58.17,57.55], [57.7,56.75], [57.14,55.93], [56.67,55.08], [56.1,54.26], [55.63,53.42], [54.88,52.65], [53.88,51.97], [52.82,51.32]],
      'crossroads-northmarket-food': crossroadsNorthmarketRoad,
      'crossroads-northmarket-materials': crossroadsNorthmarketRoad,
      'crossroads-lakeside-food': crossroadsLakesideRoad,
      'crossroads-lakeside-materials': crossroadsLakesideRoad,
      'cedar-lakeside': [[17.96,39.71], [16.64,40.19], [15.37,40.7], [14.1,41.22], [12.84,41.74], [11.7,42.35], [10.75,43.05], [10.03,43.84], [9.62,44.72], [9.4,45.6], [9.04,46.46], [8.52,47.29], [8.06,48.13], [7.91,49.01], [8.11,49.88], [8.6,50.72], [9.08,51.56], [9.39,52.42], [9.44,53.3], [9.26,54.18], [8.87,55.03], [8.35,55.87], [7.82,56.7], [7.31,57.57], [6.92,58.42], [6.65,59.29], [6.57,60.17], [6.73,61.05], [6.93,61.93], [6.95,62.81], [6.72,63.68], [6.27,64.52], [5.79,65.36], [5.31,66.2], [4.82,67.04], [4.54,67.91], [4.62,68.79], [4.96,69.65], [5.43,70.53], [5.74,71.39], [5.79,72.28], [6,73.15], [6.54,73.98], [7.37,74.72], [8.43,75.37], [9.63,75.94], [11.11,76.23], [12.67,76.25], [14.21,76.42], [15.72,76.66], [17.26,76.84], [18.81,76.95], [20.38,76.94], [21.99,76.79], [23.51,76.57], [25.04,76.38], [26.6,76.32], [28.17,76.35], [29.72,76.48], [31.24,76.7], [32.73,76.91]],
      'steelworks-northmarket': [[82.04,56.58], [81.57,55.74], [81.15,54.93], [80.87,54.06], [80.6,53.19], [80.29,52.32], [80.07,51.49], [79.9,50.61], [79.78,49.73], [79.77,48.89], [79.86,48.01], [80.07,47.13], [80.33,46.3], [80.59,45.43], [80.84,44.56], [81.08,43.69], [81.26,42.85], [81.39,41.97], [81.55,41.09], [81.7,40.25], [81.76,39.37], [81.76,38.48], [81.75,37.6], [81.65,36.76], [81.49,35.88], [81.31,35], [81.29,34.16], [81.4,33.28], [81.57,32.4], [81.8,31.57], [82.14,30.7], [82.61,29.86], [82.64,28.98], [82.62,28.14], [82.68,27.27]],
      'steelworks-lakeside': [[82.04,56.58], [83.09,57.21], [84.12,57.87], [84.97,58.61], [85.57,59.42], [85.91,60.28], [85.96,61.16], [85.77,62.04], [85.38,62.89], [84.76,63.7], [84.03,64.49], [83.19,65.23], [82.24,65.93], [81.25,66.61], [80.29,67.31], [79.27,67.98], [78.09,68.56], [76.87,69.11], [75.56,69.6], [74.2,70.04], [72.8,70.44], [71.4,70.84], [70.06,71.29], [68.78,71.8], [67.58,72.37], [66.5,72.96], [65.38,73.58], [64.3,74.22], [63.19,74.84], [62.02,75.43], [60.77,75.96], [59.43,76.42], [58.05,76.83], [56.56,77.11], [55.04,77.32], [53.48,77.4], [51.97,77.17], [50.69,77.65], [49.14,77.63], [47.6,77.77], [46.17,78.12], [44.63,78.29], [43.08,78.19], [41.55,77.99], [40.18,77.57], [38.65,77.67], [37.13,77.82], [35.72,77.44], [34.24,77.16], [32.73,76.91]],
      'cedar-fairhaven': [[17.96,39.71], [17.71,38.84], [17.13,38.08], [15.68,37.66], [14.47,37.11], [14.87,36.32], [15.75,35.55], [16.88,34.94], [18.2,34.47], [19.54,34.01], [20.86,33.52], [22.13,32.95], [23.19,32.3], [24.01,31.55], [24.64,30.7], [25.29,29.9], [26.24,29.2], [27.55,28.72], [29.07,28.53], [30.7,28.57], [32.25,28.71], [33.81,28.67], [35.37,28.4], [36.84,28.1], [38.26,27.81]],
      'quarry-lakeside': [[73.43,84.63], [71.9,84.46], [70.35,84.37], [68.79,84.46], [67.31,84.35], [65.85,84.03], [64.3,83.93], [62.74,84.04], [61.19,84.18], [59.63,84.28], [58.08,84.19], [56.73,83.76], [55.92,83.05], [54.91,82.38], [53.5,82], [51.95,81.88], [50.38,81.86], [48.82,81.92], [47.26,82.01], [45.76,82.08], [44.19,82.05], [42.66,81.86], [41.24,81.5], [40.24,80.83], [39.87,79.97], [39.35,79.15], [38.02,78.69], [36.78,78.21], [35.57,77.66], [34.15,77.29], [32.73,76.91]],
      'crossroads-westbank-materials': [[52.82,51.32], [51.55,50.87], [50.22,50.4], [48.86,49.96], [47.47,49.55], [46.07,49.15], [44.68,48.74], [43.3,48.33], [41.89,47.93], [40.53,47.57], [39.1,47.21], [37.66,46.87], [36.18,46.57], [34.7,46.29], [33.17,46.08], [31.63,45.94], [30.06,46.01], [28.53,46.2], [27.07,46.52], [25.7,46.94], [24.46,47.48], [23.35,48.11], [22.31,48.77], [21.35,49.46], [20.43,50.18], [19.59,50.92], [18.97,51.69], [18.11,52.43], [16.74,52.84], [15.36,53.26], [14.22,53.87], [13.23,54.55], [12.47,55.32], [12.31,56.19], [12.54,57.06]],
    },
  },
};
