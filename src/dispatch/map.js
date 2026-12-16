import { laneTarget } from './docket.js';
import { daysUntilTransfer } from '../rival.js';
import { mark } from './marks.js';
import { activeLanes, allLanes, allNodes, forecastWeek, warehouseCapacity, DAY_MS, MAP, isDepot, HOME, regionOf, CARGOS } from '../sim.js';
import { icon } from '../icons.js';
import { button, short as townName, roadName, no, cargoName, cargoWord, unitShort, unitWord } from './paper.js';

export const MAP_CLOCK_LEAD = 2; // seconds into the SVG timeline at the start of each day
const ARRIVAL_PHASE = .465;
const DEPARTURE_PHASE = .035;
export const HAUL_MS = Math.round(DAY_MS * (ARRIVAL_PHASE - DEPARTURE_PHASE));

function marker(id, label, x, y, short, endpoint = '') {
  return `<button type="button" class="place ${endpoint} ${isDepot(id) ? 'hub' : ''}" data-act="town" data-key="${id}" style="left:${x}%;top:${y}%" aria-label="Open ${label}${short ? ', ' + short.quantity + ' ' + short.cargo + ' short tomorrow' : ''}"><i></i><b>${mark(id)}${isDepot(id) ? townName[id] ?? label : label}</b>${short ? `<em>${short.quantity} ${short.cargo}</em>` : ''}</button>`;
}
function shortageAlert(total, name) {
  return `<button class="map-alert" data-act="alerts" aria-label="Open shortage at ${name}">${icon('circle-alert')}<b>${total}</b></button>`;
}
// The map's painted atlas: town tag positions, the road traced over the art, and each town's one
// junction point (percentages of the 9:16 painting; see src/maps).
const { labels, tracks, hubs } = MAP.atlas;
// Every road into a town ends at that town's junction, so the lines meet exactly.
for (const { id, from, to } of allLanes) {
  const p = tracks[id];
  if (!p) continue;
  p[0] = hubs[from] ?? p[0];
  p[p.length - 1] = hubs[to] ?? p[p.length - 1];
}
// A map whose art is not traced yet still draws: places sit at their map coordinates and a
// road without a tracing runs straight between its two towns.
const place = id => { const n = allNodes.find(n => n.id === id); return [n.x, n.y]; };
const junction = id => hubs[id] ?? place(id);
// A place's tag sits off its junction by labels[id] = [dx, dy] (map %), joined to a pin by a leader,
// so the painting shows. The tag's nearest edge or corner meets that point: it hangs right of it
// when dx is positive, left when negative, and centres on it when dx is near zero; likewise for dy.
const tagAt = id => {
  const [hx, hy] = junction(id), [dx, dy] = labels[id] ?? [0, 3];
  const side = d => d > 1.5 ? '0%' : d < -1.5 ? '-100%' : '-50%';
  return { hub: [hx, hy], at: [hx + dx, hy + dy], shift: `translate(${side(dx)},${side(dy)})` };
};
const laneOf = Object.fromEntries(allLanes.map(l => [l.id, l]));
const track = id => tracks[id] ?? [junction(laneOf[id].from), junction(laneOf[id].to)];
const round = n => Math.round(n * 100) / 100;
// A smooth curve through every traced point (Catmull-Rom as cubic Béziers).
function path(lane, sx = 1, sy = 1) {
  const p = track(lane.id).map(([x, y]) => [x * sx, y * sy]);
  let d = 'M' + p[0].map(round).join(' ');
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += ' C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(round).join(' ');
  }
  return d;
}
// The length of path(lane, sx, sy), measured along the same curve.
function pathLength(lane, sx = 1, sy = 1) {
  const p = track(lane.id).map(([x, y]) => [x * sx, y * sy]);
  let length = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    const q = [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c];
    let prev = b;
    for (let k = 1; k <= 24; k++) {
      const t = k / 24, u = 1 - t;
      const pt = [0, 1].map(j => u*u*u*q[0][j] + 3*u*u*t*q[1][j] + 3*u*t*t*q[2][j] + t*t*t*q[3][j]);
      length += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
      prev = pt;
    }
  }
  return length;
}
// A truck stops this many screen pixels short of a town's junction, so it never covers the pin:
// the cab's nose (18) plus the pin's radius (5) plus a little air. Trucks keep their screen size
// at every zoom while the pin grows with it, so the unzoomed map is the tightest case.
export const LORRY_CLEARANCE_PX = 26;
// keyPoints for a truck's day: parked at the origin, out to the stop short of the destination, held
// there, then back to the stop short of the origin. clearance is in the lorry drawing's units.
export function lorryKeyPoints(length, clearance) {
  const a = round(Math.min(.45, clearance / Math.max(length, 1e-6) || 0)), b = round(1 - a);
  return `${a};${a};${b};${b};${a};${a}`;
}

// The priority flag sits part way along the road itself.
function tokenAnchor(lane) {
  const p = track(lane.id);
  const legs = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let left = legs.reduce((a, b) => a + b, 0) * .45;
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i]) {
      const t = left / legs[i];
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t].map(round).join(' ');
    }
    left -= legs[i];
  }
  return p.at(-1).join(' ');
}
// The atlas shows one region: its places, its roads and its painting (a snowfield or plain paper
// stands in until a region is painted). art is the painting's built URL, if it has one.
function atlas(state, forecast, region = HOME, art = null) {
  const here = id => regionOf(id).id === region.id;
  const lanes = activeLanes(state).filter(l => here(l.from) && here(l.to));
  const corridors = new Map();
  for (const lane of lanes) {
    const key = lane.from + '-' + lane.to;
    if (!corridors.has(key)) corridors.set(key, []);
    corridors.get(key).push(lane);
  }
  const groups = [...corridors.values()].map(group => ({ group, lead: group[0] }));
  const roadParts = groups
    .map(({group, lead: l}) => {
      const runs = group.map(lane => forecast.lanes[lane.id]);
      const kind = runs.every(run => run.blocked === 'closed') ? 'closed' : runs.some(run => run.dispatched) ? 'running' : 'reserve';
      const short = forecast.shortage.some((s) => s.nodeId === l.to && group.some(lane => lane.cargo === s.cargo));
      const d = path(l);
      const cls = `road ${l.cargo} ${kind} ${short ? 'shortage' : ''}`;
      return { casing: `<g class="${cls}"><path class="casing" d="${d}"/></g>`,
        trace: `<g class="${cls}"><path class="trace" d="${d}"/>${group.some(lane => lane.id === state.priority)?`<g class="assigned-tokens" transform="translate(${tokenAnchor(l)})"><text font-size="3">⚑</text></g>`:''}</g>` };
    });
  // All dark edges first, then all white centres, so roads that share a town join into one
  // white junction instead of each edge cutting across the others.
  const layer = part => roadParts.map(r => r[part]).join('');
  const roads = layer('casing') + layer('trace');
  const keys = groups
    .map(
      ({lead: l}) =>
        `<path class="road-hit" d="${path(l)}" data-act="route" data-key="${l.id}" tabindex="0" role="button" aria-label="Open ${roadName(l)}, ${townName[l.from]} to ${townName[l.to]}"/>`,
    )
    .join('');
  // Moving trucks run in their own drawing in true 9:16 units, so they turn without stretching.
  const trucks = lanes.flatMap((l, i) => forecast.lanes[l.id].trucks.filter(t => t.loaded && !t.backhauling).map((t, j) => {
    const offset = 2 + i * 1.7 + j * 1.8;
    const timing = `dur="${DAY_MS / 1000}s" begin="-${offset}s" repeatCount="indefinite"`;
    const route = track(l.id);
    // Keep the digits aligned with the road and reading the same way on both legs.
    const labelAngle = route.at(-1)[0] < route[0][0] ? 180 : 0;
    const length = round(pathLength(l, 9, 16));
    const motion = `${timing} data-length="${length}" keyPoints="${lorryKeyPoints(length, LORRY_CLEARANCE_PX * 2.4)}" keyTimes="0;${DEPARTURE_PHASE};${ARRIVAL_PHASE};.535;.965;1" calcMode="linear" path="${path(l, 9, 16)}"`;
    const arrivalMs = Math.round(DAY_MS * ARRIVAL_PHASE - (offset + MAP_CLOCK_LEAD) * 1000);
    const arrival = (arrivalMs % DAY_MS + DAY_MS) % DAY_MS;
    const cargo = CARGOS[l.cargo].unit ? unitWord(l.cargo, t.loaded) : CARGOS[l.cargo].noun;
    const returnLoad = t.returnLoad ?? 0;
    const returnId = t.returnCargo;
    const returnCargo = CARGOS[returnId]?.noun;
    const returnEvent = returnLoad ? `<desc data-arrival="${(arrival + DAY_MS / 2) % DAY_MS}" data-from="${l.to}" data-to="${l.from}" data-cargo="${returnId}" data-load="${returnLoad}" data-delivery="+${returnLoad} ${returnCargo}"></desc>` : '';
    return `<g class="moving-lorry" data-arrival="${arrival}" data-from="${l.from}" data-to="${l.to}" data-cargo="${l.cargo}" data-load="${t.loaded}" data-delivery="+${t.loaded} ${cargo}"><title>No. ${t.id} · ${t.type} · ${t.loaded}/${t.capacity} outbound · ${returnLoad ? returnLoad + ' ' + returnCargo + ' on return' : 'empty return'}</title>${returnEvent}
      <g><animate attributeName="opacity" values="0;0;1;1;0;0;1;1;0;0" keyTimes="0;.035;.042;.458;${ARRIVAL_PHASE};.535;.542;.958;.965;1" ${timing}/>
        <animateMotion class="lorry-motion" ${motion} rotate="auto"/>
        <g class="lorry-size">
          <rect class="lorry-box" x="-10" y="-8" width="20" height="16" rx="1.5"/>
          <g transform="rotate(${labelAngle})" class="lorry-load" text-anchor="middle">
            <text y="4">${t.loaded || ''}<animate attributeName="visibility" values="visible;hidden" keyTimes="0;.5" calcMode="discrete" ${timing}/></text>
            <text y="4" visibility="hidden">${returnLoad || ''}<animate attributeName="visibility" values="hidden;visible" keyTimes="0;.5" calcMode="discrete" ${timing}/></text>
          </g>
          <g><animateTransform attributeName="transform" type="rotate" values="0;180" keyTimes="0;.5" calcMode="discrete" ${timing}/>
            <rect class="lorry-cab" x="11" y="-6" width="7" height="12" rx="2"/>
            <rect class="windscreen" x="15" y="-4" width="1.5" height="8" rx=".75"/>
          </g>
        </g>
      </g></g>`;
  })).join('');
  const placed = allNodes.filter(n=>state.nodes[n.id] && here(n.id));
  const leaders = placed.map(n => { const { hub, at } = tagAt(n.id);
    return `<line x1="${hub[0]}" y1="${hub[1]}" x2="${at[0]}" y2="${at[1]}"/>`; }).join('');
  const pins = placed.map(n => { const [x, y] = junction(n.id);
    return `<span class="node-pin${isDepot(n.id) ? ' depot' : ''}" style="left:${x}%;top:${y}%" aria-hidden="true"></span>`; }).join('');
  const nodes = placed.map(n => {
    const { at: [x, y], shift } = tagAt(n.id);
    const orders = { ...forecast.orders[n.id] };
    if (forecast.beams[n.id]?.ordered) orders.beams = forecast.beams[n.id].ordered;
    const orderRows = Object.entries(orders).filter(([, quantity]) => quantity > 0).map(([cargo, quantity]) =>
      `<strong data-order="${cargo}" data-quantity="${quantity}"><span>${quantity}</span> ${cargoWord(cargo)}<span class="sr-only"> remaining</span></strong>`).join('');
    const stockRows = Object.keys(MAP.depots[n.id]?.limit ?? {}).map(cargo => {
      const opening = forecast.loadingStock[n.id][cargo] ?? 0;
      return `<strong class="depot-stock" data-stock="${cargo}" data-opening="${opening}"><span>${Math.max(0, opening)}</span> ${cargoWord(cargo)}<span class="sr-only"> in stock</span></strong>`;
    }).join('');
    const cls = ['station', isDepot(n.id) ? 'depot' : ''].join(' ');
    const rows = stockRows + orderRows;
    const count = (rows.match(/<strong/g) ?? []).length;
    return button('town',`<span class="delivery-stack" aria-hidden="true"></span><b>${mark(n.id)}${townName[n.id]}</b>${rows ? `<span class="tag-rows${count > 3 ? ' paired' : ''}">${rows}</span>` : ''}`,n.id,cls,
      `style="left:${x}%;top:${y}%;transform:${shift}"`);
  }).join('');
  const surface = art ? `style="--atlas-art:url('${art}')"` : '';
  const unpainted = art ? '' : region.theme === 'war' ? ' warzone' : region.theme === 'snow' ? ' snowfield' : ' unpainted';
  return `<div class="atlas region-${region.id}"><div class="survey"><div class="map-surface${unpainted}" ${surface}>
    <svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Freight routes">${roads}</svg>
    <svg class="roads lorries" viewBox="0 0 900 1600" aria-hidden="true">${trucks}</svg>
    <svg class="roads road-keys" viewBox="0 0 100 100" preserveAspectRatio="none">${keys}</svg>
    <svg class="roads leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${leaders}</svg>${pins}${nodes}</div>
    </div></div>`;
}

const pallets = n => n + (n === 1 ? ' pallet' : ' pallets');
const plt = n => n + ' plt';
const cargoAmount = (cargo, n) => CARGOS[cargo]?.unit ? n + ' ' + unitWord(cargo, n) : plt(n);
const bandName = cargoName;
const cargoBox = (cargo, inner, corner = '') =>
  `<section class="cargo-box cargo-${cargo}"><h4><span class="band-name">${bandName[cargo]}</span>${corner}</h4>${inner}</section>`;
// Said once above a band's route rows: each row's figure is the order or what is on hand, whichever is less.
const routeCaption = rows => rows ? `<div class="route-caption"><span>Routes</span><span>Ordered &amp; On-hand</span></div>${rows}` : '';
const shortCargo = new Proxy({}, { get: (_, id) => CARGOS[id]?.short });

// The figure to carry, with the route's truck capacity beside it (red when it falls short).
function routeTarget(lane, run) {
  const need = Math.min(run.remaining, run.stock), short = run.truckCapacity < need;
  return `<span class="route-target">${cargoAmount(lane.cargo, need)}<small class="route-cap${short ? ' short' : ''}">(${run.truckCapacity} cap)</small></span>`;
}

// Tomorrow's workshop visits from this route: who goes in and which truck, if any, fills in.
// The bar above shows the trucks that actually run, so this says why a number there changed.
function shopNote(forecast, lane) {
  const visits = (forecast.shop ?? []).filter(v => v.home === lane.id);
  if (!visits.length) return '';
  return `<p class="shop-note">${visits.map(v => `No. ${no(v.id)} is in the shop tomorrow${v.cover ? ` · No. ${no(v.cover)} covers` : ' · no truck covers'}`).join('. ')}.</p>`;
}
// On a route sheet, tapping a slot for a truck based on this route sends it to Reserve.
// A truck covering for a workshop visit stays in Reserve; tapping it says so.
function carryBar(run, lane, removable, covers) {
  const unit = unitShort(lane.cargo);
  const gap = Math.max(0, laneTarget(lane, run).target - run.truckCapacity);
  const slots = run.trucks.map(t => {
    const label = `No. ${no(t.id)}: ${t.loaded}/${t.capacity} ${unit}`;
    const off = removable?.has(t.id);
    const covering = removable && covers?.get(t.id);
    const act = off ? ` data-act="unassign-truck" data-key="${t.id}" role="button" tabindex="0"`
      : covering ? ` data-act="cover-note" data-key="${t.id}/${covering}" role="button" tabindex="0"` : '';
    return `<span class="haul-slot${t.loaded < t.capacity ? ' partial' : ''}${t.loaded ? '' : ' empty'}${off ? ' removable' : ''}${covering ? ' covering' : ''}" style="flex-grow:${Math.max(1,t.capacity)}" title="${off ? 'Send to Reserve' : label}" aria-label="${off ? label + '. Send to Reserve' : label}"${act}>
      <i class="haul-fill" style="width:${t.capacity ? 100*t.loaded/t.capacity : 0}%"></i><em>#${no(t.id)} <b>${t.loaded}/${t.capacity}</b>${off ? `<span class="slot-x" aria-hidden="true">${icon('x')}</span>` : ''}</em></span>`;
  });
  if (!slots.length) slots.push(`<span class="haul-empty">${run.assigned ? 'No trucks available' : 'No trucks assigned'}</span>`);
  else if (gap) slots.push(`<span class="haul-gap" style="flex-grow:${gap}" title="Missing truck space">−${gap}</span>`);
  return `<span class="haul-manifest"><span class="haul-slots">${slots.join('')}</span></span>`;
}

function tidewayShare(state, forecast, id, cargo, ordered) {
  const account = state.nodes[id].tideway?.[cargo];
  if (!account || !(account.allotment || account.misses || account.bid || account.full)) return '';
  const route = forecast.rival?.routes.find(r => r.market === id && r.cargo === cargo);
  const booked = route?.booked ?? 0, total = ordered + booked;
  const yours = total ? 100 * ordered / total : 0;
  const losing = account.misses > 0;
  const streak = losing ? account.misses : account.full;
  const left = route && daysUntilTransfer(state, route);
  const target = losing ? (left == null ? null : streak + left) : account.opening ? 3 : 5;
  const filled = target && streak ? Math.max(1, Math.min(4, Math.floor(4 * streak / target))) : 0;
  const pips = streak ? `<div class="share-pips ${losing ? 'loss' : 'gain'}"><span aria-hidden="true">${'●'.repeat(filled)}${'○'.repeat(4-filled)}</span><small>${streak}${target ? '/'+target : ''} ${losing ? (target ? 'short days → share shifts to Tideway' : 'short days · transfer unavailable') : 'full days → wins share back'}</small></div>` : '';
  const trial = account.allotment ? `<div class="trial-bid">${button('trial', account.bid ? 'Withdraw trial' : 'Bid for a trial', id + '/' + cargo, 'control')}<small>${account.bid ? 'You carry 3 of Tideway’s pallets. Fill the whole order to win freight back.' : 'Carry 3 of Tideway’s pallets a day to win freight back.'}</small></div>` : '';
  return `<div class="tideway"><div class="share-split"><div><span>You <b>${ordered}</b></span><span><b>${booked}</b> Tideway</span></div><span class="share-track" aria-hidden="true"><i style="width:${yours}%"></i><i style="width:${total ? 100-yours : 0}%"></i></span></div>${pips}${trial}</div>`;
}

export function stationNow(state, forecast, id) {
  const cargos = MAP.imports[id] ? [MAP.imports[id].cargo] : isDepot(id) ? Object.keys(MAP.depots[id].limit) : MAP.producers[id] ? [MAP.producers[id].cargo] : [];
  if (!cargos.length) return '';
  return `<section class="station-now"><h3 class="sr-only">Current stock</h3><div class="silo-row" aria-label="Warehouse stock">${cargos.map(c => {
    const stock = state.nodes[id].stock[c], cap = warehouseCapacity(id,c);
    const label = `${bandName[c]}: ${stock} of ${cap} pallets`;
    return `<button type="button" class="silo stock-peek cargo-${c}" data-note="Current stock of ${CARGOS[c].noun} pallets" aria-label="${label}"><span class="silo-tank" aria-hidden="true"><i class="silo-fill" style="height:${cap ? 100*Math.min(stock,cap)/cap : 0}%"></i></span><b aria-hidden="true">${stock}<small>/${cap}</small></b></button>`;
  }).join('')}</div></section>`;
}

const idleRun = run => !run.quantity && !run.assigned && !run.remaining && (!run.blocked || run.blocked === 'unassigned');
// Route rows in a list, idle routes always last (otherwise in their usual order).
const routeRows = (routes, forecast, outbound) => [...routes]
  .sort((a, b) => Number(idleRun(forecast.lanes[a.id])) - Number(idleRun(forecast.lanes[b.id])))
  .map(l => routeRow(l, forecast, outbound)).join('');
function routeRow(lane, forecast, outbound) {
  const run = forecast.lanes[lane.id];
  const label = outbound ? 'To ' + townName[lane.to] : 'From ' + townName[lane.from];
  if (idleRun(run)) {
    return button('route', `<span class="route-head"><b>${label}</b><small>Idle</small></span>`, lane.id, 'route-row idle');
  }
  // The name opens the route; the trucks line opens truck assignment directly.
  return `<div class="route-row"><div class="route-head">${button('route', `<b>${label}</b>`, lane.id, 'route-link')}<span class="sr-only">Ordered &amp; On-hand</span>${routeTarget(lane, run)}</div><div class="load-open" data-act="assign-lane" data-key="${lane.id}" role="button" tabindex="0" aria-label="Assign trucks to ${label}, ${bandName[lane.cargo]}">${carryBar(run,lane)}</div></div>`;
}

// Each commodity card addresses its own simulation lane.
// On the route sheet the load area opens the assignment popup; inside that popup (sheet false)
// it is the drop target for truck chips, with no header actions.
export function routeLoadCargo(lane, forecast, { focused, content = '', sheet = true, removable }) {
  const run = forecast.lanes[lane.id];
  const focus = sheet ? button('focus-cargo',bandName[lane.cargo],lane.id,'band-focus',`aria-pressed="${focused}"`) : `<span class="band-name">${bandName[lane.cargo]}</span>`;
  const { to, cargo } = lane;
  const ordered = sheet && !isDepot(to) &&
    (cargo === 'beams' ? forecast.beams[to]?.ordered : forecast.demand[to]?.[cargo]);
  const order = ordered ? orderSummary(cargo, ordered, allLanes.filter(l =>
    l.to === to && l.cargo === cargo && forecast.lanes[l.id]), forecast) : '';
  const load = `<div class="route-head load-head"><b>Ordered &amp; On-hand:</b>${routeTarget(lane, run)}</div>${carryBar(run,lane,sheet && removable,new Map((forecast.shop ?? []).filter(v => v.home === lane.id && v.cover).map(v => [v.cover, v.id])))}${shopNote(forecast, lane)}`;
  const body = sheet
    ? `<div class="load-open" data-act="assign" data-key="${lane.id}" role="button" tabindex="0" aria-label="Assign trucks to ${bandName[lane.cargo]}">${load}</div>`
    : load;
  return `<section class="cargo-box cargo-${lane.cargo}${sheet ? '' : ' route-drop'}${focused?' focused':''}" data-lane="${lane.id}"><h4>${focus}${order}</h4>${content}${body}</section>`;
}
export function forecastBox(day,content,cls='',direction='') {
  return `<section class="forecast-box station-detail ${cls}"><h3>Day ${day}${direction ? ' '+direction : ''} forecast</h3>${content}</section>`;
}

// Expected, worked like a sum: the total, with production, storage and received listed under it
// on request. Only the parts that apply are listed; every part carries a plus sign.
function expectedSum(id, storage, ready) {
  const added = ready - storage;
  const producer = !isDepot(id);
  const parts = [
    ['Production', producer ? added : 0],
    ['Storage', storage],
    ['Receiving', producer ? 0 : added],
  ].filter(([, n]) => n > 0);
  if (!parts.length) parts.push(['Storage', storage]);
  // The total first; tapping it opens the parts beneath it, each as an added amount. The rule
  // closes the block, so it sits under the parts when they are open.
  return `<details class="sum expected-sum"><summary class="formline total"><span class="sum-label">Expected On-hand</span><b>${pallets(ready)}</b></summary><dl class="sum-parts">${parts.map(([label, n]) =>
    `<div class="formline part"><dt>${label}</dt><dd>+&nbsp;${pallets(n)}</dd></div>`).join('')}</dl></details>`;
}


// What the depot holds overnight, worked like a sum: what stays stored through loading, plus
// arrivals, less spoilage. The total shows first; tapping it opens the parts beneath it.
function storedSum(forecast, id, cargo, received, shipped) {
  const stored = forecast.closingStock?.[id]?.[cargo];
  if (stored == null) return '';
  const left = (forecast.loadingStock?.[id]?.[cargo] ?? 0) - shipped;
  const spoiled = left + received - stored;
  const parts = [['Storage', left], ['Receiving', received], ['Spoiled', -spoiled]].filter(([, n], i) => n || i === 0);
  return `<details class="sum expected-sum"><summary class="formline total"><span class="sum-label">Expected On-hand</span><b>${pallets(stored)}</b></summary><dl class="sum-parts">${parts.map(([label, n]) =>
    `<div class="formline part"><dt>${label}</dt><dd>${n < 0 ? '−' : '+'}&nbsp;${pallets(Math.abs(n))}</dd></div>`).join('')}</dl></details>`;
}

// The depot's next day: for each cargo, what it expects to hold and what it expects to send out,
// marked met or short.
export function depotNextDay(state, forecast, id) {
  const lanes = activeLanes(state);
  const [, next] = forecastWeek(state, 2);
  const total = routes => routes.reduce((n, l) => n + forecast.lanes[l.id].quantity, 0);
  const boxes = Object.keys(MAP.depots[id].limit).map(c => {
    const received = total(lanes.filter(l => l.to === id && l.cargo === c));
    const shipped = forecast.shipments.filter(s => s.from === id && s.cargo === c).reduce((sum, s) => sum + s.quantity, 0);
    const stored = forecast.closingStock?.[id]?.[c] ?? 0;
    const demand = Math.ceil(next.depotDemand[id]?.[c] ?? 0);
    const met = stored >= demand;
    const mark = met ? '<span class="order-mark ok" role="img" aria-label="Demand met">✓</span>'
      : '<span class="order-mark bad" role="img" aria-label="Demand short">✕</span>';
    const demandLine = `<div class="formline expected-demand"><dt>Expected Demand</dt><dd>${pallets(demand)}${mark}</dd></div>`;
    return cargoBox(c, storedSum(forecast, id, c, received, shipped) + `<dl class="sum">${demandLine}</dl>`);
  }).join('');
  return forecastBox(next.day, boxes, 'next-day');
}

function hubLeg(routes, forecast, outbound, footer = '') {
  return `<div class="hub-leg ${outbound ? 'out' : 'in'}"><div class="hub-leg-band">${outbound ? 'Outbound' : 'Inbound'}</div>
    ${routeCaption(routeRows(routes, forecast, outbound))}${footer}</div>`;
}

function orderSummary(cargo, ordered, routes, forecast) {
  const delivered = routes.reduce((sum, l) => sum + forecast.lanes[l.id].quantity, 0);
  const status = delivered < ordered
    ? '<span class="order-mark bad" role="img" aria-label="Order short">✕</span>'
    : '<span class="order-mark ok" role="img" aria-label="Order met">✓</span>';
  return `<span class="band-figure"><small>Ordered</small> ${cargoAmount(cargo, ordered)}<small class="fulfilled">· Fulfilled</small> ${cargoAmount(cargo, delivered)} ${status}</span>`;
}

function marketCargo(cargo, ordered, inbound, forecast, extra = '') {
  const routes = inbound.filter(l => l.cargo === cargo);
  const order = orderSummary(cargo, ordered, routes, forecast);
  return cargoBox(cargo, routeCaption(routeRows(routes, forecast, false)) + extra, order);
}

export function stationDetails(state,forecast,id) {
  const lanes = activeLanes(state);
  const node = state.nodes[id];
  const ready = cargo => forecast.loadingStock?.[id]?.[cargo] ?? node.stock[cargo];
  const outbound = lanes.filter(l => l.from === id);
  const inbound = lanes.filter(l => l.to === id);
  const market = Boolean(forecast.demand[id]) && !isDepot(id);
  const day = forecast.day;

  if (isDepot(id)) {
    return Object.keys(MAP.depots[id].limit).map(c => {
      const arrivals = inbound.filter(l => l.cargo === c), departures = outbound.filter(l => l.cargo === c);
      const total = routes => routes.reduce((n,l) => n+forecast.lanes[l.id].quantity,0);
      return cargoBox(c, hubLeg(departures, forecast, true) + hubLeg(arrivals, forecast, false));
    }).join('');
  }

  // Dispatch: stock that leaves here. Made cargos (beams) draw on their source, so they sit in its box.
  let supplyBox = '';
  if (!market || MAP.producers[id]) {
    const cargo = MAP.producers[id]?.cargo ?? 'materials';
    const routes = outbound.filter(l => l.cargo === cargo || CARGOS[l.cargo].madeFrom === cargo);
    supplyBox = cargoBox(cargo, expectedSum(id, node.stock[cargo], ready(cargo)) +
      routeCaption(routeRows(routes, forecast, true)));
  }

  if (!market) return supplyBox;
  const receivingBoxes = Object.entries(forecast.demand[id]).filter(([, v]) => v).map(([c, v]) => {
    const minimum = c === 'heatingFuel' && regionOf(id).operatingFuel?.[id];
    const operating = minimum ? `<p>Daily operating fuel: at least ${pallets(minimum)}.</p>` : '';
    return marketCargo(c, v, inbound, forecast, operating + tidewayShare(state, forecast, id, c, v));
  }).join('');
  const beamOrder = forecast.beams[id]?.ordered;
  const beams = beamOrder ? marketCargo('beams', beamOrder, inbound, forecast) : '';
  const receivingExtra = (node.terms === 'paused' ? '<strong>Orders paused</strong>' : '') +
    state.contracts.filter(c => c.nodeId === id && c.status === 'active').map(c => `<small>Booking due in ${c.dueDay - state.day} ${c.dueDay - state.day === 1 ? 'day' : 'days'}</small>`).join('');

  const port = forecast.imports[id];
  let importBox = '';
  if (port) {
    const rows = line => `<div class="formline part"><dt>${line[0]}</dt><dd>${pallets(line[1])}</dd></div>`;
    const balance = [['Imported', port.imported], ['Used locally', port.used], ['Available for pickup', ready(port.cargo)]];
    importBox = cargoBox(port.cargo, `<dl class="sum">${balance.map(rows).join('')}</dl>`
      + (port.blocked ? '<p>River frozen · imports suspended</p>' : '')
      + routeCaption(routeRows(outbound.filter(l => l.cargo === port.cargo), forecast, true)));
  }
  return supplyBox + importBox + receivingBoxes + beams + receivingExtra;
}
export { atlas, marker, shortageAlert };
