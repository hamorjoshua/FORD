import { currentThreat } from '../threats.js';
import { decisionLens } from './planning.js';
import {
  REGIONS, DISRUPTIONS, networkNotices,
  FAIRHAVEN_COST,
  FAIRHAVEN_DAY,
  TRUCK_TYPES,
  allLanes,
  forecastDay,
  acceptContract,
  projectBooking,
  contractPallets,
  truckLane,
  reliefLot,
  RELIEF_PRICE,
  buyReliefFood,
  FINALE,
} from '../sim.js';
import { SITES, siteOpen } from '../growth.js';
import { icon } from '../icons.js';
import { button, cargoName, money, names, no, short } from './paper.js';

export const line = (label, value) => `<div class="formline"><dt>${label}</dt><dd>${value}</dd></div>`;
const status = { active: 'In force', completed: 'Fulfilled', failed: 'Missed deadline' };
const orderTitle = (order) =>
  order.nodeId === 'garrison' ? 'Convoy requisition' : order.kind === 'rush'
    ? 'Bridge crew booking'
    : order.kind === 'surplus'
      ? 'Chapelton fair'
      : cargoName[order.cargo] + ' order';

export function mail(state) {
  const orders = [...state.offers, ...state.contracts].map((order) => ({
    id: order.id,
    title: names[order.nodeId],
    note: status[order.status] ?? orderTitle(order),
    order,
  }));
  const files = REGIONS.filter(r => state.regionOffers?.[r.id] && !state.nodes[r.nodes[0].id])
    .map(region => ({ id: 'region-' + region.id, title: region.name, note: 'Territory invitation', region }));
  for (const notice of networkNotices(state)) {
    const info = DISRUPTIONS[notice.kind];
    if (info.region) files.push({
      id: notice.kind + '-' + notice.announced, title: info.name, notice,
      note: state.day < notice.start ? 'Advance notice' : 'Active disruption',
    });
  }
  const threat = currentThreat(state);
  if (threat) files.unshift({
    id: threat.id + '-' + threat.issued, title: names[threat.node], threat,
    note: threat.escalation ? 'Emergency increase' : state.day < threat.start ? 'Supply warning' : 'Temporary requisition',
  });
  if (state.day >= FAIRHAVEN_DAY || state.nodes.fairhaven)
    files.push({
      id: 'fairhaven',
      title: 'Fairhaven Foods',
      note: state.nodes.fairhaven ? 'Filed agreement' : 'Carrier agreement',
    });
  for (const [id, site] of Object.entries(SITES)) {
    if (!siteOpen(state, id) && state.growth?.offers[id])
      files.push({ id, title: site.letter?.sender ?? site.node?.name ?? site.name, note: site.letter?.note ?? 'Route invitation' });
  }
  if (reliefLot(state)) files.push({ id: 'relief', title: 'Crossroads Wholesale', note: 'Emergency food lot' });
  const finale = state.finale?.completed && { id: 'finale', title: 'Office of Transport', note: state.finale.filed ? 'Filed report' : 'Final report' };
  if (finale && !state.finale.filed) files.unshift(finale);
  else if (finale) files.push(finale);
  return [
    ...files.filter((f) => !f.note.startsWith('Filed')),
    ...orders,
    ...files.filter((f) => f.note.startsWith('Filed')),
  ];
}

function vehicle(state, id) {
  const t = state.fleet.find((t) => t.id === id);
  const lane = allLanes.find((l) => l.id === truckLane(state, id));
  return (
    button(
      'donor',
      `No. ${no(id)} · ${TRUCK_TYPES[t.type].label} ${icon('chevron-right')}`,
      '',
      'entry-button',
      `aria-label="Change nominated truck ${id}, ${lane ? short[lane.from] + ' to ' + short[lane.to] : 'idle'}"`,
    ) +
    `<small class="donor-origin">${lane ? short[lane.from] + ' → ' + short[lane.to] : 'Idle reserve'}</small>`
  );
}
function letter(ref, sender, address, body, fields, footer) {
  const heading = `<h2>${sender}</h2>`;
  return `<article class="letter paper"><div class="letter-ref"><span>${ref}</span><span>${address}</span></div>
    <div class="letterhead">${heading}</div>${body}
    <dl class="terms">${fields}</dl>${footer}</article>`;
}
function regional(state, file, donor, first) {
  const fair = file.id === 'fairhaven';
  const site = SITES[file.id];
  const cost = fair ? FAIRHAVEN_COST : site.cost;
  const signed = fair && state.nodes.fairhaven;
  const record = state.fairhavenAgreement;
  const day = record?.day ?? state.history.find((e) => e.title === 'Fairhaven Foods signs with Cedar')?.day;
  const from = fair ? 'Cedar' : short[site.lane.from];
  const descriptor = signed ? 'Filed copy' : 'Carrier agreement';
  const content = fair
    ? 'We offer a standing route for fresh food from Cedar Farms. Deliveries shall run direct to Fairhaven, beginning the day after signature.'
    : site.terms;
  const nominated = signed ? (record ? 'No. ' + no(record.truck) : 'See lane roster') : vehicle(state, donor);
  const fields =
    line('Distance', (fair ? 47 : site.lane.km) + ' km') +
    line('Opening cost', money(cost)) +
    line('Vehicle', nominated);
  const priority = !fair
    ? button(
        'first',
        (first ? '✓ ' : '') + 'Give new lane first dispatch',
        '',
        'quiet',
        `aria-pressed="${first}"`,
      )
    : '';
  const signature = fair ? '<div><b>A. Green</b><small>Buyer, Fairhaven Foods</small></div>' : '';
  const impression = signed
    ? `<div class="impression" role="status"><b>Accepted</b><span>${day ? 'Dispatch · Day ' + day : 'Standing agreement'}</span></div>`
    : '';
  const foot =
    `${priority}<div class="signatures">${signature}${impression}</div>` +
    (signed
      ? `<footer class="filed">${icon('check')} Carrier’s copy${day ? ' · opens Day ' + (day + 1) : ''}</footer>`
      : `<footer class="sign-actions">${button('comparison', '7-day outlook', '', 'quiet')}${button(fair ? 'sign' : 'open-site', 'Sign · '+money(cost), file.id, 'stamp', state.cash < cost ? 'disabled' : '')}</footer>`);
  return letter(
    descriptor,
    file.title,
    from + ' / ' + short[fair ? file.id : site.node?.id ?? site.lane.to],
    `<div class="salute"><span>To the carrier</span><span>Day ${signed ? (day ?? '—') : state.day}</span></div><p>${content}</p>`,
    fields,
    foot,
  );
}
// Projecting a booking runs several days of the simulation, so keep each answer per game state.
const outlooks = new WeakMap();
function bookingOutlook(state, plan, id) {
  if (!outlooks.has(state)) outlooks.set(state, new Map());
  const known = outlooks.get(state);
  if (!known.has(id)) known.set(id, projectBooking(plan, id));
  return known.get(id);
}
function booking(state, order) {
  const open = order.status === 'open';
  const rush = order.kind === 'rush',
    surplus = order.kind === 'surplus';
  const term = rush
    ? 'Carry the full consignment on any one operating day by the deadline.'
    : surplus
      ? 'Fill Chapelton’s regular food order first. Only the extra fair deliveries count toward this booking.'
      : 'Deliver the stated quantity by the due day to earn the completion bonus.';
  const plan = open ? acceptContract(state, order.id) : state;
  const due = contractPallets(forecastDay(plan), order);
  const lane = order.nodeId === 'garrison' ? 'dump-east-garrison-ammunition' : surplus ? 'cedar-lakeside' : 'crossroads-' + order.nodeId + '-' + order.cargo;
  const base=decisionLens(state), candidate=decisionLens(plan);
  // Wait against accept, two days out, as a small table: the accept column is the one in bold.
  const dp=candidate.pallets-base.pallets, dprof=candidate.profit-base.profit;
  // Only when accepting changes the next two days (fair and bridge bookings add orders); a plain
  // order is delivered by the same trucks either way.
  const compare = open && (dp || dprof) ? `<table class="compare"><thead><tr><th>If you accept · next two days</th><th>Wait</th><th>Accept</th><th>Δ</th></tr></thead><tbody>
    <tr><td>Pallets delivered</td><td>${base.pallets}</td><td><b>${candidate.pallets}</b></td><td class="${dp>=0?'pos':'neg'}">${dp>0?'+':''}${dp} plt</td></tr>
    <tr><td>Operating profit</td><td>${money(base.profit)}</td><td><b>${money(candidate.profit)}</b></td><td class="${dprof>=0?'pos':'neg'}">${dprof>0?'+':''}${money(dprof)}</td></tr></tbody></table>` : '';
  // Whether today's dispatch meets the booking by its deadline, so a short one is clear before accepting.
  const outcome = open || order.status === 'active' ? bookingOutlook(state, plan, order.id) : null;
  // The verdict leads the letter: will the trucks as they stand meet it, and if not, which road needs a truck.
  const road = allLanes.find(l => l.id === lane);
  const roadName = road ? 'the ' + short[road.from] + '–' + short[road.to] + ' road' : 'the route';
  const reach = (got, of) => rush ? `Your best day reaches ${got} of ${of} pallets` : got === of ? `All ${of} pallets arrive` : `Only ${got} of ${of} pallets arrive`;
  const outlook = !outcome ? '' : outcome.met
    ? `<p class="verdict on-track"><b>${open ? 'Your trucks will make it.' : 'On track.'}</b> ${reach(outcome.quantity, outcome.quantity)} by Day ${order.dueDay} at today’s dispatch.${open ? ' Accepting earns ' + money(order.reward) + '.' : ''}</p>`
    : `<p class="verdict short"><b>${outcome.quantity - outcome.delivered} pallets short.</b> ${reach(outcome.delivered, outcome.quantity)} by Day ${order.dueDay} at today’s dispatch. Add a truck to ${roadName}${open ? ' before accepting' : ''}, or the booking costs ${money(order.penalty)}.</p>`;
  const fields =
    line(rush ? 'One-day target' : 'Order', order.quantity + ' pallets') +
    line('Due by', 'Day ' + order.dueDay) +
    line('Completion bonus', money(order.reward)) +
    line('Missed deadline', money(-order.penalty)) +
    line(
      open ? 'Offer expires' : 'Delivered',
      open ? 'Day ' + order.expiresDay : (order.delivered ?? 0) + ' / ' + order.quantity,
    );
  const foot = `<footer class="sign-actions${state.lanes[lane] && open ? ' pair' : ''}">${state.lanes[lane] ? button('route', 'Review route', lane, 'quiet') : ''}${open ? button('accept', 'Accept', order.id, 'stamp') : `<strong class="status-mark">${status[order.status]}</strong>`}</footer>`;
  return letter(
    orderTitle(order),
    names[order.nodeId],
    'Freight booking',
    `${outlook}<p>${term}</p>${open || order.status === 'active' ? `<p class="forecast-note">Tomorrow · ${due} ${surplus ? 'extra ' : ''}pallets forecast.</p>` : ''}${compare}`,
    fields,
    foot,
  );
}
function finalReport(state) {
  const done = state.finale.completed;
  const pct = (v) => Math.round(100 * v) + '%';
  const [gold, silver] = FINALE.grades;
  const fields = REGIONS.map((r) => line(r.name + ' · orders filled', pct(done.service.regions[r.id]))).join('') +
    line(REGIONS.at(-1).name + ' · critical orders', pct(done.service.critical)) +
    line('Cash at completion', money(done.cash)) + line('Fleet', done.trucks + ' trucks');
  const foot = `<div class="signatures"><div><b>Director of Transport</b><small>Office of Transport</small></div><div class="impression" role="status"><b>${done.grade}</b><span>Completed · Day ${done.day}</span></div></div>` +
    (state.finale.filed
      ? `<footer class="filed">${icon('check')} Contract complete · Day ${done.day}</footer>`
      : `<footer class="sign-actions pair">${button('new-game', 'New game', '', 'quiet')}${button('finale-continue', 'Keep running', '', 'stamp')}</footer>`);
  return letter('Final report', 'Office of Transport', 'Contract complete',
    `<div class="salute"><span>To the carrier</span><span>Day ${done.day}</span></div>` +
    `<p>For ${FINALE.window} days your company kept ${REGIONS.map((r) => r.name.replace(/^The /, 'the ')).join(', ').replace(/, ([^,]*)$/, ' and $1')} supplied. The Office of Transport closes its requisition with thanks.</p>` +
    `<p>Contracts completed by day ${gold[1]} are graded gold and by day ${silver[1]} silver. Yours was completed on day ${done.day}. The company can keep running, and its routes stay open.</p>`,
    fields, foot);
}
export function correspondence(state, file, donor, first) {
  const files = mail(state);
  let body =
    '<div class="empty-mail"><h2>Tray empty</h2><p>New customer offers arrive as operating days pass.</p></div>';
  if (file?.order) body = booking(state, file.order);
  else if (file?.notice) {
    const { kind, announced, start, end } = file.notice;
    const info = DISRUPTIONS[kind];
    const id = info.supplier ?? info.closedDepot ?? info.depot;
    body = letter(file.note, file.title, 'Regional dispatch',
      '<p>' + info.detail + '</p><p>' + info.advice + '</p>',
      line('Issued', 'Day ' + announced) + line('In effect', 'Days ' + start + '–' + end),
      button('town', 'Open ' + short[id], id, 'control'));
  }
  else if (file?.threat) {
    const t = file.threat;
    const route = t.outbreak ? 'Stage medicine at West Dump from Railhead, then deliver to Millbrook.'
      : 'Pair this delivery with a pickup from ' + file.title + ' to Railhead. The return job ends automatically after the last delivery.';
    const risk = t.outbreak ? 'The outbreak will increase demand if deliveries fall short.'
      : 'Two missed deliveries can close the road and cost the supplier a quarter of its stored stock.';
    const pressure = t.pressure ? '<p>Fort Ash received less than 85% of its ammunition for three days. This order starts sooner and runs two extra days.</p>' : '';
    body = letter(file.note, file.title, 'Office of Transport',
      `<p>Send ${t.daily} pallets of ${cargoName[t.cargo].toLowerCase()} daily on ${t.roadName}. ${route}</p><p>${risk}</p>${pressure}`,
      line('Issued', 'Day ' + t.issued) + line('Delivery window', 'Days ' + t.start + '–' + t.end) +
      line('Recommended truck', t.truck),
      state.lanes[t.lane] ? button('route', 'Open ' + t.roadName, t.lane, 'control') : '<p>Assign trucks on day ' + (t.start - 1) + '.</p>');
  }
  else if (file?.region) {
    const { id, unlock, name } = file.region;
    const front = id === 'front';
    body = letter(front ? 'Government requisition' : 'Territory invitation', name,
      front ? 'Office of Transport' : 'Summit Depot',
      front ? '<p>Your company is requisitioned to move supplies from the rear railhead. Keep the forward dumps stocked for Fort Ash, the field hospital and Millbrook civilians. The Office pays 85% of the listed freight rate. Each day we split the $150 retainer equally among ammunition and medicine orders, including temporary requisitions. Fill an order in full to earn its share.</p>'
        : '<p>Winter freight is piling up at Summit and Hollow. We invite your company to operate both depots and keep the northern towns supplied through the pass. Every northern town and supplier except Pass Oilworks needs heating fuel each day. Load it for the return trip after Pinecrest delivers food to Summit or Ridge Mill delivers materials to Hollow. On State Route 8, take food for the crews or materials for repairs to Pass Oilworks and bring heating fuel back to Summit. On US 2, trucks delivering food to Hollow can collect fuel there for Summit. Assign the same truck in both directions on the road sheet.</p>',
      line('Issued', 'Day ' + state.regionOffers[id]) + line('Opening cost', money(unlock.cost)),
      '<footer class="sign-actions">' + button('open-region', 'Open ' + name + ' · ' + money(unlock.cost), id, 'stamp', state.cash < unlock.cost ? 'disabled' : '') + '</footer>');
  }
  else if (file?.id === 'relief') {
    const lot = reliefLot(state);
    const proposal = buyReliefFood(state);
    const before = forecastDay(state);
    const after = proposal === state ? null : forecastDay(proposal);
    const estimate = after ? line('Food due tomorrow', before.delivered.food + ' → <b>' + after.delivered.food + ' pallets</b>') +
      line('Closing cash', money(state.cash + before.profit) + ' → <b>' + money(proposal.cash + after.profit) + '</b>') : '';

    body = letter(
      'Wholesale offer',
      file.title,
      'Depot delivery',
      '<p>One food lot is available for immediate delivery to Crossroads during the harvest shortage.</p>',
      line('Quantity', lot + ' pallets') + line('Price', money(lot * RELIEF_PRICE)) + estimate,
      `<footer class="sign-actions">${button('relief', 'Buy food · '+money(lot*RELIEF_PRICE), '', 'stamp', proposal === state ? 'disabled' : '')}</footer>`,
    );
  } else if (file?.id === 'finale') body = finalReport(state);
  else if (file) body = regional(state, file, donor, first);
  const index=files.findIndex(f=>f.id===file?.id);
  const turn=(direction,label) => {
    const target=files[index+direction];
    return button('read',label,target?.id??'','frame-button',target?'':'disabled');
  };
  return `<main class="contract-page"><div class="tray-head"><h1 class="sr-only">Letters</h1>
    <div class="letter-nav">${turn(-1,'‹ Prev')}${button('tray','Tray · '+files.length,'','frame-button tray-button')}${turn(1,'Next ›')}</div></div><div class="letter-well">${body}</div></main>`;
}
