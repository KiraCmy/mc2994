import test from 'node:test'
import assert from 'node:assert/strict'
import { crc32, encodePNG, frameName, matteToRGBA, neutralToneMap, srgbByte, zipStore } from './formExport.js'

test('matte: empty → transparent, opaque → alpha 255, half → ~128', () => {
  // 3×1 image (bottom-up rows; one row so no flip question).
  const black = new Float32Array([0, 0, 0, 1, 0.5, 0.5, 0.5, 1, 0.25, 0.25, 0.25, 1])
  const white = new Float32Array([1, 1, 1, 1, 0.5, 0.5, 0.5, 1, 0.75, 0.75, 0.75, 1])
  const { data, bounds } = matteToRGBA(black, white, 3, 1, { toneMap: false })
  assert.equal(data[3], 0)
  assert.equal(data[7], 255)
  assert.equal(data[4], srgbByte(0.5))
  assert.equal(data[11], 128)
  assert.equal(data[8], srgbByte(0.5)) // un-premultiplied: 0.25 / 0.5
  assert.deepEqual(bounds, { x0: 1, y0: 0, x1: 2, y1: 0 })
})

test('matte flips rows to top-down', () => {
  // 1×2: bottom row opaque, top row empty.
  const black = new Float32Array([1, 1, 1, 1, 0, 0, 0, 1])
  const white = new Float32Array([1, 1, 1, 1, 1, 1, 1, 1])
  const { data } = matteToRGBA(black, white, 1, 2, { toneMap: false })
  assert.equal(data[3], 0) // top
  assert.equal(data[7], 255) // bottom
})

test('neutral tone map keeps darks, compresses highlights below 1', () => {
  const [r] = neutralToneMap(0.5, 0.5, 0.5)
  assert.ok(Math.abs(r - 0.46) < 0.001)
  const hi = neutralToneMap(4, 4, 4)
  assert.ok(hi[0] < 1 && hi[0] > 0.9)
})

test('crc32 and zip layout', () => {
  assert.equal(crc32(new TextEncoder().encode('hello')), 0x3610a686)
  const parts = zipStore([{ name: 'a.png', data: new Uint8Array([1, 2, 3]) }])
  const total = parts.reduce((s, p) => s + p.length, 0)
  assert.equal(total, 30 + 5 + 3 + 46 + 5 + 22)
  assert.equal(frameName('form', 7), 'form_00007.png')
})

test('encodePNG writes a valid RGBA PNG', async () => {
  const { deflateSync, inflateSync } = await import('node:zlib')
  const rgba = new Uint8Array([255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 0, 10, 20, 30, 40])
  const png = await encodePNG(rgba, 2, 2, async (b) => new Uint8Array(deflateSync(b)))
  assert.deepEqual([...png.subarray(1, 4)], [80, 78, 71])
  const v = new DataView(png.buffer)
  assert.equal(v.getUint32(16), 2)
  assert.equal(png[25], 6)
  // Undo the Sub filter and compare.
  const len = v.getUint32(33)
  const raw = inflateSync(png.subarray(41, 41 + len))
  const back = []
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 8; x++) {
      const prev = x >= 4 ? back[y * 8 + x - 4] : 0
      back.push((raw[y * 9 + 1 + x] + prev) & 0xff)
    }
  }
  assert.deepEqual(back, [...rgba])
})
