# 03 · System Architecture

[← Back to README](../README.md) · Previous: [02 Learning Journey](02-learning-journey.md) · Next: [04 World Generation](04-world-generation.md)

This page shows how the parts of World Final connect: what feeds what, which state is shared and where the loops are. Each box links to the page that explains it.

## Data flow

```mermaid
flowchart TB
  subgraph INPUT["Viewer"]
    W["Words<br/>typed or spoken"]
    SL["Base sliders<br/>+ presets"]
    CAM["Camera position<br/>(where you stand, what you watch)"]
  end

  subgraph LANG["Language (06)"]
    AI["/api/interpret<br/>AI or rule parser"]
    INF["languageInfluence.js<br/>bounded, fading effects"]
  end

  ENV(["Shared water<br/>temperature · moisture · turbulence"])

  subgraph LIFE["Each life (05)"]
    HIS["History<br/>marks · average water · watched side"]
    MOR["Morph<br/>ridge · shrink · bubble · strata"]
    CRY["Crystallization level<br/>→ habit + cut"]
    AGE["AGE clock<br/>→ wither · coil · death"]
    BODY["Body mesh + shaders<br/>CrystalBody.jsx"]
  end

  subgraph WORLD["World (04)"]
    TER["Terrain field<br/>habitatField.js"]
    TONE["Atmosphere tone<br/>habitatTone.js"]
  end

  subgraph AFTER["After death (05)"]
    LOG["Life log"]
    ARC["Archive<br/>localStorage"]
    UND["Underworld niches"]
  end

  W --> AI --> INF --> ENV
  SL --> ENV
  ENV --> MOR & CRY & HIS & TONE
  CAM --> HIS
  CRY -- "freezes form at 0.35–0.6" --> MOR
  HIS --> BODY
  MOR --> BODY
  CRY --> BODY
  AGE --> BODY
  TER -- "rest height, collisions" --> BODY
  BODY --> LOG
  ENV --> LOG
  W --> LOG
  LOG -- "keep" --> ARC --> UND
```
<sub>Implementation diagram drawn from the source code. The arrows are the real dependencies; there are no arrows back from the body to the water.</sub>

![Language → Environment → Crystallization mapping sheet](assets/image/final/language-environment-crystallization.jpg)
<sub>The same system as a design sheet (November 2026): how words shift the water, how the water shapes the form and its crystals, and what remains. It is also shown at the end of the website's System page (`#system`, section 05).</sub>

**Reading the diagram.**
- **One shared state, many readers.** The water (T, M, U) is the hub. The body's morph, its crystallization, its history and the atmosphere all read it. None of them write back to it.
- **One internal feedback.** Crystallization freezes the morph: the higher the crystal level, the less the form follows the water (`open = 1 − smooth(0.35, 0.6, level)`).
- **The viewer acts in two ways.** Directly, by changing the water with words or sliders. Indirectly, by where they stand and what they watch, which decides where marks land and where the body flares open.
- **The AGE clock is not under the viewer's direct control.** The central life ages at a fixed rate (`WORLD_AGE_RATE`, about 3.7 minutes from AGE 0.14 to 1). The other lives (kin) age faster in warm water, because the population sim's metabolism is `0.55 + 0.9·T` (`populationSim.js` → `environmentFactors`). Words never set AGE directly. They change *how* a life ends, and only through the water.

## Components

| Component | Input | Output | Responsibility | Source |
|---|---|---|---|---|
| Speech input | microphone | transcript | Browser speech recognition | `finalHabitat/speechInput.js` |
| Interpreter | text | 8-field interpretation | Read meaning; never touch geometry | `server/interpret/` |
| Language influence | interpretation | Δ T/M/U over time | Scale, cap (±0.5 / ±0.6 total), ease in / hold / release | `languageAsEnvironment/languageInfluence.js` |
| Environment | base sliders + influence | effective T/M/U in [0, 1] | One water shared by every life | `composeEnvironment()`, `Experiment07.jsx` |
| History | water, viewer direction, dt | marks, average water, watched side | What a life remembers | `finalHabitat/unfoldForm.js` → `updateHistory` |
| Character | history, seed, species | lobeCap, coilMax, opening, axis | Make each life individual | `unfoldForm.js` → `characterOf` |
| Morph | water, crystal level | ridge / shrink / bubble / strata weights | The water reshapes the body | `unfoldForm.js` → `stepMorph` |
| Crystallization | water | level 0–1, phase | Cold × wet × calm sets the target | `crystalForm/crystallization.js` |
| Body | all of the above + AGE | mesh, crystals, petals, fibres | Draw the life | `finalHabitat/CrystalBody.jsx`, `habitatShaders.js`, `crystalShapes.js` |
| Kin | water, population sim | other lives around the hero | Several lives in one water | `habitatKin.js`, `useHabitatKin.js` |
| Death | AGE, time since death | coil, sink, dusk, reveal | End of life, identification | `finalHabitat/habitatFossil.js` |
| Life log → Archive | events during life | saved record, name, cut-out | Keep the remains | `lifeLog.js`, `archive.js`, `specimenTitle.js`, `snapshotCutout.js` |
| Terrain | seed | heights, normals, colliders | The ground and the cave | `habitatField.js`, `caves.js` |
| Atmosphere | water, dusk | palette, fog, light | The medium answers the water | `habitatTone.js`, `HabitatAtmosphere.jsx` |

## Site structure

World Final is one route in a single-page React app with hash routing (`src/modes.js`, `src/App.jsx`). The other routes show how the project got there:

| Section | Route | Role |
|---|---|---|
| Concept | `#concept` | Statement of intent |
| Studies | `#shader` `#scatter` `#path` `#particle` `#explore` `#lsystem` `#material` | Technical studies on one organism |
| System | `#system` | Midterm architecture and crystal-growth diagrams (01–03), the change from the midterm's proposed care loop to World Final (04), and the World Final mapping sheet (05) |
| Midterm | `#world` | World V2 and the Life Engine (the midterm world) |
| Playground | `#playground` | Experiments 01–06 |
| **World Final** | `#world-final` | **The final piece** (Experiment 07) |
| Archive | `#archive`, `#archive/<key>` | Kept remains |

**Stack.** React 19, @react-three/fiber 9, drei 10, three r186, Vite 8 and oxlint, hosted on Firebase Hosting.

![Earlier system diagram from the midterm](assets/image/concept_diagram02.png)
<sub>Midterm diagram (October): one Life Engine with two views of it, exterior and interior. This was the plan at the time. The final architecture above replaced the interior view with a shared habitat.</sub>
