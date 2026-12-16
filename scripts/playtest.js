// Playtest data for the tutorial opening and the first days in each new region, over many seeds.
// The player is the fixed strategy from scripts/regions.js: it skips bookings, overhauls at
// 5,000 km and buys trucks in a set order, so these numbers describe pacing, not a best score.
//
//   node scripts/playtest.js [seeds=30] [--days=300]
import { campaign } from './regions.js';
import { forecastDay, networkNotices, regionOf, DISRUPTIONS } from '../src/sim.js';
import { nextHint, readHint } from '../src/dispatch/hints.js';
import { revealControls } from '../src/dispatch/unlocks.js';

const args = process.argv.slice(2);
const count = Number(args.find(a => !a.startsWith('--')) ?? 30);
const end = Number(args.find(a => a.startsWith('--days='))?.slice(7) ?? 300);
const seeds = Array.from({ length: count }, (_, i) => i < 6 ? [88913, 17, 42, 101, 2025, 123456][i] : Math.imul(i + 1, 2654435761) >>> 0);
const OPENING_END = 40;

function playtest(seed) {
  const read = new Set();
  let tipDay;
  const out = { seed, cashOn: {}, tipsByDay: {}, tipNames: {}, valley: [[0, 0], [0, 0]], regions: {} };
  let unlocked = {};
  const firstNotice = { valley: null };
  const observe = (s, phase) => {
    const day = s.day;
    // Tips follow the player's moves: check them once the day's purchases and moves are made,
    // which is what the board shows until the next day runs.
    if (phase === 'plan') {
      if (day > OPENING_END && !Object.values(s.regionOpened ?? {}).some(d => day - d <= 7)) return;
      const forecast = forecastDay(s);
      const names = [];
      // Read every tip the board would show today, one after another, as the game files them.
      for (let hint; (hint = nextHint({ ...s, readMemos: [...read], tipDay }, forecast));) {
        if (readHint({ ...s, readMemos: [] }, hint.id).tipDay !== undefined) tipDay = day;
        read.add(hint.id); names.push(hint.id);
      }
      if (names.length) { out.tipsByDay[day] = names.length; out.tipNames[day] = names; }
      return;
    }
    if ([7, 14, 20, 30, 40].includes(day)) out.cashOn[day] = s.cash;
    // Valley fill in the first and second twenty days.
    if (day <= OPENING_END) {
      const half = out.valley[day <= 20 ? 0 : 1];
      for (const [id, order] of Object.entries(s.report.orders)) {
        if (regionOf(id).id !== 'valley') continue;
        for (const [cargo, qty] of Object.entries(order)) {
          half[0] += Math.min(qty, s.report.marketDeliveries[id][cargo]);
          half[1] += qty;
        }
      }
    }
    for (const n of networkNotices(s)) {
      if (!DISRUPTIONS[n.kind].region && firstNotice.valley === null) firstNotice.valley = n.announced;
    }
    if (out.breakdown === undefined && s.report.shop.some(t => t.job === 'breakdown repair')) out.breakdown = day;
    unlocked = revealControls({ ...s, unlocked }).unlocked ?? unlocked;
    // The first week in each new region: fill and supply failures.
    for (const [region, opened] of Object.entries(s.regionOpened ?? {})) {
      const since = day - opened;
      if (since < 1 || since > 7) continue;
      const r = out.regions[region] ??= { opened, fill: [0, 0], failures: 0, weather: [] };
      for (const [id, order] of Object.entries(s.report.orders)) {
        if (regionOf(id).id !== region) continue;
        for (const [cargo, qty] of Object.entries(order)) {
          r.fill[0] += Math.min(qty, s.report.marketDeliveries[id][cargo]);
          r.fill[1] += qty;
        }
      }
      r.failures += s.report.events.filter(e => e.title.endsWith('supply failure') && regionOf(e.nodeId).id === region).length;
      r.weather.push(s.regionWeather[region]);
    }
  };
  const result = campaign(seed, { end, observe });
  return { ...out, ...result, firstNotice: firstNotice.valley, workshop: unlocked.workshop ?? null, purchases: unlocked.buy ?? null };
}

const pct = ([a, b]) => b ? Math.round(100 * a / b) : null;
const runs = seeds.map(playtest);
const stats = values => {
  const v = values.filter(x => x !== null && x !== undefined).sort((a, b) => a - b);
  if (!v.length) return '—';
  const q = p => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  return `${v[0]} / ${q(0.5)} / ${v.at(-1)}` + (v.length < values.length ? ` (${values.length - v.length} none)` : '');
};
const money = n => '$' + Math.round(n).toLocaleString('en-US');

console.log(`${runs.length} seeds, day ${end}. Columns show min / median / max.\n`);
console.log('Opening (days 1–40)');
console.table({
  'Cash day 7': stats(runs.map(r => r.cashOn[7])).replace(/\d+/g, d => money(+d)),
  'Cash day 20': stats(runs.map(r => r.cashOn[20])).replace(/\d+/g, d => money(+d)),
  'Cash day 40': stats(runs.map(r => r.cashOn[40])).replace(/\d+/g, d => money(+d)),
  'Valley fill days 1–20 (%)': stats(runs.map(r => pct(r.valley[0]))),
  'Valley fill days 21–40 (%)': stats(runs.map(r => pct(r.valley[1]))),
  'First Valley notice (day)': stats(runs.map(r => r.firstNotice)),
  'First breakdown (day)': stats(runs.map(r => r.breakdown)),
  'Workshop appears (day)': stats(runs.map(r => r.workshop)),
  'Tips on day 0 (welcome)': stats(runs.map(r => r.tipsByDay[0] ?? 0)),
  'Most tips on a later day': stats(runs.map(r => Math.max(0, ...Object.entries(r.tipsByDay).filter(([d]) => d > 0 && d <= OPENING_END).map(([, n]) => n)))),
  'Days 1–40 with 2+ tips': stats(runs.map(r => Object.entries(r.tipsByDay).filter(([d, n]) => d > 0 && d <= OPENING_END && n >= 2).length)),
});

for (const region of ['north', 'front']) {
  const rs = runs.map(r => r.regions[region]).filter(Boolean);
  if (!rs.length) continue;
  console.log(`\nFirst week in the ${region === 'north' ? 'North' : 'Front'} (${rs.length} of ${runs.length} opened)`);
  console.table({
    'Opens (day)': stats(rs.map(r => r.opened)),
    'Fill, days 1–7 (%)': stats(rs.map(r => pct(r.fill))),
    'Supply failures, days 1–7': stats(rs.map(r => r.failures)),
    'Clear days of 7': stats(rs.map(r => r.weather.filter(w => w === 'clear').length)),
    'Most tips on one day': stats(runs.filter(r => r.regions[region]).map(r => {
      const o = r.regions[region].opened;
      return Math.max(0, ...Object.entries(r.tipsByDay).filter(([d]) => d >= o && d <= o + 7).map(([, n]) => n));
    })),
  });
}

console.log('\nFinish');
const grades = runs.reduce((g, r) => ({ ...g, [r.grade]: (g[r.grade] ?? 0) + 1 }), {});
console.table({
  'Finished (day)': stats(runs.map(r => r.finished)),
  Grades: Object.entries(grades).map(([g, n]) => `${g === '—' ? 'unfinished' : g} ${n}`).join(', '),
});

// Where tips bunch up: each day with two or more, across all seeds.
const bunches = {};
for (const r of runs) for (const [day, names] of Object.entries(r.tipNames)) if (day > 0 && names.length >= 2) {
  const key = names.join(' + ');
  bunches[key] = (bunches[key] ?? 0) + 1;
}
console.log('\nTips that arrive together (after the welcome), by how many seeds');
console.table(Object.entries(bunches).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([tips, seeds]) => ({ tips, seeds })));
