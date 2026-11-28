/**
 * System Reveal geometry and timeline.
 *
 * The habitat's real chain, which the four labels follow:
 *   1. A typed or spoken line is one generative cue.
 *   2. The interpreter maps it onto temperature, moisture and turbulence.
 *   3. Those compose into the water the lives share (world conditions shift).
 *   4. Cold nucleates, moisture feeds the lattice, turbulence breaks it,
 *      and the selected body's form follows.
 *
 * Layout (one loop around the screen):
 *   01 sits centred above the input field. The line leaves the field's right
 *   end, swings up in a wide curve and climbs the left edge of the parameter
 *   panel (arrow mid-climb) to 02, level with the top of the sliders, its
 *   label to the left of the line (clear of the buttons above the panel). It
 *   carries on up, turns along the top and points left at 03 (upper left).
 *   From 03's node it drops and turns right into the body, ending at 04.
 *
 * Pure: no DOM, no clock. Positions and label sizes come from the caller.
 */

export const REVEAL_NOTES = Object.freeze([
  Object.freeze({ id: 'language', index: '01', title: 'Language Input', text: 'Natural language as a generative cue' }),
  Object.freeze({ id: 'parameters', index: '02', title: 'Parameter Mapping', text: 'Interpret and map into world parameters' }),
  Object.freeze({ id: 'environment', index: '03', title: 'Environmental Response', text: 'World conditions shift' }),
  Object.freeze({ id: 'morphology', index: '04', title: 'Morphological Response', text: 'Form evolves in response' }),
])

/* Seconds. `line`: when the line into this step is drawn; `node`: when its
   node lands; `label`: when its label settles in. Steps overlap a little so
   the sequence reads as one gesture, not four. */
export const REVEAL_STAGES = Object.freeze([
  Object.freeze({ id: 'language', line: null, node: 0.15, label: [0.2, 1.05] }),
  Object.freeze({ id: 'parameters', line: [0.85, 2.55], node: 2.45, label: [2.4, 3.2] }),
  Object.freeze({ id: 'environment', line: [3.0, 4.7], node: 4.6, label: [4.55, 5.35] }),
  Object.freeze({ id: 'morphology', line: [5.15, 6.85], node: 6.75, label: [6.7, 7.5] }),
])

export const REVEAL_DURATION = 7.6
/** Playback pace: real seconds per timeline second (1.4 → the build takes ~10.6 s). */
export const REVEAL_PACE = 1.4
/** After the build: a soft signal runs the loop, then rests. */
export const FLOW_START = 8.2
export const FLOW_TRAVEL = 3.4
export const FLOW_REST = 1.9

export function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

/** 0 before `start`, 1 after `end`. */
export function unitProgress(elapsed, start, end) {
  if (end <= start) return elapsed >= end ? 1 : 0
  return clamp01((elapsed - start) / (end - start))
}

export const ease = {
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  outQuint: (t) => 1 - Math.pow(1 - t, 5),
  /* A small overshoot, settled (nodes landing). */
  outBack: (t) => {
    const c1 = 1.4
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
  },
}

export function stageById(id) {
  return REVEAL_STAGES.find((stage) => stage.id === id)
}

/** How far the line into a step has been drawn (eased). */
export function lineProgress(elapsed, id) {
  const stage = stageById(id)
  if (!stage?.line) return 0
  return ease.inOutCubic(unitProgress(elapsed, stage.line[0], stage.line[1]))
}

/** Raw (uneased) 0..1 of the line, for the travelling light at its tip. */
export function lineRaw(elapsed, id) {
  const stage = stageById(id)
  return stage?.line ? unitProgress(elapsed, stage.line[0], stage.line[1]) : 0
}

/**
 * Label reveal, staggered: index, then title (wiped in), then the line of
 * text. Each value 0..1 and eased.
 */
export function labelProgress(elapsed, id) {
  const stage = stageById(id)
  if (!stage) return { index: 0, title: 0, text: 0 }
  const [a, b] = stage.label
  const span = b - a
  const part = (from, to) => ease.outQuint(unitProgress(elapsed, a + span * from, a + span * to))
  return { index: part(0, 0.6), title: part(0.12, 0.82), text: part(0.35, 1) }
}

/** Kept for callers that want one number. */
export function noteOpacity(elapsed, id) {
  return labelProgress(elapsed, id).title
}

/** Node: { scale, ripple 0..1 (expanding ring, fades), opacity }. */
export function nodeState(elapsed, id) {
  const stage = stageById(id)
  if (!stage) return { scale: 0, ripple: 0, opacity: 0 }
  const t = unitProgress(elapsed, stage.node, stage.node + 0.55)
  const r = unitProgress(elapsed, stage.node, stage.node + 1.1)
  return {
    scale: t > 0 ? ease.outBack(t) : 0,
    opacity: ease.outCubic(t),
    ripple: r > 0 && r < 1 ? ease.outCubic(r) : 0,
  }
}

/** Where the looping signal is: distance along the whole chain (0..1), or null at rest. */
export function flowPhase(elapsed) {
  if (elapsed < FLOW_START) return null
  const period = FLOW_TRAVEL + FLOW_REST
  const t = (elapsed - FLOW_START) % period
  if (t > FLOW_TRAVEL) return null
  return ease.inOutCubic(t / FLOW_TRAVEL)
}

function sub(a, b) {
  return { x: a.x - b.x, y: a.y - b.y }
}

function add(a, b) {
  return { x: a.x + b.x, y: a.y + b.y }
}

function mul(a, s) {
  return { x: a.x * s, y: a.y * s }
}

function norm(a) {
  const l = Math.hypot(a.x, a.y) || 1
  return { x: a.x / l, y: a.y / l }
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function n(v) {
  return Math.round(v * 10) / 10
}

/** Polyline with a quadratic fillet at every corner. */
export function roundedPath(points, radius = 36) {
  const pts = []
  for (const p of points) {
    if (!pts.length || dist(p, pts[pts.length - 1]) > 0.5) pts.push(p)
  }
  if (pts.length < 2) return ''
  let d = `M ${n(pts[0].x)} ${n(pts[0].y)}`
  if (pts.length === 2) return `${d} L ${n(pts[1].x)} ${n(pts[1].y)}`
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]
    const cur = pts[i]
    const next = pts[i + 1]
    const r = Array.isArray(radius) ? radius[i - 1] ?? radius[radius.length - 1] : radius
    const reach = Math.min(r, dist(prev, cur) * 0.48, dist(cur, next) * 0.48)
    if (reach < 1) {
      d += ` L ${n(cur.x)} ${n(cur.y)}`
      continue
    }
    const a = add(cur, mul(norm(sub(prev, cur)), reach))
    const b = add(cur, mul(norm(sub(next, cur)), reach))
    /* Cubic with handles at 0.55: rounder than a quadratic, closer to an arc. */
    const h1 = add(a, mul(sub(cur, a), 0.55))
    const h2 = add(b, mul(sub(cur, b), 0.55))
    d += ` L ${n(a.x)} ${n(a.y)} C ${n(h1.x)} ${n(h1.y)} ${n(h2.x)} ${n(h2.y)} ${n(b.x)} ${n(b.y)}`
  }
  const last = pts[pts.length - 1]
  return `${d} L ${n(last.x)} ${n(last.y)}`
}

/** Open chevron with its point at `to`, aimed along `dir` (any length). */
export function chevron(to, dir, size = 9) {
  const v = norm(dir)
  const px = -v.y
  const py = v.x
  const base = sub(to, mul(v, size))
  const left = add(base, mul({ x: px, y: py }, size * 0.62))
  const right = add(base, mul({ x: px, y: py }, -size * 0.62))
  return `M ${n(left.x)} ${n(left.y)} L ${n(to.x)} ${n(to.y)} L ${n(right.x)} ${n(right.y)}`
}

/** Distance along a polyline to `p` (which lies on it), as a fraction of its length. */
function fractionAlong(points, p) {
  let total = 0
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i])
  let acc = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const seg = dist(a, b)
    const ap = dist(a, p)
    if (Math.abs(ap + dist(p, b) - seg) < 1) return (acc + ap) / (total || 1)
    acc += seg
  }
  return 1
}

const NODE_GAP = 9 // the line stops this far from a node's centre
const LABEL_GAP = 26 // node centre → label's left edge

/**
 * Anchors, paths and label positions for one frame.
 * Boxes are overlay-relative `{ left, top, right, bottom, width, height }`:
 *   field (input pill), env (slider stack), intro, introTitle.
 * `organism` is `{ x, y, r }` from the live projection, or null.
 * `sizes[id]` = `{ w, h, anchor }`: the label's box and the y (from its top)
 * of its title's first line, where the node and line meet it.
 */
export function layoutReveal({ width, height, field, env, intro = null, introTitle = null, organism = null, sizes = {} }) {
  const size = (id) => sizes[id] ?? { w: 220, h: 84, anchor: 34 }
  const compact = width < 900

  /* 01: centred over the field. */
  const fieldY = field.top + field.height / 2
  const start = { x: field.right + 12, y: fieldY }
  const lang = size('language')
  const langLabel = { x: field.left + field.width / 2 - lang.w / 2, y: field.top - 20 - lang.h }

  /* 02: on the panel's left edge; its label sits just above the sliders. */
  const colX = Math.min(width - 24, env.left - (compact ? 20 : 34))
  const par = size('parameters')

  /* 03: upper left, level with the top of the intro, right of its title. */
  const envSize = size('environment')
  const topY = intro?.top ?? height * 0.16
  const envY = Math.max(40, topY + envSize.anchor)
  const titleRight = introTitle?.right ?? (intro ? intro.left + 140 : 150)
  let envX = Math.max(titleRight + 48, width * 0.165)
  envX = Math.min(envX, colX - envSize.w - 140)
  envX = Math.max(24, envX)
  const envLabel = { x: envX + LABEL_GAP - 4, y: envY - envSize.anchor }
  const envTipX = Math.min(colX - 60, envLabel.x + envSize.w + 30)

  let parY = env.top + par.anchor
  parY = Math.max(parY, envY + 72)
  parY = Math.min(parY, fieldY - 160)
  /* Right-aligned, ending just left of the line. */
  const parLabel = { x: colX - LABEL_GAP + 4 - par.w, y: parY - par.anchor }

  /* 04: in the body, a little left of its centre; label over the body. */
  const center = organism && Number.isFinite(organism.x) ? organism : null
  let morph = null
  if (center) {
    const y = Math.max(envY + 90, Math.min(center.y, fieldY - 110))
    const x = Math.max(envX + 120, Math.min(center.x - Math.min(70, (center.r || 80) * 0.18), colX - 200))
    morph = { x, y }
  }
  const mor = size('morphology')
  const morLabel = morph ? { x: morph.x + LABEL_GAP - 4, y: morph.y - mor.anchor } : null

  /* Lines. */
  const swing = Math.min(130, (colX - start.x) * 0.6, (fieldY - parY) * 0.4)
  const toParam = [start, { x: colX, y: fieldY }, { x: colX, y: parY + NODE_GAP }]
  const toEnv = [{ x: colX, y: parY - NODE_GAP }, { x: colX, y: envY }, { x: envTipX, y: envY }]
  const toMorph = morph
    ? [{ x: envX, y: envY + NODE_GAP }, { x: envX, y: morph.y }, { x: morph.x - 24, y: morph.y }]
    : null

  /* The 02 arrow rides mid-climb, pointing up. */
  const climbTop = parY + NODE_GAP
  const climbBottom = fieldY - swing
  const midArrow = { x: colX, y: climbTop + (climbBottom - climbTop) * 0.5 }

  return {
    start,
    nodes: {
      parameters: { x: colX, y: parY },
      environment: { x: envX, y: envY },
      morphology: morph,
    },
    paths: {
      parameters: roundedPath(toParam, swing),
      environment: roundedPath(toEnv, 46),
      morphology: toMorph ? roundedPath(toMorph, 46) : '',
    },
    arrows: {
      parameters: { d: chevron(midArrow, { x: 0, y: -1 }), at: fractionAlong(toParam, midArrow) },
      environment: { d: chevron(toEnv[2], { x: -1, y: 0 }), at: 1 },
      morphology: toMorph ? { d: chevron(toMorph[2], { x: 1, y: 0 }), at: 1 } : null,
    },
    labels: {
      language: langLabel,
      parameters: parLabel,
      environment: envLabel,
      morphology: morLabel,
    },
    /* Labels other than 01 may not run past these (px). */
    maxWidth: {
      parameters: Math.max(180, Math.min(320, colX - 60 - (morph ? morph.x + 40 : 0))),
      environment: Math.max(160, colX - 90 - envLabel.x),
      morphology: morph ? Math.max(160, colX - 40 - morLabel.x) : 240,
    },
  }
}
