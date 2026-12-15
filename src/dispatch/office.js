import { FAIRHAVEN_COST, roster, advanceDay, DISRUPTIONS, networkNotices, DEPOT_IDS, REGIONS, FINALE, finaleService } from '../sim.js';

import { wearKm } from '../upkeep.js';
import { money, short, button } from './paper.js';

export function goals(state) {
  const g = state.growth ?? {};
  const bar = (label, value, target) => `<label>${label} <b>${value.toLocaleString()}/${target.toLocaleString()}</b><progress value="${value}" max="${target}"></progress></label>`;
  return [['fairhaven','Fairhaven Foods',bar('Operating day',state.day,8)+bar('Signing funds',state.cash,FAIRHAVEN_COST)],
    ['quarry','Slate Quarry',bar('Steelworks collections',g.mill??0,230)+bar('Chapelton service days',g.lakeService??0,3)],
    ['westbank','Westbank',bar('Regional materials',g.regional??0,620)+bar('Chapelton confidence',state.nodes.lakeside.reputation,65)+(g.offers?.westbank?bar('Tideway samples',g.samples??0,3):'')]]
    .map(([id,name,fields])=>`<article class="goal${state.nodes[id]?' open':''}"><h3>${name}</h3>${state.nodes[id]?'<span class="status-pill">Open for dispatch</span>':fields}${!state.nodes[id] && (id==='fairhaven'?state.day>=8:g.offers?.[id])?button('read','Review invitation',id,'control'):''}</article>`).join('') +
    regionGoals(state) + finaleGoal(state);
}
const inline = name => name.replace(/^The /, 'the ');
const regionOpen = (state, region) => Boolean(state.nodes[region.nodes[0].id]);
function regionGoals(state) {
  return REGIONS.slice(1).filter(r => r.unlock).map((r, i) => {
    const prior = REGIONS[i];
    const open = regionOpen(state, r);
    const fields = !regionOpen(state, prior) ? `<label>Open ${inline(prior.name)} first</label>`
      : state.regionOffers?.[r.id] ? '' : `<label>Closing cash <b>${money(state.cash)}/${money(r.unlock.cash)}</b><progress value="${Math.max(0, state.cash)}" max="${r.unlock.cash}"></progress></label>`;
    const action = !open && state.regionOffers?.[r.id] ? button('read','Review invitation','region-'+r.id,'control') : '';
    return `<article class="goal${open?' open':''}"><h3>${r.name}</h3>${open?'<span class="status-pill">Open for dispatch</span>':fields}${action}</article>`;
  }).join('');
}
const percent = v => Math.round(100 * v) + '%';
// The rolling service figures for the final contract, weakest first, with the target each must reach.
export function finaleMeasures(state) {
  const service = finaleService(state);
  return [...REGIONS.map(r => ({ label: r.name + ' orders filled', short: r.name.replace(/^The /, ''), value: service.regions[r.id], target: FINALE.fill })),
    { label: REGIONS.at(-1).name + ' critical orders', short: 'Critical', value: service.critical, target: FINALE.critical }];
}
function finaleGoal(state) {
  if (REGIONS.length < 2) return '';
  const done = state.finale?.completed;
  const head = '<h3>Final contract</h3>';
  if (done) return `<article class="goal open">${head}<span class="status-pill">${done.grade} · Day ${done.day}</span>${button('read','Read the final report','finale','control')}</article>`;
  const grades = `<label>Gold by day ${FINALE.grades[0][1]} · Silver by day ${FINALE.grades[1][1]} · Bronze after</label>`;
  if (!regionOpen(state, REGIONS.at(-1))) return `<article class="goal">${head}<label>Opens with ${inline(REGIONS.at(-1).name)}. Then hold service in every region for ${FINALE.window} days.</label>${grades}</article>`;
  const days = finaleService(state).days;
  const bars = finaleMeasures(state).map(m => `<label>${m.label} <b>${percent(m.value)} / ${percent(m.target)}</b><progress value="${Math.min(m.value, m.target)}" max="${m.target}"></progress></label>`).join('');
  return `<article class="goal">${head}<label>Last ${FINALE.window} days <b>${days}/${FINALE.window} counted</b></label>${bars}${grades}</article>`;
}
const outlookCache = new WeakMap();
export function contracts(state) {
  if (outlookCache.has(state)) return outlookCache.get(state);
  const active = state.contracts.filter(c => c.status === 'active');
  let projected = state;
  const resolved = new Map();
  const lastDeadline = Math.max(state.day, ...active.map(c => c.dueDay));
  while (projected.day < lastDeadline && resolved.size < active.length) {
    projected = advanceDay(projected, { breakdownRoll: () => 1 });
    for (const c of projected.contracts) {
      if (c.status !== 'active' && active.some(order => order.id === c.id)) resolved.set(c.id, c.status);
    }
  }
  const result = active.map(c => ({...c, outlook: resolved.get(c.id) === 'completed' ?
    'On track' : c.dueDay <= state.day + 1 ? 'Will miss' : 'At risk'}));
  outlookCache.set(state,result);
  return result;
}
export function commitments(state) {
  const cards=contracts(state).map(c=>button('read',short[c.nodeId]+' · '+(c.quantity-c.delivered)+' left · '+(c.dueDay-state.day)+'d · '+c.outlook,c.id));
  for (const [id,node] of Object.entries(state.nodes)) {
    for (const [cargo,account] of Object.entries(node.tideway ?? {})) {
      const streak = Math.max(account.misses,account.full);
      if (streak >= 2) cards.push(button('town',short[id]+' · '+cargo+' · '+streak+
        (account.misses?' short days':' trial days'),id));
    }
  }
  const growth = state.growth ?? {};
  let next = '';
  if (!state.nodes.fairhaven) next = 'Fairhaven · '+(state.day<8?'day 8':money(FAIRHAVEN_COST));
  else if (!state.nodes.quarry) {
    const needs = (growth.mill??0) < 230 ? (growth.mill??0)+'/230 collected' : (growth.lakeService??0)+'/3 service days';
    next = 'Quarry · '+(growth.offers?.quarry?'invitation ready':needs);
  } else if (!state.nodes.westbank) {
    const needs = (growth.regional??0) < 620 ? (growth.regional??0)+'/620 materials' : state.nodes.lakeside.reputation+'/65 confidence';
    next = 'Westbank · '+(growth.offers?.westbank?'invitation ready':needs);
  }
  if(next) cards.push(button('goals',next));
  if (REGIONS.length > 1 && regionOpen(state, REGIONS.at(-1))) {
    const done = state.finale?.completed;
    const days = finaleService(state).days;
    const weakest = finaleMeasures(state).filter(m => m.value < m.target).sort((a, b) => a.value / a.target - b.value / b.target)[0];
    cards.push(done ? button('read', 'Final contract · '+done.grade+' · read the report', 'finale')
      : button('goals', 'Final contract · ' + (days < FINALE.window ? days+'/'+FINALE.window+' days counted' : weakest ? weakest.short+' '+percent(weakest.value)+' of '+percent(weakest.target) : 'on target')));
  }
  return cards.length?`<div class="board-commitments">${cards.join('')}</div>`:'';
}
export const memos = [
  ['stock','Overnight staging','Freight collected today stays in the depot bins until the next dispatch. Compare both days before moving a supply truck.',(s,f)=>f.shortage.some(g=>DEPOT_IDS.reduce((n,id)=>n+(s.nodes[id]?.stock[g.cargo]??0),0)<g.quantity)],
  ['priority','First dispatch','Depots supply downstream depots first, then share stock by order size within each priority group. First dispatch gives a route earlier access to the loading crew without changing its stock allocation.',(s,f)=>Object.values(f.lanes).some(l=>l.blocked==='crew'||l.blocked==='stock')],
  ['rain','Wet roads','Rain takes two spaces per truck. Check each load before promising the balance.',(s,f)=>s.day>1&&f.weather==='rain'],
  ['ice','Long food runs','Ice takes space on long food runs. Refrigerated bodies keep their food capacity.',(s,f)=>Object.values(f.lanes).some(l=>l.longHaulIce&&l.dispatched)],
  ['wear','Workshop call','Wear starts raising breakdown risk at 5,400 km. An overhaul costs one shop day.',s=>s.fleet.some(t=>wearKm(t)>=4400)],
  ['incident','Notice from the road office','Check the start and end days. A direct road can bypass a depot restriction.',s=>networkNotices(s).length],
  ['beams','Construction docket','A beam occupies eight pallet spaces and travels by flatbed from Steelworks.',(s,f)=>Object.values(f.beams).some(b=>b.ordered)],
  ['rival','Tideway account review','Repeated short deliveries can transfer part of the order to Tideway. A trial can earn it back.',s=>Object.values(s.nodes).some(n=>Object.values(n.tideway??{}).some(a=>a.misses>=3))],
  ['season','Seasonal order book','The regional cycle lasts six weeks. Read Market service to compare the next week with this one.',s=>s.day>=30],
];
export function interruption(state,f) {
  if(state.finale?.completed?.day===state.day) return {level:'stop',text:'Contract complete · '+state.finale.completed.grade+' grade. Read the final report in Letters.'};
  const breakdown=state.report.events.find(e=>e.title.includes('broke down'));
  const closure=networkNotices(state).find(n=>{
    const d=DISRUPTIONS[n.kind];
    return n.start===state.day+1 && (d.lane || d.closes || d.closedDepot);
  });
  const miss=contracts(state).find(c=>c.outlook==='Will miss');
  const transfer=f.events.find(e=>/to Tideway/i.test(e.title));
  const stop=breakdown?.title || (closure&&DISRUPTIONS[closure.kind].name+' starts tomorrow') || (miss&&short[miss.nodeId]+' booking will miss tomorrow') || transfer?.title;
  if(stop) return {level:'stop',text:stop};
  const atRisk=state.fleet.find(t=>wearKm(t)>=5400 && state.report.lanes &&
    Object.values(state.report.lanes).some(l=>l.drivers.includes(t.id)) &&
    state.report.breakdownRisks[t.id]===undefined);
  if(atRisk) return {level:'notice',text:'No. '+atRisk.id+' reached risk wear · '+(wearKm(atRisk)>=7000?35:15)+'% breakdown chance a day. Review the workshop.'};
  const roadNotice=networkNotices(state).find(n=>n.announced===state.day);
  if(roadNotice) return {level:'notice',text:DISRUPTIONS[roadNotice.kind].name+' · days '+roadNotice.start+'–'+roadNotice.end};
  const event=state.report.events.find(e=>/offer|invite|invites|notice|risk|seeks/i.test(e.title));
  if(event) return {level:'notice',text:event.title};
  // Booking offers come round every few days; a lapsing one is worth a line, not a stopped clock.
  const expiry=state.offers.find(o=>o.expiresDay===state.day+1);
  if(expiry) return {level:'note',text:short[expiry.nodeId]+' offer expires tomorrow'};
}

export function seasonDial(day) {
  if(day<15)return 'Seasonal shifts begin day 15';
  const index=(day-15)%42;
  return '<span class="season-dial" style="--turn:'+index/42+'turn"></span> Week '+(1+Math.floor(index/7))+' of 6';
}

export function pausesFor(state, level, rate) {
  return state.clockStops?.[rate+'/'+level] ?? (level==='stop' || (level==='notice' && rate>1));
}
