# Project 01 · Initial Test

*My first procedural page in MC2994: learning React, three.js, Vite and Git.*

[← Course README](../README.md) · Next: [Project 02 · Noise Lab](../Project02_Noise-Lab) · Where it led: [Learning Journey, Stage 0](../docs/02-learning-journey.md#stage-0--initial-test-and-noise-lab)

![Project 01: stacked translucent planes](../docs/assets/image/journey/p01-initial-test.png)
<sub>Default parameters, local run.</sub>

## What it is

A stack of semi-transparent rectangular planes in 3D space. Through repetition, offset, scale and transparency they read as one volumetric form. The planes are not modelled: a pure function describes them from a handful of parameters, and the scene turns those descriptors into meshes.

## The procedural part

[`src/generateLayerPlanes.js`](src/generateLayerPlanes.js) returns one descriptor per layer. For layer `i` of `n`, with `t = i / (n − 1)` and `offset = i − (n − 1)/2`:

| Output | Formula |
|---|---|
| position | `[offset · lateralOffset, 0, offset · layerSpacing]` |
| scale | `max(0.15, 1 + (t − 0.5) · 2 · scaleProgression)` |
| colour | linear mix from `startColor` to `endColor` by `t` |
| opacity | shared `opacity` |

| Control (bottom bar) | Effect |
|---|---|
| Layers | Number of planes |
| Spacing | Distance between planes along z |
| Scale | Shrink or grow across the sequence (−1 … 1) |
| Opacity | Transparency of every plane |
| Start / End | Colour at the first and last plane |

## What I learned here

- A form can be described by **parameters + a rule** instead of being modelled.
- Keep the generator **pure** (data only) and separate from the three.js scene code. I kept this split in every later project.
- The basic React + Vite + three.js setup, and committing to Git / GitHub.

> **TODO(author):** One or two sentences on what was new to you here.

## Run it

```bash
cd Project01_Initial-Test
npm install
npm run dev
```
