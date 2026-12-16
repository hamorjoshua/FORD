# Unlock schedule (draft)

A proposal to pace the Valley's mechanics so a new player meets them one at a time. Status: **draft for review**. Nothing here is built yet.

## Why

The Valley already gates its large systems: Fairhaven on day 8, road incidents on day 10, beam orders and seasonal shifts on day 15, Tideway on day 16, and the Quarry and Westbank behind milestones. The pressure comes earlier. On day 1 a player sees weather that cuts loads, freight bookings with penalties, truck wear, dispatch priority, purchases, the workshop and the Plan dispatch table, all at once. The first letter is a booking the network will already miss by seven pallets.

The first few days should work as a tutorial in their own right: normal days with nothing changing, so the player learns to assign trucks and read the results. New systems then arrive one at a time, each with a pop-up that explains it.

## Principles

1. **The opening days are normal days.** Clear weather, no bookings, no incidents. The player assigns trucks, runs days and reads fill rate and cash.
2. **Each system has a mode while locked:**
   - **Off:** the system does not run.
   - **Quiet:** the system runs, but its controls stay hidden until it first changes an outcome.
   - **Explained on arrival:** the system runs from day 1, and a pop-up introduces it the first time it fires.
3. **Every new system arrives with a pop-up** (see below). A larger unlock (Tideway, bookings, the workshop) can also send a letter.
4. **Never let a forecast lie.** If a system is quiet but changes tomorrow's numbers, the forecast still shows the effect, with a one-line reason.
5. **In the first week, at most one new system per day.** After that, space big arrivals at least three operating days apart.
6. **Existing saves see no change.** A save already past day 7 starts with everything unlocked.

## Explanation pop-ups

The first time a system matters, the clock pauses and a pop-up explains it: what happened, why, and what the player can do about it. Example for the first rain day:

> **Rain on the roads**
> Wet roads take two pallet spaces from every truck today. Tomorrow's loads on the board already allow for it. Add a truck to any road that falls short.
> [Show me] [Got it]

- The pop-ups replace the office memos as the first-time explanation. The memo text in `memos` (`src/dispatch/office.js`) is a starting point for most of them. Read pop-ups still file under **Rules → Office memos**, as memos do today.
- **Show me** jumps to the place the pop-up describes: the affected road, the Tideway account or the workshop.
- **Settings:** an "Explain new events" switch, on by default. Turned off, explanations go to the dispatch board as a memo, as they do now, without pausing the clock.
- Only one pop-up per day. If two systems first fire on the same day, the second waits for the next day.

## Inventory and proposal

"Today" is the current behaviour. "Proposed" is the suggested trigger and mode.

| System | Today | Proposed trigger | Mode while locked | Introduction |
| --- | --- | --- | --- | --- |
| Assign trucks to roads, fill rate, cash | Day 1 | Day 1 | — | Opening pop-ups on days 1–2 (see below) |
| Valley weather (rain, heatwave, fuel spike, port backlog) | Day 1, 40% of days non-clear | Clear on days 1–4. Day 5 is scripted as the first rain day. Normal draws from day 6 | Off | Pop-up for rain on day 5. Pop-ups for heatwave, fuel spike and port backlog on their first occurrence |
| Tideway competition | Day 16 | Letter on day 3; Tideway active from day 4 | Off | Letter and pop-up on day 3 introducing Tideway and how customers move orders. Second pop-up on the first account review that counts a short day |
| Freight bookings (Letters) | First offer day 1, every 3 days | First offer day 6, sized so the current network can meet it | Off | Pop-up explaining deadline, bonus and penalty |
| Booking verdict on the letter | Two-day projection table | Lead with a plain verdict: "Your trucks will deliver 39 of 39 by day 4" or "7 short: add a truck to the Northmarket road" | — | Not gated: a fix that applies at every stage |
| Purchases catalogue | Day 1 | Day 7, or earlier once cash covers the cheapest truck | Quiet: the button is hidden | Pop-up: "You can buy trucks" |
| First dispatch (priority) control | Day 1 | First time a lane is blocked by crew or stock | Quiet: the control is hidden, the rule still applies | Pop-up from the existing `priority` memo, plus the control appears |
| Overnight staging at depots | When a shortage meets low depot stock | Unchanged | Explained on arrival | Pop-up from the existing `stock` memo |
| Long-haul ice | When a long food run is dispatched | Unchanged. Only one route in the game is long enough for it to matter | Explained on arrival | Pop-up the first time that route carries food |
| Truck wear meters | Day 1 | Day 1 (the meter on Fleet is harmless) | — | — |
| Workshop, overhauls, breakdown risk | Day 1 | First truck past 4,400 km since overhaul | Quiet: risk cannot reach 5,400 km before the warning shows | Pop-up and letter that open the workshop |
| Plan dispatch table | Day 1 | Day 1 | — | It is the main tool. Simplify the opening memo to one comparison |
| Away work | On from new game | Unchanged | — | Existing return card |
| Fairhaven route | Day 8 | Unchanged | Off | Existing letter |
| Valley road incidents | Notices from day 10 | Unchanged. The first incident is a single, non-overlapping road repair. No overlaps before day 20. Crew and harvest shortages stay out of the draw until day 20 | Off | Pop-up from the existing `incident` memo |
| Beam orders | Day 15 | Unchanged | Off | Pop-up from the existing `beams` memo |
| Seasonal demand cycle | Day 15 (memo fires on day 30) | Day 22. Explain it on the first seasonal change, not day 30 | Off | Pop-up from the existing `season` memo |
| Wholesale food lots | During harvest shortages | Unchanged (follows incidents) | — | Letter (exists) |
| Slate Quarry, Westbank | Milestones | Unchanged | Off | Existing invitations |
| The North, the Front | $18,000 / $38,000 cash | Unchanged | Off | See below |

## The first three weeks at a glance

| Days | New for the player |
| --- | --- |
| 1–2 | Tutorial days. Normal weather. Assign trucks, run a day, read fill rate and cash. |
| 3 | Tideway introduced by letter; it starts bidding on day 4. |
| 5 | First weather change: rain, with a pop-up. |
| 6 | First freight booking. |
| 7 | Purchases (or earlier if affordable). |
| 5–10 | First crew or stock block reveals First dispatch. Staging and the other weather pop-ups as they fire. |
| 8 | Fairhaven invitation. |
| 10 | First road notice (a single repair). |
| ~10–14 | First truck reaches the wear warning; the workshop opens. |
| 15 | Beam orders. |
| 20 | Overlapping incidents, crew and harvest shortages join the draw. |
| 22 | Seasonal cycle. |

### Days 1–2 as a tutorial

- **Day 1 (paused):** a pop-up points to an idle truck and a road that is falling short, and asks the player to assign it. A second pop-up after the first run explains fill rate and cash.
- **Day 2:** a pop-up introduces the speed controls and the dispatch board, then lets the day run.
- A first-launch walkthrough of the screens (Atlas, Letters, Fleet, Ledger) can sit on top of this. It is separate from the unlock schedule.

### Tideway this early

Today a market at 60 confidence or less moves orders after three short days. Every market starts at 60. With Tideway active from day 4, the earliest transfer is day 7. That is early enough to teach the threat and give the player a reason to watch fill rate, and late enough that they have learned to assign trucks first. If day 7 proves too harsh in playtests, raise the opening confidence to 65 so the five-day rule applies at first. That would put the earliest transfer on day 9.

## New regions

The North and the Front arrive weeks in, but each brings a new set of systems at once. The North has fuel thresholds, paired return legs, chains, deep freeze, producer recovery and Spring Pass. The Front has the depot chain, supply precedence, the retainer and escalating orders. Each already has a two-day grace period for shortfalls. Proposal:

- Extend the grace period to three days and use it for pop-ups.
- **North:** day 1 explains heating fuel thresholds. Day 2 explains return legs and **Make main route**. Chains and deep freeze get pop-ups on the first snow and the first freeze notice.
- **Front:** day 1 explains the three-leg chain and the three-day lead time. Day 3 (first delivery) explains the retainer and supply precedence. Escalation gets its pop-up with the first warning letter.

## Implementation sketch

- Add `src/pacing.js` with `unlocked(state, system)` and one trigger per system. Store the unlock day in `state.unlocked` so it survives saves and shows in the debug menu.
- **Off** gates live in the simulation:
  - Forced clear weather for days 1–4 and the scripted day-5 rain (`advanceDay` in `src/sim.js`).
  - `RIVAL_DAY` in `src/rival.js` moves from 16 to 4. The story event on `RIVAL_DAY - 1` in `src/sim.js` already announces Tideway the day before; it becomes the day-3 letter and pop-up.
  - The first offer day in `refreshOffers`.
  - The incident draw rules.
- **Quiet** gates live in the UI only: hide First dispatch, Workshop and Purchases until unlocked.
- **Pop-ups:** a new explanation dialog that reads the same entries as `memos`, records each in `state.readMemos`, and respects the "Explain new events" setting.
- Saves loaded past day 7 get every system unlocked. New games on the North or Front maps get every Valley system unlocked.
- The debug menu's unlock-everything action also sets every pacing flag.
- Balance scripts accept a `pacing` option. Run `npm run balance` and `npm run balance:regions` both ways, then compare cash at day 30 and finish days. Tideway arriving twelve days earlier and the changed opening seed will shift results, so the published balance tables need regenerating.
- Tests: one per gate (locked before the trigger, unlocked after), save migration, one pop-up per day, and no more than one new system per day in the first week. `test/pressure.test.js` and `test/docket.test.js` assume day-15 and day-16 boundaries and need review.

## Open questions

1. Should the first booking be guaranteed winnable, or a small, cheap miss that teaches the penalty?
2. Should a player be able to skip pacing ("I've played before") from the new game screen?
3. Some rules affect very little. Ice matters on only one route in the game. Is it worth a full rule and a pop-up, or should that route simply carry less food? An audit of other low-impact rules could follow.
4. Crown & Shire could use the same approach: plain petitions first, reeve grievances and charter appeals later. Is that in scope?
