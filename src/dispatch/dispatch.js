import { currentThreat } from '../threats.js';
import { goals, contracts, commitments, memos, interruption, seasonDial, pausesFor } from './office.js';
import { nextHint, seedHints } from './hints.js';
import { decisionLens, reconcile } from './planning.js';
import {
  activeLanes,
  allLanes,
  TRUCK_TYPES,
  DAY_MS,
  FAIRHAVEN_COST,
  LOADING_DOCK_COST,
  roster,
  truckLane,
  weatherOf, truckPayload,
  moveTruck, assignRoadTruck, makeMainRoute,
  forecastDay,
  signFairhaven,
  advanceDay,
  buyTruck,
  truckPrice,
  buyLoadingDock,
  catchUp,
  acceptContract,
  setPriority,
  forecastWeek,
  openSite, buyRegion, fitChains, CHAIN_COST, regionOf, depotLoadingLimit,
  buyReliefFood,
  firstCedarPickup,
  DEFAULT_SERVICE_LANE,
  CEDAR_ORDER,
  networkNotices,
  DISRUPTIONS,
  CONDITIONS,
  FUEL_RATE,
  FUEL_SPIKE,
  CARGOS,
  iceSpaces,
  LONG_HAUL_KM,
  LOADING_DOCK_PALLETS,
  allNodes,
  isDepot,
  DEPOT_IDS,
  MAP,
  REGIONS,
  openRegion,
  CARGO_ORDER,
  cargosInPlay,
  truckCapacity,
} from '../sim.js';
import { shows, revealControls } from './unlocks.js';
import { backupText, backupName, readBackup, backupSummary } from '../backup.js';
import { condition, overhaulTruck, wearKm, inShop, shopTotal, OVERHAUL_COST, WEAR_WARNING, REPAIR_COST } from '../upkeep.js';
// Share of a shop job done, counting the part of today already run.
const shopProgress = (total, left, elapsed = 0) => Math.min(1, (total - left + elapsed / DAY_MS) / total);
import { unlockEverything, jumpTo, addCash } from '../debug.js';
import { icon } from '../icons.js';
import { alertChain, gapKey, nextGap, shortageCause } from './alerts.js';
import { routeBanner } from './route-art.js';
import { mark } from './marks.js';
import { toggleTrial } from '../rival.js';
import { SITES, growthProgress, siteOpen } from '../growth.js';
import {
  rules,
  dailyForecast, sparkline,
  marketHistory,
  weekSummary,
  priorityReport,
  rivalDispatch,
} from './reports.js';
import { atlas, MAP_CLOCK_LEAD, HAUL_MS, LORRY_CLEARANCE_PX, lorryKeyPoints, stationDetails, depotNextDay, stationNow, forecastBox, routeLoadCargo, marker, shortageAlert } from './map.js';
import { mail, correspondence, line } from './mail.js';
import {
  number,
  money,
  no,
  names,
  short,
  cargoName,
  cargoIcon,
  button,
  closeButton,
  header,
  nav,
  truckArt,
  row,
  wear,
  stamp,
  roadName,
  unitShort,
  unitWord,
} from './paper.js';

const locationBanners = import.meta.glob('../art/banners/locations/*.webp', { eager: true, import: 'default' });
const routeBanners = import.meta.glob('../art/banners/routes/*.webp', { eager: true, import: 'default' });
// Each map names its painted atlas in src/art/print; the stylesheet paints whichever is set here.
const atlasArt = import.meta.glob('../art/print/*.webp', { eager: true, import: 'default' });

function sheetBanner(content, stock = '') {
  return `<figure class="sheet-banner${stock ? ' has-stock' : ''}">${content}${stock ? `<div class="banner-stock">${stock}</div>` : ''}</figure>`;
}

// A place without painted banner art yet (a new map) gets a plain paper band in its place.
function bannerImage(src, label) {
  if (!src) return `<div class="banner-blank" role="img" aria-label="${label}"></div>`;
  return `<img src="${src}" width="1600" height="400" alt="${label}">`;
}

let state, forecast, current, laneId, donorId, session;
let alertKey;
let activeLetter, awayReport, details;
let panelHistory = [];
let firstDispatch = false;
let letterPolicy = {};
let policyDraft = {};
let sound = true,
  suspended = document.hidden,
  last = Date.now(),
  lastSave = 0;
let saveFailed = false;
const views = ['map', 'contract', 'fleet', 'ledger'];
let context;
const root = document.querySelector('#dispatch');
const dialog = document.querySelector('#panel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const laneById = (id) => allLanes.find((l) => l.id === id);
const truckById = (id) => state.fleet.find((t) => t.id === Number(id));

const ctl = (action, label, glyph, key, cls = '') => button(action, icon(glyph) + label, key, 'control ' + cls);
const currentFile = () => {
  const files = mail(state);
  return files.find((f) => f.id === activeLetter) ?? files[0];
};
const allowedView = (key) => views.includes(key) || (session.specimen && key === 'controls');
const escapeText = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const title = (kicker, heading) =>
  `<div class="paper-title"><div class="eyebrow">${kicker}</div><h1>${heading}</h1></div>`;
const cargoOrder = CARGO_ORDER;
function roadLanes(lane) {
  return activeLanes(state).filter(l=>l.from===lane.from && l.to===lane.to)
    .sort((a,b)=>cargoOrder.indexOf(a.cargo)-cargoOrder.indexOf(b.cargo));
}
// Every truck as a small chip: body silhouette, number, and what it would carry on this route.
// Group each physical road once, with a separate tray for each commodity.
// Each chip carries a stripe in the colour of the cargo it is on now, so a lifted chip still says
// what it leaves behind. Trucks that cannot work this route stay visible but faded.
function truckChips(lane) {
  const chip = t => {
    const home = truckLane(state, t.id);
    const paired = state.lanes[home]?.returns?.[t.id] === lane.id;
    const here = home === lane.id || paired;
    const payload = truckPayload(t.type, lane, weatherOf(forecast, lane.from), state.loadingDock, t.chains);
    const unit = unitShort(lane.cargo);
    const movable = !t.shopDays && (here || payload > 0);
    const hint = t.shopDays ? 'In workshop' : paired ? 'Tap to remove backhaul' : here ? 'Tap to send to Reserve' : 'Tap to assign to '+cargoName[lane.cargo];
    return `<button type="button" class="truck-chip cargo-${laneById(home)?.cargo ?? 'idle'}${here ? ' here' : ''}${!movable ? ' blocked' : ''}" data-truck="${t.id}" ${movable?'':'aria-disabled="true"'}
      aria-label="No. ${no(t.id)}, ${TRUCK_TYPES[t.type].label}, ${payload} ${unit}. ${hint}.">
      ${mark(t.type)}<b>${no(t.id)}</b><small>${paired ? 'BACKHAULING' : payload + ' ' + unit}</small></button>`;
  };
  const byLane = new Map();
  for (const t of state.fleet) {
    const home = truckLane(state, t.id);
    if (!byLane.has(home)) byLane.set(home, []);
    byLane.get(home).push(t);
  }
  const tray = list => `<div class="chip-tray">${list.map(chip).join('')}</div>`;
  const reserve = byLane.get('idle');
  const reserveClump = reserve ? `<div class="chip-road reserve"><div class="chip-road-head"><span class="shelf-road">Reserve</span></div><div class="chip-road-cargos"><div class="chip-cargo cargo-idle"><span class="cargo-tag">Idle</span>${tray(reserve)}</div></div></div>` : '';
  const roads = new Map();
  const roadKey = l => l.from + '-' + l.to;
  for (const l of activeLanes(state)) {
    if (!byLane.has(l.id)) continue;
    const key = roadKey(l);
    if (!roads.has(key)) roads.set(key, []);
    roads.get(key).push(l);
  }
  const ordered = [...roads.values()]
    .sort(([a],[b]) => Number(roadKey(b) === roadKey(lane)) - Number(roadKey(a) === roadKey(lane)) || roadName(a).localeCompare(roadName(b)));
  const clumps = ordered.map(group => {
    const lanes = group.sort((a,b)=>Number(b.id===lane.id)-Number(a.id===lane.id));
    const first = lanes[0];
    const blocks = lanes.map(l => `<div class="chip-cargo cargo-${l.cargo}${l.id===lane.id?' this-route':''}"><button type="button" class="cargo-peek" data-lane="${l.id}" aria-haspopup="dialog"><i class="dot"></i>${CARGOS[l.cargo].short}</button>${tray(byLane.get(l.id))}</div>`).join('');
    return `<div class="chip-road"><div class="chip-road-head">${button('route',roadName(first),first.id,'road-link shelf-road')}</div><div class="chip-road-cargos">${blocks}</div></div>`;
  });
  return `<section class="truck-chips"><div class="chips-head"><span class="kicker">Fleet assignment</span><small>Tap or drag onto the forecast</small></div><div class="chip-grid">${reserveClump}${clumps.join('')}</div></section>`;
}
function routeRoster(lane) {
  const rows = state.fleet.map(truck => {
    const home = truckLane(state, truck.id);
    if (home === lane.id) return row(truck, state, 'unassign-truck', forecast);
    if (state.lanes[home]?.returns?.[truck.id] === lane.id)
      return row(truck, state, 'remove-return', forecast, null, '', lane);
    return '';
  }).join('');
  return rows ? `<div class="roster route-roster">${rows}</div>` : '';
}
// Taps, keyboard activation and drops on the pinned load all toggle the same job.
function tapAssign(id) {
  if (details?.kind !== 'assign') return;
  const truck = truckById(id), lane = laneById(details.key);
  if (!truck || !lane || !state.lanes[lane.id]) return;
  if (truckLane(state, id) === details.key) { take('unassign-truck', String(id)); return; }
  if (truck.shopDays) { announce('No. ' + no(id) + ' is in the workshop.'); return; }
  if (!truckPayload(truck.type, lane, weatherOf(forecast, lane.from), state.loadingDock, truck.chains)) {
    announce('No. ' + no(id) + ' cannot carry ' + cargoName[lane.cargo].toLowerCase() + '.'); return;
  }
  update(assignRoadTruck(state, id, lane.id));
  refreshPanel();
  announce('No. ' + no(id) + ' → ' + roadName(lane)+' · '+cargoName[lane.cargo], 2400, .16);
}
// What changes this route tomorrow, as a bar at the top of its screen: weather and ice that
// take truck space, the loading dock that adds it, fuel prices, closures, loading limits and
// supply cut at the route's source. Nothing shows on an ordinary day.
function threatNote(id) {
  const t = currentThreat(state);
  if (!t || t.node !== id) return '';
  const raid = forecast.threat;
  const closure = forecast.closedRoads[t.road];
  const output = forecast.outputFactors[id];
  const detail = [closure, output === 0 ? 'Production stopped.' : output === 0.5 ? 'Production halved.' : '',
    raid?.warning, !closure && !raid?.warning && t.missed === 1 ? 'One delivery missed.' : ''].filter(Boolean).join(' ');
  return `<span class="infrastructure-status"><strong>${short[id]} · Days ${t.start}–${t.end}</strong><span>${t.daily} plt of ${cargoName[t.cargo].toLowerCase()} daily · ${t.truck}. ${detail}</span></span>`;
}

function allocationNotes(matches) {
  return Object.values(forecast.allocations).filter(a => matches(a) && a.scarce).map(a => {
    const reason = a.ahead ? a.ahead + ' have priority.' : 'Stock is shared by order size within each group.';
    return `<p class="allocation-note">${CARGOS[a.cargo].name} · ${short[a.from]} allocated <b>${a.share} of ${a.order} ${unitShort(a.cargo)}</b> to ${short[a.to]}. ${reason}</p>`;
  }).join('');
}

function infrastructureStatus(id) {
  const status = forecast.infrastructure[id];
  if (!status) return '';
  const { missed, grace, recovery, effect, cause, change, extra, snowbound } = status;
  if (!missed && !recovery && !snowbound) return '';
  const progress = missed ? `${missed} day${missed === 1 ? '' : 's'} short · ${grace}-day limit`
    : recovery ? `Recovery · ${recovery} day${recovery === 1 ? '' : 's'} left` : 'Snow clearing';
  const detail = [cause, recovery && effect, change, snowbound && 'Road closed for snow clearing', extra].filter(Boolean).join('. ');
  return `<span class="infrastructure-status"><strong>${short[id]} · ${progress}</strong><span>${detail}</span></span>`;
}

function routeConditions(lane, run) {
  const w = weatherOf(forecast, lane.from), day = forecast.day, unit = lane.cargo === 'beams' ? 'beams' : 'pallets';
  const notices = networkNotices(state).filter(n => n.start <= day && n.end >= day);
  const items = [], pills = [];
  const add = (glyph, name, effect, kind = 'warn') => items.push(`<li class="${kind}">${icon(glyph)}<b>${name}</b><span>${effect}</span></li>`);
  // Closures, rain and heat show as pills that explain themselves when tapped.
  if (run.blocked === 'closed') {
    const notice = notices.find(n => DISRUPTIONS[n.kind].lane === lane.id);
    pills.push(condPill('CLOSED', forecast.closedRoads[lane.id] || (notice ? `${DISRUPTIONS[notice.kind].name}: closed through day ${notice.end}.`
      : lane.cargo === 'beams' ? 'Bridge weight limit: no beam runs tomorrow.' : 'Road closed tomorrow.')));
  }
  if (regionOf(lane.from).conditions?.[w]) pills.push(condPill(w.replaceAll('-', ' ').toUpperCase(), CONDITIONS[w].detail));
  if (w === 'rain' && CARGOS[lane.cargo].stocked) pills.push(condPill('RAIN', 'Heavy rain: trucks carry 2 fewer pallets per run (−2 plt/truck).'));
  const ice = iceSpaces('standard', lane, w);
  // A long run's ice is marked by the LONG pill beside the distance instead.
  if (ice && !iceSpaces('standard', lane, 'clear'))
    pills.push(condPill('HEAT', `Heatwave: standard and flatbed trucks carrying food reserve ${ice} spaces for ice (−${ice} plt/truck).`));
  if (state.loadingDock && isDepot(lane.from) && CARGOS[lane.cargo].stocked)
    add('warehouse', 'Loading dock', `+${LOADING_DOCK_PALLETS} plt/truck`, 'good');
  if (w === 'fuel-spike') add('fuel', 'Fuel spike', '+35% fuel');
  const crew = notices.find(n => {
    const d = DISRUPTIONS[n.kind];
    return d.limit && (d.depot ?? DEPOT_IDS[0]) === lane.from;
  });
  if (crew) add('boxes', 'Loading crew short', `${short[lane.from]} loads ${depotLoadingLimit(forecast, lane.from)} plt/day in all`);
  if (w === 'heatwave' && lane.from === 'cedar') add('thermometer', 'Heatwave', 'Cedar Farms −8 plt/day');
  if (w === 'port-backlog' && lane.from === 'bayport') add('anchor', 'Port backlog', 'Bayport −8 plt/day');
  const rival = forecast.rival?.routes.find(r => r.lane === lane.id);
  if (rival?.booked) add('truck', 'Tideway', `carries ${rival.booked} of ${short[lane.to]}’s ${cargoName[lane.cargo].toLowerCase()}/day`, 'rival');
  for (const n of notices) {
    const d = DISRUPTIONS[n.kind];
    if (d.supplier === lane.from && d.loss) add('circle-alert', d.name, `−${d.loss} ${unitShort(lane.cargo)}/day through day ${n.end}`);
  }
  return { items, pills };
}
// A dark pill naming a condition; tapping it opens a note anchored beneath. The figure in
// brackets never splits from its unit when the note wraps.
function condPill(word, note) {
  const text = note.replace(/ \(/g, '\u00a0(').replace(/ (plt|bm)\//g, '\u00a0$1/');
  return `<button type="button" class="long-pill cond-pill stock-peek" data-note="${escapeText(text)}" aria-label="${escapeText(note)}">${word}</button>`;
}
const pillRow = pills => pills.length ? `<div class="cond-pills">${pills.join('')}</div>` : '';
// Supplier towns: the heat at Cedar and any crew shortage, strike or stoppage running tomorrow.
function townPills(id) {
  const day = forecast.day, pills = [];
  const w = weatherOf(forecast, id);
  if (regionOf(id).conditions?.[w]) pills.push(condPill(w.replaceAll('-', ' ').toUpperCase(), CONDITIONS[w].detail));
  if (id === 'cedar' && forecast.weather === 'heatwave')
    pills.push(condPill('HEAT', 'Heatwave: Cedar packs 8 fewer food pallets (−8 plt/day), and food spoils faster in storage.'));
  for (const n of networkNotices(state).filter(n => n.start <= day && n.end >= day)) {
    const d = DISRUPTIONS[n.kind];
    if (d.region && (d.supplier === id || d.closedDepot === id || d.depot === id ||
        d.closes?.some(key => laneById(key).from === id)))
      pills.push(condPill('NOTICE', d.detail + ' Through day ' + n.end + '.'));
    if (d.supplier !== id || !d.loss) continue;
    if (n.kind === 'harvest') pills.push(condPill('CREW SHORTAGE', `Harvest crew shortage: Cedar packs ${d.loss} fewer food pallets a day (−${d.loss} plt/day) through day ${n.end}.`));
    else if (n.kind === 'port') pills.push(condPill('STRIKE', `Dock strike: Bayport receives ${d.loss} fewer materials pallets a day (−${d.loss} plt/day) through day ${n.end}.`));
    else if (n.kind.startsWith('strike-')) pills.push(condPill('LABOR STOPPAGE', `Labor stoppage: ${names[id]} loses up to ${d.loss} pallets a day (−${d.loss} plt/day) through day ${n.end}. ${names[d.relief]} offers ${d.loss} extra materials pallets for pickup.`));
  }
  return pills;
}
// What the route earns tomorrow, worked out: revenue from the forecast load, the fuel to
// carry it, and what is left. Supply legs into the Crossroads depot are paid nothing
// themselves; their freight earns when it goes on to a market.
function laneEarnings(lane) {
  const run = forecast.lanes[lane.id];
  const unit = unitShort(lane.cargo);
  const weather = weatherOf(forecast, lane.from);
  const rate = FUEL_RATE * (weather === 'fuel-spike' ? FUEL_SPIKE : CONDITIONS[weather].fuel ?? 1);
  const trucks = run.trucks.filter(t => t.loaded && !t.backhauling).length;
  const fuelWork = trucks ? `${trucks} ${trucks === 1 ? 'truck' : 'trucks'} × ${lane.km * 2} km round trip × $${rate.toFixed(2)}/km` :
    'No truck loads, so none drives';
  const depot = isDepot(lane.to);
  const premium = lane.cargo === 'beams' || depot ? 1 : regionOf(lane.to).tariff?.multiplier ?? (0.85 + state.nodes[lane.to].reputation / 400);
  const revenue = depot ? 0 : Math.round(run.quantity * CARGOS[lane.cargo].rate * premium);
  const payWork = depot ? 'Paid at the market, not the depot · earns when it goes on to a market' :
    regionOf(lane.to).tariff ? `${run.quantity} ${unit} × $${(CARGOS[lane.cargo].rate * premium).toFixed(2)} government rate` :
    premium === 1 ? `${run.quantity} ${unit} × $${CARGOS[lane.cargo].rate}` :
    `${run.quantity} ${unit} × $${(CARGOS[lane.cargo].rate * premium).toFixed(2)} · $${CARGOS[lane.cargo].rate} at ${short[lane.to]}’s confidence of ${state.nodes[lane.to].reputation}`;
  return { revenue, fuel: run.fuel, work: `<p><b>${cargoName[lane.cargo]}</b> · ${payWork} = ${money(revenue)}<br>${fuelWork} = ${money(run.fuel)}</p>` };
}
function routeMoney(lanes) {
  const results = lanes.map(laneEarnings);
  const revenue = results.reduce((n,r)=>n+r.revenue,0), fuel = results.reduce((n,r)=>n+r.fuel,0);
  return `<footer class="road-earnings">Day ${forecast.day} earnings · Rev ${money(revenue)} − Fuel ${money(fuel)} = <b class="${revenue<fuel?'negative':''}">${money(revenue-fuel)}</b>
    <details class="eq-work"><summary>Rate &amp; fuel breakdown</summary>${results.map(r=>r.work).join('')}</details></footer>`;
}

// Long roads: unrefrigerated trucks hauling food give up room to ice. Tapping the pill explains.
function longPill() {
  const n = iceSpaces('standard', { cargo: 'food', km: LONG_HAUL_KM }, 'clear');
  return `<button type="button" class="long-pill stock-peek" data-note="Standard and flatbed trucks carrying food reserve ${n} spaces for\u00a0ice (−${n}\u00a0plt/truck)." aria-label="Long run: standard and flatbed trucks carrying food reserve ${n} spaces for ice">LONG</button>`;
}
function roadForecast(lanes) {
  const gap = forecast.shortage.find(g=>gapKey(g)===alertKey);
  const cause = gap && shortageCause(state,forecast,gap);
  const affected = new Set(lanes.flatMap(l => [l.from, l.to]));
  const warnings = Object.keys(forecast.infrastructure).filter(id => {
    const rule = regionOf(id).dependencies[id];
    return affected.has(id) || affected.has(rule.producer) || lanes.some(l => rule.closes?.includes(l.id));
  }).map(infrastructureStatus).join('');
  const threat = currentThreat(state);
  const notice = threat && lanes.some(l => l.id === threat.lane || l.id === threat.road) ? threatNote(threat.node) : '';
  const allocation = allocationNotes(a => lanes.some(l => l.id === a.id));
  const conds = lanes.map(l=>routeConditions(l,forecast.lanes[l.id]));
  const notices = conds.map(c=>c.items), pills = conds.map(c=>c.pills);
  const shared = notices[0].filter(item=>notices.every(list=>list.includes(item)));
  const sharedPills = pills[0].filter(p=>pills.every(list=>list.includes(p)));
  const list = items => items.length ? '<ul class="route-conditions">'+items.join('')+'</ul>' : '';
  const boxes = lanes.map((l,i)=>{
    const chain = cause?.lane.id===l.id ? `<p class="alert-chain">${alertChain(gap,l)}</p>` : '';
    return routeLoadCargo(l,forecast,{
      focused: l.id===laneId, priority: state.priority===l.id,
      content: pillRow(pills[i].filter(p=>!sharedPills.includes(p)))+list(notices[i].filter(item=>!shared.includes(item)))+chain,
    }) + routeRoster(l);
  }).join('');
  return forecastBox(forecast.day,pillRow(sharedPills)+notice+warnings+allocation+list(shared)+boxes,'road-forecast');
}
// Debug mode: the red Debug button beside Board, shown in every copy of the game while it is in
// development. Set SHOW_DEBUG to false before release; ?debug still turns it on for one device.
const SHOW_DEBUG = true;
const debugMode = SHOW_DEBUG || (() => {
  const flag = new URLSearchParams(location.search).get('debug');
  try {
    if (flag === 'off') localStorage.removeItem('trucks-debug');
    else if (flag !== null) localStorage.setItem('trucks-debug', '1');
    return localStorage.getItem('trucks-debug') === '1';
  } catch { return flag !== null && flag !== 'off'; }
})();
// The regions this company has opened, left to right, and the one the atlas is showing.
let regionIndex = 0;
const openRegions = () => REGIONS.filter(r => r.nodes.some(n => state.nodes[n.id]));
function regionArrows(list, i) {
  if (list.length < 2) return '';
  const arrow = (dir, to, glyph) => to ? button('flip-region', `<svg aria-hidden="true" viewBox="0 0 12 20" width="12" height="20"><path d="${glyph}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`, String(i + dir),
    'region-arrow ' + (dir < 0 ? 'prev' : 'next'), `aria-label="Show ${to.name}"`) : '';
  return arrow(-1, list[i - 1], 'M9 2 L3 10 L9 18') + arrow(1, list[i + 1], 'M3 2 L9 10 L3 18');
}
function mapScreen() {
  const regions = openRegions();
  regionIndex = Math.min(regionIndex, regions.length - 1);
  const region = regions[regionIndex];
  const painting = region.atlas.imageFor?.(state) ?? region.atlas.image;
  const notices = networkNotices(state).length;
  const boardLabel = state.stopCard ? 'Clock stopped' : notices ? 'Board · '+notices : 'Board';
  return `<main class="map-page"><header class="atlas-title">
    <div class="atlas-pill"><small class="atlas-date" aria-label="Day ${forecast.day} forecast: ${CONDITIONS[weatherOf(forecast, region.nodes[0].id)].name}">Day ${forecast.day} · ${CONDITIONS[weatherOf(forecast, region.nodes[0].id)].name}</small><h1 class="sr-only">Freight atlas</h1></div>
    <div class="atlas-tools">${debugMode ? button('debug', 'Debug', '', 'frame-button debug-button') : ''}${button('board',boardLabel,'','frame-button'+(state.stopCard?' caution':'')+(notices?' has-notices':''),'aria-label="Dispatch board, '+(state.stopCard?'clock stopped: '+escapeText(state.stopCard)+', ':'')+notices+' road notices"')}
    </div></header>
    ${atlas(state,forecast,region,painting ? atlasArt[`../art/print/${painting}`] : null)}${regionArrows(regions, regionIndex)}</main>`;
}
function fleetScreen() {
  const idle = roster(state, 'idle').length;
  const trucks = [...state.fleet].sort((a, b) => wearKm(b) - wearKm(a) || a.id - b.id); // most worn first
  return `<main class="fleet-page"><header class="fleet-mast"><div class="paper-title"><h1>Fleet roster</h1></div><div class="fleet-totals">${state.trucks} units <i>/</i> ${idle} idle</div></header>
  <div class="tools">${shows(state, 'workshop') ? button('workshop', icon('wrench') + 'Workshop', '', 'control') : ''}${shows(state, 'buy') ? button('buy', icon('plus') + 'Purchases', '', 'control') : ''}${ctl('policy', 'Policy', 'route', '')}</div>
  <div class="roster"><div class="roster-labels" aria-hidden="true"><span>Truck</span><span>Odometer</span><span></span></div>${trucks.map(t=>row(t,state,'truck',forecast,null,t.id===fleetFocus?'focus-truck':'')).join('')}</div></main>`;
}
function ledger() {
  const report = state.report;
  const repairs = forecast ? Math.round(Object.values(forecast.breakdownRisks).reduce((n, risk) => n + risk * REPAIR_COST, 0)) : 0;
  const entries=[...state.history,...(state.awayEntry?[state.awayEntry]:[])].sort((a,b)=>b.day-a.day || Number(b===state.awayEntry)-Number(a===state.awayEntry)).slice(0,8);
  // The account as a ledger card: lines, a strong rule, operating profit with its trend, cash as the footer.
  const account = `<article class="account-card"><header><h2>Operating account</h2><b>Day ${state.day}</b></header>
    <dl>${line('Freight revenue', money(report.revenue - (report.retainer?.paid ?? 0)))}${report.retainer ? line('Front retainer · '+report.retainer.met+'/'+report.retainer.orders.length, money(report.retainer.paid)) : ''}${line('Fuel', money(-report.fuel))}${line('Depot & service', money(-report.service))}${line('Contract balance', money(report.contracts))}</dl>
    <div class="account-profit"><span>Operating profit</span>${sparkline((state.dispatchHistory??[]).map(d=>d.profit),'Daily profit')}<b class="${report.profit<0?'neg':''}">${money(report.profit)}</b></div>
    <div class="account-cash"><span>Cash on hand</span><b>${money(state.cash)}</b></div>
    ${forecast ? `<div class="account-next"><span>Day ${forecast.day} forecast${repairs ? `<small>Includes ${money(repairs)} expected breakdown repairs</small>` : ''}</span><b class="${forecast.profit<0?'neg':''}">${money(Math.round(forecast.profit))}</b></div>` : ''}</article>`;
  const tiles = [
    ['history', 'Dispatch history', 'ledger'],
    ['week', '7-day forecast', 'calendar'],
    ['market-history', 'Market service', 'northmarket'],
    ['region', 'Regional report', 'route'],
    ['lane-results','Lane results','route'],
  ].map(([k, n, i]) => button(k, mark(i) + '<span>' + n + '</span>', '', 'report-tile')).join('') +
    button('away', mark('ledger') + '<span>Away work</span><i class="switch' + (state.awayEnabled ? ' on' : '') + '">' + (state.awayEnabled ? 'On' : 'Off') + '</i>', '', 'report-tile away-tile', `aria-pressed="${state.awayEnabled}"`);
  // Each day ahead in a fixed three-line card: the day, pallets, one-word flags that never clip.
  const week = forecastWeek(state).map(d => {
    const flags = [d.disruptions.length ? 'Notice' : '', d.shop.length ? 'Shop' : '', d.deadlines.length ? 'Due' : ''].filter(Boolean);
    const title = [d.disruptions.length ? 'Road notice' : '', d.shop.length ? 'Workshop' : '', d.deadlines.length ? 'Deadline' : ''].filter(Boolean).join(' / ');
    return button('week', `<small>Day ${d.day}</small><b>${Math.round(d.delivered)} plt</b><span class="flags">${(flags.length ? flags : ['Clear']).map(f => `<i class="${f.toLowerCase()}">${f}</i>`).join('')}</span>`, d.day, 'week-card', title ? `title="${title}"` : '');
  }).join('');
  const log = entries.map(e => `<div class="log-row"><div><small>Day ${e.day}</small><i class="cat ${escapeText(e.type)}">${escapeText(e.type)}</i></div><p>${escapeText(displayNames(e.title))}</p></div>`).join('');
  return `<main class="ledger-page"><div class="paper-title"><h1>Day ledger</h1></div>
    <div class="ledger-content">${account}
    <div class="report-grid">${tiles}</div>
    <h3 class="section-head">Week ahead</h3><div class="week-strip">${week}</div>
    <h3 class="section-head">Recent entries</h3><div class="log-list">${log}</div>
    ${awayReport?.blocks ? `<p class="away-report">Away work · ${awayReport.blocks} ${awayReport.blocks === 1 ? 'batch' : 'batches'} · ${Object.values(awayReport.moved).reduce((a, b) => a + b, 0)} pallets consolidated${awayReport.capped ? ' · 8-hour limit' : ''}</p>` : ''}
    ${saveFailed ? '<p>Device storage unavailable · session only</p>' : ''}</div></main>`;
}
// Raw ids that reach the page in event text read as names: northmarket → Northmarket.
const PLACE = allNodes.map(n => n.id).join('|');
function displayNames(text) {
  return String(text).replace(new RegExp(`\\b(${PLACE})-(${PLACE})\\b`, 'g'), (_, a, b) => short[a] + ' → ' + short[b]).replace(new RegExp(`\\b(${PLACE})\\b`, 'g'), id => short[id] ?? id);
}
function samples() {
  const risk = { ...state.fleet[0], wear: 5500 },
    warn = { ...risk, wear: 4500 };
  return `<main class="standards paper">${title('Regional dispatch', 'Control sheet')}
   <section><h2>Atlas controls</h2><div class="sample-map">${shortageAlert(1, 'Chapelton')}${marker(DEPOT_IDS[0], names[DEPOT_IDS[0]], 48, 36)}</div></section>
   <section><h2>Dispatch actions</h2><div class="sample-line">${ctl('workshop', 'Workshop', 'wrench', '')}${button('none', 'Booked', '', 'control', 'disabled')}</div></section>
   <section><h2>Contract marks</h2><div class="sample-line">${stamp(false, state.day, Boolean(state.nodes.fairhaven))}${stamp(true, 30)}</div></section>
   <section><h2>Truck entry &amp; condition</h2>${row(state.fleet[0], state)}<div class="sample-line conditions">${wear(state.fleet[0])}${wear(warn)}${wear(risk)}${wear({ shopDays: 1 })}</div></section>
   <section><h2>Lane figures &amp; notices</h2><div class="sample-line">${button('short-note', '<small>Distance</small><b>113 km</b>', '', 'figure')}${button('alerts', icon('circle-alert') + ' 15 food short', '', 'control caution')}</div></section>
   <section><h2>Document entry</h2><dl class="terms">${line('Opening cost', money(FAIRHAVEN_COST))}${line('Nominated vehicle', button('donor', 'No. ' + no(donorId) + ' ' + icon('chevron-right'), '', 'entry-button'))}</dl></section></main>`;
}
let arrivals = [];
let stockChanges = [];

function stockSchedule(legs) {
  const changes = [];
  for (const { dataset: leg } of legs) {
    const time = Number(leg.arrival);
    const load = Number(leg.load);
    const cargo = CARGOS[leg.cargo];
    const pickup = root.querySelector(`.station[data-key="${leg.from}"] [data-stock="${cargo.madeFrom ?? leg.cargo}"]`);
    const drop = root.querySelector(`.station[data-key="${leg.to}"] [data-stock="${leg.cargo}"]`);
    if (pickup) changes.push({ row: pickup, time: (time - HAUL_MS + DAY_MS) % DAY_MS, delta: -load * (cargo.per ?? 1) });
    if (drop) changes.push({ row: drop, time, delta: load });
  }
  const totals = new Map();
  return changes.sort((a, b) => a.time - b.time).map(({ row, time, delta }) => {
    const total = (totals.get(row) ?? Number(row.dataset.opening)) + delta;
    totals.set(row, total);
    return { row, time, quantity: Math.max(0, total) };
  });
}

function updateStocks(from, to) {
  for (const { row, time, quantity } of stockChanges) {
    if (time >= from && time < to) row.firstElementChild.textContent = quantity;
  }
}
function updateOrder(row, remaining) {
  if (!row) return;
  if (remaining === 0) row.remove();
  else row.firstElementChild.textContent = remaining;
}
function showArrivals(from, to) {
  if (from === to) return;
  updateStocks(from, to);
  for (const { time, stack, message, row: orderRow, remaining } of arrivals) {
    if (time < from || time >= to || !stack) continue;
    updateOrder(orderRow, remaining);
    if (state.quietBoard) continue;
    const row = document.createElement('span');
    row.className = 'delivery-row';
    const label = document.createElement('span');
    label.textContent = message;
    row.style.setProperty('--rise', (stack.childElementCount + 1) * 20 + 'px');
    row.append(label);
    stack.append(row);
    setTimeout(() => row.remove(), 2600);
  }
}

function render() {
  const active = document.activeElement;
  const focus = root.contains(active) ? active.closest('[data-act]') : null;
  const scroller = root.querySelector('.fleet-page, .ledger-content, .letter-well');
  const scroll = scroller?.scrollTop ?? 0;
  const oldCash = root.querySelector('.cash b')?.textContent,
    oldDay = root.querySelector('.day b')?.textContent;
  reconcile(root, `<div class="machine ${state.quietBoard?'quiet-board':''}">${header(state, sound, forecast)}${{ map: mapScreen, contract: () => correspondence(state, currentFile(), donorId, firstDispatch), fleet: fleetScreen, ledger, controls: samples }[current]()}${nav(current, state, contracts(state), mail(state))}</div>`);
  for (const [sel, old] of [
    ['.cash b', oldCash],
    ['.day b', oldDay],
  ]) {
    const el = root.querySelector(sel);
    if (old && el.textContent !== old) el.classList.add('rolled');
  }
  const balances = new Map();
  const legs = Array.from(root.querySelectorAll('.lorries [data-arrival]'));
  stockChanges = stockSchedule(legs);
  updateStocks(0, state.elapsed);
  arrivals = legs
    .sort((a, b) => Number(a.dataset.arrival) - Number(b.dataset.arrival))
    .map(truck => {
      const station = root.querySelector(`.station[data-key="${truck.dataset.to}"]`);
      const row = station?.querySelector(`[data-order="${truck.dataset.cargo}"]`);
      const time = Number(truck.dataset.arrival);
      let remaining;
      if (row) {
        remaining = Math.max(0, (balances.get(row) ?? Number(row.dataset.quantity)) - Number(truck.dataset.load));
        balances.set(row, remaining);
        if (time < state.elapsed) updateOrder(row, remaining);
      }
      return { time, row, remaining, message: truck.dataset.delivery, stack: station?.querySelector('.delivery-stack') };
    });
  if (scroller) {
    const replacement = root.getElementsByClassName(scroller.className)[0];
    if (replacement) replacement.scrollTop = scroll;
  }
  if (focus)
    root
      .querySelector(
        `[data-act="${CSS.escape(focus.dataset.act)}"][data-key="${CSS.escape(focus.dataset.key ?? '')}"]`,
      )
      ?.focus({ preventScroll: true });
  applyMapView();
  root.querySelector('.day')?.style.setProperty('--progress', (100*state.elapsed/DAY_MS)+'%');
  for (const svg of root.querySelectorAll('.roads')) {
    svg.setCurrentTime(MAP_CLOCK_LEAD + state.elapsed / 1000);
    svg.pauseAnimations();
  }
  placeHint();
}
// The tip bubble (hints.js) sits beside the element it explains, or above the tabs.
let hintResume = 0;
function placeHint() {
  let bubble = document.querySelector('#hint');
  for (const el of root.querySelectorAll('.hint-target')) el.classList.remove('hint-target');
  const hint = state && !dialog.open && current !== 'controls' ? nextHint(state, forecast) : null;
  if (!hint) { bubble?.remove(); return; }
  if (!bubble) {
    bubble = Object.assign(document.createElement('aside'), { id: 'hint' });
    bubble.setAttribute('aria-live', 'polite');
    document.body.append(bubble);
  }
  if (bubble.dataset.id !== hint.id) {
    bubble.dataset.id = hint.id;
    bubble.innerHTML = '<small class="hint-kicker">Tip</small><h2>' + hint.title + '</h2><p>' + hint.text + '</p><div class="hint-actions">' +
      button('hint-off', 'Turn off tips', '', 'quiet') + button('hint-ok', 'Got it', hint.id, 'control solid') + '</div><i class="hint-arrow" aria-hidden="true"></i>';
  }
  const anchor = typeof hint.anchor === 'function' ? hint.anchor(state) : hint.anchor;
  const target = anchor && [...root.querySelectorAll(anchor)].find(el => el.getClientRects().length);
  const width = Math.min(340, innerWidth - 24);
  bubble.style.width = width + 'px';
  const height = bubble.offsetHeight;
  const tabs = root.querySelector('.tabs')?.getBoundingClientRect().top ?? innerHeight;
  let top, left, side = 'none', arrow = 0;
  if (target) {
    target.classList.add('hint-target');
    const r = target.getBoundingClientRect();
    left = Math.min(Math.max(12, r.left + r.width / 2 - width / 2), innerWidth - width - 12);
    arrow = Math.min(Math.max(18, r.left + r.width / 2 - left), width - 18);
    if (r.bottom + 14 + height <= tabs - 8) { top = r.bottom + 14; side = 'below'; }
    else if (r.top - 14 - height >= 8) { top = r.top - 14 - height; side = 'above'; }
  }
  if (top === undefined) { left = (innerWidth - width) / 2; top = Math.max(8, tabs - height - 12); side = 'none'; }
  Object.assign(bubble.style, { left: left + 'px', top: top + 'px' });
  bubble.dataset.side = side;
  bubble.style.setProperty('--arrow', arrow + 'px');
}
addEventListener('resize', () => placeHint());
function announce(message, frequency = 1400, volume = .08) {
  clearTimeout(receiptTimer);
  const notice = document.querySelector('#notice');
  notice.classList.remove('visible');
  notice.tabIndex = -1;
  const panelStatus = dialog.open && dialog.querySelector('.panel-status');
  const target = panelStatus || notice;
  target.textContent = message;
  if (!panelStatus) {
    notice.classList.add('visible');
    notice.tabIndex = 0;
  }
  noise(frequency, volume);
  receiptTimer = setTimeout(() => {
    if (panelStatus) panelStatus.textContent = '';
    else { notice.classList.remove('visible'); notice.tabIndex = -1; }
  }, 4200);

}
function update(next) {
  state = revealControls(next);
  save();
  forecast = forecastDay(state);
  render();
}
// The truck a route-sheet row sent the player to, marked on the fleet screen until they leave it.
let fleetFocus = null;
function showInFleet(id) {
  fleetFocus = Number(id);
  close();
  if (current === 'fleet') render(); else visit('fleet');
  requestAnimationFrame(() => root.querySelector('.roster-row.focus-truck')?.scrollIntoView({ block: 'center' }));
}
function visit(to) {
  if (to === current) return;
  if (to !== 'fleet') fleetFocus = null;
  current = to;
  if (to==='ledger' && state.awayUnread) {state={...state,awayUnread:false};save();}
  if (to==='contract') {
    const id=currentFile()?.id;
    if (id && !state.readLetters?.includes(id)) {state={...state,readLetters:[...(state.readLetters??[]),id]};save();}
  }
  location.hash = to;
  render();
}
function pick(action, key, label, value, disabled = false, cls = '') {
  return button(action, `<span>${label}</span><b>${value}</b>`, key, 'pick' + (cls ? ' ' + cls : ''), disabled ? 'disabled' : '');
}
const bodyTraits = {
  tanker: 'A dedicated tank body for heating fuel. Carries 22 pallets per trip in clear weather.',
  standard: 'The all-rounder. Loses space to ice on long or hot food runs.',
  refrigerated: 'Keeps its full food load on long and hot runs. Carries less of everything else.',
  flatbed: 'Open deck: best for materials and the only body that carries beams. Poor for fresh food.',
};
const loadUnit = (cargo, n) => CARGOS[cargo]?.unit ? unitWord(cargo, n) : 'plt';
// What a body carries of each cargo on a short run in clear weather.
function specSheet(type) {
  const cell = (cargo) => { const n = truckCapacity(type, cargo);
    return `<div class="spec${n ? '' : ' none'}">${icon(cargoIcon[cargo])}<b>${n ? n + ' ' + loadUnit(cargo, n) : '—'}</b><small>${cargoName[cargo]}</small></div>`; };
  return `<div class="spec-sheet">${cargosInPlay(state).map(cell).join('')}</div><p class="spec-trait">${bodyTraits[type]}</p>`;
}
const specLine = (type) => cargosInPlay(state)
  .filter((cargo) => truckCapacity(type, cargo))
  .map((cargo) => `${cargoName[cargo]} ${truckCapacity(type, cargo)}`).join(' · ');
function nearestRoad(hit, x, y) {
  const roads = document.elementsFromPoint(x,y).filter(el => el.matches('.road-hit'));
  if (roads.length < 2) return roads[0] ?? hit;
  let best,
    min = Infinity;
  for (const road of roads) {
    const length = road.getTotalLength(),
      matrix = road.getScreenCTM();
    for (let i = 0; i <= 60; i++) {
      const p = road.getPointAtLength((i * length) / 60).matrixTransform(matrix);
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < min) {
        best = road;
        min = d;
      }
    }
  }
  return best;
}
let receiptTimer;
const isRoadPanel = kind => ['route', 'assign'].includes(kind);
let routeView = false;
// Track the road an open panel shows. The map does not mark it, so nothing is redrawn.
function syncPanelRoad(kind, key) {
  routeView = isRoadPanel(kind);
  laneId = routeView ? key : null;
}
const delta = n => (n > 0 ? '+' : '') + number(n);
function lensRow(before, after) {
  return '<small>' + delta(after.pallets-before.pallets) + ' pallets · ' + money(after.profit-before.profit) + ' profit</small>';
}
// The depot's working parts in one list: who is in the shop, what the crew loads, then the
// away-work switch and the loading dock.
function depotOps(id) {
  const outbound=activeLanes(state).filter(l=>l.from===id);
  const loaded=outbound.reduce((v,l)=>v+forecast.lanes[l.id].quantity,0);
  const limit = depotLoadingLimit(forecast, id);
  const fact=(label,value)=>`<div class="pick fact"><span>${label}</span><b>${value}</b></div>`;
  return '<section class="depot-ops"><h3>Depot operations</h3>'+
    fact('Shop',forecast.shop.length?forecast.shop.map(t=>'No. '+t.id).join(', '):'None')+
    fact('Loading crew',loaded+(Number.isFinite(limit)?' of '+limit:'')+' plt'+(state.loadingDock?' · Dock +2':''))+
    pick('away','','Away work',state.awayEnabled?'On':'Off')+(shows(state,'buy')?pick('buy','','Loading dock',state.loadingDock?'Built':money(LOADING_DOCK_COST)):'')+'</section>';
}
// The truck screen names its road, the road's ends in brackets, and the cargo.
function truckRoute(lane) {
  if (!lane) return 'Reserve';
  const ends = short[lane.from] + ' → ' + short[lane.to], name = roadName(lane);
  return (name.includes('→') ? ends : name + ' (' + ends + ')') + ' · ' + cargoName[lane.cargo];
}
function routeName(id) {
  const lane = laneById(id);
  return lane ? short[lane.from] + ' → ' + short[lane.to] + ' · ' + lane.cargo : 'Reserve';
}
function panelContent(kind, key) {
  if (kind === 'spend') {
    return ['Confirm spending','<p>'+escapeText(key.label)+'</p><dl>'+line('Cost',money(key.cost))+
      line('Cash after purchase',money(state.cash-key.cost))+'</dl><div class="spend-actions">'+
      button('cancel-spend','Cancel','','control')+button('confirm-spend','Confirm · '+money(key.cost),'','control solid')+'</div>'];
  }
  if (kind === 'board') {
    const memo=state.hintsOff&&memos.find(([id,,,applies])=>!state.readMemos?.includes(id)&&applies(state,forecast));
    const stops = state.stopCard ? '<p>'+escapeText(state.stopCard)+'</p>'+button('clear-stop','Acknowledge','','control') : '';
    const note = memo ? '<details><summary>Office memo · '+memo[1]+'</summary><p>'+memo[2]+'</p>'+
      button('memo','File memo',memo[0],'quiet')+'</details>' : '';
    const section = (heading,content) => content ? '<section class="board-section"><h3>'+heading+'</h3>'+content+'</section>' : '';
    const notices = networkNotices(state).length;
    const warnings = Object.keys(forecast.infrastructure).map(id => {
      const status = infrastructureStatus(id);
      return status ? button('town', status, id, 'infrastructure-link') : '';
    }).join('');
    const threat = currentThreat(state);
    const retainer = forecast.retainer;
    const earnings = retainer ? '<dl>' + retainer.orders.map(o =>
      line(short[o.id] + ' · ' + cargoName[o.cargo], o.delivered + '/' + o.ordered + ' plt')
    ).join('') + line('Fully supplied · ' + retainer.met + '/' + retainer.orders.length,
      money(retainer.paid) + ' of ' + money(retainer.daily)) + '</dl>' : '';
    return ['Dispatch board',
      section('Front requisition', threat ? button('town', threatNote(threat.node), threat.node, 'infrastructure-link') : '')+
      section('Day ' + forecast.day + ' Front retainer', earnings)+
      section('Needs attention',stops+(notices?pick('incidents','','Road notices',notices):''))+
      section('Day '+forecast.day+' infrastructure',warnings)+
      section('Commitments & openings',commitments(state)||pick('goals','','Expansion goals','View'))+
      section('From the office',note)];

  }
  if (kind === 'goals') return ['Goals', goals(state)];
  if (kind === 'return') return ['Away dispatch', '<p>'+Math.floor((awayReport.duration??awayReport.blocks*300000)/60000)+' minutes away'+(awayReport.capped?' · eight-hour limit':'')+'</p>'+Object.entries(awayReport.moved).map(([c,q])=>line(c,q+' pallets to Crossroads')).join('')+'<p>'+Object.entries(awayReport.limits??{}).map(([l,v])=>l+' · '+v).join('<br>')+'</p><p>The operating day, accounts and deadlines held.</p>'+button('back-board','Back to the board','','control solid')];
  if (kind==='clock-settings') return ['Clock and board','<h3>Tips</h3>'+pick('hints','','Tips for new events',state.hintsOff?'Off':'On')+pick('hints-reset','','Show every tip again','Reset')+[1,4,10].map(rate=>'<h3>'+rate+'×</h3>'+['stop','notice','note'].map(level=>pick('clock-setting',rate+'/'+level,'Pause for '+level+' events',pausesFor(state,level,rate)?'On':'Off')).join('')).join('')+pick('quiet-board','','Quiet board',state.quietBoard?'On':'Off')];
  if (kind === 'tray')
    return [
      'Correspondence tray',
      mail(state)
        .map((f) => {
          const unread = !state.readLetters?.includes(f.id) && (f.order ? f.order.status === 'open' : f.note !== 'Filed agreement');
          return button('read', `<i class="unread-dot${unread ? ' on' : ''}"></i><span><b>${f.title}</b><small>${f.note}</small></span>`, f.id, 'pick tray-row', unread ? 'aria-label="Unread: ' + f.title + ', ' + f.note + '"' : '');
        })
        .join('') || '<p>No current offers.</p>',
    ];
  if (kind === 'incidents')
    return [
      'Road notices',
      networkNotices(state)
        .map((notice) => {
          const info = DISRUPTIONS[notice.kind];
          return `<article class="log-entry notice-entry"><header><h3>${info.name}</h3><span class="date-pill">Day ${notice.start}–${notice.end}</span></header><p>${info.detail}</p></article>`;
        })
        .join('') || '<p>No active road notices.</p>',
    ];
  if (kind === 'dispatch-order') return ['Dispatch priority', '<b>Next two days</b>'+lensRow(decisionLens(state),decisionLens(setPriority(state,key)))+priorityReport(state, laneById(key), forecast)];
  if (kind === 'lane-results') {
    const days = state.dispatchHistory ?? [];
    const headers = days.map(d => '<span>'+d.day+'</span>').join('');
    const rows = activeLanes(state).map(l => {
      const quantities = days.map(d => d.lanes[l.id]?.quantity);
      const maxQ = Math.max(0, ...quantities.filter(Number.isFinite));
      const cells = quantities.map((q,i) => {
        const cue = q === 0 ? 'zero' : q === maxQ ? 'peak' : '';
        return `<span class="${cue}" aria-label="Day ${days[i].day}: ${q ?? 'no record'}">${q ?? '—'}</span>`;
      });
      return `<div class="lr-row cargo-${l.cargo}"><div class="lr-name"><i class="dot"></i><b>${short[l.from]} → ${short[l.to]} · ${cargoName[l.cargo]}</b>${sparkline(quantities,'Daily loads')}</div><div class="lr-days">${cells.join('')}</div></div>`;
    });
    return ['Lane results', `<div class="lane-results" style="--days:${Math.max(1,days.length)}"><div class="lr-head" aria-hidden="true">${headers}</div>${rows.join('')}</div>`];
  }
  if (kind === 'history')
    return [
      'Dispatch history',
      [...state.history,...(state.awayEntry?[state.awayEntry]:[])].sort((a,b)=>b.day-a.day)
        .map(
          (e) =>
            `<article class="log-row history-row"><div><small>Day ${e.day}</small>${e.type ? `<i class="cat ${escapeText(e.type)}">${escapeText(e.type)}</i>` : ''}${state.lanes[e.laneId] ? button('route', 'Open route ›', e.laneId, 'row-link') : ''}</div><h3>${escapeText(displayNames(e.title))}</h3><p>${escapeText(displayNames(e.detail))}</p></article>`,
        )
        .join('') || '<p>No dispatches recorded.</p>',
    ];
  if(kind==='receipt')return ['Dispatch receipt','<p>'+escapeText(document.querySelector('#notice').textContent)+'</p>'+button('history','Dispatch history','','control')];
  if (kind === 'market-history')
    return ['Market service', marketHistory(state) || '<p>Service history begins after delivery.</p>'];
  if (kind === 'week')
    return [
      'Seven-day forecast',
      dailyForecast(forecastWeek(state).filter(d=>!key||d.day===Number(key)), 'Daily estimates').replace('<details', '<details open') +
        rivalDispatch(forecast.rival),
    ];
  if (kind === 'comparison') {
    const file = currentFile();
    const fair = file?.id === 'fairhaven';
    const proposal = fair
      ? signFairhaven(state, truckLane(state, donorId), donorId)
      : openSite(state, file?.id, donorId, firstDispatch);
    if (proposal === state)
      return ['Agreement outlook', '<p>The agreement cannot be opened at the current balance.</p>'];
    const plan = { ...proposal, ...letterPolicy };
    const currentWeek = forecastWeek(state),
      proposedWeek = forecastWeek(plan);
    const policy = fair ? pick('policy', 'letter', 'Dispatch policy if signed', 'Edit') : '';
    return [
      'Agreement outlook',
      policy +
        weekSummary(currentWeek, proposedWeek, true) +
        dailyForecast(proposedWeek, 'Daily estimates if signed'),
    ];
  }
  if (kind === 'policy') {
    let base = state;
    if (key === 'letter') base = signFairhaven(state, truckLane(state, donorId), donorId);
    const plan = { ...base, ...(key === 'letter' ? letterPolicy : policyDraft) };
    const policy = plan.serviceLane ?? DEFAULT_SERVICE_LANE;
    const list = activeLanes(plan)
      .map((l) =>
        pick(
          'service-lane',
          l.id,
          short[l.from] + ' → ' + short[l.to],
          policy === l.id ? '<i class="sel-pill">Selected</i>' : cargoName[l.cargo],
          policy === l.id,
          'policy-row',
        ),
      )
      .join('');
    const cedar = plan.nodes.fairhaven
      ? '<h3 class="kicker">First pickup at Cedar</h3>' +
        CEDAR_ORDER.map((id) =>
          pick(
            'cedar-first',
            id,
            short[laneById(id).to],
            firstCedarPickup(plan) === id ? '<i class="sel-pill">Selected</i>' : 'Set first ›',
            firstCedarPickup(plan) === id,
            'policy-row',
          ),
        ).join('')
      : '';
    const changed = base.serviceLane !== plan.serviceLane || base.cedarFirst !== plan.cedarFirst;
    const preview = changed ? weekSummary(forecastWeek(base), forecastWeek(plan), false) : '';
    const apply =
      key === 'letter'
        ? pick('comparison', '', 'Return to outlook', 'Review')
        : button('apply-policy', 'Apply policy', '', 'control solid apply-wide', changed ? '' : 'disabled');
    return [
      'Dispatch policy',
      '<h3 class="kicker">First lane to release a truck for service</h3>' + list + cedar + preview + apply,
    ];
  }
  if (kind === 'region')
    return [
      'Regional report',
      '<section class="report-sec"><h3 class="kicker">Season</h3><p>'+seasonDial(state.day)+'</p></section>'+
        '<section class="report-sec"><h3 class="kicker">Incidents</h3>'+(networkNotices(state)
        .map(
          (n) =>
            `<article class="log-entry notice-entry"><header><h3>${DISRUPTIONS[n.kind].name}</h3><span class="date-pill">Day ${n.start}–${n.end}</span></header><p>${DISRUPTIONS[n.kind].detail}</p></article>`,
        )
        .join('') || '<p class="empty">No active road notices.</p>') + '</section>' +
        '<section class="report-sec"><h3 class="kicker">Expansions</h3>' + Object.entries(SITES).filter(([, site]) => openRegions().some(r => r.id === site.region))
          .map(
            ([id, site]) =>
              `<div class="site-row"><b>${site.node?.name ?? site.name}</b><p>${siteOpen(state, id) ? '<i class="status-pill">Open for dispatch</i>' : growthProgress(state, id)}</p></div>${state.growth?.offers[id] && !siteOpen(state, id) ? pick('read', id, 'Review invitation', money(site.cost)) : ''}`,
          )
          .join('') + '</section>' +
        '<section class="report-sec"><h3 class="kicker">Construction orders</h3>' +
        Object.entries(forecast.beams)
          .map(([id, b]) =>
            pick('route', 'steelworks-' + id, names[id], b.delivered + ' / ' + b.ordered + ' beams'),
          )
          .join('') + '</section>' +
        rivalDispatch(forecast.rival),
    ];
  if (kind === 'assign') {
    const lane = laneById(key);
    if (!lane || !state.lanes[lane.id]) return null;
    return [roadName(lane) + ' · ' + cargoName[lane.cargo], truckChips(lane)];
  }
  if (kind === 'route') {
    const lane = laneById(key);
    const directions = activeLanes(state).filter(l => l.from === lane.from && l.to === lane.to || l.from === lane.to && l.to === lane.from);
    const sections = [...new Set(directions.map(l => l.from))].map(origin => {
      const first = directions.find(l => l.from === origin);
      const lanes = roadLanes(first);
      const from = first.from === 'cedar' ? 'Cedar Farms' : short[first.from];
      return `<div class="route-kicker"><span class="route-endpoints">${button('town',from,first.from,'town-link')} <i aria-hidden="true">→</i> ${button('town',short[first.to],first.to,'town-link')}</span><span class="route-length">${first.km>=LONG_HAUL_KM?longPill():''}<small>${first.km} km</small></span></div>
        ${roadForecast(lanes)}${routeMoney(lanes)}`;
    }).join('');
    const url = routeBanners[`../art/banners/routes/${lane.from}-${lane.to}.webp`];
    const banner = sheetBanner(url ? bannerImage(url, roadName(lane)) : routeBanner(lane, roadName(lane)));
    return [roadName(lane),`<div class="route-sheet">${banner}${sections}</div>`];
  }
  if (kind === 'town') {
    const rep = state.nodes[key].reputation;
    // Each confidence threshold is a button; tapping it opens an anchored note on what it does.
    const milestone = (level,name,at,note) => `<button type="button" class="stock-peek ${rep>=at?'cleared':''}" data-note="${escapeText(note)}" aria-label="${escapeText(name+' at '+level+' confidence. '+note)}"><b>${rep>=at?'✓ ':''}${level}</b><small>${name}</small></button>`;
    const risk = (level,name,active,note) => `<button type="button" class="stock-peek${active?' active':''}" data-note="${escapeText(note)}" aria-label="${escapeText(name+', '+level+' confidence. '+note)}"><b>${active?'⚠ ':''}${level}</b><small>${name}</small></button>`;
    const pay = r => (0.85 + r / 400).toFixed(2);
    const fewer = r => -Math.floor((r - 60) / 16);
    const tideway = MAP.story ? ' Once Tideway is bidding, it takes this freight after 3 short days instead of 5.' : '';
    const risks = `<div class="thresholds risks" aria-label="Confidence risks">${
      risk('Below 60','Wary',rep<60,`Below 60 confidence this customer orders 1 pallet less of each cargo for every 16 points down, and pays less per pallet: ×1.00 at 60, ×${pay(40)} at 40${rep<60?`, ×${pay(rep)} now (${fewer(rep)} fewer pallets)`:''}.${tideway}`)}${
      risk('25','At risk',rep<=25,`At 25 or below the customer is at risk: it orders ${fewer(25)} fewer pallets of each cargo and pays ×${pay(25)} per pallet. A full day of deliveries earns back 3 confidence.`)}</div>`;
    const art = bannerImage(locationBanners[`../art/banners/locations/${key}.webp`], names[key]);
    const banner = sheetBanner(art, stationNow(state,forecast,key));
    const regionalConfidence = forecast.demand[key] && !regionOf(key).story;
    const confidence = regionalConfidence
      ? '<section class="conf-card"><div class="conf-head"><span class="kicker">Confidence</span><b>' + rep + ' / 100</b></div>' +
        (key === 'field-hospital' ? '<p>Missing the medical order costs three additional confidence points.</p>' : '') + '</section>'
      : forecast.demand[key]
      ? `<section class="conf-card" aria-label="Customer confidence and unlocks"><div class="conf-head"><span class="kicker">Confidence</span><span class="conf-score"><b>${rep}</b> / 100</span></div><div class="conf-bar" aria-hidden="true"><i style="width:${rep}%"></i></div><div class="thresholds" aria-label="Confidence unlocks">${
      milestone('40/70','Beams',70,'From day 15, at 40 confidence this market orders a steel beam after receiving 18 materials over three days. At 70 it orders two after 33 (27 in a strong materials season).')}${
      milestone(65,'Westbank',65,'Westbank’s route invitation needs Chapelton at 65 confidence and 620 materials delivered to Northmarket and Chapelton.')}${
      milestone(80,'Site orders',80,'At 80 confidence, with two or three optional sites open, this market adds 3 or 6 daily pallets of each cargo it orders, and new special bookings grow.')}${
      milestone(82,'Expansion',82,'At 82 confidence this market adds 4 daily food pallets (materials at Westbank) until its confidence falls below 70.')}</div>${risks}</section>`
      : '';
    const notice=forecast.disruptions.map(d=>DISRUPTIONS[d.kind]).find(d=>d.supplier===key);
    const noticeFoot=notice?'<p class="alert-foot notice"><span>'+icon('circle-alert')+notice.name+'</span></p>':'';
    const depot = isDepot(key);
    const pills = townPills(key);
    const warnings = Object.keys(forecast.infrastructure)
      .filter(id => id === key || regionOf(id).dependencies[id].producer === key)
      .map(infrastructureStatus).join('');
    const allocation = allocationNotes(a => a.from === key || a.to === key);
    const projection = pillRow(pills)+threatNote(key)+warnings+allocation+stationDetails(state,forecast,key)+(pills.length?'':noticeFoot);
    const direction = depot ? '' : forecast.demand[key] ? 'receiving' : 'dispatch';
    return [names[key],banner+confidence+forecastBox(forecast.day,projection,'',direction)+(depot?depotNextDay(state,forecast,key)+depotOps(key):'')];
  }
  if (kind === 'truck') {
    const truck = truckById(key),
      at = truckLane(state, truck.id);
    const km = wearKm(truck), risk = km >= 7000 ? 'wear-high' : km >= 5400 ? 'wear-risk' : 'wear-ok';
    return ['Dispatch No. '+no(truck.id),
      '<div class="truck-profile">'+truckArt(truck.type)+'<div><strong>'+TRUCK_TYPES[truck.type].label+'</strong><small>'+truckRoute(laneById(at))+'</small>'+
      '<small class="lifetime">'+number(truck.odometer ?? wearKm(truck))+' km lifetime</small></div></div>'+
      '<section class="body-spec"><h3>Body specifications</h3>'+specSheet(truck.type)+'</section>'+
      (state.nodes.summit ? pick('chains',truck.id,'Snow chains · restore 3 pallets in snow',truck.chains?'Fitted':money(CHAIN_COST),Boolean(truck.chains)||state.cash<CHAIN_COST) : '')+
      pick('repair',truck.id,'Overhaul · '+number(km)+' km wear',truck.shopDays?'<span class="status-pill">Booked</span>':money(OVERHAUL_COST),overhaulTruck(state,truck.id)===state).replace('class="pick"','class="pick overhaul '+risk+'"')+
      ''];
  }
  if (kind === 'donor')
    return [
      'Nominate vehicle',
      state.fleet
        .map((t) => {
          const at = laneById(truckLane(state, t.id));
          return pick('nominate', t.id, `No. ${no(t.id)} · ${TRUCK_TYPES[t.type].label}<small>${at ? short[at.from] + ' → ' + short[at.to] : 'Idle reserve'}</small>`, 'Select');
        })
        .join(''),
    ];
  if (kind === 'workshop') {
    const busy = inShop(state);
    const box = t => {
      const total = shopTotal(t);
      const job = t.shopJob === 'overhaul' ? 'Overhaul' : 'Repair';
      return `<div class="bay"><span class="bay-unit">${truckArt(t.type)}<b>${no(t.id)}</b></span><span class="bay-job"><strong>${job}</strong>` +
        `<small>${t.shopDays} ${t.shopDays === 1 ? 'day' : 'days'} left</small>` +
        `<span class="bay-bar"><i class="bay-fill" data-total="${total}" data-left="${t.shopDays}" style="width:${100 * shopProgress(total, t.shopDays)}%"></i></span></span></div>`;
    };
    const boxes = busy.length ? busy.map(box) : ['<div class="bay empty">No trucks in the shop</div>'];
    return ['Workshop',
      pick('auto-overhaul','','Standing order · overhaul the most worn truck past '+number(WEAR_WARNING)+' km, one a day',state.autoOverhaul?'On':'Off')+
      `<div class="bays">${boxes.join('')}</div>` +
      `<p class="shop-note">Overhaul ${money(OVERHAUL_COST)}, one operating day. Book trucks from the Fleet list.</p>`];
  }
  if (kind === 'buy') {
    const dock = buyLoadingDock(state);
    const baseline=decisionLens(state);
    const currentWeek=forecastWeek(state);
    const investment=(proposed)=>{
      const week=forecastWeek(proposed);
      return '<small>Seven days · '+delta(Math.round(week.reduce((n,d,i)=>n+d.delivered-currentWeek[i].delivered,0)))+' pallets · '+money(Math.round(week.reduce((n,d,i)=>n+d.operatingProfit-currentWeek[i].operatingProfit,0)))+' profit</small>';
    };
    const catalogue=Object.entries(TRUCK_TYPES).filter(([type]) => type !== 'tanker' || state.nodes.oilworks).map(([type,body])=>{
      const bought=buyTruck(state,type);
      let outlook='';
      if(bought!==state){
        const id=bought.fleet.at(-1).id;
        const options=activeLanes(bought).filter(l=>truckPayload(type,l,weatherOf(forecast, l.from),bought.loadingDock)).map(l=>{
          const proposed=moveTruck(bought,id,l.id);
          return {l,proposed,lens:decisionLens(proposed)};
        }).sort((a,b)=>b.lens.pallets-a.lens.pallets||b.lens.profit-a.lens.profit);
        const best=options[0];
        outlook='<small>Best lane · '+short[best.l.from]+' → '+short[best.l.to]+' · '+best.l.cargo+'</small>'+lensRow(baseline,best.lens)+investment(best.proposed);
      }
      return `<article class="buy-card"><header>${mark(type)}<h3>${body.label}</h3>${button('order', money(truckPrice(state,type)) + ' ›', type, 'price-pill', bought===state ? 'disabled' : '')}</header>${specSheet(type)}${outlook ? '<footer>' + outlook + '</footer>' : ''}</article>`;
    });
    const dockCard = `<article class="buy-card dock-card"><header>${icon('warehouse')}<h3>Loading dock</h3>${button('dock', state.loadingDock ? 'Built' : money(LOADING_DOCK_COST) + ' ›', '', 'price-pill', dock===state ? 'disabled' : '')}</header>${dock===state ? '' : '<footer>' + lensRow(baseline,decisionLens(dock)) + investment(dock) + '</footer>'}</article>`;
    return ['Purchases',catalogue.join('')+dockCard];
  }
  if (kind === 'debug')
    return ['Debug', `<section class="depot-ops debug-panel"><p class="debug-note">Playtest shortcuts. Jumping runs every day in between with the fleet as it stands.</p>
      <label class="pick fact debug-day"><span>Jump to day</span><input id="debug-day" type="number" min="${state.day + 1}" value="${Math.max(112, state.day + 1)}" inputmode="numeric"></label>`+
      pick('debug-jump','','Unlock everything and jump','Go')+
      pick('debug-week','','Jump ahead 7 days','Go')+
      pick('debug-unlock','','Unlock every region and site','Go')+
      pick('debug-cash','','Add $10,000',money(state.cash))+'</section>'];
  if (kind === 'rules')
    return [
      'Dispatch rules',
      (session.restore ? ctl('backup', 'Back up or restore', 'download', '') : '') + (session.restart ? ctl('new-game', 'Start a new game', 'plus', '', 'danger-outline') : '') + Object.entries(rules)
        .map(
          ([id,rule]) =>
            `<details class="rule-chapter"><summary>${rule.title}</summary>${rule.paragraphs.map((p) => '<p>' + p + '</p>').join('')}${id==='sites'?pick('goals','','Expansion goals','Open ›',false,'jump'):id==='workshop'?pick('workshop','','Workshop','Open ›',false,'jump'):pick('town',id==='confidence'||id==='tideway'?'northmarket':DEPOT_IDS[0],'View on board','Open ›',false,'jump')}</details>`,
        )
        .join(''),
    ];
  if (kind === 'backup')
    return ['Back up or restore',
      '<p>Save this game to a file to keep it safe or move it to another device. Restoring a file replaces the game on this device.</p>' +
      (backupNote ? `<p class="backup-note" role="status">${escapeText(backupNote)}</p>` : '') +
      '<div class="backup-actions">' + ctl('backup-save', 'Save backup file', 'download', '', 'solid') + ctl('backup-pick', 'Restore from file', 'upload', '') + '</div>' +
      '<input type="file" id="backup-file" accept=".json,application/json" hidden>'];
  if (kind === 'restore')
    return ['Restore this backup?',
      `<dl>${line('Backup', backupSummary(pendingBackup.save))}${line('Current game', backupSummary(state))}</dl>` +
      '<p>Restoring replaces the current game on this device. Save a backup of it first if you want to keep it.</p>' +
      button('backup', 'Cancel', '', 'control') + button('backup-restore', 'Replace and restore', '', 'control solid')];
  if (kind === 'new-game')
    return [
      'Start a new game?',
      '<p>This replaces your saved trucking company on this device, including its fleet, contracts and ledger. This cannot be undone.</p>' +
        button('rules', 'Cancel', '', 'control') + button('replace-game', 'Replace save and start', '', 'control solid'),
    ];
  if (kind === 'short-note') return ['Route distance', '<p>Cedar Farms to Chapelton is 113 km each way.</p>'];
  return ['', ''];
}
// The route screen, over the atlas with its road picked out. A shortage key, when given,
// writes the shortage's cause at the top.
function showRoute(id, shortage = null) {
  if (!state.lanes[id]) { announce('This route is no longer active.'); return; }
  alertKey = shortage;
  openPanel('route', id);
}
// A shortage opens on the route that causes it.
function openShortage(key) {
  const gap = forecast.shortage.find(g => gapKey(g) === key);
  const cause = gap && shortageCause(state, forecast, gap);
  if (!cause) { announce('This shortage has cleared.'); return; }
  showRoute(cause.lane.id, key);
}
function syncDialogBounds() {
  const stage = (root.querySelector('.survey') ?? root.querySelector('main'))?.getBoundingClientRect();
  if (!stage) return;
  dialog.style.setProperty('--map-top', stage.top + 'px');
  dialog.style.setProperty('--map-bottom', (innerHeight - stage.bottom) + 'px');
  dialog.style.setProperty('--map-left', stage.left + 'px');
  dialog.style.setProperty('--map-right', (innerWidth - stage.right) + 'px');
  // On the atlas, popups start just below the floating forecast bar; elsewhere at the top of the page.
  const bar = root.querySelector('.map-page .atlas-title')?.getBoundingClientRect();
  dialog.style.setProperty('--sheet-top', (bar ? bar.bottom : stage.top) + 'px');
}
window.addEventListener('resize', syncDialogBounds);
function openPanel(kind, key) {
  syncDialogBounds();
  if (dialog.open && details && (details.kind !== kind || details.key !== key))
    panelHistory.push(details);
  details = { kind, key, day:state.day };
  refreshPanel(true);
  if (details && !dialog.open) dialog.showModal();
}
function refreshPanel(reset = false) {
  const { kind, key } = details;
  const scroll = reset ? 0 : (dialog.querySelector('.panel-body')?.scrollTop ?? 0);
  const opened = reset ? [] : [...dialog.querySelectorAll('details[open] summary')].map((el) => el.textContent);
  const focused = document.activeElement?.closest('[data-act]');
  const chip = !reset && document.activeElement?.dataset.truck;
  syncPanelRoad(kind, key);
  const content = panelContent(kind, key);
  if (!content) return close();
  let [heading, body] = content;
  const pinned = kind === 'assign'
    ? `<div class="assign-pinned"><div class="station-detail">${routeLoadCargo(laneById(key), forecast, { focused: true, sheet: false, removable: new Set(state.fleet.filter(t => truckLane(state, t.id) === key).map(t => t.id)) })}</div></div>`
    : '';
  if(kind==='rules') body=pick('clock-settings','','Clock and board','Settings')+'<details><summary>Tips</summary>'+memos.filter(([id])=>state.readMemos?.includes(id)).map(([,name,copy])=>'<h3>'+name+'</h3><p>'+copy+'</p>').join('')+'</details>'+body;
  const back = panelHistory.length
    ? button('panel-back', icon('arrow-left'), '', 'square panel-back', 'aria-label="Back"')
    : '';
  dialog.innerHTML = `<div class="modal-head"><h2 id="panel-title">${heading}</h2>${back}${closeButton()}</div><div class="panel-status" role="status" aria-live="polite"></div>${pinned}<div class="panel-body">${body}</div>`;
  for (const el of dialog.querySelectorAll('details'))
    if (opened.includes(el.querySelector('summary').textContent)) el.open = true;
  if (focused)
    [...dialog.querySelectorAll('button')]
      .find((el) => el.dataset.act === focused.dataset.act && el.dataset.key === focused.dataset.key)
      ?.focus({ preventScroll: true });
  if (chip) dialog.querySelector(`[data-truck="${chip}"]`)?.focus({ preventScroll: true });
  dialog.querySelector('.panel-body').scrollTop = scroll;
}
function close() {
  if (dialog.open) dialog.close();
  details = null;
  panelHistory = [];
  syncPanelRoad(null);
  placeHint();
}
function noise(frequency = 1100, volume = 0.55) {
  if (!sound) return;
  try {
    context ??= new AudioContext();
    const buffer = context.createBuffer(1, Math.round(context.sampleRate * 0.11), context.sampleRate),
      data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-7 * i) / data.length);
    const src = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      gain = context.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    gain.gain.value = volume;
    src.buffer = buffer;
    src.connect(filter).connect(gain).connect(context.destination);
    context.resume();
    src.start();
  } catch {
    /* Filing is independent of audio output. */
  }
}
function restoreSpendingOrigin(quote) {
  if (!quote.origin) { close(); return; }
  // Returning from a quote must not put the dismissed confirmation in history.
  details = panelHistory.pop();
  openPanel(quote.origin.kind,quote.origin.key);
  dialog.querySelector('.panel-body').scrollTop = quote.scroll;
  dialog.querySelector(`[data-act="${quote.action}"][data-key="${CSS.escape(String(quote.actionKey))}"]`)?.focus({preventScroll:true});
}
function directFeedback(action,label,cost) {
  const message = 'Filed · '+label+(cost?' · '+money(cost):'');
  if (action==='sign') {
    root.querySelector('.impression')?.classList.add('struck');
    announce(message,750,.3);
  } else if (action === 'move') {
    announce(message,2400,.16);
  } else if (cost) announce(message,750,.25);
  else announce(message);
}
function take(a, k) {
  if (a === 'panel-back') {
    const prev = panelHistory.pop();
    if (!prev) return;
    details = prev;
    refreshPanel(true);
    return;
  }
  if (a === 'make-main-route' && details?.kind === 'route') {
    const [id, target] = k.split('/');
    const next = makeMainRoute(state, Number(id), target);
    if (next !== state) {
      update(next);
      refreshPanel();
      announce('No. ' + no(Number(id)) + ' · Main and return routes swapped');
    }
    return;
  }
  if (a === 'remove-return') {
    const [id, target] = k.split('/');
    if (state.lanes[truckLane(state, Number(id))]?.returns?.[id] === target) {
      update(assignRoadTruck(state, Number(id), target));
      refreshPanel();
    }
    return;
  }
  if (['focus-cargo','dispatch-order'].includes(a) && details?.kind==='route') {
    details.key = k;
    if (a==='focus-cargo') { refreshPanel(); return; }
  }
  if (a === 'assign' || a === 'assign-lane') { openPanel('assign', k); return; }
  if (a === 'fleet-truck') { showInFleet(k); return; }
  const pending = details;
  if (a === 'unassign-truck' && isRoadPanel(pending?.kind)) {
    const id = Number(k);
    const lane = laneById(truckLane(state, id));
    const open = laneById(pending.key);
    if (!lane || !(lane.from === open.from && lane.to === open.to || lane.from === open.to && lane.to === open.from)) return;
    update(moveTruck(state, id, 'idle'));
    refreshPanel();
    dialog.querySelector(`[data-act="focus-cargo"][data-key="${lane.id}"]`)?.focus({ preventScroll: true });
    announce('No. ' + no(id) + ' → Reserve', 2400, .16);
    return;
  }
  if (pending?.kind==='spend' && ['confirm-spend','cancel-spend','close'].includes(a)) {
    const quote=pending.key;
    if (a!=='confirm-spend') { restoreSpendingOrigin(quote); return; }
    const next=quote.day===state.day ? quote.apply(state) : state;
    if (next===state || state.cash-next.cash!==quote.cost) {
      restoreSpendingOrigin(quote);
      announce('The quote changed. Review the current price and availability.');
      return;
    }
    if (quote.action==='sign') activeLetter='fairhaven';
    update(next);
    details = null; // Skip the completed quote when navigating to a new panel.
    if (quote.action === 'open-region') {
      regionIndex = openRegions().findIndex(r => r.id === quote.actionKey);
      Object.assign(mapView, { s: 1, x: 0, y: 0 });
      close();
      visit('map');
    } else if (quote.action === 'open-site') {
      visit('map');
      showRoute(SITES[quote.actionKey].lane.id);
    } else if (quote.action === 'order') {
      openPanel('truck', next.fleet.at(-1).id);
    } else restoreSpendingOrigin(quote);
    directFeedback(quote.action,quote.label,quote.cost);
    return;
  }
  if (a === 'debug') { openPanel('debug'); return; }
  if (a.startsWith('debug-')) {
    const target = Math.max(state.day + 1, Number(document.getElementById('debug-day')?.value) || 112);
    const next = a === 'debug-jump' ? jumpTo(unlockEverything(state), target) : a === 'debug-week' ? jumpTo(state, state.day + 7)
      : a === 'debug-unlock' ? unlockEverything(state) : addCash(state, 10000);
    update(next);
    refreshPanel();
    announce(a === 'debug-cash' ? 'Added $10,000' : a === 'debug-unlock' ? 'Every region and site is open' : 'Now on day ' + state.day);
    return;
  }
  if (a === 'flip-region') { regionIndex = Number(k); Object.assign(mapView, { s: 1, x: 0, y: 0 }); close(); render(); return; }
  if (a === 'board') { openPanel(a); return; }
  const stale = pending && pending.day < state.day;
  if (stale && a === 'move') {
    const id = pending.key;
    if (truckById(id)?.shopDays) {
      announce('No. '+no(id)+' is in the workshop on day '+state.day+'.');
      return;
    }
  }
  if (a === 'focus-gap') { openShortage(k); return; }
  // A trial bid is made in the market's own screen, which stays open.
  if (a === 'trial') {
    const [market, cargo] = k.split('/');
    const bid = !state.nodes[market]?.tideway?.[cargo]?.bid;
    update(toggleTrial(state, market, cargo));
    if (details) refreshPanel();
    announce((bid ? 'Trial bid for ' : 'Trial withdrawn at ') + short[market] + ' · ' + cargo);
    return;
  }
  if (a === 'refresh' && pending) {
    if (pending.kind==='spend') restoreSpendingOrigin(pending.key);
    else openPanel(pending.kind,pending.key);
    return;
  }

  if (a==='hint-ok') { update({...state,readMemos:[...(state.readMemos??[]),k]}); if (hintResume && !nextHint(state,forecast)) { update({...state,speed:hintResume}); hintResume=0; } return; }
  if (a==='hint-off') { update({...state,hintsOff:true,...(hintResume?{speed:hintResume}:{})}); hintResume=0; announce('Tips off · turn them back on in Rules → Clock and board'); return; }
  if (a==='hints') { update({...state,hintsOff:!state.hintsOff}); refreshPanel(); return; }
  if (a==='hints-reset') { update({...state,hintsOff:false,readMemos:[]}); refreshPanel(); announce('Every tip will show again'); return; }
  if (a==='memo') { close(); update({...state,readMemos:[...(state.readMemos??[]),k]}); announce('Memo filed in Rules'); return; }
  if (a==='clear-stop') {close();update({...state,stopCard:null});return;}
  if (a==='back-board') {close();visit('map');return;}
  if (a==='clock-settings') {openPanel(a);return;}
  if(a==='clock-setting') {
    const [rate,level]=k.split('/');
    update({...state,clockStops:{...state.clockStops,[k]:!pausesFor(state,level,Number(rate))}});
    openPanel('clock-settings');return;
  }
  if(a==='finale-continue'){update({...state,finale:{...state.finale,filed:true}});visit('map');return;}
  if(a==='auto-overhaul'){update({...state,autoOverhaul:!state.autoOverhaul});openPanel('workshop');return;}
  if(a==='quiet-board'){update({...state,quietBoard:!state.quietBoard});openPanel('clock-settings');return;}
  if(a==='receipt') {openPanel(a,k);return;}
  if (a==='goals') {openPanel('goals');return;}
  const donor=donorId, first=firstDispatch;
  const policy={...policyDraft}, agreement={...letterPolicy};
  const priority=state.priority===k?null:k;
  const actions = {
    'apply-policy': [s=>({...s,...policy}),'Update pickup and shop cover policy'],
    move: [s=>moveTruck(s,Number(pending?.key),k),'No. '+no(pending?.key)+' → '+routeName(k)],
    priority: [s=>s.priority===priority?s:setPriority(s,priority),priority?'First dispatch · '+routeName(priority):'Clear first dispatch'],
    chains: [s=>fitChains(s, Number(k)), 'Fit snow chains'],
    repair: [s=>overhaulTruck(s,Number(k)),'Overhaul No. '+no(k)],
    order: [s=>buyTruck(s,k),'Purchase '+k+' truck'],
    dock: [buyLoadingDock,'Build loading dock'],
    relief: [buyReliefFood,'Purchase wholesale food'],
    'open-region': [s => buyRegion(s,k), 'Open ' + REGIONS.find(r => r.id === k)?.name],
    'open-site': [s=>openSite(s,k,donor,first),'Open '+(SITES[k]?.node ? short[SITES[k].node.id] : SITES[k]?.name)],
    sign: [s=>{
      const next=signFairhaven(s,truckLane(s,donor),donor);
      return next===s?s:{...next,...agreement,fairhavenAgreement:{day:s.day,truck:donor}};
    },'Sign Fairhaven agreement'],
  };
  if(actions[a]) {
    const [apply,label] = actions[a];
    const next = apply(state);
    if (next === state) { announce('Dispatch unchanged. Check availability and cash.'); return; }
    const cost = state.cash-next.cash;
    if (cost>0) {
      openPanel('spend',{apply,label,cost,day:state.day,action:a,actionKey:k,origin:pending,
        scroll:dialog.querySelector('.panel-body')?.scrollTop ?? 0});
      return;
    }
    close();
    update(next);
    directFeedback(a,label,cost);
    return;
  }
  const opener = document.activeElement;
  if (a === 'backup') { backupNote = ''; pendingBackup = null; openPanel('backup'); return; }
  if (a === 'backup-save') { saveBackup(); return; }
  if (a === 'backup-pick') { dialog.querySelector('#backup-file')?.click(); return; }
  if (a === 'backup-restore' && pendingBackup && session.restore) {
    try { session.restore(pendingBackup.save); }
    catch { backupNote = 'The backup could not be saved on this device. Your current game is still open.'; openPanel('backup'); }
    return;
  }
  if (a === 'new-game' && session.restart) {
    openPanel('new-game');
    dialog.querySelector('[data-act="rules"]').focus();
    return;
  }
  if (a === 'replace-game' && pending?.kind === 'new-game') {
    try {
      session.restart(sound);
    } catch {
      dialog.querySelector('.panel-body p').textContent = 'The new game could not be saved. Your current game is still open.';
    }
    return;
  }
  if (a === 'policy' && k !== 'letter') policyDraft = {};
  if (a === 'close') {
    close();
    return;
  }
  if (
    [
      'incidents',
      'dispatch-order',
      'tray',
      'history',
      'lane-results',
      'market-history',
      'week',
      'comparison',
      'region',
      'policy',
      'town',
      'truck',
      'workshop',
      'buy',
      'rules',
      'short-note',
      'donor',
      'route',
    ].includes(a)
  ) {
    if (a === 'route') showRoute(k);
    else openPanel(a, k);
    return;
  }
  close();
  switch (a) {
    case 'read':
      state={...state,readLetters:[...new Set([...(state.readLetters??[]),k])]};save();
      activeLetter = k;
      firstDispatch = false;
      letterPolicy = {};
      visit('contract');
      render();
      root.querySelector('.letter-well')?.scrollTo(0,0);
      break;
    case 'first':
      firstDispatch = !firstDispatch;
      render();
      break;
    case 'accept':
      activeLetter = k;
      const accepted=acceptContract(state,k); announce(accepted===state?'Offer has expired or is unavailable.':'Booking accepted and filed in Letters.');update(accepted);
      break;
    case 'away':
      update({ ...state, awayEnabled: !state.awayEnabled }); announce('Away work '+(state.awayEnabled?'enabled':'disabled'));
      break;
    case 'cedar-first':
    case 'service-lane': {
      const draft = pending.key === 'letter' ? letterPolicy : policyDraft;
      draft[a === 'cedar-first' ? 'cedarFirst' : 'serviceLane'] = k;
      openPanel('policy', pending.key);
      break;
    }
    case 'tab':
      visit(k);
      break;
    case 'cash':
      visit('ledger');
      break;
    case 'alerts':
      openShortage(gapKey(nextGap(forecast, alertKey)));
      break;
    case 'speed': {
      // Pressing pause while the clock is already stopped resumes at the last running speed.
      const rate = Number(k) || (state.speed ? 0 : state.liveRate || 1);
      announce(rate?'Clock running at '+rate+'×':'Clock paused');
      update({ ...state, stopCard:null, speed: rate, liveRate: rate || state.liveRate });
      break;
    }
    case 'step':
      showArrivals(state.elapsed, DAY_MS);
      update(advanceDay({ ...state, elapsed: 0,stopCard:null }));
      announce('Day ' + state.day);
      break;
    case 'sound':
      sound = !sound;
      update({ ...state, dispatchSound: sound });announce('Office sound '+(sound?'on':'off'));
      break;
    case 'nominate':
      donorId = Number(k);
      render();
      break;

  }
  if (!opener?.isConnected) {
    const target = [...root.querySelectorAll('button[data-act]')].find(
      (el) => el.dataset.act === a && el.dataset.key === k,
    );
    target?.focus({ preventScroll: true });
  }
}

// Pinch to zoom the atlas (two fingers, or a trackpad pinch), drag to pan once zoomed in.
// The view survives re-renders: it lives here and is written back after each render.
const mapView = { s: 1, x: 0, y: 0 };
const MAP_MAX_ZOOM = 2.5;
const mapPointers = new Map();
let mapGesture = null, mapPanned = false;
function clampMapView() {
  const survey = root.querySelector('.survey'), surface = survey?.querySelector('.map-surface');
  if (!surface) return;
  mapView.s = Math.min(MAP_MAX_ZOOM, Math.max(1, mapView.s));
  const mx = Math.max(0, (surface.offsetWidth * mapView.s - survey.clientWidth) / 2);
  const my = Math.max(0, (surface.offsetHeight * mapView.s - survey.clientHeight) / 2);
  mapView.x = Math.min(mx, Math.max(-mx, mapView.x));
  mapView.y = Math.min(my, Math.max(-my, mapView.y));
}
function applyMapView() {
  const survey = root.querySelector('.survey');
  if (!survey) return;
  clampMapView();
  survey.style.setProperty('--zs', mapView.s);
  survey.style.setProperty('--zx', mapView.x + 'px');
  survey.style.setProperty('--zy', mapView.y + 'px');
  survey.classList.toggle('zoomed', mapView.s > 1.01);
  const surface = survey.querySelector('.map-surface');
  if (!surface?.offsetWidth) return;
  const unit = 900 / surface.offsetWidth;
  survey.style.setProperty('--lorry-unit', unit);
  // Stop each truck short of the town pins at this map size (see LORRY_CLEARANCE_PX).
  for (const motion of survey.querySelectorAll('.lorry-motion')) {
    if (motion.dataset.unit === String(unit)) continue;
    motion.dataset.unit = unit;
    motion.setAttribute('keyPoints', lorryKeyPoints(Number(motion.dataset.length), LORRY_CLEARANCE_PX * unit));
  }
}
// Scale by factor f about a screen point, keeping that point of the map under it.
function zoomMapAt(f, cx, cy) {
  const box = root.querySelector('.survey').getBoundingClientRect();
  const px = cx - box.left - box.width / 2, py = cy - box.top - box.height / 2;
  const s = Math.min(MAP_MAX_ZOOM, Math.max(1, mapView.s * f)), k = s / mapView.s;
  mapView.x = px - k * (px - mapView.x);
  mapView.y = py - k * (py - mapView.y);
  mapView.s = s;
}
const mapMid = () => {
  const [a, b] = [...mapPointers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
};
document.addEventListener('pointerdown', e => {
  if (!e.target.closest?.('.survey') || e.target.closest('.truck-chip')) return;
  mapPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mapPointers.size === 1) { mapPanned = false; mapGesture = { x: e.clientX, y: e.clientY, vx: mapView.x, vy: mapView.y }; }
  if (mapPointers.size === 2) { mapGesture = { pinch: true, ...mapMid() }; mapPanned = true; }
});
document.addEventListener('pointermove', e => {
  const p = mapPointers.get(e.pointerId);
  if (!p || !mapGesture) return;
  p.x = e.clientX; p.y = e.clientY;
  if (mapGesture.pinch && mapPointers.size >= 2) {
    const m = mapMid();
    mapView.x += m.x - mapGesture.x;
    mapView.y += m.y - mapGesture.y;
    if (mapGesture.d > 0) zoomMapAt(m.d / mapGesture.d, m.x, m.y);
    mapGesture = { pinch: true, ...m };
  } else if (!mapGesture.pinch) {
    const dx = e.clientX - mapGesture.x, dy = e.clientY - mapGesture.y;
    if (!mapPanned && Math.hypot(dx, dy) < 8) return;
    mapPanned = true;
    mapView.x = mapGesture.vx + dx;
    mapView.y = mapGesture.vy + dy;
  }
  applyMapView();
});
const endMapPointer = e => {
  if (!mapPointers.delete(e.pointerId)) return;
  // One finger left after a pinch: carry on as a pan from where it is.
  const [rest] = mapPointers.values();
  mapGesture = rest ? { x: rest.x, y: rest.y, vx: mapView.x, vy: mapView.y } : null;
};
document.addEventListener('pointerup', endMapPointer);
document.addEventListener('pointercancel', endMapPointer);
// A drag or pinch is not a tap on whatever was under the finger.
document.addEventListener('click', e => {
  if (mapPanned && e.target.closest?.('.survey')) { e.preventDefault(); e.stopImmediatePropagation(); mapPanned = false; }
}, true);
// Trackpad pinch (ctrl + wheel) on desktop.
document.addEventListener('wheel', e => {
  if (!e.ctrlKey || !e.target.closest?.('.survey')) return;
  e.preventDefault();
  zoomMapAt(Math.exp(-e.deltaY / 100), e.clientX, e.clientY);
  applyMapView();
}, { passive: false });
// iOS Safari's own page pinch, kept off the map.
document.addEventListener('gesturestart', e => { if (e.target.closest?.('.survey')) e.preventDefault(); });
window.addEventListener('resize', applyMapView);

// Truck chips in the route popup: tap one, or drag it onto the route forecast, to assign it.
let chipDrag;
document.addEventListener('pointerdown', e => {
  const chip = e.target.closest('.truck-chip');
  if (!chip || !e.isPrimary || e.button !== 0 || chip.getAttribute('aria-disabled') === 'true') return;
  chipDrag = { chip, id: Number(chip.dataset.truck), pointer: e.pointerId, x: e.clientX, y: e.clientY };
  chip.setPointerCapture(e.pointerId);
});
const chipTarget = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('.route-drop[data-lane]');
document.addEventListener('pointermove', e => {
  const drag = chipDrag;
  if (!drag || drag.pointer !== e.pointerId) return;
  if (!drag.badge) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.badge = drag.chip.cloneNode(true);
    drag.badge.classList.add('chip-ghost');
    // The popup is in the top layer, so the ghost rides inside it to stay visible.
    (drag.chip.closest('dialog') ?? document.body).append(drag.badge);
    drag.chip.classList.add('lifted');
  }
  drag.badge.style.transform = `translate(${e.clientX - 25}px,${e.clientY - 28}px)`;
  drag.at = [e.clientX, e.clientY];
  // Near the top or bottom of the popup, keep scrolling so the forecast can be reached.
  drag.scroll ??= setInterval(() => {
    const body = drag.chip.closest('dialog')?.querySelector('.panel-body');
    if (!body || !drag.at) return;
    const box = body.getBoundingClientRect(), y = drag.at[1];
    if (y < box.top + 48) body.scrollTop -= 10;
    else if (y > box.bottom - 48) body.scrollTop += 10;
  }, 16);
  const target = chipTarget(e);
  if (target !== drag.target) {
    drag.target?.classList.remove('drop-ready');
    target?.classList.add('drop-ready');
    drag.target = target;
  }
});
function endChipDrag(e) {
  const drag = chipDrag;
  if (!drag || drag.pointer !== e.pointerId) return;
  chipDrag = null;
  clearInterval(drag.scroll);
  drag.badge?.remove();
  drag.chip.classList.remove('lifted');
  drag.target?.classList.remove('drop-ready');
  // A tap assigns straight away; a drag assigns only if it ends on the forecast.
  if (e.type !== 'pointerup') return;
  if (!drag.badge || chipTarget(e)?.dataset.lane === details?.key) tapAssign(drag.id);
}
document.addEventListener('pointerup', endChipDrag);
document.addEventListener('pointercancel', endChipDrag);
// A cargo label in the truck chips opens a small note anchored to it: the room that
// route's trucks have over its order (or what is on hand, if less).
function closeCargoPeek() { document.querySelector('.cargo-pop')?.remove(); }
document.addEventListener('click', e => {
  const label = e.target.closest?.('.cargo-peek, .stock-peek');
  const open = document.querySelector('.cargo-pop');
  const peekKey = el => el.dataset.lane ?? el.dataset.note;
  if (open && (!label || open.dataset.lane === peekKey(label))) { closeCargoPeek(); if (label) return; }
  if (!label) return;
  closeCargoPeek();
  if (label.matches('.stock-peek')) {
    const pop = document.createElement('div');
    pop.className = 'cargo-pop stock-note ' + ([...label.classList].find(c => c.startsWith('cargo-')) ?? 'plain-note');
    pop.dataset.lane = label.dataset.note;
    pop.setAttribute('role', 'status');
    pop.textContent = label.dataset.note;
    anchorPeek(pop, label);
    return;
  }
  const l = laneById(label.dataset.lane), run = forecast.lanes[l.id];
  const [word, n] = ['Ordered & On-hand', Math.min(run.stock, run.remaining)];
  const pop = document.createElement('div');
  pop.className = 'cargo-pop cargo-' + l.cargo;
  pop.dataset.lane = l.id;
  pop.setAttribute('role', 'status');
  pop.setAttribute('aria-label', `Truck capacity ${run.truckCapacity}, ${word.toLowerCase()} ${n}`);
  pop.textContent = `${run.truckCapacity}/${n}`;
  anchorPeek(pop, label);
});
function anchorPeek(pop, label) {
  (label.closest('dialog') ?? document.body).append(pop);
  const box = label.getBoundingClientRect(), w = pop.offsetWidth;
  const frame = label.closest('dialog')?.getBoundingClientRect() ?? { left: 0, right: innerWidth };
  const left = Math.max(frame.left + 8, Math.min(frame.right - w - 8, box.left + box.width / 2 - w / 2));
  pop.style.left = left + 'px';
  pop.style.setProperty('--arrow', box.left + box.width / 2 - left - 5 + 'px');
  pop.style.top = box.bottom + 6 + 'px';
}
document.addEventListener('scroll', closeCargoPeek, true);
dialog.addEventListener('close', closeCargoPeek);
// Without a pointer, Enter or Space on a chip assigns it.
document.addEventListener('keydown', e => {
  const chip = e.target.closest?.('.truck-chip');
  if (!chip || !['Enter', ' '].includes(e.key)) return;
  e.preventDefault();
  if (chip.getAttribute('aria-disabled') !== 'true') tapAssign(Number(chip.dataset.truck));
});

document.addEventListener('click', (e) => {
  if (e.target.closest('.haul-slot.covering')) return; // opens its own note
  const slot = e.target.closest('.haul-slot.removable');
  if (slot) { tapAssign(Number(slot.dataset.truck)); return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled || false) return;
  if (!suspended) tick(Date.now());
  const key =
    el.matches('.road-hit') && e.detail
      ? nearestRoad(el, e.clientX, e.clientY).dataset.key
      : el.dataset.key;
  take(el.dataset.act, key);
});
let swipeStart;
document.addEventListener('touchstart', e=>{swipeStart=e.target.closest('.letter-well')?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
document.addEventListener('touchend',e=>{
  if(!swipeStart)return;
  const dx=e.changedTouches[0].clientX-swipeStart[0],dy=e.changedTouches[0].clientY-swipeStart[1];
  swipeStart=null;if(Math.abs(dx)<65||Math.abs(dx)<2*Math.abs(dy))return;
  const files=mail(state),i=files.findIndex(f=>f.id===currentFile()?.id);
  const next=files[i+(dx<0?1:-1)];if(next)take('read',next.id);
},{passive:true});
document.addEventListener('keydown', (e) => {
  if(e.target.id==='notice' && ['Enter',' '].includes(e.key)){e.preventDefault();take('receipt');return;}
  if (e.target.matches('.haul-slot.covering, .haul-slot.removable') && ['Enter', ' '].includes(e.key)) { e.preventDefault(); e.target.click(); return; }
  if (e.target.matches('.road-hit, .load-open') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault();
    take(e.target.dataset.act, e.target.dataset.key);
  }
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) take('close');
});
dialog.addEventListener('cancel', e => {
  // All dismissals go through take(). Changing the presentation can safely
  // close and reopen the native dialog safely.
  e.preventDefault();
  take('close');
});
window.addEventListener('hashchange', () => {
  const to = location.hash.slice(1);
  if (allowedView(to) && to !== current) {
    if (to !== 'fleet') fleetFocus = null;
    close();
    current = to;
    render();
  }
});
// Backups: a file the player keeps. Phones get the share sheet (Save to Files); elsewhere it downloads.
let backupNote = '', pendingBackup = null;
async function saveBackup() {
  save();
  const snapshot = { ...state, mapId: MAP.id };
  const file = new File([backupText(snapshot)], backupName(snapshot), { type: 'application/json' });
  try {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Trucks & Stuff backup' });
    } else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    announce('Backup saved · Day ' + state.day);
  } catch (error) {
    if (error?.name !== 'AbortError') announce('The backup could not be saved.');
  }
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'backup-file' || !e.target.files?.[0]) return;
  const result = readBackup(await e.target.files[0].text());
  if (result.error) { backupNote = result.error; openPanel('backup'); return; }
  pendingBackup = result;
  backupNote = '';
  openPanel('restore');
});
function save(now = Date.now()) {
  state.savedAt = lastSave = now;
  if (!session.save) return;
  try {
    session.save(state);
    saveFailed = false;
  } catch {
    if (!saveFailed) announce('Device storage unavailable. This session is still playable.');
    saveFailed = true;
  }
}
function tick(now) {
  const previous = state.elapsed;
  state.elapsed += Math.max(0, now - last) * state.speed;
  last = now;
  showArrivals(previous, Math.min(state.elapsed, DAY_MS));
  const advanced = state.elapsed >= DAY_MS;
  while (state.elapsed >= DAY_MS) {
    state = revealControls(advanceDay({ ...state, elapsed: state.elapsed - DAY_MS }));
    const event=interruption(state,forecastDay(state))??{level:'note',text:'Day '+state.day+' deliveries posted'};
    if(pausesFor(state,event.level,state.speed)) {
      state={...state,elapsed:0,speed:0,stopCard:event.text}; announce('Clock stopped · '+event.text); noise(event.level==='stop'?560:1100,event.level==='stop'?.3:.16); break;
    }
  }
  if (advanced) {
    forecast = forecastDay(state);
    const tip = nextHint(state, forecast);
    if (tip && state.speed && !document.querySelector('#hint[data-id="'+tip.id+'"]')) { hintResume = state.speed; state = {...state, speed: 0, elapsed: 0}; }
    // Expired return jobs must not be reopened from a stale assignment or Back.
    panelHistory = panelHistory.filter(p => !isRoadPanel(p.kind) || state.lanes[p.key]);
    if (routeView && !state.lanes[laneId]) close();
    render();
    showArrivals(0, state.elapsed);
    if(!dialog.open && state.stopCard){ current='map';location.hash='map';render(); }
    if (dialog.open && details) {
      dialog.querySelector('.stale')?.remove();
      dialog.querySelector('.modal-head').after(Object.assign(document.createElement('div'), {className:'stale',innerHTML:button('refresh','Day '+state.day+' · Showing day '+details.day+' · Refresh','','control')}));
    }
  }
  if (advanced || now - lastSave >= 2000) save(now);
  return advanced;
}
function frame() {
  if (!suspended && !document.hidden) {
    tick(Date.now());
    if(state.speed) root.querySelector('.day')?.style.setProperty('--progress', (100*state.elapsed/DAY_MS)+'%');
    dialog.querySelectorAll('.bay-fill').forEach(el => { el.style.width = 100*shopProgress(Number(el.dataset.total), Number(el.dataset.left), state.elapsed)+'%'; });
    if (state.speed && !reduced.matches) for (const svg of root.querySelectorAll('.roads')) svg.setCurrentTime(MAP_CLOCK_LEAD + state.elapsed / 1000);
  }
  requestAnimationFrame(frame);
}
function suspend() {
  if (suspended) return;
  tick(Date.now());
  save();
  suspended = true;
}
function resume() {
  if (!suspended || document.hidden) return;
  last = Date.now();
  let caughtReturn=false;
  if (session.save) {
    const caught = catchUp(state, last);
    state=caught.state;
    if (caught.away.blocks) { awayReport = caught.away; caughtReturn=true; state.speed=0; }
  }
  suspended = false;
  update(state);
  if (awayReport?.blocks && caughtReturn) openPanel('return');
  else if (dialog.open && details) refreshPanel();
}
// The stylesheets colour food, materials and beams by hand. Any cargo a region adds gets the same
// set of colour variables from its CARGOS colour, so its bands, silos and dots read correctly.
const STYLED_CARGOS = ['food', 'materials', 'beams'];
function cargoStyles() {
  const rules = Object.entries(CARGOS).filter(([id]) => !STYLED_CARGOS.includes(id)).map(([id, c]) =>
    `.cargo-${id}{--cargo-edge:${c.color};--cargo-fill:${c.color};--cargo-fill-alt:color-mix(in srgb,${c.color} 75%,white);` +
    `--cargo-tint:color-mix(in srgb,${c.color} 22%,white);--cargo-head:color-mix(in srgb,${c.color} 35%,white);--cargo-ink:color-mix(in srgb,${c.color} 80%,black)}` +
    `.lr-row.cargo-${id} .dot{background:${c.color}}`).join('');
  if (!rules) return;
  const style = document.createElement('style');
  style.dataset.cargos = '';
  style.textContent = rules;
  document.head.append(style);
}
export function startDispatch(initial, options = {}) {
  session = options;
  const atlasUrl = atlasArt[`../art/print/${MAP.atlas.image}`];
  if (atlasUrl) document.documentElement.style.setProperty('--atlas-art', `url("${atlasUrl}")`);
  cargoStyles();
  state = { ...initial, speed: initial.dispatchEdition === 3 && !options.away?.blocks ? initial.speed : 0, dispatchEdition: 3 };
  // Preview: ?regions=all opens every region in this game (normal play opens them later).
  if (new URLSearchParams(location.search).get('regions') === 'all') for (const r of REGIONS) state = openRegion(state, r.id);
  sound = state.dispatchSound ?? true;
  forecast = forecastDay(state);
  state = revealControls(seedHints(state, forecast));
  current = allowedView(location.hash.slice(1)) ? location.hash.slice(1) : 'map';
  alertKey = null;
  laneId = null;
  donorId = roster(state, 'idle')[0]?.id ?? state.fleet[0].id;
  awayReport = options.away;
  last = Date.now();
  save(last);
  document.addEventListener('visibilitychange', () => (document.hidden ? suspend() : resume()));
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', resume);
  render();
  if (awayReport?.blocks) openPanel('return');
  requestAnimationFrame(frame);
}
