# Painting prompts

One image session per map, 12 paintings in all:

| Map | Versions | Plan images in `route-plans/` |
|---|---|---|
| Valley | 8 (Fairhaven, Slate Quarry and Westbank in every combination) | `valley-*.png` |
| North | 2 (with and without the Spring Pass road) | `north-base.png`, `north-spring.png` |
| Front | 2 (with and without Ridge Dump) | `front-base.png`, `front-ridge.png` |

Each session paints the **fullest version first**, then works backwards: "then do a version where
there is no …". Every later version is an edit of an earlier image in the same session, so the
land, light and framing stay identical and the game can switch versions without the map jumping.

The roads are painted, all of one type, along the lines in the plan. Afterwards the game's road
traces and junctions are taken from the finished paintings.

Positions are percentages: across from the left edge, then down from the top. Attach the plan
named in each step, and the approved style reference for the region
(see `docs/atlas-illustration-style.md`).

## Shared rules (paste at the start of every session)

> You are painting the map for a mobile trucking game: first the fullest version, then versions
> with some places removed. Rules for every image in this session:
>
> - Portrait, 1530 × 2720 px (9:16), full bleed. A turn-of-the-century American pictorial atlas,
>   hand-tinted engraving with fine hatching, seen from a high oblique angle. Match the attached
>   style reference for colour and ink.
> - No lettering, labels, numbers, signs with text, borders, compass rose, scale bar or interface.
> - The top quarter is distant country and sky. Every place sits in the lower three quarters.
> - **Roads:** paint a road along every black line in the attached plan and nowhere else. Every
>   road is the same kind: a pale buff gravel road of one even width, with no markings and no
>   difference between main roads and lanes. Follow each line's bends closely. Each road runs
>   continuously into the place at its dot, and roads that reach the same place meet at one
>   shared point in its yard or square. Where a road crosses water, paint a bridge at that spot.
>   Paint no other roads, tracks, paths or railways, so every road on the map is a game road.
> - **Terrain:** shape the land so every road has a reason for its bends: around hills, along
>   valley floors and riverbanks, between fields and woods. Keep each road clear of the others
>   and of places it doesn't serve, as in the plan.
> - Keep places at the plan's dots. Grey road names and black place names in the plan are for
>   you only; never paint them.
> - For each new version, change only what I name. Everything else stays exactly as it was: the
>   same land, buildings, trees, water, light, colours and framing.

## The Valley

| Step | Version | From | Plan to attach |
|---|---|---|---|
| 1 | All three | new | `valley-fairhaven+quarry+westbank.png` |
| 2 | No Westbank | 1 | `valley-fairhaven+quarry.png` |
| 3 | No Slate Quarry | 1 | `valley-fairhaven+westbank.png` |
| 4 | No Fairhaven | 1 | `valley-quarry+westbank.png` |
| 5 | No Slate Quarry, no Westbank | 2 | `valley-fairhaven.png` |
| 6 | No Fairhaven, no Westbank | 2 | `valley-quarry.png` |
| 7 | No Fairhaven, no Slate Quarry | 3 | `valley-westbank.png` |
| 8 | None of the three | 5 | `valley-base.png` |

### Step 1 · All three

> Paint a green farming and industrial valley in high summer. Follow the attached plan for every
> place and road:
>
> - **Northmarket** (84%, 28%): a brick market town with a square, shops and a clock tower.
> - **Fairhaven** (40%, 32%): a small market village of a dozen houses, a general store and a
>   produce shed.
> - **Cedar Farms** (20%, 44%): red barns, silos, a farmhouse and an orchard in rows.
> - **Crossroads Depot** (55%, 54%): the freight depot at the heart of the valley: loading sheds,
>   a water tower and a wide yard where six roads meet.
> - **Steelworks** (82%, 58%): smokestacks with drifting smoke, long mill sheds and slag heaps.
> - **Westbank** (22%, 63%): a small builders' town with a timber yard, brick kilns and a row of
>   houses.
> - **Bayport** (20%, 72%): a harbour on a bay that opens off the left edge, with a crane,
>   a brick warehouse, a pier and a moored steamer.
> - **Essex** (36%, 76%): an inland market town with a white church, houses and a green.
> - **Slate Quarry** (69%, 85%): a grey stone cut stepped into a hillside, with a crane, stacked
>   slate and a loading yard.
>
> Two long roads wrap the valley: one from Cedar Farms round the west side to Essex, one from
> Steelworks down the east side to Essex. Let a river or streams run through the valley where it
> suits the roads, with bridges where roads cross. Fill the land between roads with woods,
> pasture and gold cropland.

### Steps 2 to 8 · Working backwards

> **2.** Then do a version where there is no Westbank and no road to it. Where they were, paint
> ordinary countryside that matches its surroundings. Change nothing else.
>
> **3.** Using image 1, do a version where there is no Slate Quarry and no road to it. Where they
> were, paint ordinary hillside and fields. Change nothing else.
>
> **4.** Using image 1, do a version where there is no Fairhaven and no road to it. Where they
> were, paint ordinary farmland and woods. Change nothing else.
>
> **5.** Using image 2, do a version where there is also no Slate Quarry and no road to it. Paint
> that area exactly as it appears in image 3. Change nothing else.
>
> **6.** Using image 2, do a version where there is also no Fairhaven and no road to it. Paint
> that area exactly as it appears in image 4. Change nothing else.
>
> **7.** Using image 3, do a version where there is also no Fairhaven and no road to it. Paint
> that area exactly as it appears in image 4. Change nothing else.
>
> **8.** Using image 5, do a version where there is also no Fairhaven and no road to it. Paint
> that area exactly as it appears in image 4. Change nothing else.

## The North

| Step | Version | From | Plan to attach |
|---|---|---|---|
| 1 | With Spring Pass | new | `north-spring.png` |
| 2 | No Spring Pass | 1 | `north-base.png` |

### Step 1 · With Spring Pass

> Paint a northern valley in deep winter, matching the attached winter style reference. Snow with
> blue shadows, dark spruce, bare alpine peaks in the far distance, open water a mineral teal with
> ice along the edges. Follow the attached plan for every place and road:
>
> - **Pinecrest Farms** (17%, 30%): a sheltered farmstead with a red barn, a farmhouse and fenced
>   fields under snow.
> - **Pass Oilworks** (66%, 33%): a timber derrick, two storage tanks and a pump house with smoke.
> - **Ridge Mill** (71%, 55%): a sawmill with stacked logs and a mill pond, on a stepped terrace.
> - **Summit Depot** (52%, 59%): a brick freight depot with a water tower and a truck yard.
> - **Alder Falls** (82%, 76%): a village with a church beside a frozen waterfall.
> - **Hollow Depot** (30%, 84%): a timber freight depot with a fenced crate yard.
> - **Frostport** (15%, 87%): a small icy harbour on water that opens off the left and bottom
>   edges, with a warehouse, a pier and a steamer.
>
> The road from Pass Oilworks round the east side to Alder Falls climbs through a mountain pass
> along the right-hand ridge: a notch cut between snowy peaks, with switchbacks on the steep
> parts. A river can wind through the valley, with bridges where roads cross it.

### Step 2 · No Spring Pass

> Then do a version where there is no road from Pass Oilworks to Alder Falls. Where the pass was,
> the ridge is unbroken: continuous high ground, snowfields and spruce, with no notch and no
> switchbacks. Change nothing else.

### If the North struggles: alternative prompt

Gives every place its own silhouette and building material, so no two read alike at phone size,
and lists the roads outright. Use it with the shared rules and attach `north-spring.png`.

> Paint a northern valley in deep winter, matching the attached winter style reference. Snow with
> blue shadows, dark spruce, bare alpine peaks in the far distance, open water a mineral teal with
> ice along the edges. Every place must be recognisable at a glance from its landmark, and no two
> places share a building style. Only Summit Depot is brick.
>
> - **Pinecrest Farms** (17%, 30%): a big red barn with a tall grain silo and a windmill, fenced
>   snowy fields.
> - **Pass Oilworks** (66%, 33%): a tall black timber oil derrick and two round silver tanks.
> - **Ridge Mill** (71%, 55%): a sawmill with a large wooden waterwheel, log piles and a frozen
>   mill pond, on a terrace above the river.
> - **Summit Depot** (52%, 59%): the largest place: a long brick freight shed, a tall water tower
>   and rows of parked trucks.
> - **Alder Falls** (82%, 76%): a white church with a tall steeple beside a frozen waterfall, a few
>   houses.
> - **Hollow Depot** (30%, 84%): a small grey log-cabin depot with stacked crates and a timber crane.
> - **Frostport** (15%, 87%): a harbour with a lighthouse, a pier, a steamer and a white clapboard
>   warehouse, on water that opens off the left and bottom edges.
>
> Paint exactly these 7 roads and no others:
>
> 1. Pinecrest Farms – Summit Depot
> 2. Pass Oilworks – Summit Depot
> 3. Summit Depot – Frostport
> 4. Summit Depot – Hollow Depot
> 5. Hollow Depot – Ridge Mill (crosses the river on a bridge, then climbs to the mill terrace)
> 6. Hollow Depot – Alder Falls
> 7. Pass Oilworks – Alder Falls: the Spring Pass, down the right-hand ridge through a notch cut
>    between snowy peaks, with switchbacks on the steep parts
>
> Every road ends at a place at both ends: no road or bridge stops in the open. Wherever a road
> crosses the river, paint a bridge.

Step 2 is the same as above: no Pass Oilworks – Alder Falls road, the ridge unbroken.

## The Front

| Step | Version | From | Plan to attach |
|---|---|---|---|
| 1 | With Ridge Dump | new | `front-ridge.png` |
| 2 | No Ridge Dump | 1 | `front-base.png` |

### Step 1 · With Ridge Dump

> Paint open Midwestern farm country at the edge of a war, in autumn, matching the attached style
> reference. Autumn gold, sage, dusty blue water, russet brick, and charcoal around the ruins.
> Follow the attached plan for every place and road:
>
> - **Convoy Yard** (16%, 29%): rows of parked army trucks behind a wire fence.
> - **Harlow Rail** (66%, 30%): a rail siding with a goods shed and wagons. Show only the siding
>   itself, not a railway line running off across the map.
> - **Ordnance Stores** (75%, 38%): earth-banked bunkers and stacked crates, well spaced.
> - **Railhead Depot** (44%, 48%): the main depot, with platforms, sheds and a broad yard where
>   six roads meet.
> - **Dispensary** (15%, 52%): a white clinic building with a red cross on the roof.
> - **Ridge Dump** (84%, 63%): a small dump dug into a ridge, with sandbagged stacks and a lookout.
> - **West Dump** (22%, 65%): a forward supply dump of tarpaulined stacks and sandbags.
> - **East Dump** (65%, 67%): a second forward dump among shattered trees.
> - **Fort Ash Garrison** (83%, 75%): an earthwork fort with barracks and a flag.
> - **Field Hospital** (46%, 79%): rows of white tents with red crosses.
> - **Millbrook Relief** (20%, 81%): a damaged small town with a relief tent at its edge.
>
> Put the worst damage near the dumps and the garrison: shell holes holding rainwater, a
> collapsed barn, a broken orchard. Keep the farmland toward the top calmer.

### Step 2 · No Ridge Dump

> Then do a version where there is no Ridge Dump and no roads to it. Where they were, the ridge
> is plain: rough grass, scattered trees and a few shell holes. Change nothing else.

### If the Front struggles: alternative prompt

Eleven places, a six-way hub and short gaps make the Front harder to read from the plan alone.
This version spells the network out as a list, lets the roads wander freely (the game traces
them afterwards) and names the mistakes to avoid. Use it with the same shared rules and attach
`front-ridge.png`.

> Paint open Midwestern farm country at the edge of a war, in autumn, matching the attached style
> reference. The plan is a guide for where places sit; the road **list** below is what matters.
>
> Places (across, down): Convoy Yard, parked army trucks behind wire (16%, 29%) · Harlow Rail, a
> short siding with a goods shed and wagons (66%, 30%) · Ordnance Stores, earth-banked bunkers
> (75%, 38%) · Railhead Depot, a brick depot with a broad open yard (44%, 48%) · Dispensary, a white
> clinic with a red cross (15%, 52%) · Ridge Dump, sandbagged stacks and a lookout on a ridge
> (84%, 63%) · West Dump, tarpaulined stacks (22%, 65%) · East Dump, stacks among shattered trees
> (65%, 67%) · Fort Ash Garrison, an earthwork fort with a flag (83%, 75%) · Field Hospital, white
> tents with red crosses (46%, 79%) · Millbrook Relief, a damaged small town (20%, 81%).
>
> Paint exactly these 12 roads and no others:
>
> 1. Railhead Depot – Convoy Yard
> 2. Railhead Depot – Harlow Rail
> 3. Railhead Depot – Ordnance Stores
> 4. Railhead Depot – Dispensary (a long loop around the clinic's field, not a short straight)
> 5. Railhead Depot – West Dump
> 6. Railhead Depot – East Dump
> 7. Railhead Depot – Ridge Dump
> 8. Ridge Dump – Fort Ash Garrison
> 9. East Dump – Fort Ash Garrison
> 10. East Dump – Field Hospital
> 11. West Dump – Field Hospital
> 12. West Dump – Millbrook Relief
>
> Six roads fan out from the depot yard like spokes and meet at one point in it. Each road
> wanders gently around shell holes, fields and copses, and keeps well apart from the others.
> Millbrook Relief, Convoy Yard, Harlow Rail, Ordnance Stores and the Dispensary are dead ends:
> nothing continues past them. No road runs off the edge of the map, no road loops around the
> fort, and no tent or building stands on its own road. Roads enter Fort Ash through its gate.
>
> Put the worst damage near the dumps and the fort: shell holes holding rainwater, a collapsed
> barn, a broken orchard. Keep the farmland toward the top calmer.

If it still fights, a fallback is two steps: first the land and places with **no roads**, then
"now add exactly these 12 roads" on that image.

## After painting

Check each painting against its plan at phone size: every dot lands on its place, every road is
painted and follows its line, and no extra roads appear. Then save the images to
`src/art/print/`, trace the roads, and teach the game to switch pictures as expansions open.
