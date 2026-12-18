# 08 · Reflection, Limitations and Future Work

[← Back to README](../README.md) · Previous: [07 Debug Layers](07-debug-layers.md) · Next: [09 Disclosure](09-disclosure.md)

## Reflection

### Where I started

When I started this course, what drew me to procedural work was the *look* of it: intricate, organic forms that seemed impossible to model by hand. I was attracted to the result, but I didn't really know how those forms were generated. My idea of "procedural" was a general one: something made by code instead of by hand, with some randomness in it.

### What changed

Building Born Another changed that. Step by step, I learned what actually sits behind a form like that:

- **A form is a set of rules and parameters, not a picture.** In Project 01 I saw for the first time that a handful of numbers (layers, spacing, scale) could describe a whole object. In Noise Lab I learned that one noise field can be read as a map, a terrain and a simulation at the same time.
- **Every parameter has a visible meaning.** Working on the shader studies and the Playground experiments, I learned to change one value at a time and watch what it does: how noise frequency changes a surface, why displacement needs matching normals, how a smoothstep range decides when a morph begins. The parameter tables on pages [04](04-world-generation.md) and [05](05-life-generation.md) are the result of that habit.
- **Technical work happens in small, testable steps.** Most of my progress came from isolating one question (in Playground), comparing A and B with the same seed, and keeping the logic in small pure functions that I could test. Debug views became as important to me as the final image.
- **A procedural system can carry meaning.** By the end, the parameters were no longer just visual controls. Temperature, moisture and turbulence became the way a visitor's words reach a life, and the rules decide what that life remembers.

### What I take away

I started out wanting to make beautiful forms. I finish understanding how they are built: which algorithm produces which shape, which parameter controls which quality, and how to design a system where the form is a consequence of what happens rather than something I fix in advance.

## How the final work answers the midterm feedback

| Midterm feedback | Response in World Final |
|---|---|
| **Move from one organism to relationships and an ecosystem** | Several lives now share one body of water and move around one another. The relationship I chose to build is the shared medium: what a visitor says to the water reaches every life at once, and each species answers it differently. I kept each body's form as its own record, so that every set of remains tells the story of one life. |
| **Give users a reason to care** | Each life responds to what the visitor says and keeps marks of it. When it dies, its remains are identified as the extinct form it followed and named from its own story, including the last words said into its water. The visitor decides whether to keep it in the Archive and the cavern. Care becomes attention, and the choice of what to remember. |
| **Reconsider AI language input** | I kept language because it lets visitors bring memories and feelings instead of numbers. I narrowed the AI's role to reading meaning: it only proposes small changes to the water, the world rules decide the effect, and an offline parser keeps the piece working without AI. |
| **Avoid a linear birth → death line; meaningful trade-offs** | Within a life, change is not one-directional: crystallization grows, melts, fractures and re-forms as the water changes. The trade-off is in the water itself: cold, wet, calm water produces the richest crystals, but it also freezes the body's form sooner. The end of each life stays fixed on purpose, because a life with a built-in end is the core of the concept. |
| **Persistent memory** | Every shift of the water leaves a mark on the body, the life log records what happened, and the remains are kept in the Archive and rest in the cavern under the dunes. |

## Limitations

- **The emotional effect hasn't been tested with users.** I designed for care and attachment, but I didn't run a study with different visitors, so I can't yet say how people actually respond.
- **The public website uses the offline language parser.** Firebase Hosting serves static files only, so the AI interpreter runs when the project is started locally with an API key. On the public site, words are read by the rule-based parser (English keywords).
- **The Archive is stored in the visitor's own browser.** It doesn't sync between devices, and clearing site data removes it.
- **The rules are designed, not physically simulated.** Crystallization, morphing and the population follow rules and constants I tuned for the experience, not physical models of crystal growth or ecology.
- **Performance depends on the visitor's graphics card.** The habitat uses bloom, glass-like materials and many crystals, so it runs more smoothly on some machines than on others (in my tests, more smoothly on a MacBook than on my Windows PC).

## Future work

- Test the experience with a small group of visitors, to see whether naming and keeping remains changes how people treat the next life.
- Let lives influence one another more directly, for example a death that changes the water for the others.
- Add a small backend so the AI interpreter also runs on the public website.
- Carry traces of kept lives into new ones (lineage), as described in the original concept.
