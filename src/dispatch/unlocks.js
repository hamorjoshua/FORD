// Quiet gates (docs/design/unlock-schedule.md): in a paced game some controls stay hidden until
// the system behind them matters. The systems still run; only the buttons wait. Each control,
// once shown, stays shown: the day it appeared is kept in state.unlocked.
import { wearKm, WEAR_WARNING } from '../upkeep.js';

export const PURCHASES_DAY = 7;
// A backstop for paced saves made before the gates, whose trucks may have been overhauled already.
const WORKSHOP_BY_DAY = 20;

const due = {
  buy: state => state.day >= PURCHASES_DAY,
  workshop: state => state.day >= WORKSHOP_BY_DAY ||
    state.fleet.some(t => t.shopDays || wearKm(t) >= WEAR_WARNING) ||
    (state.history ?? []).some(e => /overhaul|broke down/.test(e.title ?? '')),
};

// Games from before the tutorial opening show everything.
export const shows = (state, control) => !state.pacing || Boolean(state.unlocked?.[control]);

// Records any control whose moment has come; returns the same state when nothing changes.
export function revealControls(state) {
  if (!state.pacing) return state;
  const opened = Object.keys(due).filter(control => !state.unlocked?.[control] && due[control](state));
  if (!opened.length) return state;
  return { ...state, unlocked: { ...state.unlocked, ...Object.fromEntries(opened.map(control => [control, state.day])) } };
}
