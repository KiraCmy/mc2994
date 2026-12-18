# Born Another

*A procedural world of lost and possible lives.*

**MC2994 Procedural World Building · Cornell University · Fall 2026 · Final project (Project 03)**
<!-- TODO(author): add your name / NetID here if the course wants it. -->

BORN ANOTHER is a procedural underwater world inhabited by fragile, finite digital lives. Here, words become environmental forces, shaping life without ever fully controlling it. Each being carries the traces of what it has lived through, gradually crystallizing before returning to the seabed. What remains is a record of its existence, its encounters, and the quiet imprint of your presence.

Through these fleeting encounters, the project explores how emotional connections might emerge between humans and digital life, and what may linger within us long after that life has disappeared.

**[▶ Live website](https://born-another.web.app)** · **[▶ Final video (YouTube)](https://youtu.be/JEjNkd8YC-Q)** · [Run it locally](#run-it-locally)

![World Final: the descent into the habitat](docs/assets/image/final/world-final-hero.gif)
<sub>World Final (`#world-final`): the descent from the light at the surface down to the dunes, where several lives share one body of water.</sub>

---

## Table of contents

This repository documents the computational design research behind the final piece. The website shows the experience; these pages explain how it works and how I got there.

| Page | What you'll find |
|---|---|
| [01 · Concept](docs/01-concept.md) | The research question: a life with a built-in end, inspired by *Blade Runner*. The viewer as caretaker, not controller, and why this needs to be procedural. |
| [**02 · Learning Journey**](docs/02-learning-journey.md) | **From the first test page to World Final in seven stages:** what I tried, what went wrong, what I learned and what I decided at each step. |
| [03 · System Architecture](docs/03-system-architecture.md) | One diagram and one table of how words, water, bodies, crystals, death and the Archive connect, and which links are one-way. |
| [04 · World Generation](docs/04-world-generation.md) | The terrain height field (fBm, three depths, basin rim), the polar ground mesh, veils, crystal spires, the underworld and the atmosphere that answers the water. |
| [05 · Life Generation](docs/05-life-generation.md) | **Core technical page:** species, history marks, the four morphs, the crystallization formula, habit and cut, life cycle, death and the Archive, with every key parameter. |
| [06 · Language Interaction](docs/06-language-interaction.md) | How words become bounded, fading changes to the water. What the AI does (and doesn't), providers, fallback, and worked examples. |
| [07 · Debug Layers](docs/07-debug-layers.md) | System view (Geometry / Deformation / live readout), Layers panel, crystallization HUD, System Reveal, URL debug flags, Playground inspectors, tests, and real debug cases. |
| [08 · Reflection](docs/08-reflection.md) | What changed after the midterm, limitations of the final piece, and future work. |
| [09 · Disclosure](docs/09-disclosure.md) | Downloaded assets, AI-generated media, AI-assisted code, runtime AI and a secrets check. |

**Earlier course projects** (part of the learning journey):

| Project | What it is |
|---|---|
| [Project 01 · Initial Test](Project01_Initial-Test/) | My first page in the course: procedurally stacked translucent planes with live controls. |
| [Project 02 · Noise Lab](Project02_Noise-Lab/) | A curl-noise instrument: one field read as a 2D map, a 3D terrain, a simulation and a voxel volume. |

**Process material** (evidence behind the pages above): [progress logs](docs/process/progress-recording/) · [planning and technical logs](docs/process/planning/) · [concept notes](docs/process/concept/) · [course notes and tutorials](docs/notes/tutorials/)

---

## The piece at a glance

**Language → Environment → Form → Crystallization → Death & Remains → Archive**

| You… | The world… |
|---|---|
| write or say a sentence | shifts temperature, moisture and turbulence (at most ±0.5 per message, ±0.6 in total), then lets them fade |
| keep the water cold, wet and calm | crystallizes the life further |
| change the water while the life is young | leaves marks on its body that stay |
| stay close and watch from one side | the body flares open toward you |
| wait | the form freezes, the life dies, coils and sinks to the sand |
| keep its remains | they are named from the life's own story and added to the Archive and the cavern |

| Arrival | Crystallizing | Remains | Underworld | Archive card |
|---|---|---|---|---|
| ![](docs/assets/image/final/01-arrival.jpg) | ![](docs/assets/image/final/04-crystallizing.jpg) | ![](docs/assets/image/final/05-remains.jpg) | ![](docs/assets/image/final/06-underworld-cave.jpg) | ![](docs/assets/image/final/05-archive-card.png) |

<!-- TODO(author): replace docs/assets/image/final/05-archive-card.png with a card exported from your own run (Archive → a kept life → EXPORT CARD), so it shows the remains cut-out and a full lifespan. Keep the same file name. -->

## Repository structure

```
mc2994/
├── README.md                      ← you are here
├── docs/
│   ├── 01-concept.md … 09-disclosure.md   documentation pages (see table of contents)
│   ├── assets/                    images, diagrams, GIFs, video frames
│   ├── process/                   progress logs, planning, concept notes (evidence)
│   └── notes/                     course notes and tutorials
├── Project01_Initial-Test/        Project 01
├── Project02_Noise-Lab/           Project 02
└── Project03_Born-Another/        Project 03: the final website (React + three.js)
    ├── server/interpret/          language interpreter (server side)
    └── src/
        ├── playground/            Experiments 01–07
        │   └── finalHabitat/      World Final systems
        ├── worldFinal/            World Final page
        └── …                      Concept, Studies, System, World V2, Archive
```

## Run it locally

```bash
cd Project03_Born-Another
npm install
npm run dev          # http://127.0.0.1:5173/#world-final
```

The AI language interpreter is optional. Copy `.env.example` to `.env.local` and set a provider and key, or use `BA_AI_PROVIDER=mock` (no key, no network). Without it, the site uses the built-in rule-based parser. Details and security rules: [Project 03 README](Project03_Born-Another/README.md).

**Stack:** React 19 · @react-three/fiber 9 · drei 10 · three r186 · Vite 8 · oxlint · Firebase Hosting
