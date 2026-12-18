import architecturalDesignDiagram from '../assets/architectural-design-diagram.png'
import conceptLifecycleDiagram from '../assets/concept-lifecycle-diagram.png'
import conceptLifecycleDiagram02 from '../assets/concept-lifecycle-diagram-02.png'
import crystalGrowthGrammarDiagram from '../assets/crystal-growth-grammar-diagram.png'
import worldFinalMappingSheet from '../assets/world-final-mapping-sheet.jpg'
import SiteHud from '../SiteHud.jsx'
import { useAutoHideHeader } from '../useAutoHideHeader.js'
import './system.css'

const SYSTEM_SECTIONS = [
  {
    number: '01',
    title: 'Concept & Lifecycle',
    note: 'Finite life, autonomous development, intervention, disappearance, and preservation.',
    diagrams: [
      {
        src: conceptLifecycleDiagram,
        alt: 'Concept translation diagram: Blade Runner themes, principles, and Born Another core concept.',
      },
      {
        src: conceptLifecycleDiagram02,
        alt: 'Lifecycle, exterior and interior worlds, user journey, and key idea diagram.',
      },
    ],
  },
  {
    number: '02',
    title: 'Procedural Architecture',
    note: 'Seeded state, fixed-step evolution, spatial fields, and rendering interfaces.',
    diagrams: [
      {
        src: architecturalDesignDiagram,
        alt: 'Procedural architecture diagram: seed, lifecycle, spatial fields, rendering, and user intervention loop.',
      },
    ],
  },
  {
    number: '03',
    title: 'Crystal Growth Grammar',
    note: 'Nucleation, local mineral conditions, hierarchy, and constrained morphology.',
    diagrams: [
      {
        src: crystalGrowthGrammarDiagram,
        alt: 'Shared life engine diagram: inputs, growth grammar, exterior and interior expressions, and user exploration.',
      },
    ],
  },
]

const CARE_FLOW = [
  {
    title: 'Autonomous Life',
    note: 'Energy / Growth / Decay',
  },
  {
    title: 'User Observes',
    note: 'Attention without authorship',
  },
  {
    title: 'User Intervenes',
    note: 'Nurture / Protect / Redirect',
  },
  {
    title: 'Consequences',
    note: 'Recovery / Stress / Trade-offs',
  },
  {
    title: 'Feedback',
    note: 'Returns to observation',
  },
]

const FINAL_FLOW = [
  {
    title: 'Words',
    note: 'Typed or spoken to the water',
  },
  {
    title: 'Water',
    note: 'Temperature / Moisture / Turbulence',
  },
  {
    title: 'Form',
    note: 'Ridges / Contraction / Blisters / Bands',
  },
  {
    title: 'Crystal',
    note: 'Level / Habit / Cut',
  },
  {
    title: 'Remains',
    note: 'Named and kept in the Archive',
  },
]

/* The midterm's open questions, and how World Final answered them. */
const CARE_QUESTIONS = [
  {
    question: 'Does care make the organism feel more alive, or simply more game-like?',
    answer:
      'It cares through the water, not the body. Words change temperature, moisture and turbulence; the body answers by its own rules. Nothing is clicked, fed or repaired.',
  },
  {
    question: 'Should users be able to extend its lifespan, or only influence how it lives?',
    answer:
      'Only how it lives. Words cannot extend a life; they change how it grows, crystallizes and ends, and every shift leaves a mark on the body.',
  },
  {
    question: 'How much control can users have before the organism loses its autonomy?',
    answer:
      'Bounded control: one sentence moves each channel by at most 0.5, all words together by 0.6, and every effect fades. Once the body crystallizes, its form freezes.',
  },
]

function CareFlowArrow() {
  return (
    <span className="system-page__care-arrow" aria-hidden="true">
      →
    </span>
  )
}

export default function SystemPage({ header }) {
  const { hidden, scrolled, scrollerRef } = useAutoHideHeader()

  return (
    <div className="system-page">
      <SiteHud className="system-page__hud" hidden={hidden} scrolled={scrolled}>
        {header}
      </SiteHud>

      <main className="system-page__content" ref={scrollerRef}>
        <div className="system-page__intro">
          <p>
            Procedural living-world system
            <br />
            Midterm → World Final
          </p>
          <h1>
            Shaped by rules.
            <br />
            Changed by the world.
            <br />
            Bound by time.
          </h1>
        </div>

        <div className="system-page__sections">
          {SYSTEM_SECTIONS.map((section) => (
            <section key={section.number} className="system-page__section">
              <span>{section.number}</span>
              <div>
                <h2>{section.title}</h2>
                <p>{section.note}</p>
              </div>
              {section.diagrams?.length ? (
                <div className="system-page__diagrams">
                  {section.diagrams.map((diagram) => (
                    <img
                      key={diagram.src}
                      className="system-page__diagram"
                      src={diagram.src}
                      alt={diagram.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                </div>
              ) : null}
            </section>
          ))}

          <section className="system-page__section system-page__section--care">
            <span>04</span>
            <div>
              <p className="system-page__proposed">Midterm → World Final</p>
              <h2>From a Proposed Loop to a Living Medium</h2>
              <p>
                At the midterm, care was proposed as a loop of direct interventions on one
                organism. World Final moves the user's hand from the body to the water: words
                change the medium several lives share, and each body answers in its own way,
                crystallizes and ends.
              </p>
            </div>

            <div className="system-page__care">
              <p className="system-page__proposed">Midterm · proposed loop</p>
              <div className="system-page__care-flow" role="list">
                {CARE_FLOW.map((step, index) => (
                  <div key={step.title} className="system-page__care-step-wrap">
                    {index > 0 ? <CareFlowArrow /> : null}
                    <article className="system-page__care-step" role="listitem">
                      <h3>{step.title}</h3>
                      <p>{step.note}</p>
                    </article>
                  </div>
                ))}
              </div>

              <p className="system-page__proposed">World Final · as built</p>
              <div className="system-page__care-flow" role="list">
                {FINAL_FLOW.map((step, index) => (
                  <div key={step.title} className="system-page__care-step-wrap">
                    {index > 0 ? <CareFlowArrow /> : null}
                    <article className="system-page__care-step" role="listitem">
                      <h3>{step.title}</h3>
                      <p>{step.note}</p>
                    </article>
                  </div>
                ))}
              </div>

              <div className="system-page__care-outcome">
                <span className="system-page__care-outcome-rule" aria-hidden="true" />
                <p>
                  <span>Lives keep their own clocks</span>
                  <span className="system-page__care-arrow" aria-hidden="true">
                    →
                  </span>
                  <strong>Death / Remains / Archive</strong>
                </p>
              </div>

              <ol className="system-page__care-questions">
                {CARE_QUESTIONS.map((item, index) => (
                  <li key={item.question}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <p>
                      {item.question}
                      <span
                        style={{
                          display: 'block',
                          marginTop: '0.45rem',
                          color: '#686b69',
                          fontSize: '0.92rem',
                          letterSpacing: 'normal',
                          fontWeight: 400,
                        }}
                      >
                        World Final: {item.answer}
                      </span>
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section
            className="system-page__section"
            style={{ borderTop: '1px solid rgba(23, 24, 23, 0.2)' }}
          >
            <span>05</span>
            <div>
              <h2>World Final System — Language → Environment → Crystallization</h2>
              <p>
                Sections 01–03 show the system at the midterm, and 04 how it changed. This sheet is the system as built
                for World Final: how words shift the water, how the water shapes the body, and
                what it becomes. It also runs live in World Final (System view and System Reveal),
                and is documented in the{' '}
                <a
                  href="https://github.com/KiraCmy/mc2994"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'inherit', textUnderlineOffset: '0.2em' }}
                >
                  GitHub repository
                </a>
                .
              </p>
            </div>
            <div className="system-page__diagrams">
              <img
                className="system-page__diagram"
                src={worldFinalMappingSheet}
                alt="World Final system: language is read into temperature, moisture and turbulence, which shape the body's form and its crystallization, until the remains are kept."
                loading="lazy"
                decoding="async"
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
