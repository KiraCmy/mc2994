# 08 · Reflection, Limitations and Future Work

[← Back to README](../README.md) · Previous: [07 Debug Layers](07-debug-layers.md) · Next: [09 Disclosure](09-disclosure.md)

> **TODO(author):** This page is mostly yours to write. The structure and the facts below come from the code and the midterm feedback. The reflections are placeholders. Keep what is true for you, and delete or rewrite the rest.

## Reflection

**From a compelling form to a relationship.** The Studies (September–October) were about how one organism looks: surface, decay, material, growths. The midterm feedback asked a different question: why would anyone care, and what is the organism part of? The final work moves the effort from the body's appearance to the *relationship* between the life, its water and the person speaking to it.

> **TODO(author):** In your words: what changed in how you think about procedural design between September and December?

**Candidate themes to confirm or drop:**
- Procedural variation does not automatically create meaningful surprise. Variation became meaningful when it was tied to what *this* viewer did (marks, the watched side, the words).
- Visual immersion does not automatically create attachment. The naming of remains, the identification and the choice to keep were added for that.
- Constraining the AI (deltas only, capped, fading) made it more useful, not less.

> **TODO(author):** Which of these do you agree with? Add one more of your own.

## How the final work answers the midterm feedback

| Feedback (Oct 14) | Addressed? | How / what is missing |
|---|---|---|
| Move from one organism to relationships and an ecosystem | Partly | Several lives share one water and move around one another (kin sim: drift, separation, seeking). They don't yet affect each other's growth or fate. |
| Give users a reason to care | Partly | Each life is named from its own story, identified as an extinct form, and can be kept. **TODO(author):** your view |
| Reconsider AI language input | Kept, but constrained | AI only reads meaning; the rule parser works without it; the effect on the world is bounded |
| Avoid a linear birth → death line; meaningful trade-offs | Not much | The life cycle is still linear. Crystallization can thaw and refreeze before the form is frozen, but there is no trade-off like "shorten one life to enrich another" |
| Persistent memory | Yes | History marks, thermal-memory lessons from Experiment 01, the Archive and the cavern |

## Limitations

These are verified against the current code:

1. **One-way coupling.** Words → water → body. The body never changes the water, and lives don't influence one another's form.
2. **The AI runs only locally.** The deployed site has no backend, so visitors there get the rule-based parser (English keywords only).
3. **The Archive is per browser** (`localStorage`, at most 60 entries). It doesn't sync, and clearing site data deletes it.
4. **The world is the same every visit** (terrain seed 4127). Variety comes from the lives, not from the place.
5. **Not a physical simulation.** Crystallization, morph and the population are designed rules with tuned constants. They are not physically accurate models of crystal growth or ecology.
6. **Performance.** The habitat is heavy: bloom, transmission materials, many crystals. On weak GPUs it runs slowly; the Layers panel can turn parts off.
7. **Emotional effect not tested.** There was no user study, so whether people feel care or attachment has not been validated.

## Future work

Kept separate from what is implemented:

- Lives that affect each other (sharing or competing for the water; a death that changes the water for the others).
- Non-linear life cycles: recovery and transformation, and trade-offs between one life and the habitat.
- A backend for the interpreter on the public site, with rate limits.
- A shared or persistent world memory (lineage: new lives carrying traces of kept ones, as in the original concept).
- A small user study on whether naming and keeping remains changes how people treat the next life.

> **TODO(author):** Reorder or cut these to match what you would actually do next.
