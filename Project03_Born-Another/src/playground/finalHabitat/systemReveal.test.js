import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  REVEAL_DURATION,
  flowPhase,
  FLOW_START,
  labelProgress,
  layoutReveal,
  lineProgress,
  nodeState,
  roundedPath,
} from './systemReveal.js'

const sizes = {
  language: { w: 360, h: 50, anchor: 12 },
  parameters: { w: 200, h: 96, anchor: 40 },
  environment: { w: 230, h: 96, anchor: 40 },
  morphology: { w: 240, h: 96, anchor: 40 },
}
const desktop = {
  width: 1440,
  height: 900,
  field: { left: 448, top: 760, right: 992, bottom: 816, width: 544, height: 56 },
  env: { left: 1188, top: 380, right: 1368, bottom: 560, width: 180, height: 180 },
  intro: { left: 48, top: 140, right: 400, bottom: 280, width: 352, height: 140 },
  introTitle: { left: 48, top: 160, right: 210, bottom: 190, width: 162, height: 30 },
  organism: { x: 720, y: 430, r: 150 },
  sizes,
}

test('the steps build in order and stay once they arrive', () => {
  assert.equal(lineProgress(0.5, 'parameters'), 0)
  assert.equal(lineProgress(3, 'parameters'), 1)
  assert.equal(lineProgress(3, 'environment'), 0)
  assert.equal(lineProgress(REVEAL_DURATION, 'morphology'), 1)
  assert.equal(labelProgress(0, 'language').title, 0)
  assert.equal(labelProgress(2, 'parameters').title, 0)
  for (const id of ['language', 'parameters', 'environment', 'morphology']) {
    const p = labelProgress(REVEAL_DURATION, id)
    assert.equal(p.index + p.title + p.text, 3, id)
    assert.equal(nodeState(REVEAL_DURATION + 1, id).scale, 1, id)
  }
  assert.equal(flowPhase(REVEAL_DURATION), null)
  assert.equal(flowPhase(FLOW_START), 0)
})

test('layout follows the loop: field → panel edge → top left → body', () => {
  const L = layoutReveal(desktop)
  const { parameters: p, environment: e, morphology: m } = L.nodes
  assert.equal(p.x, 1188 - 34)
  assert.ok(p.y >= 380 && p.y < 560, '02 is level with the sliders')
  assert.ok(L.labels.parameters.x + sizes.parameters.w < p.x, '02 label is left of the line')
  assert.ok(e.y < p.y && e.x < 400, '03 is upper left')
  assert.ok(e.x > 210, '03 clears the intro title')
  assert.ok(m.x > e.x && m.y > e.y && m.x < 720, '04 is in the body, left of centre')
  assert.equal(L.labels.environment.y, 140, '03 label top is level with the intro')
  assert.ok(L.arrows.parameters.at > 0.3 && L.arrows.parameters.at < 1, 'arrow rides the climb')
  assert.ok(L.labels.language.y + sizes.language.h < 760)
  for (const key of ['parameters', 'environment', 'morphology']) assert.ok(L.paths[key].startsWith('M '))
})

test('no body: no line into it', () => {
  const L = layoutReveal({ ...desktop, organism: null })
  assert.equal(L.nodes.morphology, null)
  assert.equal(L.paths.morphology, '')
  assert.equal(L.arrows.morphology, null)
})

test('rounded path keeps its ends', () => {
  const d = roundedPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }], 30)
  assert.ok(d.startsWith('M 0 0') && d.endsWith('L 100 100') && d.includes(' C '))
})
