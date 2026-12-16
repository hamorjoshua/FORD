import { allLanes, allNodes, truckLane, TRUCK_TYPES, MAP, CARGOS, cargoWord } from '../sim.js';
import { condition, wearKm, overhaulTruck, OVERHAUL_COST, WEAR_RISK, WEAR_WARNING } from '../upkeep.js';
import { icon } from '../icons.js';
import { shows } from './unlocks.js';
import engineAmber from '../art/icons/engine-amber.webp';
import engineRed from '../art/icons/engine-red.webp';
import { mark } from './marks.js';
import { engraving } from '../art.js';
import volume from 'lucide-static/icons/volume-2.svg?raw';
import mute from 'lucide-static/icons/volume-x.svg?raw';

const number = (n) => n.toLocaleString('en-US');
const money = (n) => (n < 0 ? '−' : '') + '$' + number(Math.abs(n));
const no = (n) => String(n).padStart(2, '0');
const names = Object.fromEntries(allNodes.map((n) => [n.id, n.name]));
// Short place names, falling back to the full name for any place the map leaves out.
const short = new Proxy({ ...(MAP.short ?? {}) }, { get: (t, id) => t[id] ?? names[id] });
// Cargo labels come from CARGOS, so a cargo a region adds is named everywhere without more lists.
const fromCargos = (field) => new Proxy({}, { get: (_, id) => CARGOS[id]?.[field] });
const cargoName = fromCargos('name');
const cargoIcon = fromCargos('icon');
// Units: pallets unless the cargo says otherwise (beams count in beams).
const unitShort = (cargo) => CARGOS[cargo]?.unit?.short ?? 'plt';
const unitWord = (cargo, n) => CARGOS[cargo]?.unit ? (n === 1 ? CARGOS[cargo].unit.one : CARGOS[cargo].unit.many) : (n === 1 ? 'pallet' : 'pallets');
// Each road has one name, shared by every cargo that runs on it (see src/maps).
const ROAD_NAMES = MAP.roadNames ?? {};
const roadName = (l) => ROAD_NAMES[l.from + '-' + l.to] ?? names[l.from] + ' → ' + names[l.to];
const laneLabel = (l) => names[l.from] + ' → ' + names[l.to] + ', ' + cargoName[l.cargo];
function button(action, content, key = '', cls = '', attrs = '') {
  const attrKey = String(key).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return `<button type="button" class="${cls}" data-act="${action}" data-key="${attrKey}" ${attrs}>${content}</button>`;
}
const closeButton = (action = 'close') =>
  button(action, icon('x'), '', 'square close', 'aria-label="Close panel"');
// The first button toggles: pause while the clock runs, play (resume the last speed) while it is stopped.
function speeds(rate) {
  const toggle = button('speed', icon(rate ? 'pause' : 'play'), 0, 'speed', `aria-label="${rate ? 'Pause' : 'Resume'}" aria-pressed="false"`);
  return `<div class="speeds" role="group" aria-label="Operating speed">${toggle}${[1, 4, 10].map((s) => button('speed', s + '×', s, 'speed', `aria-label="Run at ${s}×" aria-pressed="${rate === s}"`)).join('')}${button('step', icon('skip-forward'), '', 'speed', 'aria-label="Advance one day"')}</div>`;
}
// Tomorrow's forecast profit sits beside the cash: green with + for a gain, red with − for a loss.
function cashDelta(profit) {
  if (profit == null) return '';
  const n = Math.round(profit);
  return `<small class="cash-delta ${n < 0 ? 'down' : 'up'}">${n < 0 ? '−' : '+'}$${number(Math.abs(n))}</small>`;
}
function header(state, sound, forecast) {
  return `<header class="console"><div class="rail"><div class="brand"><span>Trucks &amp; Stuff</span></div>
  ${button('cash', `<b>${money(state.cash)}</b>` + cashDelta(forecast?.profit), '', 'cash', `aria-label="Cash ${money(state.cash)}${forecast ? ', tomorrow ' + (forecast.profit < 0 ? 'minus ' : 'plus ') + money(Math.abs(Math.round(forecast.profit))) : ''}. Daily accounts"`)}
  <div class="day" aria-label="Operating day ${state.day}"><span>Day</span><b>${String(state.day).padStart(2, '0')}</b></div></div>
  <div class="clockrow">${speeds(state.speed)}<div class="utilities">${button('rules', icon('notebook-pen') + ' Rules', '', 'rules')}${button('sound', (sound ? volume : mute).replace('<svg', '<svg aria-hidden="true"'), '', 'sound', `aria-label="Sound" aria-pressed="${sound}"`)}</div></div></header>`;
}
function nav(view,state,contracts,letters) {
  const tabs = [
    ['map', 'Atlas', 'map'],
    ['contract', 'Letters', 'contract'],
    ['fleet', 'Fleet', 'fleet'],
    ['ledger', 'Ledger', 'ledger'],
  ];
  const unread = letters.filter(letter => !state.readLetters?.includes(letter.id) &&
    (letter.order ? letter.order.status==='open' : letter.note !== 'Filed agreement')).length;
  const flags = {};
  if (unread) flags.contract = [unread, unread+' unread letters', 'notice'];
  if (contracts.some(c => c.outlook !== 'On track')) flags.contract = [unread || '!', 'Contract at risk', 'stop'];
  if (state.fleet.some(t => t.shopJob==='breakdown repair' && t.shopDays || wearKm(t)>=WEAR_RISK))
    flags.fleet = ['!', 'Truck needs attention', 'stop'];
  if (state.awayUnread) flags.ledger = ['•', 'New away report', 'notice'];
  return '<nav class="tabs" aria-label="Dispatch views">'+tabs.map(([key,name,glyph]) => {
    const flag = flags[key];
    const pip = flag ? '<span class="tab-pip '+flag[2]+'" aria-label="'+flag[1]+'">'+flag[0]+'</span>' : '';
    return button('tab', mark(glyph)+name+pip, key, 'tab', 'aria-current="'+(key===view?'page':'false')+'"');
  }).join('')+'</nav>';
}
function truckArt(type, cls = '') {
  return engraving(type, 'truck-art ' + cls);
}
function wear(truck) {
  if (truck.shopDays) return `<span class="wear in-shop">${icon('wrench')}In shop</span>`;
  const km = wearKm(truck);
  const cls = km >= WEAR_RISK ? 'risk' : km >= WEAR_WARNING ? 'warning' : 'good';
  const label = { good: 'Sound', warning: 'Warning', risk: 'Risk' };
  return `<span class="wear ${cls}"><i></i>${label[cls]}</span>`;
}
// One truck, one fixed cadence: art and number | odometer (km since overhaul) with its check-engine
// light, over the wear meter or the shop visit | on the Fleet list a Workshop button, on route
// sheets the route's ends, the body and the cargo. The light shows amber at the 4,400 km warning and red from 5,400 km.
// On route sheets (action 'unassign-truck') the row opens the fleet screen with this truck marked,
// and the slots in the forecast bar send trucks to Reserve; elsewhere the whole row runs the given action.
function row(truck, state, action = 'truck', forecast, suggestion, cls = '', displayedLane) {
  const paired = action === 'remove-return';
  const routeRow = paired || action === 'unassign-truck';
  const lane = displayedLane ?? allLanes.find((l) => l.id === truckLane(state, truck.id));
  const km = wearKm(truck);
  const risk = km >= 7000 ? 'wear-high' : km >= WEAR_RISK ? 'wear-risk' : '';
  const light = km >= WEAR_RISK ? 'lit-red' : km >= WEAR_WARNING ? 'lit-amber' : '';
  const digits = String(Math.min(99999, Math.round(km))).padStart(5, '0').split('').map(d => `<i>${d}</i>`).join('');
  // Odometer over the wear meter (or the shop visit); the warning light sits beside both, centred.
  const gauge = `<span class="condition ${risk}"><span class="odo-line"><span class="odometer">${digits}<small>km</small></span></span>` +
    (truck.shopDays ? `<em class="tag shop">${icon('wrench')}In shop · ${truck.shopDays} ${truck.shopDays === 1 ? 'day' : 'days'}</em>`
      : `<span class="meter"><span class="wear-track"><i style="left:${Math.min(100, km / 70)}%"></i></span></span>`) +
    (light ? `<span class="engine-light ${light}" title="${light === 'lit-red' ? 'Breakdown risk: book an overhaul' : 'Service due soon'}"><img src="${light === 'lit-red' ? engineRed : engineAmber}" alt=""></span>` : '') + '</span>';
  const route = !lane ? '<strong>Reserve</strong>' :
    `<strong>${short[lane.from]} → ${short[lane.to]}</strong><small>${TRUCK_TYPES[truck.type].label} · ${cargoName[lane.cargo]}</small>`;
  const unit = `<span class="unit">${truckArt(truck.type)}<b>${no(truck.id)}</b></span>`;
  const label = `aria-label="Assign truck ${truck.id}, ${TRUCK_TYPES[truck.type].label}, ${lane ? laneLabel(lane) : 'idle'}, ${number(km)} kilometres, ${condition(truck)}"`;
  if (!routeRow) {
    // Fleet list: the row opens the truck; the button at the right books an overhaul.
    const why = truck.shopDays ? 'In the shop' : !km ? 'Just overhauled' : state.cash < OVERHAUL_COST ? 'Overhaul costs $' + number(OVERHAUL_COST) : '';
    const book = button('repair', icon('wrench') + 'Workshop', truck.id, 'shop-button',
      (why || overhaulTruck(state, truck.id) === state ? `disabled title="${why}"` : `title="Overhaul · $${number(OVERHAUL_COST)}"`) +
      ` aria-label="Send No. ${no(truck.id)} to the workshop${why ? ': ' + why : ''}"`);
    return `<div class="roster-row sheet-row fleet-row${cls ? ' ' + cls : ''}">${button(action, '', truck.id, 'row-open', label)}${unit}${gauge}<span class="assignment">${shows(state, 'workshop') ? book : ''}</span></div>`;
  }
  // Route sheets: a full-row button opens the fleet. Trucks leave the route from the forecast bar above.
  const open = button('fleet-truck', '', truck.id, 'row-open', `aria-label="Show No. ${no(truck.id)} in the fleet"`);
  const key = truck.id + '/' + lane.id;
  const actions = paired
    ? `<div class="return-actions">${button('make-main-route', 'Make main route', key, 'to-reserve', `aria-label="Make main route for No. ${no(truck.id)}"`)}
        ${button(action, 'Remove return', key, 'to-reserve', `aria-label="Remove No. ${no(truck.id)} from the return assignment"`)}</div>` : '';
  return `<div class="roster-item"><div class="roster-row sheet-row${cls ? ' ' + cls : ''}">${open}${unit}${gauge}<span class="assignment">${route}<span class="slot">${paired ? '<em class="tag hint">BACKHAULING</em>' : ''}</span></span></div>${actions}</div>`;
}
function stamp(signed, day, disabled = false) {
  return signed
    ? `<div class="impression" role="status"><b>Accepted</b><span>Dispatch · Day ${day}</span></div>`
    : button('sign', 'Accept', '', 'stamp', disabled ? 'disabled' : '');
}
export {
  number,
  money,
  no,
  names,
  short,
  cargoName,
  cargoIcon,
  unitShort,
  cargoWord,
  unitWord,
  laneLabel,
  roadName,
  button,
  closeButton,
  speeds,
  header,
  nav,
  truckArt,
  wear,
  row,
  stamp,
};
