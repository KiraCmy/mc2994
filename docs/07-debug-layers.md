# 07 · Debug Layers and Simulation Monitoring

[← Back to README](../README.md) · Previous: [06 Language Interaction](06-language-interaction.md) · Next: [08 Reflection](08-reflection.md)

A procedural world is hard to debug by looking at the final image: many systems draw on top of each other, and most values change every frame. This page lists the tools I built to see inside the simulation, what each one shows, and a few real problems they helped me find.

| # | Debug layer | Where | What it shows |
|---|---|---|---|
| 1 | [System view: procedural anatomy](#1-system-view-procedural-anatomy) | World Final → **System** | The selected body's mesh as wireframe, and its rest vs. deformed vertices |
| 2 | [System view: live debug readout](#2-system-view-live-debug-readout) | World Final → **System** | fps, draw calls, triangles, seed, species, AGE, stage, crystal level, T/M/U, tagged *procedural* or *ai* |
| 3 | [Layers panel](#3-layers-panel) | World Final → **Layers** | Turns 10 render layers on and off independently |
| 4 | [Environment and crystallization HUD](#4-environment-and-crystallization-hud) | World Final, right panel | Base slider value vs. value moved by words, crystallization level, phase and a one-minute history graph |
| 5 | [System Reveal](#5-system-reveal) | World Final → **System Reveal** (bottom right, with a life selected) | The four-step chain drawn over the live screen |
| 6 | [URL debug flags](#6-url-debug-flags) | Any page, `?flag` | Magenta NaN pixels, crystal debug, cave start pose, Windows particle bisect |
| 7 | [Playground inspectors and A/B views](#7-playground-inspectors-and-ab-views) | `#playground` | Agent Inspector, Compare A/B, influence-field tint, growth-site anchors |
| 8 | [Unit tests and the mock interpreter](#8-unit-tests-and-the-mock-interpreter) | `node --test`, `BA_AI_PROVIDER=mock` | Pure functions tested without a GPU or an API key |

---

## 1 · System view: procedural anatomy

Source: [`SystemView.jsx`](../Project03_Born-Another/src/playground/finalHabitat/SystemView.jsx), drawn in `CrystalBody.jsx`.

Select a life, open **System**, then choose one view (only one is drawn at a time; "off" leaves the world as it is):

| View | What is drawn | What it is for |
|---|---|---|
| **Geometry** | The membrane as a wireframe: the same mesh, not a copy (`mat.wireframe = inspect === 'geometry'`) | Check mesh density (icosphere detail 28), see where species lobes stretch triangles, and spot collapsed or inverted faces |
| **Deformation** | Blue lines: direction × rest radius (the calibrated rest, before species morph and radial deformation). White lines: the same vertex after radial deformation and history marks | See *how far* and *where* the environment and the life's history moved the body, separately from the shading |

![System view: geometry](assets/image/debug/system-geometry.jpg)
<sub>System → Geometry on the central life (spiral, seed 884731, AGE 0.16). The membrane's own mesh is drawn as wireframe; the Live debug panel on the left shows the values tagged *procedural*. Local run (frame-rate rows show "…" because the capture used software rendering).</sub>

![System view: deformation](assets/image/debug/system-deformation.jpg)
<sub>System → Deformation on the same life: the blue lines trace the calibrated rest radius; the white lines are the vertices after radial deformation and history marks. Local run.</sub>

> The on-screen note says: "Shader and growth views are not in this step." Material and crystal-growth layers were planned but not built. Only Geometry and Deformation exist.

## 2 · System view: live debug readout

The same panel lists live values read from the refs the world already keeps (no extra simulation):

| Row | Source | Tag |
|---|---|---|
| Frame rate, Draw calls, Triangles | renderer probe | procedural |
| Seed, Species, Age, Stage | the selected life | procedural |
| Crystal | crystallization level | procedural |
| Temperature, Moisture, Turbulence | effective water | **ai** if words are currently moving it (sum of influence ≥ 0.01), otherwise procedural |
| Last words | the last expression | ai |

The *procedural / ai* tag answers the question "did the AI cause this, or the rules?" at a glance. That is the same distinction made in [06](06-language-interaction.md).

## 3 · Layers panel

Source: `Experiment07.jsx` (the `layers` state). Ten checkboxes, all on by default:

`Crystal lattice` · `Petals (Final Form)` · `Membrane frost` · `Nucleus fibres` · `Crystal outcrops` · `Terrain veils` · `Splash crowns` · `Residue` · `Kin (other lives)` · `Bloom`

**Why it helps.** When something looks wrong (a flicker, a dark patch, a drop in frame rate), turning layers off one by one finds the system responsible. Bloom on its own is a common culprit for full-screen flashes (see `?nan=1` below).

| Geometry | Deformation |
|---|---|
| ![System view, Geometry, on my machine](assets/image/debug/gpu-system-geometry.jpg) | ![System view, Deformation, on my machine](assets/image/debug/gpu-system-deformation.jpg) |

<sub>Checking the live state on my own machine (GPU rendering). The central life (spiral, seed 884731) in warm, fairly dry water (T 0.70, M 0.32, U 0.15), so crystallization stays low at 0.05. **Left:** System → Geometry draws the membrane's own mesh as wireframe. **Right:** System → Deformation shows the calibrated rest radius (blue) against the deformed surface (white). The Live debug panel reports the frame rate (45–48 fps here) next to the seed, AGE, crystal level and water values, so I can tell whether a visual change or a drop in frame rate comes from the body or from the rest of the scene. The Layers button sits under the crystallization readout on the right.</sub>

## 4 · Environment and crystallization HUD

- Each environment slider shows the **base** value and, when words have moved it, the **current** value. A hover title says "Your words moved it from …".
- The crystallization readout shows level, target, rate and the phase name (`crystallizationState`: Fluid / Nucleating / Crystallizing / Holding / Crystalline / Thawing / Fracturing).
- A small graph plots crystallization over the last minute (56 samples, one every 0.6 s while the world runs).

This was the first place to look when the body "didn't crystallize": the target, not the level, tells you if the water allows it at all (target = 0 above temperature ≈ 0.77).

## 5 · System Reveal

Source: [`systemReveal.js`](../Project03_Born-Another/src/playground/finalHabitat/systemReveal.js), `SystemReveal.jsx`. With a life selected, the **System Reveal** toggle draws one line over the live screen through four labelled nodes, in about 7.5 s:

| Step | Label | Anchored to |
|---|---|---|
| 01 | Language Input — *Natural language as a generative cue* | the input field |
| 02 | Parameter Mapping — *Interpret and map into world parameters* | the parameter sliders |
| 03 | Environmental Response — *World conditions shift* | the water (upper left) |
| 04 | Morphological Response — *Form evolves in response* | the selected body |

It is partly a debug view and partly an explanation for the viewer. It shows that the chain really runs, in order, on the live state. The layout function is pure and unit-tested (`systemReveal.test.js`), so the labels never overlap.

> **TODO(author):** Add a screenshot or short GIF of the System Reveal (select a life, then press **System Reveal** in the bottom-right). Suggested path: `docs/assets/image/debug/system-reveal.jpg`.

## 6 · URL debug flags

| Flag | Source | Effect |
|---|---|---|
| `?nan=1` | `HabitatAtmosphere.jsx` | A sanitize pass guards the bloom chain against NaN / Inf / runaway HDR pixels. With the flag, bad pixels are painted **magenta** instead of black |
| `?crystalDebug` | `worldv2/WorldViewport.jsx` | Crystal debug drawing in World V2 |
| `?cave=hole` / `?cave=inside` | `Caves.jsx` | Start exploring at the Underworld rim or inside the cavern, without walking there |
| `?baDiag=mount\|cpu\|geom\|simple\|gpu` | `particleDiag.js` | Bisect modes for the Windows particle freeze, with an on-screen build badge |

## 7 · Playground inspectors and A/B views

| Tool | Experiment | What it showed |
|---|---|---|
| **Compare A/B**: baseline vs. affected, same seed, AGE and clock | 01 Language as Environment; World V2 Compare | Whether a change came from the environment or was already in the seed |
| **Show Temperature Influence Field**: temporary cool/warm vertex tint | 01 | Where the spatial temperature field acts on the surface |
| Developer feedback: intent, concepts, impulse sizes, Applied / Ignored | 01 | Why a sentence did or didn't move the water |
| Environment history sparkline (`EnvHistoryGraph.jsx`) | 01 | Whether repeated words really accumulate |
| **Agent Inspector** (`CrystalAgentInspector.jsx`): per-agent state (Dormant / Growing / Branching / Stressed / Decaying), recent transitions | 05 Agent Behaviors | The crystal-agent state machine at work |
| Fixed vs. evolving panel; frozen membrane | 05 Agent Behaviors | Crystal growth isolated from membrane morph |
| Growth-site anchors with normal ticks (`GrowthSiteDebug.jsx`, off by default) | 04 Final Form Lab | Whether crystals sit on the deformed skin |

![Experiment 01 A/B compare](assets/image/born-another-playground-exp01-temp-spatial.jpg)
<sub>Experiment 01: Baseline (A) and Temperature Affected (B), same seed, AGE and clock.</sub>

## 8 · Unit tests and the mock interpreter

Most simulation logic is written as **pure functions** (no three.js, no DOM), which can be tested with Node's built-in runner:

```bash
cd Project03_Born-Another
node --test src/playground/finalHabitat/*.test.js     # World Final systems
node --test server/interpret/*.test.js                # language interpreter
```

There are test files for the terrain field, caves, crystal spires, kin, the fossil and death phases, the archive, the life log, specimen titles, the System Reveal layout, speech input and more. `BA_AI_PROVIDER=mock` returns fixed answers for known sentences with no network and no cost, so language → world behaviour can be checked repeatably.

**Result of a run on Dec 17, 2026** (Node 22, this repository at commit `b9bfc4c`):

| Suite | Tests | Pass | Fail |
|---|---|---|---|
| `src/playground/finalHabitat/*.test.js` (World Final) | 104 | 104 | 0 |
| `server/interpret/*.test.js` (interpreter) | 9 | 9 | 0 |
| All 50 test files in `src/` and `server/` | 300 | 299 | 1 |

The one failure is in an older Playground lab (`finalForm/exp05MorphologyTypes.test.js`, "material mode defaults to Pearlescent and survives morph presets": expected 1.35, got 1.2). A preset value was retuned after the test was written. It doesn't affect World Final.

> **TODO(author):** Either update that test's expected value or leave it and keep this note.

---

## Debug cases

Real problems and how they were found. Each is documented in the progress logs or the code.

| Observed problem | Tool / measurement | Cause | Fix |
|---|---|---|---|
| Full-screen white flashes on some machines | Sanitize pass + `?nan=1` (bad pixels turn magenta) | One NaN pixel (e.g. a degenerate normal on Apple GPUs) smeared by the bloom blur | Clamp and replace non-finite pixels before bloom (`SanitizeShader`) |
| Objects floating above or cutting into the sand far from the centre (torn, jagged patches) | Geometry wireframe + comparing heights | The polar ground mesh interpolates the field linearly; far out, triangles differ from the exact field by up to ~0.25 | Place everything with `groundMeshHeight()`, the height *as meshed* |
| Particle / Explore froze the whole browser on Windows + Chrome | `?baDiag` bisect modes + on-screen build badge (the console never flushed) | `GPUComputationRenderer` initialisation | GPGPU off on heavy / Windows hosts; full surface shader with rest positions in a geometry attribute |
| Body vanished as soon as AGE left 0 (Path study) | Shader compile log | Variable named `active`, a reserved GLSL word | Renamed |
| Repeated "rain" stalled near 0.56 | Experiment 01 env history sparkline | Impulses cancelled by damping (2.4/s) and relaxation (0.22/s) | Accumulated influence → target → soft follow |
| Frame stutter in Experiment 01 | — | `setSim` called every animation frame, re-rendering WebGL trees | Step in a ref; publish to React at ~10 Hz |

> **TODO(author):** If you remember a debug moment that used the System view or Layers panel directly, add it as a row (observed → tool → cause → fix).
