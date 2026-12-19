const messages = {
  'insufficient-audio': 'There wasn’t enough clear speech to rate. Record again in a quiet place, a little closer to the microphone.',
  'invalid-review': 'Gemini returned a review that could not be verified. Check the transcript and try again.',
  'invalid-audio': 'Check that the recording plays and contains speech. Use WebM, MP4, Ogg or WAV audio.',
  'too-large': 'This clip is too large. Choose a shorter recording under 12 MB.',
  'invalid-request': 'Check the task, transcript and audio format, then try again.',
  'private': 'Use a fictional example without private details. Record a new answer.',
  'no-key': 'Gemini scoring needs a key. Return to AI Scoring Settings to set it up.',
  'key-refused': 'Google could not authorise this key. Check its API permissions, website restrictions and billing.',
  'unavailable-model': 'This project cannot access the requested Gemini model. Check the model and region in Google AI Studio.',
  quota: 'Gemini has reached a request or usage limit. Check the project quota or try again later.',
  unavailable: 'Gemini could not be reached. Check your connection and try again.',
  timeout: 'Gemini took too long to reply. Try again with a shorter clip.',
}

export function errorCode(error: unknown): keyof typeof messages {
  if (error instanceof Error) {
    if (error.name === 'TimeoutError') return 'timeout'
    if (Object.hasOwn(messages, error.message)) return error.message as keyof typeof messages
  }
  return 'unavailable'
}

export function messageFor(error: unknown) {
  return messages[errorCode(error)]
}
