import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appendTranscript, createSpeechSession, speechErrorText, speechRecognitionCtor, transcriptFromResults } from './speechInput.js'

test('a result list joins final words and any still-forming words', () => {
  const heard = transcriptFromResults([
    { isFinal: true, 0: { transcript: 'the water ' } },
    { isFinal: false, 0: { transcript: 'is cold' } },
  ])
  assert.equal(heard.text, 'the water is cold')
  assert.equal(heard.final, false)
})

test('only final results count as a finished utterance', () => {
  const heard = transcriptFromResults([{ isFinal: true, 0: { transcript: '  a quiet tide  ' } }])
  assert.deepEqual(heard, { text: 'a quiet tide', final: true })
  assert.deepEqual(transcriptFromResults(null), { text: '', final: false })
})

test('missing speech APIs report as unavailable', () => {
  assert.equal(speechRecognitionCtor({}), null)
  assert.equal(speechRecognitionCtor({ webkitSpeechRecognition: function Webkit() {} }).name, 'Webkit')
})

test('a stopped session ends with the latest transcript', () => {
  const rec = fakeRecognition()
  const ends = []
  const updates = []
  const session = createSpeechSession(rec, {
    onUpdate: (text) => updates.push(text),
    onEnd: (text) => ends.push(text),
  })
  session.start()
  rec.onresult({ results: [{ isFinal: false, 0: { transcript: 'warm' } }] })
  rec.onresult({ results: [{ isFinal: true, 0: { transcript: 'warm rain' } }] })
  session.stop()
  assert.deepEqual(updates, ['warm', 'warm rain'])
  assert.deepEqual(ends, ['warm rain'])
  assert.equal(rec.interimResults, true)
  assert.equal(rec.continuous, true)
})

test('a pause keeps the words and does not finish the session', () => {
  const rec = fakeRecognition()
  const ends = []
  const session = createSpeechSession(rec, { onEnd: (text) => ends.push(text) })
  session.start()
  rec.onresult({ results: [{ isFinal: true, 0: { transcript: 'warm rain' } }] })
  rec.onend()
  assert.deepEqual(ends, [])
  assert.equal(rec.starts, 2)
  rec.onresult({ results: [{ isFinal: true, 0: { transcript: 'on the dune' } }] })
  session.stop()
  assert.deepEqual(ends, ['warm rain on the dune'])
})

test('a later result that already contains the kept phrase is not repeated', () => {
  assert.equal(appendTranscript('warm rain', 'warm rain on the dune'), 'warm rain on the dune')
  assert.equal(appendTranscript('warm rain', 'on the dune'), 'warm rain on the dune')
})

test('the more confident alternative is the one kept', () => {
  const heard = transcriptFromResults([{
    isFinal: true,
    length: 2,
    0: { transcript: 'see', confidence: 0.2 },
    1: { transcript: 'sea', confidence: 0.9 },
  }])
  assert.equal(heard.text, 'sea')
})

test('cancelling drops whatever was heard', () => {
  const rec = fakeRecognition()
  const ends = []
  const session = createSpeechSession(rec, { onEnd: (text) => ends.push(text) })
  rec.onresult({ results: [{ isFinal: false, 0: { transcript: 'wait' } }] })
  session.cancel()
  assert.deepEqual(ends, [''])
})

test('silence and abort stay quiet; a blocked microphone is explained', () => {
  assert.equal(speechErrorText('no-speech'), '')
  assert.equal(speechErrorText('not-allowed'), 'The microphone is blocked. Allow it for this page, or type instead.')
  const errors = []
  const rec = fakeRecognition()
  createSpeechSession(rec, { onError: (code) => errors.push(code), onEnd: () => {} })
  rec.onerror({ error: 'no-speech' })
  rec.onerror({ error: 'not-allowed' })
  assert.deepEqual(errors, ['not-allowed'])
})

function fakeRecognition() {
  return {
    lang: '',
    starts: 0,
    start() {
      this.starts += 1
    },
    stop() {
      this.onend?.()
    },
    abort() {
      this.onerror?.({ error: 'aborted' })
      this.onend?.()
    },
  }
}
