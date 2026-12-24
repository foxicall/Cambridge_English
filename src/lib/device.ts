declare global {
  interface Window {
    SpeakUpDevice?: { postMessage: (message: string) => void }
  }
}

export function printReport() {
  if (process.env.NEXT_PUBLIC_PLAY_BUILD === 'true' && window.SpeakUpDevice) {
    window.SpeakUpDevice.postMessage('print')
  } else window.print()
}
