const messages = {
  'invalid-transcript': 'Gemini could not return a verifiable transcript. Check the recording and try again.',
  'insufficient-audio': 'There wasn’t enough clear speech to rate. Record again in a quiet place, a little closer to the microphone.',
  'invalid-review': 'Gemini returned a review that could not be verified. Check the transcript and try again.',
  'invalid-audio': 'Check that the recording plays and contains speech. Use WebM, MP4, Ogg or WAV audio.',
  'too-large': 'The file exceeds the upload limit. Choose a shorter recording or a compressed WebM or M4A file.',
  'invalid-request': 'Check the task, transcript and audio format, then try again.',
  'private': 'Use a fictional example without private details. Record a new answer.',
  'no-key': 'Gemini scoring needs a key. Return to AI Scoring Settings to set it up.',
  'key-refused': 'Google could not authorise this key. Check its API permissions, website restrictions and billing.',
  'unavailable-model': 'This project cannot access the requested Gemini model. Check the model and region in Google AI Studio.',
  quota: 'Gemini has reached a request or usage limit. Check the project quota or try again later.',
  busy: 'Google reports high demand for this model. Keep this page open and retry shortly.',
  unavailable: 'Gemini could not be reached. Check your connection and try again.',
  timeout: 'Gemini took too long to reply. Keep this page open and try again.',
}

export function errorCode(error: unknown): keyof typeof messages {
  if (error instanceof Error) {
    if (error.name === 'TimeoutError') return 'timeout'
    if (Object.hasOwn(messages, error.message)) return error.message as keyof typeof messages
  }
  return 'unavailable'
}

export class ConnectionFailure extends Error {
  constructor(public readonly stage: 'transcription' | 'scoring', error: unknown) {
    super(errorCode(error))
  }
}

export function messageFor(error: unknown) {
  const message = messages[errorCode(error)]
  if (error instanceof ConnectionFailure) return (error.stage === 'transcription' ?
    'Transcription test failed. ' : 'Transcription connected. Audio scoring test failed. ') + message
  return message
}
