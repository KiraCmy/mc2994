import { useCallback, useEffect, useRef, useState } from 'react'
import { frameName, zipStore } from './formExport.js'

/* Fallback (no folder access): frames are kept in memory and zipped at the
   end. Past this, recording stops on its own to protect the tab. */
const MEMORY_LIMIT = 1.2 * 1024 ** 3

const SIZES = [1024, 2048]
const FRAMINGS = [
  ['tight', 'Tight'],
  ['normal', 'Normal'],
  ['loose', 'Loose'],
]
const RATES = [24, 12, 6]

function stamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}

function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/** Where a sequence goes: a folder the viewer picks (Chrome / Edge), else a zip. */
async function openSink(prefix) {
  if (typeof window.showDirectoryPicker === 'function') {
    let root
    try {
      root = await window.showDirectoryPicker({ id: 'born-another-form', mode: 'readwrite' })
    } catch (err) {
      if (err?.name === 'AbortError') return null
      root = null
    }
    if (root) {
      const dir = await root.getDirectoryHandle(prefix, { create: true })
      return {
        kind: 'folder',
        label: `${root.name}/${prefix}`,
        bytes: 0,
        async write(name, bytes) {
          const fh = await dir.getFileHandle(name, { create: true })
          const ws = await fh.createWritable()
          await ws.write(bytes)
          await ws.close()
        },
        async finish() {},
      }
    }
  }
  const files = []
  return {
    kind: 'zip',
    label: `${prefix}.zip`,
    bytes: 0,
    async write(name, bytes) {
      files.push({ name: `${prefix}/${name}`, data: bytes })
      this.bytes += bytes.length
    },
    async finish() {
      if (!files.length) return
      files.sort((a, b) => (a.name < b.name ? -1 : 1))
      download(new Blob(zipStore(files), { type: 'application/zip' }), `${prefix}.zip`)
      files.length = 0
    },
  }
}

/**
 * World Final: export the focused life alone (no background) as a PNG, or as
 * a PNG sequence while it changes, for video editing. See FormExporter.jsx.
 */
export default function FormExportPanel({ worldRef, focusId }) {
  const [open, setOpen] = useState(false)
  const [px, setPx] = useState(1024)
  const [framing, setFraming] = useState('normal')
  const [fps, setFps] = useState(12)
  const [lock, setLock] = useState(true)
  const [busy, setBusy] = useState(false)
  const [rec, setRec] = useState(null) // { frames, seconds, label, kind }
  const [note, setNote] = useState('')
  const live = useRef(null)
  const id = focusId || 'hero'

  const saveOne = useCallback(async () => {
    const w = worldRef.current
    if (!w?.requestFormImage || busy) return
    setBusy(true)
    setNote('')
    const shot = await w.requestFormImage({ id, px, framing })
    setBusy(false)
    if (!shot) {
      setNote('No form in view to export')
      return
    }
    download(new Blob([shot.bytes], { type: 'image/png' }), `born-another_form_${id}_${stamp()}.png`)
    setNote(shot.empty ? 'Saved — but the frame came out empty' : `Saved ${shot.px}×${shot.px} PNG`)
  }, [worldRef, busy, id, px, framing])

  const stop = useCallback(async () => {
    const L = live.current
    if (!L || L.stopping) return
    L.stopping = true
    L.stopFn?.()
    setNote('Finishing…')
    clearInterval(L.tick)
    await Promise.allSettled([...L.pending])
    try {
      await L.sink.finish()
      setNote(
        L.written
          ? `${L.written} frames · ${fps} fps → ${L.sink.label}${L.error ? ' (some frames failed)' : ''}`
          : 'No frames were recorded',
      )
    } catch {
      setNote('Could not save the sequence')
    }
    live.current = null
    setRec(null)
  }, [fps])

  const start = useCallback(async () => {
    const w = worldRef.current
    if (!w?.startFormRecording || live.current) return
    setNote('')
    const prefix = `born-another_form_${id}_${stamp()}`
    let sink
    try {
      sink = await openSink(prefix)
    } catch {
      sink = null
    }
    if (!sink) {
      setNote('Recording cancelled')
      return
    }
    const L = { sink, pending: new Set(), written: 0, misses: 0, started: performance.now(), error: false }
    live.current = L
    L.stopFn = w.startFormRecording({
      id,
      px,
      fps,
      framing,
      lock,
      onFrame(promise, slots) {
        const job = promise.then(async (shot) => {
          if (!shot) {
            L.error = true
            return
          }
          for (const s of slots) {
            await sink.write(frameName(prefix, s + 1), shot.bytes)
            L.written++
          }
          if (sink.kind === 'zip' && sink.bytes > MEMORY_LIMIT) {
            setNote('Memory limit reached — stopping')
            stop()
          }
        })
        job.catch(() => {
          L.error = true
        })
        L.pending.add(job)
        job.finally(() => L.pending.delete(job))
      },
      onMiss() {
        L.misses++
      },
    })
    setRec({ frames: 0, seconds: 0, label: sink.label, kind: sink.kind })
    L.tick = setInterval(() => {
      setRec((r) => (r ? { ...r, frames: L.written, seconds: (performance.now() - L.started) / 1000, lost: L.misses > fps } : r))
    }, 250)
  }, [worldRef, id, px, fps, framing, lock, stop])

  /* Leaving the page mid-recording still delivers what was taken. */
  useEffect(() => () => void stop(), [stop])

  const recording = Boolean(rec)
  return (
    <div className={`exp07-formx${open ? ' is-open' : ''}${recording ? ' is-recording' : ''}`}>
      <button type="button" className="exp07-capture exp07-formx__toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="exp07-formx__glyph" aria-hidden="true" />
        {recording ? `Recording · ${rec.frames}` : 'Export form'}
      </button>
      {open ? (
        <div className="exp07-formx__panel" role="group" aria-label="Export the form on a transparent background">
          <p className="exp07-formx__lead">
            The {id === 'hero' ? 'life you follow' : 'focused life'}, alone, on a transparent background — PNG for video editing.
          </p>
          <div className="exp07-formx__row">
            <span>Size</span>
            {SIZES.map((s) => (
              <button key={s} type="button" className={px === s ? 'is-on' : ''} onClick={() => setPx(s)} disabled={recording}>
                {s}
              </button>
            ))}
          </div>
          <div className="exp07-formx__row">
            <span>Frame</span>
            {FRAMINGS.map(([k, label]) => (
              <button key={k} type="button" className={framing === k ? 'is-on' : ''} onClick={() => setFraming(k)} disabled={recording}>
                {label}
              </button>
            ))}
          </div>
          <div className="exp07-formx__row">
            <span>Rate</span>
            {RATES.map((r) => (
              <button key={r} type="button" className={fps === r ? 'is-on' : ''} onClick={() => setFps(r)} disabled={recording}>
                {r} fps
              </button>
            ))}
          </div>
          <label className="exp07-formx__check">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} disabled={recording} />
            Hold frame size (growth stays visible)
          </label>
          <div className="exp07-formx__actions">
            <button type="button" onClick={saveOne} disabled={busy || recording}>
              {busy ? 'Saving…' : 'Save PNG'}
            </button>
            {recording ? (
              <button type="button" className="is-rec" onClick={stop}>
                ■ Stop · {rec.seconds.toFixed(1)} s
              </button>
            ) : (
              <button type="button" className="is-rec" onClick={start}>
                ● Record sequence
              </button>
            )}
          </div>
          {recording ? (
            <p className="exp07-formx__note">
              {rec.frames} frames → {rec.label}
              {rec.lost ? ' · form out of reach' : ''}
            </p>
          ) : note ? (
            <p className="exp07-formx__note">{note}</p>
          ) : (
            <p className="exp07-formx__note is-quiet">
              Sequences follow the view: orbit to turn the form. Chrome / Edge write frames straight into a folder you pick; other browsers get a zip.
            </p>
          )}
        </div>
      ) : null}
    </div>
  )
}
