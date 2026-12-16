# Unlock schedule (draft)

A proposal to pace the Valley's mechanics so a new player meets them one at a time. Status: **draft for review**. Nothing here is built yet.

## Why

The Valley already gates its large systems: Fairhaven on day 8, road incidents on day 10, beam orders and seasonal shifts on day 15, Tideway on day 16, and the Quarry and Westbank behind milestones. The pressure comes earlier. On day 1 a player sees weather that cuts loads, freight bookings with penalties, truck wear, dispatch priority, purchases, the workshop and the Plan dispatch table, all at once. The first letter is a booking the network will already miss by seven pallets.

The aim is about one new idea per short session in the first week, with each one introduced the first time it matters.

## Principles

1. **Each system has a mode while locked:**
   - **Off:** the system does not run. Use this only where it simplifies the opening without distorting later balance.
   - **Quiet:** the system runs, but its controls and explanations stay out of the way until it first changes an outcome.
   - **Explained on arrival:** the system runs from day 1, and a memo introduces it the first time it fires. This is how the game works today.
2. **Every unlock arrives with words.** Reuse the office memo system (`memos` in `src/dispatch/office.js`). It already shows the first unread memo whose condition holds, and files read memos under Rules. A larger unlock (bookings, the workshop) can arrive as a letter instead.
3. **Never let a forecast lie.** If a system is quiet but changes tomorrow's numbers, the forecast still shows the effect, with a one-line reason.
4. **Space the big arrivals at least three operating days apart.**
5. **Existing saves see no change.** A save already past day 7 starts with everything unlocked.

## Inventory and proposal

"Today" is the current behaviour. "Proposed" is the suggested trigger and mode.

| System | Today | Proposed trigger | Mode while locked | Introduction |
| --- | --- | --- | --- | --- |
| Assign trucks to roads, fill rate, cash | Day 1 | Day 1 | — | Opening board memo (exists) |
| Valley weather (rain, heatwave, fuel spike, port backlog) | Day 1, 40% of days non-clear | Clear on days 1–3. First non-clear day on day 4, scripted as rain | Off | Existing `rain` memo. Add short memos for heatwave, fuel spike and port backlog on first occurrence |
| Freight bookings (Letters) | First offer day 1, every 3 days | First offer day 4, sized so the current network can meet it | Off | Letter that explains deadline, bonus and penalty in one sentence |
| Booking verdict on the letter | Two-day projection table | Lead with a plain verdict: "Your trucks will deliver 39 of 39 by day 4" or "7 short: add a truck to the Northmarket road" | — | Not gated: a fix that applies at every stage |
| Long-haul ice | When a long food run is dispatched | Unchanged | Explained on arrival | Existing `ice` memo |
| Overnight staging at depots | When a shortage meets low depot stock | Unchanged | Explained on arrival | Existing `stock` memo |
| First dispatch (priority) control | Day 1 | First time a lane is blocked by crew or stock | Quiet: the control is hidden, the rule still applies | Existing `priority` memo, plus the control appears |
| Truck wear meters | Day 1 | Day 1 (the meter on Fleet is harmless) | — | — |
| Workshop, overhauls, breakdown risk | Day 1 | First truck past 4,400 km since overhaul | Quiet: risk cannot reach 5,400 km before the warning shows | Existing `wear` memo becomes a letter that opens the workshop |
| Purchases catalogue | Day 1 | Day 5, or earlier once cash covers the cheapest truck | Quiet: the button is hidden | Memo: "You can buy trucks" |
| Plan dispatch table | Day 1 | Day 1 | — | It is the main tool. Simplify the opening memo to one comparison |
| Away work | On from new game | Unchanged | — | Existing return card |
| Fairhaven route | Day 8 | Unchanged | Off | Existing letter |
| Valley road incidents | Notices from day 10 | Unchanged. The first incident is a single, non-overlapping road repair. No overlaps before day 20. Crew and harvest shortages stay out of the draw until day 20 | Off | Existing `incident` memo |
| Beam orders | Day 15 | Unchanged | Off | Existing `beams` memo |
| Seasonal demand cycle | Day 15 (memo fires on day 30) | Day 22. Fire the memo on the first seasonal change, not day 30 | Off | Existing `season` memo, moved |
| Tideway competition | Day 16 | Day 19 | Off | Existing `rival` memo, plus a letter introducing Tideway on day 18 |
| Wholesale food lots | During harvest shortages | Unchanged (follows incidents) | — | Letter (exists) |
| Slate Quarry, Westbank | Milestones | Unchanged | Off | Existing invitations |
| The North, the Front | $18,000 / $38,000 cash | Unchanged | Off | See below |

## The first three weeks at a glance

| Days | New for the player |
| --- | --- |
| 1–3 | Assign trucks, watch pallets arrive, read fill rate and cash. Clear weather. |
| 4 | First rain day. First freight booking. |
| 5 | Purchases (or earlier if affordable). |
| 5–10 | First crew or stock block reveals First dispatch. Ice, heatwave and staging memos as they fire. |
| 8 | Fairhaven invitation. |
| 10 | First road notice (a single repair). |
| ~10–14 | First truck reaches the wear warning; the workshop opens. |
| 15 | Beam orders. |
| 18–19 | Tideway introduced, then active. |
| 20 | Overlapping incidents, crew and harvest shortages join the draw. |
| 22 | Seasonal cycle. |

## New regions

The North and the Front arrive weeks in, but each brings a new set of systems at once. The North has fuel thresholds, paired return legs, chains, deep freeze, producer recovery and Spring Pass. The Front has the depot chain, supply precedence, the retainer and escalating orders. Each already has a two-day grace period for shortfalls. Proposal:

- Extend the grace period to three days and use it for introductions.
- **North:** day 1 explains heating fuel thresholds. Day 2 explains return legs and **Make main route**. Chains and deep freeze get memos on the first snow and the first freeze notice.
- **Front:** day 1 explains the three-leg chain and the three-day lead time. Day 3 (first delivery) explains the retainer and supply precedence. Escalation gets its memo with the first warning letter.
- Add region memos to the same `memos` list, keyed by region.

## Implementation sketch

- Add `src/pacing.js` with `unlocked(state, system)` and one trigger per system. Store the unlock day in `state.unlocked` so it survives saves and shows in the debug menu.
- **Off** gates live in the simulation: forced clear weather for days 1–3 and the scripted day-4 rain (`advanceDay` in `src/sim.js`), the first offer day in `refreshOffers`, and the incident draw rules.
- **Quiet** gates live in the UI only: hide First dispatch, Workshop and Purchases until unlocked.
- Saves loaded past day 7 get every system unlocked. New games on the North or Front maps get every Valley system unlocked.
- The debug menu's unlock-everything action also sets every pacing flag.
- Balance scripts accept a `pacing` option. Run `npm run balance` and `npm run balance:regions` both ways, then compare cash at day 30 and finish days. The opening's fixed seed changes, so the published balance tables need regenerating.
- Tests: one per gate (locked before the trigger, unlocked after), save migration, and a check that no two big arrivals fall within three days.

## Open questions

1. Should early weather be **off** (clear days 1–3) or **quiet** (it happens, explained after)? The table proposes off for three days only.
2. Should the first booking be guaranteed winnable, or a small, cheap miss that teaches the penalty?
3. Is Tideway at day 19 too late? It is the Valley's main source of tension.
4. Should a player be able to skip pacing ("I've played before") from the new game screen?
5. Crown & Shire could use the same approach: plain petitions first, reeve grievances and charter appeals later. Is that in scope?
