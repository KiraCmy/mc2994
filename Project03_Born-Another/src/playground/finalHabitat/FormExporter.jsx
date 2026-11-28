import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { deflateZlib, encodePNG, matteToRGBA } from './formExport.js'

/** Frame half-height, in multiples of the body's radius. */
export const FORM_FRAMING = { tight: 1.35, normal: 1.8, loose: 2.5 }
/** A gap longer than this (tab hidden, long stall) is a pause, not frames to fill. */
const MAX_FILL_SECONDS = 1.5

/**
 * World Final: export one life alone, on a transparent background, as PNG.
 *
 *   world.current.requestFormImage({ id, px, framing }) → Promise<{ bytes, px } | null>
 *   world.current.requestFormImage({ id, px, scale, thumb }) → Promise<dataURL | null>
 *     (archive pictures: `thumb` px square, `scale` = frame half-height / radius)
 *   world.current.startFormRecording({ id, px, fps, framing, lock, onFrame, onStop })
 *     → stop()
 *
 * Each picture renders the scene twice with only that life visible (no fog,
 * no terrain, no particles), over black and over white, from a square camera
 * that looks along the current view and is centred on the body. The
 * difference of the two gives true alpha, so the translucent membrane and
 * crystals stay translucent (formExport.js).
 *
 * Recording runs on the wall clock at `fps`: if the machine cannot keep up,
 * the next picture also fills the slots it missed, so the sequence plays back
 * at the right speed in an editor. `lock` keeps the frame size from the first
 * picture, so growth reads as growth instead of being zoomed away.
 */
export default function FormExporter({ world }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const st = useMemo(
    () => ({
      cam: new THREE.PerspectiveCamera(30, 1, 0.01, 100),
      fwd: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      black: new THREE.Color(0, 0, 0),
      white: new THREE.Color(1, 1, 1),
      clear: new THREE.Color(),
      jobs: [],
      rec: null,
      rt: null,
      rtPx: 0,
      bufB: null,
      bufW: null,
    }),
    [],
  )

  useEffect(() => {
    const w = world.current
    w.requestFormImage = (opts) => new Promise((resolve) => st.jobs.push({ ...opts, resolve }))
    w.startFormRecording = (opts) => {
      st.rec?.onStop?.()
      const rec = { ...opts, t0: null, slot: -1, half: null }
      st.rec = rec
      return () => {
        if (st.rec !== rec) return
        st.rec = null
        rec.onStop?.()
      }
    }
    return () => {
      for (const job of st.jobs.splice(0)) job.resolve(null)
      st.rec?.onStop?.()
      st.rec = null
      st.rt?.dispose()
      st.rt = null
      st.bufB = st.bufW = null
      w.requestFormImage = null
      w.startFormRecording = null
    }
  }, [world, st])

  /* Renders `id` alone into float pixels; returns straight-alpha RGBA bytes. */
  const capture = (id, opts) => {
    const body = world.current?.bodies?.get(id)
    const keep = body?.group
    if (!keep || !Number.isFinite(body.x) || !(body.r > 0)) return null
    const px = Math.max(64, Math.min(4096, Math.round(opts.px || 1024)))

    let half = body.r * (opts.scale ?? FORM_FRAMING[opts.framing] ?? FORM_FRAMING.normal)
    if (opts.lock) {
      if (opts.half == null) opts.half = half
      half = opts.half
    }
    const cam = st.cam
    const dist = half / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    camera.getWorldDirection(st.fwd)
    camera.getWorldQuaternion(st.q)
    cam.position.set(body.x, body.y, body.z).addScaledVector(st.fwd, -dist)
    cam.quaternion.copy(st.q)
    cam.near = Math.max(0.01, dist - half * 4)
    cam.far = dist + half * 4
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()

    if (!st.rt || st.rtPx !== px) {
      st.rt?.dispose()
      st.rt = new THREE.WebGLRenderTarget(px, px, {
        type: THREE.FloatType,
        format: THREE.RGBAFormat,
        samples: px > 1536 ? 2 : 4,
        depthBuffer: true,
      })
      st.rtPx = px
      st.bufB = new Float32Array(px * px * 4)
      st.bufW = new Float32Array(px * px * 4)
    }

    /* Hide every drawable that is not this life (lights stay on). */
    const ancestors = new Set()
    for (let o = keep.parent; o; o = o.parent) ancestors.add(o)
    const hidden = []
    const hide = (o) => {
      if (o === keep) return
      if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible && !ancestors.has(o)) {
        o.visible = false
        hidden.push(o)
        return
      }
      for (const c of o.children) hide(c)
    }
    hide(scene)

    /* No fog, no water: changed by value so no shader recompiles. */
    const fog = scene.fog
    const fogSaved = fog ? { density: fog.density, near: fog.near, far: fog.far } : null
    if (fog) {
      if ('density' in fog) fog.density = 0
      else {
        fog.near = 1e9
        fog.far = 1e9 + 1
      }
    }
    const background = scene.background
    const target = gl.getRenderTarget()
    const autoClear = gl.autoClear
    gl.getClearColor(st.clear)
    const clearAlpha = gl.getClearAlpha()
    let ok = true
    try {
      gl.autoClear = true
      gl.setRenderTarget(st.rt)
      scene.background = st.black
      gl.render(scene, cam)
      gl.readRenderTargetPixels(st.rt, 0, 0, px, px, st.bufB)
      scene.background = st.white
      gl.render(scene, cam)
      gl.readRenderTargetPixels(st.rt, 0, 0, px, px, st.bufW)
    } catch (err) {
      console.warn('[form export] render failed', err)
      ok = false
    } finally {
      scene.background = background
      if (fog) Object.assign(fog, fogSaved)
      for (const o of hidden) o.visible = true
      gl.setRenderTarget(target)
      gl.setClearColor(st.clear, clearAlpha)
      gl.autoClear = autoClear
    }
    if (!ok) return null
    const { data, bounds } = matteToRGBA(st.bufB, st.bufW, px, px, {
      exposure: gl.toneMappingExposure ?? 1,
      toneMap: gl.toneMapping !== THREE.NoToneMapping,
    })
    return { data, bounds, px }
  }

  const encode = (img) =>
    encodePNG(img.data, img.px, img.px, deflateZlib).then(
      (bytes) => ({ bytes, px: img.px, empty: !img.bounds }),
      () => null,
    )

  /* Archive pictures: rendered at 2× and scaled down (smooth edges), as a
     small WebP data URL with alpha (they live in localStorage). */
  const thumbnail = (img, size) => {
    try {
      const src = document.createElement('canvas')
      src.width = src.height = img.px
      src.getContext('2d').putImageData(new ImageData(img.data, img.px, img.px), 0, 0)
      const out = document.createElement('canvas')
      out.width = out.height = size
      const g = out.getContext('2d')
      g.imageSmoothingEnabled = true
      g.imageSmoothingQuality = 'high'
      g.drawImage(src, 0, 0, size, size)
      let url = out.toDataURL('image/webp', 0.86)
      if (!url.startsWith('data:image/webp')) url = out.toDataURL('image/png')
      return url
    } catch {
      return null
    }
  }

  /* After the live frame is drawn (HabitatPost 1, SnapshotTaker 2). */
  useFrame(() => {
    if (st.jobs.length) {
      for (const job of st.jobs.splice(0)) {
        const img = capture(job.id, job)
        if (!img) job.resolve(null)
        else if (job.thumb) job.resolve(img.bounds ? thumbnail(img, job.thumb) : null)
        else encode(img).then(job.resolve)
      }
    }
    const rec = st.rec
    if (!rec) return
    const now = performance.now() / 1000
    if (rec.t0 == null) rec.t0 = now
    let slot = Math.floor((now - rec.t0) * rec.fps)
    if (slot <= rec.slot) return
    if (slot - rec.slot > rec.fps * MAX_FILL_SECONDS) {
      /* A long stall: resume the clock instead of filling it with copies. */
      rec.t0 = now - (rec.slot + 1) / rec.fps
      slot = rec.slot + 1
    }
    const img = capture(rec.id, rec)
    if (!img) {
      rec.onMiss?.()
      return
    }
    const slots = []
    for (let s = rec.slot + 1; s <= slot; s++) slots.push(s)
    rec.slot = slot
    rec.onFrame?.(encode(img), slots)
  }, 3)

  return null
}
