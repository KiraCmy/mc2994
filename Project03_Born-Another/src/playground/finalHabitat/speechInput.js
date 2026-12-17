/**
 * One spoken utterance for "Tell it something".
 * Uses the browser Speech Recognition API (Chrome, Edge, Safari).
 * The audio stays with the browser's speech service; this module only
 * returns the transcript.
 */

function bestTranscript(result) {
  let best = result?.[0]
  const count = result?.length ?? 0
  for (let i = 1; i < count; i += 1) {
    const alt = result[i]
    if ((alt?.confidence ?? 0) > (best?.confidence ?? 0)) best = alt
  }
  return best?.transcript ?? ''
}

export function transcriptFromResults(results) {
  if (!results) return { text: '', final: false }
  let finalText = ''
  let interim = ''
  const count = results.length ?? 0
  for (let i = 0; i < count; i += 1) {
    const result = results[i]
    const text = bestTranscript(result)
    if (result?.isFinal) finalText += text
    else interim += text
  }
  const text = `${finalText}${interim}`.replace(/\s+/g, ' ').trim()
  return { text, final: interim.length === 0 && finalText.length > 0 }
}

/** Join a phrase already kept with the next one, without repeating a shared head. */
export function appendTranscript(prefix, next) {
  const a = (prefix || '').replace(/\s+/g, ' ').trim()
  const b = (next || '').replace(/\s+/g, ' ').trim()
  if (!a) return b
  if (!b || b.startsWith(a)) return b || a
  return `${a} ${b}`
}

export function speechRecognitionCtor(root = globalThis) {
  if (!root) return null
  return root.SpeechRecognition || root.webkitSpeechRecognition || null
}

export function speechErrorText(code) {
  if (code === 'not-allowed' || code === 'service-not-allowed') {
    return 'The microphone is blocked. Allow it for this page, or type instead.'
  }
  if (code === 'audio-capture') return 'No microphone was found. Type instead.'
  if (code === 'network') return 'Speech could not be heard just now. Try again, or type.'
  if (code === 'language-not-supported') return 'This browser cannot hear that language. Type instead.'
  return ''
}

/**
 * Wrap one recognition object. Listening stays open across pauses: the
 * browser often ends a session on a short silence, and that used to send
 * the phrase early. A pause restarts the listener and keeps the words.
 * `onEnd` runs only when the caller stops or cancels, with the utterance
 * so far, or '' when cancelled. `onError` skips the quiet cases.
 */
export function createSpeechSession(recognition, { onUpdate, onEnd, onError } = {}) {
  let cancelled = false
  let stopping = false
  let failed = false
  let prefix = ''
  let latest = ''
  let settled = false
  const finish = (text) => {
    if (settled) return
    settled = true
    onEnd?.(cancelled ? '' : text)
  }

  recognition.interimResults = true
  recognition.continuous = true
  recognition.maxAlternatives = 3
  if (!recognition.lang && typeof navigator !== 'undefined' && navigator.language) {
    recognition.lang = navigator.language
  }

  recognition.onresult = (event) => {
    const heard = transcriptFromResults(event?.results)
    latest = appendTranscript(prefix, heard.text)
    onUpdate?.(latest, heard.final && !prefix)
  }
  recognition.onerror = (event) => {
    const code = event?.error ?? ''
    if (code === 'aborted' || code === 'no-speech') return
    failed = true
    onError?.(code)
  }
  recognition.onend = () => {
    if (stopping || cancelled || failed) {
      finish(latest)
      return
    }
    /* A pause or the browser's time limit. Keep listening until stop(). */
    prefix = latest
    try {
      recognition.start()
    } catch {
      finish(latest)
    }
  }

  return {
    start() {
      recognition.start()
    },
    /** End listening and keep what was heard. Does not send it. */
    stop() {
      stopping = true
      try {
        recognition.stop()
      } catch {
        finish(latest)
      }
    },
    /** Drop the utterance. */
    cancel() {
      cancelled = true
      stopping = true
      try {
        recognition.abort()
      } catch {
        finish('')
      }
    },
  }
}

/** Open one utterance against the browser, or null when speech is unavailable. */
export function openSpeechSession(handlers, root = globalThis) {
  const Ctor = speechRecognitionCtor(root)
  if (!Ctor) return null
  return createSpeechSession(new Ctor(), handlers)
}
