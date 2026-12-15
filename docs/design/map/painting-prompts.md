# Painting prompts

One image session per map. Paint the base first, then make every other version as an
**edit** of an earlier image in the same session, never as a fresh generation. That keeps the
land, light and framing identical between versions, so the game can switch versions without
the map jumping.

The paintings have **no roads**. The game draws every road on top, along the lines in the plan
images, so the land under each line has to look like somewhere a road could run. Positions are
given as percentages: across from the left edge, then down from the top.

Plan images (attach the one named in each step) are in `route-plans/`. Attach the approved
style reference for the region too (see `docs/atlas-illustration-style.md`).

| Map | Versions | Plan images |
|---|---|---|
| Valley | 8 (Fairhaven, Slate Quarry and Westbank in every combination) | `valley-*.png` |
| North | 1 (Spring Pass adds only a road) | `north-base.png` |
| Front | 2 (with and without Ridge Dump) | `front-base.png`, `front-ridge.png` |

## Shared rules (paste at the start of every session)

> You are painting the map for a mobile trucking game. I will ask for a base painting and then
> for edits of it. Rules for every image in this session:
>
> - Portrait, 1530 × 2720 px (9:16), full bleed. A turn-of-the-century American pictorial atlas,
>   hand-tinted engraving with fine hatching, seen from a high oblique angle. Match the attached
>   style reference for colour and ink.
> - No lettering, labels, numbers, signs with text, borders, compass rose, scale bar or interface.
> - The top quarter is distant country and sky. Every place sits in the lower three quarters.
> - Do not paint any roads, tracks or paths. The game draws roads on top along the black lines
>   in the attached plan. Along every line, keep the ground open and passable: fields, pasture,
>   valley floors, gaps between woods. Never put a river, lake, cliff or dense forest across a
>   line. Where a line has to cross water, paint a bridge or a ford at exactly that spot.
> - Each place faces the lines that reach it with one clear yard, gate or square, at the dot.
> - Keep places at the plan's dots. Grey road names and black place names in the plan are for
>   you only; never paint them.
> - When I ask for an edit, change only what I name. Every other part of the image stays exactly
>   as it was: same land, buildings, trees, water, light, colours and framing.

## The Valley

Session order. Each version starts from the image named in "From".

| Step | Version | From | Plan to attach |
|---|---|---|---|
| 1 | Base | new | `valley-base.png` |
| 2 | Fairhaven | 1 | `valley-fairhaven.png` |
| 3 | Slate Quarry | 1 | `valley-quarry.png` |
| 4 | Westbank | 1 | `valley-westbank.png` |
| 5 | Fairhaven + Slate Quarry | 2 | `valley-fairhaven+quarry.png` |
| 6 | Fairhaven + Westbank | 2 | `valley-fairhaven+westbank.png` |
| 7 | Slate Quarry + Westbank | 3 | `valley-quarry+westbank.png` |
| 8 | All three | 5 | `valley-fairhaven+quarry+westbank.png` |

### Step 1 · Base

> Paint the base map of a green farming and industrial valley in high summer. Follow the attached
> plan for where every place sits:
>
> - **Northmarket** (84%, 28%): a brick market town with a square, shops and a clock tower.
> - **Cedar Farms** (20%, 44%): red barns, silos, a farmhouse and an orchard in rows.
> - **Crossroads Depot** (55%, 54%): the freight depot at the heart of the valley: loading sheds,
>   a water tower and a wide yard where every road meets.
> - **Steelworks** (82%, 58%): smokestacks with drifting smoke, long mill sheds and slag heaps.
> - **Bayport** (20%, 72%): a harbour on a bay that opens off the left edge, with a crane,
>   a brick warehouse, a pier and a moored steamer.
> - **Essex** (36%, 76%): an inland market town with a white church, houses and a green.
>
> Three spots stay ordinary countryside for now, because places will be added there later. Paint
> fields, woods or hillside, with nothing built: around (40%, 32%), (69%, 85%) and (22%, 63%).
> The land between Cedar Farms and (40%, 32%), between Essex and (69%, 85%), and between
> Crossroads Depot and (22%, 63%) stays open and passable too.
>
> The two long county roads, from Cedar Farms round to Essex on the west and from Steelworks down to
> Essex on the east, follow gentle valleys and the edges of fields. Give the valley a river or
> streams where the plan has no lines crossing them, and woods, pasture and gold cropland between
> the roads.

### Step 2 · Fairhaven (from step 1)

> Edit image 1. At (40%, 32%) add **Fairhaven**: a small market village of a dozen houses, a general
> store and a produce shed, facing south-west toward Cedar Farms. Keep the ground between
> Fairhaven and Cedar Farms open, as in the attached plan. Change nothing else.

### Step 3 · Slate Quarry (from step 1)

> Edit image 1. At (69%, 85%) add **Slate Quarry**: a grey stone cut stepped into a hillside, with
> a crane, stacked slate, a small office and a loading yard facing west toward Essex. Keep the
> ground between the quarry and Essex open, as in the attached plan. Change nothing else.

### Step 4 · Westbank (from step 1)

> Edit image 1. At (22%, 63%) add **Westbank**: a small builders' town with a timber yard, brick
> kilns and a row of houses, with its yard facing east toward Crossroads Depot. Keep the ground
> between Westbank and Crossroads Depot open, as in the attached plan. Change nothing else.

### Steps 5 to 8 · Combinations

> **5.** Edit image 2. Add the Slate Quarry exactly as it appears in image 3: same buildings,
> same spot, same surroundings. Change nothing else.
>
> **6.** Edit image 2. Add Westbank exactly as it appears in image 4. Change nothing else.
>
> **7.** Edit image 3. Add Westbank exactly as it appears in image 4. Change nothing else.
>
> **8.** Edit image 5. Add Westbank exactly as it appears in image 4. Change nothing else.

Attach the plan named in the table to each step as well.

## The North

One painting. Spring Pass only adds a road, which the game draws.

> Paint the map of a northern valley in deep winter, matching the attached winter style reference.
> Snow with blue shadows, dark spruce, bare alpine peaks in the far distance, open water a mineral
> teal with ice along the edges. Follow the attached plan (`north-base.png`) for where every place
> sits:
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
> A river can wind through the valley, but only where no plan line crosses it, or with a bridge
> exactly where one does. The long road from Pass Oilworks round the east side to Alder Falls
> (County Road 32) follows a sheltered pass along the right-hand ridge.

## The Front

Two versions: the base, then Ridge Dump added as an edit.

### Step 1 · Base

> Paint the map of open Midwestern farm country at the edge of a war, in autumn, matching the
> attached style reference. Autumn gold, sage, dusty blue water, russet brick and charcoal around
> the ruins. Follow the attached plan (`front-base.png`) for where every place sits:
>
> - **Convoy Yard** (16%, 29%): rows of parked army trucks behind a wire fence.
> - **Harlow Rail** (66%, 30%): a rail siding with a goods shed and wagons.
> - **Ordnance Stores** (75%, 38%): earth-banked bunkers and stacked crates, well spaced.
> - **Railhead Depot** (44%, 48%): the main depot: rail sidings, platforms and a broad yard where
>   every road meets.
> - **Dispensary** (15%, 52%): a white clinic building with a red cross on the roof.
> - **West Dump** (22%, 65%): a forward supply dump of tarpaulined stacks and sandbags.
> - **East Dump** (65%, 67%): a second forward dump among shattered trees.
> - **Fort Ash Garrison** (83%, 75%): an earthwork fort with barracks and a flag.
> - **Field Hospital** (46%, 79%): rows of white tents with red crosses.
> - **Millbrook Relief** (20%, 81%): a damaged small town with a relief tent at its edge.
>
> Concentrate the worst damage near the dumps and the garrison: shell holes holding rainwater,
> a collapsed barn, a broken orchard. Keep the farmland toward the top calmer. One spot stays
> ordinary countryside for now: around (84%, 63%), with open ground between it and both
> Railhead Depot and Fort Ash Garrison.

### Step 2 · Ridge Dump (from step 1)

> Edit image 1. At (84%, 63%) add **Ridge Dump**: a small dump dug into a ridge, with sandbagged
> stacks and a lookout. Keep the ground open toward Railhead Depot and toward Fort Ash
> Garrison, as in the attached plan (`front-ridge.png`). Change nothing else.

## After painting

Check each painting against its plan at phone size: every dot lands on its place and no water,
cliff or forest sits across a line. Then save the images to `src/art/print/` and the road traces
and junctions move into each map file.
