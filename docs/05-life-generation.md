# 05 · Procedural Life Generation

[← Back to README](../README.md) · Previous: [04 World Generation](04-world-generation.md) · Next: [06 Language Interaction](06-language-interaction.md)

This is the core technical page. It explains how a life in World Final gets its body, how the water changes that body, how it crystallizes, dies and is kept. All numbers below are copied from the source and linked to it.

Source folder: [`Project03_Born-Another/src/playground/finalHabitat/`](../Project03_Born-Another/src/playground/finalHabitat)

| Layer | What it decides | Main source |
|---|---|---|
| [1 · Base morphology](#1-base-morphology) | Species, rest silhouette, seed | `CrystalBody.jsx`, `../finalForm/exp05SurfaceEvaluator.js`, `../finalForm/exp05MorphologyTypes.js` |
| [2 · History and character](#2-history-and-character) | What a life remembers, and how that makes it individual | `unfoldForm.js` (`updateHistory`, `characterOf`, `bodyFactors`) |
| [3 · Environment → form](#3-environment--form) | How warm / cold / wet / turbulent water reshapes the body | `unfoldForm.js` (`morphTargets`, `stepMorph`), `habitatShaders.js` |
| [4 · Crystallization](#4-crystallization) | Level, habit and cut of the crystals | `../crystalForm/crystallization.js`, `unfoldForm.js` (`CRYSTAL_MODES`), `crystalShapes.js` |
| [5 · Life cycle and death](#5-life-cycle-and-death) | AGE, withering, coiling, sinking | `../Experiment07.jsx`, `habitatFossil.js` |
| [6 · Remains and Archive](#6-remains-and-archive) | What is saved, and where | `lifeLog.js`, `archive.js`, `specimenTitle.js`, `snapshotCutout.js` |

---

## 1 · Base morphology

**Design intention.** Lives of one species should look related, but no two should end the same.

**Algorithm.** The body is a closed surface defined by a *radius field*: for every unit direction from the centre, a function returns a rest radius. The mesh is an icosphere (`IcosahedronGeometry(1, 28)`, `BODY_DETAIL = 28`) whose vertices are pushed out to that radius. Different species are different radius fields on the same contract (direction → rest radius). This idea came from the Morphology Lab (Playground 03), which compared flattened, spiral and segmented rest shapes in one viewport.

**Implementation.** `CrystalBody.jsx` builds the membrane on the shared surface evaluator from the Final Form Lab (`createExp05SurfaceEvaluator`). Each body has several parts: a transmissive, iridescent **membrane**, an inner **nucleus**, **fibres** that converge on the body's own axis, **petals**, and **crystal clusters** that erupt from its growth sites.

**Species in World Final** (`habitatFossil.js` → `BODY_MORPH`, `FOSSIL_BY_SPECIES`):

| Species | Living silhouette | Remains it becomes |
|---|---|---|
| `spiral` | Coils as it ages | Ammonite |
| `segmented` | Transverse bands | Dickinsonia |
| `trilobite` | Meridian bundles | Trilobite |

> **TODO(author):** Add a side-by-side screenshot of the three species at the same AGE. Suggested path: `docs/assets/image/life/species-compare.jpg`.

---

## 2 · History and character

**Design intention.** The final form should be the life's own. It keeps what happened to it.

**Algorithm.** `updateHistory()` runs every frame and records three things:

1. **The average water it lived in.** A long running average of temperature, moisture and turbulence, weighted `k = dt / max(20, t)`.
2. **Marks.** When the water shifts by enough, a mark is pressed into or raised from the skin.
   - Size of a shift: `shift = |ΔT| + 0.7·|ΔM| + |ΔU|`.
   - A mark is made when `shift > 0.07` and at least 3 s have passed since the last one.
   - The mark is placed on the side facing the viewer (if they are near), otherwise in a seeded random direction.
   - Warming swells the skin and cooling presses it in. Amplitude `= sign · clamp(0.05 + 0.5·shift, 0.05, 0.2)`; turbulence adds a ripple.
   - At most `MAX_MARKS = 10` are kept; the weakest are forgotten first.
3. **Where it was watched from**, and for how long.

`characterOf()` turns the history into a deterministic, quantised character:

| Character value | Formula (from source) | Effect |
|---|---|---|
| `lobeCap` | `clamp(0.5 + 0.25·rand + 0.2·(1−restless) − 0.04·marks, 0.4, 0.88)` | How far the species form emerges. Never 1, so the species never fully takes over |
| `coilMax` | `clamp(0.3 + 0.35·cold + 0.15·(1−restless) + 0.15·rand, 0.25, 0.8)` | How far a spiral coils: more in cold, calm water |
| `opening` | from the watched direction, if watched for long enough | A flared lip on the side it was watched from |
| `axis` | the watched direction, or seeded random | The pole its fibres converge on |

`bodyFactors()` turns the marks into a radial offset per vertex. Each species leaves a different kind of mark (`SPECIES_FORM.marks`): `spot` (spiral), `band` around the whole segment (segmented), `cluster` of small swellings (trilobite).

**Findings.** Two lives of the same species and seed, shown the same words at different moments or watched from different sides, end with different marks, coil and opening. This was the fix for an earlier problem: remains of one species looked alike in the Archive.

---

## 3 · Environment → form

**Design intention.** The user never touches the body. The body answers the water.

**Algorithm.** `morphTargets(env)` maps the water to four morph weights, each through a smoothstep:

| Morph | Driven by | Range (smoothstep edges) | What it does to the body |
|---|---|---|---|
| `ridge` | warm | temperature 0.52 → 0.90 | Ridges rise along the fibres |
| `shrink` | cold | temperature 0.48 → 0.12 | The body contracts, tightens and wrinkles |
| `bubble` | wet | moisture 0.55 → 0.95 | Blisters swell out of the skin; more petals |
| `strata` | turbulent | turbulence 0.15 → 0.75 | The body stratifies into stacked bands |

Each species multiplies these by its own **gain** (`SPECIES_FORM`):

| Species | ridge | shrink | bubble | strata | Ridge pattern | Blister scale |
|---|---|---|---|---|---|---|
| spiral | 1.4 | 0.8 | 0.5 | 0.6 | spiral | 3.2 |
| segmented | 0.7 | 1.3 | 0.7 | 1.6 | rings | 3.6 |
| trilobite | 0.7 | 1.0 | 1.5 | 0.7 | meridian | 6.0 |

`stepMorph()` keeps three layers per morph:

```js
// unfoldForm.js — stepMorph (abridged)
const open   = 1 - smooth(0.35, 0.6, level)       // frozen once crystallized
const follow = (1 - Math.exp(-step / 4)) * open    // ~4 s to follow the water
const fade   = Math.exp(-step / 130)               // memory fades over ~130 s
m.live[k]   += (target[k] - m.live[k]) * follow
m.memory[k]  = Math.max(m.memory[k] * fade, m.live[k])
want         = Math.max(m.live[k], 0.6 * m.memory[k])   // 60% of the past stays
```

- **live** follows the current water.
- **memory** holds the strongest past value and fades slowly.
- **shown** is what you see: at least 60% of the memory remains even after the water returns to neutral.

The relief itself is computed in the membrane shader (`habitatShaders.js`). `shapeRidge`, `shapeBubble` (a 3D cell pattern of spherical caps) and `shapeStrata` in `unfoldForm.js` are JS mirrors of the same shader functions, used for tests and for placing crystals on the deformed skin.

![One life under cold, warm and wet water](assets/image/final/03-form-triptych.jpg)
<sub>The same life as its water turns cold (left), warm (centre) and wet (right). Screenshot from World Final.</sub>

> **TODO(author):** For a controlled comparison, capture the same seed and AGE with only one parameter changed (e.g. turbulence 0 → 0.8 to show `strata`). Suggested path: `docs/assets/image/life/strata-sweep.jpg`.

---

## 4 · Crystallization

**Design intention.** Crystallization is how a life ends: its form slowly sets.

**Algorithm.** `crystallizationTarget()` ([`crystallization.js`](../Project03_Born-Another/src/playground/crystalForm/crystallization.js)):

```js
cold       = 1 - temperature
nucleation = clamp01(cold * 1.32 - 0.3)        // cold starts it
mass       = 0.42 + 0.58 * moisture            // moisture feeds it
stability  = 1 - 0.78 * turbulence             // turbulence breaks it
target     = clamp01(nucleation * mass * stability)
```

So the target is roughly **cold × wet × calm**. At temperature ≥ 0.77 there is no nucleation at all.

`stepCrystallization()` eases the live level toward the target. Each direction uses its own rate:

| Direction | Rate (s⁻¹) | Note |
|---|---|---|
| Growing | 0.34 × (1 + 1.6·dry) | `dry = smoothstep(0.5, 0.1, moisture)`, so dry water crystallizes up to 2.6× faster |
| Melting | 0.55 | Goal below the current level, turbulence ≤ 0.4 |
| Fracturing | 0.90 | Goal below the current level, turbulence > 0.4 |

The HUD names the phase from the level and its rate (`crystallizationState`): Fluid, Nucleating, Crystallizing, Holding, Crystalline, Thawing, Fracturing.

Moisture plays two roles that pull in different directions. Wet water raises the *target* (more mass), but dry water reaches its target *faster*.

**Habit and cut.** Two things decide what the crystals look like:

1. **Habit** comes from the species (`SPECIES_FORM.habit`):
   - spiral → `prisms` (a druse of stout terminated columns)
   - segmented → `plates` (stacked satin blades)
   - trilobite → `blocks` (iridescent cubic aggregates)
2. **Cut** comes from the dominant morph when crystallization takes hold (level > 0.25, `crystalModeOf`), and is kept afterwards (`CRYSTAL_MODES`):

| Dominant morph | Crystal length × | Width × | Extra |
|---|---|---|---|
| plain | 1.0 | 1.0 | — |
| ridge (warm) | 1.25 | 0.85 | prism faces |
| shrink (cold) | 0.7 | 0.9 | — |
| bubble (wet) | 0.5 | 1.3 | — |
| strata (turbulent) | 0.6 | 1.2 | tabular, tilted 0.3 toward the skin |

**Freezing.** The shape stops following the water between crystallization levels 0.35 and 0.60 (`open = 1 − smooth(0.35, 0.6, level)`). After that, only the crystals keep growing.

![A life crystallizing](assets/image/final/04-crystallizing.jpg)
<sub>Late in life, in cold, wet, calm water: the body has unfolded and its crystals are setting.</sub>

---

## 5 · Life cycle and death

**Algorithm** (constants from [`Experiment07.jsx`](../Project03_Born-Another/src/playground/Experiment07.jsx) and [`habitatFossil.js`](../Project03_Born-Another/src/playground/finalHabitat/habitatFossil.js)):

| Constant | Value | Meaning |
|---|---|---|
| `WORLD_START_AGE` | 0.14 | You meet the central life young |
| `WORLD_AGE_RATE` | (1 − 0.42) / 150 per s | From 0.14 to 1.0 takes ≈ 222 s ≈ 3.7 minutes |
| `WITHER_START` | 0.70 | Final withering eases in from here |
| `coilAmount` | smooth(0.86, 1, AGE) | A spiral coils into its husk over the last stretch, complete at death |
| `KIN_LIFESPAN` | 80–260 s | The other lives (kin) have their own spans, in a neutral medium |

After death (`deathPhases(t)`, t in seconds since death), these phases overlap:

| Phase | Eases over | What happens |
|---|---|---|
| coil | 0 → 3.2 s | The husk finishes coiling |
| sink | 0.5 → 6 s | It settles onto the sand |
| dusk | 1.5 → 6.5 s | The rest of the habitat darkens |
| reveal | 5.5 → 7.5 s | The identification card appears |

Nothing changes shape after death. The body only falls and petrifies.

![Remains after death](assets/image/final/05-remains.jpg)
<sub>The moment after death: the water darkens and the body, frozen in its last form, turns to stone.</sub>

---

## 6 · Remains and Archive

**Implementation.**
- **`lifeLog.js`** records each life while it lives:
  - when it was born and when it ended
  - how long it was watched
  - the words said into the water (up to 200)
  - one sample per second of the water and crystallization level (up to 900)
  - when crystallization crossed 0.25, 0.5, 0.75 and 0.95
- **`archive.js`** keeps the lives the viewer chooses to keep. They are stored in the browser's `localStorage` under `born-another.archive.v1`, with at most `ARCHIVE_LIMIT = 60` entries. Every access is guarded, so the page still works where storage is blocked.
- **`specimenTitle.js`** names each kept life from the feelings and words of its own interaction, so names are not just the species.
- **`snapshotCutout.js`** makes the background-free cut-out of the remains, used on the Archive card and in the Underworld.

**Limits.** The Archive is per browser: it doesn't sync between devices, and clearing site data deletes it. The world itself is not saved: reloading the page starts a new world (the kept remains stay).

<img src="assets/image/final/05-archive-card.png" width="360" alt="Archive card">

<sub>An Archive card (`#archive/<key>`): a name drawn from the life's own story ("Dew-heavy Glass"), species, lifespan, average water, final condition, a life timeline and the last words said into its water. Captured from a local test run in which AGE was moved forward by hand, so the lifespan is short; without GPU rendering, the remains cut-out was not captured and the glow placeholder shows instead.</sub>

> **TODO(author):** Replace `docs/assets/image/final/05-archive-card.png` with a card exported from your own run (**EXPORT CARD** on the card page). Keep the same file name, and then shorten the caption above.
