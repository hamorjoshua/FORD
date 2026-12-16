# Unlock schedule (draft)

A plan to pace the Valley's mechanics so a new player meets them one at a time.

## Status

**Built:**
- Clear weather on days 1–4 and the first rain on day 5 (`OPENING_CLEAR_DAYS`, `FIRST_RAIN_DAY` in `src/sim.js`). Later weather follows the same draws as before.
- Bookings from day 6 (`FIRST_OFFER_DAY`). The first is a single standard order sized from a no-breakdown projection so the trucks as they stand meet it (`firstBooking` in `src/sim.js`).
- Booking letters lead with a plain verdict: "All 26 pallets arrive by Day 9" or "7 pallets short … add a truck to the Crossroads–Northmarket road". The two-day table shows only when accepting changes the next two days.
- Tideway from day 4, announced on day 3 (`RIVAL_DAY` in `src/rival.js`).
- New games carry `pacing: true`. Saves without it keep the old opening, including Tideway on day 16. `newGame(now, { pacing: false })` and the balance scripts' `--old-opening` flag replay the old opening.
- First-time tips for every mechanic, as bubbles pointing at the screen element they explain (`src/dispatch/hints.js`). They can be switched off. See [Tips](#tips).
- Balance results for both openings: [regional](../regions-design.md#the-tutorial-opening) and [Valley](../balance.md#the-tutorial-opening).

- Quiet gates (`src/dispatch/unlocks.js`): Purchases and the Loading dock appear on day 7; the Workshop button and the per-truck Workshop buttons appear with the first wear warning (around day 11), or by day 20 at the latest. Once shown, a control stays. Starting cash already covers a truck, so the "earlier once affordable" trigger below was dropped. The First dispatch control was already removed from the route sheets, so it needs no gate.
- Calm roads until day 20 (`CALM_ROADS_UNTIL` in `src/sim.js`): one Valley incident at a time, the first a road repair, and no crew or harvest shortages.
- The seasonal cycle starts on day 22 (`PACED_SEASON_START`), and its tip fires the day it starts.
- New regions get three grace days (`PACED_GRACE_DAYS`) of clear weather, with one tip a day (see [New regions](#new-regions)).

Everything in this schedule is now built.

**Seen in playtests and balance runs:**
- With the opening assignments untouched, Tideway takes part of a town's order on day 6. The Tideway warning tip fires one short day before any transfer, so the player always gets a day to react.
- With the original mileage (300–3,750 km), the first truck reached the 4,400 km wear warning on day 6, earlier than the 10–14 estimated below. **Built:** new games start No. 5 at 2,800 km and the rest under 1,000 km (`pacedOpeningWear` in `src/maps/valley.js`), so the first warning comes around day 11, one truck at a time.

## Why

The Valley already gates its large systems: Fairhaven on day 8, road incidents on day 10, beam orders and seasonal shifts on day 15, Tideway on day 16, and the Quarry and Westbank behind milestones. The pressure comes earlier. On day 1 a player sees weather that cuts loads, freight bookings with penalties, truck wear, dispatch priority, purchases, the workshop and the Plan dispatch table, all at once. The first letter is a booking the network will already miss by seven pallets.

The first few days should work as a tutorial in their own right: normal days with nothing changing, so the player learns to assign trucks and read the results. New systems then arrive one at a time, each with a tip that explains it.

## Principles

1. **The opening days are normal days.** Clear weather, no bookings, no incidents. The player assigns trucks, runs days and reads fill rate and cash.
2. **Each system has a mode while locked:**
   - **Off:** the system does not run.
   - **Quiet:** the system runs, but its controls stay hidden until it first changes an outcome.
   - **Explained on arrival:** the system runs from day 1, and a tip introduces it the first time it fires.
3. **Every new system arrives with a tip** (see below). A larger unlock (Tideway, bookings, the workshop) can also send a letter.
4. **Never let a forecast lie.** If a system is quiet but changes tomorrow's numbers, the forecast still shows the effect, with a one-line reason.
5. **In the first week, at most one new system per day.** After that, space big arrivals at least three operating days apart.
6. **Existing saves see no change.** A save already past day 7 starts with everything unlocked.

## Tips

Every mechanic has a first-time tip, as in most grand strategy games. A tip appears the first time its condition holds, as a paper note beside the element it explains, with that element outlined. If the clock was running when the day closed, it pauses and resumes after the last tip is read.

- **Got it** files the tip under **Rules → Tips**. **Turn off tips** switches them all off.
- **Rules → Clock and board → Tips** turns tips on or off and can show every tip again.
- With tips off, the same text appears on the dispatch board as an office memo, as before.
- Tips show in list order. When several apply at once, they follow one after another.
- The list in `src/dispatch/hints.js` covers the opening (office, clock, cash, confidence, board), Tideway, every kind of weather in every region, bookings, purchases, away work, depot staging, first dispatch, ice, wear and breakdowns, missed bookings, Fairhaven and the other invitations, incidents, beams, the seasonal cycle, the North, chains and the Front.
- Saves from before tips file the tips that already apply when they first load, so a long game is not met by a queue. Tips for systems they have not reached still appear.

## Inventory and proposal

"Today" is the current behaviour. "Proposed" is the suggested trigger and mode.

| System | Today | Proposed trigger | Mode while locked | Introduction |
| --- | --- | --- | --- | --- |
| Assign trucks to roads, fill rate, cash | Day 1 | Day 1 | — | Opening tips on days 1–2 (see below) |
| Valley weather (rain, heatwave, fuel spike, port backlog) | Day 1, 40% of days non-clear | **Built.** Clear on days 1–4. Day 5 is scripted as the first rain day. Normal draws from day 6 | Off | Tip the evening before each kind first arrives |
| Tideway competition | Day 16 | **Built.** Announced on day 3; Tideway active from day 4 | Off | Letter and tip on day 3 introducing Tideway and how customers move orders. Second tip on the first account review that counts a short day |
| Freight bookings (Letters) | First offer day 1, every 3 days | **Built.** First offer day 6, sized so the trucks as they stand meet it | Off | Tip explaining deadline, bonus and penalty |
| Booking verdict on the letter | Two-day projection table | **Built.** Lead with a plain verdict: "Your trucks will deliver 39 of 39 by day 4" or "7 short: add a truck to the Northmarket road" | — | Not gated: a fix that applies at every stage |
| Purchases catalogue | Day 1 | Day 7, or earlier once cash covers the cheapest truck | Quiet: the button is hidden | Tip: "You can buy trucks" |
| First dispatch (priority) control | Day 1 | First time a lane is blocked by crew or stock | Quiet: the control is hidden, the rule still applies | Tip from the existing `priority` memo, plus the control appears |
| Overnight staging at depots | When a shortage meets low depot stock | Unchanged | Explained on arrival | Tip from the existing `stock` memo |
| Long-haul ice | When a long food run is dispatched | Unchanged. Only one route in the game is long enough for it to matter | Explained on arrival | Tip the first time that route carries food |
| Truck wear meters | Day 1 | Day 1 (the meter on Fleet is harmless) | — | — |
| Workshop, overhauls, breakdown risk | Day 1 | First truck past 4,400 km since overhaul | Quiet: risk cannot reach 5,400 km before the warning shows | Tip and letter that open the workshop |
| Plan dispatch table | Day 1 | Day 1 | — | It is the main tool. Simplify the opening memo to one comparison |
| Away work | On from new game | Unchanged | — | Existing return card |
| Fairhaven route | Day 8 | Unchanged | Off | Existing letter |
| Valley road incidents | Notices from day 10 | Unchanged. The first incident is a single, non-overlapping road repair. No overlaps before day 20. Crew and harvest shortages stay out of the draw until day 20 | Off | Tip from the existing `incident` memo |
| Beam orders | Day 15 | Unchanged | Off | Tip from the existing `beams` memo |
| Seasonal demand cycle | Day 15 (memo fires on day 30) | Day 22. Explain it on the first seasonal change, not day 30 | Off | Tip from the existing `season` memo |
| Wholesale food lots | During harvest shortages | Unchanged (follows incidents) | — | Letter (exists) |
| Slate Quarry, Westbank | Milestones | Unchanged | Off | Existing invitations |
| The North, the Front | $18,000 / $38,000 cash | Unchanged | Off | See below |

## The first three weeks at a glance

| Days | New for the player |
| --- | --- |
| 1–2 | Tutorial days. Normal weather. Assign trucks, run a day, read fill rate and cash. |
| 3 | Tideway introduced by letter; it starts bidding on day 4. |
| 5 | First weather change: rain, with a tip. |
| 6 | First freight booking. |
| 7 | Purchases (or earlier if affordable). |
| 5–10 | First crew or stock block reveals First dispatch. Staging and the other weather tips as they fire. |
| 8 | Fairhaven invitation. |
| 10 | First road notice (a single repair). |
| ~10–14 | First truck reaches the wear warning; the workshop opens. |
| 15 | Beam orders. |
| 20 | Overlapping incidents, crew and harvest shortages join the draw. |
| 22 | Seasonal cycle. |

### Days 1–2 as a tutorial

- **Day 1 (paused):** a tip points to an idle truck and a road that is falling short, and asks the player to assign it. A second tip after the first run explains fill rate and cash.
- **Day 2:** a tip introduces the speed controls and the dispatch board, then lets the day run.
- A first-launch walkthrough of the screens (Atlas, Letters, Fleet, Ledger) can sit on top of this. It is separate from the unlock schedule.

### Tideway this early

A market at 60 confidence or less moves orders after three short days, and every market starts at 60. With Tideway active from day 4, a playtest that left the opening assignments alone lost part of a town's order on day 6. That is early enough to teach the threat and give the player a reason to watch fill rate, and late enough that they have learned to assign trucks first. If day 7 proves too harsh in playtests, raise the opening confidence to 65 so the five-day rule applies at first. That would delay the earliest transfer by about two days.

## New regions

The North and the Front arrive weeks in, but each brings a new set of systems at once. The North has fuel thresholds, paired return legs, chains, deep freeze, producer recovery and Spring Pass. The Front has the depot chain, supply precedence, the retainer and escalating orders. Each already has a two-day grace period for shortfalls. Proposal:

- Extend the grace period to three days and use it for tips. **Built** for paced games, with clear weather in the new region for those three days. The Front's tips already followed this schedule; the North's first tip was split so return legs come on day 2 and producers when the grace ends.
- **North:** day 1 explains heating fuel thresholds. Day 2 explains return legs and **Make main route**. Chains and deep freeze get tips on the first snow and the first freeze notice.
- **Front:** day 1 explains the three-leg chain and the three-day lead time. Day 3 (first delivery) explains the retainer and supply precedence. Escalation gets its tip with the first warning letter.

## Implementation sketch

- Add `src/pacing.js` with `unlocked(state, system)` and one trigger per system. Store the unlock day in `state.unlocked` so it survives saves and shows in the debug menu.
- **Off** gates live in the simulation:
  - Forced clear weather for days 1–4 and the scripted day-5 rain (`advanceDay` in `src/sim.js`).
  - `RIVAL_DAY` in `src/rival.js` moves from 16 to 4. The story event on `RIVAL_DAY - 1` in `src/sim.js` already announces Tideway the day before; it becomes the day-3 letter and tip.
  - The first offer day in `refreshOffers`.
  - The incident draw rules.
- **Quiet** gates live in the UI only: hide First dispatch, Workshop and Purchases until unlocked.
- **Tips:** a new explanation dialog that reads the same entries as `memos`, records each in `state.readMemos`, and respects the "Explain new events" setting.
- Saves loaded past day 7 get every system unlocked. New games on the North or Front maps get every Valley system unlocked.
- The debug menu's unlock-everything action also sets every pacing flag.
- Balance scripts accept a `pacing` option. Run `npm run balance` and `npm run balance:regions` both ways, then compare cash at day 30 and finish days. Tideway arriving twelve days earlier and the changed opening seed will shift results, so the published balance tables need regenerating.
- Tests: one per gate (locked before the trigger, unlocked after), save migration, one tip per day, and no more than one new system per day in the first week. `test/pressure.test.js` and `test/docket.test.js` assume day-15 and day-16 boundaries and need review.

## Open questions

1. Should a player be able to skip pacing ("I've played before") from the new game screen?
2. Some rules affect very little. Ice matters on only one route in the game. Is it worth a full rule and a tip, or should that route simply carry less food? An audit of other low-impact rules could follow.
3. Crown & Shire could use the same approach: plain petitions first, reeve grievances and charter appeals later. Is that in scope?
