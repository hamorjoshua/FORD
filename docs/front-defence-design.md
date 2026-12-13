# The Front: rear-area raids, shifting needs and backhauls

Status: agreed direction, not built. The North's shared-truck backhauls are built (see `assignRoadTruck` and the paired-return pass in `dispatch()` in `src/sim.js`). The Front's flat-rate "Book backhaul" toggle on Harlow–Railhead has been removed in favour of this design.

## 1. The idea

The front line is at the bottom of the map: Fort Ash, the Field Hospital and Millbrook. The suppliers are at the top: Harlow Rail (y 12), Ordnance Stores (y 19), Convoy Yard (y 20), with Railhead (y 34) below them and the Dispensary (y 42) on the left. As the campaign goes on, **the enemy comes in from the top of the map** and raids the rear. Places that never needed ammunition or medicine start ordering them so they can defend themselves and treat casualties.

The player feels the strain because the same scarce ammunition and medicine are wanted both at the front and at the rear. The trucks already running from the suppliers down to Railhead are the cheapest way to bring those cargos back up.

## 2. Front needs that change over time

### The shape of a need
A need is a temporary order placed by a node that didn't have one before.

```js
// front.js (sketch)
threats: {
  'harlow-raids': {
    node: 'harlow-rail', cargo: 'ammunition', daily: 6,
    notice: 3,              // days of warning by letter before the order starts
    lasts: [8, 14],         // days the order runs, picked at random
    escalates: { daily: 10, after: 'unmet' },  // optional: gets worse if neglected
    after: { day: 20 },     // or { threat: 'stores-shelled' }, or a performance trigger (§5)
  },
},
```

Life cycle: **warning letter → active order → ends or escalates.** While a need is active:
- the node shows an order on the atlas and the town sheet, like the North's supplier fuel orders;
- the return lane it needs is active. Example: `railhead-harlow-ammunition`. The lane can always exist in `lanes` with a zero order, or it can be activated the same way expansions add lanes. Activating it is probably cleaner, since it keeps the road sheet small when nothing is needed;
- when the order ends, any shared trucks on that return lane drop it automatically, with a notice ("Harlow Rail no longer needs ammunition; No. 7's return job ended").

### First set of needs
| Need | Node | Cargo | Natural return trip |
|---|---|---|---|
| Raids on the rail yard | Harlow Rail | ammunition | trucks hauling materials Harlow → Railhead (State Route 26) |
| Convoys ambushed | Convoy Yard | medicine, then ammunition | trucks hauling food Convoy Yard → Railhead (State Route 12) |
| Stores shelled | Ordnance Stores | materials (repairs); output drops while active | trucks hauling ammunition Stores → Railhead (State Route 19) |
| Dispensary threatened (late) | Dispensary | ammunition; medicine output drops | trucks hauling medicine Dispensary → Railhead (County Road 6) |
| Outbreak | Millbrook | medicine | a new outbound road: Railhead → West Dump → Millbrook, not a backhaul |

Most needs should be backhaul-shaped. Occasional forward needs such as Millbrook keep the player from only ever answering with return trips.

### Truck types
Nothing new is needed: the cargo rules already make truck choice matter.
- Ammunition only travels on flatbeds (`capacity: 0`, `trucks: { flatbed: 12 }`). Carrying ammo back to Harlow Rail means running flatbeds on the materials haul into Railhead.
- Medicine is chilled: standard trucks carry 6, refrigerated trucks carry 14. A convoy-yard food truck that's refrigerated brings back a full load.

### Why this is more dynamic than the North
In the North, the backhaul orders are permanent (operating fuel at Pinecrest, Ridge Mill and the Oilworks). At the Front, orders come and go, so a pairing set up last week can lapse and a new one opens on another road. That keeps re-planning in play.

## 3. Who gets the stock when orders compete

**Decision:** stock is allocated automatically, not by the player. A haulier doesn't decide who gets the food; the depot's owner and the buyers do.

### Rule
Before any truck loads, each depot divides its stock among that day's orders:
1. by the depot's own priority groups (Front example: forward dumps → military customers → rear-area defence needs → civilians);
2. within a group, in proportion to order size (largest remainder for whole pallets).

Loading then takes at most each order's share. Stock left over after the shares (because an order's trucks didn't come) goes to the next orders that still have truck room, in the same priority order, during the paired-return pass.

This replaces today's behaviour, where the outcome depends on lane order: primary lanes load first in `laneOrder`, and paired returns load after all of them.

### Showing it
The road and town sheets report the allocation rather than offering a control:
> Railhead allocated 2 of 6 ammunition to Harlow Rail. The forward dumps come first.

The player's lever is supply: a recurring shortfall means the inbound roads need another truck.

### The existing "priority route"
`state.priority` currently moves a lane to the front of `laneOrder`, which in effect lets the player decide allocation. Narrow it so it only decides **loading-crew time** (which trucks load first when `dailyLoading` is short). Stock entitlement always comes from the depot's allocation.

### Where it goes
- A per-depot `allocation` field in the region file (priority groups by node id or kind), with a default of "dumps, then customers in proportion" for the valley and the North.
- `dispatch()` in `src/sim.js`: work out shares after `readyOrders` and before the primary lane loop; the primary loop and the paired-return loop then read `share[depot][to][cargo]` instead of raw stock.
- Tests: two orders competing for one depot's stock get the split the rule gives, whatever the lane order; changing `state.priority` doesn't change who gets the stock.

## 4. Smaller items

- **Moving a truck to the opposite direction.** Dropping a truck on the reverse direction of its road always adds a return job (`assignRoadTruck`), so the only way to move it is through Reserve. Suggestion: on the road sheet, the return-job row gets a second button, "Make main route", which swaps the truck's main and return lanes (and keeps the old main lane as its return job if that still has an order).
- **Retire the old `lane.backhaul` save field.** Old Front saves may still have `state.lanes['harlow-railhead'].backhaul = true`. Nothing reads it any more; clear it in `migrateFleet` when convenient.

## 5. Triggers and pacing

Start with a **timeline with some randomness** (`after: { day }` plus a random spread, one active rear threat at a time for the first stretch), then tighten.

Later, link threats to how well the front is supplied. If Fort Ash's ammunition fill stays below about 85% for a few days, the line falls back and the next rear threat comes sooner and lasts longer. Keeping the front supplied buys time at the rear. Escalation (`escalates.after: 'unmet'`) gives the same feedback for each need on its own.

The first threat should arrive only after the player has had time to set up the basic Front network, roughly 10–15 days after opening the region. The warning letter should say which road and which truck type would cover it.

## 6. Open questions
- Do raids also close roads at the top of the map for a day, like `shelling` closes the East Dump road, or do they only create orders?
- Does an unmet defence need cost anything beyond confidence: lost output at that supplier, or damaged trucks parked there?
- Does the government allowance (`tariff.daily`) also count rear-area deliveries, or only front-line ones?
