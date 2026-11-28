import { test } from 'node:test'
import assert from 'node:assert/strict'
import { keywordOf, specimenTitle, uniqueTitles } from './specimenTitle.js'

const base = (i, extra = {}) => ({
  key: `ammonite-${i}-0-${1795700000000 + i}`,
  name: 'Ammonite',
  crystallization: 0.4 + (i % 3) * 0.2,
  environment: { temperature: 0.3 + (i % 4) * 0.12, moisture: 0.5, turbulence: 0.1 + (i % 2) * 0.4 },
  words: [],
  timeline: [],
  ...extra,
})

test('keywords skip filler and take the most telling word', () => {
  assert.equal(keywordOf('I miss my grandmother so much'), 'Grandmother')
  assert.equal(keywordOf('the the and'), null)
  assert.equal(keywordOf('The words evoke a quiet winter evening and loneliness.'), 'Loneliness')
})

test('same record → same name; names come from the life, not the species', () => {
  const e = base(1, { words: [{ text: 'a lighthouse in the fog', interpretation: { intensity: 0.7, emotionalTone: 'longing' } }] })
  assert.equal(specimenTitle(e), specimenTitle(e))
  for (let i = 0; i < 20; i++) assert.ok(!/ammonite/i.test(specimenTitle(base(i))))
})

test('Chinese words fall back to the interpreter summary', () => {
  const e = base(2, { words: [{ text: '我想念外婆家的夏天', interpretation: { intensity: 0.8, emotionalTone: 'longing', semanticSummary: 'Nostalgic summer memories at a grandmother’s home.' } }] })
  const names = new Set(Array.from({ length: 12 }, (_, v) => specimenTitle(e, v)))
  assert.ok([...names].some((n) => /Nostalgic|Grandmother|Memories|Summer/.test(n)), [...names].join(' | '))
  assert.ok([...names].every((n) => !/[一-鿿]/.test(n)))
})

test('an archive of similar lives still gets distinct names', () => {
  const list = Array.from({ length: 12 }, (_, i) => base(i))
  const names = uniqueTitles(list)
  assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length, names.join(' | '))
  assert.equal(uniqueTitles([{ ...list[0], title: 'Kept Name' }, ...list.slice(1)])[0], 'Kept Name')
})
