# Project 02 · Noise Lab

*A curl-noise instrument: one shared field read as a map, a terrain, a simulation and a volume.*

[← Course README](../README.md) · Previous: [Project 01 · Initial Test](../Project01_Initial-Test) · Where it led: [Learning Journey, Stage 0](../docs/02-learning-journey.md#stage-0--initial-test-and-noise-lab)

![Noise Lab: 3D world](../docs/assets/image/journey/p02-noise-lab-3d.png)
<sub>The 3D tab: the shared curl-noise map sampled onto a plane. Local run.</sub>

### What was being researched

The first half of the semester treated procedural form as a **map**, not as a finished object.

- **Noise as a function of position**, not a painted texture. Simplex, Perlin, Worley, value noise, and FBM are interchangeable sources for the same pipeline.
- **Shaping** after the sample: power, bias, gain, clamp, absolute, smoothstep, sine. The raw field is remapped so ridges, terraces, or cells can appear without writing a new noise type.
- **Curl of a scalar potential.** A 2D potential \(\psi\) is sampled; finite differences give \((\partial\psi/\partial y,\; -\partial\psi/\partial x)\). The result is a divergence-free flow that can be drawn as arrows and used as wind or particle advection.
- **One field, several readings.** Height is a blend of curl magnitude and remapped potential. The 2D viewport, the 3D mesh, and the simulation all read the same arrays (`vx`, `vy`, `height`). Changing SCALE, OCTAVES, STRENGTH, or EVOLVE updates every view together.
- **Simulation on the field**, not a separate world: wind (the field evolving in time), particles advected by curl, raindrop erosion that carves the height.
- **Volume versus heightfield.** A height map cannot make caves or overhangs. The Voxel tab samples a 3D density function and meshes it, so the same course ideas (noise, threshold, CSG) move from a surface into a solid.
- **Shaders as a way of seeing.** Before Born Another, shader studies on the Noise Lab terrain practiced flat color, height gradients, interpolation, slope, Fresnel, and GPU vertex displacement — the same GLSL habits later used on a living membrane.

### What the app actually does

| Route | Role |
| --- | --- |
| `#/` **Home** | Title field. “A shared 2D field drives the map, the terrain, and the simulation.” |
| `#/2d` **2D MAP** | Grid of the field: magnitude, potential, flow ticks. Equation panel for the current noise. Shared sliders: SCALE, OCTAVES, STRENGTH, EVOLVE, RES, shaping OP + amount, noise type. |
| `#/3d` **3D WORLD** | The same map bilinear-sampled onto a plane: vertical displace plus a little lateral curl. Display modes SOLID / WIREFRAME / SOLID + WIREFRAME. A floating 2D map can sit over the 3D view. GRID HEIGHT and SIZE apply here. |
| `#/sim` **SIMULATION** | Three modes on the same field. **Wind** — evolve the potential over time. **Particles** — points follow curl; optional trails and a 2D/3D view. **Erosion** — raindrops carve a copy of the height. Start / pause / reset; the noise parameters remain live. |
| `#/voxel` **VOXEL** | Independent density lab: grid size, threshold, FBM scale, density modes (ground, island, planet, …), CSG presets, meshing. Not driven by the curl heightfield on purpose — volume and surface stay separately tunable. |

Also built:

- **Export** of the terrain as PNG / OBJ / GLTF / GLB (`src/export/exportTerrain.js`).
- **Firebase** (optional): email/password auth, Firestore save/load of the parameter set, Storage for exported files, owner-only rules. Runtime fields (typed arrays, particles, rain) are *not* saved; they are rebuilt from settings.

### Noise Lab file map

| Path | Role |
| --- | --- |
| `src/App.jsx` | Hash routing, shared params, noise-map generation, simulation loop, auth |
| `src/noise/generateNoiseMap.js` | FBM potential → shaping → curl → height |
| `src/noise/noiseTypes.js` | Simplex / Perlin / Worley / value / FBM |
| `src/noise/shaping.js` | Power, bias, gain, clamp, abs, smoothstep, sine |
| `src/noise/simplex2d.js`, `simplex3d.js` | Noise kernels |
| `src/pages/Map2DPage.jsx` | 2D instrument |
| `src/pages/Grid3DPage.jsx` | 3D heightfield |
| `src/pages/SimulationPage.jsx` | Wind / particle / erosion workspace |
| `src/pages/VoxelPage.jsx` | Density / CSG / mesh lab |
| `src/pages/HomePage.jsx` | Enter screen |
| `src/simulation/` | Particle system, raindrops, erosion height, rAF loop |
| `src/voxel/` | Density, chunks, CSG, meshers |
| `src/components/` | Control panel, maps, 3D scenes, auth, export menu |
| `src/export/exportTerrain.js` | Mesh / image download |
| `src/firebase.js`, `src/services/` | Auth and saved configs |
| [`STYLE-GUIDE.md`](STYLE-GUIDE.md) | Visual language for this app |

Shader practice for this project is written in [docs/notes/tutorials/Shader/02-shader-studies_noised_lab.md](../docs/notes/tutorials/Shader/02-shader-studies_noised_lab.md) (Studies 01–06: uniform color, height gradient, interpolation, slope, Fresnel, vertex displacement). Voxel notes are in [`docs/notes/tutorials/Voxel/`](../docs/notes/tutorials/Voxel). Firebase steps are in [`docs/notes/tutorials/Firebase_NoiseLab.md`](../docs/notes/tutorials/Firebase_NoiseLab.md).

### What carried into Born Another

Noise Lab taught the course habits that Born Another still uses:

- A **seeded / parameterized field** is the identity of the world, not a one-off mesh.
- **2D rest data** can drive 3D form (later: rest-space scatter, paths, and veins on a sphere).
- **Curl and particles** are readings of a field (later: near-surface life currents on the organism).
- **Shaders** color and displace from uniforms (`uTime`, height, normals) instead of baking a look.
- The UI can stay **editorial** (type and spacing, not dashboard chrome).

Noise Lab still generates a **world you keep adjusting**. Born Another changes the contract: the user no longer owns a terrain; they observe a life that will end.

---

---

Curl-noise instrument: shared 2D map drives a 3D world. Tabbed views on one address. UI follows [`STYLE-GUIDE.md`](STYLE-GUIDE.md).

## Run

```bash
cd Project02_Noise-Lab
npm install
npm run dev
```

Open the printed `localhost` URL, then switch tabs:

- `#/2d` — 2D curl noise map + equation
- `#/3d` — 3D world; toggle / drag the floating 2D map

Noise / resolution / shaping settings are shared across tabs. Hover any control label for a tip.

## Controls

| Group | Params | Where |
| --- | --- | --- |
| NOISE | SCALE, OCTAVES, STRENGTH, EVOLVE | both tabs |
| GRID | RES | both tabs |
| GRID | HEIGHT, SIZE | 3D tab |
| SHAPING | OP + amount | both tabs |

## Pipeline

1. FBM simplex potential → shaping op
2. Finite-difference curl → 2D map (magnitude + flow ticks)
3. Same map bilinear-sampled onto 3D plane vertices (height + lateral curl)
