# 02 · Learning Journey

[← Back to README](../README.md) · Previous: [01 Concept](01-concept.md) · Next: [03 System Architecture](03-system-architecture.md)

This page follows the project from the first week of the course to World Final. Each stage records what I set out to do, how I tried it, what went wrong, what I learned and what I decided. The "what went wrong" notes come from the progress logs and the code; links to them are given at each stage.

> **TODO(author):** The first-person reflection lines marked below are placeholders. Rewrite them in your own words.

| # | Stage | When (first commit) | Where it lives |
|---|---|---|---|
| 0 | [Initial Test and Noise Lab](#stage-0--initial-test-and-noise-lab) | Aug 31 – Sep 23 | [`Project01_Initial-Test/`](../Project01_Initial-Test), [`Project02_Noise-Lab/`](../Project02_Noise-Lab) |
| 1 | [Concept: a life with a built-in end](#stage-1--concept-a-life-with-a-built-in-end) | Sep 28 | `#concept` |
| 2 | [Studies: one organism, many questions](#stage-2--studies-one-organism-many-questions) | Sep 29 – Oct 6 | `#shader` … `#material` |
| 3 | [World V2 and the Life Engine (midterm)](#stage-3--world-v2-and-the-life-engine-midterm) | Oct 13 | `#world` |
| 4 | [Midterm feedback: from an object to a world](#stage-4--midterm-feedback-from-an-object-to-a-world) | Oct 14 | [feedback summary](process/planning/BORN%20ANOTHER%20%E2%80%94%20Midterm%20Feedback%20Summary.md) |
| 5 | [Playground: one question at a time](#stage-5--playground-one-question-at-a-time) | Oct 21 – Nov 8 | `#playground` |
| 6 | [World Final: putting it together](#stage-6--world-final-putting-it-together) | Nov 8 – Dec 17 | `#world-final` |
| 7 | [Where I ended up](#stage-7--where-i-ended-up) | — | — |

---

## Stage 0 · Initial Test and Noise Lab

**Intention.** Learn the course tools: React, three.js, Vite and Git, and what "procedural" means in practice.

**Method.**
- **Project 01, Initial Test** (Sep 2) is a page of semi-transparent rectangular planes stacked in 3D. Layers, spacing, scale, opacity and a start/end colour are live sliders (`Project01_Initial-Test/src/generateLayerPlanes.js`, `ControlBar.jsx`). The form is generated from parameters, not modelled.
- **Project 02, Noise Lab** (Sep 9–23) is a curl-noise instrument. One 2D field is read as a map, a terrain, a simulation (wind, particles, erosion) and, separately, a voxel volume. The pipeline is FBM potential → shaping → finite-difference curl → height ([Noise Lab README](../Project02_Noise-Lab/README.md)).

| Project 01 · Initial Test | Project 02 · Noise Lab (3D tab) |
|---|---|
| ![](assets/image/journey/p01-initial-test.png) | ![](assets/image/journey/p02-noise-lab-3d.png) |

<sub>Both captured from local runs of the current code on Dec 17.</sub>

**What I ran into.** A heightfield can't make caves or overhangs, so the voxel tab had to sample a separate 3D density function instead of the curl heightfield.

**What I learned.**
- A seeded, parameterised field is the identity of a world. Several views can read the same arrays.
- Shaders can colour and displace from uniforms instead of baked textures.

**Decision.** In Noise Lab the user keeps adjusting a terrain they own. For Project 03 I wanted to change that contract: the user would look after something that will end.

> **TODO(author):** One or two sentences on where you were as a beginner (e.g. first time using three.js / Git?).

---

## Stage 1 · Concept: a life with a built-in end

**Intention.** Start from the replicants in *Blade Runner* (1982): artificial life with a designed end. Which moments of a life designed to disappear are worth keeping?

**Method.** Concept essay, keyword images and a planned user journey (arrival → encounter → exploration → coexistence → death → a world that continues). See [01 Concept](01-concept.md).

![Concept translation: from film themes to procedural principles](assets/image/image%2011.png)
<sub>Concept translation: themes from the film turned into a procedural organism, a finite life cycle, persistent memory and preserving a moment.</sub>

**Decision.** Every later system had to serve one idea: a finite life whose form records what happened to it.

---

## Stage 2 · Studies: one organism, many questions

**Intention.** Learn the techniques on a single shared organism, locked to one seed and one AGE clock, so each study adds to the same life.

**Method.** Shader Studies 01–09 (surface, individuality, development, decay, trace, lifecycle, material, behaviour, layered), then Scatter, Path, Particle, L-System and Material tabs. Full log: [Born-Another.md](process/progress-recording/Born-Another.md).

| Study 03: development | Study 06: lifecycle decay | L-System on the surface |
|---|---|---|
| ![](assets/image/born-another-study-03-development.jpg) | ![](assets/image/born-another-study-06-lifecycle-decay.jpg) | ![](assets/image/born-another-lsystem-surface-web.jpg) |

**What went wrong** (from the progress log):

| Problem | Cause | Fix |
|---|---|---|
| Study 03 displacement barely changed the silhouette | Noise only pushed outward, and lighting still used the smooth sphere's normals | A bipolar noise field (ridges *and* valleys), an extra low-frequency ridge layer and approximate normals, so light follows the deformed surface |
| Study 09 looked like "a ball in a glass bubble" | Two nested meshes | One mesh; "layered" became material depth (fake interior glow and foil fracture) |
| Scatter growths read as separate objects (spikes, flowers) | Stalk + bulb and petal assets sat *on* the sphere | A single thin membrane fold with a flush root apron that blends into the host |
| Path study: the body vanished as soon as AGE left 0 | The growth shader used a variable named `active`, a reserved word in GLSL, so the vertex shader failed to compile | Renamed the variable; unused path slots are no longer normalised, so empty slots can't produce NaNs |
| Particle / Explore froze the whole browser on Windows + Chrome | `GPUComputationRenderer` (GPGPU) initialised on tab switch; the safe fallback then ignored the density slider and didn't follow AGE deformation | GPGPU off on Windows; the full surface vertex shader places particles with the same `macroMorphology` + `developmentDisplace` as the body ([technical log](process/planning/Born-Another-Technic-Log.md)) |

**What I learned.**
- Changing a vertex position isn't enough: normals must follow, or light flattens the form.
- Decay reads better through the material (thinning, discard against a seed-locked noise threshold) than as a global fade.
- When something "disappears", check shader compile errors first.

**Decision.** Keep one mesh, one seed and one clock as the source of truth, and make every other effect a reading of them.

---

## Stage 3 · World V2 and the Life Engine (midterm)

**Intention.** Turn the organism into something you can orbit, enter and that ages on its own.

**Method.**
- A deterministic **Life Engine** steps at a fixed 30 Hz through a 36-second life. A seed plus the history of interventions reproduces the same state exactly.
- The surface is divided into 48 seeded regions, each linked to its five nearest neighbours. Mineral availability spreads between neighbours. A region that crosses a threshold nucleates a crystal (at most 10 sites: 7 autonomous, 3 reserved for user touches).
- A **Compare** view replays an untouched baseline at the same seed and AGE, to show where a touch changed the future crystal sites.

![World V2, shader background, late in life](assets/image/born-another-world-v2-shader-milky.jpg)
<sub>World V2 at AGE 0.797: crystals grown from surface sites. The milky look is a screen-space grade on top of the dark render.</sub>

**What went wrong.** The first "D — Shader" background only swapped the clear colour to light grey, which did not match the Figma target. It was rebuilt as a grade pass after the dark render, so all four background studies share one scene.

**What I learned.** Determinism (fixed timestep + seed + recorded history) makes it possible to test "what would have happened without me".

---

## Stage 4 · Midterm feedback: from an object to a world

At the midterm review (Oct 14) three instructors asked, in short ([summary](process/planning/BORN%20ANOTHER%20%E2%80%94%20Midterm%20Feedback%20Summary.md)):

1. How can the organism become part of a larger world, with relationships between lives?
2. Why should users care? The visuals are strong but the motivation isn't clear. Is AI language input necessary?
3. What assumptions can the experience challenge? Avoid a purely linear birth-to-death line and predefined good or bad outcomes.

**Decisions taken from it** (as they appear in the later work):

| Feedback | What I changed |
|---|---|
| A single isolated organism | Several lives share one water (Experiment 02, then the kin in World Final) |
| Parameter sliders as the main interaction | Language as weather: you change the water, not the body (Experiment 01) |
| Is the AI input necessary? | AI only interprets words into three environment deltas; a rule-based parser works with no AI at all ([06](06-language-interaction.md)) |
| Memory and persistent traces | Every shift of the water leaves a mark on the body; remains are kept in an Archive |

> **TODO(author):** Did you consider dropping language input after the comment from Instructor 2? Why did you keep it? (One or two sentences.)

---

## Stage 5 · Playground: one question at a time

**Intention.** Test each idea in isolation before touching the main world. Playground is a registry of experiments; only the active one mounts, so an experiment can't break World or Studies. Log: [Born-Another_Playground.md](process/progress-recording/Born-Another_Playground.md).

> Note: the experiment files were renumbered on the site. The table uses the numbers shown on the site; the source file is given for each.

| Site # | Title | Source file | Question |
|---|---|---|---|
| 01 | Language as Environment | `Experiment01.jsx` | Can language change the conditions a life grows in? |
| 02 | Independent Life B | `Experiment02.jsx` | Two lives with their own clocks and seeds in one scene |
| 03 | Morphology Lab | `Experiment04.jsx` | Flattened, spiral and segmented rest shapes |
| 04 | Final Form Lab | `Experiment05.jsx` | The body's look and material |
| 05 | Agent Behaviors | `Experiment03.jsx` | Crystal growth as local agent behaviour |
| 06 | Crystal Form Lab | `Experiment06.jsx` | Cold, moisture, warmth and turbulence acting on crystallization |
| 07 | Final Habitat | `Experiment07.jsx` | Everything together → World Final |

> **Side study, later removed.** Memory Lab (`#memory-lab`, first committed Oct 21) turned a written memory into a signature that set world parameters. I didn't develop it further, and it was removed from the site for the final submission (its code is still in the git history, up to commit `2e5359f`). **TODO(author):** one line on why you stopped developing it.

### 5a · Language as Environment (Experiment 01)

| Step | What went wrong | What I changed |
|---|---|---|
| Rule-based parser → impulses | Repeated "rain" stalled near 0.56: small impulses were cancelled by strong damping (2.4/s) and relaxation (0.22/s) | Accumulated influence → target → soft follow, with Impulse Strength, Recovery Rate and Accumulation Limit controls |
| Every sentence moved the water | "Do you need water?" still raised moisture | Six semantic categories plus **intent gating**: questions and conversation are ignored |
| Temperature → membrane | The first coupling only scaled the breathing animation; paused silhouettes looked the same | A separate static spatial field |
| Spatial field | Gaussian lobes concentrated deformation in one place | Seed-locked low-frequency FBM, with Coverage, Variation and Strength as separate controls |
| Recovery | When the temperature recovered, the body recovered too, so nothing was remembered | **Thermal memory**: exposure accumulates and does not decay, so the form stays different |

| Intent-gated language → environment | Temperature A/B with thermal memory |
|---|---|
| ![](assets/image/born-another-playground-exp01-language-env.jpg) | ![](assets/image/born-another-playground-exp01-dark-memory.jpg) |

### 5b · Final Form Lab and Agent Behaviors

- **Final Form Lab.** The World morph amount saturates early (around AGE 0.45), so the old "macro deform" knobs did nothing. The lab instead scales lobe amplitude on the existing `radiusAt` field (Low / Medium / High presets). Remounting shared GPU materials when AGE or layer toggles changed caused a white-out; layers are now kept mounted and hidden. Biological Membrane (soft tissue) and Pearlescent (glass-like) materials were kept side by side for A/B.
- **Agent Behaviors.** Scrubbing AGE still deformed the membrane, so crystal growth couldn't be read on its own. The fix froze the membrane at the display boundary (`captureMembraneFreeze` / `composeFrozenMembraneLife`) while crystal lengths stayed live, so roots stay attached.

| Final Form Lab, full composition | Biological Membrane vs. Pearlescent |
|---|---|
| ![](assets/image/born-another-playground-exp05-life-explore.jpg) | ![](assets/image/born-another-playground-exp05-biological-membrane.jpg) |

### 5c · Crystal Form Lab (Experiment 06)

Crystallization became a level from 0 (fluid membrane) to 1 (full lattice). Cold nucleates, moisture supplies mass and turbulence breaks the lattice. The level grows more slowly than it melts, and fractures faster still. This function is the one World Final uses ([05](05-life-generation.md#4-crystallization)).

> **TODO(author):** Add a screenshot of Experiment 06 (Crystal Form Lab), e.g. the "Deep freeze" vs. "Storm" presets. Suggested path: `docs/assets/image/journey/exp06-crystal-form.jpg`.

**What I learned in Playground.**
- Isolate one variable; freeze everything else (seed, AGE, camera) and compare A/B in the same frame.
- Separate what is *reversible* (the current water) from what is *remembered* (marks, thermal exposure).

---

## Stage 6 · World Final: putting it together

**Intention.** One habitat where several lives share one water, the user changes the water with language, each body records it, crystallizes, dies and can be kept.

**Method.** Experiment 07 grew into World Final (`src/playground/Experiment07.jsx` + `src/playground/finalHabitat/`). Details: [04 World](04-world-generation.md), [05 Life](05-life-generation.md), [06 Language](06-language-interaction.md).

![World Final arrival](assets/image/final/01-arrival.jpg)

**What went wrong and what I changed:**

| Problem | What I changed | Evidence |
|---|---|---|
| Lives of one species could end up looking alike, so archived remains would all look the same | A life's history (marks where it was when the water shifted, where it was watched from, the average water it lived in) becomes a *character*. The species form never fully takes over (`lobeCap` 0.4–0.88) | `unfoldForm.js` → `characterOf()` |
| Objects resting on the sand floated or cut through it far from the centre, leaving torn, jagged patches | The ground mesh's coarse triangles differ from the exact height field by up to ~0.25. Everything placed on the sand now uses the height *as meshed* | `habitatField.js` → `groundMeshHeight()` |
| The keyword parser was English-only and shallow | A provider-agnostic AI interpreter on the server with one shared output schema, plus a mock provider for tests and the old rule parser as an offline fallback | `server/interpret/` |
| An AI answer could move the world too far | The model only proposes deltas; application rules cap one message at 0.5 per channel and the sum at 0.6, and every effect fades | `languageInfluence.js` |
| Viewers couldn't see *why* the body changed | A System view (Geometry / Deformation) and a System Reveal that traces the four steps from words to form on screen | [07 Debug Layers](07-debug-layers.md) |

> **TODO(author):** Add 1–2 before/after screenshots from World Final development if you have them (e.g. an early habitat vs. the final one). Suggested folder: `docs/assets/image/journey/`.

---

## Stage 7 · Where I ended up

- **From form to world.** I started with a single sphere and ended with a habitat of several lives, terrain, veils, crystal trees and an underworld.
- **From control to care.** I started with sliders on the body and ended with words that change only the water. The body responds through rules the user can't directly set.
- **From animation to memory.** I started with an AGE clock that drove the look and ended with a body that keeps the marks of what happened to it, and remains that can be kept.

> **TODO(author):** Your own closing reflection: what you would do differently, and the one thing you are most proud of learning. (3–5 sentences.)
