import front from './maps/front.js';

// An independent draw stream keeps the Valley weather and incident sequence unchanged.
function draw(campaign, count) {
  campaign.seed = (Math.imul(campaign.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor(campaign.seed / 4294967296 * count);
}

export function startCampaign(day, seed) {
  const campaign = { seed: seed ^ day, index: 0, poorDays: 0 };
  campaign.next = day + 13 + draw(campaign, 3);
  return campaign;
}

export function currentThreat(state) {
  const job = state.frontCampaign?.job;
  if (!job) return null;
  return { ...front.threats.find(t => t.id === job.id), ...job };
}

// Orders and the assignment screen use the same lane, opened on the evening
// before the first shipment. The final report still records its last delivery.
export function activeThreat(state) {
  const threat = currentThreat(state);
  return threat && state.lanes[threat.lane] ? threat : null;
}

export function prepareRaid(state, event) {
  const need = activeThreat(state);
  if (!need) return;
  const { node, road, lane, roadName } = need;
  const report = state.report;
  report.threat = need;
  if (need.output && (node === 'stores' || node === 'dispensary' || need.missed)) {
    report.outputFactors[node] = need.closed && need.escalation && node !== 'convoy-yard' ? 0 : need.output;
  }
  if (need.outbreak) return;
  const job = state.frontCampaign.job;
  if (!job.closed && !job.reopen && draw(state.frontCampaign, 6) === 0) job.closed = 1;
  job.reopen = false;
  if (!job.closed) return;
  const reason = roadName + ' closed by a raid through day ' + (state.day + job.closed - 1) + '.';
  report.closedRoads[road] = report.closedRoads[lane] = reason;
  report.threat.closed = job.closed;
  if (--job.closed === 0) job.reopen = true;
  event(state, 'operations', front.short[node] + ' raid', reason, node, road);
}

function releaseTrucks(state, need, event) {
  const { lane, node } = need;
  for (const assignment of Object.values(state.lanes)) {
    for (const [id, target] of Object.entries(assignment.returns ?? {})) {
      if (target !== lane) continue;
      delete assignment.returns[id];
      event(state, 'operations', 'No. ' + id + ' return job ended', front.short[node] + ' no longer needs this delivery.', node);
    }
  }
  const assignment = state.lanes[lane];
  for (const id of assignment.ids) {
    const home = state.lanes[assignment.returns?.[id]];
    if (home) {
      home.ids.push(id);
      home.trucks = home.ids.length;
    }
    event(state, 'operations', 'No. ' + id + ' temporary job ended',
      home ? 'The return trip is now the main route.' : 'Truck returned to Reserve.', node);
  }
  delete state.lanes[lane];
  if (state.priority === lane) state.priority = null;
  if (state.serviceLane === lane) state.serviceLane = null;
  state.nodes[node].demand[need.cargo] = 0;
}

export function reviewThreats(state, event) {
  const campaign = state.frontCampaign;
  if (!campaign) return;
  const { day, report } = state;
  const { marketDeliveries, orders } = report;
  const poor = marketDeliveries.garrison.ammunition < 0.85 * orders.garrison.ammunition;
  campaign.poorDays = poor ? campaign.poorDays + 1 : 0;
  const pressure = campaign.poorDays >= 3;
  if (!campaign.job) {
    if (day < campaign.next - (pressure ? 3 : 0)) return;
    const need = front.threats[campaign.index];
    const start = day + 3;
    const end = start + 7 + draw(campaign, 5) + (pressure ? 2 : 0);
    campaign.job = { id: need.id, issued: day, start, end, daily: need.daily, missed: 0, closed: 0, pressure };
    event(state, 'operations', front.short[need.node] + ' supply notice',
      'New orders on ' + need.roadName + ' from day ' + start + '. See Letters.', need.node);
    return;
  }
  const job = campaign.job;
  const need = currentThreat(state);
  if (day === job.start - 1) {
    state.lanes[need.lane] = { ids: [], trucks: 0 };
    event(state, 'operations', front.short[need.node] + ' needs supplies tomorrow',
      need.roadName + ' is ready for assignment.', need.node, need.lane);
  }
  if (day < job.start) return;
  const { node, cargo } = need;
  const delivered = marketDeliveries[node][cargo];
  const name = front.short[node];
  // A closed road gives no opportunity to supply the order. Never chain
  // mandatory closures into another automatic failure.
  if (report.lanes[need.lane].blocked !== 'closed') {
    job.missed = delivered < job.daily ? job.missed + 1 : 0;
    if (job.missed >= 2 && day < job.end && !(need.outbreak && job.escalation)) {
      job.escalation = true;
      job.daily = need.escalated;
      job.missed = 0;
      let detail = 'Two missed deliveries. Tomorrow’s order is ' + job.daily + ' pallets.';
      if (!need.outbreak) {
        job.closed = Math.min(2, job.end - day);
        const product = front.producers[node].cargo;
        const stock = state.nodes[node].stock;
        const lost = Math.ceil(stock[product] / 4);
        stock[product] -= lost;
        report.threat.loss = { cargo: product, quantity: lost };
        detail += ' ' + need.roadName + ' closes for ' + job.closed + (job.closed === 1 ? ' day. ' : ' days. ') + lost + ' pallets lost.';
      }
      report.threat.warning = detail;
      event(state, 'operations', name + (need.escalation ? ' hit by another raid' : ' emergency escalates'), detail, node);
    }
  }
  if (day < job.end) return;
  releaseTrucks(state, need, event);
  event(state, 'operations', name + ' temporary orders ended', need.roadName + ' returns to regular service.', node);
  campaign.index = (campaign.index + 1) % front.threats.length;
  campaign.next = day + 6 + draw(campaign, 4);
  delete campaign.job;
}
