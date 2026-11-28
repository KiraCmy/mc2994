/**
 * Form export: a life alone, on no background, as PNG frames for video
 * editing (World Final). Pure helpers, no DOM / WebGL here.
 *
 * The life is rendered twice with everything else hidden: once over black,
 * once over white (linear HDR, before tone mapping). Where the form is opaque
 * both renders agree; where nothing is there they differ by exactly 1; a
 * translucent membrane lies in between. So
 *   alpha = 1 − (white − black)   and   colour = black / alpha
 * (black = colour premultiplied by alpha). The straight colour is then tone
 * mapped like the live view (Neutral + exposure) and sRGB-encoded.
 */

/** Khronos PBR Neutral, as THREE.NeutralToneMapping. In/out: linear rgb. */
export function neutralToneMap(r, g, b) {
  const start = 0.8 - 0.04
  const desat = 0.15
  const x = Math.min(r, g, b)
  const offset = x < 0.08 ? x - 6.25 * x * x : 0.04
  r -= offset
  g -= offset
  b -= offset
  const peak = Math.max(r, g, b)
  if (peak < start) return [r, g, b]
  const d = 1 - start
  const newPeak = 1 - (d * d) / (peak + d - start)
  const k = newPeak / peak
  r *= k
  g *= k
  b *= k
  const t = 1 - 1 / (desat * (peak - newPeak) + 1)
  return [r + (newPeak - r) * t, g + (newPeak - g) * t, b + (newPeak - b) * t]
}

/** Linear → sRGB (0..1 in, 0..255 out). */
export function srgbByte(v) {
  v = v <= 0 ? 0 : v >= 1 ? 1 : v
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055
  return Math.round(s * 255)
}

/**
 * Black/white difference matte → straight-alpha sRGB RGBA bytes.
 * `black`, `white`: Float32Array RGBA (linear, as read from the GPU, rows
 * bottom-up). Returns a Uint8ClampedArray (rows top-down, ready for
 * ImageData) and the tight bounding box of visible pixels (or null).
 */
export function matteToRGBA(black, white, width, height, { exposure = 1, toneMap = true, minAlpha = 1 / 255 } = {}) {
  const out = new Uint8ClampedArray(width * height * 4)
  let x0 = width
  let y0 = height
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width
    const dstRow = y * width
    for (let x = 0; x < width; x++) {
      const i = (srcRow + x) * 4
      const o = (dstRow + x) * 4
      const br = black[i]
      const bg = black[i + 1]
      const bb = black[i + 2]
      const diff = (white[i] - br + (white[i + 1] - bg) + (white[i + 2] - bb)) / 3
      let a = 1 - diff
      if (!(a > minAlpha)) continue // also catches NaN
      if (a > 1) a = 1
      let r = (Math.max(0, br) / a) * exposure
      let g = (Math.max(0, bg) / a) * exposure
      let b = (Math.max(0, bb) / a) * exposure
      if (toneMap) [r, g, b] = neutralToneMap(r, g, b)
      out[o] = srgbByte(r)
      out[o + 1] = srgbByte(g)
      out[o + 2] = srgbByte(b)
      out[o + 3] = Math.round(a * 255)
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  return { data: out, bounds: x1 < 0 ? null : { x0, y0, x1, y1 } }
}

/** File name for frame `i` of a sequence (1-based, zero-padded). */
export function frameName(prefix, i, digits = 5) {
  return `${prefix}_${String(i).padStart(digits, '0')}.png`
}

/* ---------- A minimal ZIP writer (stored, no compression: PNGs are already
   compressed). Enough for a few thousand frames; < 4 GB total. ---------- */

let CRC_TABLE = null
export function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      CRC_TABLE[n] = c >>> 0
    }
  }
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

/**
 * files: [{ name: string, data: Uint8Array }] → array of Uint8Array parts
 * (concatenate, or pass to `new Blob(parts, { type: 'application/zip' })`).
 */
export function zipStore(files) {
  const enc = new TextEncoder()
  const parts = []
  const central = []
  let offset = 0
  for (const f of files) {
    const name = enc.encode(f.name)
    const crc = crc32(f.data)
    const size = f.data.length
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true) // UTF-8 names
    local.setUint16(8, 0, true) // stored
    local.setUint32(14, crc, true)
    local.setUint32(18, size, true)
    local.setUint32(22, size, true)
    local.setUint16(26, name.length, true)
    parts.push(new Uint8Array(local.buffer), name, f.data)
    const cen = new DataView(new ArrayBuffer(46))
    cen.setUint32(0, 0x02014b50, true)
    cen.setUint16(4, 20, true)
    cen.setUint16(6, 20, true)
    cen.setUint16(8, 0x0800, true)
    cen.setUint32(16, crc, true)
    cen.setUint32(20, size, true)
    cen.setUint32(24, size, true)
    cen.setUint16(28, name.length, true)
    cen.setUint32(42, offset, true)
    central.push(new Uint8Array(cen.buffer), name)
    offset += 30 + name.length + size
  }
  const cenSize = central.reduce((s, p) => s + p.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, cenSize, true)
  end.setUint32(16, offset, true)
  return [...parts, ...central, new Uint8Array(end.buffer)]
}

/* ---------- PNG encoder (RGBA 8-bit, straight alpha kept exactly; the
   canvas round trip would premultiply and lose edge colour). ---------- */

/**
 * rgba: Uint8ClampedArray / Uint8Array (top-down rows). `deflate` is an async
 * zlib compressor (Uint8Array → Uint8Array); in the browser use
 * `deflateZlib` below. Returns Uint8Array PNG bytes.
 */
export async function encodePNG(rgba, width, height, deflate) {
  const stride = width * 4
  /* Filter "Sub" on every row: cheap, and helps smooth gradients a lot. */
  const raw = new Uint8Array((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    const s = y * stride
    const d = y * (stride + 1)
    raw[d] = 1
    for (let x = 0; x < stride; x++) {
      raw[d + 1 + x] = (rgba[s + x] - (x >= 4 ? rgba[s + x - 4] : 0)) & 0xff
    }
  }
  const idat = await deflate(raw)
  const ihdr = new Uint8Array(13)
  const hv = new DataView(ihdr.buffer)
  hv.setUint32(0, width)
  hv.setUint32(4, height)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  const chunks = [chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))]
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
  const total = sig.length + chunks.reduce((s, c) => s + c.length, 0)
  const out = new Uint8Array(total)
  let o = 0
  for (const p of [sig, ...chunks]) {
    out.set(p, o)
    o += p.length
  }
  return out
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length)
  const v = new DataView(out.buffer)
  v.setUint32(0, data.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(data, 8)
  v.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
  return out
}

/** Browser zlib via CompressionStream('deflate'). */
export async function deflateZlib(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
