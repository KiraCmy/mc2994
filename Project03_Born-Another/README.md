# Born Another

*A procedural world of lost and possible lives.*

Born Another is an underwater world of artificial lives. You don't sculpt them. You set the water they live in, and you can change it by speaking to it. Each life grows, takes on the shape of what it went through, crystallizes, dies and leaves remains on the sand. You choose which remains to keep. The kept ones go into an archive and a cavern under the dunes.

**[Live site → born-another.web.app](https://born-another.web.app)** · **[Final video](https://youtu.be/JEjNkd8YC-Q)** · [Run it locally](#run-it-locally) · [Language interpreter](#the-language-interpreter)

This folder is the **website's source code**. The project documentation lives in the course repository's [`docs/`](../docs) folder:

| | |
|---|---|
| Overview and table of contents | [Course README](../README.md) |
| How a life is generated (core technical page) | [05 · Life Generation](../docs/05-life-generation.md) |
| Terrain, cave and atmosphere | [04 · World Generation](../docs/04-world-generation.md) |
| Language → environment, AI providers | [06 · Language Interaction](../docs/06-language-interaction.md) |
| Debug layers | [07 · Debug Layers](../docs/07-debug-layers.md) |
| How I got here | [02 · Learning Journey](../docs/02-learning-journey.md) |

![World Final: arrival in the habitat](../docs/assets/image/final/world-final-hero.gif)

---

## The rest of the site

The site is organised as an exhibition. World Final is the main work, and the other sections show how it was made.

| Section | Address | What you'll find |
|---|---|---|
| Concept | `#concept` | The statement of intent: artificial life with a built-in end |
| Studies | `#shader` `#scatter` `#path` `#particle` `#explore` `#lsystem` `#material` | Technical studies, all run on one shared organism |
| System | `#system` | Architecture and crystal-growth diagrams |
| World | `#world` | World V2: the organism as an explorable world, driven by the Life Engine |
| Playground | `#playground` | Experiments 01–07, the route to World Final |
| **World Final** | `#world-final` | **The final piece** |
| Memory Lab | `#memory-lab` | A memory text turned into a signature that sets world parameters |
| Archive | `#archive`, `#archive/<key>` | The Life Archive of kept remains |

The Playground experiments, in order:

1. **Language as Environment**: can language change the conditions a life grows in?
2. **Independent Life B**: two lives with their own clocks in one scene
3. **Morphology Lab**: flattened, spiral and segmented rest shapes
4. **Final Form Lab**: the body's look and material
5. **Agent Behaviors**: crystal agents growing on the membrane
6. **Crystal Form Lab**: cold, moisture, warmth and turbulence acting on crystal growth
7. **Final Habitat**: the version that became World Final

---

## Run it locally

You need Node.js (a current LTS release) and npm.

```bash
cd Project03_Born-Another
npm install
npm run dev
```

The dev server runs at **http://127.0.0.1:5173**. It binds to IPv4 on purpose, because on some Windows setups `localhost` resolves to an address the server isn't listening on.

| Page | Local address |
|---|---|
| Concept | http://127.0.0.1:5173/#concept |
| Studies | http://127.0.0.1:5173/#shader (also `#scatter`, `#path`, `#particle`, `#explore`, `#lsystem`, `#material`) |
| System | http://127.0.0.1:5173/#system |
| World V2 | http://127.0.0.1:5173/#world |
| Playground | http://127.0.0.1:5173/#playground |
| **World Final** | **http://127.0.0.1:5173/#world-final** |
| Memory Lab | http://127.0.0.1:5173/#memory-lab |
| Archive | http://127.0.0.1:5173/#archive (one life: `#archive/<key>`) |

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # serve dist/ locally (the interpreter route works here too)
npm run lint      # oxlint
```

### Tests

Tests use Node's built-in test runner, so there is nothing extra to install.

```bash
# World Final systems: body, crystals, terrain, caves, kin, remains, archive (104 tests)
node --test src/playground/finalHabitat/*.test.js

# Language interpreter
node --test server/interpret/*.test.js

# Everything
node --test $(find src server -name '*.test.js')
```

---

## The language interpreter

The interpreter runs only on the server. `server/interpret` is mounted into Vite by `server/vitePlugin.js` at `/api/interpret`, for both `npm run dev` and `npm run preview`. The browser sends text to that route and gets an interpretation back. **API keys never reach the browser.**

If the route can't be reached (for example on static hosting), times out or fails, the client switches to an offline, rule-based parser, so the world still responds to language.

### Setup

```bash
cp .env.example .env.local
```

Open `.env.local`, choose a provider, fill in the key for that provider only, and restart `npm run dev`. The terminal shows which provider and model are active, and says when it is using a fallback.

| Variable | What it does |
|---|---|
| `BA_AI_PROVIDER` | `openai`, `anthropic`, `gemini`, `mock` or `local` |
| `BA_AI_MODEL` | Model id. Leave empty to use the provider's default (listed in `.env.example`) |
| `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `GEMINI_API_KEY` | Only the key for the chosen provider is needed |
| `BA_AI_TIMEOUT_MS` | Request timeout (default `8000`) |
| `BA_AI_MAX_INPUT_CHARS` | Longest message accepted (default `500`) |
| `BA_AI_FALLBACK` | What to use when the provider fails: `local` (rule-based parser) or `neutral` (no change) |
| `BA_AI_REASONING_EFFORT` | Optional, OpenAI reasoning models only |

Two providers don't need a key:

- **`mock`** returns fixed answers for the test sentences. It uses no network and costs nothing.
- **`local`** uses the rule-based keyword parser and works offline.

> [!IMPORTANT]
> **Keep keys out of the repository.**
> - Put API keys **only** in `.env.local`. It is git-ignored, and so is every `.env.*` file except `.env.example`.
> - **Never prefix a key with `VITE_`.** Vite bundles `VITE_*` variables into the browser, where anyone can read them.
> - **Never put a real key in `.env.example`**, in this README or anywhere else that gets committed. `.env.example` keeps the key lines empty (`OPENAI_API_KEY=`).

---

## How it's built

React 19 · @react-three/fiber 9 · drei 10 · three r186 · Vite 8 · oxlint · Firebase Hosting (serves `dist/` with an SPA rewrite). Routing is hash-based (`src/modes.js`, `src/App.jsx`).

World Final is `src/worldFinal/WorldFinalPage.jsx`, which renders `src/playground/Experiment07.jsx` and the systems in `src/playground/finalHabitat/`:

| Area | Files |
|---|---|
| Body, morphs, crystals | `CrystalBody.jsx`, `unfoldForm.js`, `crystalShapes.js`, `habitatShaders.js` |
| Terrain | `habitatField.js`, `habitatTerrainBuild.js`, `HabitatTerrain.jsx` |
| Ground growths | `habitatGrowthBuild.js`, `emberCrystals.js`, `HabitatGrowth.jsx` |
| Crystal trees | `crystalSpires.js`, `CrystalSpires.jsx` |
| Underworld | `caves.js`, `caveGeometry.js`, `Caves.jsx` |
| Other lives (kin) | `habitatKin.js`, `useHabitatKin.js`, `HabitatKin.jsx` |
| Death, remains, archive | `habitatFossil.js`, `Remains.jsx`, `archive.js`, `lifeLog.js`, `snapshotCutout.js` |
| Scene, light, opening | `HabitatScene.jsx`, `FocusStudio.jsx`, `HabitatAtmosphere.jsx`, `worldOpening.js` |

```
Project03_Born-Another/
├── server/
│   ├── vitePlugin.js            /api/interpret route (dev + preview)
│   └── interpret/               providers, prompt, schema, config
├── src/
│   ├── App.jsx, modes.js        hash routing, shared AGE / seed
│   ├── concept/  system/        editorial pages
│   ├── scatter/ path/ particle/ explore/ lsystem/ material/   Studies
│   ├── worldv2/                 World V2 + Life Engine
│   ├── playground/              Experiments 01–07
│   │   └── finalHabitat/        World Final systems
│   ├── worldFinal/              World Final page
│   ├── memoryLab/               Memory Lab
│   └── archive/                 Life Archive pages
└── .env.example                 interpreter settings, no keys
```

---

## Course context

Born Another is **Project 03** for **MC2994 Procedural World Building** (Cornell, Fall 2026). It follows [Project 01 · Initial Test](../Project01_Initial-Test) and [Project 02 · Noise Lab](../Project02_Noise-Lab). The full story is in the [Learning Journey](../docs/02-learning-journey.md).
