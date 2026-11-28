/**
 * A name for kept remains, drawn from the life itself rather than its
 * species: what was said into its water (a keyword from the words, or from
 * the interpreter's English summary when the words were not in English),
 * the feeling the interpreter heard, how the water moved, how far the body
 * crystallized, whether anyone saw it end.
 *
 * Deterministic: the same record always gets the same name (seeded by its
 * key; `variant` asks for another one, used to keep names in one archive
 * distinct). Pure; no DOM.
 */

const ENV = {
  cold: { adj: ['Frostbound', 'Glacial', 'Wintering', 'Hoarfrost', 'Rimed', 'Cold'], noun: ['Frost', 'Rime', 'Winter', 'Ice Light', 'Hoarfrost', 'First Snow'] },
  warm: { adj: ['Sunlit', 'Ember', 'Amber', 'Fevered', 'Warm', 'Honeyed'], noun: ['Ember', 'Summer', 'Amber', 'Thaw', 'Afterglow', 'Noon'] },
  wet: { adj: ['Tidal', 'Brimming', 'Rain-fed', 'Dew-heavy', 'Swollen', 'Drowned'], noun: ['Rain', 'Tide', 'Dew', 'Brine', 'Monsoon', 'High Water'] },
  dry: { adj: ['Salt', 'Parched', 'Chalk', 'Bone-dry', 'Dust', 'Arid'], noun: ['Salt', 'Dust', 'Chalk', 'Drought', 'Ash', 'Low Water'] },
  stormy: { adj: ['Restless', 'Storm-torn', 'Turbulent', 'Wild', 'Unquiet', 'Shattered'], noun: ['Storm', 'Undertow', 'Squall', 'Tempest', 'Riptide', 'Weather'] },
  still: { adj: ['Still', 'Quiet', 'Slow', 'Hushed', 'Unmoving', 'Patient'], noun: ['Stillness', 'Hush', 'Lull', 'Slack Water', 'Calm', 'Deep Rest'] },
  mild: { adj: ['Pale', 'Mild', 'Soft', 'Shallow', 'Grey', 'Even'], noun: ['Shallows', 'Haze', 'Drift', 'Mist', 'Half Light', 'Middle Water'] },
}

const BODY = {
  glass: ['Lattice', 'Glass', 'Prism', 'Geode', 'Quartz', 'Facets'],
  soft: ['Bloom', 'Membrane', 'Petals', 'Pearl', 'Veil', 'Shell'],
}

const TONE = {
  calm: ['Lull', 'Quiet Hour', 'Rest', 'Ease'],
  tender: ['Tenderness', 'Cradle', 'Small Mercy', 'Lullaby'],
  longing: ['Longing', 'Far Shore', 'Elsewhere', 'Homesickness'],
  grief: ['Elegy', 'Mourning', 'Lament', 'Requiem'],
  joy: ['Gladness', 'Bright Hour', 'Small Joy', 'Laughter'],
  fear: ['Dread', 'Shiver', 'Unease', 'Night Terror'],
  anger: ['Fury', 'Fever', 'Bruise', 'Wildfire'],
  neutral: ['Murmur', 'Passing', 'Echo', 'Aside'],
  other: ['Murmur', 'Riddle', 'Echo', 'Aside'],
}

const STOP = new Set(
  (
    'a an the and or but if of in on at to for from with without into onto over under about above below as is are was were be been being am ' +
    'i me my mine you your yours he him his she her hers it its we us our they them their this that these those there here ' +
    'do does did done have has had having will would can could should shall may might must not no yes so very just too also ' +
    'what when where which who whom why how all any some more most much many such than then once again ever never always ' +
    'like feel feels feeling felt want wants make makes made get gets got let lets say says said tell told know think thing things ' +
    'really maybe little lot bit kind sort today now still even only own same other another each every something nothing ' +
    'evoke evokes evoking suggests suggest describes describe expresses express conveys convey speaker user words phrase text sentence ' +
    'imagery image mood tone sense senses implies imply calls call brings bring strong mild slight slightly gentle overall clear ' +
    'cold warm wet dry calm stormy water please hello okay'
  ).split(/\s+/),
)

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Small seeded generator (mulberry32). */
function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = (r, list) => list[Math.floor(r() * list.length) % list.length]
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()

/** A word worth naming a life after, from English text (or null). */
export function keywordOf(text) {
  const words = String(text ?? '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .match(/[a-z]{4,}/g)
  if (!words) return null
  const good = words.filter((w) => !STOP.has(w) && !/(ly|ing)$/.test(w))
  const pool = good.length ? good : words.filter((w) => !STOP.has(w))
  if (!pool.length) return null
  /* The longest wins; ties go to the earlier word. */
  return cap(pool.reduce((best, w) => (w.length > best.length ? w : best)))
}

/** The water's character: where it ended, and its biggest move. */
function waterOf(e) {
  const env = e?.environment ?? {}
  const t = Number(env.temperature ?? 0.5)
  const m = Number(env.moisture ?? 0.5)
  const u = Number(env.turbulence ?? 0)
  const states = []
  if (t < 0.36) states.push('cold')
  if (t > 0.64) states.push('warm')
  if (m > 0.66) states.push('wet')
  if (m < 0.34) states.push('dry')
  if (u > 0.45) states.push('stormy')
  if (u < 0.12) states.push('still')
  if (!states.length) states.push('mild')

  /* The largest swing over the life, if any, names a passage ("After the Storm"). */
  const tl = e?.timeline ?? []
  let shift = null
  for (const key of ['temperature', 'moisture', 'turbulence']) {
    const vs = tl.map((s) => Number(s?.[key])).filter(Number.isFinite)
    if (vs.length < 3) continue
    const lo = Math.min(...vs)
    const hi = Math.max(...vs)
    if (hi - lo < 0.18 || (shift && hi - lo <= shift.size)) continue
    const rising = vs.indexOf(hi) > vs.indexOf(lo)
    const state = { temperature: rising ? 'warm' : 'cold', moisture: rising ? 'wet' : 'dry', turbulence: rising ? 'stormy' : 'still' }[key]
    shift = { size: hi - lo, state }
  }
  return { states, shift }
}

/** What was said: the strongest line's keyword and the feeling heard. */
function voiceOf(e) {
  const words = (e?.words ?? []).filter((w) => w && (w.text || w.interpretation))
  if (!words.length) return { said: false, keyword: null, tone: null }
  const strongest = words.reduce((best, w) =>
    (w.interpretation?.intensity ?? 0) > (best.interpretation?.intensity ?? 0) ? w : best,
  )
  const latin = /[a-z]{3,}/i.test(strongest.text ?? '') && !/[぀-ヿ㐀-鿿가-힯]/.test(strongest.text ?? '')
  const keyword = (latin ? keywordOf(strongest.text) : null) ?? keywordOf(strongest.interpretation?.semanticSummary)
  const tone = strongest.interpretation?.emotionalTone ?? null
  return { said: true, keyword, tone: tone && TONE[tone] ? tone : null }
}

/** One name for one record. `variant` (0, 1, 2…) asks for another. */
export function specimenTitle(e, variant = 0) {
  const r = rng(hash(`${e?.key ?? e?.seed ?? 'life'}#${variant}`))
  const { states, shift } = waterOf(e)
  const voice = voiceOf(e)
  const state = pick(r, states)
  const env = ENV[state]
  const body = Number(e?.crystallization ?? 0) >= 0.5 ? BODY.glass : BODY.soft
  const tone = voice.tone ? TONE[voice.tone] : null
  const kw = voice.keyword
  const envNoun = () => {
    const n = pick(r, env.noun)
    return n === kw ? pick(r, ENV.mild.noun) : n
  }

  const forms = []
  /* Each form is listed once per reason it fits, so fitting forms are likelier. */
  if (kw) {
    forms.push(() => `Of ${kw} and ${envNoun()}`)
    forms.push(() => `${kw}, ${pick(r, ['Remembered', 'Unfinished', 'Kept', 'Returning', 'Undone', 'Again'])}`)
    forms.push(() => `The ${kw} ${pick(r, body)}`)
    forms.push(() => `${kw} in ${envNoun()}`)
    forms.push(() => `What ${kw} Left`)
  }
  if (tone) {
    forms.push(() => `${pick(r, tone)} in ${envNoun()}`)
    forms.push(() => `${pick(r, env.adj)} ${pick(r, tone)}`)
    if (!kw) forms.push(() => `A ${pick(r, tone)} for ${envNoun()}`)
  }
  if (!voice.said) {
    forms.push(() => `${envNoun()}, Unspoken`)
    forms.push(() => `Nothing Said to the ${envNoun()}`)
    forms.push(() => `${pick(r, ['Wordless', 'Unspoken', 'Unnamed', 'Silent'])} ${pick(r, body)}`)
  }
  if (shift) {
    const passage = pick(r, ENV[shift.state].noun)
    forms.push(() => `After the ${passage}`)
    forms.push(() => `Through ${passage}`)
  }
  if (e?.witnessedEnd === false) forms.push(() => `${pick(r, ['Unwitnessed', 'Unseen', 'Alone in'])} ${envNoun()}`.replace(/^Alone in (.*)$/, 'Alone in the $1'))
  /* Always available. */
  forms.push(() => `${pick(r, env.adj)} ${pick(r, body)}`)
  forms.push(() => `The ${envNoun()} ${pick(r, body)}`)
  forms.push(() => `What the ${envNoun()} Kept`)

  return pick(r, forms)()
}

/**
 * Names for a whole archive, distinct where it can manage. `list` newest
 * first (as stored); a record that already has a `title` keeps it.
 * Returns titles in the same order.
 */
export function uniqueTitles(list) {
  const used = new Set(list.filter((e) => e?.title).map((e) => e.title.toLowerCase()))
  const out = new Array(list.length)
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i]
    if (e?.title) {
      out[i] = e.title
      continue
    }
    let name = specimenTitle(e, 0)
    for (let v = 1; v < 24 && used.has(name.toLowerCase()); v++) name = specimenTitle(e, v)
    used.add(name.toLowerCase())
    out[i] = name
  }
  return out
}

/** Display name for a record (its kept title, or one derived on the spot). */
export function titleOf(e) {
  return e?.title || specimenTitle(e)
}
