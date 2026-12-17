# 04 · World and Environment Generation

[← Back to README](../README.md) · Previous: [03 System Architecture](03-system-architecture.md) · Next: [05 Life Generation](05-life-generation.md)

The lives in World Final live on the floor of an underwater basin: dunes, translucent veils, crystal outcrops, tall crystal "spires", and a hole that opens onto a cavern. This page explains how that ground is generated, what sits on it, and what is a rendering effect rather than geometry.

Source folder: [`Project03_Born-Another/src/playground/finalHabitat/`](../Project03_Born-Another/src/playground/finalHabitat)

| Part | Kind | Main source |
|---|---|---|
| [1 · Noise](#1-noise) | Procedural function | `../../worldFinal/noise.js` |
| [2 · Ground height field](#2-ground-height-field) | Procedural geometry | `habitatField.js`, `habitatTerrainBuild.js` |
| [3 · The mesh and "height as meshed"](#3-the-mesh-and-height-as-meshed) | Procedural geometry | `habitatField.js` → `GROUND_GRID`, `groundMeshHeight()` |
| [4 · Veils](#4-veils) | Procedural geometry + transparency | `habitatField.js` → `habitatVeil()`, `habitatVeilHeight()` |
| [5 · Things on the ground](#5-things-on-the-ground) | Seeded placement + procedural meshes | `habitatGrowthBuild.js`, `emberCrystals.js`, `crystalSpires.js` |
| [6 · The Underworld](#6-the-underworld) | Two more height fields | `caves.js`, `caveGeometry.js`, `Caves.jsx` |
| [7 · Atmosphere and light](#7-atmosphere-and-light) | Rendering only | `HabitatAtmosphere.jsx`, `HabitatScene.jsx` |
| [8 · Camera and navigation](#8-camera-and-navigation) | Interaction | `Experiment07.jsx`, `caves.js` |

---

## 1 · Noise

All terrain uses one deterministic **value noise + fBm** (`worldFinal/noise.js`, `fbm2(seed, x, z, {octaves})`).
- An integer hash of `(seed, ix, iy, channel)` gives a value at each lattice point.
- A quintic fade (`6t⁵ − 15t⁴ + 10t³`) interpolates between points, so the result is C1-smooth.
- Octaves are summed at doubling frequency.

The habitat seed is `HABITAT_SEED = 4127`. The same seed always produces the same world.

**Why value noise and fBm?** It's cheap, it can run identically in JS (for placement and collision) and on the GPU, and stacking octaves gives the rounded, wind-combed dune shapes I wanted. Noise Lab (Project 02) was where I first compared noise types; see [Learning Journey](02-learning-journey.md#stage-0--initial-test-and-noise-lab).

## 2 · Ground height field

**Design intention.** The body rests in a quiet clearing at the origin. Around it the land rises in three depths, so the eye stays on the life.

`habitatHeightBase(x, z)` sums layers, each faded in by distance `r` from the centre with a smoothstep:

| Depth | Radius | Layers (frequency · amplitude) |
|---|---|---|
| **Near** (the clearing) | 0–8 | mounds fBm (0.21 · 0.6), a soft rise behind (+2.6) and to the sides (+1.9), a low foreground lip, a nearly flat clearing floor (±0.05) |
| **Mid** (dune fields) | 8–60 | fBm (0.035 · 3.2) plus warped sine dunes `(sin(0.09x + 0.05z + warp)·0.5+0.5)² · 2.2` |
| **Far** (ridges and rim) | 60–340 | soft-ridged fBm (0.008 · 26), and a basin rim rising 38 units toward `HABITAT_RADIUS = 340` |

The soft ridge is `1 − (√(n² + k²) − k)`. It turns noise `n` into a rounded crest along its zero line instead of a sharp V.

`habitatHeightFine()` adds small satin ripples near the centre: wind-combed dune swells, lumps and grain. They fade out between r = 30 and 90.

`habitatColor()` tints the sand by height and slope.

> **TODO(author):** Add a 3-step image: base mesh (wireframe) → displaced terrain → final shaded terrain, from the same camera. Suggested path: `docs/assets/image/world/terrain-steps.jpg`.

## 3 · The mesh and "height as meshed"

The ground is a **polar grid** (`GROUND_GRID = { rings: 300, segments: 420, power: 2.4 }`).
- Ring radii follow `R · (i/rings)^2.4`, so rings are dense near the clearing and coarse far away. Most of the triangle budget goes where the camera is.
- Alternate rings are offset by half a segment to avoid long slivers.

**A problem this caused.** Far out, the large triangles interpolate the field linearly and can differ from the exact height by up to ~0.25. Anything placed with the exact function floated or cut through the sand, leaving torn, jagged patches.

**The fix.** `groundMeshHeight(x, z)` finds the triangle under a point and interpolates the field at its three corners with barycentric weights. Residue, mounds and veils all sit on this "height as meshed", so they match the triangles exactly.

## 4 · Veils

Two translucent sheets drift over the near and mid field (up to `HABITAT_VEIL_RADIUS = 150`).
- **Coverage** (`habitatVeil`) is fBm × a streak pattern aligned with the dunes. It fades in after r ≈ 1.4–3, out toward the radius, and away from the cave throat.
- **Height** (`habitatVeilHeight`) lies on crests and bridges troughs. It is never under the meshed sand.

## 5 · Things on the ground

| Element | How it is made | Placement |
|---|---|---|
| **Crystal outcrops** | Druse clusters of chamfered quartz with a milky phantom inside large crystals, chips and frost-flower beads at the foot | Fixed seeded list `OUTCROPS` in `habitatField.js` |
| **Ember druses** | Amber crystals with a warm inner glow (`emberCrystals.js`) | On the ground and in the cavern |
| **Residue** | Pearl blobs, bead clusters, membrane flakes in the organism's own materials; "no grass, no leaves" | `SPORES`, `TUFTS`, `FROND_CLUMPS` + `habitatRng` |
| **Crystal spires** ("frost-crystal trees") | Recursive branching. 4 forms × 3 frosts. Each lineage grows its own mineral: spiral → quartz, segmented → selenite, trilobite → calcite | Mid and far distance only, never in the clearing. Each spire also gives a collider for the camera |

The spires carry the story: "what the oldest lives became". The same species → mineral mapping as the bodies' crystals ([05](05-life-generation.md#4-crystallization)) ties the landscape to the lives.

![Arrival: lives over the dunes with outcrops and spires](assets/image/final/01-arrival.jpg)
<sub>Near field: the clearing and crystal outcrops. Far field: spires as silhouettes in the fog.</sub>

## 6 · The Underworld

One hole in the sand (`UNDERWORLD.hole`: x −46, z 26, radius 5.5) opens onto a cavern (radius 34, depth 13).
- **Around the hole** (`habitatSurfaceHeight`), the sand levels to a rim and slumps toward the opening. Seven spiral grooves draw the sand in: `sin(7a − 7.5·log d)`.
- **The cavern** is two more height fields (`caves.js`): a floor of drifted sand, and a ceiling that is the dunes' underside, sagging into pillars where it meets the floor.
- Light from the hole falls as a pool on the floor (`caveGeometry.js`). Lilac quartz and amber druses grow on floor, walls and ceiling.
- Kept remains rest here as cut-out images in niches. Approaching one draws a white leader line to a tag linking to its Archive card.

![The Underworld cavern](assets/image/final/06-underworld-cave.jpg)
<sub>The cavern under the dunes with two kept lives.</sub>

## 7 · Atmosphere and light

These are **rendering effects, not geometry**:
- fog and underwater colour grading
- light shafts from the surface
- bloom
- a sanitize pass that removes NaN / Inf pixels before bloom (see [07](07-debug-layers.md#6-url-debug-flags))

**The whole medium answers the environment** ([`habitatTone.js`](../Project03_Born-Another/src/playground/finalHabitat/habitatTone.js)). The reference water (T 0.38, M 0.68, U 0.12) gives exactly the base palette. Moving away from it changes the atmosphere:

| Water | Atmosphere |
|---|---|
| cold | icy blue water, clear long view, white light, bright caustics |
| warm | peach / amber haze, golden light, sun-warmed sand and crystals |
| wet | dense, soft, pale haze (short view), heavier veils |
| dry | crisp grey clarity (long view), thin veils, sharp caustics |
| turbulent | sandy storm haze, thicker fog, dust lifted off the floor, dim light, busy particles |
| moisture rising past the calm habitat | a rainbow film on the ground |
| `dusk` (end of a life) | everything is pulled toward night |

![Deep freeze vs. Storm](assets/image/world/atmosphere-freeze-vs-storm.jpg)
<sub>The same habitat about 30 s after pressing the **Deep freeze** preset (left: T 0.04, M 0.82, U 0) and then **Storm** (right: T 0.22, M 0.60, U 0.85). Cold, wet, calm water is clear and blue with a rainbow film on the sand. Storm water is a dim, thick haze. The terrain geometry is identical; only the atmosphere and the lives changed. The lives drift, so the view is not pixel-identical. Local run.</sub>

## 8 · Camera and navigation

- Controls: WASD to explore, Q / E for elevation, scroll to zoom, drag to orbit, right-drag to look.
- The camera stays above `habitatHeight()` and outside the spire colliders. In the cavern, `caves.js` gives it a two-layer collision (floor and ceiling).
- The descent at the start (from the light at the surface down to the dunes) is `worldOpening.js` / `WorldOpening.jsx`. It can be skipped.
- The world keeps running while you visit other pages. Only **Start a new world ↺** (with a confirm click) or a page reload restarts it.

## Findings and limits

- One height function serves rendering, placement, camera collision and the cave rim. That kept everything consistent, but every new object had to use the meshed height, not the exact one.
- Most of the world is placed from fixed seeded lists. It's the same world every visit (seed 4127). The variation is in the lives, not the terrain.
- The terrain *geometry* does not respond to the lives or to language. The lives and the atmosphere (tone, fog, light, veils, particles) do.
