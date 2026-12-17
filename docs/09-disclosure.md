# 09 · Disclosure: Downloaded Assets and AI Use

[← Back to README](../README.md) · Previous: [08 Reflection](08-reflection.md)

The course asks for a disclosure of downloaded assets and of AI-generated content used to "fill in the gaps". That material is not graded. This page lists everything I could trace in the repository. Unknown items are marked **TODO(author)**. A credit line alone doesn't mean I have permission to redistribute an image; rights that are unclear are flagged as such.

## 1 · Downloaded assets used in the website

| Item | Source | Used for | Licence / permission | Where in code |
|---|---|---|---|---|
| Fossil photo: *Dactylioceras commune* (ammonite) | Wikimedia Commons, James St. John | Identification card after death | CC BY 2.0 (credited on screen) | `habitatFossil.js` → `FOSSIL_AMMONITE` |
| Fossil photo: *Dickinsonia costata* | Wikimedia Commons, Ruthven | Identification card | CC0 | `FOSSIL_DICKINSONIA` |
| Fossil photo: *Elrathia kingii* (trilobite) | Wikimedia Commons, Mark A. Wilson | Identification card | Public domain | `FOSSIL_TRILOBITE` |
| Fonts: Anybody, Mulish | Google Fonts (loaded at runtime) | All site typography | SIL Open Font License | `index.html` |
| Libraries: React, three.js, @react-three/fiber, drei, Vite, oxlint | npm | Runtime and build | MIT (open source) | `package.json` |

The fossil photos are loaded from Wikimedia at runtime; they are not stored in the repository.

## 2 · Reference images (concept and documentation)

| Item | Source | Used for | Status |
|---|---|---|---|
| Roy Batty still, *Blade Runner* (1982, dir. Ridley Scott) | Film still | Concept page and concept docs (`src/assets/blade-runner-roy-batty.jpg`, `docs/assets/image/blade-runner-1982-roy-batty.jpeg`) | Copyrighted film still, used as a critical reference. **Not licensed.** |
| *CENTO* (2023), Nancy Baker Cahill | Whitney Museum (image link) | Reference card in `docs/process/concept/project_reference.md` | Linked, not copied |
| Concept page images (`src/assets/concept-*.jpg`, `cover-image.png`, `hero*.png`, `docs/assets/image/eyes.jpg`, `rachel.jpg`, `roy.jpg`, `memory.jpg`, `morality.jpg`, `2people.jpg`, `Existence.jpg`, `fossil*.jpg`, `Ammonite*.jpg`, `Dickinsonia*.jpg`, `Trilobite*.jpg`) | **TODO(author)** | Concept page / concept docs | **TODO(author):** For each: your own render, AI-generated (which tool?), or downloaded (from where?) |
| `Pasted image 20260909000658.png`, `…0702.png` | **TODO(author)** | Reference for Project 01 (layered planes) | **TODO(author)** |

## 3 · AI-generated media

| Item | Tool | Used for | Status |
|---|---|---|---|
| `docs/assets/video/resources/gemini_generated_video_feed3580.mp4` | Google Gemini (from the file name) | Final video material | **TODO(author):** confirm the tool and which shots |
| `docs/assets/video/resources/kling_20261124_…mp4` | Kling (from the file name) | Final video material | **TODO(author):** confirm |
| Other files in `docs/assets/video/resources/` (`00.png`–`13.jpg`, `v2–v5.png`, `Hero_Shot_4K.png`, `Memory_4K.png`) | **TODO(author)** | Video frames | **TODO(author):** own screenshots or generated? |
| Music / sound in the final video | **TODO(author)** | [Final video](https://youtu.be/JEjNkd8YC-Q) | **TODO(author)** |

## 4 · AI-assisted code and writing

| What | Tool | How it was used | Evidence |
|---|---|---|---|
| Application code (Projects 01–03) | Cursor (AI code editor); **TODO(author):** add any others you used (e.g. Claude Code, Codex) | I wrote prompts describing each step, then ran, tested and corrected the result, and fed screenshots back in short loops | Prompts in [`process/planning/Prompt_Archive.md`](process/planning/Prompt_Archive.md); working method in [World Build Guide](process/planning/Born%20Another%20%E2%80%94%20World%20Build%20Guide%20%28three.js%29.md) ("Working with Cursor") |
| Project 02 agent skill files (`.agents/`, `.claude/`) | AI coding agents | Firebase setup helpers | Removed from the submission repository; kept locally |
| This documentation | Claude, from my repository, progress logs and code, plus a planning outline discussed with ChatGPT | Drafted the `docs/` pages; I reviewed and edited them | Statements marked TODO(author) still need my input |

> **TODO(author):** Describe your own contribution in 2–3 sentences: e.g. the concept, the design decisions at each stage, choosing what to test, judging the results, the art direction. That is what this page is for.

## 5 · Runtime AI (part of the artwork)

The language interpreter calls a large language model **at runtime** when the project runs locally with a key. It's part of the piece, not gap-filling.

| Provider | Default model | Role |
|---|---|---|
| OpenAI (default) | `gpt-5.4-mini` | Reads the visitor's words into 3 environment deltas + intensity, confidence, duration, tone, summary |
| Anthropic / Google Gemini (switchable) | `claude-haiku-5-5` / `gemini-3.5-flash-lite` | Same |

The model never generates geometry, crystals, AGE or death; see [06](06-language-interaction.md). On the public site (static hosting) the offline rule-based parser is used instead.

## 6 · Secrets check

- `.env.local` files (API keys) are git-ignored and are not in the repository. Only `Project03_Born-Another/.env.example` is committed, with empty key lines.
- A search of the tracked files and the git history found no API keys. **TODO(author):** keep it that way: never paste a key into a committed file.
