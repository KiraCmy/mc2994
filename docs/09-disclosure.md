# 09 · Disclosure: Downloaded Assets and AI Use

[← Back to README](../README.md) · Previous: [08 Reflection](08-reflection.md)

The course asks for a disclosure of downloaded assets and of AI-generated content used to "fill in the gaps". That material is not graded. This page lists the outside material used in the website and the final video, and how AI tools were used.

## 1 · Credits (final video)

| Role | Credit |
|---|---|
| Concept, design and development | Kira Cui |
| Film reference | *Blade Runner* (1982), directed by Ridley Scott |
| Music | "The Way (Instrumental)", Zack Hemsey |
| Music | "Utano", MEITEI |
| Course | Procedural World Building, Cornell University, Fall 2026 |

[▶ Final video](https://youtu.be/JEjNkd8YC-Q)

## 2 · Downloaded assets used in the website

| Item | Source | Used for | Licence |
|---|---|---|---|
| Fossil photo: *Dactylioceras commune* (ammonite) | Wikimedia Commons, James St. John | Identification card after death | CC BY 2.0 (credited on screen) |
| Fossil photo: *Dickinsonia costata* | Wikimedia Commons, Ruthven | Identification card | CC0 |
| Fossil photo: *Elrathia kingii* (trilobite) | Wikimedia Commons, Mark A. Wilson | Identification card | Public domain |
| Fonts: Anybody, Mulish | Google Fonts | Site typography | SIL Open Font License |
| Libraries: React, three.js, @react-three/fiber, drei, Vite | npm | Runtime and build | MIT |

The fossil photos are loaded from Wikimedia at runtime (`habitatFossil.js`); they are not stored in the repository.

## 3 · Reference images

| Item | Used for | Note |
|---|---|---|
| Stills from *Blade Runner* (1982, dir. Ridley Scott) | Concept page, concept notes and the final video | Used as a critical film reference; copyright belongs to the film's rights holders |
| Fossil and specimen photographs collected during research | Concept page and concept notes | Used as visual references only; not my own work |
| *CENTO* (2023), Nancy Baker Cahill | Reference card in [`process/concept/project_reference.md`](process/concept/project_reference.md) | Linked from the Whitney Museum website, not copied |

## 4 · AI-assisted code and writing

| What | Tool | How it was used |
|---|---|---|
| Application code (Projects 01–03) | Cursor (AI code editor) | I described each step in a prompt, then ran, tested and corrected the result, feeding screenshots back in short loops. Prompts are kept in [`process/planning/Prompt_Archive.md`](process/planning/Prompt_Archive.md). |
| Documentation | Claude, ChatGPT | Helped draft and structure the `docs/` pages from my code, progress logs and notes; I reviewed and edited them. |

**My own contribution.** The concept, the visual direction and the design of the world are mine. I decided what each study and experiment should test, judged the results, and chose what to keep, change or drop at every stage, from the first shader studies to World Final.

## 5 · Runtime AI (part of the artwork)

The language interpreter calls a large language model **at runtime** when the project runs locally with an API key. It is part of the piece, not gap-filling.

| Provider | Default model | Role |
|---|---|---|
| OpenAI (default) | `gpt-5.4-mini` | Reads the visitor's words into three environment changes, plus intensity, confidence, duration, tone and a summary |
| Anthropic / Google Gemini (switchable) | `claude-haiku-5-5` / `gemini-3.5-flash-lite` | Same |

The model never generates geometry, crystals, AGE or death; see [06](06-language-interaction.md). On the public website (static hosting), the offline rule-based parser is used instead.

## 6 · Secrets check

API keys live only in `.env.local`, which is git-ignored. Only `Project03_Born-Another/.env.example` is committed, with empty key lines. A search of the tracked files and the git history found no API keys.
