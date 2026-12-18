# 01 · Concept and Research Question

[← Back to README](../README.md) · Next: [02 Learning Journey](02-learning-journey.md)

## In one sentence

Born Another is a procedural underwater world where the viewer can't design a life, only the water it lives in. Each life grows, records what happened to it, crystallizes, dies, and can be kept.

> **TODO(author):** Confirm or rewrite this one-line description. A suggested alternative: *"Born Another explores how humans encounter, influence and remember finite digital life within a procedural environment."*

## Where it started: *Blade Runner* (1982)

The starting point was the replicants in *Blade Runner*. The film's look was not the reference; their condition was: **artificial lives with an end built in from the beginning.** Two questions came out of it ([concept essay](process/concept/born-another-concept.md)):

> If something begins from inherited information, when does it become itself?
>
> If an artificial life is designed to disappear, which moment of its existence is worth preserving?

![Concept translation](assets/image/image%2011.png)
<sub>From film to principles: themes from the film turned into a procedural organism, a finite life cycle, persistent memory and preserving the moment.</sub>

## From generating an object to observing a life

Most generative tools end with a result: set parameters, generate, keep the best output. Born Another treats the generated form as a temporary life with its own history. No single stage is the "final" version.

| Customisation | Procedural generation (this project) |
|---|---|
| Choose the form you want | Choose the conditions; the form emerges |
| The result is the goal | The life (and its end) is the subject |
| You own the output | You can only keep what remains |

## The viewer: caretaker, not controller

The viewer:
- **changes the medium, not the body.** Words and sliders change the water's temperature, moisture and turbulence. The body answers the water.
- **leaves marks by being present.** Where you stand when the water shifts, and which side you watch from, shape the body.
- **can't prevent death or change how long the central life lives.**
- **chooses what to keep.** After death the remains are named, and you decide whether to keep them in the Archive and the cavern.

The concept essay calls this *care without full control*. Nancy Baker Cahill's *CENTO* (2023) is one of the references for it: visitors add to a creature's evolution without authoring its form ([references](process/concept/project_reference.md)).

## The experience in World Final

```mermaid
flowchart LR
  A[Descent<br/>from the surface] --> B[Encounter<br/>several lives in one water]
  B --> C[Speak to the water<br/>T · M · U shift and fade]
  C --> D[The body records it<br/>marks · morph · crystals]
  D --> E[Freezing and death<br/>coil · sink · petrify]
  E --> F[Identification<br/>which extinct form it followed]
  F --> G[Keep it<br/>Archive + cavern]
  G -.-> B
```

![Planned user journey (midterm)](assets/image/roadmap.png)
<sub>The planned experience from the concept stage: arrival, encounter, exploration, coexistence, death and revelation, and a world that continues.</sub>

## Why procedural, and not a pre-recorded animation

- **Every life must be different, and different *because of what happened to it*.** A recorded animation can show one life. A procedural system can show a life shaped by this viewer's words at this moment. Two lives of the same species and seed still end differently ([05](05-life-generation.md#2-history-and-character)).
- **The end is part of the system, not a cut.** Death is a state the rules reach (crystallization freezes the form, AGE reaches 1), so it can happen at any moment of a visit.
- **The remains are evidence.** A kept specimen is the actual final state of a computation that the viewer took part in.

## The extinct-life reference

The three species follow the forms of real extinct organisms: ammonite (spiral), *Dickinsonia* (segmented) and trilobite. After death the remains are identified with a photograph of the real fossil (Wikimedia Commons; see [09 Disclosure](09-disclosure.md)). Each life is a "possible life" built on the shape of a lost one, which is where the subtitle *"a procedural world of lost and possible lives"* comes from.

**Why I chose extinct forms.** Two things led me here. First, I had been following news about global warming, and especially this winter's El Niño, which the World Meteorological Organization has called the strongest on record ([WMO, Dec 2026](https://wmo.int/media/news/record-breaking-el-nino-set-continue-until-least-march-2027)). It made me think about how fragile living things are in a changing environment, and how many forms of life have already disappeared. Second, fossils and prehistoric life have always felt mysterious to me: they are gone, yet we can still look at what they left behind. I found it poetic that a person could meet one of these lost forms again in another way, keep it company for a while, change its life once through their own words, watch it die, and then choose to keep what remains. I'm also interested in how people's feelings change along the way, from curiosity to attachment to loss.
