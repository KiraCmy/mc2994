import { useEffect, useRef } from 'react'
import {
  REVEAL_DURATION,
  REVEAL_NOTES,
  REVEAL_PACE,
  flowPhase,
  labelProgress,
  layoutReveal,
  lineProgress,
  lineRaw,
  nodeState,
  unitProgress,
  ease,
} from './systemReveal.js'

/**
 * Cinematic diagram over the World Final page. One SVG, no second canvas.
 * Language and parameters are anchored to the controls already on the page;
 * the morphological node follows the selected life through the projection
 * the focus rig writes every frame (`--exp07-fx/fy/fs` on the immerse root).
 *
 * Motion: each line draws with an eased stroke and a small light at its tip;
 * a node lands (slight overshoot, one ripple) as its line arrives; its label
 * settles in (index, then the title wiped in, then the line of text). Once
 * the loop is built, a soft signal runs it end to end, then rests.
 * `leaving` fades the whole diagram out before the parent unmounts it.
 */
const STEPS = ['parameters', 'environment', 'morphology']

function boxOf(el, root) {
  const a = el.getBoundingClientRect()
  const b = root.getBoundingClientRect()
  return {
    left: a.left - b.left,
    top: a.top - b.top,
    right: a.right - b.left,
    bottom: a.bottom - b.top,
    width: a.width,
    height: a.height,
  }
}

function organismOf(root) {
  const x = parseFloat(root.style.getPropertyValue('--exp07-fx'))
  const y = parseFloat(root.style.getPropertyValue('--exp07-fy'))
  const s = parseFloat(root.style.getPropertyValue('--exp07-fs'))
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  return { x, y, r: Number.isFinite(s) ? Math.max(24, s / 2) : 70 }
}

/** Label box and where its title's first line sits (node / line height). */
function measure(el) {
  if (!el) return null
  const title = el.querySelector('b')
  const lh = title ? parseFloat(getComputedStyle(title).lineHeight) || title.offsetHeight : 0
  return {
    w: el.offsetWidth,
    h: el.offsetHeight,
    anchor: title ? title.offsetTop + lh / 2 : el.offsetHeight / 2,
  }
}

function setPath(el, d) {
  if (!el) return 0
  if (el.getAttribute('d') !== d) {
    el.setAttribute('d', d || '')
    el.__len = d ? el.getTotalLength() || 1 : 0
  }
  return el.__len || 0
}

export default function SystemReveal({ leaving = false }) {
  const wrapRef = useRef(null)
  const startDotRef = useRef(null)
  const paths = useRef({})
  const flows = useRef({})
  const tips = useRef({})
  const nodes = useRef({})
  const comet = useRef(null)
  const noteRefs = useRef({})

  useEffect(() => {
    const root = wrapRef.current?.parentElement
    if (!root) return undefined
    root.classList.add('is-sysrevealing')
    const fieldEl = root.querySelector('.exp07-say__field')
    fieldEl?.classList.add('is-sysreveal')
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    const t0 = performance.now()
    let raf = 0
    let dead = false

    const paint = (elapsed) => {
      const field = root.querySelector('.exp07-say__field')
      const env = root.querySelector('.exp07-env')
      if (!field || !env) return
      const intro = root.querySelector('.exp07-intro')
      const introTitle = root.querySelector('.exp07-intro__title')
      const sizes = {}
      for (const note of REVEAL_NOTES) {
        const m = measure(noteRefs.current[note.id])
        if (m) sizes[note.id] = m
      }
      const L = layoutReveal({
        width: root.clientWidth,
        height: root.clientHeight,
        field: boxOf(field, root),
        env: boxOf(env, root),
        intro: intro ? boxOf(intro, root) : null,
        introTitle: introTitle ? boxOf(introTitle, root) : null,
        organism: organismOf(root),
        sizes,
      })

      /* The whole overlay's dim, and the start of the chain at the field. */
      const intro01 = ease.outCubic(unitProgress(elapsed, 0, 0.9))
      wrapRef.current.style.setProperty('--dim', intro01.toFixed(3))
      const dot = startDotRef.current
      if (dot) {
        dot.setAttribute('cx', L.start.x)
        dot.setAttribute('cy', L.start.y)
        dot.style.opacity = String(ease.outCubic(unitProgress(elapsed, 0.75, 1.05)))
      }

      /* Lines, arrows and the light at the drawing tip. */
      let tipPoint = null
      let tipGlow = 0
      const lengths = {}
      for (const id of STEPS) {
        const el = paths.current[id]
        const d = L.paths[id]
        const len = setPath(el, d)
        lengths[id] = len
        setPath(flows.current[id], d)
        const p = lineProgress(elapsed, id)
        if (el) {
          el.style.strokeDasharray = `${len} ${len + 2}`
          el.style.strokeDashoffset = String(len * (1 - p))
          el.style.opacity = d && p > 0 ? '1' : '0'
        }
        const arrow = L.arrows[id]
        const tip = tips.current[id]
        if (tip) {
          tip.setAttribute('d', arrow?.d ?? '')
          const a = arrow ? ease.outCubic(unitProgress(p, arrow.at - 0.04, Math.min(1, arrow.at + 0.06))) : 0
          tip.style.opacity = String(a)
          tip.style.setProperty('--s', String(0.6 + 0.4 * a))
        }
        const raw = lineRaw(elapsed, id)
        if (el && len && raw > 0 && raw < 1) {
          tipPoint = el.getPointAtLength(len * p)
          tipGlow = Math.sin(Math.PI * Math.min(1, raw * 1.1))
        }
        /* Nodes. */
        const g = nodes.current[id]
        const at = L.nodes[id]
        if (g) {
          if (!at) {
            g.style.opacity = '0'
          } else {
            const s = nodeState(elapsed, id)
            g.setAttribute('transform', `translate(${at.x} ${at.y})`)
            g.style.opacity = String(s.opacity)
            g.style.setProperty('--s', s.scale.toFixed(3))
            g.style.setProperty('--ripple', s.ripple.toFixed(3))
          }
        }
      }
      if (comet.current) {
        if (tipPoint) {
          comet.current.setAttribute('cx', tipPoint.x)
          comet.current.setAttribute('cy', tipPoint.y)
        }
        comet.current.style.opacity = tipPoint ? (0.95 * tipGlow).toFixed(3) : '0'
      }

      /* The looping signal: one bright dash run along the three lines. */
      const phase = reduce ? null : flowPhase(elapsed)
      const total = STEPS.reduce((s, id) => s + (lengths[id] || 0), 0)
      let along = phase == null ? -1 : phase * (total + 90)
      const DASH = 90
      for (const id of STEPS) {
        const f = flows.current[id]
        const len = lengths[id] || 0
        if (!f) continue
        if (along < 0 || !len || along - DASH > len) {
          f.style.opacity = '0'
        } else {
          f.style.strokeDasharray = `${DASH} ${len + DASH * 2}`
          f.style.strokeDashoffset = String(DASH - Math.min(along, len + DASH))
          f.style.opacity = along > 0 ? '1' : '0'
        }
        /* The node lights as the signal reaches it. */
        const g = nodes.current[id]
        if (g) {
          const hit = along < 0 ? 0 : Math.max(0, 1 - Math.abs(along - len) / 70)
          g.style.setProperty('--hit', hit.toFixed(3))
        }
        if (along >= 0) along -= len
      }

      /* Labels. */
      for (const note of REVEAL_NOTES) {
        const el = noteRefs.current[note.id]
        const place = L.labels[note.id]
        if (!el) continue
        if (!place) {
          el.style.opacity = '0'
          continue
        }
        const max = L.maxWidth[note.id]
        if (max) el.style.maxWidth = `${Math.round(max)}px`
        el.style.opacity = '1'
        el.classList.toggle('is-right', place.align === 'right')
        el.style.transform = `translate3d(${Math.round(place.x)}px, ${Math.round(place.y)}px, 0)`
        const p = labelProgress(elapsed, note.id)
        el.style.setProperty('--pi', p.index.toFixed(3))
        el.style.setProperty('--pt', p.title.toFixed(3))
        el.style.setProperty('--px', p.text.toFixed(3))
      }
    }

    const frame = (now) => {
      if (dead) return
      const t = (now - t0) / 1000 / REVEAL_PACE
      paint(reduce ? Math.max(REVEAL_DURATION, t) : t)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      dead = true
      cancelAnimationFrame(raf)
      root.classList.remove('is-sysrevealing')
      fieldEl?.classList.remove('is-sysreveal')
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className={`exp07-sysreveal${leaving ? ' is-leaving' : ''}`}
      role="img"
      aria-label="System reveal. Language is mapped into the water, the conditions shift, and the selected form responds."
    >
      <div className="exp07-sysreveal__dim" />
      <svg className="exp07-sysreveal__svg">
        <defs>
          <filter id="exp07-sysreveal-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle ref={startDotRef} r="3" className="exp07-sysreveal__start" />
        {STEPS.map((id) => (
          <path
            key={`l-${id}`}
            className="exp07-sysreveal__line"
            ref={(el) => {
              paths.current[id] = el
            }}
          />
        ))}
        {STEPS.map((id) => (
          <path
            key={`f-${id}`}
            className="exp07-sysreveal__flow"
            filter="url(#exp07-sysreveal-glow)"
            ref={(el) => {
              flows.current[id] = el
            }}
          />
        ))}
        {STEPS.map((id) => (
          <path
            key={`t-${id}`}
            className="exp07-sysreveal__tip"
            ref={(el) => {
              tips.current[id] = el
            }}
          />
        ))}
        <circle ref={comet} r="2.6" className="exp07-sysreveal__comet" filter="url(#exp07-sysreveal-glow)" />
        {STEPS.map((id) => (
          <g
            key={`n-${id}`}
            className="exp07-sysreveal__node"
            ref={(el) => {
              nodes.current[id] = el
            }}
          >
            <circle r="7" className="is-ripple" />
            <g className="exp07-sysreveal__nodebody">
              <circle r="6.5" className="is-halo" />
              <circle r="6.5" className="is-ring" />
              <circle r="2" className="is-core" />
            </g>
          </g>
        ))}
      </svg>
      {REVEAL_NOTES.map((note) => (
        <p
          key={note.id}
          className={`exp07-sysreveal__note${note.id === 'language' ? ' is-inline' : ''}${note.id === 'parameters' ? ' is-right' : ''}`}
          ref={(el) => {
            noteRefs.current[note.id] = el
          }}
        >
          <span className="exp07-sysreveal__index">{note.index}</span>
          <b>{note.title}</b>
          <em>{note.text}</em>
        </p>
      ))}
    </div>
  )
}
